/**
 * Local-first history — same posture as the Flutter app (Hive on-device).
 * On web, reports live in localStorage; nothing is stored server-side.
 */
"use client";
import type { ScanReport } from "./types";

const KEY = "smt_history_v2";

export function getHistory(): ScanReport[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const list = JSON.parse(raw) as ScanReport[];
    return list
      .filter((r) => r && r.schema === 2)
      .sort((a, b) => +new Date(b.scannedAt) - +new Date(a.scannedAt));
  } catch {
    return [];
  }
}

export function saveReport(report: ScanReport): void {
  if (typeof window === "undefined") return;
  const list = getHistory().filter((r) => r.id !== report.id);
  list.unshift(report);
  window.localStorage.setItem(KEY, JSON.stringify(list.slice(0, 100)));
}

export function getReport(id: string): ScanReport | null {
  return getHistory().find((r) => r.id === id) ?? null;
}

export function deleteReport(id: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    KEY,
    JSON.stringify(getHistory().filter((r) => r.id !== id))
  );
}

export function clearHistory(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(KEY);
}

export function searchHistory(query: string): ScanReport[] {
  const q = query.toLowerCase().trim();
  if (!q) return getHistory();
  return getHistory().filter(
    (r) =>
      r.documentTitle.toLowerCase().includes(q) ||
      r.source.toLowerCase().includes(q) ||
      r.summary30s.toLowerCase().includes(q)
  );
}
