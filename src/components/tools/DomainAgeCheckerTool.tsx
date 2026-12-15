"use client";

import React, { useEffect, useState } from "react";
import { Calendar, Globe, Loader2, ShieldCheck, ExternalLink } from "lucide-react";

interface DomainLookupData {
  domain: string;
  primaryIp: string;
  domainAgeLabel: string | null;
  ageSource: string;
  rdap: {
    createdDate: string | null;
    expiresDate: string | null;
    updatedDate: string | null;
    registrar: string | null;
    statuses: string[];
  };
  wayback: {
    firstSnapshotDate: string | null;
    latestSnapshotUrl: string | null;
  };
  dns: {
    NS: { data: string }[];
  };
}

export function DomainAgeCheckerTool() {
  const [domain, setDomain] = useState("seonewsroom.in");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DomainLookupData | null>(null);

  const checkAge = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!domain.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tools/domain-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: domain.trim(), mode: "age" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Lookup failed.");
      setData(json.data);
    } catch (err: unknown) {
      setError((err as Error).message || "Unable to verify domain age.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAge();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fmt = (d: string | null) => {
    if (!d) return "Not publicly exposed by registry";
    const dt = new Date(d);
    return Number.isNaN(dt.getTime()) ? d : dt.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  };

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
        <div>
          <h2 className="font-serif font-black text-2xl text-foreground">
            Domain Age, RDAP &amp; Wayback Archive Checker
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Query authoritative IANA RDAP registration records and Internet Archive Wayback snapshots to verify true domain age and trust history.
          </p>
        </div>

        <form onSubmit={checkAge} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Globe className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="example.com"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:border-accent"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-accent hover:bg-accent-hover text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Calendar className="w-4 h-4" />}
            <span>{loading ? "Checking..." : "Check Domain Age"}</span>
          </button>
        </form>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}
      </div>

      {data && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-card border border-border space-y-1">
            <span className="text-[11px] font-bold uppercase text-muted-foreground">Verified Domain Age</span>
            <div className="text-xl font-black font-serif text-accent">
              {data.domainAgeLabel || "No public archive/RDAP date"}
            </div>
            <div className="text-xs text-muted-foreground">Source: {data.ageSource}</div>
          </div>

          <div className="p-5 rounded-2xl bg-card border border-border space-y-1">
            <span className="text-[11px] font-bold uppercase text-muted-foreground">RDAP Registration &amp; Expiry</span>
            <div className="text-sm font-semibold text-foreground">Created: {fmt(data.rdap.createdDate)}</div>
            <div className="text-xs text-muted-foreground">Expires: {fmt(data.rdap.expiresDate)}</div>
            {data.rdap.registrar && <div className="text-xs text-muted-foreground">Registrar: {data.rdap.registrar}</div>}
          </div>

          <div className="p-5 rounded-2xl bg-card border border-border space-y-1">
            <span className="text-[11px] font-bold uppercase text-muted-foreground">Wayback Archive History</span>
            <div className="text-sm font-semibold text-foreground">
              First Snapshot: {data.wayback.firstSnapshotDate || "No archive yet"}
            </div>
            {data.wayback.latestSnapshotUrl && (
              <a
                href={data.wayback.latestSnapshotUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline mt-1"
              >
                View Latest Snapshot <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>

          <div className="md:col-span-2 lg:col-span-3 p-5 rounded-2xl bg-card border border-border space-y-2 text-xs">
            <div className="font-bold text-foreground flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              Active Nameservers &amp; Status ({data.domain})
            </div>
            <div className="flex flex-wrap gap-2">
              {data.dns.NS.map((ns) => (
                <span key={ns.data} className="px-2.5 py-1 rounded-lg bg-muted font-mono">
                  {ns.data}
                </span>
              ))}
              {data.rdap.statuses.map((st) => (
                <span key={st} className="px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 font-mono">
                  {st}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
