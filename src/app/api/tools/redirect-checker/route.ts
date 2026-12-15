import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { isPrivateOrReservedHost } from "@/lib/seo-crawler";
import { AuditUrlSchema } from "@/lib/validations";
import { db } from "@/lib/db";

export const maxDuration = 20;

interface RedirectHop {
  step: number;
  url: string;
  status: number;
  statusText: string;
  location: string | null;
  xRobotsTag: string | null;
  server: string | null;
  durationMs: number;
}

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const parsed = AuditUrlSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Please enter a valid http/https URL." },
        { status: 400 }
      );
    }

    let currentUrl = parsed.data.url;
    const hops: RedirectHop[] = [];
    const visited = new Set<string>();
    let hasLoop = false;
    let finalHtml = "";
    const totalStart = Date.now();

    for (let step = 1; step <= 10; step++) {
      const u = new URL(currentUrl);
      if (!["http:", "https:"].includes(u.protocol) || isPrivateOrReservedHost(u.hostname)) {
        return NextResponse.json(
          { error: "Blocked unsafe or private network URL." },
          { status: 400 }
        );
      }

      if (visited.has(currentUrl)) {
        hasLoop = true;
        break;
      }
      visited.add(currentUrl);

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const hopStart = Date.now();

      const res = await fetch(currentUrl, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": "SEONewsroom-RedirectInspector/1.0 (+https://seonewsroom.in/tools/redirect-checker)",
          Accept: "text/html,application/xhtml+xml,*/*;q=0.8",
        },
      });
      clearTimeout(timer);

      const locationHeader = res.headers.get("location");
      const resolvedLocation = locationHeader ? new URL(locationHeader, currentUrl).toString() : null;

      hops.push({
        step,
        url: currentUrl,
        status: res.status,
        statusText: res.statusText || "",
        location: resolvedLocation,
        xRobotsTag: res.headers.get("x-robots-tag"),
        server: res.headers.get("server"),
        durationMs: Date.now() - hopStart,
      });

      const isRedirect = res.status >= 300 && res.status < 400 && resolvedLocation;
      if (isRedirect && resolvedLocation) {
        currentUrl = resolvedLocation;
        continue;
      }

      if ((res.headers.get("content-type") || "").includes("text/html")) {
        finalHtml = await res.text();
      }
      break;
    }

    let canonicalUrl: string | null = null;
    let metaRobots: string | null = null;
    let pageTitle: string | null = null;
    if (finalHtml) {
      const $ = cheerio.load(finalHtml);
      canonicalUrl = $('link[rel="canonical"]').first().attr("href") || null;
      metaRobots = $('meta[name="robots"]').first().attr("content") || null;
      pageTitle = $("title").first().text().trim() || null;
    }

    const finalHop = hops[hops.length - 1];
    const totalMs = Date.now() - totalStart;

    try {
      await db.toolUsage.create({
        data: {
          toolSlug: "redirect-checker",
          executionTimeMs: totalMs,
          userAgent: req.headers.get("user-agent")?.substring(0, 250) || null,
        },
      });
    } catch {}

    return NextResponse.json({
      success: true,
      data: {
        startUrl: parsed.data.url,
        finalUrl: finalHop?.url || currentUrl,
        finalStatus: finalHop?.status || 0,
        hopCount: hops.length,
        redirectCount: Math.max(0, hops.length - 1),
        hasLoop,
        totalMs,
        canonicalUrl,
        metaRobots,
        pageTitle,
        hops,
      },
    });
  } catch (err: unknown) {
    const e = err as Error;
    return NextResponse.json(
      { error: e.message || "Failed to trace URL redirect chain." },
      { status: 400 }
    );
  }
}
