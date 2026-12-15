"use client";

import React, { useState, useEffect } from "react";
import { Search, Loader2, X, Check, Image as ImageIcon, Sparkles } from "lucide-react";

export interface PixabayHitSummary {
  id: string;
  pageURL: string;
  previewURL: string;
  webformatURL: string;
  largeImageURL: string;
  tags: string;
  width: number;
  height: number;
  user: string;
  userId: number;
  attribution: string;
}

export interface SelectedPixabayAsset {
  mediaAssetId: string;
  url: string;
  altText: string;
  pixabayId: string;
  sourceUrl: string;
  photographer: string;
  attribution: string;
  width: number;
  height: number;
  mimeType: string;
}

interface PixabayImagePickerModalProps {
  open: boolean;
  initialQuery: string;
  role: "featured" | "inline";
  postId?: string;
  onClose: () => void;
  onSelect: (asset: SelectedPixabayAsset) => void;
}

export function PixabayImagePickerModal({
  open,
  initialQuery,
  role,
  postId,
  onClose,
  onSelect,
}: PixabayImagePickerModalProps) {
  const [query, setQuery] = useState(initialQuery);
  const [hits, setHits] = useState<PixabayHitSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [customAlt, setCustomAlt] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runSearch = async (searchQuery: string) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `/api/admin/images/pixabay?q=${encodeURIComponent(searchQuery || "technology analytics laptop")}`
      );
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setHits([]);
        setErrorMsg(data.error || "No Pixabay images found for that query.");
      } else {
        setHits(data.hits || []);
      }
    } catch {
      setErrorMsg("Failed to query Pixabay search endpoint.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      const cleanQ = (initialQuery || "search analytics laptop").replace(/[^\x20-\x7E]/g, " ").trim();
      setQuery(cleanQ || "search analytics laptop");
      runSearch(cleanQ || "search analytics laptop");
    }
  }, [open, initialQuery]);

  if (!open) return null;

  const handleChooseHit = async (hit: PixabayHitSummary) => {
    setSavingId(hit.id);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/images/pixabay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hit,
          altText: customAlt.trim() || undefined,
          postId,
          role,
          topicOrHeading: initialQuery,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to save WebP image");
      }
      onSelect(data.image);
      onClose();
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to optimize and attach Pixabay image.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm">
      <div className="bg-card border border-border rounded-2xl max-w-4xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-border flex items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-accent">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pixabay WebP Selector ({role === "featured" ? "Featured Hero" : "Inline Section"})</span>
            </div>
            <h3 className="text-lg font-serif font-black text-foreground">
              Search &amp; Optimize Free Pixabay Photos
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground"
            aria-label="Close Pixabay modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & ALT Bar */}
        <div className="p-4 border-b border-border bg-muted/20 space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    runSearch(query);
                  }
                }}
                placeholder="Search Pixabay keywords (e.g. analytics dashboard, server, laptop)..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-border bg-background text-sm text-foreground"
              />
            </div>
            <button
              type="button"
              onClick={() => runSearch(query)}
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-xs flex items-center gap-1.5 disabled:opacity-60"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>Search Pixabay</span>
            </button>
          </div>

          <input
            type="text"
            value={customAlt}
            onChange={(e) => setCustomAlt(e.target.value)}
            placeholder="Optional custom SEO ALT text (auto-generated from article + tags if left blank)..."
            className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-xs text-foreground"
          />
        </div>

        {/* Grid */}
        <div className="p-5 overflow-y-auto flex-1">
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300">
              {errorMsg}
            </div>
          )}

          {loading ? (
            <div className="py-16 text-center text-sm text-muted-foreground flex flex-col items-center gap-3">
              <Loader2 className="w-7 h-7 animate-spin text-accent" />
              <span>Searching Pixabay high-res horizontal photos...</span>
            </div>
          ) : hits.length === 0 ? (
            <div className="py-14 text-center text-sm text-muted-foreground space-y-2">
              <ImageIcon className="w-8 h-8 mx-auto opacity-40" />
              <p>Try broader visual keywords like &quot;analytics dashboard&quot;, &quot;laptop code&quot;, or &quot;server network&quot;.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {hits.map((hit) => {
                const isSaving = savingId === hit.id;
                return (
                  <div
                    key={hit.id}
                    className="group border border-border rounded-xl overflow-hidden bg-background flex flex-col justify-between hover:border-accent transition-all"
                  >
                    <div className="relative aspect-video w-full bg-muted overflow-hidden">
                      <img
                        src={hit.webformatURL}
                        alt={hit.tags}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/70 text-white font-mono text-[10px]">
                        {hit.width}x{hit.height}
                      </span>
                    </div>
                    <div className="p-3 space-y-2">
                      <div className="text-[11px] text-muted-foreground line-clamp-1">{hit.tags}</div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-medium text-foreground truncate">
                          ID #{hit.id} • {hit.user}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleChooseHit(hit)}
                          disabled={Boolean(savingId)}
                          className="px-2.5 py-1.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 disabled:opacity-60"
                        >
                          {isSaving ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Check className="w-3 h-3" />
                          )}
                          <span>{isSaving ? "WebP..." : "Use WebP"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
