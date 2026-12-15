import { NextRequest, NextResponse } from "next/server";
import { auditWebsite } from "@/lib/seo-crawler";
import { db } from "@/lib/db";
import { AuditUrlSchema } from "@/lib/validations";

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const result = AuditUrlSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.errors[0]?.message || "Invalid URL" },
        { status: 400 }
      );
    }

    const { url } = result.data;
    const startTime = Date.now();

    // Perform SSRF-safe audit
    const auditResult = await auditWebsite(url);
    const duration = Date.now() - startTime;

    // Log tool usage to DB
    try {
      await db.toolUsage.create({
        data: {
          toolSlug: "seo-checker",
          executionTimeMs: duration,
          userAgent: req.headers.get("user-agent")?.substring(0, 250) || null,
        },
      });
    } catch {
      // Ignore non-fatal usage log error
    }

    return NextResponse.json({ success: true, data: auditResult });
  } catch (error: unknown) {
    const e = error as Error;
    console.error("Audit tool error:", e.message);
    return NextResponse.json(
      { error: e.message || "Failed to audit the provided website URL." },
      { status: 400 }
    );
  }
}
