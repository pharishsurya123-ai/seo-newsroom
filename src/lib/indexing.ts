import crypto from "crypto";
import { revalidatePath } from "next/cache";
import { db } from "./db";
import { getBaseUrl } from "./utils";
import { TOOLS_CATALOG } from "./tools-catalog";

export interface SiteUrlItem {
  url: string;
  path: string;
  type: "STATIC" | "BLOG" | "NEWS" | "TOOL" | "CATEGORY" | "TAG" | "AUTHOR" | "FEED";
  priority: number;
  lastModified: Date;
  gscInspectUrl: string;
}

export async function getAllSiteUrls(): Promise<SiteUrlItem[]> {
  const baseUrl = getBaseUrl();

  const makeGscInspectUrl = (fullUrl: string) =>
    `https://search.google.com/search-console/inspect?resource_id=${encodeURIComponent(
      baseUrl + "/"
    )}&id=${encodeURIComponent(fullUrl)}`;

  const staticDefinitions: { path: string; type: SiteUrlItem["type"]; priority: number }[] = [
    { path: "/", type: "STATIC", priority: 1.0 },
    { path: "/audit", type: "TOOL", priority: 0.95 },
    { path: "/news", type: "STATIC", priority: 0.9 },
    { path: "/blog", type: "STATIC", priority: 0.9 },
    { path: "/updates", type: "STATIC", priority: 0.85 },
    { path: "/tamil", type: "STATIC", priority: 0.85 },
    { path: "/tools", type: "TOOL", priority: 0.9 },
    ...TOOLS_CATALOG.map((t) => ({
      path: `/tools/${t.slug}`,
      type: "TOOL" as const,
      priority: 0.85,
    })),
    { path: "/about", type: "STATIC", priority: 0.6 },
    { path: "/contact", type: "STATIC", priority: 0.6 },
    { path: "/write-for-us", type: "STATIC", priority: 0.6 },
    { path: "/privacy", type: "STATIC", priority: 0.5 },
    { path: "/terms", type: "STATIC", priority: 0.5 },
    { path: "/sitemap.xml", type: "FEED", priority: 0.9 },
    { path: "/news-sitemap.xml", type: "FEED", priority: 0.9 },
    { path: "/feed.xml", type: "FEED", priority: 0.9 },
    { path: "/llms.txt", type: "FEED", priority: 0.8 },
    { path: "/robots.txt", type: "FEED", priority: 0.8 },
  ];

  const now = new Date();
  const staticItems: SiteUrlItem[] = staticDefinitions.map((d) => {
    const fullUrl = `${baseUrl}${d.path === "/" ? "" : d.path}`;
    return {
      url: fullUrl || `${baseUrl}/`,
      path: d.path,
      type: d.type,
      priority: d.priority,
      lastModified: now,
      gscInspectUrl: makeGscInspectUrl(fullUrl || `${baseUrl}/`),
    };
  });

  let postItems: SiteUrlItem[] = [];
  try {
    const posts = await db.post.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, type: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    });
    postItems = posts.map((p) => {
      const pPath = `/${p.type === "BLOG" ? "blog" : "news"}/${p.slug}`;
      const fullUrl = `${baseUrl}${pPath}`;
      return {
        url: fullUrl,
        path: pPath,
        type: p.type === "BLOG" ? "BLOG" : "NEWS",
        priority: 0.9,
        lastModified: p.updatedAt,
        gscInspectUrl: makeGscInspectUrl(fullUrl),
      };
    });
  } catch (e) {
    console.warn("Could not query posts for indexing inventory:", e);
  }

  let categoryItems: SiteUrlItem[] = [];
  try {
    const cats = await db.category.findMany({ select: { slug: true, updatedAt: true } });
    categoryItems = cats.map((c) => {
      const cPath = `/category/${c.slug}`;
      const fullUrl = `${baseUrl}${cPath}`;
      return {
        url: fullUrl,
        path: cPath,
        type: "CATEGORY",
        priority: 0.8,
        lastModified: c.updatedAt,
        gscInspectUrl: makeGscInspectUrl(fullUrl),
      };
    });
  } catch {}

  let tagItems: SiteUrlItem[] = [];
  try {
    const tags = await db.tag.findMany({
      select: {
        slug: true,
        updatedAt: true,
        _count: {
          select: {
            posts: {
              where: { post: { status: "PUBLISHED" } },
            },
          },
        },
      },
    });
    tagItems = tags
      .filter((t) => t._count.posts >= 2)
      .map((t) => {
        const tPath = `/tag/${t.slug}`;
        const fullUrl = `${baseUrl}${tPath}`;
        return {
          url: fullUrl,
          path: tPath,
          type: "TAG",
          priority: 0.7,
          lastModified: t.updatedAt,
          gscInspectUrl: makeGscInspectUrl(fullUrl),
        };
      });
  } catch {}

  let authorItems: SiteUrlItem[] = [];
  try {
    const authors = await db.user.findMany({
      where: { posts: { some: { status: "PUBLISHED" } } },
      select: { id: true, updatedAt: true },
    });
    authorItems = authors.map((a) => {
      const aPath = `/authors/${a.id}`;
      const fullUrl = `${baseUrl}${aPath}`;
      return {
        url: fullUrl,
        path: aPath,
        type: "AUTHOR",
        priority: 0.6,
        lastModified: a.updatedAt,
        gscInspectUrl: makeGscInspectUrl(fullUrl),
      };
    });
  } catch {}

  return [...staticItems, ...postItems, ...categoryItems, ...tagItems, ...authorItems];
}

export function isGoogleIndexingConfigured(): boolean {
  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
    try {
      const parsed = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
      if (parsed.client_email && parsed.private_key) return true;
    } catch {
      return false;
    }
  }
  return Boolean(process.env.GOOGLE_CLIENT_EMAIL && process.env.GOOGLE_PRIVATE_KEY);
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/**
 * Generates an OAuth2 Access Token from a Google Cloud Service Account JSON
 * (when GOOGLE_SERVICE_ACCOUNT_JSON or GOOGLE_CLIENT_EMAIL + GOOGLE_PRIVATE_KEY is set).
 */
async function getGoogleIndexingAccessToken(): Promise<string | null> {
  let clientEmail = process.env.GOOGLE_CLIENT_EMAIL || "";
  let privateKey = (process.env.GOOGLE_PRIVATE_KEY || "").replace(/\\n/g, "\n");

  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON) {
    try {
      const parsed = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
      clientEmail = parsed.client_email || clientEmail;
      privateKey = (parsed.private_key || privateKey).replace(/\\n/g, "\n");
    } catch {
      return null;
    }
  }

  if (!clientEmail || !privateKey) return null;

  try {
    const now = Math.floor(Date.now() / 1000);
    const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
    const payload = base64UrlEncode(
      JSON.stringify({
        iss: clientEmail,
        scope: "https://www.googleapis.com/auth/indexing",
        aud: "https://oauth2.googleapis.com/token",
        exp: now + 3600,
        iat: now,
      })
    );

    const sign = crypto.createSign("RSA-SHA256");
    sign.update(`${header}.${payload}`);
    sign.end();
    const signature = base64UrlEncode(sign.sign(privateKey));
    const jwt = `${header}.${payload}.${signature}`;

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${encodeURIComponent(jwt)}`,
    });

    if (!tokenRes.ok) return null;
    const data = await tokenRes.json();
    return data.access_token || null;
  } catch {
    return null;
  }
}

/**
 * Submits URLs directly to Google Indexing API v3 if Service Account credentials exist.
 */
export async function submitUrlsToGoogleIndexingApi(urls: string[]): Promise<{
  configured: boolean;
  submitted: number;
  failed: number;
  lastError?: string;
  message: string;
}> {
  const token = await getGoogleIndexingAccessToken();
  if (!token) {
    return {
      configured: false,
      submitted: 0,
      failed: 0,
      message:
        "Google Indexing API credentials not configured in Vercel Env (GOOGLE_SERVICE_ACCOUNT_JSON). Currently indexing via Sitemaps + WebSub Hub + IndexNow.",
    };
  }

  // Only submit indexable HTML page URLs (skip XML/TXT feed files, cap at 200 daily quota)
  const pageUrls = urls
    .filter((u) => !u.endsWith(".xml") && !u.endsWith(".txt"))
    .slice(0, 200);

  let submitted = 0;
  let failed = 0;
  let lastError = "";

  // Process in concurrent chunks of 10 so full-site dispatch completes well within serverless timeout
  for (let i = 0; i < pageUrls.length; i += 10) {
    const chunk = pageUrls.slice(i, i + 10);
    await Promise.all(
      chunk.map(async (url) => {
        try {
          const res = await fetch("https://indexing.googleapis.com/v3/urlNotifications:publish", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ url, type: "URL_UPDATED" }),
          });
          if (res.ok) {
            submitted++;
          } else {
            failed++;
            if (!lastError) {
              const txt = await res.text().catch(() => "");
              lastError = `HTTP ${res.status}: ${txt.slice(0, 120)}`;
            }
          }
        } catch (err: any) {
          failed++;
          if (!lastError) lastError = err?.message || "Network error";
        }
      })
    );
  }

  return {
    configured: true,
    submitted,
    failed,
    ...(lastError ? { lastError } : {}),
    message: `Google Indexing API v3: submitted ${submitted} URLs (${failed} failed).${
      lastError ? ` Error detail: ${lastError}` : ""
    }`,
  };
}

/**
 * Pings Google WebSub (PubSubHubbub) Hub for instant RSS discovery.
 */
export async function pingSearchEngines(): Promise<{
  webSubPing: boolean;
  googlePing: boolean;
  bingPing: boolean;
  timestamp: string;
}> {
  const baseUrl = getBaseUrl();
  const sitemapUrl = `${baseUrl}/sitemap.xml`;
  const feedUrl = `${baseUrl}/feed.xml`;

  let webSubPing = false;
  let bingPing = false;

  try {
    const res = await fetch("https://pubsubhubbub.appspot.com/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `hub.mode=publish&hub.url=${encodeURIComponent(feedUrl)}`,
    });
    webSubPing = res.ok || res.status === 204 || res.status === 200;
  } catch {}

  try {
    const res = await fetch(`https://www.bing.com/ping?sitemap=${encodeURIComponent(sitemapUrl)}`);
    bingPing = res.ok;
  } catch {}

  return {
    webSubPing,
    googlePing: webSubPing, // Google retired /ping?sitemap= (returns 404); WebSub hub covers Google RSS push
    bingPing,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Revalidates Next.js ISR routes/feeds and awaits indexing notification across WebSub, IndexNow & Google Indexing API.
 */
export async function revalidateAndIndexPosts(
  posts: Array<{ slug: string; type: string; categorySlug?: string | null }>
): Promise<void> {
  if (!posts || posts.length === 0) return;

  const baseUrl = getBaseUrl();
  try {
    revalidatePath("/");
    revalidatePath("/news");
    revalidatePath("/blog");
    revalidatePath("/tamil");
    revalidatePath("/updates");
    revalidatePath("/sitemap.xml");
    revalidatePath("/news-sitemap.xml");
    revalidatePath("/feed.xml");
    revalidatePath("/llms.txt");

    const seenCats = new Set<string>();
    for (const p of posts) {
      if (p.categorySlug && !seenCats.has(p.categorySlug)) {
        seenCats.add(p.categorySlug);
        revalidatePath(`/category/${p.categorySlug}`);
      }
      revalidatePath(`/${p.type === "BLOG" ? "blog" : "news"}/${p.slug}`);
    }
  } catch (err) {
    console.warn("Revalidation notice:", err);
  }

  const hubUrls = new Set<string>([`${baseUrl}/`]);
  for (const p of posts) {
    hubUrls.add(`${baseUrl}/${p.type === "BLOG" ? "blog" : "news"}/${p.slug}`);
    hubUrls.add(`${baseUrl}/${p.type === "BLOG" ? "blog" : "news"}`);
    if (p.categorySlug) {
      hubUrls.add(`${baseUrl}/category/${p.categorySlug}`);
    }
  }
  const liveUrls = Array.from(hubUrls);

  await Promise.race([
    submitUrlsToIndexNow(liveUrls).catch((err) =>
      console.warn("Auto-index dispatch warning:", err)
    ),
    new Promise((r) => setTimeout(r, 6000)),
  ]);
}

/**
 * Revalidates non-post pages (updates, categories, tools, settings) and dispatches them to GSC Indexing API + IndexNow.
 */
export async function revalidateAndIndexPaths(paths: string[]): Promise<void> {
  if (!paths || paths.length === 0) return;

  const baseUrl = getBaseUrl();
  const normalizedPaths = Array.from(
    new Set(paths.map((p) => (p.startsWith("/") ? p : `/${p}`)))
  );

  try {
    revalidatePath("/sitemap.xml");
    revalidatePath("/news-sitemap.xml");
    revalidatePath("/feed.xml");
    revalidatePath("/llms.txt");
    for (const p of normalizedPaths) {
      revalidatePath(p);
    }
  } catch (err) {
    console.warn("Path revalidation notice:", err);
  }

  const fullUrls = normalizedPaths.map((p) => (p === "/" ? `${baseUrl}/` : `${baseUrl}${p}`));
  await Promise.race([
    submitUrlsToIndexNow(fullUrls).catch((err) =>
      console.warn("Auto-index path dispatch warning:", err)
    ),
    new Promise((r) => setTimeout(r, 6000)),
  ]);
}

/**
 * Automatically finds any posts modified/optimized in the last `sinceHours` hours plus core hub pages
 * and submits them to Google Indexing API v3 + IndexNow + WebSub Hub.
 */
export async function autoIndexRecentlyUpdatedPages(sinceHours = 48, maxUrls = 60): Promise<{
  submittedCount: number;
  googleSubmitted: number;
}> {
  const baseUrl = getBaseUrl();
  const cutoff = new Date(Date.now() - sinceHours * 60 * 60 * 1000);

  const coreUrls = [
    `${baseUrl}/`,
    `${baseUrl}/news`,
    `${baseUrl}/blog`,
    `${baseUrl}/updates`,
    `${baseUrl}/audit`,
    `${baseUrl}/tamil`,
    `${baseUrl}/tools`,
  ];

  let recentPostUrls: string[] = [];
  try {
    const recent = await db.post.findMany({
      where: {
        status: "PUBLISHED",
        updatedAt: { gte: cutoff },
      },
      select: { slug: true, type: true },
      orderBy: { updatedAt: "desc" },
      take: maxUrls,
    });
    recentPostUrls = recent.map((p) => `${baseUrl}/${p.type === "BLOG" ? "blog" : "news"}/${p.slug}`);
  } catch {}

  const allTargetUrls = Array.from(new Set([...coreUrls, ...recentPostUrls])).slice(0, maxUrls);
  const res = await submitUrlsToIndexNow(allTargetUrls);
  return {
    submittedCount: res.submittedCount,
    googleSubmitted: res.googleApi.submitted,
  };
}

/**
 * Dispatches newly published or optimized URLs across IndexNow, RSS WebSub Hub, and Google Indexing API (if configured).
 */
export async function submitUrlsToIndexNow(urls: string[]): Promise<{
  success: boolean;
  submittedCount: number;
  indexNowStatus: number;
  webSubPing: boolean;
  googleApi: { configured: boolean; submitted: number; failed: number; message: string };
  message: string;
}> {
  const baseUrl = getBaseUrl();
  const host = baseUrl.replace(/^https?:\/\//, "");
  const key = "e91efeb8435d1769e64bc8cc85a992e5";

  let indexNowStatus = 0;
  let indexNowOk = false;

  try {
    const res = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host,
        key,
        keyLocation: `${baseUrl}/${key}.txt`,
        urlList: urls.slice(0, 1000),
      }),
    });
    indexNowStatus = res.status;
    indexNowOk = res.ok || res.status === 200 || res.status === 202;
  } catch {}

  const [pingRes, googleApi] = await Promise.all([
    pingSearchEngines(),
    submitUrlsToGoogleIndexingApi(urls),
  ]);

  return {
    success: indexNowOk || pingRes.webSubPing || googleApi.submitted > 0,
    submittedCount: urls.length,
    indexNowStatus,
    webSubPing: pingRes.webSubPing,
    googleApi,
    message: `Dispatched ${urls.length} URL(s) — IndexNow HTTP ${indexNowStatus || "queued"}, WebSub RSS Hub: ${
      pingRes.webSubPing ? "OK" : "queued"
    }. ${googleApi.message}`,
  };
}
