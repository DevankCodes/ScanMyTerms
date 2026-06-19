"use client";
import { motion } from "framer-motion";
import { AlertTriangle, Info } from "lucide-react";
import type { RiskAlert, ScanReport } from "@/lib/types";

export function MustRead({ report }: { report: ScanReport }) {
  const items = [...report.mustRead]
    .sort((a, b) => rank(a.severity) - rank(b.severity))
    .filter((a) => a.severity === "high" || a.severity === "medium")
    .slice(0, 5);
  if (items.length === 0) return null;

  return (
    <section>
      <div className="mb-1 flex items-center gap-2">
        <AlertTriangle className="h-5 w-5 text-moderate" />
        <h2 className="font-display text-xl font-bold">Read these yourself</h2>
      </div>
      <p className="mb-4 text-sm text-white/50">
        AI flagged these as too important to skim. Check the original wording
        before you accept.
      </p>
      <div className="space-y-3">
        {items.map((a, i) => (
          <MustReadCard key={i} alert={a} index={i} />
        ))}
      </div>
    </section>
  );
}

function MustReadCard({ alert, index }: { alert: RiskAlert; index: number }) {
  const high = alert.severity === "high";
  const c = high ? "#DC2626" : "#D97706";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      className="rounded-2xl p-[1.5px]"
      style={{ background: `linear-gradient(135deg, ${c}99, ${c}1f)` }}
    >
      <div className="rounded-[14px] bg-[#14181F] p-5">
        <div className="flex items-center justify-between gap-2">
          <span
            className="rounded-full px-2.5 py-1 text-[10px] font-extrabold tracking-wide"
            style={{ color: c, backgroundColor: `${c}24`, border: `1px solid ${c}73` }}
          >
            {high ? "HIGH RISK" : "MEDIUM RISK"}
          </span>
          <span className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-white/50">
            {high ? "READ BEFORE ACCEPTING" : "WORTH REVIEWING"}
          </span>
        </div>
        <h3 className="mt-3 font-display text-lg font-semibold">{alert.title}</h3>
        {alert.clauseExcerpt && (
          <blockquote
            className="mt-2.5 rounded-lg bg-white/[0.04] px-3.5 py-2.5 text-sm italic text-white/55"
            style={{ borderLeft: `3px solid ${c}` }}
          >
            "{alert.clauseExcerpt}"
          </blockquote>
        )}
        <p className="mt-3 text-sm text-white/80">{alert.detail}</p>
        {alert.whyItMatters && (
          <div className="mt-2.5 flex items-start gap-1.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0" style={{ color: c }} />
            <p className="text-sm text-white/55">
              <span className="font-bold text-white/80">Why it matters: </span>
              {alert.whyItMatters}
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function rank(s: string) {
  return s === "high" ? 0 : s === "medium" ? 1 : 2;
}
