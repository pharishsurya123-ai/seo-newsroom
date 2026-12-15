import * as cheerio from "cheerio";
import type {
  AuditCategorySection,
  AuditCheckItem,
  BrandIdentity,
  ComprehensiveAuditResult,
  ExecutiveStory,
} from "./seo-audit-types";

export type {
  AuditCategorySection,
  AuditCheckItem,
  BrandIdentity,
  ComprehensiveAuditResult,
  ExecutiveStory,
};

// SSRF IP blacklist
export function isPrivateOrReservedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  if (
    lower === "localhost" ||
    lower === "127.0.0.1" ||
    lower === "0.0.0.0" ||
    lower === "::1" ||
    lower.endsWith(".local") ||
    lower.endsWith(".internal") ||
    lower.endsWith(".localhost")
  ) {
    return true;
  }

  const ipv4Match = lower.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (ipv4Match) {
    const [, a, b] = ipv4Match.map(Number);
    if (a === 127 || a === 10 || a === 0) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 169 && b === 254) return true;
  }

  return false;
}

async function safeFetch(
  url: string,
  timeoutMs = 3500,
  headers: Record<string, string> = {}
): Promise<Response | null> {
  try {
    const parsed = new URL(url);
    if (
      (parsed.protocol !== "http:" && parsed.protocol !== "https:") ||
      isPrivateOrReservedHost(parsed.hostname)
    ) {
      return null;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(parsed.toString(), {
        signal: controller.signal,
        headers: {
          "User-Agent": "SEONewsroom-AuditBot/2.5 (+https://seonewsroom.in/audit)",
          ...headers,
        },
        redirect: "follow",
      });
      return res;
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return null;
  }
}

async function fetchImageAsDataUri(imageUrl: string | null): Promise<string | null> {
  if (!imageUrl) return null;
  if (imageUrl.startsWith("data:image/")) return imageUrl;

  try {
    const res = await safeFetch(imageUrl, 2500, { Accept: "image/*,*/*;q=0.8" });
    if (!res || !res.ok) return null;

    const contentType = res.headers.get("content-type") || "image/png";
    if (!contentType.startsWith("image/") && !imageUrl.endsWith(".ico") && !imageUrl.endsWith(".svg")) {
      return null;
    }

    const arrayBuf = await res.arrayBuffer();
    if (arrayBuf.byteLength === 0 || arrayBuf.byteLength > 220 * 1024) {
      return null;
    }

    const mime = contentType.split(";")[0].trim() || "image/png";
    const base64 = Buffer.from(arrayBuf).toString("base64");
    return `data:${mime};base64,${base64}`;
  } catch {
    return null;
  }
}

function resolveAbsoluteUrl(rawUrl: string | undefined | null, origin: string): string | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  const trimmed = rawUrl.trim();
  if (trimmed.startsWith("data:image/")) return trimmed;
  if (trimmed.startsWith("javascript:") || trimmed.startsWith("#")) return null;
  try {
    return new URL(trimmed, origin).toString();
  } catch {
    return null;
  }
}

function scoreToLetter(score: number): "A+" | "A" | "B" | "C" | "D" | "F" {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 73) return "B";
  if (score >= 58) return "C";
  if (score >= 45) return "D";
  return "F";
}

function calculateCategoryScore(checks: AuditCheckItem[], base = 100): number {
  let score = base;
  for (const c of checks) {
    if (c.status === "error") {
      score -= c.severity === "critical" ? 22 : 15;
    } else if (c.status === "warning") {
      score -= c.severity === "high" ? 10 : 6;
    }
  }
  return Math.max(12, Math.min(100, Math.round(score)));
}

function cleanBrandName(rawSiteName: string | null, pageTitle: string, hostname: string): string {
  if (rawSiteName && rawSiteName.trim().length > 1 && rawSiteName.trim().length < 40) {
    return rawSiteName.trim();
  }
  if (pageTitle) {
    const splitTitle = pageTitle.split(/\s+[|\-–—:]\s+/)[0]?.trim();
    if (splitTitle && splitTitle.length >= 2 && splitTitle.length <= 34) {
      return splitTitle;
    }
  }
  const cleanHost = hostname.replace(/^www\./, "").split(".")[0] || hostname;
  return cleanHost.charAt(0).toUpperCase() + cleanHost.slice(1);
}

export async function auditWebsite(targetUrl: string): Promise<ComprehensiveAuditResult> {
  const parsed = new URL(targetUrl);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("Protocol must be http or https");
  }
  if (isPrivateOrReservedHost(parsed.hostname)) {
    throw new Error("Access to private, localhost, or internal network addresses is blocked for security.");
  }

  const startTime = Date.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 9000);

  let response: Response;
  try {
    response = await fetch(parsed.toString(), {
      signal: controller.signal,
      headers: {
        "User-Agent": "SEONewsroom-AuditBot/2.5 (+https://seonewsroom.in/audit)",
        Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
      },
      redirect: "follow",
    });
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    const e = err as Error;
    if (e.name === "AbortError") {
      throw new Error("Target site request timed out after 9 seconds.");
    }
    throw new Error(`Failed to reach target URL: ${e.message}`);
  } finally {
    clearTimeout(timeoutId);
  }

  const loadTimeMs = Date.now() - startTime;
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/html") && !contentType.includes("application/xhtml")) {
    throw new Error(`Target returned non-HTML content (${contentType || "unknown"})`);
  }

  const rawHtml = await response.text();
  const htmlSizeBytes = new TextEncoder().encode(rawHtml).length;
  if (htmlSizeBytes > 6 * 1024 * 1024) {
    throw new Error("Target page exceeds 6MB analysis limit.");
  }

  const finalParsed = new URL(response.url || parsed.toString());
  const origin = finalParsed.origin;
  const $ = cheerio.load(rawHtml);

  // =========================================================================
  // PARALLEL AUXILIARY CRAWL: robots.txt & sitemap.xml
  // =========================================================================
  let robotsTxtFound = false;
  let robotsContent = "";
  let robotsAllowsGooglebot = true;
  let robotsAllowsAiBots = true;
  let blockedAiBots: string[] = [];
  let sitemapInRobots: string | null = null;

  let sitemapXmlFound = false;
  let sitemapUrlCount = 0;

  const [robotsRes, directSitemapRes] = await Promise.allSettled([
    safeFetch(`${origin}/robots.txt`, 2800),
    safeFetch(`${origin}/sitemap.xml`, 2800),
  ]);

  if (robotsRes.status === "fulfilled" && robotsRes.value && robotsRes.value.ok) {
    robotsTxtFound = true;
    robotsContent = await robotsRes.value.text();
    const lines = robotsContent.split("\n").map((l) => l.trim());
    let currentAgent = "";

    for (const line of lines) {
      const lower = line.toLowerCase();
      if (lower.startsWith("sitemap:")) {
        sitemapInRobots = line.slice(8).trim();
      } else if (lower.startsWith("user-agent:")) {
        currentAgent = lower.slice(11).trim();
      } else if (lower === "disallow: /") {
        if (currentAgent === "*" || currentAgent.includes("googlebot")) {
          robotsAllowsGooglebot = false;
        }
        const aiAgents = ["gptbot", "claudebot", "perplexitybot", "google-extended", "oai-searchbot"];
        if (aiAgents.some((bot) => currentAgent.includes(bot))) {
          robotsAllowsAiBots = false;
          blockedAiBots.push(currentAgent);
        }
      }
    }
  }

  if (directSitemapRes.status === "fulfilled" && directSitemapRes.value && directSitemapRes.value.ok) {
    const text = await directSitemapRes.value.text();
    if (text.includes("<urlset") || text.includes("<sitemapindex") || text.includes("<loc>")) {
      sitemapXmlFound = true;
      sitemapUrlCount = (text.match(/<loc>/g) || []).length;
    }
  } else if (sitemapInRobots && !sitemapInRobots.endsWith("/sitemap.xml")) {
    const customSitemap = await safeFetch(sitemapInRobots, 2500);
    if (customSitemap && customSitemap.ok) {
      const text = await customSitemap.text();
      if (text.includes("<loc>")) {
        sitemapXmlFound = true;
        sitemapUrlCount = (text.match(/<loc>/g) || []).length;
      }
    }
  }

  // =========================================================================
  // PARSE SCHEMA JSON-LD & BRAND IDENTITY BEFORE MUTATING DOM
  // =========================================================================
  const schemaObjects: Record<string, unknown>[] = [];
  const schemaTypes: string[] = [];
  let schemaParseErrors = 0;

  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const content = $(el).html();
      if (!content) return;
      const parsedJson = JSON.parse(content);
      const collect = (node: Record<string, unknown>) => {
        schemaObjects.push(node);
        if (node["@type"]) {
          if (Array.isArray(node["@type"])) {
            node["@type"].forEach((t) => schemaTypes.push(String(t)));
          } else {
            schemaTypes.push(String(node["@type"]));
          }
        }
      };
      if (Array.isArray(parsedJson)) {
        parsedJson.forEach((item) => item && typeof item === "object" && collect(item));
      } else if (parsedJson && typeof parsedJson === "object") {
        collect(parsedJson);
        if (Array.isArray(parsedJson["@graph"])) {
          parsedJson["@graph"].forEach((item: Record<string, unknown>) => item && collect(item));
        }
      }
    } catch {
      schemaParseErrors++;
    }
  });

  const uniqueSchemaTypes = Array.from(new Set(schemaTypes));

  // Brand Logo & Metadata Tracking
  const pageTitle = $("title").first().text().trim();
  const metaDesc = $('meta[name="description" i]').attr("content")?.trim() || "";
  const ogSiteName = $('meta[property="og:site_name" i]').attr("content")?.trim() || null;
  const ogImage = resolveAbsoluteUrl($('meta[property="og:image" i]').attr("content"), origin);
  const themeColor = $('meta[name="theme-color" i]').attr("content")?.trim() || null;
  const htmlLang = $("html").attr("lang")?.trim() || null;

  let schemaLogo: string | null = null;
  let schemaOrgName: string | null = null;
  let schemaSocialLinks: string[] = [];

  for (const obj of schemaObjects) {
    if (!schemaOrgName && typeof obj.name === "string" && String(obj["@type"] || "").match(/Organization|WebSite|Publisher/i)) {
      schemaOrgName = obj.name;
    }
    if (!schemaLogo && obj.logo) {
      if (typeof obj.logo === "string") {
        schemaLogo = resolveAbsoluteUrl(obj.logo, origin);
      } else if (typeof obj.logo === "object" && obj.logo !== null && "url" in obj.logo) {
        schemaLogo = resolveAbsoluteUrl(String((obj.logo as { url: unknown }).url), origin);
      }
    }
    if (Array.isArray(obj.sameAs)) {
      obj.sameAs.forEach((s) => typeof s === "string" && schemaSocialLinks.push(s));
    }
  }

  // Search header / nav images for site brand logo
  let headerLogoImg: string | null = null;
  $("header img, nav img, .navbar img, .logo img, img[alt*='logo' i], img[class*='logo' i], img[id*='logo' i]").each(
    (_, el) => {
      if (headerLogoImg) return;
      const src = $(el).attr("src") || $(el).attr("data-src");
      const resolved = resolveAbsoluteUrl(src, origin);
      if (resolved) headerLogoImg = resolved;
    }
  );

  const appleTouchIcon = resolveAbsoluteUrl($('link[rel="apple-touch-icon" i]').attr("href"), origin);
  const linkIcon = resolveAbsoluteUrl($('link[rel="icon" i], link[rel="shortcut icon" i]').attr("href"), origin);
  const googleS2Favicon = `https://www.google.com/s2/favicons?domain=${finalParsed.hostname}&sz=128`;

  const bestLogoUrl = headerLogoImg || schemaLogo || appleTouchIcon || linkIcon || googleS2Favicon;
  const bestFaviconUrl = linkIcon || appleTouchIcon || googleS2Favicon;
  const brandName = cleanBrandName(ogSiteName || schemaOrgName, pageTitle, finalParsed.hostname);

  // Fetch base64 Data URIs in parallel for offline PDF/HTML reports (2.5s budget)
  const [logoDataUri, ogImageDataUri] = await Promise.all([
    fetchImageAsDataUri(bestLogoUrl).then((d) => d || fetchImageAsDataUri(bestFaviconUrl)),
    fetchImageAsDataUri(ogImage),
  ]);

  // =========================================================================
  // STRUCTURAL DOM EXTRACTION (BEFORE STRIPPING FOR WORD COUNT)
  // =========================================================================
  const totalDomNodes = $("*").length;
  const canonicalUrl = $('link[rel="canonical" i]').attr("href")?.trim() || null;
  const robotsMeta = $('meta[name="robots" i]').attr("content")?.toLowerCase() || "";
  const xRobotsTag = response.headers.get("x-robots-tag")?.toLowerCase() || "";
  const viewport = $('meta[name="viewport" i]').attr("content") || "";

  // Headings audit
  const h1Texts: string[] = [];
  $("h1").each((_, el) => {
    const t = $(el).text().replace(/\s+/g, " ").trim();
    if (t) h1Texts.push(t);
  });
  const h2Count = $("h2").length;
  const h3Count = $("h3").length;
  const h4Count = $("h4").length;

  // Semantic tags & lists/tables
  const hasMainTag = $("main").length > 0;
  const hasArticleTag = $("article").length > 0;
  const listsCount = $("ul, ol").length;
  const tablesCount = $("table").length;
  const iframeCount = $("iframe").length;

  const questionHeadings = $("h2, h3").filter((_, el) => {
    const t = $(el).text().toLowerCase();
    return /\b(what|how|why|when|where|which|who|guide|best|vs)\b|\?/.test(t);
  }).length;

  // Images & Core Web Vitals signals
  const imgElements = $("img");
  const totalImages = imgElements.length;
  let missingAlt = 0;
  let missingDimensions = 0;
  let modernFormatImages = 0;
  let lazyImages = 0;
  let mixedContentUrls = 0;

  imgElements.each((_, el) => {
    const src = $(el).attr("src") || "";
    const alt = $(el).attr("alt");
    const width = $(el).attr("width");
    const height = $(el).attr("height");
    const loadingAttr = $(el).attr("loading");

    if (alt === undefined || alt.trim() === "") missingAlt++;
    if (!width || !height) missingDimensions++;
    if (src.includes(".webp") || src.includes(".avif") || src.includes("fm=webp") || src.includes("auto=format")) {
      modernFormatImages++;
    }
    if (loadingAttr === "lazy") lazyImages++;
    if (finalParsed.protocol === "https:" && src.startsWith("http://")) mixedContentUrls++;
  });

  // CSS & JS scripts
  const headRenderBlockingScripts = $("head script[src]:not([async]):not([defer]):not([type='module'])").length;
  const totalScripts = $("script[src]").length;
  const totalStylesheets = $('link[rel="stylesheet"]').length;
  const hasPreload = $('link[rel="preload"]').length > 0;

  // Links & Social Profiles
  let internalLinks = 0;
  let externalLinks = 0;
  let nofollowLinks = 0;
  let sponsoredOrUgc = 0;
  let genericAnchors = 0;
  let brokenOrEmptyAnchors = 0;
  let hasAboutOrContactLink = false;
  let hasPrivacyOrTermsLink = false;
  let hasPhoneOrEmailLink = false;
  let hasGoogleMapEmbed = $("iframe[src*='google.com/maps']").length > 0;
  const detectedSocialSet = new Set<string>(schemaSocialLinks);

  $("a[href]").each((_, el) => {
    const href = $(el).attr("href")?.trim() || "";
    const lowerHref = href.toLowerCase();
    const anchor = $(el).text().replace(/\s+/g, " ").trim().toLowerCase();
    const rel = $(el).attr("rel")?.toLowerCase() || "";

    if (!href || href === "#" || lowerHref.startsWith("javascript:void")) {
      brokenOrEmptyAnchors++;
      return;
    }
    if (lowerHref.startsWith("tel:") || lowerHref.startsWith("mailto:")) {
      hasPhoneOrEmailLink = true;
      return;
    }

    if (rel.includes("nofollow")) nofollowLinks++;
    if (rel.includes("sponsored") || rel.includes("ugc")) sponsoredOrUgc++;
    if (["click here", "read more", "learn more", "here", "more", "link"].includes(anchor)) {
      genericAnchors++;
    }
    if (lowerHref.includes("/about") || lowerHref.includes("/contact")) hasAboutOrContactLink = true;
    if (lowerHref.includes("/privacy") || lowerHref.includes("/terms")) hasPrivacyOrTermsLink = true;

    const socialDomains = ["facebook.com", "twitter.com", "x.com", "linkedin.com", "instagram.com", "youtube.com", "github.com"];
    if (socialDomains.some((d) => lowerHref.includes(d))) {
      detectedSocialSet.add(href);
    }

    try {
      const linkUrl = new URL(href, origin);
      if (linkUrl.hostname === finalParsed.hostname) {
        internalLinks++;
      } else {
        externalLinks++;
      }
    } catch {
      brokenOrEmptyAnchors++;
    }
  });

  // Hreflang & Meta checks
  const hreflangs: string[] = [];
  $('link[rel="alternate"][hreflang]').each((_, el) => {
    const hl = $(el).attr("hreflang");
    if (hl) hreflangs.push(hl);
  });
  const ogTitle = $('meta[property="og:title" i]').attr("content")?.trim() || null;
  const ogDesc = $('meta[property="og:description" i]').attr("content")?.trim() || null;
  const twitterCard = $('meta[name="twitter:card" i]').attr("content")?.trim() || null;
  const publishedMeta = $('meta[property="article:published_time" i], meta[property="article:modified_time" i]').attr("content") || $("time").first().text().trim() || null;
  const hasAuthorSignal =
    $('[rel="author"], .author, [itemprop="author"]').length > 0 ||
    schemaObjects.some((o) => "author" in o);
  const hasPwaManifest = $('link[rel="manifest"]').length > 0;
  const hasDirectAnswers =
    $("p").filter((_, el) => {
      const wc = $(el).text().trim().split(/\s+/).length;
      return wc >= 35 && wc <= 65;
    }).length >= 2;

  // =========================================================================
  // BODY TEXT & KEYWORD EXTRACTION
  // =========================================================================
  const $clean = cheerio.load(rawHtml);
  $clean("script, style, noscript, svg, template").remove();
  const visibleText = $clean("body").text().replace(/\s+/g, " ").trim();
  const textByteLen = new TextEncoder().encode(visibleText).length;
  const textToHtmlRatio = Number(((textByteLen / Math.max(1, htmlSizeBytes)) * 100).toFixed(1));
  const words = visibleText.split(/\s+/).filter((w) => w.length > 2);
  const wordCount = words.length;

  const stopWords = new Set([
    "the", "and", "for", "with", "this", "that", "from", "are", "have", "not", "your",
    "you", "all", "can", "will", "was", "were", "has", "had", "but", "our", "out",
    "into", "about", "more", "what", "when", "how", "who", "which", "their", "they",
  ]);
  const bigramFreq: Record<string, number> = {};
  for (let i = 0; i < words.length - 1; i++) {
    const w1 = words[i].toLowerCase().replace(/[^a-z0-9]/g, "");
    const w2 = words[i + 1].toLowerCase().replace(/[^a-z0-9]/g, "");
    if (w1.length > 3 && w2.length > 3 && !stopWords.has(w1) && !stopWords.has(w2)) {
      const phrase = `${w1} ${w2}`;
      bigramFreq[phrase] = (bigramFreq[phrase] || 0) + 1;
    }
  }

  const topKeywords = Object.entries(bigramFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([word, count]) => ({
      word,
      count,
      density: `${((count * 2 / Math.max(1, wordCount)) * 100).toFixed(1)}%`,
    }));

  const topKeywordPhrase = topKeywords[0]?.word || "";
  const hasStatsOrOriginalData = /\b\d{1,3}%|\$\d+|\b202[4-6]\b/.test(visibleText);
  const averageSentenceLen = Math.round(wordCount / Math.max(1, visibleText.split(/[.!?]+/).length));

  // =========================================================================
  // BUILD ALL 10 AUDIT SECTIONS WITH ISSUE + HOW TO FIX
  // =========================================================================
  const isHttps = finalParsed.protocol === "https:";
  const hsts = Boolean(response.headers.get("strict-transport-security"));
  const isIndexable = !robotsMeta.includes("noindex") && !xRobotsTag.includes("noindex");
  const contentEncoding = response.headers.get("content-encoding") || null;
  const cacheControl = response.headers.get("cache-control") || null;

  // 1. TECHNICAL SEO AUDIT
  const techChecks: AuditCheckItem[] = [
    {
      id: "robots-txt",
      code: "1.1",
      name: "Robots.txt Availability & Googlebot Access",
      status: !robotsTxtFound ? "warning" : !robotsAllowsGooglebot ? "error" : "good",
      severity: !robotsAllowsGooglebot ? "critical" : "high",
      value: robotsTxtFound
        ? robotsAllowsGooglebot
          ? "Active (/robots.txt found & permits Googlebot crawling)"
          : "BLOCKED (Disallow: / detected for crawlers)"
        : "Not Found (/robots.txt returned 404 or unreachable)",
      issueExplanation: !robotsTxtFound
        ? "Search engine bots look for /robots.txt first to understand crawl rules and locate sitemaps. Without one, crawl budget can be wasted on query URLs or admin paths."
        : !robotsAllowsGooglebot
        ? "CRITICAL: Your robots.txt currently blocks search engines from crawling pages. Google cannot index or update your rankings until this rule is removed."
        : "Your robots.txt file is live, readable, and properly allows Googlebot to index content.",
      howToFix: !robotsAllowsGooglebot
        ? [
            "Open your root /robots.txt file immediately.",
            "Remove 'Disallow: /' under 'User-agent: *' or 'User-agent: Googlebot'.",
            "Re-test inside Google Search Console's Robots.txt Tester.",
          ]
        : !robotsTxtFound
        ? [
            "Create a plain text file named robots.txt in your site's root directory.",
            "Allow public crawling while disallowing private admin/cart routes.",
            "Add a direct Sitemap: reference pointing to your XML sitemap.",
          ]
        : ["Verify no critical CSS, JS, or image folders are blocked by Disallow rules."],
      codeExample: !robotsTxtFound || !robotsAllowsGooglebot
        ? `User-agent: *\nAllow: /\nDisallow: /admin/\n\nSitemap: ${origin}/sitemap.xml`
        : undefined,
    },
    {
      id: "xml-sitemap",
      code: "1.2",
      name: "XML Sitemap Discovery & URL Coverage",
      status: sitemapXmlFound ? "good" : "warning",
      severity: "critical",
      value: sitemapXmlFound
        ? `Discovered (${sitemapUrlCount > 0 ? `${sitemapUrlCount} URLs/sitemaps listed` : "valid XML structure"})`
        : "Missing (/sitemap.xml not found)",
      issueExplanation: sitemapXmlFound
        ? "A valid XML sitemap was discovered, helping Googlebot discover fresh pages and crawl priority content efficiently."
        : "No XML sitemap was detected at /sitemap.xml. Deep pages or newly published content may take weeks longer for Google to discover.",
      howToFix: sitemapXmlFound
        ? [
            "Confirm only canonical 200-OK indexable URLs are inside your sitemap.",
            "Verify your sitemap status shows 'Success' inside Google Search Console.",
          ]
        : [
            "Generate a dynamic XML sitemap (e.g., via Next.js sitemap.ts, Yoast, or RankMath).",
            "Exclude 404, redirected, or noindex URLs from the sitemap.",
            "Declare the sitemap URL inside robots.txt and submit it in Google Search Console.",
          ],
      codeExample: !sitemapXmlFound
        ? `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${origin}/</loc><priority>1.0</priority></url>\n</urlset>`
        : undefined,
    },
    {
      id: "crawl-status",
      code: "1.3",
      name: "Crawlability & HTTP Status Code",
      status: response.status === 200 ? "good" : response.status < 400 ? "warning" : "error",
      severity: "critical",
      value: `HTTP ${response.status} (${loadTimeMs}ms initial fetch)`,
      issueExplanation:
        response.status === 200
          ? "The target URL returned a clean HTTP 200 OK response without server errors."
          : `Crawler received HTTP ${response.status}. Non-200 pages risk being dropped from Google's active index.`,
      howToFix:
        response.status === 200
          ? ["Monitor server uptime and aim for <400ms TTFB under traffic spikes."]
          : ["Inspect server/CDN logs and restore a clean HTTP 200 response for canonical pages."],
    },
    {
      id: "indexability",
      code: "1.4",
      name: "Search Indexability (Meta Robots & X-Robots-Tag)",
      status: isIndexable ? "good" : "error",
      severity: "critical",
      value: isIndexable ? "Indexable (No 'noindex' blocks)" : `Blocked (${robotsMeta || xRobotsTag})`,
      issueExplanation: isIndexable
        ? "No 'noindex' tags were found in HTML meta or HTTP response headers."
        : "CRITICAL: A 'noindex' directive explicitly commands Google to delete this page from search results.",
      howToFix: isIndexable
        ? ["Ensure staging environments keep noindex while production stays indexable."]
        : [
            "Remove 'noindex' from <meta name='robots'> and X-Robots-Tag headers.",
            "Use Google Search Console URL Inspection -> 'Request Indexing' after removal.",
          ],
      codeExample: !isIndexable ? `<meta name="robots" content="index, follow" />` : undefined,
    },
    {
      id: "canonical-tags",
      code: "1.5",
      name: "Canonical URL Tag & Duplicate Prevention",
      status: canonicalUrl ? "good" : "warning",
      severity: "high",
      value: canonicalUrl ? `Present (${canonicalUrl})` : "Missing <link rel='canonical'>",
      issueExplanation: canonicalUrl
        ? "A canonical link tag tells Google which URL version is authoritative, consolidating PageRank equity."
        : "Missing canonical tags leave your URLs vulnerable to duplicate indexing via UTM tracking parameters (?utm_source=...), trailing slashes, or www/non-www variations.",
      howToFix: canonicalUrl
        ? ["Confirm the canonical URL points to itself (or intended master page) and returns HTTP 200."]
        : [
            "Insert a self-referencing <link rel='canonical'> inside the <head> section.",
            "Always use an absolute HTTPS URL matching your preferred domain version.",
          ],
      codeExample: !canonicalUrl ? `<link rel="canonical" href="${finalParsed.origin}${finalParsed.pathname}" />` : undefined,
    },
    {
      id: "https-ssl-mixed",
      code: "1.6",
      name: "HTTPS SSL Encryption, HSTS & Mixed Content",
      status: !isHttps ? "error" : mixedContentUrls > 0 ? "warning" : "good",
      severity: "critical",
      value: !isHttps
        ? "Insecure HTTP Protocol"
        : mixedContentUrls > 0
        ? `HTTPS Active, but ${mixedContentUrls} HTTP mixed-content resources found`
        : hsts
        ? "HTTPS Enforced + HSTS Security Header Active"
        : "HTTPS Active (Consider enabling HSTS header)",
      issueExplanation: !isHttps
        ? "Chrome flags HTTP pages as 'Not Secure', severely hurting user trust and Google ranking signals."
        : mixedContentUrls > 0
        ? "Your page loads over HTTPS, but some embedded image URLs still use insecure http:// paths."
        : "Full TLS encryption is active, protecting visitors and satisfying Google's HTTPS ranking signal.",
      howToFix: !isHttps
        ? ["Install an SSL/TLS certificate and add a permanent 301 redirect from http:// to https://."]
        : mixedContentUrls > 0
        ? ["Update embedded image src URLs from http:// to https://."]
        : hsts
        ? ["Keep automated SSL renewal active."]
        : ["Add 'Strict-Transport-Security: max-age=31536000; includeSubDomains' to HTTP response headers."],
    },
    {
      id: "redirects-404",
      code: "1.7",
      name: "Redirects & Broken Anchor Hygiene",
      status: brokenOrEmptyAnchors > 3 ? "warning" : response.redirected ? "good" : "good",
      severity: "medium",
      value: `${response.redirected ? `Redirected -> ${finalParsed.hostname}` : "Direct 200 Resolution"} • ${brokenOrEmptyAnchors} empty/dead anchor hrefs`,
      issueExplanation:
        brokenOrEmptyAnchors > 0
          ? `Detected ${brokenOrEmptyAnchors} empty or placeholder ('#') anchor links. Dead links interrupt user flows and waste link equity.`
          : "URL resolved directly without unnecessary redirect loops or broken placeholder anchors.",
      howToFix:
        brokenOrEmptyAnchors > 0
          ? [
              "Audit links using href='#' or empty href='' attributes.",
              "Replace placeholder links with valid routes or semantic <button> tags.",
            ]
          : ["Maintain clean 1-hop 301 redirects whenever URLs change."],
    },
  ];

  // 2. ON-PAGE SEO AUDIT
  const titleLen = pageTitle.length;
  const descLen = metaDesc.length;
  const slugPath = finalParsed.pathname;
  const cleanUrlOk = !/[A-Z_]|\?/.test(slugPath) && slugPath.length < 90;

  const onPageChecks: AuditCheckItem[] = [
    {
      id: "title-tag",
      code: "2.1",
      name: "Title Tag Uniqueness & SERP Length",
      status: titleLen >= 40 && titleLen <= 65 ? "good" : titleLen > 0 ? "warning" : "error",
      severity: "critical",
      value: titleLen > 0 ? `${titleLen} chars: "${pageTitle.slice(0, 58)}${titleLen > 58 ? "..." : ""}"` : "Missing <title> tag",
      issueExplanation:
        titleLen === 0
          ? "The <title> tag is one of Google's strongest on-page relevance signals. Missing it forces Google to auto-generate weak titles."
          : titleLen < 40
          ? `At ${titleLen} characters, your title misses valuable keyword and branding space in search results.`
          : titleLen > 65
          ? `At ${titleLen} characters, Google is likely truncating the end of your title with '...' on desktop and mobile SERPs.`
          : "Your title sits right in the optimal 45-60 character window for maximum click-through rate.",
      howToFix: [
        "Keep page titles between 50 and 60 characters (~580px width).",
        "Place your primary focus keyword near the front, followed by brand name.",
      ],
      codeExample:
        titleLen === 0 || titleLen > 65
          ? `<title>${brandName}: Primary Target Keyword Guide (2026)</title>`
          : undefined,
    },
    {
      id: "meta-description",
      code: "2.2",
      name: "Meta Description Tag & CTR Optimization",
      status: descLen >= 115 && descLen <= 165 ? "good" : descLen > 0 ? "warning" : "error",
      severity: "high",
      value: descLen > 0 ? `${descLen} chars: "${metaDesc.slice(0, 65)}..."` : "Missing <meta name='description'>",
      issueExplanation:
        descLen === 0
          ? "No meta description was found. Search engines will pull random text snippets from the page body, reducing organic CTR."
          : descLen < 115 || descLen > 165
          ? `Your meta description is ${descLen} characters. Aim for 120-160 characters so your entire value proposition stays visible.`
          : "Your meta description is ideally sized to showcase key benefits in search results.",
      howToFix: [
        "Write an engaging 135-158 character summary explaining what the user gets.",
        "Include primary and secondary keywords naturally so Google bolds them in results.",
      ],
      codeExample:
        descLen === 0
          ? `<meta name="description" content="Explore authoritative insights from ${brandName}. Clear action steps, benchmarks, and expert guidance." />`
          : undefined,
    },
    {
      id: "h1-tag",
      code: "2.3",
      name: "Primary H1 Heading Presence & Uniqueness",
      status: h1Texts.length === 1 ? "good" : h1Texts.length === 0 ? "error" : "warning",
      severity: "critical",
      value:
        h1Texts.length === 1
          ? `1 H1 Detected: "${h1Texts[0].slice(0, 60)}"`
          : h1Texts.length === 0
          ? "No <h1> Heading Found"
          : `${h1Texts.length} <h1> Tags Found (Should be 1)`,
      issueExplanation:
        h1Texts.length === 1
          ? "Exactly one H1 heading is present, establishing crystal-clear topical authority for crawlers and screen readers."
          : h1Texts.length === 0
          ? "Without an <h1> tag, search engines lose the primary visual anchor explaining what the page is about."
          : `Detected ${h1Texts.length} H1 headings. Multiple H1 tags dilute keyword focus; reserve H1 strictly for the main headline.`,
      howToFix: [
        "Ensure every page has exactly ONE visible <h1> tag at the top of the main content.",
        "Demote secondary logo or widget H1s to <span> or <h2>.",
      ],
      codeExample: h1Texts.length !== 1 ? `<h1>${pageTitle || `${brandName} Main Topic Headline`}</h1>` : undefined,
    },
    {
      id: "h2-h3-hierarchy",
      code: "2.4",
      name: "H2 & H3 Semantic Content Hierarchy",
      status: h2Count >= 2 ? "good" : h2Count === 1 ? "warning" : "warning",
      severity: "medium",
      value: `H2: ${h2Count} | H3: ${h3Count} | H4: ${h4Count}`,
      issueExplanation:
        h2Count >= 2
          ? "Healthy sub-heading structure helps both human scanners and Google passage-ranking algorithms map subtopics."
          : "Sparse sub-heading usage limits topical coverage and scannability.",
      howToFix: [
        "Organize major page sections with descriptive <h2> tags and nested subsections with <h3> tags.",
        "Avoid skipping heading levels (e.g., jumping directly from H1 to H4).",
      ],
    },
    {
      id: "keyword-consistency",
      code: "2.5",
      name: "Primary & Secondary Keyword Placement",
      status:
        topKeywordPhrase && (pageTitle.toLowerCase().includes(topKeywordPhrase) || (h1Texts[0] || "").toLowerCase().includes(topKeywordPhrase))
          ? "good"
          : topKeywords.length > 0
          ? "warning"
          : "warning",
      severity: "high",
      value:
        topKeywords.length > 0
          ? `Top Phrases: ${topKeywords.slice(0, 3).map((k) => `"${k.word}" (${k.count}x)`).join(", ")}`
          : "Insufficient body copy for keyword extraction",
      issueExplanation:
        "Consistent placement of primary keywords across the Title Tag, H1, URL, and opening paragraph confirms topic alignment without keyword stuffing.",
      howToFix: [
        "Ensure your primary phrase appears naturally in Title, H1, and first 100 words.",
        "Avoid repeating any single phrase above 3% density to prevent spam filters.",
      ],
    },
    {
      id: "image-alt-text",
      code: "2.6",
      name: "Image Alt Attributes & Accessibility",
      status: totalImages === 0 || missingAlt === 0 ? "good" : missingAlt > totalImages * 0.35 ? "error" : "warning",
      severity: "high",
      value:
        totalImages === 0
          ? "0 <img> elements on page"
          : `${totalImages - missingAlt} of ${totalImages} images have alt text (${missingAlt} missing)`,
      issueExplanation:
        missingAlt === 0
          ? "Every image includes descriptive alt text for screen readers and Google Images traffic."
          : `${missingAlt} out of ${totalImages} images lack alt text, hurting ADA accessibility compliance and visual search visibility.`,
      howToFix: [
        "Add concise, descriptive alt attributes describing what each meaningful image depicts.",
        "For purely decorative icons, set alt=\"\" explicitly.",
      ],
      codeExample: missingAlt > 0 ? `<img src="/feature.webp" alt="${brandName} technical workflow diagram" width="800" height="450" />` : undefined,
    },
    {
      id: "url-structure",
      code: "2.7",
      name: "Clean SEO URL Structure",
      status: cleanUrlOk ? "good" : "warning",
      severity: "medium",
      value: slugPath === "/" ? "Root Domain (/)" : `${slugPath} (${slugPath.length} chars)`,
      issueExplanation: cleanUrlOk
        ? "URL uses clean lowercase characters without messy dynamic parameters."
        : "URL contains uppercase letters, underscores, or query parameters which can cause duplicate indexing.",
      howToFix: [
        "Use short, descriptive, lowercase URLs separated by hyphens (-).",
        "Avoid underscores (_) and unnecessary query strings on canonical landing pages.",
      ],
    },
  ];

  // 3. CORE WEB VITALS & PAGE SPEED
  const ttfbMs = loadTimeMs;
  const simulatedLcpMs = Math.round(ttfbMs * 1.65 + Math.min(htmlSizeBytes / 900, 1400) + headRenderBlockingScripts * 180);
  const simulatedCls = totalImages > 0 ? Number((missingDimensions > 0 ? Math.min(0.24, 0.04 + missingDimensions * 0.015) : 0.02).toFixed(2)) : 0.01;
  const simulatedInpMs = Math.round(65 + totalScripts * 11 + Math.min(totalDomNodes / 12, 140));
  const desktopSpeedScore = Math.max(25, Math.min(99, Math.round(100 - (simulatedLcpMs > 2500 ? 18 : 4) - (headRenderBlockingScripts * 4) - (ttfbMs > 600 ? 10 : 0))));
  const mobileSpeedScore = Math.max(20, desktopSpeedScore - 11 - (missingDimensions > 3 ? 6 : 0));

  const cwvChecks: AuditCheckItem[] = [
    {
      id: "lcp-metric",
      code: "3.1",
      name: "LCP (Largest Contentful Paint) Readiness",
      status: simulatedLcpMs < 2500 ? "good" : simulatedLcpMs < 4000 ? "warning" : "error",
      severity: "critical",
      value: `~${(simulatedLcpMs / 1000).toFixed(2)}s estimated (Target: < 2.5s) • Preload tags: ${hasPreload ? "Yes" : "None"}`,
      issueExplanation:
        simulatedLcpMs < 2500
          ? "Estimated LCP falls inside Google's 'Good' threshold, ensuring rapid hero rendering."
          : "Estimated LCP exceeds 2.5 seconds due to TTFB latency or render-blocking head scripts.",
      howToFix: [
        "Add <link rel='preload' as='image'> or fetchpriority='high' on the main above-the-fold hero image.",
        "Defer non-critical JavaScript and serve pages via edge CDN.",
      ],
      codeExample: !hasPreload ? `<link rel="preload" as="image" href="/hero-banner.webp" fetchpriority="high" />` : undefined,
    },
    {
      id: "inp-metric",
      code: "3.2",
      name: "INP (Interaction to Next Paint) & Main-Thread Load",
      status: simulatedInpMs < 200 ? "good" : simulatedInpMs < 350 ? "warning" : "error",
      severity: "high",
      value: `~${simulatedInpMs}ms est. • ${totalDomNodes} DOM nodes • ${totalScripts} external scripts`,
      issueExplanation:
        simulatedInpMs < 200
          ? `Lightweight DOM (${totalDomNodes} nodes) keeps input delay snappy below Google's 200ms INP ceiling.`
          : `Heavy DOM complexity (${totalDomNodes} nodes) and ${totalScripts} script files can lag button taps on mobile CPUs.`,
      howToFix: [
        "Break long JS tasks (>50ms) and lazy-load third-party analytics/chat scripts.",
        "Keep DOM node count cleanly under 1,500 elements.",
      ],
    },
    {
      id: "cls-metric",
      code: "3.3",
      name: "CLS (Cumulative Layout Shift) Stability",
      status: simulatedCls <= 0.1 ? "good" : "warning",
      severity: "high",
      value: `~${simulatedCls} est. (${missingDimensions} of ${totalImages} images missing width/height)`,
      issueExplanation:
        missingDimensions === 0
          ? "Images reserve explicit space before loading, preventing annoying layout jumps."
          : `${missingDimensions} images do not specify explicit HTML width & height attributes, causing content to jump as images load.`,
      howToFix: [
        "Set explicit width and height attributes or CSS aspect-ratio containers on all <img> and <iframe> elements.",
        "Use font-display: swap to avoid invisible or shifting web fonts.",
      ],
    },
    {
      id: "mobile-desktop-speed",
      code: "3.4",
      name: "Mobile vs Desktop Speed & Server TTFB",
      status: ttfbMs < 500 ? "good" : ttfbMs < 1100 ? "warning" : "error",
      severity: "high",
      value: `Desktop Est: ${desktopSpeedScore}/100 | Mobile Est: ${mobileSpeedScore}/100 | TTFB: ${ttfbMs}ms`,
      issueExplanation:
        ttfbMs < 500
          ? `Server Time to First Byte (${ttfbMs}ms) is fast and responsive.`
          : `TTFB took ${ttfbMs}ms, delaying all downstream asset downloads on slower mobile networks.`,
      howToFix: [
        "Enable edge page caching / CDN (Cloudflare, Vercel Edge, Fastly).",
        "Optimize database queries and server-side rendering latency.",
      ],
    },
    {
      id: "image-asset-opt",
      code: "3.5",
      name: "Image Compression & Next-Gen Formats (WebP/AVIF)",
      status: totalImages === 0 || modernFormatImages >= totalImages * 0.5 ? "good" : "warning",
      severity: "medium",
      value: `${modernFormatImages}/${totalImages} modern format • ${lazyImages} lazy-loaded`,
      issueExplanation:
        modernFormatImages >= totalImages * 0.5
          ? "Images leverage next-gen compression (WebP/AVIF) for smaller payloads."
          : "Legacy JPEG/PNG images increase page weight unnecessarily by 30-60%.",
      howToFix: [
        "Serve images in WebP or AVIF format via Next/Image or CDN auto-format.",
        "Add loading='lazy' to all below-the-fold images.",
      ],
    },
    {
      id: "css-js-compression",
      code: "3.6",
      name: "Render-Blocking CSS/JS & Gzip/Brotli Compression",
      status: headRenderBlockingScripts === 0 && contentEncoding ? "good" : "warning",
      severity: "medium",
      value: `${headRenderBlockingScripts} blocking head scripts • ${totalStylesheets} CSS files • Compression: ${contentEncoding || "none"}`,
      issueExplanation:
        headRenderBlockingScripts > 0
          ? `${headRenderBlockingScripts} synchronous <script> tags inside <head> pause HTML parsing before the screen paints.`
          : "Clean script deferral and response compression keep initial rendering unblocked.",
      howToFix: [
        "Add 'defer' or 'async' to non-critical <script> tags inside <head>.",
        "Enable Brotli ('br') or Gzip HTTP compression on the web server.",
      ],
    },
  ];

  // 4. CONTENT SEO & E-E-A-T AUDIT
  const isThinContent = wordCount < 300;
  const contentChecks: AuditCheckItem[] = [
    {
      id: "thin-content",
      code: "4.1",
      name: "Word Count & Thin Content Check",
      status: wordCount >= 700 ? "good" : isThinContent ? "error" : "good",
      severity: "critical",
      value: `${wordCount} visible words (${isThinContent ? "Thin Content Warning" : wordCount >= 800 ? "In-Depth Authority" : "Standard Length"})`,
      issueExplanation: isThinContent
        ? `Only ${wordCount} words detected. Pages under 300 words often fail Google's Helpful Content evaluation unless purely transactional.`
        : `Comprehensive body copy (${wordCount} words) supplies rich semantic context for rankings.`,
      howToFix: isThinContent
        ? [
            "Expand informational coverage to 600-1,200+ words addressing user follow-up questions.",
            "Include clear definitions, real examples, and data points.",
          ]
        : ["Keep sections updated quarterly so content never goes stale."],
    },
    {
      id: "duplicate-text-ratio",
      code: "4.2",
      name: "Text-to-HTML Code Ratio & Uniqueness",
      status: textToHtmlRatio >= 12 ? "good" : textToHtmlRatio >= 6 ? "warning" : "warning",
      severity: "medium",
      value: `${textToHtmlRatio}% text-to-HTML ratio (${(htmlSizeBytes / 1024).toFixed(1)} KB HTML)`,
      issueExplanation:
        textToHtmlRatio >= 12
          ? "Healthy balance of meaningful editorial text compared to underlying HTML boilerplate."
          : "Low text-to-HTML ratio indicates heavy inline scripts/wrappers relative to readable copy.",
      howToFix: [
        "Move large inline CSS/JSON state objects into external or deferred bundles.",
        "Ensure substantive original paragraphs outweigh navigation boilerplate.",
      ],
    },
    {
      id: "content-freshness",
      code: "4.3",
      name: "Content Freshness & Publication Timestamps",
      status: publishedMeta ? "good" : "warning",
      severity: "medium",
      value: publishedMeta ? `Timestamp Detected: ${publishedMeta.slice(0, 25)}` : "No published/modified timestamp meta detected",
      issueExplanation: publishedMeta
        ? "Visible publication/update dates reassure both readers and Google's freshness algorithms (QDF)."
        : "Missing machine-readable timestamps makes it harder for Google to verify recent updates.",
      howToFix: [
        "Include <meta property='article:modified_time'> and visible 'Last Updated' dates on articles.",
        "Refresh outdated statistics and examples annually.",
      ],
    },
    {
      id: "eeat-signals",
      code: "4.4",
      name: "E-E-A-T Credibility, Author & Trust Pages",
      status: hasAuthorSignal || (hasAboutOrContactLink && hasPrivacyOrTermsLink) ? "good" : "warning",
      severity: "high",
      value: `Author Signal: ${hasAuthorSignal ? "Yes" : "Missing"} • About/Contact: ${hasAboutOrContactLink ? "Yes" : "No"} • Privacy/Terms: ${hasPrivacyOrTermsLink ? "Yes" : "No"}`,
      issueExplanation:
        "Google's Quality Rater Guidelines emphasize Experience, Expertise, Authoritativeness, and Trustworthiness (E-E-A-T) via clear author credentials and transparent business policies.",
      howToFix: [
        "Display author names, bios, and expert credentials on informational pages.",
        "Link cleanly to About Us, Contact, Editorial Policy, and Privacy Policy pages in the footer.",
      ],
    },
    {
      id: "readability-intent",
      code: "4.5",
      name: "Readability & Search Intent Match",
      status: averageSentenceLen <= 24 ? "good" : "warning",
      severity: "medium",
      value: `Avg ~${averageSentenceLen} words/sentence • ${listsCount} structured lists`,
      issueExplanation:
        averageSentenceLen <= 24
          ? "Crisp sentence pacing keeps bounce rates low and satisfies scannable search intent."
          : "Long sentences increase cognitive fatigue on mobile screens.",
      howToFix: [
        "Keep paragraphs to 2-4 sentences and break complex steps into numbered or bulleted lists.",
      ],
    },
  ];

  // 5. INTERNAL LINKING AUDIT
  const totalLinks = internalLinks + externalLinks;
  const linkChecks: AuditCheckItem[] = [
    {
      id: "internal-links-count",
      code: "5.1",
      name: "Internal Linking Equity & Orphan Prevention",
      status: internalLinks >= 5 ? "good" : internalLinks >= 1 ? "warning" : "error",
      severity: "high",
      value: `${internalLinks} Internal Links | ${externalLinks} External Links`,
      issueExplanation:
        internalLinks >= 5
          ? "Healthy internal linking distributes PageRank authority across deep topic clusters."
          : "Too few internal links isolate important subpages, creating 'orphan page' crawl issues.",
      howToFix: [
        "Add contextual internal links inside body paragraphs pointing to core category and pillar pages.",
        "Ensure important landing pages sit within 3 clicks of the homepage.",
      ],
    },
    {
      id: "anchor-text-quality",
      code: "5.2",
      name: "Descriptive Anchor Text Optimization",
      status: genericAnchors === 0 ? "good" : genericAnchors <= 3 ? "warning" : "error",
      severity: "medium",
      value: genericAnchors === 0 ? "100% descriptive anchor phrasing" : `${genericAnchors} generic anchors ("click here", "read more")`,
      issueExplanation:
        genericAnchors === 0
          ? "Links use descriptive keyword context, helping Google understand the target page's subject."
          : `${genericAnchors} links use vague anchor text like 'read more' or 'click here', wasting contextual relevance signals.`,
      howToFix: [
        "Replace 'click here' or 'read more' with descriptive topic phrasing (e.g., 'Core Web Vitals Audit Guide').",
      ],
    },
    {
      id: "link-density",
      code: "5.3",
      name: "Page Link Volume & Click Depth Balance",
      status: totalLinks <= 180 ? "good" : "warning",
      severity: "medium",
      value: `${totalLinks} total links (${nofollowLinks} nofollow)`,
      issueExplanation:
        totalLinks <= 180
          ? "Total link volume stays balanced without diluting equity across hundreds of footer links."
          : `Over ${totalLinks} links on one page heavily dilutes PageRank equity passed per link.`,
      howToFix: ["Prune redundant navigation or footer links so priority revenue pages get stronger internal equity."],
    },
  ];

  // 6. BACKLINK & AUTHORITY PROFILE BENCHMARK
  const tld = finalParsed.hostname.split(".").slice(-1)[0] || "com";
  const authorityScore = Math.min(
    96,
    Math.max(
      28,
      Math.round(
        (["com", "org", "edu", "gov", "io"].includes(tld) ? 34 : 26) +
          (internalLinks >= 10 ? 18 : 10) +
          (detectedSocialSet.size * 5) +
          (sitemapXmlFound ? 10 : 0) +
          (uniqueSchemaTypes.length > 0 ? 10 : 0)
      )
    )
  );

  const backlinkChecks: AuditCheckItem[] = [
    {
      id: "domain-authority-est",
      code: "6.1",
      name: "Estimated Authority & Trust Footprint",
      status: authorityScore >= 55 ? "good" : "warning",
      severity: "medium",
      value: `${authorityScore}/100 Authority Readiness Index • ${detectedSocialSet.size} linked social profiles`,
      issueExplanation:
        "Combines technical authority infrastructure, structured entity footprints, and verified social ecosystem connections.",
      howToFix: [
        "Publish original data studies and industry benchmarks that naturally attract editorial backlinks.",
        "Connect all official brand social profiles via Schema 'sameAs' and footer icons.",
      ],
    },
    {
      id: "outbound-link-hygiene",
      code: "6.2",
      name: "Outbound Link Quality & rel Attributes",
      status: externalLinks > 0 ? "good" : "warning",
      severity: "medium",
      value: `${externalLinks} outbound links (${nofollowLinks} nofollow, ${sponsoredOrUgc} sponsored/ugc)`,
      issueExplanation:
        externalLinks > 0
          ? "Citing trusted external sources signals verifiable research rather than isolated content."
          : "Zero outbound authority citations detected. Linking to primary sources improves topical trust.",
      howToFix: [
        "Reference reputable primary research/documentation where appropriate.",
        "Always mark paid/affiliate links with rel='sponsored' and user comments with rel='ugc'.",
      ],
    },
  ];

  // 7. MOBILE SEO AUDIT
  const hasViewport = viewport.toLowerCase().includes("width=device-width");
  const disablesZoom = viewport.toLowerCase().includes("user-scalable=no") || viewport.toLowerCase().includes("maximum-scale=1");

  const mobileChecks: AuditCheckItem[] = [
    {
      id: "mobile-viewport",
      code: "7.1",
      name: "Mobile Responsive Viewport Configuration",
      status: hasViewport ? "good" : "error",
      severity: "critical",
      value: hasViewport ? `Configured: "${viewport}"` : "Missing Responsive Viewport Meta Tag",
      issueExplanation: hasViewport
        ? "Responsive viewport configures pages cleanly for Google's mobile-first indexing crawler."
        : "CRITICAL: Without width=device-width, mobile phones render a zoomed-out desktop layout, failing Google Mobile Usability.",
      howToFix: hasViewport
        ? disablesZoom
          ? ["Remove 'user-scalable=no' so visually impaired users can pinch-to-zoom freely."]
          : ["Maintain responsive CSS Grid/Flexbox breakpoints down to 320px widths."]
        : ["Insert <meta name='viewport' content='width=device-width, initial-scale=1' /> inside <head>."],
      codeExample: !hasViewport ? `<meta name="viewport" content="width=device-width, initial-scale=1" />` : undefined,
    },
    {
      id: "mobile-usability-accessibility",
      code: "7.2",
      name: "Mobile Font Zoom, iFrames & Tap Targets",
      status: disablesZoom || iframeCount > 3 ? "warning" : "good",
      severity: "high",
      value: `Pinch Zoom: ${disablesZoom ? "Blocked (Warning)" : "Allowed"} • iFrames: ${iframeCount} • PWA Manifest: ${hasPwaManifest ? "Yes" : "No"}`,
      issueExplanation:
        disablesZoom
          ? "Blocking pinch-zoom via user-scalable=no triggers Lighthouse Accessibility penalties."
          : "Mobile viewport permissions and frame counts support clean mobile navigation.",
      howToFix: [
        "Keep base body font >= 16px and clickable button targets >= 44x44px with 8px spacing.",
        "Ensure all tables and embeds scroll horizontally inside responsive wrappers.",
      ],
    },
  ];

  // 8. STRUCTURED DATA / SCHEMA AUDIT
  const hasOrgOrSite = uniqueSchemaTypes.some((t) => /Organization|WebSite|NewsMediaOrganization|LocalBusiness/i.test(t));
  const hasArticleOrProduct = uniqueSchemaTypes.some((t) => /Article|NewsArticle|BlogPosting|Product|WebPage|FAQPage/i.test(t));
  const hasBreadcrumb = uniqueSchemaTypes.some((t) => /BreadcrumbList/i.test(t));

  const schemaChecks: AuditCheckItem[] = [
    {
      id: "json-ld-entities",
      code: "8.1",
      name: "JSON-LD Rich Results & Schema Types",
      status: uniqueSchemaTypes.length > 0 && schemaParseErrors === 0 ? "good" : schemaParseErrors > 0 ? "error" : "warning",
      severity: "high",
      value:
        uniqueSchemaTypes.length > 0
          ? `Detected: ${uniqueSchemaTypes.join(", ")}${schemaParseErrors > 0 ? ` (${schemaParseErrors} invalid blocks)` : ""}`
          : "No JSON-LD Structured Data Detected",
      issueExplanation:
        uniqueSchemaTypes.length > 0
          ? `Found structured entities (${uniqueSchemaTypes.join(", ")}) empowering Google Knowledge Graph and Rich Snippets.`
          : "Missing JSON-LD Schema denies Google machine-readable entity context for Rich Results, stars, FAQs, and breadcrumbs.",
      howToFix: [
        "Add Organization / WebSite schema on your homepage and Article/Product/BreadcrumbList schema on inner pages.",
        "Validate every block using Google's Rich Results Test.",
      ],
      codeExample:
        uniqueSchemaTypes.length === 0
          ? `<script type="application/ld+json">\n{\n  "@context": "https://schema.org",\n  "@type": "Organization",\n  "name": "${brandName}",\n  "url": "${origin}",\n  "logo": "${bestLogoUrl}"\n}\n</script>`
          : undefined,
    },
    {
      id: "schema-coverage-social",
      code: "8.2",
      name: "Organization, Breadcrumb & OpenGraph Social Cards",
      status: ogTitle && ogImage && twitterCard ? "good" : ogTitle || ogImage ? "warning" : "error",
      severity: "medium",
      value: `Org Schema: ${hasOrgOrSite ? "Yes" : "No"} | Breadcrumb: ${hasBreadcrumb ? "Yes" : "No"} | OG Image: ${ogImage ? "Yes" : "No"} | Twitter Card: ${twitterCard ? twitterCard : "Missing"}`,
      issueExplanation:
        ogTitle && ogImage
          ? "Open Graph tags render rich visual previews when shared on LinkedIn, X, WhatsApp, and Slack."
          : "Incomplete Open Graph or Twitter Card tags produce plain text links instead of engaging preview cards on social platforms.",
      howToFix: [
        "Include og:title, og:description, og:image (1200x630px), and twitter:card='summary_large_image'.",
        "Add BreadcrumbList JSON-LD so Google displays structured category trails in SERPs.",
      ],
      codeExample:
        !ogImage || !twitterCard
          ? `<meta property="og:title" content="${pageTitle || brandName}" />\n<meta property="og:image" content="${origin}/og-image.jpg" />\n<meta name="twitter:card" content="summary_large_image" />`
          : undefined,
    },
  ];

  // 9. INTERNATIONAL & LOCAL SEO
  const intlChecks: AuditCheckItem[] = [
    {
      id: "html-lang-locale",
      code: "9.1",
      name: "HTML Language & International Hreflang",
      status: htmlLang ? "good" : "warning",
      severity: "medium",
      value: `html lang: "${htmlLang || "missing"}" • hreflang tags: ${hreflangs.length > 0 ? hreflangs.join(", ") : "None (single-language default)"}`,
      issueExplanation: htmlLang
        ? `Page explicitly declares language "${htmlLang}", aiding localization accuracy and screen readers.`
        : "Missing lang attribute forces search engines and screen readers to guess page language.",
      howToFix: [
        "Add lang='en' (or 'ta' / locale code) to your root <html> element.",
        "If serving multiple countries/languages, add bidirectional <link rel='alternate' hreflang='...'> tags.",
      ],
      codeExample: !htmlLang ? `<html lang="en">` : undefined,
    },
    {
      id: "local-nap-signals",
      code: "9.2",
      name: "Local NAP Signals, Contact Channels & Map Context",
      status: hasPhoneOrEmailLink || hasAboutOrContactLink ? "good" : "warning",
      severity: "low",
      value: `Tel/Mailto Links: ${hasPhoneOrEmailLink ? "Detected" : "None"} • Google Map Embed: ${hasGoogleMapEmbed ? "Yes" : "No"} • LocalBusiness Schema: ${uniqueSchemaTypes.includes("LocalBusiness") ? "Yes" : "No"}`,
      issueExplanation:
        "Consistent Name, Address, and Phone (NAP) links build local trust and Google Business Profile correlation for regional businesses.",
      howToFix: [
        "Keep exact NAP details consistent across website footer, Contact page, and Google Business Profile.",
        "For brick-and-mortar or regional businesses, add LocalBusiness JSON-LD schema.",
      ],
    },
  ];

  // 10. AEO, GEO & AI SEARCH READINESS
  let aeoScore = 35;
  if (robotsAllowsAiBots) aeoScore += 15;
  if (questionHeadings >= 2) aeoScore += 15;
  else if (questionHeadings === 1) aeoScore += 8;
  if (listsCount + tablesCount >= 3) aeoScore += 12;
  if (hasDirectAnswers) aeoScore += 10;
  if (hasStatsOrOriginalData) aeoScore += 8;
  if (hasMainTag || hasArticleTag) aeoScore += 5;
  aeoScore = Math.min(100, aeoScore);

  const aeoChecks: AuditCheckItem[] = [
    {
      id: "ai-bot-access",
      code: "10.1",
      name: "ChatGPT, Perplexity & Google AI Crawler Access",
      status: robotsAllowsAiBots ? "good" : "error",
      severity: "critical",
      value: robotsAllowsAiBots
        ? "Permitted (GPTBot, ClaudeBot & PerplexityBot allowed)"
        : `Blocked in robots.txt: ${blockedAiBots.join(", ")}`,
      issueExplanation: robotsAllowsAiBots
        ? "Your robots.txt welcomes AI search indexers, allowing ChatGPT Search, Perplexity, and Google AI Overviews to cite your brand."
        : `WARNING: Your robots.txt blocks AI crawlers (${blockedAiBots.join(", ")}), making your brand invisible in conversational AI citations.`,
      howToFix: robotsAllowsAiBots
        ? ["Keep OAI-SearchBot and PerplexityBot permitted to maximize AI citation share."]
        : ["Allow GPTBot, OAI-SearchBot, and PerplexityBot in robots.txt if you want AI search traffic."],
    },
    {
      id: "question-headings-geo",
      code: "10.2",
      name: "Question-Based Headings & Direct Answer Synthesis",
      status: questionHeadings >= 1 && hasDirectAnswers ? "good" : "warning",
      severity: "high",
      value: `${questionHeadings} question headings • Direct Answer Blocks: ${hasDirectAnswers ? "Yes" : "Missing"}`,
      issueExplanation:
        "Answer Engine Optimization (AEO) relies on question-style H2/H3 headings paired with crisp 40-60 word immediate answers that LLMs extract verbatim.",
      howToFix: [
        "Format key subheadings as exact buyer/user questions (e.g., 'How does X work?').",
        "Answer the question directly in the very first 2 sentences underneath each heading.",
      ],
    },
    {
      id: "ai-extractable-data",
      code: "10.3",
      name: "Extractable Tables, Lists & Original Data Citability",
      status: listsCount + tablesCount >= 2 && hasStatsOrOriginalData ? "good" : "warning",
      severity: "high",
      value: `${listsCount} Lists • ${tablesCount} Data Tables • Quantified Stats: ${hasStatsOrOriginalData ? "Detected" : "Sparse"} • Semantic HTML5: ${hasMainTag ? "<main> OK" : "Missing <main>"}`,
      issueExplanation:
        "Generative engines heavily cite structured comparison tables, numbered steps, and quantified statistics over generic prose walls.",
      howToFix: [
        "Convert multi-feature prose into clean HTML <table> matrices and <ol> steps.",
        "Wrap primary page copy inside semantic <main> and <article> landmarks.",
      ],
    },
  ];

  // =========================================================================
  // SCORING & EXECUTIVE STORY GENERATION
  // =========================================================================
  const techScore = calculateCategoryScore(techChecks);
  const onPageScore = calculateCategoryScore(onPageChecks);
  const cwvScore = calculateCategoryScore(cwvChecks);
  const contentScore = calculateCategoryScore(contentChecks);
  const linkScore = calculateCategoryScore(linkChecks);
  const backlinkScore = calculateCategoryScore(backlinkChecks, authorityScore >= 55 ? 92 : 76);
  const mobileScore = calculateCategoryScore(mobileChecks);
  const schemaScore = calculateCategoryScore(schemaChecks);
  const intlScore = calculateCategoryScore(intlChecks);

  const overallScore = Math.round(
    techScore * 0.2 +
      onPageScore * 0.18 +
      cwvScore * 0.15 +
      contentScore * 0.14 +
      aeoScore * 0.1 +
      mobileScore * 0.08 +
      schemaScore * 0.06 +
      linkScore * 0.04 +
      backlinkScore * 0.03 +
      intlScore * 0.02
  );

  const grade = scoreToLetter(overallScore);
  const healthLabel =
    overallScore >= 85
      ? "Strong Search Authority"
      : overallScore >= 68
      ? "Optimization Opportunities Found"
      : "Critical Technical Attention Required";

  const allChecks = [
    ...techChecks,
    ...onPageChecks,
    ...cwvChecks,
    ...contentChecks,
    ...linkChecks,
    ...backlinkChecks,
    ...mobileChecks,
    ...schemaChecks,
    ...intlChecks,
    ...aeoChecks,
  ];

  const criticalCount = allChecks.filter((c) => c.status === "error").length;
  const warningCount = allChecks.filter((c) => c.status === "warning").length;
  const passedCount = allChecks.filter((c) => c.status === "good").length;

  const topStrengths = allChecks.filter((c) => c.status === "good").slice(0, 3).map((c) => c.name);
  const topFixes = allChecks
    .filter((c) => c.status !== "good")
    .sort((a, b) => (a.status === "error" ? -1 : 1))
    .slice(0, 4);

  const executiveStory: ExecutiveStory = {
    headline: `${brandName} achieved an overall SEO Health Grade of ${grade} (${overallScore}/100) across ${allChecks.length} live forensic checks.`,
    overviewParagraph: `Our automated crawler analyzed ${finalParsed.hostname} (${finalParsed.toString()}) across 10 core search engineering pillars—evaluating crawlability, on-page relevance, Core Web Vitals telemetry, E-E-A-T authority, mobile rendering, Schema entities, and ChatGPT/Google AI Overview citability. The site responded in ${loadTimeMs}ms with ${wordCount} indexed words and passed ${passedCount} of ${allChecks.length} total audits.`,
    strengthsSummary:
      topStrengths.length > 0
        ? `Strongest foundations observed in: ${topStrengths.join(", ")}. Maintaining these technical assets gives ${brandName} a solid baseline in search indexing.`
        : `${brandName} needs foundational improvements before competing effectively on primary keywords.`,
    urgentPrioritiesSummary:
      topFixes.length > 0
        ? `Immediate ranking gains can be unlocked by resolving ${criticalCount} critical error(s) and ${warningCount} optimization warning(s)—starting with: ${topFixes.map((f) => f.name).join("; ")}.`
        : `Zero critical blockers were discovered. Focus next on scaling topical clusters, AEO comparison tables, and high-authority PR backlinks.`,
    roadmap30Day: [
      `Days 1–7 (Critical Unblockers): ${topFixes[0] ? `Fix ${topFixes[0].name}` : "Verify Search Console coverage & sitemap indexing"} and audit canonical URL consistency.`,
      `Days 8–14 (On-Page & Speed): Optimize Title/Meta lengths, ensure all ${totalImages} images include alt text & explicit dimensions, and reduce blocking scripts.`,
      `Days 15–30 (AEO & Authority Growth): Implement rich JSON-LD schema (${uniqueSchemaTypes[0] || "Organization + Article"}), add question-led H2s for AI Overviews, and publish deep original data studies.`,
    ],
  };

  return {
    url: parsed.toString(),
    finalUrl: finalParsed.toString(),
    redirected: response.redirected && finalParsed.toString() !== parsed.toString(),
    domain: finalParsed.hostname,
    auditedAt: new Date().toISOString(),
    statusCode: response.status,
    loadTimeMs,
    overallScore,
    grade,
    healthLabel,
    brandIdentity: {
      brandName,
      domain: finalParsed.hostname,
      logoUrl: bestLogoUrl,
      logoDataUri,
      faviconUrl: bestFaviconUrl,
      ogImage,
      ogImageDataUri,
      themeColor,
      siteDescription: metaDesc || `${brandName} official web presence at ${finalParsed.hostname}`,
      socialProfiles: Array.from(detectedSocialSet).slice(0, 8),
      detectedLanguage: htmlLang,
    },
    executiveStory,
    summaryStats: {
      criticalCount,
      warningCount,
      passedCount,
      totalChecks: allChecks.length,
    },
    categories: {
      technicalSeo: {
        id: "technicalSeo",
        number: 1,
        title: "Technical SEO & Crawling",
        score: techScore,
        importance: "Critical",
        summary: "Robots.txt, XML sitemap, HTTP status, indexability, canonicals, HTTPS & redirects.",
        storyNote: `Checked root crawl directives (${robotsTxtFound ? "robots.txt live" : "robots.txt missing"}) and XML sitemap (${sitemapXmlFound ? `${sitemapUrlCount} URLs` : "missing"}).`,
        checks: techChecks,
      },
      onPageSeo: {
        id: "onPageSeo",
        number: 2,
        title: "On-Page SEO & Meta Tags",
        score: onPageScore,
        importance: "Critical",
        summary: "Title length, Meta description, H1/H2/H3 structure, keyword consistency & Image Alt.",
        storyNote: `Evaluated title (${titleLen} chars), meta description (${descLen} chars), heading tree (${h1Texts.length} H1, ${h2Count} H2), and ${totalImages} image alt tags.`,
        checks: onPageChecks,
      },
      coreWebVitals: {
        id: "coreWebVitals",
        number: 3,
        title: "Core Web Vitals & Speed",
        score: cwvScore,
        importance: "High",
        summary: "LCP, INP, CLS layout stability, TTFB latency, image formats & CSS/JS blocking.",
        storyNote: `Server responded in ${ttfbMs}ms TTFB across ${totalDomNodes} DOM nodes with an estimated Mobile speed of ${mobileSpeedScore}/100 and Desktop ${desktopSpeedScore}/100.`,
        checks: cwvChecks,
      },
      contentQuality: {
        id: "contentQuality",
        number: 4,
        title: "Content SEO & E-E-A-T",
        score: contentScore,
        importance: "High",
        summary: "Word depth, thin content risk, freshness timestamps, readability & trust signals.",
        storyNote: `Analyzed ${wordCount} readable words (${textToHtmlRatio}% text-to-HTML ratio) and verified author/policy credibility signals.`,
        checks: contentChecks,
      },
      internalLinking: {
        id: "internalLinking",
        number: 5,
        title: "Internal Linking Architecture",
        score: linkScore,
        importance: "High",
        summary: "Internal link equity, anchor text quality, dead links & click-depth distribution.",
        storyNote: `Mapped ${internalLinks} internal links and ${externalLinks} outbound references (${genericAnchors} generic anchors found).`,
        checks: linkChecks,
      },
      backlinkProfile: {
        id: "backlinkProfile",
        number: 6,
        title: "Backlink & Authority Profile",
        score: backlinkScore,
        importance: "Medium",
        summary: "Authority readiness benchmark, social brand footprint & outbound link hygiene.",
        storyNote: `Estimated readiness index is ${authorityScore}/100 with ${detectedSocialSet.size} linked social ecosystem profiles.`,
        checks: backlinkChecks,
      },
      mobileUsability: {
        id: "mobileUsability",
        number: 7,
        title: "Mobile SEO & Usability",
        score: mobileScore,
        importance: "High",
        summary: "Responsive viewport settings, pinch-zoom accessibility, iFrames & mobile ergonomics.",
        storyNote: `Verified viewport tag (${hasViewport ? "configured" : "missing"}) and mobile zoom/accessibility signals.`,
        checks: mobileChecks,
      },
      schemaMarkup: {
        id: "schemaMarkup",
        number: 8,
        title: "Structured Data & Social Cards",
        score: schemaScore,
        importance: "Medium",
        summary: "JSON-LD entities, OpenGraph previews, Twitter cards & Rich Results validity.",
        storyNote: `Detected ${uniqueSchemaTypes.length} Schema types (${uniqueSchemaTypes.join(", ") || "none"}) alongside OpenGraph metadata.`,
        checks: schemaChecks,
      },
      internationalLocal: {
        id: "internationalLocal",
        number: 9,
        title: "International & Local SEO",
        score: intlScore,
        importance: "Medium",
        summary: "HTML language locale, hreflang geotargeting, NAP links & Google Maps signals.",
        storyNote: `Evaluated document language (${htmlLang || "unset"}), hreflang attributes (${hreflangs.length}), and local business contact links.`,
        checks: intlChecks,
      },
      aeoGeoAiSearch: {
        id: "aeoGeoAiSearch",
        number: 10,
        title: "AEO, GEO & AI Search",
        score: aeoScore,
        importance: "High",
        summary: "ChatGPT/Perplexity/Google AI Overviews crawler rules, Q&A headings & citation tables.",
        storyNote: `Scored ${aeoScore}% AI Citability based on AI bot access (${robotsAllowsAiBots ? "open" : "restricted"}), ${questionHeadings} question headings, and ${listsCount + tablesCount} structured blocks.`,
        checks: aeoChecks,
      },
    },
    executiveOverview: {
      wordCount,
      topKeywords,
      pageTitle,
      metaDescription: metaDesc,
      h1Text: h1Texts[0] || "",
      h2Count,
      h3Count,
      totalImages,
      missingAltImages: missingAlt,
      totalLinks,
      internalLinks,
      externalLinks,
      schemaTypes: uniqueSchemaTypes,
      ttfbMs,
      simulatedLcpMs,
      simulatedCls,
      simulatedInpMs,
      mobileSpeedScore,
      desktopSpeedScore,
      htmlSizeKb: Number((htmlSizeBytes / 1024).toFixed(1)),
      textToHtmlRatio,
      aiCitabilityScore: aeoScore,
      robotsAllowsAiBots,
    },
  };
}
