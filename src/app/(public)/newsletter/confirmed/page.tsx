"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { CheckCircle2, ArrowRight, MailCheck, Wrench, Newspaper } from "lucide-react";

export default function NewsletterConfirmedPage() {
  useEffect(() => {
    // Fire confetti celebration on mount
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // ignore
    }
  }, []);

  return (
    <div className="py-20">
      <div className="container mx-auto px-4 max-w-2xl text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
          <MailCheck className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <h1 className="font-serif font-black text-3xl sm:text-4xl text-foreground tracking-tight">
            Subscription Confirmed!
          </h1>
          <p className="text-base text-muted-foreground leading-relaxed">
            Welcome to the <strong>SEO Newsroom Daily Algorithm Dispatch</strong>. You will now receive our forensic SERP volatility analyses, Google core update breakdowns, and technical audit guides directly in your inbox.
          </p>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-accent text-white font-semibold text-sm hover:bg-accent-hover transition-colors shadow flex items-center justify-center gap-2"
          >
            <Newspaper className="w-4 h-4" />
            <span>Return to Headlines</span>
          </Link>
          <Link
            href="/tools"
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-border bg-card text-foreground font-semibold text-sm hover:bg-muted transition-colors flex items-center justify-center gap-2"
          >
            <Wrench className="w-4 h-4 text-accent" />
            <span>Try Free SEO Tools</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
