"use client";
/** 选择性必修 1 第 1~2 章：人体的内环境与稳态、神经调节 */
import { useState } from "react";
import { LineChart, MultiPick, Note, NumAnswer, Pick, Sequencer, TaskTabs } from "@/components/bio/kit";
import {
  abnormalOf, apAt, apTask, ARC, ARC_DAMAGE, ARC_ORDER, ARC_OUTCOMES, AUTO_ITEMS, AUTO_KINDS, BRAIN_CENTERS, CENTER_ITEMS, CORTEX_ITEMS, CORTEX_KINDS, damageOf, DRUG_EFFECTS,
  DRUGS, drugOf, ENV_CELLS, ENV_ITEMS, ENV_KINDS, envCell, FLUIDS, GALVO, galvoOf, IONS, LAB_ITEMS, labReport, MARKS, MEMORY_ITEMS, MEMORY_KINDS, neuronMarks, NS_KINDS,
  NS_PARTS, patientOf, PATIENTS, PH_MATERIALS, phAfter, phOrder, phReagent, REFLEX_ITEMS, REFLEX_KINDS, salineTask, SPEECH_AREAS, URINE_CASES, URINE_OUTCOMES, urineOf,
  waterMark, type Fluid, type LabItem,
} from "@/lib/hs/e1/data";
import { Art } from "../../LabKit";
import type { LessonConfig, LessonCtx } from "../../LessonShell";
import { Brief, TableSorter, Two } from "../kit";

const COLORS = ["var(--accent)", "var(--accent-2)", "#c9a24a"];

/* ---------------- 1.1 细胞生活的环境 ---------------- */
const FluidMap = () => <svg viewBox="0 0 260 170" className="w-full max-w-sm">
  <rect x={10} y={14} width={240} height={36} rx={18} fill="#f6d4cc" stroke="#cc4130" strokeWidth={2} /><text x={130} y={37} fontSize={12} textAnchor="middle" fontWeight={700}>毛细血管：血浆</text>
  <rect x={10} y={62} width={240} height={50} rx={10} fill="#e4f0f6" /><text x={130} y={84} fontSize={12} textAnchor="middle" fontWeight={700}>组织液</text>
  {[60, 130, 200].map(x => <ellipse key={x} cx={x} cy={98} rx={18} ry={9} fill="#f2e2b8" stroke="#a88a4a" />)}
  <rect x={40} y={124} width={180} height={30} rx={15} fill="#eef4e6" stroke="#3f7d3a" strokeWidth={2} /><text x={130} y={144} fontSize={12} textAnchor="middle" fontWeight={700}>毛细淋巴管：淋巴液</text>
  <text x={20} y={60} fontSize={10} fill="#3a6a8a">⇅</text><text x={232} y={122} fontSize={10} fill="#3f7d3a">↓ 单向</text></svg>;
export const e1env = (seed: number): LessonConfig => {
  const c = envCell(seed), s = salineTask(seed);
  return {
    phenomenon: { question: "人体绝大多数细胞并不直接与外界环境接触，它们生活在什么样的“水环境”里？", cards: [
      { caption: "血浆、组织液、淋巴液构成内环境", art: <Art bg="#f6ecec"><rect x={30} y={40} width={260} height={34} rx={17} fill="#f6d4cc" stroke="#cc4130" strokeWidth={2} /><rect x={30} y={100} width={260} height={50} rx={10} fill="#e4f0f6" />{[90, 160, 230].map(x => <ellipse key={x} cx={x} cy={125} rx={22} ry={11} fill="#f2e2b8" stroke="#a88a4a" />)}</Art> },
      { caption: "输液用的是质量分数 0.9% 的生理盐水", art: <Art bg="#eef4f8"><rect x={140} y={30} width={44} height={90} rx={8} fill="#fff" stroke="#3a6a8a" strokeWidth={3} /><path d="M162 120 v40" stroke="#3a6a8a" strokeWidth={3} /><text x={162} y={80} fontSize={12} textAnchor="middle">0.9%</text></Art> },
    ] },
    guess: { question: "给病人输液时，如果用清水代替生理盐水，红细胞会", options: ["吸水涨破", "保持不变", "失水皱缩"], right: 0, reveal: "生理盐水与血浆渗透压大致相同；清水渗透压低，红细胞会吸水涨破。" },
    tasks: [["内环境成分", "哪些在细胞外液里"], ["直接环境", "细胞生活在哪里"], ["渗透压", "配制生理盐水"]],
    blanks: [
      { text: ["由", "构成的液体环境叫作内环境。"], options: ["细胞外液", "细胞内液"] },
      { text: ["体内绝大多数细胞直接生活在", "中。"], options: ["组织液", "血浆"] },
      { text: ["组织液进入毛细淋巴管就成为", "。"], options: ["淋巴液", "血浆"] },
      { text: ["血浆与组织液、淋巴液相比，含有较多的", "。"], options: ["蛋白质", "葡萄糖"] },
      { text: ["细胞外液渗透压的 90% 以上来源于", "。"], options: ["Na⁺和Cl⁻", "蛋白质"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["内环境成分", "直接环境", "渗透压"]} render={i => i === 0
      ? <TableSorter table={ENV_ITEMS} cats={ENV_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={items => ctx.complete(0, "存在于细胞内或与外界相通的管腔（消化道、膀胱）中的物质，不属于内环境的成分。", { items })} />
      : i === 1 ? <Two left={<><FluidMap /><Note>血浆和组织液可以相互渗透；组织液进入淋巴管成为淋巴液，淋巴液最终汇入血浆。</Note></>}
        right={<MultiPick q={`${ENV_CELLS[c].name}直接生活的环境是（选出全部）`} options={FLUIDS} answer={[...ENV_CELLS[c].fluids] as Fluid[]} done={ctx.done[1]} onMiss={ctx.miss}
          onRight={fluids => ctx.complete(1, "看细胞两侧接触的是哪种液体：毛细血管壁细胞内侧是血浆、外侧是组织液。", { fluids })} />} />
      : <div className="space-y-3"><Brief>生理盐水（质量分数 0.9% 的 NaCl 溶液）与血浆的渗透压大致相同。按 1 mL 溶液约 1 g 估算。</Brief>
        <NumAnswer label={`配制 ${s.ml} mL 生理盐水，需要 NaCl 约多少克？`} unit="克" answer={s.grams} done={ctx.done[2]} onMiss={ctx.miss} hint="NaCl 的质量 = 溶液质量 × 0.9%。"
          onRight={salt => ctx.complete(2, "溶液渗透压取决于单位体积中溶质微粒的数目；细胞外液渗透压主要来自 Na⁺ 和 Cl⁻。", { salt })} /></div>} />,
  };
};

/* ---------------- 1.2 内环境的稳态 ---------------- */
function PhLab({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const order = phOrder(seed), reagent = phReagent(seed), drops = [0, 5, 10, 15, 20, 25, 30];
  return <Two left={<><LineChart series={order.map((m, k) => ({ pts: drops.map(d => [d, phAfter(m, reagent, d)] as [number, number]), color: COLORS[k], label: MARKS[k] }))} xMax={30} yMax={14} xLabel="滴数" yLabel="pH（示意）" xTicks={6} yTicks={7} />
    <Note>三种材料：{Object.values(PH_MATERIALS).join("、")}，代号已经打乱。</Note></>}
    right={<><Brief>向三种材料中分别逐滴加入 0.1 mol/L 的 <b>{reagent === "acid" ? "HCl" : "NaOH"}</b>，每加 5 滴测一次 pH。</Brief>
      <Pick q="哪条曲线代表自来水？" options={{ 甲: "曲线甲", 乙: "曲线乙", 丙: "曲线丙" }} answer={waterMark(seed)} done={ctx.done[0]} onMiss={ctx.miss}
        onRight={water => ctx.complete(0, "自来水没有缓冲能力，pH 变化最大；生物材料与缓冲液相似，含有缓冲物质，能维持 pH 相对稳定。", { water })} /></>} />;
}
function Report({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const rows = labReport(seed), fmt = (v: number, d: number) => (d === 1 ? String(v) : (v / d).toFixed(1));
  return <div className="space-y-3"><Brief>某人的血液生化检查结果（示意数据）。把超出参考范围的项目都选出来。</Brief>
    <table className="w-full text-sm"><thead><tr className="text-left text-muted"><th className="py-1">项目</th><th>结果</th><th>参考范围</th></tr></thead>
      <tbody>{rows.map(r => { const [name, unit, lo, hi, d] = LAB_ITEMS[r.id]; return <tr key={r.id} className="border-t border-panel-border"><td className="py-1.5">{name}</td><td className="num font-bold">{fmt(r.value, d)}</td><td className="num text-muted">{fmt(lo, d)}～{fmt(hi, d)} {unit}</td></tr>; })}</tbody></table>
    <MultiPick q="超出参考范围的项目有（选出全部）" options={Object.fromEntries(rows.map(r => [r.id, LAB_ITEMS[r.id][0]])) as Record<LabItem, string>} answer={abnormalOf(seed)} done={ctx.done[1]} onMiss={ctx.miss}
      onRight={abnormal => ctx.complete(1, "每个成分的参考值都有一个变化范围：内环境的稳态是一种动态的、相对的稳定。", { abnormal })} /></div>;
}
export const e1homeo = (seed: number): LessonConfig => ({
  phenomenon: { question: "喝了酸奶、吃了碱面，血浆的 pH 为什么几乎不变？", cards: [
    { caption: "血浆 pH 保持在 7.35～7.45", art: <Art bg="#f6ecec"><rect x={40} y={80} width={240} height={20} rx={10} fill="#eee" />{[0, 1, 2, 3, 4, 5, 6].map(k => <rect key={k} x={40 + k * 34} y={80} width={34} height={20} fill={["#cc4130", "#e07a40", "#f0b030", "#7ab04a", "#3a8a9a", "#3a6aa0", "#6b4ea0"][k]} />)}<path d="M160 60 l0 18" stroke="#333" strokeWidth={3} /><text x={160} y={52} fontSize={12} textAnchor="middle">7.4</text></Art> },
    { caption: "高原上的人容易出现高原反应", art: <Art bg="#e8eef6"><path d="M20 160 L120 50 L180 110 L230 70 L300 160z" fill="#a8b8c8" /><path d="M105 66 L120 50 L135 66z" fill="#fff" /></Art> },
  ] },
  guess: { question: "向血浆中滴加少量盐酸，pH 会", options: ["变化很小", "急剧下降", "急剧上升"], right: 0, reveal: "血浆中含有 HCO₃⁻、H₂PO₄⁻ 等缓冲物质，pH 变化很小。" },
  tasks: [["模拟实验", "维持 pH 稳定"], ["化验单", "动态的稳定"], ["调节机制", "调节网络"]],
  blanks: [
    { text: ["生物材料中含有", "，能维持 pH 相对稳定。"], options: ["缓冲物质", "大量水分"] },
    { text: ["内环境的化学成分和理化性质保持", "的状态叫稳态。"], options: ["相对稳定", "恒定不变"] },
    { text: ["目前普遍认为，", "调节网络是机体维持稳态的主要调节机制。"], options: ["神经—体液—免疫", "神经—体液"] },
    { text: ["人体维持稳态的调节能力是有", "的。"], options: ["一定限度", "无限"] },
    { text: ["内环境稳态是机体进行正常生命活动的", "。"], options: ["必要条件", "唯一条件"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["模拟实验", "化验单", "调节机制"]} render={i => i === 0 ? <PhLab ctx={ctx} seed={seed} /> : i === 1 ? <Report ctx={ctx} seed={seed} />
    : <Pick q="机体维持稳态的主要调节机制是" options={{ nhi: "神经—体液—免疫调节网络", nerve: "只依靠神经调节", self: "各器官独立工作、互不影响" }} answer="nhi" done={ctx.done[2]} onMiss={ctx.miss}
      onRight={net => ctx.complete(2, "各器官、系统在神经—体液—免疫调节网络的协调下分工合作，共同维持内环境稳态。", { net })} />} />,
});

/* ---------------- 2.1 神经调节的结构基础 ---------------- */
function Neuron({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const marks = neuronMarks(seed), pos: [number, number][] = [[20, 34], [70, 42], [170, 58], [282, 34]];
  return <Two left={<svg viewBox="0 0 300 120" className="w-full">
    {[[-30, -24], [-34, 6], [-22, 28], [10, -32]].map(([dx, dy], k) => <path key={k} d={`M70 70 l${dx} ${dy}`} stroke="#6b4ea0" strokeWidth={3} />)}
    <circle cx={70} cy={70} r={18} fill="#d8c8ec" stroke="#6b4ea0" strokeWidth={2} /><circle cx={70} cy={70} r={6} fill="#6b4ea0" />
    <path d="M88 70 H250" stroke="#6b4ea0" strokeWidth={4} />{[110, 150, 190, 230].map(x => <rect key={x} x={x} y={65} width={26} height={10} rx={5} fill="#f2e2b8" stroke="#a88a4a" />)}
    {[-16, 0, 16].map(dy => <path key={dy} d={`M250 70 l24 ${dy}`} stroke="#6b4ea0" strokeWidth={2} />)}
    {pos.map(([x, y], k) => <g key={k}><circle cx={x} cy={y} r={9} fill="#fff" stroke="#333" /><text x={x} y={y + 4} fontSize={11} textAnchor="middle" fontWeight={700}>{marks[k]}</text></g>)}</svg>}
    right={<><Brief>神经元由细胞体、树突、轴突等组成：树突短而多，轴突长，末端分支形成神经末梢。按信息在神经元上传递的方向排列 A～D。</Brief>
      <Sequencer cards={{ A: "结构 A", B: "结构 B", C: "结构 C", D: "结构 D" }} answer={marks} seed={seed} done={ctx.done[2]} onMiss={ctx.miss}
        onDone={path => ctx.complete(2, "树突接受信息并传向细胞体，轴突把信息从细胞体传向其他神经元、肌肉或腺体。", { path })} /></>} />;
}
export const e1nervous = (seed: number): LessonConfig => ({
  phenomenon: { question: "考试前心跳加快、手心出汗，这些反应并不受意识控制。它们由哪部分神经系统支配？", cards: [
    { caption: "神经系统：脑、脊髓和它们发出的神经", art: <Art bg="#f2ecf6"><ellipse cx={160} cy={46} rx={40} ry={28} fill="#e8c8d8" stroke="#a0507a" strokeWidth={2} /><path d="M160 74 V170" stroke="#a0507a" strokeWidth={6} />{[90, 120, 150].map(y => <path key={y} d={`M160 ${y} l-50 16 M160 ${y} l50 16`} stroke="#a0507a" strokeWidth={2} />)}</Art> },
    { caption: "神经元：神经系统结构和功能的基本单位", art: <Art bg="#eef0f6"><circle cx={90} cy={90} r={22} fill="#d8c8ec" stroke="#6b4ea0" strokeWidth={2} /><path d="M112 90 H270" stroke="#6b4ea0" strokeWidth={4} />{[-30, 0, 30].map(d => <path key={d} d={`M70 90 l-30 ${d}`} stroke="#6b4ea0" strokeWidth={3} />)}</Art> },
  ] },
  guess: { question: "人在紧张、兴奋时心跳加快，这时活动占优势的是", options: ["交感神经", "副交感神经", "大脑皮层的运动区"], right: 0, reveal: "交感神经活动占优势时心跳加快、支气管扩张，胃肠蠕动减弱。" },
  tasks: [["神经系统组成", "中枢与外周"], ["自主神经", "交感与副交感"], ["神经元", "信息传递方向"]],
  blanks: [
    { text: ["中枢神经系统包括", "。"], options: ["脑和脊髓", "脑神经和脊神经"] },
    { text: ["支配内脏、血管和腺体，不受意识控制的传出神经叫", "。"], options: ["自主神经系统", "躯体运动神经"] },
    { text: ["人体处于兴奋状态时，", "活动占据优势。"], options: ["交感神经", "副交感神经"] },
    { text: ["组成神经系统的细胞主要包括", "和神经胶质细胞。"], options: ["神经元", "红细胞"] },
    { text: ["神经元的", "短而粗、数量多，用来接受信息。"], options: ["树突", "轴突"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["组成", "自主神经", "神经元"]} render={i => i === 0
    ? <TableSorter table={NS_PARTS} cats={NS_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={parts => ctx.complete(0, "脑包括大脑、小脑、脑干和下丘脑等；外周神经系统包括脑神经和脊神经。", { parts })} />
    : i === 1 ? <TableSorter table={AUTO_ITEMS} cats={AUTO_KINDS} done={ctx.done[1]} onMiss={ctx.miss} onDone={auto => ctx.complete(1, "交感神经和副交感神经对同一器官的作用通常相反，使机体对外界刺激作出更精确的反应。", { auto })} />
    : <Neuron ctx={ctx} seed={seed} />} />,
});

/* ---------------- 2.2 神经调节的基本方式 ---------------- */
export const e1reflex = (seed: number): LessonConfig => {
  const dmg = damageOf(seed);
  return {
    phenomenon: { question: "手碰到烫的东西会先缩回来再感到疼；听到下课铃声，同学们会走出教室。这两种反射有什么不同？", cards: [
      { caption: "缩手反射", art: <Art bg="#f6ecec"><path d="M60 120 h120 l30 -20" stroke="#c9a24a" strokeWidth={16} strokeLinecap="round" fill="none" /><path d="M240 140 q10 -30 0 -60 M260 140 q10 -30 0 -60" stroke="#cc4130" strokeWidth={4} fill="none" /></Art> },
      { caption: "巴甫洛夫的铃声与狗分泌唾液", art: <Art bg="#f2ecdc"><path d="M80 60 q20 -30 40 0 v40 h-40z" fill="#c9a24a" /><ellipse cx={220} cy={110} rx={50} ry={30} fill="#d8b890" /></Art> },
    ] },
    guess: { question: "直接刺激传出神经，肌肉收缩了。这属于反射吗？", options: ["不属于，没有经过完整的反射弧", "属于非条件反射", "属于条件反射"], right: 0, reveal: "反射必须经过完整的反射弧；直接刺激传出神经引起的反应不属于反射。" },
    tasks: [["反射弧", "五个部分"], ["受损推理", "感觉与反应"], ["反射类型", "条件与非条件"]],
    blanks: [
      { text: ["神经调节的基本方式是", "。"], options: ["反射", "反射弧"] },
      { text: ["完成反射的结构基础是", "。"], options: ["反射弧", "神经元"] },
      { text: ["传出神经末梢和它所支配的肌肉或腺体等叫", "。"], options: ["效应器", "感受器"] },
      { text: ["反射活动需要经过", "的反射弧来实现。"], options: ["完整", "部分"] },
      { text: ["条件反射的建立需要", "的参与。"], options: ["大脑皮层", "脊髓"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["反射弧", "受损推理", "反射类型"]} render={i => i === 0
      ? <div className="space-y-3"><Brief>以缩手反射为例，把兴奋在反射弧中传递经过的结构排好顺序。</Brief>
        <Sequencer cards={ARC} answer={ARC_ORDER} seed={seed} done={ctx.done[0]} onMiss={ctx.miss} onDone={arc => ctx.complete(0, "感受器 → 传入神经 → 神经中枢 → 传出神经 → 效应器。", { arc })} /></div>
      : i === 1 ? <div className="space-y-3"><Brief>某人缩手反射的反射弧中，<b>{ARC_DAMAGE[dmg][0]}</b>受损，其他部分正常。刺激他手指上的感受器。</Brief>
        <Pick q="他会怎样？" options={ARC_OUTCOMES} answer={ARC_DAMAGE[dmg][1]} done={ctx.done[1]} onMiss={ctx.miss}
          onRight={damage => ctx.complete(1, "感觉在大脑皮层形成：兴奋要经感受器、传入神经、脊髓上传到大脑；反应要靠传出神经和效应器完成。", { damage })} /></div>
      : <TableSorter table={REFLEX_ITEMS} cats={REFLEX_KINDS} done={ctx.done[2]} onMiss={ctx.miss} onDone={kinds => ctx.complete(2, "非条件反射是生来就有的；条件反射是在生活中通过学习和训练建立的，需要大脑皮层参与。", { kinds })} />} />,
  };
};

/* ---------------- 2.3 神经冲动的产生和传导 ---------------- */
function Ap({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const { rest, peak, amp } = apTask(seed), [got, setGot] = useState<number | null>(null);
  const sx = (t: number) => Math.round(44 + t * 6), sy = (v: number) => Math.round(16 + ((60 - v) * 170) / 160);
  return <Two left={<svg viewBox="0 0 420 210" className="w-full rounded-[10px] bg-[var(--canvas)]">
    {[60, 30, 0, -30, -60, -90].map(v => <g key={v}><line x1={44} x2={410} y1={sy(v)} y2={sy(v)} stroke="var(--panel-border)" /><text x={38} y={sy(v) + 4} fontSize={10} textAnchor="end" fill="var(--muted)">{v}</text></g>)}
    <line x1={44} x2={410} y1={sy(rest)} y2={sy(rest)} stroke="var(--accent-2)" strokeDasharray="5 4" /><text x={300} y={sy(rest) + 14} fontSize={10} fill="var(--accent-2)" fontWeight={700}>静息电位 {rest} mV</text>
    <line x1={44} x2={410} y1={sy(peak)} y2={sy(peak)} stroke="var(--danger)" strokeDasharray="5 4" /><text x={200} y={sy(peak) - 4} fontSize={10} fill="var(--danger)" fontWeight={700}>峰值 +{peak} mV</text>
    <polyline points={Array.from({ length: 61 }, (_, t) => `${sx(t)},${sy(apAt(t, rest, peak))}`).join(" ")} fill="none" stroke="var(--accent)" strokeWidth={2.5} />
    <text x={6} y={12} fontSize={10} fill="var(--muted)">膜内电位（mV，示意）</text><text x={410} y={204} fontSize={10} textAnchor="end" fill="var(--muted)">时间</text></svg>}
    right={got === null && !ctx.done[0] ? <NumAnswer label="动作电位的幅度（峰值与静息电位之差）约是多少 mV？" unit="mV" answer={amp} done={false} onMiss={ctx.miss} hint="峰值减去静息电位，注意静息电位是负值。" onRight={setGot} />
      : <Pick q="曲线上升（膜电位由内负外正变为内正外负）主要是由于" options={IONS} answer="naIn" done={ctx.done[0]} onMiss={ctx.miss}
        onRight={rise => ctx.complete(0, "静息时主要是 K⁺ 外流；受刺激时 Na⁺ 通道打开，Na⁺ 内流形成动作电位。", { amp: got, rise })} />} />;
}
function Galvo({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const g = GALVO[galvoOf(seed)];
  return <Two left={<svg viewBox="0 0 320 130" className="w-full">
    {g.synapse ? <><path d="M20 80 H182" stroke="#6b4ea0" strokeWidth={5} /><circle cx={186} cy={80} r={6} fill="#6b4ea0" /><path d="M198 80 H310" stroke="#3a6aa0" strokeWidth={5} /><path d="M196 70 v20" stroke="#3a6aa0" strokeWidth={3} /></>
      : <path d="M20 80 H310" stroke="#6b4ea0" strokeWidth={5} />}
    {([["a", g.synapse ? 130 : 140], ["b", g.synapse ? 250 : 240]] as [string, number][]).map(([n, x]) => <g key={n}><path d={`M${x} 76 V40 H190`} stroke="#555" fill="none" /><circle cx={x} cy={76} r={3} fill="#333" /><text x={x - 12} y={66} fontSize={12} fontWeight={700}>{n}</text></g>)}
    <circle cx={190} cy={30} r={16} fill="#fff" stroke="#333" strokeWidth={2} /><path d="M190 30 l0 -10" stroke="#cc4130" strokeWidth={2} />
    <path d={`M${g.stim} 110 l0 -20`} stroke="#cc4130" strokeWidth={3} /><text x={g.stim} y={124} fontSize={11} textAnchor="middle" fill="#cc4130">刺激</text></svg>}
    right={<><Brief>电流表的两个电极 a、b 都接在神经纤维膜外。{g.text}。</Brief>
      <NumAnswer label="电流表的指针会偏转几次？" unit="次" answer={g.times} done={ctx.done[1]} onMiss={ctx.miss} hint="兴奋先后到达 a、b 各偏转一次；同时到达不偏转；兴奋不能从突触后神经元传回突触前神经元。"
        onRight={deflect => ctx.complete(1, "兴奋在神经纤维上双向传导，在神经元之间只能单向传递。", { deflect })} /></>} />;
}
export const e1impulse = (seed: number): LessonConfig => {
  const drug = drugOf(seed);
  return {
    phenomenon: { question: "神经冲动在神经纤维上以每秒几十米的速度传导，它到底是什么？", cards: [
      { caption: "静息时膜外正、膜内负", art: <Art bg="#eef0f6"><rect x={30} y={70} width={260} height={40} fill="#d8c8ec" />{[50, 100, 150, 200, 250].map(x => <g key={x}><text x={x} y={62} fontSize={18} textAnchor="middle" fill="#cc4130">+</text><text x={x} y={96} fontSize={18} textAnchor="middle" fill="#3a6aa0">−</text></g>)}</Art> },
      { caption: "突触：前膜、间隙、后膜", art: <Art bg="#f2ecf6"><path d="M60 30 q60 0 80 60 q-20 60 -80 60z" fill="#d8c8ec" stroke="#6b4ea0" strokeWidth={2} />{[[110, 70], [120, 95], [105, 115]].map(([x, y]) => <circle key={x + y} cx={x} cy={y} r={6} fill="#c9a24a" />)}<path d="M170 30 q-20 60 0 120 h110 v-120z" fill="#e4f0f6" stroke="#3a6aa0" strokeWidth={2} /></Art> },
    ] },
    guess: { question: "受到刺激时，神经纤维膜上的哪种离子大量内流形成动作电位？", options: ["Na⁺", "K⁺", "Cl⁻"], right: 0, reveal: "Na⁺ 通道打开，Na⁺ 内流，膜电位变为内正外负。" },
    tasks: [["动作电位", "曲线与离子"], ["电流表", "偏转次数"], ["突触与药物", "推理"]],
    blanks: [
      { text: ["静息电位表现为", "。"], options: ["外正内负", "外负内正"] },
      { text: ["静息电位主要由", "形成。"], options: ["K⁺外流", "Na⁺内流"] },
      { text: ["动作电位主要由", "形成。"], options: ["Na⁺内流", "K⁺外流"] },
      { text: ["兴奋在神经元之间的传递是", "的。"], options: ["单向", "双向"] },
      { text: ["兴奋在神经元之间通过", "传递。"], options: ["突触", "神经纤维"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["动作电位", "电流表", "突触与药物"]} render={i => i === 0 ? <Ap ctx={ctx} seed={seed} /> : i === 1 ? <Galvo ctx={ctx} seed={seed} />
      : <div className="space-y-3"><Brief>兴奋性递质（如乙酰胆碱）由突触前膜释放，与突触后膜上的受体结合后引起后膜兴奋，随后被酶分解或被回收。某药物能<b>{DRUGS[drug][0]}</b>。</Brief>
        <Pick q="使用该药物后，刺激突触前神经元，结果是" options={DRUG_EFFECTS} answer={DRUGS[drug][1]} done={ctx.done[2]} onMiss={ctx.miss}
          onRight={d => ctx.complete(2, "递质不能释放或不能与受体起作用，兴奋就传不过去；递质不能及时被分解或回收，就会持续作用于后膜。", { drug: d })} /></div>} />,
  };
};

/* ---------------- 2.4 神经系统的分级调节 ---------------- */
export const e1grade = (seed: number): LessonConfig => {
  const u = urineOf(seed);
  return {
    phenomenon: { question: "婴儿经常尿床，成年人却能“憋尿”。排尿反射的中枢在脊髓，为什么能被意识控制？", cards: [
      { caption: "大脑皮层第一运动区（中央前回）", art: <Art bg="#f2ecf6"><path d="M40 150 q0 -120 120 -120 q120 0 120 120z" fill="#e8c8d8" stroke="#a0507a" strokeWidth={3} /><path d="M160 32 q-10 60 10 118" stroke="#6b4ea0" strokeWidth={5} fill="none" /></Art> },
      { caption: "排尿反射：低级中枢在脊髓", art: <Art bg="#eef4f8"><path d="M160 20 V120" stroke="#a0507a" strokeWidth={8} /><ellipse cx={160} cy={145} rx={34} ry={22} fill="#f2e2b8" stroke="#a88a4a" strokeWidth={2} /></Art> },
    ] },
    guess: { question: "刺激大脑皮层中央前回的顶部，会引起哪里运动？", options: ["下肢", "头面部", "上肢"], right: 0, reveal: "第一运动区的代表区位置与躯体各部分的关系是倒置的：顶部控制下肢，下部控制头面部。" },
    tasks: [["运动代表区", "倒置的关系"], ["排尿反射", "高级调控低级"], ["各级中枢", "功能对应"]],
    blanks: [
      { text: ["躯体的运动受", "以及脑干、脊髓等的共同调控。"], options: ["大脑皮层", "小脑"] },
      { text: ["第一运动区代表区的位置与躯体各部分的关系是", "的。"], options: ["倒置", "一致"] },
      { text: ["调节呼吸、心脏功能的基本活动中枢在", "。"], options: ["脑干", "小脑"] },
      { text: ["排尿反射的低级中枢在", "。"], options: ["脊髓", "大脑皮层"] },
      { text: ["高级中枢调控低级中枢，体现了神经系统的", "调节。"], options: ["分级", "反馈"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["运动代表区", "排尿反射", "各级中枢"]} render={i => i === 0
      ? <TableSorter table={CORTEX_ITEMS} cats={CORTEX_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={cortex => ctx.complete(0, "代表区位置倒置；运动越精细（如手、舌）的部位，代表区的范围越大。", { cortex })} />
      : i === 1 ? <div className="space-y-3"><Brief>研究对象：<b>{URINE_CASES[u][0]}</b>。膀胱充盈后，</Brief>
        <Pick q="他（她）的排尿情况是" options={URINE_OUTCOMES} answer={URINE_CASES[u][1]} done={ctx.done[1]} onMiss={ctx.miss}
          onRight={urine => ctx.complete(1, "排尿反射的低级中枢在脊髓（腰骶部）；有意识地控制排尿，要靠大脑皮层的高级中枢经脊髓调控。", { urine })} /></div>
      : <TableSorter table={CENTER_ITEMS} cats={BRAIN_CENTERS} done={ctx.done[2]} onMiss={ctx.miss} onDone={centers => ctx.complete(2, "大脑皮层是调节机体活动的最高级中枢，脑干、小脑、下丘脑、脊髓各有分工。", { centers })} />} />,
  };
};

/* ---------------- 2.5 人脑的高级功能 ---------------- */
export const e1brain = (seed: number): LessonConfig => {
  const p = patientOf(seed);
  return {
    phenomenon: { question: "有的人中风后能听懂话却说不出来，有的人能说话却听不懂别人的话。这是为什么？", cards: [
      { caption: "大脑皮层的言语区（示意位置）", art: <Art bg="#f2ecf6"><path d="M40 150 q0 -120 120 -120 q120 0 120 120z" fill="#e8c8d8" stroke="#a0507a" strokeWidth={3} />{([["W", 130, 60], ["S", 90, 110], ["H", 180, 120], ["V", 240, 100]] as [string, number, number][]).map(([n, x, y]) => <g key={n}><circle cx={x} cy={y} r={14} fill="#fff" stroke="#6b4ea0" strokeWidth={2} /><text x={x} y={y + 5} fontSize={14} textAnchor="middle" fontWeight={700}>{n}</text></g>)}</Art> },
      { caption: "反复复习才能记得牢", art: <Art bg="#f6f0e0">{[0, 1, 2].map(k => <rect key={k} x={90 + k * 12} y={50 - k * 6} width={120} height={80} rx={6} fill="#fff" stroke="#a88a4a" strokeWidth={2} />)}</Art> },
    ] },
    guess: { question: "某人能看懂文字、听懂别人谈话，却不会讲话，受损的可能是", options: ["S 区", "H 区", "V 区"], right: 0, reveal: "S 区（运动性言语区）受损，患者不能讲话。" },
    tasks: [["言语区", "受损判断"], ["学习与记忆", "短时与长时"], ["语言功能", "大脑半球"]],
    blanks: [
      { text: ["语言功能与大脑皮层某些特定的区域有关，这些区域叫", "。"], options: ["言语区", "运动区"] },
      { text: ["不能讲话，是", "受损。"], options: ["S区", "W区"] },
      { text: ["听不懂别人的谈话，是", "受损。"], options: ["H区", "V区"] },
      { text: ["长时记忆可能与", "形态及功能的改变以及新突触的建立有关。"], options: ["突触", "细胞核"] },
      { text: ["大多数人主导语言功能的区域在大脑的", "。"], options: ["左半球", "右半球"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["言语区", "学习与记忆", "大脑半球"]} render={i => i === 0
      ? <div className="space-y-3"><Brief>某患者<b>{PATIENTS[p]}</b>。</Brief>
        <Pick q="受损的言语区最可能是" options={SPEECH_AREAS} answer={p} done={ctx.done[0]} onMiss={ctx.miss}
          onRight={area => ctx.complete(0, "W 区管书写，V 区管看懂文字，S 区管讲话，H 区管听懂话。", { area })} /></div>
      : i === 1 ? <TableSorter table={MEMORY_ITEMS} cats={MEMORY_KINDS} done={ctx.done[1]} onMiss={ctx.miss} onDone={memory => ctx.complete(1, "学习和记忆由多个脑区和神经通路参与；反复运用和强化有助于把短时记忆转化为长时记忆。", { memory })} />
      : <Pick q="大多数人主导语言功能的区域位于" options={{ left: "大脑的左半球", right: "大脑的右半球", both: "两个半球完全相同" }} answer="left" done={ctx.done[2]} onMiss={ctx.miss}
        onRight={side => ctx.complete(2, "大多数人的左半球主导语言功能和逻辑思维，右半球主要负责形象思维。", { side })} />} />,
  };
};
