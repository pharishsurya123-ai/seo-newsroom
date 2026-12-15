import React from "react";
import { db } from "@/lib/db";
import { UpdatesManager } from "@/components/admin/UpdatesManager";

export const dynamic = "force-dynamic";

export default async function AdminUpdatesPage() {
  const updates = await db.updateEntry.findMany({
    orderBy: { releaseDate: "desc" },
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-foreground">
          Google Update Tracker Manager
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
          Record algorithm updates, modify rollout statuses, and publish forensic SERP analysis breakdowns.
        </p>
      </div>

      <UpdatesManager initialUpdates={updates} />
    </div>
  );
}
