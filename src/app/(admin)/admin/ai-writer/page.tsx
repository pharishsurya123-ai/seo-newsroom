import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { AiWriterClient } from "@/components/admin/AiWriterClient";

export const metadata = {
  title: "AI Auto-Blogger Studio | SEO Newsroom Admin",
  description: "Generate expert SEO articles with Groq, internal linking, and editorial approval workflow",
};

export const dynamic = "force-dynamic";

export default async function AiWriterPage() {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect("/admin/login");
  }

  const [categories, rawDrafts] = await Promise.all([
    db.category.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true, slug: true },
    }),
    db.post.findMany({
      where: { status: "DRAFT" },
      include: {
        category: true,
        author: { select: { id: true, name: true, email: true } },
        tags: { include: { tag: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const initialDrafts = rawDrafts.map((d) => {
    // Extract internal links from HTML
    const linkMatches: { title: string; href: string }[] = [];
    const linkRegex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>(.*?)<\/a>/gi;
    let match;
    while ((match = linkRegex.exec(d.content)) !== null) {
      linkMatches.push({
        href: match[1],
        title: match[2].replace(/<[^>]*>/g, "").trim(),
      });
    }

    const wordCount = d.content.replace(/<[^>]*>/g, " ").trim().split(/\s+/).filter(Boolean).length;

    return {
      id: d.id,
      title: d.title,
      slug: d.slug,
      type: d.type,
      isTamil: d.isTamil,
      excerpt: d.excerpt,
      content: d.content,
      metaTitle: d.metaTitle || d.title,
      metaDescription: d.metaDescription || d.excerpt,
      featuredImage: d.featuredImage,
      readTime: d.readTime,
      wordCount,
      category: d.category,
      author: d.author,
      tags: d.tags.map((t) => t.tag.name),
      internalLinks: linkMatches,
      createdAt: d.createdAt.toISOString(),
    };
  });

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      <AiWriterClient categories={categories} initialDrafts={initialDrafts} />
    </div>
  );
}
