import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import {
  getAllSiteUrls,
  isGoogleIndexingConfigured,
  submitUrlsToIndexNow,
} from "@/lib/indexing";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let mode = "all";
    let singleUrl = "";
    try {
      const body = await req.json();
      if (body?.mode === "recent") mode = "recent";
      if (body?.mode === "single" && typeof body?.url === "string") {
        mode = "single";
        singleUrl = body.url.trim();
      }
    } catch {}

    const allUrls = await getAllSiteUrls();
    const cutoffMs = Date.now() - 24 * 60 * 60 * 1000;
    let pageUrlStrings: string[];

    if (mode === "single" && singleUrl) {
      try {
        const parsed = new URL(singleUrl);
        revalidatePath(parsed.pathname || "/");
      } catch {}
      pageUrlStrings = [singleUrl];
    } else {
      pageUrlStrings = allUrls
        .filter((u) => u.type !== "FEED")
        .filter((u) =>
          mode === "recent"
            ? u.path === "/" || u.type === "TOOL" || new Date(u.lastModified).getTime() >= cutoffMs
            : true
        )
        .map((u) => u.url);
    }

    // submitUrlsToIndexNow runs IndexNow + WebSub RSS Hub + Google Indexing API v3 concurrently
    const indexNowResult = await submitUrlsToIndexNow(pageUrlStrings);

    // Log Activity
    try {
      await db.activityLog.create({
        data: {
          userId: (session.user as any)?.id || "admin-system-id",
          action: "GSC_AUTO_INDEX_SUBMIT",
          entityType: "Sitemap",
          entityId: "sitemap.xml",
          details: indexNowResult.message,
        },
      });
    } catch {}

    return NextResponse.json({
      success: indexNowResult.success,
      totalUrls: pageUrlStrings.length,
      googleApiConfigured: isGoogleIndexingConfigured(),
      indexNowResult,
      message: indexNowResult.message,
      urls: allUrls,
    });
  } catch (err: any) {
    console.error("Auto-Indexing API Error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to trigger auto-indexing" },
      { status: 500 }
    );
  }
}
