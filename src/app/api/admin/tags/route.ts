import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { slugify } from "@/lib/utils";
import { revalidateAndIndexPaths } from "@/lib/indexing";

export async function GET() {
  const tags = await db.tag.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({ tags });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { name } = await req.json();
    if (!name || name.trim().length < 2) {
      return NextResponse.json({ error: "Tag name required" }, { status: 400 });
    }

    const cleanName = name.trim();
    const slug = slugify(cleanName);

    // Upsert or create
    let tag = await db.tag.findUnique({ where: { slug } });
    if (!tag) {
      tag = await db.tag.create({
        data: { name: cleanName, slug },
      });
    }

    await revalidateAndIndexPaths(["/", "/blog", "/news", `/tag/${slug}`]);

    return NextResponse.json({ success: true, tag });
  } catch (error) {
    return NextResponse.json({ error: "Tag creation error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await req.json();
  await db.tag.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
