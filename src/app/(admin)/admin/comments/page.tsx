import React from "react";
import { db } from "@/lib/db";
import { CommentsManager } from "@/components/admin/CommentsManager";

export const dynamic = "force-dynamic";

export default async function AdminCommentsPage() {
  const comments = await db.comment.findMany({
    include: {
      post: { select: { id: true, title: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-foreground">
          Reader Comments & Moderation
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
          Review reader inquiries, filter spam backlink attempts, and publish authoritative editorial replies.
        </p>
      </div>

      <CommentsManager initialComments={comments as any} />
    </div>
  );
}
