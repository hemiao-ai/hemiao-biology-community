"use client";
/** 必修 1 第 1~2 章：走近细胞、组成细胞的分子 */
import { useState } from "react";
import { LineChart, MultiPick, Note, NumAnswer, Pick, Sequencer, TaskTabs } from "@/components/bio/kit";
import {
  aminoAnswer, CELL_KINDS, CELL_THEORY, CELL_THEORY_ORDER, detect, ELEMENT_KINDS, ELEMENTS, ENERGY, fatGrams, HIGH_POWER, HIGH_POWER_ORDER, imageAt, ION_SYMPTOMS, IONS,
  LEVELS, levelOrganism, LIPID_KINDS, LIPIDS, MICROBES, MOLECULES, moleculeSet, NA_ITEMS, NA_KINDS, NA_ORGANISMS, naOrganism, ORGANISMS, peptideTask, QUADRANTS, REAGENTS,
  SAMPLES, sampleOf, SHARED_ANSWER, SHARED_PARTS, SUGAR_KINDS, SUGARS, WATER_ITEMS, WATER_KINDS, waterRatio, type Level, type Quadrant, type Reagent,
} from "@/lib/hs/b1/data";
import { Art } from "../../LabKit";
import type { LessonConfig, LessonCtx } from "../../LessonShell";
import { Brief, TableSorter, Two } from "../kit";

/* ---------------- 1.1 细胞是生命活动的基本单位 ---------------- */
export const h1cell = (seed: number): LessonConfig => {
  const org = levelOrganism(seed);
  return {
    phenomenon: { question: "一只草履虫能独立生活，大熊猫却要由亿万个细胞分工合作。生命活动为什么都离不开细胞？", cards: [
      { caption: "草履虫：一个细胞就能运动、摄食、分裂", art: <Art bg="#dcefe6"><ellipse cx={160} cy={90} rx={90} ry={36} fill="#b8e0c8" stroke="#3f7d3a" strokeWidth={3} /><circle cx={150} cy={88} r={12} fill="#6b4ea0" /></Art> },
      { caption: "胡克在显微镜下看到的木栓“小室”", art: <Art bg="#f4ead8">{Array.from({ length: 24 }, (_, i) => <rect key={i} x={40 + (i % 6) * 40} y={30 + Math.floor(i / 6) * 32} width={36} height={28} fill="none" stroke="#8a6a3a" strokeWidth={2} />)}</Art> },
    ] },
    guess: { question: "病毒没有细胞结构，它能不能离开细胞独立生活？", options: ["能，只要有营养", "不能，只有寄生在活细胞里才能增殖", "能，它比细胞更简单"], right: 1, reveal: "病毒只有寄生在活细胞中才能进行生命活动，细胞是生命活动的基本单位。" },
    tasks: [["细胞学说", "建立的过程"], ["结构层次", "生命系统"], ["病毒与细胞", "生命活动离不开细胞"]],
    blanks: [
      { text: ["细胞学说主要由", "建立。"], options: ["施莱登和施旺", "胡克和列文虎克"] },
      { text: ["细胞学说揭示了动物和植物的", "。"], options: ["统一性", "差异性"] },
      { text: ["新细胞是由", "分裂产生的。"], options: ["老细胞", "无机物"] },
      { text: ["生命系统最基本的结构层次是", "。"], options: ["细胞", "个体"] },
      { text: ["病毒的生命活动离不开", "。"], options: ["活细胞", "氧气"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["细胞学说", "结构层次", "病毒"]} render={i => i === 0
      ? <div className="space-y-3"><Brief>按时间先后，把这些科学家的工作排一排。</Brief>
        <Sequencer cards={CELL_THEORY} answer={CELL_THEORY_ORDER} seed={seed} done={ctx.done[0]} onMiss={ctx.miss}
          onDone={theory => ctx.complete(0, "细胞学说的建立经历了器官、组织、细胞水平的认识过程，是在不断修正中发展的。", { theory })} /></div>
      : i === 1 ? <Levels ctx={ctx} org={org} />
      : <Pick q="把病毒放在营养齐全的培养基上，它会怎样？" options={{ grow: "大量繁殖", host: "不能增殖，只有侵入活细胞才能增殖", die: "变成细胞" }} answer="host" done={ctx.done[2]} onMiss={ctx.miss}
        onRight={virus => ctx.complete(2, "病毒没有细胞结构，只能寄生在活细胞里。生命活动离不开细胞。", { virus })} />} />,
  };
};
function Levels({ ctx, org }: { ctx: LessonCtx; org: keyof typeof ORGANISMS }) {
  return <MultiPick q={`${ORGANISMS[org].name}具有下列哪些生命系统的结构层次？（选出全部）`} options={LEVELS} answer={[...ORGANISMS[org].levels] as Level[]} done={ctx.done[1]} onMiss={ctx.miss}
    cta="检查" onRight={levels => ctx.complete(1, org === "bamboo" ? "植物没有“系统”这一层次。" : org === "paramecium" ? "单细胞生物的一个细胞就是一个个体。" : "动物具有细胞、组织、器官、系统、个体各个层次。", { levels })} />;
}

/* ---------------- 1.2 细胞的多样性和统一性 ---------------- */
function HighPower({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const q = imageAt(seed), [steps, setSteps] = useState<string[] | null>(null);
  const pos: Record<Quadrant, [number, number]> = { ul: [60, 50], ur: [140, 50], ll: [60, 130], lr: [140, 130] };
  return <Two left={<svg viewBox="0 0 200 180" className="w-full max-w-xs"><circle cx={100} cy={90} r={80} fill="#fdfbf2" stroke="#333" strokeWidth={4} />
    {!steps && <g transform={`translate(${pos[q][0]} ${pos[q][1]})`}><ellipse rx={20} ry={12} fill="#b8e0c8" stroke="#3f7d3a" /><circle r={4} fill="#6b4ea0" /></g>}
    {steps && <g transform="translate(100 90)"><ellipse rx={44} ry={26} fill="#b8e0c8" stroke="#3f7d3a" strokeWidth={2} /><circle r={9} fill="#6b4ea0" /></g>}</svg>}
    right={!steps ? <Pick q={`低倍镜下，要观察的细胞在视野的${QUADRANTS[q]}。要把它移到视野中央，装片应向哪个方向移动？`} options={QUADRANTS} answer={q} done={false} onMiss={ctx.miss}
      onRight={() => setSteps([])} />
      : <><Brief>物像移到中央了。把从低倍镜到高倍镜观察的完整步骤排好顺序。</Brief>
        <Sequencer cards={HIGH_POWER} answer={HIGH_POWER_ORDER} seed={seed} done={ctx.done[0]} onMiss={ctx.miss}
          onDone={steps => ctx.complete(0, "显微镜成倒像：物像偏向哪里，装片就往哪里移。换高倍镜后只能调细准焦螺旋。", { steps, move: q })} /></>} />;
}
export const h1diverse = (seed: number): LessonConfig => ({
  phenomenon: { question: "细菌、酵母菌和人的口腔上皮细胞形态各异，它们有没有共同之处？", cards: [
    { caption: "大肠杆菌：没有成形的细胞核", art: <Art bg="#eef4e6">{[70, 150, 230].map(x => <rect key={x} x={x - 30} y={70} width={60} height={30} rx={15} fill="#c9d8a4" stroke="#6a7a3a" strokeWidth={2} />)}</Art> },
    { caption: "酵母菌：有以核膜为界限的细胞核", art: <Art bg="#f2ecdc">{[100, 200].map(x => <g key={x}><ellipse cx={x} cy={90} rx={40} ry={32} fill="#f2e2b8" stroke="#a88a4a" strokeWidth={2} /><circle cx={x} cy={90} r={10} fill="#6b4ea0" /></g>)}</Art> },
  ] },
  guess: { question: "细菌和酵母菌最主要的区别是", options: ["有没有细胞膜", "有没有以核膜为界限的细胞核", "有没有核糖体"], right: 1, reveal: "原核细胞没有以核膜为界限的细胞核，真核细胞有。" },
  tasks: [["使用高倍镜", "移装片、换物镜"], ["原核与真核", "给生物归类"], ["统一性", "共有的结构"]],
  blanks: [
    { text: ["换高倍镜前，先把物像移到视野", "。"], options: ["中央", "边缘"] },
    { text: ["换高倍镜后只能调节", "。"], options: ["细准焦螺旋", "粗准焦螺旋"] },
    { text: ["原核细胞没有以", "为界限的细胞核。"], options: ["核膜", "细胞膜"] },
    { text: ["原核细胞唯一的细胞器是", "。"], options: ["核糖体", "线粒体"] },
    { text: ["原核细胞和真核细胞都有细胞膜、细胞质和 DNA，体现了细胞的", "。"], options: ["统一性", "多样性"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["高倍镜", "原核与真核", "共同结构"]} render={i => i === 0 ? <HighPower ctx={ctx} seed={seed} />
    : i === 1 ? <TableSorter table={MICROBES} cats={CELL_KINDS} done={ctx.done[1]} onMiss={ctx.miss}
      onDone={kinds => ctx.complete(1, "细菌、蓝细菌（包括发菜）是原核生物；酵母菌、霉菌等真菌和衣藻、草履虫是真核生物。", { kinds })} />
    : <MultiPick q="原核细胞和真核细胞都具有的结构是（选出全部）" options={SHARED_PARTS} answer={[...SHARED_ANSWER]} done={ctx.done[2]} onMiss={ctx.miss}
      onRight={shared => ctx.complete(2, "两类细胞都有细胞膜、细胞质、核糖体，都以 DNA 作为遗传物质。", { shared })} />} />,
});

/* ---------------- 2.1 细胞中的元素和化合物 ---------------- */
function Detect({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const s = sampleOf(seed), [reagent, setReagent] = useState<Reagent | null>(null), [heat, setHeat] = useState(false), [shown, setShown] = useState<string | null>(null);
  const res = reagent ? detect(s, reagent, heat) : null;
  return <Two left={<svg viewBox="0 0 200 180" className="w-full max-w-xs"><rect x={78} y={20} width={44} height={140} rx={20} fill="#fff" stroke="#555" strokeWidth={3} />
      <rect x={81} y={80} width={38} height={77} rx={16} fill={!shown ? "#e8e0c8" : shown.includes("砖红") ? "#b5502a" : shown.includes("橘黄") ? "#f0a030" : shown.includes("紫") ? "#7a4aa0" : shown.startsWith("蓝") && reagent === "iodine" ? "#2a3a8a" : "#8ab4e0"} />
      {heat && <path d="M60 170 h80" stroke="#cc4130" strokeWidth={4} />}</svg>}
    right={<><Brief>检测<b>{SAMPLES[s].name}</b>中含量较多的有机物。选择试剂，需要时水浴加热，看颜色变化。</Brief>
      <div className="flex flex-wrap gap-2">{(Object.keys(REAGENTS) as Reagent[]).map(r => <button key={r} type="button" className="choice" aria-pressed={reagent === r} disabled={ctx.done[1]} onClick={() => { setReagent(r); setShown(null); }}>{REAGENTS[r]}</button>)}</div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={heat} disabled={ctx.done[1]} onChange={e => { setHeat(e.target.checked); setShown(null); }} />50～65 ℃ 水浴加热约 2 分钟</label>
      {!ctx.done[1] && <button type="button" className="btn btn-sm" disabled={!reagent} onClick={() => {
        if (!res || !reagent) return; setShown(res.color);
        if (res.ok) ctx.complete(1, `出现${res.color}。${reagent === "fehling" ? "斐林试剂检测还原糖要水浴加热。" : ""}`, { reagent, heat });
        else ctx.miss(`颜色：${res.color}。没有出现预期的反应，换一种试剂或检查条件。`);
      }}>观察颜色</button>}
      {shown && <Note>现象：{shown}</Note>}</>} />;
}
export const h1elements = (seed: number): LessonConfig => ({
  phenomenon: { question: "玉米和人体的元素种类大体相同，含量却差别很大。怎样检测食物里有哪些有机物？", cards: [
    { caption: "组成细胞的元素在无机自然界都能找到", art: <Art bg="#eef0f6">{["C", "H", "O", "N", "P", "S"].map((e, i) => <g key={e}><circle cx={50 + i * 44} cy={90} r={18} fill="#fff" stroke="#6b4ea0" strokeWidth={2} /><text x={50 + i * 44} y={96} textAnchor="middle" fontSize={16} fontWeight={700}>{e}</text></g>)}</Art> },
    { caption: "苹果、花生、豆浆、马铃薯", art: <Art bg="#f6eedc">{[["#cc4130", 70], ["#c9a24a", 130], ["#f4f0e0", 190], ["#a88a4a", 250]].map(([c, x]) => <circle key={x as number} cx={x as number} cy={95} r={24} fill={c as string} stroke="#555" />)}</Art> },
  ] },
  guess: { question: "检测苹果汁中的还原糖，加入斐林试剂后还需要", options: ["水浴加热", "加碘液", "放到冰箱里"], right: 0, reveal: "斐林试剂与还原糖在 50～65 ℃ 水浴加热条件下生成砖红色沉淀。" },
  tasks: [["元素归类", "大量与微量"], ["检测有机物", "选试剂、看颜色"], ["含量最多", "化合物的含量"]],
  blanks: [
    { text: ["C、H、O、N、P、S、K、Ca、Mg 属于", "元素。"], options: ["大量", "微量"] },
    { text: ["检测还原糖用", "，"], options: ["斐林试剂", "双缩脲试剂"] },
    { text: ["而且需要", "。"], options: ["水浴加热", "冷藏"] },
    { text: ["蛋白质与双缩脲试剂发生作用，产生", "反应。"], options: ["紫色", "蓝色"] },
    { text: ["细胞中含量最多的有机物是", "。"], options: ["蛋白质", "糖类"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["元素", "检测", "含量"]} render={i => i === 0
    ? <TableSorter table={ELEMENTS} cats={ELEMENT_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={elements => ctx.complete(0, "微量元素含量很少，但作用不可缺少。", { elements })} />
    : i === 1 ? <Detect ctx={ctx} seed={seed} />
    : <Pick q="活细胞中含量最多的有机物是" options={{ protein: "蛋白质", sugar: "糖类", fat: "脂质" }} answer="protein" done={ctx.done[2]} onMiss={ctx.miss}
      onRight={most => ctx.complete(2, "活细胞中含量最多的化合物是水，含量最多的有机物是蛋白质。", { most })} />} />,
});

/* ---------------- 2.2 细胞中的无机物 ---------------- */
function Winter({ ctx }: { ctx: LessonCtx }) {
  const months = ["9月", "10月", "11月", "12月", "1月", "2月"];
  return <Two left={<LineChart series={[{ pts: months.map((_, m) => [m, waterRatio(m)]), color: "var(--accent)", label: "自由水 / 结合水" }, { pts: months.map((_, m) => [m, 1 + m * 0.6]), color: "var(--accent-2)", label: "抗寒能力（相对）", dash: true }]}
    xMax={5} yMax={5} xLabel="月份（9 月起）" yLabel="比值 / 相对值（示意）" />}
    right={<Pick q="冬小麦越冬时，细胞中自由水与结合水的比值会" options={{ up: "升高", down: "降低", same: "不变" }} answer="down" done={ctx.done[1]} onMiss={ctx.miss}
      onRight={winter => ctx.complete(1, "自由水比例降低，代谢减慢，抗寒等抗逆能力增强。", { winter })} />} />;
}
export const h1water = (): LessonConfig => ({
  phenomenon: { question: "晒干的种子还能发芽，烘烤过的种子就不能了。它们失去的水有什么不同？", cards: [
    { caption: "晒干的小麦种子仍能萌发", art: <Art bg="#f6eedc">{Array.from({ length: 8 }, (_, i) => <ellipse key={i} cx={50 + i * 32} cy={110} rx={12} ry={7} fill="#c9a24a" />)}<path d="M146 104 q4 -30 14 -40" stroke="#4a8a3a" strokeWidth={3} fill="none" /></Art> },
    { caption: "长跑后要喝淡盐水", art: <Art bg="#e4f0f6"><rect x={140} y={40} width={40} height={100} rx={8} fill="#cfe8f2" stroke="#3a6a8a" strokeWidth={2} /></Art> },
  ] },
  guess: { question: "种子晒干时失去的主要是", options: ["自由水", "结合水", "无机盐"], right: 0, reveal: "晒干失去的是自由水，种子仍然活着；烘烤会失去结合水，破坏细胞结构。" },
  tasks: [["两种水", "自由水与结合水"], ["越冬", "比值与抗逆性"], ["无机盐", "缺乏症"]],
  blanks: [
    { text: ["细胞中绝大部分的水以", "的形式存在。"], options: ["自由水", "结合水"] },
    { text: ["与细胞内其他物质相结合的水叫", "。"], options: ["结合水", "自由水"] },
    { text: ["越冬时，自由水与结合水的比值", "，抗寒能力增强。"], options: ["降低", "升高"] },
    { text: ["无机盐有的是细胞内复杂", "的组成成分，"], options: ["化合物", "细胞器"] },
    { text: ["有的对维持细胞和生物体的", "有重要作用。"], options: ["生命活动", "形态大小"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["两种水", "越冬", "无机盐"]} render={i => i === 0
    ? <TableSorter table={WATER_ITEMS} cats={WATER_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={water => ctx.complete(0, "自由水是良好的溶剂，能参与反应、运输物质；结合水是细胞结构的组成部分。", { water })} />
    : i === 1 ? <Winter ctx={ctx} />
    : <TableSorter table={ION_SYMPTOMS} cats={IONS} done={ctx.done[2]} onMiss={ctx.miss} onDone={ions => ctx.complete(2, "无机盐含量虽少，缺乏时会出现相应的病症。", { ions })} />} />,
});

/* ---------------- 2.3 细胞中的糖类和脂质 ---------------- */
export const h1sugar = (seed: number): LessonConfig => {
  const g = fatGrams(seed);
  return {
    phenomenon: { question: "米饭吃多了会长胖，可是脂肪和糖类到底有什么不同？", cards: [
      { caption: "米饭、馒头富含淀粉", art: <Art bg="#f6f0e0"><ellipse cx={160} cy={110} rx={90} ry={30} fill="#fff" stroke="#c9a24a" strokeWidth={3} /></Art> },
      { caption: "北极熊厚厚的脂肪层", art: <Art bg="#e4f0f6"><ellipse cx={160} cy={100} rx={100} ry={50} fill="#f4f4f0" stroke="#999" strokeWidth={2} /><ellipse cx={160} cy={100} rx={84} ry={36} fill="#f6e4a8" /></Art> },
    ] },
    guess: { question: "等质量的脂肪和糖原彻底氧化，释放能量更多的是", options: ["脂肪", "糖原", "一样多"], right: 0, reveal: "脂肪中 H 的比例高、O 的比例低，氧化时耗氧多、放能多。" },
    tasks: [["糖的种类", "单糖、二糖、多糖"], ["储能", "脂肪与糖原"], ["脂质", "种类与功能"]],
    blanks: [
      { text: ["细胞生命活动所需的主要能源物质是", "。"], options: ["葡萄糖", "蔗糖"] },
      { text: ["构成植物细胞壁的多糖是", "。"], options: ["纤维素", "糖原"] },
      { text: ["细胞内良好的储能物质是", "。"], options: ["脂肪", "淀粉"] },
      { text: ["构成细胞膜的重要成分是", "。"], options: ["磷脂", "脂肪"] },
      { text: ["胆固醇、性激素和维生素 D 都属于", "。"], options: ["固醇", "磷脂"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["糖类", "储能", "脂质"]} render={i => i === 0
      ? <TableSorter table={SUGARS} cats={SUGAR_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={sugars => ctx.complete(0, "核糖、脱氧核糖是组成核酸的单糖；糖原是动物细胞特有的多糖。", { sugars })} />
      : i === 1 ? <Two left={<svg viewBox="0 0 200 140" className="w-full">{[["糖原", ENERGY.glycogen, "#c9a24a"], ["脂肪", ENERGY.fat, "#f0a030"]].map(([n, v, c], k) => <g key={n as string}>
          <rect x={40 + k * 80} y={120 - (v as number) * 2.5} width={44} height={(v as number) * 2.5} fill={c as string} /><text x={62 + k * 80} y={134} fontSize={11} textAnchor="middle">{n} {v} kJ/g</text></g>)}</svg>}
        right={<NumAnswer label={`每克脂肪彻底氧化约释放 ${ENERGY.fat} 千焦能量。${g} 克脂肪约释放多少千焦？`} unit="千焦" answer={g * ENERGY.fat} done={ctx.done[1]} onMiss={ctx.miss}
          onRight={energy => ctx.complete(1, `同样 ${g} 克糖原只释放约 ${g * ENERGY.glycogen} 千焦，脂肪储能效率更高。`, { energy })} />} />
      : <TableSorter table={LIPIDS} cats={LIPID_KINDS} done={ctx.done[2]} onMiss={ctx.miss} onDone={lipids => ctx.complete(2, "脂质包括脂肪、磷脂和固醇，功能各不相同。", { lipids })} />} />,
  };
};

/* ---------------- 2.4 蛋白质是生命活动的主要承担者 ---------------- */
function Peptide({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = peptideTask(seed), [bonds, setBonds] = useState<number | null>(null);
  return <Two left={<svg viewBox="0 0 240 120" className="w-full">{Array.from({ length: 8 }, (_, k) => <g key={k}><circle cx={20 + k * 28} cy={60} r={11} fill={["#cc4130", "#3f7d3a", "#6b4ea0", "#c9a24a"][k % 4]} />{k < 7 && <path d={`M${31 + k * 28} 60 h6`} stroke="#333" strokeWidth={3} />}</g>)}
    <text x={120} y={100} fontSize={10} textAnchor="middle">氨基酸之间脱去一分子水，形成肽键</text></svg>}
    right={<><Brief>某蛋白质由 <b>{t.n}</b> 个氨基酸形成 <b>{t.m}</b> 条肽链，氨基酸的平均相对分子质量为 <b>{t.a}</b>。</Brief>
      {bonds === null ? <NumAnswer label="这个蛋白质含有多少个肽键？（脱去的水分子数相同）" unit="个" answer={t.bonds} done={false} onMiss={ctx.miss} hint="肽键数 = 氨基酸数 − 肽链数。" onRight={setBonds} />
        : <NumAnswer label="这个蛋白质的相对分子质量是多少？" answer={t.mass} done={ctx.done[1]} onMiss={ctx.miss} hint={`氨基酸总质量减去脱去的 ${t.bonds} 个水分子（每个 18）。`}
          onRight={mass => ctx.complete(1, "相对分子质量 = 氨基酸数 × 平均相对分子质量 − 脱去的水分子数 × 18。", { bonds, mass })} />}</>} />;
}
export const h1protein = (seed: number): LessonConfig => {
  const set = moleculeSet(seed);
  return {
    phenomenon: { question: "头发、肌肉、酶和抗体都主要由蛋白质构成，蛋白质为什么能有这么多种功能？", cards: [
      { caption: "蛋白质由一条或几条肽链盘曲折叠而成", art: <Art bg="#f2ecf6"><path d="M30 90 C70 20 110 160 150 90 S230 20 290 90" stroke="#6b4ea0" strokeWidth={6} fill="none" /></Art> },
      { caption: "煮熟的鸡蛋", art: <Art bg="#f6f0e0"><ellipse cx={160} cy={90} rx={60} ry={48} fill="#fff" stroke="#c9a24a" strokeWidth={2} /><circle cx={160} cy={92} r={22} fill="#f0b030" /></Art> },
    ] },
    guess: { question: "组成蛋白质的氨基酸，结构上的共同特点是", options: ["至少有一个氨基和一个羧基连在同一个碳原子上", "都含有苯环", "都只含 C、H、O"], right: 0, reveal: "每种氨基酸至少都含有一个氨基和一个羧基，并且都连在同一个碳原子上。" },
    tasks: [["认识氨基酸", "结构通式"], ["脱水缩合", "肽键与分子质量"], ["变性", "结构与功能"]],
    blanks: [
      { text: ["氨基酸的氨基和羧基连接在", "上。"], options: ["同一个碳原子", "不同的碳原子"] },
      { text: ["氨基酸通过", "结合成多肽。"], options: ["脱水缩合", "水解"] },
      { text: ["连接两个氨基酸分子的化学键叫", "。"], options: ["肽键", "氢键"] },
      { text: ["高温使蛋白质的", "改变而变性。"], options: ["空间结构", "氨基酸种类"] },
      { text: ["蛋白质结构的", "决定了功能的多样性。"], options: ["多样性", "单一性"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["氨基酸", "脱水缩合", "变性"]} render={i => i === 0
      ? <MultiPick q="下列分子中，哪些是组成蛋白质的氨基酸？（选出全部）" options={Object.fromEntries(set.map(m => [m, <span key={m} className="font-mono">{MOLECULES[m][0]}</span>]))} answer={aminoAnswer(seed)} done={ctx.done[0]} onMiss={ctx.miss}
        onRight={amino => ctx.complete(0, "判断要点：至少一个—NH₂ 和一个—COOH，而且连在同一个碳原子上。", { amino })} />
      : i === 1 ? <Peptide ctx={ctx} seed={seed} />
      : <Pick q="鸡蛋煮熟后，蛋白质发生了什么变化？" options={{ shape: "空间结构变得伸展、松散，肽键没有断裂", bond: "肽键全部断裂，变成氨基酸", kind: "氨基酸的种类改变了" }} answer="shape" done={ctx.done[2]} onMiss={ctx.miss}
        onRight={denature => ctx.complete(2, "变性的蛋白质空间结构改变，容易被蛋白酶水解，所以吃熟鸡蛋更容易消化。", { denature })} />} />,
  };
};

/* ---------------- 2.5 核酸是遗传信息的携带者 ---------------- */
function Count({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const o = NA_ORGANISMS[naOrganism(seed)], [bases, setBases] = useState<number | null>(null);
  return <div className="space-y-3"><Brief>研究对象：<b>{o.name}</b></Brief>
    {bases === null ? <NumAnswer label="其中含有几种碱基？" unit="种" answer={o.bases} done={false} onMiss={ctx.miss} hint="想一想它含有 DNA、RNA 中的哪几种。" onRight={setBases} />
      : <NumAnswer label="含有几种核苷酸？" unit="种" answer={o.nucleotides} done={ctx.done[1]} onMiss={ctx.miss} hint="DNA 有 4 种脱氧核苷酸，RNA 有 4 种核糖核苷酸。"
        onRight={nucleotides => ctx.complete(1, "细胞生物同时含有 DNA 和 RNA：5 种碱基、8 种核苷酸；病毒只含一种核酸。", { bases, nucleotides })} />}</div>;
}
export const h1nucleic = (seed: number): LessonConfig => ({
  phenomenon: { question: "DNA 指纹能帮警察破案，为什么每个人的 DNA 都不一样？", cards: [
    { caption: "DNA 指纹图谱", art: <Art bg="#f4f4f8">{[60, 120, 180, 240].map((x, k) => Array.from({ length: 6 }, (_, j) => <rect key={`${x}${j}`} x={x} y={30 + ((j * 23 + k * 17) % 120)} width={30} height={6} fill="#333" />))}</Art> },
    { caption: "核苷酸：磷酸、五碳糖、含氮碱基", art: <Art bg="#eef4f2"><circle cx={100} cy={90} r={20} fill="#c9a24a" /><path d="M140 70 l30 0 l10 30 l-25 20 l-25 -20z" fill="#9fd6f2" /><rect x={210} y={70} width={50} height={40} rx={6} fill="#6b4ea0" /></Art> },
  ] },
  guess: { question: "生物的遗传信息储存在", options: ["核苷酸的排列顺序中", "五碳糖的种类中", "磷酸的数量中"], right: 0, reveal: "遗传信息储存在核苷酸（碱基）的排列顺序中，排列顺序极其多样。" },
  tasks: [["DNA 与 RNA", "比较"], ["种类计数", "碱基与核苷酸"], ["遗传信息", "储存在哪里"]],
  blanks: [
    { text: ["核酸的基本单位是", "。"], options: ["核苷酸", "氨基酸"] },
    { text: ["DNA 中的五碳糖是", "。"], options: ["脱氧核糖", "核糖"] },
    { text: ["RNA 特有的碱基是", "。"], options: ["U", "T"] },
    { text: ["遗传信息储存在核苷酸的", "中。"], options: ["排列顺序", "数量"] },
    { text: ["绝大多数生物的遗传物质是", "。"], options: ["DNA", "RNA"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["DNA 与 RNA", "种类计数", "遗传信息"]} render={i => i === 0
    ? <TableSorter table={NA_ITEMS} cats={NA_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={na => ctx.complete(0, "DNA 与 RNA 的区别在于五碳糖、碱基、链数和主要分布。", { na })} />
    : i === 1 ? <Count ctx={ctx} seed={seed} />
    : <Pick q="DNA 能储存大量遗传信息，原因是" options={{ order: "脱氧核苷酸（碱基）的排列顺序千变万化", size: "DNA 分子特别大", sugar: "含有多种五碳糖" }} answer="order" done={ctx.done[2]} onMiss={ctx.miss}
      onRight={info => ctx.complete(2, "核苷酸的排列顺序储存着遗传信息，所以 DNA 具有多样性和特异性。", { info })} />} />,
});
