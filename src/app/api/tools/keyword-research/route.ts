import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const maxDuration = 25;

type IntentType =
  | "Question (AEO)"
  | "Comparison (vs / Alt)"
  | "Commercial"
  | "How-To / Guide"
  | "Long-Tail";

interface KeywordSuggestionItem {
  keyword: string;
  intent: IntentType;
  wordCount: number;
  sourceModifier: string;
  engines: ("Google" | "YouTube" | "DuckDuckGo")[];
  suggestRank: number;
  demandSignal: "High Signal (Top Suggest)" | "Medium Signal" | "Long-Tail Niche";
  searchVolume: number | null;
  cpc: string | null;
  competition: string | null;
}

const COUNTRY_TO_DFS_LOCATION: Record<string, number> = {
  us: 2840,
  in: 2356,
  gb: 2826,
  ca: 2124,
  au: 2036,
};

function classifyIntent(kw: string): IntentType {
  const lower = kw.toLowerCase();
  if (/\b(vs|versus|alternative|alternatives|compare|comparison|or|better than)\b/i.test(lower)) {
    return "Comparison (vs / Alt)";
  }
  if (/^(how|what|why|when|where|which|who|can|does|is|are|will|should)\b|\?$/i.test(lower)) {
    return "Question (AEO)";
  }
  if (
    /\b(best|top|tool|tools|software|checker|generator|audit|price|pricing|cost|review|free|buy|service|agency)\b/i.test(
      lower
    )
  ) {
    return "Commercial";
  }
  if (/\b(guide|checklist|tutorial|example|examples|template|steps|fix|solve|optimize|setup|course)\b/i.test(lower)) {
    return "How-To / Guide";
  }
  return "Long-Tail";
}

async function fetchGoogleSuggest(query: string, hl: string, gl: string, ds = ""): Promise<string[]> {
  try {
    const dsPart = ds ? `&ds=${encodeURIComponent(ds)}` : "";
    const url = `https://suggestqueries.google.com/complete/search?client=firefox${dsPart}&hl=${encodeURIComponent(
      hl
    )}&gl=${encodeURIComponent(gl)}&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(3500),
      headers: { "User-Agent": "SEONewsroom-KeywordTool/3.0" },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.[1]) ? json[1].map((s: unknown) => String(s).trim()).filter(Boolean) : [];
  } catch {
    return [];
  }
}

async function fetchDuckDuckGoSuggest(query: string): Promise<string[]> {
  try {
    const res = await fetch(`https://duckduckgo.com/ac/?q=${encodeURIComponent(query)}`, {
      signal: AbortSignal.timeout(3500),
      headers: { "User-Agent": "SEONewsroom-KeywordTool/3.0" },
    });
    if (!res.ok) return [];
    const json = await res.json();
    if (!Array.isArray(json)) return [];
    return json.map((item: { phrase?: string }) => String(item?.phrase || "").trim()).filter(Boolean);
  } catch {
    return [];
  }
}

async function enrichWithKeywordsEverywhere(
  keywords: string[],
  country: string,
  apiKey: string
): Promise<{ ok: boolean; error: string | null; map: Map<string, { vol: number | null; cpc: string | null; comp: string | null }> }> {
  const map = new Map<string, { vol: number | null; cpc: string | null; comp: string | null }>();
  try {
    const form = new URLSearchParams();
    form.set("dataSource", "gkp");
    form.set("country", country);
    form.set("currency", country === "in" ? "inr" : "usd");
    for (const k of keywords.slice(0, 50)) {
      form.append("kw[]", k);
    }
    const res = await fetch("https://api.keywordseverywhere.com/v1/get_keyword_data", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: form.toString(),
      signal: AbortSignal.timeout(6500),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !Array.isArray(json?.data)) {
      return { ok: false, error: json?.error || `Keywords Everywhere HTTP ${res.status}`, map };
    }
    for (const row of json.data) {
      if (!row?.keyword) continue;
      const cpcVal = row?.cpc?.value != null ? `${row?.cpc?.currency || "$"}${row.cpc.value}` : null;
      const compVal = typeof row?.competition === "number" ? `${Math.round(row.competition * 100)}/100` : null;
      map.set(String(row.keyword).toLowerCase(), {
        vol: typeof row.vol === "number" ? row.vol : null,
        cpc: cpcVal,
        comp: compVal,
      });
    }
    return { ok: true, error: null, map };
  } catch {
    return { ok: false, error: "Keywords Everywhere API request failed.", map };
  }
}

async function enrichWithDataForSeo(
  keywords: string[],
  country: string,
  language: string,
  login: string,
  password: string
): Promise<{ ok: boolean; error: string | null; map: Map<string, { vol: number | null; cpc: string | null; comp: string | null }> }> {
  const map = new Map<string, { vol: number | null; cpc: string | null; comp: string | null }>();
  try {
    const auth = Buffer.from(`${login}:${password}`).toString("base64");
    const res = await fetch("https://api.dataforseo.com/v3/keywords_data/google_ads/search_volume/live", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        {
          keywords: keywords.slice(0, 50),
          location_code: COUNTRY_TO_DFS_LOCATION[country] || 2840,
          language_code: language === "ta" ? "ta" : "en",
          search_partners: false,
        },
      ]),
      signal: AbortSignal.timeout(7000),
    });
    const json = await res.json().catch(() => null);
    const results = json?.tasks?.[0]?.result;
    if (!res.ok || json?.status_code !== 20000 || !Array.isArray(results)) {
      return { ok: false, error: json?.status_message || `DataForSEO HTTP ${res.status}`, map };
    }
    for (const row of results) {
      if (!row?.keyword) continue;
      const cpcVal = typeof row.cpc === "number" ? `$${row.cpc.toFixed(2)}` : null;
      const compVal = row.competition
        ? `${row.competition}${row.competition_index != null ? ` (${row.competition_index})` : ""}`
        : null;
      map.set(String(row.keyword).toLowerCase(), {
        vol: typeof row.search_volume === "number" ? row.search_volume : null,
        cpc: cpcVal,
        comp: compVal,
      });
    }
    return { ok: true, error: null, map };
  } catch {
    return { ok: false, error: "DataForSEO Google Ads request failed.", map };
  }
}

export async function POST(req: NextRequest) {
  const start = Date.now();
  try {
    const body = await req.json();
    const rawSeed = typeof body?.keyword === "string" ? body.keyword.trim() : "";
    const country = typeof body?.country === "string" && /^[a-z]{2}$/i.test(body.country) ? body.country.toLowerCase() : "us";
    const language = typeof body?.language === "string" && /^[a-z]{2}$/i.test(body.language) ? body.language.toLowerCase() : "en";
    const includeYoutube = body?.includeYoutube !== false;
    const keKey = (typeof body?.keywordsEverywhereKey === "string" ? body.keywordsEverywhereKey : process.env.KEYWORDS_EVERYWHERE_API_KEY || "").trim();
    const dfsLogin = (typeof body?.dataForSeoLogin === "string" ? body.dataForSeoLogin : process.env.DATAFORSEO_LOGIN || "").trim();
    const dfsPass = (typeof body?.dataForSeoPassword === "string" ? body.dataForSeoPassword : process.env.DATAFORSEO_PASSWORD || "").trim();

    if (!rawSeed || rawSeed.length < 2 || rawSeed.length > 80) {
      return NextResponse.json({ error: "Please enter a seed keyword between 2 and 80 characters." }, { status: 400 });
    }

    const googleProbes: { q: string; label: string }[] = [
      { q: rawSeed, label: "Direct Seed" },
      { q: `${rawSeed} `, label: "Space Expansion" },
      { q: `how ${rawSeed}`, label: "Question: How" },
      { q: `what ${rawSeed}`, label: "Question: What" },
      { q: `why ${rawSeed}`, label: "Question: Why" },
      { q: `which ${rawSeed}`, label: "Question: Which" },
      { q: `best ${rawSeed}`, label: "Commercial: Best" },
      { q: `free ${rawSeed}`, label: "Commercial: Free" },
      { q: `${rawSeed} vs `, label: "Comparison: vs" },
      { q: `${rawSeed} alternative`, label: "Comparison: Alternative" },
      { q: `${rawSeed} tool`, label: "Commercial: Tool" },
      { q: `${rawSeed} pricing`, label: "Commercial: Pricing" },
      { q: `${rawSeed} guide`, label: "Guide / How-To" },
      { q: `${rawSeed} checklist`, label: "Checklist" },
      { q: `${rawSeed} for `, label: "Audience / For" },
      ...["a", "b", "c", "d", "e", "f", "g", "h", "i", "m", "p", "r", "s", "t", "w"].map((ch) => ({
        q: `${rawSeed} ${ch}`,
        label: `A-Z (${ch.toUpperCase()})`,
      })),
    ];

    const ytProbes = includeYoutube
      ? [
          { q: rawSeed, label: "YouTube Direct" },
          { q: `how to ${rawSeed}`, label: "YouTube Tutorial" },
        ]
      : [];

    const [googleResponses, ytResponses, ddgHits] = await Promise.all([
      Promise.all(
        googleProbes.map(async (item) => ({
          label: item.label,
          hits: await fetchGoogleSuggest(item.q, language, country, ""),
        }))
      ),
      Promise.all(
        ytProbes.map(async (item) => ({
          label: item.label,
          hits: await fetchGoogleSuggest(item.q, language, country, "yt"),
        }))
      ),
      fetchDuckDuckGoSuggest(rawSeed),
    ]);

    const kwMap = new Map<
      string,
      {
        keyword: string;
        sourceModifier: string;
        engines: Set<"Google" | "YouTube" | "DuckDuckGo">;
        bestRank: number;
      }
    >();

    const recordHit = (
      kw: string,
      engine: "Google" | "YouTube" | "DuckDuckGo",
      rankIdx: number,
      modifier: string
    ) => {
      const key = kw.toLowerCase();
      const existing = kwMap.get(key);
      const rank = rankIdx + 1;
      if (!existing) {
        kwMap.set(key, {
          keyword: kw,
          sourceModifier: modifier,
          engines: new Set([engine]),
          bestRank: rank,
        });
      } else {
        existing.engines.add(engine);
        if (rank < existing.bestRank) existing.bestRank = rank;
      }
    };

    for (const r of googleResponses) {
      r.hits.forEach((kw, idx) => recordHit(kw, "Google", idx, r.label));
    }
    for (const r of ytResponses) {
      r.hits.forEach((kw, idx) => recordHit(kw, "YouTube", idx, r.label));
    }
    ddgHits.forEach((kw, idx) => recordHit(kw, "DuckDuckGo", idx, "DuckDuckGo Direct"));

    const orderedRaw = Array.from(kwMap.values()).sort((a, b) => {
      if (b.engines.size !== a.engines.size) return b.engines.size - a.engines.size;
      if (a.bestRank !== b.bestRank) return a.bestRank - b.bestRank;
      return a.keyword.length - b.keyword.length;
    });

    // Optional Google Keyword Planner real Search Volume / CPC enrichment
    let volumeProvider: "keywords_everywhere" | "dataforseo" | "none" = "none";
    let volumeError: string | null = null;
    let volumeMap = new Map<string, { vol: number | null; cpc: string | null; comp: string | null }>();

    const topKeywordsForEnrich = orderedRaw.slice(0, 50).map((k) => k.keyword);
    if (keKey && topKeywordsForEnrich.length > 0) {
      const res = await enrichWithKeywordsEverywhere(topKeywordsForEnrich, country, keKey);
      volumeProvider = "keywords_everywhere";
      volumeError = res.error;
      volumeMap = res.map;
    } else if (dfsLogin && dfsPass && topKeywordsForEnrich.length > 0) {
      const res = await enrichWithDataForSeo(topKeywordsForEnrich, country, language, dfsLogin, dfsPass);
      volumeProvider = "dataforseo";
      volumeError = res.error;
      volumeMap = res.map;
    }

    const results: KeywordSuggestionItem[] = orderedRaw.map((entry) => {
      const volInfo = volumeMap.get(entry.keyword.toLowerCase());
      const engineCount = entry.engines.size;
      const demandSignal =
        engineCount >= 2 || entry.bestRank <= 3
          ? "High Signal (Top Suggest)"
          : entry.bestRank <= 6
          ? "Medium Signal"
          : "Long-Tail Niche";

      return {
        keyword: entry.keyword,
        intent: classifyIntent(entry.keyword),
        wordCount: entry.keyword.split(/\s+/).filter(Boolean).length,
        sourceModifier: entry.sourceModifier,
        engines: Array.from(entry.engines),
        suggestRank: entry.bestRank,
        demandSignal,
        searchVolume: volInfo?.vol ?? null,
        cpc: volInfo?.cpc ?? null,
        competition: volInfo?.comp ?? null,
      };
    });

    const intentCounts = {
      questions: results.filter((r) => r.intent === "Question (AEO)").length,
      comparisons: results.filter((r) => r.intent === "Comparison (vs / Alt)").length,
      commercial: results.filter((r) => r.intent === "Commercial").length,
      howTo: results.filter((r) => r.intent === "How-To / Guide").length,
      longTail: results.filter((r) => r.intent === "Long-Tail").length,
    };

    try {
      await db.toolUsage.create({
        data: { toolSlug: "keyword-research", executionTimeMs: Date.now() - start },
      });
    } catch {}

    return NextResponse.json({
      success: true,
      data: {
        seed: rawSeed,
        country: country.toUpperCase(),
        language,
        totalKeywords: results.length,
        intentCounts,
        volumeProvider,
        volumeError,
        results,
        latencyMs: Date.now() - start,
      },
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: (err as Error).message || "Failed to fetch live keyword data." },
      { status: 500 }
    );
  }
}
