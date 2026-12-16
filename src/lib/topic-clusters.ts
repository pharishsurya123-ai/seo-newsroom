import * as cheerio from "cheerio";
import { db } from "./db";
import { CONSOLIDATED_DUPLICATE_PATHS } from "./author-utils";

export interface ClusterToolLink {
  href: string;
  label: string;
}

export interface ClusterPostSummary {
  id: string;
  title: string;
  slug: string;
  type: string;
  href: string;
  excerpt: string;
  readTime: number;
  isTamil: boolean;
  featured: boolean;
}

export interface TopicClusterData {
  categoryName: string;
  categorySlug: string;
  categoryColor: string;
  hubHref: string;
  totalInCluster: number;
  isCurrentPillar: boolean;
  pillarPost: ClusterPostSummary | null;
  spokePosts: ClusterPostSummary[];
  clusterTools: ClusterToolLink[];
  repairedHtml: string;
}

const CLUSTER_TOOLS_BY_SLUG: Record<string, ClusterToolLink[]> = {
  "technical-seo": [
    { href: "/audit", label: "Free A-to-Z Site Audit" },
    { href: "/tools/redirect-checker", label: "Redirect & Status Checker" },
    { href: "/tools/broken-link-checker", label: "Broken Link Scanner" },
    { href: "/tools/xml-sitemap-generator", label: "XML Sitemap Generator" },
  ],
  "ai-search": [
    { href: "/tools/schema-generator", label: "JSON-LD Schema Generator" },
    { href: "/tools/keyword-research", label: "AEO Question Miner" },
    { href: "/tools/ai-content-tools", label: "AI Summarizer & Grammar" },
  ],
  "google-updates": [
    { href: "/updates", label: "Google Update Radar" },
    { href: "/audit", label: "Site Update Readiness Audit" },
    { href: "/tools/domain-authority-checker", label: "Domain Authority Checker" },
  ],
  "content-on-page": [
    { href: "/tools/keyword-density", label: "Keyword Density & N-Grams" },
    { href: "/tools/meta-tag-length", label: "Meta Pixel Length Checker" },
    { href: "/tools/serp-preview", label: "Google SERP Simulator" },
  ],
  "tamil-seo": [
    { href: "/tamil", label: "Tamil SEO Desk (தமிழ்)" },
    { href: "/tools/keyword-research", label: "Tamil Keyword Research" },
    { href: "/tools/seo-checker", label: "Live Page SEO Checker" },
  ],
  tamil: [
    { href: "/tamil", label: "Tamil SEO Desk (தமிழ்)" },
    { href: "/tools/keyword-research", label: "Tamil Keyword Research" },
    { href: "/tools/seo-checker", label: "Live Page SEO Checker" },
  ],
  "case-studies": [
    { href: "/tools/domain-authority-checker", label: "Authority & Trust Checker" },
    { href: "/tools/backlink-checker", label: "Backlink Live Verifier" },
    { href: "/audit", label: "Full Technical SEO Audit" },
  ],
  "tools-automation": [
    { href: "/tools", label: "36 Free SEO Tools Suite" },
    { href: "/tools/domain-authority-checker", label: "DA / PA Checker" },
    { href: "/tools/backlink-checker", label: "Backlink Checker" },
  ],
};

const DEFAULT_CLUSTER_TOOLS: ClusterToolLink[] = [
  { href: "/tools/seo-checker", label: "Live Website SEO Checker" },
  { href: "/tools/keyword-research", label: "Keyword Research Tool" },
  { href: "/audit", label: "Free A-to-Z Site Audit" },
];

const STATIC_PATH_REWRITES: Record<string, string> = {
  "/news/google-update-radar": "/updates",
  "/blog/google-update-radar": "/updates",
};

export function resolveValidInternalHref(
  rawHref: string,
  allPublishedPaths: string[],
  fallbackHubHref: string
): string {
  const clean = rawHref.split("#")[0].split("?")[0].replace(/\/+$/, "") || "/";
  if (STATIC_PATH_REWRITES[clean]) return STATIC_PATH_REWRITES[clean];

  if (!clean.startsWith("/blog/") && !clean.startsWith("/news/")) {
    return rawHref;
  }

  const exactSet = new Set(allPublishedPaths);
  if (exactSet.has(clean)) return rawHref;

  const slug = clean.replace(/^\/(blog|news)\//, "");
  const sameSectionPaths = allPublishedPaths;

  // 1. Check exact numeric suffix match (e.g. -717073)
  const suffixMatch = slug.match(/-(\d{5,8})$/);
  if (suffixMatch) {
    const byId = sameSectionPaths.find((p) => p.endsWith(`-${suffixMatch[1]}`));
    if (byId) return byId;
  }

  // 2. Prefix match (e.g. truncated AI slug before -324300)
  const byPrefix = sameSectionPaths.find((p) => {
    const pSlug = p.replace(/^\/(blog|news)\//, "");
    return pSlug.startsWith(slug) || slug.startsWith(pSlug.replace(/-\d{5,8}$/, ""));
  });
  if (byPrefix) return byPrefix;

  // 3. Token overlap best match
  const slugTokens = new Set(slug.split("-").filter((w) => w.length > 2));
  let bestPath = fallbackHubHref;
  let bestOverlap = 0;
  for (const p of sameSectionPaths) {
    const pTokens = p
      .replace(/^\/(blog|news)\//, "")
      .split("-")
      .filter((w) => w.length > 2);
    const hits = pTokens.filter((t) => slugTokens.has(t)).length;
    if (hits > bestOverlap) {
      bestOverlap = hits;
      bestPath = p;
    }
  }

  return bestOverlap >= 3 ? bestPath : fallbackHubHref;
}

export function repairHtmlInternalLinks(
  html: string,
  allPublishedPaths: string[],
  fallbackHubHref: string
): { html: string; fixedCount: number } {
  if (!html) return { html: "", fixedCount: 0 };
  const $ = cheerio.load(html, null, false);
  let fixedCount = 0;

  // 1. Prevent duplicate <h1> tags inside article body (page template renders the sole <h1>)
  $("h1").each((_, el) => {
    if ("tagName" in el) {
      el.tagName = "h2";
    }
  });

  // 2. Remove bottom-of-article spammy internal-link dump paragraphs (>= 4 links in one paragraph)
  const paragraphs = $("p");
  const totalP = paragraphs.length;
  paragraphs.each((idx, el) => {
    if (idx < Math.max(0, totalP - 3)) return;
    const links = $(el).find("a[href]");
    if (links.length >= 4) {
      $(el).remove();
    }
  });

  // 3. Unwrap excessive repeated <strong> keyword bolding (> 3 identical bold phrases)
  const boldCounts = new Map<string, number>();
  $("strong, b").each((_, el) => {
    const phrase = $(el).text().trim().toLowerCase();
    if (!phrase || phrase.length > 60) return;
    const nextCount = (boldCounts.get(phrase) || 0) + 1;
    boldCounts.set(phrase, nextCount);
    if (nextCount > 3) {
      $(el).replaceWith($(el).html() || $(el).text());
    }
  });

  $("a[href]").each((_, el) => {
    let href = ($(el).attr("href") || "").trim();
    if (!href) return;
    const hadOrigin = href.startsWith("https://seonewsroom.in");
    if (hadOrigin) href = href.replace("https://seonewsroom.in", "") || "/";
    if (!href.startsWith("/blog/") && !href.startsWith("/news/")) return;

    const resolved = resolveValidInternalHref(href, allPublishedPaths, fallbackHubHref);
    if (resolved !== href) {
      $(el).attr("href", resolved);
      fixedCount += 1;
    }
  });

  return { html: $.html(), fixedCount };
}

export async function getTopicClusterForPost(post: {
  id: string;
  slug: string;
  type: string;
  categoryId: string;
  isTamil: boolean;
  content: string;
  category: { name: string; slug: string; color: string };
}): Promise<TopicClusterData> {
  const hubHref = `/category/${post.category.slug}`;

  const allPublishedRaw = await db.post.findMany({
    where: { status: "PUBLISHED" },
    select: {
      id: true,
      title: true,
      slug: true,
      type: true,
      excerpt: true,
      readTime: true,
      isTamil: true,
      featured: true,
      categoryId: true,
      publishedAt: true,
    },
    orderBy: [{ publishedAt: "asc" }, { id: "asc" }],
  });

  const allPublished = allPublishedRaw.filter((p) => {
    const pPath = `/${p.type === "BLOG" ? "blog" : "news"}/${p.slug}`;
    return !CONSOLIDATED_DUPLICATE_PATHS.has(pPath) || p.id === post.id;
  });

  const allPaths = allPublished.map((p) => `/${p.type === "BLOG" ? "blog" : "news"}/${p.slug}`);
  const { html: repairedHtml } = repairHtmlInternalLinks(post.content, allPaths, hubHref);

  // Filter strictly inside this Topic Cluster (same category + matching language priority)
  const categoryPosts = allPublished.filter((p) => p.categoryId === post.categoryId);
  const languageMatched = categoryPosts.filter((p) => p.isTamil === post.isTamil);
  const clusterPool = languageMatched.length >= 3 ? languageMatched : categoryPosts;

  const toSummary = (p: (typeof allPublished)[number]): ClusterPostSummary => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    type: p.type,
    href: `/${p.type === "BLOG" ? "blog" : "news"}/${p.slug}`,
    excerpt: p.excerpt,
    readTime: p.readTime,
    isTamil: p.isTamil,
    featured: p.featured,
  });

  // Select Pillar Hub inside cluster: prefer featured BLOG guide, fallback longest-read BLOG, then first post
  const sortedForPillar = [...clusterPool].sort((a, b) => {
    const scoreA = (a.type === "BLOG" ? 4 : 0) + (a.featured ? 3 : 0) + Math.min(a.readTime, 10) * 0.1;
    const scoreB = (b.type === "BLOG" ? 4 : 0) + (b.featured ? 3 : 0) + Math.min(b.readTime, 10) * 0.1;
    return scoreB - scoreA;
  });

  const pillarRaw = sortedForPillar[0] || null;
  const isCurrentPillar = pillarRaw?.id === post.id;
  const pillarPost = pillarRaw ? toSummary(pillarRaw) : null;

  // Deterministic circular ring selection across clusterPool (excluding current post & pillar if shown separately)
  const n = clusterPool.length;
  const currentIdx = Math.max(0, clusterPool.findIndex((p) => p.id === post.id));
  const spokePosts: ClusterPostSummary[] = [];
  const seenIds = new Set<string>([post.id]);
  if (pillarRaw && !isCurrentPillar) {
    seenIds.add(pillarRaw.id);
  }

  for (let offset = 1; offset < n && spokePosts.length < 6; offset++) {
    const candidate = clusterPool[(currentIdx + offset) % n];
    if (candidate && !seenIds.has(candidate.id)) {
      seenIds.add(candidate.id);
      spokePosts.push(toSummary(candidate));
    }
  }

  const clusterTools =
    CLUSTER_TOOLS_BY_SLUG[post.category.slug] ||
    (post.isTamil ? CLUSTER_TOOLS_BY_SLUG["tamil-seo"] : DEFAULT_CLUSTER_TOOLS);

  return {
    categoryName: post.category.name,
    categorySlug: post.category.slug,
    categoryColor: post.category.color,
    hubHref,
    totalInCluster: clusterPool.length,
    isCurrentPillar,
    pillarPost,
    spokePosts,
    clusterTools,
    repairedHtml,
  };
}
