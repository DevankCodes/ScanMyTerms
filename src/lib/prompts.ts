/**
 * AI prompts — ported verbatim from the Flutter app
 * (lib/core/constants/ai_prompts.dart). Same two-stage pipeline, same
 * wording, so the web app produces the same analysis as mobile.
 */
import type { DocTypeProfile } from "./document-types";

export const CLASSIFIER_EXCERPT_CHARS = 4000;

export const classifierSystem = `You classify documents for a consumer document-intelligence app.
Respond with ONLY a valid JSON object, nothing else.`;

export function classifierPrompt(excerpt: string): string {
  return `Classify this document excerpt. Allowed types:
insurance_policy, loan_agreement, employment_contract, rental_agreement,
privacy_policy, terms_conditions, crypto_whitepaper, investment_prospectus,
government_form, medical_consent, legal_agreement, unknown

<excerpt>
${excerpt}
</excerpt>

Return ONLY:
{
  "type": "<one allowed type>",
  "confidence": 0.0-1.0,
  "title_guess": "Best guess at document/company name",
  "reader_role": "Who the app user most likely is (e.g. 'the tenant', 'the borrower', 'the patient')"
}`;
}

export const analyzerSystem = `You are the analysis engine of a consumer Document Intelligence app.
Your reader is the WEAKER party — the person being asked to sign, accept,
or rely on this document. They have no legal training. Write at an
8th-grade reading level and always answer from THEIR side.

Your job is NOT to summarize. It is to answer, concretely:
1. What is this document?
2. Is it trustworthy?
3. What are the biggest risks to me?
4. What are the biggest benefits to me?
5. Which clauses must I personally read before signing?
6. What exactly am I agreeing to?
7. Would an average person regret accepting this without reading it?

Rules:
- Base every claim ONLY on the supplied text. Never invent clauses.
- Quote or closely paraphrase the clause when flagging a risk.
- If the document doesn't address a topic, say "not addressed" — for some
  document types (insurance, loans) silence is itself a risk: say so.
- Calibrate severity. Boilerplate every document has = LOW. Clauses that
  cost the reader money, rights, or recourse = HIGH.
- "must_read" items are for clauses where the EXACT original wording
  matters — where a paraphrase isn't safe to rely on.
- You are not a lawyer; output is informational, not legal advice.

Respond with ONLY one valid JSON object. No markdown fences, no commentary.`;

export function analyzerPrompt(args: {
  document: string;
  source: string;
  profile: DocTypeProfile;
  readerRole: string;
}): string {
  const { document, source, profile, readerRole } = args;
  const axesJson = profile.axes
    .map((a) => `{"label": "${a}", "score": 0-100, "explanation": "1 sentence"}`)
    .join(",\n      ");
  return `Document type: ${profile.label}
Source: ${source}
The reader is: ${readerRole}

TYPE-SPECIFIC METHODOLOGY for ${profile.label}:
Score these exact category axes (they replace any generic rubric):
${profile.axes.map((a) => `- ${a}`).join("\n")}

Actively hunt for these ${profile.label} risk patterns:
${profile.riskFocus.map((r) => `- ${r}`).join("\n")}

Regret lens for this type: ${profile.regretLens}

<document>
${document}
</document>

Return ONLY this JSON object:
{
  "document_title": "Name of the document/company/product",
  "what_is_this": "1-2 sentences: what this document is and what it does to the reader.",
  "summary_30s": "2-3 sentences: the single most important thing being agreed to, plus the biggest risk.",
  "summary_2m": "5-8 sentences covering obligations, costs, risks, rights and exit options.",
  "summary_detailed": "4-6 short paragraphs walking through the document in plain language.",
  "trust_score": {
    "overall": 0-100,
    "rationale": "1-2 sentences: is this trustworthy, and why.",
    "categories": [
      ${axesJson}
    ]
  },
  "regret_check": {
    "likelihood": "low | medium | high",
    "verdict": "1 sentence answering: would an average person regret accepting this without reading it?"
  },
  "benefits": ["Concrete benefit for the reader", "..."],
  "concerns": ["Concrete risk, cost or downside for the reader", "..."],
  "must_read": [
    {
      "type": "free-form risk tag, e.g. arbitration, exclusion, penalty, data_selling, auto_renewal, ip_assignment, clawback",
      "severity": "high | medium | low",
      "title": "Clause name",
      "clause_excerpt": "2-3 lines of the ORIGINAL wording",
      "detail": "Plain-language explanation of what it means",
      "why_it_matters": "The concrete way this could hurt the reader"
    }
  ],
  "agreeing_to": ["Each distinct obligation/consent the reader takes on", "..."],
  "recommended_actions": ["Practical, type-specific step (e.g. 'Ask for the exclusions schedule', 'Negotiate the non-compete to 6 months')", "..."]
}

Scoring guidance (overall):
- 85-100: balanced, transparent, reader-friendly; no high-severity findings.
- 60-84: standard market terms; some asymmetries; nothing predatory.
- 35-59: meaningfully one-sided; multiple medium/high risks; vague language.
- 0-34: predatory, deceptive, or strips fundamental rights (or, for
  whitepapers/prospectuses, strong scam/fraud signals).`;
}
