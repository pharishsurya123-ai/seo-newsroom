"use client";

import React from "react";
import Link from "next/link";
import { Flame, TrendingUp, Sparkles, ArrowRight } from "lucide-react";

const TRENDING_TOPICS = [
  { label: "March 2026 Core Update", href: "/category/google-updates", isHot: true },
  { label: "AI Overviews & Citations", href: "/category/ai-search" },
  { label: "GEO Optimization", href: "/blog" },
  { label: "Technical SEO & Bot Crawling", href: "/category/technical-seo" },
  { label: "AEO Answer Engines", href: "/category/ai-search" },
  { label: "தமிழ் SEO வழிகாட்டி", href: "/tamil", isTamil: true },
  { label: "Case Studies & Volatility", href: "/category/case-studies" },
  { label: "Free SEO Checker", href: "/tools/seo-checker" },
];

export function TrendingTopicPills() {
  return (
    <div className="border-b border-border/70 bg-card/60 backdrop-blur-md py-2.5 overflow-x-auto scrollbar-none">
      <div className="container mx-auto px-4 flex items-center gap-2 text-xs whitespace-nowrap">
        <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-accent shrink-0 mr-2 text-[11px]">
          <Flame className="w-3.5 h-3.5 fill-accent" />
          <span>Trending:</span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none">
          {TRENDING_TOPICS.map((topic) => (
            <Link
              key={topic.label}
              href={topic.href}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all border shrink-0 ${
                topic.isHot
                  ? "bg-red-500/10 border-red-500/30 text-red-600 dark:text-red-400 hover:bg-red-500/20 shadow-sm"
                  : topic.isTamil
                  ? "bg-amber-500/10 border-amber-500/30 text-amber-700 dark:text-amber-400 hover:bg-amber-500/20 font-tamil"
                  : "bg-muted/50 border-border hover:border-accent/40 text-foreground/80 hover:text-accent hover:bg-muted"
              }`}
            >
              {topic.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
