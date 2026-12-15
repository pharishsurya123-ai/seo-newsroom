"use client";

import React, { useEffect, useState } from "react";
import { Link2Off, Globe, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";
import { BrokenLinksCharts } from "./SemrushStyleCharts";

interface CheckedLink {
  url: string;
  anchorText: string;
  scope: "internal" | "external";
  rel: string;
  status: number;
  ok: boolean;
  latencyMs: number;
}

export function BrokenLinkCheckerTool() {
  const [url, setUrl] = useState("https://seonewsroom.in");
  const [loading, setLoading] = useState(false);
  const [onlyBroken, setOnlyBroken] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<{
    targetUrl: string;
    totalChecked: number;
    brokenCount: number;
    healthyCount: number;
    links: CheckedLink[];
  } | null>(null);

  const runScan = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const raw = url.trim();
    if (!raw || loading) return;
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    setUrl(normalized);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tools/broken-links", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: normalized }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Scan failed.");
      setData(json.data);
    } catch (err: unknown) {
      setError((err as Error).message || "Unable to scan page links.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runScan();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rows = (data?.links || []).filter((l) => (onlyBroken ? !l.ok : true));

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
        <div>
          <h2 className="font-serif font-black text-2xl text-foreground">
            Live Broken Link &amp; Dead URL Checker
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Scan internal and external hyperlinks on any webpage to catch 404/410 broken links, timeouts, and link attributes hurting crawl budget.
          </p>
        </div>

        <form onSubmit={runScan} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Globe className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/page"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:border-accent"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2Off className="w-4 h-4" />}
            <span>{loading ? "Scanning..." : "Scan Broken Links"}</span>
          </button>
        </form>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}
      </div>

      {data && (
        <div className="space-y-4">
          <BrokenLinksCharts
            healthyCount={data.healthyCount}
            brokenCount={data.brokenCount}
            links={data.links}
          />
          <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-border flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-4">
              <span className="font-bold">Checked: {data.totalChecked} links</span>
              <span className="text-emerald-600 font-bold inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {data.healthyCount} Healthy
              </span>
              <span className="text-rose-600 font-bold inline-flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> {data.brokenCount} Broken
              </span>
            </div>
            <label className="inline-flex items-center gap-2 font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={onlyBroken}
                onChange={(e) => setOnlyBroken(e.target.checked)}
                className="rounded border-border"
              />
              Show broken links only
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-muted-foreground uppercase text-[10px]">
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Destination URL</th>
                  <th className="py-3 px-4">Anchor Text</th>
                  <th className="py-3 px-4">Scope</th>
                  <th className="py-3 px-4">Latency</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {rows.map((l) => (
                  <tr key={l.url} className="hover:bg-muted/30">
                    <td className="py-2.5 px-4 font-mono font-bold">
                      <span
                        className={`px-2 py-0.5 rounded ${
                          l.ok ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" : "bg-rose-500/15 text-rose-600"
                        }`}
                      >
                        {l.status || "ERR"}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-mono max-w-xs truncate">{l.url}</td>
                    <td className="py-2.5 px-4 max-w-xs truncate text-muted-foreground">{l.anchorText}</td>
                    <td className="py-2.5 px-4 uppercase text-[10px] font-bold">{l.scope}</td>
                    <td className="py-2.5 px-4 font-mono">{l.latencyMs}ms</td>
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
