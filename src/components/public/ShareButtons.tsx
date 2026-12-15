"use client";

import React from "react";
import { Twitter, Linkedin, Facebook, Link as LinkIcon, Check } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

interface ShareButtonsProps {
  title: string;
  url?: string;
}

export function ShareButtons({ title, url }: ShareButtonsProps) {
  const { success } = useToast();

  const getFullUrl = () => {
    if (typeof window !== "undefined") {
      return url || window.location.href;
    }
    return url || "https://seonewsroom.in";
  };

  const shareOnTwitter = () => {
    const shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
      title
    )}&url=${encodeURIComponent(getFullUrl())}&via=seonewsroom`;
    window.open(shareUrl, "_blank", "noopener,noreferrer,width=600,height=400");
  };

  const shareOnLinkedIn = () => {
    const shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
      getFullUrl()
    )}`;
    window.open(shareUrl, "_blank", "noopener,noreferrer,width=600,height=500");
  };

  const shareOnFacebook = () => {
    const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
      getFullUrl()
    )}`;
    window.open(shareUrl, "_blank", "noopener,noreferrer,width=600,height=500");
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(getFullUrl());
      success("Article URL copied to clipboard!");
    } catch {
      // fallback
    }
  };

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mr-1 hidden sm:inline">
        Share:
      </span>
      <button
        onClick={shareOnTwitter}
        className="p-2 rounded-full border border-border bg-card hover:bg-muted text-foreground/80 hover:text-[#1DA1F2] transition-colors"
        aria-label="Share on X (Twitter)"
        title="Share on X (Twitter)"
      >
        <Twitter className="w-4 h-4" />
      </button>
      <button
        onClick={shareOnLinkedIn}
        className="p-2 rounded-full border border-border bg-card hover:bg-muted text-foreground/80 hover:text-[#0A66C2] transition-colors"
        aria-label="Share on LinkedIn"
        title="Share on LinkedIn"
      >
        <Linkedin className="w-4 h-4" />
      </button>
      <button
        onClick={shareOnFacebook}
        className="p-2 rounded-full border border-border bg-card hover:bg-muted text-foreground/80 hover:text-[#1877F2] transition-colors"
        aria-label="Share on Facebook"
        title="Share on Facebook"
      >
        <Facebook className="w-4 h-4" />
      </button>
      <button
        onClick={copyToClipboard}
        className="p-2 rounded-full border border-border bg-card hover:bg-muted text-foreground/80 hover:text-accent transition-colors"
        aria-label="Copy article link"
        title="Copy article link"
      >
        <LinkIcon className="w-4 h-4" />
      </button>
    </div>
  );
}
