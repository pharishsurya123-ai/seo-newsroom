import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Review SEO Newsroom's Terms of Service covering editorial citation rules, free website SEO tool fair-use limits, disclaimers, and copyright terms.",
  alternates: { canonical: "/terms" },
  openGraph: {
    type: "website",
    url: "/terms",
    title: "Terms of Service | SEO Newsroom",
    description:
      "Review SEO Newsroom's Terms of Service covering editorial citation rules, free website SEO tool fair-use limits, disclaimers, and copyright terms.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Terms of Service | SEO Newsroom",
    description:
      "Review SEO Newsroom's Terms of Service covering editorial citation rules, free website SEO tool fair-use limits, disclaimers, and copyright terms.",
    images: ["/opengraph-image"],
  },
};

export default function TermsPage() {
  return (
    <div className="py-12">
      <div className="container mx-auto px-4 max-w-3xl space-y-8">
        <header className="border-b border-border pb-6 space-y-2">
          <h1 className="font-serif font-black text-3xl sm:text-4xl text-foreground tracking-tight">
            Terms of Service
          </h1>
          <p className="text-xs text-muted-foreground">Last Updated: January 1, 2026</p>
        </header>

        <div className="article-prose text-sm space-y-6">
          <p>
            Welcome to SEO Newsroom. By accessing our news publications, research datasets, or automated diagnostic tools, you agree to comply with the terms set forth below.
          </p>

          <h2>1. Intellectual Property & Fair Use</h2>
          <p>
            All original articles, forensic data studies, charts, and investigative text published on SEO Newsroom are protected by copyright. You may quote excerpts with clear editorial attribution and a live hyperlink back to the original report.
          </p>

          <h2>2. Tool Usage Policy</h2>
          <p>
            Our free utilities (including the Live Website SEO Checker and Robots.txt Validator) are provided for lawful operational analysis. Automated mass scraping of our audit endpoints, bypassing SSRF guards, or attempting denial-of-service floods will result in immediate IP banning.
          </p>

          <h2>3. Commenting Code of Conduct</h2>
          <p>
            We welcome constructive debate and data rebuttals in our article comment queues. Defamatory remarks, unverified backlink spam, affiliate link drops, or promotional bot submissions are deleted immediately by our moderation desk.
          </p>

          <h2>4. Disclaimers</h2>
          <p>
            Search engine algorithms are proprietary and evolve dynamically. Content published on SEO Newsroom represents journalistic analysis and technical observation rather than formal legal advice.
          </p>
        </div>
      </div>
    </div>
  );
}
