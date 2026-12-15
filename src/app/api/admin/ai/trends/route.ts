import { NextResponse } from "next/server";
import { GOOGLE_SEO_TRENDS } from "@/lib/seo-trends";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    timestamp: new Date().toISOString(),
    total: GOOGLE_SEO_TRENDS.length,
    trends: GOOGLE_SEO_TRENDS,
  });
}
