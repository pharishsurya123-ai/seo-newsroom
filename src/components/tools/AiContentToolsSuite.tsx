"use client";

import React, { useState } from "react";
import { Sparkles, Loader2, Copy, Check } from "lucide-react";

type AiMode = "grammar" | "rewrite" | "summarize" | "humanize" | "ai-detect" | "ai-write";

export function AiContentToolsSuite({ defaultMode = "grammar" }: { defaultMode?: AiMode }) {
  const [mode, setMode] = useState<AiMode>(defaultMode);
  const [text, setText] = useState(
    "Search engine optimization help website earn organic traffic through fast page load speed, structured data, and helpful original content."
  );
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [output, setOutput] = useState<{
    inputWords: number;
    outputWords: number;
    stylometrics?: { sentenceCount: number; avgSentenceLength: number; burstiness: number; lexicalDiversity: number };
    result: string;
  } | null>(null);

  const runTool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tools/ai-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, text, keyword }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Processing failed.");
      setOutput(json.data);
    } catch (err: unknown) {
      setError((err as Error).message || "Unable to process text.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
        <div>
          <h2 className="font-serif font-black text-2xl text-foreground">
            Free SEO Grammar Checker, Paraphraser &amp; AEO Summarizer
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Polish grammar without losing target SEO keywords, rewrite duplicate paragraphs cleanly, or generate 45-word Google AI Overview direct answers.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: "grammar", label: "Grammar Checker" },
            { id: "rewrite", label: "Paraphrasing Tool" },
            { id: "humanize", label: "AI Humanizer" },
            { id: "ai-detect", label: "AI Content Detector" },
            { id: "ai-write", label: "AI SEO Writer" },
            { id: "summarize", label: "AEO Summarizer" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id as AiMode)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                mode === tab.id ? "bg-accent text-white" : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={runTool} className="space-y-3">
          {(mode === "rewrite" || mode === "humanize" || mode === "ai-write") && (
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Target SEO keyword to include/preserve (optional)"
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-sm"
            />
          )}
          <textarea
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              mode === "ai-write"
                ? "Enter article topic or H2 outline to generate 500-700 words of SEO copy..."
                : "Paste your text or article draft (10 - 7,000 characters)..."
            }
            className="w-full p-4 rounded-xl border border-border bg-background text-sm focus:outline-none focus:border-accent"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover text-white font-bold text-sm inline-flex items-center gap-2 disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{loading ? "Processing..." : "Run AI SEO Editor"}</span>
          </button>
        </form>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}
      </div>

      {output && (
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4 shadow-sm">
          {output.stylometrics && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-muted/50">
                <div className="text-muted-foreground">Sentences</div>
                <div className="font-bold font-mono text-base">{output.stylometrics.sentenceCount}</div>
              </div>
              <div className="p-3 rounded-xl bg-muted/50">
                <div className="text-muted-foreground">Avg Length</div>
                <div className="font-bold font-mono text-base">{output.stylometrics.avgSentenceLength}w</div>
              </div>
              <div className="p-3 rounded-xl bg-muted/50">
                <div className="text-muted-foreground">Burstiness (SD)</div>
                <div className="font-bold font-mono text-base text-accent">{output.stylometrics.burstiness}</div>
              </div>
              <div className="p-3 rounded-xl bg-muted/50">
                <div className="text-muted-foreground">Lexical Diversity</div>
                <div className="font-bold font-mono text-base">{output.stylometrics.lexicalDiversity}%</div>
              </div>
            </div>
          )}
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-muted-foreground">
              Input: {output.inputWords} words → Output: {output.outputWords} words
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(output.result);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="px-3 py-1.5 rounded-lg border border-border hover:bg-muted font-semibold flex items-center gap-1"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy Output"}
            </button>
          </div>
          <div className="p-4 rounded-xl bg-muted/40 text-sm whitespace-pre-wrap leading-relaxed text-foreground">
            {output.result}
          </div>
        </div>
      )}
    </div>
  );
}
