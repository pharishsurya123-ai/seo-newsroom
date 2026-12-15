import React from "react";
import Link from "next/link";
import { db } from "@/lib/db";
import { PostsDataTable } from "@/components/admin/PostsDataTable";
import { PenSquare, FileText } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminPostsPage() {
  const posts = await db.post.findMany({
    include: {
      category: { select: { id: true, name: true, color: true } },
      author: { select: { id: true, name: true, email: true } },
    },
    orderBy: { publishedAt: "desc" },
  });

  const categories = await db.category.findMany({
    select: { id: true, name: true, color: true },
    orderBy: { order: "asc" },
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-black text-2xl sm:text-3xl text-foreground">
            Articles & News Archive
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Manage editorial dispatches, drafts, scheduled releases, and live categories.
          </p>
        </div>

        <Link
          href="/admin/posts/new"
          className="px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-xs transition-colors shadow flex items-center gap-1.5 self-start sm:self-auto"
        >
          <PenSquare className="w-4 h-4" />
          <span>Compose New Dispatch</span>
        </Link>
      </div>

      <PostsDataTable initialPosts={posts as any} categories={categories} />
    </div>
  );
}
