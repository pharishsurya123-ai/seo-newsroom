import { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { getBaseUrl } from "@/lib/utils";
import { TOOLS_CATALOG } from "@/lib/tools-catalog";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getBaseUrl();

  // 1. Clean indexable static pages (excludes utility/blocked pages like /saved, /search, /llms.txt)
  const staticRoutes = [
    "",
    "/audit",
    "/news",
    "/blog",
    "/updates",
    "/tools",
    ...TOOLS_CATALOG.map((t) => `/tools/${t.slug}`),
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

  const postRoutes = posts.map((p) => ({
    url: `${baseUrl}/${p.type === "BLOG" ? "blog" : "news"}/${p.slug}`,
    lastModified: p.updatedAt,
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

  // 4. Only substantive Tags (>= 2 published posts) to prevent thin-tag index bloat
  const tags = await db.tag.findMany({
    select: {
      slug: true,
      updatedAt: true,
      _count: {
        select: {
          posts: {
            where: { post: { status: "PUBLISHED" } },
          },
        },
      },
    },
  });

  const tagRoutes = tags
    .filter((t) => t._count.posts >= 2)
    .map((t) => ({
      url: `${baseUrl}/tag/${t.slug}`,
      lastModified: t.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.65,
    }));

  // 5. Authors with published posts
  const authors = await db.user.findMany({
    where: { posts: { some: { status: "PUBLISHED" } } },
    select: { id: true, updatedAt: true },
  });

  const authorRoutes = authors.map((a) => ({
    url: `${baseUrl}/authors/${a.id}`,
    lastModified: a.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  return [
    ...staticRoutes,
    ...postRoutes,
    ...categoryRoutes,
    ...tagRoutes,
    ...authorRoutes,
  ];
}
