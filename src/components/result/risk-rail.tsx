"use client";
import type { ScanReport } from "@/lib/types";

export function RiskRail({ report }: { report: ScanReport }) {
  if (report.mustRead.length === 0) return null;
  return (
    <section>
      <h2 className="mb-3 font-display text-lg font-bold">Risk alerts</h2>
      <div className="flex gap-3 overflow-x-auto pb-2">
        {report.mustRead.map((a, i) => {
          const c = a.severity === "high" ? "#DC2626" : a.severity === "medium" ? "#D97706" : "#16A34A";
          return (
            <div
              key={i}
              className="flex min-w-[150px] flex-col justify-between rounded-2xl p-3.5"
              style={{ backgroundColor: "rgba(255,255,255,0.035)", border: `1px solid ${c}59` }}
            >
              <div className="flex items-center justify-between">
                <span className="text-lg">⚠️</span>
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: c }} />
              </div>
              <p className="mt-3 line-clamp-2 text-sm font-semibold leading-tight">{a.title}</p>
              <p className="mt-1 text-[10px] font-extrabold tracking-wider" style={{ color: c }}>
                {a.severity.toUpperCase()}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
