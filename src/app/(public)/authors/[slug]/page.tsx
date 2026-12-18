import React from "react";
import { notFound, permanentRedirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { POST_CARD_SELECT } from "@/lib/post-queries";
import { ArticleCard } from "@/components/public/ArticleCard";
import { Twitter, Linkedin, User } from "lucide-react";
import { formatSerpTitle, resolveTitleString, formatSerpDescription } from "@/lib/seo-format";
import {
  getAuthorPublicSlug,
  normalizeLinkedinHref,
  normalizeTwitterHref,
} from "@/lib/author-utils";

export const revalidate = 300;

interface Props {
  params: { slug: string };
}

async function resolveAuthorByParam(slugParam: string) {
  const cleanParam = slugParam.toLowerCase();
  const users = await db.user.findMany({
    include: {
      posts: {
        where: { status: "PUBLISHED" },
        select: POST_CARD_SELECT,
        orderBy: { publishedAt: "desc" },
      },
    },
  });

  const direct = users.find(
    (u) =>
      u.id === slugParam ||
      getAuthorPublicSlug(u.name) === cleanParam ||
      u.email.toLowerCase().startsWith(cleanParam)
  );
  if (direct) return direct;

  if (cleanParam === "harish-seo" || cleanParam === "harish-p") {
    return users.find((u) => u.role === "ADMIN") || users[0] || null;
  }
  return null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const author = await resolveAuthorByParam(params.slug);
  if (!author) return { title: "Author Not Found" };

  const cleanSlug =
    params.slug.toLowerCase() === "harish-seo" || params.slug.toLowerCase() === "harish-p"
      ? "harish-seo"
      : getAuthorPublicSlug(author.name);
  const displayName =
    (params.slug.toLowerCase() === "harish-seo" || params.slug.toLowerCase() === "harish-p") &&
    !/harish/i.test(author.name)
      ? "Harish SEO"
      : author.name;

  const titleMeta = formatSerpTitle(`${displayName} — SEO Analyst & Managing Editor`);
  const titleStr = resolveTitleString(titleMeta);
  const desc = formatSerpDescription(
    author.bio,
    `Read technical SEO investigations, Google Core Update analyses, and AI Overviews GEO guides authored by ${displayName} at SEO Newsroom.`
  );
  const ogImg = author.avatar || "/opengraph-image";

  return {
    title: titleMeta,
    description: desc,
    alternates: { canonical: `/authors/${cleanSlug}` },
    openGraph: {
      type: "profile",
      url: `/authors/${cleanSlug}`,
      title: titleStr,
      description: desc,
      images: [{ url: ogImg }],
    },
    twitter: {
      card: "summary_large_image",
      title: titleStr,
      description: desc,
      images: [ogImg],
    },
  };
}

export default async function AuthorProfilePage({ params }: Props) {
  const author = await resolveAuthorByParam(params.slug);

  if (!author) {
    notFound();
  }

  const canonicalSlug = getAuthorPublicSlug(author.name);
  if (params.slug === author.id && canonicalSlug && params.slug !== canonicalSlug) {
    permanentRedirect(`/authors/${canonicalSlug}`);
  }

  const isHarishRoute =
    params.slug.toLowerCase() === "harish-seo" || params.slug.toLowerCase() === "harish-p";
  const displayName =
    isHarishRoute && !/harish/i.test(author.name) ? "Harish SEO" : author.name;
  const activeSlug = isHarishRoute ? "harish-seo" : canonicalSlug;

  const linkedinHref = normalizeLinkedinHref(author.linkedin);
  const twitterHref = normalizeTwitterHref(author.twitter);
  const sameAs = [linkedinHref, twitterHref].filter((v): v is string => Boolean(v));

  const profileJsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    mainEntity: {
      "@type": "Person",
      name: displayName,
      url: `https://seonewsroom.in/authors/${activeSlug}`,
      description:
        author.bio ||
        "Founder & Technical SEO practitioner covering Search Console indexing, Core Web Vitals, and Tamil SEO.",
      ...(sameAs.length > 0 ? { sameAs } : {}),
      worksFor: { "@id": "https://seonewsroom.in/#organization" },
    },
  };

  return (
    <div className="py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profileJsonLd) }}
      />
      <div className="container mx-auto px-4 max-w-7xl space-y-10">
        {/* Author Bio Header Card */}
        <div className="bg-card border border-border rounded-2xl p-6 sm:p-10 shadow-sm flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8 text-center sm:text-left">
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full overflow-hidden bg-muted shrink-0 border-2 border-border shadow-md">
            {author.avatar ? (
              <Image src={author.avatar} alt={displayName} fill className="object-cover" />
            ) : (
              <User className="w-16 h-16 m-6 text-muted-foreground" />
            )}
          </div>

          <div className="space-y-3 flex-1">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <h1 className="font-serif font-black text-2xl sm:text-3xl text-foreground">
                {displayName}
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-accent/10 text-accent font-semibold text-xs self-center sm:self-auto">
                {author.role === "ADMIN"
                  ? "Founder & Managing Editor"
                  : author.role === "EDITOR"
                    ? "Senior Editor"
                    : "Contributing Analyst"}
              </span>
            </div>

            <p className="text-muted-foreground text-sm sm:text-base leading-relaxed max-w-2xl">
              {author.bio ||
                "Technical SEO practitioner covering Search Console indexing diagnostics, Core Web Vitals optimization, and Tamil SEO."}
            </p>

            <div className="flex items-center gap-3 justify-center sm:justify-start pt-2">
              {twitterHref && (
                <a
                  href={twitterHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-muted hover:bg-accent hover:text-white transition-colors text-xs flex items-center gap-1.5"
                >
                  <Twitter className="w-3.5 h-3.5" />
                  <span>{author.twitter}</span>
                </a>
              )}
              {linkedinHref && (
                <a
                  href={linkedinHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-muted hover:bg-accent hover:text-white transition-colors text-xs flex items-center gap-1.5"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                  <span>LinkedIn</span>
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Authored Dispatches Grid */}
        <div className="space-y-4">
          <div className="border-b border-border pb-3 flex items-center justify-between">
            <h2 className="font-serif font-bold text-xl text-foreground">
              Published Dispatches &amp; Investigations ({author.posts.length})
            </h2>
          </div>

          {author.posts.length === 0 ? (
            <div className="py-16 text-center border rounded-2xl bg-card">
              <p className="text-muted-foreground">No published dispatches found for this author.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {author.posts.map((post) => (
                <ArticleCard key={post.id} {...(post as any)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
