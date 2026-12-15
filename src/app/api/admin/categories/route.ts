import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { CategorySchema } from "@/lib/validations";
import { revalidateAndIndexPaths } from "@/lib/indexing";

export async function GET() {
  const categories = await db.category.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { order: "asc" },
  });
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const json = await req.json();
    const result = CategorySchema.safeParse(json);
    if (!result.success) {
      return NextResponse.json({ error: result.error.errors[0]?.message }, { status: 400 });
    }

    const cat = await db.category.create({
      data: result.data,
    });

    await db.activityLog.create({
      data: {
        userId: session.user.id,
        action: "CREATE_CATEGORY",
        entityType: "Category",
        entityId: cat.id,
        details: `Created category ${cat.name}`,
      },
    });

    await revalidateAndIndexPaths(["/", "/blog", "/news", `/category/${cat.slug}`]);

    return NextResponse.json({ success: true, category: cat });
  } catch (error) {
    return NextResponse.json({ error: "Category slug might already exist." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, name, slug, description, color, order } = await req.json();
  const updated = await db.category.update({
    where: { id },
    data: { name, slug, description, color, order },
  });

  await revalidateAndIndexPaths(["/", "/blog", "/news", ...(updated.slug ? [`/category/${updated.slug}`] : [])]);

  return NextResponse.json({ success: true, category: updated });
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await req.json();
  await db.category.delete({ where: { id } });

  return NextResponse.json({ success: true });
}
