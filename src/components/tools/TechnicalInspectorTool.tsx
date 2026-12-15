"use client";

import React, { useEffect, useState } from "react";
import { Activity, Smartphone, Code, Radio, Globe, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";

type Mode = "server" | "mobile" | "snooper" | "ping";

export function TechnicalInspectorTool({ defaultMode = "server" }: { defaultMode?: Mode }) {
  const [mode, setMode] = useState<Mode>(defaultMode);
  const [url, setUrl] = useState("https://seonewsroom.in");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);

  const runCheck = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const raw = url.trim();
    if (!raw || loading) return;
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    setUrl(normalized);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tools/server-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: normalized, mode }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Check failed.");
      setData(json.data);
    } catch (err: unknown) {
      setError((err as Error).message || "Unable to inspect URL.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (defaultMode !== "ping") {
      runCheck();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "server", label: "Server Status & Headers", icon: Activity },
            { id: "mobile", label: "Mobile-Friendly Test", icon: Smartphone },
            { id: "snooper", label: "Page Source Snooper", icon: Code },
            { id: "ping", label: "Online Search Ping", icon: Radio },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setMode(t.id as Mode);
                  setData(null);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                  mode === t.id ? "bg-accent text-white" : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={runCheck} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Globe className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-background text-sm"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover text-white font-bold text-sm inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
            <span>
              {loading
                ? "Running..."
                : mode === "ping"
                ? "Ping Search Hubs"
                : mode === "mobile"
                ? "Test Mobile UX"
                : mode === "snooper"
                ? "Inspect Source"
                : "Check Server Status"}
            </span>
          </button>
        </form>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}
      </div>

      {data && data.mode === "ping" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-card border border-border">
            <div className="text-[11px] uppercase font-bold text-muted-foreground">URL Reachability</div>
            <div className="text-lg font-bold mt-1 flex items-center gap-1.5">
              {data.targetReachable ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <AlertTriangle className="w-5 h-5 text-rose-500" />}
              HTTP {data.targetHttpStatus || "Err"}
            </div>
          </div>
          <div className="p-5 rounded-2xl bg-card border border-border">
            <div className="text-[11px] uppercase font-bold text-muted-foreground">Google WebSub RSS Hub</div>
            <div className="text-lg font-bold mt-1">{data.webSubOk ? "Ping Accepted (204)" : `HTTP ${data.webSubHubStatus}`}</div>
          </div>
          <div className="p-5 rounded-2xl bg-card border border-border">
            <div className="text-[11px] uppercase font-bold text-muted-foreground">Total Roundtrip</div>
            <div className="text-lg font-bold font-mono text-accent mt-1">{data.latencyMs} ms</div>
          </div>
        </div>
      )}

      {data && data.mode !== "ping" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-card border border-border">
              <div className="text-[11px] uppercase font-bold text-muted-foreground">HTTP Status</div>
              <div className="text-xl font-black font-mono text-emerald-600 mt-1">{data.status}</div>
            </div>
            <div className="p-4 rounded-xl bg-card border border-border">
              <div className="text-[11px] uppercase font-bold text-muted-foreground">Server TTFB</div>
              <div className="text-xl font-black font-mono text-accent mt-1">{data.ttfbMs} ms</div>
            </div>
            <div className="p-4 rounded-xl bg-card border border-border">
              <div className="text-[11px] uppercase font-bold text-muted-foreground">HTML Size</div>
              <div className="text-xl font-black font-mono mt-1">{(data.htmlBytes / 1024).toFixed(1)} KB</div>
            </div>
            <div className="p-4 rounded-xl bg-card border border-border">
              <div className="text-[11px] uppercase font-bold text-muted-foreground">Mobile Readiness Score</div>
              <div className="text-xl font-black font-mono text-foreground mt-1">{data.mobileAudit?.score ?? 0}/100</div>
            </div>
          </div>

          {data.mode === "mobile" && data.mobileAudit && (
            <div className="p-5 rounded-2xl bg-card border border-border space-y-2 text-xs">
              <div className="font-bold text-sm">Mobile Viewport &amp; Responsive Audit</div>
              <div>Viewport Tag: <code className="text-accent">{data.mobileAudit.viewport}</code></div>
              <div>Responsive Media Queries: <strong>{data.mobileAudit.mediaQueriesDetected ? "Detected" : "Missing"}</strong></div>
              <div>Total Images: <strong>{data.mobileAudit.imagesTotal}</strong> ({data.mobileAudit.imagesWithoutWidthHeight} missing explicit dimensions)</div>
              <div>Sub-12px Inline Text Elements: <strong>{data.mobileAudit.smallFontsCount}</strong></div>
            </div>
          )}

          {data.mode === "server" && data.headers && (
            <div className="p-5 rounded-2xl bg-card border border-border space-y-2">
              <div className="font-bold text-sm">Live HTTP Response Headers</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs font-mono">
                {Object.entries(data.headers).slice(0, 16).map(([k, v]) => (
                  <div key={k} className="p-2 rounded bg-muted/50 break-all">
                    <span className="text-accent font-bold">{k}:</span> {String(v)}
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.mode === "snooper" && data.htmlPreview && (
            <div className="bg-card border border-border rounded-2xl overflow-hidden">
              <div className="p-3 border-b border-border text-xs font-bold">Raw HTML Source Preview (First 30KB)</div>
              <pre className="p-4 text-xs font-mono overflow-x-auto max-h-96 bg-slate-950 text-slate-200">{data.htmlPreview}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
