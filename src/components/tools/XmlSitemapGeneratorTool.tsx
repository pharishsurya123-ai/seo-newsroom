"use client";

import React, { useEffect, useState } from "react";
import { FileCode, Globe, Loader2, Copy, Check, Download } from "lucide-react";

export function XmlSitemapGeneratorTool() {
  const [url, setUrl] = useState("https://seonewsroom.in");
  const [changefreq, setChangefreq] = useState("weekly");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<{ origin: string; urlCount: number; xml: string } | null>(null);

  const generate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const raw = url.trim();
    if (!raw || loading) return;
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    setUrl(normalized);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tools/sitemap-generator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: normalized, changefreq }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to crawl site.");
      setData(json.data);
    } catch (err: unknown) {
      setError((err as Error).message || "Unable to generate XML sitemap.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const copyXml = () => {
    if (!data?.xml) return;
    navigator.clipboard.writeText(data.xml);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadXml = () => {
    if (!data?.xml) return;
    const blob = new Blob([data.xml], { type: "application/xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "sitemap.xml";
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
        <div>
          <h2 className="font-serif font-black text-2xl text-foreground">
            Live XML Sitemap Generator
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Crawl internal URLs on any live website and generate a clean Google Search Console ready <code className="text-accent">sitemap.xml</code> file in one click.
          </p>
        </div>

        <form onSubmit={generate} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="relative sm:col-span-7">
            <Globe className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:border-accent"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <select
              value={changefreq}
              onChange={(e) => setChangefreq(e.target.value)}
              className="w-full px-3 py-3 rounded-xl border border-border bg-background text-sm"
            >
              <option value="daily">daily</option>
              <option value="weekly">weekly</option>
              <option value="monthly">monthly</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="sm:col-span-3 px-5 py-3 rounded-xl bg-accent hover:bg-accent-hover text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileCode className="w-4 h-4" />}
            <span>{loading ? "Crawling..." : "Generate XML"}</span>
          </button>
        </form>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}
      </div>

      {data && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
          <div className="p-4 border-b border-border flex items-center justify-between text-xs">
            <span className="font-bold">
              Generated {data.urlCount} URLs for {data.origin}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={copyXml}
                className="px-3 py-1.5 rounded-lg border border-border hover:bg-muted font-semibold flex items-center gap-1"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? "Copied" : "Copy XML"}
              </button>
              <button
                type="button"
                onClick={downloadXml}
                className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                Download sitemap.xml
              </button>
            </div>
          </div>
          <pre className="p-4 text-xs font-mono overflow-x-auto max-h-96 bg-slate-950 text-emerald-300">{data.xml}</pre>
        </div>
      )}
    </div>
  );
}
