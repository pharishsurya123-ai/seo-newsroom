"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Filter,
  CheckSquare,
  Square,
  Trash2,
  Copy,
  Eye,
  Edit,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  CheckCircle2,
  Clock,
  FileText,
  AlertTriangle,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/components/providers/ToastProvider";

interface CategoryItem {
  id: string;
  name: string;
  color?: string;
}

interface PostRow {
  id: string;
  title: string;
  slug: string;
  type: string;
  status: string;
  featured: boolean;
  breaking: boolean;
  views: number;
  publishedAt?: Date | string | null;
  category: {
    id: string;
    name: string;
    color?: string;
  };
  author: {
    id: string;
    name: string;
    email: string;
  };
}

interface PostsDataTableProps {
  initialPosts: PostRow[];
  categories: CategoryItem[];
}

export function PostsDataTable({ initialPosts, categories }: PostsDataTableProps) {
  const router = useRouter();
  const { success, error } = useToast();
  const [posts, setPosts] = useState<PostRow[]>(initialPosts);
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"date" | "views" | "title">("date");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const pageSize = 10;

  // Filter & sort
  const filtered = useMemo(() => {
    return posts
      .filter((p) => {
        const matchesSearch =
          !search.trim() ||
          p.title.toLowerCase().includes(search.toLowerCase()) ||
          p.slug.toLowerCase().includes(search.toLowerCase()) ||
          p.author.name.toLowerCase().includes(search.toLowerCase());

        const matchesType = selectedType === "all" || p.type === selectedType;
        const matchesStatus = selectedStatus === "all" || p.status === selectedStatus;
        const matchesCategory = selectedCategory === "all" || p.category.id === selectedCategory;

        return matchesSearch && matchesType && matchesStatus && matchesCategory;
      })
      .sort((a, b) => {
        if (sortBy === "views") return b.views - a.views;
        if (sortBy === "title") return a.title.localeCompare(b.title);
        const dateA = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
        const dateB = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
        return dateB - dateA;
      });
  }, [posts, search, selectedType, selectedStatus, selectedCategory, sortBy]);

  // Pagination slice
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const paginatedPosts = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Toggle select all
  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedPosts.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedPosts.map((p) => p.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Bulk actions
  const handleBulkAction = async (action: "publish" | "unpublish" | "delete") => {
    if (selectedIds.length === 0) return;

    if (action === "delete" && !confirm(`Are you sure you want to delete ${selectedIds.length} articles?`)) {
      return;
    }

    try {
      if (action === "delete") {
        const res = await fetch("/api/admin/posts", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids: selectedIds }),
        });
        if (!res.ok) throw new Error("Bulk delete failed");
        setPosts((prev) => prev.filter((p) => !selectedIds.includes(p.id)));
        success(`Successfully deleted ${selectedIds.length} posts.`);
      } else {
        const res = await fetch("/api/admin/posts", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, ids: selectedIds }),
        });
        if (!res.ok) throw new Error("Bulk action failed");
        setPosts((prev) =>
          prev.map((p) =>
            selectedIds.includes(p.id)
              ? { ...p, status: action === "publish" ? "PUBLISHED" : "DRAFT" }
              : p
          )
        );
        success(`Successfully updated ${selectedIds.length} posts.`);
      }
      setSelectedIds([]);
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Bulk operation failed");
    }
  };

  // Single delete
  const handleDeleteSingle = async (id: string) => {
    try {
      const res = await fetch("/api/admin/posts", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [id] }),
      });
      if (!res.ok) throw new Error("Delete failed");
      setPosts((prev) => prev.filter((p) => p.id !== id));
      setDeleteConfirmId(null);
      success("Article deleted successfully.");
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Failed to delete post");
    }
  };

  // Duplicate
  const handleDuplicate = async (id: string) => {
    try {
      const res = await fetch("/api/admin/posts/duplicate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Duplicate failed");

      success("Post duplicated as draft!");
      router.refresh();
      // append to current state
      setPosts((prev) => [data.post, ...prev]);
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Failed to clone post");
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Filter and Search Bar */}
      <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          {/* Search */}
          <div className="sm:col-span-4 relative">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, slug, or author..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-border bg-background text-foreground text-xs focus:outline-none focus:border-accent"
            />
          </div>

          {/* Type Filter */}
          <div className="sm:col-span-2">
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs focus:outline-none"
            >
              <option value="all">All Formats</option>
              <option value="NEWS">News</option>
              <option value="BLOG">Blog</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="sm:col-span-2">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="PUBLISHED">Published</option>
              <option value="DRAFT">Draft</option>
              <option value="SCHEDULED">Scheduled</option>
            </select>
          </div>

          {/* Category Filter */}
          <div className="sm:col-span-2">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs focus:outline-none"
            >
              <option value="all">All Desks</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <div className="sm:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-foreground text-xs focus:outline-none"
            >
              <option value="date">Sort: Newest</option>
              <option value="views">Sort: Most Views</option>
              <option value="title">Sort: Title A-Z</option>
            </select>
          </div>
        </div>

        {/* Bulk Action Strip (appears when checkboxes selected) */}
        {selectedIds.length > 0 && (
          <div className="p-3 rounded-xl bg-accent/10 border border-accent/30 flex items-center justify-between text-xs animate-in fade-in">
            <span className="font-semibold text-accent">
              {selectedIds.length} articles selected
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleBulkAction("publish")}
                className="px-3 py-1 rounded bg-background border hover:bg-muted font-medium text-foreground transition-colors"
              >
                Mark Published
              </button>
              <button
                onClick={() => handleBulkAction("unpublish")}
                className="px-3 py-1 rounded bg-background border hover:bg-muted font-medium text-foreground transition-colors"
              >
                Revert to Draft
              </button>
              <button
                onClick={() => handleBulkAction("delete")}
                className="px-3 py-1 rounded bg-rose-600 hover:bg-rose-700 text-white font-medium transition-colors"
              >
                Delete Selected
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Table Container */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/40 border-b border-border text-muted-foreground uppercase tracking-wider font-semibold">
              <tr>
                <th className="p-4 w-10">
                  <button onClick={toggleSelectAll} className="text-muted-foreground hover:text-foreground">
                    {selectedIds.length === paginatedPosts.length && paginatedPosts.length > 0 ? (
                      <CheckSquare className="w-4 h-4 text-accent" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>
                <th className="p-4">Title & Permalinks</th>
                <th className="p-4">Format</th>
                <th className="p-4">Category</th>
                <th className="p-4">Status</th>
                <th className="p-4">Views</th>
                <th className="p-4">Date</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {paginatedPosts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-muted-foreground">
                    No articles found matching filters.
                  </td>
                </tr>
              ) : (
                paginatedPosts.map((post) => {
                  const isChecked = selectedIds.includes(post.id);
                  const isDraft = post.status === "DRAFT";

                  return (
                    <tr
                      key={post.id}
                      className={`hover:bg-muted/30 transition-colors ${
                        isChecked ? "bg-accent/5" : ""
                      }`}
                    >
                      <td className="p-4">
                        <button
                          onClick={() => toggleSelectOne(post.id)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          {isChecked ? (
                            <CheckSquare className="w-4 h-4 text-accent" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>

                      <td className="p-4 max-w-sm">
                        <div className="font-semibold text-foreground truncate text-sm">
                          {post.title}
                        </div>
                        <div className="text-[11px] text-muted-foreground font-mono truncate">
                          /{post.type.toLowerCase()}/{post.slug}
                        </div>
                        <div className="flex items-center gap-1.5 mt-1">
                          {post.breaking && (
                            <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-accent text-white">
                              Breaking
                            </span>
                          )}
                          {post.featured && (
                            <span className="text-[9px] font-bold uppercase px-1.5 py-0.2 rounded bg-amber-500 text-white">
                              Featured
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded bg-muted font-bold text-[10px] uppercase">
                          {post.type}
                        </span>
                      </td>

                      <td className="p-4">
                        <span
                          className="font-semibold"
                          style={{ color: post.category.color || "#C8102E" }}
                        >
                          {post.category.name}
                        </span>
                      </td>

                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            post.status === "PUBLISHED"
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                              : isDraft
                              ? "bg-muted text-muted-foreground"
                              : "bg-blue-500/10 text-blue-500"
                          }`}
                        >
                          {post.status}
                        </span>
                      </td>

                      <td className="p-4 font-mono font-bold">
                        {post.views.toLocaleString()}
                      </td>

                      <td className="p-4 text-muted-foreground">
                        {post.publishedAt ? formatDate(post.publishedAt) : "—"}
                      </td>

                      {/* Row Action Buttons */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/admin/posts/${post.id}/edit`}
                            className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                            title="Edit Article"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>

                          <button
                            onClick={() => handleDuplicate(post.id)}
                            className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                            title="Duplicate as Draft"
                          >
                            <Copy className="w-4 h-4" />
                          </button>

                          <Link
                            href={`/${post.type.toLowerCase()}/${post.slug}`}
                            target="_blank"
                            className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                            title="Preview on Public Site"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>

                          <button
                            onClick={() => setDeleteConfirmId(post.id)}
                            className="p-1.5 rounded hover:bg-rose-500/10 text-muted-foreground hover:text-rose-600 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 border-t border-border bg-muted/20 flex items-center justify-between text-xs text-muted-foreground">
          <span>
            Page {currentPage} of {totalPages} ({filtered.length} total articles)
          </span>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded border border-border bg-card disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded border border-border bg-card disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <div className="w-10 h-10 rounded-full bg-rose-500/10 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-serif font-bold text-lg text-foreground">Confirm Deletion</h4>
              <p className="text-xs text-muted-foreground mt-1">
                This action permanently removes the selected post from the database and search indexes.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded-lg border border-border text-xs font-semibold hover:bg-muted"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteSingle(deleteConfirmId)}
                className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
