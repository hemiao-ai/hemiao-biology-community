"use client";
/** 选择性必修 1 第 3~4 章：体液调节、免疫调节 */
import { useState } from "react";
import { LineChart, MultiPick, Note, NumAnswer, Pick, Sequencer, TaskTabs } from "@/components/bio/kit";
import {
  ALLERGY, ALLERGY_ORDER, AXIS_CASES, AXIS_HORMONES, axisOf, CASCADE, CASCADE_ORDER, CELL_DESC, cellOf, COMPARE_ITEMS, COMPARE_KINDS, DISORDER_ITEMS, DISORDER_KINDS, donorTask,
  FUNC_CASES, funcOf, GLAND_ITEMS, GLAND_KINDS, glucoseTask, hivAt, HUMORAL, HUMORAL_ORDER, IMMUNE_CELLS, IMMUNE_FUNCS, IMMUNE_KINDS, IMMUNE_PARTS, LINE_ITEMS, LINE_KINDS,
  MARKS, METHOD_ITEMS, METHOD_KINDS, secondTask, SECRETIN_CASES, secretinPair, SECRETION_RESULTS, tcellAt, tcellMark, THERMO_ANSWER, THERMO_RESP, thermoEnv, UPDOWN,
  USE_ITEMS, USE_KINDS, WATER_CASES, WATER_VARS, waterOf, type ThermoResp, type UpDown,
} from "@/lib/hs/e1/data";
import { Art } from "../../LabKit";
import type { LessonConfig, LessonCtx } from "../../LessonShell";
import { Brief, TableSorter, Two } from "../kit";

const TWO_MARKS = { 甲: "曲线甲", 乙: "曲线乙" } as const;

/** 几个量各自升高还是降低 */
function UpDownRows({ labels, answer, done, onMiss, onRight }: { labels: readonly string[]; answer: readonly UpDown[]; done: boolean; onMiss: (t: string) => void; onRight: (v: UpDown[]) => void }) {
  const [sel, setSel] = useState<(UpDown | null)[]>(done ? [...answer] : labels.map(() => null));
  return <div className="space-y-2">{labels.map((l, i) => <div key={l} className="flex flex-wrap items-center gap-2 rounded-[10px] bg-raised px-3 py-2 text-sm"><span className="min-w-0 flex-1 font-semibold">{l}</span>
    {(Object.keys(UPDOWN) as UpDown[]).map(k => <button key={k} type="button" className="choice" disabled={done} aria-pressed={sel[i] === k} onClick={() => setSel(s => s.map((x, j) => (j === i ? k : x)))}>{UPDOWN[k]}</button>)}</div>)}
    {!done && <button type="button" className="btn btn-sm" disabled={sel.some(x => !x)} onClick={() => {
      if (sel.every((x, i) => x === answer[i])) onRight(sel as UpDown[]); else onMiss("有的变化判断错了，沿着调节的链条再推一推。");
    }}>检查</button>}</div>;
}

/* ---------------- 3.1 激素与内分泌系统 ---------------- */
function Secretin({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const pair = secretinPair(seed), [got, setGot] = useState<string[]>([]), k = Math.min(got.length, 1);
  return <div className="space-y-3"><Brief>沃泰默认为胰液分泌是神经调节；斯他林和贝利斯怀疑小肠黏膜在盐酸刺激下产生了某种化学物质。预测下面实验的结果（第 {k + 1}/2 个）。</Brief>
    <Pick key={pair[k]} q={SECRETIN_CASES[pair[k]][0]} options={SECRETION_RESULTS} answer={SECRETIN_CASES[pair[k]][1]} done={ctx.done[0]} onMiss={ctx.miss}
      onRight={v => { const next = [...got, v]; if (next.length === 2) ctx.complete(0, "小肠黏膜在盐酸刺激下分泌促胰液素，经血液运输到胰腺，促进胰液分泌——这是人们发现的第一种激素。", { secretin: next }); else setGot(next); }} /></div>;
}
export const e1hormone = (seed: number): LessonConfig => ({
  phenomenon: { question: "切断了通向小肠的神经，稀盐酸进入小肠后胰腺还是分泌胰液。是什么在传递信息？", cards: [
    { caption: "斯他林和贝利斯的实验", art: <Art bg="#f6ecec"><rect x={40} y={60} width={120} height={50} rx={24} fill="#f2c8b8" stroke="#a0505a" strokeWidth={2} /><path d="M170 85 h60" stroke="#cc4130" strokeWidth={4} /><path d="M232 85 l-10 -8 v16z" fill="#cc4130" /><ellipse cx={270} cy={85} rx={30} ry={20} fill="#f2e2b8" stroke="#a88a4a" strokeWidth={2} /></Art> },
    { caption: "人体主要的内分泌腺", art: <Art bg="#eef4f8"><ellipse cx={160} cy={36} rx={22} ry={16} fill="#e8c8d8" />{([[160, 64], [160, 96], [130, 126], [190, 126], [160, 156]] as [number, number][]).map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={9} fill="#c9a24a" />)}</Art> },
  ] },
  guess: { question: "把小肠黏膜与稀盐酸研磨后的提取液注入狗的静脉，胰腺会", options: ["分泌胰液", "不分泌胰液", "萎缩"], right: 0, reveal: "提取液中含有促胰液素，经血液运输到胰腺，促进胰液分泌。" },
  tasks: [["促胰液素", "预测实验结果"], ["内分泌腺", "激素的来源"], ["研究方法", "加法与减法原理"]],
  blanks: [
    { text: ["人们发现的第一种激素是", "。"], options: ["促胰液素", "胰岛素"] },
    { text: ["激素通过", "进行运输。"], options: ["体液", "导管"] },
    { text: ["促胰液素作用于", "，促进胰液的分泌。"], options: ["胰腺", "小肠"] },
    { text: ["摘除公鸡的睾丸，利用了", "。"], options: ["减法原理", "加法原理"] },
    { text: ["激素是由", "或内分泌细胞分泌的化学物质。"], options: ["内分泌腺", "外分泌腺"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["促胰液素", "内分泌腺", "研究方法"]} render={i => i === 0 ? <Secretin ctx={ctx} seed={seed} />
    : i === 1 ? <TableSorter table={GLAND_ITEMS} cats={GLAND_KINDS} done={ctx.done[1]} onMiss={ctx.miss} onDone={glands => ctx.complete(1, "抗利尿激素由下丘脑合成、垂体释放；胰岛 A 细胞分泌胰高血糖素，B 细胞分泌胰岛素。", { glands })} />
    : <TableSorter table={METHOD_ITEMS} cats={METHOD_KINDS} done={ctx.done[2]} onMiss={ctx.miss} onDone={method => ctx.complete(2, "摘除后观察缺少激素的症状，再补充激素看症状能否恢复，就能证明这种激素的作用。", { method })} />} />,
});

/* ---------------- 3.2 激素调节的过程 ---------------- */
function Glucose({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const g = glucoseTask(seed), ts = Array.from({ length: 13 }, (_, k) => k * 15), [peak, setPeak] = useState<number | null>(null);
  const ins = g.insulinMark === "甲", h = (f: (t: number) => number) => ts.map(t => [t, f(t)] as [number, number]);
  return <Two left={<><LineChart series={[{ pts: h(g.glu), color: "var(--danger)", label: "血糖" }]} xMax={180} yMax={10} xLabel="进食后时间（分钟）" yLabel="血糖（mmol/L，示意）" height={170} xTicks={6} yTicks={5} />
    <LineChart series={[{ pts: h(ins ? g.insulin : g.glucagon), color: "var(--accent)", label: "甲" }, { pts: h(ins ? g.glucagon : g.insulin), color: "var(--accent-2)", label: "乙" }]} xMax={180} yMax={100} xLabel="进食后时间（分钟）" yLabel="激素相对含量（示意）" height={170} xTicks={6} /></>}
    right={peak === null && !ctx.done[0] ? <NumAnswer label="进食后血糖的最高值约是多少 mmol/L？" unit="mmol/L" answer={g.peak} done={false} onMiss={ctx.miss} hint="看上面那张图曲线的最高点。" onRight={setPeak} />
      : <Pick q="下面那张图中，哪条曲线表示胰岛素？" options={TWO_MARKS} answer={g.insulinMark} done={ctx.done[0]} onMiss={ctx.miss}
        onRight={insulin => ctx.complete(0, "血糖升高时胰岛素分泌增加、胰高血糖素分泌减少，血糖逐渐回落到正常范围（3.9～6.1 mmol/L）。", { peak, insulin })} />} />;
}
export const e1glucose = (seed: number): LessonConfig => {
  const a = axisOf(seed);
  return {
    phenomenon: { question: "吃饭后血糖升高，几个小时不吃东西血糖又没有明显降低。是什么让血糖保持稳定的？", cards: [
      { caption: "胰岛：A 细胞和 B 细胞", art: <Art bg="#f6f0e0"><ellipse cx={160} cy={90} rx={90} ry={56} fill="#f2e2b8" stroke="#a88a4a" strokeWidth={2} />{Array.from({ length: 12 }, (_, k) => <circle key={k} cx={100 + (k % 4) * 40} cy={60 + Math.floor(k / 4) * 30} r={10} fill={k % 3 ? "#7ab04a" : "#cc4130"} />)}</Art> },
      { caption: "缺碘会引起甲状腺肿", art: <Art bg="#eef4f8"><path d="M120 60 q40 60 80 0 v60 q-40 40 -80 0z" fill="#e8b8b0" stroke="#a0505a" strokeWidth={2} /></Art> },
    ] },
    guess: { question: "饭后血糖升高时，分泌量增加的激素是", options: ["胰岛素", "胰高血糖素", "肾上腺素"], right: 0, reveal: "胰岛素促进组织细胞摄取、利用和储存葡萄糖，使血糖降低。" },
    tasks: [["血糖曲线", "胰岛素与胰高血糖素"], ["分级调节", "推断激素变化"], ["反馈调节", "排出调节链"]],
    blanks: [
      { text: ["能降低血糖的激素是", "。"], options: ["胰岛素", "胰高血糖素"] },
      { text: ["促进肝糖原分解、使血糖升高的激素有", "等。"], options: ["胰高血糖素", "胰岛素"] },
      { text: ["下丘脑—垂体—甲状腺轴体现了", "调节。"], options: ["分级", "协同"] },
      { text: ["甲状腺激素含量增加到一定程度会抑制下丘脑和垂体，这是", "调节。"], options: ["负反馈", "正反馈"] },
      { text: ["激素调节的特点：通过体液运输、作用于靶器官和靶细胞、作为信使传递信息、", "。"], options: ["微量和高效", "大量和持久"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["血糖曲线", "分级调节", "反馈调节"]} render={i => i === 0 ? <Glucose ctx={ctx} seed={seed} />
      : i === 1 ? <div className="space-y-3"><Brief>情况：<b>{AXIS_CASES[a][0]}</b>。判断一段时间后血液中三种激素含量的变化。</Brief>
        <UpDownRows labels={AXIS_HORMONES} answer={AXIS_CASES[a][1]} done={ctx.done[1]} onMiss={ctx.miss}
          onRight={axis => ctx.complete(1, "甲状腺激素减少时，对下丘脑和垂体的抑制减弱，TRH 和 TSH 增多；反之减少。", { axis })} /></div>
      : <div className="space-y-3"><Brief>把甲状腺激素分泌的调节过程排好顺序。</Brief>
        <Sequencer cards={CASCADE} answer={CASCADE_ORDER} seed={seed} done={ctx.done[2]} onMiss={ctx.miss} onDone={cascade => ctx.complete(2, "分级调节放大激素的调节效应；负反馈调节维持激素含量的相对稳定。", { cascade })} /></div>} />,
  };
};

/* ---------------- 3.3 体液调节与神经调节的关系 ---------------- */
export const e1thermo = (seed: number): LessonConfig => {
  const env = thermoEnv(seed), w = waterOf(seed);
  return {
    phenomenon: { question: "冬天在室外会打寒战，夏天跑步会大汗淋漓，人的体温却一直约 37 ℃。这是怎样做到的？", cards: [
      { caption: "寒风中打寒战", art: <Art bg="#e4eef8">{[60, 120, 200, 260].map(x => <path key={x} d={`M${x} 30 l-20 30 l20 30 l-20 30`} stroke="#8ab4e0" strokeWidth={3} fill="none" />)}</Art> },
      { caption: "运动后大量出汗", art: <Art bg="#f6ecdc"><circle cx={160} cy={70} r={30} fill="#f2c8a0" />{[[130, 120], [150, 130], [180, 125], [200, 115]].map(([x, y]) => <path key={x} d={`M${x} ${y} q5 10 0 14 q-5 -4 0 -14z`} fill="#8ab4e0" />)}</Art> },
    ] },
    guess: { question: "人体体温调节中枢位于", options: ["下丘脑", "大脑皮层", "脑干"], right: 0, reveal: "体温调节中枢、水平衡调节中枢都在下丘脑；冷觉、热觉和渴觉在大脑皮层产生。" },
    tasks: [["体温调节", "机体的反应"], ["水盐平衡", "推断变化"], ["两种调节", "比较特点"]],
    blanks: [
      { text: ["体温调节中枢位于", "。"], options: ["下丘脑", "大脑皮层"] },
      { text: ["寒冷时，机体通过增加", "、减少散热维持体温。"], options: ["产热", "散热"] },
      { text: ["炎热环境中，机体主要通过增加", "维持体温。"], options: ["散热", "产热"] },
      { text: ["细胞外液渗透压升高时，垂体释放的", "增加。"], options: ["抗利尿激素", "醛固酮"] },
      { text: ["不少内分泌腺直接或间接地受", "的调节。"], options: ["神经调节", "免疫调节"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["体温调节", "水盐平衡", "比较"]} render={i => i === 0
      ? <div className="space-y-3"><Brief>某人从温暖的室内进入<b>{env === "cold" ? "寒冷的室外" : "炎热的环境"}</b>。</Brief>
        <MultiPick q="此时机体会出现的反应有（选出全部）" options={THERMO_RESP} answer={[...THERMO_ANSWER[env]] as ThermoResp[]} done={ctx.done[0]} onMiss={ctx.miss}
          onRight={resp => ctx.complete(0, env === "cold" ? "寒冷时既减少散热（血管收缩、汗液减少），又增加产热（战栗、激素分泌增加），这是神经—体液调节。" : "炎热时主要通过皮肤血管舒张、汗液分泌增加来增加散热。", { resp })} /></div>
      : i === 1 ? <div className="space-y-3"><Brief>情况：<b>{WATER_CASES[w][0]}</b>。判断随后这些量的变化。</Brief>
        <UpDownRows labels={WATER_VARS} answer={WATER_CASES[w][1]} done={ctx.done[1]} onMiss={ctx.miss}
          onRight={water => ctx.complete(1, "下丘脑渗透压感受器感受变化 → 抗利尿激素分泌改变 → 肾小管、集合管对水的重吸收改变 → 尿量改变。", { water })} /></div>
      : <TableSorter table={COMPARE_ITEMS} cats={COMPARE_KINDS} done={ctx.done[2]} onMiss={ctx.miss} onDone={compare => ctx.complete(2, "神经调节快速、准确；体液调节缓慢、广泛、持久，两者协调配合。", { compare })} />} />,
  };
};

/* ---------------- 4.1 免疫系统的组成和功能 ---------------- */
export const e1immune = (seed: number): LessonConfig => {
  const f = funcOf(seed);
  return {
    phenomenon: { question: "我们每天都接触大量细菌和病毒，却很少生病。人体靠什么来抵御它们？", cards: [
      { caption: "皮肤和黏膜是第一道防线", art: <Art bg="#f6ecdc"><rect x={20} y={90} width={280} height={30} fill="#f2c8a0" />{[60, 140, 220].map(x => <circle key={x} cx={x} cy={70} r={8} fill="#7ab04a" />)}</Art> },
      { caption: "巨噬细胞吞噬病菌", art: <Art bg="#eef0f6"><path d="M90 90 q20 -60 80 -40 q60 20 40 70 q-30 50 -90 20 q-40 -20 -30 -50z" fill="#d8c8ec" stroke="#6b4ea0" strokeWidth={2} /><circle cx={200} cy={70} r={8} fill="#7ab04a" /><circle cx={150} cy={95} r={12} fill="#6b4ea0" /></Art> },
    ] },
    guess: { question: "泪液中的溶菌酶杀灭细菌，属于", options: ["第一道防线", "第二道防线", "第三道防线"], right: 0, reveal: "泪液、唾液在与外界相通的部位，其中的溶菌酶属于第一道防线；体液中的溶菌酶属于第二道防线。" },
    tasks: [["免疫系统组成", "器官、细胞、物质"], ["三道防线", "非特异与特异"], ["免疫功能", "防御、自稳、监视"]],
    blanks: [
      { text: ["免疫系统由", "、免疫细胞和免疫活性物质组成。"], options: ["免疫器官", "消化器官"] },
      { text: ["B 细胞在", "中成熟。"], options: ["骨髓", "胸腺"] },
      { text: ["T 细胞在", "中成熟。"], options: ["胸腺", "骨髓"] },
      { text: ["第一道和第二道防线属于", "免疫。"], options: ["非特异性", "特异性"] },
      { text: ["识别和清除突变的细胞，防止肿瘤发生，是", "功能。"], options: ["免疫监视", "免疫自稳"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["组成", "三道防线", "免疫功能"]} render={i => i === 0
      ? <TableSorter table={IMMUNE_PARTS} cats={IMMUNE_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={parts => ctx.complete(0, "免疫活性物质由免疫细胞或其他细胞产生，如抗体、细胞因子、溶菌酶。", { parts })} />
      : i === 1 ? <TableSorter table={LINE_ITEMS} cats={LINE_KINDS} done={ctx.done[1]} onMiss={ctx.miss} onDone={lines => ctx.complete(1, "前两道防线生来就有、不针对特定病原体；第三道防线针对特定的抗原。", { lines })} />
      : <Pick q={`“${FUNC_CASES[f][0]}”体现了免疫系统的`} options={IMMUNE_FUNCS} answer={FUNC_CASES[f][1]} done={ctx.done[2]} onMiss={ctx.miss}
        onRight={func => ctx.complete(2, "免疫防御针对外来病原体，免疫自稳清除自身衰老损伤的细胞，免疫监视识别清除突变的细胞。", { func })} />} />,
  };
};

/* ---------------- 4.2 特异性免疫 ---------------- */
function Second({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = secondTask(seed), end = t.day2 + 28, [times, setTimes] = useState<number | null>(null);
  return <Two left={<LineChart series={[{ pts: Array.from({ length: end + 1 }, (_, d) => [d, t.at(d)] as [number, number]), color: "var(--accent)", label: "抗体" }]} xMax={end} yMax={Math.round(t.p2 * 1.15)} xLabel="天" yLabel="抗体浓度（相对值，示意）"
    vLines={[{ x: 0, label: "第一次" }, { x: t.day2, label: "第二次" }]} hLines={[{ y: t.p1, label: `约 ${t.p1}`, color: "var(--accent-2)" }, { y: t.p2, label: `约 ${t.p2}` }]} />}
    right={times === null && !ctx.done[1] ? <NumAnswer label="第二次接触同种抗原后，抗体浓度的峰值约是第一次的几倍？" unit="倍" answer={t.times} done={false} onMiss={ctx.miss} hint="用第二次的峰值除以第一次的峰值。" onRight={setTimes} />
      : <Pick q="二次免疫反应更快、更强，主要原因是" options={{ memory: "记忆 B 细胞迅速增殖分化，产生大量浆细胞", plasma: "第一次产生的浆细胞一直存活并持续分泌抗体", self: "抗原自己会变弱" }} answer="memory" done={ctx.done[1]} onMiss={ctx.miss}
        onRight={why => ctx.complete(1, "记忆细胞能“记住”入侵的抗原，再次接触时迅速增殖分化，快速产生大量抗体。", { times, why })} />} />;
}
export const e1specific = (seed: number): LessonConfig => {
  const c = cellOf(seed);
  return {
    phenomenon: { question: "得过水痘的人一般不会再得水痘。人体是怎样“记住”病原体的？", cards: [
      { caption: "抗体与抗原特异性结合", art: <Art bg="#eef0f6">{[100, 220].map(x => <path key={x} d={`M${x} 140 V90 l-24 -36 M${x} 90 l24 -36`} stroke="#6b4ea0" strokeWidth={6} fill="none" strokeLinecap="round" />)}<circle cx={160} cy={50} r={20} fill="#7ab04a" /></Art> },
      { caption: "细胞毒性 T 细胞裂解靶细胞", art: <Art bg="#f2ecf6"><circle cx={120} cy={90} r={34} fill="#d8c8ec" stroke="#6b4ea0" strokeWidth={2} /><circle cx={200} cy={90} r={40} fill="#f2e2b8" stroke="#a88a4a" strokeWidth={2} strokeDasharray="6 4" /></Art> },
    ] },
    guess: { question: "能产生抗体的细胞是", options: ["浆细胞", "辅助性 T 细胞", "细胞毒性 T 细胞"], right: 0, reveal: "B 细胞增殖分化成浆细胞，浆细胞分泌抗体。" },
    tasks: [["体液免疫", "排出过程"], ["二次免疫", "读曲线"], ["免疫细胞", "看功能认细胞"]],
    blanks: [
      { text: ["病原体被", "摄取处理后，抗原呈递给辅助性 T 细胞。"], options: ["抗原呈递细胞", "浆细胞"] },
      { text: ["", "分泌的细胞因子能促进 B 细胞分裂分化。"], options: ["辅助性T细胞", "细胞毒性T细胞"] },
      { text: ["抗体是由", "分泌的。"], options: ["浆细胞", "记忆B细胞"] },
      { text: ["细胞免疫中，", "识别并裂解靶细胞。"], options: ["细胞毒性T细胞", "浆细胞"] },
      { text: ["再次接触同种抗原时，", "迅速增殖分化。"], options: ["记忆细胞", "浆细胞"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["体液免疫", "二次免疫", "免疫细胞"]} render={i => i === 0
      ? <div className="space-y-3"><Brief>把体液免疫的过程排好顺序。</Brief>
        <Sequencer cards={HUMORAL} answer={HUMORAL_ORDER} seed={seed} done={ctx.done[0]} onMiss={ctx.miss} onDone={humoral => ctx.complete(0, "B 细胞的活化需要两个信号和细胞因子的作用，活化后增殖分化为浆细胞和记忆 B 细胞。", { humoral })} /></div>
      : i === 1 ? <Second ctx={ctx} seed={seed} />
      : <Pick q={`具有这种功能的细胞是：${CELL_DESC[c]}。`} options={IMMUNE_CELLS} answer={c} done={ctx.done[2]} onMiss={ctx.miss}
        onRight={cell => ctx.complete(2, "辅助性 T 细胞在体液免疫和细胞免疫中都起关键作用；浆细胞是唯一不能识别抗原的免疫细胞。", { cell })} />} />,
  };
};

/* ---------------- 4.3 免疫失调 ---------------- */
function Hiv({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const m = tcellMark(seed), ys = Array.from({ length: 11 }, (_, y) => y), [tcell, setTcell] = useState<string | null>(null);
  const tc = { pts: ys.map(y => [y, tcellAt(y)] as [number, number]) }, hv = { pts: ys.map(y => [y, hivAt(y)] as [number, number]) };
  return <Two left={<><LineChart series={[{ ...(m === "甲" ? tc : hv), color: "var(--accent)", label: "甲" }, { ...(m === "甲" ? hv : tc), color: "var(--danger)", label: "乙" }]} xMax={10} yMax={110} xLabel="感染后年数" yLabel="相对数量（示意）" xTicks={10} />
    <Note>一条曲线是血液中 HIV 的浓度，另一条是辅助性 T 细胞的数量。</Note></>}
    right={tcell === null && !ctx.done[1] ? <Pick q="哪条曲线表示辅助性 T 细胞的数量？" options={TWO_MARKS} answer={m} done={false} onMiss={ctx.miss} onRight={setTcell} />
      : <Pick q="艾滋病患者最终往往死于多种病原体感染或恶性肿瘤，是因为 HIV 主要破坏" options={{ th: "辅助性 T 细胞，使免疫功能几乎全部丧失", rbc: "红细胞，使人严重贫血", skin: "皮肤，使第一道防线消失" }} answer="th" done={ctx.done[1]} onMiss={ctx.miss}
        onRight={target => ctx.complete(1, "HIV 大量增殖、辅助性 T 细胞数量持续下降，体液免疫和细胞免疫都受到严重影响。", { tcell, target })} />} />;
}
export const e1disorder = (seed: number): LessonConfig => ({
  phenomenon: { question: "春天花粉飘散时，有人不停打喷嚏、流鼻涕，而大多数人没事。免疫系统怎么会“帮倒忙”？", cards: [
    { caption: "花粉过敏", art: <Art bg="#f6f0e0">{[[80, 60], [140, 100], [200, 50], [250, 110]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={12} fill="#f0c030" stroke="#a88a4a" strokeDasharray="3 2" />)}</Art> },
    { caption: "HIV 侵染辅助性 T 细胞", art: <Art bg="#eef0f6"><circle cx={160} cy={90} r={50} fill="#d8c8ec" stroke="#6b4ea0" strokeWidth={2} />{[[110, 40], [215, 60], [200, 140]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={10} fill="#cc4130" />)}</Art> },
  ] },
  guess: { question: "第一次接触过敏原时，会发生过敏反应吗？", options: ["一般不会，再次接触才会", "一定会", "只有儿童会"], right: 0, reveal: "过敏反应是已免疫的机体再次接受相同抗原时发生的反应。" },
  tasks: [["失调类型", "归类"], ["艾滋病", "读曲线"], ["过敏反应", "排出机理"]],
  blanks: [
    { text: ["过敏反应是已免疫的机体在", "接受相同抗原时发生的。"], options: ["再次", "初次"] },
    { text: ["引起过敏反应的抗原物质叫", "。"], options: ["过敏原", "抗体"] },
    { text: ["免疫系统把自身成分当作外来异物进行攻击，引起", "。"], options: ["自身免疫病", "过敏反应"] },
    { text: ["HIV 主要侵染", "。"], options: ["辅助性T细胞", "B细胞"] },
    { text: ["艾滋病属于", "。"], options: ["免疫缺陷病", "自身免疫病"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["失调类型", "艾滋病", "过敏反应"]} render={i => i === 0
    ? <TableSorter table={DISORDER_ITEMS} cats={DISORDER_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={kinds => ctx.complete(0, "过敏反应和自身免疫病是免疫功能过强或异常，免疫缺陷病是免疫功能不足或缺乏。", { kinds })} />
    : i === 1 ? <Hiv ctx={ctx} seed={seed} />
    : <div className="space-y-3"><Brief>把过敏反应的过程排好顺序。</Brief>
      <Sequencer cards={ALLERGY} answer={ALLERGY_ORDER} seed={seed} done={ctx.done[2]} onMiss={ctx.miss} onDone={allergy => ctx.complete(2, "找出过敏原并尽量避免再次接触，是预防过敏反应的主要措施。", { allergy })} /></div>} />,
});

/* ---------------- 4.4 免疫学的应用 ---------------- */
export const e1vaccine = (seed: number): LessonConfig => {
  const d = donorTask(seed), ids = MARKS.slice(0, 4);
  return {
    phenomenon: { question: "接种疫苗能预防传染病，器官移植后却要长期服药“压制”免疫。免疫学知识是怎样被应用的？", cards: [
      { caption: "接种疫苗", art: <Art bg="#eef4f8"><rect x={90} y={80} width={140} height={22} rx={6} fill="#fff" stroke="#3a6a8a" strokeWidth={2} /><path d="M230 91 h50" stroke="#3a6a8a" strokeWidth={2} /><rect x={110} y={84} width={60} height={14} fill="#9fd6f2" /></Art> },
      { caption: "器官移植要做配型", art: <Art bg="#f6ecec"><path d="M160 150 C60 90 100 30 160 70 C220 30 260 90 160 150z" fill="#e8a0a0" stroke="#a0505a" strokeWidth={2} /></Art> },
    ] },
    guess: { question: "疫苗在免疫学上相当于", options: ["抗原", "抗体", "细胞因子"], right: 0, reveal: "疫苗通常是灭活或减毒的病原体等，作为抗原刺激机体产生抗体和记忆细胞。" },
    tasks: [["三类应用", "预防、诊断、治疗"], ["器官移植", "选择供者"], ["疫苗原理", "记忆细胞"]],
    blanks: [
      { text: ["疫苗相当于", "。"], options: ["抗原", "抗体"] },
      { text: ["接种疫苗后，机体产生抗体和", "。"], options: ["记忆细胞", "过敏原"] },
      { text: ["免疫诊断利用", "与抗原特异性结合的原理。"], options: ["抗体", "激素"] },
      { text: ["器官移植的成败，主要取决于供者与受者的", "是否一致或相近。"], options: ["HLA", "血型"] },
      { text: ["器官移植后，患者要长期使用", "。"], options: ["免疫抑制剂", "疫苗"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["三类应用", "器官移植", "疫苗原理"]} render={i => i === 0
      ? <TableSorter table={USE_ITEMS} cats={USE_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={uses => ctx.complete(0, "疫苗用于预防；抗原—抗体特异性结合用于诊断；输入抗体、细胞因子或使用免疫抑制剂用于治疗。", { uses })} />
      : i === 1 ? <div className="space-y-3"><Brief>四位候选供者与患者的 HLA 配型结果（示意，共检测 6 个位点）：</Brief>
        <div className="grid grid-cols-4 gap-2 text-center text-sm">{ids.map((n, k) => <div key={n} className="rounded-[10px] bg-raised p-2"><div className="font-bold">供者{n}</div><div className="num text-lg font-black">{d.matches[k]}/6</div><div className="text-xs text-muted">相合位点</div></div>)}</div>
        <Pick q="从减轻免疫排斥的角度，应优先选择" options={{ 甲: "供者甲", 乙: "供者乙", 丙: "供者丙", 丁: "供者丁" }} answer={d.best} done={ctx.done[1]} onMiss={ctx.miss}
          onRight={donor => ctx.complete(1, "HLA 越接近，免疫排斥越弱；但即使配型较好，术后仍需使用免疫抑制剂。", { donor })} /></div>
      : <Pick q="接种疫苗后，再遇到同种病原体时机体能迅速作出反应，主要是因为" options={{ memory: "体内已有相应的记忆细胞和抗体", stay: "疫苗一直留在体内杀灭病原体", kill: "疫苗能直接破坏病原体的遗传物质" }} answer="memory" done={ctx.done[2]} onMiss={ctx.miss}
        onRight={vaccine => ctx.complete(2, "疫苗刺激机体产生记忆细胞，病原体入侵时引发二次免疫，迅速将其清除。", { vaccine })} />} />,
  };
};
