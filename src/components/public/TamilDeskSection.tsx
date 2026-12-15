"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

interface PostItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  featuredImage?: string | null;
  readTime: number;
  publishedAt?: Date | string | null;
  type: string;
  isTamil?: boolean;
  category: {
    id?: string;
    name: string;
    slug: string;
    color?: string;
  };
  author: {
    name: string;
    avatar?: string | null;
  };
}

interface TamilDeskSectionProps {
  posts: PostItem[];
}

export function TamilDeskSection({ posts }: TamilDeskSectionProps) {
  if (!posts || posts.length === 0) return null;

  return (
    <section className="py-12 border-b border-border bg-slate-50/70 dark:bg-slate-950/60 font-sans">
      <div className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 mb-6 border-b-2 border-red-600">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="px-2.5 py-0.5 rounded bg-red-600 text-white font-tamil text-xs font-bold">
                தமிழ் பிரிவு
              </span>
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Indic Search Intelligence Desk
              </span>
            </div>
            <h2 className="font-tamil font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white">
              தேடுபொறி செய்திகள் &amp; தொழில்முறை உத்திகள்
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 font-tamil">
              கூகுள் அல்காரிதம் மாற்றங்கள், தமிழ் வாய்ஸ் சர்ச் மற்றும் உள்ளூர் எஸ்சிஓ (Local SEO) நேரடி ஆய்வுகள்.
            </p>
          </div>

          <Link
            href="/tamil"
            className="font-tamil text-sm font-bold text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1 shrink-0"
          >
            <span>அனைத்து தமிழ் கட்டுரைகளையும் காண்க</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {posts.slice(0, 3).map((post) => {
            const url = post.type === "BLOG" ? `/blog/${post.slug}` : `/news/${post.slug}`;
            return (
              <article
                key={post.id}
                className="group flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-red-500/60 hover:shadow-lg transition-all duration-300 overflow-hidden"
              >
                <Link href={url} className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900 block">
                  <Image
                    src={
                      post.featuredImage ||
                      "/images/posts/px-5038526.webp"
                    }
                    alt={post.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 z-10">
                    <span className="px-2.5 py-0.5 rounded-md bg-red-600 text-white font-tamil text-xs font-bold shadow">
                      {post.category?.name || "தமிழ்"}
                    </span>
                  </div>
                </Link>

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-slate-500 font-medium mb-2">
                      <Calendar className="w-3.5 h-3.5 text-red-500" />
                      <span>{formatDateTime(post.publishedAt)}</span>
                      <span>•</span>
                      <span>{post.readTime} min read</span>
                    </div>

                    <Link href={url}>
                      <h3 className="font-tamil font-bold text-lg leading-snug text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors line-clamp-2 mb-2.5">
                        {post.title}
                      </h3>
                    </Link>

                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed font-tamil">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {post.author?.name || "ராஜேஷ் குமார்"}
                    </span>
                    <Link
                      href={url}
                      className="text-red-600 dark:text-red-400 font-bold font-tamil text-xs group-hover:underline flex items-center gap-1"
                    >
                      <span>படிக்க</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
