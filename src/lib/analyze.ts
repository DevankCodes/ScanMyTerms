/**
 * Two-stage analysis pipeline — server-only. Mirrors the Flutter
 * AiAnalysisService.analyze: classify (cheap) → inject rubric → analyze.
 */
import "server-only";
import {
  AI_MAX_TOKENS, AI_MODEL, CLASSIFIER_MODEL, callGemini, type Part,
} from "./gemini";
import {
  CLASSIFIER_EXCERPT_CHARS, analyzerPrompt, analyzerSystem,
  classifierPrompt, classifierSystem,
} from "./prompts";
import { DOC_TYPE_PROFILES, UNKNOWN, profileFor } from "./document-types";
import { excerpt, type IngestedDocument } from "./ingestion";
import { reportFromAi, type ScanReport } from "./types";

function buildParts(doc: IngestedDocument, prompt: string): Part[] {
  const parts: Part[] = [];
  if (doc.sourceKind === "pdf" && doc.pdfBase64) {
    parts.push({ inlineData: { mimeType: "application/pdf", data: doc.pdfBase64 } });
  }
  parts.push({ text: prompt });
  return parts;
}

export type ProgressSink = (step: string) => void;

export async function analyzeDocument(
  doc: IngestedDocument,
  onProgress?: ProgressSink
): Promise<ScanReport> {
  // ---- STAGE 1: classify ----
  onProgress?.("Identifying document type…");
  const classifyJson = await callGemini({
    system: classifierSystem,
    parts: buildParts(doc, classifierPrompt(excerpt(doc, CLASSIFIER_EXCERPT_CHARS))),
    model: CLASSIFIER_MODEL,
    maxTokens: 1024,
  });
  const rawType = typeof classifyJson.type === "string" ? classifyJson.type : UNKNOWN;
  const typeId = DOC_TYPE_PROFILES[rawType] ? rawType : UNKNOWN;
  const confidence =
    typeof classifyJson.confidence === "number" ? classifyJson.confidence : 0.5;
  const readerRole =
    typeof classifyJson.reader_role === "string"
      ? classifyJson.reader_role
      : "the reader";
  const profile = profileFor(typeId);

  // ---- STAGE 2: analyze with injected rubric ----
  onProgress?.(`Analyzing as ${profile.label}…`);
  const analysisJson = await callGemini({
    system: analyzerSystem,
    parts: buildParts(
      doc,
      analyzerPrompt({
        document: doc.text ?? "(see attached document)",
        source: doc.source,
        profile,
        readerRole,
      })
    ),
    model: AI_MODEL,
    maxTokens: AI_MAX_TOKENS,
  });

  return reportFromAi({
    ai: analysisJson,
    source: doc.source,
    sourceKind: doc.sourceKind,
    documentType: typeId,
    typeConfidence: confidence,
    readerRole,
  });
}
