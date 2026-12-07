"use client";
import { useCallback, useMemo, useState } from "react";
import { hitNucleus, makeField, OWNERS, STRUCTURES, viewRadius, type Owner, type Pt, type Specimen, type Structure } from "@/lib/cells";
import { SlidePrep } from "@/components/bio/SlidePrep";
import { ViewField } from "@/components/bio/ViewField";
import { CellDiagram, type CellKind } from "@/components/bio/CellDiagram";
import { Art } from "./LabKit";
import { Sorter, type LessonConfig, type LessonCtx } from "./LessonShell";

const Tabs = ({ tabs, at, set }: { tabs: string[]; at: number; set: (i: number) => void }) => <div className="seg mb-4 flex-wrap">{tabs.map((t, i) => <button key={t} type="button" aria-pressed={at === i} onClick={() => set(i)}>{t}</button>)}</div>;
const NAMES: Record<Specimen, string> = { onion: "洋葱鳞片叶内表皮细胞", cheek: "人的口腔上皮细胞" };

function Nuclei({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const [sp, setSp] = useState<Specimen>("onion"), [marks, setMarks] = useState<Record<Specimen, Pt[]>>({ onion: [], cheek: [] });
  const fields = useMemo(() => ({ onion: makeField("onion", seed), cheek: makeField("cheek", seed) }), [seed]);
  function point(p: Pt) {
    if (ctx.done[2] || marks[sp].length >= 2) return;
    if (!hitNucleus(fields[sp], p)) return ctx.miss(sp === "onion" ? "这里不是细胞核。碘液把细胞核染成了深棕色的小圆点。" : "这里不是细胞核。亚甲基蓝把细胞核染成了深蓝色。");
    if (marks[sp].some(m => Math.hypot(m[0] - p[0], m[1] - p[1]) <= 20)) return ctx.say("这个细胞核已经标过了，换一个细胞。", false);
    const next = { ...marks, [sp]: [...marks[sp], p] }; setMarks(next);
    if (next.onion.length >= 2 && next.cheek.length >= 2) ctx.complete(2, "细胞核被染色最深：它含有遗传物质，是细胞生命活动的控制中心。", { nuclei: next });
    else if (next[sp].length >= 2) { ctx.say(`${NAMES[sp]}里找到了 2 个细胞核，再看另一种装片。`); setSp(sp === "onion" ? "cheek" : "onion"); }
    else ctx.say("找到一个细胞核，再找一个。");
  }
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="flex flex-col items-center gap-2"><ViewField radius={viewRadius(1)} field={fields[sp]} specimen={sp} marks={marks[sp]} onPoint={point} size={340} brightness={0.78} />
      <div className="num text-xs text-muted">放大 100 倍 · {NAMES[sp]}</div></div>
    <div className="space-y-3">
      <div className="seg">{(["onion", "cheek"] as const).map(s => <button key={s} type="button" aria-pressed={sp === s} onClick={() => setSp(s)}>{s === "onion" ? "洋葱表皮" : "口腔上皮"} <span className="num">{marks[s].length}/2</span></button>)}</div>
      <p className="text-sm leading-6 text-muted">在视野里点出细胞核，每种装片找 2 个不同细胞的细胞核。比较一下：哪种细胞排列整齐、轮廓分明？哪种形状不规则？</p>
    </div>
  </div>;
}

function Explore({ ctx }: { ctx: LessonCtx }) {
  const [kind, setKind] = useState<CellKind>("plant"), [sel, setSel] = useState<Structure | null>(null), [seen, setSeen] = useState<Structure[]>([]);
  const pick = useCallback((s: Structure) => { setSel(s); setSeen(v => (v.includes(s) ? v : [...v, s])); }, []);
  const items = Object.fromEntries(Object.entries(STRUCTURES).map(([k, v]) => [k, v.name]));
  return <div className="space-y-5">
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_260px]">
      <div className="space-y-3">
        <div className="seg">{(["plant", "animal"] as const).map(k => <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); setSel(null); }}>{k === "plant" ? "植物细胞" : "动物细胞"}</button>)}</div>
        <CellDiagram kind={kind} selected={sel} onPick={pick} />
        <p className="text-xs text-muted">点击结构查看名称和功能。</p>
      </div>
      <div className="space-y-3">
        <div className="min-h-28 rounded-[10px] bg-raised p-3">{sel ? <><div className="flex items-center gap-2"><span className="size-3 rounded-full" style={{ background: STRUCTURES[sel].color }} /><b>{STRUCTURES[sel].name}</b></div><p className="mt-1 text-sm leading-6 text-muted">{STRUCTURES[sel].use}</p></>
          : <p className="text-sm text-muted">点击 细胞结构图里的结构。</p>}</div>
        <div className="label">已认识 <span className="num">{seen.length}/7</span> 种结构</div>
        <ul className="flex flex-wrap gap-1.5">{(Object.keys(STRUCTURES) as Structure[]).map(s => <li key={s}><button type="button" aria-pressed={sel === s} onClick={() => kind === "animal" && STRUCTURES[s].owner === "plant" ? ctx.say(`动物细胞里找不到${STRUCTURES[s].name}，切换到植物细胞看看。`, false) : pick(s)}
          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${seen.includes(s) ? "border-transparent text-white" : "border-dashed border-panel-border text-muted hover:text-ink"} ${sel === s ? "ring-2 ring-accent-3" : ""}`} style={seen.includes(s) ? { background: STRUCTURES[s].color } : undefined}>{STRUCTURES[s].name}</button></li>)}</ul>
        <p className="text-xs text-muted">点名称也能在 细胞结构图里高亮对应结构。</p>
      </div>
    </div>
    {seen.length >= 5 ? <div><div className="label mb-2">比较动植物细胞：给每种结构归类</div>
      <Sorter items={items} cats={OWNERS} answer={Object.fromEntries(Object.entries(STRUCTURES).map(([k, v]) => [k, v.owner])) as Record<string, Owner>} done={ctx.done[3]} onMiss={ctx.miss}
        onDone={sort => ctx.complete(3, "植物细胞有细胞壁、液泡，绿色部分还有叶绿体；动植物细胞都有细胞膜、细胞质、细胞核和线粒体。", { sort })} /></div>
      : <p className="rounded-[10px] border border-dashed border-panel-border p-3 text-sm text-muted">在两种细胞里至少认识 5 种结构后，开始归类比较。</p>}
  </div>;
}

function Scene({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const left = ctx.done.findIndex(d => !d), first = left < 0 ? ctx.done.length - 1 : left, [tab, setTab] = useState<number | null>(null), at = tab ?? first;
  const prep = (sp: Specimen, i: number) => <SlidePrep key={sp} specimen={sp} seed={seed} done={ctx.done[i]} onMiss={ctx.miss} onSay={t => ctx.say(t)}
    onDone={r => { ctx.complete(i, sp === "onion" ? "洋葱表皮装片做好了，没有气泡。" : "口腔上皮装片做好了：滴生理盐水让细胞保持原有形态。", { [sp]: r }); setTab(null); }} />;
  return <div>
    <Tabs tabs={["① 洋葱表皮装片", "② 口腔上皮装片", "③ 显微观察", "④ 细胞结构图"]} at={at} set={i => i <= first ? setTab(i) : ctx.say("先完成前面的任务。", false)} />
    {at === 0 && prep("onion", 0)}
    {at === 1 && prep("cheek", 1)}
    {at === 2 && <Nuclei ctx={ctx} seed={seed} />}
    {at === 3 && <Explore ctx={ctx} />}
  </div>;
}

export const cells = (seed: number): LessonConfig => ({
  phenomenon: { question: "洋葱和我们的身体都由细胞构成，它们的细胞一样吗？", cards: [
    { caption: "洋葱鳞片叶一层层撕开，里面有一层透明的薄膜", art: <Art bg="#f4efdc">{[70, 56, 42, 28].map(r => <path key={r} d={`M${160 - r} 150 Q160 ${150 - r * 2.2} ${160 + r} 150`} fill="none" stroke="#b08c3a" strokeWidth={3} />)}<path d="M150 46 L160 20 L170 46" fill="none" stroke="#6b8f3a" strokeWidth={3} /></Art> },
    { caption: "用牙签在口腔内侧壁轻轻一刮，也能取到细胞", art: <Art bg="#f6e9e4"><path d="M90 70 Q160 30 230 70 Q240 120 160 140 Q80 120 90 70Z" fill="#f2b6a8" stroke="#c46a5a" strokeWidth={2} /><line x1={120} y1={150} x2={190} y2={90} stroke="#d9b98a" strokeWidth={5} strokeLinecap="round" /></Art> },
  ] },
  guess: { question: "动物细胞和植物细胞相比", options: ["结构完全一样", "动物细胞也有细胞壁，只是更薄", "植物细胞多了细胞壁、液泡等结构"], right: 2, reveal: "植物细胞比动物细胞多了细胞壁、液泡，绿色部分还有叶绿体；动物细胞没有细胞壁。" },
  tasks: [["制作洋葱表皮装片", "步骤、液体、盖片无气泡"], ["制作口腔上皮装片", "想想该滴什么液体"], ["在显微镜下找细胞核", "两种装片各找 2 个"], ["观察细胞结构并归类", "比较动植物细胞"]],
  blanks: [
    { text: ["植物细胞最外层是", "，起支持和保护作用。"], options: ["细胞壁", "细胞膜"] },
    { text: ["成熟植物细胞中有大型的", "，里面是细胞液。"], options: ["液泡", "叶绿体"] },
    { text: ["含有遗传物质、控制细胞生命活动的是", "。"], options: ["细胞核", "细胞质"] },
    { text: ["制作口腔上皮细胞装片要滴", "，保持细胞形态。"], options: ["生理盐水", "清水"] },
    { text: ["动物细胞的最外层是", "，能控制物质进出。"], options: ["细胞膜", "细胞壁"] },
  ],
  scene: ctx => <Scene ctx={ctx} seed={seed} />,
});
