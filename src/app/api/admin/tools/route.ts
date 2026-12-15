import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { revalidateAndIndexPaths } from "@/lib/indexing";
import { TOOLS_CATALOG } from "@/lib/tools-catalog";

const DEFAULT_TOOLS = TOOLS_CATALOG.map((t) => ({
  slug: t.slug,
  name: t.name,
  active: true,
}));

export async function GET() {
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

  return NextResponse.json({ tools });
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { slug, active } = await req.json();

  await db.setting.upsert({
    where: { key: `tool_status_${slug}` },
    create: { key: `tool_status_${slug}`, value: String(active) },
    update: { value: String(active) },
  });

  await db.activityLog.create({
    data: {
      userId: session.user.id,
      action: "TOGGLE_TOOL",
      entityType: "Tool",
      details: `${slug} marked as ${active ? "ENABLED" : "DISABLED"}`,
    },
  });

  await revalidateAndIndexPaths(["/", "/tools", `/tools/${slug}`]);

  return NextResponse.json({ success: true });
}
