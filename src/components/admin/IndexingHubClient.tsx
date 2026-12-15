"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Globe,
  CheckCircle2,
  ExternalLink,
  Search,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  ShieldCheck,
  Zap,
  Filter,
  Layers,
  ArrowUpRight,
  Clock,
  Radio,
} from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";
import { SiteUrlItem } from "@/lib/indexing";

interface Props {
  initialUrls: SiteUrlItem[];
  baseUrl: string;
  googleApiConfigured?: boolean;
}

export function IndexingHubClient({ initialUrls, baseUrl, googleApiConfigured = false }: Props) {
  const { success, error } = useToast();
  const [urls, setUrls] = useState<SiteUrlItem[]>(initialUrls);
  const [filterType, setFilterType] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [submittingUrl, setSubmittingUrl] = useState<string | null>(null);
  const [submitResult, setSubmitResult] = useState<any>(null);

  const filteredUrls = urls.filter((item) => {
    const matchesType =
      filterType === "ALL"
        ? true
        : filterType === "ARTICLES"
        ? item.type === "BLOG" || item.type === "NEWS"
        : item.type === filterType;

    const matchesSearch =
      item.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.url.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesType && matchesSearch;
  });

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    success("URL copied to clipboard!");
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const handleSoloSubmit = async (url: string) => {
    setSubmittingUrl(url);
    try {
      const res = await fetch("/api/admin/indexing/submit-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "single", url }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed");
      setSubmitResult(data);
      success(`Solo URL pushed to Google Indexing API & IndexNow!`);
    } catch (err: any) {
      error(err.message || "Failed to push solo URL.");
    } finally {
      setSubmittingUrl(null);
    }
  };

  const handleAutoSubmitAll = async (mode: "all" | "recent" = "all") => {
    setIsSubmitting(true);
    setSubmitResult(null);
    try {
      const res = await fetch("/api/admin/indexing/submit-all", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed");

      setSubmitResult(data);
      success(`Successfully submitted ${data.totalUrls} URLs to Googlebot & IndexNow!`);
    } catch (err: any) {
      error(err.message || "Failed to dispatch indexing request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const articleCount = urls.filter((u) => u.type === "BLOG" || u.type === "NEWS").length;
  const toolCount = urls.filter((u) => u.type === "TOOL").length;
  const categoryCount = urls.filter((u) => u.type === "CATEGORY").length;
  const tagCount = urls.filter((u) => u.type === "TAG").length;

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-card via-card to-emerald-500/5 border border-border p-6 rounded-2xl shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Globe className="w-5 h-5" />
              </span>
              <span className="text-xs uppercase tracking-wider font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 animate-pulse text-emerald-500" />
                Google Search Console Auto-Index Engine
              </span>
            </div>
            <h1 className="font-serif font-black text-2xl sm:text-3xl text-foreground">
              Instant Google Search Indexing & URL Dispatcher
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-3xl leading-relaxed">
              Automatically index all website URLs into Google Search Console (
              <strong className="text-foreground">pharishsurya123@gmail.com</strong>), trigger instant Googlebot sitemap
              pings, and dispatch real-time IndexNow crawler notifications.
            </p>
          </div>

          {/* 1-Click Auto Submit Action */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
            <button
              onClick={() => handleAutoSubmitAll("recent")}
              disabled={isSubmitting}
              className="px-4 py-3 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-50"
            >
              <Sparkles className={`w-4 h-4 ${isSubmitting ? "animate-spin" : ""}`} />
              {isSubmitting ? "Dispatching..." : "Auto-Index Updated (24h)"}
            </button>
            <button
              onClick={() => handleAutoSubmitAll("all")}
              disabled={isSubmitting}
              className="px-5 py-3 rounded-xl bg-accent text-white hover:bg-accent/90 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-accent/20 transition-all disabled:opacity-50"
            >
              <Zap className={`w-4 h-4 ${isSubmitting ? "animate-spin" : ""}`} />
              {isSubmitting ? "Dispatching to Googlebot..." : `Auto-Submit All ${urls.length} URLs`}
            </button>
            <a
              href="https://search.google.com/search-console/sitemaps?resource_id=https%3A%2F%2Fseonewsroom.in%2F"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-3 rounded-xl border border-border bg-background hover:bg-muted font-bold text-xs flex items-center justify-center gap-2 transition-colors"
            >
              <ExternalLink className="w-4 h-4 text-accent" />
              Open GSC Sitemaps
            </a>
          </div>
        </div>
      </div>

      {/* Submission Result Alert */}
      {submitResult && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600" />
          <div className="space-y-1 text-xs sm:text-sm">
            <strong className="font-bold">Auto-Index Dispatch Complete!</strong>
            <p className="opacity-90">{submitResult.message}</p>
            <div className="text-[11px] font-mono text-emerald-700 dark:text-emerald-400 mt-1">
              IndexNow HTTP {submitResult.indexNowResult?.indexNowStatus ?? "N/A"} • WebSub RSS Hub:{" "}
              {submitResult.indexNowResult?.webSubPing ? "OK" : "Queued"} • Google Indexing API v3:{" "}
              {submitResult.indexNowResult?.googleApi?.configured
                ? `${submitResult.indexNowResult.googleApi.submitted} submitted / ${submitResult.indexNowResult.googleApi.failed} failed`
                : "Not configured (needs GOOGLE_SERVICE_ACCOUNT_JSON)"}
            </div>
          </div>
        </div>
      )}

      {/* Google Indexing API Setup Notice if not yet configured */}
      {!googleApiConfigured && (
        <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs sm:text-sm space-y-1.5">
          <strong className="font-bold block">
            Google Indexing API v3 Direct Push Setup Required (Currently Sitemap + WebSub + IndexNow Active)
          </strong>
          <p className="opacity-90 leading-relaxed">
            Daily 5 blogs &amp; manual posts automatically notify <strong>IndexNow (Bing/ChatGPT)</strong> and{" "}
            <strong>Google WebSub RSS Hub</strong>. To push directly into Google Indexing API v3 within seconds, create a
            Google Cloud Service Account JSON, add its email as <strong>Owner</strong> in Google Search Console, and add{" "}
            <code className="px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 font-mono">GOOGLE_SERVICE_ACCOUNT_JSON</code>{" "}
            in Vercel Environment Variables.
          </p>
        </div>
      )}

      {/* 4 Telemetry Status Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-card border border-border space-y-1">
          <div className="text-[11px] uppercase font-bold text-muted-foreground flex items-center justify-between">
            <span>Total URLs</span>
            <Layers className="w-3.5 h-3.5 text-accent" />
          </div>
          <div className="text-3xl font-mono font-black text-foreground">{urls.length}</div>
          <div className="text-xs text-muted-foreground">Clean indexable URLs</div>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border space-y-1">
          <div className="text-[11px] uppercase font-bold text-muted-foreground flex items-center justify-between">
            <span>Google API v3</span>
            <ShieldCheck
              className={`w-3.5 h-3.5 ${googleApiConfigured ? "text-emerald-500" : "text-amber-500"}`}
            />
          </div>
          <div className="text-sm font-mono font-bold text-foreground mt-2">
            {googleApiConfigured ? "Connected (200/day)" : "Needs Service Key"}
          </div>
          <div
            className={`text-[11px] flex items-center gap-1 font-semibold ${
              googleApiConfigured ? "text-emerald-600" : "text-amber-600"
            }`}
          >
            {googleApiConfigured ? "GOOGLE_SERVICE_ACCOUNT_JSON Live" : "Add GOOGLE_SERVICE_ACCOUNT_JSON"}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border space-y-1">
          <div className="text-[11px] uppercase font-bold text-muted-foreground flex items-center justify-between">
            <span>Auto-Push Hook</span>
            <Zap className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="text-sm font-mono font-bold text-foreground mt-2">Instant on Publish</div>
          <div className="text-[11px] text-muted-foreground">AI Cron + Manual + Draft Approval</div>
        </div>

        <div className="p-5 rounded-2xl bg-card border border-border space-y-1">
          <div className="text-[11px] uppercase font-bold text-muted-foreground flex items-center justify-between">
            <span>Sitemaps</span>
            <Globe className="w-3.5 h-3.5 text-blue-500" />
          </div>
          <div className="text-sm font-mono font-bold text-accent mt-2">/sitemap.xml + news</div>
          <div className="text-[11px] text-muted-foreground">Revalidated on every publish</div>
        </div>
      </div>

      {/* Guide Banner for User */}
      <div className="bg-muted/40 border border-border p-5 rounded-2xl space-y-3">
        <h3 className="font-serif font-bold text-sm text-foreground flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-accent" />
          How Automated Indexing Works for Your Website (Google Search Console):
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-muted-foreground leading-relaxed">
          <div className="p-3.5 rounded-xl bg-card border border-border space-y-1.5">
            <strong className="text-foreground font-semibold flex items-center gap-1.5">
              1. Automatic XML Sitemap
            </strong>
            <p>
              Your <code className="text-accent">/sitemap.xml</code> contains all {urls.length} pages. In Google Search
              Console, add <code className="text-accent">sitemap.xml</code> once; Googlebot will automatically crawl and
              index all current and future URLs continuously.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-card border border-border space-y-1.5">
            <strong className="text-foreground font-semibold flex items-center gap-1.5">
              2. Auto-Ping on Every Article
            </strong>
            <p>
              Whenever an article is generated or approved in the AI Writer, our backend immediately pings Google and
              IndexNow to prioritize crawling the new URL within minutes.
            </p>
          </div>
          <div className="p-3.5 rounded-xl bg-card border border-border space-y-1.5">
            <strong className="text-foreground font-semibold flex items-center gap-1.5">
              3. Direct 1-Click Priority Indexing
            </strong>
            <p>
              For breaking news or important pages, click &quot;Inspect in GSC&quot; in the table below to open Google&apos;s
              URL Inspection tool directly and click &quot;Request Indexing&quot; for instant priority crawl.
            </p>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Type Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "ALL", label: `All (${urls.length})` },
            { id: "ARTICLES", label: `Articles (${articleCount})` },
            { id: "TOOL", label: `SEO Tools (${toolCount})` },
            { id: "CATEGORY", label: `Categories (${categoryCount})` },
            { id: "TAG", label: `Tags (${tagCount})` },
            { id: "STATIC", label: "Static Pages" },
            { id: "FEED", label: "Feeds & Robots" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                filterType === tab.id
                  ? "bg-accent text-white shadow-sm"
                  : "bg-card border border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search URLs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-border bg-card text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
      </div>

      {/* URL Inventory Table */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            URL Inventory ({filteredUrls.length} Showing)
          </span>
          <span className="text-xs text-muted-foreground">
            Target Host: <code className="text-accent font-mono">{baseUrl}</code>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-border text-muted-foreground uppercase text-[10px] tracking-wider font-bold bg-muted/20">
                <th className="py-3 px-4">Page / Resource Path</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Priority</th>
                <th className="py-3 px-3">Last Modified</th>
                <th className="py-3 px-4 text-right">Instant Google Index Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredUrls.map((item, idx) => (
                <tr key={idx} className="hover:bg-muted/30 transition-colors group">
                  <td className="py-3 px-4 font-mono">
                    <div className="flex items-center gap-2">
                      <Link
                        href={item.path}
                        target="_blank"
                        className="text-foreground hover:text-accent font-semibold flex items-center gap-1 group-hover:underline truncate max-w-md"
                      >
                        {item.path}
                        <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </Link>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        item.type === "NEWS"
                          ? "bg-red-500/10 text-red-600 dark:text-red-400"
                          : item.type === "BLOG"
                          ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                          : item.type === "TOOL"
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                          : item.type === "CATEGORY"
                          ? "bg-purple-500/10 text-purple-600 dark:text-purple-400"
                          : item.type === "FEED"
                          ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {item.type}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-foreground">{item.priority.toFixed(1)}</td>
                  <td className="py-3 px-3 text-muted-foreground text-[11px] whitespace-nowrap">
                    {new Date(item.lastModified).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleCopy(item.url)}
                        title="Copy full URL for Google Search Console"
                        className="p-1.5 rounded-lg border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {copiedUrl === item.url ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        onClick={() => handleSoloSubmit(item.url)}
                        disabled={submittingUrl === item.url || isSubmitting}
                        title="Push this solo URL directly to Google Indexing API v3 & IndexNow"
                        className="px-2.5 py-1.5 rounded-lg bg-emerald-600/10 hover:bg-emerald-600 hover:text-white text-emerald-700 dark:text-emerald-400 text-xs font-bold transition-all flex items-center gap-1 disabled:opacity-50"
                      >
                        <Zap className={`w-3 h-3 ${submittingUrl === item.url ? "animate-spin" : ""}`} />
                        {submittingUrl === item.url ? "Pushing..." : "Push Solo URL"}
                      </button>
                      <a
                        href={item.gscInspectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1.5 rounded-lg bg-accent/10 hover:bg-accent hover:text-white text-accent text-xs font-bold transition-all flex items-center gap-1"
                        title="Open in Google Search Console URL Inspection to request immediate indexing"
                      >
                        Inspect in GSC <ExternalLink className="w-3 h-3" />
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
  );
}
