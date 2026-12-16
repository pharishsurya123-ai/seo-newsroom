"use client";

import React, { useState } from "react";
import { PenTool, CheckCircle2, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

export function WriteForUsClient() {
  const { success, error } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pitchTopic, setPitchTopic] = useState("");
  const [sampleUrls, setSampleUrls] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !pitchTopic.trim() || !message.trim() || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "WRITE_FOR_US",
          name: name.trim(),
          email: email.trim(),
          pitchTopic: pitchTopic.trim(),
          sampleUrls: sampleUrls.trim() || undefined,
          message: message.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit contributor pitch");
      }

      setSubmitted(true);
      success("Pitch submitted! Our editorial desk will review within 3 business days.");
      setName("");
      setEmail("");
      setPitchTopic("");
      setSampleUrls("");
      setMessage("");
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Failed to submit pitch.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Guidelines Column */}
      <div className="lg:col-span-5 space-y-6">
        <div className="p-6 rounded-2xl border border-border bg-card space-y-4">
          <h2 className="font-serif font-black text-xl text-foreground flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-accent" />
            <span>Contributor Guidelines</span>
          </h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            We seek original, practitioner-led reporting with verifiable empirical data. What we look for:
          </p>

          <ul className="space-y-2 text-xs text-muted-foreground">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 shrink-0" />
              <span><strong>Firsthand evidence required:</strong> Share reproducible GSC metrics, crawl diagnostics, or Tamil/India local SEO experiments.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 shrink-0" />
              <span><strong>Zero paid link insertions:</strong> Commercial backlink pitches, casino/crypto outreach, and AI-rewritten listicles are automatically declined.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 shrink-0" />
              <span><strong>Verifiable identity:</strong> Contributors must provide a real name, technical credentials, and a public LinkedIn or personal domain profile.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Form Column */}
      <div className="lg:col-span-7 bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm">
        {submitted ? (
          <div className="py-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-serif font-bold text-xl text-foreground">
              Contributor Pitch Logged!
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              Thank you for pitching SEO Newsroom. If your topic aligns with our editorial calendar, an assigning editor will reach out with guidelines.
            </p>
            <button
              onClick={() => setSubmitted(false)}
              className="mt-4 px-4 py-2 rounded-lg bg-muted hover:bg-muted/80 text-xs font-semibold text-foreground"
            >
              Pitch Another Topic
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Author Full Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Rostova"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Professional Email *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="elena@domain.com"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Proposed Article Headline / Topic *
              </label>
              <input
                type="text"
                value={pitchTopic}
                onChange={(e) => setPitchTopic(e.target.value)}
                placeholder="e.g. Reverse Engineering Googlebot JavaScript Rendering Latency in Next.js"
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Prior Published Clips / LinkedIn URL
              </label>
              <input
                type="text"
                value={sampleUrls}
                onChange={(e) => setSampleUrls(e.target.value)}
                placeholder="https://yourblog.com/audit-case-study"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Pitch Synopsis & Key Data Findings *
              </label>
              <textarea
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Explain the unique information gain, empirical data, or test results your article will deliver..."
                required
                className="w-full p-3.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-8 py-3 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-sm transition-colors shadow flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting Pitch...</span>
                </>
              ) : (
                <>
                  <PenTool className="w-4 h-4" />
                  <span>Submit Editorial Pitch</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
