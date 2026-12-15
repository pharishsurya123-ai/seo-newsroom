"use client";

import React, { useEffect, useState } from "react";
import { Share2, Globe, Loader2, Copy, Check, AlertCircle } from "lucide-react";

export function OpenGraphCheckerTool() {
  const [url, setUrl] = useState("https://seonewsroom.in");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [tags, setTags] = useState({
    title: "",
    description: "",
    image: "",
    url: "",
    type: "website",
    siteName: "",
    twitterCard: "summary_large_image",
  });
  const [issues, setIssues] = useState<string[] | null>(null);

  const inspectUrl = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const raw = url.trim();
    if (!raw || loading) return;
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    setUrl(normalized);
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tools/open-graph", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: normalized }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to fetch OG tags.");
      const d = json.data;
      setTags({
        title: d.og.title || "",
        description: d.og.description || "",
        image: d.og.image || "",
        url: d.og.url || normalized,
        type: d.og.type || "website",
        siteName: d.og.siteName || "",
        twitterCard: d.twitter.card || "summary_large_image",
      });
      setIssues(d.issues || []);
    } catch (err: unknown) {
      setError((err as Error).message || "Unable to fetch Open Graph tags.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    inspectUrl();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const generatedMetaHtml = `<meta property="og:type" content="${tags.type}" />
<meta property="og:title" content="${tags.title}" />
<meta property="og:description" content="${tags.description}" />
<meta property="og:url" content="${tags.url}" />
<meta property="og:image" content="${tags.image}" />
<meta property="og:site_name" content="${tags.siteName}" />
<meta name="twitter:card" content="${tags.twitterCard}" />
<meta name="twitter:title" content="${tags.title}" />
<meta name="twitter:description" content="${tags.description}" />
<meta name="twitter:image" content="${tags.image}" />`;

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
        <div>
          <h2 className="font-serif font-black text-2xl text-foreground">
            Open Graph &amp; Twitter Card Checker + Generator
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Inspect any URL&apos;s live social metadata (<code className="text-accent">og:image</code>, <code className="text-accent">og:title</code>, <code className="text-accent">twitter:card</code>), preview share cards, and copy clean meta HTML.
          </p>
        </div>

        <form onSubmit={inspectUrl} className="flex flex-col sm:flex-row gap-3">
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
            className="px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4" />}
            <span>{loading ? "Inspecting..." : "Check OG Tags"}</span>
          </button>
        </form>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
          <h3 className="font-serif font-bold text-lg">Live Tag Editor &amp; Generator</h3>
          {issues && issues.length > 0 && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs space-y-1">
              {issues.map((iss) => (
                <div key={iss} className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {iss}
                </div>
              ))}
            </div>
          )}
          <div className="space-y-3 text-xs">
            <input
              type="text"
              value={tags.title}
              onChange={(e) => setTags({ ...tags, title: e.target.value })}
              placeholder="og:title"
              className="w-full px-3 py-2 rounded-lg border border-border bg-background"
            />
            <textarea
              rows={2}
              value={tags.description}
              onChange={(e) => setTags({ ...tags, description: e.target.value })}
              placeholder="og:description"
              className="w-full px-3 py-2 rounded-lg border border-border bg-background"
            />
            <input
              type="text"
              value={tags.image}
              onChange={(e) => setTags({ ...tags, image: e.target.value })}
              placeholder="og:image (https://...)"
              className="w-full px-3 py-2 rounded-lg border border-border bg-background"
            />
            <input
              type="text"
              value={tags.siteName}
              onChange={(e) => setTags({ ...tags, siteName: e.target.value })}
              placeholder="og:site_name"
              className="w-full px-3 py-2 rounded-lg border border-border bg-background"
            />
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif font-bold text-lg">Social Card Preview &amp; Code</h3>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(generatedMetaHtml);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="px-3 py-1.5 rounded-lg bg-accent text-white text-xs font-bold flex items-center gap-1"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied Tags" : "Copy HTML"}
            </button>
          </div>
          <div className="rounded-xl border border-border overflow-hidden bg-background">
            {tags.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={tags.image} alt="Open Graph preview" className="w-full h-44 object-cover border-b border-border" />
            ) : (
              <div className="w-full h-32 bg-muted flex items-center justify-center text-xs text-muted-foreground">
                No og:image set yet
              </div>
            )}
            <div className="p-3.5 space-y-1">
              <div className="text-[11px] uppercase text-muted-foreground font-mono truncate">
                {tags.siteName || tags.url || "yoursite.com"}
              </div>
              <div className="font-bold text-sm text-foreground line-clamp-1">
                {tags.title || "Your Open Graph Title Preview"}
              </div>
              <div className="text-xs text-muted-foreground line-clamp-2">
                {tags.description || "Your social description preview appears here."}
              </div>
            </div>
          </div>
          <pre className="p-3 rounded-xl bg-slate-950 text-emerald-300 text-[11px] font-mono overflow-x-auto">
            {generatedMetaHtml}
          </pre>
        </div>
      </div>
    </div>
  );
}
