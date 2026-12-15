import React, { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ComprehensiveSiteAudit } from "@/components/tools/ComprehensiveSiteAudit";
import { buildBreadcrumbSchema } from "@/lib/schema";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: {
    absolute: "Free Website SEO Audit Tool — CWV & GEO | SEO Newsroom",
  },
  description:
    "Audit any website free in seconds: check Core Web Vitals (INP, LCP), canonicals, Schema markup, robots.txt & AI Overviews GEO readiness with PDF export.",
  keywords: [
    "free website SEO audit",
    "technical SEO audit tool",
    "Core Web Vitals analyzer",
    "GEO readiness checker",
    "AI Overviews SEO audit",
    "PDF SEO report generator",
  ],
  alternates: { canonical: "/audit" },
  openGraph: {
    type: "website",
    url: "/audit",
    title: "Free Website SEO Audit Tool — CWV & GEO | SEO Newsroom",
    description:
      "Audit any website free in seconds: check Core Web Vitals (INP, LCP), canonicals, Schema markup, robots.txt & AI Overviews GEO readiness with PDF export.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Website SEO Audit Tool — CWV & GEO | SEO Newsroom",
    description:
      "Audit any website free in seconds: check Core Web Vitals (INP, LCP), canonicals, Schema markup, robots.txt & AI Overviews GEO readiness with PDF export.",
    images: ["/opengraph-image"],
  },
};

export default function SiteAuditPage() {
  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Free Website SEO Audit", path: "/audit" },
  ]);

  const auditSoftwareJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "SEO Newsroom Free A-to-Z Website SEO & GEO Audit Tool",
    applicationCategory: "WebApplication",
    operatingSystem: "Any",
    url: "https://seonewsroom.in/audit",
    description:
      "Free 10-pillar technical SEO and Generative Engine Optimization (GEO) site crawler with 3D scoring and PDF/Word reports.",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    publisher: { "@id": "https://seonewsroom.in/#organization" },
  };

  return (
    <div className="py-8 sm:py-12 bg-transparent min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              { "@type": breadcrumbJsonLd["@type"], itemListElement: breadcrumbJsonLd.itemListElement },
              {
                "@type": auditSoftwareJsonLd["@type"],
                name: auditSoftwareJsonLd.name,
                applicationCategory: auditSoftwareJsonLd.applicationCategory,
                operatingSystem: auditSoftwareJsonLd.operatingSystem,
                url: auditSoftwareJsonLd.url,
                description: auditSoftwareJsonLd.description,
                offers: auditSoftwareJsonLd.offers,
                publisher: auditSoftwareJsonLd.publisher,
              },
            ],
          }),
        }}
      />
      <div className="container mx-auto px-4 max-w-6xl space-y-6">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs text-neutral-500 font-mono flex items-center gap-2 print:hidden">
          <Link href="/" className="hover:text-red-600 transition-colors">
            Home
          </Link>
          <span>/</span>
          <span className="text-neutral-900 dark:text-white font-bold">Site Audit Free</span>
        </nav>

        {/* Server-rendered primary H1 for Google & AI crawlers */}
        <header className="space-y-2 print:hidden">
          <h1 className="font-serif font-black text-3xl sm:text-4xl lg:text-[42px] text-foreground tracking-tight leading-[1.15]">
            Free A-to-Z Website SEO Audit &amp; AI Overviews GEO Analyzer
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-3xl leading-relaxed">
            Audit any website URL across 10 technical SEO, Core Web Vitals, Schema.org JSON-LD, Robots.txt, and Generative Engine Optimization (GEO) pillars with instant 3D &amp; PDF reports.
          </p>
        </header>

        {/* Audit Tool Engine */}
        <Suspense fallback={<div className="p-12 text-center font-mono text-sm">Loading Site Audit Engine...</div>}>
          <ComprehensiveSiteAudit />
        </Suspense>
      </div>
    </div>
  );
}
