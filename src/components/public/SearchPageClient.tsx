"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { LiquidImage } from "./LiquidImage";
import { Search, Filter, Newspaper, Wrench, Clock, ArrowRight } from "lucide-react";
import { formatRelativeDate } from "@/lib/utils";

interface SearchResultItem {
  title: string;
  slug: string;
  type: "news" | "blog" | "tool";
  category?: string;
  excerpt?: string;
  publishedAt?: string;
  featuredImage?: string | null;
}

export function SearchPageClient({ initialQuery = "" }: { initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedType, setSelectedType] = useState<string>("all");

  const runSearch = async (term: string) => {
    if (!term.trim()) {
      setResults([]);
      return;
    }

    setLoading(true);
    try {
      const typeParam = selectedType !== "all" ? `&type=${selectedType.toUpperCase()}` : "";
      const res = await fetch(`/api/search?q=${encodeURIComponent(term.trim())}${typeParam}&limit=20`);
      if (res.ok) {
        const data = await res.json();
        setResults(data.results || []);
      }
    } catch (err) {
      console.error("Search error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      runSearch(initialQuery);
    }
  }, [initialQuery, selectedType]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <div className="space-y-8">
      {/* Search Input Box */}
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by keywords, Google updates, Core Web Vitals, or tools..."
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-sm transition-colors shadow flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            <span>Search</span>
          </button>
        </form>

        {/* Filter Type Pills */}
        <div className="flex items-center gap-2 pt-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-1">
            Filter:
          </span>
          {["all", "news", "blog"].map((t) => (
            <button
              key={t}
              onClick={() => setSelectedType(t)}
              className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider transition-colors ${
                selectedType === t
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {t === "all" ? "All Formats" : t}
            </button>
          ))}
        </div>
      </div>

      {/* Results List */}
      <div>
        <div className="text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-4 px-1">
          {loading ? "Searching index..." : `${results.length} Matches Found`}
        </div>

        {results.length === 0 && !loading && query && (
          <div className="py-16 text-center border rounded-2xl bg-card">
            <p className="text-muted-foreground">No matches found for &quot;{query}&quot;.</p>
            <p className="text-xs text-muted-foreground mt-1">
              Try searching for &quot;Google&quot;, &quot;Core Update&quot;, &quot;Indexing&quot;, or &quot;Checker&quot;.
            </p>
          </div>
        )}

        <div className="space-y-4">
          {results.map((item, idx) => {
            const url =
              item.type === "tool"
                ? `/tools/${item.slug}`
                : `/${item.type}/${item.slug}`;

            return (
              <article
                key={idx}
                className="bg-card border border-border rounded-xl p-5 hover:shadow-md transition-shadow group flex flex-col sm:flex-row gap-4 justify-between"
              >
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded bg-muted text-foreground font-bold uppercase tracking-wider text-[10px]">
                      {item.category || item.type}
                    </span>
                    {item.publishedAt && (
                      <span className="text-muted-foreground">
                        {formatRelativeDate(item.publishedAt)}
                      </span>
                    )}
                  </div>

                  <Link href={url}>
                    <h3 className="font-serif font-bold text-lg sm:text-xl text-foreground group-hover:text-accent transition-colors leading-snug">
                      {item.title}
                    </h3>
                  </Link>

                  {item.excerpt && (
                    <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                      {item.excerpt}
                    </p>
                  )}
                </div>

                {item.featuredImage && (
                  <Link href={url} className="relative w-28 h-20 rounded-lg overflow-hidden bg-muted shrink-0 hidden sm:block">
                    <LiquidImage
                      src={item.featuredImage}
                      alt={item.title}
                      fill
                      containerClassName="w-full h-full"
                      sizes="112px"
                      className="object-cover"
                    />
                  </Link>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
