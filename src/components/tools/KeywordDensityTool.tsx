"use client";

import React, { useState, useMemo } from "react";
import { Hash, SlidersHorizontal, AlertCircle } from "lucide-react";
import { NgramBarChart } from "./SemrushStyleCharts";

const COMMON_STOPWORDS = new Set([
  "the", "be", "to", "of", "and", "a", "in", "that", "have", "i", "it", "for", "not", "on", "with",
  "he", "as", "you", "do", "at", "this", "but", "his", "by", "from", "they", "we", "say", "her",
  "she", "or", "an", "will", "my", "one", "all", "would", "there", "their", "what", "so", "up",
  "out", "if", "about", "who", "get", "which", "go", "me", "when", "make", "can", "like", "time",
  "no", "just", "him", "know", "take", "people", "into", "year", "your", "good", "some", "could",
  "them", "see", "other", "than", "then", "now", "look", "only", "come", "its", "over", "think",
  "also", "back", "after", "use", "two", "how", "our", "work", "first", "well", "way", "even",
  "new", "want", "because", "any", "these", "give", "day", "most", "us", "is", "are", "was", "were"
]);

export function KeywordDensityTool() {
  const [text, setText] = useState(
    `Google's search quality systems continuously evaluate content for information gain and genuine helpfulness. Technical SEO and Generative Engine Optimization GEO ensure web architectures are crawled, indexed, and cited by AI models. When creating SEO content, avoid unnatural keyword stuffing and focus on providing verified primary research data.`
  );
  const [filterStopwords, setFilterStopwords] = useState(true);

  const analysis = useMemo(() => {
    const cleanText = text.toLowerCase().replace(/[^a-z0-9\s]/g, " ");
    const words = cleanText.split(/\s+/).filter(Boolean);
    const totalWords = words.length;

    if (totalWords === 0) {
      return { totalWords: 0, readTime: 0, oneGrams: [], twoGrams: [], threeGrams: [] };
    }

    // 1-Grams
    const oneGramCounts: Record<string, number> = {};
    for (const w of words) {
      if (filterStopwords && COMMON_STOPWORDS.has(w)) continue;
      if (w.length < 2) continue;
      oneGramCounts[w] = (oneGramCounts[w] || 0) + 1;
    }

    // 2-Grams
    const twoGramCounts: Record<string, number> = {};
    for (let i = 0; i < words.length - 1; i++) {
      const w1 = words[i];
      const w2 = words[i + 1];
      if (filterStopwords && (COMMON_STOPWORDS.has(w1) || COMMON_STOPWORDS.has(w2))) continue;
      const phrase = `${w1} ${w2}`;
      twoGramCounts[phrase] = (twoGramCounts[phrase] || 0) + 1;
    }

    // 3-Grams
    const threeGramCounts: Record<string, number> = {};
    for (let i = 0; i < words.length - 2; i++) {
      const w1 = words[i];
      const w2 = words[i + 1];
      const w3 = words[i + 2];
      if (filterStopwords && COMMON_STOPWORDS.has(w2)) continue;
      const phrase = `${w1} ${w2} ${w3}`;
      threeGramCounts[phrase] = (threeGramCounts[phrase] || 0) + 1;
    }

    const sortFormat = (record: Record<string, number>) =>
      Object.entries(record)
        .map(([phrase, count]) => ({
          phrase,
          count,
          density: ((count / totalWords) * 100).toFixed(1),
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 6);

    return {
      totalWords,
      readTime: Math.ceil(totalWords / 200),
      oneGrams: sortFormat(oneGramCounts),
      twoGrams: sortFormat(twoGramCounts),
      threeGrams: sortFormat(threeGramCounts),
    };
  }, [text, filterStopwords]);

  return (
    <div className="space-y-8">
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-4">
        <div>
          <h2 className="font-serif font-black text-2xl text-foreground">
            Keyword Density & N-Gram Analyzer
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Calculate phrase frequencies across 1-word, 2-word, and 3-word n-grams. Identify over-optimization patterns.
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between text-xs font-semibold mb-1">
            <label className="text-foreground">Article Body Text</label>
            <div className="flex items-center gap-4 text-muted-foreground">
              <span>{analysis.totalWords} Total Words</span>
              <span>•</span>
              <span>~{analysis.readTime}m Reading Time</span>
            </div>
          </div>
          <textarea
            rows={7}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your article draft or webpage text here..."
            className="w-full p-4 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-foreground">
            <input
              type="checkbox"
              checked={filterStopwords}
              onChange={(e) => setFilterStopwords(e.target.checked)}
              className="rounded text-accent focus:ring-accent"
            />
            <span>Filter out English stop words (the, of, and, etc.)</span>
          </label>
        </div>
      </div>

      {/* Density Visual Chart */}
      <NgramBarChart grams={analysis.oneGrams} />

      {/* Density Tables Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 1-Word */}
        <div className="bg-card border border-border rounded-xl p-5 space-y-3">
          <h3 className="font-serif font-bold text-sm text-foreground flex items-center justify-between border-b pb-2">
            <span>Single Words (1-Grams)</span>
            <Hash className="w-3.5 h-3.5 text-accent" />
          </h3>
          {analysis.oneGrams.length === 0 ? (
            <p className="text-xs text-muted-foreground italic">No keywords detected.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {analysis.oneGrams.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between py-1 border-b border-border/50">
                  <span className="font-mono font-medium text-foreground truncate max-w-[120px]">
                    {item.phrase}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">{item.count}x</span>
                    <span className="px-1.5 py-0.5 rounded bg-muted font-bold">{item.density}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 2-Word */}
        <div className="bg-card border border-border rounded-xl p-5 space-y-3">
          <h3 className="font-serif font-bold text-sm text-foreground flex items-center justify-between border-b pb-2">
            <span>2-Word Phrases</span>
            <Hash className="w-3.5 h-3.5 text-blue-500" />
          </h3>
          {analysis.twoGrams.length === 0 ? (
            <p className="text-xs text-muted-foreground italic">No phrases detected.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {analysis.twoGrams.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between py-1 border-b border-border/50">
                  <span className="font-mono font-medium text-foreground truncate max-w-[140px]">
                    {item.phrase}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">{item.count}x</span>
                    <span className="px-1.5 py-0.5 rounded bg-muted font-bold">{item.density}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 3-Word */}
        <div className="bg-card border border-border rounded-xl p-5 space-y-3">
          <h3 className="font-serif font-bold text-sm text-foreground flex items-center justify-between border-b pb-2">
            <span>3-Word Phrases</span>
            <Hash className="w-3.5 h-3.5 text-amber-500" />
          </h3>
          {analysis.threeGrams.length === 0 ? (
            <p className="text-xs text-muted-foreground italic">No phrases detected.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {analysis.threeGrams.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between py-1 border-b border-border/50">
                  <span className="font-mono font-medium text-foreground truncate max-w-[140px]">
                    {item.phrase}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">{item.count}x</span>
                    <span className="px-1.5 py-0.5 rounded bg-muted font-bold">{item.density}%</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
