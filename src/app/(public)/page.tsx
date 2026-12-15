import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { db } from "@/lib/db";
import { HeroSection } from "@/components/public/HeroSection";
import { LatestNewsSection } from "@/components/public/LatestNewsSection";
import { GoogleUpdateTeaser } from "@/components/public/GoogleUpdateTeaser";
import { TamilDeskSection } from "@/components/public/TamilDeskSection";
import { SiteAuditBannerStrip } from "@/components/public/SiteAuditBannerStrip";
import { StatsCounter } from "@/components/public/StatsCounter";
import { HomeFaqSection } from "@/components/public/HomeFaqSection";
import { TOOLS_CATALOG } from "@/lib/tools-catalog";
import {
  fetchLiveGoogleSearchRadar,
  fetchMergedGoogleUpdates,
} from "@/lib/google-status-live";

export const revalidate = 300;

export const metadata: Metadata = {
  title: {
    absolute: "SEO News, Google Updates & Free SEO Audit | SEO Newsroom",
  },
  description:
    "Latest SEO news, daily Google Core Update alerts, AI Overviews (GEO) & Technical SEO guides—plus a free website SEO audit checker with PDF export.",
  keywords: [
    "seo news",
    "google seo news",
    "latest google algorithm update",
    "google algorithm update tracker",
    "free website seo audit tool",
    "free seo checker online",
    "AI Overviews SEO",
    "tamil seo news",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://seonewsroom.in",
    siteName: "SEO Newsroom",
    title: "SEO News, Google Updates & Free SEO Audit | SEO Newsroom",
    description:
      "Latest SEO news, daily Google Core Update alerts, AI Overviews (GEO) & Technical SEO guides—plus a free website SEO audit checker with PDF export.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "SEO Newsroom — Daily SEO News, Google Update Tracker & Free SEO Audit",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SEO News, Google Updates & Free SEO Audit | SEO Newsroom",
    description:
      "Latest SEO news, daily Google Core Update alerts, AI Overviews (GEO) & Technical SEO guides—plus a free website SEO audit checker with PDF export.",
    images: ["/opengraph-image"],
  },
};

const HOME_FAQS = [
  {
    question: "How does SEO Newsroom's free website SEO audit tool work without signup?",
    answer:
      "Enter any live URL in our free online SEO checker to run a 10-pillar technical SEO audit in seconds—checking title tags, meta descriptions, canonical URLs, XML sitemaps, robots.txt AI crawler access (GPTBot, Google-Extended, PerplexityBot), JSON-LD schema markup, Core Web Vitals, and mobile usability with a free downloadable PDF or Word report.",
  },
  {
    question: "How can I check my website SEO score free and fix technical errors?",
    answer:
      "Use our free website SEO score checker to inspect on-page headings, broken links, redirect chains, keyword density, and structured data gaps immediately. Every audit flags critical blockers and links directly to step-by-step fix guides for Core Web Vitals (LCP, INP, CLS), canonical tags, and indexing issues.",
  },
  {
    question: "How do I track the latest Google core algorithm update and ranking volatility?",
    answer:
      "Our live Google Algorithm Update Tracker monitors confirmed Core Updates, Spam Updates, Helpful Content shifts, and AI Overview volatility—paired with forensic recovery checklists showing which technical, E-E-A-T, and schema fixes restore lost organic traffic.",
  },
  {
    question: "How do I fix Crawled - currently not indexed or Discovered - currently not indexed in GSC?",
    answer:
      "To resolve 'Crawled - currently not indexed' and 'Discovered - currently not indexed' statuses in Google Search Console, eliminate thin or duplicate URLs, strengthen internal linking from high-authority hubs, verify clean self-referencing canonicals, and run our free SEO audit checklist to verify indexability.",
  },
  {
    question: "How do websites rank in Google AI Overviews and ChatGPT Search (GEO)?",
    answer:
      "Ranking in Google AI Overviews, ChatGPT Search, and Perplexity requires Generative Engine Optimization (GEO): concise 40-50 word direct answers under question H2/H3 headings, valid FAQPage and Article JSON-LD schema, strong E-E-A-T citations, and allowing AI crawlers in robots.txt.",
  },
  {
    question: "Which 36 free online SEO tools are included on SEO Newsroom?",
    answer:
      "SEO Newsroom offers 36 free real-data browser utilities with zero login: Free A-to-Z Site Audit (with PDF export), Live Website SEO Checker, Domain & Page Authority (DA/PA) Checker, Backlink Checker & Live Verifier, Google Keyword Research & Long-Tail Tool, Domain Age & Wayback Checker, DNS & Hosting Lookup, Broken Link Scanner, XML Sitemap Generator, Open Graph Checker, Server Status & Header Inspector, Mobile-Friendly Test, Page Source Snooper, Search Engine Ping Tool, Robots.txt Validator & Generator, JSON-LD Schema Generator, HTTP Redirect Checker, AI Paraphraser, AI Humanizer, AI Content Detector, AI SEO Writer, Grammar Checker, Word Counter, Citation Generator, Image Compressor (20KB/50KB), Image to WebP/AVIF Converter, Favicon Generator, JSON/HTML Viewer, Binary Converter, UTM Builder, and Emoji Picker.",
  },
];

const HOME_CARD_SELECT = {
  id: true,
  title: true,
  slug: true,
  excerpt: true,
  featuredImage: true,
  readTime: true,
  publishedAt: true,
  type: true,
  isTamil: true,
  category: { select: { id: true, name: true, slug: true, color: true } },
  author: { select: { name: true, avatar: true, bio: true } },
} as const;

export default async function HomePage() {
  const [
    topPosts,
    tamilPosts,
    latestPosts,
    categories,
    recentUpdates,
    totalPublishedCount,
    totalTamilCount,
    totalUpdateCount,
  ] = await Promise.all([
    db.post.findMany({
      where: { status: "PUBLISHED" },
      select: HOME_CARD_SELECT,
      orderBy: { publishedAt: "desc" },
      take: 7,
    }),
    db.post.findMany({
      where: { status: "PUBLISHED", isTamil: true },
      select: HOME_CARD_SELECT,
      orderBy: { publishedAt: "desc" },
      take: 3,
    }),
    db.post.findMany({
      where: { status: "PUBLISHED" },
      select: HOME_CARD_SELECT,
      orderBy: { publishedAt: "desc" },
      take: 9,
    }),
    db.category.findMany({
      where: { posts: { some: { status: "PUBLISHED" } } },
      select: { id: true, name: true, slug: true },
      orderBy: { order: "asc" },
    }),
    db.updateEntry.findMany({
      orderBy: { releaseDate: "desc" },
      take: 3,
    }),
    db.post.count({ where: { status: "PUBLISHED" } }),
    db.post.count({ where: { status: "PUBLISHED", isTamil: true } }),
    db.updateEntry.count(),
  ]);

  const [liveRadar, mergedUpdates] = await Promise.all([
    fetchLiveGoogleSearchRadar(recentUpdates),
    fetchMergedGoogleUpdates(recentUpdates),
  ]);

  const leadPost = topPosts[0] || null;
  const filteredTopPosts = leadPost
    ? topPosts.filter((p) => p.id !== leadPost.id).slice(0, 6)
    : [];

  const featuredListPosts = [leadPost, ...filteredTopPosts].filter(Boolean) as typeof topPosts;
  const homeJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "https://seonewsroom.in/#webpage",
        url: "https://seonewsroom.in",
        name: "SEO News, Google Updates & Free SEO Audit | SEO Newsroom",
        description:
          "Latest SEO news, daily Google Core Update alerts, Technical SEO & AI Overviews (GEO) guides, and a free website SEO audit tool with PDF export.",
        isPartOf: { "@id": "https://seonewsroom.in/#website" },
        publisher: { "@id": "https://seonewsroom.in/#organization" },
        inLanguage: "en-US",
        mainEntity: { "@id": "https://seonewsroom.in/#itemlist" },
      },
      {
        "@type": "WebApplication",
        "@id": "https://seonewsroom.in/#audit-app",
        name: "SEO Newsroom Free Website SEO Audit & Score Checker",
        url: "https://seonewsroom.in/audit",
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
        browserRequirements: "Requires JavaScript. Modern desktop or mobile browser.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        featureList: [
          "Free Technical SEO Score Checker",
          "Core Web Vitals Diagnostics",
          "JSON-LD Schema & Robots.txt AI Crawler Check",
          "Instant PDF & Word Audit Report Export",
        ],
        isPartOf: { "@id": "https://seonewsroom.in/#website" },
      },
      {
        "@type": "ItemList",
        "@id": "https://seonewsroom.in/#itemlist",
        name: "Latest Google SEO, AI Overviews & GEO Analysis",
        numberOfItems: featuredListPosts.length,
        itemListElement: featuredListPosts.map((post, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          url: `https://seonewsroom.in/${post.type === "BLOG" ? "blog" : "news"}/${post.slug}`,
          name: post.title,
        })),
      },
      {
        "@type": "FAQPage",
        "@id": "https://seonewsroom.in/#faq",
        mainEntity: HOME_FAQS.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />

      {/* 0. Homepage Primary Semantic H1 & AI/GEO Entity Hub Strip */}
      <section className="border-b border-border bg-card/70">
        <div className="container mx-auto px-4 py-4 sm:py-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="space-y-1 max-w-4xl">
            <h1 className="font-serif font-black text-xl sm:text-2xl lg:text-[26px] text-foreground tracking-tight leading-snug">
              SEO News, Google Algorithm Update Tracker &amp; Free Website SEO Audit
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Daily breaking <strong className="text-foreground">SEO news</strong> and live{" "}
              <strong className="text-foreground">Google algorithm update tracking</strong>—paired with Technical SEO &amp; AI Overviews (GEO) guides and a{" "}
              <strong className="text-foreground">free online website SEO audit tool</strong> (PDF export, no signup).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs font-semibold">
            <Link
              href="/news"
              className="px-3 py-1.5 rounded-full border border-border bg-background hover:border-accent hover:text-accent transition-colors"
            >
              Latest SEO News
            </Link>
            <Link
              href="/audit"
              className="px-3 py-1.5 rounded-full bg-accent text-white hover:bg-accent-hover transition-colors"
            >
              Free Website SEO Audit
            </Link>
            <Link
              href="/updates"
              className="px-3 py-1.5 rounded-full border border-border bg-background hover:border-accent hover:text-accent transition-colors"
            >
              Google Update Tracker
            </Link>
          </div>
        </div>
      </section>

      {/* 1. Hero: Classical 3-Column Broadsheet Front Page Grid */}
      {leadPost && (
        <HeroSection
          leadPost={leadPost as any}
          topPosts={filteredTopPosts as any}
          liveRadar={liveRadar}
        />
      )}

      {/* 1.5 Free Instant Site Audit Launcher Banner */}
      <SiteAuditBannerStrip />

      {/* 2. Google Update Radar Teaser */}
      <GoogleUpdateTeaser updates={mergedUpdates} />

      {/* 3. Live Database Telemetry Stats */}
      <section className="border-b border-border bg-card py-6">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-border">
            <StatsCounter end={totalPublishedCount} suffix="+" label="Published SEO Guides & News" />
            <StatsCounter end={totalTamilCount} suffix="+" label="Tamil SEO Guides (தமிழ்)" />
            <StatsCounter end={totalUpdateCount} suffix="+" label="Algorithm Updates Tracked" />
            <StatsCounter end={36} suffix="" label="Free SEO Audit & Keyword Tools" />
          </div>
        </div>
      </section>

      {/* 4. Tamil Search Desk Spotlight (தமிழ் பிரிவு) */}
      <TamilDeskSection posts={tamilPosts as any} />

      {/* 5. Latest Stories & Daily Blogs Grid (Compact 6-card view with View All CTA) */}
      <LatestNewsSection
        initialPosts={latestPosts as any}
        categories={categories}
        initialVisibleCount={6}
        isHomeView={true}
        totalPublishedCount={totalPublishedCount}
      />

      {/* 6. Featured Free SEO & Webmaster Tools Hub (Direct /tools/* links) */}
      <section className="py-10 border-t border-border bg-card/50">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                Free Real-Data SEO &amp; Webmaster Suite • No Signup
              </span>
              <h2 className="font-serif font-black text-2xl sm:text-3xl text-foreground tracking-tight mt-1">
                Free Online SEO, Keyword, Domain &amp; AI Tools
              </h2>
            </div>
            <Link
              href="/tools"
              className="text-xs font-bold text-accent hover:underline shrink-0"
            >
              Open All {TOOLS_CATALOG.length} Free SEO Tools &rarr;
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm">
            {[
              { slug: "seo-checker", glow: "border-emerald-500/80 hover:border-emerald-400 hover:ring-2 hover:ring-emerald-400/40 hover:shadow-[0_14px_34px_-6px_rgba(16,185,129,0.5)]" },
              { slug: "domain-authority-checker", glow: "border-amber-400/80 hover:border-amber-300 hover:ring-2 hover:ring-amber-400/40 hover:shadow-[0_14px_34px_-6px_rgba(245,158,11,0.5)]" },
              { slug: "backlink-checker", glow: "border-red-500/80 hover:border-red-400 hover:ring-2 hover:ring-red-500/40 hover:shadow-[0_14px_34px_-6px_rgba(239,68,68,0.5)]" },
            ]
              .map((entry) => {
                const tool = TOOLS_CATALOG.find((t) => t.slug === entry.slug);
                return tool ? { tool, glow: entry.glow } : null;
              })
              .filter((item): item is NonNullable<typeof item> => Boolean(item))
              .map(({ tool, glow }) => (
                <Link
                  key={tool.slug}
                  href={`/tools/${tool.slug}`}
                  className={`p-5 rounded-2xl bg-gradient-to-b from-[#0B1221] to-[#070B16] text-white border transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between group ${glow}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md bg-slate-800/90 text-slate-200 border border-slate-700">
                        {tool.category}
                      </span>
                      {tool.badge && (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#8B0D22] text-white border border-red-600/50">
                          {tool.badge}
                        </span>
                      )}
                    </div>
                    <h3 className="font-serif font-bold text-lg text-white group-hover:text-red-400 transition-colors mb-1.5">
                      {tool.name}
                    </h3>
                    <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                      {tool.desc}
                    </p>
                  </div>
                  <div className="pt-3 mt-4 border-t border-slate-800/80 text-xs font-bold text-red-400 group-hover:text-white transition-colors">
                    Open Tool &rarr;
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </section>

      {/* 6.5 Google SEO, AI Overviews & GEO Knowledge FAQ Hub */}
      <HomeFaqSection faqs={HOME_FAQS} />
    </div>
  );
}
