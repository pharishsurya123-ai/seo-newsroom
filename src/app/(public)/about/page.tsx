import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, Newspaper, Award, Search, Users, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "About, Editorial Policy & Search Lab",
  description:
    "Inside SEO Newsroom's editorial policy, transparent sourcing standards, Google Search telemetry tools, and E-E-A-T testing led by Harish SEO.",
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
            <h3 className="font-serif font-bold text-lg text-foreground">Primary Source Citations</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Algorithm reporting references official Google Search Central documentation and the Google Search Status Dashboard rather than unverified rumor claims.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-border bg-card space-y-2">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 w-fit mb-3">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-foreground">Zero Paid Backlinks</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              We strictly reject paid guest posts, sponsored link insertions, and affiliate tool rankings. Free tools rely on live HTTP, DNS, RDAP, and crawl inspections.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-border bg-card space-y-2">
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 w-fit mb-3">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-serif font-bold text-lg text-foreground">India &amp; Tamil Search Focus</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Practical Search Console diagnostics, Core Web Vitals optimization, and native Tamil SEO playbooks built for Indian businesses and digital publishers.
            </p>
          </div>
        </section>

        {/* Masthead & Editorial Policy */}
        <section className="space-y-6 pt-6 border-t border-border">
          <h2 className="font-serif font-black text-2xl sm:text-3xl text-foreground tracking-tight">
            Founder, Editor &amp; Editorial Policy
          </h2>

          <div className="space-y-4">
            <div className="p-6 rounded-xl border border-border bg-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-serif font-bold text-lg text-foreground">Harish SEO</h3>
                <p className="text-xs text-accent font-semibold">Founder, Managing Editor &amp; Technical SEO Practitioner</p>
                <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed max-w-2xl">
                  Leads technical SEO engineering, live Search Console indexing diagnostics, Core Web Vitals optimization, and Tamil SEO education across seonewsroom.in.
                </p>
              </div>
              <Link href="/authors/harish-seo" className="text-xs font-semibold text-accent hover:underline shrink-0">
                Author Profile →
              </Link>
            </div>

            <div className="p-5 rounded-xl border border-border bg-muted/30 space-y-2">
              <h3 className="font-serif font-bold text-base text-foreground">Editorial Standards &amp; Corrections Policy</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Every article displays clear IST publication and update timestamps, distinguishes verified technical facts from industry commentary, and undergoes factual updates whenever Google updates Search documentation. Readers can report inaccuracies anytime via our Contact Desk.
              </p>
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
