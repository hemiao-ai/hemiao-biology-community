"use client";
/** 必修 2 第 3~4 章：基因的本质、基因的表达 */
import { useState } from "react";
import { MultiPick, Note, NumAnswer, Pick, Sequencer, TaskTabs } from "@/components/bio/kit";
import {
  AMINO, AVERY_ENZ, averyAnswer, averyEnzyme, bandOf, BANDS, baseTask, CODON_TABLE, complement, DNA_FEATURE_ANSWER, DNA_FEATURES, FLOW_KINDS, FLOWS, GENE_SCALE,
  GENE_SCALE_ORDER, geneSize, GRIFFITH, mesGen, methylTask, MICE, mrnaOf, PHAGE_ANSWER, PHAGE_LABEL, PHAGE_PROGENY, PHAGE_WHERE, phageLabel, REPL_ANSWER, REPL_NEEDS,
  replTask, seqKinds, strandOf, templateOf, WAY_KINDS, WAYS, type Amino,
} from "@/lib/hs/b2/data";
import { Art } from "../../LabKit";
import type { LessonConfig, LessonCtx } from "../../LessonShell";
import { Brief, TableSorter, Two } from "../kit";

const BASE_COLORS: Record<string, string> = { A: "#cc4130", T: "#3a6a8a", U: "#c9a24a", G: "#3f7d3a", C: "#6b4ea0" };
export const Cell = ({ b }: { b?: string }) => <span className="grid h-9 w-7 place-items-center rounded-[6px] border border-panel-border font-mono text-sm font-bold text-white"
  style={{ background: b ? BASE_COLORS[b] : "transparent" }}>{b ?? ""}</span>;

/** 按碱基互补配对，逐个写出另一条链 */
export function BaseBuilder({ top, topLabel, bottomLabel, alphabet, answer, done, onMiss, onDone }: {
  top: string; topLabel: string; bottomLabel: string; alphabet: readonly string[]; answer: string; done: boolean; onMiss: (t: string) => void; onDone: (v: string) => void;
}) {
  const [v, setV] = useState(done ? answer : "");
  const check = () => {
    const bad = [...answer].findIndex((b, i) => v[i] !== b);
    if (bad < 0) return onDone(v);
    setV(v.slice(0, bad)); onMiss(`第 ${bad + 1} 个碱基不对：${top[bad]} 应与谁配对？从这里重新写。`);
  };
  return <div className="space-y-3"><div className="overflow-x-auto"><div className="inline-grid gap-1" style={{ gridTemplateColumns: `80px repeat(${top.length}, 28px)` }}>
      <span className="self-center text-xs text-muted">{topLabel}</span>{[...top].map((b, i) => <Cell key={`t${i}`} b={b} />)}
      <span className="self-center text-xs text-muted">{bottomLabel}</span>{[...top].map((_, i) => <Cell key={`b${i}`} b={v[i]} />)}</div></div>
    {!done && <div className="flex flex-wrap gap-2">{alphabet.map(b => <button key={b} type="button" className="choice font-mono" disabled={v.length >= answer.length} onClick={() => setV(v + b)}>{b}</button>)}
      <button type="button" className="btn btn-sm btn-secondary" disabled={!v} onClick={() => setV(v.slice(0, -1))}>退格</button>
      <button type="button" className="btn btn-sm" disabled={v.length < answer.length} onClick={check}>检查</button></div>}</div>;
}

/* ---------------- 3.1 DNA 是主要的遗传物质 ---------------- */
function Phage({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const l = phageLabel(seed), [where, setWhere] = useState<string | null>(null);
  return <Two left={<svg viewBox="0 0 200 180" className="w-full max-w-[220px]"><path d="M70 20 v120 q30 30 60 0 v-120" fill="#fff" stroke="#555" strokeWidth={3} />
      <rect x={73} y={50} width={54} height={80} fill="#e4f0f6" /><ellipse cx={100} cy={148} rx={24} ry={8} fill="#c9a24a" />
      {where && <circle cx={100} cy={where === "sup" ? 80 : 146} r={8} fill="#cc4130" opacity={0.8} />}
      <text x={140} y={84} fontSize={11}>上清液</text><text x={140} y={152} fontSize={11}>沉淀物</text></svg>}
    right={<><Brief>用<b>{PHAGE_LABEL[l]}</b>侵染未标记的大肠杆菌，短时间保温后搅拌、离心。上清液中主要是较轻的噬菌体颗粒，沉淀物中主要是被感染的大肠杆菌。</Brief>
      {where === null ? <Pick q="放射性主要出现在" options={PHAGE_WHERE} answer={PHAGE_ANSWER[l].where} done={false} onMiss={ctx.miss} onRight={setWhere} />
        : <Pick q="大肠杆菌裂解后释放的子代噬菌体中" options={PHAGE_PROGENY} answer={PHAGE_ANSWER[l].progeny} done={ctx.done[2]} onMiss={ctx.miss}
          onRight={progeny => ctx.complete(2, "侵染时只有 DNA 进入细菌，蛋白质外壳留在外面；子代 DNA 半保留复制，只有少数含亲代 DNA 链。DNA 才是噬菌体的遗传物质。", { where, progeny })} />}</>} />;
}
export const h2dnamaterial = (seed: number): LessonConfig => {
  const e = averyEnzyme(seed);
  return {
    phenomenon: { question: "染色体由 DNA 和蛋白质组成，究竟哪一种才是遗传物质？科学家怎样把两者分开研究？", cards: [
      { caption: "S 型细菌有荚膜，菌落光滑", art: <Art bg="#eef4e6">{[100, 160, 220].map(x => <g key={x}><circle cx={x} cy={90} r={24} fill="#e8f0d0" stroke="#8aa84a" strokeWidth={6} /><circle cx={x} cy={90} r={14} fill="#b8d080" /></g>)}</Art> },
      { caption: "T2 噬菌体：蛋白质外壳包着 DNA", art: <Art bg="#eef0f6"><path d="M160 30 l30 18 v34 l-30 18 l-30 -18 v-34z" fill="#c8daf0" stroke="#3a6a8a" strokeWidth={3} /><path d="M160 100 v40 M160 140 l-30 26 M160 140 l30 26" stroke="#3a6a8a" strokeWidth={4} /></Art> },
    ] },
    guess: { question: "噬菌体侵染细菌时，进入细菌体内的是", options: ["DNA", "蛋白质外壳", "整个噬菌体"], right: 0, reveal: "侵染时噬菌体的 DNA 注入细菌，蛋白质外壳留在细胞外。" },
    tasks: [["格里菲思", "小鼠的存活"], ["艾弗里", "减法原理"], ["噬菌体侵染", "同位素标记"]],
    blanks: [
      { text: ["格里菲思推测，加热致死的 S 型细菌中含有某种", "。"], options: ["转化因子", "荚膜"] },
      { text: ["艾弗里的实验证明，", "才是使 R 型细菌产生稳定遗传变化的物质。"], options: ["DNA", "蛋白质"] },
      { text: ["赫尔希和蔡斯用", "标记噬菌体的蛋白质，"], options: ["³⁵S", "³²P"] },
      { text: ["用", "标记噬菌体的 DNA。"], options: ["³²P", "³⁵S"] },
      { text: ["绝大多数生物的遗传物质是 DNA，所以说 DNA 是", "。"], options: ["主要的遗传物质", "唯一的遗传物质"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["格里菲思", "艾弗里", "噬菌体"]} render={i => i === 0
      ? <div className="space-y-3"><Brief>预测给小鼠注射后的结果。</Brief>
        <TableSorter table={GRIFFITH} cats={MICE} done={ctx.done[0]} onMiss={ctx.miss} onDone={mice => ctx.complete(0, "加热致死的 S 型细菌中有“转化因子”，能使 R 型细菌转化为有毒的 S 型细菌。", { mice })} /></div>
      : i === 1 ? <div className="space-y-3"><Brief>S 型细菌的细胞提取物先用<b>{AVERY_ENZ[e]}</b>处理，再加入有 R 型活细菌的培养基中培养。</Brief>
        <Pick q="培养基上会出现什么？" options={{ yes: "既有 R 型细菌，也有 S 型细菌", no: "只有 R 型细菌" }} answer={averyAnswer(e)} done={ctx.done[1]} onMiss={ctx.miss}
          onRight={transform => ctx.complete(1, e === "dnase" ? "DNA 被水解后，转化不再发生：转化因子是 DNA。" : `${AVERY_ENZ[e]}去除了相应物质，DNA 还在，转化照样发生。`, { transform })} /></div>
      : <Phage ctx={ctx} seed={seed} />} />,
  };
};

/* ---------------- 3.2 DNA 的结构 ---------------- */
function BaseCalc({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = baseTask(seed), [g, setG] = useState<number | null>(null);
  return <div className="space-y-3"><Brief>某双链 DNA 分子共有 <b>{t.total}</b> 个碱基，其中腺嘌呤（A）占 <b>{t.a}%</b>。</Brief>
    {g === null ? <NumAnswer label="鸟嘌呤（G）占碱基总数的百分之多少？" unit="%" answer={t.g} done={false} onMiss={ctx.miss} hint="A = T，G = C，所以 A + G 占 50%。" onRight={setG} />
      : <NumAnswer label="这个 DNA 分子中共有多少个氢键？" unit="个" answer={t.hbonds} done={ctx.done[1]} onMiss={ctx.miss} hint="先算出 A—T 碱基对和 G—C 碱基对各多少个，A—T 之间 2 个氢键，G—C 之间 3 个。"
        onRight={hbonds => ctx.complete(1, `A—T 对 ${t.aCount} 个、G—C 对 ${t.gCount} 个。G—C 对越多，DNA 越稳定。`, { g, hbonds })} />}</div>;
}
export const h2dnastruct = (seed: number): LessonConfig => {
  const s = strandOf(seed);
  return {
    phenomenon: { question: "沃森和克里克根据 X 射线衍射图谱等资料，搭出了 DNA 双螺旋模型。两条链是怎样连在一起的？", cards: [
      { caption: "DNA 的 X 射线衍射图谱（示意）", art: <Art bg="#1c2430">{[0, 1, 2, 3, 4].map(k => <g key={k}><ellipse cx={160 - 14 - k * 10} cy={40 + k * 25} rx={6} ry={3} fill="#e8e8e8" /><ellipse cx={160 + 14 + k * 10} cy={40 + k * 25} rx={6} ry={3} fill="#e8e8e8" /></g>)}</Art> },
      { caption: "双螺旋：碱基对在内侧", art: <Art bg="#eef0f6">{Array.from({ length: 9 }, (_, k) => { const y = 20 + k * 18, dx = [0, 22, 32, 22, 0, -22, -32, -22, 0][k]; return <g key={k}><line x1={160 - dx} x2={160 + dx} y1={y} y2={y} stroke="#6b4ea0" strokeWidth={3} /><circle cx={160 - dx} cy={y} r={5} fill="#c9a24a" /><circle cx={160 + dx} cy={y} r={5} fill="#3a6a8a" /></g>; })}</Art> },
    ] },
    guess: { question: "DNA 两条链上的碱基怎样配对？", options: ["A 与 T、G 与 C 配对", "A 与 G、T 与 C 配对", "任意配对"], right: 0, reveal: "碱基之间严格遵循互补配对：A 与 T、G 与 C，靠氢键相连。" },
    tasks: [["碱基互补配对", "写出另一条链"], ["碱基计算", "比例与氢键"], ["结构特点", "双螺旋模型"]],
    blanks: [
      { text: ["DNA 由两条单链按", "方式盘旋成双螺旋结构。"], options: ["反向平行", "同向平行"] },
      { text: ["", "交替连接，排列在外侧，构成基本骨架。"], options: ["脱氧核糖和磷酸", "碱基和磷酸"] },
      { text: ["两条链上的碱基通过", "连接成碱基对。"], options: ["氢键", "肽键"] },
      { text: ["碱基配对时，", "配对，G 与 C 配对。"], options: ["A 与 T", "A 与 U"] },
      { text: ["双链 DNA 中，嘌呤数占碱基总数的", "。"], options: ["50%", "25%"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["碱基配对", "碱基计算", "结构特点"]} render={i => i === 0
      ? <div className="space-y-3"><Brief>已知 DNA 一条链的碱基序列，按碱基互补配对原则写出另一条链。</Brief>
        <BaseBuilder top={s} topLabel="5′ 一条链 3′" bottomLabel="3′ 互补链 5′" alphabet={["A", "T", "G", "C"]} answer={complement(s)} done={ctx.done[0]} onMiss={ctx.miss}
          onDone={strand => ctx.complete(0, "一条链的碱基序列确定了，另一条链也就确定了；两条链方向相反。", { strand })} /></div>
      : i === 1 ? <BaseCalc ctx={ctx} seed={seed} />
      : <MultiPick q="下列关于 DNA 双螺旋结构的描述，正确的是（选出全部）" options={DNA_FEATURES} answer={[...DNA_FEATURE_ANSWER]} done={ctx.done[2]} onMiss={ctx.miss}
        onRight={features => ctx.complete(2, "外侧是脱氧核糖—磷酸骨架，内侧是碱基对，两链反向平行。", { features })} />} />,
  };
};

/* ---------------- 3.3 DNA 的复制 ---------------- */
function Tube({ x, bands, label }: { x: number; bands: [number, number][]; label: string }) {
  return <g><rect x={x} y={20} width={36} height={120} rx={14} fill="#fff" stroke="#555" strokeWidth={2} />
    {bands.map(([y, w], k) => <rect key={k} x={x + 4} y={y} width={28} height={w} fill="#6b4ea0" />)}<text x={x + 18} y={156} fontSize={10} textAnchor="middle">{label}</text></g>;
}
export const h2replication = (seed: number): LessonConfig => {
  const n = mesGen(seed), t = replTask(seed);
  return {
    phenomenon: { question: "细胞分裂前 DNA 要复制一份。新 DNA 是两条全新的链，还是一条旧链加一条新链？", cards: [
      { caption: "复制叉：边解旋边复制", art: <Art bg="#eef0f6"><path d="M40 80 h100 M40 100 h100" stroke="#3a6a8a" strokeWidth={5} /><path d="M140 80 L280 40 M140 100 L280 140" stroke="#3a6a8a" strokeWidth={5} /><path d="M160 84 L280 52 M160 96 L280 128" stroke="#cc4130" strokeWidth={4} strokeDasharray="8 4" /></Art> },
      { caption: "密度梯度离心：重带、中带、轻带", art: <Art bg="#f4f4f8"><rect x={140} y={20} width={40} height={140} rx={16} fill="#fff" stroke="#555" strokeWidth={2} />{[50, 90, 130].map((y, k) => <rect key={y} x={144} y={y} width={32} height={6} fill={["#ccc", "#6b4ea0", "#ccc"][k]} />)}</Art> },
    ] },
    guess: { question: "DNA 的复制方式是", options: ["半保留复制", "全保留复制", "随机复制"], right: 0, reveal: "每个子代 DNA 都保留了亲代 DNA 的一条链，这叫半保留复制。" },
    tasks: [["同位素示踪", "离心条带"], ["复制计算", "需要多少原料"], ["复制条件", "模板、原料、能量、酶"]],
    blanks: [
      { text: ["新合成的 DNA 各含一条母链和一条子链，这种复制方式叫作", "。"], options: ["半保留复制", "全保留复制"] },
      { text: ["复制开始时，DNA 在解旋酶的作用下", "。"], options: ["解旋", "水解"] },
      { text: ["以母链为模板，在", "等酶的作用下合成子链。"], options: ["DNA 聚合酶", "RNA 聚合酶"] },
      { text: ["DNA 复制是一个", "的过程。"], options: ["边解旋边复制", "先全部解旋再复制"] },
      { text: ["", "保证了复制能够准确地进行。"], options: ["碱基互补配对", "肽键的形成"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["离心条带", "复制计算", "复制条件"]} render={i => i === 0
      ? <Two left={<><svg viewBox="0 0 200 165" className="w-full max-w-xs"><Tube x={20} bands={[[118, 6]]} label="¹⁵N 亲代" /><Tube x={80} bands={[[30, 6], [74, 6], [118, 6]]} label="位置参照" />
          <Tube x={140} bands={ctx.done[0] ? (n === 1 ? [[74, 6]] : n === 2 ? [[74, 5], [30, 5]] : [[74, 3], [30, 8]]) : []} label={`第 ${n} 代`} />
          <text x={124} y={34} fontSize={9}>轻</text><text x={124} y={78} fontSize={9}>中</text><text x={124} y={122} fontSize={9}>重</text></svg><Note>条带粗细表示 DNA 的相对含量（示意）。</Note></>}
        right={<><Brief>大肠杆菌在 ¹⁵N 培养基中繁殖多代，DNA 全被 ¹⁵N 标记（重带）。转到 ¹⁴N 培养基中，繁殖 <b>{n}</b> 代后提取 DNA 离心。</Brief>
          <Pick q="离心后，条带的情况是" options={BANDS} answer={bandOf(n)} done={ctx.done[0]} onMiss={ctx.miss}
            onRight={band => ctx.complete(0, "如果是全保留复制，第 1 代就应出现重带和轻带；实际只有中带，证明 DNA 是半保留复制。", { band })} /></>} />
      : i === 1 ? <Copy ctx={ctx} t={t} />
      : <MultiPick q="DNA 复制需要的基本条件有（选出全部）" options={REPL_NEEDS} answer={[...REPL_ANSWER]} done={ctx.done[2]} onMiss={ctx.miss}
        onRight={needs => ctx.complete(2, "核糖核苷酸和 RNA 聚合酶是转录用的。复制需要模板、4 种脱氧核苷酸、ATP 和酶。", { needs })} />} />,
  };
};
function Copy({ ctx, t }: { ctx: LessonCtx; t: ReturnType<typeof replTask> }) {
  const [total, setTotal] = useState<number | null>(null);
  return <div className="space-y-3"><Brief>某 DNA 分子中含有 <b>{t.a}</b> 个腺嘌呤（A），连续复制 <b>{t.n}</b> 次。</Brief>
    {total === null ? <NumAnswer label="共得到多少个 DNA 分子？" unit="个" answer={t.total} done={false} onMiss={ctx.miss} hint="每复制一次，DNA 分子数加倍。" onRight={setTotal} />
      : <NumAnswer label="共需要游离的腺嘌呤脱氧核苷酸多少个？" unit="个" answer={t.need} done={ctx.done[1]} onMiss={ctx.miss} hint="新增的 DNA 相当于 (2ⁿ − 1) 个，每个含 A 的数目与亲代相同。"
        onRight={need => ctx.complete(1, `${t.a} × (2^${t.n} − 1) = ${t.need}。其中只有 2 个 DNA 分子含有最初的母链。`, { total, need })} />}</div>;
}

/* ---------------- 3.4 基因通常是有遗传效应的 DNA 片段 ---------------- */
export const h2gene = (seed: number): LessonConfig => {
  const k = seqKinds(seed);
  return {
    phenomenon: { question: "人的一个细胞里只有 46 个 DNA 分子，却有约 2 万个基因。基因和 DNA 到底是什么关系？", cards: [
      { caption: "一个 DNA 分子上有许多个基因", art: <Art bg="#eef0f6"><rect x={30} y={80} width={260} height={20} rx={10} fill="#c8daf0" />{[[50, 40], [120, 30], [190, 60]].map(([x, w]) => <rect key={x} x={x} y={80} width={w} height={20} fill="#6b4ea0" />)}</Art> },
      { caption: "转入荧光蛋白基因的小鼠会发光", art: <Art bg="#1c2430"><ellipse cx={160} cy={100} rx={60} ry={34} fill="#6af08a" opacity={0.85} /><circle cx={110} cy={86} r={18} fill="#6af08a" opacity={0.85} /></Art> },
    ] },
    guess: { question: "DNA 上的所有片段都是基因吗？", options: ["不是，只有具有遗传效应的片段才是基因", "是，DNA 就是基因", "不是，基因是蛋白质"], right: 0, reveal: "DNA 上还有许多不是基因的片段；基因通常是有遗传效应的 DNA 片段。" },
    tasks: [["层次关系", "从小到大"], ["遗传信息", "排列方式有多少"], ["为什么说“通常”", "RNA 病毒"]],
    blanks: [
      { text: ["基因通常是有", "的 DNA 片段。"], options: ["遗传效应", "调节作用"] },
      { text: ["一个 DNA 分子上有", "个基因。"], options: ["许多", "一"] },
      { text: ["基因的基本组成单位是", "。"], options: ["脱氧核苷酸", "氨基酸"] },
      { text: ["遗传信息蕴藏在 4 种碱基的", "之中。"], options: ["排列顺序", "数量多少"] },
      { text: ["对 RNA 病毒而言，基因是有遗传效应的", "片段。"], options: ["RNA", "蛋白质"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["层次关系", "排列方式", "通常是"]} render={i => i === 0
      ? <div className="space-y-3"><Brief>从小到大，排出这四个层次。</Brief>
        <Sequencer cards={GENE_SCALE} answer={GENE_SCALE_ORDER} seed={seed} done={ctx.done[0]} onMiss={ctx.miss}
          onDone={order => ctx.complete(0, "染色体是 DNA 的主要载体，一个 DNA 上有许多基因，每个基因由许多脱氧核苷酸组成。", { order })} /></div>
      : i === 1 ? <Two left={<svg viewBox="0 0 220 90" className="w-full">{Array.from({ length: k.n }, (_, j) => <g key={j}><rect x={20 + j * 38} y={20} width={30} height={22} rx={5} fill="#c8daf0" stroke="#3a6a8a" /><text x={35 + j * 38} y={36} fontSize={12} textAnchor="middle">?</text>
          <rect x={20 + j * 38} y={46} width={30} height={22} rx={5} fill="#f4c8c0" stroke="#cc4130" /></g>)}<text x={110} y={86} fontSize={10} textAnchor="middle">每个位置可以是 A—T、T—A、G—C、C—G</text></svg>}
        right={<NumAnswer label={`一段由 ${k.n} 个碱基对组成的 DNA 片段，碱基对的排列方式最多有多少种？`} unit="种" answer={k.kinds} done={ctx.done[1]} onMiss={ctx.miss} hint={`每个位置有 4 种可能，${k.n} 个位置相乘。`}
          onRight={kinds => ctx.complete(1, `4 的 ${k.n} 次方 = ${k.kinds}。碱基排列顺序千变万化，构成 DNA 的多样性；特定的排列顺序构成每个 DNA 的特异性。`, { kinds })} />} />
      : <Pick q="为什么说基因“通常”是有遗传效应的 DNA 片段？" options={{ rna: "有些病毒的遗传物质是 RNA，它们的基因是有遗传效应的 RNA 片段", all: "DNA 上的所有片段都是基因", protein: "有些生物的基因是蛋白质" }}
        answer="rna" done={ctx.done[2]} onMiss={ctx.miss} onRight={why => ctx.complete(2, "烟草花叶病毒、HIV 等 RNA 病毒的遗传信息储存在 RNA 中。", { why })} />} />,
  };
};

/* ---------------- 4.1 基因指导蛋白质的合成 ---------------- */
function Translate({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const codons = mrnaOf(seed), [got, setGot] = useState<Amino[]>(ctx.done[1] ? codons.map(c => CODON_TABLE[c]) : []), at = got.length;
  const choose = (a: Amino) => {
    if (a !== CODON_TABLE[codons[at]]) return ctx.miss(`密码子 ${codons[at]} 不编码${AMINO[a]}，查一查密码子表。`);
    const next = [...got, a]; setGot(next);
    if (next.length === codons.length) ctx.complete(1, "起始密码子 AUG 编码甲硫氨酸，遇到终止密码子翻译停止。", { peptide: next });
  };
  return <div className="space-y-3"><Brief>核糖体沿 mRNA 移动，每读取一个密码子，tRNA 就运来对应的氨基酸。依次选出每个密码子对应的氨基酸。</Brief>
    <div className="flex flex-wrap gap-2">{codons.map((c, i) => <div key={i} className={`rounded-[8px] border px-2 py-1 text-center text-sm ${i === at ? "border-ink" : "border-panel-border"}`}>
      <div className="font-mono font-bold">{c}</div><div className="text-xs text-muted">{got[i] ? AMINO[got[i]] : "？"}</div></div>)}</div>
    <Note>密码子表（节选）：{Object.entries(CODON_TABLE).map(([c, a]) => `${c} ${AMINO[a].replace("（不编码氨基酸）", "")}`).join("，")}</Note>
    {at < codons.length && <div className="flex flex-wrap gap-2">{(Object.keys(AMINO) as Amino[]).map(a => <button key={a} type="button" className="choice" onClick={() => choose(a)}>{AMINO[a]}</button>)}</div>}</div>;
}
export const h2express = (seed: number): LessonConfig => {
  const tpl = templateOf(seed), mrna = mrnaOf(seed).join(""), g = geneSize(seed);
  return {
    phenomenon: { question: "DNA 在细胞核里，蛋白质却在细胞质的核糖体上合成。遗传信息是怎样“搬运”出来的？", cards: [
      { caption: "转录：以 DNA 一条链为模板合成 RNA", art: <Art bg="#eef0f6"><path d="M30 70 h260 M30 110 h260" stroke="#3a6a8a" strokeWidth={5} /><path d="M120 90 h120" stroke="#c9a24a" strokeWidth={5} /><ellipse cx={240} cy={90} rx={30} ry={28} fill="#c8a0d8" opacity={0.6} /></Art> },
      { caption: "翻译：核糖体沿 mRNA 移动", art: <Art bg="#f6f2ea"><path d="M20 120 h280" stroke="#c9a24a" strokeWidth={5} /><ellipse cx={160} cy={100} rx={44} ry={34} fill="#b8d0e8" stroke="#3a6a8a" strokeWidth={2} />{[100, 120, 140].map(x => <circle key={x} cx={x} cy={40} r={9} fill="#cc4130" />)}</Art> },
    ] },
    guess: { question: "把遗传信息从细胞核带到细胞质的“信使”是", options: ["mRNA", "tRNA", "DNA"], right: 0, reveal: "mRNA 在细胞核中转录产生，通过核孔进入细胞质，作为翻译的模板。" },
    tasks: [["转录", "写出 mRNA"], ["翻译", "查密码子表"], ["数量关系", "碱基与氨基酸"]],
    blanks: [
      { text: ["以 DNA 的一条链为模板合成 RNA 的过程叫作", "，"], options: ["转录", "复制"] },
      { text: ["这一过程需要", "。"], options: ["RNA 聚合酶", "DNA 聚合酶"] },
      { text: ["以 mRNA 为模板合成具有一定氨基酸顺序的蛋白质，叫作", "。"], options: ["翻译", "转录"] },
      { text: ["mRNA 上决定 1 个氨基酸的 3 个相邻碱基叫作", "。"], options: ["密码子", "反密码子"] },
      { text: ["识别密码子并转运氨基酸的是", "。"], options: ["tRNA", "rRNA"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["转录", "翻译", "数量关系"]} render={i => i === 0
      ? <div className="space-y-3"><Brief>以下面这条 DNA 模板链为模板转录。注意 RNA 中没有 T，与 A 配对的是 U。</Brief>
        <BaseBuilder top={tpl} topLabel="3′ 模板链 5′" bottomLabel="5′ mRNA 3′" alphabet={["A", "U", "G", "C"]} answer={mrna} done={ctx.done[0]} onMiss={ctx.miss}
          onDone={v => ctx.complete(0, "转录时遵循 A—U、T—A、G—C、C—G 的配对，mRNA 与非模板链的序列相同（T 换成 U）。", { template: tpl, mrna: v })} /></div>
      : i === 1 ? <Translate ctx={ctx} seed={seed} />
      : <NumAnswer label={`某蛋白质由 ${g.m} 个氨基酸组成。不考虑终止密码子等，控制它合成的基因中至少有多少个碱基？`} unit="个" answer={g.bases} done={ctx.done[2]} onMiss={ctx.miss}
        hint="1 个氨基酸 ↔ mRNA 上 3 个碱基 ↔ 基因（双链）中 6 个碱基。"
        onRight={bases => ctx.complete(2, `基因碱基数 ∶ mRNA 碱基数 ∶ 氨基酸数 = 6 ∶ 3 ∶ 1，mRNA 至少 ${g.mrna} 个碱基。`, { bases })} />} />,
  };
};

/* ---------------- 4.2 基因表达与性状的关系 ---------------- */
function Methyl({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = methylTask(seed), [yellow, setYellow] = useState<string | null>(null);
  return <Two left={<><svg viewBox="0 0 240 150" className="w-full">{t.mice.map((m, k) => <g key={m.key}>
      <ellipse cx={34 + k * 58} cy={50} rx={24} ry={16} fill={yellow ? `hsl(45 ${Math.round(90 - m.level * 0.8)}% ${Math.round(60 - m.level * 0.35)}%)` : "#ddd"} stroke="#555" />
      <rect x={24 + k * 58} y={130 - m.level} width={20} height={m.level} fill="#6b4ea0" /><text x={34 + k * 58} y={146} fontSize={10} textAnchor="middle">{m.name} {m.level}%</text></g>)}</svg>
      <Note>柱高表示 Aᵛʸ 基因上游序列的甲基化程度（示意）。</Note></>}
    right={yellow === null ? <><Brief>四只小鼠的基因型都是 Aᵛʸa，Aᵛʸ 表达越多，毛色越黄。甲基化会抑制基因的表达。</Brief>
        <Pick q="哪只小鼠的毛色最黄？" options={Object.fromEntries(t.mice.map(m => [m.key, `${m.name}鼠`]))} answer={t.yellow} done={false} onMiss={ctx.miss} onRight={setYellow} /></>
      : <Pick q="基因的碱基序列不变，而基因表达和表型发生可遗传变化的现象叫作" options={{ epi: "表观遗传", mut: "基因突变", recomb: "基因重组" }} answer="epi" done={ctx.done[2]} onMiss={ctx.miss}
        onRight={epi => ctx.complete(2, "甲基化程度越高，Aᵛʸ 表达越少，毛色越深。DNA 甲基化、组蛋白修饰等都会影响基因表达。", { yellow, epi })} />} />;
}
export const h2trait = (seed: number): LessonConfig => ({
  phenomenon: { question: "同卵双胞胎的基因几乎完全相同，长大后却可能一胖一瘦、一个患病一个健康。基因和性状是一一对应的吗？", cards: [
    { caption: "皱粒豌豆与圆粒豌豆", art: <Art bg="#f4f0e4"><circle cx={110} cy={90} r={34} fill="#c9d870" stroke="#6a7a3a" strokeWidth={2} /><path d="M184 66 q20 -10 36 4 q20 20 0 40 q-16 16 -36 0 q10 -20 0 -44z" fill="#c9d870" stroke="#6a7a3a" strokeWidth={2} /></Art> },
    { caption: "同一基因型、不同毛色的小鼠", art: <Art bg="#eef0f6">{["#e8c040", "#b89050", "#6a5040"].map((c, k) => <ellipse key={c} cx={80 + k * 80} cy={95} rx={32} ry={20} fill={c} />)}</Art> },
  ] },
  guess: { question: "柳穿鱼两种花的 Lcyc 基因序列相同，花形却不同，原因可能是", options: ["基因的甲基化程度不同，表达情况不同", "发生了基因突变", "染色体数目不同"], right: 0, reveal: "Lcyc 基因被高度甲基化后不能表达，花形就改变了，这是表观遗传。" },
  tasks: [["中心法则", "遗传信息的流动"], ["控制性状", "两种方式"], ["表观遗传", "甲基化与毛色"]],
  blanks: [
    { text: ["中心法则补充了以 RNA 为模板合成 DNA 的", "过程。"], options: ["逆转录", "转录"] },
    { text: ["基因通过控制", "来控制代谢过程，进而控制性状；"], options: ["酶的合成", "染色体的结构"] },
    { text: ["基因还能通过控制", "直接控制性状。"], options: ["蛋白质的结构", "糖类的合成"] },
    { text: ["基因的碱基序列保持不变，而基因表达和表型发生可遗传变化的现象叫作", "。"], options: ["表观遗传", "基因重组"] },
    { text: ["生物体的性状是基因与基因、基因与基因表达产物、基因与", "之间相互作用的结果。"], options: ["环境", "细胞壁"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["中心法则", "控制性状", "表观遗传"]} render={i => i === 0
    ? <div className="space-y-3"><Brief>判断中心法则中的每个过程在什么情况下发生。</Brief>
      <TableSorter table={FLOWS} cats={FLOW_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={flows => ctx.complete(0, "逆转录和 RNA 复制只在某些 RNA 病毒侵入宿主细胞后发生，需要病毒自身的酶。", { flows })} /></div>
    : i === 1 ? <TableSorter table={WAYS} cats={WAY_KINDS} done={ctx.done[1]} onMiss={ctx.miss} onDone={ways => ctx.complete(1, "酶异常影响代谢，间接改变性状；结构蛋白异常则直接改变性状。", { ways })} />
    : <Methyl ctx={ctx} seed={seed} />} />,
});
