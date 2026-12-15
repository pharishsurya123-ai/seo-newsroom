"use client";

import { useEffect, useRef } from "react";

export function ArticleViewTracker({ postId, path }: { postId: string; path: string }) {
  const trackedRef = useRef(false);

  useEffect(() => {
    if (trackedRef.current) return;
    trackedRef.current = true;

    try {
      fetch("/api/track-view", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId,
          path,
          referrer: typeof document !== "undefined" ? document.referrer : "",
        }),
      }).catch(() => {});
    } catch {
      // ignore
    }
  }, [postId, path]);

  return null;
}
