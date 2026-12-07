"use client";
import { useEffect, useMemo } from "react";
import { SpecimenArt } from "@/components/lab/SpecimenArt";
import { NAMES, type Sp, type Web } from "@/lib/arena/foodweb";
import { makeSlide, SPECIMENS, STRUCTURES, type Pt, type SpecimenId, type StructureId } from "@/lib/specimens";

export type Reveal = { wrong?: string; answer?: string } | null;

/** 静止的显微视野：点中的结构名就是作答 */
export function StructureField({ specimen, slideSeed, centre, R, target, reveal, onAnswer }: { specimen: SpecimenId; slideSeed: number; centre: Pt; R: number; target: StructureId; reveal: Reveal; onAnswer: (s: string) => void }) {
  const slide = useMemo(() => makeSlide(specimen, slideSeed), [specimen, slideSeed]), unit = (2 * R) / 480;
  return <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
    <div className="relative mx-auto w-full max-w-[440px]">
      <svg viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`} className="block aspect-square w-full cursor-crosshair rounded-full bg-black shadow-[0_0_0_8px_#1c2e24]" role="img" aria-label={`${SPECIMENS[specimen].title}的显微视野`}>
        <defs><clipPath id="arena-field"><circle r={R} /></clipPath><radialGradient id="arena-vig"><stop offset="0.72" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.45} /></radialGradient></defs>
        <g clipPath="url(#arena-field)">
          <circle r={R} fill={specimen === "blood" ? "#f7efec" : "#f6f4ea"} />
          <g transform={`translate(${-centre[0]} ${-centre[1]})`}><SpecimenArt slide={slide} c={centre} R={R} unit={unit} stained={specimen === "onion" || specimen === "cheek"} still onPick={p => { if (!reveal?.answer) onAnswer(p.s); }} /></g>
          <circle r={R} fill="url(#arena-vig)" pointerEvents="none" />
        </g>
      </svg>
    </div>
    <div>
      <p className="text-sm font-semibold text-muted">{SPECIMENS[specimen].title}</p>
      <h2 className="h-display mt-1 text-[26px] leading-snug sm:text-[30px]">点出{STRUCTURES[target].name}</h2>
      {reveal?.wrong && !reveal.answer && <p className="mt-3 text-sm font-bold text-danger">你点的是{STRUCTURES[reveal.wrong as StructureId]?.name ?? "空白处"}，再找找。</p>}
      {reveal?.answer && <p className="mt-3 text-sm font-bold text-good">要找的是{STRUCTURES[target].name}：{STRUCTURES[target].use}</p>}
    </div>
  </div>;
}

/** 选项：按 1～5 键也能作答；揭晓时正确项变绿、刚选错的项变红 */
export function Choices({ choices, reveal, onAnswer }: { choices: string[]; reveal: Reveal; onAnswer: (v: string) => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => { const n = Number(e.key); if (n >= 1 && n <= choices.length && !reveal?.answer && choices[n - 1] !== reveal?.wrong) onAnswer(choices[n - 1]); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [choices, reveal, onAnswer]);
  return <div className={`mt-5 grid gap-2.5 ${choices.length > 4 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>{choices.map((c, i) => {
    const tone = reveal?.answer === c ? "border-good! bg-good/15!" : reveal?.wrong === c ? "border-danger! bg-danger/10!" : "";
    return <button key={c} type="button" disabled={Boolean(reveal?.answer) || reveal?.wrong === c} onClick={() => onAnswer(c)} className={`choice h-auto min-h-13 justify-start gap-2.5 px-3.5 py-3 text-left text-[15px] ${tone}`}>
      <span className="num grid size-6 shrink-0 place-items-center rounded-md bg-raised text-xs text-muted">{i + 1}</span><span>{c}</span></button>;
  })}</div>;
}

const POS: Record<Sp, [number, number]> = { grass: [300, 330], rabbit: [95, 235], mouse: [300, 235], insect: [505, 235], fox: [80, 120], frog: [440, 140], bird: [540, 60], snake: [300, 130], hawk: [300, 34] };
/** 食物网：箭头由被吃者指向吃它的生物 */
export function FoodwebGraph({ web }: { web: Web }) {
  return <svg viewBox="0 0 600 364" className="w-full rounded-[14px] bg-[color-mix(in_oklab,var(--accent)_6%,var(--panel-solid))]" role="img" aria-label="食物网">
    <defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="var(--accent)" /></marker></defs>
    {web.edges.map(([a, b]) => { const [x1, y1] = POS[a], [x2, y2] = POS[b], d = Math.hypot(x2 - x1, y2 - y1), k = 30 / d;
      return <line key={`${a}${b}`} x1={Math.round(x1 + (x2 - x1) * k)} y1={Math.round(y1 + (y2 - y1) * k)} x2={Math.round(x2 - (x2 - x1) * k)} y2={Math.round(y2 - (y2 - y1) * k)} stroke="var(--accent)" strokeWidth={3} markerEnd="url(#arrow)" opacity={0.85} />; })}
    {web.species.map(s => { const [x, y] = POS[s], w = NAMES[s].length * 21 + 30;
      return <g key={s} transform={`translate(${x} ${y})`}><rect x={-w / 2} y={-20} width={w} height={40} rx={20} fill={s === "grass" ? "#dcefc8" : "var(--panel-solid)"} stroke={s === "grass" ? "#5e9a4a" : "var(--panel-border)"} strokeWidth={1.5} />
        <text textAnchor="middle" dy={7} fontSize={20} fontWeight={800} fill="var(--ink)">{NAMES[s]}</text></g>; })}
  </svg>;
}
