"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, XCircle, AlertTriangle, Play } from "lucide-react";

const DEFAULT_ROBOTS = `# Standard Robots.txt for Content & News Publishers
User-agent: *
Disallow: /admin/
Disallow: /api/
Allow: /api/search

User-agent: GPTBot
Disallow: /

User-agent: ClaudeBot
Disallow: /

Sitemap: https://seonewsroom.in/sitemap.xml
`;

export function RobotsValidatorTool() {
  const [content, setContent] = useState(DEFAULT_ROBOTS);
  const [testPath, setTestPath] = useState("/admin/posts");
  const [userAgent, setUserAgent] = useState("Googlebot");
  const [result, setResult] = useState<{
    status: "ALLOWED" | "BLOCKED";
    matchedRule?: string;
    sitemaps: string[];
    syntaxErrors: string[];
  } | null>(null);

  const handleValidate = () => {
    const lines = content.split("\n");
    const sitemaps: string[] = [];
    const syntaxErrors: string[] = [];
    const rules: { agent: string; allow: string[]; disallow: string[] }[] = [];

    let currentAgent: string | null = null;
    let currentAllow: string[] = [];
    let currentDisallow: string[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line || line.startsWith("#")) continue;

      const colonIdx = line.indexOf(":");
      if (colonIdx === -1) {
        syntaxErrors.push(`Line ${i + 1}: Missing colon delimiter (${line})`);
        continue;
      }

      const directive = line.substring(0, colonIdx).trim().toLowerCase();
      const value = line.substring(colonIdx + 1).trim();

      if (directive === "user-agent") {
        if (currentAgent) {
          rules.push({ agent: currentAgent, allow: currentAllow, disallow: currentDisallow });
        }
        currentAgent = value.toLowerCase();
        currentAllow = [];
        currentDisallow = [];
      } else if (directive === "disallow") {
        currentDisallow.push(value);
      } else if (directive === "allow") {
        currentAllow.push(value);
      } else if (directive === "sitemap") {
        sitemaps.push(value);
      } else if (directive !== "crawl-delay") {
        syntaxErrors.push(`Line ${i + 1}: Unrecognized directive "${directive}"`);
      }
    }

    if (currentAgent) {
      rules.push({ agent: currentAgent, allow: currentAllow, disallow: currentDisallow });
    }

    // Match rules against test user-agent
    const ua = userAgent.toLowerCase();
    const matchingBlock =
      rules.find((r) => r.agent === ua) || rules.find((r) => r.agent === "*") || null;

    let isBlocked = false;
    let matchedRule = "No matching disallow directive (Allowed by default)";

    if (matchingBlock) {
      // Check allow first (most specific wins or allow overrides disallow if equal length)
      const allowedMatch = matchingBlock.allow.find((p) => p && testPath.startsWith(p));
      const disallowedMatch = matchingBlock.disallow.find((p) => p && testPath.startsWith(p));

      if (disallowedMatch) {
        if (allowedMatch && allowedMatch.length >= disallowedMatch.length) {
          isBlocked = false;
          matchedRule = `Explicitly permitted by Allow: ${allowedMatch}`;
        } else {
          isBlocked = true;
          matchedRule = `Blocked by Disallow: ${disallowedMatch}`;
        }
      } else if (allowedMatch) {
        isBlocked = false;
        matchedRule = `Permitted by Allow: ${allowedMatch}`;
      }
    }

    setResult({
      status: isBlocked ? "BLOCKED" : "ALLOWED",
      matchedRule,
      sitemaps,
      syntaxErrors,
    });
  };

  useEffect(() => {
    handleValidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-8">
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <h2 className="font-serif font-black text-2xl text-foreground">
            Robots.txt Syntax Validator & Crawl Tester
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Test crawler directives against target URL paths to ensure search indexation without leaking sensitive endpoints.
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-foreground mb-1">
            Robots.txt Content
          </label>
          <textarea
            rows={8}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full p-4 rounded-xl border border-border bg-background text-foreground font-mono text-xs focus:outline-none focus:border-accent"
          />
        </div>

        {/* Test Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end pt-2">
          <div className="sm:col-span-4">
            <label className="block text-xs font-semibold text-foreground mb-1">User-Agent to Test</label>
            <select
              value={userAgent}
              onChange={(e) => setUserAgent(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
            >
              <option value="Googlebot">Googlebot (Google Search)</option>
              <option value="GPTBot">GPTBot (OpenAI Web Search)</option>
              <option value="ClaudeBot">ClaudeBot (Anthropic)</option>
              <option value="Bingbot">Bingbot (Microsoft Bing)</option>
              <option value="*">* (All Default Crawlers)</option>
            </select>
          </div>

          <div className="sm:col-span-5">
            <label className="block text-xs font-semibold text-foreground mb-1">URL Path to Check</label>
            <input
              type="text"
              value={testPath}
              onChange={(e) => setTestPath(e.target.value)}
              placeholder="/example-path"
              className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm font-mono focus:outline-none focus:border-accent"
            />
          </div>

          <div className="sm:col-span-3">
            <button
              type="button"
              onClick={handleValidate}
              className="w-full px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-sm transition-colors shadow flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Test Access</span>
            </button>
          </div>
        </div>
      </div>

      {/* Result Card */}
      {result && (
        <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Crawl Test Outcome
          </span>

          <div className="flex items-center gap-4">
            {result.status === "ALLOWED" ? (
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-lg">
                <CheckCircle2 className="w-6 h-6" />
                <span>ALLOWED for {userAgent}</span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-lg">
                <XCircle className="w-6 h-6" />
                <span>BLOCKED for {userAgent}</span>
              </div>
            )}
          </div>

          <div className="p-3 bg-muted/40 rounded-lg text-xs font-mono text-foreground">
            {result.matchedRule}
          </div>

          {result.sitemaps.length > 0 && (
            <div className="text-xs text-muted-foreground">
              <strong>Detected Sitemaps:</strong>{" "}
              {result.sitemaps.map((s, i) => (
                <span key={i} className="font-mono text-accent ml-1 underline">
                  {s}
                </span>
              ))}
            </div>
          )}

          {result.syntaxErrors.length > 0 && (
            <div className="p-4 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs space-y-1">
              <strong className="block">Syntax Warnings:</strong>
              {result.syntaxErrors.map((err, i) => (
                <div key={i}>• {err}</div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
