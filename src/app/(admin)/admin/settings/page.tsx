import React from "react";
import { db } from "@/lib/db";
import { SettingsManager } from "@/components/admin/SettingsManager";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await db.setting.findMany();
  const map: Record<string, string> = {};
  settings.forEach((s) => {
    map[s.key] = s.value;
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-foreground">
          Publication Settings & Branding
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
          Global brand identity, live breaking marquee text, social profiles, and theme colors.
        </p>
      </div>

      <SettingsManager initialSettings={map} />
    </div>
  );
}
