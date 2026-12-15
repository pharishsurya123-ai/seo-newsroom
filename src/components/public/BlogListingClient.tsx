"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { LiquidImage } from "./LiquidImage";
import { Search, Tag as TagIcon, Clock, ChevronDown, BookOpen, Calendar, Layers } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

interface BlogPostItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  featuredImage?: string | null;
  readTime: number;
  publishedAt?: Date | string | null;
  category: { name: string; slug: string; color?: string };
  author: { name: string; avatar?: string | null };
  tags: { tag: { id: string; name: string; slug: string } }[];
}

interface TagItem {
  id: string;
  name: string;
  slug: string;
}

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
}

export function BlogListingClient({
  posts,
  allTags,
  categories = [],
}: {
  posts: BlogPostItem[];
  allTags: TagItem[];
  categories?: CategoryItem[];
}) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [visibleCount, setVisibleCount] = useState<number>(9);

  // Derive top 12 tags ordered by post frequency
  const topTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of posts) {
      for (const pt of p.tags) {
        counts.set(pt.tag.slug, (counts.get(pt.tag.slug) || 0) + 1);
      }
    }
    return [...allTags]
      .filter((t) => (counts.get(t.slug) || 0) >= 1)
      .sort((a, b) => (counts.get(b.slug) || 0) - (counts.get(a.slug) || 0))
      .slice(0, 12);
  }, [posts, allTags]);

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      const matchesQuery =
        !query.trim() ||
        p.title.toLowerCase().includes(query.toLowerCase()) ||
        p.excerpt.toLowerCase().includes(query.toLowerCase());

      const matchesCategory =
        selectedCategory === "all" || p.category.slug === selectedCategory;

      const matchesTag =
        selectedTag === "all" || p.tags.some((t) => t.tag.slug === selectedTag);

      return matchesQuery && matchesCategory && matchesTag;
    });
  }, [posts, query, selectedCategory, selectedTag]);

  const displayed = filteredPosts.slice(0, visibleCount);
  const hasMore = visibleCount < filteredPosts.length;

  return (
    <div className="space-y-8">
      {/* Category Pills, Search and Top Tag Filter Bar */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
        {/* Category Quick Tabs */}
        {categories.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap pb-3 border-b border-border">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-1 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" />
              Topics:
            </span>
            <button
              onClick={() => setSelectedCategory("all")}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                selectedCategory === "all"
                  ? "bg-accent text-white shadow-sm"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              All Topics
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.slug)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  selectedCategory === cat.slug
                    ? "bg-accent text-white shadow-sm"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full sm:max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search essays, guides, or keywords..."
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
            />
          </div>

          <div className="text-xs text-muted-foreground font-medium self-end sm:self-center">
            Showing {displayed.length} of {filteredPosts.length} editorial essays
          </div>
        </div>

        {/* Curated Top Tags */}
        {topTags.length > 0 && (
          <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-border">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-1 flex items-center gap-1">
              <TagIcon className="w-3 h-3" />
              Popular Tags:
            </span>
            <button
              onClick={() => setSelectedTag("all")}
              className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                selectedTag === "all"
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              All
            </button>
            {topTags.map((tag) => (
              <button
                key={tag.id}
                onClick={() => setSelectedTag(tag.slug)}
                className={`px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                  selectedTag === tag.slug
                    ? "bg-accent text-white"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                #{tag.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Grid */}
      {displayed.length === 0 ? (
        <div className="py-16 text-center border rounded-2xl bg-card">
          <BookOpen className="w-10 h-10 mx-auto text-muted-foreground/40 mb-3" />
          <h3 className="font-serif font-bold text-lg text-foreground">No blog essays matched your filters</h3>
          <p className="text-sm text-muted-foreground mt-1">Try resetting your search query or selecting a different category.</p>
          <button
            onClick={() => {
              setQuery("");
              setSelectedCategory("all");
              setSelectedTag("all");
            }}
            className="mt-4 px-4 py-2 rounded-lg bg-accent text-white text-xs font-semibold"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayed.map((post) => (
            <article
              key={post.id}
              className="bg-card rounded-xl border border-border overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col justify-between group"
            >
              <div>
                {post.featuredImage && (
                  <Link href={`/blog/${post.slug}`} className="relative aspect-[16/10] w-full block overflow-hidden bg-muted">
                    <LiquidImage
                      src={post.featuredImage}
                      alt={post.title}
                      fill
                      containerClassName="w-full h-full"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </Link>
                )}

                <div className="p-5 space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1 font-mono text-[11px] text-foreground/80 font-semibold bg-muted/60 px-2 py-0.5 rounded">
                      <Calendar className="w-3 h-3 text-accent" />
                      {formatDateTime(post.publishedAt)}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {post.readTime} min read
                    </span>
                  </div>

                  <Link href={`/blog/${post.slug}`}>
                    <h3 className="font-serif font-bold text-xl text-foreground group-hover:text-accent transition-colors leading-snug line-clamp-2">
                      {post.title}
                    </h3>
                  </Link>

                  <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              {/* Author footer */}
              <div className="p-5 pt-3 border-t border-border flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  {post.author.avatar && (
                    <div className="relative w-6 h-6 rounded-full overflow-hidden shrink-0">
                      <Image src={post.author.avatar} alt={post.author.name} fill className="object-cover" />
                    </div>
                  )}
                  <span className="font-semibold text-foreground">{post.author.name}</span>
                </div>
                <Link href={`/blog/${post.slug}`} className="text-accent font-semibold hover:underline">
                  Read Essay →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination / Load more */}
      {hasMore && (
        <div className="text-center pt-4">
          <button
            onClick={() => setVisibleCount((prev) => prev + 9)}
            className="px-6 py-2.5 rounded-lg border border-border bg-card hover:bg-muted font-semibold text-sm transition-colors shadow-sm inline-flex items-center gap-2"
          >
            <span>Load More Essays</span>
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
