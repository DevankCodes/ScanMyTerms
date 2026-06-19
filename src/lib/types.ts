/** Mirrors the Flutter ScanReport schema v2 (lib/data/models/scan_report.dart). */
export interface CategoryScore {
  label: string;
  score: number;
  explanation: string;
}
export interface TrustScore {
  overall: number;
  rationale: string;
  categories: CategoryScore[];
}
export interface RegretCheck {
  likelihood: "low" | "medium" | "high";
  verdict: string;
}
export interface RiskAlert {
  type: string;
  severity: "high" | "medium" | "low";
  title: string;
  clauseExcerpt: string;
  detail: string;
  whyItMatters: string;
}
export interface ScanReport {
  schema: 2;
  id: string;
  source: string;
  sourceKind: "url" | "pdf";
  scannedAt: string; // ISO
  documentType: string;
  typeConfidence: number;
  readerRole: string;
  documentTitle: string;
  whatIsThis: string;
  trustScore: TrustScore;
  regretCheck: RegretCheck;
  benefits: string[];
  concerns: string[];
  mustRead: RiskAlert[];
  agreeingTo: string[];
  summary30s: string;
  summary2m: string;
  summaryDetailed: string;
  recommendedActions: string[];
}

const str = (v: unknown): string => (typeof v === "string" ? v : "");
const strList = (v: unknown): string[] =>
  Array.isArray(v) ? v.map((e) => String(e)) : [];
const clampInt = (v: unknown): number => {
  const n = typeof v === "number" ? v : Number(v);
  if (Number.isNaN(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
};

/** Build a ScanReport from raw AI JSON — mirrors ScanReport.fromAi. */
export function reportFromAi(args: {
  ai: Record<string, any>;
  source: string;
  sourceKind: "url" | "pdf";
  documentType: string;
  typeConfidence: number;
  readerRole: string;
}): ScanReport {
  const { ai, source, sourceKind, documentType, typeConfidence, readerRole } = args;
  const ts = (ai.trust_score ?? {}) as Record<string, any>;
  const rc = (ai.regret_check ?? {}) as Record<string, any>;
  const likelihood = ["low", "medium", "high"].includes(rc.likelihood)
    ? rc.likelihood
    : "medium";
  return {
    schema: 2,
    id: Date.now().toString(),
    source,
    sourceKind,
    scannedAt: new Date().toISOString(),
    documentType,
    typeConfidence,
    readerRole,
    documentTitle: str(ai.document_title) || source,
    whatIsThis: str(ai.what_is_this),
    trustScore: {
      overall: clampInt(ts.overall),
      rationale: str(ts.rationale),
      categories: Array.isArray(ts.categories)
        ? ts.categories.map((c: any) => ({
            label: str(c.label),
            score: clampInt(c.score),
            explanation: str(c.explanation),
          }))
        : [],
    },
    regretCheck: { likelihood, verdict: str(rc.verdict) },
    benefits: strList(ai.benefits),
    concerns: strList(ai.concerns),
    mustRead: Array.isArray(ai.must_read)
      ? ai.must_read.map((m: any) => ({
          type: str(m.type) || "other",
          severity: ["high", "medium", "low"].includes(m.severity)
            ? m.severity
            : "medium",
          title: str(m.title),
          clauseExcerpt: str(m.clause_excerpt),
          detail: str(m.detail),
          whyItMatters: str(m.why_it_matters),
        }))
      : [],
    agreeingTo: strList(ai.agreeing_to),
    summary30s: str(ai.summary_30s),
    summary2m: str(ai.summary_2m),
    summaryDetailed: str(ai.summary_detailed),
    recommendedActions: strList(ai.recommended_actions),
  };
}
