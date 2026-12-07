"use client";
import { useState } from "react";
import { ANIMAL_GROUPS, ANIMAL_TRAITS, animalSet, ANIMALS, BIRD_FEATURES, birdTargets, FEATURES, FIN_EFFECT, FIN_USES, FINS, KEY, keyTarget, mossHealth, PARAMECIUM, paraTargets, PLANT_GROUPS, PLANT_MATRIX, plantSet, PLANTS, PROTIST_KINDS, PROTISTS, RANKS, relationQ, STIMULI, stimulus, swarm, TAXA, TAXIS, type BirdFeature, type Feature, type Fin, type ParaPart, type PlantGroup } from "@/lib/g8b/diversity";
import { Note, Pick, Sequencer, Slider, TaskTabs } from "@/components/bio/kit";
import { Art } from "../LabKit";
import { Sorter, type LessonConfig, type LessonCtx } from "../LessonShell";

/** 在示意图上按顺序找结构的通用逻辑 */
function useFinder<T extends string>(ctx: LessonCtx, idx: number, targets: T[], names: Record<T, string>, onAll: (found: T[]) => void) {
  const [found, setFound] = useState<T[]>(ctx.done[idx] ? targets : []), [info, setInfo] = useState<T | null>(null), want = targets[found.length];
  const click = (p: T) => {
    setInfo(p);
    if (ctx.done[idx] || !want) return;
    if (p !== want) return ctx.miss(`这是${names[p]}，要找的是${names[want]}。`);
    const f = [...found, p]; setFound(f);
    if (f.length === targets.length) onAll(f);
  };
  return { found, info, want, click };
}

/* ---------------- 18.1 生物的分类 ---------------- */
function Key({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const target = keyTarget(seed), [node, setNode] = useState("k1"), [path, setPath] = useState<boolean[]>([]), [end, setEnd] = useState<string | null>(ctx.done[1] ? target : null);
  function go(yes: boolean) {
    const next = yes ? KEY[node].yes : KEY[node].no, p = [...path, yes];
    if (next in KEY) { setNode(next); setPath(p); return; }
    if (next !== target) { ctx.miss(`走到了“${ANIMAL_TRAITS[next as keyof typeof ANIMAL_TRAITS].name}”，和要鉴定的动物特征不符。回到第 1 步，对照特征重新判断。`); setNode("k1"); setPath([]); return; }
    setEnd(next); setPath(p); ctx.complete(1, `鉴定结果：${ANIMAL_TRAITS[target].name}。二歧检索表每一步只比较一对相对的特征。`, { key: p });
  }
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="rounded-[12px] border border-panel-border bg-panel-solid p-4"><div className="label">待鉴定的动物</div><p className="mt-1 text-[15px] font-bold leading-7">{ANIMAL_TRAITS[target].traits}</p><Note>只看特征，不看名称，用检索表一步步判断。</Note></div>
    <div className="space-y-3">{end ? <div className="rounded-[10px] bg-good/10 p-3 text-lg font-black text-good">它是：{ANIMAL_TRAITS[end as keyof typeof ANIMAL_TRAITS].name}</div>
      : <div className="rounded-[10px] bg-raised p-3"><div className="text-sm font-bold">{KEY[node].q}</div><div className="mt-2 flex gap-2"><button type="button" className="choice" onClick={() => go(true)}>是</button><button type="button" className="choice" onClick={() => go(false)}>否</button></div></div>}
      <div className="text-xs text-muted">已走过 {path.length} 步</div></div>
  </div>;
}
export const classify = (seed: number): LessonConfig => {
  const rq = relationQ(seed);
  return {
    phenomenon: { question: "地球上有上百万种生物，科学家怎样给它们“建档案”？", cards: [
      { caption: "图书馆用分类号把书排得整整齐齐", art: <Art bg="#f2ecdf">{[0, 1, 2, 3, 4, 5].map(i => <rect key={i} x={60 + i * 34} y={50} width={26} height={90} fill={["#6b4ea0", "#2f7d32", "#cc4130", "#d49a17", "#1f7a86", "#8a6a2f"][i]} />)}</Art> },
      { caption: "虎、豹、家猫，谁和谁的关系更近？", art: <Art bg="#f6eedd">{[100, 160, 220].map((x, i) => <circle key={x} cx={x} cy={90} r={22 - i * 4} fill={["#d98a3a", "#c9a24a", "#9a8a7a"][i]} />)}</Art> },
    ] },
    guess: { question: "分类单位越小，同一单位里的生物", options: ["共同特征越少", "共同特征越多，亲缘关系越近", "数量越多"], right: 1, reveal: "分类单位越小，所含生物种类越少，共同特征越多，亲缘关系越近。" },
    tasks: [["七级分类单位", "从大到小"], ["二歧检索表", "一步步鉴定动物"], ["亲缘关系", "谁和谁最近"]],
    blanks: [
      { text: ["生物分类最基本的单位是", "。"], options: ["种", "属"] },
      { text: ["最大的分类单位是", "。"], options: ["界", "门"] },
      { text: ["分类单位越小，生物之间的共同特征", "。"], options: ["越多", "越少"] },
      { text: ["同属的生物比同科的生物亲缘关系", "。"], options: ["越近", "越远"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["分类单位", "检索表", "亲缘关系"]} render={i => i === 0
      ? <div className="space-y-2"><div className="text-sm font-bold">按从大到小的顺序点出七个分类单位</div><Sequencer seed={seed} cards={Object.fromEntries(RANKS.map(r => [r, r]))} answer={[...RANKS]} done={ctx.done[0]} onMiss={ctx.miss} onDone={ranks => ctx.complete(0, "界、门、纲、目、科、属、种，种是最基本的分类单位。", { ranks })} /></div>
      : i === 1 ? <Key ctx={ctx} seed={seed} />
      : <div className="space-y-3"><table className="w-full text-center text-sm"><thead><tr className="label"><td>生物</td><td>目</td><td>科</td><td>属</td></tr></thead><tbody>{[rq.focus, ...rq.options].map(t => <tr key={t} className={t === rq.focus ? "font-bold" : ""}><td>{TAXA[t].name}</td><td>{TAXA[t].order}</td><td>{TAXA[t].family}</td><td>{TAXA[t].genus}</td></tr>)}</tbody></table>
        <Pick q={`和${TAXA[rq.focus].name}亲缘关系最近的是`} options={Object.fromEntries(rq.options.map(o => [o, TAXA[o].name]))} answer={rq.answer} done={ctx.done[2]} onMiss={ctx.miss} onRight={relation => ctx.complete(2, "它们同属，共同特征最多，亲缘关系最近。", { relation })} /></div>} />,
  };
};

/* ---------------- 18.2 原生生物的主要类群 ---------------- */
function Paramecium({ onPart, found }: { onPart: (p: ParaPart) => void; found: ParaPart[] }) {
  const P = (id: ParaPart, el: React.ReactNode) => <g key={id} data-part={id} className="cursor-pointer [&:hover]:opacity-80" onClick={e => { e.stopPropagation(); onPart(id); }}>{el}{found.includes(id) && <title>{PARAMECIUM[id].name}</title>}</g>;
  return <svg viewBox="0 0 320 180" className="w-full rounded-[12px] bg-[#eef4ee]" role="img" aria-label="草履虫结构示意图">
    {P("cilia", <>{Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * 6.283, x = 160 + Math.cos(a) * 130, y = 90 + Math.sin(a) * 62; return <line key={i} x1={Math.round(x)} y1={Math.round(y)} x2={Math.round(160 + Math.cos(a) * 142)} y2={Math.round(90 + Math.sin(a) * 70)} stroke="#5a7a5a" strokeWidth={2} />; })}</>)}
    {P("pellicle", <ellipse cx={160} cy={90} rx={130} ry={62} fill="#dcebd4" stroke="#5a7a5a" strokeWidth={4} />)}
    {P("groove", <path d="M110 140 Q150 100 180 92" stroke="#7a6a4a" strokeWidth={9} fill="none" strokeLinecap="round" />)}
    {P("vacuole", <>{[[200, 120], [120, 70], [150, 125]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={9} fill="#e8d6a8" stroke="#9a8a5a" />)}</>)}
    {P("contractile", <>{[60, 260].map(x => <g key={x}><circle cx={x} cy={90} r={11} fill="#cfe7f4" stroke="#6b97aa" strokeWidth={2} />{[0, 1, 2, 3, 4].map(k => <line key={k} x1={x} y1={90} x2={Math.round(x + Math.cos(k * 1.26) * 22)} y2={Math.round(90 + Math.sin(k * 1.26) * 22)} stroke="#6b97aa" />)}</g>)}</>)}
    {P("macro", <ellipse cx={170} cy={68} rx={26} ry={16} fill="#8a6ab0" />)}
  </svg>;
}
function ParaTask({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = paraTargets(seed), names = Object.fromEntries(Object.entries(PARAMECIUM).map(([k, v]) => [k, v.name])) as Record<ParaPart, string>;
  const f = useFinder(ctx, 0, t, names, found => ctx.complete(0, "草履虫只由一个细胞构成，却能独立完成运动、取食、消化、排泄和呼吸。", { para: Object.fromEntries(found.map(x => [x, x])) }));
  return <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_260px]"><Paramecium onPart={f.click} found={f.found} />
    <div className="space-y-3">{f.want && <div className="rounded-[10px] bg-raised p-3"><div className="label">点出</div><div className="text-xl font-black">{names[f.want]}</div><div className="text-xs text-muted">{f.found.length}/{t.length}</div></div>}
      {f.info && <div className="rounded-[10px] border border-panel-border p-3 text-sm"><b>{PARAMECIUM[f.info].name}</b>：{PARAMECIUM[f.info].use}</div>}</div></div>;
}
function Taxis({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const s = stimulus(seed), [on, setOn] = useState(false), [t, setT] = useState(0), xs = swarm(seed, on ? s : null, t);
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="space-y-3"><svg viewBox="0 0 300 100" className="w-full rounded-[12px] bg-[#e8f2f6]"><rect x={10} y={30} width={280} height={40} rx={20} fill="#cfe7f4" />
      {xs.map((x, i) => <ellipse key={i} cx={Math.round(10 + x * 2.8)} cy={36 + (i % 6) * 6} rx={6} ry={2.5} fill="#5a7a5a" />)}
      {on && <g><circle cx={282} cy={50} r={8} fill={s === "salt" ? "#fff" : "#c98a4a"} stroke="#999" /><text x={282} y={90} fontSize={10} textAnchor="middle" fill="var(--muted)">{STIMULI[s][0]}</text></g>}</svg>
      <div className="flex gap-2"><button type="button" className="btn btn-sm btn-secondary" disabled={on} onClick={() => setOn(true)}>在右端放{STIMULI[s][0]}</button><button type="button" className="btn btn-sm btn-secondary" onClick={() => { setOn(false); setT(0); }}>重做</button></div>
      <Slider label="观察时间" value={t} min={0} max={10} set={setT} unit=" 分钟" disabled={!on} /></div>
    {on && t >= 5 ? <Pick q={`草履虫对${STIMULI[s][0]}的反应是`} options={TAXIS} answer={STIMULI[s][1]} done={ctx.done[1]} onMiss={ctx.miss}
      onRight={taxis => ctx.complete(1, "单细胞生物也能对外界刺激作出反应，趋向有利刺激、逃避有害刺激。", { taxis })} /> : <Note>在载玻片右端放刺激物，拖动时间观察草履虫的移动。</Note>}
  </div>;
}
export const protists = (seed: number): LessonConfig => ({
  phenomenon: { question: "只有一个细胞的生物，也能吃饭、运动、排泄吗？", cards: [
    { caption: "一滴池塘水里，草履虫在快速旋转着前进", art: <Art bg="#151c18"><circle cx={160} cy={90} r={70} fill="#eef4ee" /><ellipse cx={160} cy={90} rx={40} ry={18} fill="#dcebd4" stroke="#5a7a5a" strokeWidth={2} /></Art> },
    { caption: "衣藻会游向有光的地方", art: <Art bg="#eef6e6"><circle cx={140} cy={90} r={18} fill="#6aa84f" /><path d="M140 72 q-10 -20 -20 -30 M140 72 q10 -20 20 -30" stroke="#5a7a5a" strokeWidth={2} fill="none" /><circle cx={260} cy={40} r={20} fill="#f0d24a" /></Art> },
  ] },
  guess: { question: "草履虫的身体由几个细胞构成？", options: ["一个", "几十个", "成千上万个"], right: 0, reveal: "草履虫是单细胞生物，一个细胞就能完成全部生命活动。" },
  tasks: [["草履虫的结构", "在示意图上点选"], ["草履虫的趋性", "盐粒还是肉汁"], ["原生生物分类", "藻类还是原生动物"]],
  blanks: [
    { text: ["草履虫的身体只由", "构成。"], options: ["一个细胞", "多个细胞"] },
    { text: ["草履虫靠", "的摆动在水中运动。"], options: ["纤毛", "鞭毛"] },
    { text: ["", "能把多余的水分和废物排出体外。"], options: ["伸缩泡", "食物泡"] },
    { text: ["衣藻有", "，能进行光合作用。"], options: ["叶绿体", "伸缩泡"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["草履虫结构", "趋性实验", "原生生物分类"]} render={i => i === 0 ? <ParaTask ctx={ctx} seed={seed} /> : i === 1 ? <Taxis ctx={ctx} seed={seed} />
    : <Sorter items={Object.fromEntries(Object.entries(PROTISTS).map(([k, v]) => [k, v[0]]))} cats={PROTIST_KINDS} answer={Object.fromEntries(Object.entries(PROTISTS).map(([k, v]) => [k, v[1]])) as Record<string, keyof typeof PROTIST_KINDS>} done={ctx.done[2]} onMiss={ctx.miss}
      onDone={kinds => ctx.complete(2, "有叶绿体、能自己制造有机物的是单细胞藻类；没有叶绿体、靠摄取食物生活的是原生动物。", { kinds })} />} />,
});

/* ---------------- 18.3 植物的主要类群 ---------------- */
function Matrix({ ctx }: { ctx: LessonCtx }) {
  const groups = Object.keys(PLANT_GROUPS) as PlantGroup[], feats = Object.keys(FEATURES) as Feature[];
  const [m, setM] = useState<Record<PlantGroup, Feature[]>>(ctx.done[1] ? PLANT_MATRIX : { algae: [], moss: [], fern: [], gymno: [], angio: [] });
  const flip = (g: PlantGroup, f: Feature) => setM(o => ({ ...o, [g]: o[g].includes(f) ? o[g].filter(x => x !== f) : [...o[g], f] }));
  return <div className="space-y-3"><div className="overflow-x-auto"><table className="w-full min-w-[520px] border-separate border-spacing-1 text-center text-sm"><thead><tr><td />{feats.map(f => <td key={f} className="label">{FEATURES[f]}</td>)}</tr></thead>
    <tbody>{groups.map(g => <tr key={g}><td className="text-left font-bold">{PLANT_GROUPS[g]}</td>{feats.map(f => <td key={f}><button type="button" disabled={ctx.done[1]} aria-pressed={m[g].includes(f)} onClick={() => flip(g, f)} className={`h-8 w-full rounded-md text-xs font-bold ${m[g].includes(f) ? "bg-good text-white" : "bg-raised text-muted"}`}>{m[g].includes(f) ? "有" : "—"}</button></td>)}</tr>)}</tbody></table></div>
    {!ctx.done[1] && <button type="button" className="btn btn-sm" onClick={() => { const bad = groups.find(g => m[g].length !== PLANT_MATRIX[g].length || PLANT_MATRIX[g].some(f => !m[g].includes(f))); if (bad) return ctx.miss(`${PLANT_GROUPS[bad]}那一行有错，再想一想它的结构。`); ctx.complete(1, "从藻类到被子植物，结构越来越复杂：出现了茎叶、根和输导组织，再到用种子繁殖，最后种子外有了果皮。", { matrix: m }); }}>检查特征表</button>}</div>;
}
function Moss({ ctx }: { ctx: LessonCtx }) {
  const [so2, setSo2] = useState(0), h = mossHealth(so2);
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="space-y-3"><svg viewBox="0 0 200 100" className="w-full rounded-[12px] bg-[#e9e4d6]"><rect x={0} y={70} width={200} height={30} fill="#8a7a5a" />{Array.from({ length: 30 }, (_, i) => <path key={i} d={`M${8 + i * 6.4} 72 q2 -${Math.round(4 + (h / 100) * 22)} 4 0`} stroke={h > 50 ? "#4a8a3a" : h > 20 ? "#8a9a4a" : "#8a7a5a"} strokeWidth={3} fill="none" />)}</svg>
      <Slider label="空气中二氧化硫浓度（示意）" value={so2} min={0} max={60} step={5} set={setSo2} /><div className="text-sm">苔藓长势：<b className="num">{h}</b>/100</div></div>
    <Pick q="苔藓可以作为监测空气污染的指示植物，原因是" options={{ thin: "叶只有一层细胞，二氧化硫等有毒气体容易从背腹两面侵入", root: "苔藓没有根", small: "苔藓长得矮小" }} answer="thin" done={ctx.done[2]} onMiss={ctx.miss}
      onRight={moss => ctx.complete(2, "苔藓对二氧化硫等有毒气体非常敏感，在污染严重的地方很难生存。", { moss })} />
  </div>;
}
export const plants = (seed: number): LessonConfig => ({
  phenomenon: { question: "海带、苔藓、蕨、松树和桃树，它们有什么不同？", cards: [
    { caption: "海带没有根，却能在海里长到好几米", art: <Art bg="#d8ecf2"><path d="M160 170 q-20 -60 0 -120 q20 -40 0 -40" stroke="#6b5a2a" strokeWidth={14} fill="none" /></Art> },
    { caption: "墙角阴湿处，一片毛茸茸的苔藓", art: <Art bg="#e9e4d6">{Array.from({ length: 24 }, (_, i) => <path key={i} d={`M${60 + i * 9} 140 q2 -20 4 0`} stroke="#4a8a3a" strokeWidth={4} fill="none" />)}</Art> },
  ] },
  guess: { question: "松树和桃树都用种子繁殖，它们最主要的区别是", options: ["桃树的种子外有果皮包被，松树没有", "松树没有根", "桃树没有输导组织"], right: 0, reveal: "裸子植物的种子是裸露的，被子植物的种子外有果皮包被形成果实。" },
  tasks: [["植物分类", "五大类群"], ["结构特征表", "比较五个类群"], ["指示植物", "苔藓与空气污染"]],
  blanks: [
    { text: ["没有根、茎、叶分化的是", "。"], options: ["藻类", "苔藓植物"] },
    { text: ["有茎和叶、没有真正的根的是", "植物。"], options: ["苔藓", "蕨类"] },
    { text: ["", "植物有了真正的根和输导组织。"], options: ["蕨类", "苔藓"] },
    { text: ["裸子植物和被子植物都用", "繁殖。"], options: ["种子", "孢子"] },
    { text: ["被子植物的种子外有", "包被。"], options: ["果皮", "种皮"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["植物分类", "特征表", "指示植物"]} render={i => i === 0
    ? <Sorter items={Object.fromEntries(plantSet(seed).map(p => [p, PLANTS[p][0]]))} cats={PLANT_GROUPS} answer={Object.fromEntries(plantSet(seed).map(p => [p, PLANTS[p][1]])) as Record<string, PlantGroup>} done={ctx.done[0]} onMiss={ctx.miss}
      onDone={groups => ctx.complete(0, "藻类、苔藓、蕨类用孢子繁殖；裸子植物和被子植物用种子繁殖。", { groups })} />
    : i === 1 ? <Matrix ctx={ctx} /> : <Moss ctx={ctx} />} />,
});

/* ---------------- 18.4 动物的主要类群 ---------------- */
function Fins({ ctx }: { ctx: LessonCtx }) {
  const [bound, setBound] = useState<Fin | null>(null), [tried, setTried] = useState<Fin[]>([]);
  return <div className="space-y-4"><div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <svg viewBox="0 0 240 120" className="w-full rounded-[12px] bg-[#d8ecf2]"><g transform={bound === "dorsal" ? "rotate(18 120 60)" : bound === "pectoral" ? "rotate(-6 120 60)" : ""} style={{ transition: "transform .4s" }}>
      <ellipse cx={120} cy={60} rx={60} ry={24} fill="#c9a24a" /><path d="M180 60 l30 -20 v40 z" fill={bound === "tail" ? "#888" : "#b8903a"} /><path d="M110 36 l20 -20 l10 22" fill={bound === "dorsal" ? "#888" : "#b8903a"} /><path d="M100 70 l-10 18 l20 -6" fill={bound === "pectoral" ? "#888" : "#b8903a"} /><circle cx={80} cy={54} r={4} fill="#222" /></g></svg>
    <div className="space-y-2"><div className="flex flex-wrap gap-2">{(Object.keys(FINS) as Fin[]).map(f => <button key={f} type="button" className="choice text-xs" aria-pressed={bound === f} onClick={() => { setBound(f); setTried(t => (t.includes(f) ? t : [...t, f])); }}>束缚{FINS[f][0]}</button>)}</div>
      <div className="min-h-12 rounded-[10px] bg-raised p-3 text-sm">{bound ? `束缚${FINS[bound][0]}后：${FIN_EFFECT[bound]}` : "选择一个鳍用纱布束缚，观察鱼的游动。"}</div></div></div>
    {tried.length === 3 ? <Sorter items={Object.fromEntries(Object.entries(FINS).map(([k, v]) => [k, v[0]]))} cats={FIN_USES} answer={Object.fromEntries(Object.entries(FINS).map(([k, v]) => [k, v[1]])) as Record<string, keyof typeof FIN_USES>} done={ctx.done[1]} onMiss={ctx.miss}
      onDone={fins => ctx.complete(1, "鱼靠尾部和躯干的摆动及鳍的协调作用游泳。", { fins })} /> : <Note>三个鳍都试过之后，再判断它们的作用。</Note>}</div>;
}
function Bird({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = birdTargets(seed), names = Object.fromEntries(Object.entries(BIRD_FEATURES).map(([k, v]) => [k, v.name])) as Record<BirdFeature, string>;
  const f = useFinder(ctx, 2, t, names, found => ctx.complete(2, "鸟的身体结构处处与飞行生活相适应。", { bird: Object.fromEntries(found.map(x => [x, x])) }));
  const P = (id: BirdFeature, el: React.ReactNode) => <g key={id} data-part={id} className="cursor-pointer [&:hover]:opacity-80" onClick={e => { e.stopPropagation(); f.click(id); }}>{el}</g>;
  return <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_260px]"><svg viewBox="0 0 320 180" className="w-full rounded-[12px] bg-[#eef3f6]" role="img" aria-label="家鸽结构示意图">
    {P("shape", <path d="M40 100 Q120 50 220 80 Q260 90 290 70 Q270 110 220 112 Q120 130 40 100Z" fill="#c8ccd4" stroke="#7d8a95" strokeWidth={2} />)}
    {P("wing", <path d="M130 84 Q170 10 250 20 Q200 60 170 90Z" fill="#a9b0bb" stroke="#7d8a95" strokeWidth={2} />)}
    {P("muscle", <ellipse cx={150} cy={104} rx={30} ry={12} fill="#c86a6a" />)}
    {P("bone", <g><rect x={190} y={96} width={60} height={9} rx={4.5} fill="#f6f0e0" stroke="#999" /><rect x={196} y={98} width={48} height={5} rx={2.5} fill="#fff" /></g>)}
    {P("sac", <>{[[110, 92], [178, 90]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={12} ry={7} fill="#cfe7f4" stroke="#6b97aa" />)}</>)}
    <circle cx={270} cy={74} r={3} fill="#222" /></svg>
    <div className="space-y-3">{f.want && <div className="rounded-[10px] bg-raised p-3"><div className="label">点出适于飞行的特征</div><div className="text-lg font-black">{names[f.want]}</div><div className="text-xs text-muted">{f.found.length}/{t.length}</div></div>}
      {f.info && <div className="rounded-[10px] border border-panel-border p-3 text-sm"><b>{BIRD_FEATURES[f.info].name}</b>：{BIRD_FEATURES[f.info].use}</div>}</div></div>;
}
export const animals = (seed: number): LessonConfig => ({
  phenomenon: { question: "鲸生活在海里，为什么不是鱼？鸟为什么能飞上天？", cards: [
    { caption: "鲸要浮出水面换气，还用乳汁喂养幼崽", art: <Art bg="#d8ecf2"><ellipse cx={160} cy={110} rx={100} ry={30} fill="#4a6a8a" /><path d="M150 76 q-6 -30 0 -40 M150 76 q6 -30 0 -40" stroke="#cfe7f4" strokeWidth={3} fill="none" /></Art> },
    { caption: "家鸽一天能飞上千千米", art: <Art bg="#eef3f6"><path d="M80 100 Q160 40 240 90 Q160 130 80 100Z" fill="#c8ccd4" /><path d="M140 84 Q180 20 250 30 Q200 70 170 90Z" fill="#a9b0bb" /></Art> },
  ] },
  guess: { question: "鲸属于", options: ["鱼类，因为生活在水中", "哺乳动物，因为用肺呼吸、胎生哺乳", "两栖动物"], right: 1, reveal: "鲸用肺呼吸、胎生哺乳，属于哺乳动物。分类看身体结构和生理特征，不看生活环境。" },
  tasks: [["动物分类", "无脊椎动物与五类脊椎动物"], ["鱼鳍的作用", "束缚实验"], ["鸟适于飞行的特征", "在示意图上点选"]],
  blanks: [
    { text: ["脊椎动物体内有由脊椎骨组成的", "。"], options: ["脊柱", "外骨骼"] },
    { text: ["鱼用", "呼吸。"], options: ["鳃", "肺"] },
    { text: ["鱼前进的主要动力来自尾部和", "的摆动。"], options: ["尾鳍", "背鳍"] },
    { text: ["鸟的", "发达，能牵动两翼飞行。"], options: ["胸肌", "腿部肌肉"] },
    { text: ["鸟有", "辅助肺呼吸，进行双重呼吸。"], options: ["气囊", "鳃"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["动物分类", "鱼鳍实验", "鸟的飞行"]} render={i => i === 0
    ? <Sorter items={Object.fromEntries(animalSet(seed).map(a => [a, ANIMALS[a][0]]))} cats={ANIMAL_GROUPS} answer={Object.fromEntries(animalSet(seed).map(a => [a, ANIMALS[a][1]])) as Record<string, keyof typeof ANIMAL_GROUPS>} done={ctx.done[0]} onMiss={ctx.miss}
      onDone={groups => ctx.complete(0, "大鲵是两栖类，鲸和蝙蝠是哺乳类，企鹅是鸟类：分类依据身体结构，而不是生活环境或名字。", { groups })} />
    : i === 1 ? <Fins ctx={ctx} /> : <Bird ctx={ctx} seed={seed} />} />,
});
