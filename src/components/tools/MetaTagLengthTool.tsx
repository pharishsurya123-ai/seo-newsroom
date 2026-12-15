"use client";

import React, { useState } from "react";
import { Laptop, Smartphone, Check, AlertCircle } from "lucide-react";

export function MetaTagLengthTool() {
  const [title, setTitle] = useState("Google Algorithm Updates & Technical SEO Analysis | SEO Newsroom");
  const [description, setDescription] = useState(
    "Read comprehensive forensic investigations on Google Core Updates, Generative Engine Optimization (GEO), and enterprise search engineering."
  );
  const [url, setUrl] = useState("https://seonewsroom.in/news/march-2026-core-update");
  const [viewMode, setViewMode] = useState<"desktop" | "mobile">("desktop");

  const titleChars = title.length;
  // Approximation: average character width in Google's Roboto/Arial is ~9.5px
  const titlePixels = Math.round(titleChars * 9.5);
  const titleMaxPixels = 580;
  const isTitleTruncated = titlePixels > titleMaxPixels;

  const descChars = description.length;
  const isDescTruncated = descChars > (viewMode === "desktop" ? 160 : 120);

  return (
    <div className="space-y-8">
      {/* Input Form */}
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <h2 className="font-serif font-black text-2xl text-foreground">
            Meta Tag Length Checker & SERP Simulator
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Test title and description pixel limits against Google’s desktop and mobile SERP rendering engines.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold mb-1">
              <label className="text-foreground">Page Title (&lt;title&gt;)</label>
              <span className={isTitleTruncated ? "text-rose-500 font-bold" : "text-muted-foreground"}>
                {titleChars} chars / ~{titlePixels}px {isTitleTruncated ? "(Truncated on SERP)" : "(Optimal)"}
              </span>
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold mb-1">
              <label className="text-foreground">Meta Description</label>
              <span className={isDescTruncated ? "text-rose-500 font-bold" : "text-muted-foreground"}>
                {descChars} chars {isDescTruncated ? "(Truncated)" : "(Optimal: 120-160)"}
              </span>
            </div>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Target URL</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent font-mono text-xs"
            />
          </div>
        </div>
      </div>

      {/* Live SERP Preview Simulation */}
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Live Google SERP Simulator
          </span>
          <div className="inline-flex rounded-lg border border-border p-1 bg-muted/40">
            <button
              onClick={() => setViewMode("desktop")}
              className={`p-1.5 rounded transition-colors flex items-center gap-1 text-xs font-medium ${
                viewMode === "desktop" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              <Laptop className="w-3.5 h-3.5" />
              <span>Desktop</span>
            </button>
            <button
              onClick={() => setViewMode("mobile")}
              className={`p-1.5 rounded transition-colors flex items-center gap-1 text-xs font-medium ${
                viewMode === "mobile" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground"
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile</span>
            </button>
          </div>
        </div>

        {/* Google Result Box */}
        <div className="bg-white text-slate-900 dark:bg-zinc-900 dark:text-zinc-100 p-6 rounded-xl border border-border shadow-inner max-w-2xl font-sans">
          {/* Breadcrumb / URL */}
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 mb-1">
            <span className="w-4 h-4 rounded-full bg-slate-200 dark:bg-zinc-800 flex items-center justify-center font-bold text-[9px]">
              G
            </span>
            <span className="truncate">{url}</span>
          </div>

          {/* Title */}
          <h3 className="text-lg sm:text-xl font-normal text-[#1a0dab] dark:text-[#8ab4f8] hover:underline cursor-pointer leading-snug line-clamp-1">
            {title || "Untitled Page"}
          </h3>

          {/* Snippet */}
          <p className="text-sm text-slate-700 dark:text-slate-300 mt-1 leading-normal line-clamp-2">
            {description || "No description provided. Google will extract arbitrary copy from body text."}
          </p>
        </div>
      </div>
    </div>
  );
}
