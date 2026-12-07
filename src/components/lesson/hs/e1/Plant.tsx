"use client";
/** 选择性必修 1 第 5 章：植物生命活动的调节 */
import { useState } from "react";
import { LineChart, MultiPick, Note, NumAnswer, Pick, TaskTabs } from "@/components/bio/kit";
import {
  abaAt, abaMark, auxinEffect, auxinPair, AUXIN_SETUPS, BENDS, CONCS, EFFECTS, FACTOR_ITEMS, FACTOR_KINDS, flowerTask, gaAt, GRAVITY_CASES, GRAVITY_RESULTS, gravityOf,
  LIGHT_PLANS, ORGANS, organTask, PAIR_ITEMS, PAIR_KINDS, PHYTO_ITEMS, PHYTO_KINDS, REG_ITEMS, REG_KINDS, rootTask, type AuxinSetup, type Bend, type LightPlan, type Organ,
} from "@/lib/hs/e1/data";
import { Art } from "../../LabKit";
import type { LessonConfig, LessonCtx } from "../../LessonShell";
import { Brief, TableSorter, Two } from "../kit";

const SUP: Record<string, string> = { "-": "⁻", 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹" };
const pow10 = (e: number) => `10${String(e).split("").map(c => SUP[c] ?? c).join("")}`;

/* ---------------- 5.1 植物生长素 ---------------- */
function Coleoptile({ id }: { id: AuxinSetup }) {
  const s = AUXIN_SETUPS[id];
  return <svg viewBox="0 0 200 170" className="w-full max-w-[240px]"><rect width={200} height={170} rx={10} fill={s.light ? "#fdf8e4" : "#2a2f3a"} />
    <rect x={60} y={150} width={80} height={12} rx={3} fill="#a88a4a" /><rect x={90} y={84} width={20} height={66} fill="#cfe6b8" stroke="#3f7d3a" strokeWidth={2} />
    {s.tip && <path d={`M90 ${s.sheet ? 78 : 84} Q100 40 110 ${s.sheet ? 78 : 84} Z`} fill="#b8dca0" stroke="#3f7d3a" strokeWidth={2} />}
    {s.sheet && <rect x={86} y={78} width={28} height={6} fill="#f0d890" stroke="#a88a4a" />}
    {s.cap && <path d="M86 86 Q100 34 114 86 Z" fill="#555" />}
    {s.base && <rect x={86} y={86} width={28} height={30} fill="#555" />}
    {s.agar && <rect x={88} y={76} width={12} height={8} fill="#f0b030" stroke="#a87a20" />}
    {s.light && [60, 90, 120].map(y => <path key={y} d={`M190 ${y} h-50 m8 -6 l-8 6 l8 6`} stroke="#e0a020" strokeWidth={3} fill="none" />)}
    {s.light && <text x={176} y={50} fontSize={12} textAnchor="middle" fill="#a87a20">光</text>}</svg>;
}
function Bending({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const pair = auxinPair(seed), [got, setGot] = useState<Bend[]>([]), k = Math.min(got.length, 1), id = pair[k];
  return <Two left={<><Coleoptile id={id} /><Note>灰色表示不透光的锡箔，黄色小块是含生长素的琼脂块，浅黄色薄片是琼脂片。</Note></>}
    right={<><Brief>第 {k + 1}/2 组：{AUXIN_SETUPS[id].text}。</Brief>
      <Pick key={id} q="一段时间后，胚芽鞘会怎样生长？" options={BENDS} answer={AUXIN_SETUPS[id].bend} done={ctx.done[0]} onMiss={ctx.miss}
        onRight={v => { const next = [...got, v]; if (next.length === 2) ctx.complete(0, "感光部位在尖端；单侧光使生长素在尖端由向光侧移向背光侧，再向下运输，背光侧长得快。", { bends: next }); else setGot(next); }} /></>} />;
}
function Organs({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = organTask(seed), es = Array.from({ length: 11 }, (_, k) => k - 12), colors: Record<Organ, string> = { root: "var(--danger)", bud: "var(--accent-2)", stem: "var(--accent)" };
  return <Two left={<><LineChart series={(Object.keys(ORGANS) as Organ[]).map(o => ({ pts: es.map(e => [e, auxinEffect(o, e) / 2 + 50] as [number, number]), color: colors[o], label: ORGANS[o].name }))}
    xMin={-12} xMax={-2} yMax={100} xLabel="生长素浓度 10ˣ mol/L 的 x" yLabel="促进（上）/抑制（下）（示意）" xTicks={10} hLines={[{ y: 50, label: "既不促进也不抑制", color: "var(--muted)" }]} />
    <Note>横轴每格浓度相差 10 倍。</Note></>}
    right={<Pick q={`生长素浓度为 ${pow10(t.e)} mol/L 时，对${ORGANS[t.organ].name}的作用是`} options={EFFECTS} answer={t.effect} done={ctx.done[1]} onMiss={ctx.miss}
      onRight={effect => ctx.complete(1, "生长素浓度较低时促进生长，浓度过高时抑制生长；根、芽、茎对生长素的敏感程度依次降低。", { effect })} />} />;
}
export const e1auxin = (seed: number): LessonConfig => ({
  phenomenon: { question: "窗台上的盆栽总是朝窗外弯，转一转花盆过几天又弯回去。植物没有神经，它是怎样“感光”的？", cards: [
    { caption: "向光生长的幼苗", art: <Art bg="#fdf8e4"><path d="M140 160 q0 -60 40 -100" stroke="#3f7d3a" strokeWidth={6} fill="none" />{[50, 80, 110].map(y => <path key={y} d={`M310 ${y} h-60`} stroke="#e0a020" strokeWidth={3} />)}</Art> },
    { caption: "达尔文的胚芽鞘实验", art: <Art bg="#eef4e6">{[90, 160, 230].map((x, k) => <g key={x}><rect x={x - 8} y={80} width={16} height={70} fill="#cfe6b8" stroke="#3f7d3a" strokeWidth={2} />{k !== 1 && <path d={`M${x - 8} 80 Q${x} 50 ${x + 8} 80 Z`} fill={k === 2 ? "#555" : "#b8dca0"} />}</g>)}</Art> },
  ] },
  guess: { question: "胚芽鞘感受单侧光刺激的部位是", options: ["尖端", "尖端下面的一段", "整个胚芽鞘"], right: 0, reveal: "感光部位在尖端，向光弯曲的部位在尖端下面的一段。" },
  tasks: [["胚芽鞘实验", "预测弯曲"], ["浓度与作用", "读曲线"], ["顶端优势", "解释现象"]],
  blanks: [
    { text: ["胚芽鞘感受单侧光刺激的部位是", "。"], options: ["尖端", "尖端下部"] },
    { text: ["单侧光照射下，生长素在", "一侧分布较多。"], options: ["背光", "向光"] },
    { text: ["生长素只能从形态学上端运输到形态学下端，叫", "。"], options: ["极性运输", "非极性运输"] },
    { text: ["生长素在浓度较低时促进生长，在浓度过高时", "生长。"], options: ["抑制", "促进"] },
    { text: ["根、芽、茎中，对生长素最敏感的是", "。"], options: ["根", "茎"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["胚芽鞘", "浓度曲线", "顶端优势"]} render={i => i === 0 ? <Bending ctx={ctx} seed={seed} /> : i === 1 ? <Organs ctx={ctx} seed={seed} />
    : <Pick q="松树长成宝塔形，是因为顶芽优先生长、侧芽受抑制。侧芽受抑制的原因是" options={{ high: "顶芽产生的生长素向下运输，积累在侧芽处，浓度过高", low: "侧芽处没有生长素", light: "侧芽得不到阳光" }} answer="high" done={ctx.done[2]} onMiss={ctx.miss}
      onRight={apical => ctx.complete(2, "去掉顶芽，侧芽处生长素浓度降低，侧芽就能发育成枝条——果树修剪、棉花打顶都利用了这一原理。", { apical })} />} />,
});

/* ---------------- 5.2 其他植物激素 ---------------- */
export const e1phyto = (seed: number): LessonConfig => {
  const m = abaMark(seed), ds = Array.from({ length: 11 }, (_, d) => d), aba = ds.map(d => [d, abaAt(d)] as [number, number]), ga = ds.map(d => [d, gaAt(d)] as [number, number]);
  return {
    phenomenon: { question: "一个熟透的苹果放进一箱青香蕉里，香蕉很快就变黄了。这是为什么？", cards: [
      { caption: "成熟的苹果释放乙烯", art: <Art bg="#f6f0e0"><circle cx={100} cy={100} r={36} fill="#cc4130" />{[180, 220, 260].map(x => <path key={x} d={`M${x} 60 q-20 40 0 80`} stroke="#9ac040" strokeWidth={14} fill="none" strokeLinecap="round" />)}</Art> },
      { caption: "水稻恶苗病：植株疯长", art: <Art bg="#eef4e6">{[100, 140, 180].map(x => <path key={x} d={`M${x} 160 V${x === 140 ? 20 : 90}`} stroke="#7ab04a" strokeWidth={5} />)}</Art> },
    ] },
    guess: { question: "促进果实成熟的植物激素是", options: ["乙烯", "生长素", "细胞分裂素"], right: 0, reveal: "乙烯促进果实成熟；生长素主要促进果实发育。" },
    tasks: [["激素与作用", "对号入座"], ["种子萌发", "读曲线"], ["相互作用", "协同与相反"]],
    blanks: [
      { text: ["引起水稻恶苗病的是", "。"], options: ["赤霉素", "乙烯"] },
      { text: ["促进细胞分裂的激素主要是", "。"], options: ["细胞分裂素", "脱落酸"] },
      { text: ["维持种子休眠、促进气孔关闭的是", "。"], options: ["脱落酸", "赤霉素"] },
      { text: ["促进果实成熟的是", "。"], options: ["乙烯", "生长素"] },
      { text: ["植物的生长发育往往是", "共同调控的。"], options: ["多种激素", "一种激素"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["激素与作用", "种子萌发", "相互作用"]} render={i => i === 0
      ? <TableSorter table={PHYTO_ITEMS} cats={PHYTO_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={jobs => ctx.complete(0, "油菜素内酯已被正式认定为第六类植物激素。", { jobs })} />
      : i === 1 ? <Two left={<LineChart series={[{ pts: m === "甲" ? aba : ga, color: "var(--accent)", label: "甲" }, { pts: m === "甲" ? ga : aba, color: "var(--accent-2)", label: "乙" }]} xMax={10} yMax={100} xLabel="浸种后天数" yLabel="激素相对含量（示意）" xTicks={10} />}
        right={<Pick q="种子萌发过程中，一条曲线是赤霉素，一条是脱落酸。哪条表示脱落酸？" options={{ 甲: "曲线甲", 乙: "曲线乙" }} answer={m} done={ctx.done[1]} onMiss={ctx.miss}
          onRight={a => ctx.complete(1, "脱落酸维持种子休眠，含量下降；赤霉素促进种子萌发，含量上升。两者作用效果相反。", { aba: a })} />} />
      : <TableSorter table={PAIR_ITEMS} cats={PAIR_KINDS} done={ctx.done[2]} onMiss={ctx.miss} onDone={pairs => ctx.complete(2, "生长素主要促进细胞核分裂，细胞分裂素主要促进细胞质分裂，两者协调促进细胞分裂。", { pairs })} />} />,
  };
};

/* ---------------- 5.3 植物生长调节剂的应用 ---------------- */
function Rooting({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = rootTask(seed), [best, setBest] = useState<number | null>(null);
  return <Two left={<><svg viewBox="0 0 300 170" className="w-full rounded-[10px] bg-[var(--canvas)]">{CONCS.map((c, k) => <g key={c}>
      <rect x={20 + k * 40} y={140 - t.roots[k] * 5} width={26} height={t.roots[k] * 5} rx={3} fill={k === 0 ? "#a8b8c8" : "#7ab04a"} />
      <text x={33 + k * 40} y={134 - t.roots[k] * 5} fontSize={10} textAnchor="middle">{t.roots[k]}</text><text x={33 + k * 40} y={156} fontSize={10} textAnchor="middle">{c}</text></g>)}
    <text x={290} y={168} fontSize={9} textAnchor="end" fill="var(--muted)">2,4-D 浓度（mg/L，示意）</text></svg>
    <Note>柱上数字是每组插条的平均生根数（示意）；浓度为 0 的是对照组。</Note></>}
    right={best === null && !ctx.done[0] ? <NumAnswer label="预实验中，平均生根数最多的一组浓度是多少 mg/L？" unit="mg/L" answer={t.best} done={false} onMiss={ctx.miss} onRight={setBest} />
      : <Pick q="接下来的正式实验应该" options={{ narrow: `在 ${t.lo}～${t.hi} mg/L 之间设置更小的浓度梯度`, again: "在 0～300 mg/L 之间随机再选几个浓度", stop: `不用再做，${t.best} mg/L 就是最适浓度` }} answer="narrow" done={ctx.done[0]} onMiss={ctx.miss}
        onRight={next => ctx.complete(0, "预实验为正式实验摸索条件、确定大致范围，避免人力物力的浪费；最适浓度在生根最多一组的两侧浓度之间。", { best, next })} />} />;
}
export const e1regulator = (seed: number): LessonConfig => ({
  phenomenon: { question: "果农用一种药剂浸泡插条，插条生根又快又多。这种药剂是植物激素吗？", cards: [
    { caption: "插条生根", art: <Art bg="#eef4e6"><path d="M160 20 V120" stroke="#7a5a3a" strokeWidth={8} />{[-30, -12, 10, 28].map(d => <path key={d} d={`M160 120 q${d} 20 ${d * 1.5} 46`} stroke="#c9a24a" strokeWidth={3} fill="none" />)}</Art> },
    { caption: "乙烯利催熟香蕉", art: <Art bg="#f6f0e0">{[120, 160, 200].map(x => <path key={x} d={`M${x} 50 q-20 40 0 90`} stroke="#f0c030" strokeWidth={16} fill="none" strokeLinecap="round" />)}</Art> },
  ] },
  guess: { question: "NAA、2,4-D、乙烯利等是", options: ["人工合成的植物生长调节剂", "植物体内产生的植物激素", "化肥"], right: 0, reveal: "由人工合成的、对植物的生长发育有调节作用的化学物质，叫植物生长调节剂。" },
  tasks: [["探究最适浓度", "预实验"], ["调节剂的应用", "归类"], ["无子果实", "推理"]],
  blanks: [
    { text: ["正式实验前先做", "，可以确定有效浓度的大致范围。"], options: ["预实验", "对照实验"] },
    { text: ["调节剂浓度较低时，处理插条一般用", "。"], options: ["浸泡法", "沾蘸法"] },
    { text: ["插条的数量、处理时间等属于", "，各组应相同且适宜。"], options: ["无关变量", "自变量"] },
    { text: ["催熟香蕉、菠萝可以用", "。"], options: ["乙烯利", "赤霉素"] },
    { text: ["使用植物生长调节剂要注意选择恰当的种类，并控制", "、时间和部位。"], options: ["施用浓度", "光照强度"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["最适浓度", "应用", "无子果实"]} render={i => i === 0 ? <Rooting ctx={ctx} seed={seed} />
    : i === 1 ? <TableSorter table={REG_ITEMS} cats={REG_KINDS} done={ctx.done[1]} onMiss={ctx.miss} onDone={uses => ctx.complete(1, "双子叶植物比单子叶植物对生长素类调节剂更敏感，所以高浓度 2,4-D 能除去单子叶作物田里的双子叶杂草。", { uses })} />
    : <Pick q="用一定浓度的生长素类调节剂处理未受粉的番茄雌蕊柱头，得到无子番茄。它的果肉细胞染色体数目" options={{ same: "与普通番茄相同", half: "是普通番茄的一半", double: "是普通番茄的两倍" }} answer="same" done={ctx.done[2]} onMiss={ctx.miss}
      onRight={seedless => ctx.complete(2, "生长素类调节剂只是促进子房发育成果实，没有改变遗传物质，这种无子性状不能遗传。", { seedless })} />} />,
});

/* ---------------- 5.4 环境因素参与调节植物的生命活动 ---------------- */
function DayBars() {
  const plans = Object.keys(LIGHT_PLANS) as LightPlan[], hours: Record<LightPlan, number> = { h8: 8, h10: 10, h12: 12, h14: 14, h16: 16, flash: 8 };
  return <svg viewBox="0 0 300 150" className="w-full">{plans.map((p, k) => <g key={p}><text x={0} y={22 + k * 24} fontSize={10}>{p === "flash" ? "闪光" : `${hours[p]} 时`}</text>
    <rect x={40} y={10 + k * 24} width={240} height={16} fill="#2a2f3a" rx={3} /><rect x={40} y={10 + k * 24} width={hours[p] * 10} height={16} fill="#f0d060" rx={3} />
    {p === "flash" && <rect x={40 + 16 * 10} y={10 + k * 24} width={4} height={16} fill="#f0d060" />}</g>)}</svg>;
}
export const e1envplant = (seed: number): LessonConfig => {
  const f = flowerTask(seed), g = gravityOf(seed);
  return {
    phenomenon: { question: "菊花总在秋天开，冬小麦要过冬才能抽穗，横放的幼苗根向下、茎向上。植物怎么“知道”环境的变化？", cards: [
      { caption: "秋天开放的菊花", art: <Art bg="#f6f0e0">{Array.from({ length: 12 }, (_, k) => <ellipse key={k} cx={160} cy={60} rx={8} ry={30} fill="#f0b030" transform={`rotate(${k * 30} 160 90)`} />)}<circle cx={160} cy={90} r={14} fill="#a87a20" /></Art> },
      { caption: "横放的幼苗", art: <Art bg="#eef4e6"><path d="M80 100 H200 q30 0 40 -50" stroke="#3f7d3a" strokeWidth={6} fill="none" /><path d="M80 100 q-30 0 -40 50" stroke="#c9a24a" strokeWidth={4} fill="none" /></Art> },
    ] },
    guess: { question: "冬小麦春天才播种，往往", options: ["不能正常开花结实", "开花提前", "没有影响"], right: 0, reveal: "冬小麦需要经历一段时期的低温才能开花，这叫春化作用。" },
    tasks: [["光周期", "哪些条件开花"], ["环境因素", "光、温度、重力"], ["重力", "根与茎的弯曲"]],
    blanks: [
      { text: ["植物接受光信号的分子之一是", "，主要吸收红光和远红光。"], options: ["光敏色素", "叶绿素"] },
      { text: ["日照时间长于一定时长才能开花的植物叫", "植物。"], options: ["长日照", "短日照"] },
      { text: ["经历一段时期的低温后才能开花的现象叫", "。"], options: ["春化作用", "光周期"] },
      { text: ["“淀粉—", "假说”解释了植物感受重力的机理。"], options: ["平衡石", "极性运输"] },
      { text: ["植物生长发育的调控由", "调控、激素调节和环境因素调节共同完成。"], options: ["基因表达", "神经"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["光周期", "环境因素", "重力"]} render={i => i === 0
      ? <Two left={<><DayBars /><Note>黄色为光照，黑色为黑暗；一天 24 小时。</Note></>}
        right={<><Brief>某<b>{f.long ? "长日照" : "短日照"}</b>植物，临界日长约 <b>{f.crit}</b> 小时（示意）。{f.long ? "日照长于临界日长才开花。" : "日照短于临界日长才开花。"}实际上起决定作用的是连续黑暗的长短。</Brief>
          <MultiPick q="在下列条件下培养，能开花的有（选出全部）" options={LIGHT_PLANS} answer={f.answer} done={ctx.done[0]} onMiss={ctx.miss}
            onRight={flower => ctx.complete(0, "暗期被闪光打断，相当于长夜变成了两个短夜：长日照植物会开花，短日照植物不开花。", { flower })} /></>} />
      : i === 1 ? <TableSorter table={FACTOR_ITEMS} cats={FACTOR_KINDS} done={ctx.done[1]} onMiss={ctx.miss} onDone={factors => ctx.complete(1, "光、温度、重力等环境因素作为信号，通过影响基因表达和激素分布来调节植物的生命活动。", { factors })} />
      : <Two left={<svg viewBox="0 0 260 150" className="w-full"><rect width={260} height={150} rx={10} fill="#eef4e6" /><path d="M60 80 H200" stroke="#3f7d3a" strokeWidth={8} /><path d="M200 80 q30 0 40 -40" stroke="#3f7d3a" strokeWidth={6} fill="none" /><path d="M60 80 q-30 0 -40 40" stroke="#c9a24a" strokeWidth={5} fill="none" />
          <text x={120} y={68} fontSize={11} textAnchor="middle">远地侧</text><text x={120} y={102} fontSize={11} textAnchor="middle">近地侧</text><text x={230} y={30} fontSize={11}>茎</text><text x={14} y={140} fontSize={11}>根</text><path d="M240 110 v26 m-6 -8 l6 8 l6 -8" stroke="#555" strokeWidth={2} fill="none" /><text x={226} y={108} fontSize={10}>重力</text></svg>}
        right={<Pick q={`幼苗横放一段时间后，${GRAVITY_CASES[g][0]}：`} options={GRAVITY_RESULTS} answer={GRAVITY_CASES[g][1]} done={ctx.done[2]} onMiss={ctx.miss}
          onRight={gravity => ctx.complete(2, "重力使生长素在近地侧较多：根对生长素敏感，近地侧被抑制，根向地生长；茎不敏感，近地侧长得快，茎背地生长。", { gravity })} />} />} />,
  };
};
