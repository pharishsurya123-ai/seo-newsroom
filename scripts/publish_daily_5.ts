import * as cheerio from "cheerio";
import { db } from "../src/lib/db";
import { GOOGLE_SEO_TRENDS } from "../src/lib/seo-trends";
import { generateSeoArticle } from "../src/lib/groq-generator";
import { submitUrlsToIndexNow } from "../src/lib/indexing";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_API_KEY = process.env.GROQ_API_KEY || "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";

interface LiveFeedItem {
  source: string;
  title: string;
  link: string;
  pubDate: string;
  traffic?: string;
}

interface PlannedTopic {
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
    const timer = setTimeout(() => controller.abort(), 5000);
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
    const timer = setTimeout(() => controller.abort(), 6000);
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
        items.push({ source, title, link, pubDate, traffic });
      }
    });

    return items;
  } catch {
    return [];
  }
}

async function planTopicsWithGroq(params: {
  liveNews: LiveFeedItem[];
  googleTrends: LiveFeedItem[];
  autocompleteData: { seed: string; suggestions: string[] }[];
  existingTitles: string[];
  validCategories: string[];
}): Promise<PlannedTopic[]> {
  const { liveNews, googleTrends, autocompleteData, existingTitles, validCategories } = params;

  const techTrends = googleTrends.filter((t) =>
    /\b(google|ai|search|seo|chatgpt|openai|perplexity|claude|gemini|bing|chrome|tech|digital|ecommerce|india|tamil|cloud|apple|meta)\b/i.test(t.title)
  );

  const systemPrompt = `You are the Managing SEO Editor & Keyword Strategist at SEO Newsroom (https://seo-newsroom.vercel.app).
Analyze TODAY'S live Google Trends, live Search Industry RSS headlines, and live Google Autocomplete keyword suggestions, then select 5 high-opportunity, non-duplicate SEO articles to publish today.

CRITICAL RULES:
1. Return EXACTLY 5 distinct topics in JSON: { "topics": [ ... ] }.
2. NEVER pick a topic that overlaps with or duplicates any of the "alreadyPublishedTitles" listed below.
3. Distribution across the 5 daily posts:
   - Post 1: Breaking Search / Google News (type: "NEWS", categorySlug: "google-updates" or "ai-search")
   - Post 2: AI Search, ChatGPT Search, AEO & GEO Strategy (type: "BLOG", categorySlug: "ai-search")
   - Post 3: Technical SEO, Crawling, Schema, Performance or E-Commerce (type: "BLOG", categorySlug: "technical-seo")
   - Post 4: Content Engineering, Digital PR, CTR or Case Study (type: "BLOG", categorySlug: "content-on-page" or "case-studies")
   - Post 5: Tamil SEO Guide in fluent Tamil script + English tech terms (type: "BLOG", categorySlug: "tamil", isTamil: true)
4. Each item MUST include:
   - "topic": Compelling editorial headline angle
   - "focusKeyword": Specific 3-6 word high-intent keyword (mined from Google Autocomplete / trends)
   - "secondaryKeywords": Array of 3 related long-tail keywords
   - "lsiKeywords": Array of 4 semantic entities
   - "categorySlug": Must be one of ${JSON.stringify(validCategories)}
   - "type": "NEWS" or "BLOG"
   - "isTamil": true only for Post 5, false for Posts 1-4

Return ONLY valid JSON: { "topics": [...] }`;

  const userPrompt = `Today's Date: ${new Date().toISOString().split("T")[0]}

LIVE SEARCH INDUSTRY HEADLINES (Google Search Central, Search Engine Journal, SERoundtable, Semrush, Ahrefs):
${liveNews.slice(0, 28).map((n) => `- [${n.source}] ${n.title}`).join("\n")}

LIVE GOOGLE TRENDS TECH/SEARCH SIGNALS:
${techTrends.slice(0, 12).map((t) => `- [${t.source}] ${t.title} (${t.traffic || "trending"})`).join("\n")}

LIVE GOOGLE AUTOCOMPLETE KEYWORDS:
${autocompleteData.map((a) => `- Seed "${a.seed}": ${a.suggestions.join(", ")}`).join("\n")}

ALREADY PUBLISHED TITLES (DO NOT DUPLICATE):
${existingTitles.slice(0, 45).map((t) => `- ${t}`).join("\n")}

Output the JSON with exactly 5 fresh, high-value topics now.`;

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
      if (Array.isArray(parsed?.topics) && parsed.topics.length >= 5) {
        return parsed.topics.slice(0, 5);
      }
    } catch (e: any) {
      console.warn(`Planner attempt (${model}) warning:`, e.message);
    }
  }
  return [];
}

async function runDaily5() {
  console.log("==================================================");
  console.log(`[DAILY 5-BLOG LIVE TRENDS & KEYWORD PUBLISHER] ${new Date().toISOString()}`);
  console.log("==================================================");

  // 1. Fetch live Google Trends, Industry Search RSS, and Google Autocomplete keywords
  const autocompleteSeeds = [
    { seed: "google search console ", hl: "en", gl: "us" },
    { seed: "ai overviews seo ", hl: "en", gl: "us" },
    { seed: "technical seo audit ", hl: "en", gl: "in" },
    { seed: "google ai mode seo ", hl: "en", gl: "us" },
    { seed: "ecommerce schema seo ", hl: "en", gl: "us" },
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
    autocompleteData,
  ] = await Promise.all([
    fetchRssItems("Google Trends US", "https://trends.google.com/trending/rss?geo=US", 15),
    fetchRssItems("Google Trends India", "https://trends.google.com/trending/rss?geo=IN", 15),
    fetchRssItems("Google Search Central", "https://feeds.feedburner.com/blogspot/amDG", 8),
    fetchRssItems("Search Engine Journal", "https://www.searchenginejournal.com/feed/", 10),
    fetchRssItems("Search Engine Roundtable", "https://www.seroundtable.com/index.rdf", 10),
    fetchRssItems("Semrush Blog", "https://www.semrush.com/blog/feed/", 8),
    fetchRssItems("Ahrefs Blog", "https://ahrefs.com/blog/feed/", 6),
    db.post.findMany({
      select: { id: true, title: true, slug: true },
      orderBy: { publishedAt: "desc" },
    }),
    db.category.findMany({ select: { slug: true } }),
    Promise.all(
      autocompleteSeeds.map(async (q) => ({
        seed: q.seed.trim(),
        suggestions: await fetchGoogleAutocomplete(q.seed, q.hl, q.gl),
      }))
    ),
  ]);

  const liveNews = [...gscBlog, ...sej, ...ser, ...semrush, ...ahrefs];
  const googleTrends = [...gtUS, ...gtIN];
  console.log(`Live Feeds Loaded: ${liveNews.length} Search News items, ${googleTrends.length} Google Trends items, ${autocompleteData.length} Autocomplete keyword groups.`);

  // 2. Plan 5 fresh non-duplicate topics with Groq from live trends + keywords
  const existingTitles = existingPosts.map((p) => p.title);
  const validCategories = categories.map((c) => c.slug);

  let plannedTopics = await planTopicsWithGroq({
    liveNews,
    googleTrends,
    autocompleteData,
    existingTitles,
    validCategories,
  });

  // 3. Fallback to unused static catalog trends if live planner returned < 5
  if (plannedTopics.length < 5) {
    console.warn(`Planner returned ${plannedTopics.length} topics, supplementing from unpublished catalog...`);
    const unusedCatalog = GOOGLE_SEO_TRENDS.filter((t) => {
      const kw = t.keyword.toLowerCase();
      return !existingTitles.some((et) => et.toLowerCase().includes(kw));
    });
    for (const item of unusedCatalog) {
      if (plannedTopics.length >= 5) break;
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

  console.log(`\nSelected ${plannedTopics.length} Live Trend + Keyword Topics for Today:\n`);
  plannedTopics.forEach((t, idx) => {
    console.log(`  ${idx + 1}. [${t.type}] [${t.categorySlug}] ${t.topic} (KW: "${t.focusKeyword}")`);
  });

  // 4. Generate and publish all 5 articles
  const authors = await db.user.findMany();
  const adminAuthor = authors.find((a) => a.role === "ADMIN") || authors[0];
  const tamilAuthor = authors.find((a) => a.name.includes("Rajesh")) || adminAuthor;
  const techAuthor = authors.find((a) => a.name.includes("Elena")) || adminAuthor;

  const published = [];
  for (let i = 0; i < plannedTopics.length; i++) {
    const t = plannedTopics[i];
    console.log(`\n[${i + 1}/${plannedTopics.length}] Generating: "${t.topic}"...`);

    const author = t.isTamil
      ? tamilAuthor
      : t.categorySlug === "technical-seo"
      ? techAuthor
      : adminAuthor;

    try {
      const article = await generateSeoArticle({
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
      });

      console.log(`  ✓ PUBLISHED! Title: "${article.title}"`);
      console.log(`    Image: ${article.featuredImage}`);
      console.log(`    URL: ${article.liveUrl}`);
      published.push(article);

      if (i < plannedTopics.length - 1) {
        console.log("  Waiting 12s cooldown for Groq TPM limits...");
        await new Promise((r) => setTimeout(r, 12000));
      }
    } catch (err: any) {
      console.error(`  ✗ Failed to generate "${t.topic}":`, err.message);
      await new Promise((r) => setTimeout(r, 15000));
    }
  }

  // 5. IndexNow & Activity Log
  if (published.length > 0) {
    const urls = published.map((a) => `https://seo-newsroom.vercel.app${a.liveUrl}`);
    console.log(`\nSubmitting ${urls.length} URLs to IndexNow & Search Engines...`);
    await submitUrlsToIndexNow(urls).catch((e) => console.warn("IndexNow error:", e.message));

    try {
      await db.activityLog.create({
        data: {
          userId: adminAuthor.id,
          action: "DAILY_5_LIVE_TRENDS_PUBLISHED",
          entityType: "BatchJob",
          entityId: "daily-5-live-trends",
          details: `Auto-published ${published.length} live Google Trends & keyword-mined articles at ${new Date().toISOString()}.`,
        },
      });
    } catch {}
  }

  console.log(`\n[SUMMARY] Successfully published ${published.length}/5 live-researched articles!`);
}

runDaily5()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
