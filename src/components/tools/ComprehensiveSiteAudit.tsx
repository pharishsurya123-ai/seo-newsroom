"use client";

import React, { useState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import {
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
  Printer,
  Globe,
  Download,
  FileText,
  Sparkles,
  Copy,
  Check,
  Building2,
  BookOpen,
  Layers,
  Filter,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";
import type { ComprehensiveAuditResult, AuditCategorySection, AuditCheckItem } from "@/lib/seo-audit-types";
import { useToast } from "@/components/providers/ToastProvider";
import {
  BrandLogoBadge,
  ScorePrism3D,
  WebsitePreview3D,
  AuditChartsGrid,
} from "./AuditVisuals3D";
import { AuditPrintDossier } from "./AuditPrintDossier";
import {
  downloadStandaloneHtmlDossier,
  downloadWordDocumentDossier,
  downloadMarkdownDossier,
  downloadJsonDossier,
} from "./AuditReportExporter";

const PRESET_DOMAINS = [
  "https://seonewsroom.in",
  "https://searchengineland.com",
  "https://nextjs.org",
  "https://github.com",
];

function scoreToLetter(score: number): string {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 73) return "B";
  if (score >= 58) return "C";
  if (score >= 45) return "D";
  return "F";
}

export function ComprehensiveSiteAudit() {
  const searchParams = useSearchParams();
  const autoTriggeredRef = useRef(false);
  const { error, success } = useToast();
  const [url, setUrl] = useState("https://seonewsroom.in");
  const [agencyName, setAgencyName] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState("");
  const [result, setResult] = useState<ComprehensiveAuditResult | null>(null);
  const [viewMode, setViewMode] = useState<"all" | "issues">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (autoTriggeredRef.current) return;
    autoTriggeredRef.current = true;
    const queryUrl = searchParams?.get("url");
    if (queryUrl) {
      setUrl(queryUrl);
      handleAudit(undefined, queryUrl);
    } else {
      handleAudit(undefined, "https://seonewsroom.in");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleAudit = async (e?: React.FormEvent, overrideUrl?: string) => {
    if (e) e.preventDefault();
    const targetUrl = overrideUrl || url;
    if (!targetUrl.trim() || loading) return;

    let target = targetUrl.trim();
    if (!target.startsWith("http://") && !target.startsWith("https://")) {
      target = "https://" + target;
      setUrl(target);
    }

    setLoading(true);
    setResult(null);

    setLoadingStep("Tracking website Brand Logo, SSL & DNS handshake...");
    const t1 = setTimeout(() => setLoadingStep("Inspecting /robots.txt, /sitemap.xml & AI Bot permissions..."), 1200);
    const t2 = setTimeout(() => setLoadingStep("Auditing On-Page tags, H1-H3 hierarchy, Alt text & Keyword Density..."), 2400);
    const t3 = setTimeout(() => setLoadingStep("Measuring Core Web Vitals, Mobile usability & Schema Graph..."), 3800);
    const t4 = setTimeout(() => setLoadingStep("Compiling 3D Visual Report & Step-by-Step Solution Guide..."), 5200);

    try {
      const res = await fetch("/api/tools/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: target }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Failed to audit target URL");
      }

      setResult(json.data);
      success("Complete A-to-Z Site Audit ready!");
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Failed to crawl target website.");
    } finally {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
      setLoading(false);
      setLoadingStep("");
    }
  };

  const handleCopyCode = (id: string, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    success("Fix snippet copied to clipboard!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getCircleGradeColor = (score: number) => {
    if (score >= 85) return "border-emerald-500 text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300";
    if (score >= 70) return "border-amber-500 text-amber-700 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-300";
    return "border-rose-600 text-rose-700 bg-rose-50 dark:bg-rose-950/60 dark:text-rose-300";
  };

  const getStatusIcon = (status: "good" | "warning" | "error") => {
    if (status === "good") return <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />;
    if (status === "warning") return <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />;
    return <XCircle className="w-5 h-5 text-rose-600 shrink-0" />;
  };

  const getLeftStripeClass = (status: "good" | "warning" | "error") => {
    if (status === "good") return "border-l-4 border-l-emerald-500";
    if (status === "warning") return "border-l-4 border-l-amber-500";
    return "border-l-4 border-l-rose-600";
  };

  const categoryArray = result ? Object.values(result.categories) : [];

  const filteredCategories = categoryArray
    .map((cat) => ({
      ...cat,
      checks: viewMode === "issues" ? cat.checks.filter((c) => c.status !== "good") : cat.checks,
    }))
    .filter((cat) => (viewMode === "issues" ? cat.checks.length > 0 : true));

  const priorityIssues = categoryArray
    .flatMap((cat) => cat.checks.map((c) => ({ ...c, categoryTitle: cat.title })))
    .filter((c) => c.status !== "good")
    .sort((a, b) => (a.status === "error" ? -1 : 1));

  return (
    <>
      <div className="space-y-8 print:hidden font-sans">
        {/* 1. CLEAN HERO AUDIT LAUNCHER */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-10 shadow-sm relative overflow-hidden">
          <div className="absolute -top-28 -right-28 w-80 h-80 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3.5 py-1 rounded-full bg-red-600 text-white text-xs font-bold tracking-wide uppercase shadow-sm inline-flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                Site Audit Free
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-semibold border border-slate-200 dark:border-slate-700">
                White-Label PDF &amp; 3D Report Included
              </span>
            </div>

            <div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight leading-[1.2]">
                A-to-Z Website SEO Audit &amp; AI Search Analyzer
              </h2>
              <p className="text-base text-slate-600 dark:text-slate-300 max-w-3xl mt-3 leading-relaxed">
                Enter any URL below. We track the target brand&apos;s <strong className="text-slate-900 dark:text-white">Logo &amp; Identity</strong>, inspect <strong className="text-slate-900 dark:text-white">10 Core SEO &amp; AI Pillars</strong>, explain every issue in plain language with step-by-step solutions, and let you download a <strong className="text-slate-900 dark:text-white">3D Visual Report &amp; Clean PDF/Word Document</strong>—completely free.
              </p>
            </div>

            <form onSubmit={handleAudit} className="grid grid-cols-1 lg:grid-cols-12 gap-3 pt-2">
              <div className="lg:col-span-7 relative">
                <Globe className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Enter website URL (e.g. https://yourdomain.com)"
                  required
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm sm:text-base font-medium focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600 transition-all"
                />
              </div>

              <div className="lg:col-span-3 relative">
                <Building2 className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={agencyName}
                  onChange={(e) => setAgencyName(e.target.value)}
                  placeholder="Optional: Prepared By"
                  className="w-full pl-10 pr-3 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600 transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="lg:col-span-2 py-3.5 px-5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-display font-bold text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Auditing...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>Run Audit</span>
                  </>
                )}
              </button>
            </form>

            {/* Quick Presets */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-semibold text-slate-500">Quick Examples:</span>
              {PRESET_DOMAINS.map((domain) => (
                <button
                  key={domain}
                  type="button"
                  onClick={() => {
                    setUrl(domain);
                    handleAudit(undefined, domain);
                  }}
                  className="px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-red-50 dark:hover:bg-red-950 text-slate-700 dark:text-slate-200 hover:text-red-600 text-xs font-medium transition-colors border border-slate-200 dark:border-slate-700"
                >
                  {domain.replace("https://", "")}
                </button>
              ))}
            </div>

            {loading && (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between text-sm font-semibold text-red-600 dark:text-red-400">
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {loadingStep}
                  </span>
                  <span className="text-xs uppercase tracking-wider text-slate-500">Live Crawl</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2 overflow-hidden">
                  <div className="bg-red-600 h-2 rounded-full w-4/5 animate-pulse" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ================================================================= */}
        {/* AUDIT REPORT OUTPUT                                               */}
        {/* ================================================================= */}
        {result && (
          <div className="space-y-8">
            {/* 2. BRAND IDENTITY + 3D OVERALL GRADE + DOWNLOAD DOCUMENT BAR */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-8">
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
                {/* Left: Tracked Brand Logo + 3D Score Prism */}
                <div className="flex flex-col sm:flex-row items-center gap-6">
                  <ScorePrism3D score={result.overallScore} grade={result.grade} size={156} />

                  <div className="space-y-2.5 text-center sm:text-left">
                    <div className="flex flex-wrap items-center gap-3.5 justify-center sm:justify-start">
                      <BrandLogoBadge brand={result.brandIdentity} size="md" />
                      <div>
                        <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white">
                            {result.brandIdentity.brandName}
                          </h2>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-semibold border border-emerald-200 dark:border-emerald-800">
                            Brand Logo Tracked
                          </span>
                        </div>
                        <a
                          href={result.finalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm font-medium text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1 break-all mt-0.5"
                        >
                          {result.finalUrl}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>

                    <div className="text-sm text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-x-4 gap-y-1 justify-center sm:justify-start">
                      <span>Status: <strong className="text-emerald-600">{result.statusCode} OK</strong></span>
                      <span>•</span>
                      <span>Load Time: <strong>{result.loadTimeMs}ms</strong></span>
                      <span>•</span>
                      <span>Word Count: <strong>{result.executiveOverview.wordCount}</strong></span>
                      <span>•</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">{result.healthLabel}</span>
                    </div>
                  </div>
                </div>

                {/* Right: Clean Document Download Suite */}
                <div className="flex flex-col items-center xl:items-end gap-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Download Full A-to-Z Audit Report
                  </span>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-display text-sm font-bold transition-all shadow-sm"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Download PDF</span>
                    </button>
                    <button
                      onClick={() => {
                        downloadStandaloneHtmlDossier(result, agencyName);
                        success("3D Visual HTML Report downloaded!");
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 text-white font-display text-sm font-bold transition-all shadow-sm"
                    >
                      <Sparkles className="w-4 h-4 text-amber-400 dark:text-red-600" />
                      <span>3D HTML Report</span>
                    </button>
                    <button
                      onClick={() => {
                        downloadWordDocumentDossier(result, agencyName);
                        success("Word Document (.doc) downloaded!");
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-display text-sm font-semibold border border-slate-300 dark:border-slate-700"
                    >
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span>Word (.doc)</span>
                    </button>
                    <button
                      onClick={() => {
                        downloadMarkdownDossier(result, agencyName);
                        success("Markdown exported!");
                      }}
                      className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-display text-sm font-semibold border border-slate-300 dark:border-slate-700"
                    >
                      MD
                    </button>
                    <button
                      onClick={() => {
                        downloadJsonDossier(result);
                        success("JSON exported!");
                      }}
                      className="px-3 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 font-display text-sm font-semibold border border-slate-300 dark:border-slate-700 inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>JSON</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Backlink Magnet: Copyable SEO Audited Score Badge */}
              {(() => {
                const safeBrand = result.brandIdentity.brandName.replace(/[<>&"']/g, "");
                const badgeHtml = `<a href="https://seonewsroom.in/audit" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;background:#0F1419;color:#FFFFFF;font-family:system-ui,sans-serif;font-size:12px;font-weight:700;text-decoration:none;border:1px solid #C8102E;"><span style="color:#C8102E;">●</span> ${safeBrand} — SEO Audited ${result.overallScore}/100 (Grade ${result.grade}) by SEO Newsroom</a>`;
                return (
                  <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-900/60 flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950 text-white text-xs font-bold border border-red-600/80 shadow-sm">
                        <span className="w-2 h-2 rounded-full bg-red-500" />
                        <span>
                          {result.brandIdentity.brandName} — SEO Audited {result.overallScore}/100 ({result.grade})
                        </span>
                      </span>
                      <span className="text-xs text-slate-600 dark:text-slate-400">
                        Embed this verified audit score badge on your website footer or report.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyCode("audit-badge", badgeHtml)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-700 text-xs font-bold shrink-0 transition-colors"
                    >
                      {copiedId === "audit-badge" ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Badge HTML Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-red-600" />
                          <span>Copy Embed Badge HTML</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })()}

              {/* Spacious 5x2 10-Pillar Grade Grid (Easy to Read!) */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    10-Pillar Scorecard (Click any card to jump to details)
                  </span>
                  <span className="text-sm text-slate-600 dark:text-slate-300">
                    <strong className="text-emerald-600">{result.summaryStats.passedCount} Passed</strong>
                    {" • "}
                    <strong className="text-amber-600">{result.summaryStats.warningCount} Warnings</strong>
                    {" • "}
                    <strong className="text-rose-600">{result.summaryStats.criticalCount} Critical</strong>
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                  {categoryArray.map((cat) => {
                    const scoreHoverGlow =
                      cat.score >= 85
                        ? "border-emerald-500/60 hover:border-emerald-400 hover:ring-2 hover:ring-emerald-400/35 hover:shadow-[0_10px_24px_-6px_rgba(16,185,129,0.4)]"
                        : cat.score >= 70
                          ? "border-amber-400/65 hover:border-amber-300 hover:ring-2 hover:ring-amber-400/35 hover:shadow-[0_10px_24px_-6px_rgba(245,158,11,0.4)]"
                          : "border-rose-500/65 hover:border-rose-400 hover:ring-2 hover:ring-rose-500/35 hover:shadow-[0_10px_24px_-6px_rgba(244,63,94,0.4)]";

                    return (
                      <button
                        key={cat.id}
                        onClick={() => {
                          setViewMode("all");
                          const el = document.getElementById(`section-${cat.id}`);
                          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                        }}
                        className={`group p-4 rounded-2xl border bg-slate-50/70 dark:bg-slate-950/60 hover:bg-white dark:hover:bg-slate-900 hover:-translate-y-0.5 transition-all duration-300 text-left flex items-center gap-3.5 shadow-sm ${scoreHoverGlow}`}
                      >
                      <div
                        className={`w-12 h-12 rounded-full border-2 flex items-center justify-center font-display font-extrabold text-lg shrink-0 group-hover:scale-105 transition-transform ${getCircleGradeColor(
                          cat.score
                        )}`}
                      >
                        {scoreToLetter(cat.score)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-slate-500">Pillar {cat.number}</div>
                        <div className="font-display font-bold text-sm text-slate-900 dark:text-white truncate">
                          {cat.title.split("&")[0].trim()}
                        </div>
                        <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mt-0.5">
                          Score: {cat.score}%
                        </div>
                      </div>
                    </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 3. SEMRUSH-STYLE INTERACTIVE AUDIT GRAPHS & LIVE TELEMETRY */}
            <AuditChartsGrid result={result} />

            {/* 4. 3D PERSPECTIVE DEVICE PREVIEW & LIVE GOOGLE SERP MOCKUP */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-2 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-red-600">
                    3D Device &amp; Search Rendering
                  </span>
                  <h3 className="font-display font-bold text-2xl text-slate-900 dark:text-white mt-0.5">
                    Brand Identity, Desktop, Mobile &amp; Google SERP Preview
                  </h3>
                </div>
                <span className="text-xs font-medium text-slate-500">
                  Logo &amp; OpenGraph Verified
                </span>
              </div>
              <WebsitePreview3D result={result} />
            </div>

            {/* 5. EXECUTIVE DIAGNOSTIC STORY & 30-DAY RECOVERY ROADMAP */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
              <div className="flex items-center gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                <BookOpen className="w-6 h-6 text-red-600" />
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-red-600 block">
                    Executive Audit Narrative
                  </span>
                  <h3 className="font-display font-bold text-2xl text-slate-900 dark:text-white">
                    Diagnostic Story &amp; Strategy for {result.brandIdentity.brandName}
                  </h3>
                </div>
              </div>

              <div className="space-y-3 text-[15px] text-slate-700 dark:text-slate-300 leading-[1.7]">
                <p className="font-display font-bold text-lg text-slate-900 dark:text-white">
                  {result.executiveStory.headline}
                </p>
                <p>{result.executiveStory.overviewParagraph}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    Core Strengths
                  </span>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {result.executiveStory.strengthsSummary}
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 space-y-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    Urgent Bottlenecks
                  </span>
                  <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {result.executiveStory.urgentPrioritiesSummary}
                  </p>
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
                <span className="font-display text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-white block">
                  30-Day Recovery &amp; Growth Roadmap
                </span>
                <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
                  {result.executiveStory.roadmap30Day.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-red-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* 6. PRIORITY RECOMMENDATIONS MATRIX */}
            {priorityIssues.length > 0 && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-red-600">
                      Priority Recommendations
                    </span>
                    <h3 className="font-display font-bold text-2xl text-slate-900 dark:text-white mt-0.5">
                      Top Issues &amp; How to Sort Them Out ({priorityIssues.length} Actions)
                    </h3>
                  </div>
                  <span className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-800 self-start sm:self-auto">
                    Ordered by Ranking Impact
                  </span>
                </div>

                <div className="space-y-4">
                  {priorityIssues.slice(0, 8).map((chk, idx) => (
                    <div
                      key={`prio-${chk.id}-${idx}`}
                      className={`p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-3 ${getLeftStripeClass(
                        chk.status
                      )}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          {getStatusIcon(chk.status)}
                          <span className="font-display text-base font-bold text-slate-900 dark:text-white">
                            {chk.code} {chk.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-slate-500">{chk.categoryTitle}</span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              chk.status === "error"
                                ? "bg-rose-600 text-white"
                                : "bg-amber-500 text-white"
                            }`}
                          >
                            {chk.status === "error" ? "Critical Fix" : "High Priority"}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        <strong className="text-slate-900 dark:text-white">Issue: </strong>
                        {chk.issueExplanation}
                      </p>
                      <div className="text-sm text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                        <strong className="text-xs font-bold uppercase tracking-wider text-red-600 block mb-1.5">
                          Step-by-Step Solution:
                        </strong>
                        <ul className="list-disc pl-5 space-y-1 leading-relaxed">
                          {chk.howToFix.map((step, i) => (
                            <li key={i}>{step}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 7. FULL A-TO-Z 10-SECTION INSPECTION EXPLORER */}
            <div className="space-y-6">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                <div className="flex items-center gap-2.5">
                  <Layers className="w-5 h-5 text-red-600" />
                  <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white">
                    Complete A-to-Z Audit Inspection
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => setViewMode("all")}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                      viewMode === "all"
                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    All 10 Sections
                  </button>
                  <button
                    onClick={() => setViewMode("issues")}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all inline-flex items-center gap-1.5 ${
                      viewMode === "issues"
                        ? "bg-red-600 text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    <Filter className="w-4 h-4" />
                    Issues Only ({priorityIssues.length})
                  </button>
                </div>
              </div>

              {/* All 10 Category Sections */}
              {filteredCategories.map((cat: AuditCategorySection) => (
                <section
                  key={cat.id}
                  id={`section-${cat.id}`}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 scroll-mt-24"
                >
                  {/* Section Heading */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
                    <div>
                      <div className="flex items-center gap-2.5 mb-1.5">
                        <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white text-xs font-bold">
                          Section {cat.number} of 10
                        </span>
                        <span className="text-xs font-semibold text-slate-500">
                          Importance: <strong className="text-slate-800 dark:text-slate-200">{cat.importance}</strong>
                        </span>
                      </div>
                      <h4 className="font-display font-extrabold text-2xl text-slate-900 dark:text-white">
                        {cat.title}
                      </h4>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{cat.storyNote}</p>
                    </div>

                    <div className="shrink-0">
                      <div
                        className={`w-16 h-16 rounded-2xl border-2 flex flex-col items-center justify-center font-display font-extrabold text-xl ${getCircleGradeColor(
                          cat.score
                        )}`}
                      >
                        <span>{scoreToLetter(cat.score)}</span>
                        <span className="text-xs font-bold">{cat.score}%</span>
                      </div>
                    </div>
                  </div>

                  {/* Checks Inside Section */}
                  <div className="space-y-4">
                    {cat.checks.map((chk: AuditCheckItem) => (
                      <div
                        key={chk.id}
                        className={`p-5 sm:p-6 rounded-2xl bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-4 ${getLeftStripeClass(
                          chk.status
                        )}`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            {getStatusIcon(chk.status)}
                            <h5 className="font-display text-base sm:text-[17px] font-bold text-slate-900 dark:text-white">
                              {chk.code} {chk.name}
                            </h5>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-bold self-start sm:self-auto ${
                              chk.status === "good"
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                                : chk.status === "warning"
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                                : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                            }`}
                          >
                            {chk.status === "good" ? "Passed" : chk.status === "warning" ? "Warning" : "Critical Issue"}
                          </span>
                        </div>

                        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-800 dark:text-slate-200">
                          <span className="font-semibold text-slate-500 mr-2">What We Found:</span>
                          <span className="font-medium">{chk.value}</span>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-sm">
                          <div className="space-y-1.5">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                              Diagnostic Analysis
                            </span>
                            <p className="text-slate-700 dark:text-slate-300 leading-[1.65]">
                              {chk.issueExplanation}
                            </p>
                          </div>

                          <div className="space-y-1.5">
                            <span className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400 block">
                              How to Sort Out / Fix
                            </span>
                            <ul className="list-disc pl-5 space-y-1.5 text-slate-700 dark:text-slate-300 leading-relaxed">
                              {chk.howToFix.map((fix, i) => (
                                <li key={i}>{fix}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        {chk.codeExample && (
                          <div className="pt-1">
                            <div className="flex items-center justify-between bg-slate-900 text-slate-300 px-4 py-2 rounded-t-xl text-xs font-semibold border-b border-slate-800">
                              <span>Recommended Code Snippet</span>
                              <button
                                onClick={() => handleCopyCode(chk.id, chk.codeExample!)}
                                className="inline-flex items-center gap-1.5 text-white hover:text-red-400 transition-colors"
                              >
                                {copiedId === chk.id ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span>Copy Code</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <pre className="p-4 rounded-b-xl bg-slate-950 text-emerald-300 font-mono text-xs overflow-x-auto leading-relaxed">
                              {chk.codeExample}
                            </pre>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* PRINT-ONLY MULTI-PAGE EXECUTIVE A4 DOSSIER */}
      {result && <AuditPrintDossier result={result} agencyName={agencyName} />}
    </>
  );
}
