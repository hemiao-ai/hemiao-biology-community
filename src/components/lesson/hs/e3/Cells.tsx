"use client";
/** 选择性必修 3 第 2 章：细胞工程 */
import { useState } from "react";
import { MultiPick, Note, NumAnswer, Pick, Sequencer, TaskTabs } from "@/components/bio/kit";
import {
  cloneLike, CULTURE_ANSWER, CULTURE_CONDS, FATES, fateTarget, FUSED_CELLS, hybridOf, IVF_ORDER, IVF_STEPS, MAB_ORDER, MAB_STEPS, RATIOS, ratioFate, ROLE_KINDS, SHEEP, SHEEP_ROLES,
  sheepRoles, SPLIT_PARTS, splitEmbryos, TISSUE_ORDER, TISSUE_STEPS, TRANSFER_ROLES, WALL_ENZYMES, type Fate, type SheepId,
} from "@/lib/hs/e3/data";
import { Art } from "../../LabKit";
import type { LessonConfig, LessonCtx } from "../../LessonShell";
import { Brief, TableSorter, Two } from "../kit";

/* ---------------- 2.1 植物细胞工程 ---------------- */
const FATE_ART: Record<Fate, { color: string; text: string }> = { root: { color: "#c9a24a", text: "长出大量根" }, shoot: { color: "#5a9a3a", text: "长出丛生芽" }, callus: { color: "#e8dca0", text: "愈伤组织继续增殖" } };
function Ratio({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const target = fateTarget(seed), done = ctx.done[1], [i, setI] = useState(done ? RATIOS.findIndex(r => ratioFate(r) === target) : 3), [shown, setShown] = useState<Fate | null>(null);
  const ratio = RATIOS[i];
  return <Two left={<><svg viewBox="0 0 200 160" className="w-full max-w-xs"><rect x={40} y={20} width={120} height={130} rx={14} fill="#fff" stroke="#888" strokeWidth={3} /><rect x={43} y={100} width={114} height={47} rx={10} fill="#f2ecd0" />
      <ellipse cx={100} cy={96} rx={26} ry={14} fill="#e8dca0" stroke="#a89a5a" strokeWidth={2} />
      {shown === "root" && [70, 90, 110, 130].map(x => <path key={x} d={`M${x} 104 q4 20 -2 38`} stroke={FATE_ART.root.color} strokeWidth={3} fill="none" />)}
      {shown === "shoot" && [80, 100, 120].map(x => <path key={x} d={`M${x} 86 q-6 -24 4 -44`} stroke={FATE_ART.shoot.color} strokeWidth={4} fill="none" />)}
      {shown === "callus" && <ellipse cx={100} cy={90} rx={40} ry={22} fill="#e8dca0" stroke="#a89a5a" strokeWidth={2} />}</svg>
    {shown && <Note>结果：{FATE_ART[shown].text}（示意）</Note>}</>}
    right={<><Brief>想让愈伤组织<b>{FATES[target]}</b>。调节培养基中生长素与细胞分裂素用量的比值后培养。</Brief>
      <label className="block"><span className="flex justify-between text-xs"><span className="label">生长素用量 ÷ 细胞分裂素用量（示意档位）</span><span className="num font-bold">{ratio}</span></span>
        <input type="range" min={0} max={RATIOS.length - 1} value={i} disabled={done} onChange={e => { setI(Number(e.target.value)); setShown(null); }} className="w-full accent-[var(--accent)]" /></label>
      {!done && <button type="button" className="btn btn-sm" onClick={() => {
        const f = ratioFate(ratio); setShown(f);
        if (f === target) ctx.complete(1, "比值高时有利于根的分化、抑制芽的形成；比值低时有利于芽的分化、抑制根的形成；比值适中时促进愈伤组织的形成。", { ratio });
        else ctx.miss(`比值为 ${ratio} 时${FATE_ART[f].text}，和要求不一样。调一调比值再试。`);
      }}>培养</button>}</>} />;
}
function Hybrid({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const h = hybridOf(seed), [enzyme, setEnzyme] = useState<string | null>(ctx.done[2] ? "cellpect" : null);
  return <div className="space-y-3"><Brief>把<b>{h.a}</b>（体细胞染色体数 {h.na}）和<b>{h.b}</b>（体细胞染色体数 {h.nb}）的体细胞融合，培育杂种植株。</Brief>
    {enzyme === null ? <Pick q="融合前，先用什么去除细胞壁、获得原生质体？" options={WALL_ENZYMES} answer="cellpect" done={false} onMiss={ctx.miss} onRight={setEnzyme} />
      : <NumAnswer label="融合得到的杂种细胞中有多少条染色体？" unit="条" answer={h.na + h.nb} done={ctx.done[2]} onMiss={ctx.miss} hint="体细胞杂交把两个细胞的全部染色体合到一起。"
        onRight={chrom => ctx.complete(2, `杂种细胞含 ${h.na} + ${h.nb} = ${h.na + h.nb} 条染色体，再经植物组织培养长成杂种植株。植物体细胞杂交打破了生殖隔离，实现了远缘杂交育种。`, { enzyme, chrom })} />}</div>;
}
export const e3plant = (seed: number): LessonConfig => ({
  phenomenon: { question: "一小块胡萝卜根能长成一株完整的胡萝卜；白菜和甘蓝不能杂交，却能培育出“白菜—甘蓝”。这是怎么做到的？", cards: [
    { caption: "试管里的组培苗", art: <Art bg="#e6efe6">{[100, 160, 220].map(x => <g key={x}><rect x={x - 18} y={30} width={36} height={130} rx={16} fill="#fff" stroke="#888" strokeWidth={2} /><rect x={x - 15} y={120} width={30} height={37} rx={12} fill="#f2ecd0" /><path d={`M${x} 120 v-40 M${x} 96 l-12 -12 M${x} 88 l12 -12`} stroke="#5a9a3a" strokeWidth={3} /></g>)}</Art> },
    { caption: "两种原生质体融合", art: <Art bg="#eef0f6"><circle cx={120} cy={90} r={40} fill="#cde8c0" stroke="#3f7d3a" strokeWidth={3} /><circle cx={200} cy={90} r={40} fill="#f0dcb0" stroke="#a8743a" strokeWidth={3} /></Art> },
  ] },
  guess: { question: "离体的植物细胞能发育成完整植株，依据的原理是", options: ["细胞的全能性", "细胞膜的流动性", "基因突变"], right: 0, reveal: "植物组织培养的原理是植物细胞的全能性；体细胞杂交还利用了细胞膜的流动性。" },
  tasks: [["组织培养", "流程"], ["激素比例", "调出根或芽"], ["体细胞杂交", "去壁与染色体数"]],
  blanks: [
    { text: ["植物组织培养的原理是植物细胞的", "。"], options: ["全能性", "流动性"] },
    { text: ["外植体脱分化形成", "。"], options: ["愈伤组织", "胚状体"] },
    { text: ["生长素与细胞分裂素的比值高时，有利于", "的分化。"], options: ["根", "芽"] },
    { text: ["去除植物细胞壁用", "。"], options: ["纤维素酶和果胶酶", "胰蛋白酶"] },
    { text: ["植物体细胞杂交能克服", "的障碍。"], options: ["远缘杂交不亲和", "基因突变"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["组织培养", "激素比例", "体细胞杂交"]} render={i => i === 0
    ? <div className="space-y-3"><Brief>把植物组织培养的步骤排好顺序。</Brief>
      <Sequencer cards={TISSUE_STEPS} answer={TISSUE_ORDER} seed={seed} done={ctx.done[0]} onMiss={ctx.miss}
        onDone={steps => ctx.complete(0, "外植体 → 脱分化 → 愈伤组织 → 再分化 → 试管苗。整个过程要无菌操作；诱导愈伤组织一般不需要光照，再分化需要光照。", { steps })} /></div>
    : i === 1 ? <Ratio ctx={ctx} seed={seed} /> : <Hybrid ctx={ctx} seed={seed} />} />,
});

/* ---------------- 2.2 动物细胞工程 ---------------- */
function Mab({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const [steps, setSteps] = useState<string[] | null>(ctx.done[1] ? MAB_ORDER : null);
  return steps === null
    ? <div className="space-y-3"><Brief>把制备单克隆抗体的步骤按顺序排好。</Brief><Sequencer cards={MAB_STEPS} answer={MAB_ORDER} seed={seed} done={false} onMiss={ctx.miss} onDone={setSteps} /></div>
    : <Pick q="融合后的体系里有多种细胞。第一次筛选时，在特定的选择培养基上能生长的是" options={FUSED_CELLS} answer="hybrid" done={ctx.done[1]} onMiss={ctx.miss}
      why={{ bb: "B 淋巴细胞不能无限增殖，自身融合的细胞也不能长期生长。", mm: "选择培养基专门让未融合的和同种融合的骨髓瘤细胞不能生长。" }}
      onRight={first => ctx.complete(1, "第一次用选择培养基筛选出杂交瘤细胞；第二次经克隆化培养和抗体检测，筛选出能产生所需抗体的杂交瘤细胞。", { steps, first })} />;
}
function Clone({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const roles = sheepRoles(seed), [stage, setStage] = useState<string | null>(ctx.done[2] ? "mii" : null);
  const color: Record<SheepId, string> = { A: "#f4f0e0", B: "#3a3a3a", C: "#9a9a9a" };
  return <Two left={<><svg viewBox="0 0 300 120" className="w-full">{(Object.keys(SHEEP) as SheepId[]).map((id, k) => <g key={id} transform={`translate(${50 + k * 100} 60)`}>
      <ellipse rx={36} ry={24} fill="#fbf8ee" stroke="#888" strokeWidth={2} /><ellipse cx={-30} cy={-14} rx={13} ry={11} fill={color[id]} stroke="#555" /><text y={48} textAnchor="middle" fontSize={13} fontWeight={700}>{id} {SHEEP[id]}</text></g>)}</svg>
    <ul className="space-y-1 text-sm">{(Object.keys(SHEEP) as SheepId[]).map(id => <li key={id}><b>{id}</b>：{SHEEP_ROLES[roles[id]]}</li>)}</ul></>}
    right={stage === null ? <Pick q="核移植时，接受细胞核的卵母细胞一般培养到什么时期再去核？" options={{ mii: "减数分裂Ⅱ中期（MⅡ 期）", mi: "刚从卵巢采集、未经培养", zygote: "已经受精" }} answer="mii" done={false} onMiss={ctx.miss} onRight={setStage} />
      : <Pick q="得到的克隆羊，面部颜色等性状主要像哪只羊？" options={Object.fromEntries((Object.keys(SHEEP) as SheepId[]).map(id => [id, `${id} ${SHEEP[id]}`])) as Record<SheepId, string>} answer={cloneLike(seed)}
        done={ctx.done[2]} onMiss={() => ctx.miss("遗传物质主要在细胞核中，想一想谁提供了细胞核。")}
        onRight={like => ctx.complete(2, "克隆动物的性状主要由核供体决定；卵母细胞的细胞质中也有少量线粒体 DNA，所以与核供体不完全相同。代孕母羊只提供胚胎发育的场所。", { like, stage })} />} />;
}
export const e3animal = (seed: number): LessonConfig => ({
  phenomenon: { question: "早孕试纸几分钟就能出结果，靠的是能精准识别一种激素的抗体。这样的抗体是怎样大量生产的？", cards: [
    { caption: "培养瓶中贴壁生长的动物细胞", art: <Art bg="#f6ecec"><rect x={80} y={40} width={160} height={100} rx={14} fill="#fff4f0" stroke="#a84a3a" strokeWidth={3} />{Array.from({ length: 12 }, (_, k) => <ellipse key={k} cx={100 + (k % 6) * 24} cy={k < 6 ? 120 : 98} rx={10} ry={6} fill="#f2a28e" />)}</Art> },
    { caption: "克隆羊多莉", art: <Art bg="#e6efe6"><ellipse cx={170} cy={100} rx={70} ry={40} fill="#fbf8ee" stroke="#888" strokeWidth={3} /><ellipse cx={100} cy={80} rx={22} ry={18} fill="#f4f0e0" stroke="#555" strokeWidth={2} />{[130, 150, 190, 210].map(x => <rect key={x} x={x} y={130} width={8} height={30} fill="#555" />)}</Art> },
  ] },
  guess: { question: "单克隆抗体是由哪种细胞产生的？", options: ["杂交瘤细胞", "骨髓瘤细胞", "红细胞"], right: 0, reveal: "B 淋巴细胞能产生抗体但不能无限增殖，骨髓瘤细胞能无限增殖；两者融合成的杂交瘤细胞兼有两者的特点。" },
  tasks: [["细胞培养", "条件"], ["单克隆抗体", "流程与筛选"], ["核移植", "克隆动物像谁"]],
  blanks: [
    { text: ["动物细胞培养时，合成培养基中通常要加入", "等天然成分。"], options: ["血清", "生长素"] },
    { text: ["培养时通入 5% CO₂ 的主要作用是", "。"], options: ["维持培养液的 pH", "促进细胞呼吸"] },
    { text: ["第一次筛选得到的是", "。"], options: ["杂交瘤细胞", "B 淋巴细胞"] },
    { text: ["第二次筛选要经过克隆化培养和", "。"], options: ["抗体检测", "染色体计数"] },
    { text: ["克隆动物的性状主要由提供", "的个体决定。"], options: ["细胞核", "卵母细胞"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["细胞培养", "单克隆抗体", "核移植"]} render={i => i === 0
    ? <MultiPick q="动物细胞培养需要哪些条件？（选出全部）" options={CULTURE_CONDS} answer={[...CULTURE_ANSWER]} done={ctx.done[0]} onMiss={ctx.miss}
      onRight={conds => ctx.complete(0, "动物细胞培养需要无菌无毒的环境、营养、适宜的温度和 pH，以及 95% 空气加 5% CO₂ 的气体环境；不需要光照和植物激素。", { conds })} />
    : i === 1 ? <Mab ctx={ctx} seed={seed} /> : <Clone ctx={ctx} seed={seed} />} />,
});

/* ---------------- 2.3 胚胎工程 ---------------- */
function Split({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const n = splitEmbryos(seed), [split, setSplit] = useState<string | null>(ctx.done[1] ? "icm" : null);
  return <Two left={<><svg viewBox="0 0 200 160" className="w-full max-w-xs"><circle cx={100} cy={80} r={64} fill="#fdf4e8" stroke="#a8743a" strokeWidth={4} /><circle cx={100} cy={80} r={56} fill="#e6f2fa" stroke="#c99a6a" strokeWidth={6} strokeDasharray="10 4" />
      <ellipse cx={100} cy={48} rx={30} ry={16} fill="#c9a0d8" stroke="#6b4ea0" strokeWidth={2} />{split && <line x1={100} y1={10} x2={100} y2={150} stroke="var(--danger)" strokeWidth={3} strokeDasharray="6 4" />}
      <text x={100} y={52} textAnchor="middle" fontSize={11}>内细胞团</text><text x={100} y={120} textAnchor="middle" fontSize={11}>囊胚腔</text></svg>
    <Note>囊胚示意：外层是滋养层，将来发育成胎膜和胎盘。</Note></>}
    right={split === null ? <Pick q="用囊胚进行胚胎分割时，要注意" options={SPLIT_PARTS} answer="icm" done={false} onMiss={ctx.miss} onRight={setSplit} />
      : <NumAnswer label={`这次从供体母牛获得 ${n} 枚发育良好的囊胚，每枚都均等分割成两份（二分胚）后移植。理论上最多可以得到多少头犊牛？`} unit="头" answer={n * 2} done={ctx.done[1]} onMiss={ctx.miss}
        onRight={offspring => ctx.complete(1, "胚胎分割可以看作动物无性繁殖或克隆的方法之一，来自同一胚胎的后代遗传物质相同。分割次数越多，恢复和发育的难度越大，实践中以二分胚为主。", { split, offspring })} />} />;
}
export const e3embryo = (seed: number): LessonConfig => ({
  phenomenon: { question: "一头优良母牛一生自然繁殖只能产几头犊牛。怎样让它的优良后代成倍增加？", cards: [
    { caption: "受精卵发育成桑葚胚、囊胚", art: <Art bg="#fdf4e8">{[60, 160, 260].map((x, k) => <g key={x}><circle cx={x} cy={90} r={32} fill="#fdf0dc" stroke="#a8743a" strokeWidth={3} />
      {k === 0 && <circle cx={x} cy={90} r={8} fill="#6b4ea0" />}{k === 1 && [[-10, -10], [10, -10], [-10, 10], [10, 10]].map(([a, b]) => <circle key={`${a}${b}`} cx={x + a} cy={90 + b} r={9} fill="#e8c8a0" stroke="#a8743a" />)}
      {k === 2 && <ellipse cx={x} cy={74} rx={16} ry={9} fill="#c9a0d8" />}</g>)}</Art> },
    { caption: "代孕母牛", art: <Art bg="#e6efe6"><ellipse cx={170} cy={96} rx={80} ry={40} fill="#fbf8ee" stroke="#555" strokeWidth={3} /><ellipse cx={86} cy={78} rx={24} ry={18} fill="#fbf8ee" stroke="#555" strokeWidth={3} /><ellipse cx={170} cy={90} rx={26} ry={16} fill="#3a3a3a" /></Art> },
  ] },
  guess: { question: "胚胎移植后，犊牛的遗传特性主要来自", options: ["提供胚胎的供体", "代孕的受体", "两者各一半"], right: 0, reveal: "受体只提供胚胎发育的环境，犊牛的遗传特性来自供体（及与之交配的公牛）。" },
  tasks: [["体外受精", "到胚胎移植"], ["胚胎分割", "一胚变两胚"], ["供体与受体", "分工"]],
  blanks: [
    { text: ["精子要经过", "处理才能受精。"], options: ["获能", "去核"] },
    { text: ["卵母细胞要培养到", "才具备受精能力。"], options: ["MⅡ 期", "MⅠ 期"] },
    { text: ["胚胎移植前，要对供体和受体进行", "处理。"], options: ["同期发情", "超数排卵"] },
    { text: ["分割囊胚时要将", "均等分割。"], options: ["内细胞团", "滋养层"] },
    { text: ["受体对移入子宫的外来胚胎基本上不发生", "反应。"], options: ["免疫排斥", "过敏"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["体外受精", "胚胎分割", "供体与受体"]} render={i => i === 0
    ? <div className="space-y-3"><Brief>试管牛的培育：把下面的步骤按顺序排好。</Brief>
      <Sequencer cards={IVF_STEPS} answer={IVF_ORDER} seed={seed} done={ctx.done[0]} onMiss={ctx.miss}
        onDone={steps => ctx.complete(0, "体外受精包括卵母细胞的采集、精子的获取和受精；早期胚胎培养到桑葚胚或囊胚阶段再移植。", { steps })} /></div>
    : i === 1 ? <Split ctx={ctx} seed={seed} />
    : <TableSorter table={TRANSFER_ROLES} cats={ROLE_KINDS} done={ctx.done[2]} onMiss={ctx.miss}
      onDone={roles => ctx.complete(2, "胚胎移植的实质是早期胚胎在相同生理环境条件下空间位置的转移，能充分发挥雌性优良个体的繁殖潜力。", { roles })} />} />,
});
