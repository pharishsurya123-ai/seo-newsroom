"use client";

import React, { useState } from "react";
import {
  Users,
  Search,
  Download,
  Upload,
  Send,
  Trash2,
  CheckCircle2,
  Loader2,
  Mail,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { useToast } from "@/components/providers/ToastProvider";

interface SubscriberItem {
  id: string;
  email: string;
  status: string;
  source: string;
  createdAt: Date | string;
}

export function SubscribersManager({ initialSubscribers }: { initialSubscribers: SubscriberItem[] }) {
  const { success, error, info } = useToast();
  const [subscribers, setSubscribers] = useState<SubscriberItem[]>(initialSubscribers);
  const [search, setSearch] = useState("");
  const [showTestModal, setShowTestModal] = useState(false);
  const [testEmail, setTestEmail] = useState("");
  const [testSubject, setTestSubject] = useState("Daily Dispatch: Google March 2026 Core Update Special Edition");
  const [sendingTest, setSendingTest] = useState(false);

  const filtered = subscribers.filter((s) =>
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  // Export CSV
  const handleExportCsv = () => {
    if (subscribers.length === 0) return;
    const header = "id,email,status,source,createdAt\n";
    const rows = subscribers
      .map(
        (s) =>
          `"${s.id}","${s.email}","${s.status}","${s.source}","${new Date(s.createdAt).toISOString()}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `seo_newsroom_subscribers_${Date.now()}.csv`;
    link.click();
    success("Subscribers CSV exported successfully!");
  };

  // Import CSV
  const handleImportCsv = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    const lines = text.split(/\r?\n/);
    const emails: string[] = [];

    lines.forEach((line) => {
      const match = line.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi);
      if (match) emails.push(...match);
    });

    if (emails.length === 0) {
      error("No valid email addresses found in CSV.");
      return;
    }

    try {
      const res = await fetch("/api/admin/subscribers/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emails }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Import failed");

      success(`Successfully imported ${data.count} new subscribers!`);
      // Reload page to refresh list
      window.location.reload();
    } catch {
      error("Failed to import subscribers.");
    }
  };

  // Delete
  const handleDelete = async (id: string, emailStr: string) => {
    if (!confirm(`Remove ${emailStr} from subscriber list?`)) return;

    try {
      const res = await fetch("/api/admin/subscribers", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error("Delete failed");

      setSubscribers((prev) => prev.filter((s) => s.id !== id));
      success(`Removed ${emailStr}.`);
    } catch {
      error("Failed to delete subscriber.");
    }
  };

  // Send Test Newsletter
  const handleSendTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingTest(true);

    try {
      const res = await fetch("/api/admin/subscribers/test-send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: testSubject.trim(),
          testEmail: testEmail.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Test dispatch failed");

      success(data.message);
      setShowTestModal(false);
    } catch (err: unknown) {
      const e = err as Error;
      error(e.message || "Test dispatch failed");
    } finally {
      setSendingTest(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Toolbar */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search active subscribers by email..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-border bg-background text-foreground text-xs focus:outline-none focus:border-accent"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowTestModal(true)}
            className="px-4 py-2 rounded-xl bg-accent hover:bg-accent-hover text-white font-semibold text-xs transition-colors shadow flex items-center gap-1.5"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Send Test Newsletter</span>
          </button>

          <button
            onClick={handleExportCsv}
            className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted font-semibold text-xs text-foreground transition-colors flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <label className="px-4 py-2 rounded-xl border border-border bg-card hover:bg-muted font-semibold text-xs text-foreground transition-colors flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>Import CSV</span>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={handleImportCsv}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-muted/40 border-b border-border text-muted-foreground uppercase tracking-wider font-semibold">
              <tr>
                <th className="p-4">Subscriber Email</th>
                <th className="p-4">Status</th>
                <th className="p-4">Signup Source</th>
                <th className="p-4">Subscription Date</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-muted-foreground">
                    No subscribers found.
                  </td>
                </tr>
              ) : (
                filtered.map((sub) => (
                  <tr key={sub.id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-4 font-mono font-semibold text-foreground">
                      {sub.email}
                    </td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 font-bold text-[10px] uppercase">
                        {sub.status}
                      </span>
                    </td>
                    <td className="p-4 text-muted-foreground">{sub.source}</td>
                    <td className="p-4 text-muted-foreground">{formatDate(sub.createdAt)}</td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDelete(sub.id, sub.email)}
                        className="p-1.5 rounded hover:bg-rose-500/10 text-muted-foreground hover:text-rose-600 transition-colors"
                        title="Unsubscribe reader"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Test Newsletter Modal */}
      {showTestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-accent" />
              <h3 className="font-serif font-bold text-lg text-foreground">
                Dispatch Test Broadcast
              </h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Test your email formatting, algorithm summary pills, and layout before sending to the entire subscriber base.
            </p>

            <form onSubmit={handleSendTest} className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Email Subject Line
                </label>
                <input
                  type="text"
                  value={testSubject}
                  onChange={(e) => setTestSubject(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1">
                  Recipient Test Address (Leave empty for current admin)
                </label>
                <input
                  type="email"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="editor@seonewsroom.com"
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs focus:outline-none focus:border-accent"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowTestModal(false)}
                  className="px-4 py-2 rounded-lg border border-border text-xs font-semibold hover:bg-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingTest}
                  className="px-5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  {sendingTest ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Simulating Broadcast...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Fire Test Edition</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
