import React from "react";
import { db } from "@/lib/db";
import { MessagesManager } from "@/components/admin/MessagesManager";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const messages = await db.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-foreground">
          Editorial Inquiries & Contributor Pitches
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
          Review submissions received through the public Contact and Write For Us portals.
        </p>
      </div>

      <MessagesManager initialMessages={messages} />
    </div>
  );
}
