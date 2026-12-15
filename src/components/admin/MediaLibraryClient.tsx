"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  Upload,
  Search,
  Copy,
  Trash2,
  Edit2,
  Check,
  Loader2,
  FileImage,
  ExternalLink,
} from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

interface MediaItem {
  id: string;
  filename: string;
  url: string;
  mimeType: string;
  size: number;
  altText?: string | null;
  createdAt: Date | string;
}

export function MediaLibraryClient({ initialAssets }: { initialAssets: MediaItem[] }) {
  const { success, error } = useToast();
  const [assets, setAssets] = useState<MediaItem[]>(initialAssets);
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingAlt, setEditingAlt] = useState("");

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append("file", file);
        formData.append("altText", file.name);

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (res.ok && data.media) {
          setAssets((prev) => [data.media, ...prev]);
        }
      }
      success("Media uploaded successfully!");
    } catch {
      error("Error uploading file(s)");
    } finally {
      setUploading(false);
    }
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    success("Asset URL copied to clipboard!");
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this media asset?")) return;

    try {
      const res = await fetch("/api/admin/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error("Delete failed");

      setAssets((prev) => prev.filter((a) => a.id !== id));
      success("Media asset deleted.");
    } catch {
      error("Failed to delete asset");
    }
  };

  const handleSaveAlt = async (id: string) => {
    try {
      const res = await fetch("/api/admin/media", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, altText: editingAlt }),
      });
      if (!res.ok) throw new Error("Update failed");

      setAssets((prev) =>
        prev.map((a) => (a.id === id ? { ...a, altText: editingAlt } : a))
      );
      setEditingId(null);
      success("Alt text updated.");
    } catch {
      error("Failed to update alt text");
    }
  };

  const filteredAssets = assets.filter(
    (a) =>
      a.filename.toLowerCase().includes(search.toLowerCase()) ||
      (a.altText && a.altText.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Upload & Search Bar */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assets by filename or alt text..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-border bg-background text-foreground text-xs focus:outline-none focus:border-accent"
          />
        </div>

        <label className="px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-xs transition-colors shadow flex items-center gap-2 cursor-pointer shrink-0">
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Uploading Assets...</span>
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              <span>Upload New Media</span>
            </>
          )}
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      {/* Grid */}
      {filteredAssets.length === 0 ? (
        <div className="py-20 text-center border rounded-2xl bg-card">
          <FileImage className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
          <h3 className="font-serif font-bold text-lg text-foreground">No Media Assets Found</h3>
          <p className="text-xs text-muted-foreground mt-1">Upload images to populate the media library.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filteredAssets.map((asset) => (
            <div
              key={asset.id}
              className="bg-card border border-border rounded-xl overflow-hidden shadow-sm group flex flex-col justify-between"
            >
              <div className="relative aspect-video w-full bg-muted">
                <Image
                  src={asset.url}
                  alt={asset.altText || asset.filename}
                  fill
                  className="object-cover"
                />
              </div>

              <div className="p-3 space-y-1.5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold text-foreground truncate" title={asset.filename}>
                    {asset.filename}
                  </div>
                  {editingId === asset.id ? (
                    <div className="flex items-center gap-1 mt-1">
                      <input
                        type="text"
                        value={editingAlt}
                        onChange={(e) => setEditingAlt(e.target.value)}
                        placeholder="Alt text..."
                        className="w-full px-1.5 py-0.5 text-[11px] border rounded bg-background"
                      />
                      <button
                        onClick={() => handleSaveAlt(asset.id)}
                        className="text-emerald-500 hover:text-emerald-600 p-0.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => {
                        setEditingId(asset.id);
                        setEditingAlt(asset.altText || "");
                      }}
                      className="text-[11px] text-muted-foreground truncate hover:text-foreground cursor-pointer flex items-center gap-1"
                      title="Click to edit alt text"
                    >
                      <span>Alt: {asset.altText || "(none)"}</span>
                      <Edit2 className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-border flex items-center justify-between">
                  <button
                    onClick={() => handleCopyUrl(asset.url)}
                    className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    title="Copy Image URL"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>

                  <a
                    href={asset.url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                    title="Open image"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    onClick={() => handleDelete(asset.id)}
                    className="p-1 rounded hover:bg-rose-500/10 text-muted-foreground hover:text-rose-600 transition-colors"
                    title="Delete image"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
