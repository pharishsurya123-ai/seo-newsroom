import type { ComprehensiveAuditResult, AuditCategorySection, AuditCheckItem } from "@/lib/seo-audit-types";

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function triggerDownload(content: string, mimeType: string, filename: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function build3DScoreSvg(score: number, grade: string): string {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 85 ? "#10b981" : score >= 70 ? "#f59e0b" : "#C8102E";
  const colorDark = score >= 85 ? "#047857" : score >= 70 ? "#b45309" : "#9f1239";

  return `
  <svg width="160" height="160" viewBox="0 0 150 150" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g3d" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${color}" />
        <stop offset="100%" stop-color="${colorDark}" />
      </linearGradient>
    </defs>
    <circle cx="75" cy="79" r="64" fill="#cbd5e1" opacity="0.4" />
    <circle cx="75" cy="75" r="65" fill="#ffffff" stroke="#e2e8f0" stroke-width="2" />
    <circle cx="75" cy="75" r="${radius}" fill="#f8fafc" stroke="#e2e8f0" stroke-width="11" />
    <circle cx="75" cy="75" r="${radius}" fill="none" stroke="url(#g3d)" stroke-width="11"
      stroke-linecap="round" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"
      transform="rotate(-90 75 75)" />
    <rect x="48" y="34" width="54" height="20" rx="10" fill="${color}" />
    <text x="75" y="47.5" text-anchor="middle" fill="#ffffff" font-size="10" font-weight="700" font-family="Inter, Arial, sans-serif">GRADE ${escapeHtml(grade)}</text>
    <text x="75" y="88" text-anchor="middle" fill="#0f172a" font-size="33" font-weight="800" font-family="Inter, Arial, sans-serif">${score}</text>
    <text x="75" y="105" text-anchor="middle" fill="#64748b" font-size="10" font-weight="600" font-family="Inter, Arial, sans-serif">OUT OF 100</text>
  </svg>`;
}

function build10BarSvg(categories: AuditCategorySection[]): string {
  const rows = categories
    .map((cat, idx) => {
      const y = idx * 32 + 12;
      const barWidth = Math.max(8, Math.round((cat.score / 100) * 330));
      const color = cat.score >= 85 ? "#10b981" : cat.score >= 70 ? "#f59e0b" : "#C8102E";
      return `
        <text x="0" y="${y + 14}" font-size="12" font-weight="600" fill="#1e293b" font-family="Inter, Arial, sans-serif">${cat.number}. ${escapeHtml(cat.title)}</text>
        <rect x="240" y="${y + 2}" width="330" height="14" rx="7" fill="#f1f5f9" />
        <rect x="240" y="${y + 2}" width="${barWidth}" height="14" rx="7" fill="${color}" />
        <text x="585" y="${y + 13}" font-size="12" font-weight="700" fill="#0f172a" font-family="Inter, Arial, sans-serif">${cat.score}%</text>
      `;
    })
    .join("");

  return `<svg width="100%" viewBox="0 0 640 ${categories.length * 32 + 20}" xmlns="http://www.w3.org/2000/svg">${rows}</svg>`;
}

export function downloadStandaloneHtmlDossier(result: ComprehensiveAuditResult, agencyName?: string) {
  const { brandIdentity, executiveStory, executiveOverview, summaryStats, categories } = result;
  const preparedBy = agencyName?.trim() || "SEO Newsroom Forensic Intelligence Desk";
  const logoSrc = brandIdentity.logoDataUri || brandIdentity.logoUrl || brandIdentity.faviconUrl || "";
  const ogSrc = brandIdentity.ogImageDataUri || brandIdentity.ogImage || "";
  const categoryList = Object.values(categories);
  const scoreSvg = build3DScoreSvg(result.overallScore, result.grade);
  const barsSvg = build10BarSvg(categoryList);

  const sectionsHtml = categoryList
    .map((cat) => {
      const checksHtml = cat.checks
        .map((chk: AuditCheckItem) => {
          const badgeColor =
            chk.status === "good"
              ? "background:#dcfce7;color:#166534;"
              : chk.status === "warning"
              ? "background:#fef3c7;color:#92400e;"
              : "background:#fee2e2;color:#991b1b;";
          const badgeText = chk.status === "good" ? "PASSED" : chk.status === "warning" ? "WARNING" : "CRITICAL";

          return `
          <div class="check-card">
            <div class="check-header">
              <strong>${escapeHtml(chk.code)} ${escapeHtml(chk.name)}</strong>
              <span class="badge" style="${badgeColor}">${badgeText}</span>
            </div>
            <div class="finding"><strong>Detected Value:</strong> ${escapeHtml(chk.value)}</div>
            <div class="analysis"><strong>Issue &amp; Impact:</strong> ${escapeHtml(chk.issueExplanation)}</div>
            <div class="solution"><strong>How to Sort Out / Fix:</strong>
              <ul>${chk.howToFix.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
            </div>
            ${chk.codeExample ? `<pre class="code-fix">${escapeHtml(chk.codeExample)}</pre>` : ""}
          </div>`;
        })
        .join("");

      return `
      <section class="category-section">
        <div class="cat-header">
          <div>
            <h2>Section ${cat.number}: ${escapeHtml(cat.title)}</h2>
            <p class="cat-story">${escapeHtml(cat.storyNote)}</p>
          </div>
          <div class="cat-score">Score: ${cat.score}/100 (${escapeHtml(cat.importance)})</div>
        </div>
        ${checksHtml}
      </section>`;
    })
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SEO Audit Dossier — ${escapeHtml(brandIdentity.brandName)}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap');
    * { box-sizing: border-box; }
    body { margin: 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #0f172a; background: #f8fafc; line-height: 1.65; font-size: 14px; }
    .container { max-width: 980px; margin: 32px auto; background: #ffffff; border-radius: 20px; padding: 44px; box-shadow: 0 20px 50px rgba(15,23,42,0.06); border: 1px solid #e2e8f0; }
    .topbar { display: flex; justify-content: space-between; align-items: center; border-bottom: 4px solid #C8102E; padding-bottom: 18px; margin-bottom: 24px; }
    .agency { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 22px; font-weight: 800; color: #0f172a; }
    .kicker { font-size: 11px; font-weight: 700; color: #C8102E; letter-spacing: 0.8px; text-transform: uppercase; }
    .hero-card { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 26px; border-radius: 16px; background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%); border: 1px solid #e2e8f0; margin-bottom: 24px; }
    .brand-row { display: flex; align-items: center; gap: 16px; }
    .logo-box { width: 68px; height: 68px; border-radius: 14px; background: #fff; border: 1px solid #cbd5e1; padding: 8px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .logo-box img { max-width: 100%; max-height: 100%; object-fit: contain; }
    h1 { margin: 4px 0; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 30px; font-weight: 800; }
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 24px; }
    .stat-box { padding: 16px; border-radius: 12px; text-align: center; border: 1px solid #e2e8f0; background: #f8fafc; }
    .stat-num { font-family: 'Plus Jakarta Sans', sans-serif; font-size: 28px; font-weight: 800; display: block; }
    .stat-lbl { font-size: 11px; font-weight: 700; text-transform: uppercase; color: #475569; letter-spacing: 0.5px; }
    .story-box { padding: 24px; border-radius: 14px; border: 1px solid #e2e8f0; background: #ffffff; margin-bottom: 24px; }
    .story-box h2 { margin-top: 0; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 20px; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px; }
    .mockup-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 16px; margin-bottom: 26px; }
    .serp-box, .og-box { padding: 18px; border-radius: 12px; border: 1px solid #cbd5e1; background: #fff; }
    .og-box img { width: 100%; border-radius: 8px; max-height: 150px; object-fit: cover; }
    .category-section { margin-top: 34px; page-break-inside: avoid; }
    .cat-header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #C8102E; padding-bottom: 10px; margin-bottom: 16px; }
    .cat-header h2 { margin: 0; font-family: 'Plus Jakarta Sans', sans-serif; font-size: 21px; }
    .cat-story { margin: 4px 0 0; font-size: 13px; color: #475569; }
    .cat-score { font-size: 12px; font-weight: 700; background: #0f172a; color: #fff; padding: 6px 14px; border-radius: 8px; white-space: nowrap; }
    .check-card { border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px 18px; margin-bottom: 14px; background: #f8fafc; page-break-inside: avoid; }
    .check-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; font-size: 15px; font-family: 'Plus Jakarta Sans', sans-serif; }
    .badge { font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 999px; }
    .finding, .analysis, .solution { font-size: 13.5px; margin-top: 6px; color: #334155; }
    .solution ul { margin: 5px 0 0 18px; padding: 0; }
    .code-fix { background: #0f172a; color: #e2e8f0; padding: 12px; border-radius: 8px; font-family: ui-monospace, Consolas, monospace; font-size: 12px; overflow-x: auto; margin-top: 10px; }
    .print-btn { position: fixed; bottom: 20px; right: 20px; background: #C8102E; color: #fff; border: none; padding: 12px 22px; border-radius: 10px; font-weight: 700; font-size: 13px; cursor: pointer; box-shadow: 0 10px 25px rgba(200,16,46,0.3); }
    @media print { .print-btn { display: none; } body { background: #fff; } .container { box-shadow: none; border: none; margin: 0; padding: 0; } }
  </style>
</head>
<body>
  <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
  <div class="container">
    <div class="topbar">
      <div>
        <div class="kicker">Official A-to-Z SEO Audit Dossier</div>
        <div class="agency">${escapeHtml(preparedBy)}</div>
      </div>
      <div style="text-align:right;font-size:12px;color:#64748b;">
        <div>Date: ${escapeHtml(new Date(result.auditedAt).toLocaleString())}</div>
        <div>Total Audits: ${summaryStats.totalChecks} Checks</div>
      </div>
    </div>

    <div class="hero-card">
      <div>
        <div class="brand-row">
          ${logoSrc ? `<div class="logo-box"><img src="${escapeHtml(logoSrc)}" alt="Brand Logo" /></div>` : ""}
          <div>
            <div class="kicker">Audited Domain</div>
            <h1>${escapeHtml(brandIdentity.brandName)}</h1>
            <div style="font-size:13px;color:#C8102E;font-weight:600;">${escapeHtml(result.finalUrl)}</div>
          </div>
        </div>
        <p style="font-size:14px;color:#475569;margin-top:10px;">${escapeHtml(brandIdentity.siteDescription)}</p>
      </div>
      <div>${scoreSvg}</div>
    </div>

    <div class="stats-grid">
      <div class="stat-box"><span class="stat-num" style="color:#C8102E;">${summaryStats.criticalCount}</span><span class="stat-lbl">Critical Issues</span></div>
      <div class="stat-box"><span class="stat-num" style="color:#d97706;">${summaryStats.warningCount}</span><span class="stat-lbl">Warnings</span></div>
      <div class="stat-box"><span class="stat-num" style="color:#059669;">${summaryStats.passedCount}</span><span class="stat-lbl">Passed Audits</span></div>
      <div class="stat-box"><span class="stat-num" style="color:#0f172a;">${executiveOverview.aiCitabilityScore}%</span><span class="stat-lbl">AI Citability</span></div>
    </div>

    <div class="story-box">
      <h2>Executive Summary Story &amp; 30-Day Growth Roadmap</h2>
      <p><strong>${escapeHtml(executiveStory.headline)}</strong></p>
      <p>${escapeHtml(executiveStory.overviewParagraph)}</p>
      <p><strong>Key Strengths:</strong> ${escapeHtml(executiveStory.strengthsSummary)}</p>
      <p><strong>Urgent Priorities:</strong> ${escapeHtml(executiveStory.urgentPrioritiesSummary)}</p>
      <ul>${executiveStory.roadmap30Day.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul>
    </div>

    <div class="story-box">
      <h2>10-Area Visual Health Scorecard</h2>
      ${barsSvg}
    </div>

    <div class="mockup-grid">
      <div class="serp-box">
        <div class="kicker">GOOGLE SERP PREVIEW</div>
        <div style="font-size:12px;color:#475569;margin-top:6px;">${escapeHtml(result.finalUrl)}</div>
        <div style="color:#1a0dab;font-size:17px;font-weight:600;margin:4px 0;">${escapeHtml(executiveOverview.pageTitle || brandIdentity.brandName)}</div>
        <div style="font-size:12.5px;color:#475569;">${escapeHtml(executiveOverview.metaDescription || "No meta description detected.")}</div>
      </div>
      <div class="og-box">
        <div class="kicker" style="margin-bottom:8px;">SOCIAL SHARE PREVIEW</div>
        ${ogSrc ? `<img src="${escapeHtml(ogSrc)}" alt="OG Preview" />` : `<div style="padding:20px;background:#f1f5f9;border-radius:8px;font-size:12px;text-align:center;">No OG Image Specified</div>`}
      </div>
    </div>

    ${sectionsHtml}
  </div>
</body>
</html>`;

  const filename = `seo-audit-report-${brandIdentity.domain}-${new Date().toISOString().slice(0, 10)}.html`;
  triggerDownload(html, "text/html;charset=utf-8", filename);
}

export function downloadWordDocumentDossier(result: ComprehensiveAuditResult, agencyName?: string) {
  const { brandIdentity, executiveStory, executiveOverview, summaryStats, categories } = result;
  const preparedBy = agencyName?.trim() || "SEO Newsroom Forensic Intelligence Desk";
  const logoSrc = brandIdentity.logoDataUri || brandIdentity.logoUrl || "";
  const categoryList = Object.values(categories);

  const sectionsWordHtml = categoryList
    .map(
      (cat) => `
      <h2 style="color:#C8102E;border-bottom:2px solid #C8102E;padding-bottom:4px;margin-top:24px;">
        Section ${cat.number}: ${escapeHtml(cat.title)} — Score: ${cat.score}/100 (${escapeHtml(cat.importance)} Priority)
      </h2>
      <p style="font-style:italic;color:#475569;">${escapeHtml(cat.storyNote)}</p>
      <table style="width:100%;border-collapse:collapse;margin-bottom:16px;" border="1" cellpadding="8">
        <tr style="background:#0f172a;color:#ffffff;">
          <th align="left">Check</th>
          <th align="left">Status</th>
          <th align="left">Detected Value &amp; Issue Analysis</th>
          <th align="left">How to Sort Out / Solution</th>
        </tr>
        ${cat.checks
          .map(
            (chk) => `
          <tr>
            <td valign="top"><strong>${escapeHtml(chk.code)} ${escapeHtml(chk.name)}</strong></td>
            <td valign="top" style="font-weight:bold;color:${
              chk.status === "good" ? "#059669" : chk.status === "warning" ? "#d97706" : "#C8102E"
            };">${chk.status === "good" ? "PASSED" : chk.status === "warning" ? "WARNING" : "CRITICAL"}</td>
            <td valign="top">
              <div><strong>Value:</strong> ${escapeHtml(chk.value)}</div>
              <div style="margin-top:4px;">${escapeHtml(chk.issueExplanation)}</div>
            </td>
            <td valign="top">
              ${chk.howToFix.map((s) => `<div>• ${escapeHtml(s)}</div>`).join("")}
              ${chk.codeExample ? `<pre style="background:#f1f5f9;padding:6px;font-size:10px;">${escapeHtml(chk.codeExample)}</pre>` : ""}
            </td>
          </tr>`
          )
          .join("")}
      </table>`
    )
    .join("");

  const wordDoc = `
  <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
  <head><meta charset="utf-8"><title>SEO Audit Document — ${escapeHtml(brandIdentity.brandName)}</title></head>
  <body style="font-family:Calibri,Arial,sans-serif;color:#111827;line-height:1.5;">
    <table style="width:100%;border-bottom:3px solid #C8102E;padding-bottom:10px;">
      <tr>
        <td>
          ${logoSrc ? `<img src="${escapeHtml(logoSrc)}" width="56" height="56" style="vertical-align:middle;" />` : ""}
          <h1 style="margin:6px 0 0;font-size:24px;color:#0f172a;">SEO Site Audit Report: ${escapeHtml(brandIdentity.brandName)}</h1>
          <div style="color:#C8102E;font-weight:bold;">${escapeHtml(result.finalUrl)}</div>
        </td>
        <td align="right" valign="top" style="font-size:12px;color:#475569;">
          <div><strong>Prepared By:</strong> ${escapeHtml(preparedBy)}</div>
          <div><strong>Audit Date:</strong> ${escapeHtml(new Date(result.auditedAt).toLocaleDateString())}</div>
          <div style="font-size:18px;font-weight:bold;color:#0f172a;margin-top:4px;">Overall Grade: ${escapeHtml(result.grade)} (${result.overallScore}/100)</div>
        </td>
      </tr>
    </table>

    <h2>Executive Summary Story</h2>
    <p><strong>${escapeHtml(executiveStory.headline)}</strong></p>
    <p>${escapeHtml(executiveStory.overviewParagraph)}</p>
    <p><strong>Key Strengths:</strong> ${escapeHtml(executiveStory.strengthsSummary)}</p>
    <p><strong>Urgent Priorities:</strong> ${escapeHtml(executiveStory.urgentPrioritiesSummary)}</p>
    <h3>30-Day Growth Roadmap</h3>
    <ul>${executiveStory.roadmap30Day.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul>

    <h2>Audit Scorecard Summary</h2>
    <table border="1" cellpadding="6" style="border-collapse:collapse;width:100%;">
      <tr style="background:#f1f5f9;">
        <th>Critical Errors</th><th>Warnings</th><th>Passed Checks</th><th>AI Citability</th><th>Mobile / Desktop Speed</th>
      </tr>
      <tr>
        <td align="center" style="color:#C8102E;font-weight:bold;">${summaryStats.criticalCount}</td>
        <td align="center" style="color:#d97706;font-weight:bold;">${summaryStats.warningCount}</td>
        <td align="center" style="color:#059669;font-weight:bold;">${summaryStats.passedCount}</td>
        <td align="center" style="font-weight:bold;">${executiveOverview.aiCitabilityScore}%</td>
        <td align="center">${executiveOverview.mobileSpeedScore}/100 Mob • ${executiveOverview.desktopSpeedScore}/100 Desk</td>
      </tr>
    </table>

    ${sectionsWordHtml}
  </body>
  </html>`;

  const filename = `seo-audit-document-${brandIdentity.domain}-${new Date().toISOString().slice(0, 10)}.doc`;
  triggerDownload(wordDoc, "application/msword;charset=utf-8", filename);
}

export function downloadMarkdownDossier(result: ComprehensiveAuditResult, agencyName?: string) {
  const preparedBy = agencyName?.trim() || "SEO Newsroom Forensic Intelligence Desk";
  let md = `# SEO Site Audit Report: ${result.brandIdentity.brandName}\n\n`;
  md += `- **Audited URL:** ${result.finalUrl}\n`;
  md += `- **Prepared By:** ${preparedBy}\n`;
  md += `- **Date:** ${new Date(result.auditedAt).toLocaleString()}\n`;
  md += `- **Overall Grade:** ${result.grade} (${result.overallScore}/100)\n`;
  md += `- **Summary:** ${result.summaryStats.criticalCount} Critical | ${result.summaryStats.warningCount} Warnings | ${result.summaryStats.passedCount} Passed\n\n`;
  md += `## Executive Summary Story\n\n${result.executiveStory.headline}\n\n${result.executiveStory.overviewParagraph}\n\n`;
  md += `### 30-Day Roadmap\n${result.executiveStory.roadmap30Day.map((s) => `- ${s}`).join("\n")}\n\n`;

  Object.values(result.categories).forEach((cat) => {
    md += `## Section ${cat.number}: ${cat.title} (${cat.score}/100 — ${cat.importance})\n\n`;
    cat.checks.forEach((chk) => {
      const icon = chk.status === "good" ? "✅" : chk.status === "warning" ? "⚠️" : "❌";
      md += `### ${icon} ${chk.code} ${chk.name}\n`;
      md += `- **Finding:** ${chk.value}\n`;
      md += `- **Issue Analysis:** ${chk.issueExplanation}\n`;
      md += `- **How to Fix:**\n${chk.howToFix.map((f) => `  - ${f}`).join("\n")}\n`;
      if (chk.codeExample) md += `\n\`\`\`html\n${chk.codeExample}\n\`\`\`\n`;
      md += `\n`;
    });
  });

  triggerDownload(md, "text/markdown;charset=utf-8", `seo-audit-${result.brandIdentity.domain}.md`);
}

export function downloadJsonDossier(result: ComprehensiveAuditResult) {
  triggerDownload(
    JSON.stringify(result, null, 2),
    "application/json;charset=utf-8",
    `seo-audit-${result.brandIdentity.domain}.json`
  );
}
