import React from "react";
import { db } from "@/lib/db";
import { MediaLibraryClient } from "@/components/admin/MediaLibraryClient";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const assets = await db.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-foreground">
          Media Assets & Image Library
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
          Upload infographics, photography, and charts. Manage alt text tags and public permalinks.
        </p>
      </div>

      <MediaLibraryClient initialAssets={assets} />
    </div>
  );
}
