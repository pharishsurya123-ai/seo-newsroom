"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import { useToast } from "@/components/providers/ToastProvider";

interface ArticleCardProps {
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
    name: string;
    slug: string;
    color?: string;
  };
  author: {
    name: string;
    avatar?: string | null;
  };
}

export function ArticleCard({
  id,
  title,
  slug,
  excerpt,
  featuredImage,
  readTime,
  publishedAt,
  type,
  isTamil,
  category,
  author,
}: ArticleCardProps) {
  const { success, info } = useToast();
  const [isSaved, setIsSaved] = useState(false);

  const url = type === "BLOG" ? `/blog/${slug}` : `/news/${slug}`;

  useEffect(() => {
    try {
      const savedList = JSON.parse(localStorage.getItem("seo_newsroom_bookmarks") || "[]");
      setIsSaved(savedList.some((item: { id: string }) => item.id === id));
    } catch {}
  }, [id]);

  const toggleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const savedList = JSON.parse(localStorage.getItem("seo_newsroom_bookmarks") || "[]");
      if (isSaved) {
        const filtered = savedList.filter((item: { id: string }) => item.id !== id);
        localStorage.setItem("seo_newsroom_bookmarks", JSON.stringify(filtered));
        setIsSaved(false);
        info("Article removed from saved list");
      } else {
        const itemToSave = {
          id,
          title,
          slug,
          excerpt,
          featuredImage,
          readTime,
          publishedAt,
          type,
          category,
          author,
        };
        localStorage.setItem("seo_newsroom_bookmarks", JSON.stringify([itemToSave, ...savedList]));
        setIsSaved(true);
        success("Saved to reading list");
      }
    } catch {}
  };

  return (
    <article className="group flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden hover:border-red-500/60 hover:shadow-lg transition-all duration-300 font-sans">
      <Link href={url} className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800 block border-b border-border">
        <Image
          src={
            featuredImage ||
            "/images/posts/px-5038526.webp"
          }
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />

        <button
          onClick={toggleBookmark}
          aria-label={isSaved ? "Remove from saved" : "Save for later"}
          className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/55 hover:bg-black/80 text-white backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 z-10"
          title={isSaved ? "Remove from bookmarks" : "Save article"}
        >
          {isSaved ? (
            <BookmarkCheck className="w-4 h-4 text-emerald-400" />
          ) : (
            <Bookmark className="w-4 h-4 text-white" />
          )}
        </button>
      </Link>

      <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2.5">
            <Link
              href={`/category/${category.slug}`}
              className="text-xs font-bold uppercase tracking-wide text-red-600 dark:text-red-400 hover:underline"
            >
              {category.name}
            </Link>
            {type === "BLOG" && (
              <span className="text-xs font-medium text-slate-500 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                Essay
              </span>
            )}
            {isTamil && (
              <span className="text-xs font-bold font-tamil text-red-700 bg-red-100 dark:bg-red-950/40 px-2 py-0.5 rounded">
                தமிழ்
              </span>
            )}
          </div>

          <Link href={url} className="block">
            <h3
              className={`font-serif font-bold text-xl leading-snug text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors line-clamp-2 mb-2.5 ${
                isTamil ? "font-tamil text-lg" : ""
              }`}
            >
              {title}
            </h3>
          </Link>

          <p
            className={`text-sm text-slate-600 dark:text-slate-300 line-clamp-3 mb-5 leading-relaxed ${
              isTamil ? "font-tamil text-sm" : ""
            }`}
          >
            {excerpt}
          </p>
        </div>

        <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2">
            {author.avatar && (
              <div className="relative w-6 h-6 rounded-full overflow-hidden border border-slate-200 shrink-0">
                <Image src={author.avatar} alt={author.name} fill className="object-cover" />
              </div>
            )}
            <span className="font-semibold text-slate-800 dark:text-slate-200 truncate max-w-[130px]">{author.name}</span>
          </div>

          <div className="flex items-center gap-2 font-medium">
            <span>{formatDateTime(publishedAt)}</span>
            <span>•</span>
            <span>{readTime}m</span>
          </div>
        </div>
      </div>
    </article>
  );
}
