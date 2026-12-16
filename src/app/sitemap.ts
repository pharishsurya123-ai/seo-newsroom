import { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { getBaseUrl } from "@/lib/utils";
import { TOOLS_CATALOG } from "@/lib/tools-catalog";
import {
  CONSOLIDATED_DUPLICATE_PATHS,
  getAuthorPublicSlug,
} from "@/lib/author-utils";

export const revalidate = 300;

const NON_SEO_TOOL_SLUGS = new Set([
  "paraphrasing-tool",
  "ai-humanizer",
  "ai-content-detector",
  "binary-text-converter",
  "age-hours-calculator",
  "emoji-picker",
  "citation-generator",
]);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl();

  // 1. Clean indexable static pages (excludes utility/blocked pages, thin tags, and off-topic tools)
  const staticRoutes = [
    "",
    "/audit",
    "/news",
    "/blog",
    "/updates",
    "/tools",
    ...TOOLS_CATALOG.filter((t) => !NON_SEO_TOOL_SLUGS.has(t.slug)).map((t) => `/tools/${t.slug}`),
    "/tamil",
    "/authors",
    "/about",
    "/contact",
    "/write-for-us",
    "/privacy",
    "/terms",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1.0 : route === "/audit" ? 0.9 : 0.8,
  }));

  // 2. Published Articles (News & Blog)
  const posts = await db.post.findMany({
    where: { status: "PUBLISHED" },
    select: { slug: true, type: true, updatedAt: true },
    orderBy: { publishedAt: "desc" },
  });

  const postRoutes = posts
    .map((p) => {
      const path = `/${p.type === "BLOG" ? "blog" : "news"}/${p.slug}`;
      return { path, updatedAt: p.updatedAt };
    })
    .filter((item) => !CONSOLIDATED_DUPLICATE_PATHS.has(item.path))
    .map((item) => ({
      url: `${baseUrl}${item.path}`,
      lastModified: item.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.9,
    }));

  // 3. Categories with published posts
  const categories = await db.category.findMany({
    where: { posts: { some: { status: "PUBLISHED" } } },
    select: { slug: true, updatedAt: true },
  });

  const categoryRoutes = categories.map((c) => ({
    url: `${baseUrl}/category/${c.slug}`,
    lastModified: c.updatedAt,
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));

  // 4. Authors with published posts (clean readable author slugs)
  const authors = await db.user.findMany({
    where: { posts: { some: { status: "PUBLISHED" } } },
    select: { name: true, updatedAt: true },
  });

  const authorRoutes = authors.map((a) => ({
    url: `${baseUrl}/authors/${getAuthorPublicSlug(a.name)}`,
    lastModified: a.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [
    ...staticRoutes,
    ...postRoutes,
    ...categoryRoutes,
    ...authorRoutes,
  ];
}
