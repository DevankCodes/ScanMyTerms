/**
 * POST /api/export  { report }
 * Returns a generated PDF report (server-rendered with @react-pdf/renderer).
 * JSON export is handled client-side (no server round-trip needed).
 */
import { NextRequest, NextResponse } from "next/server";
import { renderReportPdf } from "@/lib/pdf";
import type { ScanReport } from "@/lib/types";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { report } = (await req.json()) as { report: ScanReport };
    if (!report?.documentTitle) {
      return NextResponse.json({ error: "Invalid report." }, { status: 400 });
    }
    const bytes = await renderReportPdf(report);
    const safe = report.documentTitle.replace(/[^A-Za-z0-9]/g, "_").slice(0, 60);
    return new NextResponse(bytes as any, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="ScanMyTerms_${safe}.pdf"`,
      },
    });
  } catch (err) {
    console.error("export error", err);
    return NextResponse.json({ error: "Could not generate PDF." }, { status: 500 });
  }
}
