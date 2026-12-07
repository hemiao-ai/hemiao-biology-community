"use client";
import { useState } from "react";
import { ADAPT, ADAPT_ITEMS, biomagChain, biomagLevels, BOXES, bugPair, bugTrial, bugVar, chains, DEER_BAND, eat, edgeKey, energyTask, FACTOR_ITEMS, FACTORS, HUNT_MAX, kaibab, kaibabStable, litter, MIN_TRIALS, ORGS, POND, ROLES, web, webOrgs, type Box, type Org } from "@/lib/g8b/ecology";
import { shuffle } from "@/lib/rng";
import { LineChart, Note, NumAnswer, Pick, Slider, TaskTabs } from "@/components/bio/kit";
import { Art } from "../LabKit";
import { Sorter, type LessonConfig, type LessonCtx } from "../LessonShell";

/* ---------------- 20.1 生物的生存依赖一定的环境 ---------------- */
function Pillbugs({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const v = bugVar(seed), [sel, setSel] = useState<Box[]>([]), [trials, setTrials] = useState<[number, number][]>([]), ok = sel.length === 2 && bugPair(v, sel[0], sel[1]);
  const avg = trials.length ? trials.reduce((s, t) => [s[0] + t[0], s[1] + t[1]], [0, 0]).map(x => Math.round((x / trials.length) * 10) / 10) : null;
  return <div className="space-y-4">
    <div className="rounded-[10px] bg-raised p-3 text-sm"><b>探究问题：{v === "light" ? "光" : "水分"}会影响鼠妇的分布吗？</b> 先选两种环境组成对照实验，再放入 10 只鼠妇，10 分钟后统计两侧数量。</div>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{(Object.keys(BOXES) as Box[]).map(b => <button key={b} type="button" disabled={trials.length > 0} onClick={() => setSel(s => (s.includes(b) ? s.filter(x => x !== b) : [...s.slice(-1), b]))}
      className={`rounded-[12px] border p-3 text-left text-sm font-semibold ${sel.includes(b) ? "border-ink ring-2 ring-ink" : "border-panel-border bg-panel-solid"}`} style={{ background: sel.includes(b) ? undefined : BOXES[b].light === "dark" ? "#d6d3cc" : "#fbf8ee" }}>{BOXES[b].label}</button>)}</div>
    {sel.length === 2 && <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <svg viewBox="0 0 300 90" className="w-full rounded-[12px]">{sel.map((b, k) => <rect key={b} x={k * 150} y={0} width={150} height={90} fill={BOXES[b].light === "dark" ? "#7d7a72" : "#f6f1df"} />)}
        {trials.length > 0 && trials[trials.length - 1].flatMap((n, k) => Array.from({ length: n }, (_, i) => <ellipse key={`${k}${i}`} cx={k * 150 + 20 + (i % 5) * 26} cy={28 + Math.floor(i / 5) * 30} rx={8} ry={5} fill="#3a3530" />))}
        {sel.map((b, k) => <text key={b} x={k * 150 + 75} y={84} fontSize={10} textAnchor="middle" fill={BOXES[b].light === "dark" ? "#fff" : "#555"}>{BOXES[b].label}</text>)}</svg>
      <div className="space-y-2"><table className="w-full text-sm"><tbody>{trials.map((t, i) => <tr key={i}><td className="label">第 {i + 1} 次</td><td className="num text-right">{t[0]} : {t[1]}</td></tr>)}{avg && <tr className="font-bold"><td>平均</td><td className="num text-right">{avg[0]} : {avg[1]}</td></tr>}</tbody></table>
        {!ctx.done[0] && <button type="button" className="btn btn-sm btn-secondary" onClick={() => { if (!ok) return ctx.miss("这两组不只一个条件不同（或者要探究的条件相同），结果没法说明问题。"); setTrials(t => [...t, bugTrial(seed, t.length, sel[0], sel[1])]); }}>做一次实验</button>}
        {!ctx.done[0] && trials.length >= MIN_TRIALS && <button type="button" className="btn btn-sm" onClick={() => ctx.complete(0, `多数鼠妇聚集在${v === "light" ? "阴暗" : "潮湿"}的一侧。多次实验取平均值，可以减少偶然误差。`, { pair: sel, trials: trials.length })}>得出结论</button>}
        {trials.length < MIN_TRIALS && <Note>至少做 {MIN_TRIALS} 次，再看平均值。</Note>}</div></div>}
  </div>;
}
export const environment = (seed: number): LessonConfig => ({
  phenomenon: { question: "搬开花盆，下面常常躲着一群鼠妇。它们为什么喜欢待在那里？", cards: [
    { caption: "花盆底下阴暗潮湿，鼠妇缩成一团", art: <Art bg="#8a7a6a"><path d="M80 60 H240 L220 120 H100Z" fill="#b86a3a" />{[130, 160, 190].map(x => <ellipse key={x} cx={x} cy={150} rx={12} ry={7} fill="#3a3530" />)}</Art> },
    { caption: "沙漠里的仙人掌，叶子变成了刺", art: <Art bg="#f2e2b8"><rect x={150} y={50} width={24} height={110} rx={12} fill="#4a8a3a" />{[70, 100, 130].map(y => <path key={y} d={`M150 ${y} h-8 M174 ${y} h8`} stroke="#ddd" strokeWidth={2} />)}</Art> },
  ] },
  guess: { question: "探究光对鼠妇分布的影响，两组实验除了光以外", options: ["其他条件都要相同", "可以随意设置", "温度要不同"], right: 0, reveal: "对照实验只能有一个变量，其他条件都相同。" },
  tasks: [["鼠妇实验", "对照与重复"], ["生态因素", "生物与非生物"], ["适应与影响", "生物与环境的关系"]],
  blanks: [
    { text: ["设计", "实验时，两组只能有一个条件不同。"], options: ["对照", "模拟"] },
    { text: ["对照实验中只能有", "变量。"], options: ["一个", "两个"] },
    { text: ["阳光、温度、水属于", "因素。"], options: ["非生物", "生物"] },
    { text: ["仙人掌的叶变成刺，体现了生物", "环境。"], options: ["适应", "影响"] },
    { text: ["蚯蚓疏松土壤，体现了生物", "环境。"], options: ["影响", "适应"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["鼠妇实验", "生态因素", "适应与影响"]} render={i => i === 0 ? <Pillbugs ctx={ctx} seed={seed} />
    : i === 1 ? <Sorter items={Object.fromEntries(Object.entries(FACTOR_ITEMS).map(([k, v]) => [k, v[0]]))} cats={FACTORS} answer={Object.fromEntries(Object.entries(FACTOR_ITEMS).map(([k, v]) => [k, v[1]])) as Record<string, keyof typeof FACTORS>} done={ctx.done[1]} onMiss={ctx.miss}
      onDone={factors => ctx.complete(1, "影响生物生活的因素包括非生物因素和生物因素，生物之间有捕食、竞争、合作等关系。", { factors })} />
    : <Sorter items={Object.fromEntries(Object.entries(ADAPT_ITEMS).map(([k, v]) => [k, v[0]]))} cats={ADAPT} answer={Object.fromEntries(Object.entries(ADAPT_ITEMS).map(([k, v]) => [k, v[1]])) as Record<string, keyof typeof ADAPT>} done={ctx.done[2]} onMiss={ctx.miss}
      onDone={adapt => ctx.complete(2, "生物既能适应环境，也能影响和改变环境。", { adapt })} />} />,
});

/* ---------------- 20.2 生态系统的组成 ---------------- */
function Litter({ ctx }: { ctx: LessonCtx }) {
  const [on, setOn] = useState(true), pts = (d: boolean) => Array.from({ length: 11 }, (_, y) => [y, litter(y, d)] as [number, number]);
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="space-y-2"><LineChart series={[{ pts: pts(true), color: "var(--good)", label: "有分解者" }, ...(on ? [] : [{ pts: pts(false), color: "var(--danger)", label: "没有分解者" }])]} xMax={10} yMax={220} xLabel="年" yLabel="林地落叶量（示意）" />
      <button type="button" className="btn btn-sm btn-secondary" aria-pressed={!on} onClick={() => setOn(v => !v)}>{on ? "去掉土壤中的细菌和真菌" : "恢复分解者"}</button></div>
    {!on ? <Pick q="如果没有分解者，森林里的落叶和动物遗体会" options={{ pile: "越积越多，物质不能回到环境中循环利用", vanish: "很快自己消失", same: "没有任何变化" }} answer="pile" done={ctx.done[1]} onMiss={ctx.miss}
      onRight={litter => ctx.complete(1, "分解者把动植物遗体分解成无机物，归还给环境，供生产者重新利用。", { litter })} /> : <Note>先去掉分解者，看看会发生什么。</Note>}
  </div>;
}
export const ecocomp = (): LessonConfig => ({
  phenomenon: { question: "一个池塘里有水草、小鱼、细菌、阳光和水，它们是怎样组成一个整体的？", cards: [
    { caption: "池塘：水草、小虾、鲫鱼和淤泥", art: <Art bg="#cfe7f4"><rect x={0} y={130} width={320} height={50} fill="#8a7a5a" />{[60, 120, 240].map(x => <path key={x} d={`M${x} 130 q-8 -40 4 -80`} stroke="#4a8a3a" strokeWidth={5} fill="none" />)}<ellipse cx={180} cy={90} rx={22} ry={10} fill="#c9a24a" /></Art> },
    { caption: "森林里的落叶，一年后去哪儿了？", art: <Art bg="#e8dcc4">{Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={40 + i * 22} cy={140 - (i % 3) * 6} rx={10} ry={5} fill={["#c98a3a", "#a86a2a", "#d8a84a"][i % 3]} />)}</Art> },
  ] },
  guess: { question: "池塘里的细菌和真菌属于", options: ["生产者", "消费者", "分解者"], right: 2, reveal: "细菌和真菌把动植物遗体分解成无机物，是分解者。" },
  tasks: [["池塘生态系统", "给组成成分归类"], ["分解者的作用", "去掉分解者会怎样"], ["什么是生态系统", "判断"]],
  blanks: [
    { text: ["绿色植物能制造有机物，是", "。"], options: ["生产者", "消费者"] },
    { text: ["动物直接或间接以植物为食，是", "。"], options: ["消费者", "分解者"] },
    { text: ["细菌和真菌是", "。"], options: ["分解者", "生产者"] },
    { text: ["阳光、空气、水属于", "部分。"], options: ["非生物", "生物"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["池塘成分", "分解者", "生态系统"]} render={i => i === 0
    ? <Sorter items={Object.fromEntries(Object.entries(POND).map(([k, v]) => [k, v[0]]))} cats={ROLES} answer={Object.fromEntries(Object.entries(POND).map(([k, v]) => [k, v[1]])) as Record<string, keyof typeof ROLES>} done={ctx.done[0]} onMiss={ctx.miss}
      onDone={pond => ctx.complete(0, "生态系统由生物部分（生产者、消费者、分解者）和非生物部分组成。", { pond })} />
    : i === 1 ? <Litter ctx={ctx} />
    : <Pick q="一个完整的生态系统包括" options={{ all: "一定区域内所有生物及其生活的环境", plants: "一定区域内所有的植物", animals: "一定区域内所有的动物" }} answer="all" done={ctx.done[2]} onMiss={ctx.miss}
      onRight={system => ctx.complete(2, "在一定的空间范围内，生物与环境所形成的统一整体叫作生态系统。", { system })} />} />,
});

/* ---------------- 20.3 生态系统的结构和功能 ---------------- */
const POS: Record<Org, [number, number]> = { grass: [160, 200], insect: [60, 150], rabbit: [130, 140], mouse: [220, 140], bird: [45, 85], snake: [255, 80], fox: [95, 70], hawk: [190, 22] };
function Web({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const w = web(seed), orgs = webOrgs(w), want = new Set(w.map(edgeKey)), clues = shuffle(w, seed + 2);
  const [edges, setEdges] = useState<string[]>([]), [from, setFrom] = useState<Org | null>(null), [checked, setChecked] = useState(false);
  function tap(o: Org) {
    if (checked) return;
    if (!from) return setFrom(o);
    if (from !== o) { const k = `${from}>${o}`; setEdges(e => (e.includes(k) ? e.filter(x => x !== k) : [...e, k])); }
    setFrom(null);
  }
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <svg viewBox="0 0 320 230" className="w-full rounded-[12px] bg-[var(--canvas)]" role="img" aria-label="食物网">
      <defs><marker id="arr" viewBox="0 0 10 10" refX={9} refY={5} markerWidth={6} markerHeight={6} orient="auto"><path d="M0 0 L10 5 L0 10z" fill="var(--accent-2)" /></marker></defs>
      {edges.map(k => { const [a, b] = k.split(">") as [Org, Org], [x1, y1] = POS[a], [x2, y2] = POS[b], d = Math.hypot(x2 - x1, y2 - y1); return <line key={k} x1={x1} y1={y1} x2={Math.round(x2 - ((x2 - x1) / d) * 20)} y2={Math.round(y2 - ((y2 - y1) / d) * 20)} stroke="var(--accent-2)" strokeWidth={2.5} markerEnd="url(#arr)" />; })}
      {orgs.map(o => <g key={o} className="cursor-pointer" data-org={o} onClick={() => tap(o)}><circle cx={POS[o][0]} cy={POS[o][1]} r={18} fill={from === o ? "var(--accent-3)" : o === "grass" ? "#cfe8c4" : "#fff"} stroke="var(--ink)" strokeWidth={2} /><text x={POS[o][0]} y={POS[o][1] + 4} fontSize={11} textAnchor="middle" fontWeight={700}>{ORGS[o]}</text></g>)}</svg>
    <div className="space-y-3"><div className="rounded-[10px] bg-raised p-3 text-sm leading-6">调查发现：{clues.map(eat).join("；")}。<br />先点被吃者，再点吃它的生物，画出箭头（再画一次可以删除）。</div>
      {!checked && <button type="button" className="btn btn-sm" disabled={!edges.length} onClick={() => { const ok = edges.length === want.size && edges.every(e => want.has(e)); if (!ok) return ctx.miss(edges.some(e => !want.has(e)) ? "有一个箭头画错了：箭头要从被吃者指向吃者。" : "还有捕食关系没有画出来。"); setChecked(true); ctx.say("食物网画对了。数一数里面有几条食物链。"); }}>检查食物网</button>}
      {checked && <NumAnswer label="这个食物网中有几条食物链？" unit="条" answer={chains(w)} done={ctx.done[0]} onMiss={ctx.miss} hint="从草出发，沿着箭头一直走到最高级的消费者，每一条路线算一条。" onRight={n => ctx.complete(0, "食物链从生产者开始，到最高级消费者结束；多条食物链交织成食物网。", { edges, chains: n })} />}</div>
  </div>;
}
export const foodweb = (seed: number): LessonConfig => {
  const e = energyTask(seed), chain = biomagChain(seed), lv = biomagLevels(chain);
  return {
    phenomenon: { question: "草原上的狐和鹰越来越少，为什么老鼠和兔子却泛滥成灾？", cards: [
      { caption: "兔吃草，狐吃兔，鹰也吃兔", art: <Art bg="#eef4e6">{[[80, 140, "#6aa84f"], [160, 100, "#d8c8a4"], [240, 60, "#c98a3a"]].map(([x, y, c]) => <circle key={x as number} cx={x as number} cy={y as number} r={20} fill={c as string} />)}<path d="M96 128 L144 110 M176 88 L224 70" stroke="#6b4ea0" strokeWidth={3} /></Art> },
      { caption: "湖里的农药浓度很低，白鹭体内却很高", art: <Art bg="#d8ecf2">{[40, 80, 120, 160].map((h, i) => <rect key={h} x={60 + i * 55} y={170 - h} width={36} height={h} fill="#cc4130" opacity={0.3 + i * 0.2} />)}</Art> },
    ] },
    guess: { question: "能量沿食物链传递时", options: ["逐级递减", "逐级增加", "保持不变"], right: 0, reveal: "能量单向流动、逐级递减，上一营养级的能量只有约 10%～20% 传到下一营养级。" },
    tasks: [["画食物网", "数食物链"], ["能量流动", "逐级递减"], ["生物富集", "有毒物质的积累"]],
    blanks: [
      { text: ["食物链的起点是", "。"], options: ["生产者", "分解者"] },
      { text: ["生态系统中，物质和能量沿着", "和食物网流动。"], options: ["食物链", "水循环"] },
      { text: ["能量流动的特点是单向流动、", "。"], options: ["逐级递减", "循环往复"] },
      { text: ["难以分解的有毒物质会沿食物链逐级", "。"], options: ["富集", "减少"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["食物网", "能量流动", "生物富集"]} render={i => i === 0 ? <Web ctx={ctx} seed={seed} />
      : i === 1 ? <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"><svg viewBox="0 0 200 140" className="w-full">{[0, 1, 2, 3].map(k => <g key={k}><rect x={20 + k * 20} y={110 - k * 32} width={160 - k * 40} height={28} rx={4} fill={["#6aa84f", "#d8c8a4", "#c98a3a", "#cc4130"][k]} opacity={k < e.level ? 1 : 0.25} /><text x={100} y={128 - k * 32} fontSize={10} textAnchor="middle" fontWeight={700}>第 {k + 1} 营养级</text></g>)}</svg>
        <NumAnswer label={`生产者固定的能量是 ${e.base} 千焦。按${e.most ? "最多 20%" : "最少 10%"}的传递效率计算，第 ${e.level} 营养级${e.most ? "最多" : "最少"}能获得多少能量？`} unit="千焦" answer={e.answer} done={ctx.done[1]} onMiss={ctx.miss}
          hint={`从第 1 营养级到第 ${e.level} 营养级要传递 ${e.level - 1} 次，每次乘以 ${e.most ? "20%" : "10%"}。`} onRight={energy => ctx.complete(1, "营养级越高，获得的能量越少，所以食物链一般不超过 4～5 个营养级。", { energy })} /></div>
      : <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"><svg viewBox="0 0 240 140" className="w-full rounded-[12px] bg-[var(--canvas)]">{chain.map((c, k) => <g key={c}><rect x={20 + k * 55} y={120 - Math.min(100, Math.log10(lv[k] * 100) * 30)} width={36} height={Math.min(100, Math.log10(lv[k] * 100) * 30)} fill="#cc4130" opacity={0.35 + k * 0.2} /><text x={38 + k * 55} y={134} fontSize={10} textAnchor="middle">{c}</text></g>)}</svg>
        <Pick q="这条食物链中，体内有毒物质积累最多的是" options={Object.fromEntries(chain.map(c => [c, c]))} answer={chain.at(-1)!} done={ctx.done[2]} onMiss={ctx.miss}
          onRight={top => ctx.complete(2, "有毒物质难以分解、不易排出，营养级越高积累越多。", { top })} /></div>} />,
  };
};

/* ---------------- 20.4 生态系统的稳定性 ---------------- */
function KaibabSim({ ctx }: { ctx: LessonCtx }) {
  const [wolves, setWolves] = useState(true), [hunt, setHunt] = useState(0), [ran, setRan] = useState<{ wolves: boolean; hunt: number } | null>(null);
  const sim = ran ? kaibab(ran) : null, idx = Math.max(0, ctx.done.findIndex(d => !d));
  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
    <div className="space-y-2"><LineChart series={sim ? [{ pts: sim.deer.map((v, i) => [i, v]), color: "#c98a3a", label: "鹿（千头）" }, { pts: sim.grass.map((v, i) => [i, v / 2.5]), color: "var(--good)", label: "草（相对）", dash: true }] : []} xMax={40} yMax={45} xLabel="年" yLabel="数量"
      hLines={[{ y: DEER_BAND[1], label: `上限 ${DEER_BAND[1]}`, color: "var(--danger)" }, { y: DEER_BAND[0], label: `下限 ${DEER_BAND[0]}`, color: "var(--muted)" }]} xTicks={8} />
      <Note>示意模型：鹿吃草繁殖，狼捕食鹿；草被吃光后，鹿会大量饿死。</Note></div>
    <div className="space-y-3"><div className="rounded-[10px] bg-raised p-3 text-sm leading-6">{idx === 0 ? "1906 年，为了保护鹿，人们大量捕杀了凯巴森林里的狼。先模拟这个做法。" : "制订管理方案：让鹿在第 10 年以后始终保持在上下限之间。"}</div>
      <div className="seg">{([true, false] as const).map(v => <button key={String(v)} type="button" aria-pressed={wolves === v} onClick={() => setWolves(v)}>{v ? "保留狼群" : "捕杀狼群"}</button>)}</div>
      <Slider label="每年人工狩猎鹿" value={hunt} min={0} max={HUNT_MAX} step={5} set={setHunt} unit=" %" />
      <button type="button" className="btn btn-sm btn-secondary w-full" onClick={() => {
        setRan({ wolves, hunt });
        if (!ctx.done[0]) { if (!wolves && hunt === 0) ctx.complete(0, "没有了狼，鹿先是大量增加，把草吃光后又因饥饿大批死亡。", { removed: true }); else ctx.say("先模拟当年的做法：捕杀狼群，也不狩猎。", false); }
      }}>运行 40 年</button>
      {ctx.done[0] && !ctx.done[1] && <button type="button" className="btn btn-sm w-full" disabled={!ran} onClick={() => ran && kaibabStable(ran) ? ctx.complete(1, "保留天敌或适度人工调控，鹿和草都能保持相对稳定。", { plan: ran }) : ctx.miss("鹿的数量还是超出了范围，调整方案后再运行。")}>就用这个方案</button>}</div>
  </div>;
}
export const stability = (): LessonConfig => ({
  phenomenon: { question: "为了保护鹿而消灭狼，结果鹿却死得更多了。这是为什么？", cards: [
    { caption: "凯巴森林：狼被捕杀后，鹿群迅速膨胀", art: <Art bg="#e6f0e0">{Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={40 + i * 22} cy={120 - (i % 3) * 10} rx={10} ry={6} fill="#c98a3a" />)}</Art> },
    { caption: "草场被啃光，大批鹿饿死", art: <Art bg="#e8dcc4"><rect x={0} y={130} width={320} height={50} fill="#b89e72" />{[100, 200].map(x => <ellipse key={x} cx={x} cy={128} rx={14} ry={6} fill="#8a6a3a" />)}</Art> },
  ] },
  guess: { question: "凯巴森林的狼被消灭后，鹿的数量会", options: ["一直增加", "先增加，后又大量减少", "保持不变"], right: 1, reveal: "鹿先大量增加，吃光了草，后又因缺乏食物大量死亡。" },
  tasks: [["凯巴森林的教训", "模拟捕杀狼群"], ["制订管理方案", "让鹿群稳定"], ["自动调节能力", "比较生态系统"]],
  blanks: [
    { text: ["生态系统具有一定的", "能力。"], options: ["自动调节", "无限增长"] },
    { text: ["这种调节能力", "。"], options: ["有一定限度", "没有限度"] },
    { text: ["生物种类越多，营养结构越", "，"], options: ["复杂", "简单"] },
    { text: ["自动调节能力就越", "。"], options: ["强", "弱"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["凯巴森林", "管理方案", "调节能力"]} render={i => i < 2 ? <KaibabSim ctx={ctx} />
    : <Pick q="森林和农田相比，自动调节能力更强的是" options={{ forest: "森林，生物种类多，营养结构复杂", farm: "农田，有人管理", same: "一样强" }} answer="forest" done={ctx.done[2]} onMiss={ctx.miss}
      onRight={compare => ctx.complete(2, "农田生物种类少，依赖人的管理；森林生物种类多，自动调节能力强。", { compare })} />} />,
});
