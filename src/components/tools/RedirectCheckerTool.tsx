"use client";

import React, { useEffect, useState } from "react";
import { GitBranch, Loader2, ArrowRight, AlertTriangle, CheckCircle2, Globe } from "lucide-react";
import { RedirectLatencyChart } from "./SemrushStyleCharts";

interface Hop {
  step: number;
  url: string;
  status: number;
  statusText: string;
  location: string | null;
  xRobotsTag: string | null;
  server: string | null;
  durationMs: number;
}

interface RedirectCheckResult {
  startUrl: string;
  finalUrl: string;
  finalStatus: number;
  hopCount: number;
  redirectCount: number;
  hasLoop: boolean;
  totalMs: number;
  canonicalUrl: string | null;
  metaRobots: string | null;
  pageTitle: string | null;
  hops: Hop[];
}

export function RedirectCheckerTool() {
  const [url, setUrl] = useState("https://seonewsroom.in");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RedirectCheckResult | null>(null);

  const runCheck = async (targetUrl?: string) => {
    const raw = (targetUrl ?? url).trim();
    if (!raw || loading) return;
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    setUrl(normalized);
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/tools/redirect-checker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: normalized }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to inspect redirects.");
      setResult(data.data);
    } catch (err: unknown) {
      setError((err as Error).message || "Unable to reach URL.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runCheck("https://seonewsroom.in");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getStatusStyle = (status: number) => {
    if (status >= 200 && status < 300) return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30";
    if (status >= 300 && status < 400) return "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30";
    return "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30";
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
        <div>
          <h2 className="font-serif font-black text-2xl text-foreground">
            HTTP Status &amp; Redirect Chain Checker
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Trace 301/302 redirect hops, 404/410 status codes, redirect loops, X-Robots-Tag headers, and final canonical targets.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCheck();
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Globe className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com/old-page"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:border-accent"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60 shrink-0"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <GitBranch className="w-4 h-4" />}
            <span>{loading ? "Tracing Hops..." : "Trace Redirects"}</span>
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <span>Quick tests:</span>
          {[
            "http://github.com",
            "https://seonewsroom.in/sitemap.xml",
            "https://seonewsroom.in/audit",
          ].map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => runCheck(sample)}
              className="px-2.5 py-1 rounded-lg bg-muted hover:bg-accent hover:text-white transition-colors font-mono"
            >
              {sample.replace(/^https?:\/\//, "")}
            </button>
          ))}
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-sm flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {result && (
        <div className="space-y-6">
          {/* Summary Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-card border border-border">
              <span className="text-xs font-semibold text-muted-foreground">Final HTTP Status</span>
              <div className="mt-1 font-serif font-black text-2xl text-foreground">{result.finalStatus}</div>
            </div>
            <div className="p-4 rounded-xl bg-card border border-border">
              <span className="text-xs font-semibold text-muted-foreground">Redirect Hops</span>
              <div className="mt-1 font-serif font-black text-2xl text-foreground">{result.redirectCount}</div>
            </div>
            <div className="p-4 rounded-xl bg-card border border-border">
              <span className="text-xs font-semibold text-muted-foreground">Redirect Loop</span>
              <div className="mt-1 font-bold text-lg flex items-center gap-1.5">
                {result.hasLoop ? (
                  <span className="text-rose-600 flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" /> Loop Detected
                  </span>
                ) : (
                  <span className="text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> None
                  </span>
                )}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-card border border-border">
              <span className="text-xs font-semibold text-muted-foreground">Total Trace Latency</span>
              <div className="mt-1 font-serif font-black text-2xl text-foreground">{result.totalMs}ms</div>
            </div>
          </div>

          <RedirectLatencyChart hops={result.hops} />

          {/* Hop Chain Breakdown */}
          <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
            <h3 className="font-serif font-bold text-lg text-foreground">Redirect Chain Hop Timeline</h3>
            <div className="space-y-3">
              {result.hops.map((hop) => (
                <div
                  key={hop.step}
                  className="p-4 rounded-xl border border-border bg-background flex flex-col md:flex-row md:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="px-2 py-1 rounded-md bg-muted text-xs font-mono font-bold shrink-0">
                      #{hop.step}
                    </span>
                    <span className={`px-2.5 py-1 rounded-md text-xs font-mono font-bold border shrink-0 ${getStatusStyle(hop.status)}`}>
                      HTTP {hop.status}
                    </span>
                    <div className="min-w-0 space-y-1">
                      <div className="text-sm font-mono text-foreground break-all">{hop.url}</div>
                      {hop.location && (
                        <div className="text-xs text-muted-foreground flex items-center gap-1.5 break-all">
                          <ArrowRight className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                          <span>Location: {hop.location}</span>
                        </div>
                      )}
                      {hop.xRobotsTag && (
                        <div className="text-xs text-blue-600 dark:text-blue-400 font-mono">
                          X-Robots-Tag: {hop.xRobotsTag}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="text-xs font-mono text-muted-foreground shrink-0">{hop.durationMs}ms</div>
                </div>
              ))}
            </div>

            {(result.canonicalUrl || result.metaRobots || result.pageTitle) && (
              <div className="pt-4 border-t border-border grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="font-bold text-muted-foreground block mb-0.5">Final Title</span>
                  <span className="text-foreground break-words">{result.pageTitle || "—"}</span>
                </div>
                <div>
                  <span className="font-bold text-muted-foreground block mb-0.5">Canonical Tag</span>
                  <span className="text-foreground font-mono break-all">{result.canonicalUrl || "Not specified"}</span>
                </div>
                <div>
                  <span className="font-bold text-muted-foreground block mb-0.5">Meta Robots</span>
                  <span className="text-foreground font-mono">{result.metaRobots || "index, follow (default)"}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
