"use client";
/** 按房间和出题版本保存本机最好成绩 */
import { useSyncExternalStore } from "react";
import type { RunResult } from "./play";

const KEY = "hm-bio-community-arena";
type Records = Record<string, { version: string; best: RunResult; at: string }>;
const listeners = new Set<() => void>();
let cache: string | null = null;
const snapshot = () => { if (cache === null) { try { cache = localStorage.getItem(KEY) ?? "{}"; } catch { cache = "{}"; } } return cache; };
const parse = (raw: string): Records => { try { return JSON.parse(raw); } catch { return {}; } };
export const useArenaRecords = () => parse(useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb); }, snapshot, () => "{}"));
export const better = (a: RunResult, b: RunResult | undefined) => !b || a.score > b.score || (a.score === b.score && a.elapsedMs < b.elapsedMs);

export function saveArenaRun(room: string, version: string, result: RunResult) {
  const records = parse(snapshot()), old = records[room]?.version === version ? records[room].best : undefined, improved = better(result, old);
  if (improved) {
    cache = JSON.stringify({ ...records, [room]: { version, best: result, at: new Date().toISOString() } });
    try { localStorage.setItem(KEY, cache); } catch { /* 空间不足时只在本次保留 */ }
    listeners.forEach(l => l());
  }
  return { improved, previous: old ?? null };
}
