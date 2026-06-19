/**
 * Document-type registry — ported verbatim from the Flutter app
 * (lib/core/constants/document_types.dart). The source of truth for HOW
 * each document type is judged. Adding a type = one entry here; the UI
 * renders the axes dynamically.
 */
export interface DocTypeProfile {
  id: string;
  label: string;
  emojiIcon: string;
  axes: string[];
  riskFocus: string[];
  regretLens: string;
}

export const UNKNOWN = "unknown";

export const DOC_TYPE_PROFILES: Record<string, DocTypeProfile> = {
  insurance_policy: {
    id: "insurance_policy", label: "Insurance Policy", emojiIcon: "🛡️",
    axes: ["Coverage clarity", "Exclusions fairness", "Claims process", "Cost & premium terms", "Cancellation rights"],
    riskFocus: ["broad exclusions hidden in definitions", "pre-existing condition carve-outs", "claim denial discretion and deadlines", "premium increase rights", "sub-limits and deductibles that gut headline coverage", "automatic renewal with rate changes"],
    regretLens: "A person regrets this when a claim is denied because of an exclusion or deadline they never read.",
  },
  loan_agreement: {
    id: "loan_agreement", label: "Loan Agreement", emojiIcon: "💸",
    axes: ["True cost (APR & fees)", "Repayment flexibility", "Default consequences", "Collateral & guarantees", "Transparency"],
    riskFocus: ["effective APR vs advertised rate, hidden fees", "prepayment penalties", "cross-default and acceleration clauses", "variable rate triggers", "personal guarantees and collateral seizure terms", "mandatory arbitration / waiver of defenses"],
    regretLens: "A person regrets this when the real cost, a penalty, or a default trigger surprises them after signing.",
  },
  employment_contract: {
    id: "employment_contract", label: "Employment Contract", emojiIcon: "💼",
    axes: ["Compensation clarity", "Termination fairness", "IP & invention rights", "Non-compete scope", "Work conditions"],
    riskFocus: ["non-compete and non-solicit breadth (time, geography, scope)", "IP assignment covering personal projects", "at-will termination vs notice and severance", "bonus/equity clawbacks and vesting cliffs", "mandatory arbitration of employment disputes", "unilateral change of duties, location or pay"],
    regretLens: "A person regrets this when they can't take their next job, lose unvested pay, or discover their side project belongs to the company.",
  },
  rental_agreement: {
    id: "rental_agreement", label: "Rental Agreement", emojiIcon: "🏠",
    axes: ["Rent & fee transparency", "Deposit protection", "Maintenance duties", "Termination & renewal", "Tenant rights"],
    riskFocus: ["deposit deduction discretion", "rent escalation and surprise fees", "repair responsibility shifted to tenant", "landlord entry rights", "early termination penalties and auto-renewal", "waiver of statutory tenant protections"],
    regretLens: "A person regrets this when they lose a deposit, face surprise fees, or are locked into a renewal they didn't notice.",
  },
  privacy_policy: {
    id: "privacy_policy", label: "Privacy Policy", emojiIcon: "🔒",
    axes: ["Data collection scope", "Sharing & selling", "User control & deletion", "Transparency", "Security practices"],
    riskFocus: ['sale or "sharing" of personal data with advertisers/brokers', "location, biometric, or sensitive-data collection", "training AI models on user data", "indefinite retention, weak deletion rights", "cross-site tracking and profiling"],
    regretLens: "A person regrets this when their data is sold, leaked, or used in ways they'd never have approved.",
  },
  terms_conditions: {
    id: "terms_conditions", label: "Terms & Conditions", emojiIcon: "📜",
    axes: ["User rights", "Liability fairness", "Content ownership", "Dispute resolution", "Account control"],
    riskFocus: ["forced arbitration and class-action waiver", "perpetual license to user content", "unilateral terms changes and account termination", "auto-renewing subscriptions and refund limits", "total liability disclaimers"],
    regretLens: "A person regrets this when they lose money, content, or legal recourse to a clause everyone skips.",
  },
  crypto_whitepaper: {
    id: "crypto_whitepaper", label: "Crypto Whitepaper", emojiIcon: "🪙",
    axes: ["Team & accountability", "Tokenomics fairness", "Technical substance", "Legal & regulatory risk", "Claim credibility"],
    riskFocus: ["anonymous team, no legal entity", "insider/team token allocation and unlock schedules", "guaranteed-return or risk-free language (scam signal)", "no working product behind buzzwords", "unclear jurisdiction and securities-law exposure", "mint/upgrade backdoors and admin keys"],
    regretLens: "A person regrets this when the token they bought turns out to be an insider exit or an unregistered security.",
  },
  investment_prospectus: {
    id: "investment_prospectus", label: "Investment Prospectus", emojiIcon: "📈",
    axes: ["Fee transparency", "Risk disclosure", "Liquidity & lock-ups", "Manager incentives", "Performance claims"],
    riskFocus: ["management/performance fees and total expense ratio", "redemption gates, lock-up periods", "conflicts of interest and related-party transactions", "leverage and concentration risk buried in footnotes", "hypothetical or cherry-picked performance figures"],
    regretLens: "A person regrets this when fees eat returns or they can't get their money out when they need it.",
  },
  government_form: {
    id: "government_form", label: "Government Form", emojiIcon: "🏛️",
    axes: ["Obligation clarity", "Penalty exposure", "Privacy of submitted data", "Deadline clarity", "Appeal rights"],
    riskFocus: ["declarations made under penalty of perjury", "deadlines and late-filing penalties", "consent to data sharing between agencies", "waivers of appeal or review rights", "irreversible elections or status changes"],
    regretLens: "A person regrets this when a missed checkbox or deadline triggers penalties or an irreversible status change.",
  },
  medical_consent: {
    id: "medical_consent", label: "Medical Consent Form", emojiIcon: "🩺",
    axes: ["Risk disclosure", "Scope of consent", "Data & specimen use", "Financial responsibility", "Right to withdraw"],
    riskFocus: ['blanket consent to "any necessary procedures"', "liability waivers for negligence", "use of tissue/data for research or commercial purposes", "surprise billing and out-of-network responsibility", "photography/recording consent"],
    regretLens: "A person regrets this when they authorized far more than the procedure they came in for, or face bills they never expected.",
  },
  legal_agreement: {
    id: "legal_agreement", label: "Legal Agreement", emojiIcon: "⚖️",
    axes: ["Obligation balance", "Liability & indemnity", "Termination rights", "Dispute resolution", "Clarity of language"],
    riskFocus: ["one-sided indemnification", "unlimited vs capped liability asymmetry", "broad confidentiality or non-disparagement", "jurisdiction and governing-law disadvantage", "evergreen renewal and termination penalties"],
    regretLens: "A person regrets this when they discover they carry the risk and the other party holds the rights.",
  },
  [UNKNOWN]: {
    id: UNKNOWN, label: "Document", emojiIcon: "📄",
    axes: ["Clarity", "Fairness to you", "Risk exposure", "Your rights", "Transparency"],
    riskFocus: ["any obligation, payment, waiver, or consent the reader takes on", "asymmetries that favor the drafting party", "deadlines, penalties, and irreversible actions"],
    regretLens: "A person regrets signing when the document binds them to something they would have rejected had they read it.",
  },
};

export function profileFor(id: string): DocTypeProfile {
  return DOC_TYPE_PROFILES[id] ?? DOC_TYPE_PROFILES[UNKNOWN];
}

/** Ported from AppTheme.scoreColor / scoreLabel. */
export function scoreColor(score: number): string {
  if (score >= 75) return "#16A34A";
  if (score >= 50) return "#D97706";
  return "#DC2626";
}
export function scoreLabel(score: number): string {
  if (score >= 75) return "Safe";
  if (score >= 50) return "Moderate";
  return "Risky";
}
export function riskLabel(score: number): string {
  if (score >= 75) return "LOW RISK";
  if (score >= 50) return "MODERATE RISK";
  return "HIGH RISK";
}
