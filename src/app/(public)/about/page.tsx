import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Newspaper, Award, Search, Users, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Editorial Standards & Search Lab",
  description:
    "Inside SEO Newsroom's empirical search journalism standards, Google algorithm telemetry lab, E-E-A-T editorial review process, and GEO testing methods.",
  keywords: [
    "SEO editorial standards",
    "Google algorithm telemetry",
    "E-E-A-T SEO journalism",
    "GEO research methodology",
    "SEO Newsroom verification",
  ],
  alternates: { canonical: "/about" },
  openGraph: {
    type: "website",
    url: "/about",
    title: "Editorial Standards & Search Lab | SEO Newsroom",
    description:
      "Inside SEO Newsroom's empirical search journalism standards, Google algorithm telemetry lab, E-E-A-T editorial review process, and GEO testing methods.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Editorial Standards & Search Lab | SEO Newsroom",
    description:
      "Inside SEO Newsroom's empirical search journalism standards, Google algorithm telemetry lab, E-E-A-T editorial review process, and GEO testing methods.",
    images: ["/opengraph-image"],
  },
};

export default function AboutPage() {
  return (
    <div className="py-12">
      <div className="container mx-auto px-4 max-w-4xl space-y-12">
        <header className="space-y-4 border-b border-border pb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-bold uppercase tracking-wider">
            <Newspaper className="w-3.5 h-3.5" />
            <span>Journalistic Mission & Ethics</span>
          </div>
          <h1 className="font-serif font-black text-3xl sm:text-4xl lg:text-5xl text-foreground tracking-tight leading-tight">
            The Definitive Journal for Search Engine Intelligence
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg leading-relaxed">
            Founded with the conviction that search algorithms require rigorous investigative journalism rather than repackaged press releases.
          </p>
        </header>

        {/* Editorial Pillars Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl border border-border bg-card space-y-2">
            <div className="p-2.5 rounded-xl bg-accent/10 text-accent w-fit mb-3">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-foreground">Empirical Testing</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              We never report on algorithm volatility based on anecdotal tweets. Every claim is validated by our distributed crawler network across hundreds of thousands of SERPs.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-border bg-card space-y-2">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 w-fit mb-3">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-foreground">No Sponsored Reviews</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Our software benchmarks and tool recommendations are independently evaluated. We refuse vendor compensation for tool rankings or algorithmic reviews.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-border bg-card space-y-2">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 w-fit mb-3">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-foreground">Multilingual Coverage</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Recognizing that search is truly global, our dedicated Tamil Search Desk provides native technical analysis for regional Indic language discovery.
            </p>
          </div>
        </section>

        {/* Masthead Editors Section */}
        <section className="space-y-6 pt-6 border-t border-border">
          <h2 className="font-serif font-black text-2xl sm:text-3xl text-foreground tracking-tight">
            The Masthead
          </h2>

          <div className="space-y-4">
            <div className="p-5 rounded-xl border border-border bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="font-serif font-bold text-base text-foreground">Marcus Vance</h4>
                <p className="text-xs text-accent font-semibold">Editor-in-Chief & Lead Algorithm Auditor</p>
                <p className="text-xs text-muted-foreground mt-1">
                  15+ years investigating search engine architecture, patent filings, and algorithmic antitrust developments.
                </p>
              </div>
              <Link href="/authors" className="text-xs font-semibold text-accent hover:underline shrink-0">
                Author Profile →
              </Link>
            </div>

            <div className="p-5 rounded-xl border border-border bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="font-serif font-bold text-base text-foreground">Sarah Jenkins</h4>
                <p className="text-xs text-blue-600 font-semibold">Senior Technical SEO Strategist</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Specialist in Core Web Vitals, headless SSR hydration architectures, and enterprise crawl budget forensic audits.
                </p>
              </div>
              <Link href="/authors" className="text-xs font-semibold text-accent hover:underline shrink-0">
                Author Profile →
              </Link>
            </div>

            <div className="p-5 rounded-xl border border-border bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="font-serif font-bold text-base text-foreground">Rajesh Kumar</h4>
                <p className="text-xs text-red-600 font-semibold">Lead, Tamil & Indic Search Desk</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Consultant on regional search intent, transliteration indexation, and multilingual knowledge graphs.
                </p>
              </div>
              <Link href="/authors" className="text-xs font-semibold text-accent hover:underline shrink-0">
                Author Profile →
              </Link>
            </div>

            <div className="p-5 rounded-xl border border-border bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h4 className="font-serif font-bold text-base text-foreground">Elena Rostova</h4>
                <p className="text-xs text-purple-600 font-semibold">AI Search & GEO Lead Analyst</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Reverse-engineers Perplexity, ChatGPT Search, and Google AI Overviews citation patterns.
                </p>
              </div>
              <Link href="/authors" className="text-xs font-semibold text-accent hover:underline shrink-0">
                Author Profile →
              </Link>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="p-8 rounded-2xl bg-muted/40 border border-border text-center space-y-4">
          <h3 className="font-serif font-bold text-xl text-foreground">Have a Breaking Algorithm Tip?</h3>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mx-auto">
            Our editorial desk guarantees strict source confidentiality. Submit leaks, unexpected SERP anomalies, or research data.
          </p>
          <div className="flex items-center justify-center gap-4 pt-2">
            <Link
              href="/contact"
              className="px-5 py-2.5 rounded-lg bg-accent text-white font-semibold text-xs hover:bg-accent-hover transition-colors shadow"
            >
              Contact the Editorial Desk
            </Link>
            <Link
              href="/write-for-us"
              className="px-5 py-2.5 rounded-lg border border-border bg-card font-semibold text-xs hover:bg-muted transition-colors"
            >
              Submit Guest Analysis
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
