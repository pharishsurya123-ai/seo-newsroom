"use client";

import React, { useState } from "react";
import Link from "next/link";
import { NewsroomWordmark } from "@/components/public/NewsroomWordmark";
import {
  Rss,
  Twitter,
  Linkedin,
  Github,
  Mail,
  ArrowUp,
  CheckCircle2,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

export function Footer() {
  const { success, error } = useToast();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), source: "footer" }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Subscription failed");
      }

      setSubscribed(true);
      success("Thank you for subscribing! Confirmation and real-time alert dispatched.");
      setEmail("");
      setTimeout(() => setSubscribed(false), 4000);
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Failed to subscribe. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer id="newsletter-signup" className="bg-ink-900 text-ink-100 border-t border-ink-800 mt-8 transition-colors">
      {/* Newsletter Block with Subtle Gradient Mesh */}
      <div className="relative border-b border-ink-800 bg-gradient-to-br from-ink-900 via-ink-800 to-ink-900 py-16 px-4">
        <div className="container mx-auto max-w-4xl text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/20 text-accent text-xs font-semibold uppercase tracking-wider">
            <Mail className="w-3.5 h-3.5" />
            <span>The Daily Algorithm Dispatch</span>
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
            Never Miss a Google Core Shift.
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto text-base text-slate-300">
            Receive our forensic SERP volatility breakdowns, Technical SEO checklists, and Google
            algorithm dispatches right in your inbox.
          </p>

          <form onSubmit={handleSubscribe} className="max-w-md mx-auto flex flex-col sm:flex-row gap-2">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your work email address"
              required
              disabled={submitting || subscribed}
              className="flex-1 px-4 py-3 rounded-lg bg-ink-950/80 border border-ink-700 text-white placeholder:text-slate-400 focus:outline-none focus:border-accent text-sm"
            />
            <button
              type="submit"
              disabled={submitting || subscribed}
              className="bg-accent hover:bg-accent-hover text-white font-semibold px-6 py-3 rounded-lg text-sm transition-all shadow-lg hover:shadow-accent/30 flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Subscribing...</span>
                </>
              ) : subscribed ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Subscribed!</span>
                </>
              ) : (
                <span>Get Dispatch</span>
              )}
            </button>
          </form>
          <p className="text-xs text-slate-400">
            Zero spam. Unsubscribe with one click anytime. Read our{" "}
            <Link href="/privacy" className="underline hover:text-white">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>

      {/* Main Multi-Column Links */}
      <div className="container mx-auto px-4 py-16 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-10">
        {/* Col 1: Brand Info */}
        <div className="col-span-2 space-y-4">
          <Link href="/" className="inline-flex items-center group" aria-label="SEO Newsroom Home">
            <NewsroomWordmark size="footer" />
          </Link>
          <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
            Daily SEO news, live Google algorithm update tracking, free online website SEO audit
            tools, technical SEO checklists, AI Overviews (GEO) guides, and Tamil SEO coverage.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <a
              href="https://twitter.com/seonewsroom"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full bg-ink-800 text-slate-300 hover:text-white hover:bg-accent transition-colors"
              aria-label="Twitter Profile"
            >
              <Twitter className="w-4 h-4" />
            </a>
            <a
              href="https://linkedin.com/company/seonewsroom"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full bg-ink-800 text-slate-300 hover:text-white hover:bg-accent transition-colors"
              aria-label="LinkedIn Profile"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href="https://github.com/seonewsroom"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-full bg-ink-800 text-slate-300 hover:text-white hover:bg-accent transition-colors"
              aria-label="GitHub Repository"
            >
              <Github className="w-4 h-4" />
            </a>
            <Link
              href="/feed.xml"
              className="p-2 rounded-full bg-ink-800 text-amber-400 hover:text-white hover:bg-amber-600 transition-colors"
              aria-label="RSS Feed"
            >
              <Rss className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Col 2: Editorial Categories */}
        <div className="space-y-3">
          <h3 className="font-semibold text-xs tracking-wider uppercase text-slate-200">Editorial</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>
              <Link href="/news" className="hover:text-white transition-colors">
                All News
              </Link>
            </li>
            <li>
              <Link href="/category/google-updates" className="hover:text-white transition-colors">
                Google Updates
              </Link>
            </li>
            <li>
              <Link href="/category/technical-seo" className="hover:text-white transition-colors">
                Technical SEO
              </Link>
            </li>
            <li>
              <Link href="/category/ai-search" className="hover:text-white transition-colors">
                AI Search & GEO
              </Link>
            </li>
            <li>
              <Link href="/category/content-on-page" className="hover:text-white transition-colors">
                Content & On-Page
              </Link>
            </li>
            <li>
              <Link href="/category/case-studies" className="hover:text-white transition-colors">
                Case Studies
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-white transition-colors">
                Opinion & Blog
              </Link>
            </li>
            <li>
              <Link href="/tamil" className="hover:text-red-400 font-tamil transition-colors">
                தமிழ் பிரிவு (Tamil)
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 3: Free SEO Tools */}
        <div className="space-y-3">
          <h3 className="font-semibold text-xs tracking-wider uppercase text-slate-200">Tools Suite</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>
              <Link href="/tools/seo-checker" className="hover:text-white transition-colors">
                Live SEO Checker
              </Link>
            </li>
            <li>
              <Link href="/tools/schema-generator" className="hover:text-white transition-colors">
                JSON-LD Schema Generator
              </Link>
            </li>
            <li>
              <Link href="/tools/redirect-checker" className="hover:text-white transition-colors">
                Redirect Chain Checker
              </Link>
            </li>
            <li>
              <Link href="/tools/meta-tag-length" className="hover:text-white transition-colors">
                Meta Tag Length
              </Link>
            </li>
            <li>
              <Link href="/tools/serp-preview" className="hover:text-white transition-colors">
                SERP Preview Simulator
              </Link>
            </li>
            <li>
              <Link href="/tools/keyword-density" className="hover:text-white transition-colors">
                Keyword Density
              </Link>
            </li>
            <li>
              <Link href="/tools/slug-generator" className="hover:text-white transition-colors">
                Slug Generator
              </Link>
            </li>
            <li>
              <Link href="/tools/keyword-research" className="hover:text-white transition-colors">
                Keyword Research Tool
              </Link>
            </li>
            <li>
              <Link href="/tools/domain-age-checker" className="hover:text-white transition-colors">
                Domain Age Checker
              </Link>
            </li>
            <li>
              <Link href="/tools/broken-link-checker" className="hover:text-white transition-colors">
                Broken Link Checker
              </Link>
            </li>
            <li>
              <Link href="/tools/robots-txt-validator" className="hover:text-white transition-colors">
                Robots.txt Validator
              </Link>
            </li>
            <li>
              <Link href="/tools/utm-builder" className="hover:text-white transition-colors">
                UTM Campaign Builder
              </Link>
            </li>
            <li>
              <Link href="/updates" className="hover:text-amber-400 font-medium transition-colors">
                Google Update Tracker
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 4: Publication & Legal */}
        <div className="space-y-3">
          <h3 className="font-semibold text-xs tracking-wider uppercase text-slate-200">Publication</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li>
              <Link href="/about" className="hover:text-white transition-colors">
                About the Masthead
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white transition-colors">
                Contact Editorial Desk
              </Link>
            </li>
            <li>
              <Link href="/write-for-us" className="hover:text-white transition-colors">
                Write For Us
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-white transition-colors">
                Terms of Service
              </Link>
            </li>
            <li>
              <Link href="/saved" className="hover:text-white transition-colors">
                Your Saved Articles
              </Link>
            </li>
            <li>
              <Link href="/admin" className="text-accent hover:underline flex items-center gap-1 font-medium">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Admin Portal</span>
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Sub-Footer Copyright & Back To Top */}
      <div className="border-t border-ink-800 bg-ink-950 py-6 px-4">
        <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© {new Date().getFullYear()} SEO Newsroom Media Group. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/feed.xml" className="hover:text-white flex items-center gap-1">
              <Rss className="w-3.5 h-3.5 text-amber-500" />
              <span>RSS Feed</span>
            </Link>
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1 hover:text-white transition-colors p-1"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
