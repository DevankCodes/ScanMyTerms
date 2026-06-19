"use client";
import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Link2, UploadCloud, Search, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { saveReport } from "@/lib/history";
import type { ScanReport } from "@/lib/types";

const STEPS = [
  "Fetching document…",
  "Identifying document type…",
  "Analyzing with AI…",
];

export function AnalyzePanel() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const stepTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const startSteps = () => {
    setStep(0);
    stepTimer.current = setInterval(
      () => setStep((s) => Math.min(s + 1, STEPS.length - 1)),
      2500
    );
  };
  const stopSteps = () => {
    if (stepTimer.current) clearInterval(stepTimer.current);
  };

  const run = useCallback(
    async (body: FormData | string) => {
      setBusy(true);
      setError(null);
      startSteps();
      try {
        const res = await fetch("/api/analyze", {
          method: "POST",
          ...(typeof body === "string"
            ? { headers: { "content-type": "application/json" }, body }
            : { body }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Analysis failed.");
        const report = data.report as ScanReport;
        saveReport(report);
        router.push(`/result/${report.id}`);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Something went wrong.");
        setBusy(false);
        stopSteps();
      }
    },
    [router]
  );

  const onUrl = () => {
    if (!url.trim()) return;
    run(JSON.stringify({ url }));
  };
  const onFile = (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    run(fd);
  };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFile(file);
  };

  return (
    <div className="w-full max-w-xl">
      <div className="glass rounded-3xl p-2">
        <div className="flex items-center gap-2 rounded-2xl bg-black/20 px-4">
          <Link2 className="h-5 w-5 shrink-0 text-white/40" />
          <input
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && onUrl()}
            disabled={busy}
            placeholder="Paste a URL — terms page, privacy policy, contract…"
            className="h-14 w-full bg-transparent text-sm outline-none placeholder:text-white/35"
          />
        </div>
      </div>

      <div className="mt-3">
        <Button onClick={onUrl} disabled={busy || !url.trim()} className="w-full">
          {busy ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {STEPS[step]}
            </>
          ) : (
            <>
              <Search className="h-4 w-4" />
              Analyze URL
            </>
          )}
        </Button>
      </div>

      <div className="my-4 flex items-center gap-3 text-xs text-white/30">
        <div className="h-px flex-1 bg-white/10" /> or <div className="h-px flex-1 bg-white/10" />
      </div>

      <motion.div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !busy && fileRef.current?.click()}
        animate={{ scale: dragging ? 1.01 : 1 }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed p-8 text-center transition-colors ${
          dragging ? "border-accent bg-accent/5" : "border-white/15 hover:border-white/30"
        } ${busy ? "pointer-events-none opacity-50" : ""}`}
      >
        <UploadCloud className="h-7 w-7 text-white/40" />
        <p className="text-sm font-medium">Drop a PDF here, or click to browse</p>
        <p className="text-xs text-white/40">Contracts, leases, policies — up to 30 MB</p>
        <input
          ref={fileRef}
          type="file"
          accept="application/pdf"
          hidden
          onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])}
        />
      </motion.div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 flex items-start gap-2 rounded-xl border border-risky/40 bg-risky/10 p-3 text-sm text-risky"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </motion.div>
      )}
    </div>
  );
}
