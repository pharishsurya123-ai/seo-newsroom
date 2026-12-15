import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { isPrivateOrReservedHost } from "@/lib/seo-crawler";
import { AuditUrlSchema } from "@/lib/validations";
import { db } from "@/lib/db";

export const maxDuration = 20;

export async function POST(req: NextRequest) {
  const start = Date.now();
  try {
    const json = await req.json();
    const parsed = AuditUrlSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.errors[0]?.message || "Please enter a valid URL." }, { status: 400 });
    }

    const startUrl = parsed.data.url;
    const base = new URL(startUrl);
    if (isPrivateOrReservedHost(base.hostname)) {
      return NextResponse.json({ error: "Blocked unsafe/private URL." }, { status: 400 });
    }

    const changefreq = typeof json?.changefreq === "string" ? json.changefreq : "weekly";
    const res = await fetch(startUrl, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; SEONewsroom-SitemapCrawler/1.0)" },
    });
    const html = await res.text();
    const $ = cheerio.load(html);

    const urls = new Set<string>([`${base.origin}/`]);
    $("a[href]").each((_, el) => {
      if (urls.size >= 45) return;
      const href = ($(el).attr("href") || "").trim();
      if (!href || href.startsWith("#") || /^(mailto:|tel:|javascript:)/i.test(href)) return;
      try {
        const resolved = new URL(href, startUrl);
        if (resolved.hostname === base.hostname && ["http:", "https:"].includes(resolved.protocol)) {
          resolved.hash = "";
          urls.add(resolved.href);
        }
      } catch {}
    });

    const today = new Date().toISOString().split("T")[0];
    const urlList = Array.from(urls);
    const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlList
      .map(
        (u) =>
          `  <url>\n    <loc>${esc(u)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${
            u === `${base.origin}/` ? "1.0" : "0.8"
          }</priority>\n  </url>`
      )
      .join("\n")}\n</urlset>`;

    try {
      await db.toolUsage.create({
        data: { toolSlug: "xml-sitemap-generator", executionTimeMs: Date.now() - start },
      });
    } catch {}

    return NextResponse.json({
      success: true,
      data: {
        origin: base.origin,
        urlCount: urlList.length,
        urls: urlList,
        xml,
      },
    });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err as Error).message || "Failed to generate XML sitemap." }, { status: 500 });
  }
}
