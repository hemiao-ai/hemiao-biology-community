"use client";
import { useState } from "react";
import { animalTargets, ANIMAL_SPOTS, DIVERSITY, DIVERSITY_ITEMS, nearSpot, plantTargets, PLANT_SPOTS, PROJECT_ITEMS, PROJECT_USES, PROJECTS, projectTargets, PROTECT_ITEMS, PROTECT_WAYS, SAND_LIMITS, SAND_START, SANBEI_LINE, sandGoal, sandRun, VEG_TRAITS, VEGETATION, type LonLat } from "@/lib/g8b/conservation";
import { MapLine, MapPin, ObservationMap } from "@/components/geo/ObservationMap";
import { LineChart, Note, Pick, Slider, TaskTabs } from "@/components/bio/kit";
import { Art } from "../LabKit";
import { Sorter, type LessonConfig, type LessonCtx } from "../LessonShell";

type Spot = { name: string; at: readonly [number, number]; level?: string; habitat?: string; note?: string };
/** 在经纬网中依次点出目标的示意位置（容差约 3.5°），点中后显示卡片 */
function MapFinder({ ctx, idx, spots, targets, done, extra, dataKey }: { ctx: LessonCtx; idx: number; spots: Record<string, Spot>; targets: string[]; done: string; extra?: React.ReactNode; dataKey: string }) {
  const [found, setFound] = useState<Record<string, LonLat>>(ctx.done[idx] ? Object.fromEntries(targets.map(t => [t, [...spots[t].at] as LonLat])) : {}), [last, setLast] = useState<LonLat | null>(null);
  const want = targets.find(t => !found[t]), shown = Object.keys(found);
  function pick(p: LonLat) {
    if (ctx.done[idx] || !want) return;
    setLast(p);
    if (!nearSpot(p, spots[want].at as LonLat)) return ctx.miss(`${spots[want].name}不在这里。提示：${spots[want].habitat ?? spots[want].note}。`);
    const f = { ...found, [want]: p }; setFound(f);
    if (targets.every(t => f[t])) ctx.complete(idx, done, { [dataKey]: f });
    else ctx.say(`找到了${spots[want].name}。`);
  }
  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
    <ObservationMap onPick={pick}>{extra}{shown.map(k => <MapPin key={k} at={spots[k].at as LonLat} label={spots[k].name} color="var(--good)" />)}{last && !ctx.done[idx] && <MapPin at={last} color="var(--accent-2)" />}</ObservationMap>
    <div className="space-y-3">{want ? <div className="rounded-[10px] bg-raised p-3"><div className="label">在经纬网上点出示意位置</div><div className="text-xl font-black">{spots[want].name}</div><div className="mt-1 text-xs text-muted">已找到 {shown.length}/{targets.length}</div></div> : <div className="rounded-[10px] bg-good/10 p-3 text-sm font-semibold text-good">都找到了。</div>}
      <ul className="space-y-2">{shown.map(k => <li key={k} className="rounded-[10px] border border-panel-border p-2.5 text-sm"><b>{spots[k].name}</b>{spots[k].level && <span className="ml-1 rounded bg-danger/10 px-1.5 text-[11px] font-bold text-danger">{spots[k].level}</span>}<div className="text-xs text-muted">{spots[k].habitat ?? spots[k].note}</div></li>)}</ul>
      <Note>位置是代表性保护区或分布区的示意点，不代表精确分布范围。</Note></div>
  </div>;
}

/* ---------------- 19.1 我国的动物资源及保护 ---------------- */
export const fauna = (seed: number): LessonConfig => ({
  phenomenon: { question: "大熊猫、朱鹮曾经濒临灭绝，现在数量为什么慢慢回升了？", cards: [
    { caption: "1981 年，世界上只找到了 7 只野生朱鹮", art: <Art bg="#f6eeee"><path d="M110 110 Q160 60 220 90 Q180 120 110 110Z" fill="#f2d6d6" /><path d="M220 90 q30 6 40 30" stroke="#c84a4a" strokeWidth={4} fill="none" /></Art> },
    { caption: "卧龙保护区里，大熊猫在竹林中生活", art: <Art bg="#e6f0e0"><circle cx={160} cy={96} r={40} fill="#fff" stroke="#333" strokeWidth={3} /><circle cx={146} cy={90} r={8} fill="#222" /><circle cx={174} cy={90} r={8} fill="#222" />{[60, 260].map(x => <path key={x} d={`M${x} 170 V30`} stroke="#5a9a3a" strokeWidth={6} />)}</Art> },
  ] },
  guess: { question: "保护珍稀野生动物最有效的措施是", options: ["全部送进动物园", "建立自然保护区，保护它们的栖息环境", "禁止人们进入森林"], right: 1, reveal: "就地保护（建立自然保护区）连同栖息地一起保护，是最有效的措施。" },
  tasks: [["珍稀动物在哪里", "经纬网定位"], ["保护措施", "就地、迁地、法制"], ["生物多样性", "三个层次"]],
  blanks: [
    { text: ["建立自然保护区属于", "。"], options: ["就地保护", "迁地保护"] },
    { text: ["保护生物多样性最有效的措施是建立", "。"], options: ["自然保护区", "动物园"] },
    { text: ["把濒危动物移入繁育中心进行保护，属于", "。"], options: ["迁地保护", "就地保护"] },
    { text: ["我国有大熊猫、金丝猴等丰富的野生动物，体现了", "的多样性。"], options: ["物种", "基因"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["珍稀动物", "保护措施", "多样性层次"]} render={i => i === 0
    ? <MapFinder ctx={ctx} idx={0} spots={ANIMAL_SPOTS} targets={animalTargets(seed)} dataKey="spots" done="我国是世界上野生动物种类最多的国家之一，很多是我国特有的珍稀物种。" />
    : i === 1 ? <Sorter items={Object.fromEntries(Object.entries(PROTECT_ITEMS).map(([k, v]) => [k, v[0]]))} cats={PROTECT_WAYS} answer={Object.fromEntries(Object.entries(PROTECT_ITEMS).map(([k, v]) => [k, v[1]])) as Record<string, keyof typeof PROTECT_WAYS>} done={ctx.done[1]} onMiss={ctx.miss}
      onDone={ways => ctx.complete(1, "就地保护最有效；迁地保护是对就地保护的补充；还要依法保护、加强宣传教育。", { ways })} />
    : <Sorter items={Object.fromEntries(Object.entries(DIVERSITY_ITEMS).map(([k, v]) => [k, v[0]]))} cats={DIVERSITY} answer={Object.fromEntries(Object.entries(DIVERSITY_ITEMS).map(([k, v]) => [k, v[1]])) as Record<string, keyof typeof DIVERSITY>} done={ctx.done[2]} onMiss={ctx.miss}
      onDone={levels => ctx.complete(2, "生物多样性包括基因的多样性、物种的多样性和生态系统的多样性。", { levels })} />} />,
});

/* ---------------- 19.2 我国的植物资源及保护 ---------------- */
export const flora = (seed: number): LessonConfig => ({
  phenomenon: { question: "有一种树被叫作“活化石”，曾被认为已经灭绝。它是怎样被重新发现的？", cards: [
    { caption: "1940 年代，人们在湖北利川发现了活的水杉", art: <Art bg="#e6f0e0"><path d="M160 170 V40" stroke="#6b4a2a" strokeWidth={8} />{[50, 75, 100, 125].map((y, i) => <path key={y} d={`M${130 - i * 8} ${y + 20} L160 ${y} L${190 + i * 8} ${y + 20}`} fill="#4a8a3a" />)}</Art> },
    { caption: "珙桐开花时，像一群白鸽停在枝头", art: <Art bg="#eef4e6">{[[110, 80], [170, 70], [220, 100]].map(([x, y]) => <path key={x} d={`M${x} ${y} q12 -14 24 0 q-12 10 -24 0`} fill="#fff" stroke="#ccc" />)}</Art> },
  ] },
  guess: { question: "热带雨林里的植物种类", options: ["最丰富", "最少", "和荒漠差不多"], right: 0, reveal: "热带雨林终年高温多雨，是植物种类最丰富的植被类型。" },
  tasks: [["珍稀植物在哪里", "经纬网定位"], ["植被类型", "与特点配对"], ["种质资源库", "属于哪种保护"]],
  blanks: [
    { text: ["水杉、银杏等被称为植物中的“", "”。"], options: ["活化石", "先锋植物"] },
    { text: ["植物种类最丰富的植被类型是", "。"], options: ["热带雨林", "针叶林"] },
    { text: ["建立种质资源库保存种子，属于", "。"], options: ["迁地保护", "就地保护"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["珍稀植物", "植被类型", "种质资源库"]} render={i => i === 0
    ? <MapFinder ctx={ctx} idx={0} spots={PLANT_SPOTS} targets={plantTargets(seed)} dataKey="spots" done="我国是裸子植物最丰富的国家，有许多特有的珍稀植物。" />
    : i === 1 ? <Sorter items={VEG_TRAITS} cats={VEGETATION} answer={Object.fromEntries(Object.keys(VEGETATION).map(k => [k, k])) as Record<string, keyof typeof VEGETATION>} done={ctx.done[1]} onMiss={ctx.miss}
      onDone={veg => ctx.complete(1, "不同的气候条件形成了不同的植被类型。", { veg })} />
    : <Pick q="中国西南野生生物种质资源库保存了上万种植物的种子。这属于" options={{ exSitu: "迁地保护", inSitu: "就地保护", law: "法制管理" }} answer="exSitu" done={ctx.done[2]} onMiss={ctx.miss}
      onRight={seedbank => ctx.complete(2, "把种子或植物移到原产地以外保存，是迁地保护。种质资源库为物种保存了“备份”。", { seedbank })} />} />,
});

/* ---------------- 19.3 我国的绿色生态工程 ---------------- */
function Sand({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const goal = sandGoal(seed), [rate, setRate] = useState(3), [years, setYears] = useState(10), run = sandRun(rate, years);
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="space-y-3"><svg viewBox="0 0 200 90" className="w-full rounded-[12px]" style={{ background: "#e9d8a6" }}>{Array.from({ length: 60 }, (_, i) => i < Math.round((1 - run.at(-1)! / 100) * 60) ? <circle key={i} cx={6 + (i % 20) * 9.6} cy={14 + Math.floor(i / 20) * 26} r={6} fill="#4a8a3a" /> : null)}</svg>
      <LineChart series={[{ pts: run.map((v, i) => [i, v]), color: "#c8941a" }]} xMax={Math.max(10, years)} yMax={100} xLabel="年" yLabel="沙地面积/%" hLines={[{ y: goal, label: `目标 ${goal}%`, color: "var(--good)" }]} /></div>
    <div className="space-y-3"><div className="rounded-[10px] bg-raised p-3 text-sm leading-6">一片沙地有 {SAND_START}% 的面积被流沙覆盖。调整每年的造林速度和治理年限，让沙地面积降到 <b>{goal}%</b> 以下。干旱地区种树太快、太密，树苗会缺水死亡。</div>
      <Slider label="每年造林速度" value={rate} min={SAND_LIMITS.rate[0]} max={SAND_LIMITS.rate[1]} set={setRate} unit=" %" disabled={ctx.done[1]} />
      <Slider label="治理年限" value={years} min={SAND_LIMITS.years[0]} max={SAND_LIMITS.years[1]} set={setYears} unit=" 年" disabled={ctx.done[1]} />
      <div className="text-sm">最终沙地面积：<b className="num">{run.at(-1)}%</b></div>
      {!ctx.done[1] && <button type="button" className="btn btn-sm" onClick={() => run.at(-1)! <= goal ? ctx.complete(1, "生态治理需要长期坚持，还要适地适树，造林过快过密反而成活率低。", { sand: { rate, years } }) : ctx.miss(rate > 8 ? "造林太快，树苗缺水大量死亡。降低速度、延长年限试试。" : "沙地面积还没降到目标，需要更长的时间或更快的造林速度。")}>确定治理方案</button>}</div>
  </div>;
}
export const greening = (seed: number): LessonConfig => ({
  phenomenon: { question: "塞罕坝曾经是“飞鸟无栖树，黄沙遮天日”的荒原，现在却成了林海。人们是怎么做到的？", cards: [
    { caption: "上世纪 60 年代的塞罕坝：黄沙漫天", art: <Art bg="#e9d8a6"><path d="M0 140 Q80 110 160 130 T320 120 V180 H0Z" fill="#d8c48a" /></Art> },
    { caption: "如今的塞罕坝：百万亩人工林", art: <Art bg="#dcebd4">{Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${20 + i * 22} 150 l10 -40 l10 40z`} fill="#3f8f3a" />)}</Art> },
  ] },
  guess: { question: "在干旱的沙地上治理荒漠化，种树越快越密越好吗？", options: ["是，越多越好", "不是，要适地适树，长期坚持", "沙漠根本无法治理"], right: 1, reveal: "干旱地区水分有限，要选择耐旱植物，适地适树，长期坚持。" },
  tasks: [["生态工程在哪里", "经纬网定位"], ["沙化治理模拟", "让沙地面积降到目标"], ["生态工程的作用", "配对"]],
  blanks: [
    { text: ["三北防护林工程的主要作用是", "。"], options: ["防风固沙", "生产木材"] },
    { text: ["提高", "率，可以减少沙地面积。"], options: ["植被覆盖", "降水"] },
    { text: ["干旱地区造林要", "。"], options: ["适地适树", "越密越好"] },
    { text: ["生态工程能改善", "环境。"], options: ["生态", "城市"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["生态工程", "沙化治理", "工程作用"]} render={i => i === 0
    ? <MapFinder ctx={ctx} idx={0} spots={PROJECTS} targets={projectTargets(seed)} dataKey="projects" done="三北防护林横跨我国北方，塞罕坝、库布其、毛乌素都是治沙的成功范例。"
      extra={<MapLine line={SANBEI_LINE} color="rgba(47,125,50,.55)" width={14} label={<text fontSize={14} fontWeight={800} fill="var(--good)" paintOrder="stroke" stroke="#fff" strokeWidth={4} y={-12}>三北防护林（示意走向）</text>} />} />
    : i === 1 ? <Sand ctx={ctx} seed={seed} />
    : <Sorter items={Object.fromEntries(Object.entries(PROJECT_ITEMS).map(([k, v]) => [k, v[0]]))} cats={PROJECT_USES} answer={Object.fromEntries(Object.entries(PROJECT_ITEMS).map(([k, v]) => [k, v[1]])) as Record<string, keyof typeof PROJECT_USES>} done={ctx.done[2]} onMiss={ctx.miss}
      onDone={uses => ctx.complete(2, "我国实施了一系列生态工程，改善生态环境，建设美丽中国。", { uses })} />} />,
});
