"use client";

import React, { useState } from "react";
import { Star, Check } from "lucide-react";

export function SerpPreviewTool() {
  const [title, setTitle] = useState("Best Technical SEO Audit Checklist for 2026 | SEO Newsroom");
  const [url, setUrl] = useState("https://seonewsroom.in/technical-seo/audit-checklist");
  const [description, setDescription] = useState(
    "A 42-point forensic checklist covering crawl budget, JS hydration, canonical signals, and Core Web Vitals to pass search quality systems."
  );
  const [hasRating, setHasRating] = useState(true);
  const [ratingValue, setRatingValue] = useState("4.9");
  const [reviewCount, setReviewCount] = useState("142");
  const [hasDate, setHasDate] = useState(true);
  const [hasSitelinks, setHasSitelinks] = useState(true);

  return (
    <div className="space-y-8">
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <h2 className="font-serif font-black text-2xl text-foreground">
            SERP Snippet & Rich Results Simulator
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Simulate how rich snippets, star ratings, timestamps, and sitelinks enhance your search result CTR.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Snippet Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Display URL / Breadcrumb</label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent font-mono text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">Meta Description</label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          {/* Feature Toggles */}
          <div className="bg-muted/30 border border-border rounded-xl p-5 space-y-4">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block">
              Rich Snippet Enhancements
            </span>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={hasRating}
                onChange={(e) => setHasRating(e.target.checked)}
                className="rounded text-accent focus:ring-accent"
              />
              <span className="text-sm font-medium text-foreground">Include AggregateRating Stars</span>
            </label>

            {hasRating && (
              <div className="grid grid-cols-2 gap-2 pl-6">
                <div>
                  <label className="block text-[11px] text-muted-foreground">Rating (1-5)</label>
                  <input
                    type="text"
                    value={ratingValue}
                    onChange={(e) => setRatingValue(e.target.value)}
                    className="w-full px-2 py-1 text-xs border rounded bg-background"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-muted-foreground">Review Count</label>
                  <input
                    type="text"
                    value={reviewCount}
                    onChange={(e) => setReviewCount(e.target.value)}
                    className="w-full px-2 py-1 text-xs border rounded bg-background"
                  />
                </div>
              </div>
            )}

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={hasDate}
                onChange={(e) => setHasDate(e.target.checked)}
                className="rounded text-accent focus:ring-accent"
              />
              <span className="text-sm font-medium text-foreground">Show Publication Date Snippet</span>
            </label>

            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={hasSitelinks}
                onChange={(e) => setHasSitelinks(e.target.checked)}
                className="rounded text-accent focus:ring-accent"
              />
              <span className="text-sm font-medium text-foreground">Show Sitelinks Pods</span>
            </label>
          </div>
        </div>
      </div>

      {/* Live SERP Mockup */}
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Rendered SERP Snippet
        </span>

        <div className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-zinc-100 p-6 rounded-xl border border-border max-w-2xl font-sans shadow-sm">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 mb-1">
            <span className="w-4 h-4 rounded-full bg-slate-200 dark:bg-zinc-800 flex items-center justify-center font-bold text-[9px]">
              G
            </span>
            <span className="truncate">{url}</span>
          </div>

          {/* Title */}
          <h3 className="text-xl font-normal text-[#1a0dab] dark:text-[#8ab4f8] hover:underline cursor-pointer leading-snug">
            {title}
          </h3>

          {/* Rating Stars Row */}
          {hasRating && (
            <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 my-1">
              <div className="flex items-center text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <span>Rating: {ratingValue}</span>
              <span>•</span>
              <span>{reviewCount} votes</span>
            </div>
          )}

          {/* Description */}
          <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 leading-relaxed">
            {hasDate && <span className="text-slate-500 dark:text-slate-400 mr-1.5">Mar 12, 2026 —</span>}
            {description}
          </p>

          {/* Sitelinks */}
          {hasSitelinks && (
            <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800 text-xs">
              <div className="p-2 rounded bg-slate-50 dark:bg-zinc-800/60">
                <span className="text-[#1a0dab] dark:text-[#8ab4f8] font-medium block hover:underline">
                  Crawl Budget Checklist
                </span>
                <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                  Step-by-step diagnostic workflow.
                </span>
              </div>
              <div className="p-2 rounded bg-slate-50 dark:bg-zinc-800/60">
                <span className="text-[#1a0dab] dark:text-[#8ab4f8] font-medium block hover:underline">
                  Core Web Vitals Telemetry
                </span>
                <span className="text-slate-500 dark:text-slate-400 text-[11px]">
                  Interaction to Next Paint benchmark.
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
