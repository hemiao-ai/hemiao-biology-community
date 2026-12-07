"use client";
/** 必修 2 第 5~6 章：基因突变及其他变异、生物的进化 */
import { useState } from "react";
import { MultiPick, Note, NumAnswer, Pick, Sequencer, TaskTabs } from "@/components/bio/kit";
import {
  chromSetTask, COEVO, COEVO_ANSWER, counselOf, COUNSEL, CYTC, cytcOrder, cytcSet, DISEASE_KINDS, DISEASES, DIVERSITY, DIVERSITY_KINDS, EVIDENCE, EVIDENCE_KINDS, freqTask,
  HISTORY, HISTORY_ORDER, hwTask, mothTask, MUT_EFFECT, MUT_KINDS, MUT_TRAIT_ANSWER, MUT_TRAITS, mutationTask, PLOIDY, SEEDLESS, SEEDLESS_ORDER, SPECIATION, SPECIATION_ORDER,
  STRUCT_KINDS, STRUCT_VARS, SURVEY_GOALS, SURVEY_WHERE, surveyAnswer, surveyOf, VAR_KINDS, VAR_SOURCES, VIEW_KINDS, VIEWS,
} from "@/lib/hs/b2/data";
import { Art } from "../../LabKit";
import type { LessonConfig, LessonCtx } from "../../LessonShell";
import { Brief, TableSorter, Two } from "../kit";
import { Cell } from "./Molecular";

const Strand = ({ label, s }: { label: string; s: string }) => <div className="flex items-center gap-1"><span className="w-12 shrink-0 text-xs text-muted">{label}</span>{[...s].map((b, i) => <Cell key={i} b={b} />)}</div>;

/* ---------------- 5.1 基因突变和基因重组 ---------------- */
function Mutation({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = mutationTask(seed), [kind, setKind] = useState<string | null>(null);
  return <div className="space-y-3"><Brief>下面是某基因编码链的一段序列，突变后发生了一处改变。比较两条序列。</Brief>
    <div className="space-y-1 overflow-x-auto"><Strand label="原序列" s={t.orig} /><Strand label="突变后" s={t.mut} /></div>
    {kind === null ? <Pick q="这是哪一类基因突变？" options={MUT_KINDS} answer={t.kind} done={false} onMiss={ctx.miss} onRight={setKind} />
      : <Pick q="一般情况下，这种突变对所编码的蛋白质有什么影响？" options={MUT_EFFECT} answer={t.effect} done={ctx.done[0]} onMiss={ctx.miss}
        onRight={effect => ctx.complete(0, t.kind === "sub" ? "替换只改变一个密码子；由于密码子的简并，氨基酸也可能不变。" : "增添或缺失一个碱基会使之后的密码子全部错位（移码），影响通常更大。", { kind, effect })} />}</div>;
}
export const h2mutation = (seed: number): LessonConfig => ({
  phenomenon: { question: "镰状细胞贫血患者的红细胞呈弯弯的镰刀形，追根溯源，只是 DNA 中一个碱基发生了变化。一个碱基为什么有这么大的影响？", cards: [
    { caption: "正常红细胞与镰状红细胞", art: <Art bg="#f6ecec"><circle cx={110} cy={90} r={36} fill="#d84a3a" /><circle cx={110} cy={90} r={14} fill="#e87a6a" /><path d="M190 60 q60 30 0 70 q30 -35 0 -70z" fill="#d84a3a" /></Art> },
    { caption: "CTT → CAT：一个碱基被替换", art: <Art bg="#eef0f6">{["C", "T", "T"].map((b, k) => <text key={k} x={110 + k * 40} y={100} fontSize={30} fontWeight={700} textAnchor="middle" fill={k === 1 ? "#cc4130" : "#333"}>{k === 1 ? "A" : b}</text>)}</Art> },
  ] },
  guess: { question: "基因突变是否一定会改变生物的性状？", options: ["不一定", "一定会", "一定不会"], right: 0, reveal: "由于密码子的简并、隐性突变等原因，基因突变不一定改变性状。" },
  tasks: [["比对序列", "突变类型与影响"], ["变异来源", "突变还是重组"], ["突变特点", "普遍、随机、不定向、低频"]],
  blanks: [
    { text: ["DNA 分子中发生碱基的", "，"], options: ["替换、增添或缺失", "复制和转录"] },
    { text: ["而引起的基因", "的改变，叫作基因突变。"], options: ["碱基序列", "数目"] },
    { text: ["一个基因可以发生不同的突变，产生一个以上的等位基因，体现了基因突变的", "性。"], options: ["不定向", "低频"] },
    { text: ["进行有性生殖时，控制不同性状的基因重新组合，叫作", "。"], options: ["基因重组", "基因突变"] },
    { text: ["减数分裂Ⅰ后期，", "上的非等位基因自由组合。"], options: ["非同源染色体", "姐妹染色单体"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["比对序列", "变异来源", "突变特点"]} render={i => i === 0 ? <Mutation ctx={ctx} seed={seed} />
    : i === 1 ? <TableSorter table={VAR_SOURCES} cats={VAR_KINDS} done={ctx.done[1]} onMiss={ctx.miss} onDone={sources => ctx.complete(1, "基因突变产生新基因，是生物变异的根本来源；基因重组产生新的基因组合。", { sources })} />
    : <MultiPick q="基因突变的特点有（选出全部）" options={MUT_TRAITS} answer={[...MUT_TRAIT_ANSWER]} done={ctx.done[2]} onMiss={ctx.miss}
      onRight={traits => ctx.complete(2, "突变是不定向的，环境只能对已有的变异进行选择。", { traits })} />} />,
});

/* ---------------- 5.2 染色体变异 ---------------- */
const CHROM_COLORS = ["#3a6a8a", "#cc4130", "#3f7d3a", "#6b4ea0", "#c9a24a"];
function ChromSets({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = chromSetTask(seed), [sets, setSets] = useState<number | null>(null), [per, setPer] = useState<number | null>(null);
  return <Two left={<><svg viewBox="0 0 220 170" className="w-full max-w-xs"><ellipse cx={110} cy={82} rx={104} ry={78} fill="#f2ecf6" stroke="#6b4ea0" strokeWidth={3} />
      {Array.from({ length: t.sets }, (_, c) => Array.from({ length: t.per }, (_, k) => { const x = 40 + k * 32 + (c % 2) * 6, y = 34 + c * 30, len = 34 - k * 5;
        return <rect key={`${c}-${k}`} x={x} y={y} width={8} height={len} rx={4} fill={CHROM_COLORS[k]} transform={`rotate(${(c * 17 + k * 23) % 40 - 20} ${x + 4} ${y + 12})`} />; }))}</svg>
      <Note>同一颜色、长短相同的是形态相同的染色体（示意）。</Note></>}
    right={<><Brief>这是某植物一个体细胞的染色体组成。它由{t.origin === "zygote" ? "受精卵" : "配子（花粉）"}直接发育而来。</Brief>
      {sets === null ? <NumAnswer label="这个细胞中有几个染色体组？" unit="个" answer={t.sets} done={false} onMiss={ctx.miss} hint="形态相同的染色体有几条，就有几个染色体组。" onRight={setSets} />
        : per === null ? <NumAnswer label="每个染色体组有几条染色体？" unit="条" answer={t.per} done={false} onMiss={ctx.miss} hint="一个染色体组中的染色体形态、功能各不相同。" onRight={setPer} />
        : <Pick q="这个植物个体是" options={PLOIDY} answer={t.ploidy} done={ctx.done[1]} onMiss={ctx.miss}
          why={t.origin === "gamete" ? { di: "由配子直接发育而来的个体，不管含几个染色体组，都叫单倍体。", tri: "由配子直接发育而来的个体，不管含几个染色体组，都叫单倍体。", tetra: "由配子直接发育而来的个体，不管含几个染色体组，都叫单倍体。" } : undefined}
          onRight={ploidy => ctx.complete(1, "先看来源：配子发育来的是单倍体；受精卵发育来的，含几个染色体组就是几倍体。", { sets, per, ploidy })} />}</>} />;
}
export const h2chromvar = (seed: number): LessonConfig => ({
  phenomenon: { question: "香蕉没有种子，普通小麦有 42 条染色体，三倍体无子西瓜又是怎样培育出来的？", cards: [
    { caption: "香蕉是三倍体，几乎没有种子", art: <Art bg="#f6f2dc"><path d="M80 60 q80 100 170 20 q-80 50 -170 -20z" fill="#f0d040" stroke="#a88a2a" strokeWidth={2} /></Art> },
    { caption: "无子西瓜", art: <Art bg="#eef4e6"><circle cx={160} cy={90} r={60} fill="#3f7d3a" /><circle cx={160} cy={90} r={50} fill="#e85a5a" /></Art> },
  ] },
  guess: { question: "秋水仙素能诱导多倍体，是因为它", options: ["抑制纺锤体的形成", "促进 DNA 复制", "使染色体断裂"], right: 0, reveal: "秋水仙素抑制纺锤体形成，染色体复制后不能移向两极，细胞中染色体数目加倍。" },
  tasks: [["结构变异", "缺失、重复、倒位、易位"], ["染色体组", "几倍体"], ["无子西瓜", "多倍体育种"]],
  blanks: [
    { text: ["细胞中的一套非同源染色体，在形态和功能上各不相同，叫作一个", "。"], options: ["染色体组", "四分体"] },
    { text: ["人工诱导多倍体最常用的方法是用", "处理萌发的种子或幼苗。"], options: ["秋水仙素", "生长素"] },
    { text: ["秋水仙素能抑制", "的形成。"], options: ["纺锤体", "细胞壁"] },
    { text: ["三倍体西瓜减数分裂时", "，不能形成正常配子，所以无子。"], options: ["联会紊乱", "不能复制"] },
    { text: ["体细胞中含有本物种配子染色体数目的个体叫作", "。"], options: ["单倍体", "二倍体"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["结构变异", "染色体组", "无子西瓜"]} render={i => i === 0
    ? <div className="space-y-3"><Brief>字母代表染色体上的片段，判断每种变化属于哪类结构变异。</Brief>
      <TableSorter table={STRUCT_VARS} cats={STRUCT_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={types => ctx.complete(0, "结构变异使排列在染色体上的基因数目或排列顺序发生改变；易位发生在非同源染色体之间。", { types })} /></div>
    : i === 1 ? <ChromSets ctx={ctx} seed={seed} />
    : <div className="space-y-3"><Brief>把培育三倍体无子西瓜的步骤排好顺序。</Brief>
      <Sequencer cards={SEEDLESS} answer={SEEDLESS_ORDER} seed={seed} done={ctx.done[2]} onMiss={ctx.miss}
        onDone={steps => ctx.complete(2, "无子西瓜要连续两年：第一年得到三倍体种子，第二年才结出无子西瓜。", { steps })} /></div>} />,
});

/* ---------------- 5.3 人类遗传病 ---------------- */
export const h2disease = (seed: number): LessonConfig => {
  const c = counselOf(seed), g = surveyOf(seed);
  return {
    phenomenon: { question: "有的遗传病由一个基因引起，有的与多个基因和环境都有关，还有的是染色体出了问题。怎样预防遗传病患儿的出生？", cards: [
      { caption: "唐氏综合征：21 号染色体有 3 条", art: <Art bg="#eef0f6">{[130, 160, 190].map(x => <rect key={x} x={x} y={60} width={14} height={60} rx={7} fill="#6b4ea0" />)}<text x={167} y={150} fontSize={14} textAnchor="middle">21</text></Art> },
      { caption: "遗传咨询与产前诊断", art: <Art bg="#f6ecec"><ellipse cx={160} cy={90} rx={70} ry={50} fill="#f8e0d0" stroke="#c97a5a" strokeWidth={3} /><circle cx={160} cy={92} r={20} fill="#e8b8a8" /></Art> },
    ] },
    guess: { question: "唐氏综合征属于哪类遗传病？", options: ["染色体异常遗传病", "单基因遗传病", "多基因遗传病"], right: 0, reveal: "患者比正常人多了一条 21 号染色体，属于染色体数目异常。" },
    tasks: [["遗传病分类", "单基因、多基因、染色体"], ["遗传咨询", "推算再发风险"], ["调查遗传病", "选对调查范围"]],
    blanks: [
      { text: ["人类遗传病通常是指由", "改变而引起的人类疾病。"], options: ["遗传物质", "营养缺乏"] },
      { text: ["受一对等位基因控制的遗传病叫作", "遗传病。"], options: ["单基因", "多基因"] },
      { text: ["受两对或两对以上等位基因控制的遗传病叫作", "遗传病。"], options: ["多基因", "单基因"] },
      { text: ["唐氏综合征患者比正常人多了一条", "号染色体。"], options: ["21", "18"] },
      { text: ["羊水检查、B 超检查、基因检测等属于", "。"], options: ["产前诊断", "遗传咨询"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["分类", "遗传咨询", "调查"]} render={i => i === 0
      ? <TableSorter table={DISEASES} cats={DISEASE_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={kinds => ctx.complete(0, "多基因遗传病在群体中发病率较高，常表现出家族聚集现象，也容易受环境影响。", { kinds })} />
      : i === 1 ? <div className="space-y-3"><Brief>{COUNSEL[c][0]}</Brief>
        <NumAnswer label="患病概率是百分之多少？" unit="%" answer={COUNSEL[c][1]} done={ctx.done[1]} onMiss={ctx.miss} hint="先写出双亲的基因型和各自产生的配子，再算目标组合所占的比例。"
          onRight={percent => ctx.complete(1, "遗传咨询的步骤：了解家族病史 → 分析遗传方式 → 推算后代再发风险 → 提出对策和建议。", { percent })} /></div>
      : <Pick q={`要调查${SURVEY_GOALS[g]}，应该`} options={SURVEY_WHERE} answer={surveyAnswer(g)} done={ctx.done[2]} onMiss={ctx.miss}
        onRight={where => ctx.complete(2, "调查发病率要在人群中随机抽样、样本足够大；调查遗传方式要在患者家系中进行。最好选群体中发病率较高的单基因遗传病。", { where })} />} />,
  };
};

/* ---------------- 6.1 生物有共同祖先的证据 ---------------- */
export const h2ancestor = (seed: number): LessonConfig => {
  const set = cytcSet(seed);
  return {
    phenomenon: { question: "人的手臂、蝙蝠的翼、鲸的鳍看起来完全不同，骨骼的排列方式却惊人地相似。这说明了什么？", cards: [
      { caption: "始祖鸟化石", art: <Art bg="#e8e0d0"><path d="M90 110 q40 -50 80 -20 q40 -40 70 0" stroke="#8a6a3a" strokeWidth={5} fill="none" /><circle cx={100} cy={100} r={10} fill="#a88a5a" /></Art> },
      { caption: "同源器官：骨骼排列一致", art: <Art bg="#eef0f6">{[80, 160, 240].map(x => <g key={x}><path d={`M${x} 40 v40 l-14 30 M${x} 80 l14 30`} stroke="#555" strokeWidth={5} fill="none" /><circle cx={x} cy={80} r={4} fill="#cc4130" /></g>)}</Art> },
    ] },
    guess: { question: "研究生物进化最直接、最重要的证据是", options: ["化石", "胚胎发育", "细胞结构"], right: 0, reveal: "化石是保存在地层中的古生物遗体、遗物或生活痕迹，是最直接的证据。" },
    tasks: [["证据归类", "四类证据"], ["细胞色素 c", "推断亲缘关系"], ["最直接的证据", "化石"]],
    blanks: [
      { text: ["", "是保存在地层中的古生物遗体、遗物或生活痕迹。"], options: ["化石", "同源器官"] },
      { text: ["化石是研究生物进化最", "、最重要的证据。"], options: ["直接", "间接"] },
      { text: ["人的上肢、蝙蝠的翼手和鲸的鳍肢属于", "。"], options: ["同源器官", "退化器官"] },
      { text: ["脊椎动物早期", "都有鳃裂和尾，说明它们有共同祖先。"], options: ["胚胎", "成体"] },
      { text: ["细胞色素 c 的氨基酸序列差异越小，亲缘关系", "。"], options: ["越近", "越远"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["证据归类", "细胞色素 c", "直接证据"]} render={i => i === 0
      ? <TableSorter table={EVIDENCE} cats={EVIDENCE_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={evidence => ctx.complete(0, "各方面的证据相互印证，都支持生物有共同祖先。", { evidence })} />
      : i === 1 ? <div className="space-y-3"><Brief>与人的细胞色素 c 相比，下列生物的细胞色素 c 中不同的氨基酸数目（约）。按与人的亲缘关系从近到远排序。</Brief>
        <Sequencer cards={Object.fromEntries(set.map(k => [k, `${CYTC[k][0]}：相差 ${CYTC[k][1]} 个`]))} answer={cytcOrder(seed)} seed={seed} done={ctx.done[1]} onMiss={ctx.miss}
          onDone={order => ctx.complete(1, "氨基酸序列差异越小，亲缘关系越近。分子水平的证据揭示了生物之间的亲缘关系。", { order })} /></div>
      : <Pick q="下列证据中，最直接、最重要的是" options={{ fossil: "化石证据", anatomy: "比较解剖学证据", molecular: "细胞和分子水平的证据" }} answer="fossil" done={ctx.done[2]} onMiss={ctx.miss}
        onRight={direct => ctx.complete(2, "化石直接显示了古生物的形态结构，越晚近的地层中化石生物越复杂、越高等。", { direct })} />} />,
  };
};

/* ---------------- 6.2 自然选择与适应的形成 ---------------- */
function Moth({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = mothTask(seed), bar = (x: number, v: number, c: string) => <rect x={x} y={120 - v} width={26} height={v} fill={c} stroke="#555" />;
  return <Two left={<><svg viewBox="0 0 220 150" className="w-full max-w-xs">{bar(30, t.dark, "#333")}{bar(60, t.light, "#e8e0c8")}{bar(130, t.liveDark, "#333")}{bar(160, t.liveLight, "#e8e0c8")}
      <text x={58} y={138} fontSize={10} textAnchor="middle">选择前</text><text x={158} y={138} fontSize={10} textAnchor="middle">选择后</text></svg><Note>深色柱为黑色桦尺蛾，浅色柱为浅色桦尺蛾（示意）。</Note></>}
    right={<><Brief>工业污染使树干变黑。某林区 100 只桦尺蛾中黑色 <b>{t.dark}</b> 只、浅色 <b>{t.light}</b> 只。一段时间内，黑色个体存活 <b>{t.ds}%</b>，浅色个体只存活 <b>{t.ls}%</b>（示意）。</Brief>
      <NumAnswer label="存活下来的桦尺蛾中，黑色个体占百分之多少？" unit="%" answer={t.percent} done={ctx.done[1]} onMiss={ctx.miss} hint="先分别算出存活的黑色和浅色个体数，再求比例。"
        onRight={dark => ctx.complete(1, `黑色个体从 ${t.dark}% 上升到 ${t.percent}%。环境对不同变异进行了选择，有利变异逐代积累。`, { dark })} /></>} />;
}
export const h2selection = (seed: number): LessonConfig => ({
  phenomenon: { question: "长颈鹿的脖子为什么这么长？拉马克和达尔文给出了截然不同的解释。", cards: [
    { caption: "长颈鹿", art: <Art bg="#f6eedc"><path d="M150 150 v-40 q0 -60 30 -90" stroke="#d8a040" strokeWidth={14} fill="none" strokeLinecap="round" /><ellipse cx={140} cy={140} rx={40} ry={20} fill="#d8a040" /></Art> },
    { caption: "被煤烟熏黑的树干上的桦尺蛾", art: <Art bg="#4a4a4a"><rect x={140} y={0} width={40} height={180} fill="#2a2a2a" /><path d="M150 60 l10 8 l10 -8 l-10 18z" fill="#1a1a1a" /><path d="M150 120 l10 8 l10 -8 l-10 18z" fill="#e8e0c8" /></Art> },
  ] },
  guess: { question: "害虫对农药的抗药性越来越强，原因是", options: ["农药选择了原本就存在的抗药性个体", "农药使害虫产生了抗药性变异", "害虫主动学会了抵抗农药"], right: 0, reveal: "抗药性变异原本就存在，农药只是把它们选择出来，使其比例逐代增加。" },
  tasks: [["两种学说", "拉马克与达尔文"], ["桦尺蛾", "选择后的比例"], ["抗药性", "变异在前，选择在后"]],
  blanks: [
    { text: ["拉马克认为，器官的", "和获得性遗传是生物进化的原因。"], options: ["用进废退", "自然选择"] },
    { text: ["达尔文认为，生物普遍具有", "的倾向。"], options: ["过度繁殖", "用进废退"] },
    { text: ["在生存斗争中，", "，不适者被淘汰。"], options: ["适者生存", "强者生存"] },
    { text: ["农药对害虫的抗药性变异起", "作用。"], options: ["选择", "诱导"] },
    { text: ["变异是不定向的，自然选择是", "的。"], options: ["定向", "不定向"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["两种学说", "桦尺蛾", "抗药性"]} render={i => i === 0
    ? <TableSorter table={VIEWS} cats={VIEW_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={views => ctx.complete(0, "达尔文：过度繁殖 → 生存斗争 → 遗传变异 → 适者生存。", { views })} />
    : i === 1 ? <Moth ctx={ctx} seed={seed} />
    : <Pick q="连续使用同一种杀虫剂，害虫的抗药性越来越强。正确的解释是" options={{ select: "害虫中原本就存在抗药性个体，杀虫剂把它们选择出来", induce: "杀虫剂诱导害虫产生了抗药性变异", use: "害虫经常接触杀虫剂，抵抗能力练出来了" }}
      answer="select" done={ctx.done[2]} onMiss={ctx.miss} why={{ induce: "变异在使用杀虫剂之前就已存在，杀虫剂不能定向诱导变异。", use: "这是“用进废退”的观点。" }}
      onRight={why => ctx.complete(2, "适应是自然选择的结果：有利变异的个体生存并繁殖，后代中有利变异逐代积累。", { why })} />} />,
});

/* ---------------- 6.3 种群基因组成的变化与物种的形成 ---------------- */
function Hw({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const h = hwTask(seed), [homo, setHomo] = useState<number | null>(null);
  return <div className="space-y-3"><Brief>某个处于遗传平衡的种群中，a 的基因频率为 <b>{h.q}%</b>。</Brief>
    {homo === null ? <NumAnswer label="aa 的基因型频率是百分之多少？" unit="%" answer={h.homo} done={false} onMiss={ctx.miss} hint="遗传平衡时，aa 的频率 = a 频率的平方。" onRight={setHomo} />
      : <NumAnswer label="Aa 的基因型频率是百分之多少？" unit="%" answer={h.het} done={ctx.done[1]} onMiss={ctx.miss} hint="Aa 的频率 = 2 × A 频率 × a 频率。"
        onRight={het => ctx.complete(1, "遗传平衡需要种群很大、随机交配、没有迁入迁出、没有突变和自然选择；现实中种群的基因频率总在变化。", { homo, het })} />}</div>;
}
export const h2genefreq = (seed: number): LessonConfig => {
  const f = freqTask(seed);
  return {
    phenomenon: { question: "加拉帕戈斯群岛上的地雀来自同一祖先，如今分成了多个物种。一个物种是怎样变成多个物种的？", cards: [
      { caption: "不同岛屿上喙形不同的地雀", art: <Art bg="#e4f0f6">{[80, 160, 240].map((x, k) => <g key={x}><ellipse cx={x} cy={100} rx={26} ry={18} fill="#8a6a4a" /><path d={`M${x + 22} 92 l${12 + k * 8} 6 l-${12 + k * 8} 6z`} fill="#c9a24a" /></g>)}</Art> },
      { caption: "岛屿之间被海洋隔开", art: <Art bg="#6aa8d8">{[[80, 70], [200, 110], [260, 50]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={40} ry={20} fill="#c9b070" />)}</Art> },
    ] },
    guess: { question: "生物进化的实质是", options: ["种群基因频率的改变", "个体性状的改变", "出现新的器官"], right: 0, reveal: "生物进化的基本单位是种群，实质是种群基因频率发生改变。" },
    tasks: [["基因频率", "从个体数计算"], ["遗传平衡", "基因型频率"], ["物种形成", "隔离的作用"]],
    blanks: [
      { text: ["", "是生物进化的基本单位。"], options: ["种群", "个体"] },
      { text: ["一个种群中全部个体所含有的全部基因，叫作这个种群的", "。"], options: ["基因库", "基因组"] },
      { text: ["生物进化的实质是种群", "的改变。"], options: ["基因频率", "基因型"] },
      { text: ["新物种形成的标志是出现", "。"], options: ["生殖隔离", "地理隔离"] },
      { text: ["", "是物种形成的必要条件。"], options: ["隔离", "突变"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["基因频率", "遗传平衡", "物种形成"]} render={i => i === 0
      ? <Two left={<svg viewBox="0 0 220 130" className="w-full max-w-xs">{([["AA", f.AA, "#3f7d3a"], ["Aa", f.Aa, "#c9a24a"], ["aa", f.aa, "#cc4130"]] as const).map(([n, v, c], k) => <g key={n}>
          <rect x={30 + k * 64} y={110 - v} width={36} height={v} fill={c} /><text x={48 + k * 64} y={124} fontSize={11} textAnchor="middle">{n} {v}</text></g>)}</svg>}
        right={<><Brief>从某种群中随机抽取 100 个个体：AA <b>{f.AA}</b> 个、Aa <b>{f.Aa}</b> 个、aa <b>{f.aa}</b> 个。</Brief>
          <NumAnswer label="A 的基因频率是百分之多少？" unit="%" answer={f.pa} done={ctx.done[0]} onMiss={ctx.miss} hint="100 个个体共有 200 个基因（A 与 a）。AA 含 2 个 A，Aa 含 1 个 A。"
            onRight={pa => ctx.complete(0, `A 的频率 = (2 × ${f.AA} + ${f.Aa}) ÷ 200 = ${f.pa}%，a 的频率 = ${100 - f.pa}%。`, { pa })} /></>} />
      : i === 1 ? <Hw ctx={ctx} seed={seed} />
      : <div className="space-y-3"><Brief>排出经长期地理隔离形成新物种的过程。</Brief>
        <Sequencer cards={SPECIATION} answer={SPECIATION_ORDER} seed={seed} done={ctx.done[2]} onMiss={ctx.miss}
          onDone={steps => ctx.complete(2, "突变和基因重组提供原材料，自然选择决定进化方向，隔离是物种形成的必要条件。", { steps })} /></div>} />,
  };
};

/* ---------------- 6.4 协同进化与生物多样性的形成 ---------------- */
export const h2coevo = (seed: number): LessonConfig => ({
  phenomenon: { question: "马达加斯加有一种兰花，花距长达 30 厘米，达尔文预言一定有口器同样长的昆虫为它传粉。多年后，这种蛾果然被发现了。", cards: [
    { caption: "细长花距的兰花", art: <Art bg="#eef4e6"><path d="M150 50 l-30 -20 l40 10 l40 -10 l-30 20z" fill="#f4f4f0" stroke="#999" /><path d="M160 60 q4 60 -10 110" stroke="#c8d8a0" strokeWidth={5} fill="none" /></Art> },
    { caption: "口器细长的蛾", art: <Art bg="#2a3040"><ellipse cx={120} cy={90} rx={30} ry={14} fill="#a89070" /><path d="M150 90 q60 10 130 60" stroke="#c9a24a" strokeWidth={2} fill="none" /></Art> },
  ] },
  guess: { question: "兰花的花距和蛾的口器都很长，是因为", options: ["两者在相互影响中协同进化", "蛾为了吸到花蜜，口器越用越长", "这只是巧合"], right: 0, reveal: "不同物种之间在相互影响中不断进化和发展，这就是协同进化。" },
  tasks: [["协同进化", "找出实例"], ["生物多样性", "三个层次"], ["进化历程", "从简单到复杂"]],
  blanks: [
    { text: ["不同物种之间、生物与无机环境之间在相互影响中不断进化和发展，这就是", "。"], options: ["协同进化", "自然选择"] },
    { text: ["“收割理论”认为，", "往往捕食个体数量多的物种，为其他物种的形成腾出空间。"], options: ["捕食者", "被捕食者"] },
    { text: ["生物多样性主要包括", "多样性、"], options: ["遗传", "个体"] },
    { text: ["", "多样性和"], options: ["物种", "细胞"] },
    { text: ["", "多样性三个层次。"], options: ["生态系统", "器官"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["协同进化", "多样性", "进化历程"]} render={i => i === 0
    ? <MultiPick q="下列属于协同进化的实例是（选出全部）" options={COEVO} answer={[...COEVO_ANSWER]} done={ctx.done[0]} onMiss={ctx.miss}
      onRight={cases => ctx.complete(0, "协同进化既发生在不同物种之间，也发生在生物与无机环境之间；“越用越长”是拉马克的观点，金鱼是人工选择的结果。", { cases })} />
    : i === 1 ? <TableSorter table={DIVERSITY} cats={DIVERSITY_KINDS} done={ctx.done[1]} onMiss={ctx.miss} onDone={levels => ctx.complete(1, "生物多样性是协同进化的结果。", { levels })} />
    : <div className="space-y-3"><Brief>按时间先后排出生物进化历程中的重要事件。</Brief>
      <Sequencer cards={HISTORY} answer={HISTORY_ORDER} seed={seed} done={ctx.done[2]} onMiss={ctx.miss}
        onDone={history => ctx.complete(2, "有性生殖的出现实现了基因重组，加快了进化速度；生物登陆改变了陆地环境。", { history })} /></div>} />,
});
