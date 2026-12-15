import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "SEO Newsroom — Breaking Search Intelligence, Technical Audits & AEO/GEO";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0F1419",
          color: "#FFFFFF",
          padding: "56px 64px",
          fontFamily: "system-ui, sans-serif",
          borderTop: "10px solid #C8102E",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
            <span style={{ fontSize: "40px", fontWeight: 900, letterSpacing: "-0.03em", color: "#FFFFFF" }}>
              SEO
            </span>
            <span style={{ fontSize: "40px", fontWeight: 900, letterSpacing: "-0.03em", color: "#C8102E" }}>
              Newsroom.
            </span>
          </div>
          <div
            style={{
              display: "flex",
              padding: "8px 18px",
              borderRadius: "999px",
              backgroundColor: "rgba(200, 16, 46, 0.16)",
              border: "1px solid rgba(200, 16, 46, 0.45)",
              color: "#FF6B7F",
              fontSize: "18px",
              fontWeight: 700,
              letterSpacing: "0.08em",
            }}
          >
            LIVE SEARCH INTELLIGENCE
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px", maxWidth: "980px" }}>
          <div style={{ fontSize: "62px", fontWeight: 900, lineHeight: 1.08, letterSpacing: "-0.025em" }}>
            Google Core Updates, Technical SEO &amp; AI Search Analysis
          </div>
          <div style={{ fontSize: "26px", color: "#94A3B8", lineHeight: 1.4 }}>
            Forensic site audits, Core Web Vitals telemetry, AEO/GEO playbooks, and Tamil SEO engineering guides.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #1E293B",
            paddingTop: "24px",
            fontSize: "20px",
            color: "#CBD5E1",
          }}
        >
          <div style={{ display: "flex", gap: "28px" }}>
            <span>Free A-to-Z Site Audit</span>
            <span>•</span>
            <span>9 SEO Utilities</span>
            <span>•</span>
            <span>Update Radar</span>
          </div>
          <span style={{ color: "#FFFFFF", fontWeight: 700 }}>seonewsroom.in</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
