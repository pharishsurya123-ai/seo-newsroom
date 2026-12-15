import React from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Wrench, Sparkles, GitBranch, Code2, Activity } from "lucide-react";

interface RelatedSeoToolBannerProps {
  categorySlug: string;
  isTamil?: boolean;
}

const TOOL_RECOMMENDATIONS: Record<
  string,
  {
    badge: string;
    title: string;
    description: string;
    href: string;
    cta: string;
    secondaryHref: string;
    secondaryLabel: string;
    icon: "audit" | "redirect" | "schema" | "activity";
  }
> = {
  "technical-seo": {
    badge: "Free Technical Utility",
    title: "Check Redirect Chains, 404/410 Headers & Crawlability Live",
    description:
      "Trace every 301/302 hop, canonical header, and status response on your domain or run our full 10-pillar Site Audit.",
    href: "/tools/redirect-checker",
    cta: "Open Redirect Checker",
    secondaryHref: "/audit",
    secondaryLabel: "Full Site Audit",
    icon: "redirect",
  },
  "ai-search": {
    badge: "AEO / GEO Structured Data",
    title: "Build Error-Free JSON-LD Schema for AI Search Citations",
    description:
      "Generate Article, FAQPage, Product, and Organization schema markup ready for Google AI Overviews and ChatGPT Search.",
    href: "/tools/schema-generator",
    cta: "Generate JSON-LD Schema",
    secondaryHref: "/audit",
    secondaryLabel: "Test AI Readiness",
    icon: "schema",
  },
  "google-updates": {
    badge: "Update Diagnostics",
    title: "Audit Your Site Against Google Core Update Signals",
    description:
      "Compare rollout dates on our Update Radar or run a free 10-pillar E-E-A-T, Technical SEO & Core Web Vitals dossier.",
    href: "/audit",
    cta: "Run Free Site Audit",
    secondaryHref: "/updates",
    secondaryLabel: "Update Tracker",
    icon: "activity",
  },
  "content-on-page": {
    badge: "On-Page Optimization",
    title: "Verify Keyword Density, N-Grams & Meta Pixel Lengths",
    description:
      "Avoid keyword stuffing and SERP truncation by analyzing primary, secondary, and LSI term distribution in seconds.",
    href: "/tools/keyword-density",
    cta: "Analyze Keyword Density",
    secondaryHref: "/tools/meta-tag-length",
    secondaryLabel: "Check Meta Length",
    icon: "audit",
  },
};

export function RelatedSeoToolBanner({ categorySlug, isTamil }: RelatedSeoToolBannerProps) {
  const rec = TOOL_RECOMMENDATIONS[categorySlug] || {
    badge: isTamil ? "இலவச SEO Audit கருவி" : "Free A-to-Z Site Auditor",
    title: isTamil
      ? "உங்கள் இணையதளத்தின் Technical SEO & Core Web Vitals-ஐ இலவசமாக சோதிக்கவும்"
      : "Run a Complete 10-Pillar SEO & AI Search Audit on Your Site",
    description: isTamil
      ? "Robots.txt, XML Sitemap, 404/410, Schema Markup மற்றும் AI Overviews தயார் நிலையை சில நொடிகளில் 3D Report & PDF-ஆக பெறுங்கள்."
      : "Inspect Robots.txt, Schema graphs, Core Web Vitals, Backlinks, and AEO/GEO readiness — export a PDF or Word report free.",
    href: "/audit",
    cta: isTamil ? "Free Site Audit தொடங்கவும்" : "Launch Free Site Audit",
    secondaryHref: "/tools",
    secondaryLabel: isTamil ? "அனைத்து SEO Tools" : "Browse All 9 Tools",
    icon: "audit" as const,
  };

  const IconComp =
    rec.icon === "redirect"
      ? GitBranch
      : rec.icon === "schema"
      ? Code2
      : rec.icon === "activity"
      ? Activity
      : ShieldCheck;

  return (
    <div className="my-10 p-6 sm:p-7 rounded-2xl border border-red-200/80 dark:border-red-900/50 bg-gradient-to-br from-slate-50 via-white to-red-50/40 dark:from-slate-900 dark:via-slate-950 dark:to-red-950/20 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-600/10 text-red-700 dark:text-red-400 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{rec.badge}</span>
          </div>
          <h3 className="font-serif font-bold text-xl text-slate-900 dark:text-white leading-snug">
            {rec.title}
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{rec.description}</p>
          <div className="pt-1 text-xs">
            <Link href="/" className="font-semibold text-red-700 dark:text-red-400 hover:underline">
              {isTamil
                ? "SEO Newsroom: Latest SEO News & Free Website SEO Audit பார்க்கவும் →"
                : "SEO Newsroom: Latest SEO News & Free Website SEO Audit →"}
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
          <Link
            href={rec.href}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-bold shadow-sm transition-colors"
          >
            <IconComp className="w-4 h-4" />
            <span>{rec.cta}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href={rec.secondaryHref}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-sm font-semibold transition-colors"
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>{rec.secondaryLabel}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
