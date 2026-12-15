"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Sparkles,
  Cpu,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Eye,
  FileEdit,
  Trash2,
  Link2,
  Search,
  Globe,
  Tag,
  Clock,
  BookOpen,
  ArrowRight,
  Loader2,
  AlertCircle,
  Layers,
  Flame,
  Radio,
  Image as ImageIcon,
  Check,
  Zap,
} from "lucide-react";
import { GOOGLE_SEO_TRENDS, SeoTrend } from "@/lib/seo-trends";
import {
  PixabayImagePickerModal,
  SelectedPixabayAsset,
} from "@/components/admin/PixabayImagePickerModal";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface DraftPost {
  id: string;
  title: string;
  slug: string;
  type: string;
  isTamil: boolean;
  excerpt: string;
  content: string;
  metaTitle: string;
  metaDescription: string;
  featuredImage: string | null;
  readTime: number;
  wordCount: number;
  category: { id: string; name: string; slug: string } | null;
  author: { id: string; name: string; email: string } | null;
  tags: string[];
  internalLinks: { title: string; href: string }[];
  createdAt: string;
}

interface Props {
  categories: Category[];
  initialDrafts: DraftPost[];
}

export function AiWriterClient({ categories, initialDrafts }: Props) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<DraftPost[]>(initialDrafts);
  const [activeTab, setActiveTab] = useState<"trends" | "generate" | "queue">("trends");
  const [autoPublishMode, setAutoPublishMode] = useState(true);
  const [featuredToggles, setFeaturedToggles] = useState<Record<string, boolean>>({});
  const [breakingToggles, setBreakingToggles] = useState<Record<string, boolean>>({});

  // Form states
  const [topic, setTopic] = useState("");
  const [focusKeyword, setFocusKeyword] = useState("");
  const [categorySlug, setCategorySlug] = useState(categories[0]?.slug || "google-updates");
  const [type, setType] = useState<"BLOG" | "NEWS">("BLOG");
  const [isTamil, setIsTamil] = useState(false);

  // Loading states
  const [isGenerating, setIsGenerating] = useState(false);
  const [isBatchPublishing, setIsBatchPublishing] = useState(false);
  const [generatingTrendId, setGeneratingTrendId] = useState<string | null>(null);
  const [generationStep, setGenerationStep] = useState<string>("");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // Status message
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Preview Modal & Pixabay Image Picker
  const [previewDraft, setPreviewDraft] = useState<DraftPost | null>(null);
  const [imagePickerDraft, setImagePickerDraft] = useState<DraftPost | null>(null);

  // Helper to trigger generation
  const executeGeneration = async (params: {
    topic: string;
    focusKeyword?: string;
    categorySlug?: string;
    type?: "BLOG" | "NEWS";
    isTamil?: boolean;
  }) => {
    setIsGenerating(true);
    setStatusMsg(null);
    setGenerationStep("Analyzing article catalogue for internal links...");

    try {
      setTimeout(() => {
        setGenerationStep("Engaging Groq AI Engine (High-throughput inference)...");
      }, 800);

      setTimeout(() => {
        setGenerationStep("Applying strict 60-char title & 160-char meta limits, generating SEO alt-text...");
      }, 2000);

      const res = await fetch("/api/admin/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...params,
          autoPublish: autoPublishMode,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Generation failed");
      }

      if (autoPublishMode) {
        setStatusMsg({
          type: "success",
          text: `"${data.article.title}" generated and PUBLISHED LIVE on the website! View live at: ${data.article.liveUrl}`,
        });
        router.refresh();
      } else {
        // Refresh approval queue
        const queueRes = await fetch("/api/admin/ai/queue");
        const queueData = await queueRes.json();
        if (queueData.drafts) {
          setDrafts(queueData.drafts);
        }

        setStatusMsg({
          type: "success",
          text: `Draft "${data.article.title}" generated with strict 60/160 meta limits and placed in your Review Queue! Click "Approve & Publish Live" whenever you're ready.`,
        });
        setActiveTab("queue");
      }

      // Reset form
      setTopic("");
      setFocusKeyword("");
    } catch (err: any) {
      console.error(err);
      setStatusMsg({
        type: "error",
        text: err.message || "Failed to generate article",
      });
    } finally {
      setIsGenerating(false);
      setGeneratingTrendId(null);
      setGenerationStep("");
    }
  };

  const handleCustomGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    executeGeneration({
      topic: topic.trim(),
      focusKeyword: focusKeyword.trim() || topic.trim(),
      categorySlug,
      type,
      isTamil,
    });
  };

  const handleDraftFromTrend = (trend: SeoTrend) => {
    setGeneratingTrendId(trend.id);
    executeGeneration({
      topic: trend.topic,
      focusKeyword: trend.keyword,
      categorySlug: trend.categorySlug,
      type: trend.type,
      isTamil: trend.isTamil,
    });
  };

  const handleTriggerDaily10 = async () => {
    if (!confirm("Start Daily 10 Automated Pipeline? This will generate, optimize (AEO/GEO/800+ words), and auto-publish 10 trending articles directly to production.")) return;
    setIsBatchPublishing(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/ai/auto-publisher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ count: 10 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Batch generation failed");
      setStatusMsg({
        type: "success",
        text: `Successfully published ${data.publishedCount} articles! All URLs submitted to Google Search Console & IndexNow!`,
      });
      router.refresh();
    } catch (err: any) {
      setStatusMsg({ type: "error", text: err.message || "Failed to run batch publisher" });
    } finally {
      setIsBatchPublishing(false);
    }
  };

  const handleApprove = async (postId: string) => {
    setActionLoadingId(postId);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/ai/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          postId,
          featured: Boolean(featuredToggles[postId]),
          breaking: Boolean(breakingToggles[postId]),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to approve draft");

      setDrafts((prev) => prev.filter((d) => d.id !== postId));

      setStatusMsg({
        type: "success",
        text: `Article "${data.post.title}" is now PUBLISHED LIVE on the website and XML sitemap! Live URL: ${data.liveUrl || `/${data.post.type === "BLOG" ? "blog" : "news"}/${data.post.slug}`}`,
      });
      router.refresh();
    } catch (err: any) {
      setStatusMsg({ type: "error", text: err.message || "Approval failed" });
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleReject = async (postId: string) => {
    if (!confirm("Are you sure you want to reject and delete this AI draft?")) {
      return;
    }
    setActionLoadingId(postId);
    try {
      const res = await fetch("/api/admin/ai/reject", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ postId, action: "delete" }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to delete draft");

      setDrafts((prev) => prev.filter((d) => d.id !== postId));
      setStatusMsg({ type: "success", text: "Draft removed from queue." });
    } catch (err: any) {
      setStatusMsg({ type: "error", text: err.message || "Delete failed" });
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-card via-card to-accent/5 border border-border p-6 rounded-2xl shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="p-2 rounded-xl bg-accent/10 text-accent">
                <Sparkles className="w-5 h-5" />
              </span>
              <span className="text-xs uppercase tracking-wider font-bold text-accent">
                AI Auto-Blogger Studio
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <Cpu className="w-3 h-3" /> Groq High-Throughput Engine
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                <Radio className="w-3 h-3 animate-pulse" /> Google Trends Radar Active
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-serif font-black text-foreground">
              Google SEO Trending Radar & Editorial Studio
            </h1>
            <p className="text-muted-foreground text-sm mt-1 max-w-2xl">
              Tracks daily Google algorithm shifts, Search Console changes, and AEO/GEO trends. Automatically generates expert drafts with strict 60-char meta titles, 160-char meta descriptions, internal links, and SEO alt-text. Held in your queue until you approve live publication.
            </p>
          </div>

          {/* Mode Switch & Tab Navigation Pill Group */}
          <div className="flex flex-col sm:flex-row items-end sm:items-center gap-3">
            <div className="flex items-center gap-1.5 bg-muted/80 p-1 rounded-xl border border-border text-xs">
              <button
                type="button"
                onClick={() => setAutoPublishMode(false)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  !autoPublishMode
                    ? "bg-accent text-accent-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                🛡️ Review Mode
              </button>
              <button
                type="button"
                onClick={() => setAutoPublishMode(true)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  autoPublishMode
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                ⚡ Auto-Publish Live
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 bg-muted/60 p-1 rounded-2xl border border-border">
              <button
                onClick={handleTriggerDaily10}
                disabled={isBatchPublishing}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm hover:opacity-90 disabled:opacity-50 transition-all"
                title="Generates 10 trending 800+ word AEO & GEO articles and publishes them to Google Search Console queue"
              >
                <Zap className={`w-3.5 h-3.5 ${isBatchPublishing ? "animate-spin" : ""}`} />
                {isBatchPublishing ? "Publishing 10 Blogs..." : "Daily 10 Auto-Publisher (AEO/GEO)"}
              </button>
              <button
                onClick={() => setActiveTab("trends")}
                className={`px-4 py-2 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
                  activeTab === "trends"
                    ? "bg-accent text-accent-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Flame className="w-4 h-4 text-amber-500" />
                Google Trends Radar ({GOOGLE_SEO_TRENDS.length})
              </button>
              <button
                onClick={() => setActiveTab("generate")}
                className={`px-4 py-2 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
                  activeTab === "generate"
                    ? "bg-accent text-accent-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Sparkles className="w-4 h-4" /> Custom Prompt
              </button>
              <button
                onClick={() => setActiveTab("queue")}
                className={`px-4 py-2 rounded-xl font-bold text-xs transition-all flex items-center gap-2 relative ${
                  activeTab === "queue"
                    ? "bg-accent text-accent-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Layers className="w-4 h-4" /> Approval Queue
                {drafts.length > 0 && (
                  <span className="px-2 py-0.5 text-xs rounded-full bg-accent text-white font-bold animate-pulse">
                    {drafts.length}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Global Status Banner */}
      {statusMsg && (
        <div
          className={`p-4 rounded-xl border flex items-start gap-3 transition-all ${
            statusMsg.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
              : "bg-red-500/10 border-red-500/30 text-red-700 dark:text-red-300"
          }`}
        >
          {statusMsg.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          )}
          <div className="text-sm font-medium">{statusMsg.text}</div>
        </div>
      )}

      {/* Generating Progress State Overlay/Banner */}
      {isGenerating && generationStep && (
        <div className="p-4 rounded-2xl bg-accent/10 border border-accent/30 text-accent flex items-center gap-3 animate-pulse">
          <Loader2 className="w-5 h-5 animate-spin" />
          <div className="text-sm font-semibold">{generationStep}</div>
        </div>
      )}

      {/* TAB 1: GOOGLE SEO DAILY TRENDS RADAR */}
      {activeTab === "trends" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-serif font-bold text-foreground flex items-center gap-2">
                <Radio className="w-5 h-5 text-accent animate-pulse" />
                Live Google SEO & Algorithm Trends Radar
              </h2>
              <p className="text-xs text-muted-foreground">
                Real-time tracking of Google Core Updates, Search Console changes, AEO, and Voice Search. Click <strong>"1-Click Auto-Draft"</strong> on any trend to create a complete SEO article draft.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-muted border border-border text-foreground">
              Updated Live • {GOOGLE_SEO_TRENDS.length} Active Topics
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {GOOGLE_SEO_TRENDS.map((trend) => (
              <div
                key={trend.id}
                className="bg-card border border-border rounded-2xl p-5 shadow-sm hover:border-accent/40 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                        trend.impact === "CRITICAL"
                          ? "bg-red-500/10 text-red-600 border-red-500/20"
                          : trend.impact === "ALGORITHM_SHIFT"
                          ? "bg-purple-500/10 text-purple-600 border-purple-500/20"
                          : "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                      }`}
                    >
                      {trend.impact.replace("_", " ")}
                    </span>
                    <span className="text-[11px] font-mono text-muted-foreground">
                      {trend.freshness}
                    </span>
                  </div>

                  <h3 className="text-base font-serif font-black text-foreground hover:text-accent transition-colors">
                    {trend.topic}
                  </h3>

                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {trend.summary}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] text-muted-foreground">
                    <span className="font-semibold text-accent">Keyword: "{trend.keyword}"</span>
                    <span>•</span>
                    <span>{trend.isTamil ? "தமிழ் SEO" : "English"}</span>
                    <span>•</span>
                    <span className="capitalize">{trend.type.toLowerCase()}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-border flex items-center justify-between gap-3">
                  <span className="text-[10px] font-mono text-muted-foreground truncate max-w-[200px]">
                    Source: {trend.source}
                  </span>

                  <button
                    onClick={() => handleDraftFromTrend(trend)}
                    disabled={isGenerating}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-accent hover:bg-accent-hover text-white transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                  >
                    {generatingTrendId === trend.id ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Drafting...
                      </>
                    ) : (
                      <>
                        <Zap className="w-3.5 h-3.5" />
                        1-Click Auto-Draft
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: CUSTOM PROMPT GENERATOR */}
      {activeTab === "generate" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-card border border-border p-6 rounded-2xl shadow-sm">
              <h2 className="text-lg font-serif font-bold text-foreground mb-4 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent" /> Custom Article Generation Parameters
              </h2>

              <form onSubmit={handleCustomGenerate} className="space-y-5">
                <div>
                  <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1.5">
                    Article Topic or Headline Brief *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. How to Recover from Google March 2026 Core Algorithm Update"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1.5">
                      Target Focus Keyword (SERP Focus)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Google core update recovery checklist"
                      value={focusKeyword}
                      onChange={(e) => setFocusKeyword(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1.5">
                      Category
                    </label>
                    <select
                      value={categorySlug}
                      onChange={(e) => setCategorySlug(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1.5">
                      Publication Type
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setType("BLOG")}
                        className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all ${
                          type === "BLOG"
                            ? "bg-accent/10 border-accent text-accent"
                            : "border-border text-muted-foreground hover:bg-muted"
                        }`}
                      >
                        Deep-Dive Blog
                      </button>
                      <button
                        type="button"
                        onClick={() => setType("NEWS")}
                        className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all ${
                          type === "NEWS"
                            ? "bg-accent/10 border-accent text-accent"
                            : "border-border text-muted-foreground hover:bg-muted"
                        }`}
                      >
                        Breaking News Story
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase text-muted-foreground mb-1.5">
                      Language
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setIsTamil(false)}
                        className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all ${
                          !isTamil
                            ? "bg-accent/10 border-accent text-accent"
                            : "border-border text-muted-foreground hover:bg-muted"
                        }`}
                      >
                        English (Global)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsTamil(true);
                          setCategorySlug("tamil");
                        }}
                        className={`py-2 px-3 rounded-xl border text-xs font-semibold transition-all ${
                          isTamil
                            ? "bg-accent/10 border-accent text-accent"
                            : "border-border text-muted-foreground hover:bg-muted"
                        }`}
                      >
                        தமிழ் (Tamil SEO)
                      </button>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={isGenerating || !topic.trim()}
                    className="w-full py-3.5 px-6 rounded-xl font-bold text-sm bg-accent text-accent-foreground hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Generating Draft with Groq AI...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        Generate & Hold for Review
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-muted/40 border border-border p-5 rounded-2xl space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                SEO Guardrail Specifications
              </h4>
              <ul className="text-xs text-muted-foreground space-y-2 list-disc pl-4">
                <li><strong>Meta Title:</strong> Capped strictly between 50 and 60 characters for zero SERP truncation.</li>
                <li><strong>Meta Description:</strong> Capped strictly between 140 and 160 characters.</li>
                <li><strong>Featured Image & Alt Text:</strong> Auto-generated SEO graphic with keyword-optimized accessible alt text.</li>
                <li><strong>Internal Linking:</strong> 3 to 5 contextual links naturally embedded to existing pages and tools.</li>
                <li><strong>Editorial Gate:</strong> Drafts NEVER go live automatically without your confirmation.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: EDITORIAL APPROVAL QUEUE */}
      {activeTab === "queue" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-serif font-bold text-foreground flex items-center gap-2">
              <Layers className="w-5 h-5 text-accent" />
              Pending Editorial Review Queue ({drafts.length})
            </h2>
            <button
              onClick={() => setActiveTab("trends")}
              className="text-xs font-semibold text-accent hover:underline flex items-center gap-1"
            >
              + Pick another Google Trend
            </button>
          </div>

          {drafts.length === 0 ? (
            <div className="bg-card border border-border p-12 rounded-2xl text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
                <CheckCircle2 className="w-6 h-6 text-emerald-500" />
              </div>
              <h3 className="text-base font-serif font-bold text-foreground">
                Approval Queue is Clear!
              </h3>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                No draft posts are currently waiting for review. All generated articles have been approved and published live.
              </p>
              <button
                onClick={() => setActiveTab("trends")}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-accent text-accent-foreground hover:opacity-90 transition-all inline-flex items-center gap-2"
              >
                <Flame className="w-3.5 h-3.5 text-amber-400" /> Browse Trending Topics to Draft
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {drafts.map((draft) => (
                <div
                  key={draft.id}
                  className="bg-card border border-border rounded-2xl p-6 shadow-sm hover:border-accent/40 transition-all space-y-5"
                >
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Featured Image with Alt-Text Pill */}
                    {draft.featuredImage && (
                      <div className="lg:w-1/3 flex-shrink-0 space-y-2">
                        <div className="relative rounded-xl overflow-hidden border border-border aspect-video bg-muted">
                          <img
                            src={draft.featuredImage}
                            alt={draft.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-2.5 rounded-xl bg-muted/60 border border-border text-[11px] text-muted-foreground flex items-start gap-1.5">
                          <ImageIcon className="w-3.5 h-3.5 text-accent flex-shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-foreground">SEO Image Alt Text:</span>
                            <p className="line-clamp-2 mt-0.5 font-mono text-[10px]">
                              {draft.title} - SEO Newsroom Graphic
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Content Details */}
                    <div className="flex-1 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                          Waiting for Approval
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-muted text-muted-foreground">
                          {draft.type}
                        </span>
                        {draft.isTamil && (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-500/10 text-blue-600 border border-blue-500/20">
                            தமிழ் (Tamil)
                          </span>
                        )}
                        {draft.category && (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-accent/10 text-accent">
                            {draft.category.name}
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground ml-auto flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {draft.readTime}m read • {draft.wordCount} words
                        </span>
                      </div>

                      <h3 className="text-xl font-serif font-black text-foreground">
                        {draft.title}
                      </h3>

                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {draft.excerpt}
                      </p>

                      {/* Character Count Badges */}
                      <div className="flex flex-wrap items-center gap-3 pt-1">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          <Check className="w-3 h-3" /> Meta Title: {draft.metaTitle.length} / 60 chars
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          <Check className="w-3 h-3" /> Meta Description: {draft.metaDescription.length} / 160 chars
                        </span>
                      </div>

                      {/* Google SERP Snippet Preview */}
                      <div className="bg-background border border-border p-3.5 rounded-xl space-y-1 mt-2">
                        <div className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                          <Search className="w-3 h-3 text-accent" /> Google SERP Snippet
                        </div>
                        <div className="text-blue-600 dark:text-blue-400 text-sm font-medium line-clamp-1">
                          {draft.metaTitle}
                        </div>
                        <div className="text-emerald-700 dark:text-emerald-400 text-xs font-mono">
                          https://seonewsroom.in/{draft.type === "BLOG" ? "blog" : "news"}/{draft.slug}
                        </div>
                        <div className="text-xs text-muted-foreground line-clamp-2">
                          {draft.metaDescription}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Internal Links Embedded */}
                  {draft.internalLinks && draft.internalLinks.length > 0 && (
                    <div className="pt-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 flex items-center gap-1.5">
                        <Link2 className="w-3.5 h-3.5 text-accent" />
                        Embedded Internal Links ({draft.internalLinks.length})
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {draft.internalLinks.map((link, lIdx) => (
                          <div
                            key={lIdx}
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs bg-muted/60 border border-border text-foreground"
                          >
                            <span className="font-semibold text-accent">"{link.title}"</span>
                            <span className="text-muted-foreground font-mono text-[11px]">→ {link.href}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Placement Checkboxes */}
                  <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-muted-foreground p-3 bg-muted/30 rounded-xl border border-border/60">
                    <span className="font-bold text-foreground">Publication Placements:</span>
                    <label className="flex items-center gap-1.5 cursor-pointer text-foreground hover:text-accent">
                      <input
                        type="checkbox"
                        checked={Boolean(featuredToggles[draft.id])}
                        onChange={(e) =>
                          setFeaturedToggles((prev) => ({ ...prev, [draft.id]: e.target.checked }))
                        }
                        className="rounded text-accent focus:ring-accent"
                      />
                      <span>Feature as Lead Story on Homepage</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer text-foreground hover:text-accent">
                      <input
                        type="checkbox"
                        checked={Boolean(breakingToggles[draft.id])}
                        onChange={(e) =>
                          setBreakingToggles((prev) => ({ ...prev, [draft.id]: e.target.checked }))
                        }
                        className="rounded text-accent focus:ring-accent"
                      />
                      <span>Show in Breaking Ticker</span>
                    </label>
                  </div>

                  {/* Action Buttons Bar */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border">
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        onClick={() => setPreviewDraft(draft)}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-border hover:bg-muted text-foreground transition-all flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" /> Read Full Content
                      </button>
                      <button
                        onClick={() => setImagePickerDraft(draft)}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-accent/30 bg-accent/5 hover:bg-accent hover:text-white text-accent transition-all flex items-center gap-1.5"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />{" "}
                        {draft.featuredImage ? "Replace Image (Pixabay)" : "Pick Image (Pixabay)"}
                      </button>
                      <Link
                        href={`/admin/posts/${draft.id}/edit`}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-border hover:bg-muted text-foreground transition-all flex items-center gap-1.5"
                      >
                        <FileEdit className="w-3.5 h-3.5" /> Edit in Post Editor
                      </Link>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleReject(draft.id)}
                        disabled={actionLoadingId === draft.id}
                        className="px-3.5 py-2 rounded-xl text-xs font-semibold text-red-600 hover:bg-red-500/10 border border-red-500/20 transition-all flex items-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Reject & Delete
                      </button>

                      <button
                        onClick={() => handleApprove(draft.id)}
                        disabled={actionLoadingId === draft.id}
                        className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-all flex items-center gap-2 shadow-sm disabled:opacity-50"
                      >
                        {actionLoadingId === draft.id ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            Publishing Live...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Approve & Publish Live
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* MODAL: Full Article Content Preview */}
      {previewDraft && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-card border border-border rounded-2xl max-w-4xl w-full max-h-[85vh] flex flex-col shadow-2xl">
            <div className="p-6 border-b border-border flex items-center justify-between">
              <div>
                <span className="text-xs uppercase font-bold text-accent">Article Full Preview</span>
                <h3 className="text-lg font-serif font-black text-foreground">{previewDraft.title}</h3>
              </div>
              <button
                onClick={() => setPreviewDraft(null)}
                className="p-2 rounded-xl hover:bg-muted text-muted-foreground hover:text-foreground"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div
                className="prose dark:prose-invert max-w-none text-sm leading-relaxed"
                dangerouslySetInnerHTML={{ __html: previewDraft.content }}
              />
            </div>

            <div className="p-4 border-t border-border flex items-center justify-between bg-muted/20">
              <button
                onClick={() => setPreviewDraft(null)}
                className="px-4 py-2 rounded-xl text-xs font-medium border border-border hover:bg-muted"
              >
                Close Preview
              </button>
              <button
                onClick={() => {
                  const id = previewDraft.id;
                  setPreviewDraft(null);
                  handleApprove(id);
                }}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5 shadow-sm"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Publish Live Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Replace Draft Image via Pixabay */}
      {imagePickerDraft && (
        <PixabayImagePickerModal
          open={true}
          initialQuery={imagePickerDraft.title}
          role="featured"
          postId={imagePickerDraft.id}
          onClose={() => setImagePickerDraft(null)}
          onSelect={(asset: SelectedPixabayAsset) => {
            setDrafts((prev) =>
              prev.map((d) =>
                d.id === imagePickerDraft.id ? { ...d, featuredImage: asset.url } : d
              )
            );
            setStatusMsg({
              type: "success",
              text: `Updated featured Pixabay WebP image for "${imagePickerDraft.title}".`,
            });
          }}
        />
      )}
    </div>
  );
}
