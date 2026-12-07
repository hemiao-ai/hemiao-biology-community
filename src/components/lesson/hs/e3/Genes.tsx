"use client";
/** 选择性必修 3 第 3 章：基因工程 */
import { useState } from "react";
import { MultiPick, Note, NumAnswer, Pick, Sequencer, TaskTabs } from "@/components/bio/kit";
import {
  APP_ITEMS, APP_KINDS, btRate, btSurvivors, complement, cutTask, ENG_ITEMS, ENG_KINDS, FRAGMENT_ENZYMES, GE_ORDER, GE_STEPS, insertSite, matchAnswer, milkProtein, overhang,
  patternOf, PATTERNS, PCR_ORDER, PCR_STEPS, pcrTask, PE_ORDER, PE_STEPS, PE_TARGETS, peLength, PROMOTERS, RE_ENZYMES, RECIPIENTS, REFUGES, TOOL_ITEMS, TOOL_KINDS,
  vectorEnzyme, type ReEnzyme,
} from "@/lib/hs/e3/data";
import { Art } from "../../LabKit";
import type { LessonConfig, LessonCtx } from "../../LessonShell";
import { Brief, TableSorter, Two } from "../kit";

const siteText = (e: ReEnzyme) => { const { site, at } = RE_ENZYMES[e]; return `${site.slice(0, at)}↓${site.slice(at)}`; };

/* ---------------- 3.1 重组 DNA 技术的基本工具 ---------------- */
function Cut({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = cutTask(seed), e = RE_ENZYMES[t.enzyme], low = complement(t.seq), [cut, setCut] = useState<number | null>(ctx.done[0] ? t.cut : null);
  const sticky = overhang(t.enzyme);
  return <div className="space-y-3"><Brief><b>{e.name}</b> 识别的序列是 <span className="num font-bold">{e.site}</span>，在 <span className="num font-bold">{siteText(t.enzyme)}</span> 处切开上链（下链在对称的位置切开）。点出上链的切割位置。</Brief>
    <div className="overflow-x-auto rounded-[10px] bg-raised p-3"><div className="num inline-block font-mono text-base leading-8">
      <div className="flex items-center"><span className="mr-2 text-xs text-muted">5′</span>{t.seq.split("").map((b, k) => <span key={k} className="flex items-center">
        {k > 0 && <button type="button" aria-label={`在第 ${k} 个碱基后切`} disabled={ctx.done[0]} onClick={() => {
          if (k !== t.cut) return ctx.miss("这里不是切点。先在上链里找到识别序列，再按切点的位置切。");
          setCut(k); ctx.complete(0, sticky ? `切开后两端各留下一段突出的单链 ${sticky}，这就是黏性末端。` : "SmaⅠ 在识别序列的中轴线处切开，形成平末端。", { cut: k });
        }} className={`mx-px h-7 w-1.5 rounded ${cut === k ? "bg-danger" : "bg-panel-border hover:bg-ink/40"}`} />}
        <span className={k >= t.start && k < t.start + e.site.length && cut !== null ? "font-bold text-[var(--accent-2)]" : ""}>{b}</span></span>)}<span className="ml-2 text-xs text-muted">3′</span></div>
      <div className="flex items-center"><span className="mr-2 text-xs text-muted">3′</span>{low.split("").map((b, k) => <span key={k} className="flex items-center">{k > 0 && <span className="mx-px w-1.5" />}<span>{b}</span></span>)}<span className="ml-2 text-xs text-muted">5′</span></div>
    </div></div>
    {cut !== null && <Note>{e.name} 切开的是两个核苷酸之间的磷酸二酯键。</Note>}</div>;
}
function Match({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const v = vectorEnzyme(seed);
  const opts = Object.fromEntries(FRAGMENT_ENZYMES.map(f => [f, `用 ${RE_ENZYMES[f].name} 切出的目的基因片段（${siteText(f)}）`])) as Record<ReEnzyme, string>;
  return <div className="space-y-3"><Brief>质粒载体用 <b>{RE_ENZYMES[v].name}</b>（{siteText(v)}）切开，留下的黏性末端是 <span className="num font-bold">{overhang(v)}</span>。只用 E.coli DNA 连接酶连接。</Brief>
    <MultiPick q="哪些片段的末端能与这个载体互补配对、连接起来？（选出全部）" options={opts} answer={[...matchAnswer(v)]} done={ctx.done[1]} onMiss={ctx.miss}
      onRight={match => ctx.complete(1, v === "bamhi" ? "BamHⅠ 与 BglⅡ 识别的序列不同，切出的黏性末端却都是 GATC，可以互补连接。" : "只有黏性末端相同（互补）的片段才能连接；E.coli DNA 连接酶不能连接平末端。", { match })} /></div>;
}
export const e3tools = (seed: number): LessonConfig => ({
  phenomenon: { question: "要把一种生物的基因“剪”下来，“粘”到另一种生物的 DNA 上，需要怎样的剪刀、针线和运输工具？", cards: [
    { caption: "限制酶：分子手术刀", art: <Art bg="#eef0f6"><path d="M40 70 h240 M40 110 h240" stroke="#3a6ab0" strokeWidth={6} />{Array.from({ length: 12 }, (_, k) => <line key={k} x1={50 + k * 20} y1={70} x2={50 + k * 20} y2={110} stroke="#9ab0d8" strokeWidth={3} />)}<path d="M150 50 v40 h20 v40" stroke="var(--danger)" strokeWidth={3} fill="none" strokeDasharray="6 4" /></Art> },
    { caption: "质粒：环状 DNA 载体", art: <Art bg="#f4ead8"><circle cx={160} cy={90} r={60} fill="none" stroke="#a8743a" strokeWidth={8} /><path d="M110 56 a60 60 0 0 1 40 -24" stroke="#cc4130" strokeWidth={10} fill="none" /><path d="M214 116 a60 60 0 0 1 -30 30" stroke="#3a6ab0" strokeWidth={10} fill="none" /></Art> },
  ] },
  guess: { question: "被称为“分子缝合针”的是", options: ["限制酶", "DNA 连接酶", "质粒"], right: 1, reveal: "限制酶是“分子手术刀”，DNA 连接酶是“分子缝合针”，载体是“分子运输车”。" },
  tasks: [["限制酶切割", "找切点"], ["末端匹配", "哪些能连"], ["三种工具", "各有什么特点"]],
  blanks: [
    { text: ["限制酶能识别双链 DNA 分子的", "，并在特定位点切开。"], options: ["特定的核苷酸序列", "任意序列"] },
    { text: ["限制酶和 DNA 连接酶作用的化学键都是", "。"], options: ["磷酸二酯键", "氢键"] },
    { text: ["EcoRⅠ 切割后形成的是", "。"], options: ["黏性末端", "平末端"] },
    { text: ["既能连接黏性末端又能连接平末端的是", "。"], options: ["T4 DNA 连接酶", "E.coli DNA 连接酶"] },
    { text: ["基因工程中最常用的载体是", "。"], options: ["质粒", "染色体"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["切割", "末端匹配", "三种工具"]} render={i => i === 0 ? <Cut ctx={ctx} seed={seed} /> : i === 1 ? <Match ctx={ctx} seed={seed} />
    : <TableSorter table={TOOL_ITEMS} cats={TOOL_KINDS} done={ctx.done[2]} onMiss={ctx.miss}
      onDone={tools => ctx.complete(2, "载体要能在受体细胞中复制并稳定保存，有一个至多个限制酶切割位点，还要有便于筛选的标记基因。", { tools })} />} />,
});

/* ---------------- 3.2 基因工程的基本操作程序 ---------------- */
function Pcr({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const p = pcrTask(seed), done = ctx.done[1], [cycle, setCycle] = useState<string[] | null>(done ? PCR_ORDER : null), [total, setTotal] = useState<number | null>(done ? p.total : null);
  return <Two left={<><Brief>反应体系中有 <b>{p.m}</b> 个目的基因 DNA 分子作模板，加入两种引物、4 种脱氧核苷酸、耐高温的 DNA 聚合酶和含 Mg²⁺ 的缓冲液，共进行 <b>{p.n}</b> 轮循环。</Brief>
    <Note>每轮循环 DNA 数加倍；原来的两条母链上没有引物。</Note></>}
    right={cycle === null ? <><div className="text-sm font-bold">一轮循环的三个步骤依次是：</div><Sequencer cards={PCR_STEPS} answer={PCR_ORDER} seed={seed} done={false} onMiss={ctx.miss} onDone={setCycle} /></>
      : total === null ? <NumAnswer label={`${p.n} 轮循环后，共得到多少个 DNA 分子？`} unit="个" answer={p.total} done={false} onMiss={ctx.miss} hint={`每轮加倍：${p.m} × 2^${p.n}。`} onRight={setTotal} />
      : <NumAnswer label="这个过程中一共消耗了多少个引物？" unit="个" answer={p.primers} done={done} onMiss={ctx.miss} hint="每条新合成的子链需要一个引物。子链数 = 全部 DNA 单链数 − 原来的母链数。"
        onRight={primers => ctx.complete(1, `共 ${p.total} 个 DNA 分子、${p.total * 2} 条单链，其中 ${p.m * 2} 条是原来的母链，所以消耗引物 ${p.primers} 个。`, { cycle, total, primers })} />} />;
}
function Marker({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const site = insertSite(seed);
  return <Two left={<><svg viewBox="0 0 200 180" className="w-full max-w-xs"><circle cx={100} cy={90} r={60} fill="none" stroke="#a8743a" strokeWidth={8} />
      <path d="M48 60 a60 60 0 0 1 52 -30" stroke="#cc4130" strokeWidth={12} fill="none" /><text x={36} y={40} fontSize={12} fontWeight={700} fill="#cc4130">Amp^r</text>
      <path d="M160 90 a60 60 0 0 1 -18 43" stroke="#3a6ab0" strokeWidth={12} fill="none" /><text x={150} y={150} fontSize={12} fontWeight={700} fill="#3a6ab0">Tet^r</text>
      <circle cx={site === "amp" ? 72 : 155} cy={site === "amp" ? 40 : 112} r={9} fill="#f0c040" stroke="#555" strokeWidth={2} /><text x={100} y={94} textAnchor="middle" fontSize={11}>目的基因插入黄点处</text></svg>
    <Note>Amp^r：氨苄青霉素抗性基因；Tet^r：四环素抗性基因。目的基因插入后，所在的抗性基因失活。</Note></>}
    right={<Pick q="把重组后的质粒导入不含抗性基因的大肠杆菌。含重组质粒的大肠杆菌" options={PATTERNS} answer={patternOf(site)} done={ctx.done[2]} onMiss={ctx.miss}
      why={{ a1t1: "两种平板上都能生长的，含的是没有插入目的基因的普通质粒。", a0t0: "两种平板上都不能生长的，是没有导入质粒的大肠杆菌。" }}
      onRight={pattern => ctx.complete(2, "标记基因便于鉴别受体细胞中是否含有目的基因，从而把含目的基因的细胞筛选出来。", { pattern })} />} />;
}
export const e3steps = (seed: number): LessonConfig => ({
  phenomenon: { question: "让大肠杆菌生产人的胰岛素，要经过哪几步？怎样知道基因真的“进去了”而且“起作用了”？", cards: [
    { caption: "PCR 仪：在试管里扩增 DNA", art: <Art bg="#eef0f6"><rect x={80} y={50} width={160} height={90} rx={12} fill="#c8d0d8" stroke="#5a6470" strokeWidth={3} />{[110, 140, 170, 200].map(x => <rect key={x} x={x} y={36} width={14} height={30} rx={6} fill="#fff" stroke="#5a6470" />)}<rect x={100} y={100} width={120} height={24} rx={4} fill="#1a2a3a" /></Art> },
    { caption: "抗生素平板上筛选菌落", art: <Art bg="#f2ecdc">{[110, 210].map((x, k) => <g key={x}><circle cx={x} cy={90} r={50} fill="#f6f0d8" stroke="#888" strokeWidth={3} />{(k ? [[-14, 6]] : [[-20, -10], [10, 14], [16, -18], [-6, 20]]).map(([a, b]) => <circle key={`${a}${b}`} cx={x + a} cy={90 + b} r={6} fill="#c99a3a" />)}</g>)}</Art> },
  ] },
  guess: { question: "基因工程的核心步骤是", options: ["基因表达载体的构建", "目的基因的获取", "目的基因的检测"], right: 0, reveal: "构建基因表达载体是基因工程的核心，表达载体包括目的基因、启动子、终止子和标记基因等。" },
  tasks: [["四个步骤", "基本操作程序"], ["PCR", "扩增与计算"], ["标记基因", "筛选含目的基因的细胞"]],
  blanks: [
    { text: ["基因工程的核心工作是", "。"], options: ["基因表达载体的构建", "将目的基因导入受体细胞"] },
    { text: ["PCR 需要", "。"], options: ["耐高温的 DNA 聚合酶", "解旋酶"] },
    { text: ["PCR 中使 DNA 聚合酶能从 3′ 端延伸子链的是", "。"], options: ["引物", "模板"] },
    { text: ["表达载体上的", "便于筛选含目的基因的细胞。"], options: ["标记基因", "终止子"] },
    { text: ["将目的基因导入双子叶植物细胞常用", "。"], options: ["农杆菌转化法", "显微注射法"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["四个步骤", "PCR", "标记基因"]} render={i => i === 0
    ? <div className="space-y-3"><Brief>把基因工程的基本操作程序按顺序排好。</Brief>
      <Sequencer cards={GE_STEPS} answer={GE_ORDER} seed={seed} done={ctx.done[0]} onMiss={ctx.miss}
        onDone={steps => ctx.complete(0, "检测与鉴定包括分子水平（PCR、抗原—抗体杂交）和个体生物学水平（如抗虫接种实验）。", { steps })} /></div>
    : i === 1 ? <Pcr ctx={ctx} seed={seed} /> : <Marker ctx={ctx} seed={seed} />} />,
});

/* ---------------- 3.3 基因工程的应用 ---------------- */
function Milk({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const [promoter, setPromoter] = useState<string | null>(ctx.done[1] ? "milk" : null);
  return <div className="space-y-3"><Brief>培育能在乳汁中生产<b>{milkProtein(seed)}</b>的转基因山羊（乳腺生物反应器）。</Brief>
    {promoter === null ? <Pick q="目的基因前面要接上什么启动子？" options={PROMOTERS} answer="milk" done={false} onMiss={ctx.miss} onRight={setPromoter} />
      : <Pick q="用显微注射法把表达载体导入哪种细胞？" options={RECIPIENTS} answer="zygote" done={ctx.done[1]} onMiss={ctx.miss}
        onRight={cell => ctx.complete(1, "受精卵全能性最高，发育成的个体所有细胞都含目的基因；乳腺特异启动子让目的基因只在乳腺中表达，药物随乳汁分泌。", { promoter, cell })} />}</div>;
}
function Bt({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const s = btSurvivors(seed), [rate, setRate] = useState<number | null>(ctx.done[2] ? btRate(seed) : null), H = 120, bar = (n: number) => Math.round((n / 200) * H);
  return <Two left={<><svg viewBox="0 0 220 170" className="w-full max-w-xs"><line x1={30} y1={140} x2={210} y2={140} stroke="#888" />
      {[["普通棉", 184, "#9a9a9a", 60], ["抗虫棉", s, "var(--accent)", 140]].map(([name, n, c, x]) => <g key={name as string}><rect x={x as number} y={140 - bar(n as number)} width={40} height={bar(n as number)} fill={c as string} />
        <text x={(x as number) + 20} y={136 - bar(n as number)} textAnchor="middle" fontSize={12} fontWeight={700}>{n}</text><text x={(x as number) + 20} y={158} textAnchor="middle" fontSize={12}>{name}</text></g>)}</svg>
    <Note>每组放 200 头棉铃虫幼虫，7 天后统计存活数（示意数据）。</Note></>}
    right={rate === null ? <NumAnswer label="抗虫棉组的棉铃虫死亡率是多少？" unit="%" answer={btRate(seed)} done={false} onMiss={ctx.miss} hint="死亡率 =（总数 − 存活数）÷ 总数 × 100%。" onRight={setRate} />
      : <Pick q="长期大面积种植抗虫棉，棉铃虫可能产生抗性。怎样延缓抗性的产生？" options={REFUGES} answer="refuge" done={ctx.done[2]} onMiss={ctx.miss}
        onRight={refuge => ctx.complete(2, "庇护所中的敏感个体与抗性个体交配，可以降低抗性基因频率上升的速度。", { rate, refuge })} />} />;
}
export const e3gmapp = (seed: number): LessonConfig => ({
  phenomenon: { question: "抗虫棉让棉农少打农药，羊奶里能“产”药，糖尿病人用上了便宜的胰岛素。基因工程还改变了哪些领域？", cards: [
    { caption: "抗虫棉", art: <Art bg="#e6efe6"><path d="M160 170 v-110" stroke="#5a7a3a" strokeWidth={5} />{[[120, 80], [200, 70], [140, 50], [185, 110]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r={16} fill="#fff" stroke="#bbb" strokeWidth={2} />)}</Art> },
    { caption: "乳腺生物反应器", art: <Art bg="#f4ead8"><ellipse cx={170} cy={96} rx={76} ry={38} fill="#fbf8ee" stroke="#555" strokeWidth={3} /><ellipse cx={90} cy={74} rx={22} ry={16} fill="#fbf8ee" stroke="#555" strokeWidth={3} /><ellipse cx={186} cy={136} rx={14} ry={9} fill="#f2c0b0" /></Art> },
  ] },
  guess: { question: "生产人胰岛素的大肠杆菌中，人胰岛素基因能表达，说明", options: ["生物共用一套遗传密码", "大肠杆菌也有胰岛", "胰岛素是大肠杆菌的产物"], right: 0, reveal: "不同生物共用一套遗传密码，所以一种生物的基因能在另一种生物中表达出相同的蛋白质。" },
  tasks: [["应用领域", "归类"], ["乳腺生物反应器", "怎样构建"], ["抗虫棉", "效果与抗性"]],
  blanks: [
    { text: ["抗虫棉中表达的是", "。"], options: ["Bt 抗虫蛋白", "胰岛素"] },
    { text: ["乳腺生物反应器的目的基因要与", "等调控元件重组。"], options: ["乳腺中特异表达的基因的启动子", "任意启动子"] },
    { text: ["培育转基因动物时，常用的受体细胞是", "。"], options: ["受精卵", "体细胞"] },
    { text: ["用大肠杆菌等生产药物的菌种叫作", "。"], options: ["工程菌", "野生菌"] },
    { text: ["在抗虫棉田边种植非转基因棉，作为害虫的", "。"], options: ["庇护所", "诱捕器"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["应用领域", "乳腺生物反应器", "抗虫棉"]} render={i => i === 0
    ? <TableSorter table={APP_ITEMS} cats={APP_KINDS} done={ctx.done[0]} onMiss={ctx.miss}
      onDone={apps => ctx.complete(0, "基因工程在农牧业、医药卫生、食品工业等方面都有广泛应用。", { apps })} />
    : i === 1 ? <Milk ctx={ctx} seed={seed} /> : <Bt ctx={ctx} seed={seed} />} />,
});

/* ---------------- 3.4 蛋白质工程的原理和应用 ---------------- */
function Design({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const n = peLength(seed), [target, setTarget] = useState<string | null>(ctx.done[1] ? "gene" : null);
  return <div className="space-y-3"><Brief>设计出一种含 <b>{n}</b> 个氨基酸的新蛋白质（单链）。</Brief>
    {target === null ? <Pick q="要大量获得这种蛋白质，应该" options={PE_TARGETS} answer="gene" done={false} onMiss={ctx.miss} onRight={setTarget} />
      : <NumAnswer label="编码它的基因（双链 DNA）至少含有多少个碱基？（不考虑终止密码子等）" unit="个" answer={n * 6} done={ctx.done[1]} onMiss={ctx.miss} hint="1 个氨基酸 ← mRNA 上 3 个碱基 ← DNA 上 3 个碱基对。"
        onRight={bases => ctx.complete(1, `${n} 个氨基酸 → mRNA 至少 ${n * 3} 个碱基 → 基因至少 ${n * 6} 个碱基。改造基因后，新的蛋白质能通过基因表达不断产生，并能遗传。`, { target, bases })} />}</div>;
}
export const e3protein = (seed: number): LessonConfig => ({
  phenomenon: { question: "天然胰岛素注射后起效较慢，干扰素在体外难以保存。能不能“定制”自然界原本没有的蛋白质？", cards: [
    { caption: "蛋白质的空间结构", art: <Art bg="#eef0f6"><path d="M50 120 q30 -80 60 -20 t60 -10 t60 30 t40 -40" stroke="#6b4ea0" strokeWidth={8} fill="none" strokeLinecap="round" /><circle cx={170} cy={92} r={10} fill="#f0c040" stroke="#555" /></Art> },
    { caption: "改造基因 → 改变蛋白质", art: <Art bg="#f4ead8"><path d="M40 70 h110 M40 110 h110" stroke="#3a6ab0" strokeWidth={6} /><path d="M170 90 h30 l-8 -8 m8 8 l-8 8" stroke="#555" strokeWidth={3} fill="none" /><path d="M220 110 q20 -50 40 -10 t30 -20" stroke="#6b4ea0" strokeWidth={6} fill="none" /></Art> },
  ] },
  guess: { question: "蛋白质工程直接操作的对象是", options: ["基因", "蛋白质", "氨基酸"], right: 0, reveal: "蛋白质工程通过改造或合成基因来改造现有蛋白质或制造新的蛋白质。" },
  tasks: [["基本思路", "流程"], ["设计基因", "推算碱基数"], ["比一比", "与基因工程"]],
  blanks: [
    { text: ["蛋白质工程从", "出发。"], options: ["预期的蛋白质功能", "已有的基因"] },
    { text: ["蛋白质工程通过改造或合成", "来实现。"], options: ["基因", "氨基酸"] },
    { text: ["设计预期的蛋白质结构后，要推测应有的", "。"], options: ["氨基酸序列", "糖链"] },
    { text: ["蛋白质工程可以生产", "的蛋白质。"], options: ["自然界没有", "只有自然界已有"] },
    { text: ["蛋白质工程被称为", "。"], options: ["第二代基因工程", "细胞工程"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["基本思路", "设计基因", "比一比"]} render={i => i === 0
    ? <div className="space-y-3"><Brief>把蛋白质工程的基本思路按顺序排好。</Brief>
      <Sequencer cards={PE_STEPS} answer={PE_ORDER} seed={seed} done={ctx.done[0]} onMiss={ctx.miss}
        onDone={steps => ctx.complete(0, "蛋白质工程的思路与中心法则的方向相反：从功能到结构，再到氨基酸序列和基因。", { steps })} /></div>
    : i === 1 ? <Design ctx={ctx} seed={seed} />
    : <TableSorter table={ENG_ITEMS} cats={ENG_KINDS} done={ctx.done[2]} onMiss={ctx.miss}
      onDone={kinds => ctx.complete(2, "基因工程原则上只能生产自然界已有的蛋白质；蛋白质工程在基因工程的基础上延伸，可以生产自然界没有的蛋白质。", { kinds })} />} />,
});
