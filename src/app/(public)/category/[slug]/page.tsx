import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { POST_CARD_SELECT } from "@/lib/post-queries";
import { ArticleCard } from "@/components/public/ArticleCard";
import { FolderOpen, Layers, Star, ArrowRight } from "lucide-react";
import { buildBreadcrumbSchema } from "@/lib/schema";
import { formatSerpTitle, resolveTitleString, formatSerpDescription } from "@/lib/seo-format";

export const revalidate = 300;

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await db.category.findUnique({
    where: { slug: params.slug },
  });

  if (!category) return { title: "Category Not Found" };

  const titleMeta = formatSerpTitle(`${category.name} News & SEO Guides`);
  const titleStr = resolveTitleString(titleMeta);
  const desc = formatSerpDescription(
    category.description && category.description.length >= 110 ? category.description : null,
    `Explore breaking ${category.name} news, Google Core Update insights, AI Overviews & GEO strategies, and technical checklists from SEO Newsroom.`
  );

  return {
    title: titleMeta,
    description: desc,
    keywords: [
      category.name,
      `${category.name} guides`,
      "Google SEO",
      "AI Overviews",
      "Technical SEO",
    ],
    alternates: { canonical: `/category/${category.slug}` },
    openGraph: {
      type: "website",
      url: `/category/${category.slug}`,
      title: titleStr,
      description: desc,
      images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: titleStr,
      description: desc,
      images: ["/opengraph-image"],
    },
  };
}

export default async function CategoryPage({ params }: Props) {
  const category = await db.category.findUnique({
    where: { slug: params.slug },
    include: {
      posts: {
        where: { status: "PUBLISHED" },
        select: POST_CARD_SELECT,
        orderBy: { publishedAt: "desc" },
      },
    },
  });

  if (!category) {
    notFound();
  }

  const breadcrumbJsonLd = buildBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: category.name, path: `/category/${category.slug}` },
  ]);

  const categoryJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${category.name} — SEO News & Guides`,
    url: `https://seonewsroom.in/category/${category.slug}`,
    description:
      category.description ||
      `Explore breaking ${category.name} news, Google Core Update insights, and GEO guides.`,
    isPartOf: { "@id": "https://seonewsroom.in/#website" },
    numberOfItems: category.posts.length,
  };

  return (
    <div className="py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              { "@type": breadcrumbJsonLd["@type"], itemListElement: breadcrumbJsonLd.itemListElement },
              {
                "@type": categoryJsonLd["@type"],
                name: categoryJsonLd.name,
                url: categoryJsonLd.url,
                description: categoryJsonLd.description,
                isPartOf: categoryJsonLd.isPartOf,
                numberOfItems: categoryJsonLd.numberOfItems,
              },
            ],
          }),
        }}
      />
      <div className="container mx-auto px-4 max-w-7xl space-y-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground flex items-center gap-1.5">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <span className="text-foreground font-medium">{category.name}</span>
        </nav>

        {/* Header */}
        <header className="space-y-3 border-b border-border pb-6">
          <div className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: category.color }}
            />
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Editorial Category
            </span>
          </div>

          <h1 className="font-serif font-black text-3xl sm:text-4xl lg:text-5xl text-foreground tracking-tight">
            {category.name}
          </h1>

          {category.description && (
            <p className="text-muted-foreground text-base sm:text-lg max-w-3xl leading-relaxed">
              {category.description}
            </p>
          )}

          <div className="text-xs text-muted-foreground pt-1 flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
              <Layers className="w-3.5 h-3.5 text-accent" />
              Topic Cluster Hub: {category.posts.length} interconnected guides
            </span>
          </div>
        </header>

        {/* Cluster Pillar Guide Spotlight */}
        {category.posts.length > 0 && (() => {
          const pillar =
            category.posts.find((p) => p.type === "BLOG") ||
            category.posts[0];
          const pillarHref = `/${pillar.type === "BLOG" ? "blog" : "news"}/${pillar.slug}`;
          return (
            <div className="rounded-2xl border border-accent/25 bg-accent/5 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-accent">
                  <Star className="w-3.5 h-3.5 fill-accent" />
                  <span>Cornerstone Cluster Pillar</span>
                </div>
                <Link href={pillarHref} className="block font-serif font-black text-xl sm:text-2xl text-foreground hover:text-accent transition-colors">
                  {pillar.title}
                </Link>
                <p className="text-sm text-muted-foreground line-clamp-2">{pillar.excerpt}</p>
              </div>
              <Link
                href={pillarHref}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white text-xs font-bold shrink-0 self-start md:self-center"
              >
                <span>Read Pillar Guide</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          );
        })()}

        {/* Articles Grid */}
        {category.posts.length === 0 ? (
          <div className="py-20 text-center border rounded-2xl bg-card">
            <FolderOpen className="w-12 h-12 mx-auto text-muted-foreground/40 mb-3" />
            <h3 className="font-serif font-bold text-lg text-foreground">No articles published yet</h3>
            <p className="text-sm text-muted-foreground mt-1">Check back shortly for new reporting in this desk.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {category.posts.map((post) => (
              <ArticleCard key={post.id} {...(post as any)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
