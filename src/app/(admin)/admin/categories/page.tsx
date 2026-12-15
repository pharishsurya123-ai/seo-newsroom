import React from "react";
import { db } from "@/lib/db";
import { CategoriesManager } from "@/components/admin/CategoriesManager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await db.category.findMany({
    include: { _count: { select: { posts: true } } },
    orderBy: { order: "asc" },
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-foreground">
          Editorial Desks & Categories
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
          Configure site taxonomy, brand colors, navigation ordering, and meta descriptions.
        </p>
      </div>

      <CategoriesManager initialCategories={categories} />
    </div>
  );
}
