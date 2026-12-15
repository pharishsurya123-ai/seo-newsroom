import React from "react";
import type { Metadata } from "next";
import { SearchPageClient } from "@/components/public/SearchPageClient";
import { Search } from "lucide-react";

export const metadata: Metadata = {
  title: "Search SEO Newsroom Index",
  description: "Search across all algorithm investigations, technical SEO guides, and utilities.",
  robots: { index: false, follow: true },
};

export default function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  return (
    <div className="py-10">
      <div className="container mx-auto px-4 max-w-5xl space-y-6">
        <header className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
            <Search className="w-3.5 h-3.5" />
            <span>Archive Index Search</span>
          </div>
          <h1 className="font-serif font-black text-3xl sm:text-4xl text-foreground tracking-tight">
            Search SEO Newsroom
          </h1>
        </header>

        <SearchPageClient initialQuery={searchParams.q || ""} />
      </div>
    </div>
  );
}
