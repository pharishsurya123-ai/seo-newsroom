"use client";

import React, { useState } from "react";
import { FolderPlus, Trash2, Edit, Check, X, Sparkles } from "lucide-react";
import { slugify } from "@/lib/utils";
import { useToast } from "@/components/providers/ToastProvider";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  color: string;
  order: number;
  _count: { posts: number };
}

export function CategoriesManager({ initialCategories }: { initialCategories: CategoryItem[] }) {
  const { success, error } = useToast();
  const [categories, setCategories] = useState<CategoryItem[]>(initialCategories);

  // New form
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#C8102E");
  const [order, setOrder] = useState(1);
  const [creating, setCreating] = useState(false);

  // Edit inline
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editColor, setEditColor] = useState("");

  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(slugify(val));
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim() || creating) return;

    setCreating(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim(),
          description: description.trim() || undefined,
          color,
          order: Number(order) || 0,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create category");

      setCategories((prev) => [...prev, { ...data.category, _count: { posts: 0 } }]);
      setName("");
      setSlug("");
      setDescription("");
      success(`Desk "${data.category.name}" created!`);
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Failed to create category");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id: string, catName: string) => {
    if (!confirm(`Are you sure you want to delete category "${catName}"?`)) return;

    try {
      const res = await fetch("/api/admin/categories", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error("Delete failed");

      setCategories((prev) => prev.filter((c) => c.id !== id));
      success(`Category "${catName}" deleted.`);
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Failed to delete");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Create Category Form (4 cols) */}
      <div className="lg:col-span-4 bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <FolderPlus className="w-5 h-5 text-accent" />
          <h2 className="font-serif font-bold text-lg text-foreground">
            Add Editorial Desk
          </h2>
        </div>

        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              Category Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. AI Search & Overviews"
              required
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              URL Slug *
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="ai-search-overviews"
              required
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs font-mono focus:outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summary for category landing pages..."
              className="w-full p-2.5 rounded-xl border border-border bg-background text-foreground text-xs focus:outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Badge Color
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-8 h-8 rounded border border-border cursor-pointer"
                />
                <span className="font-mono text-xs text-muted-foreground">{color}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Display Order
              </label>
              <input
                type="number"
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="w-full py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-xs transition-colors shadow"
          >
            Create Category
          </button>
        </form>
      </div>

      {/* Categories Table (8 cols) */}
      <div className="lg:col-span-8 bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/40 border-b border-border text-muted-foreground uppercase tracking-wider font-semibold">
            <tr>
              <th className="p-4">Desk Name</th>
              <th className="p-4">Slug</th>
              <th className="p-4">Color</th>
              <th className="p-4">Order</th>
              <th className="p-4">Dispatches</th>
              <th className="p-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {categories.map((c) => (
              <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                <td className="p-4 font-semibold text-foreground flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                  <span>{c.name}</span>
                </td>
                <td className="p-4 font-mono text-muted-foreground">/{c.slug}</td>
                <td className="p-4 font-mono text-[11px]">{c.color}</td>
                <td className="p-4 font-mono">{c.order}</td>
                <td className="p-4">
                  <span className="px-2 py-0.5 rounded-full bg-muted font-bold text-[11px]">
                    {c._count.posts} posts
                  </span>
                </td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => handleDelete(c.id, c.name)}
                    className="p-1.5 rounded hover:bg-rose-500/10 text-muted-foreground hover:text-rose-600 transition-colors"
                    title="Delete Category"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
