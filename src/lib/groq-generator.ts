import { db } from "./db";
import { slugify, estimateReadTime } from "./utils";
import { revalidateAndIndexPosts } from "./indexing";
import { trimAtWordBoundary } from "./seo-format";
import { repairHtmlInternalLinks } from "./topic-clusters";
import {
  selectPixabayImagesForArticle,
  injectInlineImagesIntoHtml,
} from "./pixabay";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
function getGroqApiKey(): string {
  return (process.env.GROQ_API_KEY || "").trim();
}

export interface GenerateArticleOptions {
  topic: string;
  focusKeyword?: string;
  secondaryKeywords?: string[];
  lsiKeywords?: string[];
  searchIntent?: string;
  keywordDifficulty?: string;
  userIntentNotes?: string;
  paaQuestions?: string[];
  categorySlug?: string;
  type?: "NEWS" | "BLOG";
  isTamil?: boolean;
  authorId?: string;
  autoPublish?: boolean;
  featured?: boolean;
  breaking?: boolean;
  featuredImage?: string;
  imageAltText?: string;
  featuredImageAttribution?: string;
  featuredPixabayId?: string;
  excludePixabayIds?: Set<string>;
  preferredModelIndex?: number;
  sourceUrl?: string;
  sourceName?: string;
  newsSummary?: string;
}

export interface GeneratedArticleResult {
  postId: string;
  title: string;
  slug: string;
  type: string;
  isTamil: boolean;
  status: string;
  categoryName: string;
  excerpt: string;
  metaTitle: string;
  metaDescription: string;
  featuredImage: string | null;
  imageAltText: string;
  imageSelectionFailed?: boolean;
  inlineImagesCount?: number;
  focusKeywords: string[];
  internalLinksFound: { title: string; href: string }[];
  wordCount: number;
  readTime: number;
  liveUrl: string;
}

const DEFAULT_TOOLS = [
  { href: "/audit", title: "Free A-to-Z Website SEO Site Audit & PDF Dossier" },
  { href: "/tools/seo-checker", title: "Live SEO Checker & Page Auditor" },
  { href: "/tools/schema-generator", title: "JSON-LD Structured Data Schema Generator" },
  { href: "/tools/redirect-checker", title: "HTTP Status & Redirect Chain Checker" },
  { href: "/tools/meta-tag-length", title: "Meta Tag Length Checker" },
  { href: "/tools/serp-preview", title: "SERP Snippet Preview Tool" },
  { href: "/tools/keyword-density", title: "Keyword Density & N-Gram Analyzer" },
  { href: "/tools/slug-generator", title: "URL Slug Generator & Permalinker" },
  { href: "/tools/robots-txt-validator", title: "Robots.txt Validator & Crawler Simulator" },
  { href: "/tools/utm-builder", title: "Campaign UTM URL Builder" },
  { href: "/updates", title: "Google Update Radar & Core Timeline" },
];

function safeParseJson(raw: string, fallbackTopic: string): any {
  let cleaned = raw.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.replace(/^```json\s*/i, "").replace(/\s*```$/i, "");
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```\s*/i, "").replace(/\s*```$/i, "");
  }

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1) {
    cleaned = cleaned.substring(firstBrace, lastBrace + 1);
  }

  // 1. Try standard JSON.parse
  try {
    return JSON.parse(cleaned);
  } catch (err1) {
    console.warn("Direct JSON.parse failed, attempting control char repair...");
  }

  // 2. Try cleaning unescaped control characters
  try {
    const sanitized = cleaned.replace(/[\u0000-\u001F]+/g, (match) => {
      if (match === "\n") return "\\n";
      if (match === "\r") return "\\r";
      if (match === "\t") return "\\t";
      return "";
    });
    return JSON.parse(sanitized);
  } catch (err2) {
    console.warn("Sanitized JSON.parse failed, using regex extractor fallback...");
  }

  // 3. Robust regex fallback extraction
  const getField = (field: string): string => {
    const regex = new RegExp(`"${field}"\\s*:\\s*"([\\s\\S]*?)(?:"\\s*,|"\\s*})`, "i");
    const m = cleaned.match(regex);
    return m ? m[1].replace(/\\n/g, "\n").replace(/\\"/g, '"') : "";
  };

  const title = getField("title") || fallbackTopic;
  const slug = getField("slug") || slugify(fallbackTopic);
  const metaTitle = getField("metaTitle") || title.slice(0, 60);
  const metaDescription = getField("metaDescription") || getField("excerpt") || title.slice(0, 160);
  const imageAltText = getField("imageAltText") || `${fallbackTopic} - SEO Newsroom Graphic`;
  let content = getField("content");

  if (!content) {
    const contentStart = cleaned.indexOf('"content":');
    if (contentStart !== -1) {
      const quoteStart = cleaned.indexOf('"', contentStart + 10);
      if (quoteStart !== -1) {
        content = cleaned.substring(quoteStart + 1).replace(/"\s*}?\s*$/, "").replace(/\\n/g, "\n").replace(/\\"/g, '"');
      }
    }
  }

  if (!content || content.length < 50) {
    content = `<h2>${title}</h2><p>Comprehensive editorial analysis regarding ${fallbackTopic} is currently being compiled with live search signals.</p>`;
  }

  return {
    title,
    slug,
    excerpt: metaDescription,
    metaTitle,
    metaDescription,
    imageAltText,
    content,
    tags: ["SEO", "Groq AI", "Google Updates"],
    readTimeMinutes: 5,
  };
}

export async function generateSeoArticle(options: GenerateArticleOptions): Promise<GeneratedArticleResult> {
  const {
    topic,
    focusKeyword,
    secondaryKeywords = [],
    lsiKeywords = [],
    searchIntent = "Informational / Problem-Solving",
    keywordDifficulty = "Low-to-Medium KD High-Intent",
    userIntentNotes,
    paaQuestions = [],
    categorySlug,
    type = "BLOG",
    isTamil = false,
    authorId,
    autoPublish = true,
    featured = false,
    breaking = false,
    sourceUrl,
    sourceName,
    newsSummary,
  } = options;

  // 1. Fetch categories + build Topic Cluster prioritized internal link catalogue
  let allAvailableLinks = [...DEFAULT_TOOLS];
  let allPublishedPaths: string[] = [];
  let categories: any[] = [];
  try {
    const [existingPosts, fetchedCategories] = await Promise.all([
      db.post.findMany({
        where: { status: "PUBLISHED" },
        select: { title: true, slug: true, type: true, categoryId: true, isTamil: true, featured: true },
        orderBy: { publishedAt: "desc" },
      }),
      db.category.findMany(),
    ]);
    categories = fetchedCategories;
    allPublishedPaths = existingPosts.map((p) => `/${p.type === "BLOG" ? "blog" : "news"}/${p.slug}`);

    const targetCat = categories.find((c) => c.slug === categorySlug);
    const sameClusterPosts = existingPosts.filter(
      (p) => (!targetCat || p.categoryId === targetCat.id) && p.isTamil === Boolean(isTamil)
    );
    const otherClusterPillars = existingPosts.filter(
      (p) => (!targetCat || p.categoryId !== targetCat.id) && p.featured
    );
    const fallbackRecent = existingPosts.filter(
      (p) => !sameClusterPosts.some((s) => s.slug === p.slug)
    );

    const orderedClusterPosts = [
      ...sameClusterPosts.slice(0, 12),
      ...otherClusterPillars.slice(0, 4),
      ...fallbackRecent.slice(0, 4),
    ];

    const articleLinks = orderedClusterPosts.map((p) => ({
      href: `/${p.type === "BLOG" ? "blog" : "news"}/${p.slug}`,
      title: p.title,
    }));
    allAvailableLinks = [
      ...(targetCat ? [{ href: `/category/${targetCat.slug}`, title: `${targetCat.name} Topic Cluster Hub` }] : []),
      ...articleLinks,
      ...DEFAULT_TOOLS.slice(0, 6),
    ];
  } catch (e) {
    console.warn("Could not fetch published posts for internal links catalogue, using defaults:", e);
  }

  // 2. Select default author if not provided (prefer Harish SEO / ADMIN)
  let selectedAuthorId = authorId;
  if (!selectedAuthorId) {
    try {
      const adminUser =
        (await db.user.findFirst({ where: { name: { contains: "Harish" } } })) ||
        (await db.user.findFirst({ where: { role: "ADMIN" } })) ||
        (await db.user.findFirst());
      selectedAuthorId = adminUser?.id || "admin-system-id";
    } catch {
      selectedAuthorId = "admin-system-id";
    }
  }

  // 3. Resolve target category
  let matchedCategory = categories.find((c) => c.slug === categorySlug);
  if (!matchedCategory) {
    if (isTamil) {
      matchedCategory = categories.find((c) => c.slug === "tamil") || { id: "cat-tamil", name: "Tamil SEO", slug: "tamil" };
    } else {
      matchedCategory = categories.find((c) => c.slug === "technical-seo") || categories[0] || { id: "cat-tech", name: "Technical SEO", slug: "technical-seo" };
    }
  }

  // 4. Construct prompt for Groq
  const languagePrompt = isTamil
    ? "Language: Write the ENTIRE content, headline, and meta tags in fluent, highly authentic, professional Tamil (தமிழ்). Keep vital technical SEO keywords in English or transliterated alongside Tamil explanations (e.g., 'Robots.txt', 'Canonical Tags', 'Core Web Vitals')."
    : "Language: English (journalistic, authoritative, serious newsroom style like Search Engine Land / Google Search Central documentation).";

  const linkingCatalogueText = allAvailableLinks
    .slice(0, 15)
    .map((l) => `- Link href: "${l.href}" | Topic/Title: "${l.title}"`)
    .join("\n");

  const secondaryKwList = secondaryKeywords.length > 0 ? secondaryKeywords.join(", ") : "related semantic search modifiers";
  const lsiKwList = lsiKeywords.length > 0 ? lsiKeywords.join(", ") : "topical entity terms, metrics, and official standards";

  const systemPrompt = `You are a Principal Search Engine Optimization Architect and Senior Investigative Tech Journalist for "SEO Newsroom" (https://seonewsroom.in).
Your mission is to produce an expert-level, deeply authoritative, technically rigorous ${type} article engineered to win **Google Page 1 rankings** for low-to-medium difficulty queries AND dominate **Answer Engine Optimization (AEO)** and **Generative Engine Optimization (GEO)** citations across Google AI Overviews, Perplexity AI, ChatGPT Search, and Claude.

${languagePrompt}

CRITICAL ARCHITECTURAL RULES FOR GOOGLE PAGE-1 & AEO/GEO RANKING:

1. PRIMARY, SECONDARY & LSI KEYWORD MATRIX (ZERO KEYWORD STUFFING):
- Primary Focus Keyword: "${focusKeyword || topic}" (${keywordDifficulty} | Intent: ${searchIntent})
- Secondary Keywords: ${secondaryKwList}
- Semantic LSI Keywords & Entities: ${lsiKwList}
- Title (rendered externally as the page's sole <h1>): MUST naturally incorporate the Primary Focus Keyword with varied editorial phrasing (NEVER force every article into the repetitive "X: 2026 SEO Guide & Fixes" formula).
- STRICT HEADING RULE: NEVER output <h1> inside "content"! Use <h2> for main sections and <h3> for subsections only.
- Intro Paragraph (First 100 words): MUST contain the Primary Focus Keyword cleanly in natural prose, written differently from metaDescription/excerpt.
- H2 (Major Section Headings): Organize 4 to 6 comprehensive <h2> sections. Keep <strong> bolding natural and sparse (bold a key term at most 2–3 times across the ENTIRE article — NEVER repeatedly bold exact-match keywords).

2. EVIDENCE, ORIGINALITY & STRICT INDIA / TAMIL SEO FRAMING:
The HTML body in "content" MUST BE ${
    type === "NEWS"
      ? "A CRISP, FACTUAL INDIA-FOCUSED BREAKING SEO NEWS DISPATCH OF 700 TO 1,050 WORDS"
      : "COMPREHENSIVE AND EXCEED 1,000 WORDS (target 1,050 - 1,450 words)"
  }.
- NEVER invent speculative metrics, fake document terms, or unverified scoring names (e.g., never fabricate internal Google formulas unless quoting a documented public source).
- Write strictly for **Indian SEO practitioners, Indian websites, Indian ecommerce/local businesses, and Tamil Nadu search audiences** — highlight Google India SERP behavior, Search Console verification steps, and practical Indian business takeaways. NEVER center China, US-local, or European city-specific events.${
    sourceUrl
      ? `\n- PRIMARY SOURCE ATTRIBUTION (MANDATORY FOR NEWS): Link directly to the verified primary source using <a href="${sourceUrl}" target="_blank" rel="noopener noreferrer" class="text-accent underline font-semibold hover:opacity-80">${
          sourceName || "Original Report"
        }</a> inside your opening or impact section.`
      : ""
  }

3. AI OVERVIEWS (GEO) & GOOGLE FEATURED SNIPPET CITABILITY BLUEPRINT:
Structure the article specifically so Google AI Overviews, ChatGPT Search, and Perplexity extract passages verbatim:
  a. QUESTION-MATCHING H2 HEADINGS: Phrase at least 3 of your <h2> headings as exact natural search questions (e.g., "<h2>What Causes [Focus Keyword] in Search Console?</h2>" or "<h2>How Do You Fix [Focus Keyword] Step by Step?</h2>").
  b. EXTRACTABLE 40–55 WORD ANSWER CAPSULES: Immediately in the VERY FIRST <p> after each question <h2>, write a self-contained, neutral, factual 40–55 word direct answer containing concrete thresholds/numbers or HTTP status codes. NEVER open with filler like "In today's fast-paced digital world".
  c. ENTITY-RICH DIAGNOSTIC TABLE: Include at least one clean HTML <table> (<thead> + <tbody>) mapping Symptom / Cause / Metric Threshold (e.g., INP < 200ms, LCP <= 2.5s, CLS <= 0.1) / Exact Fix.
  d. STEP-BY-STEP NUMBERED FIX LIST (<ol>) & COPYABLE CODE (<pre><code>): Give exact Search Console verification steps or copy-ready robots.txt / Next.js / JSON-LD snippets.
  e. PEOPLE-ALSO-ASK FAQ SECTION: End with 3 to 4 real PAA sub-questions in <h3> tags followed immediately by crisp 2-sentence factual <p> answers.

4. PROPER INTERNAL & EXTERNAL LINKING (STRICT ANTI-SPAM RULES):
- INTERNAL LINKS: Embed 3 to 4 contextual internal links naturally INSIDE different body paragraphs (NEVER dump multiple links into the closing paragraph — a dedicated Topic Cluster widget handles related links separately):
${linkingCatalogueText}
Format: <a href="THE_HREF" class="text-accent underline font-semibold hover:opacity-80">DESCRIPTIVE_ANCHOR_TEXT</a>.
- EXTERNAL LINKS: Cite specific official documentation URLs (NOT generic homepages):
  * Specific Google Search Docs (e.g., <a href="https://developers.google.com/search/docs/fundamentals/creating-helpful-content" target="_blank" rel="noopener noreferrer" class="text-accent underline font-semibold hover:opacity-80">Google Creating Helpful Content Docs</a> or <a href="https://status.search.google.com/" target="_blank" rel="noopener noreferrer" class="text-accent underline font-semibold hover:opacity-80">Google Search Status Dashboard</a>)
  * Web.dev INP / CWV Docs: <a href="https://web.dev/articles/inp" target="_blank" rel="noopener noreferrer" class="text-accent underline font-semibold hover:opacity-80">web.dev INP Performance Guide</a>
  * Relevant Schema Type: <a href="https://schema.org/NewsArticle" target="_blank" rel="noopener noreferrer" class="text-accent underline font-semibold hover:opacity-80">Schema.org Documentation</a>

5. STRICT PAGE-1 HIGH-CTR META & SLUG SEO RULES:
- slug: Clean hyphenated long-tail keyword slug (4-7 words max, NO random numbers, NO filler words).
- metaTitle: STRICTLY 50–58 characters (NEVER cut off mid-word). MUST front-load the exact Focus Keyword in the first 3–4 words + an action/outcome hook (e.g., "How to Fix...", "Step-by-Step Guide", "Checklist for Indian Sites") and match the H1 angle cleanly. Do NOT append "| SEO Newsroom".
- metaDescription: STRICTLY 140–155 characters. Start directly with what the reader fixes or learns using the Primary & 1 Secondary keyword + concrete proof ("with copy-paste code", "GSC steps", "Tamil & India examples").
- excerpt: A distinct 1–2 sentence factual editorial lead differing completely from metaDescription.

6. STRICT SINGLE IMAGE RULE:
Under NO circumstances include any <img> or <picture> tags inside "content". Exactly ONE bespoke editorial hero graphic is attached separately.

OUTPUT FORMAT:
Return ONLY a valid JSON object (no markdown fences):
{
  "title": "Compelling editorial SEO headline (50-65 characters, natural varied phrasing)",
  "slug": "clean-keyword-slug",
  "excerpt": "Distinct 1-2 sentence article summary differing from metaDescription",
  "metaTitle": "High-CTR SERP title aligned with headline (46-56 chars, no brand suffix)",
  "metaDescription": "Actionable SERP meta description (138-154 characters)",
  "imageAltText": "Descriptive factual alt text describing the editorial topic (no raw stock tags)",
  "focusKeywords": ["primary keyword", "secondary keyword 1", "lsi keyword 1"],
  "content": "Rich HTML body (1000-1450 words) starting with <h2> (NO <h1>), H3, p, ul, ol, table, pre/code, FAQ section, and 3-4 contextual internal links.",
  "tags": ["PrimaryTag", "SecondaryTag", "LSITag"],
  "readTimeMinutes": 6
}`;

  const paaBlock =
    paaQuestions.length > 0
      ? `\nVerified People-Also-Ask (PAA) User Questions to include in FAQ H3s:\n${paaQuestions.map((q) => `- ${q}`).join("\n")}`
      : "";
  const intentNotesBlock = userIntentNotes
    ? `\nLive Search Intent Analysis (Solve this exact searcher need to win clicks):\n${userIntentNotes}`
    : "";
  const sourceBlock = sourceUrl
    ? `\nVerified Primary Source (${sourceName || "Industry Wire"}): ${sourceUrl}${
        newsSummary ? `\nReported Summary: ${newsSummary}` : ""
      }`
    : "";

  const userPrompt = `Topic: "${topic}"
Primary Focus Keyword: "${focusKeyword || topic}"
Secondary Keywords: "${secondaryKwList}"
LSI Keywords: "${lsiKwList}"
Target Difficulty & Intent: "${keywordDifficulty} — ${searchIntent}"
Category: "${matchedCategory.name}"
Type: "${type}"
Language: "${isTamil ? "Tamil" : "English"}"${sourceBlock}${intentNotesBlock}${paaBlock}

Generate the comprehensive, Page-1 optimized SEO/AEO/GEO article JSON now.`;

  // 5. Call Groq API with model rotation + immediate failover across distinct TPM buckets
  const primaryPool: { model: string; useJsonFormat: boolean }[] = [
    { model: "qwen/qwen3.8-27b", useJsonFormat: true },
    { model: "openai/gpt-oss-120b", useJsonFormat: true },
    { model: "openai/gpt-oss-20b", useJsonFormat: true },
  ];
  const offset = (options.preferredModelIndex || 0) % primaryPool.length;
  const rotatedPrimary = [
    ...primaryPool.slice(offset),
    ...primaryPool.slice(0, offset),
  ];
  const attempts: { model: string; useJsonFormat: boolean }[] = [
    ...rotatedPrimary,
    { model: "openai/gpt-oss-120b", useJsonFormat: false },
    { model: "openai/gpt-oss-20b", useJsonFormat: false },
  ];
  const groqApiKey = getGroqApiKey();
  if (!groqApiKey) {
    throw new Error("GROQ_API_KEY environment variable is missing.");
  }

  let parsed: any = null;
  let bestFallbackParsed: any = null;
  let bestFallbackModel = "";
  let successModel = "";
  let lastGroqError = "";

  for (let idx = 0; idx < attempts.length; idx++) {
    const { model, useJsonFormat } = attempts[idx];
    try {
      const payload: Record<string, any> = {
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.45,
        max_tokens: model.startsWith("openai/gpt-oss") ? 8000 : 6000,
      };
      if (useJsonFormat) {
        payload.response_format = { type: "json_object" };
      }

      const res = await fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${groqApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        const errText = await res.text();
        throw new Error(`Groq API rejected GROQ_API_KEY (401): ${errText.slice(0, 200)}`);
      }

      if (res.status === 429) {
        lastGroqError = `HTTP 429 on ${model}`;
        const nextAttempt = attempts[idx + 1];
        const isDifferentModel = nextAttempt && nextAttempt.model !== model;
        // Hop immediately to the next distinct model bucket; only cool down briefly on same-model retry
        const waitMs = isDifferentModel ? 350 : 3000;
        console.warn(`Model ${model} hit 429, failing over in ${waitMs}ms...`);
        await new Promise((r) => setTimeout(r, waitMs));
        continue;
      }

      if (res.ok) {
        const data = await res.json();
        const candidate = data.choices?.[0]?.message?.content || "";
        if (candidate) {
          const candidateParsed = safeParseJson(candidate, topic);
          const bodyLen = (candidateParsed.content || "").trim().length;
          const minAcceptLen = type === "NEWS" ? 2700 : 4200;
          const minFallbackLen = type === "NEWS" ? 1300 : 1800;
          if (!String(candidateParsed.content).includes("currently being compiled")) {
            if (bodyLen >= minAcceptLen) {
              parsed = candidateParsed;
              successModel = `${model}${useJsonFormat ? "" : " (relaxed-json)"}`;
              break;
            }
            if (bodyLen >= minFallbackLen && (!bestFallbackParsed || bodyLen > (bestFallbackParsed.content || "").length)) {
              bestFallbackParsed = candidateParsed;
              bestFallbackModel = `${model}${useJsonFormat ? "" : " (relaxed-json)"}`;
            }
          }
          lastGroqError = `Model ${model} returned undersized content (${bodyLen} chars)`;
          console.warn(`Groq model ${model} returned undersized content (${bodyLen} chars), trying next fallback...`);
        }
      } else {
        const errText = await res.text();
        lastGroqError = `HTTP ${res.status} on ${model}: ${errText.slice(0, 160)}`;
        console.warn(`Groq model ${model} (json=${useJsonFormat}) failed:`, errText);
      }
    } catch (err: any) {
      if (String(err?.message || "").includes("401")) {
        throw err;
      }
      lastGroqError = err?.message || String(err);
      console.warn(`Groq request error on model ${model}:`, err.message);
    }
  }

  if (!parsed && bestFallbackParsed) {
    parsed = bestFallbackParsed;
    successModel = bestFallbackModel;
  }

  if (!parsed) {
    throw new Error(`Failed to receive a valid generation from Groq API.${lastGroqError ? ` Last error: ${lastGroqError}` : ""}`);
  }

  // 7. Ensure clean keyword-first unique slug without noisy numeric suffixes unless collision occurs
  const rawSlug = slugify(parsed.slug || parsed.title || topic) || `seo-guide-${Date.now().toString().slice(-4)}`;
  const baseSlug = rawSlug.slice(0, 80).replace(/-+$/, "");
  let uniqueSlug = baseSlug;
  for (let suffix = 2; suffix <= 20; suffix++) {
    const existing = await db.post.findUnique({ where: { slug: uniqueSlug }, select: { id: true } });
    if (!existing) break;
    uniqueSlug = `${baseSlug}-${suffix}`;
  }

  // Word-boundary safe 58 chars max on meta title & 154 chars max on meta description (never chops mid-word)
  const cleanMetaTitle = trimAtWordBoundary(parsed.metaTitle || parsed.title || topic, 58);
  const cleanMetaDescription = trimAtWordBoundary(parsed.metaDescription || parsed.excerpt || topic, 154);

  // Clean any raw LLM placeholder img/figure tags and demote stray body <h1> tags
  const sanitizedContent = (parsed.content || "<p>Analysis in progress...</p>")
    .replace(/<figure[^>]*>[\s\S]*?<\/figure>/gi, "")
    .replace(/<img[^>]*>/gi, "")
    .replace(/<h1(\b[^>]*)>/gi, "<h2$1>")
    .replace(/<\/h1>/gi, "</h2>");

  // Source 1 bespoke WebP featured image dynamically from Pixabay (no inline body images)
  const imageBundle = await selectPixabayImagesForArticle({
    title: parsed.title || topic,
    focusKeyword: focusKeyword || topic,
    contentHtml: sanitizedContent,
    categorySlug: matchedCategory.slug,
    type,
    isTamil: Boolean(isTamil),
    excludePixabayIds: options.excludePixabayIds,
    skipFeatured: Boolean(options.featuredImage),
    skipInline: true,
  });

  const hasFeaturedImage = Boolean(options.featuredImage || imageBundle.featured);
  const imageSelectionFailed = !hasFeaturedImage;

  const featuredImage: string | null =
    options.featuredImage || imageBundle.featured?.url || null;
  const cleanImageAltText = (
    options.imageAltText ||
    imageBundle.featured?.altText ||
    parsed.imageAltText ||
    `${focusKeyword || topic} - SEO Newsroom Analysis`
  )
    .trim()
    .slice(0, 125);
  const featuredImageSource = options.featuredImage
    ? options.featuredPixabayId
      ? "pixabay"
      : "manual"
    : imageBundle.featured
    ? "pixabay"
    : null;
  const featuredImageAttribution =
    options.featuredImageAttribution || imageBundle.featured?.attribution || null;
  const featuredPixabayId =
    options.featuredPixabayId || imageBundle.featured?.pixabayId || null;

  const { html: validatedContent } = repairHtmlInternalLinks(
    sanitizedContent,
    allPublishedPaths,
    `/category/${matchedCategory.slug}`
  );
  const formattedContent = validatedContent;

  const calculatedReadTime = estimateReadTime(formattedContent);

  // CRITICAL SAFETY RULE: Never automatically publish an article if image selection fails.
  // Hold as clean text-only DRAFT for manual image replacement or editorial approval.
  const canAutoPublish = Boolean(autoPublish && !imageSelectionFailed);
  const initialStatus = canAutoPublish ? "PUBLISHED" : "DRAFT";
  const initialPublishedAt = canAutoPublish ? new Date() : null;

  if (canAutoPublish && featured) {
    try {
      await db.post.updateMany({
        where: { featured: true },
        data: { featured: false },
      });
    } catch {}
  }

  // Save Post in Database (keep excerpt distinct from metaDescription where available)
  const cleanExcerpt = trimAtWordBoundary(parsed.excerpt || cleanMetaDescription || topic, 165);
  const newPost = await db.post.create({
    data: {
      title: parsed.title || topic,
      slug: uniqueSlug,
      excerpt: cleanExcerpt,
      content: formattedContent,
      type: type,
      status: initialStatus,
      featured: canAutoPublish ? Boolean(featured) : false,
      breaking: canAutoPublish ? Boolean(breaking) : false,
      isTamil: Boolean(isTamil),
      readTime: calculatedReadTime || parsed.readTimeMinutes || 4,
      views: 0,
      metaTitle: cleanMetaTitle,
      metaDescription: cleanMetaDescription,
      featuredImage,
      featuredImageAlt: featuredImage ? cleanImageAltText : null,
      featuredImageSource,
      featuredImageAttribution,
      featuredPixabayId,
      authorId: selectedAuthorId,
      categoryId: matchedCategory.id,
      publishedAt: initialPublishedAt,
    },
  });

  // Persist structured image attribution + Pixabay IDs in PostImage relation table
  const postImageRows = [
    ...(imageBundle.featured
      ? [
          {
            postId: newPost.id,
            role: "featured",
            sectionHeading: newPost.title,
            sectionIndex: 0,
            url: imageBundle.featured.url,
            sourceUrl: imageBundle.featured.sourceUrl,
            altText: imageBundle.featured.altText,
            pixabayId: imageBundle.featured.pixabayId,
            photographer: imageBundle.featured.photographer,
            photographerUrl: imageBundle.featured.photographerUrl,
            attribution: imageBundle.featured.attribution,
            source: "pixabay",
            width: imageBundle.featured.width,
            height: imageBundle.featured.height,
          },
        ]
      : []),
    ...imageBundle.inline.map((img) => ({
      postId: newPost.id,
      role: "inline",
      sectionHeading: img.sectionHeading || null,
      sectionIndex: img.sectionIndex,
      url: img.url,
      sourceUrl: img.sourceUrl,
      altText: img.altText,
      pixabayId: img.pixabayId,
      photographer: img.photographer,
      photographerUrl: img.photographerUrl,
      attribution: img.attribution,
      source: "pixabay",
      width: img.width,
      height: img.height,
    })),
  ];

  if (postImageRows.length > 0) {
    try {
      await db.postImage.createMany({ data: postImageRows });
    } catch (piErr) {
      console.warn("PostImage record warning:", piErr);
    }
  }

  // Revalidate public pages and dispatch auto-indexing pings only when actually published
  if (canAutoPublish) {
    await revalidateAndIndexPosts([
      { slug: newPost.slug, type: newPost.type, categorySlug: matchedCategory.slug },
    ]);
  }

  // 9. Attach tags
  const tagsList = Array.isArray(parsed.tags) ? parsed.tags : ["SEO", "Groq AI", matchedCategory.name];
  for (const tagName of tagsList) {
    const tSlug = slugify(tagName);
    if (!tSlug) continue;
    try {
      const tag = await db.tag.upsert({
        where: { slug: tSlug },
        create: { name: tagName, slug: tSlug },
        update: {},
      });
      await db.postTag.upsert({
        where: {
          postId_tagId: {
            postId: newPost.id,
            tagId: tag.id,
          },
        },
        create: { postId: newPost.id, tagId: tag.id },
        update: {},
      });
    } catch (tagErr) {
      console.warn("Tag attach error:", tagErr);
    }
  }

  // 10. Log Activity
  try {
    await db.activityLog.create({
      data: {
        userId: selectedAuthorId,
        action: imageSelectionFailed ? "AI_IMAGE_SELECTION_FAILED" : "AI_GENERATED_DRAFT",
        entityType: "Post",
        entityId: newPost.id,
        details: imageSelectionFailed
          ? `Held "${newPost.title}" as text-only DRAFT (${imageBundle.failureReason || "Pixabay image selection failed"}). Manual image selection required before publishing.`
          : `Generated article with Groq (${successModel}) + ${1 + imageBundle.inline.length} Pixabay WebP image(s): "${newPost.title}" (${newPost.status})`,
      },
    });
  } catch (logErr) {
    console.warn("Activity log skipped:", logErr);
  }

  // Extract internal links from generated HTML
  const linkMatches: { title: string; href: string }[] = [];
  const linkRegex = /<a\s+[^>]*href=["']([^"']+)["'][^>]*>(.*?)<\/a>/gi;
  let match;
  while ((match = linkRegex.exec(parsed.content)) !== null) {
    linkMatches.push({
      href: match[1],
      title: match[2].replace(/<[^>]*>/g, ""),
    });
  }

  const wordCount = (parsed.content || "").replace(/<[^>]*>/g, " ").trim().split(/\s+/).length;

  return {
    postId: newPost.id,
    title: newPost.title,
    slug: newPost.slug,
    type: newPost.type,
    isTamil: newPost.isTamil,
    status: newPost.status,
    categoryName: matchedCategory.name,
    excerpt: cleanMetaDescription,
    metaTitle: cleanMetaTitle,
    metaDescription: cleanMetaDescription,
    featuredImage,
    imageAltText: cleanImageAltText,
    imageSelectionFailed,
    inlineImagesCount: imageBundle.inline.length,
    focusKeywords: parsed.focusKeywords || [focusKeyword || topic],
    internalLinksFound: linkMatches,
    wordCount,
    readTime: newPost.readTime,
    liveUrl: `/${newPost.type === "BLOG" ? "blog" : "news"}/${newPost.slug}`,
  };
}
