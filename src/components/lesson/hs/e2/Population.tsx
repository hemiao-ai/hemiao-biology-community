"use client";
/** 选择性必修 2 第 1~2 章：种群及其动态、群落及其演替 */
import { useState } from "react";
import { LineChart, MultiPick, Note, NumAnswer, Pick, Sequencer, Slider, TaskTabs } from "@/components/bio/kit";
import {
  ADAPT_ITEMS, AGE_BARS, AGE_KINDS, ageOf, BIOMES, climateTask, FACTOR_ITEMS, FACTOR_KINDS, jTask, kOf, logistic, markTask, nicheAnswer, nicheOf, PAIRS, PREDATOR, predatorLabel,
  PREY, PRIMARY, PRIMARY_ORDER, quadratTask, RELATION_CURVES, RELATIONS, relationOf, SOIL_ANIMALS, soilTask, SPACE_ITEMS, SPACE_KINDS, SUCCESSION_ITEMS, SUCCESSION_KINDS,
  TREND_ANSWER, TRENDS, yeastCount,
} from "@/lib/hs/e2/data";
import { Art } from "../../LabKit";
import type { LessonConfig, LessonCtx } from "../../LessonShell";
import { Brief, TableSorter, Two } from "../kit";

const curve = (ys: readonly number[]) => ys.map((y, x) => [x, y] as [number, number]);
const Dots = ({ n, x, y, color = "#e8c020" }: { n: number; x: number; y: number; color?: string }) =>
  <>{Array.from({ length: n }, (_, i) => <circle key={i} cx={x + 8 + (i % 4) * 14 + ((i * 7) % 5)} cy={y + 9 + Math.floor(i / 4) * 15 + ((i * 3) % 4)} r={4} fill={color} stroke="#6a5a10" />)}</>;

/* ---------------- 1.1 种群的数量特征 ---------------- */
function Quadrat({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const q = quadratTask(seed), spots = [[24, 14], [236, 14], [130, 70], [24, 126], [236, 126]];
  return <Two left={<svg viewBox="0 0 320 210" className="w-full"><rect width={320} height={210} rx={10} fill="#e6f0d8" />
      {spots.map(([x, y], k) => <g key={k}><rect x={x} y={y} width={60} height={60} fill="#f4f8ea" stroke="#5a4a3a" strokeWidth={2} strokeDasharray="4 3" /><Dots n={q.counts[k]} x={x} y={y} />
        <text x={x + 30} y={y + 74} fontSize={10} textAnchor="middle">{`样方${k + 1}：${q.counts[k]} 株`}</text></g>)}</svg>}
    right={<><Brief>用<b>五点取样法</b>调查草地上的蒲公英，每个样方面积 1 m²（示意数据）。计数时，压在样方边线上的个体只计相邻两边及其夹角上的。</Brief>
      <NumAnswer label="这块草地上蒲公英的种群密度约为多少？" unit="株/m²" answer={q.density} done={ctx.done[0]} onMiss={ctx.miss} hint="取各样方种群密度的平均值。"
        onRight={density => ctx.complete(0, "样方法要随机取样，样方数量足够多，以所有样方种群密度的平均值作为估算值。", { density })} /></>} />;
}
function AgeChart({ seed }: { seed: number }) {
  const bars = AGE_BARS[ageOf(seed)];
  return <svg viewBox="0 0 240 140" className="w-full">{[2, 1, 0].map((k, row) => <g key={k}>
    <rect x={150 - bars[k] * 2} y={14 + row * 40} width={bars[k] * 4} height={30} rx={6} fill={["#8bc06a", "#5a8a4a", "#b0a080"][k]} />
    <text x={150 + bars[k] * 2 + 6} y={34 + row * 40} fontSize={10}>{["幼年", "成年", "老年"][k]} {bars[k]}%</text></g>)}</svg>;
}
export const e2density = (seed: number): LessonConfig => {
  const m = markTask(seed);
  return {
    phenomenon: { question: "要知道一片草地上有多少株蒲公英、一片山林里有多少只田鼠，不可能逐一去数。生态学家怎样估算？", cards: [
      { caption: "草地上的样方", art: <Art bg="#e6f0d8"><rect x={110} y={40} width={100} height={100} fill="none" stroke="#5a4a3a" strokeWidth={3} strokeDasharray="6 4" />{[[130, 60], [170, 80], [150, 120], [190, 110], [125, 100]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={7} fill="#e8c020" />)}</Art> },
      { caption: "戴了标记环的田鼠", art: <Art bg="#f2ece0"><ellipse cx={160} cy={100} rx={60} ry={34} fill="#9a8270" /><circle cx={214} cy={86} r={20} fill="#9a8270" /><rect x={150} y={64} width={20} height={72} fill="#e05a40" opacity={0.8} /></Art> },
    ] },
    guess: { question: "调查活动能力强、活动范围大的田鼠的种群密度，应该用", options: ["标记重捕法", "样方法", "黑光灯诱捕法"], right: 0, reveal: "活动能力强、范围大的动物用标记重捕法；植物和活动能力弱的动物用样方法。" },
    tasks: [["样方法", "估算种群密度"], ["标记重捕法", "估算种群数量"], ["年龄结构", "预测变化趋势"]],
    blanks: [
      { text: ["种群最基本的数量特征是", "。"], options: ["种群密度", "性别比例"] },
      { text: ["用样方法调查时，取样的关键是要做到", "。"], options: ["随机取样", "选个体多的地方"] },
      { text: ["调查田鼠等活动范围大的动物常用", "。"], options: ["标记重捕法", "样方法"] },
      { text: ["预测种群数量变化趋势的主要依据是", "。"], options: ["年龄结构", "种群密度"] },
      { text: ["直接决定种群密度的是", "、迁入率和迁出率。"], options: ["出生率和死亡率", "年龄结构"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["样方法", "标记重捕法", "年龄结构"]} render={i => i === 0 ? <Quadrat ctx={ctx} seed={seed} />
      : i === 1 ? <Two left={<Brief>在 2 hm² 的调查区内，第一次捕获田鼠 <b>{m.M}</b> 只，全部标记后原地放回。几天后第二次捕获 <b>{m.n}</b> 只，其中带标记的 <b>{m.m}</b> 只（示意数据）。</Brief>}
        right={<NumAnswer label="该调查区内田鼠的数量约为多少只？" unit="只" answer={m.N} done={ctx.done[1]} onMiss={ctx.miss} hint="标记个体在总数中的比例 ≈ 第二次捕获中带标记个体的比例：M/N = m/n。"
          onRight={mark => ctx.complete(1, `N = ${m.M} × ${m.n} ÷ ${m.m} = ${m.N} 只，种群密度约 ${m.N / 2} 只/hm²。标记物脱落或被标记个体更难被捕，都会使估算值偏大。`, { mark })} />} />
      : <Two left={<AgeChart seed={seed} />} right={<Pick q="这个种群的年龄结构属于哪种类型？" options={AGE_KINDS} answer={ageOf(seed)} done={ctx.done[2]} onMiss={ctx.miss}
        onRight={age => ctx.complete(2, age === "grow" ? "幼年个体多、老年个体少，出生率大于死亡率，种群密度会越来越大。" : age === "stable" ? "各年龄期个体比例适中，种群数量在一段时间内保持稳定。" : "老年个体多、幼年个体少，种群密度会越来越小。", { age })} />} />} />,
  };
};

/* ---------------- 1.2 种群数量的变化 ---------------- */
function SCurve({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const k = kOf(seed), [r10, setR] = useState(5), pts = logistic(k, r10 / 10);
  return <Two left={<LineChart series={[{ pts, color: "var(--accent)", label: "种群数量" }]} hLines={[{ y: k, label: "K 值" }]} xMax={30} yMax={k * 1.2} xLabel="时间" yLabel="种群数量（示意）" />}
    right={<><Slider label="每代增长率 r（示意）" value={r10 / 10} min={0.2} max={1} step={0.1} set={v => setR(Math.round(v * 10))} /><Note>r 只影响到达 K 值的快慢；资源和空间有限时，种群数量最终稳定在 K 值附近。</Note>
      <NumAnswer label="种群增长速率最大时，种群数量约为多少？" unit="个" answer={k / 2} done={ctx.done[1]} onMiss={ctx.miss} hint="看曲线最陡的位置，它与 K 值有什么关系？"
        onRight={half => ctx.complete(1, `K/2 = ${k / 2} 时增长速率最大；超过 K/2 后种内竞争加剧，增长速率逐渐下降。`, { half })} /></>} />;
}
export const e2growth = (seed: number): LessonConfig => {
  const j = jTask(seed), y = yeastCount(seed);
  return {
    phenomenon: { question: "把一种生物引入一个没有天敌、资源充足的新环境，它的数量会一直这样增长下去吗？", cards: [
      { caption: "引入澳大利亚的野兔一度泛滥成灾", art: <Art bg="#f2ead8">{Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={40 + (i % 6) * 48} cy={60 + Math.floor(i / 6) * 60} rx={16} ry={11} fill="#a08a70" />)}</Art> },
      { caption: "培养液中的酵母菌", art: <Art bg="#f4f0e6"><rect x={120} y={30} width={80} height={130} rx={12} fill="#fff" stroke="#888" strokeWidth={3} /><rect x={123} y={80} width={74} height={77} rx={10} fill="#f4e0a0" />{[[140, 100], [170, 120], [150, 140], [180, 95]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r={5} fill="#c9a24a" />)}</Art> },
    ] },
    guess: { question: "在资源和空间有限的环境中，种群数量通常", options: ["先增长，后在某一数值附近保持稳定", "一直按固定倍数增长", "一开始就不断下降"], right: 0, reveal: "自然条件下资源和空间有限，种群呈 S 形增长，最终在环境容纳量（K 值）附近波动。" },
    tasks: [["J 形增长", "Nt = N₀λᵗ"], ["S 形增长", "K 值与 K/2"], ["酵母菌计数", "血细胞计数板"]],
    blanks: [
      { text: ["J 形增长的数学模型是 Nt = N₀", "ᵗ。"], options: ["λ", "K"] },
      { text: ["一定的环境条件所能维持的种群最大数量叫", "。"], options: ["环境容纳量", "种群密度"] },
      { text: ["S 形增长中，种群数量为", "时增长速率最大。"], options: ["K/2", "K"] },
      { text: ["探究培养液中酵母菌数量变化，采用", "的方法。"], options: ["抽样检测", "逐个计数"] },
      { text: ["对酵母菌计数用的是", "。"], options: ["血细胞计数板", "载玻片"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["J 形增长", "S 形增长", "酵母菌计数"]} render={i => i === 0
      ? <Two left={<LineChart series={[{ pts: Array.from({ length: j.t + 1 }, (_, t) => [t, j.n0 * j.lambda ** t] as [number, number]), color: "var(--accent-2)", label: "J 形" }]} xMax={j.t} xTicks={j.t} yMax={j.nt * 1.1} xLabel="时间（年）" yLabel="种群数量" />}
        right={<><Brief>某种群迁入一个食物和空间充裕、气候适宜、没有天敌的理想环境。初始数量 N₀ = <b>{j.n0}</b>，每年的数量都是上一年的 λ = <b>{j.lambda}</b> 倍（示意数据）。</Brief>
          <NumAnswer label={`${j.t} 年后，种群数量是多少？`} answer={j.nt} done={ctx.done[0]} onMiss={ctx.miss} hint="Nt = N₀ × λᵗ。"
            onRight={nt => ctx.complete(0, `Nt = ${j.n0} × ${j.lambda}^${j.t} = ${j.nt}。λ > 1 且保持不变时种群呈 J 形增长，没有 K 值。`, { nt })} /></>} />
      : i === 1 ? <SCurve ctx={ctx} seed={seed} />
      : <Two left={<svg viewBox="0 0 200 200" className="w-full"><rect width={200} height={200} fill="#fbf8ee" />{Array.from({ length: 25 }, (_, k) => <rect key={k} x={10 + (k % 5) * 36} y={10 + Math.floor(k / 5) * 36} width={36} height={36} fill={[0, 4, 12, 20, 24].includes(k) ? "#f4e0a0" : "none"} stroke="#8a7a5a" />)}</svg>}
        right={<><Brief>计数室为 1 mm × 1 mm × 0.1 mm，共 25 个中方格。数了四角和中央 5 个中方格（黄色）共 <b>{y.x}</b> 个酵母菌{y.dilution > 1 ? <>，培养液已稀释 <b>{y.dilution}</b> 倍</> : "，培养液未稀释"}（示意数据）。</Brief>
          <NumAnswer label="每毫升培养液中约有多少个酵母菌？" unit="× 10⁵ 个/mL" answer={y.per5} done={ctx.done[2]} onMiss={ctx.miss} hint="先求 25 个中方格（0.1 mm³）中的数量，1 mL = 1000 mm³，再乘稀释倍数。"
            onRight={yeast => ctx.complete(2, `${y.x} ÷ 5 × 25 × 10⁴${y.dilution > 1 ? ` × ${y.dilution}` : ""} = ${y.per5} × 10⁵ 个/mL。吸取前要振荡试管，使酵母菌分布均匀。`, { yeast })} /></>} />} />,
  };
};

/* ---------------- 1.3 影响种群数量变化的因素 ---------------- */
const PREY_WHY = "这条曲线先达到峰值、数量也更多，更可能是被捕食者。";
export const e2factor = (seed: number): LessonConfig => {
  const p = predatorLabel(seed), [jia, yi] = p === "a" ? [PREDATOR, PREY] : [PREY, PREDATOR];
  return {
    phenomenon: { question: "猞猁和雪兔的数量为什么会有规律地此起彼伏？一场寒潮又为什么能让一种昆虫大量死亡？", cards: [
      { caption: "猞猁捕食雪兔", art: <Art bg="#eef2f6"><ellipse cx={100} cy={110} rx={50} ry={26} fill="#b08a60" /><ellipse cx={230} cy={120} rx={30} ry={18} fill="#f4f4f4" stroke="#999" /></Art> },
      { caption: "寒潮过后", art: <Art bg="#e8eef6">{[60, 120, 180, 240].map(x => <path key={x} d={`M${x} 40 l10 18 l-10 18 l-10 -18z`} fill="#fff" stroke="#8aa" />)}</Art> },
    ] },
    guess: { question: "传染病对种群的影响，与种群密度", options: ["有关，密度越大影响越大", "无关", "密度越大影响越小"], right: 0, reveal: "传染病、食物、天敌等对种群的作用强度随种群密度变化，属于密度制约因素。" },
    tasks: [["影响因素", "密度制约与否"], ["捕食曲线", "谁是捕食者"], ["应用", "防治鼠害"]],
    blanks: [
      { text: ["食物和天敌等因素属于", "因素。"], options: ["密度制约", "非密度制约"] },
      { text: ["气温和干旱等因素属于", "因素。"], options: ["非密度制约", "密度制约"] },
      { text: ["捕食关系中，捕食者的数量", "。"], options: ["后增后减", "先增先减"] },
      { text: ["防治有害生物要设法降低其", "。"], options: ["环境容纳量", "出生率"] },
      { text: ["捕捞后使鱼的种群数量保持在", "左右，可持续获得较大的捕捞量。"], options: ["K/2", "K"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["影响因素", "捕食曲线", "防治鼠害"]} render={i => i === 0
      ? <TableSorter table={FACTOR_ITEMS} cats={FACTOR_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={factors => ctx.complete(0, "生物因素的作用强度一般随种群密度而变化；气温、干旱、火灾等非生物因素的作用强度与密度无关。", { factors })} />
      : i === 1 ? <Two left={<LineChart series={[{ pts: curve(jia), color: "var(--accent-2)", label: "甲" }, { pts: curve(yi), color: "var(--accent)", label: "乙" }]} xMax={12} yMax={100} xLabel="时间" yLabel="种群数量（示意）" />}
        right={<Pick q="甲、乙为捕食关系，哪一条是捕食者的曲线？" options={{ a: "甲", b: "乙" }} answer={p} done={ctx.done[1]} onMiss={ctx.miss}
          why={p === "a" ? { b: PREY_WHY } : { a: PREY_WHY }}
          onRight={predator => ctx.complete(1, "被捕食者先增先减，捕食者后增后减；被捕食者数量一般多于捕食者。", { predator })} />} />
      : <Pick q="要持久有效地控制家鼠数量，最根本的措施是" options={{ k: "清除食物、硬化地面、饲养天敌，降低环境容纳量", poison: "大量投放鼠药", trap: "人工捕捉，尽量多地捕杀" }} answer="k" done={ctx.done[2]} onMiss={ctx.miss}
        why={{ poison: "鼠药只是暂时降低数量，剩余个体食物充足，种群很快恢复，还会污染环境。", trap: "捕杀后种群密度降低，增长反而更快，K 值没有变。" }}
        onRight={control => ctx.complete(2, "降低 K 值才能从根本上控制有害生物；保护珍稀动物则要提高其 K 值。", { control })} />} />,
  };
};

/* ---------------- 2.1 群落的结构 ---------------- */
function Soil({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const s = soilTask(seed);
  return <div className="space-y-3"><Brief>用取样器在某林地取三份土样，用诱虫器收集小动物，在体视显微镜下分类计数（示意数据）。</Brief>
    <div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr><th className="label text-left">土样</th>{SOIL_ANIMALS.map(a => <th key={a} className="label">{a}</th>)}</tr></thead>
      <tbody>{s.rows.map((row, k) => <tr key={k}><td className="label">{k + 1}</td>{row.map((v, c) => <td key={c} className="num text-center font-bold">{v}</td>)}</tr>)}</tbody></table></div>
    <NumAnswer label="这块林地土壤小动物的物种丰富度（类群数）是多少？" unit="类" answer={s.richness} done={ctx.done[2]} onMiss={ctx.miss} hint="物种丰富度是物种数目的多少，与个体数无关。"
      onRight={richness => ctx.complete(2, "丰富度只看有几种；统计个体数可用记名计算法或目测估计法。", { richness })} /></div>;
}
export const e2community = (seed: number): LessonConfig => {
  const rel = relationOf(seed), [a, b] = RELATION_CURVES[rel];
  return {
    phenomenon: { question: "一片森林里有许多种生物。它们怎样分布？彼此之间又是什么关系？", cards: [
      { caption: "森林的分层", art: <Art bg="#e6f0e0"><rect x={0} y={150} width={320} height={30} fill="#8a6a4a" />{[60, 160, 260].map(x => <g key={x}><rect x={x - 5} y={50} width={10} height={100} fill="#6a4a2a" /><circle cx={x} cy={50} r={34} fill="#3a7a3a" /></g>)}{[110, 210].map(x => <circle key={x} cx={x} cy={128} r={20} fill="#6aa04a" />)}</Art> },
      { caption: "豆科植物根部的根瘤", art: <Art bg="#f2ece0"><path d="M160 20 v140 M160 80 l-50 40 M160 100 l50 40" stroke="#8a6a3a" strokeWidth={5} fill="none" />{[[130, 105], [190, 125], [160, 140]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={9} fill="#e0a0a0" />)}</Art> },
    ] },
    guess: { question: "森林中植物的分层，主要取决于", options: ["光照", "土壤", "动物"], right: 0, reveal: "植物分层与对光的利用有关；植物又为动物提供栖息空间和食物条件，所以动物也有分层。" },
    tasks: [["种间关系", "看曲线判断"], ["空间结构", "垂直与水平"], ["物种丰富度", "土壤小动物"]],
    blanks: [
      { text: ["区别不同群落的重要特征是群落的", "。"], options: ["物种组成", "种群密度"] },
      { text: ["两种生物争夺相同的资源和空间，属于", "。"], options: ["种间竞争", "互利共生"] },
      { text: ["森林中植物的分层现象属于群落的", "。"], options: ["垂直结构", "水平结构"] },
      { text: ["地形、土壤湿度等不同造成的镶嵌分布属于", "。"], options: ["水平结构", "垂直结构"] },
      { text: ["一个群落中的物种数目称为", "。"], options: ["物种丰富度", "种群密度"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["种间关系", "空间结构", "物种丰富度"]} render={i => i === 0
      ? <Two left={<LineChart series={[{ pts: curve(a), color: "var(--accent)", label: "甲" }, { pts: curve(b), color: "var(--accent-2)", label: "乙" }]} xMax={12} yMax={100} xLabel="时间" yLabel="种群数量（示意）" />}
        right={<Pick q="甲、乙两个种群之间最可能是哪种关系？" options={RELATIONS} answer={rel} done={ctx.done[0]} onMiss={ctx.miss}
          onRight={relation => ctx.complete(0, rel === "predation" ? "两条曲线此起彼伏、不同步，先增先减的是被捕食者。" : rel === "competition" ? "一方占优势、另一方被淘汰，这是资源有限时的种间竞争（如大草履虫与双小核草履虫）。" : "两条曲线同步升降，彼此依存，是互利共生（如豆科植物与根瘤菌）。", { relation })} />} />
      : i === 1 ? <TableSorter table={SPACE_ITEMS} cats={SPACE_KINDS} done={ctx.done[1]} onMiss={ctx.miss}
        onDone={space => ctx.complete(1, "竹林里的竹子是同一个种群，谈不上群落结构；山脚到山顶的植被变化是不同群落随温度的分布。", { space })} />
      : <Soil ctx={ctx} seed={seed} />} />,
  };
};

/* ---------------- 2.2 群落的主要类型 ---------------- */
function Niche({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const s = nicheOf(seed);
  return <Two left={<svg viewBox="0 0 240 170" className="w-full"><rect width={240} height={170} fill="var(--canvas)" />
      {[0, 5, 10, 15].map(h => <g key={h}><line x1={30} x2={230} y1={150 - h * 9} y2={150 - h * 9} stroke="var(--panel-border)" /><text x={24} y={154 - h * 9} fontSize={9} textAnchor="end">{h} m</text></g>)}
      {(["a", "b", "c"] as const).map((k, n) => <g key={k}><rect x={60 + n * 60} y={150 - s[k][1] * 9} width={36} height={(s[k][1] - s[k][0]) * 9} rx={6} fill={["#6aa04a", "#c9a24a", "#7a5aa0"][n]} opacity={0.8} />
        <text x={78 + n * 60} y={165} fontSize={10} textAnchor="middle">{"甲乙丙"[n]}</text></g>)}</svg>}
    right={<><Brief>森林中三种鸟取食的高度范围如左图（示意）。它们的食物种类相近。</Brief>
      <Pick q="哪两种鸟的生态位重叠最多、种间竞争可能最激烈？" options={PAIRS} answer={nicheAnswer(seed)} done={ctx.done[2]} onMiss={ctx.miss}
        onRight={niche => ctx.complete(2, "生态位重叠越多，种间竞争越激烈；长期竞争往往使生态位发生分化，有利于充分利用资源。", { niche })} /></>} />;
}
export const e2biome = (seed: number): LessonConfig => {
  const c = climateTask(seed);
  return {
    phenomenon: { question: "从湿润的东南沿海到干旱的西北内陆，我们会依次看到森林、草原、荒漠。为什么？", cards: [
      { caption: "荒漠中的仙人掌", art: <Art bg="#f6e8c8"><rect x={150} y={50} width={24} height={110} rx={12} fill="#5a8a4a" /><path d="M150 100 h-26 v-30 M174 90 h26 v-26" stroke="#5a8a4a" strokeWidth={14} fill="none" strokeLinecap="round" /></Art> },
      { caption: "草原上奔跑的羚羊", art: <Art bg="#eef0d0"><rect x={0} y={130} width={320} height={50} fill="#c0c870" /><ellipse cx={160} cy={100} rx={40} ry={16} fill="#c09060" /><path d="M140 110 l-10 30 M180 110 l10 30" stroke="#8a6a40" strokeWidth={4} /></Art> },
    ] },
    guess: { question: "决定陆地生物群落类型的最主要非生物因素之一是", options: ["水分（降水量）", "土壤颜色", "地形"], right: 0, reveal: "陆地群落主要受水分和温度影响：从湿润到干旱依次为森林、草原、荒漠。" },
    tasks: [["适应特征", "归类到群落"], ["气候", "判断群落类型"], ["生态位", "三种鸟的分化"]],
    blanks: [
      { text: ["荒漠、草原、森林的分布主要与", "有关。"], options: ["水分", "海拔"] },
      { text: ["仙人掌叶退化成刺，适应", "环境。"], options: ["荒漠", "森林"] },
      { text: ["树栖和攀缘生活的动物多见于", "生物群落。"], options: ["森林", "草原"] },
      { text: ["一个物种在群落中的地位或作用叫它的", "。"], options: ["生态位", "营养级"] },
      { text: ["群落中各物种占据相对稳定的生态位，是", "的结果。"], options: ["协同进化", "人工选择"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["适应特征", "气候与群落", "生态位"]} render={i => i === 0
      ? <TableSorter table={ADAPT_ITEMS} cats={BIOMES} done={ctx.done[0]} onMiss={ctx.miss} onDone={adapt => ctx.complete(0, "生物的形态结构和生活方式与所处群落的环境相适应。", { adapt })} />
      : i === 1 ? <Pick q={`某地气温适宜，年降水量约 ${c.rain} mm（示意）。在不受人为干扰时，这里最可能形成`} options={BIOMES} answer={c.biome} done={ctx.done[1]} onMiss={ctx.miss}
        onRight={biome => ctx.complete(1, "降水稀少形成荒漠，半干旱地区多为草原，湿润地区可以形成森林。", { biome })} />
      : <Niche ctx={ctx} seed={seed} />} />,
  };
};

/* ---------------- 2.3 群落的演替 ---------------- */
export const e2succession = (seed: number): LessonConfig => ({
  phenomenon: { question: "火山喷发后的岩石上、农民撂荒的农田里，过了许多年都会长出新的植物群落。这两种变化有什么不同？", cards: [
    { caption: "裸岩上的地衣", art: <Art bg="#d8d4cc"><path d="M20 160 l60 -80 l60 40 l60 -70 l100 110z" fill="#8a8680" />{[[90, 100], [150, 125], [210, 95]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={12} fill="#c8c060" opacity={0.8} />)}</Art> },
    { caption: "弃耕农田长满杂草", art: <Art bg="#eef0e0"><rect x={0} y={120} width={320} height={60} fill="#a88a5a" />{Array.from({ length: 16 }, (_, i) => <path key={i} d={`M${14 + i * 19} 122 l4 -26 l4 26`} fill="#5a9a3a" />)}</Art> },
  ] },
  guess: { question: "弃耕农田上的演替与裸岩上的演替相比", options: ["速度更快", "速度更慢", "一样快"], right: 0, reveal: "次生演替保留了原有土壤条件，甚至还有种子或其他繁殖体，所以比初生演替快。" },
  tasks: [["初生演替", "裸岩上的顺序"], ["演替类型", "初生与次生"], ["演替规律", "选出正确说法"]],
  blanks: [
    { text: ["在从来没有被植物覆盖过的地面上发生的演替是", "。"], options: ["初生演替", "次生演替"] },
    { text: ["原有植被虽已不存在，但保留了土壤条件的地方发生的是", "。"], options: ["次生演替", "初生演替"] },
    { text: ["裸岩上最先出现的是", "。"], options: ["地衣", "苔藓"] },
    { text: ["演替过程中一些物种被另一些物种取代，是", "。"], options: ["优势取代", "取而代之"] },
    { text: ["人类活动会改变群落演替的", "。"], options: ["速度和方向", "终点只能是森林"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["初生演替", "演替类型", "演替规律"]} render={i => i === 0
    ? <div className="space-y-3"><Brief>按裸岩上发生初生演替的先后顺序点一点。</Brief>
      <Sequencer cards={PRIMARY} answer={PRIMARY_ORDER} seed={seed} done={ctx.done[0]} onMiss={ctx.miss}
        onDone={order => ctx.complete(0, "地衣分泌有机酸加速岩石风化形成土壤，为苔藓生长创造条件；灌木、乔木比草本植物更高大，在争夺阳光中占优势。", { order })} /></div>
    : i === 1 ? <TableSorter table={SUCCESSION_ITEMS} cats={SUCCESSION_KINDS} done={ctx.done[1]} onMiss={ctx.miss} onDone={kinds => ctx.complete(1, "区分的关键是起点有没有土壤条件和繁殖体。", { kinds })} />
    : <MultiPick q="关于群落演替，下列说法正确的是（选出全部）" options={TRENDS} answer={[...TREND_ANSWER]} done={ctx.done[2]} onMiss={ctx.miss}
      onRight={trend => ctx.complete(2, "演替是优势取代，原有物种不一定消失；干旱地区可能只演替到草本或灌木阶段。", { trend })} />} />,
});
