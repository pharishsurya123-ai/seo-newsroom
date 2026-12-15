"use client";

import React, { Suspense } from "react";
import { ComprehensiveSiteAudit } from "./ComprehensiveSiteAudit";

export function SeoCheckerTool() {
  return (
    <Suspense fallback={<div className="p-10 text-center font-mono text-sm">Loading Site Audit Engine...</div>}>
      <ComprehensiveSiteAudit />
    </Suspense>
  );
}
