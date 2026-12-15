import React from "react";
import type { Metadata } from "next";
import { WriteForUsClient } from "@/components/public/WriteForUsClient";
import { PenTool } from "lucide-react";

export const metadata: Metadata = {
  title: "Write for Us: Submit Original SEO Studies",
  description:
    "Pitch data-backed Technical SEO research, Google Core Update recovery case studies, and Generative Engine Optimization (GEO) articles to our editors.",
  keywords: [
    "write for us SEO",
    "submit SEO case study",
    "pitch technical SEO article",
    "GEO research contributors",
  ],
  alternates: { canonical: "/write-for-us" },
  openGraph: {
    type: "website",
    url: "/write-for-us",
    title: "Write for Us: Submit Original SEO Studies | SEO Newsroom",
    description:
      "Pitch data-backed Technical SEO research, Google Core Update recovery case studies, and Generative Engine Optimization (GEO) articles to our editors.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Write for Us: Submit Original SEO Studies | SEO Newsroom",
    description:
      "Pitch data-backed Technical SEO research, Google Core Update recovery case studies, and Generative Engine Optimization (GEO) articles to our editors.",
    images: ["/opengraph-image"],
  },
};

export default function WriteForUsPage() {
  return (
    <div className="py-12">
      <div className="container mx-auto px-4 max-w-5xl space-y-8">
        <header className="space-y-2 border-b border-border pb-6">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
            <PenTool className="w-3.5 h-3.5" />
            <span>Guest Contributors</span>
          </div>
          <h1 className="font-serif font-black text-3xl sm:text-4xl lg:text-5xl text-foreground tracking-tight">
            Pitch the SEO Newsroom Desk
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base max-w-2xl">
            We publish empirical analyses, verified organic recovery case studies, and contrarian perspectives from search practitioners.
          </p>
        </header>

        <WriteForUsClient />
      </div>
    </div>
  );
}
