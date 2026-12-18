import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";
import { isPrivateOrReservedHost } from "@/lib/seo-crawler";
import { db } from "@/lib/db";
import { BACKLINK_OPPORTUNITIES } from "@/lib/backlink-opportunities";

export const maxDuration = 25;

function normalizeTarget(raw: string): { targetUrl: string; domain: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const u = new URL(withProto);
    if (!["http:", "https:"].includes(u.protocol)) return null;
    if (!u.hostname || !u.hostname.includes(".")) return null;
    if (isPrivateOrReservedHost(u.hostname)) return null;
    const domain = u.hostname.toLowerCase().replace(/^www\./, "");
    return { targetUrl: u.toString(), domain };
  } catch {
    return null;
  }
}

async function fetchJsonSafe(url: string, init: RequestInit = {}, timeoutMs = 4500) {
  try {
    const res = await fetch(url, {
      ...init,
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return { ok: false as const, status: res.status, data: null };
    const data = await res.json();
    return { ok: true as const, status: res.status, data };
  } catch {
    return { ok: false as const, status: 0, data: null };
  }
}

async function getTrancoRank(domain: string) {
  const res = await fetchJsonSafe(
    `https://tranco-list.eu/api/ranks/domain/${encodeURIComponent(domain)}`,
    { headers: { "User-Agent": "SEONewsroom-AuthorityTool/1.0" }, cache: "no-store" },
    4500
  );
  if (!res.ok || !Array.isArray(res.data?.ranks) || res.data.ranks.length === 0) {
    return {
      source: "Tranco Top-1M (CrUX + Cloudflare + Umbrella + Majestic)",
      inTopMillion: false,
      latestRank: null as number | null,
      latestDate: null as string | null,
      rankDelta30d: null as number | null,
      history: [] as { date: string; rank: number }[],
    };
  }
  const ranks = res.data.ranks as { date: string; rank: number }[];
  const latest = ranks[0];
  const oldest = ranks[ranks.length - 1];
  const delta = oldest && latest ? oldest.rank - latest.rank : 0; // positive = improved (smaller rank number)
  return {
    source: "Tranco Top-1M (CrUX + Cloudflare + Umbrella + Majestic)",
    inTopMillion: true,
    latestRank: latest.rank,
    latestDate: latest.date,
    rankDelta30d: delta,
    history: ranks.slice(0, 30).reverse(),
  };
}

async function getRdapDomainAge(domain: string) {
  try {
    const tld = domain.split(".").pop()?.toLowerCase() || "";
    const bootRes = await fetch("https://data.iana.org/rdap/dns.json", { next: { revalidate: 86400 } });
    if (!bootRes.ok) return { createdDate: null, ageLabel: null, registrar: null };
    const boot = await bootRes.json();
    const services: [string[], string[]][] = Array.isArray(boot?.services) ? boot.services : [];
    const match = services.find(([tlds]) => tlds.map((t) => t.toLowerCase()).includes(tld));
    const baseRdap = match?.[1]?.[0];
    if (!baseRdap) return { createdDate: null, ageLabel: null, registrar: null };

    const rdap = await fetchJsonSafe(
      `${baseRdap.replace(/\/$/, "")}/domain/${encodeURIComponent(domain)}`,
      { headers: { Accept: "application/rdap+json, application/json", "User-Agent": "SEONewsroom-AuthorityTool/1.0" } },
      4500
    );
    if (!rdap.ok || !rdap.data) return { createdDate: null, ageLabel: null, registrar: null };

    const events: { eventAction?: string; eventDate?: string }[] = Array.isArray(rdap.data?.events)
      ? rdap.data.events
      : [];
    const createdDate = events.find((e) => e.eventAction === "registration")?.eventDate || null;
    let ageLabel: string | null = null;
    if (createdDate) {
      const createdMs = Date.parse(createdDate);
      if (!Number.isNaN(createdMs)) {
        const days = Math.max(0, Math.floor((Date.now() - createdMs) / (1000 * 60 * 60 * 24)));
        const years = Math.floor(days / 365);
        const months = Math.floor((days % 365) / 30);
        ageLabel = years > 0 ? `${years}y ${months}m` : `${months}m ${days % 30}d`;
      }
    }

    let registrar: string | null = null;
    const entities: any[] = Array.isArray(rdap.data?.entities) ? rdap.data.entities : [];
    const regEntity = entities.find((en) => Array.isArray(en.roles) && en.roles.includes("registrar"));
    if (regEntity?.vcardArray?.[1]) {
      const fn = regEntity.vcardArray[1].find((v: any) => v[0] === "fn");
      if (fn?.[3]) registrar = String(fn[3]);
    }

    return { createdDate, ageLabel, registrar };
  } catch {
    return { createdDate: null, ageLabel: null, registrar: null };
  }
}

async function getWikipediaCitations(domain: string, limit = 25) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&list=exturlusage&euquery=${encodeURIComponent(
    domain
  )}&format=json&euprop=title|url&eulimit=${limit}`;
  const res = await fetchJsonSafe(url, { headers: { "User-Agent": "SEONewsroom-AuthorityTool/1.0" } }, 4500);
  const list: { title?: string; url?: string; ns?: number }[] = Array.isArray(res.data?.query?.exturlusage)
    ? res.data.query.exturlusage
    : [];
  const hasMore = Boolean(res.data?.continue?.eucontinue);
  return {
    count: list.length,
    hasMore,
    items: list.map((item) => ({
      sourceTitle: String(item.title || "Wikipedia Page"),
      sourceUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(String(item.title || "").replace(/ /g, "_"))}`,
      targetUrl: String(item.url || ""),
      platform: "Wikipedia",
    })),
  };
}

async function getHackerNewsCitations(domain: string, limit = 15) {
  const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(
    domain
  )}&restrictSearchableAttributes=url&hitsPerPage=${limit}`;
  const res = await fetchJsonSafe(url, {}, 4000);
  const hits: any[] = Array.isArray(res.data?.hits) ? res.data.hits : [];
  const cleanHits = hits.filter((h) => {
    const u = String(h?.url || "").toLowerCase();
    return u.includes(domain.toLowerCase());
  });
  return {
    totalHits: Number(res.data?.nbHits || cleanHits.length),
    items: cleanHits.map((h) => ({
      sourceTitle: String(h.title || "Hacker News Story"),
      sourceUrl: `https://news.ycombinator.com/item?id=${h.objectID}`,
      targetUrl: String(h.url || ""),
      points: Number(h.points || 0),
      comments: Number(h.num_comments || 0),
      createdAt: String(h.created_at || ""),
      platform: "Hacker News",
    })),
  };
}

async function getStackOverflowCitations(domain: string, limit = 10) {
  const url = `https://api.stackexchange.com/2.3/search/excerpts?order=desc&sort=votes&q=${encodeURIComponent(
    domain
  )}&site=stackoverflow&pagesize=${limit}`;
  const res = await fetchJsonSafe(url, {}, 4500);
  const items: any[] = Array.isArray(res.data?.items) ? res.data.items : [];
  return items.map((q) => ({
    sourceTitle: String(q.title || `StackOverflow #${q.question_id}`),
    sourceUrl: `https://stackoverflow.com/questions/${q.question_id}`,
    targetUrl: `https://${domain}`,
    score: Number(q.score || 0),
    platform: "Stack Overflow",
  }));
}

async function getOpenPageRank(domains: string[], apiKey?: string) {
  const key = (apiKey || process.env.OPENPAGERANK_API_KEY || "").trim();
  if (!key) {
    return { configured: false as const, error: null as string | null, byDomain: {} as Record<string, any> };
  }

  // Keywords Everywhere OpenPageRank v1 endpoint (opr_live_... Bearer keys)
  if (key.startsWith("opr_")) {
    const res = await fetchJsonSafe(
      "https://openpagerank.keywordseverywhere.com/v1/domains/bulk",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ domains: domains.slice(0, 100), include_history: false }),
        cache: "no-store",
      },
      5500
    );
    const items = Array.isArray(res.data?.domains) ? res.data.domains : Array.isArray(res.data?.data) ? res.data.data : null;
    if (!res.ok || !items) {
      return {
        configured: true as const,
        error:
          res.status === 403
            ? "OpenPageRank free key IPv4 mismatch (403 address_error)."
            : res.status === 401
            ? "Invalid OpenPageRank API key."
            : "OpenPageRank v1 request failed.",
        byDomain: {} as Record<string, any>,
      };
    }
    const byDomain: Record<string, any> = {};
    for (const row of items) {
      if (row?.domain) {
        const pr = row.open_page_rank ?? row.page_rank_decimal ?? row.page_rank ?? null;
        byDomain[String(row.domain).toLowerCase()] = {
          pageRankDecimal: pr,
          pageRankInteger: pr !== null ? Math.floor(Number(pr)) : null,
          globalRank: row.rank ? Number(row.rank) : null,
          statusCode: 200,
          lastUpdated: row.as_of || null,
        };
      }
    }
    return { configured: true as const, error: null as string | null, byDomain };
  }

  // Legacy DomCop-compatible OpenPageRank endpoint
  const qs = domains.map((d) => `domains[]=${encodeURIComponent(d)}`).join("&");
  const res = await fetchJsonSafe(
    `https://openpagerank.com/api/v1.0/getPageRank?${qs}`,
    { headers: { "API-OPR": key }, cache: "no-store" },
    5000
  );
  if (!res.ok || !Array.isArray(res.data?.response)) {
    return {
      configured: true as const,
      error: res.status === 401 || res.status === 403 ? "Invalid OpenPageRank API key." : "OpenPageRank request failed.",
      byDomain: {} as Record<string, any>,
    };
  }
  const byDomain: Record<string, any> = {};
  for (const row of res.data.response) {
    if (row?.domain) {
      byDomain[String(row.domain).toLowerCase()] = {
        pageRankDecimal: row.page_rank_decimal ?? null,
        pageRankInteger: row.page_rank_integer ?? null,
        globalRank: row.rank ? Number(row.rank) : null,
        statusCode: row.status_code,
        lastUpdated: res.data?.last_updated || null,
      };
    }
  }
  return { configured: true as const, error: null as string | null, byDomain };
}

async function getMozMetrics(queries: { query: string; scope: "url" | "domain" }[], apiToken?: string) {
  const token = (apiToken || process.env.MOZ_API_TOKEN || "").trim();
  if (!token) {
    return { configured: false as const, error: null as string | null, results: [] as any[] };
  }
  try {
    const res = await fetch("https://api.moz.com/jsonrpc", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-moz-token": token,
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: "seonewsroom-da-pa",
        method: "data.site.metrics.fetch.multiple",
        params: {
          site_queries: queries,
        },
      }),
      signal: AbortSignal.timeout(6000),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok || data?.error) {
      return {
        configured: true as const,
        error: data?.error?.message || `Moz API HTTP ${res.status}`,
        results: [] as any[],
      };
    }
    const list = Array.isArray(data?.result?.results_by_site) ? data.result.results_by_site : [];
    return {
      configured: true as const,
      error: null as string | null,
      results: list.map((entry: any) => ({
        query: entry?.site_query?.query || "",
        scope: entry?.site_query?.scope || "",
        domainAuthority: entry?.site_metrics?.domain_authority ?? null,
        pageAuthority: entry?.site_metrics?.page_authority ?? null,
        spamScore: entry?.site_metrics?.spam_score ?? null,
        linkingRootDomains: entry?.site_metrics?.root_domains_to_root_domain ?? null,
        externalLinksToPage: entry?.site_metrics?.external_pages_to_page ?? null,
        lastCrawled: entry?.site_metrics?.last_crawled || null,
      })),
    };
  } catch {
    return { configured: true as const, error: "Moz API timeout or network error.", results: [] as any[] };
  }
}

async function crawlTargetTrustSignals(targetUrl: string, domain: string) {
  const t0 = Date.now();
  try {
    const res = await fetch(targetUrl, {
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; SEONewsroom-TrustAudit/1.0; +https://seonewsroom.in)",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(5500),
    });
    const ttfbMs = Date.now() - t0;
    const html = await res.text();
    const $ = cheerio.load(html.slice(0, 250000));

    const finalUrl = res.url || targetUrl;
    const isHttps = finalUrl.startsWith("https://");
    const hasHsts = Boolean(res.headers.get("strict-transport-security"));
    const hasCsp = Boolean(res.headers.get("content-security-policy"));
    const hasXfo = Boolean(res.headers.get("x-frame-options"));
    const xRobots = res.headers.get("x-robots-tag") || "";
    const metaRobots = $('meta[name="robots"]').attr("content") || "";
    const canonical = $('link[rel="canonical"]').attr("href") || null;
    const title = $("title").first().text().trim();
    const schemaCount = $('script[type="application/ld+json"]').length;

    let internalLinks = 0;
    let externalLinks = 0;
    $("a[href]").each((_, el) => {
      const href = $(el).attr("href") || "";
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      if (href.startsWith("/")) {
        internalLinks++;
      } else {
        try {
          const host = new URL(href, finalUrl).hostname.toLowerCase().replace(/^www\./, "");
          if (host === domain) internalLinks++;
          else externalLinks++;
        } catch {}
      }
    });

    const bodyText = $("body").text().replace(/\s+/g, " ").trim();
    const wordCount = bodyText ? bodyText.split(" ").length : 0;

    return {
      reachable: res.status < 400,
      httpStatus: res.status,
      finalUrl,
      ttfbMs,
      isHttps,
      hasHsts,
      securityHeaderCount: [hasHsts, hasCsp, hasXfo].filter(Boolean).length,
      canonical,
      indexable: !/noindex/i.test(`${metaRobots} ${xRobots}`),
      title: title || null,
      schemaCount,
      internalLinks,
      externalLinks,
      wordCount,
    };
  } catch {
    return {
      reachable: false,
      httpStatus: 0,
      finalUrl: targetUrl,
      ttfbMs: Date.now() - t0,
      isHttps: targetUrl.startsWith("https://"),
      hasHsts: false,
      securityHeaderCount: 0,
      canonical: null,
      indexable: false,
      title: null,
      schemaCount: 0,
      internalLinks: 0,
      externalLinks: 0,
      wordCount: 0,
    };
  }
}

async function verifyReferringPage(sourceUrl: string, targetDomain: string) {
  const norm = normalizeTarget(sourceUrl);
  if (!norm) {
    return {
      sourceUrl,
      sourceDomain: "",
      httpStatus: 0,
      status: "error" as const,
      anchorText: null as string | null,
      hrefFound: null as string | null,
      relType: null as string | null,
      pageNofollow: false,
    };
  }

  try {
    const res = await fetch(norm.targetUrl, {
      redirect: "follow",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; SEONewsroom-BacklinkVerifier/1.0; +https://seonewsroom.in)",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: AbortSignal.timeout(5000),
    });

    if (res.status === 404 || res.status === 410) {
      return {
        sourceUrl: norm.targetUrl,
        sourceDomain: norm.domain,
        httpStatus: res.status,
        status: "lost" as const,
        anchorText: null,
        hrefFound: null,
        relType: null,
        pageNofollow: false,
      };
    }

    if (res.status === 403 || res.status === 429 || res.status >= 500) {
      return {
        sourceUrl: norm.targetUrl,
        sourceDomain: norm.domain,
        httpStatus: res.status,
        status: "blocked_or_server" as const,
        anchorText: null,
        hrefFound: null,
        relType: null,
        pageNofollow: false,
      };
    }

    const html = await res.text();
    const $ = cheerio.load(html.slice(0, 400000));
    const metaRobots = $('meta[name="robots"]').attr("content") || "";
    const xRobots = res.headers.get("x-robots-tag") || "";
    const pageNofollow = /nofollow/i.test(`${metaRobots} ${xRobots}`);

    let matchedHref: string | null = null;
    let anchorText: string | null = null;
    let relAttr = "";

    $("a[href]").each((_, el) => {
      if (matchedHref) return;
      const href = $(el).attr("href") || "";
      try {
        const parsed = new URL(href, norm.targetUrl);
        const hDomain = parsed.hostname.toLowerCase().replace(/^www\./, "");
        if (hDomain === targetDomain || hDomain.endsWith(`.${targetDomain}`)) {
          matchedHref = parsed.toString();
          anchorText = $(el).text().replace(/\s+/g, " ").trim().slice(0, 120) || "[Image / Empty Anchor]";
          relAttr = ($(el).attr("rel") || "").toLowerCase();
        }
      } catch {}
    });

    if (!matchedHref) {
      return {
        sourceUrl: norm.targetUrl,
        sourceDomain: norm.domain,
        httpStatus: res.status,
        status: "link_removed" as const,
        anchorText: null,
        hrefFound: null,
        relType: null,
        pageNofollow,
      };
    }

    const flags: string[] = [];
    if (pageNofollow || /\bnofollow\b/.test(relAttr)) flags.push("nofollow");
    if (/\bugc\b/.test(relAttr)) flags.push("ugc");
    if (/\bsponsored\b/.test(relAttr)) flags.push("sponsored");
    const relType = flags.length > 0 ? flags.join(", ") : "dofollow";

    return {
      sourceUrl: norm.targetUrl,
      sourceDomain: norm.domain,
      httpStatus: res.status,
      status: "verified" as const,
      anchorText,
      hrefFound: matchedHref,
      relType,
      pageNofollow,
    };
  } catch {
    return {
      sourceUrl: norm.targetUrl,
      sourceDomain: norm.domain,
      httpStatus: 0,
      status: "error" as const,
      anchorText: null,
      hrefFound: null,
      relType: null,
      pageNofollow: false,
    };
  }
}

export async function POST(req: NextRequest) {
  const start = Date.now();
  try {
    const body = await req.json();
    const mode = body?.mode === "backlinks" ? "backlinks" : body?.mode === "opportunities" ? "opportunities" : "authority";
    const mozToken = typeof body?.mozToken === "string" ? body.mozToken.trim() : "";
    const openPageRankKey = typeof body?.openPageRankKey === "string" ? body.openPageRankKey.trim() : "";

    if (mode === "opportunities") {
      const requestedDomains: string[] = Array.isArray(body?.domains)
        ? body.domains.map((d: unknown) => String(d).trim().toLowerCase()).filter(Boolean)
        : [];
      const selectedSites =
        requestedDomains.length > 0
          ? BACKLINK_OPPORTUNITIES.filter((o) => requestedDomains.includes(o.domain)).slice(0, 12)
          : BACKLINK_OPPORTUNITIES.slice(0, 12);

      const siteDomains = selectedSites.map((s) => s.domain);
      const [oprRes, mozRes, liveStatuses] = await Promise.all([
        getOpenPageRank(siteDomains, openPageRankKey),
        getMozMetrics(
          siteDomains.map((d) => ({ query: d, scope: "domain" as const })),
          mozToken
        ),
        Promise.all(
          selectedSites.map(async (site) => {
            const [tranco, probe] = await Promise.all([
              getTrancoRank(site.domain),
              (async () => {
                try {
                  const res = await fetch(site.submitUrl, {
                    method: "GET",
                    redirect: "follow",
                    signal: AbortSignal.timeout(4000),
                    headers: {
                      "User-Agent": "Mozilla/5.0 (compatible; SEONewsroom-BacklinkVerifier/1.0; +https://seonewsroom.in)",
                      Accept: "text/html,application/xhtml+xml",
                    },
                  });
                  return {
                    httpStatus: res.status,
                    liveStatus:
                      res.status >= 200 && res.status < 400
                        ? "working"
                        : res.status === 403 || res.status === 429
                        ? "browser_active"
                        : "unreachable",
                  };
                } catch {
                  return { httpStatus: 0, liveStatus: "unreachable" };
                }
              })(),
            ]);
            return { site, tranco, probe };
          })
        ),
      ]);

      const verified = liveStatuses.map(({ site, tranco, probe }) => {
        const mozDom = mozRes.results.find((r: any) => r.query === site.domain && r.scope === "domain");
        const opr = oprRes.byDomain[site.domain] || null;
        return {
          id: site.id,
          domain: site.domain,
          httpStatus: probe.httpStatus,
          liveStatus: probe.liveStatus,
          trancoRank: tranco.inTopMillion ? tranco.latestRank : null,
          openPageRankDecimal: opr?.pageRankDecimal ?? null,
          moz: {
            domainAuthority: mozDom?.domainAuthority ?? null,
            pageAuthority: mozDom?.pageAuthority ?? null,
            spamScore: mozDom?.spamScore ?? null,
          },
        };
      });

      try {
        await db.toolUsage.create({
          data: { toolSlug: "backlink-checker", executionTimeMs: Date.now() - start },
        });
      } catch {}

      return NextResponse.json({
        success: true,
        data: {
          mode: "opportunities",
          mozConfigured: mozRes.configured,
          mozError: mozRes.error,
          openPageRankConfigured: oprRes.configured,
          openPageRankError: oprRes.error,
          results: verified,
          latencyMs: Date.now() - start,
        },
      });
    }

    if (mode === "authority") {
      const rawInputs: string[] = Array.isArray(body?.targets)
        ? body.targets.slice(0, 5).map(String)
        : [String(body?.url || "")];

      const targets = rawInputs
        .map(normalizeTarget)
        .filter((t): t is NonNullable<typeof t> => Boolean(t));

      if (targets.length === 0) {
        return NextResponse.json(
          { error: "Enter valid public domain(s) or URL(s) like https://seonewsroom.in or moz.com." },
          { status: 400 }
        );
      }

      const uniqueDomains = Array.from(new Set(targets.map((t) => t.domain)));
      const mozQueries: { query: string; scope: "url" | "domain" }[] = [];
      for (const t of targets) {
        mozQueries.push({ query: t.targetUrl, scope: "url" });
        mozQueries.push({ query: t.domain, scope: "domain" });
      }

      const [oprRes, mozRes, itemResults] = await Promise.all([
        getOpenPageRank(uniqueDomains, openPageRankKey),
        getMozMetrics(mozQueries, mozToken),
        Promise.all(
          targets.map(async (t) => {
            const [tranco, rdap, wiki, hn, trust] = await Promise.all([
              getTrancoRank(t.domain),
              getRdapDomainAge(t.domain),
              getWikipediaCitations(t.domain, 15),
              getHackerNewsCitations(t.domain, 10),
              crawlTargetTrustSignals(t.targetUrl, t.domain),
            ]);
            return { target: t, tranco, rdap, wiki, hn, trust };
          })
        ),
      ]);

      const enriched = itemResults.map((item) => {
        const opr = oprRes.byDomain[item.target.domain] || null;
        const mozUrlMetric = mozRes.results.find(
          (r: any) => r.query === item.target.targetUrl && r.scope === "url"
        );
        const mozDomMetric = mozRes.results.find(
          (r: any) => r.query === item.target.domain && r.scope === "domain"
        );

        return {
          domain: item.target.domain,
          targetUrl: item.target.targetUrl,
          moz: {
            configured: mozRes.configured,
            error: mozRes.error,
            domainAuthority: mozDomMetric?.domainAuthority ?? mozUrlMetric?.domainAuthority ?? null,
            pageAuthority: mozUrlMetric?.pageAuthority ?? mozDomMetric?.pageAuthority ?? null,
            spamScore: mozDomMetric?.spamScore ?? null,
            linkingRootDomains: mozDomMetric?.linkingRootDomains ?? null,
            externalLinksToPage: mozUrlMetric?.externalLinksToPage ?? null,
            lastCrawled: mozUrlMetric?.lastCrawled ?? null,
          },
          openPageRank: {
            configured: oprRes.configured,
            error: oprRes.error,
            scoreDecimal: opr?.pageRankDecimal ?? null,
            scoreInteger: opr?.pageRankInteger ?? null,
            globalRank: opr?.globalRank ?? null,
            lastUpdated: opr?.lastUpdated ?? null,
          },
          tranco: item.tranco,
          rdap: item.rdap,
          publicCitations: {
            wikipediaCount: item.wiki.count,
            wikipediaHasMore: item.wiki.hasMore,
            hackerNewsHits: item.hn.totalHits,
          },
          pageTrustAudit: item.trust,
        };
      });

      try {
        await db.toolUsage.create({
          data: { toolSlug: "domain-authority-checker", executionTimeMs: Date.now() - start },
        });
      } catch {}

      return NextResponse.json({
        success: true,
        data: {
          mode: "authority",
          results: enriched,
          latencyMs: Date.now() - start,
        },
      });
    }

    // Backlinks discovery & live verification mode
    const parsed = normalizeTarget(String(body?.url || ""));
    if (!parsed) {
      return NextResponse.json(
        { error: "Enter a valid public domain or URL to analyze backlinks." },
        { status: 400 }
      );
    }

    const verifyListRaw: string[] = Array.isArray(body?.verifyUrls)
      ? body.verifyUrls.map((s: unknown) => String(s).trim()).filter(Boolean).slice(0, 12)
      : [];

    const [wiki, hn, stack, oprRes, mozRes] = await Promise.all([
      getWikipediaCitations(parsed.domain, 25),
      getHackerNewsCitations(parsed.domain, 15),
      getStackOverflowCitations(parsed.domain, 10),
      getOpenPageRank([parsed.domain], openPageRankKey),
      getMozMetrics([{ query: parsed.domain, scope: "domain" }], mozToken),
    ]);

    // If user didn't pass custom verifyUrls, automatically live-verify top up to 6 discovered referring URLs
    const urlsToVerify =
      verifyListRaw.length > 0
        ? verifyListRaw
        : Array.from(
            new Set([
              ...wiki.items.slice(0, 3).map((i) => i.sourceUrl),
              ...hn.items.slice(0, 3).map((i) => i.sourceUrl),
              ...stack.slice(0, 2).map((i) => i.sourceUrl),
            ])
          ).slice(0, 8);

    const verifiedLinks = await Promise.all(
      urlsToVerify.map((src) => verifyReferringPage(src, parsed.domain))
    );

    const verifiedCount = verifiedLinks.filter((v) => v.status === "verified").length;
    const dofollowCount = verifiedLinks.filter((v) => v.status === "verified" && v.relType === "dofollow").length;
    const nofollowCount = verifiedLinks.filter((v) => v.status === "verified" && v.relType !== "dofollow").length;

    const allDiscovered = [
      ...wiki.items.map((w) => ({ ...w, metrics: "Wikipedia Citation" })),
      ...hn.items.map((h) => ({ ...h, metrics: `${h.points} pts · ${h.comments} comments` })),
      ...stack.map((s) => ({ ...s, metrics: `Score ${s.score}` })),
    ];

    try {
      await db.toolUsage.create({
        data: { toolSlug: "backlink-checker", executionTimeMs: Date.now() - start },
      });
    } catch {}

    const mozMetric = mozRes.results[0] || null;
    const oprMetric = oprRes.byDomain[parsed.domain] || null;

    return NextResponse.json({
      success: true,
      data: {
        mode: "backlinks",
        domain: parsed.domain,
        targetUrl: parsed.targetUrl,
        summary: {
          discoveredTotal: allDiscovered.length,
          wikipediaCount: wiki.count,
          wikipediaHasMore: wiki.hasMore,
          hackerNewsTotal: hn.totalHits,
          stackOverflowCount: stack.length,
          verifiedChecked: verifiedLinks.length,
          verifiedLive: verifiedCount,
          dofollowCount,
          nofollowCount,
        },
        moz: {
          configured: mozRes.configured,
          error: mozRes.error,
          domainAuthority: mozMetric?.domainAuthority ?? null,
          linkingRootDomains: mozMetric?.linkingRootDomains ?? null,
          spamScore: mozMetric?.spamScore ?? null,
        },
        openPageRank: {
          configured: oprRes.configured,
          error: oprRes.error,
          scoreDecimal: oprMetric?.pageRankDecimal ?? null,
          globalRank: oprMetric?.globalRank ?? null,
        },
        discoveredCitations: allDiscovered,
        verifiedLinks,
        latencyMs: Date.now() - start,
      },
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: (err as Error).message || "Authority & backlink check failed." },
      { status: 500 }
    );
  }
}
