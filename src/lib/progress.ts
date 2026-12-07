"use client";
import { useSyncExternalStore } from "react";
import type { LabResult } from "./verify";

export type Progress = Record<string, LabResult>;
const KEY = "hm-bio-community-progress";
let local: Progress = {};
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());
function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try { local = JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch { local = {}; }
}
let snapshot: { progress: Progress } = { progress: {} };
function refreshSnapshot() { snapshot = { progress: local }; }
const subscribe = (cb: () => void) => { listeners.add(cb); return () => listeners.delete(cb); };
const EMPTY = { progress: {} as Progress };

export function useLearning() {
  return useSyncExternalStore(subscribe, () => { if (!loaded) { load(); refreshSnapshot(); } return snapshot; }, () => EMPTY);
}
export function saveLocalResult(key: string, result: LabResult) {
  load();
  if ((local[key]?.stars ?? 0) <= result.stars) local = { ...local, [key]: result };
  try { localStorage.setItem(KEY, JSON.stringify(local)); } catch { /* 空间不足时只保留本次 */ }
  refreshSnapshot(); emit();
}
