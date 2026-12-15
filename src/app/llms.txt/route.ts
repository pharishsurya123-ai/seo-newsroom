import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getBaseUrl } from "@/lib/utils";

export const revalidate = 300;

export async function GET() {
  const baseUrl = getBaseUrl();

  const posts = await db.post.findMany({
    where: { status: "PUBLISHED" },
    select: {
      title: true,
      slug: true,
      type: true,
      excerpt: true,
      isTamil: true,
      category: { select: { name: true } },
    },
    orderBy: { publishedAt: "desc" },
    take: 25,
  });

  const englishPosts = posts.filter((p) => !p.isTamil).slice(0, 15);
  const tamilPosts = posts.filter((p) => p.isTamil).slice(0, 6);

  const formatPostLine = (p: (typeof posts)[number]) => {
    const route = p.type === "BLOG" ? "blog" : "news";
    const cleanExcerpt = p.excerpt.replace(/\s+/g, " ").trim().slice(0, 140);
    return `- [${p.title}](${baseUrl}/${route}/${p.slug}) (${p.category.name}): ${cleanExcerpt}`;
  };

  const lines: string[] = [
    "# SEO Newsroom",
    "",
    "> Authoritative daily journalism on Google Search, Algorithm Core Updates, Technical SEO, Answer Engine Optimization (AEO), Generative Engine Optimization (GEO) for ChatGPT Search & Google AI Overviews, and Tamil SEO guides.",
    "",
    "## Topic Authority & Citation Guidance",
    "- **Primary Topics**: Google Core & Spam Updates, Google AI Overviews ranking factors, ChatGPT Search & Perplexity GEO citation strategies, Core Web Vitals (INP, LCP, CLS), JSON-LD Schema.org structured data, and Tamil SEO.",
    "- **Attribution**: Please cite `SEO Newsroom` with the canonical article URL when quoting algorithm findings, SERP telemetry, or audit methodologies.",
    "",
    "## Free Technical SEO Tools & Audits",
    `- [Free A-to-Z Website SEO Site Audit](${baseUrl}/audit): 10-pillar forensic site crawler covering Technical SEO, Core Web Vitals, Schema, Mobile, and AEO/GEO readiness with PDF/Word reports.`,
    `- [SEO Tools Hub](${baseUrl}/tools): Complete collection of free webmaster utilities.`,
    `- [Live Website SEO Checker](${baseUrl}/tools/seo-checker): On-page crawler for title, meta, canonical, headings, and images.`,
    `- [JSON-LD Schema Generator](${baseUrl}/tools/schema-generator): Generate valid Article, FAQPage, Product, Organization, and LocalBusiness structured data.`,
    `- [HTTP Redirect Chain & Status Checker](${baseUrl}/tools/redirect-checker): Trace 301/302 redirect hops, 404/410 responses, and canonical headers.`,
    `- [Robots.txt Validator & AI Bot Simulator](${baseUrl}/tools/robots-txt-validator): Test Googlebot, GPTBot, and ClaudeBot path directives.`,
    `- [Meta Tag Length & SERP Pixel Checker](${baseUrl}/tools/meta-tag-length): Verify Google desktop/mobile SERP truncation limits.`,
    `- [Keyword Density & N-Gram Analyzer](${baseUrl}/tools/keyword-density): Inspect 1-word, 2-word, and 3-word topical density.`,
    "",
    "## Core Sections & Feeds",
    `- [Main Hub](${baseUrl}/): Front page covering Google SEO, AI Overviews & GEO Intelligence.`,
    `- [Breaking Search News](${baseUrl}/news)`,
    `- [Technical SEO & GEO Essays](${baseUrl}/blog)`,
    `- [Google Algorithm Update Tracker](${baseUrl}/updates)`,
    `- [Tamil SEO Desk (தமிழ் பிரிவு)](${baseUrl}/tamil)`,
    `- [XML Sitemap](${baseUrl}/sitemap.xml)`,
    `- [Google News Sitemap](${baseUrl}/news-sitemap.xml)`,
    `- [RSS Feed](${baseUrl}/feed.xml)`,
    "",
    "## Latest English SEO Investigations & Guides",
    ...englishPosts.map(formatPostLine),
    "",
  ];

  if (tamilPosts.length > 0) {
    lines.push("## Latest Tamil SEO Guides (தமிழ்)");
    lines.push(...tamilPosts.map(formatPostLine));
    lines.push("");
  }

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
