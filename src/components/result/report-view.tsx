"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FileDown, FileJson, Share2, Check, Loader2 } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { TrustHero } from "./trust-hero";
import { MustRead } from "./must-read";
import { RiskRail } from "./risk-rail";
import { CategoryBreakdown } from "./category-breakdown";
import { TintedList } from "./tinted-list";
import { SummaryDrawer } from "./summary-drawer";
import { getReport } from "@/lib/history";
import type { ScanReport } from "@/lib/types";

const wrap = (i: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { delay: 0.1 + i * 0.08 },
});

export function ReportView({ id }: { id: string }) {
  const router = useRouter();
  const [report, setReport] = useState<ScanReport | null | undefined>(undefined);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setReport(getReport(id));
  }, [id]);

  if (report === undefined) {
    return (
      <Center>
        <Loader2 className="h-6 w-6 animate-spin text-white/40" />
      </Center>
    );
  }
  if (report === null) {
    return (
      <Center>
        <div className="text-center">
          <p className="text-white/60">This report isn't on this device.</p>
          <Button className="mt-4" onClick={() => router.push("/")}>
            Analyze a document
          </Button>
        </div>
      </Center>
    );
  }

  const exportPdf = async () => {
    setPdfBusy(true);
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ report }),
      });
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ScanMyTerms_${report.documentTitle.replace(/[^A-Za-z0-9]/g, "_")}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setPdfBusy(false);
    }
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `ScanMyTerms_${report.documentTitle.replace(/[^A-Za-z0-9]/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const share = async () => {
    const shareUrl = `${window.location.origin}/result/${report.id}`;
    if (navigator.share) {
      await navigator.share({ title: `Scan My Terms — ${report.documentTitle}`, url: shareUrl }).catch(() => {});
    } else {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 pb-24 pt-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h1 className="truncate font-display text-lg font-bold">{report.documentTitle}</h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={exportPdf} disabled={pdfBusy}>
              {pdfBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
              PDF
            </Button>
            <Button variant="outline" size="sm" onClick={exportJson}>
              <FileJson className="h-4 w-4" /> JSON
            </Button>
            <Button variant="outline" size="sm" onClick={share}>
              {copied ? <Check className="h-4 w-4 text-safe" /> : <Share2 className="h-4 w-4" />}
              {copied ? "Copied" : "Share"}
            </Button>
          </div>
        </div>

        <div className="space-y-6">
          <motion.div {...wrap(0)}><TrustHero report={report} /></motion.div>
          <motion.div {...wrap(1)}><MustRead report={report} /></motion.div>
          <motion.div {...wrap(2)}><RiskRail report={report} /></motion.div>
          <motion.div {...wrap(3)}><CategoryBreakdown report={report} /></motion.div>
          <motion.div {...wrap(4)}>
            <TintedList title="Benefits for you" items={report.benefits} positive />
          </motion.div>
          <motion.div {...wrap(5)}>
            <TintedList title="Concerns" items={report.concerns} positive={false} />
          </motion.div>
          {report.agreeingTo.length > 0 && (
            <motion.div {...wrap(6)}>
              <section>
                <h2 className="mb-3 font-display text-lg font-bold">What you're agreeing to</h2>
                <ul className="space-y-2">
                  {report.agreeingTo.map((t, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-sm text-white/75">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                      {t}
                    </li>
                  ))}
                </ul>
              </section>
            </motion.div>
          )}
          <motion.div {...wrap(7)}><SummaryDrawer report={report} /></motion.div>

          <p className="pt-4 text-center text-xs text-white/30">
            Scan My Terms provides AI-generated summaries for informational
            purposes only and does not constitute legal advice.
          </p>
        </div>
      </main>
    </>
  );
}

function Center({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <div className="flex min-h-[60vh] items-center justify-center px-4">{children}</div>
    </>
  );
}
