import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { POST_CARD_SELECT } from "@/lib/post-queries";
import { ArticleCard } from "@/components/public/ArticleCard";
import { Tag as TagIcon } from "lucide-react";
import { formatSerpTitle, resolveTitleString, formatSerpDescription } from "@/lib/seo-format";

export const revalidate = 300;

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tag = await db.tag.findUnique({
    where: { slug: params.slug },
    include: {
      _count: {
        select: { posts: { where: { post: { status: "PUBLISHED" } } } },
      },
    },
  });

  if (!tag) return { title: "Tag Not Found" };

  const titleMeta = formatSerpTitle(`${tag.name} SEO Guides & News`);
  const titleStr = resolveTitleString(titleMeta);
  const desc = formatSerpDescription(
    `Browse verified ${tag.name} SEO research, Google algorithm impact studies, and actionable Generative Engine Optimization guides on SEO Newsroom.`,
    `Browse verified ${tag.name} SEO guides and news on SEO Newsroom.`
  );

  return {
    title: titleMeta,
    description: desc,
    keywords: [tag.name, `${tag.name} guides`, "Google SEO", "AI Overviews"],
    alternates: { canonical: `/tag/${tag.slug}` },
    openGraph: {
      type: "website",
      url: `/tag/${tag.slug}`,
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
    robots: {
      index: tag._count.posts >= 2,
      follow: true,
    },
  };
}

export default async function TagPage({ params }: Props) {
  const tag = await db.tag.findUnique({
    where: { slug: params.slug },
    include: {
      posts: {
        include: {
          post: {
            select: POST_CARD_SELECT,
          },
        },
      },
    },
  });

  if (!tag) {
    notFound();
  }

  const publishedPosts = tag.posts
    .map((pt) => pt.post)
    .filter((p) => p.status === "PUBLISHED");

  return (
    <div className="py-10">
      <div className="container mx-auto px-4 max-w-7xl space-y-8">
        <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground flex items-center gap-1.5">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <span className="text-foreground font-medium">Tag: #{tag.name}</span>
        </nav>

        <header className="space-y-3 border-b border-border pb-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
            <TagIcon className="w-3.5 h-3.5" />
            <span>Topic Tag</span>
          </div>
          <h1 className="font-serif font-black text-3xl sm:text-4xl text-foreground tracking-tight">
            #{tag.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            Displaying {publishedPosts.length} dispatches filed under this topic.
          </p>
        </header>

        {publishedPosts.length === 0 ? (
          <div className="py-16 text-center border rounded-2xl bg-card">
            <p className="text-muted-foreground">No published articles under this tag.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedPosts.map((post) => (
              <ArticleCard key={post.id} {...(post as any)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
