import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

const TOOLS_LIST = [
  { slug: "seo-checker", title: "Live SEO Checker & Page Auditor", category: "Tools" },
  { slug: "meta-tag-length", title: "Meta Tag Length Checker & SERP Simulator", category: "Tools" },
  { slug: "serp-preview", title: "Google SERP Snippet Preview", category: "Tools" },
  { slug: "keyword-density", title: "Keyword Density & N-Gram Analyzer", category: "Tools" },
  { slug: "slug-generator", title: "URL Slug Generator & Optimizer", category: "Tools" },
  { slug: "robots-txt-validator", title: "Robots.txt Validator & Tester", category: "Tools" },
  { slug: "utm-builder", title: "Campaign UTM URL Builder & Shortener", category: "Tools" },
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";
  const limit = parseInt(searchParams.get("limit") || "10", 10);
  const type = searchParams.get("type"); // "NEWS", "BLOG", or all

  if (!q) {
    return NextResponse.json({ results: [], total: 0 });
  }

  try {
    const whereClause: any = {
      status: "PUBLISHED",
      OR: [
        { title: { contains: q } },
        { excerpt: { contains: q } },
      ],
    };

    if (type && (type === "NEWS" || type === "BLOG")) {
      whereClause.type = type;
    }

    const posts = await db.post.findMany({
      where: whereClause,
      include: {
        category: {
          select: { name: true, slug: true },
        },
      },
      take: limit,
      orderBy: { publishedAt: "desc" },
    });

    // Check tools list
    const toolMatches = TOOLS_LIST.filter(
      (t) =>
        t.title.toLowerCase().includes(q.toLowerCase()) ||
        t.slug.toLowerCase().includes(q.toLowerCase())
    ).map((t) => ({
      title: t.title,
      slug: t.slug,
      type: "tool" as const,
      category: "SEO Tool",
    }));

    const formattedPosts = posts.map((p) => ({
      title: p.title,
      slug: p.slug,
      type: p.type === "BLOG" ? ("blog" as const) : ("news" as const),
      category: p.category.name,
      excerpt: p.excerpt,
      publishedAt: p.publishedAt,
      featuredImage: p.featuredImage,
    }));

    const combined = [...toolMatches, ...formattedPosts].slice(0, limit);

    return NextResponse.json({
      results: combined,
      total: combined.length,
      query: q,
    });
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json({ error: "Internal search error" }, { status: 500 });
  }
}
