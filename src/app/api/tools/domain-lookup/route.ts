import { NextRequest, NextResponse } from "next/server";
import { isPrivateOrReservedHost } from "@/lib/seo-crawler";
import { db } from "@/lib/db";

export const maxDuration = 20;

interface DnsRecord {
  type: string;
  ttl: number;
  data: string;
}

function normalizeDomain(input: string): string {
  let clean = input.trim().toLowerCase();
  if (/^https?:\/\//i.test(clean)) {
    try {
      clean = new URL(clean).hostname;
    } catch {}
  }
  clean = clean.split("/")[0].split(":")[0].replace(/^www\./, "");
  return clean;
}

async function queryGoogleDns(domain: string, type: string): Promise<DnsRecord[]> {
  try {
    const res = await fetch(
      `https://dns.google/resolve?name=${encodeURIComponent(domain)}&type=${encodeURIComponent(type)}`,
      { cache: "no-store" }
    );
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data?.Answer)) return [];
    return data.Answer.map((a: { TTL?: number; data?: string }) => ({
      type,
      ttl: Number(a.TTL || 0),
      data: String(a.data || "").replace(/^"|"$/g, ""),
    }));
  } catch {
    return [];
  }
}

async function fetchAuthoritativeRdap(domain: string): Promise<{
  createdDate: string | null;
  expiresDate: string | null;
  updatedDate: string | null;
  registrar: string | null;
  statuses: string[];
}> {
  const empty = { createdDate: null, expiresDate: null, updatedDate: null, registrar: null, statuses: [] };
  try {
    const tld = domain.split(".").pop()?.toLowerCase() || "";
    const bootstrapRes = await fetch("https://data.iana.org/rdap/dns.json", { next: { revalidate: 86400 } });
    if (!bootstrapRes.ok) return empty;
    const bootstrap = await bootstrapRes.json();
    const services: [string[], string[]][] = Array.isArray(bootstrap?.services) ? bootstrap.services : [];
    const match = services.find(([tlds]) => tlds.map((t) => t.toLowerCase()).includes(tld));
    const baseRdap = match?.[1]?.[0];
    if (!baseRdap) return empty;

    const rdapUrl = `${baseRdap.replace(/\/$/, "")}/domain/${encodeURIComponent(domain)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const rdapRes = await fetch(rdapUrl, {
      signal: controller.signal,
      headers: { Accept: "application/rdap+json, application/json", "User-Agent": "SEONewsroom-DomainLookup/1.0" },
    });
    clearTimeout(timer);
    if (!rdapRes.ok) return empty;
    const rdap = await rdapRes.json();

    const events: { eventAction?: string; eventDate?: string }[] = Array.isArray(rdap?.events) ? rdap.events : [];
    const createdDate = events.find((e) => e.eventAction === "registration")?.eventDate || null;
    const expiresDate = events.find((e) => e.eventAction === "expiration")?.eventDate || null;
    const updatedDate = events.find((e) => e.eventAction === "last changed")?.eventDate || null;

    let registrar: string | null = null;
    const entities: any[] = Array.isArray(rdap?.entities) ? rdap.entities : [];
    const regEntity = entities.find((en) => Array.isArray(en.roles) && en.roles.includes("registrar"));
    if (regEntity?.vcardArray?.[1]) {
      const fnEntry = regEntity.vcardArray[1].find((v: any) => v[0] === "fn");
      if (fnEntry?.[3]) registrar = String(fnEntry[3]);
    }

    return {
      createdDate,
      expiresDate,
      updatedDate,
      registrar,
      statuses: Array.isArray(rdap?.status) ? rdap.status.slice(0, 5) : [],
    };
  } catch {
    return empty;
  }
}

async function fetchWaybackFirstArchive(domain: string): Promise<{
  firstSnapshotDate: string | null;
  latestSnapshotUrl: string | null;
}> {
  try {
    const [cdxRes, availRes] = await Promise.all([
      fetch(
        `https://web.archive.org/cdx/search/cdx?url=${encodeURIComponent(
          domain
        )}&output=json&limit=1&fl=timestamp&filter=statuscode:200`,
        { cache: "no-store" }
      ).catch(() => null),
      fetch(`https://archive.org/wayback/available?url=${encodeURIComponent(domain)}`, { cache: "no-store" }).catch(
        () => null
      ),
    ]);

    let firstSnapshotDate: string | null = null;
    if (cdxRes?.ok) {
      const rows = await cdxRes.json();
      if (Array.isArray(rows) && rows.length > 1 && rows[1]?.[0]) {
        const ts = String(rows[1][0]);
        if (ts.length >= 8) {
          firstSnapshotDate = `${ts.slice(0, 4)}-${ts.slice(4, 6)}-${ts.slice(6, 8)}`;
        }
      }
    }

    let latestSnapshotUrl: string | null = null;
    if (availRes?.ok) {
      const avail = await availRes.json();
      latestSnapshotUrl = avail?.archived_snapshots?.closest?.url || null;
    }

    return { firstSnapshotDate, latestSnapshotUrl };
  } catch {
    return { firstSnapshotDate: null, latestSnapshotUrl: null };
  }
}

async function fetchHostingGeo(ip: string) {
  if (!ip) return null;
  try {
    const res = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}`, { cache: "no-store" });
    if (!res.ok) return null;
    const d = await res.json();
    if (!d?.success) return null;
    return {
      ip: d.ip,
      country: d.country,
      city: d.city,
      isp: d.connection?.isp || null,
      org: d.connection?.org || null,
      asn: d.connection?.asn ? `AS${d.connection.asn}` : null,
      domain: d.connection?.domain || null,
    };
  } catch {
    return null;
  }
}

function calcDomainAgeLabel(dateStr: string | null): string | null {
  if (!dateStr) return null;
  const dt = new Date(dateStr);
  if (Number.isNaN(dt.getTime())) return null;
  const diffDays = Math.floor((Date.now() - dt.getTime()) / (1000 * 60 * 60 * 24));
  const years = Math.floor(diffDays / 365);
  const months = Math.floor((diffDays % 365) / 30);
  const days = diffDays % 30;
  return `${years}y ${months}m ${days}d (${diffDays.toLocaleString()} days)`;
}

export async function POST(req: NextRequest) {
  const start = Date.now();
  try {
    const body = await req.json();
    const domain = normalizeDomain(String(body?.domain || ""));
    const mode = body?.mode === "age" ? "age" : "dns";

    if (!domain || !domain.includes(".") || isPrivateOrReservedHost(domain)) {
      return NextResponse.json({ error: "Please enter a valid public domain name (e.g. example.com)." }, { status: 400 });
    }

    const [aRecs, aaaaRecs, nsRecs, mxRecs, txtRecs, dmarcRecs, rdap, wayback] = await Promise.all([
      queryGoogleDns(domain, "A"),
      queryGoogleDns(domain, "AAAA"),
      queryGoogleDns(domain, "NS"),
      queryGoogleDns(domain, "MX"),
      queryGoogleDns(domain, "TXT"),
      queryGoogleDns(`_dmarc.${domain}`, "TXT"),
      fetchAuthoritativeRdap(domain),
      fetchWaybackFirstArchive(domain),
    ]);

    const primaryIp = aRecs[0]?.data || "";
    const hosting = primaryIp ? await fetchHostingGeo(primaryIp) : null;
    const effectiveBirth = rdap.createdDate || wayback.firstSnapshotDate;

    try {
      await db.toolUsage.create({
        data: {
          toolSlug: mode === "age" ? "domain-age-checker" : "dns-hosting-checker",
          executionTimeMs: Date.now() - start,
        },
      });
    } catch {}

    return NextResponse.json({
      success: true,
      data: {
        domain,
        primaryIp,
        hosting,
        dns: { A: aRecs, AAAA: aaaaRecs, NS: nsRecs, MX: mxRecs, TXT: txtRecs, DMARC: dmarcRecs },
        rdap,
        wayback,
        domainAgeLabel: calcDomainAgeLabel(effectiveBirth),
        ageSource: rdap.createdDate ? "IANA Registry RDAP" : wayback.firstSnapshotDate ? "Wayback First Archive" : "Unavailable",
      },
    });
  } catch (err: unknown) {
    return NextResponse.json({ error: (err as Error).message || "Domain lookup failed." }, { status: 500 });
  }
}
