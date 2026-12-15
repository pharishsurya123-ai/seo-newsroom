import React from "react";
import type { Metadata } from "next";
import { ContactFormClient } from "@/components/public/ContactFormClient";
import { Mail } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact Editorial Desk & News Tips",
  description:
    "Reach the SEO Newsroom editorial team for Google algorithm news tips, research collaborations, editorial corrections, and technical SEO press inquiries.",
  keywords: [
    "contact editorial desk",
    "submit SEO news tip",
    "search research collaboration",
    "technical SEO press inquiry",
  ],
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website",
    url: "/contact",
    title: "Contact Editorial Desk & News Tips | SEO Newsroom",
    description:
      "Reach the SEO Newsroom editorial team for Google algorithm news tips, research collaborations, editorial corrections, and technical SEO press inquiries.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact Editorial Desk & News Tips | SEO Newsroom",
    description:
      "Reach the SEO Newsroom editorial team for Google algorithm news tips, research collaborations, editorial corrections, and technical SEO press inquiries.",
    images: ["/opengraph-image"],
  },
};

export default function ContactPage() {
  return (
    <div className="py-12">
      <div className="container mx-auto px-4 max-w-5xl space-y-8">
        <header className="space-y-2 border-b border-border pb-6">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
            <Mail className="w-3.5 h-3.5" />
            <span>Direct Inquiries</span>
          </div>
          <h1 className="font-serif font-black text-3xl sm:text-4xl lg:text-5xl text-foreground tracking-tight">
            Contact the SEO Newsroom Desk
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base max-w-2xl">
            We value tips, questions, correction notices, and research collaboration proposals.
          </p>
        </header>

        <ContactFormClient />
      </div>
    </div>
  );
}
