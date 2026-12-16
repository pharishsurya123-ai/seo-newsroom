import * as cheerio from "cheerio";
import { db } from "./db";
import { GOOGLE_SEO_TRENDS } from "./seo-trends";
import { generateSeoArticle, GeneratedArticleResult } from "./groq-generator";
import { autoIndexRecentlyUpdatedPages, submitUrlsToIndexNow } from "./indexing";
import { getBaseUrl } from "./utils";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_API_KEY = process.env.GROQ_API_KEY || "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";

interface LiveFeedItem {
  source: string;
  title: string;
  link: string;
  pubDate: string;
  traffic?: string;
}

export interface PlannedTopic {
  topic: string;
  focusKeyword: string;
  secondaryKeywords: string[];
  lsiKeywords: string[];
  categorySlug: string;
  type: "NEWS" | "BLOG";
  isTamil: boolean;
}

async function fetchGoogleAutocomplete(seed: string, hl = "en", gl = "us"): Promise<string[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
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
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "SEONewsroom-TrendHarvester/2.0 (+https://seonewsroom.in)",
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
        items.push({ source, title, link, pubDate, traffic });
      }
    });

    return items;
  } catch {
    return [];
  }
}

async function planLiveTopicsWithGroq(params: {
  count: number;
  liveNews: LiveFeedItem[];
  googleTrends: LiveFeedItem[];
  autocompleteData: { seed: string; suggestions: string[] }[];
  existingTitles: string[];
  validCategories: string[];
}): Promise<PlannedTopic[]> {
  const { count, liveNews, googleTrends, autocompleteData, existingTitles, validCategories } = params;

  const techTrends = googleTrends.filter((t) =>
    /\b(google|ai|search|seo|chatgpt|openai|perplexity|claude|gemini|bing|chrome|tech|digital|ecommerce|india|tamil|cloud|apple|meta)\b/i.test(t.title)
  );

  const systemPrompt = `You are the Managing SEO Editor & Keyword Strategist at SEO Newsroom (https://seonewsroom.in).
Analyze TODAY'S live Google Trends, live Search Industry RSS headlines, and live Google Autocomplete keyword suggestions, then select ${count} high-opportunity, non-duplicate SEO articles to publish today.

CRITICAL RULES:
1. Return EXACTLY ${count} distinct topics in JSON: { "topics": [ ... ] }.
2. NEVER pick a topic that overlaps with or duplicates any of the "alreadyPublishedTitles" listed below.
3. STRICTLY prioritize HIGH-SEARCH-VOLUME, winnable queries people actually search on Google (GSC error fixes like "crawled currently not indexed", Core Web Vitals, Schema JSON-LD examples, Technical/On-Page checklists, AI Overviews & GEO ranking tactics, E-commerce SEO, and Tamil SEO). NEVER invent speculative or fictional news claims.
4. Mix topics across Breaking Search News, High-Volume SEO How-To Guides, AI Search/GEO/AEO, Technical SEO/Schema/INP, and include 1 fluent Tamil SEO Guide (categorySlug: "tamil", isTamil: true).
5. Each item MUST include:
   - "topic": Compelling editorial headline angle
   - "focusKeyword": Specific 3-6 word high-intent keyword (mined from Google Autocomplete / trends)
   - "secondaryKeywords": Array of 3 related long-tail keywords
   - "lsiKeywords": Array of 4 semantic entities
   - "categorySlug": Must be one of ${JSON.stringify(validCategories)}
   - "type": "NEWS" or "BLOG"
   - "isTamil": boolean

Return ONLY valid JSON: { "topics": [...] }`;

  const userPrompt = `Today's Date: ${new Date().toISOString().split("T")[0]}

LIVE SEARCH INDUSTRY HEADLINES:
${liveNews.slice(0, 24).map((n) => `- [${n.source}] ${n.title}`).join("\n")}

LIVE GOOGLE TRENDS TECH/SEARCH SIGNALS:
${techTrends.slice(0, 10).map((t) => `- [${t.source}] ${t.title} (${t.traffic || "trending"})`).join("\n")}

LIVE GOOGLE AUTOCOMPLETE KEYWORDS:
${autocompleteData.map((a) => `- Seed "${a.seed}": ${a.suggestions.join(", ")}`).join("\n")}

ALREADY PUBLISHED TITLES (DO NOT DUPLICATE):
${existingTitles.slice(0, 80).map((t) => `- ${t}`).join("\n")}

Output the JSON with exactly ${count} fresh topics now.`;

  const models = ["openai/gpt-oss-120b", "qwen/qwen3.8-27b", "openai/gpt-oss-20b"];
  for (const model of models) {
    try {
      const res = await fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.4,
          max_tokens: 2200,
          response_format: { type: "json_object" },
        }),
      });

      if (!res.ok) continue;
      const data = await res.json();
      const raw = data.choices?.[0]?.message?.content || "";
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.topics) && parsed.topics.length > 0) {
        return parsed.topics.slice(0, count);
      }
    } catch {}
  }
  return [];
}

/**
 * Cloud-safe Live Google Trends + Keyword Research Publisher.
 * Uses pre-reserved unique images & batched execution so 5 blogs complete comfortably within Vercel 60s timeout.
 */
export async function runLiveTrendsAutoPublish(count = 1): Promise<{
  publishedCount: number;
  articles: GeneratedArticleResult[];
  trendsDiscovered: number;
}> {
  const safeCount = Math.min(Math.max(count, 1), 3);
  const baseUrl = getBaseUrl();

  const autocompleteSeeds = [
    { seed: "crawled currently not indexed ", hl: "en", gl: "us" },
    { seed: "discovered currently not indexed ", hl: "en", gl: "us" },
    { seed: "technical seo checklist ", hl: "en", gl: "us" },
    { seed: "on page seo checklist ", hl: "en", gl: "us" },
    { seed: "how to fix core web vitals ", hl: "en", gl: "us" },
    { seed: "schema markup json ld ", hl: "en", gl: "us" },
    { seed: "robots txt allow ", hl: "en", gl: "us" },
    { seed: "canonical tag seo ", hl: "en", gl: "us" },
    { seed: "how to rank in google ai overviews ", hl: "en", gl: "us" },
    { seed: "generative engine optimization ", hl: "en", gl: "us" },
    { seed: "free seo audit tool ", hl: "en", gl: "in" },
    { seed: "seo in tamil ", hl: "ta", gl: "in" },
  ];

  const [
    gtUS,
    gtIN,
    gscBlog,
    sej,
    ser,
    semrush,
    ahrefs,
    existingPosts,
    categories,
    authors,
    autocompleteData,
  ] = await Promise.all([
    fetchRssItems("Google Trends US", "https://trends.google.com/trending/rss?geo=US", 12),
    fetchRssItems("Google Trends India", "https://trends.google.com/trending/rss?geo=IN", 12),
    fetchRssItems("Google Search Central", "https://feeds.feedburner.com/blogspot/amDG", 8),
    fetchRssItems("Search Engine Journal", "https://www.searchenginejournal.com/feed/", 8),
    fetchRssItems("Search Engine Roundtable", "https://www.seroundtable.com/index.rdf", 8),
    fetchRssItems("Semrush Blog", "https://www.semrush.com/blog/feed/", 6),
    fetchRssItems("Ahrefs Blog", "https://ahrefs.com/blog/feed/", 6),
    db.post.findMany({
      select: { id: true, title: true, slug: true },
      orderBy: { publishedAt: "desc" },
    }),
    db.category.findMany({ select: { slug: true } }),
    db.user.findMany({ select: { id: true, name: true, role: true } }),
    Promise.all(
      autocompleteSeeds.map(async (q) => ({
        seed: q.seed.trim(),
        suggestions: await fetchGoogleAutocomplete(q.seed, q.hl, q.gl),
      }))
    ),
  ]);

  const liveNews = [...gscBlog, ...sej, ...ser, ...semrush, ...ahrefs];
  const googleTrends = [...gtUS, ...gtIN];
  const existingTitles = existingPosts.map((p) => p.title);
  const validCategories = categories.map((c) => c.slug);

  let plannedTopics = await planLiveTopicsWithGroq({
    count: safeCount,
    liveNews,
    googleTrends,
    autocompleteData,
    existingTitles,
    validCategories,
  });

  if (plannedTopics.length < safeCount) {
    const unusedCatalog = GOOGLE_SEO_TRENDS.filter((t) => {
      const kw = t.keyword.toLowerCase();
      return !existingTitles.some((et) => et.toLowerCase().includes(kw));
    });
    for (const item of unusedCatalog) {
      if (plannedTopics.length >= safeCount) break;
      plannedTopics.push({
        topic: item.topic,
        focusKeyword: item.keyword,
        secondaryKeywords: [item.keyword, item.categorySlug.replace(/-/g, " "), "2026 SEO guide"],
        lsiKeywords: ["Google Search", "SERP rankings", "organic traffic", "AEO"],
        categorySlug: item.categorySlug,
        type: item.type,
        isTamil: item.isTamil,
      });
    }
  }

  // Shared Pixabay exclusion set across the entire batch so articles never pick duplicate images
  const batchExcludedPixabayIds = new Set<string>();

  const harishAuthor = authors.find((a) => /harish/i.test(a.name));
  const defaultAuthor = harishAuthor || authors.find((a) => a.role === "ADMIN") || authors[0];
  const tamilAuthor = harishAuthor || authors.find((a) => a.name.includes("Rajesh")) || defaultAuthor;
  const techAuthor = harishAuthor || authors.find((a) => a.name.includes("Elena")) || defaultAuthor;

  const publishedArticles: GeneratedArticleResult[] = [];
  const allGeneratedArticles: GeneratedArticleResult[] = [];

  // Process in 2 fast concurrent waves with distinct model rotation per article
  const waves = [plannedTopics.slice(0, 3), plannedTopics.slice(3)];
  let globalIdx = 0;
  for (let wIdx = 0; wIdx < waves.length; wIdx++) {
    const wave = waves[wIdx];
    if (wave.length === 0) continue;

    const results = await Promise.allSettled(
      wave.map((t) => {
        const modelIdx = globalIdx++;
        const author = t.isTamil
          ? tamilAuthor
          : t.categorySlug === "technical-seo"
          ? techAuthor
          : defaultAuthor;
        return generateSeoArticle({
          topic: t.topic,
          focusKeyword: t.focusKeyword,
          secondaryKeywords: t.secondaryKeywords,
          lsiKeywords: t.lsiKeywords,
          categorySlug: validCategories.includes(t.categorySlug) ? t.categorySlug : "technical-seo",
          type: t.type === "NEWS" ? "NEWS" : "BLOG",
          isTamil: Boolean(t.isTamil),
          authorId: author?.id,
          autoPublish: true,
          featured: false,
          breaking: t.type === "NEWS",
          excludePixabayIds: batchExcludedPixabayIds,
          preferredModelIndex: modelIdx,
        });
      })
    );

    for (const r of results) {
      if (r.status === "fulfilled") {
        allGeneratedArticles.push(r.value);
        if (r.value.status === "PUBLISHED") {
          publishedArticles.push(r.value);
        }
      } else {
        console.warn("Wave article generation warning:", r.reason?.message || r.reason);
      }
    }

    if (wIdx === 0 && waves[1].length > 0) {
      await new Promise((r) => setTimeout(r, 1500));
    }
  }

  // Also auto-index any recently edited/optimized solo URLs (last 48h) + core hubs via Google Indexing API v3 + IndexNow
  let sweepResult = { submittedCount: 0, googleSubmitted: 0 };
  try {
    sweepResult = await Promise.race([
      autoIndexRecentlyUpdatedPages(48, 60),
      new Promise<{ submittedCount: number; googleSubmitted: number }>((resolve) =>
        setTimeout(() => resolve({ submittedCount: 0, googleSubmitted: 0 }), 12000)
      ),
    ]);
  } catch {}

  if (publishedArticles.length > 0) {
    const newUrls = publishedArticles.map((a) => `${baseUrl}${a.liveUrl}`);
    await Promise.race([
      submitUrlsToIndexNow(newUrls).catch(() => {}),
      new Promise((r) => setTimeout(r, 6000)),
    ]);

    try {
      await db.activityLog.create({
        data: {
          userId: defaultAuthor?.id || "admin-system-id",
          action: "DAILY_5_CLOUD_TRENDS_PUBLISHED",
          entityType: "BatchJob",
          entityId: "vercel-cron-daily-5",
          details: `Cloud Cron published ${publishedArticles.length} live Pixabay-illustrated articles (${allGeneratedArticles.length - publishedArticles.length} held as draft) + auto-indexed ${sweepResult.submittedCount} updated solo URLs (${sweepResult.googleSubmitted} Google API) at ${new Date().toISOString()}.`,
        },
      });
    } catch {}
  }

  return {
    publishedCount: publishedArticles.length,
    articles: allGeneratedArticles,
    trendsDiscovered: liveNews.length + googleTrends.length,
  };
}
