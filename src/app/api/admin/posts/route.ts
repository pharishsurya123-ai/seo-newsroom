import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { PostSchema } from "@/lib/validations";
import { estimateReadTime } from "@/lib/utils";
import { revalidateAndIndexPosts } from "@/lib/indexing";

// List posts with filters
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const type = searchParams.get("type");
  const status = searchParams.get("status");
  const categoryId = searchParams.get("categoryId");

  const whereClause: any = {};
  if (q) {
    whereClause.OR = [
      { title: { contains: q } },
      { slug: { contains: q } },
    ];
  }
  if (type && type !== "all") whereClause.type = type;
  if (status && status !== "all") whereClause.status = status;
  if (categoryId && categoryId !== "all") whereClause.categoryId = categoryId;

  const posts = await db.post.findMany({
    where: whereClause,
    include: {
      category: { select: { id: true, name: true, color: true } },
      author: { select: { id: true, name: true, email: true } },
    },
    orderBy: { publishedAt: "desc" },
  });

  return NextResponse.json({ posts });
}

// Create new post
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const json = await req.json();
    const result = PostSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0]?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const data = result.data;
    const authorId = session.user.id;
    const readTime = estimateReadTime(data.content);

    // Create post
    const post = await db.post.create({
      data: {
        title: data.title,
        slug: data.slug,
        excerpt: data.excerpt,
        content: data.content,
        type: data.type,
        status: data.status,
        featured: data.featured,
        breaking: data.breaking,
        isTamil: data.isTamil,
        featuredImage: data.featuredImage || null,
        featuredImageAlt: data.featuredImageAlt || null,
        featuredImageSource: data.featuredImageSource || (data.featuredPixabayId ? "pixabay" : null),
        featuredImageAttribution: data.featuredImageAttribution || null,
        featuredPixabayId: data.featuredPixabayId || null,
        readTime,
        categoryId: data.categoryId,
        authorId,
        metaTitle: data.metaTitle || null,
        metaDescription: data.metaDescription || null,
        canonicalUrl: data.canonicalUrl || null,
        ogImage: data.ogImage || null,
        scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
        publishedAt: data.status === "PUBLISHED" ? new Date() : null,
      },
      include: { category: { select: { slug: true } } },
    });

    // Attach tags if provided
    if (data.tags && data.tags.length > 0) {
      for (const tagId of data.tags) {
        await db.postTag.create({
          data: { postId: post.id, tagId },
        }).catch(() => {});
      }
    }

    // Log activity
    await db.activityLog.create({
      data: {
        userId: authorId,
        action: "CREATE_POST",
        entityType: "Post",
        entityId: post.id,
        details: `Created ${post.type} "${post.title.substring(0, 40)}..."`,
      },
    });

    if (post.status === "PUBLISHED") {
      await revalidateAndIndexPosts([
        { slug: post.slug, type: post.type, categorySlug: post.category?.slug },
      ]);
    }

    return NextResponse.json({ success: true, post });
  } catch (error: unknown) {
    const e = error as Error;
    console.error("Post creation error:", e);
    return NextResponse.json(
      { error: e.message || "Failed to create post. Slug might be duplicate." },
      { status: 500 }
    );
  }
}

// Bulk Actions or Single Post Update
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { action, ids, status, categoryId, postData, id } = await req.json();

    // Single post update
    if (id && postData) {
      const readTime = estimateReadTime(postData.content || "");
      const updated = await db.post.update({
        where: { id },
        data: {
          title: postData.title,
          slug: postData.slug,
          excerpt: postData.excerpt,
          content: postData.content,
          type: postData.type,
          status: postData.status,
          featured: postData.featured,
          breaking: postData.breaking,
          isTamil: postData.isTamil,
          featuredImage: postData.featuredImage,
          ...(postData.featuredImageAlt !== undefined ? { featuredImageAlt: postData.featuredImageAlt } : {}),
          ...(postData.featuredImageSource !== undefined ? { featuredImageSource: postData.featuredImageSource } : {}),
          ...(postData.featuredImageAttribution !== undefined ? { featuredImageAttribution: postData.featuredImageAttribution } : {}),
          ...(postData.featuredPixabayId !== undefined ? { featuredPixabayId: postData.featuredPixabayId } : {}),
          readTime,
          categoryId: postData.categoryId,
          metaTitle: postData.metaTitle,
          metaDescription: postData.metaDescription,
          canonicalUrl: postData.canonicalUrl,
          ogImage: postData.ogImage,
          scheduledAt: postData.scheduledAt ? new Date(postData.scheduledAt) : null,
          publishedAt:
            postData.status === "PUBLISHED" ? new Date() : undefined,
        },
        include: { category: { select: { slug: true } } },
      });

      // Update tags if passed
      if (postData.tags && Array.isArray(postData.tags)) {
        await db.postTag.deleteMany({ where: { postId: id } });
        for (const tagId of postData.tags) {
          await db.postTag.create({ data: { postId: id, tagId } }).catch(() => {});
        }
      }

      await db.activityLog.create({
        data: {
          userId: session.user.id,
          action: "UPDATE_POST",
          entityType: "Post",
          entityId: id,
          details: `Updated "${updated.title}"`,
        },
      });

      if (updated.status === "PUBLISHED") {
        await revalidateAndIndexPosts([
          { slug: updated.slug, type: updated.type, categorySlug: updated.category?.slug },
        ]);
      }

      return NextResponse.json({ success: true, post: updated });
    }

    // Bulk actions
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: "No post IDs supplied" }, { status: 400 });
    }

    if (action === "publish") {
      await db.post.updateMany({
        where: { id: { in: ids } },
        data: { status: "PUBLISHED", publishedAt: new Date() },
      });
      const publishedBulk = await db.post.findMany({
        where: { id: { in: ids } },
        select: { slug: true, type: true, category: { select: { slug: true } } },
      });
      await revalidateAndIndexPosts(
        publishedBulk.map((p) => ({
          slug: p.slug,
          type: p.type,
          categorySlug: p.category?.slug,
        }))
      );
    } else if (action === "unpublish") {
      await db.post.updateMany({
        where: { id: { in: ids } },
        data: { status: "DRAFT" },
      });
    } else if (action === "changeCategory" && categoryId) {
      await db.post.updateMany({
        where: { id: { in: ids } },
        data: { categoryId },
      });
      const movedPosts = await db.post.findMany({
        where: { id: { in: ids }, status: "PUBLISHED" },
        select: { slug: true, type: true, category: { select: { slug: true } } },
      });
      if (movedPosts.length > 0) {
        await revalidateAndIndexPosts(
          movedPosts.map((p) => ({
            slug: p.slug,
            type: p.type,
            categorySlug: p.category?.slug,
          }))
        );
      }
    }

    await db.activityLog.create({
      data: {
        userId: session.user.id,
        action: `BULK_${action.toUpperCase()}`,
        entityType: "Post",
        details: `Applied ${action} on ${ids.length} articles`,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Post update error:", error);
    return NextResponse.json({ error: "Failed to update posts" }, { status: 500 });
  }
}

// Delete post(s)
export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { ids } = await req.json();
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json({ error: "No post IDs supplied" }, { status: 400 });
    }

    await db.post.deleteMany({
      where: { id: { in: ids } },
    });

    await db.activityLog.create({
      data: {
        userId: session.user.id,
        action: "DELETE_POSTS",
        entityType: "Post",
        details: `Deleted ${ids.length} posts`,
      },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete post error:", error);
    return NextResponse.json({ error: "Failed to delete posts" }, { status: 500 });
  }
}
