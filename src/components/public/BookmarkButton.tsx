"use client";

import React, { useState, useEffect } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

interface BookmarkButtonProps {
  post: {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    featuredImage?: string | null;
    readTime: number;
    publishedAt?: Date | string | null;
    type: string;
    category: {
      name: string;
      slug: string;
      color?: string;
    };
    author: {
      name: string;
      avatar?: string | null;
    };
  };
}

export function BookmarkButton({ post }: BookmarkButtonProps) {
  const { success, info } = useToast();
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    try {
      const savedList = JSON.parse(localStorage.getItem("seo_newsroom_bookmarks") || "[]");
      setIsSaved(savedList.some((item: { id: string }) => item.id === post.id));
    } catch {
      // ignore
    }
  }, [post.id]);

  const toggle = () => {
    try {
      const savedList = JSON.parse(localStorage.getItem("seo_newsroom_bookmarks") || "[]");
      if (isSaved) {
        const filtered = savedList.filter((item: { id: string }) => item.id !== post.id);
        localStorage.setItem("seo_newsroom_bookmarks", JSON.stringify(filtered));
        setIsSaved(false);
        info("Removed from saved articles");
      } else {
        localStorage.setItem(
          "seo_newsroom_bookmarks",
          JSON.stringify([post, ...savedList])
        );
        setIsSaved(true);
        success("Saved to your reading list! View on /saved");
      }
    } catch {
      // ignore
    }
  };

  return (
    <button
      onClick={toggle}
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-semibold transition-all ${
        isSaved
          ? "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          : "border-border bg-card hover:bg-muted text-foreground"
      }`}
    >
      {isSaved ? (
        <>
          <BookmarkCheck className="w-4 h-4 text-emerald-500" />
          <span>Saved to Library</span>
        </>
      ) : (
        <>
          <Bookmark className="w-4 h-4 text-muted-foreground" />
          <span>Bookmark Story</span>
        </>
      )}
    </button>
  );
}
