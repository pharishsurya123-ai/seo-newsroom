import React from "react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { Users, Twitter, Linkedin, ArrowRight, User } from "lucide-react";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "SEO Editorial Team & Search Analysts",
  description:
    "Meet the investigative journalists, Google algorithm researchers, and Technical SEO analysts authoring case studies and GEO guides at SEO Newsroom.",
  keywords: [
    "SEO editorial team",
    "Technical SEO analysts",
    "Google algorithm researchers",
    "E-E-A-T editorial masthead",
    "AI search specialists",
  ],
  alternates: { canonical: "/authors" },
  openGraph: {
    type: "website",
    url: "/authors",
    title: "SEO Editorial Team & Search Analysts | SEO Newsroom",
    description:
      "Meet the investigative journalists, Google algorithm researchers, and Technical SEO analysts authoring case studies and GEO guides at SEO Newsroom.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SEO Editorial Team & Search Analysts | SEO Newsroom",
    description:
      "Meet the investigative journalists, Google algorithm researchers, and Technical SEO analysts authoring case studies and GEO guides at SEO Newsroom.",
    images: ["/opengraph-image"],
  },
};

export default async function AuthorsPage() {
  const authors = await db.user.findMany({
    include: {
      _count: { select: { posts: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="py-12">
      <div className="container mx-auto px-4 max-w-7xl space-y-10">
        <header className="space-y-3 border-b border-border pb-6 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 text-accent text-xs font-bold uppercase tracking-wider">
            <Users className="w-3.5 h-3.5" />
            <span>The Masthead</span>
          </div>
          <h1 className="font-serif font-black text-3xl sm:text-4xl lg:text-5xl text-foreground tracking-tight">
            Editorial Staff & Analysts
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg">
            Our newsroom is powered by veteran technical SEOs, investigative journalists, and AI discovery researchers.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {authors.map((author) => (
            <div
              key={author.id}
              className="bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-lg transition-all group"
            >
              <div className="space-y-4">
                <div className="relative w-20 h-20 rounded-full overflow-hidden bg-muted border border-border mx-auto sm:mx-0">
                  {author.avatar ? (
                    <Image src={author.avatar} alt={author.name} fill className="object-cover" />
                  ) : (
                    <User className="w-10 h-10 m-5 text-muted-foreground" />
                  )}
                </div>

                <div className="space-y-1 text-center sm:text-left">
                  <h3 className="font-serif font-bold text-lg text-foreground group-hover:text-accent transition-colors">
                    {author.name}
                  </h3>
                  <div className="text-xs font-semibold text-accent uppercase tracking-wider">
                    {author.role === "ADMIN" ? "Editor-in-Chief" : author.role === "EDITOR" ? "Senior Editor" : "Contributing Analyst"}
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-3 pt-1 leading-relaxed">
                    {author.bio || "Staff analyst reporting on search engine technology."}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-border mt-4 flex items-center justify-between text-xs">
                <span className="font-mono text-muted-foreground">{author._count.posts} dispatches</span>
                <Link
                  href={`/authors/${author.id}`}
                  className="font-semibold text-accent hover:underline inline-flex items-center gap-0.5"
                >
                  <span>Profile</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
