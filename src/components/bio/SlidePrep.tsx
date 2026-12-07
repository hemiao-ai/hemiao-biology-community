"use client";
import { useMemo, useState } from "react";
import { LIQUIDS, PREP_ORDER, PREP_STEPS, rightLiquid, type Liquid, type PrepStep, type Specimen } from "@/lib/cells";
import { bubbles } from "@/lib/microscope";
import { shuffle } from "@/lib/rng";
import { Check } from "@/components/ui/Icon";

const DETAIL: Record<Specimen, Partial<Record<PrepStep, string>>> = {
  onion: { take: "用镊子从洋葱鳞片叶内侧撕取一小块透明薄膜", spread: "用镊子把薄膜在液滴中展平", stain: "在盖玻片一侧滴一滴碘液" },
  cheek: { take: "漱口后，用消毒牙签在口腔内侧壁轻轻刮几下", spread: "把牙签在液滴中涂抹几下", stain: "在盖玻片一侧滴一滴亚甲基蓝溶液" },
};
export interface PrepResult { order: PrepStep[]; liquid: Liquid; angle: number }

/** 制作临时装片：按顺序点步骤卡；滴液体时要选对液体；盖盖玻片时调角度 */
export function SlidePrep({ specimen, seed, done, onDone, onMiss, onSay }: { specimen: Specimen; seed: number; done: boolean; onDone: (r: PrepResult) => void; onMiss: (t: string) => void; onSay: (t: string) => void }) {
  const cards = useMemo(() => shuffle(PREP_ORDER, seed + (specimen === "onion" ? 3 : 9)), [seed, specimen]);
  const [order, setOrder] = useState<PrepStep[]>(done ? PREP_ORDER : []), [liquid, setLiquid] = useState<Liquid | null>(done ? rightLiquid(specimen) : null);
  const [asking, setAsking] = useState<"drop" | "cover" | null>(null), [angle, setAngle] = useState(15), [dropped, setDropped] = useState<number | null>(null);
  const next = PREP_ORDER[order.length], has = (s: PrepStep) => order.includes(s);
  function pick(s: PrepStep) {
    if (done || has(s)) return;
    if (s !== next) return onMiss(`还不能“${PREP_STEPS[s]}”。想一想：${next === "wipe" ? "玻片要先擦干净" : `现在应该先“${PREP_STEPS[next]}”`}。`);
    if (s === "drop" || s === "cover") return setAsking(s);
    advance(s);
  }
  function advance(s: PrepStep, extra?: Partial<PrepResult>) {
    const o = [...order, s]; setOrder(o); setAsking(null);
    if (o.length === PREP_ORDER.length) onDone({ order: o, liquid: liquid ?? rightLiquid(specimen), angle: extra?.angle ?? angle });
    else onSay(`完成：${DETAIL[specimen][s] ?? PREP_STEPS[s]}。`);
  }
  function chooseLiquid(l: Liquid) {
    if (l !== rightLiquid(specimen)) return onMiss(specimen === "cheek" ? "口腔上皮细胞没有细胞壁，放在清水中会吸水胀大甚至破裂，要滴生理盐水保持细胞原有形态。" : "洋葱表皮细胞有细胞壁，滴清水就能保持形态，不需要生理盐水。");
    setLiquid(l); advance("drop");
  }
  function lower() {
    const b = bubbles(angle, seed); setDropped(b);
    if (b) return onMiss(angle < 35 ? "盖玻片几乎平着扣下去，把空气压在了下面，产生了气泡。让一侧先接触水滴，再缓缓放下。" : "盖玻片太陡，落下时砸出了气泡。斜着让一侧先接触水滴，再缓缓放下。");
    advance("cover", { angle });
  }
  const covered = has("cover"), stained = has("stain"), wet = has("drop");
  return <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="space-y-3">
      <svg viewBox="0 0 320 170" className="w-full rounded-[12px] bg-[var(--canvas)]" role="img" aria-label="装片制作台">
        <rect x={30} y={100} width={260} height={16} rx={2} fill="#d9eef6" stroke="#7fa9ba" strokeWidth={1.5} opacity={has("wipe") ? 1 : 0.65} />
        {!has("wipe") && [60, 120, 210].map(x => <ellipse key={x} cx={x} cy={107} rx={12} ry={4} fill="#9aa39a" opacity={0.5} />)}
        {wet && <ellipse cx={160} cy={99} rx={covered ? 34 : 18} ry={covered ? 3 : 6} fill={stained ? (specimen === "onion" ? "#c99a3a" : "#5f7fd1") : "#bfe3f3"} opacity={0.9} />}
        {has("take") && <path d={specimen === "onion" ? "M146 97 Q160 92 174 97" : "M150 97 h4 m4 0 h4 m4 0 h4"} stroke={specimen === "onion" ? "#cbb36b" : "#a7b0c9"} strokeWidth={has("spread") ? 2 : 5} fill="none" strokeLinecap="round" />}
        {(asking === "cover" || covered) && <g transform={`rotate(${covered ? 0 : -angle} 128 96)`}>
          <rect x={128} y={93} width={72} height={3} fill="#e8f6fb" stroke="#6b97aa" strokeWidth={1} />
        </g>}
        {dropped ? Array.from({ length: dropped }, (_, i) => <circle key={i} cx={146 + i * 9} cy={98} r={3} fill="none" stroke="#1c2e24" strokeWidth={1} />) : null}
        {has("absorb") && <rect x={202} y={88} width={26} height={14} fill="#f6f3e8" stroke="#bbb" />}
        <text x={160} y={150} fontSize={12} textAnchor="middle" fill="var(--muted)">{specimen === "onion" ? "洋葱鳞片叶内表皮临时装片" : "人的口腔上皮细胞临时装片"}</text>
      </svg>
      {asking === "drop" && <div className="rounded-[10px] bg-raised p-3"><div className="label mb-2">滴哪一种液体？</div>
        <div className="flex flex-wrap gap-2">{(Object.keys(LIQUIDS) as Liquid[]).map(l => <button key={l} type="button" className="choice" onClick={() => chooseLiquid(l)}>{LIQUIDS[l]}</button>)}</div></div>}
      {asking === "cover" && <div className="space-y-2 rounded-[10px] bg-raised p-3">
        <label className="block"><span className="label">盖玻片与载玻片的夹角：<span className="num">{angle}°</span></span>
          <input type="range" min={0} max={90} value={angle} onChange={e => { setAngle(Number(e.target.value)); setDropped(null); }} className="mt-1 w-full accent-[var(--accent)]" /></label>
        <button type="button" className="btn btn-sm" onClick={lower}>用镊子夹住盖玻片，缓缓放下</button></div>}
    </div>
    <ol className="space-y-2">{cards.map(s => { const k = order.indexOf(s);
      return <li key={s}><button type="button" disabled={done || k >= 0} onClick={() => pick(s)} className={`flex w-full items-center gap-3 rounded-[10px] border px-3 py-2.5 text-left text-sm font-semibold transition ${k >= 0 ? "border-good/40 bg-good/10" : "border-panel-border bg-panel-solid hover:border-ink/40"}`}>
        <span className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${k >= 0 ? "bg-good text-white" : "border border-panel-border text-muted"}`}>{k >= 0 ? (done ? <Check size={12} weight="bold" /> : k + 1) : ""}</span>
        <span>{PREP_STEPS[s]}{k >= 0 && DETAIL[specimen][s] && <span className="block text-xs font-normal text-muted">{DETAIL[specimen][s]}</span>}</span></button></li>; })}
      {!done && <li className="pt-1 text-xs text-muted">按正确顺序点击步骤卡。</li>}</ol>
  </div>;
}
