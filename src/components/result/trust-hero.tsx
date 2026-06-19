"use client";
import { motion } from "framer-motion";
import { Brain } from "lucide-react";
import { profileFor, riskLabel, scoreColor } from "@/lib/document-types";
import type { ScanReport } from "@/lib/types";

function ScoreRing({ score }: { score: number }) {
  const color = scoreColor(score);
  const R = 70;
  const C = 2 * Math.PI * R;
  return (
    <div className="relative h-44 w-44">
      <svg className="h-full w-full -rotate-90" viewBox="0 0 160 160">
        <circle cx="80" cy="80" r={R} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="12" />
        <motion.circle
          cx="80" cy="80" r={R} fill="none" stroke={color} strokeWidth="12"
          strokeLinecap="round" strokeDasharray={C}
          initial={{ strokeDashoffset: C }}
          animate={{ strokeDashoffset: C - (C * Math.min(score, 100)) / 100 }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          className="font-display text-5xl font-extrabold"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
        >
          {score}
        </motion.span>
        <span className="text-[10px] font-bold tracking-[0.2em] text-white/40">
          TRUST SCORE
        </span>
      </div>
    </div>
  );
}

export function TrustHero({ report }: { report: ScanReport }) {
  const color = scoreColor(report.trustScore.overall);
  const profile = profileFor(report.documentType);
  const regret = report.regretCheck;
  const regretColor =
    regret.likelihood === "high" ? "#DC2626" : regret.likelihood === "medium" ? "#D97706" : "#16A34A";
  const lowConf = report.typeConfidence < 0.55;

  return (
    <div className="relative overflow-hidden rounded-3xl glass-strong p-8">
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full blur-3xl"
        style={{ background: `${color}22` }}
      />
      <div className="relative flex flex-col items-center text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold">
          {profile.emojiIcon} {lowConf ? `Possibly ${profile.label}` : profile.label}
        </span>
        <div className="my-5">
          <ScoreRing score={report.trustScore.overall} />
        </div>
        <span
          className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-extrabold tracking-wider"
          style={{ color, backgroundColor: `${color}1f`, border: `1px solid ${color}59` }}
        >
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
          {riskLabel(report.trustScore.overall)}
        </span>
        <p className="mt-4 max-w-md text-sm text-white/60">{report.whatIsThis}</p>

        <div
          className="mt-5 flex w-full max-w-md items-start gap-2.5 rounded-xl p-3 text-left"
          style={{ backgroundColor: `${regretColor}14`, border: `1px solid ${regretColor}40` }}
        >
          <Brain className="mt-0.5 h-4 w-4 shrink-0" style={{ color: regretColor }} />
          <p className="text-xs leading-relaxed">
            <span className="font-extrabold" style={{ color: regretColor }}>
              Regret risk {regret.likelihood.toUpperCase()} ·{" "}
            </span>
            {regret.verdict}
          </p>
        </div>
      </div>
    </div>
  );
}
