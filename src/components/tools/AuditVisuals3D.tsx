"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  PieChart,
  Pie,
  CartesianGrid,
  Legend,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from "recharts";
import {
  Lock,
  Monitor,
  Smartphone,
  Globe,
  Sparkles,
  CheckCircle2,
  Activity,
  Link2,
  Image as ImageIcon,
  FileCode2,
  Bot,
  Gauge,
} from "lucide-react";
import type { BrandIdentity, ComprehensiveAuditResult } from "@/lib/seo-audit-types";

interface BrandLogoBadgeProps {
  brand: BrandIdentity;
  size?: "sm" | "md" | "lg";
}

/**
 * Displays the audited website's tracked Logo / Favicon with clean fallback cascade.
 */
export function BrandLogoBadge({ brand, size = "md" }: BrandLogoBadgeProps) {
  const candidates = [
    brand.logoDataUri,
    brand.logoUrl,
    brand.faviconUrl,
    `https://www.google.com/s2/favicons?domain=${brand.domain}&sz=128`,
  ].filter(Boolean) as string[];

  const [idx, setIdx] = useState(0);

  const dims =
    size === "lg"
      ? "w-16 h-16 rounded-2xl p-2"
      : size === "sm"
      ? "w-8 h-8 rounded-lg p-1"
      : "w-12 h-12 rounded-xl p-1.5";

  const currentSrc = candidates[idx];

  if (!currentSrc) {
    return (
      <div
        className={`${dims} bg-slate-900 text-white font-display font-bold text-lg flex items-center justify-center border border-slate-700 shadow-md shrink-0`}
        style={brand.themeColor ? { backgroundColor: brand.themeColor } : undefined}
      >
        {brand.brandName.charAt(0).toUpperCase()}
      </div>
    );
  }

  return (
    <div
      className={`${dims} bg-white border border-slate-200 shadow-sm flex items-center justify-center overflow-hidden shrink-0`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={currentSrc}
        alt={`${brand.brandName} Logo`}
        className="max-w-full max-h-full object-contain"
        onError={() => setIdx((prev) => prev + 1)}
      />
    </div>
  );
}

interface ScorePrism3DProps {
  score: number;
  grade: string;
  size?: number;
}

/**
 * Clean 3D-style isometric radial score orb with crisp readable typography.
 */
export function ScorePrism3D({ score, grade, size = 168 }: ScorePrism3DProps) {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const palette =
    score >= 85
      ? { primary: "#10b981", secondary: "#047857", glow: "rgba(16,185,129,0.22)" }
      : score >= 70
      ? { primary: "#f59e0b", secondary: "#b45309", glow: "rgba(245,158,11,0.22)" }
      : { primary: "#e11d48", secondary: "#9f1239", glow: "rgba(225,29,72,0.25)" };

  return (
    <div className="relative inline-flex flex-col items-center justify-center select-none">
      <div
        className="absolute -bottom-2 w-28 h-5 rounded-full blur-md opacity-70 pointer-events-none"
        style={{ background: palette.glow }}
      />
      <svg width={size} height={size} viewBox="0 0 150 150" className="drop-shadow-lg">
        <defs>
          <linearGradient id="scoreSphereGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.primary} />
            <stop offset="100%" stopColor={palette.secondary} />
          </linearGradient>
          <radialGradient id="innerOrb3D" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="70%" stopColor="#f8fafc" stopOpacity="1" />
            <stop offset="100%" stopColor="#e2e8f0" stopOpacity="1" />
          </radialGradient>
        </defs>

        <circle cx="75" cy="79" r="64" fill="#cbd5e1" opacity="0.35" />
        <circle cx="75" cy="75" r="65" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />

        <circle
          cx="75"
          cy="75"
          r={radius}
          fill="url(#innerOrb3D)"
          stroke="#e2e8f0"
          strokeWidth="11"
        />

        <circle
          cx="75"
          cy="75"
          r={radius}
          fill="none"
          stroke="url(#scoreSphereGrad)"
          strokeWidth="11"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform="rotate(-90 75 75)"
        />

        <path
          d="M 42 46 Q 75 24 108 46"
          fill="none"
          stroke="#ffffff"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.7"
        />

        <rect x="48" y="34" width="54" height="20" rx="10" fill={palette.primary} />
        <text
          x="75"
          y="47.5"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="10"
          fontWeight="700"
          fontFamily="Inter, system-ui, sans-serif"
        >
          GRADE {grade}
        </text>

        <text
          x="75"
          y="88"
          textAnchor="middle"
          fill="#0f172a"
          fontSize="33"
          fontWeight="800"
          fontFamily="Plus Jakarta Sans, Inter, system-ui, sans-serif"
        >
          {score}
        </text>
        <text
          x="75"
          y="105"
          textAnchor="middle"
          fill="#64748b"
          fontSize="10"
          fontWeight="600"
          fontFamily="Inter, system-ui, sans-serif"
        >
          OUT OF 100
        </text>
      </svg>
    </div>
  );
}

interface WebsitePreview3DProps {
  result: ComprehensiveAuditResult;
}

/**
 * Clean 3D Perspective Desktop Browser + Floating Mobile Smartphone Mockup
 */
export function WebsitePreview3D({ result }: WebsitePreview3DProps) {
  const { brandIdentity, executiveOverview } = result;
  const heroVisual = brandIdentity.ogImageDataUri || brandIdentity.ogImage;

  return (
    <div className="relative py-4 px-1 sm:px-3">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* 3D Perspective Desktop Frame (8 Cols) */}
        <div
          className="lg:col-span-8 relative rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.12)] overflow-hidden transition-transform duration-500 hover:scale-[1.005]"
          style={{
            transform: "perspective(1200px) rotateY(1.2deg) rotateX(0.8deg)",
          }}
        >
          {/* Browser Chrome Header */}
          <div className="bg-slate-100 dark:bg-slate-800 px-4 py-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-rose-500" />
              <span className="w-3 h-3 rounded-full bg-amber-400" />
              <span className="w-3 h-3 rounded-full bg-emerald-500" />
            </div>

            <div className="flex-1 max-w-md bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 truncate">
              <Lock className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span className="truncate font-sans">{result.finalUrl}</span>
            </div>

            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-950 text-white text-xs font-semibold">
              <Monitor className="w-3.5 h-3.5 text-emerald-400" />
              Desktop {executiveOverview.desktopSpeedScore}/100
            </span>
          </div>

          {/* Inside Desktop Canvas */}
          <div className="p-5 sm:p-7 bg-gradient-to-br from-white via-slate-50/70 to-slate-100/50 dark:from-slate-900 dark:to-slate-950 space-y-5">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <BrandLogoBadge brand={brandIdentity} size="md" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-display font-bold text-lg text-slate-900 dark:text-white truncate">
                      {brandIdentity.brandName}
                    </h4>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold border border-emerald-200 dark:border-emerald-800 shrink-0">
                      Logo Tracked
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 truncate mt-0.5">{brandIdentity.domain}</p>
                </div>
              </div>

              {brandIdentity.themeColor && (
                <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 font-medium">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-slate-300"
                    style={{ backgroundColor: brandIdentity.themeColor }}
                  />
                  <span>{brandIdentity.themeColor}</span>
                </div>
              )}
            </div>

            {/* Visual Preview Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              {/* Google SERP Simulation Snippet */}
              <div className="sm:col-span-7 bg-white dark:bg-slate-950 rounded-xl p-4 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-red-600" />
                  Live Google Search Result Preview
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 truncate">
                  <BrandLogoBadge brand={brandIdentity} size="sm" />
                  <span className="truncate">{result.finalUrl}</span>
                </div>
                <div className="text-[#1a0dab] dark:text-blue-400 font-sans font-semibold text-base leading-snug line-clamp-2">
                  {executiveOverview.pageTitle || `${brandIdentity.brandName} — Official Site`}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {executiveOverview.metaDescription ||
                    "No meta description found on target page — Google will synthesize snippet text dynamically from body content."}
                </p>
              </div>

              {/* Captured OG Visual Card */}
              <div className="sm:col-span-5 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 aspect-[16/10] relative shadow-sm flex items-center justify-center">
                {heroVisual ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={heroVisual}
                    alt={`${brandIdentity.brandName} OpenGraph Preview`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="p-4 text-center space-y-1.5 text-white">
                    <Sparkles className="w-6 h-6 text-amber-400 mx-auto" />
                    <span className="text-xs font-semibold block text-slate-200">
                      {brandIdentity.brandName}
                    </span>
                    <span className="text-[11px] text-slate-400 block">
                      No Social Preview Banner
                    </span>
                  </div>
                )}
                <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/75 text-white text-[11px] font-medium">
                  Social OG Card
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 3D Floating Mobile Smartphone Frame (4 Cols) */}
        <div
          className="lg:col-span-4 mx-auto w-full max-w-[270px] rounded-[2rem] border-[6px] border-slate-900 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_24px_48px_-12px_rgba(15,23,42,0.2)] overflow-hidden relative"
          style={{
            transform: "perspective(1000px) rotateY(-3.5deg) rotateX(1.5deg)",
          }}
        >
          <div className="bg-slate-900 h-5 flex items-center justify-center">
            <div className="w-16 h-2.5 bg-slate-800 rounded-b-lg" />
          </div>

          <div className="p-4 space-y-3 bg-gradient-to-b from-white to-slate-50 dark:from-slate-900 dark:to-slate-950">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <BrandLogoBadge brand={brandIdentity} size="sm" />
                <span className="font-display font-bold text-sm text-slate-900 dark:text-white truncate">
                  {brandIdentity.brandName}
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-red-600 text-white text-[10px] font-bold">
                Mobile
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-medium text-slate-500 flex items-center gap-1.5">
                <Smartphone className="w-3.5 h-3.5 text-red-600" />
                Mobile Rendering
              </div>
              <h5 className="font-display font-bold text-sm text-slate-900 dark:text-white line-clamp-2 leading-snug">
                {executiveOverview.h1Text || executiveOverview.pageTitle || brandIdentity.brandName}
              </h5>
              <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                {brandIdentity.siteDescription}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-2 text-center">
              <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-sm font-bold text-slate-900 dark:text-white block">
                  {executiveOverview.mobileSpeedScore}/100
                </span>
                <span className="text-[11px] text-slate-500">Speed Est.</span>
              </div>
              <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <span className="text-sm font-bold text-emerald-600 block">
                  {(executiveOverview.simulatedLcpMs / 1000).toFixed(1)}s
                </span>
                <span className="text-[11px] text-slate-500">Est. LCP</span>
              </div>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-600 font-semibold pt-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Responsive Viewport Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface AuditChartsGridProps {
  result: ComprehensiveAuditResult;
}

/**
 * Semrush-Grade Site Audit Visual Dashboard + 10-Pillar Radar & Score Bar Visualization
 * 100% derived from live ComprehensiveAuditResult crawl telemetry.
 */
export function AuditChartsGrid({ result }: AuditChartsGridProps) {
  const categoryList = Object.values(result.categories);
  const { summaryStats, executiveOverview } = result;

  const chartData = categoryList.map((cat) => {
    const passed = cat.checks.filter((c) => c.status === "good").length;
    const warnings = cat.checks.filter((c) => c.status === "warning").length;
    const errors = cat.checks.filter((c) => c.status === "error").length;
    return {
      name: `${cat.number}. ${cat.title.split(" ")[0]}`,
      shortName: cat.title.split("&")[0].trim(),
      fullTitle: cat.title,
      score: cat.score,
      passed,
      warnings,
      errors,
    };
  });

  const checkMixData = [
    { name: "Passed", value: summaryStats.passedCount, color: "#10b981" },
    { name: "Warnings", value: summaryStats.warningCount, color: "#f59e0b" },
    { name: "Critical Errors", value: summaryStats.criticalCount, color: "#C8102E" },
  ].filter((d) => d.value > 0);

  const passRatePct =
    summaryStats.totalChecks > 0
      ? Math.round((summaryStats.passedCount / summaryStats.totalChecks) * 100)
      : 0;

  const linkSplitData = [
    { name: "Internal Links", value: executiveOverview.internalLinks, color: "#0EA5E9" },
    { name: "External Links", value: executiveOverview.externalLinks, color: "#8B5CF6" },
  ].filter((d) => d.value > 0);

  const keywordBarData = (executiveOverview.topKeywords || []).slice(0, 8).map((kw) => ({
    keyword: kw.word.length > 14 ? `${kw.word.slice(0, 14)}…` : kw.word,
    fullKeyword: kw.word,
    count: kw.count,
    density: kw.density,
  }));

  const optimizedImages = Math.max(0, executiveOverview.totalImages - executiveOverview.missingAltImages);
  const altCoveragePct =
    executiveOverview.totalImages > 0
      ? Math.round((optimizedImages / executiveOverview.totalImages) * 100)
      : 100;

  const internalRatioPct =
    executiveOverview.totalLinks > 0
      ? Math.round((executiveOverview.internalLinks / executiveOverview.totalLinks) * 100)
      : 0;

  const getBarColor = (score: number) => {
    if (score >= 85) return "#10b981";
    if (score >= 70) return "#f59e0b";
    return "#C8102E";
  };

  return (
    <div className="space-y-6 print:hidden">
      {/* ROW 1: SEMRUSH SITE HEALTH DONUT & THEMATIC PILLAR ISSUES STACKED BAR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Checks Distribution Donut */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-red-600">
              Crawl Checks Distribution
            </span>
            <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white mt-0.5">
              Passed vs Warnings vs Errors
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {summaryStats.totalChecks} live checks inspected on {result.domain}
            </p>
          </div>

          <div className="relative h-[220px] w-full my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={checkMixData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={86}
                  paddingAngle={3}
                  strokeWidth={0}
                >
                  {checkMixData.map((entry, idx) => (
                    <Cell key={`mix-${idx}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: unknown, name: unknown) => [
                    `${Number(value)} checks`,
                    String(name),
                  ]}
                  contentStyle={{ fontSize: "12px", borderRadius: "10px" }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="font-display font-extrabold text-2xl text-slate-900 dark:text-white">
                {passRatePct}%
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Pass Rate
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40">
              <div className="font-display font-bold text-base text-emerald-700 dark:text-emerald-400">
                {summaryStats.passedCount}
              </div>
              <div className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-500">
                Passed
              </div>
            </div>
            <div className="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40">
              <div className="font-display font-bold text-base text-amber-700 dark:text-amber-400">
                {summaryStats.warningCount}
              </div>
              <div className="text-[11px] font-semibold text-amber-600 dark:text-amber-500">
                Warnings
              </div>
            </div>
            <div className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40">
              <div className="font-display font-bold text-base text-rose-700 dark:text-rose-400">
                {summaryStats.criticalCount}
              </div>
              <div className="text-[11px] font-semibold text-rose-600 dark:text-rose-500">
                Critical
              </div>
            </div>
          </div>
        </div>

        {/* Thematic Issues Stacked Bar Chart */}
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-red-600">
                Semrush-Style Thematic Breakdown
              </span>
              <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white mt-0.5">
                Passed, Warnings &amp; Critical Errors by SEO Pillar
              </h3>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 self-start">
              10 Live Audit Pillars
            </span>
          </div>
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#64748b", fontWeight: 600 }}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={48}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                <Tooltip
                  contentStyle={{ fontSize: "12px", borderRadius: "10px" }}
                  labelFormatter={(label) => String(label)}
                />
                <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "6px" }} />
                <Bar dataKey="passed" name="Passed" stackId="checks" fill="#10b981" radius={[0, 0, 0, 0]} />
                <Bar dataKey="warnings" name="Warnings" stackId="checks" fill="#f59e0b" radius={[0, 0, 0, 0]} />
                <Bar dataKey="errors" name="Critical Errors" stackId="checks" fill="#C8102E" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ROW 2: 6 SEMRUSH THEMATIC TELEMETRY CARDS (100% LIVE CRAWL NUMBERS) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {/* 1. Technical & Crawlability */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-red-600" />
              Crawlability &amp; Server
            </span>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
              HTTP {result.statusCode}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div>
              <div className="font-display font-extrabold text-xl text-slate-900 dark:text-white">
                {executiveOverview.ttfbMs}ms
              </div>
              <div className="text-[11px] text-slate-500">Live TTFB</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-xl text-slate-900 dark:text-white">
                {executiveOverview.htmlSizeKb}KB
              </div>
              <div className="text-[11px] text-slate-500">HTML Weight</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-xl text-slate-900 dark:text-white">
                {executiveOverview.textToHtmlRatio}%
              </div>
              <div className="text-[11px] text-slate-500">Text Ratio</div>
            </div>
          </div>
        </div>

        {/* 2. Core Web Vitals & Speed */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Gauge className="w-4 h-4 text-sky-600" />
              CWV Telemetry (Est.)
            </span>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300">
              Mob {executiveOverview.mobileSpeedScore} • Desk {executiveOverview.desktopSpeedScore}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div>
              <div className="font-display font-extrabold text-xl text-slate-900 dark:text-white">
                {(executiveOverview.simulatedLcpMs / 1000).toFixed(2)}s
              </div>
              <div className="text-[11px] text-slate-500">Est. LCP</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-xl text-slate-900 dark:text-white">
                {executiveOverview.simulatedInpMs}ms
              </div>
              <div className="text-[11px] text-slate-500">Est. INP</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-xl text-slate-900 dark:text-white">
                {executiveOverview.simulatedCls}
              </div>
              <div className="text-[11px] text-slate-500">Est. CLS</div>
            </div>
          </div>
        </div>

        {/* 3. Internal Linking Architecture */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Link2 className="w-4 h-4 text-indigo-600" />
              Link Architecture
            </span>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
              {executiveOverview.totalLinks} Total Links
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>Internal: {executiveOverview.internalLinks} ({internalRatioPct}%)</span>
              <span>External: {executiveOverview.externalLinks}</span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-violet-100 dark:bg-violet-950 overflow-hidden">
              <div
                className="h-full bg-sky-500 rounded-full transition-all"
                style={{ width: `${internalRatioPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* 4. Images & Alt Text Coverage */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <ImageIcon className="w-4 h-4 text-emerald-600" />
              Media &amp; Alt Coverage
            </span>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
              {altCoveragePct}% Alt Covered
            </span>
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>With Alt: {optimizedImages} / {executiveOverview.totalImages}</span>
              <span className={executiveOverview.missingAltImages > 0 ? "text-rose-600" : "text-emerald-600"}>
                Missing Alt: {executiveOverview.missingAltImages}
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-rose-100 dark:bg-rose-950 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all"
                style={{ width: `${altCoveragePct}%` }}
              />
            </div>
          </div>
        </div>

        {/* 5. Content Depth & Tag Lengths */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <FileCode2 className="w-4 h-4 text-amber-600" />
              Content &amp; Meta Structure
            </span>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
              {executiveOverview.wordCount} Words
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2 pt-1">
            <div>
              <div className="font-display font-extrabold text-xl text-slate-900 dark:text-white">
                {executiveOverview.pageTitle.length}ch
              </div>
              <div className="text-[11px] text-slate-500">Title Len</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-xl text-slate-900 dark:text-white">
                {executiveOverview.metaDescription.length}ch
              </div>
              <div className="text-[11px] text-slate-500">Meta Len</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-xl text-slate-900 dark:text-white">
                {executiveOverview.h2Count}/{executiveOverview.h3Count}
              </div>
              <div className="text-[11px] text-slate-500">H2 / H3 Tags</div>
            </div>
          </div>
        </div>

        {/* 6. AI Search / GEO & Schema Readiness */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Bot className="w-4 h-4 text-rose-600" />
              AI Search (GEO) &amp; Schema
            </span>
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded ${
                executiveOverview.robotsAllowsAiBots
                  ? "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300"
                  : "bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300"
              }`}
            >
              {executiveOverview.robotsAllowsAiBots ? "AI Bots Allowed" : "AI Bots Blocked"}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <div className="font-display font-extrabold text-xl text-slate-900 dark:text-white">
                {executiveOverview.aiCitabilityScore}%
              </div>
              <div className="text-[11px] text-slate-500">GEO Citability</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-xl text-slate-900 dark:text-white">
                {executiveOverview.schemaTypes.length}
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                {executiveOverview.schemaTypes.length > 0
                  ? executiveOverview.schemaTypes.slice(0, 2).join(", ")
                  : "Schemas Found"}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ROW 3: LINK PROFILE SPLIT & LIVE EXTRACTED KEYWORDS DENSITY */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-red-600">
              Anchor Distribution
            </span>
            <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white mt-0.5">
              Internal vs External Links ({executiveOverview.totalLinks})
            </h3>
          </div>
          {linkSplitData.length > 0 ? (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={linkSplitData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={4}
                    strokeWidth={0}
                  >
                    {linkSplitData.map((entry, idx) => (
                      <Cell key={`link-${idx}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: unknown, name: unknown) => [
                      `${Number(value)} links`,
                      String(name),
                    ]}
                    contentStyle={{ fontSize: "12px", borderRadius: "10px" }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-16 text-center">
              No outbound or internal links detected in HTML response.
            </p>
          )}
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-red-600">
              On-Page Topical Extraction
            </span>
            <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white mt-0.5">
              Top Extracted Page Keywords &amp; Frequency
            </h3>
          </div>
          {keywordBarData.length > 0 ? (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={keywordBarData} margin={{ top: 8, right: 16, left: -12, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                  <XAxis
                    dataKey="keyword"
                    tick={{ fontSize: 11, fill: "#64748b", fontWeight: 600 }}
                    interval={0}
                    angle={-15}
                    textAnchor="end"
                    height={46}
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#64748b" }} />
                  <Tooltip
                    formatter={(value: unknown, _name: unknown, props: { payload?: { density?: string; fullKeyword?: string } }) => [
                      `${Number(value)} mentions (${props?.payload?.density || ""})`,
                      props?.payload?.fullKeyword || "Keyword",
                    ]}
                    contentStyle={{ fontSize: "12px", borderRadius: "10px" }}
                  />
                  <Bar dataKey="count" name="Occurrences" fill="#0EA5E9" radius={[6, 6, 0, 0]} barSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-16 text-center">
              Insufficient body text to extract keyword density distribution.
            </p>
          )}
        </div>
      </div>

      {/* ROW 4: 10-AREA RADAR & PILLAR SCORE COMPARISON BARS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 10-Pillar Radar Polygon */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-red-600">
              360° Health Balance
            </span>
            <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white mt-0.5">
              10-Area Coverage Radar
            </h3>
          </div>
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={chartData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: "#475569", fontWeight: 600, fontFamily: "Inter, sans-serif" }}
                />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                <Radar
                  name={result.brandIdentity.brandName}
                  dataKey="score"
                  stroke="#C8102E"
                  strokeWidth={2.5}
                  fill="#C8102E"
                  fillOpacity={0.2}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Horizontal Pillar Comparison Bars */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-red-600">
              Section Benchmarks
            </span>
            <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white mt-0.5">
              Pillar Scores (0–100%)
            </h3>
          </div>
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 20, left: 30, bottom: 5 }}>
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fontFamily: "Inter, sans-serif" }} />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={100}
                  tick={{ fontSize: 12, fontWeight: 600, fill: "#334155", fontFamily: "Inter, sans-serif" }}
                />
                <Tooltip
                  formatter={(value: number) => [`${value}% Health`, "Score"]}
                  labelFormatter={(label) => String(label)}
                />
                <Bar dataKey="score" radius={[0, 8, 8, 0]} barSize={18}>
                  {chartData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={getBarColor(entry.score)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
