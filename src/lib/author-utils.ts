export function getAuthorPublicSlug(name: string): string {
  return (name || "harish-seo")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function normalizeLinkedinHref(raw: string | null | undefined): string | null {
  if (!raw || !raw.trim()) return null;
  const val = raw.trim();
  if (val.startsWith("http://") || val.startsWith("https://")) return val;
  return `https://linkedin.com/in/${val.replace(/^\/+/, "")}`;
}

export function normalizeTwitterHref(raw: string | null | undefined): string | null {
  if (!raw || !raw.trim()) return null;
  const val = raw.trim();
  if (val.startsWith("http://") || val.startsWith("https://")) return val;
  return `https://twitter.com/${val.replace(/^@+/, "")}`;
}

/**
 * Cannibalizing / duplicate post paths consolidated via permanent 301 redirects in next.config.mjs.
 * Excluded from sitemaps and internal cluster pools to prevent canonical confusion.
 */
export const CONSOLIDATED_DUPLICATE_PATHS = new Set<string>([
  "/blog/enterprise-crawl-budget-faceted-navigation-2",
  "/blog/enterprise-crawl-budget-faceted-navigation-3",
  "/blog/enterprise-crawl-budget-optimization-faceted-navigation-324300",
  "/blog/enterprise-crawl-budget-optimization-faceted-navigation-6902357",
  "/blog/google-information-gain-seo-ranking-signal-unique-data-356704",
  "/blog/google-information-gain-seo-signal-807511",
  "/blog/crawled-currently-not-indexed-fix-2026",
  "/blog/discovered-currently-not-indexed-fix-2026",
  "/blog/shared-ai-training-control-710769",
  "/blog/tamil-seo-voice-search-aeo-optimization-571659",
  "/blog/tamil-seo-voice-search-aeo-guide-5689345",
  "/news/google-ai-click-data-dashboard-955398",
  "/news/site-reputation-abuse-policy-penalty-google-585849",
  "/news/site-reputation-abuse-parasite-seo-google-suppression-5943630",
  "/news/seo-google-december-2026-core-update-eco-volatility-synthetic-reviews-696795",
  "/news/google-december-2026-core-update-preparation-638984",
  "/news/google-november-2026-core-update-forensic-ai-citation-winners-losers-3294589",
  "/news/google-november-2026-core-update-recovery-guide-757794",
]);
