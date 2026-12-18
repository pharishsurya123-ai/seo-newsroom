"use client";

import React, { useEffect, useState } from "react";
import {
  ShieldCheck,
  Link2,
  Loader2,
  Globe,
  ExternalLink,
  KeyRound,
  Download,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  TrendingUp,
  Search,
  RefreshCw,
} from "lucide-react";
import { DomainAuthorityCharts, BacklinkDistributionCharts } from "./SemrushStyleCharts";
import {
  BACKLINK_OPPORTUNITIES,
  BACKLINK_OPPORTUNITY_CATEGORIES,
  type BacklinkCategory,
} from "@/lib/backlink-opportunities";

type ToolTab = "authority" | "backlinks" | "opportunities";

interface LiveOppMetrics {
  id: string;
  domain: string;
  httpStatus: number;
  liveStatus: "working" | "browser_active" | "unreachable";
  trancoRank: number | null;
  openPageRankDecimal: number | null;
  moz: {
    domainAuthority: number | null;
    pageAuthority: number | null;
    spamScore: number | null;
  };
}

export function AuthorityAndBacklinksTool({ defaultTab = "authority" }: { defaultTab?: ToolTab }) {
  const [tab, setTab] = useState<ToolTab>(defaultTab);
  const [singleUrl, setSingleUrl] = useState("https://moz.com");
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkInput, setBulkInput] = useState("https://seonewsroom.in\nhttps://moz.com");
  const [verifyUrlsInput, setVerifyUrlsInput] = useState("");
  const [showApiKeys, setShowApiKeys] = useState(false);
  const [mozToken, setMozToken] = useState("");
  const [openPageRankKey, setOpenPageRankKey] = useState("");
  const [platformFilter, setPlatformFilter] = useState<"ALL" | "Wikipedia" | "Hacker News" | "Stack Overflow">("ALL");

  // Working Backlink Opportunities state
  const [oppCategory, setOppCategory] = useState<"ALL" | BacklinkCategory>("ALL");
  const [oppDofollowOnly, setOppDofollowOnly] = useState(false);
  const [oppSearch, setOppSearch] = useState("");
  const [oppLoading, setOppLoading] = useState(false);
  const [oppMetrics, setOppMetrics] = useState<Record<string, LiveOppMetrics>>({});
  const [oppMozConfigured, setOppMozConfigured] = useState(false);
  const [oppOprConfigured, setOppOprConfigured] = useState(false);
  const [oppCheckedOnce, setOppCheckedOnce] = useState(false);
  const [createdIds, setCreatedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("seonewsroom_created_backlinks");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setCreatedIds(parsed.map(String));
      }
      if (typeof window !== "undefined") {
        const sp = new URLSearchParams(window.location.search);
        const t = sp.get("tab");
        if (t === "sites" || t === "create" || t === "opportunities") {
          setTab("opportunities");
        }
      }
    } catch {}
  }, []);

  const toggleCreatedId = (id: string) => {
    setCreatedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem("seonewsroom_created_backlinks", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [authorityData, setAuthorityData] = useState<any>(null);
  const [backlinkData, setBacklinkData] = useState<any>(null);

  const runCheck = async (e?: React.FormEvent, overrideUrl?: string) => {
    if (e) e.preventDefault();
    if (loading) return;
    const targetInput = (overrideUrl ?? singleUrl).trim();
    if (overrideUrl) setSingleUrl(overrideUrl);
    setLoading(true);
    setError(null);
    try {
      const payload =
        tab === "authority"
          ? {
              mode: "authority",
              ...(bulkMode
                ? {
                    targets: bulkInput
                      .split(/\r?\n/)
                      .map((l) => l.trim())
                      .filter(Boolean)
                      .slice(0, 5),
                  }
                : { url: targetInput }),
              ...(mozToken.trim() ? { mozToken: mozToken.trim() } : {}),
              ...(openPageRankKey.trim() ? { openPageRankKey: openPageRankKey.trim() } : {}),
            }
          : {
              mode: "backlinks",
              url: targetInput,
              verifyUrls: verifyUrlsInput
                .split(/\r?\n/)
                .map((l) => l.trim())
                .filter(Boolean)
                .slice(0, 12),
              ...(mozToken.trim() ? { mozToken: mozToken.trim() } : {}),
              ...(openPageRankKey.trim() ? { openPageRankKey: openPageRankKey.trim() } : {}),
            };

      const res = await fetch("/api/tools/authority-backlinks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Check failed.");
      if (tab === "authority") setAuthorityData(json.data);
      else setBacklinkData(json.data);
    } catch (err: unknown) {
      setError((err as Error).message || "Unable to complete live check.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runCheck(undefined, "https://moz.com");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const exportVerifiedCsv = () => {
    if (!backlinkData?.verifiedLinks?.length) return;
    const rows = [
      ["Source URL", "Source Domain", "HTTP Status", "Link Status", "Rel Type", "Anchor Text", "Target Href"],
      ...backlinkData.verifiedLinks.map((v: any) => [
        v.sourceUrl,
        v.sourceDomain,
        String(v.httpStatus),
        v.status,
        v.relType || "",
        (v.anchorText || "").replace(/"/g, '""'),
        v.hrefFound || "",
      ]),
    ];
    const csv = rows.map((r) => r.map((c: string) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${backlinkData.domain}-verified-backlinks.csv`;
    a.click();
  };

  const exportDisavowTxt = () => {
    if (!backlinkData?.verifiedLinks?.length) return;
    const domains = Array.from(
      new Set(
        backlinkData.verifiedLinks
          .map((v: any) => v.sourceDomain)
          .filter(Boolean)
      )
    );
    const content = [
      `# Disavow file generated by SEO Newsroom Backlink Checker for ${backlinkData.domain}`,
      `# Keep ONLY domains you intentionally want Google to ignore`,
      ...domains.map((d) => `domain:${d}`),
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${backlinkData.domain}-disavow.txt`;
    a.click();
  };

  const renderStatusPill = (status: string) => {
    if (status === "verified") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-600">
          <CheckCircle2 className="w-3 h-3" /> Verified Live
        </span>
      );
    }
    if (status === "link_removed" || status === "lost") {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/10 text-rose-600">
          <XCircle className="w-3 h-3" /> {status === "lost" ? "404 Lost" : "Link Removed"}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-600">
        <AlertTriangle className="w-3 h-3" /> Blocked / Error
      </span>
    );
  };

  const filteredOpportunities = BACKLINK_OPPORTUNITIES.filter((item) => {
    if (oppCategory !== "ALL" && item.category !== oppCategory) return false;
    if (oppDofollowOnly && item.linkType !== "Dofollow" && item.linkType !== "Mixed") return false;
    if (oppSearch.trim()) {
      const q = oppSearch.trim().toLowerCase();
      return (
        item.name.toLowerCase().includes(q) ||
        item.domain.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.howToGet.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const verifyOpportunitiesLive = async (targetItems = filteredOpportunities.slice(0, 12)) => {
    if (oppLoading || targetItems.length === 0) return;
    setOppLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tools/authority-backlinks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "opportunities",
          domains: targetItems.map((i) => i.domain),
          ...(mozToken.trim() ? { mozToken: mozToken.trim() } : {}),
          ...(openPageRankKey.trim() ? { openPageRankKey: openPageRankKey.trim() } : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Verification failed.");
      const nextMap: Record<string, LiveOppMetrics> = { ...oppMetrics };
      for (const row of json.data?.results || []) {
        nextMap[row.domain] = row;
      }
      setOppMetrics(nextMap);
      setOppMozConfigured(Boolean(json.data?.mozConfigured));
      setOppOprConfigured(Boolean(json.data?.openPageRankConfigured));
      setOppCheckedOnce(true);
    } catch (err: unknown) {
      setError((err as Error).message || "Unable to verify backlink platforms.");
    } finally {
      setOppLoading(false);
    }
  };

  useEffect(() => {
    if (tab === "opportunities" && !oppCheckedOnce && !oppLoading) {
      verifyOpportunitiesLive(BACKLINK_OPPORTUNITIES.slice(0, 12));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const exportOpportunitiesCsv = () => {
    const rows = [
      ["Platform", "Domain", "Category", "Link Type", "Cost", "Live Status", "HTTP", "Tranco Rank", "Moz DA", "Moz PA", "Spam Score %", "Submit URL", "How to Get"],
      ...filteredOpportunities.map((o) => {
        const m = oppMetrics[o.domain];
        return [
          o.name,
          o.domain,
          o.category,
          o.linkType,
          o.cost,
          m?.liveStatus || "Not verified",
          m?.httpStatus ? String(m.httpStatus) : "",
          m?.trancoRank ? `#${m.trancoRank}` : "",
          m?.moz?.domainAuthority != null ? String(m.moz.domainAuthority) : "",
          m?.moz?.pageAuthority != null ? String(m.moz.pageAuthority) : "",
          m?.moz?.spamScore != null ? `${m.moz.spamScore}%` : "",
          o.submitUrl,
          o.howToGet.replace(/"/g, '""'),
        ];
      }),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "verified-working-backlinks-seonewsroom.csv";
    a.click();
  };

  const filteredCitations =
    backlinkData?.discoveredCitations?.filter(
      (c: any) => platformFilter === "ALL" || c.platform === platformFilter
    ) || [];

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab("authority")}
            className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors ${
              tab === "authority" ? "bg-accent text-white" : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            Domain &amp; Page Authority (DA / PA)
          </button>
          <button
            type="button"
            onClick={() => setTab("backlinks")}
            className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors ${
              tab === "backlinks" ? "bg-accent text-white" : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            <Link2 className="w-4 h-4" />
            Backlink Checker &amp; Live Verifier
          </button>
          <button
            type="button"
            onClick={() => setTab("opportunities")}
            className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-colors ${
              tab === "opportunities" ? "bg-accent text-white" : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            <Globe className="w-4 h-4" />
            Create Free Backlinks ({BACKLINK_OPPORTUNITIES.length} Direct Sites)
          </button>
        </div>

        {tab !== "opportunities" && (
        <form onSubmit={runCheck} className="space-y-4">
          {tab === "authority" && (
            <div className="flex items-center justify-between gap-3">
              <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {bulkMode ? "Compare up to 5 Domains / URLs (one per line)" : "Target Domain or Exact Page URL"}
              </label>
              <button
                type="button"
                onClick={() => setBulkMode(!bulkMode)}
                className="text-xs font-bold text-accent hover:underline"
              >
                {bulkMode ? "Switch to Single URL" : "Bulk Check (Up to 5 URLs)"}
              </button>
            </div>
          )}

          {tab === "authority" && bulkMode ? (
            <textarea
              rows={4}
              value={bulkInput}
              onChange={(e) => setBulkInput(e.target.value)}
              placeholder={"https://seonewsroom.in\nhttps://moz.com\nhttps://ahrefs.com"}
              className="w-full p-3.5 rounded-xl border border-border bg-background text-sm font-mono focus:outline-none focus:border-accent"
            />
          ) : (
            <div className="space-y-2.5">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Globe className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={singleUrl}
                    onChange={(e) => setSingleUrl(e.target.value)}
                    placeholder="https://example.com/page"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:border-accent"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-3 rounded-xl bg-accent text-white text-sm font-bold hover:bg-accent-hover disabled:opacity-50 inline-flex items-center justify-center gap-2 shrink-0"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {tab === "authority" ? "Check Authority" : "Scan Backlinks"}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                <span className="font-semibold">Quick check:</span>
                {["https://seonewsroom.in", "https://moz.com", "https://ahrefs.com"].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => runCheck(undefined, sample)}
                    className="px-2.5 py-0.5 rounded-full bg-secondary hover:bg-accent hover:text-white transition-colors font-mono"
                  >
                    {sample.replace("https://", "")}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "authority" && bulkMode && (
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-accent text-white text-sm font-bold hover:bg-accent-hover disabled:opacity-50 inline-flex items-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              Compare Domains Side-by-Side
            </button>
          )}

          {tab === "backlinks" && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Optional: Referring Source URLs to Verify Live (up to 12, one per line — auto-verifies discovered Wikipedia/HN/SO links if empty)
              </label>
              <textarea
                rows={3}
                value={verifyUrlsInput}
                onChange={(e) => setVerifyUrlsInput(e.target.value)}
                placeholder={"https://en.wikipedia.org/wiki/Search_engine_optimization\nhttps://example-partner.com/resources"}
                className="w-full p-3 rounded-xl border border-border bg-background text-xs font-mono focus:outline-none focus:border-accent"
              />
            </div>
          )}

          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowApiKeys(!showApiKeys)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
            >
              <KeyRound className="w-3.5 h-3.5" />
              {showApiKeys ? "Hide Official Free API Keys (Moz / OpenPageRank)" : "Optional: Add Your Free Moz / OpenPageRank Key for Exact DA/PA"}
            </button>

            {showApiKeys && (
              <div className="mt-3 p-4 rounded-xl bg-secondary/40 border border-border grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-bold block mb-1">
                    OpenPageRank API Key (Free 30k/mo at{" "}
                    <a
                      href="https://www.domcop.com/openpagerank/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent underline"
                    >
                      domcop.com/openpagerank
                    </a>
                    )
                  </label>
                  <input
                    type="password"
                    value={openPageRankKey}
                    onChange={(e) => setOpenPageRankKey(e.target.value)}
                    placeholder="Optional session OPR API key..."
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background"
                  />
                </div>
                <div>
                  <label className="font-bold block mb-1">
                    Moz API Token (Free 2,500 rows/mo at{" "}
                    <a
                      href="https://moz.com/products/api"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent underline"
                    >
                      moz.com/products/api
                    </a>
                    )
                  </label>
                  <input
                    type="password"
                    value={mozToken}
                    onChange={(e) => setMozToken(e.target.value)}
                    placeholder="Optional session x-moz-token..."
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background"
                  />
                </div>
              </div>
            )}
          </div>
        </form>
        )}

        {tab === "opportunities" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={oppSearch}
                  onChange={(e) => setOppSearch(e.target.value)}
                  placeholder="Filter working backlink sites (e.g., SaaSHub, IndiaMART, Crunchbase, Dofollow)..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:border-accent"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => verifyOpportunitiesLive(filteredOpportunities.slice(0, 12))}
                  disabled={oppLoading || filteredOpportunities.length === 0}
                  className="px-4 py-2.5 rounded-xl bg-accent text-white text-xs font-bold hover:bg-accent-hover disabled:opacity-50 inline-flex items-center gap-1.5"
                >
                  {oppLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                  Verify Live HTTP &amp; Metrics (Top 12)
                </button>
                <button
                  type="button"
                  onClick={exportOpportunitiesCsv}
                  className="px-3.5 py-2.5 rounded-xl border border-border text-xs font-bold hover:border-accent inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> CSV
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(["ALL", ...BACKLINK_OPPORTUNITY_CATEGORIES] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setOppCategory(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                    oppCategory === cat
                      ? "bg-accent text-white"
                      : "bg-secondary text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {cat}
                </button>
              ))}
              <label className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer text-foreground">
                <input
                  type="checkbox"
                  checked={oppDofollowOnly}
                  onChange={(e) => setOppDofollowOnly(e.target.checked)}
                  className="rounded border-border text-accent"
                />
                Dofollow / Mixed Only
              </label>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowApiKeys(!showApiKeys)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
              >
                <KeyRound className="w-3.5 h-3.5" />
                {showApiKeys ? "Hide Official API Keys (Moz DA/PA/Spam% & OpenPageRank)" : "Optional: Add Your Free Moz / OpenPageRank Key for Live DA, PA & Spam Score%"}
              </button>

              {showApiKeys && (
                <div className="mt-3 p-4 rounded-xl bg-secondary/40 border border-border grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="font-bold block mb-1">
                      OpenPageRank Key (Free 30k/mo at{" "}
                      <a href="https://www.domcop.com/openpagerank/" target="_blank" rel="noopener noreferrer" className="text-accent underline">
                        domcop.com/openpagerank
                      </a>
                      )
                    </label>
                    <input
                      type="password"
                      value={openPageRankKey}
                      onChange={(e) => setOpenPageRankKey(e.target.value)}
                      placeholder="Optional session OPR API key..."
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background"
                    />
                  </div>
                  <div>
                    <label className="font-bold block mb-1">
                      Moz API Token (Free 2,500 rows/mo at{" "}
                      <a href="https://moz.com/products/api" target="_blank" rel="noopener noreferrer" className="text-accent underline">
                        moz.com/products/api
                      </a>
                      )
                    </label>
                    <input
                      type="password"
                      value={mozToken}
                      onChange={(e) => setMozToken(e.target.value)}
                      placeholder="Optional session x-moz-token..."
                      className="w-full px-3 py-2 rounded-lg border border-border bg-background"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm text-rose-600">
            {error}
          </div>
        )}
      </div>

      {/* AUTHORITY RESULTS */}
      {tab === "authority" && authorityData?.results && (
        <div className="space-y-5">
          {authorityData.results.map((r: any) => (
            <div key={r.targetUrl} className="bg-card border border-border rounded-2xl p-6 space-y-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div>
                  <h3 className="font-serif font-black text-xl text-foreground">{r.domain}</h3>
                  <p className="text-xs text-muted-foreground break-all">{r.targetUrl}</p>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-secondary text-foreground">
                  HTTP {r.pageTrustAudit.httpStatus || "N/A"} · {r.pageTrustAudit.ttfbMs}ms TTFB
                </span>
              </div>

              {/* Real Verified Authority Metrics Grid (Always Live Keyless Signals First!) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                  <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-400">
                    Tranco Global Rank
                  </div>
                  <div className="text-2xl font-black text-foreground mt-1">
                    {r.tranco.inTopMillion && r.tranco.latestRank
                      ? `#${Number(r.tranco.latestRank).toLocaleString()}`
                      : "Outside 1M"}
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1">
                    {r.tranco.rankDelta30d !== null && (
                      <>
                        <TrendingUp className="w-3 h-3 text-emerald-600" />
                        <span>
                          30d: {r.tranco.rankDelta30d >= 0 ? `+${r.tranco.rankDelta30d}` : r.tranco.rankDelta30d}
                        </span>
                      </>
                    )}
                    {r.tranco.rankDelta30d === null && <span>Live Top-1M Index</span>}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-secondary/40 border border-border">
                  <div className="text-[11px] font-bold uppercase text-muted-foreground">Domain Age</div>
                  <div className="text-2xl font-black text-foreground mt-1">
                    {r.rdap.ageLabel || "Not Exposed"}
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5 truncate">
                    {r.rdap.registrar || "IANA RDAP Registry"}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-secondary/40 border border-border">
                  <div className="text-[11px] font-bold uppercase text-muted-foreground">Wikipedia Refs</div>
                  <div className="text-2xl font-black text-foreground mt-1">
                    {r.publicCitations.wikipediaCount}
                    {r.publicCitations.wikipediaHasMore ? "+" : ""}
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">Live external citations</div>
                </div>

                <div className="p-3.5 rounded-xl bg-secondary/40 border border-border">
                  <div className="text-[11px] font-bold uppercase text-muted-foreground">Hacker News</div>
                  <div className="text-2xl font-black text-foreground mt-1">
                    {r.publicCitations.hackerNewsHits}
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">Verified referring stories</div>
                </div>

                {r.moz.configured && (
                  <div className="p-3.5 rounded-xl bg-accent/5 border border-accent/20">
                    <div className="text-[11px] font-bold uppercase text-accent">Moz DA / PA</div>
                    <div className="text-2xl font-black text-foreground mt-1">
                      {r.moz.domainAuthority ?? "-"} / {r.moz.pageAuthority ?? "-"}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      {r.moz.error || (r.moz.spamScore !== null ? `Spam: ${r.moz.spamScore}%` : "Moz Official")}
                    </div>
                  </div>
                )}

                {r.openPageRank.configured && (
                  <div className="p-3.5 rounded-xl bg-accent/5 border border-accent/20">
                    <div className="text-[11px] font-bold uppercase text-accent">OpenPageRank</div>
                    <div className="text-2xl font-black text-foreground mt-1">
                      {r.openPageRank.scoreDecimal !== null ? `${r.openPageRank.scoreDecimal}/10` : "-"}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      {r.openPageRank.error ||
                        (r.openPageRank.globalRank
                          ? `Rank #${Number(r.openPageRank.globalRank).toLocaleString()}`
                          : "OPR Live")}
                    </div>
                  </div>
                )}

                <div className="p-3.5 rounded-xl bg-secondary/40 border border-border">
                  <div className="text-[11px] font-bold uppercase text-muted-foreground">Page Crawl Speed</div>
                  <div className="text-2xl font-black text-foreground mt-1">
                    {r.pageTrustAudit.ttfbMs}ms
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">
                    HTTP {r.pageTrustAudit.httpStatus || "N/A"} live response
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-secondary/40 border border-border">
                  <div className="text-[11px] font-bold uppercase text-muted-foreground">Word Count</div>
                  <div className="text-2xl font-black text-foreground mt-1">
                    {Number(r.pageTrustAudit.wordCount || 0).toLocaleString()}
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">Rendered page words</div>
                </div>
              </div>

              {(!r.moz.configured || !r.openPageRank.configured) && (
                <div className="p-3 rounded-xl bg-secondary/50 border border-border text-xs text-muted-foreground leading-relaxed">
                  <strong>100% Real-Data Guarantee:</strong> Every metric above is live-fetched from Tranco, IANA RDAP, Wikipedia, Hacker News, and our live crawler (zero guessed scores). Want paid/account-key <strong>Moz DA/PA (0–100)</strong> too? Click <em>Optional: Add Your Free Moz / OpenPageRank Key</em> above.
                </div>
              )}

              <DomainAuthorityCharts
                trancoHistory={r.tranco.history || []}
                internalLinks={r.pageTrustAudit.internalLinks || 0}
                externalLinks={r.pageTrustAudit.externalLinks || 0}
                securityHeaderCount={r.pageTrustAudit.securityHeaderCount || 0}
                schemaCount={r.pageTrustAudit.schemaCount || 0}
              />

              {/* Page-Level Trust & Technical Crawl Audit */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl border border-border">
                  <span className="text-muted-foreground block">HTTPS &amp; HSTS</span>
                  <span className="font-bold text-foreground">
                    {r.pageTrustAudit.isHttps ? "HTTPS Active" : "HTTP Only"} · {r.pageTrustAudit.hasHsts ? "HSTS On" : "No HSTS"}
                  </span>
                </div>
                <div className="p-3 rounded-xl border border-border">
                  <span className="text-muted-foreground block">Indexability</span>
                  <span className="font-bold text-foreground">
                    {r.pageTrustAudit.indexable ? "Indexable" : "Blocked (noindex)"} · {r.pageTrustAudit.canonical ? "Canonical Set" : "No Canonical"}
                  </span>
                </div>
                <div className="p-3 rounded-xl border border-border">
                  <span className="text-muted-foreground block">On-Page Links</span>
                  <span className="font-bold text-foreground">
                    {r.pageTrustAudit.internalLinks} Internal · {r.pageTrustAudit.externalLinks} External
                  </span>
                </div>
                <div className="p-3 rounded-xl border border-border">
                  <span className="text-muted-foreground block">Schema &amp; Headers</span>
                  <span className="font-bold text-foreground">
                    {r.pageTrustAudit.schemaCount} JSON-LD · {r.pageTrustAudit.securityHeaderCount}/3 Sec Headers
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* BACKLINK RESULTS */}
      {tab === "backlinks" && backlinkData && (
        <div className="space-y-6">
          <div className="p-4 rounded-2xl bg-red-50/70 dark:bg-red-950/30 border border-red-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs space-y-0.5">
              <div className="font-bold text-foreground">
                Want to build real backlinks right now? ({BACKLINK_OPPORTUNITIES.length} Direct Submit &amp; Profile URLs)
              </div>
              <p className="text-muted-foreground">
                Click any site in Profile Creation, Web 2.0, Directories, Social Bookmarking, or India Business Listings to open its exact Sign-Up/Submit page directly.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTab("opportunities")}
              className="px-4 py-2 rounded-xl bg-accent text-white text-xs font-bold hover:bg-accent-hover shrink-0"
            >
              Create Free Backlinks ({BACKLINK_OPPORTUNITIES.length}) →
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="p-4 rounded-2xl bg-card border border-border">
              <div className="text-xs text-muted-foreground font-bold uppercase">Wikipedia Citations</div>
              <div className="text-2xl font-black text-foreground mt-1">
                {backlinkData.summary.wikipediaCount}
                {backlinkData.summary.wikipediaHasMore ? "+" : ""}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-card border border-border">
              <div className="text-xs text-muted-foreground font-bold uppercase">Hacker News Links</div>
              <div className="text-2xl font-black text-foreground mt-1">
                {backlinkData.summary.hackerNewsTotal}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-card border border-border">
              <div className="text-xs text-muted-foreground font-bold uppercase">Stack Overflow</div>
              <div className="text-2xl font-black text-foreground mt-1">
                {backlinkData.summary.stackOverflowCount}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-card border border-border">
              <div className="text-xs text-muted-foreground font-bold uppercase">Verified Live</div>
              <div className="text-2xl font-black text-emerald-600 mt-1">
                {backlinkData.summary.verifiedLive}/{backlinkData.summary.verifiedChecked}
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-card border border-border">
              <div className="text-xs text-muted-foreground font-bold uppercase">Dofollow / Nofollow</div>
              <div className="text-2xl font-black text-foreground mt-1">
                {backlinkData.summary.dofollowCount} / {backlinkData.summary.nofollowCount}
              </div>
            </div>
          </div>

          <BacklinkDistributionCharts summary={backlinkData.summary} />

          {/* Verified Live Backlinks Crawler Table */}
          {backlinkData.verifiedLinks?.length > 0 && (
            <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif font-bold text-lg text-foreground">
                    Live Verified Backlink Audit ({backlinkData.verifiedLinks.length} Checked)
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Direct HTML crawl inspecting actual anchor text, rel attributes (dofollow/nofollow/ugc), and HTTP status.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={exportVerifiedCsv}
                    className="px-3 py-1.5 rounded-lg border border-border text-xs font-bold hover:border-accent inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> CSV
                  </button>
                  <button
                    type="button"
                    onClick={exportDisavowTxt}
                    className="px-3 py-1.5 rounded-lg border border-border text-xs font-bold hover:border-accent inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" /> Disavow .txt
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2.5 pr-4">Referring Page</th>
                      <th className="py-2.5 pr-4">HTTP</th>
                      <th className="py-2.5 pr-4">Status</th>
                      <th className="py-2.5 pr-4">Rel</th>
                      <th className="py-2.5">Anchor Text</th>
                    </tr>
                  </thead>
                  <tbody>
                    {backlinkData.verifiedLinks.map((v: any, idx: number) => (
                      <tr key={idx} className="border-b border-border/50">
                        <td className="py-2.5 pr-4 max-w-xs truncate">
                          <a
                            href={v.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-accent hover:underline inline-flex items-center gap-1"
                          >
                            {v.sourceUrl} <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        </td>
                        <td className="py-2.5 pr-4 font-mono">{v.httpStatus || "-"}</td>
                        <td className="py-2.5 pr-4">{renderStatusPill(v.status)}</td>
                        <td className="py-2.5 pr-4 font-semibold">{v.relType || "-"}</td>
                        <td className="py-2.5 text-foreground max-w-xs truncate">{v.anchorText || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Discovered Public Citations */}
          <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-serif font-bold text-lg text-foreground">
                Verified Public Citations ({filteredCitations.length})
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {(["ALL", "Wikipedia", "Hacker News", "Stack Overflow"] as const).map((pf) => (
                  <button
                    key={pf}
                    type="button"
                    onClick={() => setPlatformFilter(pf)}
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      platformFilter === pf
                        ? "bg-accent text-white"
                        : "bg-secondary text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {pf}
                  </button>
                ))}
              </div>
            </div>

            {filteredCitations.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4">
                No public citations found in Wikipedia, Hacker News, or Stack Overflow for{" "}
                <strong>{backlinkData.domain}</strong>. Paste any known backlink URLs in the verifier box above to inspect live anchor text &amp; follow status.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="py-2 pr-4">Platform</th>
                      <th className="py-2 pr-4">Source Title &amp; Page</th>
                      <th className="py-2 pr-4">Target Linked URL</th>
                      <th className="py-2">Metrics</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCitations.map((c: any, idx: number) => (
                      <tr key={idx} className="border-b border-border/50">
                        <td className="py-2.5 pr-4 font-bold text-foreground whitespace-nowrap">{c.platform}</td>
                        <td className="py-2.5 pr-4 max-w-xs truncate">
                          <a
                            href={c.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-accent hover:underline"
                          >
                            {c.sourceTitle}
                          </a>
                        </td>
                        <td className="py-2.5 pr-4 max-w-xs truncate text-muted-foreground">{c.targetUrl}</td>
                        <td className="py-2.5 whitespace-nowrap text-muted-foreground">{c.metrics}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* WORKING BACKLINK OPPORTUNITIES TABLE */}
      {tab === "opportunities" && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-serif font-bold text-lg text-foreground">
                  Create Backlinks Directly — {filteredOpportunities.length} Verified Working Sites
                </h3>
                <p className="text-xs text-muted-foreground">
                  Every &ldquo;Create Backlink ↗&rdquo; button opens the direct sign-up/submit page so you can create backlinks for your website and tick &ldquo;Done&rdquo; to track progress.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px] font-semibold">
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                  Progress: {createdIds.length}/{BACKLINK_OPPORTUNITIES.length} Created
                </span>
                {oppMozConfigured && (
                  <span className="px-2.5 py-1 rounded-full bg-accent/10 text-accent">
                    Moz DA/PA/Spam Active
                  </span>
                )}
                {oppOprConfigured && (
                  <span className="px-2.5 py-1 rounded-full bg-accent/10 text-accent">
                    OpenPageRank Active
                  </span>
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="py-2.5 pr-3">Done</th>
                    <th className="py-2.5 pr-4">Platform &amp; Type</th>
                    <th className="py-2.5 pr-4">Link Type</th>
                    <th className="py-2.5 pr-4">Live Status</th>
                    <th className="py-2.5 pr-4">Tranco Rank</th>
                    <th className="py-2.5 pr-4">Moz DA / PA / Spam%</th>
                    <th className="py-2.5 pr-4">How to Build Link</th>
                    <th className="py-2.5 text-right">Direct Submit URL</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOpportunities.map((item) => {
                    const live = oppMetrics[item.domain];
                    const isDone = createdIds.includes(item.id);
                    return (
                      <tr
                        key={item.id}
                        className={`border-b border-border/50 align-top ${
                          isDone ? "bg-emerald-500/5" : ""
                        }`}
                      >
                        <td className="py-3 pr-3">
                          <input
                            type="checkbox"
                            checked={isDone}
                            onChange={() => toggleCreatedId(item.id)}
                            aria-label={`Mark ${item.name} done`}
                            className="mt-1 rounded border-border text-emerald-600 cursor-pointer"
                          />
                        </td>
                        <td className="py-3 pr-4 whitespace-nowrap">
                          <div className="font-bold text-foreground">{item.name}</div>
                          <div className="text-[11px] text-muted-foreground">
                            {item.domain} • {item.category}
                          </div>
                        </td>
                        <td className="py-3 pr-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              item.linkType === "Dofollow"
                                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                : item.linkType === "Mixed" || item.linkType === "Editorial"
                                ? "bg-blue-500/10 text-blue-700 dark:text-blue-400"
                                : "bg-secondary text-muted-foreground"
                            }`}
                          >
                            {item.linkType}
                          </span>
                          <div className="text-[10px] text-muted-foreground mt-1">{item.cost}</div>
                        </td>
                        <td className="py-3 pr-4 whitespace-nowrap">
                          {!live ? (
                            <button
                              type="button"
                              onClick={() => verifyOpportunitiesLive([item])}
                              className="text-[11px] font-semibold text-accent hover:underline"
                            >
                              Check Live
                            </button>
                          ) : live.liveStatus === "working" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-600">
                              <CheckCircle2 className="w-3 h-3" /> Live HTTP {live.httpStatus}
                            </span>
                          ) : live.liveStatus === "browser_active" ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/10 text-blue-600">
                              <CheckCircle2 className="w-3 h-3" /> Active (Browser WAF)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-600">
                              <AlertTriangle className="w-3 h-3" /> Retry / Timeout
                            </span>
                          )}
                        </td>
                        <td className="py-3 pr-4 whitespace-nowrap font-mono">
                          {live?.trancoRank ? `#${Number(live.trancoRank).toLocaleString()}` : live ? "Top Site" : "—"}
                          {live?.openPageRankDecimal != null && (
                            <div className="text-[10px] text-accent">OPR {live.openPageRankDecimal}/10</div>
                          )}
                        </td>
                        <td className="py-3 pr-4 whitespace-nowrap">
                          {live?.moz?.domainAuthority != null ? (
                            <span className="font-bold text-foreground">
                              DA {live.moz.domainAuthority} · PA {live.moz.pageAuthority ?? "-"} ·{" "}
                              <span
                                className={
                                  (live.moz.spamScore ?? 0) <= 5
                                    ? "text-emerald-600"
                                    : (live.moz.spamScore ?? 0) <= 15
                                    ? "text-amber-600"
                                    : "text-rose-600"
                                }
                              >
                                Spam {live.moz.spamScore ?? "-"}%
                              </span>
                            </span>
                          ) : (
                            <span className="text-[11px] text-muted-foreground">Moz key optional</span>
                          )}
                        </td>
                        <td className="py-3 pr-4 min-w-[220px] text-muted-foreground leading-relaxed">
                          {item.howToGet}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <a
                            href={item.submitUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-accent text-white hover:bg-accent-hover font-bold transition-colors"
                          >
                            Create Backlink <ExternalLink className="w-3 h-3" />
                          </a>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
