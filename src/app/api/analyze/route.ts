/**
 * POST /api/analyze
 *   - JSON  { url }                 → URL analysis
 *   - multipart form-data (file)    → PDF analysis
 * All AI calls happen here, server-side. AI_API_KEY never reaches the client.
 */
import { NextRequest, NextResponse } from "next/server";
import { analyzeDocument } from "@/lib/analyze";
import { ingestPdf, ingestUrl, IngestionError } from "@/lib/ingestion";
import { AiError } from "@/lib/gemini";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") ?? "";

    let doc;
    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json({ error: "No PDF file provided." }, { status: 400 });
      }
      if (file.type && !file.type.includes("pdf")) {
        return NextResponse.json({ error: "Please upload a PDF file." }, { status: 400 });
      }
      const buffer = Buffer.from(await file.arrayBuffer());
      doc = ingestPdf(buffer, file.name || "document.pdf");
    } else {
      const body = (await req.json().catch(() => ({}))) as { url?: string };
      if (!body.url) {
        return NextResponse.json({ error: "Please provide a URL." }, { status: 400 });
      }
      doc = await ingestUrl(body.url);
    }

    const report = await analyzeDocument(doc);
    return NextResponse.json({ report });
  } catch (err) {
    if (err instanceof IngestionError || err instanceof AiError) {
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    console.error("analyze error", err);
    return NextResponse.json(
      { error: "Something went wrong analyzing this document. Please try again." },
      { status: 500 }
    );
  }
}
