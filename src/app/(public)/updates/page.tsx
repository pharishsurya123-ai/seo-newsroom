import React from "react";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { UpdateTrackerClient } from "@/components/public/UpdateTrackerClient";
import { fetchMergedGoogleUpdates } from "@/lib/google-status-live";
import { TrendingUp } from "lucide-react";
import { buildBreadcrumbSchema } from "@/lib/schema";

export const revalidate = 300;

export const metadata: Metadata = {
  title: {
    absolute: "Google Algorithm Updates 2026: Live Tracker | SEO Newsroom",
  },
  description:
    "Monitor confirmed Google Core, Spam, and Helpful Content updates in 2026. Review SERP volatility signals, rollout timelines & tested recovery steps.",
  keywords: [
    "Google algorithm updates 2026",
    "Google Core Update tracker",
    "SERP volatility monitor",
    "Google Spam Update recovery",
    "Helpful Content ranking signals",
    "AI Overviews rollout tracker",
  ],
  alternates: { canonical: "/updates" },
  openGraph: {
    type: "website",
    url: "/updates",
    title: "Google Algorithm Updates 2026: Live Tracker | SEO Newsroom",
    description:
      "Monitor confirmed Google Core, Spam, and Helpful Content updates in 2026. Review SERP volatility signals, rollout timelines & tested recovery steps.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Google Algorithm Updates 2026: Live Tracker | SEO Newsroom",
    description:
      "Monitor confirmed Google Core, Spam, and Helpful Content updates in 2026. Review SERP volatility signals, rollout timelines & tested recovery steps.",
    images: ["/opengraph-image"],
  },
};

export default async function UpdatesPage() {
  const dbUpdates = await db.updateEntry.findMany({
    orderBy: { releaseDate: "desc" },
  });
  const updates = await fetchMergedGoogleUpdates(dbUpdates);

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Google Algorithm Updates 2026", path: "/updates" },
  ]);

  return (
    <div className="py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="container mx-auto px-4 max-w-5xl space-y-8">
        <header className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-bold uppercase tracking-wider">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Algorithm Volatility Telemetry</span>
          </div>
          <h1 className="font-serif font-black text-3xl sm:text-4xl lg:text-5xl text-foreground tracking-tight">
            Google Algorithm Update Tracker
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg max-w-2xl leading-relaxed">
            Track confirmed and unconfirmed search algorithm shifts. Analyze targets, timeline progressions, and forensic impact data.
          </p>
        </header>

        <UpdateTrackerClient updates={updates} />
      </div>
    </div>
  );
}
