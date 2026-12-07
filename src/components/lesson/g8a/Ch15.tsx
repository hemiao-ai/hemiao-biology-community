"use client";
import { useState } from "react";
import { AGES, cuttings, DIRS, EGG_PARTS, eggTargets, EXCHANGE, FROG_STAGES, FROG_TRAITS, goodCutting, graftOk, heightSpeed, HUMAN_EVENTS, INSECTS, insectPair, ORGANS, peakAges, PLANT_WAYS, SCION_R, scion, SCIONS, STAGE_CARDS, STOCK, STOCK_R, WAY_KINDS, type Cutting, type EggPart, type HumanEvent, type Insect, type Organ } from "@/lib/g8a/reproduction";
import { LineChart, Note, Pick, Sequencer, Slider, TaskTabs } from "@/components/bio/kit";
import { Art } from "../LabKit";
import { Sorter, type LessonConfig, type LessonCtx } from "../LessonShell";

/* ---------------- 15.1 人的生殖和发育 ---------------- */
/** 女性生殖系统正面示意图（教材同类简图），各器官可点选 */
function Organs({ onOrgan, marks }: { onOrgan: (o: Organ) => void; marks: Partial<Record<Organ, number>> }) {
  const g = (o: Organ, el: React.ReactNode, lx: number, ly: number) => <g className="cursor-pointer [&:hover]:opacity-80" onClick={() => onOrgan(o)}>{el}
    <text x={lx} y={ly} fontSize={11} textAnchor="middle" fontWeight={700} fill="var(--ink)">{ORGANS[o]}{marks[o] ? ` · ${marks[o]}` : ""}</text></g>;
  return <svg viewBox="0 0 320 220" className="w-full rounded-[12px] bg-[var(--canvas)]" role="img" aria-label="女性生殖系统示意图">
    {g("oviduct", <><path d="M130 62 Q90 40 66 62" fill="none" stroke="#d98a8a" strokeWidth={9} strokeLinecap="round" /><path d="M190 62 Q230 40 254 62" fill="none" stroke="#d98a8a" strokeWidth={9} strokeLinecap="round" /></>, 160, 24)}
    {g("ovary", <><ellipse cx={56} cy={80} rx={18} ry={12} fill="#e8b4c4" stroke="#b8738a" strokeWidth={2} /><ellipse cx={264} cy={80} rx={18} ry={12} fill="#e8b4c4" stroke="#b8738a" strokeWidth={2} /></>, 56, 108)}
    {g("uterus", <path d="M126 58 Q160 50 194 58 Q196 110 172 134 L148 134 Q124 110 126 58Z" fill="#f2b6b6" stroke="#c46a6a" strokeWidth={2} />, 160, 100)}
    {g("vagina", <rect x={148} y={134} width={24} height={56} rx={8} fill="#f6cfcf" stroke="#c46a6a" strokeWidth={2} />, 160, 208)}
  </svg>;
}
function Journey({ ctx }: { ctx: LessonCtx }) {
  const events = Object.keys(HUMAN_EVENTS) as HumanEvent[], [placed, setPlaced] = useState<Partial<Record<HumanEvent, Organ>>>({}), next = events.find(e => !placed[e]);
  const marks: Partial<Record<Organ, number>> = {};
  events.forEach((e, i) => { const o = placed[e]; if (o) marks[o] = i + 1; });
  function click(o: Organ) {
    if (!next || ctx.done[0]) return;
    if (HUMAN_EVENTS[next][1] !== o) return ctx.miss(`“${HUMAN_EVENTS[next][0]}”不在${ORGANS[o]}。`);
    const p = { ...placed, [next]: o }; setPlaced(p);
    if (events.every(e => p[e])) ctx.complete(0, "卵巢产生卵细胞；受精在输卵管；胚泡在子宫内膜着床，胎儿在子宫里发育约 38 周后分娩。", { place: p });
  }
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <Organs onOrgan={click} marks={marks} />
    <ol className="space-y-2">{events.map((e, i) => <li key={e} className={`flex gap-2 rounded-[10px] p-2 text-sm ${placed[e] ? "bg-good/10" : e === next ? "bg-raised ring-2 ring-ink" : "bg-raised opacity-60"}`}><b className="num">{i + 1}</b><span>{HUMAN_EVENTS[e][0]}{placed[e] && <span className="ml-1 text-good">→ {ORGANS[placed[e]!]}</span>}</span></li>)}
      {next && <li className="text-xs text-muted">在示意图上点出第 {events.indexOf(next) + 1} 步发生的器官。</li>}</ol>
  </div>;
}
function Puberty({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const p = peakAges(seed), [g, setG] = useState(10), [b, setB] = useState(10), line = (peak: number, top: number) => AGES.map(a => [a, heightSpeed(a, peak, top)] as [number, number]);
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_260px]">
    <LineChart series={[{ pts: line(p.girl, 8.5), color: "#cc4f7a", label: "女孩" }, { pts: line(p.boy, 9.5), color: "#2a6fc9", label: "男孩" }]} xMin={7} xMax={18} yMax={11} xLabel="年龄/岁" yLabel="身高每年增长/厘米" xTicks={11} vLines={[{ x: g, color: "#cc4f7a" }, { x: b, color: "#2a6fc9" }]} />
    <div className="space-y-3"><Note>这是某地青少年身高增长速度的调查曲线。曲线最高处就是生长突增的高峰。</Note>
      <Slider label="女孩高峰年龄" value={g} min={8} max={17} step={0.5} set={setG} unit=" 岁" disabled={ctx.done[2]} />
      <Slider label="男孩高峰年龄" value={b} min={8} max={17} step={0.5} set={setB} unit=" 岁" disabled={ctx.done[2]} />
      {!ctx.done[2] && <button type="button" className="btn btn-sm" onClick={() => g === p.girl && b === p.boy ? ctx.complete(2, `女孩约 ${p.girl} 岁、男孩约 ${p.boy} 岁身高增长最快。女孩进入青春期一般比男孩早约 2 年。`, { peaks: { girl: g, boy: b } }) : ctx.miss("对照曲线的最高点再读一读。")}>确定</button>}</div>
  </div>;
}
export const human = (seed: number): LessonConfig => ({
  phenomenon: { question: "每个人都是从一个细胞开始的。这个细胞在哪里形成，又是怎样长成一个婴儿的？", cards: [
    { caption: "受精卵只有约 0.1 毫米，比针尖还小", art: <Art bg="#f6ece9"><circle cx={160} cy={90} r={40} fill="#f6dccf" stroke="#c99a8a" strokeWidth={3} /><circle cx={160} cy={90} r={10} fill="#a86a5a" /></Art> },
    { caption: "约 38 周后，一个约 3 千克的婴儿诞生了", art: <Art bg="#eef3f6"><ellipse cx={160} cy={100} rx={60} ry={34} fill="#f2c9a8" /><circle cx={110} cy={86} r={24} fill="#f2c9a8" /></Art> },
  ] },
  guess: { question: "精子和卵细胞结合形成受精卵的部位是", options: ["子宫", "输卵管", "卵巢"], right: 1, reveal: "受精发生在输卵管，受精卵一边分裂一边移向子宫，在子宫内膜着床发育。" },
  tasks: [["从受精卵到出生", "在示意图上点出发生部位"], ["胎盘的物质交换", "判断物质运输方向"], ["青春期生长突增", "读身高增长曲线"]],
  blanks: [
    { text: ["产生卵细胞、分泌雌性激素的器官是", "。"], options: ["卵巢", "子宫"] },
    { text: ["精子和卵细胞在", "内结合形成受精卵。"], options: ["输卵管", "子宫"] },
    { text: ["胎儿在母体的", "内发育。"], options: ["子宫", "卵巢"] },
    { text: ["胎儿通过", "和脐带从母体获得营养物质和氧气。"], options: ["胎盘", "羊水"] },
    { text: ["女孩进入青春期一般比男孩", "。"], options: ["早", "晚"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["生命的旅程", "胎盘交换", "青春期"]} render={i => i === 0 ? <Journey ctx={ctx} />
    : i === 1 ? <div className="space-y-3"><svg viewBox="0 0 360 120" className="mx-auto w-full max-w-[560px] rounded-[12px] bg-[var(--canvas)]"><rect x={10} y={20} width={120} height={80} rx={14} fill="#f2c6c6" /><text x={70} y={64} textAnchor="middle" fontSize={13} fontWeight={700}>母体血液</text><ellipse cx={180} cy={60} rx={40} ry={34} fill="#c86a6a" /><text x={180} y={64} textAnchor="middle" fontSize={12} fill="#fff" fontWeight={700}>胎盘</text><path d="M220 60 Q260 30 290 60" stroke="#b8738a" strokeWidth={6} fill="none" /><text x={255} y={90} fontSize={11} textAnchor="middle" fill="var(--muted)">脐带</text><circle cx={318} cy={60} r={30} fill="#f2c9a8" /><text x={318} y={64} textAnchor="middle" fontSize={12} fontWeight={700}>胎儿</text></svg>
      <Sorter items={Object.fromEntries(Object.entries(EXCHANGE).map(([k, v]) => [k, v[0]]))} cats={DIRS} answer={Object.fromEntries(Object.entries(EXCHANGE).map(([k, v]) => [k, v[1]])) as Record<string, keyof typeof DIRS>} done={ctx.done[1]} onMiss={ctx.miss}
        onDone={flow => ctx.complete(1, "胎儿通过胎盘从母体获得氧气和营养物质，产生的二氧化碳等废物也通过胎盘由母体排出。", { flow })} /></div>
    : <Puberty ctx={ctx} seed={seed} />} />,
});

/* ---------------- 15.2 动物的生殖和发育 ---------------- */
function Cycles({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const pair = insectPair(seed), [done, setDone] = useState<Partial<Record<Insect, string[]>>>({}), [types, setTypes] = useState<Partial<Record<Insect, string>>>({});
  const cards = Object.fromEntries(STAGE_CARDS.map(s => [s, s]));
  function finish(nd: typeof done, nt: typeof types) { if (pair.every(i => nd[i] && nt[i])) ctx.complete(0, "家蚕、菜粉蝶经过卵、幼虫、蛹、成虫四个时期，是完全变态；蝗虫、蟋蟀没有蛹期，是不完全变态。", { cycles: nd, types: nt }); }
  return <div className="grid gap-5 md:grid-cols-2">{pair.map((ins, k) => <div key={ins} className="space-y-3 rounded-[12px] border border-panel-border p-3">
    <div className="font-bold">{INSECTS[ins].name}的一生</div>
    {done[ins] ? <div className="flex flex-wrap items-center gap-1 text-sm">{done[ins]!.map((s, i) => <span key={s} className="flex items-center gap-1"><span className="rounded-full bg-good/15 px-2 py-0.5 font-semibold text-good">{s}</span>{i < done[ins]!.length - 1 && "→"}</span>)}</div>
      : <><Note>按发育顺序点出{INSECTS[ins].name}经历的时期（有的卡片用不上）。</Note><Sequencer seed={seed + k} cards={cards} answer={[...INSECTS[ins].stages]} done={false} onMiss={ctx.miss} hint={n => `${INSECTS[ins].name}的下一个时期是什么？${n === "若虫" ? "它的幼体和成虫很像，只是没有翅或翅短。" : n === "幼虫" ? "从卵里孵出的幼体和成虫差别很大。" : ""}`}
        onDone={o => { const nd = { ...done, [ins]: o }; setDone(nd); finish(nd, types); }} /></>}
    {done[ins] && <Pick q={`${INSECTS[ins].name}的发育属于`} options={{ complete: "完全变态", incomplete: "不完全变态" }} answer={INSECTS[ins].complete ? "complete" : "incomplete"} done={!!types[ins]} onMiss={ctx.miss}
      onRight={v => { const nt = { ...types, [ins]: v }; setTypes(nt); finish(done, nt); }} />}
  </div>)}</div>;
}
function FrogGrow({ ctx }: { ctx: LessonCtx }) {
  const [d, setD] = useState(0), stage = d < 10 ? "受精卵" : d < 30 ? "蝌蚪（外鳃）" : d < 50 ? "蝌蚪长出后肢" : d < 65 ? "长出前肢" : d < 80 ? "尾逐渐缩短，幼蛙" : "成蛙";
  return <div className="space-y-4"><div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <svg viewBox="0 0 240 140" className="w-full rounded-[12px] bg-[#dcefe9]"><rect x={0} y={90} width={240} height={50} fill="#9cc9d8" opacity={0.6} />
      {d < 10 ? [0, 1, 2, 3, 4].map(i => <circle key={i} cx={90 + i * 14} cy={110} r={6} fill="#fff" stroke="#556" />)
        : d < 80 ? <g transform="translate(120 110)"><ellipse rx={18} ry={12} fill="#4a5a3a" /><path d={`M-16 0 Q-40 -8 ${-40 - Math.max(0, 30 - (d - 50))} 0`} stroke="#4a5a3a" strokeWidth={Math.max(1, 8 - Math.max(0, d - 65) / 3)} fill="none" />{d >= 30 && <path d="M6 10 l10 12" stroke="#4a5a3a" strokeWidth={4} />}{d >= 50 && <path d="M10 -6 l12 -6" stroke="#4a5a3a" strokeWidth={3} />}</g>
        : <g transform="translate(120 82)"><ellipse rx={26} ry={16} fill="#5f8f3a" /><circle cx={-10} cy={-14} r={5} fill="#fff" /><circle cx={10} cy={-14} r={5} fill="#fff" /><path d="M-20 10 q-14 12 -26 4 M20 10 q14 12 26 4" stroke="#5f8f3a" strokeWidth={5} fill="none" /></g>}
    </svg>
    <div className="space-y-2"><Slider label="发育进程" value={d} min={0} max={100} set={setD} unit="%" /><div className="text-lg font-black">{stage}</div><Note>拖动滑块观察青蛙的发育：蝌蚪生活在水中，像鱼一样用鳃呼吸；成蛙用肺呼吸、皮肤辅助，能水陆两栖。</Note></div></div>
    <Sorter items={Object.fromEntries(Object.entries(FROG_TRAITS).map(([k, v]) => [k, v[0]]))} cats={FROG_STAGES} answer={Object.fromEntries(Object.entries(FROG_TRAITS).map(([k, v]) => [k, v[1]])) as Record<string, keyof typeof FROG_STAGES>} done={ctx.done[1]} onMiss={ctx.miss}
      onDone={frog => ctx.complete(1, "蝌蚪和成蛙在形态结构和生活习性上差异很大，这种发育叫变态发育。青蛙的生殖和发育都离不开水。", { frog })} /></div>;
}
function Egg({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const targets = eggTargets(seed), [found, setFound] = useState<EggPart[]>(ctx.done[2] ? targets : []), want = targets[found.length], [info, setInfo] = useState<EggPart | null>(null);
  function click(p: EggPart) {
    setInfo(p);
    if (ctx.done[2] || !want) return;
    if (p !== want) return ctx.miss(`这是${EGG_PARTS[p].name}，不是${EGG_PARTS[want].name}。`);
    const f = [...found, p]; setFound(f);
    if (f.length === targets.length) ctx.complete(2, "胚盘里有细胞核，受精后能发育成胚胎；卵黄提供主要营养，卵白提供水分和营养。", { egg: Object.fromEntries(f.map(x => [x, x])) });
  }
  const P = (id: EggPart, el: React.ReactNode) => <g key={id} className="cursor-pointer [&:hover]:opacity-80" data-part={id} onClick={e => { e.stopPropagation(); click(id); }}>{el}</g>;
  return <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <svg viewBox="0 0 300 200" className="w-full rounded-[12px] bg-[var(--canvas)]" role="img" aria-label="鸡卵结构剖面图">
      {P("shell", <ellipse cx={150} cy={100} rx={120} ry={86} fill="#f3e6cf" stroke="#c9a875" strokeWidth={6} />)}
      {P("membrane", <ellipse cx={150} cy={100} rx={113} ry={79} fill="none" stroke="#e6d6b8" strokeWidth={4} />)}
      {P("white", <ellipse cx={150} cy={100} rx={110} ry={76} fill="#fbf8ee" />)}
      {P("air", <path d="M258 70 Q272 100 258 130 Q244 100 258 70Z" fill="#dfe9ee" stroke="#9fb4bd" />)}
      {P("chalaza", <><path d="M74 100 Q96 92 112 100" stroke="#e8e0c8" strokeWidth={5} fill="none" /><path d="M188 100 Q206 108 228 100" stroke="#e8e0c8" strokeWidth={5} fill="none" /></>)}
      {P("yolk", <circle cx={150} cy={100} r={38} fill="#f2b632" />)}
      {P("disc", <ellipse cx={150} cy={66} rx={9} ry={4} fill="#fff6dd" stroke="#c98a12" />)}
    </svg>
    <div className="space-y-3">{want ? <div className="rounded-[10px] bg-raised p-3"><div className="label">在鸡卵剖面图上点出</div><div className="mt-1 text-xl font-black">{EGG_PARTS[want].name}</div><div className="text-xs text-muted">已找到 {found.length}/{targets.length}</div></div> : null}
      {info && <div className="rounded-[10px] border border-panel-border p-3 text-sm"><b>{EGG_PARTS[info].name}</b>：{EGG_PARTS[info].use}</div>}</div>
  </div>;
}
export const metamorph = (seed: number): LessonConfig => ({
  phenomenon: { question: "毛毛虫怎么变成蝴蝶的？小蝌蚪又怎样变成青蛙？", cards: [
    { caption: "一条蚕吐丝把自己包了起来，几天后飞出一只蛾", art: <Art bg="#f3f0e4"><ellipse cx={120} cy={90} rx={50} ry={26} fill="#fff" stroke="#d8cfb4" strokeWidth={3} /><path d="M200 90 q20 -40 40 0 q20 40 40 0" fill="#e9e1cc" stroke="#b8ab88" strokeWidth={2} /></Art> },
    { caption: "池塘里的小蝌蚪甩着尾巴，过一段时间尾巴却不见了", art: <Art bg="#dcefe9"><ellipse cx={110} cy={90} rx={16} ry={11} fill="#3a4a2a" /><path d="M96 90 Q70 80 60 92" stroke="#3a4a2a" strokeWidth={6} fill="none" /><ellipse cx={220} cy={90} rx={28} ry={18} fill="#5f8f3a" /></Art> },
  ] },
  guess: { question: "蝗虫的一生经历", options: ["卵、幼虫、蛹、成虫", "卵、若虫、成虫", "卵、蛹、成虫"], right: 1, reveal: "蝗虫没有蛹期，幼体（若虫）和成虫很像，属于不完全变态。" },
  tasks: [["昆虫的一生", "排列时期并判断变态类型"], ["青蛙的发育", "蝌蚪与成蛙的区别"], ["鸟卵的结构", "在剖面图上找结构"]],
  blanks: [
    { text: ["完全变态发育比不完全变态多了", "期。"], options: ["蛹", "若虫"] },
    { text: ["蝗虫的发育属于", "。"], options: ["不完全变态", "完全变态"] },
    { text: ["青蛙的生殖和发育都离不开", "。"], options: ["水", "空气"] },
    { text: ["鸟卵中将来发育成雏鸟的结构是", "。"], options: ["胚盘", "卵白"] },
    { text: ["胚胎发育所需营养主要来自", "。"], options: ["卵黄", "气室"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["昆虫的一生", "青蛙的发育", "鸟卵结构"]} render={i => i === 0 ? <Cycles ctx={ctx} seed={seed} /> : i === 1 ? <FrogGrow ctx={ctx} /> : <Egg ctx={ctx} seed={seed} />} />,
});

/* ---------------- 15.3 植物的生殖方式 ---------------- */
function Graft({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const [dx, setDx] = useState(0), [tied, setTied] = useState(ctx.done[1]), ok = graftOk(dx), variety = scion(seed);
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="space-y-3"><svg viewBox="-60 -60 120 120" className="mx-auto w-full max-w-[280px] rounded-[12px] bg-[var(--canvas)]" role="img" aria-label="嫁接横切面">
      <circle r={34} fill="#8a6a3a" /><circle r={30} fill="#e7d3a1" /><circle r={STOCK_R} fill="none" stroke="#3f9a3a" strokeWidth={2.5} /><circle r={18} fill="#d8c08a" />
      <g transform={`translate(${dx} 0)`} style={{ transition: "transform .1s" }}><circle r={SCION_R + 4} fill="#9a7a4a" opacity={0.85} /><circle r={SCION_R + 1} fill="#f0e2b8" opacity={0.95} /><circle r={SCION_R} fill="none" stroke="#7cc46a" strokeWidth={2.5} /></g>
      {ok && <circle cx={dx > 0 ? STOCK_R : -STOCK_R} cy={0} r={5} fill="none" stroke="#d49a17" strokeWidth={2} />}
      <text y={46} fontSize={6} textAnchor="middle" fill="var(--muted)">深绿圈：砧木形成层</text><text y={54} fontSize={6} textAnchor="middle" fill="var(--muted)">浅绿圈：接穗形成层</text></svg>
      <Slider label="移动接穗" value={dx} min={-20} max={20} set={v => { setDx(v); setTied(false); }} disabled={ctx.done[1]} />
      {!tied && !ctx.done[1] && <button type="button" className="btn btn-sm" onClick={() => ok ? (setTied(true), ctx.say("形成层紧密接触，细胞分裂把接穗和砧木长在了一起。")) : ctx.miss(dx === 0 ? "接穗放在正中间，它的形成层和砧木的形成层根本没有碰到。" : "两者的形成层还没有贴合。")}>绑扎固定</button>}</div>
    <div className="space-y-3"><div className="rounded-[10px] bg-raised p-3 text-sm leading-6">把 <b>{variety}</b> 的枝条（接穗）嫁接到 <b>{STOCK}</b>（砧木）上。形成层的细胞能分裂，<b>两者形成层紧密结合</b>，接穗才能成活。</div>
      {tied && <Pick<string> q="成活后，这根枝条上结出的果实是" options={Object.fromEntries([...SCIONS.filter(s => s === variety), "海棠果", `${variety}和海棠的杂交品种`].map(s => [s, s]))} answer={variety} done={ctx.done[1]} onMiss={ctx.miss}
        why={{ 海棠果: "砧木只提供水和无机盐，果实性状由接穗决定。" }} onRight={fruit => ctx.complete(1, "嫁接属于无性生殖，结出的果实保持接穗品种的优良性状。", { graft: dx, fruit })} />}</div>
  </div>;
}
function CutArt({ c }: { c: Cutting }) {
  return <svg viewBox="0 0 60 140" className="mx-auto h-36"><rect x={26} y={20} width={8} height={100} fill="#8a6a3a" />
    <path d="M26 20 L34 20" stroke="#5a4a2a" strokeWidth={2} />{c.slant ? <path d="M26 120 L34 128 L34 120Z" fill="#8a6a3a" /> : null}
    {c.node && [50, 85].map(y => <g key={y}><rect x={24} y={y} width={12} height={4} rx={2} fill="#5a4a2a" /><circle cx={38} cy={y} r={2.5} fill="#6aa84f" /></g>)}
    {(c.leaves === "many" ? [24, 40, 62, 78, 98] : [24]).map((y, i) => <ellipse key={y} cx={i % 2 ? 18 : 42} cy={y} rx={10} ry={5} fill="#5f9f4a" transform={`rotate(${i % 2 ? -30 : 30} ${i % 2 ? 18 : 42} ${y})`} />)}</svg>;
}
export const plantrep = (seed: number): LessonConfig => ({
  phenomenon: { question: "果农种苹果，为什么不直接种苹果籽，而要“嫁接”？", cards: [
    { caption: "用红富士苹果的种子种出的树，结的果子又小又酸", art: <Art bg="#eef4e6"><circle cx={110} cy={90} r={18} fill="#c8a24a" /><circle cx={220} cy={90} r={34} fill="#d9363e" /></Art> },
    { caption: "剪一段葡萄枝条插在土里，竟然长成了一棵新植株", art: <Art bg="#f2ecdf"><rect x={150} y={40} width={10} height={100} fill="#8a6a3a" /><rect x={60} y={130} width={200} height={30} fill="#9a7a4a" /></Art> },
  ] },
  guess: { question: "把苹果枝条嫁接到海棠上，结出的果实是", options: ["苹果", "海棠果", "苹果和海棠的杂交果"], right: 0, reveal: "嫁接属于无性生殖，果实性状由接穗决定，所以结出的仍是苹果。" },
  tasks: [["有性生殖与无性生殖", "给繁殖方式分类"], ["嫁接", "让形成层贴合"], ["扦插", "挑选合格的枝条"]],
  blanks: [
    { text: ["经过", "结合的生殖方式叫有性生殖。"], options: ["两性生殖细胞", "细胞分裂"] },
    { text: ["扦插、嫁接、组织培养都属于", "生殖。"], options: ["无性", "有性"] },
    { text: ["嫁接成活的关键是接穗和砧木的", "紧密结合。"], options: ["形成层", "树皮"] },
    { text: ["嫁接后结出的果实保持", "的性状。"], options: ["接穗", "砧木"] },
    { text: ["扦插的枝条要带有", "，下端削成斜面。"], options: ["节", "花"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["生殖方式", "嫁接", "扦插"]} render={i => i === 0
    ? <Sorter items={Object.fromEntries(Object.entries(PLANT_WAYS).map(([k, v]) => [k, v[0]]))} cats={WAY_KINDS} answer={Object.fromEntries(Object.entries(PLANT_WAYS).map(([k, v]) => [k, v[1]])) as Record<string, keyof typeof WAY_KINDS>} done={ctx.done[0]} onMiss={ctx.miss}
      onDone={ways => ctx.complete(0, "种子中的胚由受精卵发育而来，是有性生殖；不经过两性生殖细胞结合、由母体直接产生新个体的是无性生殖。", { ways })} />
    : i === 1 ? <Graft ctx={ctx} seed={seed} />
    : <div className="space-y-3"><div className="text-sm font-bold">要扦插繁殖月季，哪一根枝条处理得最好？</div>
      <div className="grid grid-cols-4 gap-3">{cuttings(seed).map((c, k) => <button key={k} type="button" disabled={ctx.done[2]} onClick={() => goodCutting(c) ? ctx.complete(2, "插条要带节（节上有芽，能生根发芽），下端斜切增大吸水面积，上端平切，只保留少量叶片减少水分散失。", { cutting: k })
        : ctx.miss(!c.node ? "这根枝条没有节，节上的芽才能长出新的根和枝叶。" : !c.slant ? "下端平切吸水面积小，应削成斜面。" : "叶片太多，蒸腾作用散失水分过多，插条容易枯死。")} className="rounded-[12px] border border-panel-border bg-panel-solid p-2 hover:border-ink/40"><CutArt c={c} /><div className="label text-center">{"甲乙丙丁"[k]}</div></button>)}</div></div>} />,
});
