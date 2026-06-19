"use client";
import { motion } from "framer-motion";
import { scoreColor } from "@/lib/document-types";
import type { ScanReport } from "@/lib/types";
import { Card } from "@/components/ui/card";

export function CategoryBreakdown({ report }: { report: ScanReport }) {
  const cats = report.trustScore.categories;
  if (cats.length === 0) return null;
  return (
    <Card>
      <h2 className="mb-4 font-display text-lg font-bold">Score breakdown</h2>
      <div className="space-y-4">
        {cats.map((cat, i) => {
          const c = scoreColor(cat.score);
          return (
            <div key={i}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="font-medium text-white/80">{cat.label}</span>
                <span className="font-extrabold" style={{ color: c }}>{cat.score}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, ${c}8c, ${c})` }}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${cat.score}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, delay: i * 0.15, ease: "easeOut" }}
                />
              </div>
              {cat.explanation && (
                <p className="mt-1.5 text-xs text-white/40">{cat.explanation}</p>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}
