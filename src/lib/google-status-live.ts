import * as cheerio from "cheerio";

export interface LiveStatusWireItem {
  id: string;
  category: string;
  dateLabel: string;
  title: string;
  summary: string;
  isActive: boolean;
  href: string;
}

export interface ActiveRadarTelemetry {
  title: string;
  service: string;
  statusLabel: string;
  dayInfo: string;
  progressPct: number;
  detailLine: string;
  isActive: boolean;
  officialUrl: string;
}

export interface LiveGoogleRadarBundle {
  wireItems: LiveStatusWireItem[];
  radar: ActiveRadarTelemetry | null;
  sourceLabel: string;
}

export interface MergedGoogleUpdateItem {
  id: string;
  name: string;
  slug: string;
  releaseDate: Date | string;
  type: string;
  status: string;
  target: string;
  impactSummary: string;
  fullAnalysis?: string | null;
  officialUrl?: string | null;
}

interface GoogleStatusIncidentRaw {
  id: string;
  service_name?: string;
  begin: string;
  end?: string;
  external_desc?: string;
  most_recent_update?: {
    when?: string;
    text?: string;
    status?: string;
  };
}

function formatShortDate(iso: string | undefined): string {
  if (!iso) return "Live";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Live";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function cleanStatusText(raw: string | undefined, maxLen = 140): string {
  if (!raw) return "Official Google Search status update logged.";
  const cleaned = raw
    .replace(/<https?:\/\/[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trim()}…`;
}

function inferUpdateType(desc: string): string {
  const lower = desc.toLowerCase();
  if (lower.includes("spam")) return "SPAM";
  if (lower.includes("review")) return "REVIEWS";
  if (lower.includes("helpful")) return "HELPFUL_CONTENT";
  if (lower.includes("discover") || lower.includes("ai")) return "AI_SEARCH";
  return "CORE";
}

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

async function fetchRawIncidents(): Promise<GoogleStatusIncidentRaw[]> {
  try {
    const res = await fetch("https://status.search.google.com/incidents.json", {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4500),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return [];
    const json = (await res.json()) as GoogleStatusIncidentRaw[];
    return Array.isArray(json) ? json : [];
  } catch {
    return [];
  }
}

/**
 * Fetches live official Search Ranking / Indexing / Crawling incidents
 * directly from https://status.search.google.com/incidents.json (cached 5 min).
 */
export async function fetchLiveGoogleSearchRadar(
  fallbackUpdates?: MergedGoogleUpdateItem[]
): Promise<LiveGoogleRadarBundle> {
  const incidents = await fetchRawIncidents();

  if (incidents.length > 0) {
    const wireItems: LiveStatusWireItem[] = incidents.slice(0, 2).map((inc) => {
      const updateStatus = inc.most_recent_update?.status || "";
      const isCompleted = Boolean(inc.end) || updateStatus === "AVAILABLE";
      return {
        id: inc.id,
        category: inc.service_name || "Search",
        dateLabel: formatShortDate(inc.most_recent_update?.when || inc.begin),
        title: inc.external_desc || "Google Search Status Notice",
        summary: cleanStatusText(inc.most_recent_update?.text, 115),
        isActive: !isCompleted,
        href: `https://status.search.google.com/incidents/${inc.id}`,
      };
    });

    const ongoing = incidents.find((inc) => !inc.end);
    const primary = ongoing || incidents[0];
    const primaryDone = Boolean(primary.end) || primary.most_recent_update?.status === "AVAILABLE";
    const beginTime = new Date(primary.begin).getTime();
    const elapsedDays = Number.isNaN(beginTime)
      ? 1
      : Math.max(1, Math.ceil((Date.now() - beginTime) / (1000 * 60 * 60 * 24)));

    const isPreannounced =
      !primaryDone &&
      (primary.most_recent_update?.text || "").toLowerCase().includes("preannounced");

    return {
      wireItems,
      radar: {
        title: primary.external_desc || "Google Search Ranking Update",
        service: `Google ${primary.service_name || "Search"}`,
        statusLabel: primaryDone
          ? "Rollout Complete"
          : isPreannounced
            ? "Scheduled Rollout"
            : "Active Rollout",
        dayInfo: primaryDone
          ? `Ended ${formatShortDate(primary.end || primary.most_recent_update?.when)}`
          : `Day ${elapsedDays}`,
        progressPct: primaryDone
          ? 100
          : isPreannounced
            ? 25
            : Math.min(92, Math.max(18, Math.round((elapsedDays / 14) * 100))),
        detailLine: "Source: status.search.google.com",
        isActive: !primaryDone,
        officialUrl: `https://status.search.google.com/incidents/${primary.id}`,
      },
      sourceLabel: "Google Status Feed",
    };
  }

  const dbUpdates = fallbackUpdates || [];
  const wireItems: LiveStatusWireItem[] = dbUpdates.slice(0, 2).map((u) => ({
    id: u.id,
    category: u.type.replace(/_/g, " "),
    dateLabel: formatShortDate(
      typeof u.releaseDate === "string" ? u.releaseDate : u.releaseDate.toISOString()
    ),
    title: u.name,
    summary: cleanStatusText(u.target, 115),
    isActive: u.status === "ROLLING_OUT",
    href: `/updates#${u.slug}`,
  }));

  const top = dbUpdates[0];
  return {
    wireItems,
    radar: top
      ? {
          title: top.name,
          service: top.type.replace(/_/g, " "),
          statusLabel: top.status === "ROLLING_OUT" ? "Rolling Out" : "Completed",
          dayInfo: formatShortDate(
            typeof top.releaseDate === "string" ? top.releaseDate : top.releaseDate.toISOString()
          ),
          progressPct: top.status === "ROLLING_OUT" ? 60 : 100,
          detailLine: `Status: ${top.status.replace(/_/g, " ")}`,
          isActive: top.status === "ROLLING_OUT",
          officialUrl: "/updates",
        }
      : null,
    sourceLabel: "Update Tracker DB",
  };
}

/**
 * Merges live official Google Search Status ranking incidents with historical DB entries,
 * preferring exact official Google dates/descriptions and deduplicating stale duplicates.
 */
export async function fetchMergedGoogleUpdates(
  dbUpdates: MergedGoogleUpdateItem[]
): Promise<MergedGoogleUpdateItem[]> {
  const incidents = await fetchRawIncidents();
  if (incidents.length === 0) {
    return dbUpdates;
  }

  const officialItems: MergedGoogleUpdateItem[] = incidents
    .filter((inc) => (inc.external_desc || "").toLowerCase().includes("update"))
    .map((inc) => {
      const title = inc.external_desc || "Google Search Update";
      const slug = toSlug(title);
      const isComplete = Boolean(inc.end) || inc.most_recent_update?.status === "AVAILABLE";
      const rawText = (inc.most_recent_update?.text || "").trim();
      const isPreannounced = !isComplete && rawText.toLowerCase().includes("preannounced");

      const status = isComplete
        ? "COMPLETED"
        : isPreannounced
          ? "ANNOUNCED"
          : "ROLLING_OUT";

      const matchedDb = dbUpdates.find((d) => {
        const dSlug = d.slug.toLowerCase();
        const words = slug.split("-").filter((w) => w.length > 2);
        return words.every((w) => dSlug.includes(w));
      });

      const endStr = inc.end ? ` (Completed ${formatShortDate(inc.end)})` : "";
      const summary = cleanStatusText(rawText, 210);

      return {
        id: `gsd-${inc.id}`,
        name: title.replace(/\b\w/g, (c) => c.toUpperCase()),
        slug,
        releaseDate: new Date(inc.begin).toISOString(),
        type: inferUpdateType(title),
        status,
        target: `${summary}${endStr}`.trim(),
        impactSummary: matchedDb?.impactSummary || summary,
        fullAnalysis: matchedDb?.fullAnalysis || null,
        officialUrl: `https://status.search.google.com/incidents/${inc.id}`,
      };
    });

  // Append only older historical DB rows not duplicated in the live 12-incident feed
  const officialNames = officialItems.map((o) => o.name.toLowerCase());
  const olderDb = dbUpdates.filter((dbItem) => {
    const dbName = dbItem.name.toLowerCase();
    const dbDate = new Date(dbItem.releaseDate).getTime();
    const oldestOfficial = officialItems.length
      ? Math.min(...officialItems.map((o) => new Date(o.releaseDate).getTime()))
      : Date.now();
    if (dbDate >= oldestOfficial) return false;
    return !officialNames.some((on) => on.includes(dbName) || dbName.includes(on));
  });

  return [...officialItems, ...olderDb].sort(
    (a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime()
  );
}

export interface LiveExternalSeoNewsItem {
  id: string;
  source: string;
  dateLabel: string;
  title: string;
  url: string;
  publishedAtMs: number;
}

const SEO_NEWS_RELEVANCE_RE =
  /\b(seo|search engine|google update|core update|spam update|search console|googlebot|crawling|indexing|sitemap|ai overview|ai overviews|ai mode|chatgpt search|perplexity|bing webmaster|search liaison|search central|serp|ranking)\b/i;

const OFF_TOPIC_NEWS_RE =
  /\b(most[- ]searched|year in search|trending searches|secures .* spot|top searched|tourist|bollywood|cricket|ipl|best seo agency|top seo company|seo agency in .* helps)\b/i;

const PR_SPAM_SOURCE_RE =
  /\b(openpr|ein presswire|issuewire|prweb|pr newswire|globenewswire|ab newswire|digital journal|menafn)\b/i;

const FOREIGN_REGION_RE =
  /\b(zurich|china|chinese|beijing|shanghai|hong kong|tokyo|japan|london|uk|britain|europe|european|eu|germany|berlin|france|paris|spain|madrid|canada|australia|sydney|usa|u\.s\.|united states|america|california|new york|texas|florida|singapore|brazil|russia|korea)\b/i;

function isForeignOnlyNewsTitle(title: string): boolean {
  if (/\b(india|indian|tamil|chennai|bengaluru|bangalore|mumbai|delhi|hyderabad)\b/i.test(title)) {
    return false;
  }
  return FOREIGN_REGION_RE.test(title);
}

async function fetchExternalNewsFeed(
  defaultSource: string,
  feedUrl: string,
  maxItems = 8,
  isGoogleNews = false
): Promise<LiveExternalSeoNewsItem[]> {
  try {
    const res = await fetch(feedUrl, {
      next: { revalidate: 900 },
      signal: AbortSignal.timeout(4000),
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; SEONewsroom-NewsWire/2.0; +https://seonewsroom.in)",
        Accept: "application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
      },
    });
    if (!res.ok) return [];
    const xml = await res.text();
    const $ = cheerio.load(xml, { xmlMode: true });
    const parsed: LiveExternalSeoNewsItem[] = [];

    $("item, entry").each((idx, el) => {
      if (parsed.length >= maxItems) return;
      let rawTitle = $(el).find("title").first().text().replace(/\s+/g, " ").trim();
      const rawLink =
        $(el).find("link").first().text().trim() ||
        $(el).find("link").first().attr("href")?.trim() ||
        "";
      const rawDate =
        $(el).find("pubDate, published, updated").first().text().trim() || "";
      const publisherSource = isGoogleNews
        ? $(el).find("source").first().text().replace(/\s+/g, " ").trim()
        : "";

      if (isGoogleNews && publisherSource && rawTitle.endsWith(` - ${publisherSource}`)) {
        rawTitle = rawTitle.slice(0, -(` - ${publisherSource}`).length).trim();
      }

      const resolvedSource = publisherSource || defaultSource;
      if (!rawTitle || !rawLink.startsWith("http")) return;
      if (PR_SPAM_SOURCE_RE.test(resolvedSource)) return;
      if (OFF_TOPIC_NEWS_RE.test(rawTitle) || isForeignOnlyNewsTitle(rawTitle) || !SEO_NEWS_RELEVANCE_RE.test(rawTitle)) return;

      const ts = rawDate ? new Date(rawDate).getTime() : 0;
      const validTs = Number.isNaN(ts) ? 0 : ts;

      parsed.push({
        id: `${defaultSource.toLowerCase().replace(/[^a-z0-9]/g, "")}-${idx}-${validTs}`,
        source: publisherSource || defaultSource,
        dateLabel: validTs > 0 ? formatShortDate(new Date(validTs).toISOString()) : "Live",
        title: rawTitle,
        url: rawLink,
        publishedAtMs: validTs,
      });
    });

    return parsed;
  } catch {
    return [];
  }
}

/**
 * Fetches the newest external SEO & Google Search headlines from Google News,
 * Search Engine Roundtable, Search Engine Journal, and Google Search Central.
 * Cached with ISR (15m) so the Hero Latest SEO News card auto-updates live.
 */
export async function fetchLiveExternalSeoNews(
  limit = 3
): Promise<LiveExternalSeoNewsItem[]> {
  const [gnewsIN, roundtable, sej, gscBlog] = await Promise.all([
    fetchExternalNewsFeed(
      "India SEO News",
      "https://news.google.com/rss/search?q=(%22SEO%22+OR+%22Search+Console%22+OR+%22Google+Business+Profile%22+OR+%22AI+Overviews%22+OR+%22Core+Update%22)+India+when:7d&hl=en-IN&gl=IN&ceid=IN:en",
      12,
      true
    ),
    fetchExternalNewsFeed(
      "Search Engine Roundtable",
      "https://www.seroundtable.com/index.rdf",
      6
    ),
    fetchExternalNewsFeed(
      "Search Engine Journal",
      "https://www.searchenginejournal.com/feed/",
      6
    ),
    fetchExternalNewsFeed(
      "Google Search Central",
      "https://feeds.feedburner.com/blogspot/amDG",
      4
    ),
  ]);

  const isIndiaItem = (item: LiveExternalSeoNewsItem) =>
    /\b(india|indian|tamil|chennai|bengaluru|mumbai|delhi|hyderabad)\b/i.test(
      `${item.source} ${item.title}`
    );

  const combined = [...gnewsIN, ...roundtable, ...sej, ...gscBlog].sort((a, b) => {
    const aIn = isIndiaItem(a) ? 1 : 0;
    const bIn = isIndiaItem(b) ? 1 : 0;
    if (aIn !== bIn) return bIn - aIn;
    return b.publishedAtMs - a.publishedAtMs;
  });

  const seenTitles = new Set<string>();
  const picked: LiveExternalSeoNewsItem[] = [];
  const sourceCounts = new Map<string, number>();

  for (const item of combined) {
    const key = item.title.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 42);
    if (!key || seenTitles.has(key)) continue;
    const countForSource = sourceCounts.get(item.source) || 0;
    if (countForSource >= 2 && combined.length > limit) continue;

    seenTitles.add(key);
    sourceCounts.set(item.source, countForSource + 1);
    picked.push(item);
    if (picked.length >= limit) break;
  }

  return picked;
}
