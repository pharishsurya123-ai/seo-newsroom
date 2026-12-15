"use client";

import React, { useState } from "react";
import { MessageSquare, Send, CheckCircle2, Loader2, User } from "lucide-react";
import { formatRelativeDate } from "@/lib/utils";
import { useToast } from "@/components/providers/ToastProvider";

interface CommentItem {
  id: string;
  authorName: string;
  content: string;
  createdAt: Date | string;
  authorWebsite?: string | null;
}

interface CommentsSectionProps {
  postId: string;
  initialComments: CommentItem[];
}

export function CommentsSection({ postId, initialComments }: CommentsSectionProps) {
  const { success, error } = useToast();
  const [comments, setComments] = useState<CommentItem[]>(initialComments);
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [authorWebsite, setAuthorWebsite] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || !authorName.trim() || !authorEmail.trim() || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId,
          authorName: authorName.trim(),
          authorEmail: authorEmail.trim(),
          authorWebsite: authorWebsite.trim() || undefined,
          content: content.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit comment");
      }

      setSubmittedMessage(true);
      success("Comment submitted! It will appear once approved by our editorial desk.");
      setContent("");
      setAuthorName("");
      setAuthorEmail("");
      setAuthorWebsite("");
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Failed to submit comment");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mt-16 pt-10 border-t border-border space-y-8" id="comments">
      <div className="flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-accent" />
        <h3 className="font-serif font-black text-2xl text-foreground tracking-tight">
          Discussion ({comments.length})
        </h3>
      </div>

      {/* Existing Approved Comments */}
      {comments.length === 0 ? (
        <p className="text-sm text-muted-foreground italic bg-muted/20 p-4 rounded-lg">
          No public comments on this analysis yet. Be the first to start the discussion below.
        </p>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="p-5 rounded-xl border border-border bg-card space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center font-bold text-foreground">
                    <User className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    {comment.authorWebsite ? (
                      <a
                        href={comment.authorWebsite}
                        target="_blank"
                        rel="nofollow noopener noreferrer"
                        className="font-semibold text-foreground hover:text-accent transition-colors"
                      >
                        {comment.authorName}
                      </a>
                    ) : (
                      <span className="font-semibold text-foreground">{comment.authorName}</span>
                    )}
                  </div>
                </div>
                <span className="text-muted-foreground">{formatRelativeDate(comment.createdAt)}</span>
              </div>
              <p className="text-sm text-foreground/90 leading-relaxed pl-9 whitespace-pre-wrap">
                {comment.content}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Comment Form */}
      <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-4">
        <h4 className="font-serif font-bold text-lg text-foreground">
          Leave an Editorial Contribution
        </h4>

        {submittedMessage && (
          <div className="p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>
              Your comment was received and queued for editorial review. Approved comments appear on
              the page shortly.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share your perspective, data observation, or question... (Civility enforced)"
              required
              className="w-full p-3.5 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Your Name *
              </label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Alex Morgan"
                required
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Email Address (Private) *
              </label>
              <input
                type="email"
                value={authorEmail}
                onChange={(e) => setAuthorEmail(e.target.value)}
                placeholder="alex@domain.com"
                required
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1">
                Website / Profile (Optional)
              </label>
              <input
                type="url"
                value={authorWebsite}
                onChange={(e) => setAuthorWebsite(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white font-semibold text-sm transition-colors shadow disabled:opacity-70"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Submit for Moderation</span>
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
