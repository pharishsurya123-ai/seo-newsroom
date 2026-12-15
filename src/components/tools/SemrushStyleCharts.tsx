"use client";

import React from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const PALETTE = ["#C8102E", "#0EA5E9", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899"];

export function DomainAuthorityCharts({
  trancoHistory,
  internalLinks,
  externalLinks,
  securityHeaderCount,
  schemaCount,
}: {
  trancoHistory: { date: string; rank: number }[];
  internalLinks: number;
  externalLinks: number;
  securityHeaderCount: number;
  schemaCount: number;
}) {
  const linkSplitData = [
    { name: "Internal Links", value: internalLinks || 0 },
    { name: "External Links", value: externalLinks || 0 },
  ].filter((d) => d.value > 0);

  const trustBarData = [
    { metric: "Security Headers", count: securityHeaderCount, max: 3 },
    { metric: "JSON-LD Schemas", count: Math.min(schemaCount, 5), max: 5 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* 30-Day Tranco Global Rank Trend */}
      <div className="lg:col-span-7 p-4 rounded-xl border border-border bg-background/60">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
              30-Day Global Rank Trajectory (Tranco Live)
            </h4>
            <p className="text-[11px] text-muted-foreground">
              Lower rank number = higher global domain popularity
            </p>
          </div>
          {trancoHistory.length > 0 && (
            <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600">
              {trancoHistory.length}d Verified
            </span>
          )}
        </div>

        {trancoHistory.length > 1 ? (
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trancoHistory} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="rankGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10 }}
                  tickFormatter={(v: string) => v.slice(5)}
                  minTickGap={20}
                />
                <YAxis
                  reversed
                  domain={["auto", "auto"]}
                  tick={{ fontSize: 10 }}
                  width={52}
                  tickFormatter={(v: number) => `#${v.toLocaleString()}`}
                />
                <Tooltip
                  formatter={(value: unknown) => [`#${Number(value).toLocaleString()}`, "Global Rank"]}
                  contentStyle={{ fontSize: "12px", borderRadius: "8px" }}
                />
                <Area
                  type="monotone"
                  dataKey="rank"
                  stroke="#10B981"
                  strokeWidth={2.5}
                  fill="url(#rankGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-48 flex items-center justify-center text-xs text-muted-foreground text-center px-4">
            Domain is currently outside Tranco Top-1M global rank history. Test established sites like moz.com or ahrefs.com to see 30-day trajectories.
          </div>
        )}
      </div>

      {/* On-Page Link Balance Donut + Trust Signal Bars */}
      <div className="lg:col-span-5 p-4 rounded-xl border border-border bg-background/60 flex flex-col justify-between gap-3">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
            On-Page Link Distribution &amp; Trust Signals
          </h4>
          <p className="text-[11px] text-muted-foreground">
            Internal vs Outbound crawl weight &amp; schema density
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2 items-center">
          <div className="h-36">
            {linkSplitData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={linkSplitData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={28}
                    outerRadius={50}
                    paddingAngle={3}
                  >
                    {linkSplitData.map((_, i) => (
                      <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "8px" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-[11px] text-muted-foreground">No links</div>
            )}
          </div>

          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trustBarData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <XAxis dataKey="metric" tick={{ fontSize: 9 }} />
                <YAxis tick={{ fontSize: 9 }} />
                <Tooltip contentStyle={{ fontSize: "11px", borderRadius: "8px" }} />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {trustBarData.map((_, i) => (
                    <Cell key={i} fill={PALETTE[(i + 1) % PALETTE.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4 text-[11px]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C8102E]" /> Internal ({internalLinks})
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#0EA5E9]" /> External ({externalLinks})
          </span>
        </div>
      </div>
    </div>
  );
}

export function BacklinkDistributionCharts({
  summary,
}: {
  summary: {
    wikipediaCount: number;
    hackerNewsTotal: number;
    stackOverflowCount: number;
    dofollowCount: number;
    nofollowCount: number;
    verifiedChecked: number;
    verifiedLive: number;
  };
}) {
  const sourceBars = [
    { source: "Wikipedia", count: summary.wikipediaCount },
    { source: "Hacker News", count: summary.hackerNewsTotal },
    { source: "StackOverflow", count: summary.stackOverflowCount },
  ];

  const followDonut = [
    { name: "Dofollow", value: summary.dofollowCount },
    { name: "Nofollow / UGC", value: summary.nofollowCount },
    {
      name: "Unverified / Removed",
      value: Math.max(0, summary.verifiedChecked - summary.verifiedLive),
    },
  ].filter((x) => x.value > 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="bg-card border border-border rounded-2xl p-5 space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
          Verified Public Citation Channels
        </h4>
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sourceBars} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
              <XAxis dataKey="source" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ fontSize: "12px", borderRadius: "8px" }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {sourceBars.map((_, i) => (
                  <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5 space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
          Live Crawled Follow / Nofollow Ratio
        </h4>
        <div className="h-44 flex items-center">
          {followDonut.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={followDonut}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={40}
                  outerRadius={66}
                  paddingAngle={4}
                >
                  {followDonut.map((_, i) => (
                    <Cell key={i} fill={PALETTE[(i + 2) % PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: "12px", borderRadius: "8px" }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="w-full text-center text-xs text-muted-foreground">
              No live verified referring URLs in sample
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function KeywordAnalyticsCharts({
  intentCounts,
  results,
}: {
  intentCounts: {
    questions: number;
    comparisons: number;
    commercial: number;
    howTo: number;
    longTail: number;
  };
  results: { engines: string[]; wordCount: number }[];
}) {
  const intentData = [
    { name: "Commercial", value: intentCounts.commercial },
    { name: "Questions (AEO)", value: intentCounts.questions },
    { name: "How-To", value: intentCounts.howTo },
    { name: "Comparisons", value: intentCounts.comparisons },
    { name: "Long-Tail", value: intentCounts.longTail },
  ].filter((d) => d.value > 0);

  const engineCounts = [
    { engine: "Google", count: results.filter((r) => r.engines.includes("Google")).length },
    { engine: "YouTube", count: results.filter((r) => r.engines.includes("YouTube")).length },
    { engine: "DuckDuckGo", count: results.filter((r) => r.engines.includes("DuckDuckGo")).length },
    {
      engine: "4+ Word Tail",
      count: results.filter((r) => r.wordCount >= 4).length,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="bg-card border border-border rounded-2xl p-5 space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Search Intent Cluster Mix
          </h4>
          <span className="text-[11px] font-mono text-muted-foreground">Semrush Intent View</span>
        </div>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={intentData}
                dataKey="value"
                nameKey="name"
                innerRadius={42}
                outerRadius={70}
                paddingAngle={3}
              >
                {intentData.map((_, i) => (
                  <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ fontSize: "12px", borderRadius: "8px" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap justify-center gap-3 text-[11px]">
          {intentData.map((d, i) => (
            <span key={d.name} className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: PALETTE[i % PALETTE.length] }}
              />
              {d.name} ({d.value})
            </span>
          ))}
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5 space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
            Cross-Engine Discovery &amp; Long-Tail Depth
          </h4>
          <span className="text-[11px] font-mono text-muted-foreground">Live Reach</span>
        </div>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={engineCounts} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
              <XAxis dataKey="engine" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={{ fontSize: "12px", borderRadius: "8px" }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                {engineCounts.map((_, i) => (
                  <Cell key={i} fill={PALETTE[(i + 1) % PALETTE.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export function BrokenLinksCharts({
  healthyCount,
  brokenCount,
  links,
}: {
  healthyCount: number;
  brokenCount: number;
  links: { url: string; latencyMs: number; ok: boolean }[];
}) {
  const healthDonut = [
    { name: "Healthy (2xx/3xx)", value: healthyCount },
    { name: "Broken (4xx/5xx/Err)", value: brokenCount },
  ].filter((x) => x.value > 0);

  const latencyTop = links.slice(0, 8).map((l, idx) => ({
    label: `#${idx + 1}`,
    latencyMs: l.latencyMs,
    ok: l.ok,
  }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="bg-card border border-border rounded-2xl p-5 space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
          Crawl Health Distribution
        </h4>
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={healthDonut}
                dataKey="value"
                nameKey="name"
                innerRadius={38}
                outerRadius={64}
                paddingAngle={3}
              >
                <Cell fill="#10B981" />
                <Cell fill="#E11D48" />
              </Pie>
              <Tooltip contentStyle={{ fontSize: "12px", borderRadius: "8px" }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5 space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
          Per-Link Response Latency (ms)
        </h4>
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={latencyTop} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 10 }} unit="ms" />
              <Tooltip contentStyle={{ fontSize: "12px", borderRadius: "8px" }} />
              <Bar dataKey="latencyMs" radius={[6, 6, 0, 0]}>
                {latencyTop.map((entry, idx) => (
                  <Cell key={idx} fill={entry.ok ? "#0EA5E9" : "#E11D48"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export function RedirectLatencyChart({
  hops,
}: {
  hops: { step: number; status: number; durationMs: number }[];
}) {
  if (!hops || hops.length === 0) return null;
  const chartData = hops.map((h) => ({
    hop: `Hop ${h.step} (${h.status})`,
    ms: h.durationMs,
    status: h.status,
  }));

  return (
    <div className="bg-card border border-border rounded-2xl p-5 space-y-2">
      <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
        Redirect Hop Latency Waterfall (ms)
      </h4>
      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 14, left: -10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
            <XAxis dataKey="hop" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 10 }} unit="ms" />
            <Tooltip contentStyle={{ fontSize: "12px", borderRadius: "8px" }} />
            <Bar dataKey="ms" radius={[6, 6, 0, 0]}>
              {chartData.map((d, i) => (
                <Cell
                  key={i}
                  fill={d.status >= 200 && d.status < 300 ? "#10B981" : d.status >= 300 && d.status < 400 ? "#F59E0B" : "#E11D48"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function NgramBarChart({
  grams,
}: {
  grams: { phrase: string; count: number }[];
}) {
  if (!grams || grams.length === 0) return null;
  return (
    <div className="bg-card border border-border rounded-2xl p-5 space-y-2">
      <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">
        Top Keyword Frequency Distribution
      </h4>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={grams} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.18} />
            <XAxis type="number" tick={{ fontSize: 10 }} />
            <YAxis type="category" dataKey="phrase" width={110} tick={{ fontSize: 11 }} />
            <Tooltip contentStyle={{ fontSize: "12px", borderRadius: "8px" }} />
            <Bar dataKey="count" radius={[0, 6, 6, 0]}>
              {grams.map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
