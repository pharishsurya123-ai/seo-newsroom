import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await req.json();
    const original = await db.post.findUnique({
      where: { id },
      include: { tags: true },
    });

    if (!original) {
      return NextResponse.json({ error: "Original post not found" }, { status: 404 });
    }

    const uniqueSuffix = Date.now().toString().slice(-4);
    const newSlug = `${original.slug}-copy-${uniqueSuffix}`;
    const newTitle = `${original.title} (Copy)`;

    const duplicated = await db.post.create({
      data: {
        title: newTitle,
        slug: newSlug,
        excerpt: original.excerpt,
        content: original.content,
        type: original.type,
        status: "DRAFT",
        featured: false,
        breaking: false,
        isTamil: original.isTamil,
        featuredImage: original.featuredImage,
        readTime: original.readTime,
        categoryId: original.categoryId,
        authorId: session.user.id,
        metaTitle: original.metaTitle,
        metaDescription: original.metaDescription,
        canonicalUrl: null,
        ogImage: original.ogImage,
      },
    });

    // Copy tags
    for (const tag of original.tags) {
      await db.postTag.create({
        data: { postId: duplicated.id, tagId: tag.tagId },
      }).catch(() => {});
    }

    await db.activityLog.create({
      data: {
        userId: session.user.id,
        action: "DUPLICATE_POST",
        entityType: "Post",
        entityId: duplicated.id,
        details: `Cloned "${original.title}" as draft`,
      },
    });

    return NextResponse.json({ success: true, post: duplicated });
  } catch (error) {
    console.error("Duplicate post error:", error);
    return NextResponse.json({ error: "Failed to duplicate post" }, { status: 500 });
  }
}
