import React from "react";
import { db } from "@/lib/db";
import { PostEditor } from "@/components/admin/PostEditor";

export const dynamic = "force-dynamic";

export default async function NewPostPage() {
  const categories = await db.category.findMany({
    select: { id: true, name: true },
    orderBy: { order: "asc" },
  });

  const allTags = await db.tag.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return <PostEditor categories={categories} allTags={allTags} />;
}
