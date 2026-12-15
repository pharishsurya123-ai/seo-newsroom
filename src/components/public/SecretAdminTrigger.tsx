"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * Secret stealth keyboard shortcut for the website owner.
 * Pressing Ctrl + Shift + A (or Cmd + Shift + A on Mac)
 * instantly navigates to the secret admin login portal with the passkey.
 * Completely invisible in the DOM and public UI.
 */
export function SecretAdminTrigger() {
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === "A" || e.key === "a")) {
        e.preventDefault();
        window.location.href = "/admin";
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  return null;
}
