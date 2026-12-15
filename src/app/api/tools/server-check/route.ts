import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { isPrivateOrReservedHost } from "@/lib/seo-crawler";
import { AuditUrlSchema } from "@/lib/validations";
import { submitUrlsToIndexNow } from "@/lib/indexing";
import { db } from "@/lib/db";

export const maxDuration = 20;

export async function POST(req: NextRequest) {
  const start = Date.now();
  try {
    const json = await req.json();
    const mode = ["server", "mobile", "snooper", "ping"].includes(json?.mode) ? json.mode : "server";

    const parsed = AuditUrlSchema.safeParse({ url: json?.url });
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0]?.message || "Enter a valid URL." }, { status: 400 });
    }

    const targetUrl = parsed.data.url;
    const u = new URL(targetUrl);
    if (!["http:", "https:"].includes(u.protocol) || isPrivateOrReservedHost(u.hostname)) {
      return NextResponse.json({ error: "Blocked unsafe or private network URL." }, { status: 400 });
    }

    if (mode === "ping") {
      // Real live Search Engine Ping (Google WebSub Hub + IndexNow note + RSS/Homepage reachability)
      const [pageCheck, webSubRes] = await Promise.all([
        fetch(targetUrl, { method: "HEAD", headers: { "User-Agent": "SEONewsroom-PingBot/1.0" } }).catch(() => null),
        fetch("https://pubsubhubbub.appspot.com/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: `hub.mode=publish&hub.url=${encodeURIComponent(targetUrl)}`,
        }).catch(() => null),
      ]);

      // Also dispatch IndexNow if pinging our own host
      let indexNowStatus = 0;
      if (u.hostname.replace(/^www\./, "") === "seonewsroom.in") {
        const idxRes = await submitUrlsToIndexNow([targetUrl]).catch(() => null);
        indexNowStatus = idxRes?.indexNowStatus || 0;
      }

      try {
        await db.toolUsage.create({ data: { toolSlug: "online-ping-website-tool", executionTimeMs: Date.now() - start } });
      } catch {}

      return NextResponse.json({
        success: true,
        data: {
          mode: "ping",
          targetUrl,
          targetReachable: Boolean(pageCheck && pageCheck.status < 400),
          targetHttpStatus: pageCheck?.status || 0,
          webSubHubStatus: webSubRes?.status || 0,
          webSubOk: Boolean(webSubRes && (webSubRes.ok || webSubRes.status === 204)),
          indexNowStatus,
          latencyMs: Date.now() - start,
        },
      });
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const fetchStart = Date.now();
    const res = await fetch(targetUrl, {
      signal: controller.signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; SEONewsroom-Inspector/1.0)" },
    });
    clearTimeout(timer);
    const ttfbMs = Date.now() - fetchStart;
    const html = await res.text();
    const headersObj: Record<string, string> = {};
    res.headers.forEach((v, k) => {
      headersObj[k] = v;
    });

    const $ = cheerio.load(html);
    const viewport = $('meta[name="viewport"]').attr("content") || "";
    const hasResponsiveViewport = /width\s*=\s*device-width/i.test(viewport);
    const imagesTotal = $("img").length;
    const imagesWithoutWidthHeight = $("img").filter((_, el) => !$(el).attr("width") && !$(el).attr("height")).length;
    const smallFontsCount = $("[style*='font-size']").filter((_, el) => {
      const m = ($(el).attr("style") || "").match(/font-size:\s*(\d+)px/i);
      return m ? Number(m[1]) < 12 : false;
    }).length;
    const hasAppleTouchIcon = $('link[rel*="apple-touch-icon"]').length > 0;
    const mediaQueriesDetected = /@media\s*\(/i.test(html) || $("link[rel='stylesheet']").length > 0;

    let mobileScore = 40;
    if (hasResponsiveViewport) mobileScore += 30;
    if (mediaQueriesDetected) mobileScore += 15;
    if (hasAppleTouchIcon) mobileScore += 5;
    if (imagesTotal === 0 || imagesWithoutWidthHeight < imagesTotal / 2) mobileScore += 10;
    mobileScore = Math.min(100, mobileScore);

    try {
      await db.toolUsage.create({
        data: {
          toolSlug:
            mode === "mobile"
              ? "mobile-friendly-test"
              : mode === "snooper"
              ? "website-page-snooper"
              : "server-status-checker",
          executionTimeMs: Date.now() - start,
        },
      });
    } catch {}

    return NextResponse.json({
      success: true,
      data: {
        mode,
        targetUrl,
        finalUrl: res.url,
        status: res.status,
        statusText: res.statusText || "OK",
        ttfbMs,
        htmlBytes: Buffer.byteLength(html, "utf8"),
        headers: headersObj,
        mobileAudit: {
          score: mobileScore,
          viewport: viewport || "Missing viewport meta tag",
          hasResponsiveViewport,
          mediaQueriesDetected,
          hasAppleTouchIcon,
          imagesTotal,
          imagesWithoutWidthHeight,
          smallFontsCount,
        },
        htmlPreview: mode === "snooper" ? html.slice(0, 30000) : undefined,
      },
    });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err as Error).message || "Inspection failed." }, { status: 500 });
  }
}
