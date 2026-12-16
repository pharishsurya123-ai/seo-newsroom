export interface ScoredKeywordOpportunity {
  keyword: string;
  wordCount: number;
  intent:
    | "Problem Fix / Troubleshooting"
    | "How-To / Implementation"
    | "Comparison / Decision"
    | "India / Tamil Search Guide"
    | "Checklist & Audit";
  isTamil: boolean;
  demandScore: number; // 0-100 multi-engine real demand proxy (or GKP volume boosted)
  kdTier: "LOW" | "MEDIUM" | "HIGH";
  kdScoreEstimate: number; // Lower = easier to rank Page 1 (e.g. 12-38 = LOW)
  opportunityScore: number; // Combined rankability + traffic potential
  searchVolume: number | null; // Exact Google Ads monthly volume when KE/DFS key is set
  enginesMatched: string[];
  stackOverflowCount: number;
  paaQuestions: string[];
  intentSummary: string;
}

const HIGH_KD_HEAD_WORDS = new Set([
  "seo",
  "google",
  "ai",
  "marketing",
  "backlinks",
  "keywords",
  "keyword research",
  "seo tools",
  "digital marketing",
  "technical seo",
  "on page seo",
  "content marketing",
  "seo news",
  "google algorithm update",
]);

function classifyDetailedIntent(
  kw: string,
  isTamil: boolean
): ScoredKeywordOpportunity["intent"] {
  const lower = kw.toLowerCase();
  if (isTamil || /\b(tamil|india|chennai|bengaluru|indian)\b/i.test(lower)) {
    return "India / Tamil Search Guide";
  }
  if (/\b(vs|versus|or|compare|difference between|alternative)\b/i.test(lower)) {
    return "Comparison / Decision";
  }
  if (/\b(fix|error|issue|not indexed|404|5xx|4xx|blocked|excluded|warning|missing|duplicate|soft 404)\b/i.test(lower)) {
    return "Problem Fix / Troubleshooting";
  }
  if (/\b(checklist|audit|template|best practices|tool)\b/i.test(lower)) {
    return "Checklist & Audit";
  }
  return "How-To / Implementation";
}

function buildIntentSummary(
  kw: string,
  intent: ScoredKeywordOpportunity["intent"],
  paa: string[]
): string {
  const qList = paa.length > 0 ? ` Common follow-up searches: ${paa.slice(0, 3).join("; ")}.` : "";
  switch (intent) {
    case "Problem Fix / Troubleshooting":
      return `Searchers searching "${kw}" hit a live Search Console or crawl error and want root-cause diagnostics, HTTP/config fixes, and GSC Validate Fix steps.${qList}`;
    case "Comparison / Decision":
      return `Searchers comparing options for "${kw}" want a clear side-by-side table, trade-offs, and a direct recommendation.${qList}`;
    case "India / Tamil Search Guide":
      return `Regional India/Tamil searchers looking for "${kw}" need practical local context, clear native/English terminology, and step-by-step execution.${qList}`;
    case "Checklist & Audit":
      return `Practitioners searching "${kw}" want an actionable verification checklist with concrete thresholds (INP < 200ms, LCP <= 2.5s) and copy-ready snippets.${qList}`;
    default:
      return `Searchers looking up "${kw}" want a fast 45-word answer followed by exact implementation steps and working code examples.${qList}`;
  }
}

async function fetchSuggestList(
  query: string,
  hl: string,
  gl: string,
  ds = ""
): Promise<string[]> {
  try {
    const dsPart = ds ? `&ds=${encodeURIComponent(ds)}` : "";
    const url = `https://suggestqueries.google.com/complete/search?client=firefox${dsPart}&hl=${encodeURIComponent(
      hl
    )}&gl=${encodeURIComponent(gl)}&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      signal: AbortSignal.timeout(3500),
      headers: { "User-Agent": "SEONewsroom-OpportunityMiner/1.0" },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.[1])
      ? json[1].map((s: unknown) => String(s).trim()).filter(Boolean)
      : [];
  } catch {
    return [];
  }
}

async function fetchDdgSuggestList(query: string): Promise<string[]> {
  try {
    const res = await fetch(`https://duckduckgo.com/ac/?q=${encodeURIComponent(query)}`, {
      signal: AbortSignal.timeout(3000),
      headers: { "User-Agent": "SEONewsroom-OpportunityMiner/1.0" },
    });
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json)
      ? json.map((item: { phrase?: string }) => String(item?.phrase || "").trim()).filter(Boolean)
      : [];
  } catch {
    return [];
  }
}

async function fetchStackOverflowDemandCount(query: string): Promise<number> {
  try {
    const url = `https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&site=stackoverflow&pagesize=5&q=${encodeURIComponent(
      query
    )}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(3500) });
    if (!res.ok) return 0;
    const json = await res.json();
    return Array.isArray(json?.items) ? json.items.length : 0;
  } catch {
    return 0;
  }
}

async function fetchOptionalGkpMetrics(
  keywords: string[]
): Promise<Map<string, { vol: number | null; compIndex: number | null }>> {
  const map = new Map<string, { vol: number | null; compIndex: number | null }>();
  const keKey = (process.env.KEYWORDS_EVERYWHERE_API_KEY || "").trim();
  const dfsLogin = (process.env.DATAFORSEO_LOGIN || "").trim();
  const dfsPass = (process.env.DATAFORSEO_PASSWORD || "").trim();

  if (keKey) {
    try {
      const form = new URLSearchParams();
      form.set("dataSource", "gkp");
      form.set("country", "in");
      form.set("currency", "inr");
      for (const k of keywords.slice(0, 30)) form.append("kw[]", k);
      const res = await fetch("https://api.keywordseverywhere.com/v1/get_keyword_data", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${keKey}`,
          Accept: "application/json",
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: form.toString(),
        signal: AbortSignal.timeout(5500),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && Array.isArray(json?.data)) {
        for (const row of json.data) {
          if (!row?.keyword) continue;
          map.set(String(row.keyword).toLowerCase(), {
            vol: typeof row.vol === "number" ? row.vol : null,
            compIndex: typeof row.competition === "number" ? Math.round(row.competition * 100) : null,
          });
        }
        return map;
      }
    } catch {}
  }

  if (dfsLogin && dfsPass) {
    try {
      const auth = Buffer.from(`${dfsLogin}:${dfsPass}`).toString("base64");
      const res = await fetch(
        "https://api.dataforseo.com/v3/keywords_data/google_ads/search_volume/live",
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify([
            {
              keywords: keywords.slice(0, 30),
              location_code: 2356, // India
              language_code: "en",
            },
          ]),
          signal: AbortSignal.timeout(6000),
        }
      );
      const json = await res.json().catch(() => null);
      const results = json?.tasks?.[0]?.result;
      if (res.ok && json?.status_code === 20000 && Array.isArray(results)) {
        for (const row of results) {
          if (!row?.keyword) continue;
          map.set(String(row.keyword).toLowerCase(), {
            vol: typeof row.search_volume === "number" ? row.search_volume : null,
            compIndex: typeof row.competition_index === "number" ? row.competition_index : null,
          });
        }
      }
    } catch {}
  }

  return map;
}

function overlapsPublished(candidate: string, existingTitles: string[]): boolean {
  const tokens = candidate
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 3);
  if (tokens.length === 0) return false;
  return existingTitles.some((t) => {
    const tl = t.toLowerCase();
    const hits = tokens.filter((w) => tl.includes(w)).length;
    return hits >= Math.min(3, tokens.length);
  });
}

/**
 * Mines, scores, and filters real Google/YouTube/DDG Autocomplete queries for
 * verified Search Demand + Low Keyword Difficulty + Explicit User Search Intent & PAA.
 */
export async function discoverLowKdOpportunities(params: {
  seeds: { seed: string; hl: string; gl: string }[];
  existingTitles: string[];
  topN?: number;
}): Promise<ScoredKeywordOpportunity[]> {
  const { seeds, existingTitles, topN = 8 } = params;

  const candidateMap = new Map<
    string,
    {
      keyword: string;
      isTamil: boolean;
      engines: Set<string>;
      bestRank: number;
    }
  >();

  // 1. Multi-engine live suggestion harvest (Google + YouTube + DuckDuckGo)
  await Promise.all(
    seeds.map(async (s) => {
      const [gList, ytList, ddgList] = await Promise.all([
        fetchSuggestList(s.seed, s.hl, s.gl, ""),
        fetchSuggestList(s.seed, s.hl, s.gl, "yt"),
        fetchDdgSuggestList(s.seed.trim()),
      ]);

      const register = (list: string[], engineName: string) => {
        list.forEach((raw, idx) => {
          const clean = raw.replace(/\s+/g, " ").trim();
          const lower = clean.toLowerCase();
          const wc = clean.split(/\s+/).length;
          // Enforce real multi-word long-tail keywords (3-9 words), exclude tiny or mega-head terms
          if (wc < 3 || wc > 9 || HIGH_KD_HEAD_WORDS.has(lower)) return;
          if (overlapsPublished(clean, existingTitles)) return;

          const prev = candidateMap.get(lower);
          if (prev) {
            prev.engines.add(engineName);
            prev.bestRank = Math.min(prev.bestRank, idx + 1);
          } else {
            candidateMap.set(lower, {
              keyword: clean,
              isTamil: s.hl === "ta" || /[\u0B80-\u0BFF]/.test(clean) || /\btamil\b/i.test(clean),
              engines: new Set([engineName]),
              bestRank: idx + 1,
            });
          }
        });
      };

      register(gList, "Google");
      register(ytList, "YouTube");
      register(ddgList, "DuckDuckGo");
    })
  );

  // Rank initial pool by multi-engine presence + long-tail specificity
  const prelim = Array.from(candidateMap.values())
    .map((item) => {
      const wc = item.keyword.split(/\s+/).length;
      const engineBoost = item.engines.size * 22;
      const rankBoost = Math.max(0, 12 - item.bestRank) * 3;
      const longTailSweetSpot = wc >= 4 && wc <= 7 ? 20 : 8;
      return { ...item, wc, prelimScore: engineBoost + rankBoost + longTailSweetSpot };
    })
    .sort((a, b) => b.prelimScore - a.prelimScore)
    .slice(0, 12);

  if (prelim.length === 0) return [];

  // 2. Optional exact Google Keyword Planner metrics + StackOverflow demand + PAA extraction
  const gkpMap = await fetchOptionalGkpMetrics(prelim.map((p) => p.keyword));

  const enriched: ScoredKeywordOpportunity[] = await Promise.all(
    prelim.slice(0, 8).map(async (item) => {
      const gkp = gkpMap.get(item.keyword.toLowerCase());
      const [soCount, howPaa, fixPaa] = await Promise.all([
        item.isTamil ? Promise.resolve(0) : fetchStackOverflowDemandCount(item.keyword),
        fetchSuggestList(`how ${item.keyword}`, item.isTamil ? "ta" : "en", "in"),
        fetchSuggestList(`why ${item.keyword}`, item.isTamil ? "ta" : "en", "in"),
      ]);

      const paaQuestions = Array.from(
        new Set(
          [...howPaa, ...fixPaa]
            .map((q) => q.trim())
            .filter((q) => q.length > 10 && q.toLowerCase() !== item.keyword.toLowerCase())
        )
      ).slice(0, 4);

      // Compute transparent real-signal Demand Score (0-100)
      let demandScore = Math.min(
        95,
        item.engines.size * 24 + Math.max(0, 10 - item.bestRank) * 4 + (soCount > 0 ? 12 : 0)
      );
      if (gkp?.vol != null) {
        if (gkp.vol >= 500) demandScore = Math.max(demandScore, 90);
        else if (gkp.vol >= 100) demandScore = Math.max(demandScore, 75);
        else if (gkp.vol >= 20) demandScore = Math.max(demandScore, 55);
        else demandScore = Math.min(demandScore, 35);
      }

      // Compute realistic Difficulty Estimate (lower = easier Page-1 chance)
      const isSpecificLongTail = item.wc >= 4;
      const hasBlueOceanModifier = /\b(fix|error|nextjs|tamil|india|in tamil|how to|why|4xx|5xx|soft 404|canonical|robots\.txt|schema)\b/i.test(
        item.keyword
      );
      let kdEst = isSpecificLongTail ? 34 : 56;
      if (hasBlueOceanModifier) kdEst -= 10;
      if (item.wc >= 5) kdEst -= 6;
      if (item.isTamil) kdEst -= 8;
      if (gkp?.compIndex != null) {
        kdEst = Math.round((kdEst + gkp.compIndex) / 2);
      }
      kdEst = Math.max(10, Math.min(85, kdEst));

      const kdTier: ScoredKeywordOpportunity["kdTier"] =
        kdEst <= 36 ? "LOW" : kdEst <= 58 ? "MEDIUM" : "HIGH";

      const intent = classifyDetailedIntent(item.keyword, item.isTamil);
      const intentSummary = buildIntentSummary(item.keyword, intent, paaQuestions);
      const opportunityScore = Math.round(demandScore * 0.6 + (100 - kdEst) * 0.4);

      return {
        keyword: item.keyword,
        wordCount: item.wc,
        intent,
        isTamil: item.isTamil,
        demandScore,
        kdTier,
        kdScoreEstimate: kdEst,
        opportunityScore,
        searchVolume: gkp?.vol ?? null,
        enginesMatched: Array.from(item.engines),
        stackOverflowCount: soCount,
        paaQuestions,
        intentSummary,
      };
    })
  );

  // Filter out HIGH KD keywords unless pool is empty, prioritize LOW KD + high opportunityScore
  const lowOrMed = enriched.filter((e) => e.kdTier !== "HIGH");
  const finalPool = lowOrMed.length > 0 ? lowOrMed : enriched;

  return finalPool.sort((a, b) => b.opportunityScore - a.opportunityScore).slice(0, topN);
}
