"use client";
import { useState } from "react";
import { acidOk, BINS, carbon, CARBON_LIMITS, carbonGoal, CO2_LIMIT, DIET, germination, HABIT_ITEMS, HABITS, HCHO_LIMIT, hyacinth, HYACINTH_GOAL, HYACINTH_WAYS, IMPACT, IMPACT_ITEMS, PH_OPTIONS, room, roomOk, TRANSPORT, TRASH, trashSet, type Carbon, type Diet, type HyacinthWay, type Transport } from "@/lib/g8b/humanenv";
import { LineChart, Note, Pick, Slider, TaskTabs } from "@/components/bio/kit";
import { Art } from "../LabKit";
import { Sorter, type LessonConfig, type LessonCtx } from "../LessonShell";

/* ---------------- 21.1 人居环境与健康 ---------------- */
function Room({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const [win, setWin] = useState(0), [purifier, setPurifier] = useState(false), [plants, setPlants] = useState(0), r = room(seed, { window: win, purifier, plants });
  const ok = roomOk(seed, { window: win, purifier, plants });
  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
    <div className="grid gap-3 2xl:grid-cols-2"><LineChart series={[{ pts: r.co2.map((v, i) => [i, v]), color: "#6b4ea0" }]} xMax={8} yMax={2400} xLabel="小时" yLabel="二氧化碳/ppm" hLines={[{ y: CO2_LIMIT, label: "标准 1000" }]} xTicks={8} />
      <LineChart series={[{ pts: r.hcho.map((v, i) => [i, Math.round(v * 1000)]), color: "#cc4130" }]} xMax={8} yMax={320} xLabel="小时" yLabel="甲醛/微克每立方米" hLines={[{ y: HCHO_LIMIT * 1000, label: "标准 80" }]} xTicks={8} /></div>
    <div className="space-y-3"><div className="rounded-[10px] bg-raised p-3 text-sm leading-6">一家四口在新装修不久的卧室里睡 8 小时。调整设置，让早上的二氧化碳和甲醛浓度都不超过标准（示意模型）。</div>
      <Slider label="每小时开窗通风" value={win} min={0} max={60} step={5} set={setWin} unit=" 分钟" disabled={ctx.done[0]} />
      <Slider label="室内绿植" value={plants} min={0} max={5} set={setPlants} unit=" 盆" disabled={ctx.done[0]} />
      <button type="button" className="choice text-xs" aria-pressed={purifier} disabled={ctx.done[0]} onClick={() => setPurifier(v => !v)}>空气净化器</button>
      <div className="text-xs"><span className="num">早上：二氧化碳 {r.co2.at(-1)} ppm · 甲醛 {Math.round(r.hcho.at(-1)! * 1000)} 微克/立方米</span></div>
      {!ctx.done[0] && <button type="button" className="btn btn-sm" onClick={() => ok ? ctx.complete(0, "开窗通风能同时降低二氧化碳和甲醛；净化器能吸附甲醛，却不能降低二氧化碳；几盆绿植的作用很有限。", { room: { window: win, purifier, plants } }) : ctx.miss(r.co2.at(-1)! > CO2_LIMIT ? "二氧化碳还是超标。净化器和绿植能降低二氧化碳吗？" : "甲醛还是超标，再想想办法。")}>保存设置</button>}</div>
  </div>;
}
export const habitat = (seed: number): LessonConfig => ({
  phenomenon: { question: "门窗紧闭睡一晚，早上醒来为什么会头昏脑涨？", cards: [
    { caption: "冬天门窗紧闭的卧室", art: <Art bg="#eef0f2"><rect x={80} y={40} width={160} height={110} fill="#fff" stroke="#9aa9b5" strokeWidth={4} /><rect x={180} y={60} width={40} height={40} fill="#cfe7f4" stroke="#9aa9b5" strokeWidth={3} /></Art> },
    { caption: "新家具散发着刺鼻的气味", art: <Art bg="#f2ecdf"><rect x={110} y={70} width={100} height={80} fill="#c9a46a" />{[140, 170].map(x => <path key={x} d={`M${x} 64 q-6 -14 0 -28`} stroke="#999" strokeWidth={2} fill="none" />)}</Art> },
  ] },
  guess: { question: "要降低卧室里的二氧化碳浓度，最有效的是", options: ["开空气净化器", "开窗通风", "多摆几盆绿植"], right: 1, reveal: "开窗通风让室内外空气交换，二氧化碳和甲醛都会降低；净化器不能去除二氧化碳。" },
  tasks: [["卧室空气模拟", "二氧化碳和甲醛达标"], ["健康人居习惯", "归类"], ["噪声与健康", "判断"]],
  blanks: [
    { text: ["保持室内空气清新，最简单有效的方法是", "。"], options: ["通风", "关窗"] },
    { text: ["人多的房间不通风，", "浓度会升高。"], options: ["二氧化碳", "氧气"] },
    { text: ["新装修的房屋要注意", "等有害气体。"], options: ["甲醛", "氮气"] },
    { text: ["长期处在强", "环境中会损伤听力。"], options: ["噪声", "光照"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["卧室空气", "人居习惯", "噪声"]} render={i => i === 0 ? <Room ctx={ctx} seed={seed} />
    : i === 1 ? <Sorter items={Object.fromEntries(Object.entries(HABIT_ITEMS).map(([k, v]) => [k, v[0]]))} cats={HABITS} answer={Object.fromEntries(Object.entries(HABIT_ITEMS).map(([k, v]) => [k, v[1]])) as Record<string, keyof typeof HABITS>} done={ctx.done[1]} onMiss={ctx.miss}
      onDone={habits => ctx.complete(1, "良好的人居环境需要每个人共同维护。", { habits })} />
    : <Pick q="长期处在强噪声（如 85 分贝以上）的环境中" options={{ hearing: "会损伤听力，还会影响睡眠和情绪", none: "对身体没有影响", good: "能提高注意力" }} answer="hearing" done={ctx.done[2]} onMiss={ctx.miss}
      onRight={noise => ctx.complete(2, "控制噪声可以从声源处减弱、在传播过程中阻断、在人耳处防护。", { noise })} />} />,
});

/* ---------------- 21.2 人类活动对生物圈的影响 ---------------- */
function Acid({ ctx }: { ctx: LessonCtx }) {
  const [runs, setRuns] = useState<number[]>([]);
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="space-y-3"><svg viewBox="0 0 240 130" className="w-full rounded-[12px] bg-[var(--canvas)]">{runs.map((p, k) => { const g = germination(p), h = Math.round(g); return <g key={k}><rect x={14 + k * 38} y={110 - h} width={26} height={h} rx={3} fill={p >= 6.5 ? "#6aa84f" : p <= 4 ? "#cc4130" : "#d49a17"} /><text x={27 + k * 38} y={124} fontSize={9} textAnchor="middle">pH {p}</text><text x={27 + k * 38} y={106 - h} fontSize={9} textAnchor="middle" className="num">{g}%</text></g>; })}
      {!runs.length && <text x={120} y={66} fontSize={11} textAnchor="middle" fill="var(--muted)">选择 pH 开始实验</text>}</svg>
      <div className="flex flex-wrap gap-2">{PH_OPTIONS.map(p => <button key={p} type="button" className="choice text-xs" disabled={ctx.done[0] || runs.length >= 6 || runs.includes(p)} onClick={() => setRuns(r => [...r, p])}>{p === 7 ? "清水 pH 7" : `模拟酸雨 pH ${p}`}</button>)}</div>
      <Note>每组 50 粒种子，7 天后统计萌发率（示意）。清水组是对照组。</Note></div>
    {acidOk(runs) ? <Pick q="比较几组结果，可以得出" options={{ inhibit: "酸雨会抑制种子萌发，酸性越强抑制越明显", promote: "酸雨能促进种子萌发", none: "酸雨对种子萌发没有影响" }} answer="inhibit" done={ctx.done[0]} onMiss={ctx.miss}
      onRight={acidConclusion => ctx.complete(0, "酸雨主要由燃烧煤、石油排放的二氧化硫等形成，会伤害植物、腐蚀建筑。", { acid: runs, acidConclusion })} />
      : <Note>至少做 3 组：要有清水对照组，还要有 pH 不高于 4 的强酸组。</Note>}
  </div>;
}
function Hyacinth({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const [plan, setPlan] = useState<HyacinthWay[]>([]), [ran, setRan] = useState<HyacinthWay[] | null>(null), base = hyacinth(seed, []), sim = ran ? hyacinth(seed, ran) : null;
  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
    <LineChart series={[{ pts: base.map((v, i) => [i, v]), color: "var(--muted)", dash: true, label: "不治理" }, ...(sim ? [{ pts: sim.map((v, i) => [i, v] as [number, number]), color: "var(--good)", label: "你的方案" }] : [])]} xMax={24} yMax={100} xLabel="月" yLabel="水面覆盖率/%" hLines={[{ y: HYACINTH_GOAL, label: `目标 ${HYACINTH_GOAL}%`, color: "var(--good)" }]} xTicks={6} />
    <div className="space-y-3"><div className="rounded-[10px] bg-raised p-3 text-sm leading-6">水葫芦原产南美，在我国一些河湖里疯长，堵塞河道、使水中缺氧。最多选 2 项措施，两年后把覆盖率降到 {HYACINTH_GOAL}% 以下（示意模型）。</div>
      <ul className="space-y-1.5">{(Object.keys(HYACINTH_WAYS) as HyacinthWay[]).map(w => <li key={w}><button type="button" aria-pressed={plan.includes(w)} disabled={ctx.done[1]} onClick={() => setPlan(p => (p.includes(w) ? p.filter(x => x !== w) : p.length >= 2 ? p : [...p, w]))}
        className={`w-full rounded-[10px] border px-3 py-2 text-left text-sm font-semibold ${plan.includes(w) ? "border-ink bg-ink text-bg" : "border-panel-border bg-panel-solid"}`}>{HYACINTH_WAYS[w].name}</button></li>)}</ul>
      <div className="flex gap-2"><button type="button" className="btn btn-sm btn-secondary flex-1" disabled={!plan.length} onClick={() => setRan(plan)}>模拟两年</button>
        {!ctx.done[1] && <button type="button" className="btn btn-sm flex-1" disabled={!ran || ran.join() !== plan.join()} onClick={() => hyacinth(seed, plan).at(-1)! <= HYACINTH_GOAL ? ctx.complete(1, "治理外来入侵物种要标本兼治：清除植株的同时减少水体中的营养物质；引入天敌必须经过科学评估。", { plan }) : ctx.miss("覆盖率还是太高。只打捞不治污，水葫芦很快又长满了。")}>采用方案</button>}</div></div>
  </div>;
}
export const impact = (seed: number): LessonConfig => ({
  phenomenon: { question: "人类的哪些活动在悄悄改变生物圈？", cards: [
    { caption: "酸雨让森林成片枯黄", art: <Art bg="#e6e2d8">{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M${40 + i * 34} 160 l12 -50 l12 50z`} fill={i % 2 ? "#b8a05a" : "#8a9a4a"} />)}{Array.from({ length: 16 }, (_, i) => <line key={i} x1={20 + i * 18} y1={20} x2={14 + i * 18} y2={40} stroke="#7d8a95" />)}</Art> },
    { caption: "水葫芦铺满了河面", art: <Art bg="#9cc9d8"><rect x={0} y={60} width={320} height={60} fill="#5f9f4a" /></Art> },
  ] },
  guess: { question: "引进外来物种", options: ["一定对生态有利", "可能造成生物入侵，破坏本地生态", "对生态没有影响"], right: 1, reveal: "外来物种如果缺少天敌、繁殖快，可能大量繁殖，威胁本地物种。" },
  tasks: [["酸雨实验", "对照组与结论"], ["水葫芦入侵", "选择治理方案"], ["人类活动", "有利还是破坏"]],
  blanks: [
    { text: ["", "主要由燃烧煤、石油排放的二氧化硫等形成。"], options: ["酸雨", "臭氧"] },
    { text: ["酸雨会", "种子萌发和植物生长。"], options: ["抑制", "促进"] },
    { text: ["随意引进", "可能造成生物入侵。"], options: ["外来物种", "本地物种"] },
    { text: ["入侵物种在新环境中往往缺少", "。"], options: ["天敌", "阳光"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["酸雨实验", "水葫芦", "人类活动"]} render={i => i === 0 ? <Acid ctx={ctx} /> : i === 1 ? <Hyacinth ctx={ctx} seed={seed} />
    : <Sorter items={Object.fromEntries(Object.entries(IMPACT_ITEMS).map(([k, v]) => [k, v[0]]))} cats={IMPACT} answer={Object.fromEntries(Object.entries(IMPACT_ITEMS).map(([k, v]) => [k, v[1]])) as Record<string, keyof typeof IMPACT>} done={ctx.done[2]} onMiss={ctx.miss}
      onDone={impact => ctx.complete(2, "人类活动既能破坏生物圈，也能通过保护和修复让生物圈变得更好。", { impact })} />} />,
});

/* ---------------- 21.3 保护生物圈是全人类的共同义务 ---------------- */
function CarbonCalc({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const goal = carbonGoal(seed), [c, setC] = useState<Carbon>({ transport: "car", diet: "meat", ac: 8, shower: 20 }), total = carbon(c);
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="space-y-3">
      <div><div className="label mb-1">上学方式</div><div className="seg flex-wrap">{(Object.keys(TRANSPORT) as Transport[]).map(t => <button key={t} type="button" aria-pressed={c.transport === t} onClick={() => setC(o => ({ ...o, transport: t }))}>{TRANSPORT[t][0]}</button>)}</div></div>
      <div><div className="label mb-1">饮食</div><div className="seg flex-wrap">{(Object.keys(DIET) as Diet[]).map(d => <button key={d} type="button" aria-pressed={c.diet === d} onClick={() => setC(o => ({ ...o, diet: d }))}>{DIET[d][0]}</button>)}</div></div>
      <Slider label="每天开空调" value={c.ac} min={CARBON_LIMITS.ac[0]} max={CARBON_LIMITS.ac[1]} set={v => setC(o => ({ ...o, ac: v }))} unit=" 小时" />
      <Slider label="每天洗热水澡" value={c.shower} min={CARBON_LIMITS.shower[0]} max={CARBON_LIMITS.shower[1]} step={5} set={v => setC(o => ({ ...o, shower: v }))} unit=" 分钟" /></div>
    <div className="space-y-3"><div className="rounded-[12px] bg-raised p-4 text-center"><div className="label">每天的碳排放（示意）</div><div className={`num text-4xl font-black ${total <= goal ? "text-good" : "text-danger"}`}>{total}</div><div className="text-xs text-muted">千克二氧化碳 · 目标 ≤ {goal}</div></div>
      {!ctx.done[0] && <button type="button" className="btn btn-sm" onClick={() => total <= goal ? ctx.complete(0, "绿色出行、合理饮食、节约用电用水，都能减少二氧化碳排放。", { carbon: c }) : ctx.miss("还没降到目标，看看哪一项排放最多。")}>这就是我的低碳一天</button>}</div>
  </div>;
}
export const biosphere = (seed: number): LessonConfig => ({
  phenomenon: { question: "地球只有一个，作为中学生，我们能为保护生物圈做些什么？", cards: [
    { caption: "从太空看地球：生物圈只是薄薄的一层", art: <Art bg="#101a24"><circle cx={160} cy={90} r={60} fill="#3a7ab8" /><circle cx={160} cy={90} r={64} fill="none" stroke="#6aa84f" strokeWidth={4} /></Art> },
    { caption: "一天的生活，会排放多少二氧化碳？", art: <Art bg="#eef4e6"><rect x={70} y={90} width={60} height={40} rx={8} fill="#7d8a95" /><circle cx={230} cy={100} r={30} fill="#d8c8a4" /></Art> },
  ] },
  guess: { question: "地球上最大的生态系统是", options: ["海洋生态系统", "森林生态系统", "生物圈"], right: 2, reveal: "生物圈包括地球上全部的生物及其生活环境，是最大的生态系统。" },
  tasks: [["碳足迹", "过低碳的一天"], ["垃圾分类", "四种垃圾桶"], ["生物圈", "最大的生态系统"]],
  blanks: [
    { text: ["", "是地球上所有生物共同的家园。"], options: ["生物圈", "大气圈"] },
    { text: ["生物圈是地球上", "的生态系统。"], options: ["最大", "最小"] },
    { text: ["骑车、乘公交出行属于", "生活。"], options: ["低碳", "高碳"] },
    { text: ["人与自然和谐相处，实现", "发展。"], options: ["可持续", "无限制"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["碳足迹", "垃圾分类", "生物圈"]} render={i => i === 0 ? <CarbonCalc ctx={ctx} seed={seed} />
    : i === 1 ? <Sorter items={Object.fromEntries(trashSet(seed).map(t => [t, TRASH[t][0]]))} cats={BINS} answer={Object.fromEntries(trashSet(seed).map(t => [t, TRASH[t][1]])) as Record<string, keyof typeof BINS>} done={ctx.done[1]} onMiss={ctx.miss}
      onDone={trash => ctx.complete(1, "垃圾分类让可回收物再利用，有害垃圾得到安全处理，减少对环境的污染。", { trash })} />
    : <Pick q="关于生物圈，说法正确的是" options={{ largest: "生物圈是地球上最大的生态系统，是所有生物共同的家园", ocean: "海洋是最大的生态系统，生物圈只是其中一部分", rich: "生物圈的资源是取之不尽的" }} answer="largest" done={ctx.done[2]} onMiss={ctx.miss}
      onRight={biosphere => ctx.complete(2, "保护生物圈是全人类的共同义务，要从身边的小事做起。", { biosphere })} />} />,
});
