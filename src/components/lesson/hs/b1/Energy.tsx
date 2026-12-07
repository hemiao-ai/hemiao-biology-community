"use client";
/** 必修 1 第 5~6 章：细胞的能量供应和利用、细胞的生命历程 */
import { useState } from "react";
import { LineChart, MultiPick, Note, NumAnswer, Pick, Sequencer, Slider, TaskTabs } from "@/components/bio/kit";
import {
  activity, AGING, AGING_ANSWER, ATP_ITEMS, ATP_KINDS, BUBBLES, C3C5, countTask, DEATH_ITEMS, DEATH_KINDS, ENZYMES, enzymeOf, GENE_KINDS, GENES, LIGHTS, lightTask,
  PHASE_ORDER, PHASES, PHOSPHATE, phosphateOf, PIGMENT_ORDER, PIGMENTS, RESP_COLORS, RESP_REAGENTS, RESP_TARGETS, respTarget, ROOT_TIP, ROOT_TIP_ORDER, STAGE_ITEMS, STAGES,
  SUDDEN, suddenAnswer, suddenOf, telomere, TOTIPOTENCY, TOTIPOTENCY_ANSWER, TUBES, yeastTask, type RespReagent, type Tube,
} from "@/lib/hs/b1/data";
import { Art } from "../../LabKit";
import type { LessonConfig, LessonCtx } from "../../LessonShell";
import { Brief, TableSorter, Two } from "../kit";

/* ---------------- 5.1 降低化学反应活化能的酶 ---------------- */
function Peroxide({ ctx }: { ctx: LessonCtx }) {
  const [seen, setSeen] = useState<Tube[]>([]);
  return <Two left={<svg viewBox="0 0 240 170" className="w-full">{(Object.keys(TUBES) as Tube[]).map((t, k) => <g key={t}>
      <rect x={20 + k * 56} y={30} width={30} height={110} rx={14} fill="#fff" stroke="#555" strokeWidth={2} /><rect x={22 + k * 56} y={80} width={26} height={58} rx={12} fill="#e4f0f6" />
      {seen.includes(t) && Array.from({ length: BUBBLES[t] }, (_, i) => <circle key={i} cx={28 + k * 56 + (i * 7) % 16} cy={130 - ((i * 13) % 50)} r={2.5} fill="#fff" stroke="#3a6a8a" />)}
      <text x={35 + k * 56} y={158} fontSize={8} textAnchor="middle">{["常温", "90℃", "FeCl₃", "肝脏"][k]}</text></g>)}</svg>}
    right={<><Brief>四支试管都加入 2 mL 过氧化氢溶液，分别处理后观察气泡。</Brief>
      <div className="flex flex-wrap gap-2">{(Object.keys(TUBES) as Tube[]).map(t => <button key={t} type="button" className="btn btn-sm btn-secondary" disabled={seen.includes(t)} onClick={() => setSeen(s => [...s, t])}>{TUBES[t]}</button>)}</div>
      {seen.length === 4 ? <Pick q="产生气泡最多、最快的是哪一支？" options={TUBES} answer="liver" done={ctx.done[0]} onMiss={ctx.miss}
        onRight={best => ctx.complete(0, "肝脏研磨液中的过氧化氢酶比 Fe³⁺ 催化效率高得多：酶降低活化能的作用更显著，具有高效性。", { best })} /> : <Note>四支试管都观察后再比较。</Note>}</>} />;
}
function Ph({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const e = enzymeOf(seed), [ph, setPh] = useState(5);
  return <Two left={<LineChart series={[{ pts: Array.from({ length: 13 }, (_, k) => [k + 1, activity(e, k + 1)] as [number, number]), color: "var(--accent)", label: ENZYMES[e].name }]} vLines={[{ x: ph, label: `pH ${ph}` }]} xMin={1} xMax={13} yMax={110} xLabel="pH" yLabel="相对活性（示意）" />}
    right={<><Slider label="调节 pH" value={ph} min={1} max={13} set={setPh} /><Note>当前相对活性：{activity(e, ph)}</Note>
      <NumAnswer label={`${ENZYMES[e].name}的最适 pH 约是多少？`} answer={ENZYMES[e].optimum} done={ctx.done[1]} onMiss={ctx.miss} hint="找曲线的最高点。"
        onRight={optimum => ctx.complete(1, "过酸、过碱都会使酶的空间结构遭到破坏而失活。", { optimum })} /></>} />;
}
export const h1enzyme = (seed: number): LessonConfig => ({
  phenomenon: { question: "过氧化氢在常温下分解得很慢，加一点肝脏研磨液却马上冒出大量气泡。为什么？", cards: [
    { caption: "加入肝脏研磨液的过氧化氢", art: <Art bg="#e4f0f6"><rect x={140} y={30} width={40} height={130} rx={18} fill="#fff" stroke="#555" strokeWidth={3} />{Array.from({ length: 14 }, (_, i) => <circle key={i} cx={150 + (i * 7) % 22} cy={140 - i * 7} r={4} fill="#fff" stroke="#3a6a8a" />)}</Art> },
    { caption: "唾液淀粉酶进入胃里还会工作吗？", art: <Art bg="#f6ecec"><path d="M100 50 q60 -30 120 20 q30 60 -40 90 q-80 10 -80 -110z" fill="#f2b8b0" /></Art> },
  ] },
  guess: { question: "酶能加快化学反应，是因为它", options: ["降低了化学反应的活化能", "为反应提供了能量", "提高了反应温度"], right: 0, reveal: "酶的作用是降低化学反应所需的活化能，本身不提供能量。" },
  tasks: [["比较过氧化氢分解", "高效性"], ["pH 与酶活性", "最适 pH"], ["专一性", "选择检测试剂"]],
  blanks: [
    { text: ["酶的作用机理是降低化学反应的", "。"], options: ["活化能", "温度"] },
    { text: ["与无机催化剂相比，酶具有", "。"], options: ["高效性", "稳定性"] },
    { text: ["一种酶只能催化一种或一类化学反应，这是", "。"], options: ["专一性", "多样性"] },
    { text: ["酶在", "温度和 pH 下活性最高。"], options: ["最适", "最高"] },
    { text: ["过酸、过碱或高温会使酶的", "遭到破坏。"], options: ["空间结构", "氨基酸序列"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["高效性", "pH", "专一性"]} render={i => i === 0 ? <Peroxide ctx={ctx} /> : i === 1 ? <Ph ctx={ctx} seed={seed} />
    : <Pick q="用淀粉酶分别处理淀粉溶液和蔗糖溶液，要证明酶的专一性，应选用哪种试剂检测？" options={{ fehling: "斐林试剂（检测是否产生还原糖）", iodine: "碘液", biuret: "双缩脲试剂" }} answer="fehling" done={ctx.done[2]} onMiss={ctx.miss}
      why={{ iodine: "碘液不能检测蔗糖是否被水解，两组都不会变蓝，无法区分。", biuret: "双缩脲试剂检测蛋白质，与糖的水解无关，而且淀粉酶本身就是蛋白质。" }}
      onRight={reagent => ctx.complete(2, "只有淀粉组出现砖红色沉淀：淀粉酶能水解淀粉，不能水解蔗糖。", { reagent })} />} />,
});

/* ---------------- 5.2 细胞的能量“货币”ATP ---------------- */
export const h1atp = (seed: number): LessonConfig => {
  const m = PHOSPHATE[phosphateOf(seed)];
  return {
    phenomenon: { question: "萤火虫尾部的荧光素发光需要能量。把 ATP 加到熄灭的萤火虫尾部研磨液里，会怎样？", cards: [
      { caption: "萤火虫的冷光", art: <Art bg="#1c2a3a">{[80, 160, 240].map(x => <circle key={x} cx={x} cy={90} r={10} fill="#e8f080" opacity={0.9} />)}</Art> },
      { caption: "ATP：腺苷 + 三个磷酸基团", art: <Art bg="#f4f0f6"><rect x={40} y={70} width={70} height={40} rx={8} fill="#6b4ea0" />{[150, 200, 250].map(x => <circle key={x} cx={x} cy={90} r={16} fill="#c9a24a" />)}<path d="M110 90 h24 M166 90 h18 M216 90 h18" stroke="#333" strokeWidth={3} strokeDasharray="4 2" /></Art> },
    ] },
    guess: { question: "加入 ATP 后，熄灭的研磨液", options: ["重新发光", "不发光", "变成蓝色"], right: 0, reveal: "ATP 是细胞生命活动的直接能源物质，加入后研磨液重新发光。" },
    tasks: [["ATP 的结构", "哪个键先断"], ["ATP 与 ADP", "合成与水解"], ["数一数", "特殊的化学键"]],
    blanks: [
      { text: ["ATP 中的 A 代表", "。"], options: ["腺苷", "腺嘌呤"] },
      { text: ["～代表一种", "。"], options: ["特殊的化学键", "肽键"] },
      { text: ["ATP 水解时，", "腺苷的那个特殊化学键先断裂。"], options: ["远离", "靠近"] },
      { text: ["ATP 水解生成", "和磷酸，释放能量。"], options: ["ADP", "AMP"] },
      { text: ["ATP 是细胞内流通的", "。"], options: ["能量货币", "储能物质"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["结构", "ATP 与 ADP", "数一数"]} render={i => i === 0
      ? <Two left={<svg viewBox="0 0 240 90" className="w-full"><rect x={10} y={25} width={60} height={40} rx={8} fill="#6b4ea0" /><text x={40} y={50} fill="#fff" fontSize={12} textAnchor="middle">腺苷</text>
          {[100, 150, 200].map(x => <g key={x}><circle cx={x} cy={45} r={14} fill="#c9a24a" /><text x={x} y={49} fontSize={11} textAnchor="middle">P</text></g>)}<path d="M70 45 h16" stroke="#333" strokeWidth={3} /><path d="M114 45 h22 M164 45 h22" stroke="#cc4130" strokeWidth={3} strokeDasharray="5 3" /></svg>}
        right={<Pick q="ATP 水解释放能量时，最容易断裂的是" options={{ far: "远离腺苷的那个特殊化学键", near: "靠近腺苷的特殊化学键", normal: "腺苷与磷酸之间的普通化学键" }} answer="far" done={ctx.done[0]} onMiss={ctx.miss}
          onRight={bond => ctx.complete(0, "远离 A 的特殊化学键容易断裂，也容易重新形成。", { bond })} />} />
      : i === 1 ? <TableSorter table={ATP_ITEMS} cats={ATP_KINDS} done={ctx.done[1]} onMiss={ctx.miss} onDone={atp => ctx.complete(1, "放能反应伴随 ATP 的合成，吸能反应伴随 ATP 的水解。", { atp })} />
      : <NumAnswer label={`1 分子 ${m.name}中含有几个特殊的化学键？`} unit="个" answer={m.bonds} done={ctx.done[2]} onMiss={ctx.miss} hint="ATP 有 3 个磷酸基团，相邻磷酸之间才是特殊的化学键。"
        onRight={bonds => ctx.complete(2, "ATP 有 2 个、ADP 有 1 个、AMP 没有特殊的化学键；AMP 是组成 RNA 的原料之一。", { bonds })} />} />,
  };
};

/* ---------------- 5.3 细胞呼吸的原理和应用 ---------------- */
function Yeast({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const target = respTarget(seed), [reagent, setReagent] = useState<RespReagent | null>(null);
  return <div className="space-y-3"><Brief>检测酵母菌在<b>{target === "co2" ? "有氧和无氧条件下都产生" : "无氧条件下产生"}</b>的 <b>{RESP_TARGETS[target]}</b>。先选试剂，再判断颜色变化。</Brief>
    <div className="flex flex-wrap gap-2">{(Object.keys(RESP_REAGENTS) as RespReagent[]).map(r => <button key={r} type="button" className="choice" aria-pressed={reagent === r} disabled={ctx.done[0]} onClick={() => setReagent(r)}>{RESP_REAGENTS[r]}</button>)}</div>
    {reagent && <Pick q={`加入${RESP_REAGENTS[reagent]}后，颜色会`} options={RESP_COLORS} answer={target === "co2" ? "btbYellow" : "grayGreen"} done={ctx.done[0]}
      onMiss={t => ctx.miss(reagent !== (target === "co2" ? "btb" : "dichromate") ? `${RESP_REAGENTS[reagent]}不能检测${RESP_TARGETS[target]}，换一种试剂。` : t)}
      onRight={color => reagent === (target === "co2" ? "btb" : "dichromate") ? ctx.complete(0, target === "co2" ? "CO₂ 使溴麝香草酚蓝溶液由蓝变绿再变黄（也可用澄清石灰水）。" : "橙色的酸性重铬酸钾溶液与酒精反应变成灰绿色。", { reagent, color }) : ctx.miss("试剂选错了。")} />}
  </div>;
}
export const h1resp = (seed: number): LessonConfig => {
  const y = yeastTask(seed);
  return {
    phenomenon: { question: "酿酒时要先通气再密封，酒才酿得好。酵母菌在有氧和无氧时有什么不同？", cards: [
      { caption: "密封的酒坛", art: <Art bg="#f4ead8"><path d="M110 50 h100 q30 30 20 100 h-140 q-10 -70 20 -100z" fill="#a8743a" /><rect x={130} y={36} width={60} height={16} fill="#5a4a3a" /></Art> },
      { caption: "线粒体：有氧呼吸的主要场所", art: <Art bg="#f6ecec"><ellipse cx={160} cy={90} rx={120} ry={50} fill="#f2a28e" stroke="#a84a3a" strokeWidth={3} /><path d="M60 90 q20 -30 40 0 q20 30 40 0 q20 -30 40 0 q20 30 40 0 q20 -30 30 0" stroke="#a84a3a" strokeWidth={3} fill="none" /></Art> },
    ] },
    guess: { question: "酵母菌在无氧条件下分解葡萄糖，产物是", options: ["酒精和 CO₂", "乳酸", "CO₂ 和水"], right: 0, reveal: "酵母菌无氧呼吸产生酒精和 CO₂，有氧呼吸产生 CO₂ 和水。" },
    tasks: [["检测产物", "试剂与颜色"], ["三个阶段", "场所"], ["计算", "两种呼吸各消耗多少"]],
    blanks: [
      { text: ["有氧呼吸的主要场所是", "。"], options: ["线粒体", "叶绿体"] },
      { text: ["酵母菌有氧呼吸和无氧呼吸都产生", "。"], options: ["CO₂", "酒精"] },
      { text: ["用酸性重铬酸钾检测", "。"], options: ["酒精", "CO₂"] },
      { text: ["无氧呼吸的场所是", "。"], options: ["细胞质基质", "线粒体基质"] },
      { text: ["无氧呼吸只释放", "能量，大部分能量储存在酒精或乳酸中。"], options: ["少量", "大量"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["检测产物", "三个阶段", "计算"]} render={i => i === 0 ? <Yeast ctx={ctx} seed={seed} />
      : i === 1 ? <TableSorter table={STAGE_ITEMS} cats={STAGES} done={ctx.done[1]} onMiss={ctx.miss} onDone={stages => ctx.complete(1, "第一阶段在细胞质基质，第二、三阶段在线粒体；第三阶段释放的能量最多。", { stages })} />
      : <Two left={<Brief>有氧呼吸：C₆H₁₂O₆ + 6O₂ + 6H₂O → 6CO₂ + 12H₂O + 能量<br />无氧呼吸：C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂ + 少量能量</Brief>}
        right={<NumAnswer label={`酵母菌在一段时间内消耗 O₂ ${y.o2} mol，释放 CO₂ ${y.co2} mol。无氧呼吸消耗的葡萄糖是有氧呼吸的几倍？`} unit="倍" answer={y.times} done={ctx.done[2]} onMiss={ctx.miss}
          hint="有氧呼吸消耗的 O₂ 与产生的 CO₂ 相等；多出来的 CO₂ 来自无氧呼吸。"
          onRight={times => ctx.complete(2, `有氧呼吸消耗葡萄糖 ${y.o2 / 6} mol，无氧呼吸消耗 ${(y.co2 - y.o2) / 2} mol。`, { times })} />} />} />,
  };
};

/* ---------------- 5.4 光合作用与能量转化 ---------------- */
function Light({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = lightTask(seed);
  return <Two left={<><LineChart series={[{ pts: LIGHTS.map(l => [l, t.rate(l) + t.resp] as [number, number]), color: "var(--accent)", label: "光合作用产生 O₂（总）" }]} hLines={[{ y: t.resp, label: "呼吸作用消耗 O₂", color: "var(--danger)" }]} xMax={12} yMax={t.k * 9} xLabel="光照强度（klx）" yLabel="O₂ 速率（示意）" />
    <table className="w-full text-xs"><tbody><tr><td className="label">光照</td>{LIGHTS.map(l => <td key={l} className="num text-center">{l}</td>)}</tr><tr><td className="label">净释放</td>{LIGHTS.map(l => <td key={l} className="num text-center font-bold">{t.rate(l)}</td>)}</tr></tbody></table></>}
    right={<NumAnswer label="光合作用强度等于呼吸作用强度时的光照强度（光补偿点）是多少？" unit="klx" answer={t.comp} done={ctx.done[1]} onMiss={ctx.miss} hint="净释放速率为 0 时，光合作用产生的 O₂ 正好被呼吸作用消耗。"
      onRight={comp => ctx.complete(1, "光照强度低于光补偿点时植物不能积累有机物；达到一定强度后光合速率不再增加（光饱和）。", { comp })} />} />;
}
export const h1photo = (seed: number): LessonConfig => {
  const sudden = suddenOf(seed);
  return {
    phenomenon: { question: "树叶在秋天变黄，绿叶里到底有几种色素？光合作用又是怎样把光能变成化学能的？", cards: [
      { caption: "色素滤纸条上的四条色素带", art: <Art bg="#fdfbf2"><rect x={140} y={10} width={40} height={160} fill="#fff" stroke="#999" />{[["#f0a030", 40], ["#e8d040", 60], ["#2a8a5a", 90], ["#9ab830", 115]].map(([c, y]) => <rect key={y as number} x={142} y={y as number} width={36} height={8} fill={c as string} />)}</Art> },
      { caption: "秋天变黄的叶子", art: <Art bg="#f6eedc">{[90, 160, 230].map((x, k) => <ellipse key={x} cx={x} cy={90} rx={30} ry={18} fill={["#e8c040", "#d8a030", "#9ab830"][k]} transform={`rotate(${k * 20 - 20} ${x} 90)`} />)}</Art> },
    ] },
    guess: { question: "光合作用中，光能首先在哪里被转化？", options: ["叶绿体的类囊体薄膜", "叶绿体基质", "线粒体"], right: 0, reveal: "光反应在类囊体薄膜上进行，把光能转化为 ATP 和 NADPH 中的化学能；暗反应在叶绿体基质中进行。" },
    tasks: [["色素分离", "色素带的顺序"], ["光照强度", "找光补偿点"], ["突然变化", "C₃ 和 C₅"]],
    blanks: [
      { text: ["提取绿叶中的色素用", "。"], options: ["无水乙醇", "清水"] },
      { text: ["滤纸条上扩散最快的色素是", "。"], options: ["胡萝卜素", "叶绿素 b"] },
      { text: ["光反应的场所是", "。"], options: ["类囊体薄膜", "叶绿体基质"] },
      { text: ["暗反应的场所是", "。"], options: ["叶绿体基质", "类囊体薄膜"] },
      { text: ["光合速率等于呼吸速率时的光照强度叫", "。"], options: ["光补偿点", "光饱和点"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["色素", "光照强度", "C₃ 与 C₅"]} render={i => i === 0
      ? <div className="space-y-3"><Brief>纸层析后，从滤纸条上方（离滤液细线最远）往下依次排列四条色素带。</Brief>
        <Sequencer cards={PIGMENTS} answer={PIGMENT_ORDER} seed={seed} done={ctx.done[0]} onMiss={ctx.miss}
          onDone={pigments => ctx.complete(0, "溶解度越高的色素随层析液扩散得越快；叶绿素 a 的色素带最宽，含量最多。", { pigments })} /></div>
      : i === 1 ? <Light ctx={ctx} seed={seed} />
      : <Pick q={`正在进行光合作用的植物${SUDDEN[sudden]}，短时间内叶绿体中 C₃ 和 C₅ 的含量会`} options={C3C5} answer={suddenAnswer(sudden)} done={ctx.done[2]} onMiss={ctx.miss}
        onRight={c3 => ctx.complete(2, sudden === "light" ? "光反应停止，ATP 和 NADPH 减少，C₃ 的还原受阻而积累，C₅ 的再生减少。" : "CO₂ 减少，C₅ 固定 CO₂ 生成 C₃ 的过程减弱，C₃ 减少、C₅ 积累。", { c3 })} />} />,
  };
};

/* ---------------- 6.1 细胞的增殖 ---------------- */
function Counts({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = countTask(seed), [chrom, setChrom] = useState<number | null>(null), name = { pro: "前期", meta: "中期", ana: "后期" }[t.phase];
  return <div className="space-y-3"><Brief>某生物体细胞中有 <b>{t.n2}</b> 条染色体。处于有丝分裂<b>{name}</b>的细胞中：</Brief>
    {chrom === null ? <NumAnswer label="染色体有多少条？" unit="条" answer={t.chrom} done={false} onMiss={ctx.miss} hint="染色体数目以着丝粒数为准；后期着丝粒分裂，数目加倍。" onRight={setChrom} />
      : <NumAnswer label="核 DNA 分子有多少个？" unit="个" answer={t.dna} done={ctx.done[2]} onMiss={ctx.miss} hint="间期 DNA 已经复制，到末期结束前核 DNA 都是体细胞的 2 倍。"
        onRight={dna => ctx.complete(2, "前期、中期每条染色体含两条姐妹染色单体；后期着丝粒分裂，染色体数目加倍。", { chrom, dna })} />}</div>;
}
export const h1mitosis = (seed: number): LessonConfig => ({
  phenomenon: { question: "一个受精卵长成由几十万亿个细胞组成的人体，细胞是怎样一分为二、又保证遗传物质不变的？", cards: [
    { caption: "洋葱根尖分生区：细胞呈正方形、排列紧密", art: <Art bg="#f6f0f6">{Array.from({ length: 24 }, (_, i) => <g key={i}><rect x={40 + (i % 6) * 40} y={20 + Math.floor(i / 6) * 36} width={36} height={32} fill="#f2e4f0" stroke="#8a5a8a" /><circle cx={58 + (i % 6) * 40} cy={36 + Math.floor(i / 6) * 36} r={7} fill="#6b4ea0" /></g>)}</Art> },
    { caption: "染色体排列在赤道板上", art: <Art bg="#f4f0f6"><ellipse cx={160} cy={90} rx={90} ry={60} fill="#f6eaf6" stroke="#8a5a8a" strokeWidth={2} />{[60, 75, 90, 105, 120].map(y => <path key={y} d={`M152 ${y} l16 0`} stroke="#6b4ea0" strokeWidth={6} strokeLinecap="round" />)}</Art> },
  ] },
  guess: { question: "有丝分裂中，染色体数目加倍发生在", options: ["后期，着丝粒分裂时", "间期，DNA 复制时", "末期"], right: 0, reveal: "间期 DNA 复制使 DNA 加倍，染色体数目不变；后期着丝粒分裂，染色体数目才加倍。" },
  tasks: [["细胞周期", "各时期的特点"], ["根尖装片", "制作步骤"], ["数一数", "染色体与 DNA"]],
  blanks: [
    { text: ["细胞周期中时间最长的是", "。"], options: ["间期", "分裂期"] },
    { text: ["后期", "分裂，姐妹染色单体分开。"], options: ["着丝粒", "核膜"] },
    { text: ["中期染色体的着丝粒排列在", "上。"], options: ["赤道板", "细胞板"] },
    { text: ["制作根尖装片的第一步是", "。"], options: ["解离", "染色"] },
    { text: ["观察有丝分裂应找根尖的", "细胞。"], options: ["分生区", "成熟区"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["细胞周期", "根尖装片", "数一数"]} render={i => i === 0
    ? <Sequencer cards={PHASES} answer={PHASE_ORDER} seed={seed} done={ctx.done[0]} onMiss={ctx.miss} onDone={phases => ctx.complete(0, "间期为分裂期做准备，分裂期分为前、中、后、末四个时期。", { phases })} />
    : i === 1 ? <Sequencer cards={ROOT_TIP} answer={ROOT_TIP_ORDER} seed={seed + 1} done={ctx.done[1]} onMiss={ctx.miss} onDone={roottip => ctx.complete(1, "先解离再漂洗，否则解离液会影响染色；看到的细胞都已被杀死固定。", { roottip })} />
    : <Counts ctx={ctx} seed={seed} />} />,
});

/* ---------------- 6.2 细胞的分化 ---------------- */
export const h1differ = (): LessonConfig => ({
  phenomenon: { question: "同一个受精卵分裂产生的细胞，有的成了神经细胞，有的成了肌细胞。它们的基因一样吗？", cards: [
    { caption: "神经细胞、肌细胞、红细胞", art: <Art bg="#f6f0ec"><circle cx={70} cy={90} r={18} fill="#c8a0d8" /><path d="M70 90 l-40 -40 M70 90 l50 -30 M70 90 l0 60" stroke="#8a5a8a" strokeWidth={3} /><rect x={140} y={70} width={70} height={30} rx={14} fill="#e8909a" /><circle cx={260} cy={90} r={20} fill="#cc4130" /></Art> },
    { caption: "胡萝卜韧皮部细胞长成完整植株", art: <Art bg="#eef4e6"><path d="M160 150 l-10 -80 l10 -20 l10 20z" fill="#f0a030" /><path d="M160 50 q-30 -30 -40 -10 M160 50 q30 -30 40 -10" stroke="#4a8a3a" strokeWidth={5} fill="none" /></Art> },
  ] },
  guess: { question: "同一个人的神经细胞和肌细胞，所含的遗传信息", options: ["相同", "不同", "肌细胞更多"], right: 0, reveal: "它们来自同一个受精卵，遗传信息相同；形态功能不同是基因选择性表达的结果。" },
  tasks: [["分化的实质", "基因表达"], ["基因归类", "管家基因与特定基因"], ["全能性", "实例判断"]],
  blanks: [
    { text: ["细胞分化的实质是基因的", "。"], options: ["选择性表达", "改变"] },
    { text: ["细胞分化过程中", "一般不变。"], options: ["遗传物质", "细胞形态"] },
    { text: ["已分化的细胞仍然具有发育成完整个体的潜能，叫细胞的", "。"], options: ["全能性", "多样性"] },
    { text: ["克隆羊说明已分化的动物细胞的", "具有全能性。"], options: ["细胞核", "细胞质"] },
    { text: ["动物和人体内保留着少量具有分裂和分化能力的细胞，叫", "。"], options: ["干细胞", "癌细胞"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["实质", "基因表达", "全能性"]} render={i => i === 0
    ? <Pick q="细胞分化的实质是" options={{ express: "在个体发育中，不同细胞中遗传信息的表达情况不同", lose: "细胞丢失了部分基因", mutate: "基因发生了突变" }} answer="express" done={ctx.done[0]} onMiss={ctx.miss}
      onRight={essence => ctx.complete(0, "细胞分化是基因选择性表达的结果，遗传物质没有改变。", { essence })} />
    : i === 1 ? <TableSorter table={GENES} cats={GENE_KINDS} done={ctx.done[1]} onMiss={ctx.miss} onDone={genes => ctx.complete(1, "维持细胞基本生命活动的基因在所有细胞中都表达，决定特定功能的基因只在特定细胞中表达。", { genes })} />
    : <MultiPick q="下列实例中，能体现细胞（或细胞核）全能性的是（选出全部）" options={TOTIPOTENCY} answer={[...TOTIPOTENCY_ANSWER]} done={ctx.done[2]} onMiss={ctx.miss}
      onRight={totipotent => ctx.complete(2, "全能性要发育成完整个体（或分化出各种细胞）；种子萌发是正常发育，造血干细胞没有发育成个体。", { totipotent })} />} />,
});

/* ---------------- 6.3 细胞的衰老和死亡 ---------------- */
export const h1aging = (): LessonConfig => ({
  phenomenon: { question: "老人的皮肤会起皱、长老年斑，蝌蚪长大后尾巴会消失。细胞的衰老和死亡都是坏事吗？", cards: [
    { caption: "蝌蚪的尾在发育中逐渐消失", art: <Art bg="#e4f0f6"><ellipse cx={130} cy={90} rx={36} ry={26} fill="#3a4a3a" /><path d="M166 90 q50 -20 100 0" stroke="#3a4a3a" strokeWidth={10} fill="none" opacity={0.4} /></Art> },
    { caption: "染色体末端的端粒", art: <Art bg="#f4f0f6"><rect x={60} y={80} width={200} height={20} rx={10} fill="#8a5a8a" /><rect x={60} y={80} width={24} height={20} rx={10} fill="#f0a030" /><rect x={236} y={80} width={24} height={20} rx={10} fill="#f0a030" /></Art> },
  ] },
  guess: { question: "蝌蚪尾的消失属于", options: ["细胞凋亡", "细胞坏死", "细胞衰老"], right: 0, reveal: "细胞凋亡是由基因决定的细胞自动结束生命的过程，对生物体是有利的。" },
  tasks: [["衰老细胞", "有哪些特征"], ["凋亡与坏死", "区分"], ["衰老的原因", "端粒学说"]],
  blanks: [
    { text: ["衰老细胞内多种酶的活性", "。"], options: ["降低", "升高"] },
    { text: ["衰老细胞的细胞核体积", "。"], options: ["增大", "减小"] },
    { text: ["由基因决定的细胞自动结束生命的过程叫细胞", "。"], options: ["凋亡", "坏死"] },
    { text: ["细胞凋亡受", "的调控。"], options: ["基因", "环境温度"] },
    { text: ["", "学说认为端粒 DNA 随分裂次数增加而缩短。"], options: ["端粒", "自由基"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["衰老特征", "凋亡与坏死", "端粒"]} render={i => i === 0
    ? <MultiPick q="下列属于衰老细胞特征的是（选出全部）" options={AGING} answer={[...AGING_ANSWER]} done={ctx.done[0]} onMiss={ctx.miss} onRight={aging => ctx.complete(0, "衰老细胞代谢减慢；无限增殖是癌细胞的特征。", { aging })} />
    : i === 1 ? <TableSorter table={DEATH_ITEMS} cats={DEATH_KINDS} done={ctx.done[1]} onMiss={ctx.miss} onDone={death => ctx.complete(1, "细胞凋亡是正常的生理过程，细胞坏死是不利因素引起的病理性死亡。", { death })} />
    : <Two left={<LineChart series={[{ pts: Array.from({ length: 11 }, (_, k) => [k * 5, telomere(k * 5)] as [number, number]), color: "var(--accent-3)", label: "端粒长度（kb，示意）" }]} xMax={50} yMax={16} xLabel="细胞分裂次数" yLabel="端粒长度" />}
      right={<Pick q="这条曲线支持哪种解释细胞衰老的学说？" options={{ telomere: "端粒学说：端粒随分裂缩短，损伤内侧正常 DNA", radical: "自由基学说：自由基攻击生物膜、DNA 和蛋白质" }} answer="telomere" done={ctx.done[2]} onMiss={ctx.miss}
        onRight={theory => ctx.complete(2, "目前普遍接受的有自由基学说和端粒学说，这条曲线说明的是端粒学说。", { theory })} />} />} />,
});
