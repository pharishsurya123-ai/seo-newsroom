import * as cheerio from "cheerio";
import { db } from "../src/lib/db";

interface LiveFeedItem {
  source: string;
  title: string;
  link: string;
  pubDate: string;
  traffic?: string;
  trafficNumeric?: number;
}

function parseTrafficCount(raw?: string): number {
  if (!raw) return 0;
  const clean = raw.replace(/[,+]/g, "").trim().toUpperCase();
  const num = parseFloat(clean);
  if (Number.isNaN(num)) return 0;
  if (clean.endsWith("M")) return Math.round(num * 1_000_000);
  if (clean.endsWith("K")) return Math.round(num * 1_000);
  return Math.round(num);
}

async function fetchGoogleAutocomplete(seed: string, hl = "en", gl = "us"): Promise<string[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=${encodeURIComponent(hl)}&gl=${encodeURIComponent(gl)}&q=${encodeURIComponent(seed)}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "SEONewsroom-KeywordMiner/2.0" },
    });
    clearTimeout(timer);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data?.[1]) ? data[1].slice(0, 6).map((s: unknown) => String(s)) : [];
  } catch {
    return [];
  }
}

async function fetchRssItems(source: string, url: string, limit = 8): Promise<LiveFeedItem[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "SEONewsroom-TrendHarvester/2.0 (+https://seo-newsroom.vercel.app)",
        Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
      },
    });
    clearTimeout(timer);
    if (!res.ok) return [];

    const xml = await res.text();
    const $ = cheerio.load(xml, { xmlMode: true });
    const items: LiveFeedItem[] = [];

    $("item, entry").each((idx, el) => {
      if (idx >= limit) return;
      const title = $(el).find("title").first().text().replace(/\s+/g, " ").trim();
      const link =
        $(el).find("link").first().text().trim() ||
        $(el).find("link").first().attr("href")?.trim() ||
        "";
      const pubDate =
        $(el).find("pubDate, updated, published").first().text().trim() || new Date().toISOString();
      const traffic = $(el).find("ht\\:approx_traffic, approx_traffic").first().text().trim() || undefined;
      if (title) {
        items.push({
          source,
          title,
          link,
          pubDate,
          traffic,
          trafficNumeric: parseTrafficCount(traffic),
        });
      }
    });

    return items;
  } catch {
    return [];
  }
}

async function main() {
  const [
    googleTrendsUs,
    googleTrendsIn,
    searchEngineLand,
    searchEngineJournal,
    searchEngineRoundtable,
    semrushBlog,
    ahrefsBlog,
    googleSearchCentral,
    existingPosts,
    categories,
  ] = await Promise.all([
    fetchRssItems("Google Trends US", "https://trends.google.com/trending/rss?geo=US", 15),
    fetchRssItems("Google Trends India", "https://trends.google.com/trending/rss?geo=IN", 15),
    fetchRssItems("Search Engine Land", "https://searchengineland.com/feed", 10),
    fetchRssItems("Search Engine Journal", "https://www.searchenginejournal.com/feed/", 10),
    fetchRssItems("Search Engine Roundtable", "https://www.seroundtable.com/index.rdf", 10),
    fetchRssItems("Semrush Blog", "https://www.semrush.com/blog/feed/", 10),
    fetchRssItems("Ahrefs Blog", "https://ahrefs.com/blog/feed/", 8),
    fetchRssItems("Google Search Central", "https://feeds.feedburner.com/blogspot/amDG", 8),
    db.post.findMany({
      where: { status: "PUBLISHED" },
      select: { title: true, slug: true, publishedAt: true },
      orderBy: { publishedAt: "desc" },
      take: 40,
    }),
    db.category.findMany({
      select: { slug: true, name: true },
      orderBy: { order: "asc" },
    }),
  ]);

  const techKeywords = /\b(google|ai|search|seo|chatgpt|openai|perplexity|claude|gemini|bing|chrome|algorithm|core update|tech|digital|marketing|india|tamil|cloud|apple|meta)\b/i;

  const autocompleteSeeds = [
    { seed: "google search console ", hl: "en", gl: "us" },
    { seed: "ai overviews seo ", hl: "en", gl: "us" },
    { seed: "technical seo audit ", hl: "en", gl: "in" },
    { seed: "google core update ", hl: "en", gl: "us" },
    { seed: "schema markup ", hl: "en", gl: "us" },
    { seed: "seo in tamil ", hl: "ta", gl: "in" },
  ];

  const [autocompleteResults, rawTrafficSpikes] = await Promise.all([
    Promise.all(
      autocompleteSeeds.map(async (q) => ({
        seed: q.seed.trim(),
        locale: `${q.hl}-${q.gl}`,
        suggestions: await fetchGoogleAutocomplete(q.seed, q.hl, q.gl),
      }))
    ),
    Promise.resolve(
      [...googleTrendsUs, ...googleTrendsIn]
        .sort((a, b) => (b.trafficNumeric || 0) - (a.trafficNumeric || 0))
        .slice(0, 12)
    ),
  ]);

  const techGoogleTrends = [...googleTrendsUs, ...googleTrendsIn]
    .filter((item) => techKeywords.test(item.title))
    .sort((a, b) => (b.trafficNumeric || 0) - (a.trafficNumeric || 0));

  const output = {
    discoveredAt: new Date().toISOString(),
    validCategories: categories,
    alreadyPublishedRecentTitles: existingPosts.map((p) => p.title),
    pillarHubTargets: [
      { title: "Free A-to-Z Website SEO Site Audit", url: "/audit" },
      { title: "JSON-LD Structured Data Schema Generator", url: "/tools/schema-generator" },
      { title: "HTTP Status & Redirect Chain Checker", url: "/tools/redirect-checker" },
      { title: "Google Algorithm Update Tracker", url: "/updates" },
      { title: "Tamil SEO Desk Guides", url: "/tamil" },
    ],
    googleAutocompleteHighDemand: autocompleteResults,
    topTrafficSpikes: rawTrafficSpikes,
    liveSearchNews: {
      googleSearchCentral,
      searchEngineLand,
      searchEngineJournal,
      searchEngineRoundtable,
      semrushBlog,
      ahrefsBlog,
    },
    liveGoogleTrendsTech: techGoogleTrends,
    allGoogleTrendsTopUS: googleTrendsUs.slice(0, 8),
    allGoogleTrendsTopIN: googleTrendsIn.slice(0, 8),
  };

  console.log(JSON.stringify(output, null, 2));
}

main()
  .catch((err) => {
    console.error("Trend discovery error:", err);
    process.exit(1);
  })
  .finally(() => process.exit(0));
