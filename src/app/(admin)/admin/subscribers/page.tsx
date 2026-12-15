import React from "react";
import { db } from "@/lib/db";
import { SubscribersManager } from "@/components/admin/SubscribersManager";

export const dynamic = "force-dynamic";

export default async function AdminSubscribersPage() {
  const subscribers = await db.subscriber.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-foreground">
          Newsletter Dispatch Registry
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
          Manage reader email subscriptions, export audiences, import CSV lists, and trigger test broadcasts.
        </p>
      </div>

      <SubscribersManager initialSubscribers={subscribers} />
    </div>
  );
}
