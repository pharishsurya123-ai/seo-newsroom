"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Globe, Search, Sparkles, FileText, ArrowRight, CheckCircle2 } from "lucide-react";

export function SiteAuditBannerStrip() {
  const router = useRouter();
  const [domainInput, setDomainInput] = useState("");

  const handleQuickLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    let target = domainInput.trim();
    if (!target) {
      router.push("/audit");
      return;
    }
    if (!target.startsWith("http://") && !target.startsWith("https://")) {
      target = "https://" + target;
    }
    router.push(`/audit?url=${encodeURIComponent(target)}`);
  };

  return (
    <section className="py-8 bg-slate-50 dark:bg-slate-950 border-b border-border print:hidden">
      <div className="container mx-auto px-4">
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-72 h-72 bg-red-600/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-3 py-1 rounded-full bg-red-600 text-white text-xs font-bold uppercase tracking-wide shadow-sm">
                  Free Online Tool • No Signup
                </span>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  10-Pillar Technical &amp; AI Search SEO Checker
                </span>
              </div>

              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight leading-tight">
                Free Website SEO Audit &amp; Score Checker (PDF Report)
              </h2>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-600 dark:text-slate-300 pt-1 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  Free SEO Score &amp; Meta Audit
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-red-500" />
                  Core Web Vitals &amp; AI Crawler Check
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-blue-600" />
                  Free PDF &amp; Word Export
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <form onSubmit={handleQuickLaunch} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Globe className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={domainInput}
                    onChange={(e) => setDomainInput(e.target.value)}
                    placeholder="Enter any website URL (e.g. yoursite.com)..."
                    className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-red-600/20 focus:border-red-600 transition-all"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-display font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2 shrink-0"
                >
                  <Search className="w-4 h-4" />
                  <span>Audit Free</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
