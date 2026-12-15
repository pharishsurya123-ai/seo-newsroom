export interface LiveStatusWireItem {
  id: string;
  category: string;
  dateLabel: string;
  title: string;
  summary: string;
  isActive: boolean;
  href: string;
}

export interface ActiveRadarTelemetry {
  title: string;
  service: string;
  statusLabel: string;
  dayInfo: string;
  progressPct: number;
  detailLine: string;
  isActive: boolean;
  officialUrl: string;
}

export interface LiveGoogleRadarBundle {
  wireItems: LiveStatusWireItem[];
  radar: ActiveRadarTelemetry | null;
  sourceLabel: string;
}

interface GoogleStatusIncidentRaw {
  id: string;
  service_name?: string;
  begin: string;
  end?: string;
  external_desc?: string;
  most_recent_update?: {
    when?: string;
    text?: string;
    status?: string;
  };
}

function formatShortDate(iso: string | undefined): string {
  if (!iso) return "Live";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Live";
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

function cleanStatusText(raw: string | undefined, maxLen = 115): string {
  if (!raw) return "Official Google Search status update logged.";
  const cleaned = raw
    .replace(/<https?:\/\/[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned.length <= maxLen) return cleaned;
  return `${cleaned.slice(0, maxLen - 1).trim()}…`;
}

/**
 * Fetches live official Search Ranking / Indexing / Crawling incidents
 * directly from https://status.search.google.com/incidents.json (cached 5 min).
 */
export async function fetchLiveGoogleSearchRadar(fallbackUpdates?: {
  id: string;
  name: string;
  slug: string;
  releaseDate: Date | string;
  type: string;
  status: string;
  target: string;
}[]): Promise<LiveGoogleRadarBundle> {
  try {
    const res = await fetch("https://status.search.google.com/incidents.json", {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4500),
      headers: { Accept: "application/json" },
    });

    if (res.ok) {
      const incidents = (await res.json()) as GoogleStatusIncidentRaw[];
      if (Array.isArray(incidents) && incidents.length > 0) {
        const wireItems: LiveStatusWireItem[] = incidents.slice(0, 2).map((inc) => {
          const updateStatus = inc.most_recent_update?.status || "";
          const isCompleted = Boolean(inc.end) || updateStatus === "AVAILABLE";
          return {
            id: inc.id,
            category: inc.service_name || "Search",
            dateLabel: formatShortDate(inc.most_recent_update?.when || inc.begin),
            title: inc.external_desc || "Google Search Status Notice",
            summary: cleanStatusText(inc.most_recent_update?.text),
            isActive: !isCompleted,
            href: `https://status.search.google.com/incidents/${inc.id}`,
          };
        });

        // Prefer an ongoing/unended update if present, otherwise latest incident
        const ongoing = incidents.find((inc) => !inc.end);
        const primary = ongoing || incidents[0];
        const primaryDone = Boolean(primary.end) || primary.most_recent_update?.status === "AVAILABLE";
        const beginTime = new Date(primary.begin).getTime();
        const elapsedDays = Number.isNaN(beginTime)
          ? 1
          : Math.max(1, Math.ceil((Date.now() - beginTime) / (1000 * 60 * 60 * 24)));

        const isPreannounced =
          !primaryDone &&
          (primary.most_recent_update?.text || "").toLowerCase().includes("preannounced");

        const radar: ActiveRadarTelemetry = {
          title: primary.external_desc || "Google Search Ranking Update",
          service: `Google ${primary.service_name || "Search"}`,
          statusLabel: primaryDone
            ? "Rollout Complete"
            : isPreannounced
              ? "Scheduled Rollout"
              : "Active Rollout",
          dayInfo: primaryDone
            ? `Ended ${formatShortDate(primary.end || primary.most_recent_update?.when)}`
            : `Day ${elapsedDays}`,
          progressPct: primaryDone
            ? 100
            : isPreannounced
              ? 25
              : Math.min(92, Math.max(18, Math.round((elapsedDays / 14) * 100))),
          detailLine: "Source: status.search.google.com",
          isActive: !primaryDone,
          officialUrl: `https://status.search.google.com/incidents/${primary.id}`,
        };

        return {
          wireItems,
          radar,
          sourceLabel: "Google Status Feed",
        };
      }
    }
  } catch {
    // Fallback cleanly to database records below
  }

  // Fallback from database UpdateEntry records (never fake hardcoded text)
  const dbUpdates = fallbackUpdates || [];
  const wireItems: LiveStatusWireItem[] = dbUpdates.slice(0, 2).map((u) => ({
    id: u.id,
    category: u.type.replace(/_/g, " "),
    dateLabel: formatShortDate(
      typeof u.releaseDate === "string" ? u.releaseDate : u.releaseDate.toISOString()
    ),
    title: u.name,
    summary: cleanStatusText(u.target),
    isActive: u.status === "ROLLING_OUT",
    href: `/updates#${u.slug}`,
  }));

  const top = dbUpdates[0];
  const radar: ActiveRadarTelemetry | null = top
    ? {
        title: top.name,
        service: top.type.replace(/_/g, " "),
        statusLabel: top.status === "ROLLING_OUT" ? "Rolling Out" : "Completed",
        dayInfo: formatShortDate(
          typeof top.releaseDate === "string" ? top.releaseDate : top.releaseDate.toISOString()
        ),
        progressPct: top.status === "ROLLING_OUT" ? 60 : 100,
        detailLine: `Status: ${top.status.replace(/_/g, " ")}`,
        isActive: top.status === "ROLLING_OUT",
        officialUrl: "/updates",
      }
    : null;

  return {
    wireItems,
    radar,
    sourceLabel: "Update Tracker DB",
  };
}
