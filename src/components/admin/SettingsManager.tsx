"use client";

import React, { useState } from "react";
import { Settings, Save, Palette, Globe, Shield, AlertTriangle, Loader2, Mail, CheckCircle2, ExternalLink } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

interface SettingsMap {
  [key: string]: string;
}

export function SettingsManager({ initialSettings }: { initialSettings: SettingsMap }) {
  const { success, error } = useToast();
  const [siteName, setSiteName] = useState(initialSettings.site_name || "SEO Newsroom");
  const [tagline, setTagline] = useState(
    initialSettings.site_tagline || "The Definitive Journal for Search Engine Optimization & AI Discovery"
  );
  const [ticker, setTicker] = useState(
    initialSettings.breaking_ticker || "Google March 2026 Core Update in Active Rollout"
  );
  const [accentColor, setAccentColor] = useState(initialSettings.accent_color || "#C8102E");
  const [twitter, setTwitter] = useState(initialSettings.social_twitter || "https://twitter.com/seonewsroom");
  const [linkedin, setLinkedin] = useState(initialSettings.social_linkedin || "https://linkedin.com/company/seonewsroom");
  const [github, setGithub] = useState(initialSettings.social_github || "https://github.com/seonewsroom");
  const [metaTitle, setMetaTitle] = useState(initialSettings.meta_title_default || "SEO Newsroom");
  const [metaDesc, setMetaDesc] = useState(initialSettings.meta_description_default || "");
  const [maintenanceMode, setMaintenanceMode] = useState(initialSettings.maintenance_mode === "true");
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          site_name: siteName,
          site_tagline: tagline,
          breaking_ticker: ticker,
          accent_color: accentColor,
          social_twitter: twitter,
          social_linkedin: linkedin,
          social_github: github,
          meta_title_default: metaTitle,
          meta_description_default: metaDesc,
          maintenance_mode: String(maintenanceMode),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      success("Global settings saved successfully!");
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Failed to update settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Brand Identity */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="font-serif font-bold text-base text-foreground pb-2 border-b border-border flex items-center gap-2">
          <Globe className="w-4 h-4 text-accent" />
          <span>Brand Identity & Masthead</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Publication Name</label>
            <input
              type="text"
              value={siteName}
              onChange={(e) => setSiteName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Tagline</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-foreground mb-1">
            Breaking Marquee Ticker Strings (Separated by |)
          </label>
          <textarea
            rows={2}
            value={ticker}
            onChange={(e) => setTicker(e.target.value)}
            className="w-full p-2.5 rounded-xl border border-border bg-background text-xs"
          />
        </div>
      </div>

      {/* Theme Accent Color */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="font-serif font-bold text-base text-foreground pb-2 border-b border-border flex items-center gap-2">
          <Palette className="w-4 h-4 text-accent" />
          <span>Theme Accent Color</span>
        </h3>

        <div className="flex items-center gap-4">
          <input
            type="color"
            value={accentColor}
            onChange={(e) => setAccentColor(e.target.value)}
            className="w-10 h-10 rounded border border-border cursor-pointer"
          />
          <div className="text-xs">
            <span className="font-mono font-bold text-foreground">{accentColor}</span>
            <p className="text-muted-foreground mt-0.5">
              Defines primary newsroom accent highlights, links, and badge accents.
            </p>
          </div>
        </div>
      </div>

      {/* Social Profiles */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="font-serif font-bold text-base text-foreground pb-2 border-b border-border">
          Social Networks & Syndication
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">Twitter / X Handle</label>
            <input
              type="text"
              value={twitter}
              onChange={(e) => setTwitter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">LinkedIn Page</label>
            <input
              type="text"
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-foreground mb-1">GitHub Repository</label>
            <input
              type="text"
              value={github}
              onChange={(e) => setGithub(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs font-mono"
            />
          </div>
        </div>
      </div>

      {/* Gmail Inbox & Editorial Notifications */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="font-serif font-bold text-base text-foreground pb-2 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mail className="w-4 h-4 text-accent" />
            <span>Editorial Inbox & Reader Reply Delivery</span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
            <CheckCircle2 className="w-3 h-3" />
            Connected
          </span>
        </h3>

        <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold text-foreground block">Notification Destination Inbox</span>
              <span className="text-xs text-muted-foreground">All blog comments, reader questions, pitches, and subscribers deliver here.</span>
            </div>
            <div className="font-mono text-xs font-bold text-accent bg-accent/10 px-3 py-1.5 rounded-lg border border-accent/20">
              pharishsurya123@gmail.com
            </div>
          </div>

          <div className="pt-2 border-t border-border/60 text-xs text-muted-foreground flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span>Direct 1-click reply configured for both Gmail Web and standard mail clients.</span>
            <a
              href="https://mail.google.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-accent hover:underline"
            >
              <span>Open Gmail Inbox</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-xs transition-colors shadow flex items-center gap-2"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Publication Settings</span>
        </button>
      </div>
    </form>
  );
}
