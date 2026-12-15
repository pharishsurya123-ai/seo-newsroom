"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ArticleCard } from "./ArticleCard";
import { Bookmark, Trash2, ArrowRight } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

export function SavedArticlesClient() {
  const { info } = useToast();
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const list = JSON.parse(localStorage.getItem("seo_newsroom_bookmarks") || "[]");
      setBookmarks(list);
    } catch {
      setBookmarks([]);
    }
    setMounted(true);
  }, []);

  const clearAll = () => {
    localStorage.removeItem("seo_newsroom_bookmarks");
    setBookmarks([]);
    info("Saved articles library cleared.");
  };

  if (!mounted) {
    return (
      <div className="py-20 text-center text-sm text-muted-foreground">
        Loading saved dispatches...
      </div>
    );
  }

  if (bookmarks.length === 0) {
    return (
      <div className="py-20 text-center border border-dashed border-border rounded-2xl bg-card space-y-4 max-w-xl mx-auto p-8">
        <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
          <Bookmark className="w-6 h-6" />
        </div>
        <h3 className="font-serif font-bold text-xl text-foreground">Your Saved Library is Empty</h3>
        <p className="text-sm text-muted-foreground">
          You haven&apos;t saved any articles yet. When browsing news or guides, click the bookmark icon to save stories here for offline or later reading.
        </p>
        <Link
          href="/news"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover transition-colors shadow"
        >
          <span>Explore Recent Dispatches</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground font-medium">
          {bookmarks.length} {bookmarks.length === 1 ? "article" : "articles"} in your reading list
        </span>
        <button
          onClick={clearAll}
          className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1.5 transition-colors p-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear All</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {bookmarks.map((post) => (
          <ArticleCard key={post.id} {...post} />
        ))}
      </div>
    </div>
  );
}
