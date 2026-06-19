"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getHistory } from "@/lib/history";
import { profileFor, scoreColor } from "@/lib/document-types";
import { timeAgo } from "@/lib/utils";
import type { ScanReport } from "@/lib/types";

export function RecentStrip() {
  const [items, setItems] = useState<ScanReport[]>([]);
  useEffect(() => setItems(getHistory().slice(0, 3)), []);
  if (items.length === 0) return null;

  return (
    <div className="mt-14 w-full max-w-xl">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white/70">Recent analyses</h2>
        <Link href="/dashboard" className="text-xs text-accent hover:underline">
          View all
        </Link>
      </div>
      <div className="space-y-2">
        {items.map((r) => {
          const color = scoreColor(r.trustScore.overall);
          return (
            <Link
              key={r.id}
              href={`/result/${r.id}`}
              className="glass flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-white/5"
            >
              <span
                className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-sm font-bold"
                style={{ backgroundColor: `${color}22`, color }}
              >
                {r.trustScore.overall}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {profileFor(r.documentType).emojiIcon} {r.documentTitle}
                </p>
                <p className="truncate text-xs text-white/40">
                  {r.source} · {timeAgo(r.scannedAt)}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-white/30" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
