"use client";

import React, { useState } from "react";
import { Image as ImageIcon, Download, Loader2, Sparkles } from "lucide-react";

type ImgTab = "compress" | "convert" | "favicon";

export function ImageOptimizerTool({ defaultTab = "compress" }: { defaultTab?: ImgTab }) {
  const [tab, setTab] = useState<ImgTab>(defaultTab);
  const [file, setFile] = useState<File | null>(null);
  const [format, setFormat] = useState("webp");
  const [targetKb, setTargetKb] = useState(0);
  const [quality, setQuality] = useState(82);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);

  // Favicon monogram state
  const [favText, setFavText] = useState("SN");
  const [favBg, setFavBg] = useState("#C8102E");
  const [favIcons, setFavIcons] = useState<{ size: number; url: string }[]>([]);

  const processImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || loading) return;
    setLoading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("format", format);
      fd.append("targetKb", String(targetKb));
      fd.append("quality", String(quality));
      const res = await fetch("/api/tools/image-optimize", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Image processing failed.");
      setResult(json.data);
    } catch (err: unknown) {
      setError((err as Error).message || "Unable to optimize image.");
    } finally {
      setLoading(false);
    }
  };

  const generateFavicons = () => {
    const sizes = [16, 32, 48, 180, 512];
    const out = sizes.map((size) => {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = favBg;
        ctx.beginPath();
        ctx.roundRect(0, 0, size, size, size * 0.2);
        ctx.fill();
        ctx.fillStyle = "#FFFFFF";
        ctx.font = `bold ${Math.round(size * 0.45)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText((favText || "S").slice(0, 2).toUpperCase(), size / 2, size / 2 + size * 0.03);
      }
      return { size, url: canvas.toDataURL("image/png") };
    });
    setFavIcons(out);
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "compress", label: "Image Compressor (20KB / 50KB / 1MB)" },
            { id: "convert", label: "Image to WebP / AVIF / PNG Converter" },
            { id: "favicon", label: "Favicon & Touch Icon Generator" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as ImgTab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                tab === t.id ? "bg-accent text-white" : "bg-muted text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "favicon" ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <input
                type="text"
                maxLength={2}
                value={favText}
                onChange={(e) => setFavText(e.target.value)}
                placeholder="Initials (e.g. SN)"
                className="px-4 py-2.5 rounded-xl border border-border bg-background font-bold uppercase"
              />
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-border bg-background">
                <span>Brand Color:</span>
                <input type="color" value={favBg} onChange={(e) => setFavBg(e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
              </div>
              <button
                type="button"
                onClick={generateFavicons}
                className="px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white font-bold flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" /> Generate 5 Sizes
              </button>
            </div>
            {favIcons.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {favIcons.map((ic) => (
                  <div key={ic.size} className="p-3 rounded-xl border border-border bg-muted/30 text-center space-y-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={ic.url} alt={`${ic.size}x${ic.size}`} className="w-12 h-12 mx-auto rounded shadow-sm" />
                    <div className="text-xs font-mono font-bold">{ic.size}x{ic.size}</div>
                    <a
                      href={ic.url}
                      download={`favicon-${ic.size}x${ic.size}.png`}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-accent hover:underline"
                    >
                      <Download className="w-3 h-3" /> PNG
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={processImage} className="space-y-4">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full p-4 rounded-xl border border-dashed border-border bg-muted/20 text-xs"
              required
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-border bg-background"
              >
                <option value="webp">Output: WebP (SEO Best)</option>
                <option value="avif">Output: AVIF</option>
                <option value="jpeg">Output: JPEG</option>
                <option value="png">Output: PNG</option>
              </select>
              <select
                value={targetKb}
                onChange={(e) => setTargetKb(Number(e.target.value))}
                className="px-3 py-2.5 rounded-xl border border-border bg-background"
              >
                <option value={0}>Target Size: Custom Quality ({quality}%)</option>
                <option value={20}>Compress to &le; 20 KB</option>
                <option value={50}>Compress to &le; 50 KB</option>
                <option value={100}>Compress to &le; 100 KB</option>
                <option value={1024}>Compress to &le; 1 MB</option>
              </select>
              <button
                type="submit"
                disabled={loading}
                className="px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white font-bold flex items-center justify-center gap-2 disabled:opacity-60"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
                {loading ? "Optimizing..." : "Compress & Convert"}
              </button>
            </div>
          </form>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}
      </div>

      {result && (
        <div className="bg-card border border-border rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-xs">
            <div className="font-bold text-sm text-emerald-600">
              Saved {result.savedPercent}% ({(result.originalBytes / 1024).toFixed(1)} KB → {(result.compressedBytes / 1024).toFixed(1)} KB)
            </div>
            <div className="text-muted-foreground font-mono">
              Format: {result.format.toUpperCase()} • {result.width}×{result.height}px
            </div>
          </div>
          <a
            href={result.base64DataUrl}
            download={`optimized.${result.format}`}
            className="px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4" /> Download {result.format.toUpperCase()}
          </a>
        </div>
      )}
    </div>
  );
}
