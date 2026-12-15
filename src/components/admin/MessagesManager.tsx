"use client";

import React, { useState, useEffect } from "react";
import {
  Inbox,
  Mail,
  Archive,
  Trash2,
  CheckCircle,
  ExternalLink,
  PenTool,
  Clock,
  Sparkles,
  Users2,
  MessageSquare,
  RefreshCw,
} from "lucide-react";
import { formatRelativeDate } from "@/lib/utils";
import { useToast } from "@/components/providers/ToastProvider";

interface MessageItem {
  id: string;
  type: string;
  name: string;
  email: string;
  subject?: string | null;
  message: string;
  pitchTopic?: string | null;
  sampleUrls?: string | null;
  status: string;
  createdAt: Date | string;
}

export function MessagesManager({ initialMessages }: { initialMessages: MessageItem[] }) {
  const { success, error } = useToast();
  const [messages, setMessages] = useState<MessageItem[]>(initialMessages);
  const [selectedTab, setSelectedTab] = useState<string>("ALL");
  const [selectedMessage, setSelectedMessage] = useState<MessageItem | null>(
    initialMessages.length > 0 ? initialMessages[0] : null
  );
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Real-time polling for new messages & footer subscriptions
  useEffect(() => {
    let isMounted = true;

    const pollMessages = async () => {
      try {
        const res = await fetch("/api/admin/messages", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        if (isMounted && data.messages) {
          setMessages(data.messages);
        }
      } catch {}
    };

    const interval = setInterval(pollMessages, 4000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const refreshManually = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/admin/messages", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.messages) setMessages(data.messages);
        success("Inbox refreshed with latest reader submissions.");
      }
    } catch {
      error("Failed to refresh inbox");
    } finally {
      setIsRefreshing(false);
    }
  };

  const footerCount = messages.filter((m) => m.type === "FOOTER_SUBSCRIBE").length;
  const unreadCount = messages.filter((m) => m.status === "UNREAD").length;

  const filtered = messages.filter((m) => {
    if (selectedTab === "UNREAD") return m.status === "UNREAD";
    if (selectedTab === "FOOTER") return m.type === "FOOTER_SUBSCRIBE";
    if (selectedTab === "PITCHES") return m.type === "WRITE_FOR_US";
    if (selectedTab === "CONTACT") return m.type === "CONTACT";
    if (selectedTab === "ARCHIVED") return m.status === "ARCHIVED";
    return true;
  });

  const handleUpdateStatus = async (id: string, status: "READ" | "UNREAD" | "ARCHIVED") => {
    try {
      const res = await fetch("/api/admin/messages", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) throw new Error("Update failed");

      setMessages((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status } : m))
      );
      if (selectedMessage?.id === id) {
        setSelectedMessage((prev) => (prev ? { ...prev, status } : null));
      }
      success(`Message marked as ${status.toLowerCase()}`);
    } catch {
      error("Failed to update message status");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Permanently delete this message?")) return;

    try {
      const res = await fetch("/api/admin/messages", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error("Delete failed");

      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (selectedMessage?.id === id) setSelectedMessage(null);
      success("Message deleted.");
    } catch {
      error("Failed to delete message");
    }
  };

  const formatRealTime = (dateInput: Date | string) => {
    const d = new Date(dateInput);
    const dateStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const timeStr = d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true });
    return `${dateStr} • ${timeStr}`;
  };

  return (
    <div className="space-y-6">
      {/* Header bar with Real-time indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            Real-Time Live Reader Stream Active
          </span>
          {unreadCount > 0 && (
            <span className="text-xs font-bold text-accent bg-accent/10 px-2.5 py-0.5 rounded-full">
              {unreadCount} Unread
            </span>
          )}
        </div>

        <button
          onClick={refreshManually}
          disabled={isRefreshing}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-border bg-card hover:bg-muted text-foreground transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-accent" : ""}`} />
          <span>Refresh Feed</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-card border border-border rounded-2xl p-4 shadow-sm flex items-center gap-2 flex-wrap">
        {[
          { key: "ALL", label: `All (${messages.length})` },
          { key: "UNREAD", label: `Unread (${unreadCount})` },
          { key: "FOOTER", label: `Footer Subscriptions (${footerCount})` },
          { key: "PITCHES", label: "Contributor Pitches" },
          { key: "CONTACT", label: "General Inquiries" },
          { key: "ARCHIVED", label: "Archive" },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setSelectedTab(tab.key)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              selectedTab === tab.key
                ? "bg-accent text-white shadow-sm"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Two Pane Layout: List + Reader Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Messages List (5 cols) */}
        <div className="lg:col-span-5 bg-card border border-border rounded-2xl shadow-sm overflow-hidden divide-y divide-border/60 max-h-[680px] overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="p-12 text-center text-xs text-muted-foreground">
              <Inbox className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <span>No messages found in this category.</span>
            </div>
          ) : (
            filtered.map((msg) => {
              const isSelected = selectedMessage?.id === msg.id;
              const isUnread = msg.status === "UNREAD";
              const isFooter = msg.type === "FOOTER_SUBSCRIBE";

              return (
                <div
                  key={msg.id}
                  onClick={() => {
                    setSelectedMessage(msg);
                    if (msg.status === "UNREAD") {
                      handleUpdateStatus(msg.id, "READ");
                    }
                  }}
                  className={`p-4 cursor-pointer transition-colors ${
                    isSelected
                      ? "bg-accent/10 border-l-4 border-l-accent"
                      : isUnread
                      ? "bg-muted/50 font-semibold"
                      : "hover:bg-muted/20"
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-bold text-foreground truncate max-w-[200px]">
                      {isFooter ? `📬 ${msg.email}` : msg.name}
                    </span>
                    <span className="text-muted-foreground text-[10px] font-mono flex items-center gap-1">
                      <Clock className="w-2.5 h-2.5" />
                      {formatRealTime(msg.createdAt)}
                    </span>
                  </div>

                  <div className="text-xs font-semibold text-foreground truncate mb-1">
                    {isFooter
                      ? "Reader Subscribed via Website Footer"
                      : msg.type === "WRITE_FOR_US"
                      ? `[Pitch] ${msg.pitchTopic || "Guest Analysis"}`
                      : msg.subject || "General Inquiry"}
                  </div>

                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {msg.message}
                  </p>

                  <div className="flex items-center justify-between mt-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                        isFooter
                          ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                          : msg.type === "WRITE_FOR_US"
                          ? "bg-purple-500/10 text-purple-600"
                          : "bg-blue-500/10 text-blue-600"
                      }`}
                    >
                      {isFooter ? "Website Footer Reader" : msg.type === "WRITE_FOR_US" ? "Pitch" : "Contact"}
                    </span>

                    {isUnread && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-accent">
                        <span className="w-2 h-2 rounded-full bg-accent animate-ping" />
                        NEW
                      </span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Message Reader Pane (7 cols) */}
        <div className="lg:col-span-7 bg-card border border-border rounded-2xl p-6 shadow-sm min-h-[500px]">
          {selectedMessage ? (
            <div className="space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between border-b border-border pb-4 gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-serif font-black text-xl text-foreground">
                      {selectedMessage.type === "FOOTER_SUBSCRIBE" ? "Blog Reader Subscriber" : selectedMessage.name}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-muted text-xs font-mono font-bold text-accent border border-border">
                      {selectedMessage.email}
                    </span>
                  </div>

                  <h3 className="font-serif font-bold text-base text-foreground mt-2">
                    {selectedMessage.type === "FOOTER_SUBSCRIBE"
                      ? "📬 Newsletter Subscription from Website Footer"
                      : selectedMessage.type === "WRITE_FOR_US"
                      ? selectedMessage.pitchTopic
                      : selectedMessage.subject}
                  </h3>

                  {/* Real Timestamp Callout */}
                  <div className="inline-flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20 font-mono mt-3">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Real-Time Submitted: {new Date(selectedMessage.createdAt).toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true })}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() =>
                      handleUpdateStatus(
                        selectedMessage.id,
                        selectedMessage.status === "ARCHIVED" ? "READ" : "ARCHIVED"
                      )
                    }
                    className="p-2 rounded-lg border border-border hover:bg-muted text-muted-foreground hover:text-foreground text-xs"
                    title="Archive"
                  >
                    <Archive className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleDelete(selectedMessage.id)}
                    className="p-2 rounded-lg border border-border hover:bg-rose-500/10 text-muted-foreground hover:text-rose-600 text-xs"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Sample URLs if Pitch */}
              {selectedMessage.sampleUrls && (
                <div className="p-3 rounded-xl bg-muted/40 text-xs space-y-1">
                  <span className="font-bold text-foreground">Submitted Sample Clips:</span>
                  <div className="font-mono text-accent whitespace-pre-wrap break-all">
                    {selectedMessage.sampleUrls}
                  </div>
                </div>
              )}

              {/* Message Body */}
              <div className="p-4 rounded-xl bg-background border border-border text-sm text-foreground whitespace-pre-wrap leading-relaxed font-sans">
                {selectedMessage.message}
              </div>

              {/* Reply CTA */}
              <div className="pt-3 flex flex-wrap items-center gap-3">
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                    selectedMessage.email
                  )}&su=${encodeURIComponent(
                    selectedMessage.type === "FOOTER_SUBSCRIBE"
                      ? "Welcome to SEO Newsroom Daily Algorithm Dispatch"
                      : `Re: ${selectedMessage.pitchTopic || selectedMessage.subject || "SEO Newsroom Inquiry"}`
                  )}&body=${encodeURIComponent(
                    selectedMessage.type === "FOOTER_SUBSCRIBE"
                      ? `Hi ${selectedMessage.name},\n\nThank you for subscribing to SEO Newsroom from our website footer! You will now receive our forensic Google Core Update breakdowns and algorithm volatility alerts.\n\nBest regards,\nHarish Surya\nEditor, SEO Newsroom`
                      : `Hi ${selectedMessage.name},\n\nThank you for reaching out to SEO Newsroom.\n\n`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md transition-all hover:scale-[1.02]"
                >
                  <Mail className="w-4 h-4" />
                  <span>Reply in Gmail</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>

                <a
                  href={`mailto:${selectedMessage.email}?subject=Re: ${encodeURIComponent(
                    selectedMessage.type === "FOOTER_SUBSCRIBE"
                      ? "Welcome to SEO Newsroom Daily Algorithm Dispatch"
                      : selectedMessage.pitchTopic || selectedMessage.subject || "SEO Newsroom Inquiry"
                  )}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-card hover:bg-muted text-foreground text-xs font-semibold shadow-sm transition-colors"
                >
                  <Mail className="w-4 h-4 text-muted-foreground" />
                  <span>Default Mail Client</span>
                </a>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-20 text-center space-y-3">
              <Inbox className="w-12 h-12 text-muted-foreground/30" />
              <div className="text-sm font-semibold text-foreground">No message selected</div>
              <p className="text-xs text-muted-foreground max-w-xs">
                Select a reader subscription, inquiry, or contributor pitch from the left panel.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
