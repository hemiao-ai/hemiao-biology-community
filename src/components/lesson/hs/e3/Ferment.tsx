"use client";
/** 选择性必修 3 第 1 章：发酵工程 */
import { useMemo, useState } from "react";
import { LineChart, Note, NumAnswer, Pick, Sequencer, TaskTabs } from "@/components/bio/kit";
import { int, rng } from "@/lib/rng";
import {
  ALCOHOL_REAGENTS, BREWS, brewOf, FAULTS, faultOf, FERMENT_MICROBES, FERMENT_O2, FERMENT_TEMPS, FIXES, INDUSTRY_ORDER, INDUSTRY_STEPS, nitriteCurve, nitritePeak, plateTask,
  PRODUCT_KINDS, PRODUCTS, SELECT_ANSWER, SELECT_INDICATORS, SELECT_MEDIA, SELECT_TARGETS, selectTarget, STERILE_ITEMS, STERILE_KINDS, wineCurve, wineSwitch,
  type FermentMicrobe, type FermentO2, type FermentTemp,
} from "@/lib/hs/e3/data";
import { Art } from "../../LabKit";
import type { LessonConfig, LessonCtx } from "../../LessonShell";
import { Brief, TableSorter, Two } from "../kit";

/** 一行可单选的胶囊按钮 */
export function Choices<T extends string>({ label, options, value, set, disabled }: { label: string; options: Record<T, string>; value: T | null; set: (v: T) => void; disabled?: boolean }) {
  return <div><div className="label mb-1 text-xs">{label}</div><div className="flex flex-wrap gap-2">{(Object.keys(options) as T[]).map(k =>
    <button key={k} type="button" className="choice" aria-pressed={value === k} disabled={disabled} onClick={() => set(k)}>{options[k]}</button>)}</div></div>;
}

/* ---------------- 1.1 传统发酵技术的应用 ---------------- */
function Brewing({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const b = BREWS[brewOf(seed)], done = ctx.done[0];
  const [microbe, setMicrobe] = useState<FermentMicrobe | null>(done ? b.microbe : null), [temp, setTemp] = useState<FermentTemp | null>(done ? b.temp : null), [o2, setO2] = useState<FermentO2 | null>(done ? b.o2 : null);
  return <div className="space-y-3"><Brief>用新鲜葡萄制作<b>{b.name}</b>。选出发酵菌种、温度和通气方式。</Brief>
    <Choices label="菌种" options={FERMENT_MICROBES} value={microbe} set={setMicrobe} disabled={done} />
    <Choices label="温度" options={FERMENT_TEMPS} value={temp} set={setTemp} disabled={done} />
    <Choices label="氧气" options={FERMENT_O2} value={o2} set={setO2} disabled={done} />
    {!done && <button type="button" className="btn btn-sm" disabled={!microbe || !temp || !o2} onClick={() => {
      if (microbe !== b.microbe) return ctx.miss(`${b.name}发酵的菌种不对。想一想：哪种微生物在无氧时产生酒精，哪种在有氧时产生乙酸？`);
      if (temp !== b.temp) return ctx.miss("温度不合适。酵母菌最适宜 18～30 ℃，醋酸菌最适宜 30～35 ℃。");
      if (o2 !== b.o2) return ctx.miss(b.o2 === "air" ? "醋酸菌是好氧细菌，缺氧时会死亡。" : "酵母菌在无氧条件下才产生酒精。");
      ctx.complete(0, b.microbe === "yeast" ? "酵母菌是兼性厌氧菌：有氧时大量繁殖，无氧时进行酒精发酵。" : "醋酸菌是好氧细菌，氧气、糖源充足时把糖分解成乙酸；缺少糖源时把乙醇转化为乙醛，再转化为乙酸。", { microbe, temp, o2 });
    }}>开始发酵</button>}</div>;
}
function Wine({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const c = wineCurve(seed), [day, setDay] = useState<number | null>(ctx.done[1] ? wineSwitch(seed) : null);
  return <Two left={<><LineChart series={[{ pts: c.o2, color: "var(--accent-2)", label: "O₂" }, { pts: c.yeast, color: "var(--accent)", label: "酵母菌数量", dash: true }, { pts: c.alcohol, color: "#b5502a", label: "酒精" }]}
    xMax={10} yMax={100} xTicks={10} xLabel="发酵时间（天）" yLabel="相对含量（示意）" /><Note>发酵瓶留有约 1/3 的空间，拧紧瓶盖后定期放气。曲线为示意。</Note></>}
    right={day === null ? <NumAnswer label="从第几天起，酵母菌开始大量产生酒精？" unit="天" answer={wineSwitch(seed)} done={false} onMiss={ctx.miss} hint="看 O₂ 什么时候耗尽：有氧时酵母菌主要进行有氧呼吸、大量繁殖。" onRight={setDay} />
      : <Pick q="取发酵液，用哪种试剂检测是否产生了酒精？" options={ALCOHOL_REAGENTS} answer="dichromate" done={ctx.done[1]} onMiss={ctx.miss}
        onRight={reagent => ctx.complete(1, "O₂ 耗尽后酵母菌进行无氧呼吸产生酒精；橙色的酸性重铬酸钾与酒精反应变成灰绿色。", { day, reagent })} />} />;
}
function Pickle({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const [peak, setPeak] = useState<number | null>(ctx.done[2] ? nitritePeak(seed) : null);
  return <Two left={<><LineChart series={[{ pts: nitriteCurve(seed), color: "#b5502a", label: "亚硝酸盐" }]} xMax={14} yMax={24} xTicks={7} xLabel="腌制时间（天）" yLabel="亚硝酸盐含量（mg/kg，示意）" />
    <Note>泡菜坛口用水密封，乳酸菌在无氧条件下把葡萄糖分解成乳酸。数值为示意。</Note></>}
    right={peak === null ? <NumAnswer label="腌制到第几天，亚硝酸盐含量最高？" unit="天" answer={nitritePeak(seed)} done={false} onMiss={ctx.miss} hint="找曲线的最高点。" onRight={setPeak} />
      : <Pick q="什么时候食用泡菜比较合适？" options={{ low: "亚硝酸盐含量降到较低后再食用", peak: "含量最高时食用最好", any: "随时都可以" }} answer="low" done={ctx.done[2]} onMiss={ctx.miss}
        onRight={eat => ctx.complete(2, "腌制初期杂菌和硝酸盐还原菌使亚硝酸盐增加；随着乳酸积累、pH 下降，杂菌受抑制，亚硝酸盐含量又下降。", { peak, eat })} />} />;
}
export const e3ferment = (seed: number): LessonConfig => ({
  phenomenon: { question: "葡萄放久了会有酒味，酒放久了又会变酸，泡菜越腌越酸。这些变化是谁“干”的？", cards: [
    { caption: "葡萄酒与果醋", art: <Art bg="#f4ead8"><rect x={80} y={50} width={50} height={100} rx={10} fill="#7a2a4a" /><rect x={95} y={30} width={20} height={24} fill="#5a4a3a" /><rect x={190} y={60} width={50} height={90} rx={10} fill="#d8a040" /><rect x={205} y={40} width={20} height={22} fill="#5a4a3a" /></Art> },
    { caption: "用水密封的泡菜坛", art: <Art bg="#e6efe6"><path d="M110 60 h100 q30 40 15 100 h-130 q-15 -60 15 -100z" fill="#a8743a" /><rect x={120} y={44} width={80} height={18} rx={6} fill="#6a8ab0" /><rect x={135} y={34} width={50} height={14} rx={4} fill="#5a4a3a" /></Art> },
  ] },
  guess: { question: "制作果醋时，发酵瓶应该怎样处理？", options: ["密封", "持续通入无菌空气", "放进冰箱"], right: 1, reveal: "醋酸菌是好氧细菌，制作果醋要持续通入无菌空气，温度控制在 30～35 ℃。" },
  tasks: [["果酒与果醋", "菌种和条件"], ["果酒发酵曲线", "何时产酒、怎样检测"], ["泡菜", "亚硝酸盐的变化"]],
  blanks: [
    { text: ["制作果酒利用的微生物是", "。"], options: ["酵母菌", "醋酸菌"] },
    { text: ["醋酸菌发酵的适宜温度是", "。"], options: ["30～35 ℃", "18～30 ℃"] },
    { text: ["酒精与酸性重铬酸钾反应呈现", "。"], options: ["灰绿色", "砖红色"] },
    { text: ["制作泡菜利用的微生物是", "。"], options: ["乳酸菌", "醋酸菌"] },
    { text: ["泡菜腌制过程中亚硝酸盐含量", "。"], options: ["先增加后减少", "一直增加"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["菌种与条件", "果酒曲线", "泡菜"]} render={i => i === 0 ? <Brewing ctx={ctx} seed={seed} /> : i === 1 ? <Wine ctx={ctx} seed={seed} /> : <Pickle ctx={ctx} seed={seed} />} />,
});

/* ---------------- 1.2 微生物的培养技术及应用 ---------------- */
function Dish({ n, seed }: { n: number; seed: number }) {
  const dots = useMemo(() => {
    const r = rng(seed), out: [number, number][] = [];
    while (out.length < Math.min(n, 80)) { const x = int(r, -40, 40), y = int(r, -40, 40); if (x * x + y * y < 1600) out.push([x, y]); }
    return out;
  }, [n, seed]);
  return <svg viewBox="-50 -50 100 100" className="w-full"><circle r={46} fill="#f6f0d8" stroke="#888" strokeWidth={2} />{dots.map(([x, y], k) => <circle key={k} cx={x} cy={y} r={2} fill="#c99a3a" />)}</svg>;
}
function Plates({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const p = plateTask(seed), done = ctx.done[1], [k, setK] = useState<number | null>(done ? p.k : null), [mean, setMean] = useState<number | null>(done ? p.mean : null);
  const opts = Object.fromEntries(p.rows.map(r => [String(r.k), `10^${r.k} 稀释度`])) as Record<string, string>;
  return <Two left={<><table className="w-full text-sm"><thead><tr><th className="label text-left">稀释度</th><th className="label" colSpan={3}>三个平板的菌落数</th></tr></thead>
      <tbody>{p.rows.map(r => <tr key={r.k} className={k === r.k ? "font-bold" : ""}><td>10<sup>{r.k}</sup></td>{r.counts.map((c, j) => <td key={j} className="num text-center">{c}</td>)}</tr>)}</tbody></table>
    <div className="grid grid-cols-3 gap-2">{p.counts.map((c, j) => <Dish key={j} n={c} seed={seed + j} />)}</div>
    <Note>每个平板涂布 0.1 mL 稀释液。平板上的点只画了一部分，菌落数以表格为准。</Note></>}
    right={k === null ? <Pick q="统计时应选用哪个稀释度的平板？" options={opts} answer={String(p.k)} done={false} onMiss={() => ctx.miss("应选菌落数在 30～300 之间的平板。")} onRight={() => setK(p.k)} />
      : mean === null ? <NumAnswer label={`10^${p.k} 稀释度下三个平板菌落数的平均值是多少？`} unit="个" answer={p.mean} done={false} onMiss={ctx.miss} onRight={setMean} />
      : <NumAnswer label="每毫升样品中的活菌数约为多少？" unit="个/mL" answer={p.total} done={done} onMiss={ctx.miss} hint="每克（毫升）样品中的菌数 = 平均菌落数 ÷ 涂布体积（mL）× 稀释倍数。"
        onRight={total => ctx.complete(1, `${p.mean} ÷ 0.1 × 10^${p.k} = ${p.total}。两个或多个细胞连在一起时只长成一个菌落，所以统计结果往往比实际数目偏低。`, { dilution: k, mean, total })} />} />;
}
function Select({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = selectTarget(seed), [medium, indicator] = SELECT_ANSWER[t], [m, setM] = useState<string | null>(ctx.done[2] ? medium : null);
  return <div className="space-y-3"><Brief>要从土壤中分离<b>{SELECT_TARGETS[t]}</b>，并初步鉴定。</Brief>
    {m === null ? <Pick q="应选用哪种培养基？" options={SELECT_MEDIA} answer={medium} done={false} onMiss={ctx.miss} onRight={setM} />
      : <Pick q="怎样进一步鉴定得到的菌落？" options={SELECT_INDICATORS} answer={indicator} done={ctx.done[2]} onMiss={ctx.miss}
        onRight={ind => ctx.complete(2, t === "urea" ? "只有能合成脲酶的细菌才能分解尿素、在该培养基上生长；尿素分解产生氨，使 pH 升高，酚红变红。" : "只有能分解纤维素的微生物才能以纤维素为碳源生长；刚果红与纤维素形成红色复合物，纤维素被分解后出现透明圈。", { medium: m, indicator: ind })} />}</div>;
}
export const e3microbe = (seed: number): LessonConfig => ({
  phenomenon: { question: "一克土壤里有上亿个微生物。怎样把我们想要的那一种分离出来，还要数清它有多少？", cards: [
    { caption: "平板划线后长出的单菌落", art: <Art bg="#eef0f6"><circle cx={160} cy={90} r={76} fill="#f6f0d8" stroke="#888" strokeWidth={3} /><path d="M100 50 q60 10 110 0 M100 70 q60 10 110 0 M110 100 q50 12 90 4" stroke="#c99a3a" strokeWidth={6} fill="none" strokeLinecap="round" />{[[130, 130], [160, 140], [190, 128]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={6} fill="#c99a3a" />)}</Art> },
    { caption: "高压蒸汽灭菌锅", art: <Art bg="#f2ecdc"><rect x={110} y={50} width={100} height={110} rx={16} fill="#b8c0c8" stroke="#5a6470" strokeWidth={3} /><rect x={100} y={40} width={120} height={20} rx={6} fill="#8a949e" /><circle cx={160} cy={30} r={10} fill="#fff" stroke="#5a6470" strokeWidth={2} /></Art> },
  ] },
  guess: { question: "接种环在使用前后，应该怎样处理？", options: ["在酒精灯火焰上灼烧", "用清水冲洗", "用 75% 酒精擦拭"], right: 0, reveal: "接种工具用灼烧灭菌，能杀死包括芽孢和孢子在内的全部微生物。" },
  tasks: [["无菌技术", "消毒与灭菌"], ["菌落计数", "稀释涂布平板法"], ["选择培养", "分离目的菌"]],
  blanks: [
    { text: ["使用强烈的理化方法杀死物体内外所有微生物（包括芽孢和孢子）叫作", "。"], options: ["灭菌", "消毒"] },
    { text: ["计数时一般选择菌落数为", "的平板。"], options: ["30～300", "300～3000"] },
    { text: ["能用于活菌计数的接种方法是", "。"], options: ["稀释涂布平板法", "平板划线法"] },
    { text: ["分离分解尿素的细菌，培养基应以尿素为", "。"], options: ["唯一氮源", "唯一碳源"] },
    { text: ["稀释涂布平板法统计的菌数往往比实际", "。"], options: ["偏低", "偏高"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["消毒与灭菌", "菌落计数", "选择培养"]} render={i => i === 0
    ? <TableSorter table={STERILE_ITEMS} cats={STERILE_KINDS} done={ctx.done[0]} onMiss={ctx.miss}
      onDone={sterile => ctx.complete(0, "灭菌杀死所有微生物，包括芽孢和孢子；消毒只杀死物体表面或内部的部分微生物。", { sterile })} />
    : i === 1 ? <Plates ctx={ctx} seed={seed} /> : <Select ctx={ctx} seed={seed} />} />,
});

/* ---------------- 1.3 发酵工程及其应用 ---------------- */
function Tank({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const f = faultOf(seed);
  return <Two left={<><Brief>谷氨酸棒状杆菌是好氧细菌。在中性和弱碱性条件下积累谷氨酸，在酸性条件下容易形成谷氨酰胺和 N-乙酰谷氨酰胺。</Brief>
    <table className="w-full text-sm"><thead><tr><th className="label text-left">探头</th><th className="label">适宜（示意）</th><th className="label">当前</th></tr></thead>
      <tbody>{(Object.keys(FAULTS) as (keyof typeof FAULTS)[]).map(k => <tr key={k}><td>{FAULTS[k].name}</td><td className="num text-center">{FAULTS[k].normal}</td>
        <td className={`num text-center font-bold ${k === f ? "text-danger" : ""}`}>{k === f ? FAULTS[k].now : FAULTS[k].normal}</td></tr>)}</tbody></table></>}
    right={<Pick q={`发酵罐的${FAULTS[f].name}读数异常，应该怎样调控？`} options={FIXES} answer={FAULTS[f].fix} done={ctx.done[1]} onMiss={ctx.miss}
      onRight={fix => ctx.complete(1, "发酵过程中要随时检测温度、pH、溶解氧等，及时添加营养物质并调控条件，这是发酵罐内发酵这个中心环节的关键。", { fix })} />} />;
}
export const e3industry = (seed: number): LessonConfig => ({
  phenomenon: { question: "家里酿一坛酒靠经验；工厂一罐几十吨的发酵，怎样保证每一批都稳定、高产？", cards: [
    { caption: "带搅拌和探头的发酵罐", art: <Art bg="#eef0f6"><rect x={120} y={30} width={80} height={130} rx={30} fill="#c8d0d8" stroke="#5a6470" strokeWidth={3} /><line x1={160} y1={14} x2={160} y2={140} stroke="#5a6470" strokeWidth={4} /><path d="M140 120 h40 M140 90 h40" stroke="#5a6470" strokeWidth={4} /><rect x={210} y={70} width={30} height={20} rx={4} fill="#fff" stroke="#5a6470" /></Art> },
    { caption: "味精、啤酒、青霉素都来自发酵工程", art: <Art bg="#f4ead8"><rect x={70} y={70} width={40} height={80} rx={6} fill="#fff" stroke="#999" /><rect x={140} y={50} width={40} height={100} rx={8} fill="#c98a2a" /><rect x={210} y={90} width={40} height={60} rx={6} fill="#dce8f4" stroke="#6a8ab0" /></Art> },
  ] },
  guess: { question: "发酵工程的中心环节是", options: ["选育菌种", "发酵罐内发酵", "分离、提纯产物"], right: 1, reveal: "发酵罐内发酵是发酵工程的中心环节，要严格控制温度、pH 和溶解氧等条件。" },
  tasks: [["基本环节", "从菌种到产品"], ["调控发酵", "读探头数据"], ["获得产品", "菌体还是代谢物"]],
  blanks: [
    { text: ["发酵工程的第一步是选育", "的菌种。"], options: ["性状优良", "数量最多"] },
    { text: ["发酵工程的中心环节是", "。"], options: ["发酵罐内发酵", "配制培养基"] },
    { text: ["谷氨酸棒状杆菌在", "条件下积累谷氨酸。"], options: ["中性和弱碱性", "酸性"] },
    { text: ["产品是代谢物时，要根据其性质采取适当的", "措施。"], options: ["提取、分离和纯化", "过滤、沉淀"] },
    { text: ["通过发酵获得大量微生物菌体，可以制成", "，用作饲料。"], options: ["单细胞蛋白", "抗生素"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["基本环节", "调控发酵", "获得产品"]} render={i => i === 0
    ? <div className="space-y-3"><Brief>把发酵工程的基本环节按顺序排好。</Brief>
      <Sequencer cards={INDUSTRY_STEPS} answer={INDUSTRY_ORDER} seed={seed} done={ctx.done[0]} onMiss={ctx.miss}
        onDone={steps => ctx.complete(0, "菌种可以从自然界中筛选，也可以通过诱变育种或基因工程育种获得；扩大培养是为了得到足够数量的菌种。", { steps })} /></div>
    : i === 1 ? <Tank ctx={ctx} seed={seed} />
    : <TableSorter table={PRODUCTS} cats={PRODUCT_KINDS} done={ctx.done[2]} onMiss={ctx.miss}
      onDone={products => ctx.complete(2, "产品是微生物细胞本身时，用过滤、沉淀等方法将菌体分离和干燥；产品是代谢物时，要进行提取、分离和纯化。", { products })} />} />,
});
