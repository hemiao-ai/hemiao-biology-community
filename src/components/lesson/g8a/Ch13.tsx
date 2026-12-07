"use client";
import { useEffect, useMemo, useState } from "react";
import { antibody, antibodyOrder, antigenShape, arriveDay, beds, CATS, DEFENSES, epidemic, LINES, LINKS, MAX_MEASURES, MEASURE_IDS, MEASURES, MEMORY_DAYS, POP, PROTECT, protectedBy, scenario, type Cat, type Link, type Measure, type Shape } from "@/lib/g8a/disease";
import { rng } from "@/lib/rng";
import { LineChart, Note, Slider, TaskTabs } from "@/components/bio/kit";
import { Art } from "../LabKit";
import { Sorter, type LessonConfig, type LessonCtx } from "../LessonShell";

/* ---------------- 13.1 预防传染病：SIR 疫情模拟 ---------------- */
/** 校园 400 个小人，按当天易感/患病/康复的比例着色 */
function Campus({ S, I }: { S: number; I: number }) {
  const order = useMemo(() => { const r = rng(3); return Array.from({ length: 400 }, (_, i) => [i, r()] as const).sort((a, b) => a[1] - b[1]).map(x => x[0]); }, []);
  const ni = Math.round((I / POP) * 400), ns = Math.round((S / POP) * 400), state = new Map(order.map((k, i) => [k, i < ni ? "I" : i < ni + ns ? "S" : "R"]));
  return <svg viewBox="0 0 400 200" className="w-full rounded-[10px] bg-[var(--canvas)]" role="img" aria-label="校园人群感染情况">
    {Array.from({ length: 400 }, (_, k) => { const x = 10 + (k % 40) * 9.5, y = 12 + Math.floor(k / 40) * 18.5, st = state.get(k); return <circle key={k} cx={Math.round(x)} cy={Math.round(y)} r={3.6} fill={st === "I" ? "#cc4130" : st === "S" ? "#9aa59c" : "#2f8a55"} />; })}
  </svg>;
}
function Outbreak({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const cap = beds(seed), [plan, setPlan] = useState<Measure[]>([]), [ran, setRan] = useState<Measure[] | null>(null), [day, setDay] = useState(0), [playing, setPlaying] = useState(false), [tries, setTries] = useState<{ plan: Measure[]; peak: number }[]>([]);
  const none = useMemo(() => epidemic([]), []), sim = useMemo(() => (ran ? epidemic(ran) : null), [ran]);
  useEffect(() => {
    if (!playing) return;
    let d = 0;
    const id = setInterval(() => { d += 2; setDay(Math.min(90, d)); if (d >= 90) { clearInterval(id); setPlaying(false); } }, 40);
    return () => clearInterval(id);
  }, [playing]);
  /** 当天的易感、患病人数：重放同一模型 */
  const sir = useMemo(() => { if (!ran) return { S: POP - 4, I: 4 }; const s = epidemic(ran, day).series; const I = s[s.length - 1]; const total = epidemic(ran, day).total; return { S: POP - total, I }; }, [ran, day]);
  function run() { setRan(plan); setDay(0); setPlaying(true); const p = epidemic(plan).peak; setTries(t => [...t, { plan, peak: p }].slice(-5)); }
  function toggle(m: Measure) { if (ctx.done[2]) return; setPlan(p => (p.includes(m) ? p.filter(x => x !== m) : p.length >= MAX_MEASURES ? (ctx.say(`经费有限，最多同时采取 ${MAX_MEASURES} 项措施。`, false), p) : [...p, m])); }
  function submit() {
    if (!ran || ran.join() !== plan.join()) return ctx.say("先运行这个方案，看看效果。", false);
    if (epidemic(plan).peak > cap) return ctx.miss(`高峰时有 ${epidemic(plan).peak} 名同学同时患病，超过了 ${cap} 张床位。试试从不同环节下手。`);
    ctx.complete(2, `患病高峰控制在 ${epidemic(plan).peak} 人。同时从不同环节下手，比单独加强一个环节更有效。`, { plan });
  }
  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
    <div className="space-y-3">
      <Campus S={sir.S} I={sir.I} />
      <div className="flex flex-wrap gap-3 text-xs"><span className="flex items-center gap-1"><i className="size-2.5 rounded-full bg-[#9aa59c]" />易感</span><span className="flex items-center gap-1"><i className="size-2.5 rounded-full bg-[#cc4130]" />患病</span><span className="flex items-center gap-1"><i className="size-2.5 rounded-full bg-[#2f8a55]" />康复或获得免疫</span><span className="num ml-auto text-muted">第 {day} 天 · 患病 {sir.I} 人</span></div>
      <LineChart series={[{ pts: none.series.map((v, i) => [i, v]), color: "#9aa59c", dash: true, label: "不采取措施" }, ...(sim ? [{ pts: sim.series.slice(0, day + 1).map((v, i) => [i, v] as [number, number]), color: "#cc4130", label: "你的方案" }] : [])]}
        xMax={90} yMax={400} xLabel="天数" yLabel="同时患病人数" hLines={[{ y: cap, label: `床位 ${cap} 张` }]} vLines={sim ? [{ x: day }] : []} xTicks={6} />
      <Slider label="回看某一天" value={day} min={0} max={90} set={v => { setPlaying(false); setDay(v); }} unit=" 天" disabled={!ran} />
      <Note>示意模型：人数和措施效果是简化设定，用来看趋势，不代表真实疫情。</Note>
    </div>
    <aside className="space-y-3">
      <div className="rounded-[10px] bg-raised p-3 text-sm leading-6">全校 {POP} 人，4 名同学患了流感。校医室只有 <b>{cap}</b> 张床位，最多选 {MAX_MEASURES} 项措施，让同时患病的人数不超过床位。</div>
      <ul className="space-y-1.5">{MEASURE_IDS.map(m => <li key={m}><button type="button" aria-pressed={plan.includes(m)} onClick={() => toggle(m)} className={`flex w-full items-center justify-between gap-2 rounded-[10px] border px-3 py-2 text-left text-sm font-semibold ${plan.includes(m) ? "border-ink bg-ink text-bg" : "border-panel-border bg-panel-solid hover:border-ink/40"}`}>
        {MEASURES[m].name}<span className={`text-[10px] ${plan.includes(m) ? "text-bg/70" : "text-muted"}`}>{CATS[MEASURES[m].cat]}</span></button></li>)}</ul>
      <div className="flex gap-2"><button type="button" className="btn btn-sm btn-secondary flex-1" disabled={!plan.length || playing} onClick={run}>运行 90 天</button>{!ctx.done[2] && <button type="button" className="btn btn-sm flex-1" disabled={!plan.length} onClick={submit}>提交方案</button>}</div>
      {tries.length > 0 && <div><div className="label mb-1">试过的方案（高峰人数）</div><ul className="space-y-1 text-xs">{tries.map((t, i) => <li key={i} className={`flex justify-between rounded-md px-2 py-1 ${t.peak <= cap ? "bg-good/10 text-good" : "bg-raised"}`}><span>{t.plan.map(m => MEASURES[m].name).join(" + ")}</span><b className="num">{t.peak}</b></li>)}</ul></div>}
    </aside>
  </div>;
}
export const epidemic_ = (seed: number): LessonConfig => {
  const sc = scenario(seed);
  return {
    phenomenon: { question: "一个班有同学得了流感，为什么几天后好多人都病了？怎样才能阻止它？", cards: [
      { caption: "一个喷嚏能喷出成千上万的飞沫，飞出好几米远", art: <Art bg="#eef3f6"><circle cx={80} cy={90} r={30} fill="#f2c9a8" />{Array.from({ length: 40 }, (_, i) => { const r = rng(i + 1); return <circle key={i} cx={Math.round(115 + r() * 180)} cy={Math.round(90 + (r() - 0.5) * (40 + r() * 80))} r={Math.round(1 + r() * 3)} fill="#7fb9d4" opacity={0.7} />; })}</Art> },
      { caption: "校医室的床位很快就不够用了", art: <Art bg="#f5efe6">{[0, 1, 2, 3].map(i => <g key={i}><rect x={30 + i * 70} y={90} width={56} height={30} rx={4} fill="#fff" stroke="#9aa9b5" strokeWidth={2} /><circle cx={45 + i * 70} cy={84} r={9} fill="#f2c9a8" /></g>)}</Art> },
    ] },
    guess: { question: "要阻止流感在学校里流行，最有效的做法是", options: ["只要让患病的同学回家", "只要大家都戴口罩", "同时从传染源、传播途径、易感人群几个环节入手"], right: 2, reveal: "传染病流行要同时具备传染源、传播途径和易感人群三个环节，切断任何一个都能阻止流行，几个环节一起下手效果最好。" },
    tasks: [[`分析${sc.name}的流行环节`, "病原体、传染源、传播途径、易感人群"], ["给防控措施分类", "三类预防措施"], ["校园疫情模拟", "守住床位"]],
    blanks: [
      { text: ["能够散播病原体的人或动物叫", "。"], options: ["传染源", "病原体"] },
      { text: ["病原体离开传染源到达健康人所经过的途径叫", "。"], options: ["传播途径", "易感人群"] },
      { text: ["对某种传染病缺乏免疫力的人群叫", "。"], options: ["易感人群", "传染源"] },
      { text: ["戴口罩、勤通风属于", "。"], options: ["切断传播途径", "控制传染源"] },
      { text: ["接种疫苗属于", "。"], options: ["保护易感人群", "切断传播途径"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["流行环节", "措施分类", "疫情模拟"]} render={i => i === 0
      ? <div className="space-y-3"><div className="rounded-[10px] bg-raised p-3 text-sm">情境：学校里发生了{sc.name}。判断下面每一项属于传染病流行的哪个环节。</div>
        <Sorter items={Object.fromEntries(Object.entries(sc.items).map(([k, v]) => [k, v[0]]))} cats={LINKS} answer={Object.fromEntries(Object.entries(sc.items).map(([k, v]) => [k, v[1]])) as Record<string, Link>} done={ctx.done[0]} onMiss={ctx.miss}
          onDone={roles => ctx.complete(0, "病原体是引起传染病的细菌、病毒或寄生虫；传染源是携带病原体的人或动物。", { roles })} /></div>
      : i === 1 ? <Sorter items={Object.fromEntries(MEASURE_IDS.map(m => [m, MEASURES[m].name]))} cats={CATS} answer={Object.fromEntries(MEASURE_IDS.map(m => [m, MEASURES[m].cat])) as Record<string, Cat>} done={ctx.done[1]} onMiss={ctx.miss}
        onDone={cats => ctx.complete(1, "预防传染病的措施分为控制传染源、切断传播途径、保护易感人群三类。", { cats })} />
      : <Outbreak ctx={ctx} seed={seed} />} />,
  };
};

/* ---------------- 13.2 人体免疫 ---------------- */
const SHAPE_PATH: Record<Shape, string> = { tri: "l8 -12 l8 12", square: "v-12 h16 v12", round: "a8 8 0 0 1 16 0", zig: "l4 -10 l4 10 l4 -10 l4 10" };
const SHAPE_HOLE: Record<Shape, string> = { tri: "l8 12 l8 -12", square: "v12 h16 v-12", round: "a8 8 0 0 0 16 0", zig: "l4 10 l4 -10 l4 10 l4 -10" };
function LockKey({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const shape = antigenShape(seed), order = antibodyOrder(seed), [hit, setHit] = useState<Shape | null>(ctx.done[1] ? shape : null), [bad, setBad] = useState<Shape | null>(null);
  return <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <svg viewBox="0 0 300 220" className="w-full rounded-[12px] bg-[var(--canvas)]">
      <circle cx={150} cy={70} r={46} fill="#e9d2f2" stroke="#6b4ea0" strokeWidth={3} /><text x={150} y={74} textAnchor="middle" fontSize={12} fill="#6b4ea0" fontWeight={700}>病原体</text>
      <path d={`M142 117 ${SHAPE_PATH[shape]}`} transform="translate(0 0)" fill="#6b4ea0" stroke="#6b4ea0" strokeWidth={3} strokeLinejoin="round" />
      <text x={190} y={128} fontSize={11} fill="var(--muted)">抗原</text>
      {hit && <g transform="translate(0 -40)"><path d={`M150 200 V170 M150 170 L128 150 M150 170 L172 150`} stroke="#2f8a55" strokeWidth={8} strokeLinecap="round" /><path d={`M142 158 ${SHAPE_HOLE[shape]}`} fill="none" stroke="#2f8a55" strokeWidth={3} /></g>}
      {bad && <text x={150} y={205} textAnchor="middle" fontSize={12} fill="var(--danger)" fontWeight={700}>形状不吻合，结合不上</text>}
    </svg>
    <div className="space-y-3"><div className="text-sm font-bold">淋巴细胞产生了 4 种抗体。哪一种能与这个病原体的抗原结合？</div>
      <div className="grid grid-cols-4 gap-2">{order.map(s => <button key={s} type="button" disabled={ctx.done[1]} onClick={() => { if (s !== shape) { setBad(s); return ctx.miss("抗体和抗原的形状要互补才能结合，一种抗体只能对付一种抗原。"); } setBad(null); setHit(s); ctx.complete(1, "抗体与抗原特异性结合，促进吞噬细胞把病原体清除。这种免疫只对特定病原体起作用，叫特异性免疫。", { antibody: s }); }}
        className={`rounded-[10px] border p-1 ${hit === s ? "border-good bg-good/10" : bad === s ? "border-danger" : "border-panel-border bg-panel-solid hover:border-ink/40"}`}>
        <svg viewBox="0 0 60 70" className="w-full"><path d="M30 66 V40 M30 40 L12 24 M30 40 L48 24" stroke="#2f8a55" strokeWidth={7} strokeLinecap="round" /><path d={`M22 18 ${SHAPE_HOLE[s]}`} fill="none" stroke="#2f8a55" strokeWidth={3} /></svg></button>)}</div>
      <Note>抗原是引起人体产生抗体的物质，比如病原体或疫苗。</Note></div>
  </div>;
}
function Vaccine({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const arrive = arriveDay(seed), end = arrive + 20, [vac, setVac] = useState<number[]>([]), [pending, setPending] = useState(5);
  const ex = [...vac, arrive], pts = (e: number[]) => Array.from({ length: end + 1 }, (_, d) => [d, antibody(d, e)] as [number, number]);
  const safe = protectedBy(vac, arrive);
  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
    <div className="space-y-2"><LineChart series={[{ pts: pts([arrive]), color: "#9aa59c", dash: true, label: "不接种" }, ...(vac.length ? [{ pts: pts(ex), color: "#2f8a55", label: "你的计划" }] : [])]} xMax={end} yMax={160} xLabel="天数" yLabel="抗体水平"
      hLines={[{ y: PROTECT, label: "保护水平", color: "#2f8a55" }]} vLines={[{ x: arrive, label: "病毒入侵", color: "#cc4130" }, ...vac.map(v => ({ x: v, label: "接种", color: "#6b4ea0" }))]} onPick={x => setPending(Math.round(x))} />
      <Note>抗体水平为示意模型。灰色虚线：没接种时，病毒入侵后 7 天左右抗体才慢慢上来，人已经发病。点击图表可以选择接种日期。</Note></div>
    <aside className="space-y-3">
      <div className="rounded-[10px] bg-raised p-3 text-sm leading-6">疫情预报：第 <b>{arrive}</b> 天病毒会进入身体。抗体要在病毒入侵后 3 天内达到保护水平才不会发病。安排接种（最多 3 次）。</div>
      <Slider label="接种日期" value={pending} min={0} max={arrive} set={setPending} unit=" 天" />
      <div className="flex gap-2"><button type="button" className="btn btn-sm btn-secondary flex-1" disabled={vac.length >= 3 || vac.includes(pending) || ctx.done[2]} onClick={() => setVac(v => [...v, pending].sort((a, b) => a - b))}>在第 {pending} 天接种</button>
        <button type="button" className="btn btn-sm btn-secondary" disabled={!vac.length || ctx.done[2]} onClick={() => setVac([])}>清空</button></div>
      {vac.length > 0 && <div className={`rounded-[10px] p-2 text-sm font-semibold ${safe ? "bg-good/10 text-good" : "bg-danger/10 text-danger"}`}>{safe ? "病毒入侵后抗体迅速增加，没有发病。" : arrive - Math.max(...vac) < MEMORY_DAYS && vac.every(v => arrive - v < MEMORY_DAYS) ? "接种太晚：身体还没来得及产生记忆，病毒就来了。" : "还不够：抗体没能及时达到保护水平。"}</div>}
      {!ctx.done[2] && <button type="button" className="btn btn-sm w-full" disabled={!vac.length} onClick={() => safe ? ctx.complete(2, "接种疫苗后身体留下了“记忆”。同一种病毒再次入侵时，抗体产生得更快、更多，所以不会发病。", { vaccines: vac }) : ctx.miss("这样安排不能及时产生保护。观察曲线：接种后要多久身体才会“记住”这种病毒？")}>确认接种计划</button>}
    </aside>
  </div>;
}
export const immunity = (seed: number): LessonConfig => ({
  phenomenon: { question: "我们每天都会接触大量病菌，为什么大多数时候不会生病？打疫苗又是怎么起作用的？", cards: [
    { caption: "手上沾满细菌，皮肤却把它们挡在了外面", art: <Art bg="#f6ece4"><path d="M100 160 V80 Q100 60 115 60 Q130 60 130 80 V60 Q130 45 145 45 Q160 45 160 60 V70 Q160 55 175 55 Q190 55 190 75 V160Z" fill="#f2c9a8" stroke="#c99a7a" strokeWidth={3} />{[[120, 100], [150, 120], [175, 95], [140, 145]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={5} fill="#6b4ea0" />)}</Art> },
    { caption: "小时候打过麻疹疫苗，长大后就不容易得麻疹", art: <Art bg="#eef3f6"><rect x={110} y={80} width={110} height={20} rx={6} fill="#fff" stroke="#7fa9ba" strokeWidth={3} /><rect x={120} y={84} width={60} height={12} fill="#bfe3f3" /><path d="M220 90 H270" stroke="#7fa9ba" strokeWidth={3} /><path d="M110 90 H80" stroke="#9aa9b5" strokeWidth={6} /></Art> },
  ] },
  guess: { question: "接种疫苗之所以能预防疾病，是因为疫苗", options: ["能直接杀死体内的病毒", "让身体提前产生抗体和记忆", "能增强所有的免疫力"], right: 1, reveal: "疫苗是失活或减毒的病原体，作为抗原刺激身体产生抗体和记忆，只对相应的病原体有效。" },
  tasks: [["三道防线", "给防御方式归类"], ["抗原和抗体", "找出能结合的抗体"], ["安排接种计划", "看抗体曲线"]],
  blanks: [
    { text: ["第一、二道防线人人生来就有，属于", "免疫。"], options: ["非特异性", "特异性"] },
    { text: ["第三道防线出生后才逐渐建立，属于", "免疫。"], options: ["特异性", "非特异性"] },
    { text: ["引起人体产生抗体的物质叫", "。"], options: ["抗原", "抗体"] },
    { text: ["接种疫苗后，体内会产生相应的", "。"], options: ["抗体", "抗原"] },
    { text: ["同种抗原再次侵入时，抗体产生得", "。"], options: ["更快更多", "更慢更少"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["三道防线", "抗原抗体", "接种计划"]} render={i => i === 0
    ? <Sorter items={Object.fromEntries(Object.entries(DEFENSES).map(([k, v]) => [k, v[0]]))} cats={LINES as unknown as Record<string, string>} answer={Object.fromEntries(Object.entries(DEFENSES).map(([k, v]) => [k, String(v[1])]))} done={ctx.done[0]} onMiss={ctx.miss}
      onDone={lines => ctx.complete(0, "皮肤和黏膜是第一道防线；体液中的杀菌物质和吞噬细胞是第二道防线；免疫器官和免疫细胞是第三道防线。", { lines: Object.fromEntries(Object.entries(lines).map(([k, v]) => [k, Number(v)])) })} />
    : i === 1 ? <LockKey ctx={ctx} seed={seed} /> : <Vaccine ctx={ctx} seed={seed} />} />,
});
