import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { isPrivateOrReservedHost } from "@/lib/seo-crawler";
import { AuditUrlSchema } from "@/lib/validations";
import { db } from "@/lib/db";

export const maxDuration = 15;

export async function POST(req: NextRequest) {
  const start = Date.now();
  try {
    const json = await req.json();
    const parsed = AuditUrlSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0]?.message || "Enter a valid URL." }, { status: 400 });
    }

    const targetUrl = parsed.data.url;
    const base = new URL(targetUrl);
    if (isPrivateOrReservedHost(base.hostname)) {
      return NextResponse.json({ error: "Blocked unsafe/private URL." }, { status: 400 });
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(targetUrl, {
      signal: controller.signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; SEONewsroom-OGChecker/1.0)" },
    });
    clearTimeout(timer);
    const html = await res.text();
    const $ = cheerio.load(html);

    const meta = (selector: string) => ($(selector).attr("content") || "").trim();

    const og = {
      title: meta('meta[property="og:title"]') || $("title").text().trim(),
      description: meta('meta[property="og:description"]') || meta('meta[name="description"]'),
      image: meta('meta[property="og:image"]'),
      url: meta('meta[property="og:url"]') || targetUrl,
      type: meta('meta[property="og:type"]') || "website",
      siteName: meta('meta[property="og:site_name"]'),
    };

    const twitter = {
      card: meta('meta[name="twitter:card"]') || "summary_large_image",
      title: meta('meta[name="twitter:title"]') || og.title,
      description: meta('meta[name="twitter:description"]') || og.description,
      image: meta('meta[name="twitter:image"]') || og.image,
      site: meta('meta[name="twitter:site"]'),
    };

    const issues: string[] = [];
    if (!meta('meta[property="og:title"]')) issues.push("Missing explicit og:title meta tag");
    if (!meta('meta[property="og:description"]')) issues.push("Missing explicit og:description meta tag");
    if (!og.image) issues.push("Missing og:image (social shares will lack hero image)");
    if (!meta('meta[name="twitter:card"]')) issues.push("Missing twitter:card meta tag");

    try {
      await db.toolUsage.create({
        data: { toolSlug: "open-graph-checker", executionTimeMs: Date.now() - start },
      });
    } catch {}

    return NextResponse.json({
      success: true,
      data: { targetUrl, status: res.status, og, twitter, issues },
    });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err as Error).message || "Failed to inspect Open Graph tags." }, { status: 500 });
  }
}
