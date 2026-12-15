import React from "react";
import type { Metadata } from "next";
import { Wrench } from "lucide-react";
import { buildBreadcrumbSchema } from "@/lib/schema";
import { ToolsHubClient } from "@/components/tools/ToolsHubClient";
import { TOOLS_CATALOG } from "@/lib/tools-catalog";

export const metadata: Metadata = {
  title: {
    absolute: "36 Free SEO Tools: DA/PA, Backlinks, Keyword & Audit | SEO Newsroom",
  },
  description:
    "Use 36 free real-data SEO tools with zero signup: Domain Authority (DA/PA), Backlink Checker, Keyword Research, Domain Age, DNS/Hosting, Broken Links, Server Status & more.",
  keywords: [
    "free online SEO tools",
    "keyword research tool free",
    "domain age checker",
    "domain hosting checker",
    "broken link checker",
    "xml sitemap generator",
    "open graph checker",
    "image compressor 20kb",
    "paraphrasing tool free",
    "live website SEO checker",
  ],
  alternates: { canonical: "/tools" },
  openGraph: {
    type: "website",
    url: "/tools",
    title: "36 Free SEO Tools: DA/PA, Backlinks, Keyword & Audit | SEO Newsroom",
    description:
      "Use 36 free real-data SEO tools with zero signup: Domain Authority (DA/PA), Backlink Checker, Keyword Research, Domain Age, DNS/Hosting, Broken Links, Server Status & more.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "36 Free SEO Tools: DA/PA, Backlinks, Keyword & Audit | SEO Newsroom",
    description:
      "Use 36 free real-data SEO tools with zero signup: Domain Authority (DA/PA), Backlink Checker, Keyword Research, Domain Age, DNS/Hosting, Broken Links, Server Status & more.",
    images: ["/opengraph-image"],
  },
};

export default function ToolsHubPage() {
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Free SEO Tools", path: "/tools" },
  ]);

  return (
    <div className="py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="container mx-auto px-4 max-w-7xl space-y-10">
        <header className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-bold uppercase tracking-wider">
            <Wrench className="w-3.5 h-3.5" />
            <span>{TOOLS_CATALOG.length} Engineer-Grade Utilities</span>
          </div>
          <h1 className="font-serif font-black text-3xl sm:text-4xl lg:text-5xl text-foreground tracking-tight">
            SEO Newsroom Tools Suite
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl leading-relaxed">
            Free, real-data diagnostic, keyword, server, AI editing, and image optimization utilities built for technical SEOs and webmasters. No signup or paywalls required.
          </p>
        </header>

        <ToolsHubClient />
      </div>
    </div>
  );
}
