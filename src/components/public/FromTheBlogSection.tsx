"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

interface BlogPostItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  featuredImage?: string | null;
  readTime: number;
  publishedAt?: Date | string | null;
  isTamil?: boolean;
  author: {
    name: string;
    avatar?: string | null;
    bio?: string | null;
  };
}

interface FromTheBlogSectionProps {
  posts: BlogPostItem[];
}

export function FromTheBlogSection({ posts }: FromTheBlogSectionProps) {
  const [displayCount, setDisplayCount] = useState(6);

  if (!posts || posts.length === 0) return null;

  const visiblePosts = posts.slice(0, displayCount);
  const hasMore = displayCount < posts.length;

  return (
    <section className="py-12 bg-white dark:bg-[#070A10] border-b border-border/80 font-sans">
      <div className="container mx-auto px-4 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-slate-900 dark:border-slate-100 pb-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400 mb-1">
              Technical Essays &amp; Perspectives
            </div>
            <h2 className="font-serif font-black text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight">
              From the SEO Newsroom Blog
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Long-form investigations into Generative Engine Optimization, AEO, and algorithmic crawling.
            </p>
          </div>
          <Link
            href="/blog"
            className="text-sm font-bold text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <span>View all {posts.length} essays</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 3-Column Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visiblePosts.map((post) => (
            <article
              key={post.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between hover:border-red-500/60 hover:shadow-lg transition-all duration-300 group"
            >
              <div>
                <Link href={`/blog/${post.slug}`} className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-800 block border-b border-border">
                  <Image
                    src={
                      post.featuredImage ||
                      "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=800&q=80"
                    }
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </Link>

                <div className="p-5 sm:p-6 pb-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium mb-2">
                    <span className="px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide bg-slate-900 dark:bg-slate-800 text-white rounded">
                      Essay
                    </span>
                    {post.isTamil && (
                      <span className="px-2 py-0.5 text-[11px] font-bold font-tamil bg-red-600 text-white rounded">
                        தமிழ்
                      </span>
                    )}
                    <span>{formatDateTime(post.publishedAt)}</span>
                    <span>•</span>
                    <span>{post.readTime} min read</span>
                  </div>

                  <Link href={`/blog/${post.slug}`}>
                    <h3
                      className={`font-serif font-bold text-xl text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors leading-snug mb-2.5 line-clamp-2 ${
                        post.isTamil ? "font-tamil text-lg" : ""
                      }`}
                    >
                      {post.title}
                    </h3>
                  </Link>

                  <p
                    className={`text-sm text-slate-600 dark:text-slate-300 line-clamp-3 mb-4 leading-relaxed ${
                      post.isTamil ? "font-tamil text-sm" : ""
                    }`}
                  >
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="p-5 sm:p-6 pt-0">
                <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
                  <div className="flex items-center gap-2">
                    {post.author.avatar && (
                      <div className="relative w-6 h-6 rounded-full overflow-hidden border border-slate-200 shrink-0">
                        <Image src={post.author.avatar} alt={post.author.name} fill className="object-cover" />
                      </div>
                    )}
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{post.author.name}</span>
                  </div>

                  <Link
                    href={`/blog/${post.slug}`}
                    className="font-bold text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1 text-xs"
                  >
                    <span>Read</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {hasMore && (
          <div className="pt-4 text-center">
            <button
              onClick={() => setDisplayCount((prev) => prev + 6)}
              className="px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-red-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold text-sm transition-colors shadow-sm"
            >
              Load More Essays ({posts.length - visiblePosts.length} remaining)
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
