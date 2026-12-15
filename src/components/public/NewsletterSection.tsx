"use client";

import React, { useState } from "react";
import { Mail, ShieldCheck, ArrowRight, CheckCircle2 } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const { success, error } = useToast();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@") || submitting) {
      error("Please enter a valid work email address.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: "homepage-memo" }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Subscription failed");
      }
      setIsSubscribed(true);
      setEmail("");
      success("Subscribed to the Algorithm Morning Memo!");
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Failed to subscribe. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-14 bg-slate-900 text-white border-b border-slate-800 font-sans">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto rounded-3xl bg-slate-950 border border-slate-800 p-8 sm:p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <span className="px-3 py-1 rounded-full bg-red-600 text-white text-xs font-bold uppercase tracking-wide">
                  Algorithm Morning Memo
                </span>
                <span className="text-xs font-medium text-slate-400">06:00 UTC Daily Dispatch</span>
              </div>

              <h3 className="font-serif font-black text-2xl sm:text-3xl lg:text-4xl text-white leading-tight">
                Stay Ahead of Every Algorithm Shift Before It Hits Your SERPs.
              </h3>

              <p className="text-slate-300 text-sm sm:text-base mt-2.5 leading-relaxed max-w-xl">
                Join 45,000+ Search Directors, Technical SEOs, and Algorithm Engineers receiving our daily forensic briefing on core updates, AI citations, and crawl volatility.
              </p>
            </div>

            <div className="lg:col-span-5">
              {isSubscribed ? (
                <div className="p-6 rounded-2xl bg-slate-900 border border-emerald-500/40 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                  <h4 className="font-bold text-white text-lg">You&apos;re on the Wire!</h4>
                  <p className="text-sm text-slate-300">
                    Tomorrow morning at 06:00 UTC, your first Algorithm Morning Memo will arrive in your inbox.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="space-y-3">
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your work email..."
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-red-500 transition-colors"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-display font-bold text-sm transition-all shrink-0 shadow-md flex items-center justify-center gap-1.5"
                    >
                      <span>Subscribe</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-red-400" />
                      Zero spam. Unsubscribe anytime.
                    </span>
                    <span>100% Free Intelligence</span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
