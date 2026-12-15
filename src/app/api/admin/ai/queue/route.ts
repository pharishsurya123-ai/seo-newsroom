import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const drafts = await db.post.findMany({
      where: {
        status: "DRAFT",
      },
      include: {
        category: true,
        author: {
          select: { id: true, name: true, email: true },
        },
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const formattedDrafts = drafts.map((draft) => {
      // Extract internal links from HTML
      const linkMatches: { title: string; href: string }[] = [];
      const linkRegex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>(.*?)<\/a>/gi;
      let match;
      while ((match = linkRegex.exec(draft.content)) !== null) {
        linkMatches.push({
          href: match[1],
          title: match[2].replace(/<[^>]*>/g, "").trim(),
        });
      }

      const wordCount = draft.content.replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length;

      return {
        id: draft.id,
        title: draft.title,
        slug: draft.slug,
        type: draft.type,
        isTamil: draft.isTamil,
        excerpt: draft.excerpt,
        content: draft.content,
        metaTitle: draft.metaTitle || draft.title,
        metaDescription: draft.metaDescription || draft.excerpt,
        featuredImage: draft.featuredImage,
        readTime: draft.readTime,
        wordCount,
        category: draft.category,
        author: draft.author,
        tags: draft.tags.map((t) => t.tag.name),
        internalLinks: linkMatches,
        createdAt: draft.createdAt,
      };
    });

    return NextResponse.json({ drafts: formattedDrafts });
  } catch (err: any) {
    console.error("Fetch AI queue error:", err);
    return NextResponse.json({ error: err.message || "Failed to load approval queue" }, { status: 500 });
  }
}
