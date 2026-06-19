/**
 * Gemini transport — server-only. Mirrors the Flutter AiAnalysisService
 * (_call / _extractJson). Key is read from process.env.AI_API_KEY and never
 * leaves the server. Same model + responseMimeType=application/json contract.
 */
import "server-only";

const GEMINI_BASE =
  "https://generativelanguage.googleapis.com/v1beta/models";
export const AI_MODEL = "gemini-2.5-flash";
export const CLASSIFIER_MODEL = "gemini-2.5-flash";
export const AI_MAX_TOKENS = 8192;
export const MAX_DOCUMENT_CHARS = 60000;

function endpointFor(model: string): string {
  return `${GEMINI_BASE}/${model}:generateContent`;
}

export class AiError extends Error {}

export type Part = { text: string } | {
  inlineData: { mimeType: string; data: string };
};

/** One generateContent call. Returns parsed JSON from the model. */
export async function callGemini(args: {
  system: string;
  parts: Part[];
  model: string;
  maxTokens: number;
}): Promise<Record<string, any>> {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) {
    throw new AiError(
      "Server is missing AI_API_KEY. Set it in your environment."
    );
  }

  let res: Response;
  try {
    res = await fetch(endpointFor(args.model), {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: args.parts }],
        systemInstruction: { parts: [{ text: args.system }] },
        generationConfig: {
          maxOutputTokens: args.maxTokens,
          temperature: 0.2,
          responseMimeType: "application/json",
        },
      }),
    });
  } catch {
    throw new AiError("Analysis failed (network error). Please try again.");
  }

  if (!res.ok) {
    const map: Record<number, string> = {
      400: "The request was rejected. Check the API key and document.",
      401: "AI authentication failed. Check the API key.",
      403: "AI authentication failed. Check the API key.",
      413: "That document is too large to analyze. Try a shorter file.",
      429: "The analysis service is busy. Please try again in a minute.",
      500: "The analysis service is temporarily unavailable.",
      503: "The analysis service is temporarily unavailable.",
    };
    throw new AiError(map[res.status] ?? "Analysis failed. Please try again.");
  }

  const data = (await res.json()) as any;

  const blockReason = data?.promptFeedback?.blockReason;
  if (blockReason) {
    throw new AiError(
      `This document was blocked by the AI safety filter (${blockReason}).`
    );
  }

  const candidates = data?.candidates;
  if (!Array.isArray(candidates) || candidates.length === 0) {
    throw new AiError("The AI returned an empty response.");
  }
  const candidate = candidates[0];
  const finish = candidate?.finishReason;
  if (finish === "SAFETY" || finish === "RECITATION") {
    throw new AiError(
      `The analysis was halted by the AI (${finish}). Try a different document.`
    );
  }

  const parts = (candidate?.content?.parts ?? []) as any[];
  const text = parts.map((p) => (typeof p?.text === "string" ? p.text : "")).join("\n");
  if (!text.trim()) {
    throw new AiError(
      finish === "MAX_TOKENS"
        ? "The response was cut off. Please try again."
        : "The AI returned an empty response."
    );
  }

  const json = extractJson(text);
  if (!json) throw new AiError("Could not parse the analysis. Please try again.");
  return json;
}

/** Mirrors _extractJson — tolerates accidental markdown fences. */
export function extractJson(text: string): Record<string, any> | null {
  let t = text.trim();
  if (t.startsWith("```")) {
    t = t.replace(/^```(json)?/gm, "").replace(/```/g, "").trim();
  }
  const start = t.indexOf("{");
  const end = t.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(t.substring(start, end + 1));
  } catch {
    return null;
  }
}
