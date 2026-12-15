"use client";

import React from "react";
import type { ComprehensiveAuditResult } from "@/lib/seo-audit-types";
import { BrandLogoBadge, ScorePrism3D } from "./AuditVisuals3D";

interface AuditPrintDossierProps {
  result: ComprehensiveAuditResult;
  agencyName?: string;
}

/**
 * Dedicated multi-page A4 print/PDF executive dossier with clean editorial typography.
 */
export function AuditPrintDossier({ result, agencyName }: AuditPrintDossierProps) {
  const { brandIdentity, executiveStory, executiveOverview, summaryStats, categories } = result;
  const preparedBy = agencyName?.trim() || "SEO Newsroom Forensic Intelligence Desk";

  const priorityIssues = Object.values(categories)
    .flatMap((c) => c.checks.map((chk) => ({ ...chk, categoryTitle: c.title })))
    .filter((chk) => chk.status !== "good")
    .sort((a, b) => (a.status === "error" ? -1 : 1));

  return (
    <div className="hidden print:block bg-white text-slate-900 font-sans leading-relaxed">
      {/* PAGE 1: COVER & EXECUTIVE BRIEF */}
      <div className="pb-5 border-b-4 border-red-600 mb-6 flex items-center justify-between">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-red-600">
            Official Technical &amp; AEO Audit Dossier
          </div>
          <div className="font-display font-extrabold text-2xl text-slate-900 mt-0.5">
            {preparedBy}
          </div>
        </div>
        <div className="text-right text-xs text-slate-500">
          <div>Generated: {new Date(result.auditedAt).toLocaleString()}</div>
          <div>Checks Executed: {summaryStats.totalChecks} Audits</div>
        </div>
      </div>

      {/* Co-Branded Target Website Card */}
      <div className="rounded-2xl border-2 border-slate-200 p-6 mb-6 bg-slate-50 flex items-center justify-between gap-6">
        <div className="flex items-center gap-4 min-w-0">
          <BrandLogoBadge brand={brandIdentity} size="lg" />
          <div className="min-w-0">
            <div className="text-xs uppercase tracking-wider text-slate-500 font-bold">
              Audited Target Website
            </div>
            <h1 className="font-display font-extrabold text-3xl text-slate-900 leading-tight">
              {brandIdentity.brandName}
            </h1>
            <div className="text-xs text-red-600 font-semibold break-all mt-0.5">
              {result.finalUrl}
            </div>
            <div className="text-xs text-slate-600 mt-1">
              {brandIdentity.siteDescription}
            </div>
          </div>
        </div>

        <div className="shrink-0">
          <ScorePrism3D score={result.overallScore} grade={result.grade} size={138} />
        </div>
      </div>

      {/* Executive 4-Card Summary */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <div className="p-3.5 rounded-xl border border-rose-200 bg-rose-50 text-center">
          <div className="font-display text-2xl font-extrabold text-rose-600">{summaryStats.criticalCount}</div>
          <div className="text-[11px] font-bold uppercase text-rose-800">Critical Errors</div>
        </div>
        <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50 text-center">
          <div className="font-display text-2xl font-extrabold text-amber-600">{summaryStats.warningCount}</div>
          <div className="text-[11px] font-bold uppercase text-amber-800">Warnings</div>
        </div>
        <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 text-center">
          <div className="font-display text-2xl font-extrabold text-emerald-600">{summaryStats.passedCount}</div>
          <div className="text-[11px] font-bold uppercase text-emerald-800">Passed Audits</div>
        </div>
        <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-100 text-center">
          <div className="font-display text-2xl font-extrabold text-slate-900">{executiveOverview.aiCitabilityScore}%</div>
          <div className="text-[11px] font-bold uppercase text-slate-600">AI Citability</div>
        </div>
      </div>

      {/* Executive Story & 30-Day Roadmap */}
      <div className="border border-slate-200 rounded-2xl p-5 mb-6 space-y-3">
        <h2 className="font-display font-bold text-lg text-slate-900 border-b border-slate-200 pb-2">
          Executive Diagnostic Story &amp; Strategic Summary
        </h2>
        <p className="text-sm font-bold text-slate-900">{executiveStory.headline}</p>
        <p className="text-xs text-slate-700 leading-relaxed">{executiveStory.overviewParagraph}</p>
        <div className="grid grid-cols-2 gap-4 pt-1">
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
            <div className="text-xs font-bold text-emerald-800 uppercase mb-1">Key Strengths</div>
            <p className="text-xs text-slate-700 leading-relaxed">{executiveStory.strengthsSummary}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200">
            <div className="text-xs font-bold text-rose-800 uppercase mb-1">Urgent Priorities</div>
            <p className="text-xs text-slate-700 leading-relaxed">{executiveStory.urgentPrioritiesSummary}</p>
          </div>
        </div>
        <div className="pt-2">
          <div className="text-xs font-bold uppercase text-slate-800 mb-1">
            30-Day Remediation &amp; Growth Roadmap
          </div>
          <ul className="list-disc pl-5 space-y-1 text-xs text-slate-700">
            {executiveStory.roadmap30Day.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* 10-Area Health Matrix Scorecard */}
      <div className="border border-slate-200 rounded-2xl p-5 mb-6" style={{ breakInside: "avoid" }}>
        <h2 className="font-display font-bold text-lg text-slate-900 border-b border-slate-200 pb-2 mb-3">
          10-Pillar Scorecard Overview
        </h2>
        <div className="grid grid-cols-2 gap-2.5">
          {Object.values(categories).map((cat) => (
            <div key={cat.id} className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 bg-slate-50 text-xs">
              <span className="font-semibold text-slate-800">
                {cat.number}. {cat.title}
              </span>
              <span
                className={`font-bold px-2.5 py-0.5 rounded-full ${
                  cat.score >= 85
                    ? "bg-emerald-100 text-emerald-800"
                    : cat.score >= 70
                    ? "bg-amber-100 text-amber-800"
                    : "bg-rose-100 text-rose-800"
                }`}
              >
                {cat.score}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Priority Fix Action Matrix */}
      {priorityIssues.length > 0 && (
        <div className="mb-8" style={{ breakBefore: "page" }}>
          <h2 className="font-display font-bold text-xl text-slate-900 border-b-2 border-red-600 pb-2 mb-4">
            Priority Action Matrix (Issues &amp; Immediate Fixes)
          </h2>
          <div className="space-y-3">
            {priorityIssues.map((issue, idx) => (
              <div
                key={`${issue.id}-${idx}`}
                className="p-4 rounded-xl border border-slate-300 bg-white space-y-1.5"
                style={{ breakInside: "avoid" }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-bold text-slate-900">
                    {issue.code} {issue.name}
                  </span>
                  <span
                    className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                      issue.status === "error" ? "bg-rose-600 text-white" : "bg-amber-500 text-white"
                    }`}
                  >
                    {issue.status === "error" ? "Critical Issue" : "Warning"} • {issue.categoryTitle}
                  </span>
                </div>
                <div className="text-xs text-slate-800">
                  <strong>Detected:</strong> {issue.value}
                </div>
                <p className="text-xs text-slate-700">
                  <strong>Issue Impact:</strong> {issue.issueExplanation}
                </p>
                <div className="text-xs text-slate-800">
                  <strong>How to Sort Out:</strong> {issue.howToFix.join(" → ")}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* FULL A-TO-Z ALL 10 AUDIT SECTIONS */}
      <div className="space-y-6" style={{ breakBefore: "page" }}>
        <div className="border-b-2 border-slate-900 pb-2">
          <h2 className="font-display font-extrabold text-2xl text-slate-900">
            Complete A-to-Z 10-Area Audit Inspection
          </h2>
          <p className="text-xs text-slate-600">
            Detailed diagnostic findings, issue analysis, and step-by-step solutions for {brandIdentity.brandName}.
          </p>
        </div>

        {Object.values(categories).map((cat) => (
          <div key={cat.id} className="space-y-3 pt-2">
            <div className="flex items-center justify-between border-b border-red-600 pb-1.5" style={{ breakAfter: "avoid" }}>
              <div>
                <h3 className="font-display font-bold text-lg text-slate-900">
                  Section {cat.number}: {cat.title}
                </h3>
                <p className="text-xs text-slate-600">{cat.storyNote}</p>
              </div>
              <div className="text-xs font-bold px-3 py-1 rounded-lg bg-slate-900 text-white">
                Score: {cat.score}/100 ({cat.importance})
              </div>
            </div>

            <div className="space-y-2.5">
              {cat.checks.map((chk) => (
                <div
                  key={chk.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5"
                  style={{ breakInside: "avoid" }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-xs font-bold text-slate-900">
                      {chk.code} {chk.name}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full ${
                        chk.status === "good"
                          ? "bg-emerald-100 text-emerald-800"
                          : chk.status === "warning"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {chk.status === "good" ? "Passed" : chk.status === "warning" ? "Warning" : "Failed"}
                    </span>
                  </div>

                  <div className="text-xs text-slate-800">
                    <strong>Finding:</strong> {chk.value}
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <strong>Analysis:</strong> {chk.issueExplanation}
                  </p>
                  <div className="text-xs text-slate-900 leading-relaxed">
                    <strong>Solution:</strong> {chk.howToFix.join(" | ")}
                  </div>
                  {chk.codeExample && (
                    <pre className="mt-1 p-2.5 rounded-lg bg-slate-900 text-slate-100 font-mono text-[10px] whitespace-pre-wrap">
                      {chk.codeExample}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Attribution */}
      <div className="mt-8 pt-3 border-t border-slate-300 flex items-center justify-between text-xs text-slate-500">
        <span>Prepared for {brandIdentity.brandName} ({brandIdentity.domain})</span>
        <span>Audited by {preparedBy}</span>
      </div>
    </div>
  );
}
