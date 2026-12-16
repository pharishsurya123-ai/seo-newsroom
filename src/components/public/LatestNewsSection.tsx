"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { ArticleCard } from "./ArticleCard";
import { ChevronDown, BookOpen, ArrowRight } from "lucide-react";

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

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

interface LatestNewsSectionProps {
  initialPosts: PostItem[];
  categories: CategoryOption[];
  initialVisibleCount?: number;
  isHomeView?: boolean;
  totalPublishedCount?: number;
}

export function LatestNewsSection({
  initialPosts,
  categories,
  initialVisibleCount = 9,
  isHomeView = false,
  totalPublishedCount,
}: LatestNewsSectionProps) {
  const [selectedType, setSelectedType] = useState<"ALL" | "NEWS" | "BLOG">("ALL");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"latest" | "readTime">("latest");
  const [visibleCount, setVisibleCount] = useState<number>(initialVisibleCount);

  const newsCount = useMemo(() => initialPosts.filter((p) => p.type === "NEWS").length, [initialPosts]);
  const blogCount = useMemo(() => initialPosts.filter((p) => p.type === "BLOG").length, [initialPosts]);

  const filteredPosts = useMemo(() => {
    let list = initialPosts;

    if (selectedType !== "ALL") {
      list = list.filter((p) => p.type === selectedType);
    }

    if (selectedCategory !== "all") {
      list = list.filter((p) => p.category?.slug === selectedCategory);
    }

    if (sortBy === "readTime") {
      list = [...list].sort((a, b) => b.readTime - a.readTime);
    }

    return list;
  }, [initialPosts, selectedType, selectedCategory, sortBy]);

  const displayedPosts = filteredPosts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredPosts.length;
  const viewAllHref =
    selectedCategory !== "all"
      ? `/category/${selectedCategory}`
      : selectedType === "BLOG"
      ? "/blog"
      : "/news";

  return (
    <section className="py-12 border-b border-border">
      <div className="container mx-auto px-4 space-y-6">
        {/* Header & Filter Row */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-border">
          <div>
            <div className="flex items-center gap-2.5 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-accent/10 text-accent text-xs font-bold uppercase tracking-wide">
                Daily Live Feed
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                {totalPublishedCount ? `${totalPublishedCount} total articles live` : `${initialPosts.length} recent dispatches`}
              </span>
            </div>
            <h2 className="font-serif font-black text-2xl sm:text-3xl text-foreground tracking-tight">
              Latest Search Engine News & Daily Blogs
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Showing {displayedPosts.length} of {filteredPosts.length} published dispatches with exact publication timestamps.
            </p>
          </div>

          {/* Controls: Type Filter & Sort Toggle */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Type Filter Buttons */}
            <div className="inline-flex rounded-xl border border-border p-1 bg-muted/40 text-xs">
              <button
                onClick={() => {
                  setSelectedType("ALL");
                  setVisibleCount(initialVisibleCount);
                }}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  selectedType === "ALL"
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                All ({initialPosts.length})
              </button>
              <button
                onClick={() => {
                  setSelectedType("NEWS");
                  setVisibleCount(initialVisibleCount);
                }}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                  selectedType === "NEWS"
                    ? "bg-accent text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span>News Wire ({newsCount})</span>
              </button>
              <button
                onClick={() => {
                  setSelectedType("BLOG");
                  setVisibleCount(initialVisibleCount);
                }}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                  selectedType === "BLOG"
                    ? "bg-accent text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Essays ({blogCount})</span>
              </button>
            </div>

            {/* Sort Toggle */}
            <div className="inline-flex rounded-xl border border-border p-1 bg-muted/40 text-xs">
              <button
                onClick={() => setSortBy("latest")}
                className={`px-2.5 py-1.5 rounded-lg font-semibold transition-colors ${
                  sortBy === "latest" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Latest
              </button>
              <button
                onClick={() => setSortBy("readTime")}
                className={`px-2.5 py-1.5 rounded-lg font-semibold transition-colors ${
                  sortBy === "readTime" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Long Reads
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Chips Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => {
              setSelectedCategory("all");
              setVisibleCount(initialVisibleCount);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
              selectedCategory === "all"
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.slug);
                setVisibleCount(initialVisibleCount);
              }}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat.slug
                  ? "bg-accent text-white"
                  : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        {displayedPosts.length === 0 ? (
          <div className="py-16 text-center border rounded-2xl bg-card">
            <p className="text-muted-foreground text-sm">No articles found in this category.</p>
            <button
              onClick={() => {
                setSelectedCategory("all");
                setSelectedType("ALL");
              }}
              className="mt-3 text-xs font-bold text-accent hover:underline"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedPosts.map((post) => (
              <ArticleCard key={post.id} {...post} />
            ))}
          </div>
        )}

        {/* View All CTA (Homepage) or Load More (News listing page) */}
        {isHomeView ? (
          <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={viewAllHref}
              className="px-7 py-3 rounded-xl bg-accent hover:bg-accent-hover text-white font-bold text-xs sm:text-sm transition-all shadow-md hover:shadow-lg inline-flex items-center gap-2 group"
            >
              <span>
                View All {totalPublishedCount ? `${totalPublishedCount}+ ` : ""}Articles &amp; Blogs
              </span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        ) : (
          hasMore && (
            <div className="pt-6 text-center">
              <button
                onClick={() => setVisibleCount((prev) => prev + initialVisibleCount)}
                className="px-8 py-3 rounded-xl border border-border bg-card hover:bg-muted font-bold text-xs transition-all shadow-sm hover:shadow inline-flex items-center gap-2"
              >
                <span>Load More Articles ({filteredPosts.length - displayedPosts.length} remaining)</span>
                <ChevronDown className="w-4 h-4 text-accent" />
              </button>
            </div>
          )
        )}
      </div>
    </section>
  );
}
