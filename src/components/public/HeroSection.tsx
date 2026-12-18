"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  TrendingUp,
  Sparkles,
  ArrowRight,
  Calendar,
  Radio,
  ExternalLink,
} from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import type {
  LiveExternalSeoNewsItem,
  LiveGoogleRadarBundle,
} from "@/lib/google-status-live";

interface PostItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  featuredImage?: string | null;
  readTime: number;
  publishedAt?: Date | null;
  type: string;
  isTamil?: boolean;
  category: {
    name: string;
    slug: string;
    color: string;
  };
  author: {
    name: string;
    avatar?: string | null;
  };
}

interface HeroSectionProps {
  leadPost: PostItem;
  topPosts: PostItem[];
  latestNews?: PostItem[];
  externalSeoNews?: LiveExternalSeoNewsItem[];
  liveRadar?: LiveGoogleRadarBundle | null;
}

export function HeroSection({
  leadPost,
  topPosts,
  latestNews,
  externalSeoNews,
  liveRadar,
}: HeroSectionProps) {
  if (!leadPost) return null;

  const leadUrl = leadPost.type === "BLOG" ? `/blog/${leadPost.slug}` : `/news/${leadPost.slug}`;
  const developingPosts = [...topPosts.slice(0, 3), ...topPosts.slice(5, 8)];
  const rightSidePosts = topPosts.slice(3, 5);
  const centerSpotlightPosts = topPosts.slice(8, 12);
  const rightSideIds = new Set([leadPost.id, ...rightSidePosts.map((p) => p.id)]);
  const newsPool = (latestNews && latestNews.length > 0 ? latestNews : topPosts).filter(
    (p) => !rightSideIds.has(p.id)
  );
  const fallbackNewsItems = (newsPool.length >= 3 ? newsPool : latestNews || topPosts)
    .slice(0, 3)
    .map((news) => ({
      id: news.id,
      source: news.category?.name || "SEO News",
      dateLabel: news.publishedAt
        ? new Date(news.publishedAt).toLocaleDateString("en-IN", {
            month: "short",
            day: "numeric",
            timeZone: "Asia/Kolkata",
          })
        : "Today",
      title: news.title,
      url: news.type === "BLOG" ? `/blog/${news.slug}` : `/news/${news.slug}`,
      isExternal: false,
    }));

  const heroNewsItems =
    externalSeoNews && externalSeoNews.length > 0
      ? externalSeoNews.slice(0, 3).map((item) => ({
          id: item.id,
          source: item.source,
          dateLabel: item.dateLabel,
          title: item.title,
          url: item.url,
          isExternal: true,
        }))
      : fallbackNewsItems;

  return (
    <section className="py-6 sm:py-8 border-b border-border bg-white dark:bg-[#070A10] transition-colors font-sans">
      <div className="container mx-auto px-4">
        
        {/* Top Editorial Ribbon */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 mb-6 border-b-2 border-slate-900 dark:border-slate-100">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600 text-white text-xs font-bold tracking-wide uppercase shadow-sm">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              Front Page Dispatch
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 hidden sm:inline">
              Global Search Algorithm Forensics • Real-Time SERP Intelligence
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="font-bold text-slate-900 dark:text-white">Live Wire: Active</span>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <span>Edition 2026</span>
          </div>
        </div>

        {/* 3-Column Classical Broadsheet Front Page Grid */}
        <h2 className="sr-only">Featured Search Dispatches</h2>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* COLUMN 1 (3 Cols): Developing Stories */}
          <div className="lg:col-span-3 flex flex-col border-b lg:border-b-0 lg:border-r border-border pb-6 lg:pb-0 lg:pr-6 space-y-4">
            <div className="pb-2.5 border-b border-border flex items-center justify-between">
              <span className="font-display text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" />
                Developing Stories
              </span>
              <span className="text-xs font-medium text-slate-400">
                {developingPosts.length} Top Picks
              </span>
            </div>

            {developingPosts[0] && (() => {
              const post = developingPosts[0];
              const postUrl = post.type === "BLOG" ? `/blog/${post.slug}` : `/news/${post.slug}`;
              return (
                <article key={post.id} className="pb-4 border-b border-border group">
                  <Link href={postUrl} className="relative aspect-[16/10] w-full rounded-xl overflow-hidden mb-3 block bg-slate-900 border border-border shadow-sm">
                    <Image
                      src={
                        post.featuredImage ||
                        "/images/posts/px-5038526.webp"
                      }
                      alt={post.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 25vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-2.5 left-2.5 z-10">
                      <span
                        className="px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white rounded-md shadow"
                        style={{ backgroundColor: post.category?.color || "#C8102E" }}
                      >
                        {post.category?.name}
                      </span>
                    </div>
                  </Link>

                  <div className="flex items-center gap-2 mb-1.5 text-xs text-slate-500 font-medium">
                    <span>{formatDateTime(post.publishedAt)}</span>
                    <span>•</span>
                    <span>{post.readTime} min read</span>
                  </div>

                  <Link href={postUrl}>
                    <h3 className="font-serif font-bold text-lg leading-snug text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors line-clamp-2 mb-1.5">
                      {post.title}
                    </h3>
                  </Link>

                  <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                    {post.excerpt}
                  </p>
                </article>
              );
            })()}

            {developingPosts.slice(1).map((post) => {
              const postUrl = post.type === "BLOG" ? `/blog/${post.slug}` : `/news/${post.slug}`;
              return (
                <article key={post.id} className="py-3 border-b border-border last:border-b-0 group flex gap-3 items-start">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className="text-xs font-bold uppercase tracking-wide truncate"
                        style={{ color: post.category?.color || "#C8102E" }}
                      >
                        {post.category?.name}
                      </span>
                      {post.isTamil && (
                        <span className="text-[11px] font-bold font-tamil text-red-700 bg-red-100 dark:bg-red-950 px-1.5 rounded">
                          தமிழ்
                        </span>
                      )}
                    </div>

                    <Link href={postUrl}>
                      <h3 className="font-serif font-bold text-base leading-snug text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors line-clamp-2 mb-1.5">
                        {post.title}
                      </h3>
                    </Link>

                    <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                      <span>{formatDateTime(post.publishedAt)}</span>
                    </div>
                  </div>

                  <Link
                    href={postUrl}
                    className="relative w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-slate-900 border border-border shadow-sm group-hover:border-red-500/50 transition-colors"
                  >
                    <Image
                      src={
                        post.featuredImage ||
                        "/images/posts/px-5038526.webp"
                      }
                      alt={post.title}
                      fill
                      sizes="88px"
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </Link>
                </article>
              );
            })}
          </div>

          {/* COLUMN 2 (6 Cols): Lead Investigation + Center Spotlight Grid */}
          <div className="lg:col-span-6 flex flex-col lg:px-2">
            <div className="group/lead flex flex-col">
            <Link
              href={leadUrl}
              className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-slate-950 mb-5 block shadow-md group/img border border-slate-200 dark:border-slate-800"
            >
              <Image
                src={
                  leadPost.featuredImage ||
                  "/images/posts/px-5038526.webp"
                }
                alt={leadPost.title}
                fill
                priority
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover/img:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 z-10">
                <span
                  className="px-3 py-1 text-xs font-bold uppercase tracking-wide text-white rounded-lg shadow-md"
                  style={{ backgroundColor: leadPost.category?.color || "#C8102E" }}
                >
                  {leadPost.category?.name}
                </span>

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/80 backdrop-blur-md text-amber-300 text-xs font-bold tracking-wide border border-white/20 shadow">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  Lead Investigation
                </span>
              </div>

              <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between text-white text-xs font-semibold">
                <span className="flex items-center gap-1.5 drop-shadow">
                  <Calendar className="w-3.5 h-3.5 text-red-400" />
                  {formatDateTime(leadPost.publishedAt)}
                </span>
                <span className="px-2.5 py-1 rounded-md bg-red-600/95 text-white font-bold drop-shadow">
                  {leadPost.readTime} min read
                </span>
              </div>
            </Link>

            <Link href={leadUrl}>
              <h2 className="font-serif font-black text-3xl sm:text-4xl leading-[1.18] text-slate-900 dark:text-white group-hover/lead:text-red-600 dark:group-hover/lead:text-red-400 transition-colors tracking-tight mb-3">
                {leadPost.title}
              </h2>
            </Link>

            <p className="text-slate-600 dark:text-slate-300 text-base leading-relaxed mb-6 line-clamp-3">
              {leadPost.excerpt}
            </p>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-border mt-auto">
              <div className="flex items-center gap-3">
                {leadPost.author?.avatar ? (
                  <div className="relative w-10 h-10 rounded-full overflow-hidden border border-slate-300 dark:border-slate-700">
                    <Image
                      src={leadPost.author.avatar}
                      alt={leadPost.author.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-slate-900 dark:bg-slate-800 text-white flex items-center justify-center font-bold text-sm">
                    {leadPost.author?.name ? leadPost.author.name.charAt(0) : "M"}
                  </div>
                )}
                <div>
                  <span className="font-bold text-slate-900 dark:text-white text-sm block">
                    {leadPost.author?.name || "Editorial Team"}
                  </span>
                  <span className="text-xs text-red-600 dark:text-red-400 font-semibold">
                    Authority Auditor
                  </span>
                </div>
              </div>

              <Link
                href={leadUrl}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-red-600 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-red-600 dark:hover:text-white text-white font-display text-sm font-bold transition-all shadow-sm group/btn"
              >
                <span>Read Full Dispatch</span>
                <ArrowRight className="w-4 h-4 text-red-400 group-hover/btn:text-white group-hover/btn:translate-x-1 transition-transform" />
              </Link>
            </div>
            </div>

            {centerSpotlightPosts.length > 0 && (
              <div className="mt-7 pt-5 border-t border-border space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                    <TrendingUp className="w-3.5 h-3.5 text-red-600" />
                    More Essential Guides &amp; Briefings
                  </span>
                  <Link
                    href="/blog"
                    className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline whitespace-nowrap shrink-0"
                  >
                    View All Blogs →
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {centerSpotlightPosts.map((post) => {
                    const postUrl = post.type === "BLOG" ? `/blog/${post.slug}` : `/news/${post.slug}`;
                    return (
                      <article
                        key={post.id}
                        className="group/spot flex gap-3 items-start p-3 rounded-xl bg-slate-50/70 dark:bg-slate-900/60 border border-border hover:border-red-500/50 transition-colors"
                      >
                        <Link
                          href={postUrl}
                          className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-slate-900 border border-border"
                        >
                          <Image
                            src={post.featuredImage || "/images/posts/px-5038526.webp"}
                            alt={post.title}
                            fill
                            sizes="64px"
                            className="object-cover group-hover/spot:scale-105 transition-transform duration-300"
                          />
                        </Link>
                        <div className="flex-1 min-w-0">
                          <span
                            className="text-[10px] font-bold uppercase tracking-wider block truncate mb-0.5"
                            style={{ color: post.category?.color || "#C8102E" }}
                          >
                            {post.category?.name}
                          </span>
                          <Link href={postUrl}>
                            <h3 className="font-serif font-bold text-sm leading-snug text-slate-900 dark:text-white group-hover/spot:text-red-600 dark:group-hover/spot:text-red-400 transition-colors line-clamp-2">
                              {post.title}
                            </h3>
                          </Link>
                          <span className="text-[11px] text-slate-500 block mt-1">
                            {formatDateTime(post.publishedAt)} • {post.readTime} min read
                          </span>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* COLUMN 3 (3 Cols): Live Official Google Search Status Wire & Radar */}
          <div className="lg:col-span-3 flex flex-col border-t lg:border-t-0 lg:border-l border-border pt-6 lg:pt-0 lg:pl-6 space-y-5">
            <div className="pb-2.5 border-b border-border flex items-center justify-between">
              <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-red-600 animate-pulse" />
                Google Status Wire
              </span>
              <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400 text-[11px] font-bold border border-emerald-200 dark:border-emerald-800">
                {liveRadar?.sourceLabel === "Google Status Feed" ? "Official Feed" : "Live Sync"}
              </span>
            </div>

            <div className="space-y-3 divide-y divide-border">
              {(liveRadar?.wireItems && liveRadar.wireItems.length > 0
                ? liveRadar.wireItems
                : topPosts.slice(0, 2).map((p) => ({
                    id: p.id,
                    category: p.category.name,
                    dateLabel: p.publishedAt
                      ? new Date(p.publishedAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          timeZone: "Asia/Kolkata",
                        })
                      : "Latest",
                    title: p.title,
                    summary: p.excerpt,
                    isActive: true,
                    href: p.type === "BLOG" ? `/blog/${p.slug}` : `/news/${p.slug}`,
                  }))
              ).map((item, idx) => {
                const isExternal = item.href.startsWith("http");
                return (
                  <div key={item.id} className={idx === 0 ? "pt-1" : "pt-3"}>
                    <div
                      className={`flex items-center justify-between text-xs font-bold mb-1 ${
                        item.isActive
                          ? "text-red-600 dark:text-red-400"
                          : "text-slate-600 dark:text-slate-400"
                      }`}
                    >
                      <span>
                        {item.dateLabel} • {item.category}
                      </span>
                      <span
                        className={`w-2 h-2 rounded-full ${
                          item.isActive ? "bg-red-600" : "bg-emerald-500"
                        }`}
                      />
                    </div>
                    {isExternal ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block group/wire"
                      >
                        <p className="font-semibold text-xs text-slate-900 dark:text-white group-hover/wire:text-red-600 transition-colors mb-0.5">
                          {item.title}
                        </p>
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-xs line-clamp-2">
                          {item.summary}
                        </p>
                      </a>
                    ) : (
                      <Link href={item.href} className="block group/wire">
                        <p className="font-semibold text-xs text-slate-900 dark:text-white group-hover/wire:text-red-600 transition-colors mb-0.5 line-clamp-2">
                          {item.title}
                        </p>
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Latest Daily SEO News Desk Card */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white border border-red-500/60 hover:border-red-500 hover:ring-2 hover:ring-red-500/35 hover:shadow-[0_12px_30px_-6px_rgba(239,68,68,0.4)] hover:-translate-y-0.5 transition-all duration-300 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-wide flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                  Latest SEO News
                </span>
                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 shrink-0 whitespace-nowrap">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Live Now
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 text-xs">
                {heroNewsItems.map((news) => {
                  const cardClasses =
                    "group/news flex items-start justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 hover:bg-red-50 dark:hover:bg-red-950/60 hover:border-red-500 hover:ring-2 hover:ring-red-500/25 active:bg-red-100 active:border-red-600 focus-visible:border-red-600 focus-visible:ring-2 focus-visible:ring-red-500/35 text-slate-900 dark:text-white transition-all duration-150";
                  const metaClasses =
                    "block text-[10px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400";
                  const inner = (
                    <>
                      <div className="min-w-0 space-y-0.5">
                        <span className={metaClasses}>
                          {news.dateLabel} • {news.source}
                        </span>
                        <span className="font-semibold text-xs leading-snug text-slate-900 dark:text-white group-hover/news:text-red-700 dark:group-hover/news:text-red-300 group-active/news:text-red-800 transition-colors line-clamp-2 block">
                          {news.title}
                        </span>
                      </div>
                      {news.isExternal ? (
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-1 text-slate-400 group-hover/news:text-red-600 group-active/news:text-red-700 transition-colors" />
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 shrink-0 mt-1 text-slate-400 group-hover/news:text-red-600 group-active/news:text-red-700 group-hover/news:translate-x-0.5 transition-transform" />
                      )}
                    </>
                  );

                  return news.isExternal ? (
                    <a
                      key={news.id}
                      href={news.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cardClasses}
                    >
                      {inner}
                    </a>
                  ) : (
                    <Link key={news.id} href={news.url} className={cardClasses}>
                      {inner}
                    </Link>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-300 pt-2 border-t border-slate-200 dark:border-slate-800">
                <span className="truncate">Google &amp; SEO Wire</span>
                <a
                  href="https://news.google.com/search?q=Google+Search+SEO+algorithm+update"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-red-600 dark:text-red-400 font-bold hover:underline whitespace-nowrap shrink-0"
                >
                  More News →
                </a>
              </div>
            </div>

            {rightSidePosts && rightSidePosts.length > 0 && (
              <div className="pt-2 border-t border-border space-y-3.5">
                <span className="font-display text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                  Trending Intelligence
                </span>

                {rightSidePosts.map((post) => {
                  const postUrl = post.type === "BLOG" ? `/blog/${post.slug}` : `/news/${post.slug}`;
                  return (
                    <article key={post.id} className="group flex gap-3 items-center">
                      <Link
                        href={postUrl}
                        className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-slate-900 border border-border shadow-sm group-hover:border-red-500/50 transition-colors"
                      >
                        <Image
                          src={
                            post.featuredImage ||
                            "/images/posts/px-5038526.webp"
                          }
                          alt={post.title}
                          fill
                          sizes="64px"
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </Link>

                      <div className="flex-1 min-w-0">
                        <span
                          className="text-[11px] font-bold uppercase tracking-wide block truncate mb-0.5"
                          style={{ color: post.category?.color || "#C8102E" }}
                        >
                          {post.category?.name}
                        </span>
                        <Link href={postUrl}>
                          <h3 className="font-serif font-bold text-sm leading-snug text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors line-clamp-2">
                            {post.title}
                          </h3>
                        </Link>
                        <span className="text-xs text-slate-500 block mt-0.5">
                          {post.readTime} min read
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
