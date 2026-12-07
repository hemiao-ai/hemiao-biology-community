"use client";
import { useState } from "react";
import { APE_HUMAN, APE_KINDS, FLASK_STATES, FLASKS, flaskSet, FOSSILS, fossilOrder, fossilSet, GASES, HOMININS, homininTarget, HUMAN_STEPS, MILLER_DAYS, millerOk, millerYield, MOTH_GENS, MOTH_HIGH, MOTH_LOW, mothReplay, ORIGIN_STAGES, TREE, treePath, treeTarget, type Gas, type Hominin, type MothRun, type TreeNode } from "@/lib/g8b/origin";
import { EvolutionTree } from "@/components/bio/EvolutionTree";
import { LineChart, Note, Pick, Sequencer, Slider, TaskTabs } from "@/components/bio/kit";
import { Art } from "../LabKit";
import { Sorter, type LessonConfig, type LessonCtx } from "../LessonShell";

/* ---------------- 17.1 生命的起源 ---------------- */
function Miller({ ctx }: { ctx: LessonCtx }) {
  const [gases, setGases] = useState<Gas[]>(["methane", "water", "oxygen"]), [spark, setSpark] = useState(false), [heat, setHeat] = useState(true), [ran, setRan] = useState(false);
  const setup = { gases, spark, heat }, series = Array.from({ length: MILLER_DAYS + 1 }, (_, d) => [d, ran ? millerYield(setup, d) : 0] as [number, number]);
  const toggle = (g: Gas) => { setRan(false); setGases(v => (v.includes(g) ? v.filter(x => x !== g) : [...v, g])); };
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="space-y-3"><svg viewBox="0 0 300 180" className="w-full rounded-[12px] bg-[var(--canvas)]" role="img" aria-label="米勒实验装置示意图">
      <circle cx={70} cy={130} r={34} fill="#cfe7f4" stroke="#6b97aa" strokeWidth={3} /><text x={70} y={134} fontSize={10} textAnchor="middle" fill="var(--muted)">沸水（原始海洋）</text>
      {heat && <path d="M50 176 q10 -14 20 0 q10 -14 20 0" fill="#f08a3a" />}
      <path d="M70 96 V40 H220 V70" fill="none" stroke="#6b97aa" strokeWidth={4} /><circle cx={220} cy={92} r={26} fill="#eef6fb" stroke="#6b97aa" strokeWidth={3} />
      <text x={220} y={96} fontSize={9} textAnchor="middle" fill="var(--muted)">原始大气</text>
      {spark && <path d="M208 76 l6 10 l-5 2 l7 12" stroke="#d49a17" strokeWidth={3} fill="none" />}
      <path d="M220 118 V150 H150" fill="none" stroke="#6b97aa" strokeWidth={4} /><rect x={120} y={140} width={30} height={22} rx={4} fill={ran && millerOk(setup) ? "#e8c88a" : "#eef6fb"} stroke="#6b97aa" strokeWidth={2} />
      <text x={135} y={176} fontSize={9} textAnchor="middle" fill="var(--muted)">收集产物</text></svg>
      <div className="flex flex-wrap gap-2">{(Object.keys(GASES) as Gas[]).map(g => <button key={g} type="button" className="choice text-xs" aria-pressed={gases.includes(g)} disabled={ctx.done[0]} onClick={() => toggle(g)}>{GASES[g]}</button>)}</div>
      <div className="flex gap-2"><button type="button" className="choice text-xs" aria-pressed={spark} disabled={ctx.done[0]} onClick={() => { setSpark(v => !v); setRan(false); }}>火花放电</button><button type="button" className="choice text-xs" aria-pressed={heat} disabled={ctx.done[0]} onClick={() => { setHeat(v => !v); setRan(false); }}>加热</button></div></div>
    <div className="space-y-3"><LineChart series={[{ pts: series, color: "var(--accent-2)" }]} xMax={MILLER_DAYS} yMax={100} xLabel="天数" yLabel="氨基酸（相对量）" xTicks={7} />
      <Note>设置原始地球的条件，然后运行一周。原始大气中没有游离的氧气；闪电提供能量。</Note>
      {!ctx.done[0] && <button type="button" className="btn btn-sm" onClick={() => { setRan(true); if (millerOk(setup)) ctx.complete(0, "在模拟原始地球的条件下，无机小分子物质合成了氨基酸等有机小分子物质。", { miller: setup }); else ctx.miss(gases.includes("oxygen") ? "混入了氧气：原始大气中没有游离的氧，产物会被氧化。" : !spark ? "没有放电，缺少能量，反应难以发生。" : "原始大气的成分还不完整，或没有加热产生水蒸气。"); }}>运行一周</button>}</div>
  </div>;
}
function Flask({ kind }: { kind: keyof typeof FLASKS }) {
  const swan = kind !== "straight", spoiled = FLASKS[kind][1] === "spoiled";
  return <svg viewBox="0 0 120 120" className="mx-auto h-28"><path d="M40 110 Q20 100 30 76 L50 60 V40" fill="none" stroke="#6b97aa" strokeWidth={3} />
    {swan ? <path d="M50 40 Q50 18 74 22 Q96 26 88 44 Q82 56 100 58" fill="none" stroke="#6b97aa" strokeWidth={3} /> : <path d="M50 40 V8" stroke="#6b97aa" strokeWidth={3} />}
    <path d="M70 40 V60 L90 76 Q100 100 80 110 Z" fill="none" stroke="#6b97aa" strokeWidth={0} /><ellipse cx={60} cy={96} rx={30} ry={16} fill={spoiled ? "#b8a05a" : "#f2e3a8"} />
    <path d="M30 76 L50 60 M70 60 L90 76 Q100 100 80 110 H40 Q20 100 30 76" fill="none" stroke="#6b97aa" strokeWidth={3} />{spoiled && [48, 60, 72].map(x => <circle key={x} cx={x} cy={94} r={2.5} fill="#6b4ea0" />)}</svg>;
}
export const origin = (seed: number): LessonConfig => ({
  phenomenon: { question: "地球上最早的生命是从哪里来的？生命会从没有生命的物质里“自己长出来”吗？", cards: [
    { caption: "古人以为“腐草化萤”“腐肉生蛆”", art: <Art bg="#f2ecdf"><ellipse cx={160} cy={110} rx={70} ry={18} fill="#a8865a" />{[[130, 80], [170, 70], [195, 90]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={4} fill="#d4e45a" />)}</Art> },
    { caption: "原始地球：火山喷发、电闪雷鸣，没有氧气", art: <Art bg="#2a2a3a"><path d="M60 170 L120 90 L180 170Z" fill="#5a3a2a" /><path d="M118 90 q4 -30 -6 -50" stroke="#f08a3a" strokeWidth={6} fill="none" /><path d="M230 20 l-10 30 l12 0 l-12 34" stroke="#f0d24a" strokeWidth={4} fill="none" /></Art> },
  ] },
  guess: { question: "原始地球上能不能从无机物合成构成生命的有机物？", options: ["不能，有机物只能由生物产生", "能，在原始地球的条件下可以合成有机小分子", "只能在实验室里合成"], right: 1, reveal: "米勒用模拟原始地球的装置，从无机小分子合成了氨基酸等有机小分子。" },
  tasks: [["米勒实验", "模拟原始地球的条件"], ["巴斯德鹅颈瓶", "肉汤为什么变质"], ["生命起源的过程", "四个阶段排序"]],
  blanks: [
    { text: ["原始大气中没有游离的", "。"], options: ["氧气", "水蒸气"] },
    { text: ["米勒实验说明，原始地球上能由无机小分子合成", "物质。"], options: ["有机小分子", "原始生命"] },
    { text: ["原始生命诞生于", "。"], options: ["原始海洋", "原始大气"] },
    { text: ["巴斯德实验证明：", "只能来自生物。"], options: ["生物", "细菌"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["米勒实验", "鹅颈瓶", "起源过程"]} render={i => i === 0 ? <Miller ctx={ctx} />
    : i === 1 ? <div className="space-y-3"><div className="grid grid-cols-3 gap-3">{flaskSet(seed).map(f => <div key={f} className="rounded-[12px] border border-panel-border bg-panel-solid p-2 text-center"><Flask kind={f} /><div className="text-xs">{FLASKS[f][0]}</div></div>)}</div>
      <Sorter items={Object.fromEntries(flaskSet(seed).map(f => [f, FLASKS[f][0]]))} cats={FLASK_STATES} answer={Object.fromEntries(flaskSet(seed).map(f => [f, FLASKS[f][1]])) as Record<string, keyof typeof FLASK_STATES>} done={ctx.done[1]} onMiss={ctx.miss}
        onDone={flasks => ctx.complete(1, "空气中的微生物落进直颈瓶或接触到弯管里的灰尘，肉汤才会变质。肉汤里的微生物不是自然产生的。", { flasks })} /></div>
    : <div className="space-y-2"><div className="text-sm font-bold">按生命起源的化学进化过程排列</div><Sequencer seed={seed} cards={Object.fromEntries(ORIGIN_STAGES.map(s => [s, s]))} answer={[...ORIGIN_STAGES]} done={ctx.done[2]} onMiss={ctx.miss}
      onDone={stages => ctx.complete(2, "无机小分子 → 有机小分子 → 有机大分子 → 原始生命，在原始海洋中经过了极其漫长的时间。", { stages })} /></div>} />,
});

/* ---------------- 17.2 生物的进化 ---------------- */
function Moths({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const [pol, setPol] = useState(0.2), [runs, setRuns] = useState<MothRun[]>([]), rep = mothReplay(seed, runs), p = rep.series.at(-1)!;
  const bark = Math.round(220 - pol * 170), r = (i: number) => ((i * 7919 + seed) % 97) / 97;
  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
    <div className="space-y-3"><svg viewBox="0 0 300 120" className="w-full rounded-[12px]" style={{ background: `rgb(${bark},${bark - 6},${bark - 14})` }} role="img" aria-label="树干上的桦尺蛾">
      {Array.from({ length: 20 }, (_, i) => <ellipse key={i} cx={Math.round(15 + r(i) * 270)} cy={Math.round(12 + r(i + 30) * 96)} rx={9} ry={5} fill={i < Math.round(p * 20) ? "#2a2522" : "#e8e2d4"} stroke="#0003" />)}</svg>
      <LineChart series={[{ pts: rep.series.map((v, i) => [i, Math.round(v * 100)]), color: "#2a2522" }]} xMax={Math.max(20, rep.series.length - 1)} yMax={100} xLabel="代数" yLabel="深色个体比例/%" hLines={[{ y: MOTH_HIGH * 100, label: "80%", color: "var(--danger)" }, { y: MOTH_LOW * 100, label: "30%", color: "var(--good)" }]} /></div>
    <div className="space-y-3"><div className="rounded-[10px] bg-raised p-3 text-sm leading-6">工业革命后，煤烟熏黑了树干。鸟更容易发现与树干颜色不同的蛾。<b>先让深色蛾超过 80%，再治理污染，使它降到 30% 以下。</b></div>
      <Slider label="煤烟污染程度" value={pol} min={0} max={1} step={0.1} set={setPol} disabled={ctx.done[1]} />
      <div className="flex gap-2">{MOTH_GENS.map(g => <button key={g} type="button" className="btn btn-sm btn-secondary flex-1" disabled={ctx.done[1] || runs.length >= 40} onClick={() => {
        const next = [...runs, { pollution: pol, gens: g }], r2 = mothReplay(seed, next); setRuns(next);
        if (r2.high && r2.back) ctx.complete(1, "变异是不定向的；环境（树干颜色）决定哪种变异被保留下来。适者生存，不适者被淘汰，这就是自然选择。", { moth: next });
        else if (r2.high && !rep.high) ctx.say("深色蛾已经超过 80%。现在治理污染，看看会发生什么。");
      }}>繁殖 {g} 代</button>)}</div>
      <div className="num text-sm">当前深色比例：<b>{Math.round(p * 100)}%</b></div>
      <button type="button" className="btn btn-sm btn-secondary" disabled={ctx.done[1] || !runs.length} onClick={() => setRuns([])}>重新开始</button></div>
  </div>;
}
function TreePath({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const target = treeTarget(seed), path = treePath(target), [got, setGot] = useState<TreeNode[]>(ctx.done[2] ? path : []), [sel, setSel] = useState<TreeNode | null>(null);
  function pick(n: TreeNode) {
    setSel(n);
    if (ctx.done[2]) return;
    const want = path[got.length];
    if (n !== want) return ctx.miss(`“${TREE[n].name}”不在这条路线的下一站。想一想：${TREE[want].name}之前是谁？`);
    const g = [...got, n]; setGot(g);
    if (g.length === path.length) ctx.complete(2, `${path.map(p => TREE[p].name).join(" → ")}。生物进化总体上从简单到复杂、从水生到陆生。`, { path: g });
  }
  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_260px]"><EvolutionTree selected={sel} onPick={pick} done={got} />
    <div className="space-y-3"><div className="rounded-[10px] bg-raised p-3 text-sm leading-6">从<b>原始生命</b>出发，沿着生命之树依次点出到达 <b>{TREE[target].name}</b> 的进化路线。</div>
      <ol className="flex flex-wrap gap-1 text-xs">{got.map(g => <li key={g} className="rounded-full bg-good/15 px-2 py-0.5 font-semibold text-good">{TREE[g].name}</li>)}</ol>
      {sel && <div className="rounded-[10px] border border-panel-border p-3 text-sm"><b>{TREE[sel].name}</b>：代表生物 {TREE[sel].example}</div>}
      <Note>绿色是植物主线，蓝色是动物主线。</Note></div></div>;
}
export const evolution = (seed: number): LessonConfig => ({
  phenomenon: { question: "地球上的生物为什么千姿百态？它们是一直这样的吗？", cards: [
    { caption: "岩层里的三叶虫化石，已经有约 5 亿年", art: <Art bg="#e8dcc4">{[40, 80, 120, 160].map((y, i) => <rect key={y} x={0} y={y - 40} width={320} height={40} fill={["#d8c8a4", "#c9b48a", "#b89e72", "#a8895c"][i]} />)}<ellipse cx={160} cy={130} rx={26} ry={14} fill="#6b5a3a" /></Art> },
    { caption: "工业城市附近，深色的桦尺蛾越来越多", art: <Art bg="#4a4440"><ellipse cx={120} cy={90} rx={22} ry={12} fill="#2a2522" /><ellipse cx={210} cy={80} rx={22} ry={12} fill="#e8e2d4" /></Art> },
  ] },
  guess: { question: "工业区的桦尺蛾大多变成深色，是因为", options: ["桦尺蛾为了保护自己主动变黑", "深色个体不容易被鸟发现，存活和繁殖得更多", "煤烟把它们染黑了"], right: 1, reveal: "变异不定向，环境对变异进行选择：深色个体更容易存活并繁殖后代。" },
  tasks: [["化石与地层", "从古老到新近"], ["桦尺蛾自然选择", "先变深，再变浅"], ["生命之树", "点出进化路线"]],
  blanks: [
    { text: ["研究生物进化最直接的证据是", "。"], options: ["化石", "胚胎"] },
    { text: ["越古老的地层中，化石生物越", "、越低等。"], options: ["简单", "复杂"] },
    { text: ["越晚近的地层中，化石生物越", "、越高等。"], options: ["复杂", "简单"] },
    { text: ["达尔文认为，生物进化是", "的结果。"], options: ["自然选择", "用进废退"] },
    { text: ["决定生物进化方向的是", "。"], options: ["环境", "变异"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["化石地层", "桦尺蛾", "生命之树"]} render={i => i === 0
    ? <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"><svg viewBox="0 0 200 200" className="w-full rounded-[12px]">{[0, 1, 2, 3, 4].map(k => <g key={k}><rect x={0} y={k * 40} width={200} height={40} fill={["#e8dcc4", "#d8c8a4", "#c9b48a", "#b89e72", "#a8895c"][k]} /><text x={8} y={k * 40 + 24} fontSize={10} fill="#5a4a2a">{k === 0 ? "最新的地层" : k === 4 ? "最古老的地层" : ""}</text></g>)}</svg>
      <div className="space-y-2"><div className="text-sm font-bold">把化石从最古老（最深）到最新近依次点出</div><Sequencer seed={seed} cards={Object.fromEntries(fossilSet(seed).map(f => [f, FOSSILS[f][0]]))} answer={fossilOrder(fossilSet(seed))} done={ctx.done[0]} onMiss={ctx.miss}
        hint={() => "比较一下：哪种生物结构更简单、更可能生活在水中？"} onDone={strata => ctx.complete(0, "在越古老的地层里，化石生物越简单、越低等，水生的较多；越新近的地层里，化石生物越复杂、越高等，陆生的较多。", { strata })} /></div></div>
    : i === 1 ? <Moths ctx={ctx} seed={seed} /> : <TreePath ctx={ctx} seed={seed} />} />,
});

/* ---------------- 17.3 人类的起源 ---------------- */
function Brain({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = homininTarget(seed), keys = Object.keys(HOMININS) as Hominin[];
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <LineChart series={[{ pts: keys.map(k => [-HOMININS[k][1], HOMININS[k][2]] as [number, number]), color: "var(--accent-2)" }]} xMin={-450} xMax={0} yMax={1600} xLabel="距今/万年" yLabel="脑容量/毫升" xTicks={9} />
    <Pick q={`读曲线：脑容量约 ${HOMININS[t][2]} 毫升、生活在约 ${HOMININS[t][1]} 万年前的古人类是`} options={Object.fromEntries(keys.map(k => [k, HOMININS[k][0]])) as Record<Hominin, string>} answer={t} done={ctx.done[2]} onMiss={ctx.miss}
      onRight={hominin => ctx.complete(2, "从南方古猿到智人，脑容量逐渐增大，大脑越来越发达。", { hominin })} />
  </div>;
}
export const humanorigin = (seed: number): LessonConfig => ({
  phenomenon: { question: "人类是怎样一步步走来的？我们和黑猩猩有什么关系？", cards: [
    { caption: "黑猩猩会用树枝“钓”白蚁", art: <Art bg="#e8f0e0"><circle cx={140} cy={80} r={24} fill="#4a3a2a" /><path d="M160 90 L230 130" stroke="#8a6a3a" strokeWidth={4} /></Art> },
    { caption: "露西：约 320 万年前，已经能直立行走", art: <Art bg="#f2ecdf"><path d="M160 30 v60 M160 90 l-18 60 M160 90 l18 60 M160 50 l-20 30 M160 50 l20 30" stroke="#6b5a3a" strokeWidth={6} strokeLinecap="round" /><circle cx={160} cy={22} r={12} fill="#6b5a3a" /></Art> },
  ] },
  guess: { question: "人类和现代类人猿的共同祖先是", options: ["黑猩猩", "森林古猿", "猴子"], right: 1, reveal: "人类和现代类人猿有共同的祖先——森林古猿。" },
  tasks: [["从古猿到人", "关键事件排序"], ["猿与人的骨骼", "特征归类"], ["脑容量的变化", "读曲线"]],
  blanks: [
    { text: ["人类和类人猿的共同祖先是", "。"], options: ["森林古猿", "黑猩猩"] },
    { text: ["", "是人类祖先与猿分界的重要标志。"], options: ["直立行走", "使用火"] },
    { text: ["前肢解放后，古人类能制造和使用", "。"], options: ["工具", "衣服"] },
    { text: ["在进化过程中，古人类的", "逐渐增大。"], options: ["脑容量", "体毛"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["从古猿到人", "骨骼对比", "脑容量"]} render={i => i === 0
    ? <div className="space-y-2"><div className="text-sm font-bold">按顺序点出人类进化过程中的关键事件</div><Sequencer seed={seed} cards={Object.fromEntries(HUMAN_STEPS.map(s => [s, s]))} answer={[...HUMAN_STEPS]} done={ctx.done[0]} onMiss={ctx.miss}
      onDone={steps => ctx.complete(0, "森林减少，一部分古猿下到地面，逐渐直立行走；前肢解放后能制造和使用工具，大脑越来越发达，产生了语言。", { steps })} /></div>
    : i === 1 ? <Sorter items={Object.fromEntries(Object.entries(APE_HUMAN).map(([k, v]) => [k, v[0]]))} cats={APE_KINDS} answer={Object.fromEntries(Object.entries(APE_HUMAN).map(([k, v]) => [k, v[1]])) as Record<string, keyof typeof APE_KINDS>} done={ctx.done[1]} onMiss={ctx.miss}
      onDone={traits => ctx.complete(1, "S 形脊柱、宽短的骨盆和较长的下肢，都与直立行走相适应。", { traits })} />
    : <Brain ctx={ctx} seed={seed} />} />,
});
