"use client";
/** 必修 2 第 1~2 章：遗传因子的发现、基因和染色体的关系 */
import { useState } from "react";
import { Note, NumAnswer, Pick, Sequencer, TaskTabs } from "@/components/bio/kit";
import {
  alleleOf, alleleTarget, ASK, CHICKEN, colorTask, crossOf, CROSSES, dihybridTask, FLY_SEX, flyTask, GAMETE_QS, gameteQ, GAMETES, LOCI, LOCUS_LIST, MEIO_STAGES, meioCount,
  MEIOSIS, MEIOSIS_ORDER, mendelTask, METHOD_KINDS, METHODS, PEA_TRAITS, PED_KINDS, PEDIGREES, pedigreeOf, PHENO, phenoOf, POLLINATION, POLLINATION_ORDER, punnett,
  punnettCells, RATIOS, type Locus,
} from "@/lib/hs/b2/data";
import { Art } from "../../LabKit";
import type { LessonConfig, LessonCtx } from "../../LessonShell";
import { Brief, TableSorter, Two } from "../kit";

const PEA_COLORS = { y: "#e8c840", g: "#7ab04a" } as const;

/* ---------------- 1.1 孟德尔的豌豆杂交实验（一） ---------------- */
function F2Count({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = mendelTask(seed), [dom, rec] = PEA_TRAITS[t.trait];
  return <Two left={<svg viewBox="0 0 220 170" className="w-full max-w-xs" fontSize={11}>
      <text x={10} y={24}>P</text><text x={40} y={24}>{dom}（纯种）× {rec}</text>
      <text x={10} y={70}>F₁</text><text x={40} y={70}>全部是{dom}</text><text x={150} y={70}>⊗ 自交</text>
      <text x={10} y={116}>F₂</text>{Array.from({ length: 8 }, (_, i) => <circle key={i} cx={46 + i * 20} cy={112} r={7} fill={i % 4 === 3 ? "#ddd" : "#7ab04a"} stroke="#555" />)}
      <text x={40} y={150} fill="#888">（示意：F₂ 中两种性状都出现）</text></svg>}
    right={<><Brief>纯种{dom}与{rec}杂交，F₁ 自交得到 F₂ 共 <b>{t.total}</b> 株（示意）。</Brief>
      <NumAnswer label={`理论上，F₂ 中${dom}约有多少株？`} unit="株" answer={t.dominant} done={ctx.done[1]} onMiss={ctx.miss} hint="F₁ 是杂合子 Aa，自交后 AA∶Aa∶aa = 1∶2∶1。"
        onRight={dominant => ctx.complete(1, `F₂ 中${dom}∶${rec} ≈ 3∶1，这就是性状分离。`, { dominant })} /></>} />;
}
export const h2mendel1 = (seed: number): LessonConfig => {
  const cross = crossOf(seed);
  return {
    phenomenon: { question: "高茎豌豆与矮茎豌豆杂交，子一代全是高茎；子一代自交，矮茎又出现了。矮茎性状到哪里去了？", cards: [
      { caption: "豌豆花：自花传粉、闭花受粉", art: <Art bg="#eef4e6"><path d="M160 60 q-50 10 -40 50 q40 20 80 0 q10 -40 -40 -50z" fill="#d8b8e8" stroke="#7a4aa0" strokeWidth={2} /><path d="M160 110 v50" stroke="#4a8a3a" strokeWidth={4} /></Art> },
      { caption: "F₂ 中高茎与矮茎约为 3∶1", art: <Art bg="#f4f0e4">{[60, 120, 180, 240].map((x, i) => <g key={x}><rect x={x - 4} y={i === 3 ? 110 : 40} width={8} height={i === 3 ? 50 : 120} fill="#4a8a3a" /><circle cx={x} cy={i === 3 ? 106 : 36} r={10} fill="#7ab04a" /></g>)}</Art> },
    ] },
    guess: { question: "子一代中看不到矮茎，矮茎的遗传因子", options: ["消失了", "仍然存在，只是没有表现出来", "变成了高茎的遗传因子"], right: 1, reveal: "遗传因子不融合、不消失。F₁ 含有隐性遗传因子，只是被显性遗传因子掩盖了。" },
    tasks: [["人工杂交", "异花传粉的步骤"], ["性状分离", "F₂ 的数量"], ["预测比例", "测交与杂交"]],
    blanks: [
      { text: ["一种生物同一种性状的不同表现类型，叫作", "。"], options: ["相对性状", "显性性状"] },
      { text: ["杂种后代中同时出现显性性状和隐性性状的现象，叫作", "。"], options: ["性状分离", "基因突变"] },
      { text: ["形成配子时，成对的遗传因子", "，"], options: ["彼此分离", "融合在一起"] },
      { text: ["分别进入不同的", "中。"], options: ["配子", "体细胞"] },
      { text: ["F₁ 与隐性纯合子测交，后代显隐性之比为", "。"], options: ["1∶1", "3∶1"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["人工杂交", "性状分离", "预测比例"]} render={i => i === 0
      ? <div className="space-y-3"><Brief>用高茎作母本、矮茎作父本进行杂交。把人工异花传粉的步骤排好顺序。</Brief>
        <Sequencer cards={POLLINATION} answer={POLLINATION_ORDER} seed={seed} done={ctx.done[0]} onMiss={ctx.miss}
          onDone={steps => ctx.complete(0, "去雄要在花蕾期（自花传粉之前），套袋是为了避免外来花粉的干扰。", { steps })} /></div>
      : i === 1 ? <F2Count ctx={ctx} seed={seed} />
      : <Pick q={<>A 对 a 为完全显性。<b>{cross}</b> 杂交，后代的性状表现为</>} options={RATIOS} answer={CROSSES[cross]} done={ctx.done[2]} onMiss={ctx.miss}
        onRight={ratio => ctx.complete(2, "先写出双亲产生的配子，再让配子随机结合，就能推出后代的基因型和表型。Aa × aa 就是测交。", { ratio })} />} />,
  };
};

/* ---------------- 1.2 孟德尔的豌豆杂交实验（二） ---------------- */
function Punnett({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const p = phenoOf(seed), [sel, setSel] = useState<number[]>([]), done = ctx.done[0];
  const shown = done ? punnettCells(p) : sel;
  return <div className="space-y-3"><Brief>YyRr 自交（Y 黄色、y 绿色；R 圆粒、r 皱粒）。在棋盘格中点出所有 <b>{PHENO[p]}</b> 的格子。</Brief>
    <div className="grid max-w-md grid-cols-5 gap-1 text-center text-xs"><span />{GAMETES.map(g => <b key={g} className="py-1">{g}</b>)}
      {GAMETES.map((g, row) => [<b key={g} className="py-2">{g}</b>, ...GAMETES.map((_, col) => { const k = row * 4 + col;
        return <button key={k} type="button" disabled={done} aria-pressed={shown.includes(k)} onClick={() => setSel(s => (s.includes(k) ? s.filter(x => x !== k) : [...s, k]))}
          className={`rounded-[8px] border py-2 font-mono ${shown.includes(k) ? "border-good bg-good/15" : "border-panel-border bg-panel-solid"}`}>{punnett(k).genotype}</button>; })])}</div>
    {!done && <button type="button" className="btn btn-sm" disabled={!sel.length} onClick={() => {
      const ans = punnettCells(p);
      if (sel.length === ans.length && ans.every(a => sel.includes(a))) ctx.complete(0, `${PHENO[p]}共 ${ans.length} 格，占 ${ans.length}/16。F₂ 四种表型之比为 9∶3∶3∶1。`, { cells: sel });
      else ctx.miss("有格子选错或漏选了。只要含 Y 就是黄色，只要含 R 就是圆粒。");
    }}>检查</button>}</div>;
}
export const h2mendel2 = (seed: number): LessonConfig => {
  const t = dihybridTask(seed);
  return {
    phenomenon: { question: "黄色圆粒豌豆与绿色皱粒豌豆杂交，F₂ 中竟出现了黄色皱粒和绿色圆粒。新组合是怎样产生的？", cards: [
      { caption: "F₂ 出现四种表型", art: <Art bg="#f4f0e4">{([["y", false], ["y", true], ["g", false], ["g", true]] as const).map(([c, w], i) => <ellipse key={i} cx={60 + i * 66} cy={90} rx={24} ry={w ? 18 : 24} fill={PEA_COLORS[c]} stroke="#555" strokeWidth={2} strokeDasharray={w ? "4 3" : undefined} />)}</Art> },
      { caption: "棋盘格：16 种配子结合方式", art: <Art bg="#eef0f6">{Array.from({ length: 16 }, (_, i) => <rect key={i} x={100 + (i % 4) * 30} y={30 + Math.floor(i / 4) * 30} width={26} height={26} rx={4} fill={punnett(i).pheno === "yr" ? "#e8c840" : "#f4f4f4"} stroke="#999" />)}</Art> },
    ] },
    guess: { question: "F₂ 中黄色圆粒、黄色皱粒、绿色圆粒、绿色皱粒之比约为", options: ["9∶3∶3∶1", "1∶1∶1∶1", "3∶1"], right: 0, reveal: "每对性状仍是 3∶1，两对性状自由组合：(3∶1)×(3∶1) = 9∶3∶3∶1。" },
    tasks: [["棋盘格", "找出某种表型"], ["概率计算", "拆成一对一对"], ["实质", "自由组合定律"]],
    blanks: [
      { text: ["F₂ 中四种表型之比约为", "。"], options: ["9∶3∶3∶1", "1∶1∶1∶1"] },
      { text: ["形成配子时，决定同一性状的成对遗传因子彼此分离，决定不同性状的遗传因子", "。"], options: ["自由组合", "连锁在一起"] },
      { text: ["自由组合定律的实质是非同源染色体上的", "自由组合。"], options: ["非等位基因", "等位基因"] },
      { text: ["生物个体表现出来的性状叫作", "，"], options: ["表型", "基因型"] },
      { text: ["与表型有关的基因组成叫作", "。"], options: ["基因型", "表型"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["棋盘格", "概率计算", "实质"]} render={i => i === 0 ? <Punnett ctx={ctx} seed={seed} />
      : i === 1 ? <div className="space-y-3"><Brief>豌豆中 A（黄色）对 a（绿色）、B（圆粒）对 b（皱粒）为显性，两对基因独立遗传。<b>{t.p1} × {t.p2}</b>，子代共 <b>{t.total}</b> 株（示意）。</Brief>
        <NumAnswer label={`理论上，子代中${t.label}的约有多少株？`} unit="株" answer={t.count} done={ctx.done[1]} onMiss={ctx.miss} hint="先分别算每一对性状的概率，再相乘，最后乘以总株数。"
          onRight={count => ctx.complete(1, "两对基因独立遗传时，可以拆成两个分离定律问题，概率相乘。", { count })} /></div>
      : <Pick q="从细胞水平看，自由组合定律的实质是" options={{ nonhomo: "减数分裂时，等位基因分离的同时，非同源染色体上的非等位基因自由组合", homo: "同源染色体上的非等位基因自由组合", fert: "受精时雌雄配子随机结合" }}
        answer="nonhomo" done={ctx.done[2]} onMiss={ctx.miss} why={{ fert: "配子随机结合是 9∶3∶3∶1 出现的条件之一，但定律的实质发生在形成配子时。" }}
        onRight={essence => ctx.complete(2, "自由组合发生在减数分裂Ⅰ后期，与非同源染色体的自由组合同步。", { essence })} />} />,
  };
};

/* ---------------- 2.1 减数分裂和受精作用 ---------------- */
function MeioCount({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = meioCount(seed), [chrom, setChrom] = useState<number | null>(null);
  return <Two left={<svg viewBox="0 0 200 150" className="w-full max-w-xs"><ellipse cx={100} cy={72} rx={84} ry={58} fill="#f2ecf6" stroke="#6b4ea0" strokeWidth={3} />
      {[[70, 60], [96, 84], [124, 58], [140, 86]].map(([x, y], k) => <g key={k}><path d={`M${x - 4} ${y - 14} v28`} stroke={k % 2 ? "#cc4130" : "#3a6a8a"} strokeWidth={5} strokeLinecap="round" /><path d={`M${x + 4} ${y - 14} v28`} stroke={k % 2 ? "#cc4130" : "#3a6a8a"} strokeWidth={5} strokeLinecap="round" /></g>)}
      <text x={100} y={146} fontSize={10} textAnchor="middle" fill="#888">示意图，染色体数以题目为准</text></svg>}
    right={<><Brief>某动物体细胞中有 <b>{t.n2}</b> 条染色体（2n = {t.n2}）。观察它的一个<b>{MEIO_STAGES[t.stage].name}</b>。</Brief>
      {chrom === null ? <NumAnswer label="这个细胞中有多少条染色体？" unit="条" answer={t.chrom} done={false} onMiss={ctx.miss} hint="减数分裂Ⅰ结束染色体数减半；减数分裂Ⅱ后期着丝粒分裂，染色体数暂时加倍。" onRight={setChrom} />
        : <NumAnswer label="有多少个核 DNA 分子？" unit="个" answer={t.dna} done={ctx.done[1]} onMiss={ctx.miss} hint="有染色单体时，核 DNA 数是染色体数的 2 倍；没有染色单体时两者相等。"
          onRight={dna => ctx.complete(1, "染色体数看着丝粒数；有姐妹染色单体时，每条染色体含 2 个 DNA 分子。", { chrom, dna })} />}</>} />;
}
export const h2meiosis = (seed: number): LessonConfig => {
  const g = gameteQ(seed);
  return {
    phenomenon: { question: "人的体细胞有 46 条染色体，精子和卵细胞结合成受精卵后还是 46 条。生殖细胞中的染色体为什么只有一半？", cards: [
      { caption: "四分体：配对的一对同源染色体", art: <Art bg="#f2ecf6">{[140, 156, 172, 188].map((x, k) => <path key={x} d={`M${x} 50 v80`} stroke={k < 2 ? "#3a6a8a" : "#cc4130"} strokeWidth={7} strokeLinecap="round" />)}</Art> },
      { caption: "精子与卵细胞结合成受精卵", art: <Art bg="#f6ecec"><circle cx={190} cy={90} r={52} fill="#f8e0d0" stroke="#c97a5a" strokeWidth={3} /><ellipse cx={90} cy={90} rx={10} ry={7} fill="#6b4ea0" /><path d="M80 90 q-20 -10 -40 0" stroke="#6b4ea0" strokeWidth={2} fill="none" /></Art> },
    ] },
    guess: { question: "减数分裂过程中，染色体复制几次、细胞分裂几次？", options: ["复制一次，分裂两次", "复制两次，分裂两次", "复制一次，分裂一次"], right: 0, reveal: "减数分裂时染色体只复制一次，细胞连续分裂两次，所以生殖细胞中染色体数目减少一半。" },
    tasks: [["分裂过程", "各时期排序"], ["数一数", "染色体与核 DNA"], ["配子", "种类与数目"]],
    blanks: [
      { text: ["成熟生殖细胞中的染色体数目比原始生殖细胞", "。"], options: ["减少一半", "增加一倍"] },
      { text: ["减数分裂Ⅰ前期，同源染色体两两配对的现象叫作", "。"], options: ["联会", "互换"] },
      { text: ["减数分裂Ⅰ后期，", "分离。"], options: ["同源染色体", "姐妹染色单体"] },
      { text: ["减数分裂Ⅱ后期，", "分裂。"], options: ["着丝粒", "同源染色体"] },
      { text: ["减数分裂和", "保证了每种生物前后代染色体数目的恒定。"], options: ["受精作用", "有丝分裂"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["分裂过程", "数一数", "配子"]} render={i => i === 0
      ? <div className="space-y-3"><Brief>按先后顺序，排出精原细胞减数分裂的五个关键时期。</Brief>
        <Sequencer cards={MEIOSIS} answer={MEIOSIS_ORDER} seed={seed} done={ctx.done[0]} onMiss={ctx.miss}
          onDone={phases => ctx.complete(0, "同源染色体分离发生在减数分裂Ⅰ，着丝粒分裂发生在减数分裂Ⅱ。", { phases })} /></div>
      : i === 1 ? <MeioCount ctx={ctx} seed={seed} />
      : <NumAnswer label={GAMETE_QS[g][0]} answer={GAMETE_QS[g][1]} done={ctx.done[2]} onMiss={ctx.miss} hint="一个精原细胞形成 4 个精细胞，两两相同；一个卵原细胞只形成 1 个卵细胞和 3 个极体。"
        onRight={gametes => ctx.complete(2, "一个精原细胞（不考虑互换）只产生 2 种精细胞；一个个体含 n 对独立遗传的杂合基因时，能产生 2ⁿ 种配子。", { gametes })} />} />,
  };
};

/* ---------------- 2.2 基因在染色体上 ---------------- */
function Fly({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = flyTask(seed), [white, setWhite] = useState<number | null>(null);
  return <div className="space-y-3"><Brief>红眼雌果蝇 × 白眼雄果蝇 → F₁ 全是红眼；F₁ 雌雄交配，F₂ 共 <b>{t.total}</b> 只（示意）。设白眼基因 w 只位于 X 染色体上。</Brief>
    {white === null ? <NumAnswer label="F₂ 中白眼果蝇理论上约有多少只？" unit="只" answer={t.white} done={false} onMiss={ctx.miss} hint="XᵂXʷ × XᵂY，子代中 XʷY 占 1/4。" onRight={setWhite} />
      : <Pick q="这些白眼果蝇的性别是" options={FLY_SEX} answer="male" done={ctx.done[1]} onMiss={ctx.miss}
        onRight={sex => ctx.complete(1, "白眼只出现在雄蝇中，与性别相关联。摩尔根据此推测白眼基因只位于 X 染色体上，Y 上没有它的等位基因。", { white, sex })} />}</div>;
}
function Allele({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const g = alleleTarget(seed), opts = Object.fromEntries(LOCUS_LIST.filter(x => x !== g).map(x => [x, x])) as Record<Locus, string>;
  return <Two left={<svg viewBox="0 0 200 200" className="w-full max-w-[220px]">{(["left", "right"] as const).map((side, s) => <g key={side}>
      <rect x={60 + s * 60} y={14} width={22} height={172} rx={11} fill={s ? "#f4c8c0" : "#c8daf0"} stroke="#555" strokeWidth={2} />
      {LOCI[side].map((gene, k) => <g key={gene}><rect x={60 + s * 60} y={40 + k * 52} width={22} height={8} fill={gene === g ? "#6b4ea0" : "#555"} />
        <text x={s ? 150 : 40} y={48 + k * 52} fontSize={16} fontWeight={700} textAnchor="middle" fill={gene === g ? "#6b4ea0" : "#333"}>{gene}</text></g>)}</g>)}</svg>}
    right={<Pick q={<>图中是一对同源染色体，横线表示基因所在的位置。与基因 <b>{g}</b> 互为等位基因的是</>} options={opts} answer={alleleOf(g)} done={ctx.done[2]} onMiss={ctx.miss}
      onRight={allele => ctx.complete(2, "等位基因位于一对同源染色体的相同位置上，控制相对性状；同一条染色体上的不同基因呈线性排列。", { allele })} />} />;
}
export const h2genechrom = (seed: number): LessonConfig => ({
  phenomenon: { question: "孟德尔说的“遗传因子”看不见、摸不着，它们究竟在细胞的什么地方？", cards: [
    { caption: "果蝇：红眼和白眼", art: <Art bg="#f6eee4">{[110, 210].map((x, k) => <g key={x}><ellipse cx={x} cy={100} rx={30} ry={18} fill="#c9a24a" /><circle cx={x - 26} cy={88} r={10} fill={k ? "#f4f4f4" : "#cc4130"} stroke="#555" /></g>)}</Art> },
    { caption: "基因在染色体上呈线性排列", art: <Art bg="#eef0f6"><rect x={60} y={80} width={200} height={22} rx={11} fill="#c8daf0" stroke="#555" strokeWidth={2} />{[90, 130, 175, 220].map(x => <rect key={x} x={x} y={80} width={8} height={22} fill="#6b4ea0" />)}</Art> },
  ] },
  guess: { question: "白眼果蝇为什么几乎都是雄性？", options: ["白眼基因位于 X 染色体上", "白眼基因位于常染色体上", "雌果蝇不能是白眼"], right: 0, reveal: "白眼基因只位于 X 染色体上，雄果蝇只有一条 X，只要带白眼基因就表现为白眼。" },
  tasks: [["科学方法", "谁用了什么方法"], ["果蝇杂交", "白眼的数量和性别"], ["等位基因", "在染色体上的位置"]],
  blanks: [
    { text: ["萨顿推测基因在染色体上，运用的是", "。"], options: ["类比推理", "假说—演绎法"] },
    { text: ["摩尔根证明基因在染色体上，运用的是", "。"], options: ["假说—演绎法", "类比推理"] },
    { text: ["控制果蝇白眼的基因位于", "染色体上。"], options: ["X", "Y"] },
    { text: ["基因在染色体上呈", "排列。"], options: ["线性", "环状"] },
    { text: ["位于同源染色体相同位置上、控制相对性状的基因叫作", "。"], options: ["等位基因", "非等位基因"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["科学方法", "果蝇杂交", "等位基因"]} render={i => i === 0
    ? <TableSorter table={METHODS} cats={METHOD_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={methods => ctx.complete(0, "类比推理得出的结论不一定正确，还需要实验检验；假说—演绎法通过演绎推理和实验来检验假说。", { methods })} />
    : i === 1 ? <Fly ctx={ctx} seed={seed} /> : <Allele ctx={ctx} seed={seed} />} />,
});

/* ---------------- 2.3 伴性遗传 ---------------- */
function Pedigree({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const k = pedigreeOf(seed), p = PEDIGREES[k];
  const who = (x: number, y: number, male: boolean, ill: boolean, key: string) => male
    ? <rect key={key} x={x - 12} y={y - 12} width={24} height={24} fill={ill ? "#333" : "#fff"} stroke="#333" strokeWidth={2} />
    : <circle key={key} cx={x} cy={y} r={12} fill={ill ? "#333" : "#fff"} stroke="#333" strokeWidth={2} />;
  return <Two left={<><svg viewBox="0 0 240 160" className="w-full max-w-xs"><path d="M82 40 h76 M120 40 v40 M50 80 h140" stroke="#333" strokeWidth={2} fill="none" />
      {p.kids.map((_, j) => <path key={j} d={`M${50 + j * 70} 80 v28`} stroke="#333" strokeWidth={2} />)}
      {who(70, 40, true, p.parents[0], "f")}{who(170, 40, false, p.parents[1], "m")}{p.kids.map(([sex, ill], j) => who(50 + j * 70, 120, sex === "m", ill, `k${j}`))}
      <text x={10} y={44} fontSize={11}>Ⅰ</text><text x={10} y={124} fontSize={11}>Ⅱ</text></svg>
      <Note>□ 男性　○ 女性　涂黑表示患者。{p.note}</Note></>}
    right={<Pick q="这种遗传病的遗传方式是" options={PED_KINDS} answer={k} done={ctx.done[0]} onMiss={ctx.miss}
      onRight={mode => ctx.complete(0, k === "ar" ? "无中生有为隐性；隐性遗传看女患者，父亲正常，所以不是伴 X 隐性，而是常染色体隐性。" : k === "ad" ? "有中生无为显性；显性遗传看男患者，女儿正常，所以不是伴 X 显性，而是常染色体显性。" : "无中生有为隐性；父亲不携带致病基因，儿子的致病基因只能来自母亲的 X 染色体。", { mode })} />} />;
}
export const h2sexlink = (seed: number): LessonConfig => {
  const c = colorTask(seed);
  return {
    phenomenon: { question: "红绿色盲患者中男性远多于女性。为什么同一种病在男女中的发病率差别这么大？", cards: [
      { caption: "色盲检查图", art: <Art bg="#f6f2ea">{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={110 + (i % 8) * 14} cy={40 + Math.floor(i / 8) * 22} r={6} fill={(i % 8) > 2 && (i % 8) < 6 ? "#cc6a4a" : "#8aa84a"} />)}</Art> },
      { caption: "X 染色体大，Y 染色体小", art: <Art bg="#eef0f6"><path d="M110 40 l40 100 M150 40 l-40 100" stroke="#3a6a8a" strokeWidth={10} strokeLinecap="round" /><path d="M200 70 l18 30 M236 70 l-18 30 v40" stroke="#cc4130" strokeWidth={10} strokeLinecap="round" fill="none" /></Art> },
    ] },
    guess: { question: "男性色盲患者的致病基因来自", options: ["母亲", "父亲", "父母各一半"], right: 0, reveal: "男性的 X 染色体来自母亲，Y 来自父亲；色盲基因在 X 上，所以只能来自母亲。" },
    tasks: [["系谱图", "判断遗传方式"], ["色盲概率", "写出配子"], ["伴性遗传应用", "鉴别雏鸡雌雄"]],
    blanks: [
      { text: ["基因位于", "上，遗传上总是和性别相关联，叫作伴性遗传。"], options: ["性染色体", "常染色体"] },
      { text: ["伴 X 隐性遗传中，男性的致病基因来自母亲、传给女儿，表现为", "。"], options: ["交叉遗传", "连续遗传"] },
      { text: ["红绿色盲患者中", "多于女性。"], options: ["男性", "女性"] },
      { text: ["鸡的性别决定方式是", "型。"], options: ["ZW", "XY"] },
      { text: ["非芦花雄鸡与", "雌鸡杂交，可根据羽毛特征区分雏鸡的雌雄。"], options: ["芦花", "非芦花"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["系谱图", "色盲概率", "养鸡场"]} render={i => i === 0 ? <Pedigree ctx={ctx} seed={seed} />
      : i === 1 ? <div className="space-y-3"><Brief>母亲 <b>{c.mother}</b> × 父亲 <b>{c.father}</b>（B 正常，b 色盲）。</Brief>
        <NumAnswer label={`他们所生${ASK[c.ask]}患红绿色盲的概率是百分之多少？`} unit="%" answer={c.percent} done={ctx.done[1]} onMiss={ctx.miss}
          hint={c.ask === "child" ? "“孩子患病”要把儿子、女儿合在一起算，共 4 种等可能的组合。" : "只看这一性别的孩子：儿子的 X 来自母亲，女儿的两条 X 分别来自父母。"}
          onRight={percent => ctx.complete(1, "注意区分“患病男孩”“男孩患病”：前者在全部孩子中算，后者只在男孩中算。", { percent })} /></div>
      : <Pick q="芦花（B）对非芦花（b）为显性，基因位于 Z 染色体上。选哪组亲本杂交，能根据雏鸡羽毛直接区分雌雄？" options={CHICKEN} answer="barredHen" done={ctx.done[2]} onMiss={ctx.miss}
        onRight={cross => ctx.complete(2, "ZᴮW × ZᵇZᵇ → 子代雄鸡 ZᴮZᵇ 全为芦花，雌鸡 ZᵇW 全为非芦花，可以多养母鸡多产蛋。", { cross })} />} />,
  };
};
