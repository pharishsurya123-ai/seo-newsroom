"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, Sparkles, ArrowRight, ShieldCheck, HelpCircle } from "lucide-react";

export interface HomeFaqItem {
  question: string;
  answer: string;
}

const FAQ_BADGES = [
  "AI Overviews & ChatGPT",
  "Google Core Updates",
  "AEO & GEO Audit",
  "Free SEO Utilities",
];

interface HomeFaqSectionProps {
  faqs: HomeFaqItem[];
}

export function HomeFaqSection({ faqs }: HomeFaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <section className="relative border-t border-border bg-gradient-to-b from-slate-50 via-white to-slate-50 dark:from-[#070A10] dark:via-slate-950 dark:to-[#070A10] py-14 sm:py-16 overflow-hidden">
      {/* Subtle Decorative Editorial Glow */}
      <div className="absolute -top-28 -left-28 w-96 h-96 bg-accent/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-28 -right-28 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 max-w-6xl relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Sticky Editorial Callout Column */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AEO • GEO • Google Search FAQ</span>
            </div>

            <h2 className="font-serif font-black text-3xl sm:text-4xl text-foreground tracking-tight leading-[1.12]">
              Rank on Google, <span className="text-accent">AI Overviews</span> &amp; ChatGPT Search
            </h2>

            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Essential technical answers verified by SEO Newsroom engineers—structured for instant AI retrieval and higher organic click-through rates.
            </p>

            {/* Quick Action Dark Highlight Box */}
            <div className="rounded-2xl bg-slate-900 text-white border border-slate-800 p-5 space-y-4 shadow-md">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-bold text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                  Schema.org FAQPage Verified
                </span>
                <span className="font-mono text-slate-400">0{faqs.length} Answers</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Want to check if your own website passes Core Web Vitals, Canonical, Schema &amp; AI Crawler rules?
              </p>
              <div className="flex flex-wrap gap-2.5">
                <Link
                  href="/audit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-bold transition-colors"
                >
                  <span>Run Free Site Audit</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/category/ai-search"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-semibold border border-slate-700 transition-colors"
                >
                  <span>Explore GEO Guides</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Interactive Numbered Accordion Cards */}
          <div className="lg:col-span-7 space-y-3.5">
            {faqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              const numLabel = String(idx + 1).padStart(2, "0");
              const topicBadge = FAQ_BADGES[idx] || "SEO Intelligence";

              return (
                <div
                  key={faq.question}
                  className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                    isOpen
                      ? "bg-card border-accent/50 shadow-lg shadow-accent/5 ring-1 ring-accent/20"
                      : "bg-card/80 border-border hover:border-slate-300 dark:hover:border-slate-700 shadow-sm"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="w-full text-left p-5 sm:p-6 flex items-start gap-4 group"
                  >
                    {/* Numbered Pill */}
                    <span
                      className={`w-9 h-9 rounded-xl font-mono text-xs font-black flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? "bg-accent text-white shadow-sm"
                          : "bg-muted text-muted-foreground group-hover:bg-accent/10 group-hover:text-accent"
                      }`}
                    >
                      {numLabel}
                    </span>

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-accent">
                          {topicBadge}
                        </span>
                      </div>
                      <h3 className="font-serif font-bold text-base sm:text-lg text-foreground leading-snug group-hover:text-accent transition-colors pr-2">
                        {faq.question}
                      </h3>
                    </div>

                    <span
                      className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 mt-1 transition-all duration-300 ${
                        isOpen
                          ? "bg-accent/10 border-accent/30 text-accent rotate-180"
                          : "bg-background border-border text-muted-foreground group-hover:text-foreground"
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </button>

                  {/* Always rendered in SSR DOM for Googlebot/AI Overviews parity; smoothly revealed via CSS grid */}
                  <div
                    className={`grid transition-all duration-300 ease-in-out ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-5 sm:px-6 pb-5 sm:pb-6 pl-[4.25rem] sm:pl-[4.75rem]">
                        <div className="pt-3 border-t border-border/70 flex items-start gap-2.5">
                          <HelpCircle className="w-4 h-4 text-accent shrink-0 mt-1 opacity-75" />
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
