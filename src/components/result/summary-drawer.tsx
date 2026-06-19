"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ChevronDown } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { ScanReport } from "@/lib/types";

export function SummaryDrawer({ report }: { report: ScanReport }) {
  const [open, setOpen] = useState(false);
  const [depth, setDepth] = useState(0);
  const texts = [report.summary30s, report.summary2m, report.summaryDetailed];
  const labels = ["30 sec", "2 min", "Full"];

  return (
    <Card className="overflow-hidden p-0">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2.5 p-5 text-left"
      >
        <Sparkles className="h-5 w-5 text-accent" />
        <span className="flex-1 font-display text-lg font-bold">AI summary</span>
        <ChevronDown className={`h-5 w-5 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="px-5 pb-5">
              <div className="mb-3 inline-flex rounded-lg border border-white/10 p-1">
                {labels.map((l, i) => (
                  <button
                    key={l}
                    onClick={() => setDepth(i)}
                    className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors ${
                      depth === i ? "bg-accent text-white" : "text-white/55 hover:text-white"
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-white/75">
                {texts[depth]}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Card>
  );
}
