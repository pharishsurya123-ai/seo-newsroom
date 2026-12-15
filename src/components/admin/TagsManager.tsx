"use client";

import React, { useState } from "react";
import { Tag as TagIcon, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

interface TagItem {
  id: string;
  name: string;
  slug: string;
  _count: { posts: number };
}

export function TagsManager({ initialTags }: { initialTags: TagItem[] }) {
  const { success, error } = useToast();
  const [tags, setTags] = useState<TagItem[]>(initialTags);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || loading) return;

    setLoading(true);
    try {
      const res = await fetch("/api/admin/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create tag");

      setTags((prev) => [...prev, { ...data.tag, _count: { posts: 0 } }]);
      setName("");
      success(`Tag #${data.tag.name} created!`);
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Failed to create tag");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, tagName: string) => {
    if (!confirm(`Delete tag #${tagName}?`)) return;

    try {
      const res = await fetch("/api/admin/tags", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error("Delete failed");

      setTags((prev) => prev.filter((t) => t.id !== id));
      success(`Tag #${tagName} removed.`);
    } catch {
      error("Failed to delete tag");
    }
  };

  return (
    <div className="space-y-6">
      {/* Create Box */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm max-w-lg space-y-4">
        <h2 className="font-serif font-bold text-lg text-foreground flex items-center gap-2">
          <TagIcon className="w-5 h-5 text-accent" />
          <span>Create Topic Tag</span>
        </h2>

        <form onSubmit={handleAdd} className="flex items-center gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Core Web Vitals"
            required
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-xs focus:outline-none focus:border-accent"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-xs transition-colors shadow shrink-0"
          >
            + Add Tag
          </button>
        </form>
      </div>

      {/* Tags Badges Grid */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Active Topic Tags ({tags.length})
        </span>

        <div className="flex items-center gap-2.5 flex-wrap pt-2">
          {tags.map((tag) => (
            <div
              key={tag.id}
              className="inline-flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full border border-border bg-muted/40 hover:bg-muted text-xs transition-colors group"
            >
              <span className="font-medium text-foreground">#{tag.name}</span>
              <span className="px-1.5 py-0.2 rounded-full bg-card text-[10px] text-muted-foreground font-mono">
                {tag._count.posts}
              </span>
              <button
                onClick={() => handleDelete(tag.id, tag.name)}
                className="text-muted-foreground hover:text-rose-600 p-0.5 rounded transition-colors"
                title="Delete Tag"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
