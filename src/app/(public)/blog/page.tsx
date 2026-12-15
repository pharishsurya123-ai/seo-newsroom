import React from "react";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { POST_CARD_SELECT } from "@/lib/post-queries";
import { BlogListingClient } from "@/components/public/BlogListingClient";
import { BookOpen } from "lucide-react";
import { buildBreadcrumbSchema } from "@/lib/schema";

export const revalidate = 300;

export const metadata: Metadata = {
  title: {
    absolute: "Technical SEO & GEO Guides: Rank Higher | SEO Newsroom",
  },
  description:
    "In-depth Technical SEO, Generative Engine Optimization (GEO), Schema.org JSON-LD, and Core Web Vitals guides built from live SERP test data.",
  keywords: [
    "Technical SEO guides",
    "Generative Engine Optimization playbook",
    "Google AI Overviews ranking guide",
    "ChatGPT Search optimization",
    "Schema.org JSON-LD tutorials",
    "E-E-A-T content strategy",
  ],
  alternates: { canonical: "/blog" },
  openGraph: {
    type: "website",
    url: "/blog",
    title: "Technical SEO & GEO Guides: Rank Higher | SEO Newsroom",
    description:
      "In-depth Technical SEO, Generative Engine Optimization (GEO), Schema.org JSON-LD, and Core Web Vitals guides built from live SERP test data.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Technical SEO & GEO Guides: Rank Higher | SEO Newsroom",
    description:
      "In-depth Technical SEO, Generative Engine Optimization (GEO), Schema.org JSON-LD, and Core Web Vitals guides built from live SERP test data.",
    images: ["/opengraph-image"],
  },
};

export default async function BlogListingPage() {
  const [posts, allTags, categories] = await Promise.all([
    db.post.findMany({
      where: {
        status: "PUBLISHED",
        type: "BLOG",
      },
      select: {
        ...POST_CARD_SELECT,
        tags: { select: { tag: { select: { id: true, name: true, slug: true } } } },
      },
      orderBy: { publishedAt: "desc" },
    }),
    db.tag.findMany({
      orderBy: { name: "asc" },
    }),
    db.category.findMany({
      where: { posts: { some: { type: "BLOG", status: "PUBLISHED" } } },
      select: { id: true, name: true, slug: true },
      orderBy: { order: "asc" },
    }),
  ]);

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "SEO & GEO Blog", path: "/blog" },
  ]);

  return (
    <div className="py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="container mx-auto px-4 max-w-7xl space-y-8">
        <header className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-semibold uppercase tracking-wider">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Editorial Essays & Commentary</span>
          </div>
          <h1 className="font-serif font-black text-3xl sm:text-4xl lg:text-5xl text-foreground tracking-tight">
            The SEO Newsroom Journal
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl">
            Unfiltered industry perspectives, contrarian arguments, and technical essays from veteran practitioners.
          </p>
        </header>

        <BlogListingClient posts={posts as any} allTags={allTags} categories={categories} />
      </div>
    </div>
  );
}
