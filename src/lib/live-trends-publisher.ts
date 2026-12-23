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
  pubDateMs: number;
  summary?: string;
  traffic?: string;
}

export type PublishSlot = "morning" | "afternoon" | "evening" | "night" | "default";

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
  sourceUrl?: string;
  sourceName?: string;
  newsSummary?: string;
}

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "from", "that", "this", "into", "over", "after",
  "how", "what", "why", "your", "you", "now", "new", "2026", "seo", "google", "search",
  "update", "guide", "news", "says", "report", "more", "about", "fixes", "impact",
]);

function significantTokens(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

function isTopicDuplicate(candidate: string, existingTitles: string[]): boolean {
  const candTokens = significantTokens(candidate);
  if (candTokens.length < 2) return false;
  const candSet = new Set(candTokens);

  for (const existing of existingTitles.slice(0, 120)) {
    const exTokens = significantTokens(existing);
    if (exTokens.length < 2) continue;
    let overlap = 0;
    for (const t of exTokens) {
      if (candSet.has(t)) overlap++;
    }
    const minLen = Math.min(candTokens.length, exTokens.length);
    if (overlap >= 3 && overlap / minLen >= 0.55) {
      return true;
    }
  }
  return false;
}

function formatNewsAge(pubDateMs: number): string {
  if (!pubDateMs) return "Recent";
  const diffHrs = Math.max(0, Math.round((Date.now() - pubDateMs) / 3600000));
  if (diffHrs < 1) return "Just now";
  if (diffHrs < 24) return `${diffHrs}h ago`;
  return `${Math.round(diffHrs / 24)}d ago`;
}

async function fetchGoogleStatusHeadlines(): Promise<LiveFeedItem[]> {
  try {
    const res = await fetch("https://status.search.google.com/incidents.json", {
      signal: AbortSignal.timeout(3500),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    return data.slice(0, 4).map((inc: any) => {
      const when = inc?.most_recent_update?.when || inc?.begin || new Date().toISOString();
      const ms = new Date(when).getTime() || 0;
      const summary = String(inc?.most_recent_update?.text || "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 180);
      return {
        source: "Google Search Status Dashboard",
        title: `${inc?.external_desc || "Google Search Update"} (${inc?.end ? "Completed" : "Active Rollout"})`,
        link: `https://status.search.google.com/incidents/${inc?.id}`,
        pubDate: when,
        pubDateMs: ms,
        summary,
      };
    });
  } catch {
    return [];
  }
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

const SEO_HEADLINE_FILTER =
  /\b(seo|search engine|google update|core update|spam update|search console|googlebot|crawling|crawl budget|indexing|sitemap|robots\.txt|canonical|schema|structured data|core web vitals|inp|lcp|cls|serp|ranking|ai overview|ai overviews|ai mode|chatgpt search|perplexity|google discover|google business profile|bing webmaster|search liaison|search central|backlink|page experience|llms\.txt)\b/i;

const OFF_TOPIC_NEWS_FILTER =
  /\b(most[- ]searched|year in search|trending searches|secures .* spot|top searched|tourist|bollywood|cricket|ipl|horoscope|weather|gold price|share price|best seo agency|top seo company|seo agency in .* helps)\b/i;

const PR_SPAM_SOURCE_FILTER =
  /\b(openpr|ein presswire|issuewire|prweb|pr newswire|globenewswire|ab newswire|digital journal|menafn)\b/i;

const FOREIGN_REGION_FILTER =
  /\b(zurich|china|chinese|beijing|shanghai|hong kong|tokyo|japan|london|uk|britain|europe|european|eu|germany|berlin|france|paris|spain|madrid|canada|australia|sydney|usa|u\.s\.|united states|america|california|new york|texas|florida|singapore|brazil|russia|korea)\b/i;

function isForeignOnlyHeadline(title: string): boolean {
  if (/\b(india|indian|tamil|bengaluru|bangalore|chennai|mumbai|delhi|hyderabad)\b/i.test(title)) {
    return false;
  }
  return FOREIGN_REGION_FILTER.test(title);
}

async function fetchRssItems(
  source: string,
  url: string,
  limit = 10,
  options?: { isGoogleNews?: boolean; filterSeo?: boolean }
): Promise<LiveFeedItem[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; SEONewsroom-TrendHarvester/2.1; +https://seonewsroom.in)",
        Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
      },
    });
    clearTimeout(timer);
    if (!res.ok) return [];

    const xml = await res.text();
    const $ = cheerio.load(xml, { xmlMode: true });
    const items: LiveFeedItem[] = [];

    $("item, entry").each((_, el) => {
      if (items.length >= limit) return;
      let title = $(el).find("title").first().text().replace(/\s+/g, " ").trim();
      const link =
        $(el).find("link").first().text().trim() ||
        $(el).find("link").first().attr("href")?.trim() ||
        "";
      const pubDate =
        $(el).find("pubDate, updated, published").first().text().trim() || new Date().toISOString();
      const publisherSource = options?.isGoogleNews
        ? $(el).find("source").first().text().replace(/\s+/g, " ").trim()
        : "";
      if (options?.isGoogleNews && publisherSource && title.endsWith(` - ${publisherSource}`)) {
        title = title.slice(0, -(` - ${publisherSource}`).length).trim();
      }

      const finalSource = publisherSource || source;
      if (!title) return;
      if (PR_SPAM_SOURCE_FILTER.test(finalSource)) return;
      if (OFF_TOPIC_NEWS_FILTER.test(title)) return;
      if (isForeignOnlyHeadline(title)) return;
      if (options?.filterSeo && !SEO_HEADLINE_FILTER.test(title)) return;

      const rawDesc = $(el).find("description, summary").first().text() || "";
      const summary = rawDesc.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 180);
      const parsedMs = new Date(pubDate).getTime();
      const pubDateMs = Number.isNaN(parsedMs) ? 0 : parsedMs;
      const traffic = $(el).find("ht\\:approx_traffic, approx_traffic").first().text().trim() || undefined;

      items.push({
        source: publisherSource || source,
        title,
        link,
        pubDate,
        pubDateMs,
        summary: summary || undefined,
        traffic,
      });
    });

    return items;
  } catch {
    return [];
  }
}

function selectFreshBreakingNews(
  rawItems: LiveFeedItem[],
  existingTitles: string[],
  maxItems = 24
): LiveFeedItem[] {
  const sevenDaysAgoMs = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const isIndiaSignal = (item: LiveFeedItem) =>
    /\b(india|indian|tamil|chennai|bengaluru|mumbai|delhi|hyderabad)\b/i.test(
      `${item.source} ${item.title}`
    );

  const recentSorted = rawItems
    .filter(
      (item) =>
        !isForeignOnlyHeadline(item.title) &&
        (item.pubDateMs === 0 || item.pubDateMs >= sevenDaysAgoMs)
    )
    .sort((a, b) => {
      const aIn = isIndiaSignal(a) ? 1 : 0;
      const bIn = isIndiaSignal(b) ? 1 : 0;
      if (aIn !== bIn) return bIn - aIn;
      return b.pubDateMs - a.pubDateMs;
    });

  const selected: LiveFeedItem[] = [];
  const sourceCounts = new Map<string, number>();

  for (const item of recentSorted) {
    if (isTopicDuplicate(item.title, existingTitles)) continue;
    if (isTopicDuplicate(item.title, selected.map((s) => s.title))) continue;

    const srcCount = sourceCounts.get(item.source) || 0;
    if (srcCount >= 3 && recentSorted.length > maxItems) continue;

    sourceCounts.set(item.source, srcCount + 1);
    selected.push(item);
    if (selected.length >= maxItems) break;
  }

  return selected;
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

  const isPureNewsSlot = slot === "morning" || slot === "afternoon" || slot === "night";

  const slotDirective =
    slot === "morning"
      ? `SLOT GOAL (MORNING INDIA SEO NEWS WIRE — ${count} STORIES): Pick the ${count} FRESHEST, DISTINCT India SEO / Google Search India / AI Search India / Tamil Search news stories from LIVE SEARCH INDUSTRY HEADLINES below and output ALL of them with "type": "NEWS". Focus strictly on India-relevant SEO news (never foreign city/country events like China, Zurich, UK, or US-only local updates).`
      : slot === "afternoon" || slot === "night"
      ? `SLOT GOAL (${slot.toUpperCase()} INDIA SEO NEWS WIRE — ${count} STORIES): Pick the ${count} NEWEST uncovered India-relevant SEO & Google Search breaking stories from LIVE SEARCH INDUSTRY HEADLINES and output ALL of them with "type": "NEWS". Frame every dispatch for Indian websites, agencies, and businesses.`
      : slot === "evening" && count >= 3
      ? `SLOT GOAL (EVENING INDIA MIX — ${count - 1} INDIA SEO NEWS + 1 LOW-KD INDIA/TAMIL BLOG): Items 1 to ${count - 1} MUST be distinct India-focused SEO News dispatches ("type": "NEWS") covering today's freshest uncovered stories from LIVE SEARCH INDUSTRY HEADLINES. The final item MUST be an evergreen Low-KD high-intent tutorial ("type": "BLOG") chosen from SCORED LOW-KD HIGH-DEMAND KEYWORDS (prioritize India/Tamil opportunities).`
      : slot === "evening" && count >= 2
      ? `SLOT GOAL (EVENING INDIA MIX — 1 NEWS + 1 LOW-KD BLOG): Item 1 MUST be an India-relevant SEO News dispatch ("type": "NEWS") from LIVE SEARCH INDUSTRY HEADLINES. Item 2 MUST be an evergreen Low-KD high-intent tutorial ("type": "BLOG") chosen from SCORED LOW-KD HIGH-DEMAND KEYWORDS.`
      : count >= 2
      ? `SLOT GOAL (BALANCED INDIA DAILY MIX): Include ${Math.max(1, count - 1)} India-focused SEO News dispatch(es) ("type": "NEWS") from LIVE SEARCH INDUSTRY HEADLINES and 1 evergreen Low-KD tutorial ("type": "BLOG") from SCORED LOW-KD HIGH-DEMAND KEYWORDS.`
      : `SLOT GOAL: Prioritize a fresh India-focused SEO News dispatch ("type": "NEWS") from LIVE SEARCH INDUSTRY HEADLINES, or a winnable India/Tamil Low-KD query ("type": "BLOG").`;

  const systemPrompt = `You are the Managing SEO Editor & Blue-Ocean Keyword Strategist at SEO Newsroom (https://seonewsroom.in), serving Indian search practitioners, Indian digital businesses, and Tamil Nadu website owners.
Analyze the live India & Search industry headlines (India headlines prioritized first, sorted newest-first with age & source URL), Google Autocomplete India suggestions, and Google Trends India signals below, then select ${count} WINNABLE topic(s) strictly relevant to India SEO & Google Search India.

${slotDirective}

CRITICAL TOPIC & KEYWORD RULES:
1. Return EXACTLY ${count} distinct topic(s) in JSON: { "topics": [ ... ] } — every topic MUST cover a DIFFERENT story.
2. STRICT INDIA-ONLY GEOGRAPHY RULE: ONLY publish India SEO news (Indian brands, Google India, Indian ecommerce/local SEO, Tamil search, or Google Search / Search Console / Core Updates framed strictly around their impact on Indian websites). NEVER select foreign-region/China/US-local/European-city events (e.g., Zurich, China, UK, New York, Madrid, Tokyo).
3. For "NEWS" topics, pick the FRESHEST uncovered headlines from LIVE SEARCH INDUSTRY HEADLINES. Always copy the exact matching "sourceUrl" and "sourceName" from the chosen headline, and NEVER invent fake update names or speculative metrics.
4. For "BLOG" topics, PICK FROM THE "SCORED LOW-KD HIGH-DEMAND KEYWORDS" TABLE FIRST — verified for real India/Tamil demand AND low competition.
4. NEVER pick broad head terms like "what is SEO" or "SEO basics", and NEVER pick any story already covered in ALREADY PUBLISHED TITLES.
5. Analyze exact user search intent and include real PAA sub-questions in secondaryKeywords.
6. Each item MUST include:
   - "topic": Clear journalistic news headline or question-answering/fix-driven tutorial title (avoid generic "X: 2026 SEO Guide & Fixes")
   - "focusKeyword": Specific 3–8 word query (news entity/query for NEWS, or scored low-KD query for BLOG)
   - "secondaryKeywords": Array of 3 real closely related queries / PAA sub-questions
   - "lsiKeywords": Array of 4 concrete technical entities (e.g., Google Search Console, HTTP status codes, schema properties, CWV thresholds)
   - "searchIntent": Brief description of exact user intent
   - "categorySlug": Must be one of ${JSON.stringify(validCategories)}
   - "type": "NEWS" or "BLOG"
   - "isTamil": boolean
   - "sourceUrl": Exact URL from the headline (for NEWS; omit or null for BLOG)
   - "sourceName": Exact source name from the headline (for NEWS)
   - "newsSummary": 1-line summary of the source headline (for NEWS)

Return ONLY valid JSON: { "topics": [...] }`;

  const scoredTable =
    isPureNewsSlot
      ? "News-only breaking wire slot: prioritize breaking LIVE SEARCH INDUSTRY HEADLINES below."
      : scoredOpportunities.length > 0
      ? scoredOpportunities
          .map(
            (o) =>
              `- KW: "${o.keyword}" | KD: ${o.kdTier} (~${o.kdScoreEstimate}/100) | Demand: ${o.demandScore}/100${o.searchVolume != null ? ` (GKP Vol: ${o.searchVolume}/mo)` : ""} | Engines: ${o.enginesMatched.join("+")} | Intent: ${o.intent} | PAA: ${o.paaQuestions.join("; ")}`
          )
          .join("\n")
      : "No pre-scored keywords available; derive low-KD long-tail from autocomplete below.";

  const newsLines = liveNews
    .slice(0, 24)
    .map(
      (n) =>
        `- [${n.source} | ${formatNewsAge(n.pubDateMs)}] ${n.title}${n.summary ? ` :: ${n.summary}` : ""} | URL: ${n.link}`
    )
    .join("\n");

  const userPrompt = `Today's Date: ${new Date().toISOString().split("T")[0]}

LIVE SEARCH INDUSTRY HEADLINES (NEWEST BREAKING FIRST — DEDUPLICATED AGAINST SITE ARCHIVE):
${newsLines || "No live RSS headlines retrieved."}

SCORED LOW-KD HIGH-DEMAND KEYWORDS (FOR BLOG SLOTS):
${scoredTable}

LIVE GOOGLE TRENDS TECH/SEARCH SIGNALS:
${techTrends.slice(0, 8).map((t) => `- [${t.source}] ${t.title} (${t.traffic || "trending"})`).join("\n")}

RAW AUTOCOMPLETE SUGGESTIONS:
${autocompleteData.map((a) => `- Seed "${a.seed}": ${a.suggestions.join(", ")}`).join("\n")}

ALREADY PUBLISHED TITLES (DO NOT DUPLICATE STORY OR ANGLE):
${existingTitles.slice(0, 90).map((t) => `- ${t}`).join("\n")}

Output the JSON with exactly ${count} fresh topics now.`;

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
      let raw = (data.choices?.[0]?.message?.content || "")
        .replace(/<think>[\s\S]*?<\/think>/gi, "")
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/\s*```$/i, "")
        .trim();
      const firstBrace = raw.indexOf("{");
      const lastBrace = raw.lastIndexOf("}");
      if (firstBrace !== -1 && lastBrace !== -1) {
        raw = raw.slice(firstBrace, lastBrace + 1);
      }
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
  const safeCount = Math.min(Math.max(count, 1), 4);
  const baseUrl = getBaseUrl();
  const needsLowKdBlog = slot === "evening" || slot === "default";

  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const rotatingPool = DAILY_WINNABLE_SEED_POOLS[dayIndex % DAILY_WINNABLE_SEED_POOLS.length];
  const autocompleteSeeds = [
    ...rotatingPool,
    { seed: "crawled currently not indexed ", hl: "en", gl: "in" },
    { seed: "core web vitals inp fix ", hl: "en", gl: "in" },
    { seed: "google ai overviews seo ", hl: "en", gl: "in" },
  ];

  const [
    statusIncidents,
    gNewsIndiaSeo,
    gNewsIndiaDigital,
    sej,
    ser,
    gscBlog,
    semrush,
    ahrefs,
    gtIN,
    existingPosts,
    categories,
    authors,
    autocompleteData,
  ] = await Promise.all([
    fetchGoogleStatusHeadlines(),
    fetchRssItems(
      "India SEO News",
      "https://news.google.com/rss/search?q=(%22SEO%22+OR+%22Search+Console%22+OR+%22Google+Business+Profile%22+OR+%22AI+Overviews%22+OR+%22Core+Update%22)+India+when:7d&hl=en-IN&gl=IN&ceid=IN:en",
      14,
      { isGoogleNews: true, filterSeo: true }
    ),
    fetchRssItems(
      "India Digital SEO",
      "https://news.google.com/rss/search?q=(%22Local+SEO%22+OR+%22Ecommerce+SEO%22+OR+%22Digital+Marketing%22+OR+%22Tamil+Nadu%22+OR+%22Google+Search%22)+India+SEO+when:7d&hl=en-IN&gl=IN&ceid=IN:en",
      12,
      { isGoogleNews: true, filterSeo: true }
    ),
    fetchRssItems("Search Engine Journal", "https://www.searchenginejournal.com/feed/", 8),
    fetchRssItems("Search Engine Roundtable", "https://www.seroundtable.com/index.rdf", 8),
    fetchRssItems("Google Search Central", "https://feeds.feedburner.com/blogspot/amDG", 6),
    fetchRssItems("Semrush Blog", "https://www.semrush.com/blog/feed/", 6),
    fetchRssItems("Ahrefs Blog", "https://ahrefs.com/blog/feed/", 6),
    fetchRssItems("Google Trends India", "https://trends.google.com/trending/rss?geo=IN", 12),
    db.post.findMany({
      select: { id: true, title: true, slug: true },
      orderBy: { publishedAt: "desc" },
    }),
    db.category.findMany({ select: { slug: true } }),
    db.user.findMany({ select: { id: true, name: true, role: true } }),
    needsLowKdBlog
      ? Promise.all(
          autocompleteSeeds.map(async (q) => ({
            seed: q.seed.trim(),
            suggestions: await fetchGoogleAutocomplete(q.seed, q.hl, q.gl),
          }))
        )
      : Promise.resolve([] as { seed: string; suggestions: string[] }[]),
  ]);

  const existingTitles = existingPosts.map((p) => p.title);
  const validCategories = categories.map((c) => c.slug);

  const rawLiveNews = [
    ...gNewsIndiaSeo,
    ...gNewsIndiaDigital,
    ...statusIncidents,
    ...ser,
    ...sej,
    ...gscBlog,
    ...semrush,
    ...ahrefs,
  ];
  const liveNews = selectFreshBreakingNews(rawLiveNews, existingTitles, 24);
  const googleTrends = [...gtIN];

  // Run multi-engine Low-KD miner only when generating BLOG slots (saves ~10s on breaking-news-only runs)
  const scoredOpportunities = needsLowKdBlog
    ? await Promise.race([
        discoverLowKdOpportunities({
          seeds: autocompleteSeeds,
          existingTitles,
          topN: 8,
        }).catch(() => [] as ScoredKeywordOpportunity[]),
        new Promise<ScoredKeywordOpportunity[]>((resolve) => setTimeout(() => resolve([]), 10000)),
      ])
    : [];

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

  // Deduplicate planned topics against existing DB titles + each other
  const dedupedTopics: PlannedTopic[] = [];
  for (const pt of plannedTopics) {
    if (isTopicDuplicate(pt.topic, existingTitles)) continue;
    if (isTopicDuplicate(pt.topic, dedupedTopics.map((d) => d.topic))) continue;
    dedupedTopics.push(pt);
  }
  plannedTopics = dedupedTopics;

  // Fallback directly to freshest uncovered breaking RSS news before static catalog on news slots
  if (plannedTopics.length < safeCount && liveNews.length > 0) {
    for (const item of liveNews) {
      if (plannedTopics.length >= safeCount) break;
      if (isTopicDuplicate(item.title, plannedTopics.map((p) => p.topic))) continue;
      if (isTopicDuplicate(item.title, existingTitles)) continue;
      const isAi = /\b(ai overview|chatgpt|perplexity|claude|gemini|ai mode)\b/i.test(item.title);
      const isTech = /\b(crawl|index|schema|robots|cwv|inp|lcp|redirect|canonical|sitemap)\b/i.test(item.title);
      plannedTopics.push({
        topic: item.title,
        focusKeyword: item.title.split(":")[0].slice(0, 55).trim(),
        secondaryKeywords: [item.source, "Google Search news", "SEO impact 2026"],
        lsiKeywords: ["Google Search", "SERP ranking", "AI Overviews", "Search Console"],
        searchIntent: "Breaking Search Industry News & Practitioner Impact",
        categorySlug: isAi ? "ai-search" : isTech ? "technical-seo" : "google-updates",
        type: "NEWS",
        isTamil: false,
        sourceUrl: item.link,
        sourceName: item.source,
        newsSummary: item.summary,
      });
    }
  }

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
          sourceUrl: t.sourceUrl,
          sourceName: t.sourceName,
          newsSummary: t.newsSummary,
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
