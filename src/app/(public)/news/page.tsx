import React from "react";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { POST_CARD_SELECT } from "@/lib/post-queries";
import { LatestNewsSection } from "@/components/public/LatestNewsSection";
import { Newspaper } from "lucide-react";
import { buildBreadcrumbSchema } from "@/lib/schema";

export const revalidate = 300;

export const metadata: Metadata = {
  title: {
    absolute: "Breaking Google SEO & AI Search News (2026) | SEO Newsroom",
  },
  description:
    "Daily breaking coverage of Google Core Updates, Search Console AI Mode reports, ChatGPT Search shifts, Perplexity indexing & technical SERP tests.",
  keywords: [
    "Google SEO news",
    "Search Engine Optimization news 2026",
    "Google Core Update alerts",
    "Search Console AI Mode",
    "ChatGPT Search indexing",
    "SERP volatility analysis",
  ],
  alternates: { canonical: "/news" },
  openGraph: {
    type: "website",
    url: "/news",
    title: "Breaking Google SEO & AI Search News (2026) | SEO Newsroom",
    description:
      "Daily breaking coverage of Google Core Updates, Search Console AI Mode reports, ChatGPT Search shifts, Perplexity indexing & technical SERP tests.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Breaking Google SEO & AI Search News (2026) | SEO Newsroom",
    description:
      "Daily breaking coverage of Google Core Updates, Search Console AI Mode reports, ChatGPT Search shifts, Perplexity indexing & technical SERP tests.",
    images: ["/opengraph-image"],
  },
};

export default async function NewsListingPage() {
  const posts = await db.post.findMany({
    where: {
      status: "PUBLISHED",
      type: "NEWS",
    },
    select: POST_CARD_SELECT,
    orderBy: { publishedAt: "desc" },
  });

  const categories = await db.category.findMany({
    where: {
      posts: { some: { type: "NEWS", status: "PUBLISHED" } },
    },
    select: { id: true, name: true, slug: true },
    orderBy: { order: "asc" },
  });

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "SEO News", path: "/news" },
  ]);

  return (
    <div className="py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="container mx-auto px-4 mb-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent mb-2">
          <Newspaper className="w-4 h-4" />
          <span>News Wire & Intelligence</span>
        </div>
        <h1 className="font-serif font-black text-3xl sm:text-4xl lg:text-5xl text-foreground tracking-tight">
          SEO News & Industry Dispatches
        </h1>
        <p className="text-muted-foreground max-w-2xl text-base mt-2">
          Forensic reporting on Google updates, generative engine shifts, and search technical architecture.
        </p>
      </div>

      <LatestNewsSection initialPosts={posts as any} categories={categories} />
    </div>
  );
}
