import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { isPrivateOrReservedHost } from "@/lib/seo-crawler";
import { AuditUrlSchema } from "@/lib/validations";
import { db } from "@/lib/db";

export const maxDuration = 25;

interface CheckedLink {
  url: string;
  anchorText: string;
  scope: "internal" | "external";
  rel: string;
  status: number;
  ok: boolean;
  latencyMs: number;
}

async function checkSingleLink(url: string): Promise<{ status: number; ok: boolean; latencyMs: number }> {
  const start = Date.now();
  try {
    const u = new URL(url);
    if (!["http:", "https:"].includes(u.protocol) || isPrivateOrReservedHost(u.hostname)) {
      return { status: 400, ok: false, latencyMs: 0 };
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    let res = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      signal: controller.signal,
      headers: { "User-Agent": "SEONewsroom-LinkChecker/1.0" },
    }).catch(() => null);

    if (!res || res.status === 405 || res.status === 403) {
      res = await fetch(url, {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; SEONewsroom-LinkChecker/1.0)" },
      }).catch(() => null);
    }
    clearTimeout(timer);
    if (!res) return { status: 0, ok: false, latencyMs: Date.now() - start };
    return { status: res.status, ok: res.status >= 200 && res.status < 400, latencyMs: Date.now() - start };
  } catch {
    return { status: 0, ok: false, latencyMs: Date.now() - start };
  }
}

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
    const pageRes = await fetch(targetUrl, {
      signal: controller.signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; SEONewsroom-LinkChecker/1.0)" },
    });
    clearTimeout(timer);
    const html = await pageRes.text();
    const $ = cheerio.load(html);

    const extracted = new Map<string, { anchorText: string; scope: "internal" | "external"; rel: string }>();
    $("a[href]").each((_, el) => {
      if (extracted.size >= 35) return;
      const href = ($(el).attr("href") || "").trim();
      if (!href || href.startsWith("#") || /^(mailto:|tel:|javascript:)/i.test(href)) return;
      try {
        const resolved = new URL(href, targetUrl);
        if (!["http:", "https:"].includes(resolved.protocol)) return;
        const cleanUrl = resolved.href.split("#")[0];
        if (!extracted.has(cleanUrl)) {
          extracted.set(cleanUrl, {
            anchorText: $(el).text().replace(/\s+/g, " ").trim().slice(0, 80) || "(no anchor text)",
            scope: resolved.hostname === base.hostname ? "internal" : "external",
            rel: ($(el).attr("rel") || "follow").trim(),
          });
        }
      } catch {}
    });

    const entries = Array.from(extracted.entries());
    const results: CheckedLink[] = [];
    for (let i = 0; i < entries.length; i += 10) {
      const chunk = entries.slice(i, i + 10);
      const checked = await Promise.all(
        chunk.map(async ([url, info]) => {
          const r = await checkSingleLink(url);
          return { url, ...info, ...r };
        })
      );
      results.push(...checked);
    }

    const brokenCount = results.filter((r) => !r.ok).length;

    try {
      await db.toolUsage.create({
        data: { toolSlug: "broken-link-checker", executionTimeMs: Date.now() - start },
      });
    } catch {}

    return NextResponse.json({
      success: true,
      data: {
        targetUrl,
        pageStatus: pageRes.status,
        totalChecked: results.length,
        brokenCount,
        healthyCount: results.length - brokenCount,
        links: results,
      },
    });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err as Error).message || "Failed to scan broken links." }, { status: 500 });
  }
}
