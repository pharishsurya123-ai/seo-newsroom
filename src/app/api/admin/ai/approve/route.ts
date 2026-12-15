import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidateAndIndexPosts } from "@/lib/indexing";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { postId, featured = false, breaking = false } = body;

    if (!postId) {
      return NextResponse.json({ error: "Post ID is required" }, { status: 400 });
    }

    const post = await db.post.findUnique({
      where: { id: postId },
      include: { category: true },
    });

    if (!post) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }

    // If marked as featured, update other featured posts so this becomes the new lead story
    if (featured) {
      await db.post.updateMany({
        where: { featured: true },
        data: { featured: false },
      });
    }

    const publishedPost = await db.post.update({
      where: { id: postId },
      data: {
        status: "PUBLISHED",
        publishedAt: new Date(),
        featured: Boolean(featured),
        breaking: Boolean(breaking),
      },
      include: {
        category: true,
      },
    });

    await db.activityLog.create({
      data: {
        userId: (session.user as any)?.id || post.authorId,
        action: "AI_DRAFT_APPROVED",
        entityType: "Post",
        entityId: post.id,
        details: `Approved and published AI article: "${post.title}" (Featured: ${Boolean(featured)}, Breaking: ${Boolean(breaking)})`,
      },
    });

    // Revalidate all public cache paths and await instant search engine indexing dispatch
    await revalidateAndIndexPosts([
      {
        slug: publishedPost.slug,
        type: publishedPost.type,
        categorySlug: publishedPost.category?.slug,
      },
    ]);

    return NextResponse.json({
      success: true,
      message: `"${publishedPost.title}" approved and published live across the website!`,
      post: publishedPost,
      liveUrl: `/${publishedPost.type === "BLOG" ? "blog" : "news"}/${publishedPost.slug}`,
    });
  } catch (err: any) {
    console.error("AI Approve Error:", err);
    return NextResponse.json({ error: err.message || "Failed to approve draft" }, { status: 500 });
  }
}
