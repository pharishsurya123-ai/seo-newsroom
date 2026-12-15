import React from "react";
import type { Metadata } from "next";
import { SavedArticlesClient } from "@/components/public/SavedArticlesClient";
import { Bookmark } from "lucide-react";

export const metadata: Metadata = {
  title: "Your Saved Articles & Bookmarks",
  description: "Access your bookmarked SEO articles, technical guides, and case studies.",
  robots: { index: false, follow: true },
};

export default function SavedPage() {
  return (
    <div className="py-10">
      <div className="container mx-auto px-4 max-w-7xl space-y-6">
        <header className="space-y-2 border-b border-border pb-6">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
            <Bookmark className="w-3.5 h-3.5" />
            <span>Personal Reading List</span>
          </div>
          <h1 className="font-serif font-black text-3xl sm:text-4xl text-foreground tracking-tight">
            Saved Articles
          </h1>
          <p className="text-sm text-muted-foreground">
            Stories you bookmarked across desktop and mobile sessions.
          </p>
        </header>

        <SavedArticlesClient />
      </div>
    </div>
  );
}
