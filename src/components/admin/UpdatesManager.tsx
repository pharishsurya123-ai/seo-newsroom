"use client";

import React, { useState } from "react";
import { TrendingUp, Plus, Edit, Trash2, Calendar, ShieldCheck, Zap } from "lucide-react";
import { formatDate, slugify } from "@/lib/utils";
import { useToast } from "@/components/providers/ToastProvider";

interface UpdateItem {
  id: string;
  name: string;
  slug: string;
  releaseDate: Date | string;
  type: string;
  status: string;
  target: string;
  impactSummary: string;
  fullAnalysis?: string | null;
  officialUrl?: string | null;
}

export function UpdatesManager({ initialUpdates }: { initialUpdates: UpdateItem[] }) {
  const { success, error } = useToast();
  const [updates, setUpdates] = useState<UpdateItem[]>(initialUpdates);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<UpdateItem | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [releaseDate, setReleaseDate] = useState(new Date().toISOString().slice(0, 10));
  const [type, setType] = useState<string>("CORE");
  const [status, setStatus] = useState<string>("ROLLING_OUT");
  const [target, setTarget] = useState("");
  const [impactSummary, setImpactSummary] = useState("");
  const [fullAnalysis, setFullAnalysis] = useState("");
  const [officialUrl, setOfficialUrl] = useState("https://developers.google.com/search/updates");

  const openCreate = () => {
    setEditingItem(null);
    setName("");
    setSlug("");
    setReleaseDate(new Date().toISOString().slice(0, 10));
    setType("CORE");
    setStatus("ROLLING_OUT");
    setTarget("");
    setImpactSummary("");
    setFullAnalysis("");
    setOfficialUrl("https://developers.google.com/search/updates");
    setShowModal(true);
  };

  const openEdit = (u: UpdateItem) => {
    setEditingItem(u);
    setName(u.name);
    setSlug(u.slug);
    setReleaseDate(new Date(u.releaseDate).toISOString().slice(0, 10));
    setType(u.type);
    setStatus(u.status);
    setTarget(u.target);
    setImpactSummary(u.impactSummary);
    setFullAnalysis(u.fullAnalysis || "");
    setOfficialUrl(u.officialUrl || "");
    setShowModal(true);
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingItem) {
      setSlug(slugify(val));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) return;

    try {
      const payload = {
        id: editingItem?.id,
        name: name.trim(),
        slug: slug.trim(),
        releaseDate,
        type,
        status,
        target: target.trim(),
        impactSummary: impactSummary.trim(),
        fullAnalysis: fullAnalysis.trim() || undefined,
        officialUrl: officialUrl.trim() || undefined,
      };

      if (editingItem) {
        const res = await fetch("/api/admin/updates", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Update failed");

        setUpdates((prev) => prev.map((u) => (u.id === editingItem.id ? data.update : u)));
        success("Algorithm tracker entry updated!");
      } else {
        const res = await fetch("/api/admin/updates", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Creation failed");

        setUpdates((prev) => [data.update, ...prev]);
        success("Algorithm update event recorded!");
      }
      setShowModal(false);
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Failed to save update entry.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this update entry?")) return;

    try {
      const res = await fetch("/api/admin/updates", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error("Delete failed");

      setUpdates((prev) => prev.filter((u) => u.id !== id));
      success("Algorithm event deleted.");
    } catch {
      error("Failed to delete event.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground font-semibold">
          {updates.length} Google Algorithm Events Tracked
        </span>
        <button
          onClick={openCreate}
          className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-xs transition-colors shadow flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          <span>Record Algorithm Release</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/40 border-b border-border text-muted-foreground uppercase tracking-wider font-semibold">
              <tr>
                <th className="p-4">Update Event</th>
                <th className="p-4">Type</th>
                <th className="p-4">Rollout Status</th>
                <th className="p-4">Release Date</th>
                <th className="p-4">Targeted Signal</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {updates.map((item) => (
                <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                  <td className="p-4">
                    <span className="font-bold text-foreground text-sm block">{item.name}</span>
                    <span className="text-muted-foreground font-mono text-[11px]">/{item.slug}</span>
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded bg-muted font-bold text-[10px] uppercase">
                      {item.type.replace("_", " ")}
                    </span>
                  </td>
                  <td className="p-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold text-[11px] ${
                        item.status === "ROLLING_OUT"
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 animate-pulse"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {item.status === "ROLLING_OUT" ? (
                        <>
                          <Zap className="w-3 h-3 fill-current text-emerald-500" />
                          Rolling Out
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-3 h-3" />
                          Completed
                        </>
                      )}
                    </span>
                  </td>
                  <td className="p-4 text-muted-foreground">{formatDate(item.releaseDate)}</td>
                  <td className="p-4 max-w-xs truncate text-muted-foreground" title={item.target}>
                    {item.target}
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => openEdit(item)}
                        className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 rounded hover:bg-rose-500/10 text-muted-foreground hover:text-rose-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 max-w-lg w-full space-y-4 shadow-2xl my-8">
            <h3 className="font-serif font-bold text-lg text-foreground">
              {editingItem ? "Edit Algorithm Tracker Event" : "Record New Algorithm Release"}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Event Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="March 2026 Core Update"
                  required
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Slug *
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="march-2026-core-update"
                  required
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs font-mono focus:outline-none focus:border-accent"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-border bg-background text-xs"
                  >
                    <option value="CORE">Core</option>
                    <option value="HELPFUL_CONTENT">Helpful Content</option>
                    <option value="SPAM">Spam</option>
                    <option value="REVIEWS">Reviews</option>
                    <option value="AI_SEARCH">AI Search</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-border bg-background text-xs"
                  >
                    <option value="ROLLING_OUT">Rolling Out</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="ANNOUNCED">Announced</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-foreground mb-1">Release Date</label>
                  <input
                    type="date"
                    value={releaseDate}
                    onChange={(e) => setReleaseDate(e.target.value)}
                    required
                    className="w-full px-2 py-1.5 rounded-xl border border-border bg-background text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Targeted Algorithmic Vector *
                </label>
                <input
                  type="text"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder="Low-effort generative AI repurposing, unoriginal consensus synthesis"
                  required
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Impact Summary *
                </label>
                <textarea
                  rows={2}
                  value={impactSummary}
                  onChange={(e) => setImpactSummary(e.target.value)}
                  placeholder="Broad ranking volatility observed across affiliate review and lifestyle sites..."
                  required
                  className="w-full p-2.5 rounded-xl border border-border bg-background text-xs focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Forensic Analysis Details
                </label>
                <textarea
                  rows={3}
                  value={fullAnalysis}
                  onChange={(e) => setFullAnalysis(e.target.value)}
                  placeholder="In-depth telemetry notes and observed winners/losers..."
                  className="w-full p-2.5 rounded-xl border border-border bg-background text-xs focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Official Source Link
                </label>
                <input
                  type="url"
                  value={officialUrl}
                  onChange={(e) => setOfficialUrl(e.target.value)}
                  placeholder="https://developers.google.com/search/updates"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs font-mono focus:outline-none focus:border-accent"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg border border-border text-xs font-semibold hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-accent text-white text-xs font-semibold hover:bg-accent-hover"
                >
                  Save Algorithm Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
