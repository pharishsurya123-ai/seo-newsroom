import React from "react";
import { db } from "@/lib/db";
import { ToolsManagerClient } from "@/components/admin/ToolsManagerClient";

export const dynamic = "force-dynamic";

const DEFAULT_TOOLS = [
  { slug: "seo-checker", name: "Live Website SEO Checker", active: true },
  { slug: "meta-tag-length", name: "Meta Tag Length Checker", active: true },
  { slug: "serp-preview", name: "SERP Snippet & Rich Results Simulator", active: true },
  { slug: "keyword-density", name: "Keyword Density & N-Gram Analyzer", active: true },
  { slug: "slug-generator", name: "URL Slug Generator & Permalinker", active: true },
  { slug: "robots-txt-validator", name: "Robots.txt Validator & Directives Tester", active: true },
  { slug: "utm-builder", name: "Campaign UTM URL Builder", active: true },
];

export default async function AdminToolsPage() {
  const usageStats = await db.toolUsage.groupBy({
    by: ["toolSlug"],
    _count: { id: true },
    _avg: { executionTimeMs: true },
  });

  const settings = await db.setting.findMany({
    where: { key: { startsWith: "tool_status_" } },
  });

  const tools = DEFAULT_TOOLS.map((t) => {
    const setting = settings.find((s) => s.key === `tool_status_${t.slug}`);
    const active = setting ? setting.value === "true" : true;
    const stat = usageStats.find((u) => u.toolSlug === t.slug);

    return {
      slug: t.slug,
      name: t.name,
      active,
      usageCount: stat?._count?.id || 0,
      avgExecutionTimeMs: Math.round(stat?._avg?.executionTimeMs || 0),
    };
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-foreground">
          SEO Diagnostics & Tool Governance
        </h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
          View crawl invocation volume, server execution latencies, and toggle tool endpoint availability.
        </p>
      </div>

      <ToolsManagerClient initialTools={tools} />
    </div>
  );
}
