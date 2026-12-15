import React from "react";
import { db } from "@/lib/db";
import { TagsManager } from "@/components/admin/TagsManager";

export const dynamic = "force-dynamic";

export default async function AdminTagsPage() {
  const tags = await db.tag.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-foreground">
          Topic Tags & Ontology
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
          Manage entity tags, keyword clusters, and article tagging taxonomy.
        </p>
      </div>

      <TagsManager initialTags={tags} />
    </div>
  );
}
