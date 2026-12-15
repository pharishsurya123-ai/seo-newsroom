import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getBaseUrl } from "@/lib/utils";

export const revalidate = 300;

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const baseUrl = getBaseUrl();
  const twoDaysAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);

  let recentPosts = await db.post.findMany({
    where: {
      status: "PUBLISHED",
      publishedAt: { gte: twoDaysAgo },
    },
    select: {
      title: true,
      slug: true,
      type: true,
      isTamil: true,
      publishedAt: true,
      createdAt: true,
    },
    orderBy: { publishedAt: "desc" },
    take: 50,
  });

  // Fallback to latest 15 published posts so Google News XML always has valid entries
  if (recentPosts.length === 0) {
    recentPosts = await db.post.findMany({
      where: { status: "PUBLISHED" },
      select: {
        title: true,
        slug: true,
        type: true,
        isTamil: true,
        publishedAt: true,
        createdAt: true,
      },
      orderBy: { publishedAt: "desc" },
      take: 15,
    });
  }

  const urlNodes = recentPosts
    .map((p) => {
      const loc = `${baseUrl}/${p.type === "BLOG" ? "blog" : "news"}/${p.slug}`;
      const pubDate = (p.publishedAt || p.createdAt).toISOString();
      const lang = p.isTamil ? "ta" : "en";
      return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <news:news>
      <news:publication>
        <news:name>SEO Newsroom</news:name>
        <news:language>${lang}</news:language>
      </news:publication>
      <news:publication_date>${pubDate}</news:publication_date>
      <news:title>${escapeXml(p.title)}</news:title>
    </news:news>
  </url>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${urlNodes}
</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
