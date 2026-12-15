"use client";

import React, { useEffect, useState } from "react";
import {
  Search,
  Loader2,
  Download,
  Copy,
  Check,
  Sparkles,
  ExternalLink,
  KeyRound,
  TrendingUp,
} from "lucide-react";
import { KeywordAnalyticsCharts } from "./SemrushStyleCharts";

type IntentType =
  | "Question (AEO)"
  | "Comparison (vs / Alt)"
  | "Commercial"
  | "How-To / Guide"
  | "Long-Tail";

interface KeywordItem {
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

interface KeywordApiResponse {
  seed: string;
  country: string;
  language: string;
  totalKeywords: number;
  intentCounts: {
    questions: number;
    comparisons: number;
    commercial: number;
    howTo: number;
    longTail: number;
  };
  volumeProvider: "keywords_everywhere" | "dataforseo" | "none";
  volumeError: string | null;
  results: KeywordItem[];
  latencyMs: number;
}

export function KeywordResearchTool() {
  const [keyword, setKeyword] = useState("technical seo audit");
  const [country, setCountry] = useState("in");
  const [language, setLanguage] = useState("en");
  const [includeYoutube, setIncludeYoutube] = useState(true);
  const [showGkpKeys, setShowGkpKeys] = useState(false);
  const [keKey, setKeKey] = useState("");
  const [dfsLogin, setDfsLogin] = useState("");
  const [dfsPass, setDfsPass] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterIntent, setFilterIntent] = useState("ALL");
  const [searchFilter, setSearchFilter] = useState("");
  const [copied, setCopied] = useState(false);
  const [data, setData] = useState<KeywordApiResponse | null>(null);

  const runSearch = async (e?: React.FormEvent, customSeed?: string) => {
    if (e) e.preventDefault();
    const targetSeed = (customSeed ?? keyword).trim();
    if (!targetSeed || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tools/keyword-research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          keyword: targetSeed,
          country,
          language,
          includeYoutube,
          ...(keKey.trim() ? { keywordsEverywhereKey: keKey.trim() } : {}),
          ...(dfsLogin.trim() && dfsPass.trim()
            ? { dataForSeoLogin: dfsLogin.trim(), dataForSeoPassword: dfsPass.trim() }
            : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to fetch live keywords.");
      setData(json.data);
      setFilterIntent("ALL");
    } catch (err: unknown) {
      setError((err as Error).message || "Unable to fetch keyword suggestions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSearch(undefined, "technical seo audit");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = (data?.results || []).filter((item) => {
    const matchIntent = filterIntent === "ALL" ? true : item.intent === filterIntent;
    const q = searchFilter.trim().toLowerCase();
    const matchText = !q || item.keyword.toLowerCase().includes(q);
    return matchIntent && matchText;
  });

  const hasVolumeData = Boolean(
    data?.volumeProvider && data.volumeProvider !== "none" && data.results.some((r) => r.searchVolume !== null)
  );

  const copyAll = () => {
    if (!filtered.length) return;
    navigator.clipboard.writeText(filtered.map((r) => r.keyword).join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const exportCsv = () => {
    if (!filtered.length) return;
    const rows = [
      "Keyword,Search Intent,Suggest Rank,Demand Signal,Search Volume,CPC,Competition,Engines,Word Count,Query Probe",
      ...filtered.map(
        (r) =>
          `"${r.keyword.replace(/"/g, '""')}","${r.intent}",${r.suggestRank},"${r.demandSignal}",${
            r.searchVolume ?? ""
          },"${r.cpc || ""}","${r.competition || ""}","${r.engines.join(" + ")}",${r.wordCount},"${r.sourceModifier}"`
      ),
    ];
    const blob = new Blob([rows.join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `keywords-${(data?.seed || "seo").replace(/\s+/g, "-")}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
        <div>
          <h2 className="font-serif font-black text-2xl text-foreground">
            Multi-Engine Keyword Research &amp; AEO Cluster Miner
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Mine 100+ real search queries across <strong>Google Search</strong>, <strong>YouTube</strong> &amp; <strong>DuckDuckGo</strong> using A–Z alphabet, question, and comparison probes — plus optional Google Keyword Planner Volume &amp; CPC API.
          </p>
        </div>

        <form onSubmit={(e) => runSearch(e)} className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="relative md:col-span-6">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Enter seed keyword (e.g. core web vitals, shopify seo)"
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:border-accent"
                required
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:border-accent"
              >
                <option value="in">India (IN)</option>
                <option value="us">United States (US)</option>
                <option value="gb">United Kingdom (UK)</option>
                <option value="ca">Canada (CA)</option>
                <option value="au">Australia (AU)</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:border-accent"
              >
                <option value="en">English (EN)</option>
                <option value="ta">Tamil (TA)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="md:col-span-2 px-5 py-3 rounded-xl bg-accent hover:bg-accent-hover text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{loading ? "Mining..." : "Find Keywords"}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-1">
            <label className="inline-flex items-center gap-2 text-muted-foreground cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includeYoutube}
                onChange={(e) => setIncludeYoutube(e.target.checked)}
                className="rounded border-border text-accent focus:ring-accent"
              />
              <span>Include YouTube Search Suggest (Video SEO queries)</span>
            </label>

            <button
              type="button"
              onClick={() => setShowGkpKeys(!showGkpKeys)}
              className="inline-flex items-center gap-1.5 font-semibold text-muted-foreground hover:text-foreground"
            >
              <KeyRound className="w-3.5 h-3.5 text-accent" />
              {showGkpKeys
                ? "Hide Google Keyword Planner API Keys"
                : "Optional: Connect Google Keyword Planner API (Volume & CPC)"}
            </button>
          </div>

          {showGkpKeys && (
            <div className="p-4 rounded-xl bg-secondary/40 border border-border grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Keywords Everywhere Key (GKP)</label>
                <input
                  type="password"
                  value={keKey}
                  onChange={(e) => setKeKey(e.target.value)}
                  placeholder="Optional Bearer key..."
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">DataForSEO Google Ads Login</label>
                <input
                  type="text"
                  value={dfsLogin}
                  onChange={(e) => setDfsLogin(e.target.value)}
                  placeholder="Optional DataForSEO login..."
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background"
                />
              </div>
              <div>
                <label className="font-bold block mb-1">DataForSEO Password</label>
                <input
                  type="password"
                  value={dfsPass}
                  onChange={(e) => setDfsPass(e.target.value)}
                  placeholder="Optional DataForSEO password..."
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background"
                />
              </div>
            </div>
          )}
        </form>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}
      </div>

      {data && (
        <div className="space-y-4">
          {/* Intent & Discovery Telemetry Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="p-4 rounded-2xl bg-card border border-border">
              <div className="text-[11px] font-bold uppercase text-muted-foreground">Real Keywords Found</div>
              <div className="text-2xl font-black text-foreground mt-1">{data.totalKeywords}</div>
            </div>
            <div className="p-4 rounded-2xl bg-card border border-border">
              <div className="text-[11px] font-bold uppercase text-muted-foreground">AEO Questions</div>
              <div className="text-2xl font-black text-accent mt-1">{data.intentCounts.questions}</div>
            </div>
            <div className="p-4 rounded-2xl bg-card border border-border">
              <div className="text-[11px] font-bold uppercase text-muted-foreground">Commercial</div>
              <div className="text-2xl font-black text-emerald-600 mt-1">{data.intentCounts.commercial}</div>
            </div>
            <div className="p-4 rounded-2xl bg-card border border-border">
              <div className="text-[11px] font-bold uppercase text-muted-foreground">Comparisons (vs)</div>
              <div className="text-2xl font-black text-blue-600 mt-1">{data.intentCounts.comparisons}</div>
            </div>
            <div className="p-4 rounded-2xl bg-card border border-border">
              <div className="text-[11px] font-bold uppercase text-muted-foreground">How-To Guides</div>
              <div className="text-2xl font-black text-foreground mt-1">{data.intentCounts.howTo}</div>
            </div>
          </div>

          <KeywordAnalyticsCharts intentCounts={data.intentCounts} results={data.results} />

          {data.volumeError && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-foreground">
              <strong>Volume API Note:</strong> {data.volumeError}
            </div>
          )}

          {!hasVolumeData && !data.volumeError && (
            <div className="p-3.5 rounded-xl bg-secondary/50 border border-border text-xs text-muted-foreground leading-relaxed">
              <strong>Real Data Transparency:</strong> All {data.totalKeywords} keywords &amp; Suggest Ranks below come live from Google, YouTube &amp; DuckDuckGo Autocomplete (zero guessed numbers). Connect a <strong>Keywords Everywhere</strong> or <strong>DataForSEO Google Ads</strong> key above if you need paid Monthly Search Volume &amp; CPC columns, or click <strong>Trends</strong> / <strong>SERP</strong> on any row to verify live.
            </div>
          )}

          <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
            <div className="p-4 sm:p-5 border-b border-border flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    "ALL",
                    "Question (AEO)",
                    "Commercial",
                    "Comparison (vs / Alt)",
                    "How-To / Guide",
                    "Long-Tail",
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setFilterIntent(tab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      filterIntent === tab
                        ? "bg-accent text-white"
                        : "bg-muted text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {tab === "ALL" ? `All (${data.totalKeywords})` : tab}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Filter keywords..."
                  className="px-3 py-1.5 rounded-lg border border-border bg-background text-xs focus:outline-none focus:border-accent"
                />
                <button
                  type="button"
                  onClick={copyAll}
                  className="px-3 py-1.5 rounded-lg border border-border hover:bg-muted text-xs font-semibold flex items-center gap-1.5"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </button>
                <button
                  type="button"
                  onClick={exportCsv}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-muted-foreground uppercase text-[10px] tracking-wider">
                    <th className="py-3 px-4">#</th>
                    <th className="py-3 px-4">Live Keyword</th>
                    <th className="py-3 px-4">Intent Cluster</th>
                    <th className="py-3 px-4">Sources</th>
                    <th className="py-3 px-4">Suggest Rank</th>
                    {hasVolumeData && <th className="py-3 px-4">Vol / Mo</th>}
                    {hasVolumeData && <th className="py-3 px-4">CPC</th>}
                    <th className="py-3 px-4 text-right">Verify Live</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filtered.map((row, i) => (
                    <tr key={row.keyword} className="hover:bg-muted/30">
                      <td className="py-2.5 px-4 text-muted-foreground font-mono">{i + 1}</td>
                      <td className="py-2.5 px-4 font-semibold text-foreground">{row.keyword}</td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-md bg-accent/10 text-accent font-bold text-[10px]">
                          {row.intent}
                        </span>
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1">
                          {row.engines.map((eng) => (
                            <span
                              key={eng}
                              className="px-1.5 py-0.5 rounded bg-secondary text-muted-foreground text-[10px] font-semibold"
                            >
                              {eng}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 font-mono whitespace-nowrap">
                        <span
                          className={
                            row.suggestRank <= 3
                              ? "text-emerald-600 font-bold"
                              : "text-muted-foreground"
                          }
                        >
                          #{row.suggestRank}
                        </span>
                      </td>
                      {hasVolumeData && (
                        <td className="py-2.5 px-4 font-mono font-bold text-foreground">
                          {row.searchVolume !== null ? row.searchVolume.toLocaleString() : "-"}
                        </td>
                      )}
                      {hasVolumeData && (
                        <td className="py-2.5 px-4 font-mono text-muted-foreground">{row.cpc || "-"}</td>
                      )}
                      <td className="py-2.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <a
                            href={`https://trends.google.com/trends/explore?q=${encodeURIComponent(
                              row.keyword
                            )}&geo=${data.country}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Inspect in Google Trends"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground hover:text-accent"
                          >
                            <TrendingUp className="w-3 h-3" /> Trends
                          </a>
                          <a
                            href={`https://www.google.com/search?q=${encodeURIComponent(row.keyword)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Check Live Google SERP"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-accent hover:underline"
                          >
                            SERP <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
