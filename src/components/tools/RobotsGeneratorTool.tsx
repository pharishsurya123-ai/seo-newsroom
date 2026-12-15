"use client";

import React, { useState } from "react";
import { FileCode, Copy, Check, Download } from "lucide-react";

export function RobotsGeneratorTool() {
  const [defaultPolicy, setDefaultPolicy] = useState<"allow" | "disallow">("allow");
  const [allowAiBots, setAllowAiBots] = useState(true);
  const [sitemapUrl, setSitemapUrl] = useState("https://seonewsroom.in/sitemap.xml");
  const [disallowedPaths, setDisallowedPaths] = useState("/admin/\n/api/\n/search\n/cart/");
  const [copied, setCopied] = useState(false);

  const lines: string[] = [
    "User-agent: *",
    defaultPolicy === "allow" ? "Allow: /" : "Disallow: /",
    ...disallowedPaths
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((p) => `Disallow: ${p.startsWith("/") ? p : `/${p}`}`),
    "",
  ];

  const aiBots = ["GPTBot", "OAI-SearchBot", "PerplexityBot", "ClaudeBot", "Google-Extended"];
  for (const bot of aiBots) {
    lines.push(`User-agent: ${bot}`);
    lines.push(allowAiBots ? "Allow: /" : "Disallow: /");
    lines.push("");
  }

  if (sitemapUrl.trim()) {
    lines.push(`Sitemap: ${sitemapUrl.trim()}`);
  }

  const output = lines.join("\n").trim();

  const downloadFile = () => {
    const blob = new Blob([output], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "robots.txt";
    a.click();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-card border border-border rounded-2xl p-6 space-y-4 text-xs">
        <h2 className="font-serif font-black text-xl text-foreground">Robots.txt Generator &amp; AI Crawler Rules</h2>
        <div className="space-y-3">
          <div>
            <label className="font-bold block mb-1">Default Search Engine Access</label>
            <select
              value={defaultPolicy}
              onChange={(e) => setDefaultPolicy(e.target.value as "allow" | "disallow")}
              className="w-full px-3 py-2.5 rounded-xl border border-border bg-background"
            >
              <option value="allow">Allow All Search Crawlers (Standard SEO)</option>
              <option value="disallow">Disallow All (Staging / Private Site)</option>
            </select>
          </div>
          <label className="flex items-center gap-2 font-bold cursor-pointer">
            <input type="checkbox" checked={allowAiBots} onChange={(e) => setAllowAiBots(e.target.checked)} />
            Allow AI Search Bots (GPTBot, PerplexityBot, ClaudeBot, Google-Extended)
          </label>
          <div>
            <label className="font-bold block mb-1">Restricted Paths (one per line)</label>
            <textarea
              rows={4}
              value={disallowedPaths}
              onChange={(e) => setDisallowedPaths(e.target.value)}
              className="w-full p-3 rounded-xl border border-border bg-background font-mono"
            />
          </div>
          <div>
            <label className="font-bold block mb-1">XML Sitemap URL</label>
            <input
              type="text"
              value={sitemapUrl}
              onChange={(e) => setSitemapUrl(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-border bg-background font-mono"
            />
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold flex items-center gap-1.5">
            <FileCode className="w-4 h-4 text-accent" /> Generated robots.txt
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(output);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="px-3 py-1.5 rounded-lg border border-border font-semibold flex items-center gap-1"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy"}
            </button>
            <button
              type="button"
              onClick={downloadFile}
              className="px-3 py-1.5 rounded-lg bg-accent text-white font-bold flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" /> Download
            </button>
          </div>
        </div>
        <pre className="p-4 rounded-xl bg-slate-950 text-emerald-300 text-xs font-mono overflow-x-auto max-h-96">
          {output}
        </pre>
      </div>
    </div>
  );
}
