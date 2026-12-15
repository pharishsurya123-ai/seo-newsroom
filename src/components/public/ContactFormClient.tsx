"use client";

import React, { useState } from "react";
import { Send, CheckCircle2, Loader2, Mail, MessageSquare, Building } from "lucide-react";
import { useToast } from "@/components/providers/ToastProvider";

export function ContactFormClient() {
  const { success, error } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim() || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "CONTACT",
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim() || undefined,
          message: message.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to submit message");
      }

      setSubmitted(true);
      success("Message sent! An editor will respond within 24 hours.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Failed to send message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Info Column */}
      <div className="lg:col-span-5 space-y-6">
        <div className="space-y-3">
          <h2 className="font-serif font-black text-2xl text-foreground">
            Connect With Our Newsroom
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Whether reporting a sudden algorithm volatility spike, suggesting an investigation topic, or inquiring about news syndication, our editorial team is available.
          </p>
        </div>

        <div className="space-y-4 pt-2">
          <div className="flex items-start gap-3.5 p-4 rounded-xl border border-border bg-card">
            <Mail className="w-5 h-5 text-accent shrink-0 mt-0.5" />
            <div className="text-xs">
              <strong className="block text-foreground text-sm font-semibold">Editorial Desk</strong>
              <span className="text-muted-foreground">editor@seonewsroom.com</span>
              <p className="text-[11px] text-muted-foreground mt-0.5">Confidential tips, press releases, leaks</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-4 rounded-xl border border-border bg-card">
            <Building className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <strong className="block text-foreground text-sm font-semibold">Media & Syndication</strong>
              <span className="text-muted-foreground">press@seonewsroom.com</span>
              <p className="text-[11px] text-muted-foreground mt-0.5">Republication rights and data licensing</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Form Column */}
      <div className="lg:col-span-7 bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm">
        {submitted ? (
          <div className="py-12 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-serif font-bold text-xl text-foreground">
              Thank You! Your Message Is Dispatched.
            </h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              Your inquiry has been logged in our newsroom inbox. A senior editor will review and follow up promptly.
            </p>
            <button
              onClick={() => setSubmitted(false)}
              className="mt-4 px-4 py-2 rounded-lg bg-muted hover:bg-muted/80 text-xs font-semibold text-foreground"
            >
              Send Another Note
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Your Full Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Taylor Smith"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Work Email Address *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="taylor@company.com"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Algorithmic volatility observation on news domains"
                className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-foreground text-sm focus:outline-none focus:border-accent"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-foreground mb-1">
                Message & Background Context *
              </label>
              <textarea
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your inquiry, report details, or data observations..."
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
                  <span>Transmitting...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Submit Inquiry to Newsroom</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
