"use client";
/** 必修 1 第 3~4 章：细胞的基本结构、细胞的物质输入和输出 */
import { useState } from "react";
import { LineChart, MultiPick, Note, NumAnswer, Pick, Sequencer, Slider, TaskTabs } from "@/components/bio/kit";
import {
  ACETAB, curveKind, DIFFUSION_ITEMS, DIFFUSION_KINDS, graftTask, MEMBRANE_HISTORY, MEMBRANE_ORDER, mixing, NO_MEMBRANE, NUCLEUS_JOBS, NUCLEUS_PARTS, ORGANELLE_JOBS, ORGANELLES,
  OSMO, osmoTask, PULSE, rateCurve, redCellArea, SECRETION, SECRETION_ORDER, SOLUTIONS, TRANSPORT, TRANSPORT_ITEMS, type Acetab,
} from "@/lib/hs/b1/data";
import { Art } from "../../LabKit";
import type { LessonConfig, LessonCtx } from "../../LessonShell";
import { Brief, TableSorter, Two } from "../kit";

/* ---------------- 3.1 细胞膜的结构和功能 ---------------- */
function Fusion({ ctx }: { ctx: LessonCtx }) {
  const [temp, setTemp] = useState(37), pts = (t: number) => Array.from({ length: 9 }, (_, k) => [k * 5, mixing(t, k * 5)] as [number, number]);
  const [tried, setTried] = useState<number[]>([]);
  return <Two left={<><LineChart series={[...new Set([...tried, temp])].map((t, k) => ({ pts: pts(t), color: ["var(--accent)", "var(--accent-2)", "var(--accent-3)", "#5b8def"][k % 4], label: `${t} ℃` }))} xMax={40} yMax={100} xLabel="融合后时间（分钟）" yLabel="荧光均匀分布的细胞（%，示意）" />
    <Note>小鼠细胞膜蛋白标绿色荧光，人细胞膜蛋白标红色荧光，两细胞融合后观察荧光的分布。</Note></>}
    right={<><Slider label="培养温度" value={temp} min={5} max={37} step={1} set={setTemp} unit=" ℃" />
      <button type="button" className="btn btn-sm btn-secondary" onClick={() => setTried(t => (t.includes(temp) ? t : [...t, temp].slice(-4)))}>记录这条曲线</button>
      {tried.length >= 2 ? <Pick q="比较不同温度下的曲线，可以得出" options={{ flow: "细胞膜具有流动性，温度会影响流动的快慢", fixed: "膜蛋白固定不动", random: "荧光分布与温度无关" }} answer="flow" done={ctx.done[2]} onMiss={ctx.miss}
        onRight={fusion => ctx.complete(2, "构成膜的磷脂分子和大多数蛋白质分子可以运动，细胞膜具有流动性。", { fusion })} /> : <Note>至少记录两个温度的曲线再比较。</Note>}</>} />;
}
export const h1membrane = (seed: number): LessonConfig => {
  const area = redCellArea(seed);
  return {
    phenomenon: { question: "细胞膜薄到在光学显微镜下都看不清，科学家是怎样推测出它的结构的？", cards: [
      { caption: "流动镶嵌模型：磷脂双分子层中镶嵌着蛋白质", art: <Art bg="#eef4f8">{Array.from({ length: 14 }, (_, i) => <g key={i}><circle cx={20 + i * 21} cy={70} r={7} fill="#c9a24a" /><circle cx={20 + i * 21} cy={110} r={7} fill="#c9a24a" /></g>)}<ellipse cx={120} cy={90} rx={14} ry={34} fill="#6b4ea0" /><ellipse cx={220} cy={90} rx={14} ry={26} fill="#6b4ea0" /></Art> },
      { caption: "人鼠细胞融合实验", art: <Art bg="#f4f0f6"><circle cx={130} cy={90} r={46} fill="#e6f4e6" stroke="#3f7d3a" strokeWidth={3} /><circle cx={190} cy={90} r={46} fill="#f6e6e6" stroke="#cc4130" strokeWidth={3} /></Art> },
    ] },
    guess: { question: "把红细胞的脂质铺成单分子层，面积约是红细胞表面积的", options: ["1 倍", "2 倍", "4 倍"], right: 1, reveal: "单分子层面积是表面积的 2 倍，说明细胞膜中的脂质排列为连续的两层。" },
    tasks: [["探索历程", "从现象到模型"], ["推算", "脂质双层"], ["融合实验", "膜的流动性"]],
    blanks: [
      { text: ["细胞膜的基本支架是", "。"], options: ["磷脂双分子层", "蛋白质"] },
      { text: ["", "分子镶在、嵌入或贯穿于磷脂双分子层中。"], options: ["蛋白质", "糖类"] },
      { text: ["细胞膜的结构特点是具有", "。"], options: ["流动性", "全透性"] },
      { text: ["细胞膜的功能特点是", "。"], options: ["选择透过性", "流动性"] },
      { text: ["细胞膜外表面的糖类分子叫", "。"], options: ["糖被", "糖原"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["探索历程", "推算", "融合实验"]} render={i => i === 0
      ? <div className="space-y-3"><Brief>按照科学家认识细胞膜的先后顺序排列。</Brief>
        <Sequencer cards={MEMBRANE_HISTORY} answer={MEMBRANE_ORDER} seed={seed} done={ctx.done[0]} onMiss={ctx.miss}
          onDone={history => ctx.complete(0, "从现象推测成分，再到结构模型，科学家不断用新证据修正假说。", { history })} /></div>
      : i === 1 ? <NumAnswer label={`从一批红细胞中提取脂质，在空气—水界面上铺成单分子层，测得面积相当于每个细胞 ${area * 2} μm²。每个红细胞的表面积约是多少？`} unit="μm²" answer={area} done={ctx.done[1]} onMiss={ctx.miss}
        hint="脂质在细胞膜中排成两层，铺开成单层后面积加倍。" onRight={a => ctx.complete(1, "脂质铺成单层的面积是表面积的 2 倍，所以细胞膜的脂质是两层。", { area: a })} />
      : <Fusion ctx={ctx} />} />,
  };
};

/* ---------------- 3.2 细胞器之间的分工合作 ---------------- */
export const h1organelle = (seed: number): LessonConfig => ({
  phenomenon: { question: "胰腺腺泡细胞每天分泌大量消化酶。一个酶分子从“出生”到被分泌出去，要经过哪些地方？", cards: [
    { caption: "细胞里的“工厂”分工明确", art: <Art bg="#f4f0e6"><ellipse cx={160} cy={90} rx={140} ry={78} fill="#fdf8ec" stroke="#8a6a3a" strokeWidth={3} /><circle cx={110} cy={90} r={26} fill="#d8c8f0" /><ellipse cx={220} cy={70} rx={30} ry={12} fill="#f2a28e" /><path d="M200 120 q20 -10 40 0 q20 10 40 0" stroke="#3f7d3a" strokeWidth={6} fill="none" /></Art> },
    { caption: "用 ³H 标记的亮氨酸追踪", art: <Art bg="#eef0f6">{[50, 110, 170, 230, 280].map((x, k) => <circle key={x} cx={x} cy={90} r={14} fill="#cc4130" opacity={0.25 + k * 0.15} />)}</Art> },
  ] },
  guess: { question: "分泌蛋白最先在哪里合成？", options: ["核糖体", "高尔基体", "细胞膜"], right: 0, reveal: "分泌蛋白在附着于内质网的核糖体上合成，再经内质网、高尔基体加工，由囊泡运到细胞膜分泌出去。" },
  tasks: [["细胞器分工", "功能"], ["分泌蛋白", "合成与运输"], ["膜结构", "无膜的细胞器"]],
  blanks: [
    { text: ["分泌蛋白在", "上合成，"], options: ["核糖体", "高尔基体"] },
    { text: ["先进入", "加工，"], options: ["内质网", "溶酶体"] },
    { text: ["再由囊泡运到", "进一步修饰加工。"], options: ["高尔基体", "线粒体"] },
    { text: ["整个过程需要", "提供能量。"], options: ["线粒体", "叶绿体"] },
    { text: ["细胞器膜、细胞膜和核膜等结构共同构成细胞的", "。"], options: ["生物膜系统", "细胞骨架"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["分工", "分泌蛋白", "无膜细胞器"]} render={i => i === 0
    ? <TableSorter table={ORGANELLE_JOBS} cats={ORGANELLES} done={ctx.done[0]} onMiss={ctx.miss} onDone={jobs => ctx.complete(0, "各种细胞器分工合作，共同完成细胞的生命活动。", { jobs })} />
    : i === 1 ? <Two left={<><LineChart series={Object.entries(PULSE).map(([k, t], j) => ({ pts: [[0, 0], [Math.max(0, t - 2), 0], [t, 80 - j * 8], [t + 12, 10]] as [number, number][], color: ["#cc4130", "#c9a24a", "var(--accent)", "var(--accent-2)", "#5b8def"][j], label: { ribo: "核糖体", er: "内质网", golgi: "高尔基体", vesicle: "囊泡", out: "细胞外" }[k as keyof typeof PULSE] }))}
        xMax={130} yMax={90} xLabel="注射后时间（分钟）" yLabel="放射性（相对值，示意）" /><Note>放射性依次出现的位置就是分泌蛋白经过的路线。</Note></>}
      right={<Sequencer cards={SECRETION} answer={SECRETION_ORDER} seed={seed} done={ctx.done[1]} onMiss={ctx.miss}
        onDone={path => ctx.complete(1, "核糖体 → 内质网 → 囊泡 → 高尔基体 → 囊泡 → 细胞膜，线粒体全程供能。", { path })} />} />
    : <MultiPick q="下列细胞器中，没有膜结构的是（选出全部）" options={NO_MEMBRANE} answer={["ribo", "centro"]} done={ctx.done[2]} onMiss={ctx.miss}
      onRight={nomem => ctx.complete(2, "核糖体、中心体没有膜；线粒体、叶绿体是双层膜，内质网、高尔基体、溶酶体、液泡是单层膜。", { nomem })} />} />,
});

/* ---------------- 3.3 细胞核的结构和功能 ---------------- */
function Graft({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = graftTask(seed), [grown, setGrown] = useState(false);
  const cap = (k: Acetab, x: number, y: number) => k === "med" ? <path d={`M${x - 30} ${y} Q${x} ${y - 30} ${x + 30} ${y}Z`} fill="#6aa84f" /> : <g>{Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={x - 27 + i * 9} cy={y - 8} rx={5} ry={12} fill="#9bd27a" />)}</g>;
  return <Two left={<svg viewBox="0 0 200 180" className="w-full max-w-xs"><rect x={96} y={50} width={8} height={100} fill="#8ac46a" /><ellipse cx={100} cy={156} rx={22} ry={10} fill="#5a7a3a" /><circle cx={100} cy={156} r={5} fill="#6b4ea0" />
    {grown && cap(t.root, 100, 50)}<text x={150} y={110} fontSize={10}>柄：{ACETAB[t.stalk].slice(0, 5)}</text><text x={130} y={175} fontSize={10}>假根（含细胞核）</text></svg>}
    right={<><Brief>把{ACETAB[t.stalk]}的柄，嫁接到{ACETAB[t.root]}带细胞核的假根上。一段时间后会长出什么样的伞帽？</Brief>
      <Pick q="新长出的伞帽" options={{ med: "伞形帽", cren: "菊花形帽" }} answer={t.root} done={ctx.done[0]} onMiss={ctx.miss}
        onRight={cap => { setGrown(true); ctx.complete(0, "伞帽的形状由假根中的细胞核决定。", { cap }); }} /></>} />;
}
export const h1nucleus = (seed: number): LessonConfig => ({
  phenomenon: { question: "把黑色美西螈的细胞核移入白色美西螈的去核卵细胞，长出来的美西螈是什么颜色？", cards: [
    { caption: "美西螈核移植实验", art: <Art bg="#eef4f2"><ellipse cx={90} cy={90} rx={50} ry={22} fill="#333" /><ellipse cx={230} cy={90} rx={50} ry={22} fill="#f4f0ea" stroke="#999" /></Art> },
    { caption: "伞藻：一个细胞，分成伞帽、柄和假根", art: <Art bg="#e8f4ec"><rect x={156} y={50} width={8} height={100} fill="#8ac46a" /><path d="M120 52 Q160 20 200 52Z" fill="#6aa84f" /><ellipse cx={160} cy={156} rx={24} ry={10} fill="#5a7a3a" /></Art> },
  ] },
  guess: { question: "生物的性状主要由哪部分控制？", options: ["细胞核", "细胞质", "细胞膜"], right: 0, reveal: "细胞核是遗传信息库，控制着细胞的代谢和遗传。" },
  tasks: [["伞藻嫁接", "伞帽由谁决定"], ["细胞核结构", "各部分功能"], ["细胞核的功能", "归纳"]],
  blanks: [
    { text: ["伞藻伞帽的形状由", "决定。"], options: ["细胞核", "柄"] },
    { text: ["", "实现核质之间的物质交换和信息交流。"], options: ["核孔", "核仁"] },
    { text: ["", "主要由 DNA 和蛋白质组成。"], options: ["染色质", "核膜"] },
    { text: ["细胞核是", "，"], options: ["遗传信息库", "能量转换站"] },
    { text: ["是细胞代谢和遗传的", "。"], options: ["控制中心", "主要场所"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["伞藻嫁接", "核的结构", "核的功能"]} render={i => i === 0 ? <Graft ctx={ctx} seed={seed} />
    : i === 1 ? <TableSorter table={NUCLEUS_JOBS} cats={NUCLEUS_PARTS} done={ctx.done[1]} onMiss={ctx.miss} onDone={parts => ctx.complete(1, "核膜、核孔、染色质、核仁各有分工。", { parts })} />
    : <Pick q="综合这些实验，细胞核的功能是" options={{ control: "遗传信息库，细胞代谢和遗传的控制中心", energy: "细胞的能量供应站", make: "合成蛋白质的场所" }} answer="control" done={ctx.done[2]} onMiss={ctx.miss}
      onRight={center => ctx.complete(2, "细胞核控制着细胞的代谢和遗传，但细胞核与细胞质相互依存，缺一不可。", { center })} />} />,
});

/* ---------------- 4.1 被动运输 ---------------- */
function Plasmolysis({ ctx }: { ctx: LessonCtx }) {
  const [log, setLog] = useState<("sucrose" | "water")[]>([]), last = log.at(-1), shrunk = last === "sucrose";
  return <Two left={<svg viewBox="0 0 200 160" className="w-full max-w-xs"><rect x={30} y={20} width={140} height={120} rx={10} fill="none" stroke="#3f7d3a" strokeWidth={5} />
    <rect x={shrunk ? 62 : 38} y={shrunk ? 46 : 28} width={shrunk ? 76 : 124} height={shrunk ? 68 : 104} rx={shrunk ? 30 : 8} fill="#c8a0d8" opacity={0.85} />
    <text x={100} y={154} fontSize={10} textAnchor="middle">紫色洋葱鳞片叶外表皮细胞</text></svg>}
    right={<><Brief>{!log.length ? "先让细胞发生质壁分离。" : shrunk ? "原生质层与细胞壁分开了。再让它复原。" : "细胞复原了。"}</Brief>
      <div className="flex flex-wrap gap-2">{(Object.keys(SOLUTIONS) as ("sucrose" | "water")[]).map(k => <button key={k} type="button" className="btn btn-sm btn-secondary" disabled={ctx.done[1]}
        onClick={() => {
          const next = [...log, k].slice(-2) as ("sucrose" | "water")[]; setLog(next);
          if (next.length === 2 && next[0] === "sucrose" && next[1] === "water") ctx.complete(1, "外界溶液浓度大于细胞液浓度时细胞失水，小于时吸水。", { plasmolysis: next });
          else if (!log.length && k === "water") ctx.miss("清水的浓度比细胞液低，细胞吸水，不会发生质壁分离。");
        }}>在盖玻片一侧滴{SOLUTIONS[k]}</button>)}</div>
      <Note>在另一侧用吸水纸吸引，重复几次。</Note></>} />;
}
export const h1passive = (seed: number): LessonConfig => {
  const o = osmoTask(seed);
  return {
    phenomenon: { question: "腌黄瓜时撒上盐，黄瓜会变软、渗出很多水。水为什么会从细胞里跑出来？", cards: [
      { caption: "撒盐后渗出水的黄瓜", art: <Art bg="#eef4e6"><ellipse cx={160} cy={90} rx={110} ry={30} fill="#6aa84f" />{[90, 150, 210].map(x => <circle key={x} cx={x} cy={128} r={5} fill="#9fd6f2" />)}</Art> },
      { caption: "渗透装置：漏斗口封着半透膜", art: <Art bg="#e4f0f6"><rect x={70} y={90} width={180} height={70} fill="#cfe8f2" /><path d="M130 30 L130 100 L190 100 L190 30" fill="none" stroke="#555" strokeWidth={3} /><rect x={132} y={60} width={56} height={40} fill="#e8d8f0" /></Art> },
    ] },
    guess: { question: "水分子通过半透膜时，总体上是从", options: ["低浓度溶液一侧向高浓度溶液一侧", "高浓度溶液一侧向低浓度溶液一侧", "两侧都不移动"], right: 0, reveal: "水分子总体上从溶液浓度低（水分子多）的一侧扩散到浓度高的一侧。" },
    tasks: [["渗透作用", "液面怎样变"], ["质壁分离", "与复原"], ["扩散方式", "自由与协助"]],
    blanks: [
      { text: ["渗透作用的条件是具有", "，"], options: ["半透膜", "细胞壁"] },
      { text: ["而且膜两侧溶液具有", "。"], options: ["浓度差", "温度差"] },
      { text: ["植物细胞的", "相当于一层半透膜。"], options: ["原生质层", "细胞壁"] },
      { text: ["外界溶液浓度", "细胞液浓度时，细胞失水。"], options: ["大于", "小于"] },
      { text: ["协助扩散需要", "的协助。"], options: ["转运蛋白", "能量"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["渗透装置", "质壁分离", "扩散"]} render={i => i === 0
      ? <Two left={<svg viewBox="0 0 200 170" className="w-full max-w-xs"><rect x={30} y={90} width={140} height={70} fill="#cfe8f2" /><path d="M80 20 L80 110 L120 110 L120 20" fill="none" stroke="#555" strokeWidth={3} />
          <rect x={82} y={70} width={36} height={40} fill="#e8d8f0" /><path d="M80 110 h40" stroke="#c9a24a" strokeWidth={3} strokeDasharray="4 3" />
          <text x={100} y={64} fontSize={9} textAnchor="middle">蔗糖 {o.inside}%</text><text x={150} y={150} fontSize={9} textAnchor="middle">{o.outside ? `蔗糖 ${o.outside}%` : "清水"}</text></svg>}
        right={<Pick q={`漏斗内是质量分数 ${o.inside}% 的蔗糖溶液，烧杯中是${o.outside ? `质量分数 ${o.outside}% 的蔗糖溶液` : "清水"}，蔗糖不能透过半透膜。一段时间后漏斗液面会`} options={OSMO} answer={o.answer} done={ctx.done[0]} onMiss={ctx.miss}
          onRight={level => ctx.complete(0, level === "rise" ? "漏斗内浓度高，水分子进入漏斗多于出来的，液面上升。" : "烧杯中浓度更高，水分子从漏斗里出来，液面下降。", { level })} />} />
      : i === 1 ? <Plasmolysis ctx={ctx} />
      : <TableSorter table={DIFFUSION_ITEMS} cats={DIFFUSION_KINDS} done={ctx.done[2]} onMiss={ctx.miss} onDone={diffusion => ctx.complete(2, "气体和脂溶性小分子自由扩散；葡萄糖进红细胞、水经通道蛋白属于协助扩散。", { diffusion })} />} />,
  };
};

/* ---------------- 4.2 主动运输与胞吞、胞吐 ---------------- */
export const h1active = (seed: number): LessonConfig => {
  const kind = curveKind(seed);
  return {
    phenomenon: { question: "轮藻细胞里 K⁺ 的浓度比周围的水高出几十倍，它还在继续吸收 K⁺。这靠的是什么？", cards: [
      { caption: "轮藻细胞内外 K⁺ 浓度差", art: <Art bg="#e4f0f6"><rect x={100} y={40} width={120} height={100} rx={20} fill="#c8e8c0" stroke="#3f7d3a" strokeWidth={3} />{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={115 + (i % 4) * 30} cy={58 + Math.floor(i / 4) * 22} r={5} fill="#6b4ea0" />)}<circle cx={50} cy={90} r={5} fill="#6b4ea0" /></Art> },
      { caption: "变形虫用伪足包住食物", art: <Art bg="#f4f0e6"><path d="M80 90 q40 -70 100 -20 q60 30 20 70 q-60 40 -120 -50z" fill="#d8e8c8" stroke="#6a8a4a" strokeWidth={2} /><circle cx={190} cy={100} r={12} fill="#c98a3a" /></Art> },
    ] },
    guess: { question: "物质逆浓度梯度进入细胞，需要", options: ["载体蛋白和能量", "只要通道蛋白", "什么都不需要"], right: 0, reveal: "主动运输逆浓度梯度进行，需要载体蛋白协助，消耗细胞化学反应释放的能量。" },
    tasks: [["读曲线", "运输速率与 O₂"], ["运输方式", "归类"], ["抑制剂", "推理"]],
    blanks: [
      { text: ["主动运输可以", "运输物质，"], options: ["逆浓度梯度", "只顺浓度梯度"] },
      { text: ["需要", "的协助，"], options: ["载体蛋白", "通道蛋白"] },
      { text: ["还要消耗", "。"], options: ["能量", "水"] },
      { text: ["胞吞、胞吐依赖细胞膜的", "。"], options: ["流动性", "全透性"] },
      { text: ["胰岛素等大分子通过", "排出细胞。"], options: ["胞吐", "自由扩散"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["读曲线", "归类", "抑制剂"]} render={i => i === 0
      ? <Two left={<LineChart series={[{ pts: Array.from({ length: 11 }, (_, k) => [k, rateCurve(kind, k)] as [number, number]), color: "var(--accent)", label: "运输速率" }]} xMax={10} yMax={60} xLabel="O₂ 浓度（相对值）" yLabel="运输速率（示意）" />}
        right={<Pick q="这条曲线最可能表示哪种运输方式？" options={{ simple: "自由扩散", active: "主动运输" }} answer={kind} done={ctx.done[0]} onMiss={ctx.miss}
          onRight={curve => ctx.complete(0, curve === "active" ? "O₂ 增加时细胞呼吸增强、供能增多，主动运输加快；后来受载体蛋白数量限制而不再增加。" : "自由扩散不消耗细胞的能量，所以与 O₂ 浓度无关。", { curve })} />} />
      : i === 1 ? <TableSorter table={TRANSPORT_ITEMS} cats={TRANSPORT} done={ctx.done[1]} onMiss={ctx.miss} onDone={transport => ctx.complete(1, "小分子和离子主要靠跨膜运输，大分子和颗粒靠胞吞、胞吐。", { transport })} />
      : <Pick q="给细胞加入呼吸抑制剂后，下列哪种运输明显减慢？" options={{ active: "主动运输", simple: "自由扩散", facilitated: "协助扩散" }} answer="active" done={ctx.done[2]} onMiss={ctx.miss}
        onRight={inhibitor => ctx.complete(2, "呼吸作用被抑制，ATP 供应减少，只有消耗能量的主动运输（以及胞吞、胞吐）受影响。", { inhibitor })} />} />,
  };
};
