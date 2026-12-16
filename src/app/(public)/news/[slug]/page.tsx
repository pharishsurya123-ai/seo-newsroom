import React from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import { LiquidImage } from "@/components/public/LiquidImage";
import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { formatDate, formatRelativeDate, formatFullDateWithTime } from "@/lib/utils";
import { ReadingProgressBar } from "@/components/public/ReadingProgressBar";
import { TableOfContents } from "@/components/public/TableOfContents";
import { ShareButtons } from "@/components/public/ShareButtons";
import { BookmarkButton } from "@/components/public/BookmarkButton";
import { CommentsSection } from "@/components/public/CommentsSection";
import { ArticleViewTracker } from "@/components/public/ArticleViewTracker";
import { ArticleCard } from "@/components/public/ArticleCard";
import { RelatedSeoToolBanner } from "@/components/public/RelatedSeoToolBanner";
import { ArticleTrustAndTldr } from "@/components/public/ArticleTrustAndTldr";
import { TopicClusterBox } from "@/components/public/TopicClusterBox";
import { getTopicClusterForPost } from "@/lib/topic-clusters";
import { buildArticleSchemaGraph } from "@/lib/schema";
import { getAuthorPublicSlug } from "@/lib/author-utils";
import { formatSerpTitle, resolveTitleString, formatSerpDescription } from "@/lib/seo-format";
import { Clock, Eye, Calendar, ArrowLeft, ArrowRight, User } from "lucide-react";

export const revalidate = 300;

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await db.post.findUnique({
    where: { slug: params.slug },
    include: {
      author: true,
      category: true,
      tags: { include: { tag: true } },
    },
  });

  if (!post) {
    return { title: "Article Not Found" };
  }

  const titleMeta = formatSerpTitle(post.metaTitle || post.title, post.title);
  const title = resolveTitleString(titleMeta);
  const description = formatSerpDescription(post.metaDescription, post.excerpt);
  const ogImg = post.ogImage || post.featuredImage || "/opengraph-image";
  const keywordList = Array.from(
    new Set([
      ...post.tags.map((t) => t.tag.name),
      post.category.name,
      "Google SEO News",
      "AI Overviews",
    ])
  ).slice(0, 8);

  return {
    title: titleMeta,
    description,
    alternates: {
      canonical: post.canonicalUrl || `/news/${post.slug}`,
    },
    openGraph: {
      title,
      description,
      type: "article",
      locale: post.isTamil ? "ta_IN" : "en_IN",
      url: `/news/${post.slug}`,
      section: post.category.name,
      tags: keywordList,
      publishedTime: post.publishedAt?.toISOString(),
      modifiedTime: post.updatedAt.toISOString(),
      authors: [post.author.name],
      images: [{ url: ogImg, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImg],
    },
  };
}

export default async function NewsArticlePage({ params }: Props) {
  const post = await db.post.findUnique({
    where: { slug: params.slug },
    include: {
      author: true,
      category: true,
      tags: { include: { tag: true } },
      comments: {
        where: { status: "APPROVED" },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!post || post.status === "DRAFT") {
    notFound();
  }

  // Topic Cluster Hub & Spoke Graph + Broken Link Auto-Repair
  const cluster = await getTopicClusterForPost(post);

  // Related articles in same category
  const relatedPosts = await db.post.findMany({
    where: {
      categoryId: post.categoryId,
      id: { not: post.id },
      status: "PUBLISHED",
    },
    include: {
      author: { select: { name: true, avatar: true } },
      category: { select: { name: true, slug: true, color: true } },
    },
    take: 3,
    orderBy: { publishedAt: "desc" },
  });

  // Next and Previous articles
  const prevPost = await db.post.findFirst({
    where: {
      status: "PUBLISHED",
      publishedAt: { lt: post.publishedAt || new Date() },
    },
    orderBy: { publishedAt: "desc" },
    select: { title: true, slug: true, type: true },
  });

  const nextPost = await db.post.findFirst({
    where: {
      status: "PUBLISHED",
      publishedAt: { gt: post.publishedAt || new Date() },
    },
    orderBy: { publishedAt: "asc" },
    select: { title: true, slug: true, type: true },
  });

  const resolvedImage = post.featuredImage
    ? post.featuredImage.startsWith("/")
      ? `https://seonewsroom.in${post.featuredImage}`
      : post.featuredImage
    : "https://seonewsroom.in/images/posts/px-5038526.webp";

  const jsonLd = buildArticleSchemaGraph({
    post,
    routeType: "news",
    resolvedImage,
  });

  return (
    <>
      <ReadingProgressBar />
      <ArticleViewTracker postId={post.id} path={`/news/${post.slug}`} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article lang={post.isTamil ? "ta" : undefined} className="py-8 lg:py-12">
        <div className="container mx-auto px-4 max-w-7xl">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground flex items-center gap-1.5 mb-6 flex-wrap">
            <Link href="/" className="hover:text-foreground">Home</Link>
            <span>/</span>
            <Link href="/news" className="hover:text-foreground">News</Link>
            <span>/</span>
            <Link href={`/category/${post.category.slug}`} className="hover:text-foreground font-medium" style={{ color: post.category.color }}>
              {post.category.name}
            </Link>
            <span>/</span>
            <span className="text-foreground/70 truncate max-w-xs">{post.title}</span>
          </nav>

          {/* Header Block */}
          <header className="space-y-4 max-w-4xl">
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                href={`/category/${post.category.slug}`}
                className="px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-white rounded"
                style={{ backgroundColor: post.category.color }}
              >
                {post.category.name}
              </Link>
              {post.breaking && (
                <span className="px-2 py-0.5 text-xs font-bold uppercase tracking-wider bg-accent text-white rounded">
                  Breaking
                </span>
              )}
              {post.isTamil && (
                <span className="px-2 py-0.5 text-xs font-bold uppercase tracking-wider bg-red-700 text-white rounded font-tamil">
                  தமிழ்
                </span>
              )}
            </div>

            <h1
              className={`font-serif font-black text-3xl sm:text-4xl lg:text-5xl leading-[1.18] text-foreground tracking-tight ${
                post.isTamil ? "font-tamil text-2xl sm:text-3xl lg:text-4xl" : ""
              }`}
            >
              {post.title}
            </h1>

            <p
              className={`text-lg sm:text-xl text-muted-foreground leading-relaxed font-normal ${
                post.isTamil ? "font-tamil text-base sm:text-lg" : ""
              }`}
            >
              {post.excerpt}
            </p>

            {/* Author & Metrics Bar */}
            <div className="py-4 border-y border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-3">
                <Link href={`/authors/${getAuthorPublicSlug(post.author.name)}`} className="relative w-10 h-10 rounded-full overflow-hidden bg-muted block shrink-0">
                  {post.author.avatar ? (
                    <Image src={post.author.avatar} alt={post.author.name} fill className="object-cover" />
                  ) : (
                    <User className="w-6 h-6 m-2 text-muted-foreground" />
                  )}
                </Link>
                <div>
                  <div className="flex items-center gap-1.5">
                    <Link href={`/authors/${getAuthorPublicSlug(post.author.name)}`} className="font-semibold text-foreground text-sm hover:text-accent transition-colors">
                      {post.author.name}
                    </Link>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-muted-foreground text-[11px] mt-0.5">
                    <span className="flex items-center gap-1 font-mono text-[11px] text-foreground font-semibold bg-muted/60 px-2 py-0.5 rounded">
                      <Calendar className="w-3.5 h-3.5 text-accent" />
                      Published {formatFullDateWithTime(post.publishedAt)}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {post.readTime} min read</span>
                    {post.views >= 100 && (
                      <>
                        <span>•</span>
                        <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {post.views.toLocaleString("en-IN")} views</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3">
                <BookmarkButton
                  post={{
                    id: post.id,
                    title: post.title,
                    slug: post.slug,
                    excerpt: post.excerpt,
                    featuredImage: post.featuredImage,
                    readTime: post.readTime,
                    publishedAt: post.publishedAt,
                    type: post.type,
                    category: post.category,
                    author: post.author,
                  }}
                />
                <ShareButtons title={post.title} />
              </div>
            </div>
          </header>

          {/* Featured Hero Banner with Liquid Fluid Water Effect & Editorial Topic Overlay */}
          {post.featuredImage && (
            <figure className="my-8 space-y-2">
              <div className="relative aspect-[21/9] w-full max-w-5xl rounded-2xl overflow-hidden bg-muted shadow-xl border border-border group">
                <LiquidImage
                  src={post.featuredImage}
                  alt={post.featuredImageAlt || post.title}
                  fill
                  priority
                  containerClassName="w-full h-full"
                  sizes="(max-width: 1200px) 100vw, 1200px"
                  className="object-cover"
                />
                {/* Sleek Gradient & Floating Editorial Topic Badge Banner */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-transparent pointer-events-none" />
                <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 pointer-events-none flex flex-col justify-end">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className="px-2.5 py-1 rounded text-white font-mono text-[10px] sm:text-xs font-bold uppercase tracking-wider shadow"
                      style={{ backgroundColor: post.category.color || "#C8102E" }}
                    >
                      {post.category.name}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-black/60 backdrop-blur-md text-white/90 font-mono text-[10px] tracking-wide border border-white/10">
                      SEARCH ENGINE DISPATCH
                    </span>
                  </div>
                  <h2 className="font-serif font-black text-white text-base sm:text-2xl lg:text-3xl leading-snug drop-shadow-md line-clamp-2 max-w-3xl">
                    {post.title}
                  </h2>
                </div>
              </div>
              {post.featuredImageAttribution && (
                <figcaption className="text-[11px] text-muted-foreground max-w-5xl px-1">
                  {post.featuredImageAlt ? `${post.featuredImageAlt} • ` : ""}
                  {post.featuredImageAttribution}
                </figcaption>
              )}
            </figure>
          )}

          {/* Content Layout Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-8 items-start">
            {/* Main Article Body (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              <ArticleTrustAndTldr
                excerpt={post.excerpt}
                contentHtml={post.content}
                updatedAt={post.updatedAt}
                authorName={post.author.name}
                isTamil={post.isTamil}
              />

              <div
                className={`article-prose ${post.isTamil ? "font-tamil" : ""}`}
                dangerouslySetInnerHTML={{ __html: cluster.repairedHtml }}
              />

              {/* Hub & Spoke Topic Cluster Navigation */}
              <TopicClusterBox cluster={cluster} isTamil={post.isTamil} />

              {/* Tags Section */}
              <RelatedSeoToolBanner categorySlug={post.category.slug} isTamil={post.isTamil} />

              {post.tags.length > 0 && (
                <div className="mt-10 pt-6 border-t border-border flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-1">
                    Filed Under:
                  </span>
                  {post.tags.map(({ tag }) => (
                    <Link
                      key={tag.id}
                      href={`/tag/${tag.slug}`}
                      className="px-3 py-1 rounded-full text-xs font-medium bg-muted hover:bg-accent hover:text-white transition-colors"
                    >
                      #{tag.name}
                    </Link>
                  ))}
                </div>
              )}

              {/* Next / Previous Article Navigation */}
              <div className="mt-12 pt-8 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-4">
                {prevPost ? (
                  <Link
                    href={`/${prevPost.type.toLowerCase()}/${prevPost.slug}`}
                    className="p-4 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors group flex flex-col justify-between"
                  >
                    <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1 mb-1">
                      <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
                      Previous Article
                    </span>
                    <span className="font-serif font-bold text-sm text-foreground group-hover:text-accent transition-colors line-clamp-2">
                      {prevPost.title}
                    </span>
                  </Link>
                ) : <div />}

                {nextPost ? (
                  <Link
                    href={`/${nextPost.type.toLowerCase()}/${nextPost.slug}`}
                    className="p-4 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors group flex flex-col justify-between text-right"
                  >
                    <span className="text-xs font-semibold text-muted-foreground flex items-center justify-end gap-1 mb-1">
                      Next Article
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </span>
                    <span className="font-serif font-bold text-sm text-foreground group-hover:text-accent transition-colors line-clamp-2">
                      {nextPost.title}
                    </span>
                  </Link>
                ) : <div />}
              </div>

              {/* Author Bio Box */}
              <div className="mt-12 p-6 rounded-2xl border border-border bg-card flex flex-col sm:flex-row gap-5 items-start">
                <div className="relative w-16 h-16 rounded-full overflow-hidden bg-muted shrink-0">
                  {post.author.avatar ? (
                    <Image src={post.author.avatar} alt={post.author.name} fill className="object-cover" />
                  ) : (
                    <User className="w-10 h-10 m-3 text-muted-foreground" />
                  )}
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif font-bold text-lg text-foreground">{post.author.name}</h3>
                    <span className="text-xs px-2 py-0.5 rounded bg-accent/10 text-accent font-semibold">{post.author.role}</span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {post.author.bio || "Senior editorial analyst at SEO Newsroom tracking global search algorithms and search engine architecture."}
                  </p>
                  <div className="pt-1">
                    <Link href={`/authors/${post.author.id}`} className="text-xs font-semibold text-accent hover:underline inline-flex items-center gap-1">
                      View all dispatches by {post.author.name} <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Comments Section with Working Submission */}
              <CommentsSection postId={post.id} initialComments={post.comments} />
            </div>

            {/* Sidebar (4 cols) */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              <TableOfContents contentHtml={post.content} isTamil={post.isTamil} />

              {/* Related Stories */}
              {relatedPosts.length > 0 && (
                <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-4">
                  <h3 className="font-serif font-bold text-base text-foreground pb-2 border-b border-border">
                    Related {post.category.name} Stories
                  </h3>
                  <div className="space-y-4">
                    {relatedPosts.map((rel) => {
                      const relUrl = rel.type === "BLOG" ? `/blog/${rel.slug}` : `/news/${rel.slug}`;
                      return (
                        <div key={rel.id} className="group">
                          <Link href={relUrl}>
                            <h4 className="font-serif font-bold text-sm text-foreground group-hover:text-accent transition-colors leading-snug line-clamp-2 mb-1">
                              {rel.title}
                            </h4>
                          </Link>
                          <div className="text-[11px] text-muted-foreground flex items-center gap-2">
                            <span>{formatRelativeDate(rel.publishedAt)}</span>
                            <span>•</span>
                            <span>{rel.readTime}m read</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quick SEO Tools Widget */}
              <div className="bg-gradient-to-br from-ink-900 to-ink-950 text-white rounded-xl p-5 border border-ink-800 space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  SEO Practitioner Suite
                </span>
                <h4 className="font-serif font-bold text-lg leading-snug text-white">
                  Audit Any Website in 5 Seconds
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Run a live crawl to check title length, canonicals, H1-H6 hierarchy, images alt tags, and JSON-LD schemas.
                </p>
                <Link
                  href="/tools/seo-checker"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold transition-colors shadow"
                >
                  <span>Launch SEO Checker</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </article>
    </>
  );
}
