"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FileText, Gauge, AlertTriangle, Clock, Search, Trash2, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { profileFor, scoreColor } from "@/lib/document-types";
import { clearHistory, deleteReport, getHistory } from "@/lib/history";
import { timeAgo } from "@/lib/utils";
import type { ScanReport } from "@/lib/types";

export function DashboardClient() {
  const [items, setItems] = useState<ScanReport[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => setItems(getHistory()), []);

  const stats = useMemo(() => {
    const count = items.length;
    const avg = count
      ? Math.round(items.reduce((s, r) => s + r.trustScore.overall, 0) / count)
      : 0;
    const highRisk = items.filter((r) => r.trustScore.overall < 50).length;
    return { count, avg, highRisk };
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return items;
    return items.filter(
      (r) =>
        r.documentTitle.toLowerCase().includes(q) ||
        r.source.toLowerCase().includes(q) ||
        r.summary30s.toLowerCase().includes(q)
    );
  }, [items, query]);

  const remove = (id: string) => {
    deleteReport(id);
    setItems(getHistory());
  };

  return (
    <main className="mx-auto max-w-5xl px-5 pb-24 pt-10">
      <h1 className="font-display text-3xl font-bold">Dashboard</h1>
      <p className="mt-1 text-sm text-white/50">
        Your analyses live on this device only.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat icon={FileText} label="Documents analyzed" value={stats.count} color="#2563EB" />
        <Stat icon={Gauge} label="Average trust score" value={stats.count ? stats.avg : "—"} color={scoreColor(stats.avg)} />
        <Stat icon={AlertTriangle} label="High-risk documents" value={stats.highRisk} color="#DC2626" />
        <Stat icon={Clock} label="Last analyzed" value={items[0] ? timeAgo(items[0].scannedAt) : "—"} color="#16A34A" small />
      </div>

      <div className="mt-8 flex items-center gap-3">
        <div className="glass flex flex-1 items-center gap-2 rounded-xl px-3">
          <Search className="h-4 w-4 text-white/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search analyses"
            className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-white/35"
          />
        </div>
        {items.length > 0 && (
          <button
            onClick={() => {
              clearHistory();
              setItems([]);
            }}
            className="rounded-xl border border-white/10 px-3 py-2.5 text-sm text-white/60 hover:bg-white/5"
          >
            Clear all
          </button>
        )}
      </div>

      <div className="mt-4 space-y-2">
        {filtered.length === 0 ? (
          <Card className="py-12 text-center text-sm text-white/40">
            {items.length === 0 ? (
              <>
                No analyses yet.{" "}
                <Link href="/" className="text-accent hover:underline">Analyze a document</Link>.
              </>
            ) : (
              `No results for "${query}".`
            )}
          </Card>
        ) : (
          filtered.map((r, i) => {
            const color = scoreColor(r.trustScore.overall);
            return (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="group glass flex items-center gap-3 rounded-xl p-3"
              >
                <span
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-sm font-bold"
                  style={{ backgroundColor: `${color}22`, color }}
                >
                  {r.trustScore.overall}
                </span>
                <Link href={`/result/${r.id}`} className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {profileFor(r.documentType).emojiIcon} {r.documentTitle}
                  </p>
                  <p className="truncate text-xs text-white/40">
                    {profileFor(r.documentType).label} · {r.source} · {timeAgo(r.scannedAt)}
                  </p>
                </Link>
                <button
                  onClick={() => remove(r.id)}
                  className="rounded-lg p-2 text-white/30 opacity-0 transition-opacity hover:bg-white/5 hover:text-risky group-hover:opacity-100"
                  aria-label="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <Link href={`/result/${r.id}`}>
                  <ChevronRight className="h-4 w-4 text-white/30" />
                </Link>
              </motion.div>
            );
          })
        )}
      </div>
    </main>
  );
}

function Stat({ icon: Icon, label, value, color, small }: {
  icon: typeof FileText; label: string; value: string | number; color: string; small?: boolean;
}) {
  return (
    <Card className="p-4">
      <Icon className="h-5 w-5" style={{ color }} />
      <p className={`mt-3 font-display font-bold ${small ? "text-lg" : "text-3xl"}`}>{value}</p>
      <p className="mt-0.5 text-xs text-white/45">{label}</p>
    </Card>
  );
}
