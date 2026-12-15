"use client";

import React, { useEffect, useState } from "react";
import { Code2, Laptop } from "lucide-react";

type DevTab = "json" | "html" | "browser";

export function DevFormattersTool({ defaultTab = "json" }: { defaultTab?: DevTab }) {
  const [tab, setTab] = useState<DevTab>(defaultTab);
  const [jsonInput, setJsonInput] = useState('{"@context":"https://schema.org","@type":"Organization","name":"SEO Newsroom"}');
  const [jsonErr, setJsonErr] = useState<string | null>(null);
  const [htmlInput, setHtmlInput] = useState("<article>\n  <h1>SEO Newsroom Live HTML Preview</h1>\n  <p>Edit clean HTML here.</p>\n</article>");
  const [browserInfo, setBrowserInfo] = useState<{ ua: string; platform: string; lang: string; screen: string; viewport: string } | null>(null);

  useEffect(() => {
    setBrowserInfo({
      ua: navigator.userAgent,
      platform: navigator.platform,
      lang: navigator.language,
      screen: `${window.screen.width} × ${window.screen.height}`,
      viewport: `${window.innerWidth} × ${window.innerHeight}`,
    });
  }, []);

  const formatJson = (pretty: boolean) => {
    try {
      const obj = JSON.parse(jsonInput);
      setJsonInput(pretty ? JSON.stringify(obj, null, 2) : JSON.stringify(obj));
      setJsonErr(null);
    } catch (e) {
      setJsonErr((e as Error).message);
    }
  };

  return (
    <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "json", label: "JSON & Schema Formatter", icon: Code2 },
          { id: "html", label: "Live HTML Viewer", icon: Code2 },
          { id: "browser", label: "What Is My Browser", icon: Laptop },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as DevTab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 ${
                tab === t.id ? "bg-accent text-white" : "bg-muted text-muted-foreground"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "json" && (
        <div className="space-y-3 text-xs">
          <textarea
            rows={10}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            className="w-full p-4 rounded-xl border border-border bg-slate-950 text-emerald-300 font-mono"
          />
          {jsonErr && <div className="text-rose-600 font-bold">Invalid JSON: {jsonErr}</div>}
          <div className="flex gap-2">
            <button type="button" onClick={() => formatJson(true)} className="px-4 py-2 rounded-xl bg-accent text-white font-bold">Beautify / Validate</button>
            <button type="button" onClick={() => formatJson(false)} className="px-4 py-2 rounded-xl bg-muted font-bold">Minify JSON</button>
          </div>
        </div>
      )}

      {tab === "html" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            rows={10}
            value={htmlInput}
            onChange={(e) => setHtmlInput(e.target.value)}
            className="w-full p-4 rounded-xl border border-border bg-slate-950 text-amber-200 font-mono text-xs"
          />
          <iframe
            title="Live HTML Output"
            sandbox=""
            srcDoc={`<body style="font-family:sans-serif;padding:16px;color:#111;background:#fff">${htmlInput}</body>`}
            className="w-full h-64 rounded-xl border border-border bg-white"
          />
        </div>
      )}

      {tab === "browser" && browserInfo && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="sm:col-span-2 p-4 rounded-xl bg-muted/50 font-mono break-all">
            <span className="text-accent font-bold block mb-1">User-Agent String:</span>
            {browserInfo.ua}
          </div>
          <div className="p-4 rounded-xl bg-muted/50">Screen Resolution: <strong className="font-mono">{browserInfo.screen}</strong></div>
          <div className="p-4 rounded-xl bg-muted/50">Browser Viewport: <strong className="font-mono">{browserInfo.viewport}</strong></div>
          <div className="p-4 rounded-xl bg-muted/50">Platform: <strong className="font-mono">{browserInfo.platform}</strong></div>
          <div className="p-4 rounded-xl bg-muted/50">Language: <strong className="font-mono">{browserInfo.lang}</strong></div>
        </div>
      )}
    </div>
  );
}
