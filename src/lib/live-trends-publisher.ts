import * as cheerio from "cheerio";
import { db } from "./db";
import { GOOGLE_SEO_TRENDS } from "./seo-trends";
import { generateSeoArticle, GeneratedArticleResult } from "./groq-generator";
import { autoIndexRecentlyUpdatedPages, submitUrlsToIndexNow } from "./indexing";
import { getBaseUrl } from "./utils";
import {
  discoverLowKdOpportunities,
  type ScoredKeywordOpportunity,
} from "./keyword-opportunity";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
function getGroqApiKey(): string {
  return (process.env.GROQ_API_KEY || "").trim();
}

// Rotate curated blue-ocean India/Tamil/GSC/Technical seeds daily so upcoming blogs target winnable Page-1 queries
const DAILY_WINNABLE_SEED_POOLS: { seed: string; hl: string; gl: string }[][] = [
  [
    { seed: "alternate page with proper canonical tag ", hl: "en", gl: "in" },
    { seed: "page with redirect google search console ", hl: "en", gl: "in" },
    { seed: "excluded by noindex tag search console ", hl: "en", gl: "in" },
    { seed: "nextjs core web vitals inp fix ", hl: "en", gl: "in" },
    { seed: "local seo tamil nadu business ", hl: "en", gl: "in" },
    { seed: "google ai overviews optimization checklist ", hl: "en", gl: "in" },
    { seed: "seo tips in tamil ", hl: "ta", gl: "in" },
  ],
  [
    { seed: "soft 404 google search console fix ", hl: "en", gl: "in" },
    { seed: "blocked due to other 4xx issue ", hl: "en", gl: "in" },
    { seed: "how to allow gptbot in robots txt ", hl: "en", gl: "in" },
    { seed: "product schema missing field offers ", hl: "en", gl: "in" },
    { seed: "google business profile ranking india ", hl: "en", gl: "in" },
    { seed: "chatgpt search optimization guide ", hl: "en", gl: "in" },
    { seed: "google search console tamil ", hl: "ta", gl: "in" },
  ],
  [
    { seed: "duplicate without user selected canonical ", hl: "en", gl: "in" },
    { seed: "server error 5xx google search console ", hl: "en", gl: "in" },
    { seed: "lcp issue longer than 2.5s mobile ", hl: "en", gl: "in" },
    { seed: "faq schema json ld example ", hl: "en", gl: "in" },
    { seed: "ecommerce seo india festive traffic ", hl: "en", gl: "in" },
    { seed: "perplexity ai citation seo ", hl: "en", gl: "in" },
    { seed: "keyword research tamil blog ", hl: "ta", gl: "in" },
  ],
];

interface LiveFeedItem {
  source: string;
  title: string;
  link: string;
  pubDate: string;
  traffic?: string;
}

export type PublishSlot = "morning" | "afternoon" | "evening" | "default";

export interface PlannedTopic {
  topic: string;
  focusKeyword: string;
  secondaryKeywords: string[];
  lsiKeywords: string[];
  searchIntent?: string;
  kdEstimate?: string;
  userIntentNotes?: string;
  paaQuestions?: string[];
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
  slot: PublishSlot;
  liveNews: LiveFeedItem[];
  googleTrends: LiveFeedItem[];
  autocompleteData: { seed: string; suggestions: string[] }[];
  scoredOpportunities: ScoredKeywordOpportunity[];
  existingTitles: string[];
  validCategories: string[];
}): Promise<PlannedTopic[]> {
  const {
    count,
    slot,
    liveNews,
    googleTrends,
    autocompleteData,
    scoredOpportunities,
    existingTitles,
    validCategories,
  } = params;

  const techTrends = googleTrends.filter((t) =>
    /\b(google|ai|search|seo|chatgpt|openai|perplexity|claude|gemini|bing|chrome|tech|digital|ecommerce|india|tamil|cloud|apple|meta)\b/i.test(t.title)
  );

  const slotDirective =
    slot === "morning"
      ? `SLOT GOAL (MORNING BREAKING SEO NEWS): Focus on the freshest real Search Engine / Google Search / AI Search news story from LIVE SEARCH INDUSTRY HEADLINES below and output "type": "NEWS". Keep the focusKeyword specific to that news development so readers searching today's SEO news find our coverage.`
      : slot === "evening" && count >= 2
      ? `SLOT GOAL (EVENING MIX — 1 NEWS + 1 LOW-KD BLOG): Item 1 MUST be a breaking SEO News dispatch ("type": "NEWS") covering a real story from LIVE SEARCH INDUSTRY HEADLINES. Item 2 MUST be an evergreen Low-KD high-intent tutorial ("type": "BLOG") chosen from SCORED LOW-KD HIGH-DEMAND KEYWORDS.`
      : count >= 2
      ? `SLOT GOAL (BALANCED DAILY MIX): Include at least 1 breaking SEO News dispatch ("type": "NEWS") from LIVE SEARCH INDUSTRY HEADLINES and ${Math.max(1, count - 1)} evergreen Low-KD tutorial(s) ("type": "BLOG") from SCORED LOW-KD HIGH-DEMAND KEYWORDS.`
      : `SLOT GOAL: Choose whichever gives the highest timely search value — either a breaking SEO News dispatch ("type": "NEWS") from LIVE SEARCH INDUSTRY HEADLINES or a winnable Low-KD query ("type": "BLOG") from SCORED LOW-KD HIGH-DEMAND KEYWORDS.`;

  const systemPrompt = `You are the Managing SEO Editor & Blue-Ocean Keyword Strategist at SEO Newsroom (https://seonewsroom.in), serving Indian & global search practitioners and Tamil website owners.
Analyze the live search industry headlines, Google Autocomplete long-tail suggestions, and Google Trends signals below, then select ${count} WINNABLE topic(s) that attract daily SEO news readers AND can rank in Google Page 1 / Google AI Overviews.

${slotDirective}

CRITICAL TOPIC & KEYWORD RULES:
1. Return EXACTLY ${count} distinct topic(s) in JSON: { "topics": [ ... ] }.
2. For "BLOG" topics, PICK FROM THE "SCORED LOW-KD HIGH-DEMAND KEYWORDS" TABLE FIRST — verified for real demand AND low competition.
3. For "NEWS" topics, base them strictly on real headlines in LIVE SEARCH INDUSTRY HEADLINES (Google Search Central, Search Engine Land, Search Engine Journal, Search Engine Roundtable, Semrush, Ahrefs) with clear primary source attribution — NEVER invent fake update names or speculative numbers.
4. NEVER pick broad head terms like "what is SEO" or "SEO basics", and NEVER duplicate any title in ALREADY PUBLISHED TITLES.
5. Analyze exact user search intent and include real PAA sub-questions in secondaryKeywords.
6. Each item MUST include:
   - "topic": Clear news headline or question-answering/fix-driven tutorial title (avoid generic "X: 2026 SEO Guide & Fixes")
   - "focusKeyword": Specific 3–8 word query (news entity/query for NEWS, or scored low-KD query for BLOG)
   - "secondaryKeywords": Array of 3 real closely related queries / PAA sub-questions
   - "lsiKeywords": Array of 4 concrete technical entities (e.g., Google Search Console, HTTP status codes, schema properties, CWV thresholds)
   - "searchIntent": Brief description of exact user intent
   - "categorySlug": Must be one of ${JSON.stringify(validCategories)}
   - "type": "NEWS" or "BLOG"
   - "isTamil": boolean

Return ONLY valid JSON: { "topics": [...] }`;

  const scoredTable =
    scoredOpportunities.length > 0
      ? scoredOpportunities
          .map(
            (o) =>
              `- KW: "${o.keyword}" | KD: ${o.kdTier} (~${o.kdScoreEstimate}/100) | Demand: ${o.demandScore}/100${o.searchVolume != null ? ` (GKP Vol: ${o.searchVolume}/mo)` : ""} | Engines: ${o.enginesMatched.join("+")} | Intent: ${o.intent} | PAA: ${o.paaQuestions.join("; ")}`
          )
          .join("\n")
      : "No pre-scored keywords available; derive low-KD long-tail from autocomplete below.";

  const userPrompt = `Today's Date: ${new Date().toISOString().split("T")[0]}

SCORED LOW-KD HIGH-DEMAND KEYWORDS (USE THESE FIRST TO WIN PAGE 1 & CLICKS):
${scoredTable}

LIVE SEARCH INDUSTRY HEADLINES (Context only):
${liveNews.slice(0, 14).map((n) => `- [${n.source}] ${n.title}`).join("\n")}

LIVE GOOGLE TRENDS TECH/SEARCH SIGNALS:
${techTrends.slice(0, 8).map((t) => `- [${t.source}] ${t.title} (${t.traffic || "trending"})`).join("\n")}

RAW AUTOCOMPLETE SUGGESTIONS:
${autocompleteData.map((a) => `- Seed "${a.seed}": ${a.suggestions.join(", ")}`).join("\n")}

ALREADY PUBLISHED TITLES (DO NOT DUPLICATE):
${existingTitles.slice(0, 80).map((t) => `- ${t}`).join("\n")}

Output the JSON with exactly ${count} fresh high-opportunity topics now.`;

  const groqApiKey = getGroqApiKey();
  if (!groqApiKey) return [];

  const models = ["openai/gpt-oss-120b", "qwen/qwen3.8-27b", "openai/gpt-oss-20b"];
  for (const model of models) {
    try {
      const res = await fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${groqApiKey}`,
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

      if (res.status === 401) {
        throw new Error("Groq API rejected GROQ_API_KEY (401 Invalid API Key) during topic planning.");
      }
      if (!res.ok) continue;
      const data = await res.json();
      const raw = data.choices?.[0]?.message?.content || "";
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.topics) && parsed.topics.length > 0) {
        return parsed.topics.slice(0, count);
      }
    } catch (err: any) {
      if (String(err?.message || "").includes("401")) throw err;
    }
  }
  return [];
}

/**
 * Cloud-safe Live Google Trends + Keyword Research Publisher.
 * Uses pre-reserved unique images & batched execution so 5 blogs complete comfortably within Vercel 60s timeout.
 */
export async function runLiveTrendsAutoPublish(
  count = 1,
  slot: PublishSlot = "default"
): Promise<{
  publishedCount: number;
  articles: GeneratedArticleResult[];
  trendsDiscovered: number;
  errors: string[];
}> {
  if (!getGroqApiKey()) {
    throw new Error("GROQ_API_KEY environment variable is missing.");
  }
  const safeCount = Math.min(Math.max(count, 1), 3);
  const baseUrl = getBaseUrl();

  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const rotatingPool = DAILY_WINNABLE_SEED_POOLS[dayIndex % DAILY_WINNABLE_SEED_POOLS.length];
  const autocompleteSeeds = [
    ...rotatingPool,
    { seed: "crawled currently not indexed ", hl: "en", gl: "in" },
    { seed: "core web vitals inp fix ", hl: "en", gl: "in" },
    { seed: "google ai overviews seo ", hl: "en", gl: "in" },
  ];

  const [
    gtUS,
    gtIN,
    gscBlog,
    sel,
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
    fetchRssItems(
      "Google News SEO",
      "https://news.google.com/rss/search?q=(%22Google+Search%22+OR+%22SEO%22+OR+%22Google+Core+Update%22)+when%3A3d&hl=en-US&gl=US&ceid=US:en",
      10
    ),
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

  const liveNews = [...gscBlog, ...sel, ...sej, ...ser, ...semrush, ...ahrefs];
  const googleTrends = [...gtUS, ...gtIN];
  const existingTitles = existingPosts.map((p) => p.title);
  const validCategories = categories.map((c) => c.slug);

  // Run multi-engine demand, Low-KD competition filter & search intent + PAA miner (bounded to 10s for Vercel 60s limit)
  const scoredOpportunities = await Promise.race([
    discoverLowKdOpportunities({
      seeds: autocompleteSeeds,
      existingTitles,
      topN: 8,
    }).catch(() => [] as ScoredKeywordOpportunity[]),
    new Promise<ScoredKeywordOpportunity[]>((resolve) => setTimeout(() => resolve([]), 10000)),
  ]);

  let plannedTopics = await planLiveTopicsWithGroq({
    count: safeCount,
    slot,
    liveNews,
    googleTrends,
    autocompleteData,
    scoredOpportunities,
    existingTitles,
    validCategories,
  });

  // Fallback directly to verified low-KD opportunities before static catalog
  if (plannedTopics.length < safeCount && scoredOpportunities.length > 0) {
    for (const opp of scoredOpportunities) {
      if (plannedTopics.length >= safeCount) break;
      if (plannedTopics.some((pt) => pt.focusKeyword.toLowerCase() === opp.keyword.toLowerCase())) {
        continue;
      }
      plannedTopics.push({
        topic: `How to Solve ${opp.keyword} (${opp.intent})`,
        focusKeyword: opp.keyword,
        secondaryKeywords: opp.paaQuestions.slice(0, 3),
        lsiKeywords: ["Google Search Console", "Core Web Vitals", "Canonical URL", "Index Coverage"],
        searchIntent: opp.intent,
        kdEstimate: `${opp.kdTier} KD (~${opp.kdScoreEstimate}/100)`,
        userIntentNotes: opp.intentSummary,
        paaQuestions: opp.paaQuestions,
        categorySlug: opp.isTamil ? "tamil" : "technical-seo",
        type: "BLOG",
        isTamil: opp.isTamil,
      });
    }
  }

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
  const tamilAuthor = defaultAuthor;
  const techAuthor = defaultAuthor;

  const publishedArticles: GeneratedArticleResult[] = [];
  const allGeneratedArticles: GeneratedArticleResult[] = [];
  const errors: string[] = [];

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
        const matchedOpp = scoredOpportunities.find(
          (o) =>
            o.keyword.toLowerCase() === t.focusKeyword.toLowerCase() ||
            t.focusKeyword.toLowerCase().includes(o.keyword.toLowerCase())
        );

        return generateSeoArticle({
          topic: t.topic,
          focusKeyword: t.focusKeyword,
          secondaryKeywords: t.secondaryKeywords,
          lsiKeywords: t.lsiKeywords,
          searchIntent: t.searchIntent || matchedOpp?.intent,
          keywordDifficulty:
            t.kdEstimate ||
            (matchedOpp ? `${matchedOpp.kdTier} KD (~${matchedOpp.kdScoreEstimate}/100)` : "Low KD Long-Tail"),
          userIntentNotes: t.userIntentNotes || matchedOpp?.intentSummary,
          paaQuestions: t.paaQuestions || matchedOpp?.paaQuestions,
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
        const msg = r.reason?.message || String(r.reason);
        errors.push(msg);
        console.warn("Wave article generation warning:", msg);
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
          action: "AUTO_DAILY_TRENDS_PUBLISHED",
          entityType: "BatchJob",
          entityId: `vercel-cron-${slot}`,
          details: `Cloud Cron (${slot}) published ${publishedArticles.length} live Pixabay-illustrated articles (${allGeneratedArticles.length - publishedArticles.length} held as draft) + auto-indexed ${sweepResult.submittedCount} updated solo URLs (${sweepResult.googleSubmitted} Google API) at ${new Date().toISOString()}.`,
        },
      });
    } catch {}
  }

  return {
    publishedCount: publishedArticles.length,
    articles: allGeneratedArticles,
    trendsDiscovered: liveNews.length + googleTrends.length,
    errors,
  };
}
