import React from "react";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { POST_CARD_SELECT } from "@/lib/post-queries";
import { ArticleCard } from "@/components/public/ArticleCard";
import { Globe, Languages } from "lucide-react";
import { buildBreadcrumbSchema } from "@/lib/schema";

export const revalidate = 300;

export const metadata: Metadata = {
  title: {
    absolute: "Tamil SEO Guide 2026: Google Ranking (தமிழ்) | SEO Newsroom",
  },
  description:
    "தமிழில் Google SEO, Keyword Research, Core Web Vitals, Search Console & AI Overviews (GEO) வழிகாட்டிகள்—உங்கள் வெப்சைட்டை Google-ல் ரேங்க் செய்யுங்கள்.",
  keywords: [
    "Tamil SEO guide",
    "Google SEO Tamil",
    "தமிழ் எஸ்சிஓ",
    "Tamil blog ranking tips",
    "Core Web Vitals Tamil",
    "AI Search GEO Tamil",
  ],
  alternates: { canonical: "/tamil" },
  openGraph: {
    type: "website",
    url: "/tamil",
    title: "Tamil SEO Guide 2026: Google Ranking (தமிழ்) | SEO Newsroom",
    description:
      "தமிழில் Google SEO, Keyword Research, Core Web Vitals, Search Console & AI Overviews (GEO) வழிகாட்டிகள்—உங்கள் வெப்சைட்டை Google-ல் ரேங்க் செய்யுங்கள்.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tamil SEO Guide 2026: Google Ranking (தமிழ்) | SEO Newsroom",
    description:
      "தமிழில் Google SEO, Keyword Research, Core Web Vitals, Search Console & AI Overviews (GEO) வழிகாட்டிகள்—உங்கள் வெப்சைட்டை Google-ல் ரேங்க் செய்யுங்கள்.",
    images: ["/opengraph-image"],
  },
};

export default async function TamilSectionPage() {
  const tamilPosts = await db.post.findMany({
    where: {
      status: "PUBLISHED",
      OR: [
        { isTamil: true },
        { category: { slug: "tamil" } },
      ],
    },
    select: POST_CARD_SELECT,
    orderBy: { publishedAt: "desc" },
  });

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Tamil SEO (தமிழ்)", path: "/tamil" },
  ]);

  return (
    <div className="py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="container mx-auto px-4 max-w-7xl space-y-8">
        <header className="space-y-3 border-b border-border pb-6 font-tamil">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/10 text-red-600 dark:text-red-400 text-xs font-bold uppercase tracking-wider font-sans">
            <Languages className="w-3.5 h-3.5" />
            <span>Tamil Language Search Desk</span>
          </div>
          <h1 className="font-serif font-black text-3xl sm:text-4xl lg:text-5xl text-foreground tracking-tight leading-snug">
            தமிழ் எஸ்சிஓ (Tamil SEO Newsroom)
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg max-w-3xl leading-relaxed">
            கூகுள் தரவரிசை அல்காரிதங்கள், தொழில்நுட்ப எஸ்சிஓ, மற்றும் பிராந்திய மொழி இணையதளங்களை முன்னிலைப்படுத்தும் பிரத்யேக உத்திகள்.
          </p>
          <div className="text-xs text-muted-foreground font-sans pt-1">
            Displaying {tamilPosts.length} native Tamil technical search publications
          </div>
        </header>

        {/* Article Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 font-tamil">
          {tamilPosts.map((post) => (
            <ArticleCard key={post.id} {...(post as any)} isTamil={true} />
          ))}
        </div>
      </div>
    </div>
  );
}
