/**
 * Document ingestion — server-only. Ports the Flutter
 * DocumentIngestionService: URL normalize → fetch → readable-text
 * extraction (cheerio) → legal-page discovery fallback; and PDF → base64.
 */
import "server-only";
import * as cheerio from "cheerio";
import { MAX_DOCUMENT_CHARS } from "./gemini";

export class IngestionError extends Error {}

export interface IngestedDocument {
  source: string;
  sourceKind: "url" | "pdf";
  text?: string;
  pdfBase64?: string;
  documentLabels?: string[];
}

const MAX_PDF_BYTES = 30 * 1024 * 1024;

export function normalizeUrl(input: string): string {
  let u = input.trim();
  if (!u) throw new IngestionError("Please enter a URL.");
  if (!u.startsWith("http://") && !u.startsWith("https://")) u = `https://${u}`;
  let parsed: URL;
  try {
    parsed = new URL(u);
  } catch {
    throw new IngestionError("That doesn't look like a valid URL.");
  }
  if (!parsed.hostname.includes(".")) {
    throw new IngestionError("That doesn't look like a valid URL.");
  }
  return parsed.toString();
}

const HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (compatible; ScanMyTerms/1.0; +https://scanmyterms.app)",
  Accept: "text/html,application/xhtml+xml,application/pdf",
};

async function fetchUrl(url: string): Promise<Response | null> {
  try {
    const res = await fetch(url, {
      headers: HEADERS,
      redirect: "follow",
      signal: AbortSignal.timeout(20000),
    });
    return res.ok ? res : null;
  } catch {
    return null;
  }
}

/** Mirrors extractReadableText: strip chrome, prefer main/article, collapse ws. */
export function extractReadableText(html: string): string {
  const $ = cheerio.load(html);
  $(
    "script, style, nav, header, footer, iframe, noscript, svg, form, button, [role=navigation], [aria-hidden=true]"
  ).remove();
  const root = $("main").first().length
    ? $("main").first()
    : $("article").first().length
    ? $("article").first()
    : $("body");
  const text = root.text();
  return text
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function truncate(text: string): string {
  return text.length <= MAX_DOCUMENT_CHARS
    ? text
    : text.substring(0, MAX_DOCUMENT_CHARS) + "\n[Document truncated for analysis]";
}

const LEGAL_PATTERNS: Record<string, string[]> = {
  "Terms & Conditions": [
    "terms", "terms-of-service", "terms-of-use", "tos", "conditions",
    "user-agreement", "legal/terms", "eula",
  ],
  "Privacy Policy": ["privacy", "privacy-policy", "data-policy"],
  "Cookie Policy": ["cookie", "cookies"],
};

async function discoverLegalPages(
  url: string,
  homeHtml: string
): Promise<IngestedDocument | null> {
  const $ = cheerio.load(homeHtml);
  const base = new URL(url);
  const found: Record<string, string> = {};

  $("a[href]").each((_, el) => {
    const href = $(el).attr("href") ?? "";
    const text = $(el).text().toLowerCase().trim();
    const hay = `${href.toLowerCase()} ${text}`;
    for (const [label, pats] of Object.entries(LEGAL_PATTERNS)) {
      if (found[label]) continue;
      if (pats.some((p) => hay.includes(p))) {
        try {
          const resolved = new URL(href, base).toString();
          if (resolved.startsWith("http")) found[label] = resolved;
        } catch {
          /* ignore bad href */
        }
      }
    }
  });

  const labels = Object.keys(found);
  if (labels.length === 0) return null;

  const parts: string[] = [];
  const usedLabels: string[] = [];
  for (const [label, link] of Object.entries(found)) {
    const res = await fetchUrl(link);
    if (!res) continue;
    const text = extractReadableText(await res.text());
    if (text.length > 400) {
      usedLabels.push(label);
      parts.push(`===== ${label} (${link}) =====\n${text}\n`);
    }
  }
  if (usedLabels.length === 0) return null;
  return {
    source: url,
    sourceKind: "url",
    text: truncate(parts.join("\n")),
    documentLabels: usedLabels,
  };
}

export async function ingestUrl(rawUrl: string): Promise<IngestedDocument> {
  const url = normalizeUrl(rawUrl);
  const res = await fetchUrl(url);
  if (!res) {
    throw new IngestionError(
      "Could not reach that URL. Check the address and your connection."
    );
  }

  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("pdf") || url.toLowerCase().endsWith(".pdf")) {
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > MAX_PDF_BYTES)
      throw new IngestionError("That PDF is larger than 30 MB.");
    return { source: url, sourceKind: "pdf", pdfBase64: buf.toString("base64") };
  }

  const html = await res.text();
  const pageText = extractReadableText(html);

  if (pageText.length >= 1500) {
    return { source: url, sourceKind: "url", text: truncate(pageText) };
  }

  const discovered = await discoverLegalPages(url, html);
  if (discovered) return discovered;

  if (pageText.length >= 400) {
    return { source: url, sourceKind: "url", text: truncate(pageText) };
  }
  throw new IngestionError(
    "Couldn't extract readable text from that page. If it's an app or " +
      "JS-only site, try its policy URL directly or upload a PDF."
  );
}

/** PDF upload → base64 (Gemini reads it natively, like the mobile app). */
export function ingestPdf(buffer: Buffer, filename: string): IngestedDocument {
  if (buffer.length > MAX_PDF_BYTES)
    throw new IngestionError("That PDF is larger than 30 MB.");
  return {
    source: filename,
    sourceKind: "pdf",
    pdfBase64: buffer.toString("base64"),
  };
}

export function excerpt(doc: IngestedDocument, chars: number): string {
  if (!doc.text) return "(see attached document)";
  return doc.text.length <= chars ? doc.text : doc.text.substring(0, chars);
}
