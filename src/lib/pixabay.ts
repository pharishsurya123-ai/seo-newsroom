import * as cheerio from "cheerio";
import { db } from "./db";

const PIXABAY_API_ENDPOINT = "https://pixabay.com/api/";

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "your", "how",
  "what", "why", "when", "where", "which", "who", "are", "was", "were", "will",
  "can", "you", "our", "all", "new", "best", "top", "guide", "2024", "2025",
  "2026", "2027", "step", "complete", "ultimate", "fix", "fixes", "ways", "tips",
  "seo", "aeo", "geo", "serp", "google", "search", "using", "after", "more",
]);

const CATEGORY_FALLBACK_QUERIES: Record<string, string[]> = {
  "google-updates": ["data analytics chart computer", "seo analytics dashboard", "digital marketing laptop"],
  "technical-seo": ["programming code screen", "server room data center", "network cybersecurity server"],
  "ai-search": ["artificial intelligence technology", "google search laptop business", "seo analytics website"],
  "content-on-page": ["digital marketing analytics", "wordpress website design laptop", "seo search optimization"],
  "case-studies": ["data analytics chart computer", "business growth chart laptop", "seo analytics website"],
  "tamil": ["google search laptop business", "seo analytics website", "programming code screen"],
  "ecommerce-seo": ["ecommerce laptop shopping", "online store computer", "digital marketing analytics"],
  "local-seo": ["smartphone app business", "digital marketing laptop", "google search laptop business"],
};

const BLOCKED_TAGS_PATTERN =
  /\b(bee|honey|insect|flower|chess|car|vehicle|speedometer|automotive|analog|film camera|camera|slr|lens|photographer|blank|frame|mockup|canvas|wall|poster|coffee|tea|cup|food|animal|cat|dog|forest|mountain|beach|microphone|audio mixer|dj|guitar|piano|cartoon|clipart|anime|comic|meme|watercolor|sketch|drawing|white background|isolated)\b/i;

const REQUIRED_TECH_TAGS_PATTERN =
  /\b(seo|search engine|analytics|chart|graph|data|dashboard|code|programming|coding|developer|software|server|network|cyber|security|artificial intelligence|machine learning|robot|technology|computer|laptop|monitor|website|web|digital|marketing|ecommerce|online shopping|google|smartphone|app|screen)\b/i;

export interface PixabayApiHit {
  id: number;
  pageURL: string;
  type: string;
  tags: string;
  previewURL: string;
  webformatURL: string;
  webformatWidth: number;
  webformatHeight: number;
  largeImageURL: string;
  imageWidth: number;
  imageHeight: number;
  user_id: number;
  user: string;
  userImageURL?: string;
}

export interface PixabaySearchResult {
  ok: boolean;
  reason?: "MISSING_API_KEY" | "API_ERROR" | "NO_RESULTS";
  errorMessage?: string;
  hits: PixabayApiHit[];
}

export interface SelectedArticleImage {
  role: "featured" | "inline";
  url: string;
  sourceUrl: string;
  altText: string;
  pixabayId: string;
  photographer: string;
  photographerUrl: string;
  attribution: string;
  sectionHeading?: string;
  sectionIndex: number;
  width: number;
  height: number;
  mimeType: string;
  mediaAssetId: string;
}

export interface ArticleImageSelectionResult {
  success: boolean;
  featured: SelectedArticleImage | null;
  inline: SelectedArticleImage[];
  failureReason?: string;
}

/**
 * Extracts major H2 section headings from generated HTML (skipping FAQ/takeaway utility sections).
 */
export function extractH2Headings(html: string): string[] {
  try {
    const $ = cheerio.load(html || "", null, false);
    const headings: string[] = [];
    $("h2").each((_, el) => {
      const text = $(el).text().replace(/\s+/g, " ").trim();
      if (!text) return;
      if (/^(frequently asked|faq|conclusion|key takeaways|summary)/i.test(text)) {
        return;
      }
      headings.push(text);
    });
    return headings;
  } catch {
    return [];
  }
}

/**
 * Extracts ASCII-safe search keywords from titles, focus keywords, or H2 headings for Pixabay.
 */
export function buildPixabayQuery(
  rawText: string,
  categorySlug = "technical-seo",
  isTamil = false
): string {
  const ascii = (rawText || "")
    .replace(/[^\x20-\x7E]/g, " ")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ");

  const tokens = ascii
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

  const uniqueTokens = Array.from(new Set(tokens));

  const visualMap: Record<string, string> = {
    algorithm: "data analytics chart",
    core: "analytics dashboard computer",
    ranking: "seo analytics chart",
    crawl: "programming code screen",
    crawler: "programming code screen",
    indexing: "server room data center",
    schema: "programming code html",
    canonical: "web developer computer",
    redirect: "network server technology",
    cdn: "server network technology",
    vitals: "website performance monitor",
    inp: "code laptop monitor",
    latency: "server fiber optic",
    overviews: "artificial intelligence technology",
    chatgpt: "artificial intelligence technology",
    perplexity: "digital search technology",
    multimodal: "smartphone search laptop",
    visual: "digital screen computer",
    filters: "analytics dashboard screen",
    api: "programming code software",
    backlinks: "network cybersecurity server",
    ecommerce: "ecommerce laptop shopping",
    shopify: "online store laptop",
    local: "smartphone digital business",
    audit: "seo analytics website",
    mobile: "smartphone app technology",
    tamil: "google search laptop",
    content: "digital marketing laptop",
    links: "network technology",
  };

  const expanded: string[] = [];
  for (const tok of uniqueTokens) {
    if (visualMap[tok]) {
      expanded.push(visualMap[tok]);
    } else if (expanded.length < 3) {
      expanded.push(tok);
    }
  }

  const finalTerms = Array.from(new Set(expanded.join(" ").split(/\s+/))).slice(0, 3);
  if (finalTerms.length >= 2) {
    return finalTerms.join(" ");
  }

  if (isTamil) {
    return "software engineer laptop";
  }
  const fallbacks = CATEGORY_FALLBACK_QUERIES[categorySlug] || CATEGORY_FALLBACK_QUERIES["technical-seo"];
  return fallbacks[0];
}

/**
 * Builds descriptive, SEO-friendly alt text capped cleanly <= 125 chars.
 */
export function buildSeoImageSlug(text: string, fallback = "seo-newsroom-visual"): string {
  const cleaned = (text || "")
    .toLowerCase()
    .replace(/<[^>]*>/g, "")
    .replace(/&[a-z0-9#]+;/gi, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64)
    .replace(/-+$/g, "");
  return cleaned || fallback;
}

export function buildSeoAltText(options: {
  topicOrHeading: string;
  focusKeyword?: string;
  pixabayTags?: string;
}): string {
  const { topicOrHeading, focusKeyword } = options;
  const cleanHeading = (topicOrHeading || "")
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const cleanKw = (focusKeyword || "").replace(/\s+/g, " ").trim();

  let alt = cleanHeading || cleanKw || "SEO Newsroom visual guide";
  if (cleanKw && !alt.toLowerCase().includes(cleanKw.toLowerCase()) && alt.length < 75) {
    alt = `${alt} — ${cleanKw}`;
  }
  return alt.slice(0, 125).trim();
}

/**
 * Queries Pixabay REST API strictly server-side using process.env.PIXABAY_API_KEY.
 */
export async function searchPixabayImages(
  query: string,
  options?: {
    perPage?: number;
    excludeIds?: Set<string>;
  }
): Promise<PixabaySearchResult> {
  const apiKey = process.env.PIXABAY_API_KEY?.trim();
  if (!apiKey) {
    return {
      ok: false,
      reason: "MISSING_API_KEY",
      errorMessage: "PIXABAY_API_KEY environment variable is not configured.",
      hits: [],
    };
  }

  const cleanQuery = (query || "technology analytics laptop").trim().slice(0, 100);
  const perPage = Math.min(Math.max(options?.perPage ?? 15, 5), 30);

  const params = new URLSearchParams({
    key: apiKey,
    q: cleanQuery,
    category: "computer",
    image_type: "photo",
    orientation: "horizontal",
    safesearch: "true",
    per_page: String(perPage),
  });

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`${PIXABAY_API_ENDPOINT}?${params.toString()}`, {
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timer);

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      return {
        ok: false,
        reason: "API_ERROR",
        errorMessage: `Pixabay API returned HTTP ${res.status}: ${errText.slice(0, 180)}`,
        hits: [],
      };
    }

    const data = await res.json();
    const rawHits: PixabayApiHit[] = Array.isArray(data?.hits) ? data.hits : [];
    const exclude = options?.excludeIds;

    const queryWords = cleanQuery
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 3);

    const filtered = rawHits
      .filter((h) => {
        if (!h || !h.id) return false;
        if (exclude && exclude.has(String(h.id))) return false;
        if ((h.imageWidth || h.webformatWidth || 0) < 800) return false;
        if ((h.webformatHeight || 1) >= (h.webformatWidth || 1)) return false;
        if (h.tags && BLOCKED_TAGS_PATTERN.test(h.tags)) return false;
        if (!h.tags || !REQUIRED_TECH_TAGS_PATTERN.test(h.tags)) return false;
        return Boolean(h.largeImageURL || h.webformatURL);
      })
      .map((h) => {
        const tagLower = (h.tags || "").toLowerCase();
        let score = 0;
        for (const qw of queryWords) {
          if (tagLower.includes(qw)) score += 5;
        }
        if (h.imageWidth >= 1200) score += 2;
        if (h.imageWidth > h.imageHeight) score += 2;
        return { hit: h, score };
      })
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.hit);

    if (filtered.length === 0) {
      return {
        ok: false,
        reason: "NO_RESULTS",
        errorMessage: `No relevant horizontal Pixabay photos found for "${cleanQuery}".`,
        hits: [],
      };
    }

    return { ok: true, hits: filtered };
  } catch (err: any) {
    return {
      ok: false,
      reason: "API_ERROR",
      errorMessage: err?.message || "Failed to contact Pixabay API.",
      hits: [],
    };
  }
}

async function fetchImageBinary(urls: string[]): Promise<{ buffer: Buffer; contentType: string }> {
  let lastErr = "Download failed";
  for (const candidateUrl of urls.filter(Boolean)) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const imgRes = await fetch(candidateUrl, {
        signal: controller.signal,
        headers: {
          "User-Agent": "SEONewsroom-ImageBot/1.0 (+https://seonewsroom.in)",
          Accept: "image/avif,image/webp,image/*,*/*;q=0.8",
        },
      });
      clearTimeout(timer);
      if (!imgRes.ok) {
        lastErr = `HTTP ${imgRes.status}`;
        continue;
      }
      const ct = (imgRes.headers.get("content-type") || "").toLowerCase();
      if (!ct.startsWith("image/")) {
        lastErr = `Non-image content-type: ${ct}`;
        continue;
      }
      const buf = Buffer.from(await imgRes.arrayBuffer());
      if (buf.length < 512) {
        lastErr = `Undersized image payload (${buf.length} bytes)`;
        continue;
      }
      return { buffer: buf, contentType: ct.split(";")[0].trim() };
    } catch (err: any) {
      clearTimeout(timer);
      lastErr = err?.message || "Fetch error";
    }
  }
  throw new Error(lastErr);
}

/**
 * Downloads a Pixabay image, optimizes it into compressed WebP via sharp (where supported),
 * stores binary + attribution + Pixabay ID in MediaAsset, and returns the permanent /api/media/[id].webp URL.
 */
export async function downloadAndOptimizeToWebp(
  hit: PixabayApiHit,
  altText: string,
  seoSlug?: string
): Promise<{
  mediaAssetId: string;
  url: string;
  mimeType: string;
  size: number;
  width: number;
  height: number;
  attribution: string;
  photographerUrl: string;
}> {
  const sourceImageUrl = hit.largeImageURL || hit.webformatURL;
  const { buffer: rawBuffer, contentType: detectedMime } = await fetchImageBinary([
    hit.largeImageURL,
    hit.webformatURL,
    hit.previewURL,
  ]);

  let finalBuffer: Buffer = rawBuffer;
  let mimeType = detectedMime || "image/jpeg";
  let width = hit.imageWidth || hit.webformatWidth || 1200;
  let height = hit.imageHeight || hit.webformatHeight || 675;

  try {
    const sharpMod = (await import("sharp")).default;
    const pipeline = sharpMod(rawBuffer)
      .rotate()
      .resize({ width: 1200, withoutEnlargement: true })
      .webp({ quality: 82 });
    const { data: webpBuf, info } = await pipeline.toBuffer({ resolveWithObject: true });
    if (webpBuf && webpBuf.length > 0) {
      finalBuffer = webpBuf;
      mimeType = "image/webp";
      width = info.width || width;
      height = info.height || height;
    }
  } catch (sharpErr: any) {
    console.warn("WebP optimization skipped (using original image buffer):", sharpErr?.message);
  }

  const attribution = `Photo by ${hit.user} on Pixabay`;
  const photographerUrl = hit.user
    ? `https://pixabay.com/users/${encodeURIComponent(hit.user)}-${hit.user_id}/`
    : hit.pageURL;
  const slugHint = buildSeoImageSlug(seoSlug || altText);
  const ext = mimeType === "image/webp" ? "webp" : "jpg";
  const filename = `${slugHint}-${hit.id}.${ext}`;

  const created = await db.mediaAsset.create({
    data: {
      filename,
      url: sourceImageUrl,
      mimeType,
      size: finalBuffer.length,
      altText,
      width,
      height,
      source: "pixabay",
      externalId: String(hit.id),
      sourceUrl: hit.pageURL,
      attribution,
      photographer: hit.user || "Pixabay Contributor",
      webpData: finalBuffer,
    },
  });

  const cachedUrl = `/api/media/${created.id}--${slugHint}.${ext}`;
  await db.mediaAsset.update({
    where: { id: created.id },
    data: { url: cachedUrl },
  });

  return {
    mediaAssetId: created.id,
    url: cachedUrl,
    mimeType,
    size: finalBuffer.length,
    width,
    height,
    attribution,
    photographerUrl,
  };
}

/**
 * Fetches all Pixabay image IDs already used across posts and media assets to prevent duplicates.
 */
export async function getUsedPixabayIds(extraExclude?: Set<string>): Promise<Set<string>> {
  const used = new Set<string>(extraExclude || []);
  try {
    const [postIds, postImageIds, mediaIds] = await Promise.all([
      db.post.findMany({
        where: { featuredPixabayId: { not: null } },
        select: { featuredPixabayId: true },
      }),
      db.postImage.findMany({
        where: { pixabayId: { not: null } },
        select: { pixabayId: true },
      }),
      db.mediaAsset.findMany({
        where: { externalId: { not: null } },
        select: { externalId: true },
      }),
    ]);

    for (const p of postIds) if (p.featuredPixabayId) used.add(p.featuredPixabayId);
    for (const pi of postImageIds) if (pi.pixabayId) used.add(pi.pixabayId);
    for (const m of mediaIds) if (m.externalId) used.add(m.externalId);
  } catch {
    // Graceful continue if schema migration just initialized
  }
  return used;
}

async function pickAndPersistPixabayImage(options: {
  queries: string[];
  role: "featured" | "inline";
  topicOrHeading: string;
  focusKeyword?: string;
  sectionHeading?: string;
  sectionIndex: number;
  usedIds: Set<string>;
}): Promise<{ image: SelectedArticleImage | null; reason?: string }> {
  let lastReason = "NO_RESULTS";
  for (const q of options.queries) {
    if (!q.trim()) continue;
    const search = await searchPixabayImages(q, { perPage: 15, excludeIds: options.usedIds });
    if (search.reason === "MISSING_API_KEY") {
      return { image: null, reason: search.errorMessage || "PIXABAY_API_KEY missing" };
    }
    if (!search.ok || search.hits.length === 0) {
      lastReason = search.errorMessage || search.reason || lastReason;
      continue;
    }

    for (const candidate of search.hits.slice(0, 3)) {
      const idStr = String(candidate.id);
      if (options.usedIds.has(idStr)) continue;
      options.usedIds.add(idStr);

      try {
        const altText = buildSeoAltText({
          topicOrHeading: options.topicOrHeading,
          focusKeyword: options.focusKeyword,
          pixabayTags: candidate.tags,
        });
        const slugHint = buildSeoImageSlug(options.focusKeyword || options.topicOrHeading);
        const stored = await downloadAndOptimizeToWebp(candidate, altText, slugHint);
        return {
          image: {
            role: options.role,
            url: stored.url,
            sourceUrl: candidate.pageURL,
            altText,
            pixabayId: idStr,
            photographer: candidate.user || "Pixabay Contributor",
            photographerUrl: stored.photographerUrl,
            attribution: stored.attribution,
            sectionHeading: options.sectionHeading,
            sectionIndex: options.sectionIndex,
            width: stored.width,
            height: stored.height,
            mimeType: stored.mimeType,
            mediaAssetId: stored.mediaAssetId,
          },
        };
      } catch (dlErr: any) {
        lastReason = dlErr?.message || "Image download failed";
      }
    }
  }
  return { image: null, reason: lastReason };
}

let imageSelectionLock: Promise<unknown> = Promise.resolve();

/**
 * Selects 1 featured + 2-3 inline images from Pixabay using title, primary keyword & H2 headings.
 * Serialized internally via a promise queue to guarantee zero duplicate Pixabay IDs during batch generation.
 */
export async function selectPixabayImagesForArticle(options: {
  title: string;
  focusKeyword?: string;
  contentHtml: string;
  categorySlug?: string;
  type?: "NEWS" | "BLOG";
  isTamil?: boolean;
  excludePixabayIds?: Set<string>;
  skipFeatured?: boolean;
  skipInline?: boolean;
}): Promise<ArticleImageSelectionResult> {
  const run = imageSelectionLock.then(() => _selectPixabayImagesForArticleImpl(options));
  imageSelectionLock = run.catch(() => {});
  return run;
}

async function _selectPixabayImagesForArticleImpl(options: {
  title: string;
  focusKeyword?: string;
  contentHtml: string;
  categorySlug?: string;
  type?: "NEWS" | "BLOG";
  isTamil?: boolean;
  excludePixabayIds?: Set<string>;
  skipFeatured?: boolean;
  skipInline?: boolean;
}): Promise<ArticleImageSelectionResult> {
  const {
    title,
    focusKeyword = "",
    contentHtml,
    categorySlug = "technical-seo",
    type = "BLOG",
    isTamil = false,
    excludePixabayIds,
    skipFeatured = false,
    skipInline = false,
  } = options;

  const usedIds = await getUsedPixabayIds(excludePixabayIds);
  const categoryFallbacks =
    CATEGORY_FALLBACK_QUERIES[categorySlug] || CATEGORY_FALLBACK_QUERIES["technical-seo"];

  const primaryQuery = buildPixabayQuery(`${focusKeyword} ${title}`, categorySlug, isTamil);
  const secondaryQuery = buildPixabayQuery(title, categorySlug, isTamil);

  let featured: SelectedArticleImage | null = null;
  if (!skipFeatured) {
    const featRes = await pickAndPersistPixabayImage({
      queries: [primaryQuery, secondaryQuery, ...categoryFallbacks],
      role: "featured",
      topicOrHeading: title,
      focusKeyword,
      sectionIndex: 0,
      usedIds,
    });
    if (!featRes.image) {
      return {
        success: false,
        featured: null,
        inline: [],
        failureReason: featRes.reason || "Unable to source featured image from Pixabay.",
      };
    }
    featured = featRes.image;
    if (excludePixabayIds) excludePixabayIds.add(featured.pixabayId);
  }

  if (skipInline) {
    return {
      success: true,
      featured,
      inline: [],
    };
  }

  const h2Headings = extractH2Headings(contentHtml);
  const wordCount = (contentHtml || "").replace(/<[^>]*>/g, " ").trim().split(/\s+/).length;
  const targetInlineCount =
    type === "BLOG" && wordCount >= 700 && h2Headings.length >= 4
      ? 3
      : h2Headings.length >= 2
      ? 2
      : h2Headings.length === 1
      ? 1
      : 0;

  const selectedIndices: number[] = [];
  if (targetInlineCount === 1) {
    selectedIndices.push(0);
  } else if (targetInlineCount === 2) {
    selectedIndices.push(0, Math.min(h2Headings.length - 1, Math.max(1, Math.floor(h2Headings.length / 2))));
  } else if (targetInlineCount === 3) {
    selectedIndices.push(
      0,
      Math.max(1, Math.floor(h2Headings.length / 2)),
      h2Headings.length - 1
    );
  }

  const inline: SelectedArticleImage[] = [];
  for (let i = 0; i < selectedIndices.length; i++) {
    const h2Idx = selectedIndices[i];
    const heading = h2Headings[h2Idx];
    const sectionQuery = buildPixabayQuery(`${heading} ${focusKeyword}`, categorySlug, isTamil);
    const fallbackQ = categoryFallbacks[(i + 1) % categoryFallbacks.length];
    const inlineRes = await pickAndPersistPixabayImage({
      queries: [sectionQuery, fallbackQ, ...categoryFallbacks],
      role: "inline",
      topicOrHeading: heading,
      focusKeyword,
      sectionHeading: heading,
      sectionIndex: h2Idx,
      usedIds,
    });
    if (inlineRes.image) {
      inline.push(inlineRes.image);
      if (excludePixabayIds) excludePixabayIds.add(inlineRes.image.pixabayId);
    }
  }

  return {
    success: true,
    featured,
    inline,
  };
}

function escapeHtmlAttr(str: string): string {
  return (str || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/**
 * Inserts selected inline Pixabay images cleanly right after the first paragraph of their matched H2 sections.
 */
export function injectInlineImagesIntoHtml(
  html: string,
  inlineImages: SelectedArticleImage[]
): string {
  if (!inlineImages || inlineImages.length === 0) return html;
  try {
    const $ = cheerio.load(html || "", null, false);
    const h2Els = $("h2").toArray().filter((el) => {
      const txt = $(el).text().trim();
      return !/^(frequently asked|faq|conclusion|key takeaways|summary)/i.test(txt);
    });

    for (const img of inlineImages) {
      const targetH2 = h2Els[img.sectionIndex] || h2Els[0];
      if (!targetH2) continue;

      const figureHtml = `<figure class="seo-article-figure my-7" data-pixabay-id="${escapeHtmlAttr(img.pixabayId)}">
  <img src="${escapeHtmlAttr(img.url)}" alt="${escapeHtmlAttr(img.altText)}" width="${img.width}" height="${img.height}" loading="lazy" decoding="async" class="w-full h-auto rounded-xl object-cover shadow-md border border-border" />
  <figcaption class="text-xs text-muted-foreground mt-2 text-center">${escapeHtmlAttr(img.altText)} — <a href="${escapeHtmlAttr(img.sourceUrl)}" target="_blank" rel="noopener noreferrer" class="underline hover:text-accent">${escapeHtmlAttr(img.attribution)}</a></figcaption>
</figure>`;

      const $h2 = $(targetH2);
      const nextSibling = $h2.next();
      if (nextSibling.length && /^(p|div)$/i.test(nextSibling[0].tagName)) {
        nextSibling.after(figureHtml);
      } else {
        $h2.after(figureHtml);
      }
    }

    return $.html();
  } catch {
    return html;
  }
}
