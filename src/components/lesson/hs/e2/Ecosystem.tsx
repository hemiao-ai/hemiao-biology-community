"use client";
/** 选择性必修 2 第 3 章：生态系统及其稳定性 */
import { useState } from "react";
import { MultiPick, Note, NumAnswer, Pick, Sequencer, TaskTabs } from "@/components/bio/kit";
import {
  applyOf, APPLY_CASES, chainsOf, CYCLE_ARROWS, CYCLE_ROLES, cycleRoles, effTask, enrichTask, FEEDBACK_ITEMS, FEEDBACK_KINDS, FLOW_ANSWER, FLOW_FACTS, INFO_ITEMS, INFO_KINDS,
  INFO_ROLES, intakeTask, LETTERS, LEVEL_NAMES, levelsOf, needTask, ORGS, ROLE_CASES, ROLE_ITEMS, ROLE_KINDS, stableOf, STABLE_PAIRS, TANK, TANK_ANSWER, webOf, WEBS,
  type CycleRole, type Web,
} from "@/lib/hs/e2/data";
import { Art } from "../../LabKit";
import { Sorter, type LessonConfig, type LessonCtx } from "../../LessonShell";
import { Brief, TableSorter, Two } from "../kit";

/** 两点之间的箭头：两端各缩进 pad，再向左侧平移 side（双向箭头不重叠），坐标取整 */
function Arrow({ from, to, pad, side = 0, id }: { from: [number, number]; to: [number, number]; pad: number; side?: number; id: string }) {
  const dx = to[0] - from[0], dy = to[1] - from[1], len = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / len, uy = dy / len, ox = -uy * side, oy = ux * side;
  return <line x1={Math.round(from[0] + ux * pad + ox)} y1={Math.round(from[1] + uy * pad + oy)} x2={Math.round(to[0] - ux * pad + ox)} y2={Math.round(to[1] - uy * pad + oy)} stroke="#5a6a5a" strokeWidth={2} markerEnd={`url(#${id})`} />;
}
const Marker = ({ id }: { id: string }) => <defs><marker id={id} viewBox="0 0 10 10" refX={9} refY={5} markerWidth={6} markerHeight={6} orient="auto"><path d="M0 0 L10 5 L0 10z" fill="#5a6a5a" /></marker></defs>;

/* ---------------- 3.1 生态系统的结构 ---------------- */
function WebArt({ web }: { web: Web }) {
  return <svg viewBox="0 0 320 220" className="w-full"><rect width={320} height={220} rx={10} fill="var(--canvas)" /><Marker id="e2-web-arrow" />
    {Object.keys(web.eats).flatMap(eater => web.eats[eater].map(prey => <Arrow key={`${prey}-${eater}`} from={web.pos[prey]} to={web.pos[eater]} pad={16} id="e2-web-arrow" />))}
    {Object.entries(web.names).map(([id, name]) => { const [x, y] = web.pos[id]; return <g key={id}><rect x={x - 28} y={y - 11} width={56} height={22} rx={11} fill={web.eats[id].length ? "#f4ecd8" : "#d8ecc8"} stroke="#7a8a6a" />
      <text x={x} y={y + 4} fontSize={11} textAnchor="middle" fontWeight={700}>{name}</text></g>; })}</svg>;
}
export const e2structure = (seed: number): LessonConfig => {
  const web = WEBS[webOf(seed)], chains = chainsOf(web), focus = web.names[web.focus], levels = levelsOf(web, web.focus) as (keyof typeof LEVEL_NAMES)[];
  return {
    phenomenon: { question: "一片草原上，草、兔、狐、鹰和看不见的微生物，是怎样联系成一个整体的？", cards: [
      { caption: "草原上的取食关系", art: <Art bg="#eef4dc"><rect x={0} y={140} width={320} height={40} fill="#9ac060" /><ellipse cx={110} cy={125} rx={24} ry={14} fill="#b8a080" /><path d="M220 50 l30 -10 l30 10 l-30 6z" fill="#6a4a3a" /></Art> },
      { caption: "落叶下的分解者", art: <Art bg="#e8e0d0">{[[80, 90], [160, 110], [240, 80]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={34} ry={14} fill="#b08040" />)}<path d="M100 150 q20 -10 40 0 q20 10 40 0" stroke="#c0706a" strokeWidth={6} fill="none" /></Art> },
    ] },
    guess: { question: "如果生态系统中没有分解者，会怎样？", options: ["动植物遗体和排遗物会堆积如山，物质无法回到非生物环境", "没有任何影响", "生产者会长得更好"], right: 0, reveal: "分解者把动植物遗体和动物的排遗物分解成无机物，是生态系统中不可缺少的成分。" },
    tasks: [["组成成分", "归类"], ["食物网", "数食物链"], ["营养级", `${focus}处于哪几级`]],
    blanks: [
      { text: ["生态系统的基石是", "。"], options: ["生产者", "消费者"] },
      { text: ["能把动植物遗体中的有机物分解成无机物的是", "。"], options: ["分解者", "消费者"] },
      { text: ["生产者和消费者之间由于食物关系形成的联系叫", "。"], options: ["食物链", "食物网"] },
      { text: ["食物链上的每一个环节叫一个", "。"], options: ["营养级", "种群"] },
      { text: ["许多食物链彼此相互交错连接成的复杂营养关系叫", "。"], options: ["食物网", "生物群落"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["组成成分", "食物链", "营养级"]} render={i => i === 0
      ? <TableSorter table={ROLE_ITEMS} cats={ROLE_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={roles => ctx.complete(0, "硝化细菌通过化能合成作用制造有机物，是生产者；菟丝子营寄生生活，是消费者；秃鹫和蚯蚓以遗体为食，是分解者。", { roles })} />
      : <Two left={<><WebArt web={web} /><Note>箭头由被捕食者指向捕食者（示意食物网）。</Note></>}
        right={i === 1 ? <NumAnswer label="这个食物网中共有几条食物链？" unit="条" answer={chains.length} done={ctx.done[1]} onMiss={ctx.miss} hint="每条食物链都从生产者开始，到没有天敌的最高营养级结束，不要中途截断。"
          onRight={n => ctx.complete(1, chains.map(c => c.map(id => web.names[id]).join("→")).join("；"), { chains: n })} />
          : <MultiPick q={`${focus}在这个食物网中处于哪几个营养级？`} options={LEVEL_NAMES} answer={levels} done={ctx.done[2]} onMiss={ctx.miss}
            onRight={v => ctx.complete(2, "生产者是第一营养级；同一种消费者在不同食物链中可能处于不同的营养级。", { levels: v })} />} />} />,
  };
};

/* ---------------- 3.2 生态系统的能量流动 ---------------- */
function Intake({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = intakeTask(seed), [assim, setAssim] = useState<number | null>(null);
  return <Two left={<Brief>某种植食性动物在一年内：摄入的能量 <b>{t.intake}</b> kJ，粪便中的能量 <b>{t.feces}</b> kJ，呼吸作用散失的能量 <b>{t.resp}</b> kJ（示意数据）。</Brief>}
    right={assim === null ? <NumAnswer label="它的同化量是多少？" unit="kJ" answer={t.assim} done={false} onMiss={ctx.miss} hint="粪便中的能量没有被同化，属于上一营养级同化的能量。" onRight={setAssim} />
      : <NumAnswer label="其中用于自身生长、发育和繁殖的能量是多少？" unit="kJ" answer={t.growth} done={ctx.done[0]} onMiss={ctx.miss} hint="同化量 = 呼吸作用散失 + 用于生长、发育和繁殖。"
        onRight={growth => ctx.complete(0, "用于生长、发育和繁殖的能量，一部分流入下一营养级，一部分以遗体残骸形式被分解者利用，还有一部分未被利用。", { assim, growth })} />} />;
}
export const e2energy = (seed: number): LessonConfig => {
  const e = effTask(seed), n = needTask(seed);
  return {
    phenomenon: { question: "“一山不容二虎”：为什么一片森林里老虎的数量总是很少？", cards: [
      { caption: "能量金字塔", art: <Art bg="#f4f0e0">{[0, 1, 2, 3].map(k => <rect key={k} x={60 + k * 30} y={140 - k * 34} width={200 - k * 60} height={30} fill={["#6aa04a", "#c9a24a", "#d08050", "#a05040"][k]} />)}</Art> },
      { caption: "老虎处在食物链的顶端", art: <Art bg="#f6ecd8"><ellipse cx={160} cy={100} rx={70} ry={30} fill="#e09030" />{[120, 150, 180, 210].map(x => <path key={x} d={`M${x} 75 l6 24`} stroke="#3a2a1a" strokeWidth={5} />)}</Art> },
    ] },
    guess: { question: "能量沿食物链流动时", options: ["逐级递减，大部分在各营养级散失", "逐级增加", "全部传给下一营养级"], right: 0, reveal: "各营养级同化的能量大部分通过呼吸作用以热能散失，相邻营养级间的传递效率大约为 10%～20%。" },
    tasks: [["能量去向", "同化量的计算"], ["传递效率", "相邻两营养级"], ["至少与至多", "消耗多少生产者"]],
    blanks: [
      { text: ["流经生态系统的总能量是", "。"], options: ["生产者固定的太阳能", "照射到地面的太阳能"] },
      { text: ["摄入量减去粪便量等于", "。"], options: ["同化量", "净生产量"] },
      { text: ["能量流动的特点之一是", "，不能逆转。"], options: ["单向流动", "循环流动"] },
      { text: ["能量流动的另一个特点是", "。"], options: ["逐级递减", "逐级增加"] },
      { text: ["相邻两个营养级间的能量传递效率大约是", "。"], options: ["10%～20%", "50%～60%"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["能量去向", "传递效率", "至少与至多"]} render={i => i === 0 ? <Intake ctx={ctx} seed={seed} />
      : i === 1 ? <Two left={<svg viewBox="0 0 240 120" className="w-full"><rect x={20} y={70} width={200} height={36} fill="#6aa04a" /><text x={120} y={93} fontSize={12} textAnchor="middle" fill="#fff">第一营养级同化 {e.from} kJ</text>
          <rect x={70} y={26} width={100} height={36} fill="#c9a24a" /><text x={120} y={49} fontSize={12} textAnchor="middle">第二营养级同化 {e.to} kJ</text></svg>}
        right={<NumAnswer label="这两个营养级之间的能量传递效率是百分之几？（示意数据）" unit="%" answer={e.eff} done={ctx.done[1]} onMiss={ctx.miss} hint="传递效率 = 下一营养级同化量 ÷ 上一营养级同化量 × 100%。"
          onRight={eff => ctx.complete(1, "传递效率是相邻两个营养级之间同化量的比值，不是两个个体之间的比值。", { eff })} />} />
      : <Two left={<Brief>在一条有 {n.links + 1} 个营养级的食物链中，最高营养级的生物增重 <b>{n.x}</b> kg（按同化有机物计算）。</Brief>}
        right={<NumAnswer label={`${n.least ? "至少" : "至多"}需要消耗生产者多少千克？`} unit="kg" answer={n.need} done={ctx.done[2]} onMiss={ctx.miss}
          hint={n.least ? "求“至少”要按最高传递效率 20% 计算。" : "求“至多”要按最低传递效率 10% 计算。"}
          onRight={need => ctx.complete(2, `${n.x} ÷ ${n.least ? "20%" : "10%"}^${n.links} = ${n.need} kg。食物链越长，最高营养级获得的能量越少。`, { need })} />} />} />,
  };
};

/* ---------------- 3.3 生态系统的物质循环 ---------------- */
const SPOT: [number, number][] = [[70, 40], [250, 40], [70, 150], [250, 150]];
function CycleArt({ seed }: { seed: number }) {
  const roles = cycleRoles(seed), at = (r: CycleRole) => SPOT[LETTERS.findIndex(l => roles[l] === r)];
  return <svg viewBox="0 0 320 190" className="w-full"><rect width={320} height={190} rx={10} fill="var(--canvas)" /><Marker id="e2-cycle-arrow" />
    {CYCLE_ARROWS.map(([a, b]) => <Arrow key={a + b} from={at(a)} to={at(b)} pad={26} side={5} id="e2-cycle-arrow" />)}
    {LETTERS.map((l, k) => <g key={l}><circle cx={SPOT[k][0]} cy={SPOT[k][1]} r={20} fill="#e4eef0" stroke="#4a6a7a" strokeWidth={2} /><text x={SPOT[k][0]} y={SPOT[k][1] + 6} fontSize={16} fontWeight={800} textAnchor="middle">{l}</text></g>)}</svg>;
}
export const e2cycle = (seed: number): LessonConfig => {
  const en = enrichTask(seed), roles = cycleRoles(seed);
  return {
    phenomenon: { question: "组成生物体的碳、氮等元素从哪里来，最终又到哪里去？为什么远离农田的南极企鹅体内也能检出农药 DDT？", cards: [
      { caption: "碳在大气与生物之间循环", art: <Art bg="#e8f0f4"><circle cx={80} cy={60} r={30} fill="#f0d060" /><path d="M200 150 v-60 M200 90 l-30 -20 M200 90 l30 -20" stroke="#4a8a3a" strokeWidth={8} fill="none" /><path d="M120 60 q40 -30 70 0" stroke="#888" strokeWidth={3} fill="none" strokeDasharray="5 4" /></Art> },
      { caption: "南极的企鹅", art: <Art bg="#eaf2f8"><ellipse cx={160} cy={110} rx={34} ry={50} fill="#222" /><ellipse cx={160} cy={118} rx={22} ry={38} fill="#fff" /><path d="M156 72 l8 0 l-4 8z" fill="#f0a030" /></Art> },
    ] },
    guess: { question: "物质循环中的“物质”指的是", options: ["组成生物体的 C、H、O、N、P、S 等元素", "各种有机物", "生物体本身"], right: 0, reveal: "物质循环指组成生物体的各种元素在非生物环境与生物群落之间往复循环，具有全球性。" },
    tasks: [["碳循环", "识别 A~D"], ["生物富集", "排出食物链"], ["两者的关系", "能量流动与物质循环"]],
    blanks: [
      { text: ["碳在非生物环境与生物群落之间主要以", "的形式循环。"], options: ["CO₂", "碳酸盐"] },
      { text: ["碳在生物群落内部以", "的形式传递。"], options: ["含碳有机物", "CO₂"] },
      { text: ["物质循环具有", "。"], options: ["全球性", "单向性"] },
      { text: ["有害物质在食物链中沿营养级逐级积累的现象叫", "。"], options: ["生物富集", "物质循环"] },
      { text: ["物质是能量流动的", "，能量是物质循环的动力。"], options: ["载体", "动力"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["碳循环", "生物富集", "两者的关系"]} render={i => i === 0
      ? <Two left={<><CycleArt seed={seed} /><Note>碳循环示意图（略去化石燃料燃烧）。</Note></>}
        right={<><Brief>先找有双向箭头的一对，再看其余箭头都指向谁。</Brief>
          <Sorter items={Object.fromEntries(LETTERS.map(l => [l, l]))} cats={CYCLE_ROLES} answer={roles} done={ctx.done[0]} onMiss={ctx.miss}
            onDone={r => ctx.complete(0, "生产者与大气 CO₂ 库之间是双向箭头；生产者、消费者、分解者都有箭头指向大气 CO₂ 库；消费者和生产者都指向分解者。", { roles: r })} /></>} />
      : i === 1 ? <div className="space-y-3"><Brief>某湖泊的一条食物链中，甲、乙、丙、丁四种生物体内某种难降解有害物质的浓度（示意，ppm）：{(Object.keys(ORGS) as (keyof typeof ORGS)[]).map(o => <span key={o} className="mr-2"><b>{ORGS[o]}</b> {en.conc[o]}</span>)}</Brief>
        <Note>按食物链的方向，从生产者开始依次点。</Note>
        <Sequencer cards={Object.fromEntries((Object.keys(ORGS) as (keyof typeof ORGS)[]).map(o => [o, `${ORGS[o]}（${en.conc[o]} ppm）`]))} answer={en.chain} seed={seed} done={ctx.done[1]} onMiss={ctx.miss}
          onDone={chain => ctx.complete(1, "难降解的有害物质不易排出，沿食物链逐级积累，营养级越高浓度越高；它也能随大气、水和生物迁移扩散到全球。", { chain })} /></div>
      : <MultiPick q="关于能量流动与物质循环，下列说法正确的是（选出全部）" options={FLOW_FACTS} answer={[...FLOW_ANSWER]} done={ctx.done[2]} onMiss={ctx.miss}
        onRight={relation => ctx.complete(2, "能量流动单向、逐级递减；物质循环往复、具有全球性；两者同时进行、相互依存、不可分割。", { relation })} />} />,
  };
};

/* ---------------- 3.4 生态系统的信息传递 ---------------- */
export const e2signal = (seed: number): LessonConfig => {
  const a = applyOf(seed);
  return {
    phenomenon: { question: "夏夜萤火虫一闪一闪，蜜蜂找到花蜜后会在蜂巢上“跳舞”。生物之间是怎样“交流”的？", cards: [
      { caption: "夏夜的萤火虫", art: <Art bg="#1c2a3a">{[[60, 60], [140, 100], [220, 50], [270, 120]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={7} fill="#e8f080" />)}</Art> },
      { caption: "蜜蜂的摆尾舞", art: <Art bg="#f6eccc"><ellipse cx={160} cy={90} rx={26} ry={14} fill="#e0b030" />{[150, 162, 174].map(x => <rect key={x} x={x} y={77} width={5} height={26} fill="#3a2a1a" />)}<path d="M100 90 q60 -70 120 0 q-60 70 -120 0" stroke="#8a6a2a" strokeWidth={2} fill="none" strokeDasharray="5 4" /></Art> },
    ] },
    guess: { question: "蝙蝠在黑暗中飞行和捕食，依靠的是", options: ["回声定位（物理信息）", "气味（化学信息）", "视觉"], right: 0, reveal: "蝙蝠发出超声波并接收回声来定位，属于物理信息。" },
    tasks: [["信息的种类", "物理、化学、行为"], ["信息的作用", "三种作用"], ["应用", "判断信息类型"]],
    blanks: [
      { text: ["光、声、温度、磁场等属于", "信息。"], options: ["物理", "行为"] },
      { text: ["生物碱、信息素等属于", "信息。"], options: ["化学", "物理"] },
      { text: ["动物的特殊行为在同种或异种生物间传递的是", "信息。"], options: ["行为", "化学"] },
      { text: ["生物种群的繁衍离不开信息传递，所以信息传递有利于", "。"], options: ["种群的繁衍", "能量的循环"] },
      { text: ["信息还能调节生物的", "，维持生态系统的平衡与稳定。"], options: ["种间关系", "基因突变"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["种类", "作用", "应用"]} render={i => i === 0
      ? <TableSorter table={INFO_ITEMS} cats={INFO_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={kinds => ctx.complete(0, "判断看信息的载体：光、声、温度等是物理信息；化学物质是化学信息；特殊动作是行为信息。", { kinds })} />
      : i === 1 ? <TableSorter table={ROLE_CASES} cats={INFO_ROLES} done={ctx.done[1]} onMiss={ctx.miss} onDone={roles => ctx.complete(1, "生命活动的正常进行、种群的繁衍、种间关系的调节都离不开信息的作用。", { roles })} />
      : <Pick q={`在农业生产中，“${APPLY_CASES[a][0]}”利用的是哪种信息？`} options={INFO_KINDS} answer={APPLY_CASES[a][1]} done={ctx.done[2]} onMiss={ctx.miss}
        onRight={apply => ctx.complete(2, "利用信息传递提高农产品产量、控制有害动物，属于生物防治，不污染环境。", { apply })} />} />,
  };
};

/* ---------------- 3.5 生态系统的稳定性 ---------------- */
export const e2stable = (seed: number): LessonConfig => {
  const p = STABLE_PAIRS[stableOf(seed)];
  return {
    phenomenon: { question: "一片森林遭到轻微的虫害后很快恢复原样，可一片农田一旦停止管理，很快就长满杂草。生态系统靠什么保持稳定？", cards: [
      { caption: "热带雨林", art: <Art bg="#dcecd8">{[40, 100, 160, 220, 280].map((x, k) => <circle key={x} cx={x} cy={60 + (k % 2) * 30} r={36} fill={["#2a6a3a", "#3a8a4a", "#4a7a2a"][k % 3]} />)}</Art> },
      { caption: "北极苔原", art: <Art bg="#eef2f4"><rect x={0} y={130} width={320} height={50} fill="#a8b090" />{[60, 140, 220].map(x => <ellipse key={x} cx={x} cy={130} rx={20} ry={6} fill="#7a8a5a" />)}</Art> },
    ] },
    guess: { question: "生态系统具有自我调节能力，其基础是", options: ["负反馈调节", "正反馈调节", "人类的管理"], right: 0, reveal: "负反馈调节使生态系统偏离后又回到原来的状态，是自我调节能力的基础。" },
    tasks: [["反馈调节", "正与负"], ["比较稳定性", "抵抗力与恢复力"], ["生态缸", "设计要求"]],
    blanks: [
      { text: ["生态系统维持或恢复平衡的能力源于其", "。"], options: ["自我调节能力", "无限的资源"] },
      { text: ["生态系统自我调节能力的基础是", "调节。"], options: ["负反馈", "正反馈"] },
      { text: ["抵抗外界干扰并使自身结构与功能保持原状的能力，叫", "稳定性。"], options: ["抵抗力", "恢复力"] },
      { text: ["受到破坏后恢复到原状的能力，叫", "稳定性。"], options: ["恢复力", "抵抗力"] },
      { text: ["一般来说，营养结构越", "，抵抗力稳定性越高。"], options: ["复杂", "简单"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["反馈调节", "比较稳定性", "生态缸"]} render={i => i === 0
      ? <TableSorter table={FEEDBACK_ITEMS} cats={FEEDBACK_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={feedback => ctx.complete(0, "负反馈使变化减弱、趋于稳定；正反馈使变化加剧，常使生态系统远离平衡。", { feedback })} />
      : i === 1 ? <Pick q={`比较“${p.a}”和“${p.b}”，${p.attr}较高的是`} options={{ a: p.a, b: p.b }} answer={p.answer} done={ctx.done[1]} onMiss={ctx.miss}
        onRight={stable => ctx.complete(1, `${p.why}北极苔原等环境恶劣的生态系统，抵抗力稳定性和恢复力稳定性都较低。`, { stable })} />
      : <MultiPick q="设计制作生态缸时，下列做法正确的是（选出全部）" options={TANK} answer={[...TANK_ANSWER]} done={ctx.done[2]} onMiss={ctx.miss}
        onRight={tank => ctx.complete(2, "生态缸是一个小型的人工生态系统，能量要靠外界的光照输入，物质在缸内循环。", { tank })} />} />,
  };
};
