"use client";
import { useEffect, useMemo, useState } from "react";
import { bacteriaCount, bacteriaTask, FERMENTERS, FOODS, foodSet, isControlPair, jarOrder, JARS, KEEP, KEEP_WAYS, keepSet, KINDS, MICROBES, microbeSet, moldCover, moldVar, OPTIMUM, TEMP_CHOICES, visibleIn, yeastGas, type Jar, type Microbe, type MicrobeKind } from "@/lib/g8a/microbes";
import { rng } from "@/lib/rng";
import { LineChart, Note, NumAnswer, Pick, Slider, TaskTabs, type Series } from "@/components/bio/kit";
import { Art } from "../LabKit";
import { Sorter, type LessonConfig, type LessonCtx } from "../LessonShell";

/* ---------------- 12.1 微生物的特点和主要类型 ---------------- */
/** 培养皿中细菌的位置（固定种子，模块加载时算一次） */
const DISH_PTS = (() => { const r = rng(5); return Array.from({ length: 512 }, () => { const a = r() * 6.283, d = Math.sqrt(r()) * 70; return [Math.round(90 + Math.cos(a) * d), Math.round(90 + Math.sin(a) * d)]; }); })();
/** 各种微生物的示意画（视野 200×200），electron 为电子显微镜灰度风格 */
function MicrobeArt({ id, scope }: { id: Microbe; scope: "light" | "electron" }) {
  const r = rng(id.length * 97), ink = scope === "electron" ? "#2a2f2c" : "#4a3a7a", fill = scope === "electron" ? "#c9cdca" : "#d9cdf2";
  if (!visibleIn(id, scope)) return <g><text x={100} y={96} textAnchor="middle" fontSize={13} fill="#6a6f6c">视野里看不到它</text><text x={100} y={116} textAnchor="middle" fontSize={11} fill="#8a8f8c">换电子显微镜试试</text></g>;
  const at = (n: number) => Array.from({ length: n }, () => [Math.round(30 + r() * 140), Math.round(30 + r() * 140), Math.round(r() * 180)] as const);
  switch (id) {
    case "coccus": return <g>{at(5).flatMap(([x, y], k) => [0, 1, 2, 3].map(i => <circle key={`${k}${i}`} cx={x + (i % 2) * 13} cy={y + Math.floor(i / 2) * 13} r={7} fill={fill} stroke={ink} strokeWidth={1.5} />))}</g>;
    case "bacillus": return <g>{at(7).map(([x, y, a], k) => <g key={k} transform={`rotate(${a} ${x} ${y})`}><rect x={x - 16} y={y - 6} width={32} height={12} rx={6} fill={fill} stroke={ink} strokeWidth={1.5} /><path d={`M${x + 16} ${y} q8 -6 14 0 t14 0`} fill="none" stroke={ink} strokeWidth={1} /></g>)}</g>;
    case "spirillum": return <g>{at(5).map(([x, y, a], k) => <path key={k} transform={`rotate(${a} ${x} ${y})`} d={`M${x - 26} ${y} q6.5 -10 13 0 t13 0 t13 0 t13 0`} fill="none" stroke={ink} strokeWidth={4} strokeLinecap="round" />)}</g>;
    case "yeast": return <g>{at(5).map(([x, y], k) => <g key={k}><ellipse cx={x} cy={y} rx={17} ry={13} fill={fill} stroke={ink} strokeWidth={1.5} /><circle cx={x - 3} cy={y} r={4} fill={ink} /><circle cx={x + 6} cy={y - 3} r={4} fill="#fff" stroke={ink} strokeWidth={0.8} />{k % 2 === 0 && <ellipse cx={x + 21} cy={y - 8} rx={7} ry={6} fill={fill} stroke={ink} strokeWidth={1.5} />}</g>)}</g>;
    case "penicillium": return <g stroke={ink} fill="none" strokeWidth={2}><path d="M20 170 Q100 150 180 172" />{[50, 100, 150].map(x => <g key={x}><path d={`M${x} 162 L${x} 70`} />{[-14, -5, 5, 14].map(dx => <g key={dx}><path d={`M${x} 70 L${x + dx} 52`} />{[0, 1, 2].map(i => <circle key={i} cx={x + dx * (1 + i * 0.18)} cy={46 - i * 8} r={3.5} fill="#7aa86b" stroke="none" />)}</g>)}</g>)}</g>;
    case "mucor": return <g stroke={ink} fill="none" strokeWidth={2}><path d="M15 172 Q100 156 185 172" />{[45, 95, 150].map((x, i) => <g key={x}><path d={`M${x} 166 Q${x + 6} 120 ${x} ${80 - i * 8}`} /><circle cx={x} cy={68 - i * 8} r={13} fill="#3d3a36" /></g>)}</g>;
    case "tmv": return <g>{at(9).map(([x, y, a], k) => <rect key={k} transform={`rotate(${a} ${x} ${y})`} x={x - 22} y={y - 3} width={44} height={6} rx={2} fill="#9ba19d" stroke={ink} strokeWidth={1} />)}</g>;
    case "phage": return <g>{at(5).map(([x, y], k) => <g key={k} stroke={ink} strokeWidth={1.5}><polygon points={`${x},${y - 16} ${x + 9},${y - 10} ${x + 9},${y} ${x},${y + 5} ${x - 9},${y} ${x - 9},${y - 10}`} fill="#a9aeaa" /><path d={`M${x} ${y + 5} V${y + 22} M${x} ${y + 22} l-9 8 M${x} ${y + 22} l9 8 M${x} ${y + 22} l-4 10 M${x} ${y + 22} l4 10`} fill="none" /></g>)}</g>;
    case "flu": return <g>{at(7).map(([x, y], k) => <g key={k}><circle cx={x} cy={y} r={11} fill="#a9aeaa" stroke={ink} strokeWidth={1.5} />{Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.283; return <line key={i} x1={Math.round(x + Math.cos(a) * 11)} y1={Math.round(y + Math.sin(a) * 11)} x2={Math.round(x + Math.cos(a) * 16)} y2={Math.round(y + Math.sin(a) * 16)} stroke={ink} strokeWidth={1.5} />; })}</g>)}</g>;
  }
}
function Scope({ id, scope }: { id: Microbe; scope: "light" | "electron" }) {
  return <svg viewBox="0 0 200 200" className="mx-auto w-full max-w-[260px]" role="img" aria-label={`${scope === "light" ? "光学" : "电子"}显微镜视野`}>
    <defs><clipPath id={`m-${id}-${scope}`}><circle cx={100} cy={100} r={96} /></clipPath></defs>
    <circle cx={100} cy={100} r={98} fill={scope === "electron" ? "#e4e7e5" : "#f6f3e8"} stroke="#1c2e24" strokeWidth={4} />
    <g clipPath={`url(#m-${id}-${scope})`}><MicrobeArt id={id} scope={scope} /></g>
  </svg>;
}
function Survey({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const set = useMemo(() => microbeSet(seed), [seed]), [cur, setCur] = useState<Microbe>(set[0]), [scope, setScope] = useState<"light" | "electron">("light"), [seen, setSeen] = useState<Microbe[]>([]);
  const label = (m: Microbe) => `样本 ${"ABCDEF"[set.indexOf(m)]}`;
  const view = (m: Microbe, s: "light" | "electron") => { setCur(m); setScope(s); if (visibleIn(m, s)) setSeen(v => (v.includes(m) ? v : [...v, m])); };
  const seenNow = visibleIn(cur, scope) && !seen.includes(cur) ? [...seen, cur] : seen;
  return <div className="space-y-5">
    <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-2"><div className="seg">{(["light", "electron"] as const).map(s => <button key={s} type="button" aria-pressed={scope === s} onClick={() => view(cur, s)}>{s === "light" ? "光学显微镜 ×1000" : "电子显微镜 ×50000"}</button>)}</div>
        <Scope id={cur} scope={scope} /></div>
      <div className="space-y-3"><div className="flex flex-wrap gap-2">{set.map(m => <button key={m} type="button" className="choice" aria-pressed={cur === m} onClick={() => view(m, scope)}>{label(m)}{seenNow.includes(m) ? " ✓" : ""}</button>)}</div>
        <div className="min-h-24 rounded-[10px] bg-raised p-3 text-sm leading-6">{visibleIn(cur, scope) ? <><b>{label(cur)}：{MICROBES[cur].name}</b><br />{MICROBES[cur].note}。大小约 <span className="num">{MICROBES[cur].um}</span> 微米。</> : <span className="text-muted">光学显微镜下看不到这个样本。它可能非常小，要用放大倍数更高的电子显微镜。</span>}</div>
        <Note>逐个观察 6 个样本，注意有没有细胞结构、有没有成形的细胞核、是单细胞还是由菌丝构成。</Note></div>
    </div>
    {seenNow.length === set.length ? <div><div className="label mb-2">根据观察到的结构，把 6 个样本归入三个类群（可以随时回到上面再看）</div>
      <Sorter items={Object.fromEntries(set.map(m => [m, label(m)]))} cats={KINDS} answer={Object.fromEntries(set.map(m => [m, MICROBES[m].kind])) as Record<string, MicrobeKind>} done={ctx.done[0]} onMiss={ctx.miss}
        onDone={kinds => ctx.complete(0, "细菌是单细胞、没有成形的细胞核；真菌有成形的细胞核，有单细胞也有多细胞；病毒没有细胞结构。", { kinds })} /></div>
      : <Note>还有 {set.length - seenNow.length} 个样本没有看清楚。</Note>}
  </div>;
}
function Dish({ n }: { n: number }) {
  const shown = Math.min(n, 512);
  return <svg viewBox="0 0 180 180" className="mx-auto w-full max-w-[220px]"><circle cx={90} cy={90} r={84} fill="#f3ecd2" stroke="#9a8f6f" strokeWidth={3} />
    {DISH_PTS.slice(0, shown).map(([x, y], i) => <rect key={i} x={x - 2} y={y - 1} width={4} height={2} rx={1} fill="#7a5ab0" transform={`rotate(${(i * 47) % 180} ${x} ${y})`} />)}</svg>;
}
function Growth({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = bacteriaTask(seed), [m, setM] = useState(0), n = bacteriaCount(t.n0, t.gen, m);
  const pts: [number, number][] = Array.from({ length: 61 }, (_, i) => [i, bacteriaCount(t.n0, t.gen, i)]);
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="space-y-3"><Dish n={n} /><Slider label="培养时间" value={m} min={0} max={60} step={5} set={setM} unit=" 分钟" />
      <div className="text-center text-sm">现在有 <b className="num text-lg">{n}</b> 个细菌</div></div>
    <div className="space-y-3"><LineChart series={[{ pts: pts.filter(p => p[0] <= m), color: "var(--accent-2)" }]} xMax={60} yMax={bacteriaCount(t.n0, t.gen, 60)} xLabel="时间/分钟" yLabel="细菌数/个" xTicks={6} />
      <Note>细菌靠分裂生殖：一个细菌分成两个。这个培养皿开始有 {t.n0} 个细菌，每 {t.gen} 分钟分裂一次。只能观察 1 小时，后面要靠规律推算。</Note>
      <NumAnswer label={`照这样的速度（营养充足），${t.hours} 小时后一共有多少个细菌？`} unit="个" answer={bacteriaCount(t.n0, t.gen, t.hours * 60)} done={ctx.done[1]} onMiss={ctx.miss}
        hint={`${t.hours} 小时里分裂了 ${t.hours * 60} ÷ ${t.gen} 次，每次数量翻一倍。`} onRight={count => ctx.complete(1, "细菌繁殖得很快，所以食物沾上少量细菌，过一段时间就会变质。", { count })} /></div>
  </div>;
}
function Bread({ cover }: { cover: number }) {
  const r = rng(11), spots = Array.from({ length: 30 }, () => [Math.round(20 + r() * 80), Math.round(18 + r() * 44), Math.round(4 + r() * 10)]);
  return <svg viewBox="0 0 120 80" className="w-full"><rect x={8} y={8} width={104} height={64} rx={14} fill="#e8c88a" stroke="#b8904a" strokeWidth={2} />
    {spots.slice(0, Math.round(cover / 3.3)).map(([x, y, s], i) => <circle key={i} cx={x} cy={y} r={s} fill={i % 3 ? "#5f8f5a" : "#3c4a3a"} opacity={0.75} />)}</svg>;
}
function Mold({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const v = moldVar(seed), jars = jarOrder(seed), [day, setDay] = useState(0), [sel, setSel] = useState<Jar[]>([]);
  return <div className="space-y-4">
    <div className="rounded-[10px] bg-raised p-3 text-sm"><b>探究问题：{v === "water" ? "水分" : "温度"}对霉菌生长有影响吗？</b> 选出两个培养瓶组成一组对照实验，再拖动天数观察结果。</div>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{jars.map((j, i) => <button key={j} type="button" disabled={ctx.done[2]} onClick={() => setSel(s => (s.includes(j) ? s.filter(x => x !== j) : [...s.slice(-1), j]))}
      className={`rounded-[12px] border p-2 text-left transition ${sel.includes(j) ? "border-ink ring-2 ring-ink" : "border-panel-border bg-panel-solid hover:border-ink/40"}`}>
      <div className="label">{"甲乙丙丁"[i]} 瓶</div><Bread cover={moldCover(j, day)} /><div className="mt-1 text-xs font-semibold">{JARS[j].label}</div><div className="num text-xs text-muted">霉菌覆盖 {moldCover(j, day)}%</div></button>)}</div>
    <Slider label="培养天数" value={day} min={0} max={7} set={setDay} unit=" 天" />
    {!ctx.done[2] && <button type="button" className="btn btn-sm" disabled={sel.length !== 2} onClick={() => isControlPair(v, sel[0], sel[1]) ? ctx.complete(2, `这两瓶只有${v === "water" ? "水分" : "温度"}不同，其他条件相同，结果的差异就是这个变量造成的。霉菌的生长需要适宜的温度和水分。`, { pair: sel })
      : ctx.miss(JARS[sel[0]].temp !== JARS[sel[1]].temp && JARS[sel[0]].water !== JARS[sel[1]].water ? "这两瓶温度和水分都不同，看到差异也分不清是哪个条件造成的。" : `这两瓶的${v === "water" ? "水分" : "温度"}相同，没法探究它的影响。`)}>用这两瓶做对照实验</button>}
  </div>;
}
export const microbes = (seed: number): LessonConfig => ({
  phenomenon: { question: "看不见的微生物，到底长什么样？它们是怎样让食物变质的？", cards: [
    { caption: "面包放了几天，长出了一团团“绒毛”", art: <Art bg="#f4ead6"><rect x={90} y={50} width={140} height={90} rx={24} fill="#e8c88a" stroke="#b8904a" strokeWidth={3} />{[[130, 80, 14], [170, 100, 18], [200, 75, 10], [150, 115, 9]].map(([x, y, s]) => <circle key={x} cx={x} cy={y} r={s} fill="#5f8f5a" opacity={0.8} />)}</Art> },
    { caption: "一滴酸奶放大 1000 倍，里面挤满了杆状的细菌", art: <Art bg="#151c18"><circle cx={160} cy={90} r={78} fill="#f2efe2" />{[[120, 70, 20], [170, 60, -30], [150, 110, 60], [195, 100, 10], [130, 120, -15]].map(([x, y, a]) => <rect key={x} x={x - 14} y={y - 5} width={28} height={10} rx={5} fill="#d9cdf2" stroke="#4a3a7a" strokeWidth={2} transform={`rotate(${a} ${x} ${y})`} />)}</Art> },
  ] },
  guess: { question: "细菌、真菌和病毒相比", options: ["都是由细胞构成的", "病毒没有细胞结构", "细菌有成形的细胞核"], right: 1, reveal: "病毒没有细胞结构；细菌是单细胞但没有成形的细胞核；真菌有成形的细胞核。" },
  tasks: [["显微观察并分类", "光学/电子显微镜下看 6 个样本"], ["细菌分裂", "观察 1 小时，推算更久以后"], ["霉菌对照实验", "只改变一个变量"]],
  blanks: [
    { text: ["细菌是单细胞生物，没有成形的", "。"], options: ["细胞核", "细胞壁"] },
    { text: ["病毒没有", "，由蛋白质外壳和内部的遗传物质组成。"], options: ["细胞结构", "遗传物质"] },
    { text: ["细菌通过", "生殖，繁殖速度很快。"], options: ["分裂", "孢子"] },
    { text: ["青霉、蘑菇等真菌主要用", "繁殖后代。"], options: ["孢子", "种子"] },
    { text: ["观察病毒的形态要用", "。"], options: ["电子显微镜", "放大镜"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["显微观察", "细菌分裂", "霉菌实验"]} render={i => i === 0 ? <Survey ctx={ctx} seed={seed} /> : i === 1 ? <Growth ctx={ctx} seed={seed} /> : <Mold ctx={ctx} seed={seed} />} />,
});

/* ---------------- 12.2 微生物与人类的关系 ---------------- */
interface Run { temp: number; alive: boolean; sugar: boolean }
function Bottle({ gas, temp }: { gas: number; temp: number }) {
  const r = 8 + gas / 6;
  return <svg viewBox="0 0 160 200" className="mx-auto w-full max-w-[200px]">
    <rect x={10} y={110} width={140} height={80} rx={10} fill={temp >= 40 ? "#f6c9b0" : temp <= 15 ? "#cfe4f2" : "#f0e6c8"} opacity={0.7} />
    <text x={80} y={186} textAnchor="middle" fontSize={11} fill="var(--muted)" className="num">水浴 {temp}℃</text>
    <path d="M55 170 L55 100 Q55 86 68 80 L68 62 L92 62 L92 80 Q105 86 105 100 L105 170 Z" fill="#e8f3f7" stroke="#6b97aa" strokeWidth={2} />
    <rect x={57} y={128} width={46} height={40} fill="#f2e3b0" opacity={0.85} />
    {gas > 0 && Array.from({ length: 6 }, (_, i) => <circle key={i} cx={64 + i * 6} cy={150 - ((gas * 3 + i * 13) % 26)} r={2} fill="#fff" stroke="#c9b37a" strokeWidth={0.6} />)}
    <ellipse cx={80} cy={58 - r} rx={r * 0.9} ry={r} fill="#d9534f" opacity={0.9} style={{ transition: "all .2s" }} />
    <rect x={74} y={54} width={12} height={10} fill="#b8403c" />
  </svg>;
}
function Ferment({ ctx }: { ctx: LessonCtx }) {
  const [temp, setTemp] = useState(20), [alive, setAlive] = useState(true), [sugar, setSugar] = useState(true), [t, setT] = useState(0), [running, setRunning] = useState(false), [runs, setRuns] = useState<Run[]>([]);
  useEffect(() => {
    if (!running) return;
    let k = 0;
    const id = setInterval(() => { k++; setT(k); if (k >= 30) { clearInterval(id); setRunning(false); setRuns(r => [...r, { temp, alive, sugar }].slice(-6)); } }, 60);
    return () => clearInterval(id);
  }, [running, temp, alive, sugar]);
  const curve = (r: Run, upto = 30): [number, number][] => Array.from({ length: upto + 1 }, (_, i) => [i, yeastGas(r.temp, r.alive, r.sugar, i)]);
  const colors = ["#6b4ea0", "#2f7d32", "#cc4130", "#d49a17", "#1f7a86", "#8a6a2f"];
  const series: Series[] = [...runs.map((r, i) => ({ pts: curve(r), color: colors[i % 6], label: `${r.temp}℃${r.alive ? "" : "煮过"}${r.sugar ? "" : "无糖"}`, width: 1.8 })), ...(running || t ? [{ pts: curve({ temp, alive, sugar }, t), color: "var(--ink)", width: 3 }] : [])];
  const warmRuns = new Set(runs.filter(r => r.alive && r.sugar).map(r => r.temp)).size;
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,240px)_minmax(0,1fr)]">
    <div className="space-y-3"><Bottle gas={yeastGas(temp, alive, sugar, t)} temp={temp} />
      <Slider label="水浴温度" value={temp} min={0} max={60} step={5} set={v => { setTemp(v); setT(0); }} unit="℃" disabled={running} />
      <div className="seg w-full">{([true, false] as const).map(a => <button key={String(a)} type="button" className="flex-1" aria-pressed={alive === a} disabled={running} onClick={() => { setAlive(a); setT(0); }}>{a ? "活酵母" : "煮沸过的酵母"}</button>)}</div>
      <div className="seg w-full">{([true, false] as const).map(a => <button key={String(a)} type="button" className="flex-1" aria-pressed={sugar === a} disabled={running} onClick={() => { setSugar(a); setT(0); }}>{a ? "加糖水" : "只加清水"}</button>)}</div>
      <button type="button" className="btn btn-sm w-full" disabled={running} onClick={() => { setT(0); setRunning(true); }}>{running ? `发酵中… ${t} 分钟` : "开始发酵 30 分钟"}</button></div>
    <div className="space-y-3"><LineChart series={series} xMax={30} yMax={200} xLabel="时间/分钟" yLabel="产生的气体/mL" xTicks={6} />
      <Note>酵母菌分解糖，产生二氧化碳让气球鼓起来。改变温度多做几次实验，不同实验的曲线会保留在图上方便比较；也试试煮过的酵母和不加糖。</Note>
      {warmRuns >= 3 ? <Pick q="比较几次实验，酵母菌发酵最适宜的温度大约是" options={Object.fromEntries(TEMP_CHOICES.map(c => [String(c), `${c}℃`]))} answer={String(OPTIMUM)} done={ctx.done[0]} onMiss={ctx.miss}
        why={{ "60": "60℃ 时酵母菌被烫死了，几乎不产气。", "10": "10℃ 时发酵很慢。" }} onRight={() => ctx.complete(0, "温度适宜（约 30℃）时酵母菌发酵最旺盛；温度太高会杀死酵母菌，太低发酵很慢。", { optimum: OPTIMUM })} />
        : <Note>用活酵母和糖水，至少在 3 个不同温度下各做一次，再下结论（已做 {warmRuns} 个温度）。</Note>}</div>
  </div>;
}
export const ferment = (seed: number): LessonConfig => ({
  phenomenon: { question: "同样是微生物，为什么有的让食物变质，有的却能做出美食和药物？", cards: [
    { caption: "揉好的面团放在温暖处，一会儿就“发”起来了", art: <Art bg="#f6eedd"><ellipse cx={160} cy={120} rx={90} ry={34} fill="#efd9a6" stroke="#c9a463" strokeWidth={3} /><ellipse cx={160} cy={98} rx={70} ry={40} fill="#f6e6bd" stroke="#c9a463" strokeWidth={3} />{[[140, 92], [170, 86], [185, 104], [150, 108]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={4} fill="none" stroke="#c9a463" />)}</Art> },
    { caption: "牛奶变成了酸奶，罐头却能放很久都不坏", art: <Art bg="#eef3f6"><rect x={70} y={50} width={60} height={90} rx={10} fill="#fffaf0" stroke="#9aa9b5" strokeWidth={3} /><rect x={190} y={70} width={70} height={70} rx={6} fill="#c9d3db" stroke="#7d8a95" strokeWidth={3} /><rect x={190} y={60} width={70} height={14} rx={4} fill="#9aa9b5" /></Art> },
  ] },
  guess: { question: "把冷藏的食物拿出来后很快会变质，说明冷藏能", options: ["杀死食物中的微生物", "抑制微生物的生长繁殖", "让微生物变成有益菌"], right: 1, reveal: "低温只是抑制微生物的生长繁殖，并没有把它们杀死。" },
  tasks: [["酵母发酵实验", "比较不同温度的产气量"], ["发酵食品配对", "食品与微生物"], ["食品保存原理", "杀死还是抑制"]],
  blanks: [
    { text: ["制作馒头和面包利用的微生物是", "。"], options: ["酵母菌", "乳酸菌"] },
    { text: ["面团发起来，是因为发酵产生了", "气体。"], options: ["二氧化碳", "氧气"] },
    { text: ["制作酸奶和泡菜利用的是", "，需要密封。"], options: ["乳酸菌", "醋酸菌"] },
    { text: ["冷藏保存食品，是", "微生物的生长繁殖。"], options: ["抑制", "杀死"] },
    { text: ["罐头食品经高温", "微生物后再密封保存。"], options: ["杀死", "抑制"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["发酵实验", "发酵食品", "食品保存"]} render={i => i === 0 ? <Ferment ctx={ctx} />
    : i === 1 ? <Sorter items={Object.fromEntries(foodSet(seed).map(f => [f, FOODS[f][0]]))} cats={FERMENTERS} answer={Object.fromEntries(foodSet(seed).map(f => [f, FOODS[f][1]])) as Record<string, keyof typeof FERMENTERS>} done={ctx.done[1]} onMiss={ctx.miss}
      onDone={match => ctx.complete(1, "人们利用不同的微生物发酵，制作出各种食品和药物。", { match })} />
    : <Sorter items={Object.fromEntries(keepSet(seed).map(k => [k, KEEP[k][0]]))} cats={KEEP_WAYS} answer={Object.fromEntries(keepSet(seed).map(k => [k, KEEP[k][1]])) as Record<string, keyof typeof KEEP_WAYS>} done={ctx.done[2]} onMiss={ctx.miss}
      onDone={keep => ctx.complete(2, "保存食品的原理是把微生物杀死，或者抑制它们的生长和繁殖。", { keep })} />} />,
});
