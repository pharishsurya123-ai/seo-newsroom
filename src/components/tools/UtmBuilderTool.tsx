"use client";

import React, { useState } from "react";
import { Copy, Link2, Check } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

export function UtmBuilderTool() {
  const { success } = useToast();
  const [baseUrl, setBaseUrl] = useState("https://seonewsroom.in/news/march-2026-core-update");
  const [source, setSource] = useState("newsletter");
  const [medium, setMedium] = useState("email");
  const [campaign, setCampaign] = useState("daily_dispatch_mar14");
  const [term, setTerm] = useState("");
  const [content, setContent] = useState("hero_cta");

  const buildUrl = () => {
    try {
      if (!baseUrl.trim()) return "";
      const parsed = new URL(baseUrl.startsWith("http") ? baseUrl : `https://${baseUrl}`);
      if (source.trim()) parsed.searchParams.set("utm_source", source.trim());
      if (medium.trim()) parsed.searchParams.set("utm_medium", medium.trim());
      if (campaign.trim()) parsed.searchParams.set("utm_campaign", campaign.trim());
      if (term.trim()) parsed.searchParams.set("utm_term", term.trim());
      if (content.trim()) parsed.searchParams.set("utm_content", content.trim());
      return parsed.toString();
    } catch {
      return baseUrl;
    }
  };

  const fullUrl = buildUrl();

  const handleCopy = () => {
    if (!fullUrl) return;
    navigator.clipboard.writeText(fullUrl);
    success("Campaign URL copied to clipboard!");
  };

  return (
    <div className="space-y-8">
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <h2 className="font-serif font-black text-2xl text-foreground">
            Campaign UTM Parameter Generator
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Build clean, Google Analytics 4 (GA4) compliant campaign tracking URLs for newsletters, social, and PPC.
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              Website URL *
            </label>
            <input
              type="text"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://yourwebsite.com/page"
              required
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm font-mono text-xs focus:outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Campaign Source (utm_source) *
              </label>
              <input
                type="text"
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="google, newsletter, linkedin"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Campaign Medium (utm_medium) *
              </label>
              <input
                type="text"
                value={medium}
                onChange={(e) => setMedium(e.target.value)}
                placeholder="cpc, email, social, referral"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Campaign Name (utm_campaign) *
              </label>
              <input
                type="text"
                value={campaign}
                onChange={(e) => setCampaign(e.target.value)}
                placeholder="spring_sale, update_breakdown"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Campaign Content (utm_content)
              </label>
              <input
                type="text"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="header_link, footer_banner"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">
              Campaign Term (utm_term) - Keyword
            </label>
            <input
              type="text"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              placeholder="e.g. technical+seo+audit"
              className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
            />
          </div>
        </div>

        {/* Output */}
        <div className="pt-4 border-t border-border space-y-2">
          <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Generated Campaign URL
          </label>
          <div className="flex items-center gap-2">
            <div className="flex-1 p-3.5 rounded-xl border border-border bg-muted/40 font-mono text-xs text-foreground break-all select-all">
              {fullUrl || "(Enter valid website URL)"}
            </div>
            <button
              onClick={handleCopy}
              className="px-5 py-3.5 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-sm transition-colors shadow flex items-center gap-2 shrink-0"
            >
              <Copy className="w-4 h-4" />
              <span>Copy</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
