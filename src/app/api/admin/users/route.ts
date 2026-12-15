import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const users = await db.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatar: true,
      bio: true,
      createdAt: true,
      _count: { select: { posts: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Only administrators can create users" }, { status: 403 });
  }

  try {
    const { name, email, password, role, bio } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const user = await db.user.create({
      data: {
        name: name.trim(),
        email: email.toLowerCase().trim(),
        passwordHash,
        role: role || "AUTHOR",
        bio: bio?.trim() || null,
      },
    });

    await db.activityLog.create({
      data: {
        userId: session.user.id,
        action: "CREATE_USER",
        entityType: "User",
        entityId: user.id,
        details: `Created user ${user.name} (${user.role})`,
      },
    });

    return NextResponse.json({ success: true, user });
  } catch (error) {
    return NextResponse.json({ error: "Email already registered" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Only administrators can modify users" }, { status: 403 });
  }

  const { id, role, bio, name, password } = await req.json();

  const dataToUpdate: Record<string, unknown> = {};
  if (role) dataToUpdate.role = role;
  if (bio !== undefined) dataToUpdate.bio = bio;
  if (name) dataToUpdate.name = name;

  if (password && password.trim().length >= 6) {
    const salt = await bcrypt.genSalt(10);
    dataToUpdate.passwordHash = await bcrypt.hash(password.trim(), salt);
  }

  const updated = await db.user.update({
    where: { id },
    data: dataToUpdate,
  });

  await db.activityLog.create({
    data: {
      userId: session.user.id,
      action: "UPDATE_USER",
      entityType: "User",
      entityId: id,
      details: `Updated user profile/credentials for ${updated.name}`,
    },
  });

  return NextResponse.json({ success: true, user: updated });
}
