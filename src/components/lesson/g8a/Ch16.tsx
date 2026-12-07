"use client";
import { useMemo, useState } from "react";
import { BIOTECH, BIOTECH_KINDS, CARRIER, GENO_MARKS, inferTask, karyoSex, LEVELS, MIN_DRAWS, MIN_PLANTED, MOUSE_ORDER, MOUSE_STEPS, PARENT_OPTIONS, pairSet, pedigree, pedigreeAnswer, plant, punnett, RUN_SIZES, SEX_SQUARE, sickChance, SPECIES, species, squareCross, TRAIT_PAIRS, VAR_KINDS, VARIATIONS, type Geno, type ParentCross } from "@/lib/g8a/genetics";
import { rng } from "@/lib/rng";
import { ChromosomeDiagram, type ChromoPart } from "@/components/bio/ChromosomeDiagram";
import { LineChart, MultiPick, Note, NumAnswer, Pick, Sequencer, Slider, TaskTabs } from "@/components/bio/kit";
import { Art } from "../LabKit";
import { Sorter, type LessonConfig, type LessonCtx } from "../LessonShell";

/* ---------------- 16.1 遗传和变异现象 ---------------- */
function Chives({ ctx }: { ctx: LessonCtx }) {
  const [dark, setDark] = useState(false), [days, setDays] = useState(0), h = 10 + days * 6, c = dark ? "#e8d27a" : "#3f8f3a";
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="space-y-3"><svg viewBox="0 0 200 140" className="w-full rounded-[12px]" style={{ background: dark ? "#2a2a2a" : "#eef6e6" }}>
      <rect x={20} y={110} width={160} height={30} fill="#7a5a3a" />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${40 + i * 15} 110 q${(i % 3) - 1} -${h / 2} ${(i % 3) - 1} -${h}`} stroke={c} strokeWidth={4} fill="none" strokeLinecap="round" />)}</svg>
      <div className="seg">{([false, true] as const).map(v => <button key={String(v)} type="button" aria-pressed={dark === v} onClick={() => setDark(v)}>{v ? "遮光培养" : "见光培养"}</button>)}</div>
      <Slider label="生长天数" value={days} min={0} max={14} set={setDays} unit=" 天" /></div>
    <div className="space-y-3"><Note>同一株韭菜的根（遗传物质相同），割掉叶片后分别见光和遮光培养。遮光长出的就是韭黄。</Note>
      <Pick q="韭菜和韭黄的颜色不同，说明生物的性状" options={{ gene: "只由基因决定", env: "只由环境决定", both: "由基因控制，也受环境影响" }} answer="both" done={ctx.done[2]} onMiss={ctx.miss}
        why={{ gene: "它们的基因相同，颜色却不同。", env: "能不能形成叶绿素，首先要有相应的基因。" }} onRight={() => ctx.complete(2, "性状由基因控制，同时受环境影响。只由环境引起、遗传物质没有改变的变异，不能遗传给后代。", { env: "both" })} /></div>
  </div>;
}
export const variation = (seed: number): LessonConfig => ({
  phenomenon: { question: "为什么孩子像父母，却又不完全一样？", cards: [
    { caption: "种瓜得瓜，种豆得豆", art: <Art bg="#eef4e6"><ellipse cx={110} cy={90} rx={50} ry={34} fill="#6aa84f" /><ellipse cx={230} cy={90} rx={20} ry={12} fill="#c8a24a" /></Art> },
    { caption: "同一对父母的孩子，有的单眼皮，有的双眼皮", art: <Art bg="#f6efe9">{[100, 220].map(x => <g key={x}><circle cx={x} cy={90} r={36} fill="#f2c9a8" /><path d={`M${x - 18} 84 q8 -6 14 0 M${x + 4} 84 q8 -6 14 0`} stroke="#5a3a2a" strokeWidth={3} fill="none" /></g>)}</Art> },
  ] },
  guess: { question: "暑假晒黑的皮肤，会遗传给以后的孩子吗？", options: ["会", "不会", "说不准"], right: 1, reveal: "单纯由环境引起、遗传物质没有发生变化的变异，不能遗传给后代。" },
  tasks: [["找相对性状", "同种生物、同一性状的不同表现"], ["变异能遗传吗", "可遗传与不可遗传"], ["韭菜与韭黄", "基因与环境"]],
  blanks: [
    { text: ["同种生物同一性状的不同表现形式叫", "。"], options: ["相对性状", "变异"] },
    { text: ["由", "改变引起的变异能遗传给后代。"], options: ["遗传物质", "环境"] },
    { text: ["太空育种培育的大青椒属于", "的变异。"], options: ["可遗传", "不可遗传"] },
    { text: ["生物的性状由基因控制，也受", "的影响。"], options: ["环境", "年龄"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["相对性状", "变异类型", "基因与环境"]} render={i => i === 0
    ? <MultiPick<string> q="下列哪些是相对性状？" options={Object.fromEntries(pairSet(seed).map(p => [p, TRAIT_PAIRS[p][0]]))} answer={pairSet(seed).filter(p => TRAIT_PAIRS[p][1])} done={ctx.done[0]} onMiss={ctx.miss}
      onRight={pairs => ctx.complete(0, "相对性状要满足：同种生物、同一性状、不同表现。豌豆的高茎和圆粒是两种性状，猫和狗不是同种生物。", { pairs })} />
    : i === 1 ? <Sorter items={Object.fromEntries(Object.entries(VARIATIONS).map(([k, v]) => [k, v[0]]))} cats={VAR_KINDS} answer={Object.fromEntries(Object.entries(VARIATIONS).map(([k, v]) => [k, v[1] ? "heritable" : "not"])) as Record<string, keyof typeof VAR_KINDS>} done={ctx.done[1]} onMiss={ctx.miss}
      onDone={vars => ctx.complete(1, "判断能否遗传，要看遗传物质有没有改变。", { vars })} />
    : <Chives ctx={ctx} />} />,
});

/* ---------------- 16.2 性状遗传的物质基础 ---------------- */
function Zoom({ level }: { level: number }) {
  const helix = (y: number, k: number) => Array.from({ length: 41 }, (_, i) => `${i ? "L" : "M"}${20 + i * 7} ${Math.round(y + Math.cos(i * 0.6 + k * Math.PI) * 18)}`).join(" ");
  return <svg viewBox="0 0 320 180" className="w-full rounded-[12px] bg-[var(--canvas)]" role="img" aria-label={`${LEVELS[level]}示意图`}>
    {level === 0 && <g><ellipse cx={160} cy={90} rx={120} ry={74} fill="#f6e1c8" stroke="#c99a7a" strokeWidth={3} /><circle cx={170} cy={86} r={30} fill="#d9c4ea" stroke="#6b4ea0" strokeWidth={3} /></g>}
    {level === 1 && <g><circle cx={160} cy={90} r={78} fill="#e8dcf2" stroke="#6b4ea0" strokeWidth={3} />{Array.from({ length: 10 }, (_, i) => { const r = rng(i + 3); return <path key={i} d={`M${Math.round(100 + r() * 110)} ${Math.round(50 + r() * 70)} q12 ${Math.round(r() * 20 - 10)} 24 ${Math.round(r() * 30 - 15)}`} stroke="#6b4ea0" strokeWidth={3} fill="none" />; })}</g>}
    {level === 2 && <g transform="translate(160 90)">{[-1, 1].map(s => <g key={s}><rect x={-12 + s * 12} y={-70} width={20} height={64} rx={10} fill="#6b4ea0" transform={`rotate(${s * 12})`} /><rect x={-12 + s * 12} y={6} width={20} height={64} rx={10} fill="#6b4ea0" transform={`rotate(${-s * 12})`} /></g>)}<circle r={10} fill="#4a3478" /></g>}
    {level === 3 && <g><path d={helix(90, 0)} stroke="#2a6fc9" strokeWidth={4} fill="none" /><path d={helix(90, 1)} stroke="#2a6fc9" strokeWidth={4} fill="none" />{Array.from({ length: 20 }, (_, i) => <line key={i} x1={20 + i * 14} x2={20 + i * 14} y1={Math.round(90 + Math.cos(i * 1.2) * 18)} y2={Math.round(90 - Math.cos(i * 1.2) * 18)} stroke="#9ab6dc" strokeWidth={2} />)}</g>}
    {level === 4 && <g><path d={helix(90, 0)} stroke="#9ab6dc" strokeWidth={4} fill="none" /><path d={helix(90, 1)} stroke="#9ab6dc" strokeWidth={4} fill="none" /><rect x={130} y={60} width={80} height={60} rx={8} fill="#d9363e" fillOpacity={0.18} stroke="#d9363e" strokeWidth={2} /><text x={170} y={140} fontSize={12} textAnchor="middle" fill="#d9363e" fontWeight={700}>基因：有遗传效应的 DNA 片段</text></g>}
    <text x={10} y={20} fontSize={13} fontWeight={800} fill="var(--ink)">{LEVELS[level]}</text>
  </svg>;
}
function Counts({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const sp = species(seed), [name, n] = SPECIES[sp], [gam, setGam] = useState<number | null>(null);
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="space-y-2"><div className="label">{name}体细胞中的染色体（{n} 条，{n / 2} 对）</div>
      <svg viewBox="0 0 300 120" className="w-full rounded-[12px] bg-[var(--canvas)]">{Array.from({ length: n / 2 }, (_, i) => { const cols = Math.min(13, n / 2), x = 14 + (i % cols) * (272 / cols), y = 14 + Math.floor(i / cols) * 34, hgt = 24 - (i % cols) * 0.8; return <g key={i}><rect x={Math.round(x)} y={y} width={5} height={Math.round(hgt)} rx={2.5} fill="#6b4ea0" /><rect x={Math.round(x + 7)} y={y} width={5} height={Math.round(hgt)} rx={2.5} fill="#a88be0" /></g>; })}</svg>
      <Note>染色体在体细胞中成对存在（深浅两色表示一对中分别来自父方和母方的两条）。</Note></div>
    <div className="space-y-3">
      {gam === null ? <NumAnswer label={`${name}的精子（或卵细胞）中有多少条染色体？`} unit="条" answer={n / 2} done={false} onMiss={ctx.miss} hint="形成生殖细胞时，每对染色体中各有一条进入精子或卵细胞。" onRight={setGam} />
        : <div className="rounded-[10px] bg-good/10 p-3 text-sm font-semibold text-good">精子或卵细胞中有 {gam} 条染色体，成单存在。</div>}
      {gam !== null && <NumAnswer label={`精子与卵细胞结合成受精卵，受精卵中有多少条染色体？`} unit="条" answer={n} done={ctx.done[1]} onMiss={ctx.miss} hint="受精卵的染色体一半来自父方，一半来自母方。"
        onRight={z => ctx.complete(1, "体细胞中染色体成对存在；生殖细胞中染色体数目减半；受精卵恢复成对，一半来自父方、一半来自母方。", { counts: { body: n, gamete: gam, zygote: z } })} />}
    </div>
  </div>;
}
function Parts({ ctx }: { ctx: LessonCtx }) {
  const order: ChromoPart[] = ["dna", "protein", "gene"], names: Record<ChromoPart, string> = { dna: "DNA", protein: "蛋白质", gene: "一个基因" };
  const [found, setFound] = useState<ChromoPart[]>(ctx.done[2] ? order : []), [sel, setSel] = useState<ChromoPart | null>(null), want = order[found.length];
  function pick(p: ChromoPart) {
    setSel(p);
    if (ctx.done[2] || !want) return;
    if (p !== want) return ctx.miss(`这是${names[p]}${p === "gene" ? "（红色的一段 DNA）" : ""}，要找的是${names[want]}。`);
    const f = [...found, p]; setFound(f);
    if (f.length === order.length) ctx.complete(2, "染色体主要由 DNA 和蛋白质组成，DNA 是主要的遗传物质；基因是有遗传效应的 DNA 片段。", { parts: { dna: "dna", protein: "protein", gene: "gene" } });
  }
  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_260px]"><ChromosomeDiagram selected={sel} onPick={pick} />
    <div className="space-y-3">{want ? <div className="rounded-[10px] bg-raised p-3"><div className="label">在展开的染色体上点出</div><div className="mt-1 text-xl font-black">{names[want]}</div></div> : <div className="rounded-[10px] bg-good/10 p-3 text-sm font-semibold text-good">都找到了。</div>}
      <Note>把染色体展开放大：长长的 DNA 双螺旋缠绕在蛋白质上。</Note></div></div>;
}
export const dna = (seed: number): LessonConfig => ({
  phenomenon: { question: "父母的特征是通过什么传给孩子的？它藏在细胞的哪里？", cards: [
    { caption: "精子和卵细胞是联系上下代的“桥梁”", art: <Art bg="#f3eef6"><circle cx={200} cy={90} r={40} fill="#f6dccf" stroke="#c99a8a" strokeWidth={3} /><ellipse cx={110} cy={90} rx={10} ry={7} fill="#6b4ea0" /><path d="M100 90 q-20 -10 -40 0" stroke="#6b4ea0" strokeWidth={2} fill="none" /></Art> },
    { caption: "细胞核里有一团团容易被染色的物质", art: <Art bg="#151c18"><circle cx={160} cy={90} r={70} fill="#e8dcf2" />{[[130, 70], [170, 100], [150, 120], [190, 70]].map(([x, y]) => <path key={x} d={`M${x} ${y} q10 -8 22 4`} stroke="#6b4ea0" strokeWidth={5} fill="none" />)}</Art> },
  ] },
  guess: { question: "人的精子中有多少条染色体？", options: ["46 条", "23 条", "23 对"], right: 1, reveal: "生殖细胞中染色体数目是体细胞的一半，人的精子和卵细胞中各有 23 条。" },
  tasks: [["从细胞到基因", "由大到小排列"], ["染色体的数目", "体细胞、生殖细胞、受精卵"], ["染色体的组成", "在结构图上点选"]],
  blanks: [
    { text: ["细胞核中容易被碱性染料染成深色的物质叫", "。"], options: ["染色体", "叶绿体"] },
    { text: ["染色体主要由蛋白质和", "组成。"], options: ["DNA", "脂肪"] },
    { text: ["", "是有遗传效应的 DNA 片段。"], options: ["基因", "染色体"] },
    { text: ["生殖细胞中的染色体数目是体细胞的", "。"], options: ["一半", "两倍"] },
    { text: ["体细胞中的染色体是", "存在的。"], options: ["成对", "成单"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["层层放大", "染色体数目", "染色体结构图"]} render={i => i === 0 ? <ZoomTask ctx={ctx} seed={seed} /> : i === 1 ? <Counts ctx={ctx} seed={seed} /> : <Parts ctx={ctx} />} />,
});
function ZoomTask({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const [lv, setLv] = useState(0);
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="space-y-2"><Zoom level={lv} /><Slider label="放大" value={lv} min={0} max={4} set={setLv} /></div>
    <div className="space-y-2"><div className="text-sm font-bold">拖动滑块一层层放大，再按从大到小的顺序点出它们</div>
      <Sequencer seed={seed} cards={Object.fromEntries(LEVELS.map(l => [l, l]))} answer={[...LEVELS]} done={ctx.done[0]} onMiss={ctx.miss} hint={n => `下一层应该是“${n}”之前的那个结构所包含的。`}
        onDone={levels => ctx.complete(0, "细胞核中有染色体，染色体由 DNA 和蛋白质组成，DNA 上有许多基因。", { levels })} /></div>
  </div>;
}

/* ---------------- 16.3 性状遗传有一定的规律性 ---------------- */
function Square({ p1, p2, cells, set, done }: { p1: string; p2: string; cells: (string | null)[]; set?: (i: number, v: string) => void; done: boolean }) {
  const opts = p1.includes("X") ? ["XX", "XY"] : ["AA", "Aa", "aa"];
  return <table className="mx-auto border-separate border-spacing-1 text-center"><tbody>
    <tr><td className="label">♂ \ ♀</td>{[p2[0], p2[1]].map((g, i) => <td key={i} className="num rounded-md bg-raised px-3 py-1 font-black">{g}</td>)}</tr>
    {[p1[0], p1[1]].map((g, r) => <tr key={r}><td className="num rounded-md bg-raised px-3 py-1 font-black">{g}</td>{[0, 1].map(c => { const k = r * 2 + c; return <td key={c} className="rounded-[10px] border border-panel-border p-1.5">
      <div className="flex gap-1">{opts.map(o => <button key={o} type="button" disabled={done} aria-pressed={cells[k] === o} onClick={() => set?.(k, o)} className={`num rounded-md px-2 py-1 text-sm font-bold ${cells[k] === o ? "bg-ink text-bg" : "bg-panel-solid hover:bg-raised"}`}>{o}</button>)}</div></td>; })}</tr>)}
  </tbody></table>;
}
function SquareTask({ ctx, p1, p2, answer, idx, text, dataKey }: { ctx: LessonCtx; p1: string; p2: string; answer: readonly string[]; idx: number; text: string; dataKey: string }) {
  const [cells, setCells] = useState<(string | null)[]>(ctx.done[idx] ? [...answer] : [null, null, null, null]);
  return <div className="space-y-3"><Square p1={p1} p2={p2} cells={cells} done={ctx.done[idx]} set={(i, v) => setCells(c => c.map((x, k) => (k === i ? v : x)))} />
    {!ctx.done[idx] && <div className="text-center"><button type="button" className="btn btn-sm" disabled={cells.some(c => !c)} onClick={() => cells.every((c, i) => c === answer[i]) ? ctx.complete(idx, text, { [dataKey]: cells }) : ctx.miss("有的格子填错了：每一格是对应行的一个基因和对应列的一个基因组合。")}>检查遗传图解</button></div>}</div>;
}
function Pea({ tall }: { tall: boolean }) { return <svg viewBox="0 0 20 40" className="h-8 w-4"><path d={tall ? "M10 40 V4" : "M10 40 V24"} stroke="#3f8f3a" strokeWidth={2} /><ellipse cx={6} cy={tall ? 12 : 28} rx={4} ry={2} fill="#6aa84f" /><ellipse cx={14} cy={tall ? 20 : 32} rx={4} ry={2} fill="#6aa84f" /><circle cx={10} cy={tall ? 4 : 24} r={2.5} fill="#e9a6d0" /></svg>; }
function Garden({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const [runs, setRuns] = useState<number[]>([]), results = useMemo(() => runs.map((n, i) => plant(seed, i, n)), [runs, seed]);
  const total = runs.reduce((s, n) => s + n, 0), tall = results.reduce((s, r) => s + r.tall, 0), last = results[results.length - 1];
  const pts: [number, number][] = results.map((_, i) => { const n = runs.slice(0, i + 1).reduce((a, b) => a + b, 0), t = results.slice(0, i + 1).reduce((a, r) => a + r.tall, 0); return [i + 1, Math.round((t / n) * 1000) / 10]; });
  const lastPlants = last ? Array.from({ length: Math.min(60, runs[runs.length - 1]) }, (_, i) => i < Math.round((last.tall / runs[runs.length - 1]) * Math.min(60, runs[runs.length - 1]))) : [];
  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
    <div className="space-y-3"><div className="flex min-h-20 flex-wrap items-end gap-0.5 rounded-[12px] bg-[#e9dcc0] p-2">{lastPlants.map((t, i) => <Pea key={i} tall={t} />)}{!last && <span className="text-sm text-muted">还没有播种</span>}</div>
      <LineChart series={[{ pts: [[0, 75], [Math.max(1, runs.length), 75]], color: "var(--muted)", dash: true }, { pts, color: "var(--accent)" }]} xMax={Math.max(4, runs.length)} yMax={100} xLabel="第几次播种" yLabel="累计高茎占比/%" hLines={[{ y: 75, label: "75%", color: "var(--muted)" }]} xTicks={Math.max(4, runs.length)} /></div>
    <div className="space-y-3"><div className="rounded-[10px] bg-raised p-3 text-sm leading-6">孟德尔用纯种高茎和矮茎豌豆杂交，子一代全是高茎（Aa）。让子一代<b>自花传粉</b>，种下子二代的种子，统计高茎和矮茎。</div>
      <div className="flex gap-2">{RUN_SIZES.map(n => <button key={n} type="button" className="btn btn-sm btn-secondary flex-1" disabled={runs.length >= 12} onClick={() => setRuns(r => [...r, n])}>种 {n} 粒</button>)}</div>
      <table className="w-full text-sm"><tbody><tr><td className="label">累计</td><td className="num text-right font-bold">{total} 株</td></tr><tr><td className="label">高茎 : 矮茎</td><td className="num text-right font-bold">{tall} : {total - tall}{total - tall ? `（≈ ${(tall / (total - tall)).toFixed(2)} : 1）` : ""}</td></tr>
        {last && <tr><td className="label">刚才这次</td><td className="num text-right">{last.tall} : {last.short}</td></tr>}</tbody></table>
      {total >= MIN_PLANTED ? <Pick q="子二代中高茎和矮茎的数量比大约是" options={{ "3:1": "3 : 1", "1:1": "1 : 1", "1:0": "全是高茎" }} answer="3:1" done={ctx.done[1]} onMiss={ctx.miss}
        onRight={ratio => ctx.complete(1, "Aa × Aa 的后代中 AA : Aa : aa ≈ 1 : 2 : 1，高茎 : 矮茎 ≈ 3 : 1。种得越多，比例越接近 3 : 1。", { runs, ratio })} />
        : <Note>只种 10 粒时比例忽高忽低。至少累计种 {MIN_PLANTED} 株再下结论（还差 {MIN_PLANTED - total} 株）。</Note>}</div>
  </div>;
}
export const mendel = (seed: number): LessonConfig => {
  const [p1, p2] = squareCross(seed), inf = inferTask(seed);
  return {
    phenomenon: { question: "高茎豌豆和矮茎豌豆杂交，后代会长成中等高度吗？", cards: [
      { caption: "孟德尔在修道院的花园里种了 8 年豌豆", art: <Art bg="#eef4e6">{[60, 100, 140, 180, 220, 260].map((x, i) => <path key={x} d={`M${x} 160 V${i % 3 ? 70 : 120}`} stroke="#3f8f3a" strokeWidth={5} />)}</Art> },
      { caption: "子一代全是高茎，矮茎好像“消失”了", art: <Art bg="#f2ecdf">{[110, 160, 210].map(x => <path key={x} d={`M${x} 160 V60`} stroke="#3f8f3a" strokeWidth={6} />)}</Art> },
    ] },
    guess: { question: "子一代高茎豌豆自交，子二代会是", options: ["全是高茎", "高茎和矮茎都有，高茎多", "全是中等高度"], right: 1, reveal: "隐性基因没有消失，子二代中又出现了矮茎，高茎 : 矮茎 ≈ 3 : 1。" },
    tasks: [["遗传图解", `${p1} × ${p2}`], ["豌豆田实验", "种得越多越接近规律"], ["推断亲本", "根据后代比例"]],
    blanks: [
      { text: ["子一代表现出来的性状叫", "性状。"], options: ["显性", "隐性"] },
      { text: ["子一代没有表现出来的性状叫", "性状。"], options: ["隐性", "显性"] },
      { text: ["子一代高茎豌豆的基因组成是", "。"], options: ["Aa", "AA"] },
      { text: ["子二代中高茎与矮茎的比例约为", "。"], options: ["3:1", "1:1"] },
      { text: ["统计的数量越多，结果", "理论比例。"], options: ["越接近", "越偏离"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["遗传图解", "豌豆田", "推断亲本"]} render={i => i === 0
      ? <div className="space-y-3"><div className="rounded-[10px] bg-raised p-3 text-sm">用 A 表示显性的高茎基因，a 表示隐性的矮茎基因。亲本 <b className="num">{p1}</b> × <b className="num">{p2}</b>，填出后代的基因组成。</div>
        <SquareTask ctx={ctx} p1={p1} p2={p2} answer={punnett(p1 as Geno, p2 as Geno)} idx={0} dataKey="square" text="每个亲本产生的生殖细胞只含成对基因中的一个，受精时随机结合。" /></div>
      : i === 1 ? <Garden ctx={ctx} seed={seed} />
      : <div className="space-y-3"><div className="rounded-[10px] bg-raised p-3 text-sm">一组豌豆杂交实验得到高茎 <b className="num">{inf.tall}</b> 株、矮茎 <b className="num">{inf.short}</b> 株。</div>
        <Pick q="亲本的基因组成最可能是" options={Object.fromEntries((Object.keys(PARENT_OPTIONS) as ParentCross[]).map(k => [k, k.replace("×", " × ")]))} answer={inf.key} done={ctx.done[2]} onMiss={ctx.miss}
          onRight={parents => ctx.complete(2, "后代约 3:1 说明双亲都是 Aa；约 1:1 说明一方 Aa、一方 aa；全是显性说明一方是 AA。", { parents })} /></div>} />,
  };
};

/* ---------------- 16.4 性别和性别决定 ---------------- */
function Karyotype({ male }: { male: boolean }) {
  return <svg viewBox="0 0 320 140" className="w-full rounded-[12px] bg-[var(--canvas)]">{Array.from({ length: 23 }, (_, i) => {
    const x = 10 + (i % 12) * 26, y = 10 + Math.floor(i / 12) * 66, sexPair = i === 22, h = sexPair ? 40 : 46 - (i % 12) * 2;
    return <g key={i}><rect x={x} y={y} width={7} height={h} rx={3.5} fill={sexPair ? "#d9363e" : "#6b4ea0"} /><rect x={x + 9} y={y} width={7} height={sexPair && male ? 16 : h} rx={3.5} fill={sexPair ? "#d9363e" : "#a88be0"} />
      <text x={x + 8} y={y + 58} fontSize={8} textAnchor="middle" fill="var(--muted)">{sexPair ? "性" : i + 1}</text></g>; })}</svg>;
}
function Marbles({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const seq = useMemo(() => { const r = rng(seed * 31 + 7); return Array.from({ length: 2000 }, () => r() < 0.5); }, [seed]), [n, setN] = useState(0);
  const boys = seq.slice(0, n).filter(Boolean).length, pts: [number, number][] = [];
  for (let k = 1, b = 0; k <= n; k++) { b += seq[k - 1] ? 1 : 0; if (k % Math.max(1, Math.floor(n / 80)) === 0 || k === n) pts.push([k, Math.round((b / k) * 1000) / 10]); }
  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
    <div className="space-y-3"><div className="flex items-center justify-center gap-6 rounded-[12px] bg-raised p-3 text-sm"><div className="text-center"><div className="flex gap-1">{Array.from({ length: 6 }, (_, i) => <span key={i} className={`grid size-6 place-items-center rounded-full text-[10px] font-black text-white ${i % 2 ? "bg-[#2a6fc9]" : "bg-[#cc4f7a]"}`}>{i % 2 ? "Y" : "X"}</span>)}</div><div className="label mt-1">精子袋：X、Y 各半</div></div>
      <div className="text-center"><div className="flex gap-1">{Array.from({ length: 4 }, (_, i) => <span key={i} className="grid size-6 place-items-center rounded-full bg-[#cc4f7a] text-[10px] font-black text-white">X</span>)}</div><div className="label mt-1">卵细胞袋：都是 X</div></div></div>
      <LineChart series={[{ pts, color: "#2a6fc9" }]} xMax={Math.max(10, n)} yMax={100} xLabel="模拟次数" yLabel="男孩占比/%" hLines={[{ y: 50, label: "50%", color: "var(--muted)" }]} /></div>
    <div className="space-y-3"><div className="flex gap-2">{[1, 10, 100].map(k => <button key={k} type="button" className="btn btn-sm btn-secondary flex-1" disabled={n >= 2000} onClick={() => setN(v => Math.min(2000, v + k))}>摸 {k} 次</button>)}</div>
      <div className="rounded-[10px] bg-raised p-3 text-sm"><div className="num">共 {n} 次：男孩（XY）<b>{boys}</b>，女孩（XX）<b>{n - boys}</b></div>{n > 0 && <div className="num text-muted">最近一次：{seq[n - 1] ? "Y + X → 男孩" : "X + X → 女孩"}</div>}</div>
      {n >= MIN_DRAWS ? <Pick q="模拟次数足够多时，男女比例接近" options={{ "1:1": "1 : 1", "1:2": "1 : 2", "2:1": "2 : 1" }} answer="1:1" done={ctx.done[2]} onMiss={ctx.miss}
        onRight={ratio => ctx.complete(2, "含 X 和含 Y 的精子数量相等，与卵细胞结合的机会均等，所以生男生女的机会各占 50%。", { draws: n, ratio })} />
        : <Note>每次从两个袋子里各摸一个，组合成一个“孩子”。至少模拟 {MIN_DRAWS} 次（还差 {MIN_DRAWS - n} 次）。</Note>}</div>
  </div>;
}
export const sex = (seed: number): LessonConfig => {
  const male = karyoSex(seed) === "male";
  return {
    phenomenon: { question: "生男还是生女，是由谁决定的？", cards: [
      { caption: "人的体细胞中有 23 对染色体", art: <Art bg="#f3eef6">{Array.from({ length: 12 }, (_, i) => <rect key={i} x={40 + i * 20} y={60} width={8} height={50 - i * 2} rx={4} fill="#6b4ea0" />)}</Art> },
      { caption: "有一对染色体，男女不一样", art: <Art bg="#f6eeee"><rect x={120} y={50} width={14} height={80} rx={7} fill="#d9363e" /><rect x={140} y={50} width={14} height={80} rx={7} fill="#d9363e" /><rect x={200} y={50} width={14} height={80} rx={7} fill="#d9363e" /><rect x={220} y={50} width={14} height={30} rx={7} fill="#d9363e" /></Art> },
    ] },
    guess: { question: "生男还是生女，主要取决于", options: ["母亲的卵细胞", "父亲的精子含 X 还是 Y", "怀孕时吃了什么"], right: 1, reveal: "卵细胞都含 X；精子有含 X 和含 Y 两种。含 Y 的精子与卵细胞结合发育成男孩。" },
    tasks: [["看染色体判断性别", "找到那对性染色体"], ["性别遗传图解", "♂XY × ♀XX"], ["摸球模拟", "生男生女的机会"]],
    blanks: [
      { text: ["男性的性染色体组成是", "。"], options: ["XY", "XX"] },
      { text: ["女性的性染色体组成是", "。"], options: ["XX", "XY"] },
      { text: ["卵细胞中的性染色体只有", "。"], options: ["X", "Y"] },
      { text: ["含", "的精子与卵细胞结合，发育成男孩。"], options: ["Y", "X"] },
      { text: ["生男生女的机会均等，比例约为", "。"], options: ["1:1", "2:1"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["染色体图", "遗传图解", "摸球模拟"]} render={i => i === 0
      ? <div className="space-y-3"><Karyotype male={male} /><Pick q="这是一个人体细胞中的染色体排列图。红色的是性染色体，这个人是" options={{ male: "男性", female: "女性" }} answer={male ? "male" : "female"} done={ctx.done[0]} onMiss={ctx.miss}
        why={{ male: "这对性染色体大小相同，是 XX。", female: "这对性染色体一条大一条小，小的是 Y。" }} onRight={karyo => ctx.complete(0, "男性的一对性染色体一大一小（XY），女性的一对大小相同（XX）。", { karyo })} /></div>
      : i === 1 ? <div className="space-y-3"><div className="rounded-[10px] bg-raised p-3 text-sm">父亲（XY）产生含 X 或含 Y 的精子，母亲（XX）只产生含 X 的卵细胞。填出后代的性染色体组成。</div>
        <SquareTask ctx={ctx} p1="XY" p2="XX" answer={SEX_SQUARE} idx={1} dataKey="square" text="后代中 XX（女）和 XY（男）各占一半。" /></div>
      : <Marbles ctx={ctx} seed={seed} />} />,
  };
};

/* ---------------- 16.5 遗传与转基因技术 ---------------- */
function MouseGrowth() {
  const w = (k: number, big: boolean) => Math.round((big ? 8 : 5) * (1 - Math.max(0.1, 1 - k / 12)) * 10) / 10 + 1;
  return <LineChart series={[{ pts: Array.from({ length: 13 }, (_, k) => [k, w(k, true) * 10]), color: "#d9363e", label: "注入基因" }, { pts: Array.from({ length: 13 }, (_, k) => [k, w(k, false) * 10]), color: "#6d6f72", label: "同胎对照" }]} xMax={12} yMax={100} xLabel="周龄" yLabel="体重/克（示意）" xTicks={6} />;
}
export const transgenic = (): LessonConfig => ({
  phenomenon: { question: "把一种生物的基因放进另一种生物，会发生什么？", cards: [
    { caption: "同一窝出生的小鼠，有一只长得特别大", art: <Art bg="#f3f0e8"><ellipse cx={110} cy={100} rx={30} ry={18} fill="#c9c2b5" /><ellipse cx={210} cy={96} rx={56} ry={34} fill="#c9c2b5" /></Art> },
    { caption: "种了抗虫棉的田里，棉铃虫一吃叶子就死了", art: <Art bg="#eef4e6"><path d="M160 160 V60" stroke="#3f8f3a" strokeWidth={6} /><circle cx={160} cy={56} r={18} fill="#fff" stroke="#ccc" /></Art> },
  ] },
  guess: { question: "超级鼠长得特别大，是因为", options: ["吃得比别的小鼠多", "体内被转入了大鼠的生长激素基因", "被注射了生长激素"], right: 1, reveal: "注入受精卵的大鼠生长激素基因在小鼠体内表达，说明基因控制生物的性状。" },
  tasks: [["超级鼠实验", "步骤与注入部位"], ["设置对照", "证明是基因的作用"], ["生物技术分类", "转基因与其他技术"]],
  blanks: [
    { text: ["超级鼠实验说明", "控制生物的性状。"], options: ["基因", "环境"] },
    { text: ["大鼠生长激素基因被注入小鼠的", "中。"], options: ["受精卵", "肌肉细胞"] },
    { text: ["把一种生物的基因转入另一种生物体内的技术叫", "技术。"], options: ["转基因", "克隆"] },
    { text: ["转基因生物获得了新的", "。"], options: ["性状", "器官"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["超级鼠实验", "对照组", "技术分类"]} render={i => i === 0 ? <MouseTask ctx={ctx} />
    : i === 1 ? <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"><MouseGrowth />
      <Pick q="要证明超级鼠长得大是转入的基因造成的，应该和哪一组比较？" options={{ sibling: "同一胎出生、没有注入基因的小鼠", bigRat: "提供基因的大鼠", anyMouse: "随便找一只成年小鼠" }} answer="sibling" done={ctx.done[1]} onMiss={ctx.miss}
        why={{ bigRat: "大鼠和小鼠不是同种生物，没有可比性。", anyMouse: "年龄、亲代都不同，变量太多。" }} onRight={control => ctx.complete(1, "对照组与实验组只有“是否注入基因”这一个变量不同，体型差异才能归因于基因。", { control })} /></div>
    : <Sorter items={Object.fromEntries(Object.entries(BIOTECH).map(([k, v]) => [k, v[0]]))} cats={BIOTECH_KINDS} answer={Object.fromEntries(Object.entries(BIOTECH).map(([k, v]) => [k, v[1]])) as Record<string, keyof typeof BIOTECH_KINDS>} done={ctx.done[2]} onMiss={ctx.miss}
      onDone={biotech => ctx.complete(2, "转基因技术改变了生物的基因组成；克隆是无性繁殖；杂交育种利用已有基因重新组合。", { biotech })} />} />,
});
function MouseTask({ ctx }: { ctx: LessonCtx }) {
  const [order, setOrder] = useState<string[] | null>(ctx.done[0] ? MOUSE_ORDER : null);
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="space-y-2"><div className="text-sm font-bold">按顺序点出超级鼠实验的步骤</div>
      <Sequencer cards={MOUSE_STEPS} answer={MOUSE_ORDER} done={!!order} onMiss={ctx.miss} onDone={setOrder} /></div>
    <div className="space-y-3">{order && <Pick q="为什么要把基因注入受精卵，而不是注入一只成年小鼠的肌肉里？" options={{ zygote: "受精卵发育成的每个细胞都带有这个基因", body: "成年小鼠的细胞太硬，注射不进去", same: "两种做法效果一样" }} answer="zygote" done={ctx.done[0]} onMiss={ctx.miss}
      onRight={() => ctx.complete(0, "受精卵经过分裂、分化发育成个体，转入的基因会进入每个细胞，并能遗传给后代。", { order, target: "zygote" })} />}
      <svg viewBox="0 0 240 120" className="w-full rounded-[12px] bg-[var(--canvas)]"><circle cx={70} cy={60} r={36} fill="#f6dccf" stroke="#c99a8a" strokeWidth={3} /><circle cx={70} cy={60} r={12} fill="#a86a5a" /><path d="M200 30 L110 56" stroke="#7d8a95" strokeWidth={4} /><path d="M118 52 l-14 6 l12 2" fill="#d9363e" /><text x={160} y={100} fontSize={11} textAnchor="middle" fill="var(--muted)">显微注射：把基因注入受精卵的细胞核</text></svg></div>
  </div>;
}

/* ---------------- 16.6 遗传病与人类健康 ---------------- */
function Pedigree({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const fam = pedigree(seed), [marks, setMarks] = useState<Record<string, string>>(ctx.done[0] ? Object.fromEntries(fam.map(m => [m.id, pedigreeAnswer(m)])) : {}), [cur, setCur] = useState(fam[0].id);
  const kids = fam.filter(m => m.gen === 2), w = 300, kx = (i: number) => Math.round(w / 2 - ((kids.length - 1) * 70) / 2 + i * 70);
  const node = (m: (typeof fam)[number], x: number, y: number) => <g key={m.id} className="cursor-pointer" onClick={() => setCur(m.id)}>
    {m.sex === "m" ? <rect x={x - 14} y={y - 14} width={28} height={28} fill={m.affected ? "#1c2e24" : "#fff"} stroke={cur === m.id ? "var(--accent)" : "#1c2e24"} strokeWidth={cur === m.id ? 4 : 2} />
      : <circle cx={x} cy={y} r={14} fill={m.affected ? "#1c2e24" : "#fff"} stroke={cur === m.id ? "var(--accent)" : "#1c2e24"} strokeWidth={cur === m.id ? 4 : 2} />}
    <text x={x} y={y + 30} fontSize={10} textAnchor="middle" fill="var(--muted)">{m.label}</text>{marks[m.id] && <text x={x} y={y + 44} fontSize={11} textAnchor="middle" fontWeight={800} fill="var(--accent)">{marks[m.id]}</text>}</g>;
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <svg viewBox={`0 0 ${w} 190`} className="w-full rounded-[12px] bg-[var(--canvas)]" role="img" aria-label="白化病家族系谱图">
      <line x1={110} y1={40} x2={190} y2={40} stroke="#1c2e24" strokeWidth={2} /><line x1={150} y1={40} x2={150} y2={80} stroke="#1c2e24" strokeWidth={2} /><line x1={kx(0)} y1={80} x2={kx(kids.length - 1)} y2={80} stroke="#1c2e24" strokeWidth={2} />
      {kids.map((_, i) => <line key={i} x1={kx(i)} y1={80} x2={kx(i)} y2={106} stroke="#1c2e24" strokeWidth={2} />)}
      {node(fam[0], 96, 40)}{node(fam[1], 204, 40)}{kids.map((m, i) => node(m, kx(i), 120))}
      <g transform="translate(8 176)" fontSize={9} fill="var(--muted)"><rect width={9} height={9} fill="#fff" stroke="#1c2e24" /><text x={13} y={8}>正常男</text><circle cx={58} cy={4.5} r={4.5} fill="#fff" stroke="#1c2e24" /><text x={66} y={8}>正常女</text><rect x={106} width={9} height={9} fill="#1c2e24" /><text x={119} y={8}>患病</text></g></svg>
    <div className="space-y-3"><div className="rounded-[10px] bg-raised p-3 text-sm leading-6">白化病由隐性基因 a 控制。点选家族成员，标出他（她）的基因组成。正常的子女如果无法确定，选“AA或Aa”。</div>
      <div className="text-sm font-bold">{fam.find(m => m.id === cur)!.label}：</div>
      <div className="flex flex-wrap gap-2">{GENO_MARKS.map(g => <button key={g} type="button" className="choice" disabled={ctx.done[0]} aria-pressed={marks[cur] === g} onClick={() => setMarks(m => ({ ...m, [cur]: g }))}>{g}</button>)}</div>
      {!ctx.done[0] && <button type="button" className="btn btn-sm" disabled={fam.some(m => !marks[m.id])} onClick={() => { const bad = fam.find(m => marks[m.id] !== pedigreeAnswer(m)); if (bad) return ctx.miss(bad.gen === 1 ? "父母都正常却生出了患病的孩子，说明父母都携带隐性致病基因。" : bad.affected ? "患者表现出隐性性状，两个基因都是隐性的。" : "正常孩子可能从父母那里得到 AA，也可能是 Aa。"); ctx.complete(0, "正常的父母都是 Aa，是致病基因的携带者；患病孩子是 aa。", { marks }); }}>检查</button>}</div>
  </div>;
}
function Cousins({ ctx }: { ctx: LessonCtx }) {
  const [related, setRelated] = useState(false), p = sickChance(related), per = Math.round(p * 10000 * 10) / 10;
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="space-y-3"><div className="seg">{([false, true] as const).map(v => <button key={String(v)} type="button" aria-pressed={related === v} onClick={() => setRelated(v)}>{v ? "表兄妹结婚" : "无血缘关系的夫妻"}</button>)}</div>
      <svg viewBox="0 0 200 100" className="w-full rounded-[12px] bg-[var(--canvas)]">{Array.from({ length: 2000 }, (_, i) => <rect key={i} x={(i % 80) * 2.5} y={Math.floor(i / 80) * 4} width={2} height={3} fill={i < Math.round(p * 2000 * 5) ? "#d9363e" : "#d6d9d4"} />)}</svg>
      <Note>每 10000 个孩子中约有 <b className="num">{per}</b> 个患这种隐性遗传病（假设人群中每 {CARRIER} 人有 1 人携带致病基因，表兄妹之间约有 1/8 的基因相同；图中按 2000 格放大显示）。</Note></div>
    <Pick q="与无血缘关系的夫妻相比，近亲结婚的后代患隐性遗传病的机会" options={{ higher: "明显增大", same: "差不多", lower: "更小" }} answer="higher" done={ctx.done[2]} onMiss={ctx.miss}
      onRight={() => ctx.complete(2, "近亲带有相同隐性致病基因的可能性大，后代患病机会明显增大，所以我国法律禁止直系血亲和三代以内的旁系血亲结婚。", { cousin: "higher" })} />
  </div>;
}
export const pedigree_ = (seed: number): LessonConfig => ({
  phenomenon: { question: "父母都很健康，为什么孩子会得遗传病？", cards: [
    { caption: "白化病患者的皮肤和毛发缺少黑色素", art: <Art bg="#f3f0ea"><circle cx={160} cy={84} r={36} fill="#f6efe6" stroke="#d8cfc4" strokeWidth={3} /><path d="M126 70 Q160 30 194 70" fill="#f8f4ec" stroke="#e0d8cc" strokeWidth={3} /></Art> },
    { caption: "一家人里，只有一个孩子患病", art: <Art bg="#eef0f2"><rect x={100} y={40} width={28} height={28} fill="#fff" stroke="#333" strokeWidth={2} /><circle cx={214} cy={54} r={14} fill="#fff" stroke="#333" strokeWidth={2} /><circle cx={160} cy={130} r={14} fill="#333" /></Art> },
  ] },
  guess: { question: "父母都正常，孩子却患了白化病，说明", options: ["白化病会传染", "父母都携带隐性致病基因", "孩子的病与遗传无关"], right: 1, reveal: "父母都是 Aa，虽然表现正常，但都能把隐性致病基因 a 传给孩子。" },
  tasks: [["分析家族系谱", "标出每个人的基因组成"], ["再生一个孩子", "患病的概率"], ["近亲结婚", "比较患病机会"]],
  blanks: [
    { text: ["白化病是由", "基因控制的遗传病。"], options: ["隐性", "显性"] },
    { text: ["表现正常、生出白化病孩子的父母，基因组成都是", "。"], options: ["Aa", "AA"] },
    { text: ["这对父母再生一个孩子，患白化病的概率是", "。"], options: ["1/4", "1/2"] },
    { text: ["禁止", "可以降低隐性遗传病的发病率。"], options: ["近亲结婚", "晚婚"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["家族系谱", "患病概率", "近亲结婚"]} render={i => i === 0 ? <Pedigree ctx={ctx} seed={seed} />
    : i === 1 ? <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"><Square p1="Aa" p2="Aa" cells={["AA", "Aa", "Aa", "aa"]} done />
      <Pick q="这对父母再生一个孩子，患白化病的概率是" options={{ "1/4": "1/4", "1/2": "1/2", "3/4": "3/4", "0": "0" }} answer="1/4" done={ctx.done[1]} onMiss={ctx.miss} why={{ "3/4": "3/4 是表现正常的概率。" }}
        onRight={prob => ctx.complete(1, "Aa × Aa 的后代中 aa 占 1/4，每生一个孩子患病概率都是 1/4，与之前生了几个孩子无关。", { prob })} /></div>
    : <Cousins ctx={ctx} />} />,
});
