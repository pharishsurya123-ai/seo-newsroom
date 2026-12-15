import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Read SEO Newsroom's privacy policy detailing site audit telemetry handling, newsletter subscriber privacy, analytics cookies, and GDPR user rights.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    type: "website",
    url: "/privacy",
    title: "Privacy Policy | SEO Newsroom",
    description:
      "Read SEO Newsroom's privacy policy detailing site audit telemetry handling, newsletter subscriber privacy, analytics cookies, and GDPR user rights.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Privacy Policy | SEO Newsroom",
    description:
      "Read SEO Newsroom's privacy policy detailing site audit telemetry handling, newsletter subscriber privacy, analytics cookies, and GDPR user rights.",
    images: ["/opengraph-image"],
  },
};

export default function PrivacyPage() {
  return (
    <div className="py-12">
      <div className="container mx-auto px-4 max-w-3xl space-y-8">
        <header className="border-b border-border pb-6 space-y-2">
          <h1 className="font-serif font-black text-3xl sm:text-4xl text-foreground tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs text-muted-foreground">Effective Date: January 1, 2026</p>
        </header>

        <div className="article-prose text-sm space-y-6">
          <p>
            At SEO Newsroom, we believe in radical transparency regarding reader privacy. This document outlines how our servers log telemetry and how subscriber information is guarded.
          </p>

          <h2>1. Information We Collect</h2>
          <p>
            When you subscribe to our newsletter or leave a public comment, we collect your email address and submitted name. We never sell, rent, or trade subscriber contact records to third-party data brokers or marketing networks.
          </p>

          <h2>2. Tool Telemetry & Crawling</h2>
          <p>
            When utilizing our Live Website SEO Checker or Robots.txt Validator, our servers temporarily fetch public HTTP headers and HTML markup from the specified target URL. We store execution duration metrics to prevent abusive request flooding.
          </p>

          <h2>3. Cookies & Local Storage</h2>
          <p>
            We use client-side <code>localStorage</code> to store your saved article bookmarks and light/dark theme preference. This data remains entirely on your device and is not transmitted to external advertising networks.
          </p>

          <h2>4. Unsubscribe Rights</h2>
          <p>
            Every dispatch sent from our editorial desk includes an automated, one-click unsubscribe mechanism. You may also contact our data privacy officer at privacy@seonewsroom.com to request complete data deletion.
          </p>
        </div>
      </div>
    </div>
  );
}
