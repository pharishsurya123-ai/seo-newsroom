export interface AuditCheckItem {
  id: string;
  code: string;
  name: string;
  status: "good" | "warning" | "error";
  severity: "critical" | "high" | "medium" | "low";
  value: string;
  issueExplanation: string;
  howToFix: string[];
  codeExample?: string;
}

export interface AuditCategorySection {
  id: string;
  number: number;
  title: string;
  score: number;
  importance: "Critical" | "High" | "Medium";
  summary: string;
  storyNote: string;
  checks: AuditCheckItem[];
}

export interface BrandIdentity {
  brandName: string;
  domain: string;
  logoUrl: string | null;
  logoDataUri: string | null;
  faviconUrl: string | null;
  ogImage: string | null;
  ogImageDataUri: string | null;
  themeColor: string | null;
  siteDescription: string;
  socialProfiles: string[];
  detectedLanguage: string | null;
}

export interface ExecutiveStory {
  headline: string;
  overviewParagraph: string;
  strengthsSummary: string;
  urgentPrioritiesSummary: string;
  roadmap30Day: string[];
}

export interface ComprehensiveAuditResult {
  url: string;
  finalUrl: string;
  redirected: boolean;
  domain: string;
  auditedAt: string;
  statusCode: number;
  loadTimeMs: number;
  overallScore: number;
  grade: "A+" | "A" | "B" | "C" | "D" | "F";
  healthLabel: string;
  brandIdentity: BrandIdentity;
  executiveStory: ExecutiveStory;
  summaryStats: {
    criticalCount: number;
    warningCount: number;
    passedCount: number;
    totalChecks: number;
  };
  categories: {
    technicalSeo: AuditCategorySection;
    onPageSeo: AuditCategorySection;
    coreWebVitals: AuditCategorySection;
    contentQuality: AuditCategorySection;
    internalLinking: AuditCategorySection;
    backlinkProfile: AuditCategorySection;
    mobileUsability: AuditCategorySection;
    schemaMarkup: AuditCategorySection;
    internationalLocal: AuditCategorySection;
    aeoGeoAiSearch: AuditCategorySection;
  };
  executiveOverview: {
    wordCount: number;
    topKeywords: { word: string; count: number; density: string }[];
    pageTitle: string;
    metaDescription: string;
    h1Text: string;
    h2Count: number;
    h3Count: number;
    totalImages: number;
    missingAltImages: number;
    totalLinks: number;
    internalLinks: number;
    externalLinks: number;
    schemaTypes: string[];
    ttfbMs: number;
    simulatedLcpMs: number;
    simulatedCls: number;
    simulatedInpMs: number;
    mobileSpeedScore: number;
    desktopSpeedScore: number;
    htmlSizeKb: number;
    textToHtmlRatio: number;
    aiCitabilityScore: number;
    robotsAllowsAiBots: boolean;
  };
}
