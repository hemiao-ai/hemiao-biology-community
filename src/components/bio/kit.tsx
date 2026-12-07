"use client";
import { useMemo, useState, type ReactNode } from "react";
import { shuffle } from "@/lib/rng";
import { Check } from "@/components/ui/Icon";
import type { LessonCtx } from "@/components/lesson/LessonShell";

/** 任务标签页：只能打开已完成和当前的任务，完成后自动跳到下一个 */
export function TaskTabs({ ctx, labels, render }: { ctx: LessonCtx; labels: string[]; render: (i: number) => ReactNode }) {
  const left = ctx.done.findIndex(d => !d), first = left < 0 ? labels.length - 1 : left, [tab, setTab] = useState<{ at: number; base: number } | null>(null);
  const at = tab && tab.base === first ? tab.at : first;
  return <div>
    <div className="seg mb-4 flex-wrap">{labels.map((t, i) => <button key={t} type="button" aria-pressed={at === i} onClick={() => i <= first ? setTab({ at: i, base: first }) : ctx.say("先完成前面的任务。", false)}>
      {ctx.done[i] && <Check size={12} weight="bold" />}{`${"①②③④⑤"[i]} ${t}`}</button>)}</div>
    {render(at)}
  </div>;
}

/** 折线图：多条曲线 + 参考线，坐标取整；onPick 返回点击处的 x 值 */
export interface Series { pts: [number, number][]; color: string; label?: string; dash?: boolean; width?: number }
export function LineChart({ series, xMax, yMax, xMin = 0, xLabel, yLabel, hLines = [], vLines = [], height = 220, onPick, xTicks = 5, yTicks = 4 }: {
  series: Series[]; xMax: number; yMax: number; xMin?: number; xLabel: string; yLabel: string; hLines?: { y: number; label: string; color?: string }[]; vLines?: { x: number; label?: string; color?: string }[];
  height?: number; onPick?: (x: number) => void; xTicks?: number; yTicks?: number;
}) {
  const W = 420, H = height, L = 40, R = 12, T = 14, B = 30, sx = (x: number) => Math.round(L + ((x - xMin) / (xMax - xMin)) * (W - L - R)), sy = (y: number) => Math.round(H - B - (Math.min(y, yMax) / yMax) * (H - T - B));
  const fmt = (v: number) => (Math.abs(v) >= 100 || Number.isInteger(v) ? String(Math.round(v)) : v.toFixed(1));
  return <svg viewBox={`0 0 ${W} ${H}`} className={`w-full rounded-[10px] bg-[var(--canvas)] ${onPick ? "cursor-crosshair" : ""}`} role="img" aria-label={`${yLabel}随${xLabel}变化的曲线`}
    onClick={onPick ? e => { const b = e.currentTarget.getBoundingClientRect(), x = xMin + (((e.clientX - b.left) / b.width) * W - L) / (W - L - R) * (xMax - xMin); if (x >= xMin && x <= xMax) onPick(x); } : undefined}>
    {Array.from({ length: yTicks + 1 }, (_, i) => { const v = (yMax / yTicks) * i; return <g key={i}><line x1={L} x2={W - R} y1={sy(v)} y2={sy(v)} stroke="var(--panel-border)" /><text x={L - 5} y={sy(v) + 4} fontSize={10} textAnchor="end" fill="var(--muted)">{fmt(v)}</text></g>; })}
    {Array.from({ length: xTicks + 1 }, (_, i) => { const v = xMin + ((xMax - xMin) / xTicks) * i; return <text key={i} x={sx(v)} y={H - B + 14} fontSize={10} textAnchor="middle" fill="var(--muted)">{fmt(v)}</text>; })}
    <text x={W - R} y={H - 4} fontSize={10} textAnchor="end" fill="var(--muted)">{xLabel}</text>
    <text x={L} y={10} fontSize={10} fill="var(--muted)">{yLabel}</text>
    {hLines.map(h => <g key={h.label}><line x1={L} x2={W - R} y1={sy(h.y)} y2={sy(h.y)} stroke={h.color ?? "var(--danger)"} strokeDasharray="5 4" /><text x={L + 4} y={sy(h.y) - 4} fontSize={10} fill={h.color ?? "var(--danger)"} fontWeight={700}>{h.label}</text></g>)}
    {vLines.map((v, i) => <g key={i}><line x1={sx(v.x)} x2={sx(v.x)} y1={T} y2={H - B} stroke={v.color ?? "var(--accent-2)"} strokeDasharray="4 3" />{v.label && <text x={sx(v.x) + 3} y={T + 10} fontSize={10} fill={v.color ?? "var(--accent-2)"} fontWeight={700}>{v.label}</text>}</g>)}
    {series.map((s, i) => <polyline key={i} points={s.pts.map(([x, y]) => `${sx(x)},${sy(y)}`).join(" ")} fill="none" stroke={s.color} strokeWidth={s.width ?? 2.5} strokeDasharray={s.dash ? "6 4" : undefined} strokeLinejoin="round" strokeLinecap="round" />)}
    {series.filter(s => s.label && s.pts.length).map((s, i) => { const [x, y] = s.pts[s.pts.length - 1]; return <text key={i} x={Math.min(sx(x) + 4, W - R - 30)} y={sy(y) - 4} fontSize={10} fontWeight={700} fill={s.color}>{s.label}</text>; })}
  </svg>;
}

/** 按顺序点卡片；可以混入干扰卡。点错计一次失误 */
export function Sequencer({ cards, answer, done, onDone, onMiss, onProgress, hint, seed = 0 }: { cards: Record<string, string>; answer: string[]; done: boolean; onDone: (order: string[]) => void; onMiss: (t: string) => void; onProgress?: (order: string[]) => void; hint?: (next: string) => string; seed?: number }) {
  const ids = useMemo(() => shuffle(Object.keys(cards), seed), [cards, seed]), [order, setOrder] = useState<string[]>(done ? answer : []);
  function pick(id: string) {
    if (done || order.includes(id)) return;
    const next = answer[order.length];
    if (id !== next) return onMiss(hint ? hint(next) : `“${cards[id]}”不是下一步，再想一想。`);
    const o = [...order, id]; setOrder(o);
    onProgress?.(o);
    if (o.length === answer.length) onDone(o);
  }
  return <ol className="space-y-2">{ids.map(id => { const k = order.indexOf(id);
    return <li key={id}><button type="button" disabled={done || k >= 0} onClick={() => pick(id)} className={`flex w-full items-center gap-3 rounded-[10px] border px-3 py-2.5 text-left text-sm font-semibold transition ${k >= 0 ? "border-good/40 bg-good/10" : "border-panel-border bg-panel-solid hover:border-ink/40"}`}>
      <span className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${k >= 0 ? "bg-good text-white" : "border border-panel-border text-muted"}`}>{k >= 0 ? k + 1 : ""}</span>{cards[id]}</button></li>; })}</ol>;
}

/** 单选：选对回调，选错计一次失误 */
export function Pick<T extends string>({ q, options, answer, done, onRight, onMiss, why }: { q: ReactNode; options: Record<T, string>; answer: NoInfer<T>; done: boolean; onRight: (v: T) => void; onMiss: (t: string) => void; why?: Partial<Record<NoInfer<T>, string>> }) {
  const [chosen, setChosen] = useState<T | null>(done ? answer : null);
  return <div className="rounded-[10px] bg-raised p-3"><div className="text-sm font-bold leading-6">{q}</div>
    <div className="mt-2 flex flex-wrap gap-2">{(Object.keys(options) as T[]).map(k => <button key={k} type="button" className="choice h-auto min-h-9 py-1.5 text-left" disabled={done} aria-pressed={chosen === k}
      onClick={() => { if (k !== answer) { setChosen(null); return onMiss(why?.[k] ?? `“${options[k]}”不对，再想一想。`); } setChosen(k); onRight(k); }}>{options[k]}</button>)}</div></div>;
}

/** 多选：选好后检查集合是否正确 */
export function MultiPick<T extends string>({ q, options, answer, done, onRight, onMiss, cta = "检查" }: { q: ReactNode; options: Record<T, ReactNode>; answer: NoInfer<T>[]; done: boolean; onRight: (v: T[]) => void; onMiss: (t: string) => void; cta?: string }) {
  const [sel, setSel] = useState<T[]>(done ? answer : []);
  return <div className="space-y-2"><div className="text-sm font-bold leading-6">{q}</div>
    <div className="grid gap-2 sm:grid-cols-2">{(Object.keys(options) as T[]).map(k => <button key={k} type="button" disabled={done} aria-pressed={sel.includes(k)} onClick={() => setSel(s => (s.includes(k) ? s.filter(x => x !== k) : [...s, k]))}
      className={`flex items-center gap-2 rounded-[10px] border px-3 py-2.5 text-left text-sm font-semibold transition ${sel.includes(k) ? "border-ink bg-ink text-bg" : "border-panel-border bg-panel-solid hover:border-ink/40"}`}>
      <span className={`grid size-4 shrink-0 place-items-center rounded border ${sel.includes(k) ? "border-bg" : "border-panel-border"}`}>{sel.includes(k) && <Check size={10} weight="bold" />}</span>{options[k]}</button>)}</div>
    {!done && <button type="button" className="btn btn-sm" disabled={!sel.length} onClick={() => {
      const ok = sel.length === answer.length && answer.every(a => sel.includes(a));
      if (ok) onRight(sel); else onMiss(sel.some(s => !answer.includes(s)) ? "选中的里面有不符合要求的，再检查一下。" : "还有符合要求的没有选上。");
    }}>{cta}</button>}</div>;
}

/** 数值输入 + 检查 */
export function NumAnswer({ label, unit, answer, done, onRight, onMiss, hint }: { label: ReactNode; unit?: string; answer: number; done: boolean; onRight: (v: number) => void; onMiss: (t: string) => void; hint?: string }) {
  const [v, setV] = useState(done ? String(answer) : "");
  const submit = () => { const n = Number(v); if (!v || !Number.isFinite(n)) return; if (n === answer) onRight(n); else onMiss(hint ?? "数值不对，再算一算。"); };
  return <div className="rounded-[10px] bg-raised p-3"><div className="text-sm font-bold leading-6">{label}</div>
    <div className="mt-2 flex items-center gap-2"><input value={v} disabled={done} inputMode="numeric" onChange={e => setV(e.target.value.replace(/[^\d.]/g, ""))} onKeyDown={e => e.key === "Enter" && submit()}
      className="num h-10 w-32 rounded-[10px] border border-panel-border bg-panel-solid px-3 text-lg font-bold outline-none focus:border-ink" />{unit && <span className="text-sm text-muted">{unit}</span>}
      {!done && <button type="button" className="btn btn-sm" onClick={submit}>确定</button>}</div></div>;
}

/** 带标签的滑块 */
export function Slider({ label, value, min, max, step = 1, set, unit = "", disabled }: { label: string; value: number; min: number; max: number; step?: number; set: (v: number) => void; unit?: string; disabled?: boolean }) {
  return <label className="block"><span className="flex justify-between text-xs"><span className="label">{label}</span><span className="num font-bold">{value}{unit}</span></span>
    <input type="range" min={min} max={max} step={step} value={value} disabled={disabled} onChange={e => set(Number(e.target.value))} className="w-full accent-[var(--accent)]" /></label>;
}

/** 一句说明 */
export const Note = ({ children }: { children: ReactNode }) => <p className="text-xs leading-5 text-muted">{children}</p>;
