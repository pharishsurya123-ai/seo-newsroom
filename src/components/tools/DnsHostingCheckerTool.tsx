"use client";

import React, { useEffect, useState } from "react";
import { Server, Globe, Loader2 } from "lucide-react";

interface DnsRec {
  type: string;
  ttl: number;
  data: string;
}

interface DnsLookupResult {
  domain: string;
  primaryIp: string;
  hosting: {
    ip: string;
    country: string;
    city: string;
    isp: string | null;
    org: string | null;
    asn: string | null;
  } | null;
  dns: {
    A: DnsRec[];
    AAAA: DnsRec[];
    NS: DnsRec[];
    MX: DnsRec[];
    TXT: DnsRec[];
    DMARC: DnsRec[];
  };
}

export function DnsHostingCheckerTool() {
  const [domain, setDomain] = useState("seonewsroom.in");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<DnsLookupResult | null>(null);

  const runLookup = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!domain.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/tools/domain-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: domain.trim(), mode: "dns" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "DNS lookup failed.");
      setData(json.data);
    } catch (err: unknown) {
      setError((err as Error).message || "Unable to resolve DNS records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runLookup();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const renderGroup = (title: string, recs: DnsRec[]) => (
    <div className="p-4 rounded-xl border border-border bg-card space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-accent">{title}</span>
        <span className="text-[11px] font-mono text-muted-foreground">{recs.length} record(s)</span>
      </div>
      {recs.length === 0 ? (
        <div className="text-xs text-muted-foreground">No records returned</div>
      ) : (
        <div className="space-y-1.5">
          {recs.map((r, idx) => (
            <div key={idx} className="text-xs font-mono bg-muted/50 px-3 py-1.5 rounded-lg break-all flex justify-between gap-2">
              <span>{r.data}</span>
              <span className="text-muted-foreground shrink-0">TTL {r.ttl}s</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
        <div>
          <h2 className="font-serif font-black text-2xl text-foreground">
            Live DNS Record &amp; Domain Hosting Checker
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Inspect live Google Public DNS records (A, AAAA, NS, MX, TXT, DMARC) alongside server IP geolocation, ISP, and ASN hosting data.
          </p>
        </div>

        <form onSubmit={runLookup} className="flex flex-col sm:flex-row gap-3">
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
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Server className="w-4 h-4" />}
            <span>{loading ? "Inspecting..." : "Check DNS & Hosting"}</span>
          </button>
        </form>

        {error && (
          <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}
      </div>

      {data && (
        <div className="space-y-4">
          {data.hosting && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-card border border-border">
                <div className="text-[11px] uppercase font-bold text-muted-foreground">Hosting Provider / Org</div>
                <div className="font-bold text-sm text-foreground mt-1">{data.hosting.org || data.hosting.isp || "Unknown"}</div>
              </div>
              <div className="p-4 rounded-xl bg-card border border-border">
                <div className="text-[11px] uppercase font-bold text-muted-foreground">Primary IPv4</div>
                <div className="font-mono font-bold text-sm text-accent mt-1">{data.hosting.ip}</div>
              </div>
              <div className="p-4 rounded-xl bg-card border border-border">
                <div className="text-[11px] uppercase font-bold text-muted-foreground">ASN Number</div>
                <div className="font-mono font-bold text-sm text-foreground mt-1">{data.hosting.asn || "N/A"}</div>
              </div>
              <div className="p-4 rounded-xl bg-card border border-border">
                <div className="text-[11px] uppercase font-bold text-muted-foreground">Server Location</div>
                <div className="font-bold text-sm text-foreground mt-1">
                  {[data.hosting.city, data.hosting.country].filter(Boolean).join(", ")}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderGroup("A (IPv4 Addresses)", data.dns.A)}
            {renderGroup("AAAA (IPv6 Addresses)", data.dns.AAAA)}
            {renderGroup("NS (Nameservers)", data.dns.NS)}
            {renderGroup("MX (Mail Exchangers)", data.dns.MX)}
            {renderGroup("TXT / SPF Verification", data.dns.TXT)}
            {renderGroup("DMARC Policy (_dmarc)", data.dns.DMARC)}
          </div>
        </div>
      )}
    </div>
  );
}
