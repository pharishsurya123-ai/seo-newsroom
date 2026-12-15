"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  MessageSquare,
  CheckCircle,
  XCircle,
  Trash2,
  Reply,
  ShieldAlert,
  Clock,
  ExternalLink,
  Mail,
} from "lucide-react";
import { formatRelativeDate } from "@/lib/utils";
import { useToast } from "@/components/providers/ToastProvider";

interface CommentRow {
  id: string;
  postId: string;
  authorName: string;
  authorEmail: string;
  authorWebsite?: string | null;
  content: string;
  status: string;
  createdAt: Date | string;
  post: {
    id: string;
    title: string;
    slug: string;
  };
}

export function CommentsManager({ initialComments }: { initialComments: CommentRow[] }) {
  const { success, error } = useToast();
  const [comments, setComments] = useState<CommentRow[]>(initialComments);
  const [filter, setFilter] = useState<string>("PENDING");
  const [replyId, setReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  const filteredComments = comments.filter((c) =>
    filter === "ALL" ? true : c.status === filter
  );

  const pendingCount = comments.filter((c) => c.status === "PENDING").length;

  const handleUpdateStatus = async (id: string, status: "APPROVED" | "SPAM") => {
    try {
      const res = await fetch("/api/admin/comments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error("Update failed");

      setComments((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status } : c))
      );
      success(`Comment marked as ${status.toLowerCase()}!`);
    } catch {
      error("Failed to update comment status");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Permanently delete this comment?")) return;

    try {
      const res = await fetch("/api/admin/comments", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error("Delete failed");

      setComments((prev) => prev.filter((c) => c.id !== id));
      success("Comment deleted.");
    } catch {
      error("Failed to delete comment");
    }
  };

  const handleSendReply = async (parentComment: CommentRow) => {
    if (!replyText.trim()) return;

    try {
      const res = await fetch("/api/admin/comments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: parentComment.id,
          postId: parentComment.postId,
          replyContent: replyText.trim(),
        }),
      });
      if (!res.ok) throw new Error("Reply failed");

      success("Staff editorial reply posted!");
      setReplyId(null);
      setReplyText("");
    } catch {
      error("Failed to submit reply");
    }
  };

  return (
    <div className="space-y-6">
      {/* Filter Tabs */}
      <div className="bg-card border border-border rounded-2xl p-4 shadow-sm flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter("PENDING")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
              filter === "PENDING"
                ? "bg-accent text-white"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            <span>Needs Moderation</span>
            {pendingCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-white text-accent font-bold text-[10px]">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setFilter("APPROVED")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filter === "APPROVED"
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            Approved
          </button>

          <button
            onClick={() => setFilter("SPAM")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filter === "SPAM"
                ? "bg-rose-600 text-white"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            Spam Queue
          </button>

          <button
            onClick={() => setFilter("ALL")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              filter === "ALL"
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            All Comments
          </button>
        </div>

        <span className="text-xs text-muted-foreground font-medium">
          Showing {filteredComments.length} comments
        </span>
      </div>

      {/* Comments List */}
      <div className="space-y-4">
        {filteredComments.length === 0 ? (
          <div className="py-20 text-center border rounded-2xl bg-card">
            <MessageSquare className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
            <h3 className="font-serif font-bold text-lg text-foreground">No comments in this view</h3>
            <p className="text-xs text-muted-foreground mt-1">All reader submissions have been reviewed.</p>
          </div>
        ) : (
          filteredComments.map((comment) => (
            <div
              key={comment.id}
              className={`bg-card border rounded-2xl p-6 shadow-sm space-y-3 transition-colors ${
                comment.status === "PENDING"
                  ? "border-accent/40 bg-accent/5"
                  : comment.status === "SPAM"
                  ? "border-rose-500/30 opacity-75"
                  : "border-border"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-foreground text-sm mr-2">{comment.authorName}</span>
                  <span className="text-muted-foreground font-mono mr-2">&lt;{comment.authorEmail}&gt;</span>
                  {comment.authorWebsite && (
                    <a
                      href={comment.authorWebsite}
                      target="_blank"
                      rel="noreferrer"
                      className="text-accent hover:underline inline-flex items-center gap-0.5"
                    >
                      <span>website</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>
                  )}
                </div>

                <div className="flex items-center gap-2 text-muted-foreground">
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                      comment.status === "APPROVED"
                        ? "bg-emerald-500/10 text-emerald-600"
                        : comment.status === "SPAM"
                        ? "bg-rose-500/10 text-rose-600"
                        : "bg-amber-500/10 text-amber-600"
                    }`}
                  >
                    {comment.status}
                  </span>
                  <span>•</span>
                  <span>{formatRelativeDate(comment.createdAt)}</span>
                </div>
              </div>

              {/* On post */}
              <div className="text-xs text-muted-foreground">
                Article:{" "}
                <Link
                  href={`/news/${comment.post.slug}`}
                  target="_blank"
                  className="font-medium text-foreground hover:text-accent hover:underline"
                >
                  {comment.post.title}
                </Link>
              </div>

              {/* Comment Content */}
              <p className="text-sm text-foreground bg-background/60 p-4 rounded-xl border border-border whitespace-pre-wrap leading-relaxed">
                {comment.content}
              </p>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-border flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  {comment.status !== "APPROVED" && (
                    <button
                      onClick={() => handleUpdateStatus(comment.id, "APPROVED")}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                  )}

                  {comment.status !== "SPAM" && (
                    <button
                      onClick={() => handleUpdateStatus(comment.id, "SPAM")}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>Mark Spam</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setReplyId(replyId === comment.id ? null : comment.id);
                      setReplyText("");
                    }}
                    className="px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted font-semibold text-xs flex items-center gap-1.5 transition-colors text-foreground"
                  >
                    <Reply className="w-3.5 h-3.5" />
                    <span>Staff Reply</span>
                  </button>

                  <a
                    href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                      comment.authorEmail
                    )}&su=${encodeURIComponent(
                      `Re: Your comment on "${comment.post.title}" - SEO Newsroom`
                    )}&body=${encodeURIComponent(
                      `Hi ${comment.authorName},\n\nThank you for reading our article "${comment.post.title}".\n\nRegarding your comment:\n"${comment.content}"\n\n`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg border border-red-500/30 bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 font-semibold text-xs flex items-center gap-1.5 transition-colors"
                    title="Send direct email reply to reader via Gmail"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Reply in Gmail</span>
                  </a>
                </div>

                <button
                  onClick={() => handleDelete(comment.id)}
                  className="p-1.5 rounded hover:bg-rose-500/10 text-muted-foreground hover:text-rose-600 transition-colors"
                  title="Delete comment"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {/* Reply Form */}
              {replyId === comment.id && (
                <div className="mt-3 p-4 rounded-xl border border-border bg-muted/30 space-y-3">
                  <span className="text-xs font-semibold text-foreground block">
                    Post Editorial Staff Reply:
                  </span>
                  <textarea
                    rows={2}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write authoritative staff reply..."
                    className="w-full p-2.5 rounded-lg border border-border bg-background text-xs focus:outline-none focus:border-accent"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={() => setReplyId(null)}
                      className="px-3 py-1 rounded text-xs text-muted-foreground hover:text-foreground"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleSendReply(comment)}
                      className="px-4 py-1.5 rounded-lg bg-accent text-white font-semibold text-xs hover:bg-accent-hover"
                    >
                      Publish Reply
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
