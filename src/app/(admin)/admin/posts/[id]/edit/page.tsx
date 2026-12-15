import React from "react";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { PostEditor } from "@/components/admin/PostEditor";

export const dynamic = "force-dynamic";

interface Props {
  params: { id: string };
}

export default async function EditPostPage({ params }: Props) {
  const post = await db.post.findUnique({
    where: { id: params.id },
    include: {
      tags: { select: { tagId: true } },
    },
  });

  if (!post) {
    notFound();
  }

  const categories = await db.category.findMany({
    select: { id: true, name: true },
    orderBy: { order: "asc" },
  });

  const allTags = await db.tag.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  return <PostEditor post={post} categories={categories} allTags={allTags} />;
}
