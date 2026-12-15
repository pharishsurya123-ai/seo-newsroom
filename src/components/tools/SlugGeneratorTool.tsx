"use client";

import React, { useState } from "react";
import { Copy, Check, Sparkles } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

export function SlugGeneratorTool() {
  const { success } = useToast();
  const [input, setInput] = useState("Google March 2026 Core Update: Complete Volatility & Impact Analysis");
  const [separator, setSeparator] = useState<"-" | "_">("-");
  const [lowercase, setLowercase] = useState(true);
  const [removeStopwords, setRemoveStopwords] = useState(false);

  const generateSlug = () => {
    let str = input.trim();
    if (lowercase) str = str.toLowerCase();

    // Remove stop words if checked
    if (removeStopwords) {
      const stopwords = ["a", "an", "the", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with"];
      const words = str.split(/\s+/).filter((w) => !stopwords.includes(w.toLowerCase()));
      str = words.join(" ");
    }

    return str
      .replace(/&/g, "and")
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, separator)
      .replace(new RegExp(`\\${separator}+`, "g"), separator);
  };

  const slug = generateSlug();

  const handleCopy = () => {
    navigator.clipboard.writeText(slug);
    success("Slug copied to clipboard!");
  };

  return (
    <div className="space-y-8">
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <h2 className="font-serif font-black text-2xl text-foreground">
            URL Slug Generator & Semantic Optimizer
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Convert headline strings into clean, SEO-friendly, crawler-optimized permalinks.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Article Headline or Title</label>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium">
              <input
                type="checkbox"
                checked={lowercase}
                onChange={(e) => setLowercase(e.target.checked)}
                className="rounded text-accent focus:ring-accent"
              />
              <span>Force Lowercase</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium">
              <input
                type="checkbox"
                checked={removeStopwords}
                onChange={(e) => setRemoveStopwords(e.target.checked)}
                className="rounded text-accent focus:ring-accent"
              />
              <span>Strip Minor Stopwords (a, the, in, to)</span>
            </label>

            <div className="flex items-center gap-2 text-xs font-medium">
              <span>Separator:</span>
              <button
                type="button"
                onClick={() => setSeparator("-")}
                className={`px-2 py-0.5 rounded border text-xs ${
                  separator === "-" ? "bg-accent text-white border-accent" : "bg-card"
                }`}
              >
                Hyphen (-)
              </button>
              <button
                type="button"
                onClick={() => setSeparator("_")}
                className={`px-2 py-0.5 rounded border text-xs ${
                  separator === "_" ? "bg-accent text-white border-accent" : "bg-card"
                }`}
              >
                Underscore (_)
              </button>
            </div>
          </div>
        </div>

        {/* Output */}
        <div className="pt-4 border-t border-border space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Generated URL Slug
          </label>
          <div className="flex items-center gap-2">
            <div className="flex-1 p-3.5 rounded-xl border border-border bg-muted/40 font-mono text-sm text-foreground break-all select-all">
              {slug || "(empty slug)"}
            </div>
            <button
              onClick={handleCopy}
              className="px-5 py-3.5 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-sm transition-colors shadow flex items-center gap-2 shrink-0"
            >
              <Copy className="w-4 h-4" />
              <span>Copy</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
