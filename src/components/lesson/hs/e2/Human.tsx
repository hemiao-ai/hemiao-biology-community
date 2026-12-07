"use client";
/** 选择性必修 2 第 4 章：人与环境 */
import { MultiPick, Note, NumAnswer, Pick, TaskTabs } from "@/components/bio/kit";
import {
  DIVERSITY_LEVELS, footprintTask, grazeTask, LEVEL_CASES, levelCaseOf, PRINCIPLE_ITEMS, PRINCIPLES, PROBLEM_ITEMS, PROBLEMS, PROTECT_ITEMS, PROTECT_KINDS, REDUCE,
  REDUCE_ANSWER, VALUE_ITEMS, VALUE_KINDS,
} from "@/lib/hs/e2/data";
import { Art } from "../../LabKit";
import type { LessonConfig } from "../../LessonShell";
import { Brief, TableSorter, Two } from "../kit";

/* ---------------- 4.1 人类活动对生态环境的影响 ---------------- */
export const e2footprint = (seed: number): LessonConfig => {
  const f = footprintTask(seed), h = (v: number) => Math.round(v * 30);
  return {
    phenomenon: { question: "一个人的衣食住行要占用多少土地和水域？地球能承受得了吗？", cards: [
      { caption: "人在地球上留下的“足迹”", art: <Art bg="#e6f0e8"><circle cx={160} cy={90} r={70} fill="#5a9ad0" /><path d="M120 70 q20 -20 40 0 q10 30 -10 40 q-30 10 -30 -40z M175 100 q20 -10 30 10 q-10 20 -30 10z" fill="#6aa04a" /></Art> },
      { caption: "汽车尾气与工厂废气", art: <Art bg="#ecece6"><rect x={60} y={80} width={60} height={80} fill="#8a8a8a" /><rect x={80} y={40} width={16} height={40} fill="#6a6a6a" />{[[96, 30], [116, 18], [140, 10]].map(([x, y]) => <circle key={x} cx={x} cy={y} r={12} fill="#aaa" opacity={0.7} />)}<rect x={180} y={120} width={90} height={34} rx={10} fill="#d05a40" /></Art> },
    ] },
    guess: { question: "生态足迹越大，说明", options: ["人类所需的资源越多，对生态和环境的影响越大", "人类留下的脚印越多", "地球的承载力越大"], right: 0, reveal: "生态足迹是维持某一人口单位生存所需的生产资源和吸纳废物的土地及水域面积。" },
    tasks: [["生态足迹", "算生态赤字"], ["环境问题", "找成因"], ["绿色生活", "减小生态足迹"]],
    blanks: [
      { text: ["维持某一人口单位生存所需的生产资源和吸纳废物的土地及水域面积叫", "。"], options: ["生态足迹", "生态承载力"] },
      { text: ["生态足迹大于生态承载力时，出现", "。"], options: ["生态赤字", "生态盈余"] },
      { text: ["全球气候变暖主要与大量燃烧", "有关。"], options: ["化石燃料", "氟氯烃"] },
      { text: ["臭氧层破坏主要与", "的使用有关。"], options: ["氟氯烃", "SO₂"] },
      { text: ["含 N、P 的污水大量排入湖泊会造成水体", "。"], options: ["富营养化", "酸化"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["生态足迹", "环境问题", "绿色生活"]} render={i => i === 0
      ? <Two left={<><svg viewBox="0 0 240 150" className="w-full"><rect width={240} height={150} fill="var(--canvas)" /><line x1={20} x2={220} y1={130} y2={130} stroke="#888" />
          <rect x={50} y={130 - h(f.foot)} width={50} height={h(f.foot)} fill="#d08050" /><text x={75} y={124 - h(f.foot)} fontSize={11} textAnchor="middle">{f.foot}</text><text x={75} y={145} fontSize={10} textAnchor="middle">人均生态足迹</text>
          <rect x={140} y={130 - h(f.cap)} width={50} height={h(f.cap)} fill="#6aa04a" /><text x={165} y={124 - h(f.cap)} fontSize={11} textAnchor="middle">{f.cap}</text><text x={165} y={145} fontSize={10} textAnchor="middle">人均生态承载力</text></svg>
        <Note>单位：hm²（全球公顷），示意数据。</Note></>}
        right={<NumAnswer label="该地区人均生态赤字是多少？" unit="hm²" answer={f.deficit} done={ctx.done[0]} onMiss={ctx.miss} hint="生态赤字 = 生态足迹 − 生态承载力，可以是小数。"
          onRight={deficit => ctx.complete(0, "出现生态赤字说明人类对资源的需求超出了当地生态系统的供给能力，只能靠进口或透支未来来弥补。", { deficit })} />} />
      : i === 1 ? <TableSorter table={PROBLEM_ITEMS} cats={PROBLEMS} done={ctx.done[1]} onMiss={ctx.miss} onDone={problems => ctx.complete(1, "全球性生态环境问题还有水资源短缺、土地荒漠化、生物多样性丧失等。", { problems })} />
      : <MultiPick q="下列做法中，能减小生态足迹的是（选出全部）" options={REDUCE} answer={[...REDUCE_ANSWER]} done={ctx.done[2]} onMiss={ctx.miss}
        onRight={reduce => ctx.complete(2, "能量逐级递减，多吃植物性食物所需的耕地更少；少开车既减少能源消耗，也减少吸纳 CO₂ 所需的林地。", { reduce })} />} />,
  };
};

/* ---------------- 4.2 生物多样性及其保护 ---------------- */
export const e2diversity = (seed: number): LessonConfig => {
  const c = levelCaseOf(seed);
  return {
    phenomenon: { question: "大熊猫、朱鹮、长江江豚……为什么要花这么大的力气保护它们？保护生物多样性有哪些办法？", cards: [
      { caption: "竹林中的大熊猫", art: <Art bg="#e6f0dc">{[40, 80, 250, 290].map(x => <rect key={x} x={x} y={10} width={8} height={170} fill="#6a9a3a" />)}<circle cx={160} cy={110} r={40} fill="#fff" stroke="#333" strokeWidth={2} /><circle cx={145} cy={100} r={9} fill="#222" /><circle cx={175} cy={100} r={9} fill="#222" /></Art> },
      { caption: "种子库里保存的种子", art: <Art bg="#f2ece0">{Array.from({ length: 12 }, (_, i) => <rect key={i} x={36 + (i % 6) * 44} y={40 + Math.floor(i / 6) * 60} width={32} height={44} rx={6} fill="#d8c8a0" stroke="#8a7a5a" />)}</Art> },
    ] },
    guess: { question: "对生物多样性最有效的保护是", options: ["就地保护，如建立自然保护区", "把所有濒危动物都送进动物园", "只建立种子库"], right: 0, reveal: "就地保护保护了生物和它们的栖息地，是最有效的保护。" },
    tasks: [["价值", "直接、间接、潜在"], ["保护措施", "归类"], ["层次", "判断多样性的层次"]],
    blanks: [
      { text: ["生物多样性包括", "、物种多样性和生态系统多样性。"], options: ["遗传多样性", "个体多样性"] },
      { text: ["生物多样性在调节生态系统功能方面的价值是", "。"], options: ["间接价值", "直接价值"] },
      { text: ["生物多样性丧失的主要原因之一是", "丧失和碎片化。"], options: ["栖息地", "基因"] },
      { text: ["建立自然保护区属于", "。"], options: ["就地保护", "易地保护"] },
      { text: ["建立动物园、植物园、濒危动物繁育中心属于", "。"], options: ["易地保护", "就地保护"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["价值", "保护措施", "层次"]} render={i => i === 0
      ? <TableSorter table={VALUE_ITEMS} cats={VALUE_KINDS} done={ctx.done[0]} onMiss={ctx.miss} onDone={values => ctx.complete(0, "间接价值主要体现在调节生态系统的功能等方面，明显大于直接价值。", { values })} />
      : i === 1 ? <TableSorter table={PROTECT_ITEMS} cats={PROTECT_KINDS} done={ctx.done[1]} onMiss={ctx.miss} onDone={protect => ctx.complete(1, "保护生物多样性要协调好人与自然的关系，合理利用就是最好的保护，不是禁止开发利用。", { protect })} />
      : <Pick q={`“${LEVEL_CASES[c][0]}”体现的是生物多样性中的`} options={DIVERSITY_LEVELS} answer={LEVEL_CASES[c][1]} done={ctx.done[2]} onMiss={ctx.miss}
        onRight={level => ctx.complete(2, "同一物种内的品种差异是遗传多样性；种类多少是物种多样性；生态系统类型多少是生态系统多样性。", { level })} />} />,
  };
};

/* ---------------- 4.3 生态工程 ---------------- */
export const e2project = (seed: number): LessonConfig => {
  const g = grazeTask(seed);
  return {
    phenomenon: { question: "桑基鱼塘里，桑叶养蚕、蚕沙喂鱼、塘泥肥桑，几乎没有废弃物。这样的设计遵循了什么原理？", cards: [
      { caption: "桑基鱼塘", art: <Art bg="#e6f0e8"><rect x={90} y={70} width={140} height={70} rx={20} fill="#6a9ad0" />{[50, 270].map(x => <circle key={x} cx={x} cy={70} r={26} fill="#4a8a3a" />)}</Art> },
      { caption: "干旱地区种植沙棘固沙", art: <Art bg="#f2e8c8"><path d="M0 150 q80 -40 160 0 q80 40 160 0 v30 h-320z" fill="#e0c080" />{[80, 160, 240].map(x => <g key={x}><rect x={x - 3} y={110} width={6} height={30} fill="#8a6a3a" /><circle cx={x} cy={104} r={16} fill="#7a9a4a" /></g>)}</Art> },
    ] },
    guess: { question: "在西北干旱地区搞绿化，应优先选择", options: ["耐旱的灌木和草", "需水多的高大乔木", "热带植物"], right: 0, reveal: "生物要与环境相适应，并考虑环境容纳量，这是生态工程的协调原理。" },
    tasks: [["基本原理", "归类实例"], ["合理载畜量", "协调原理的计算"], ["生态工程", "特点"]],
    blanks: [
      { text: ["由生物组分产生的自组织、自我调节、自我更新和维持，体现了", "原理。"], options: ["自生", "整体"] },
      { text: ["前一环节的废物成为后一环节的原料，体现了", "原理。"], options: ["循环", "协调"] },
      { text: ["生物与环境、生物与生物的协调与适应，体现了", "原理。"], options: ["协调", "循环"] },
      { text: ["既考虑自然生态系统规律，又考虑经济和社会等系统的影响，体现了", "原理。"], options: ["整体", "自生"] },
      { text: ["生态工程是一类少消耗、多效益、", "的工程体系。"], options: ["可持续", "高投入"] },
    ],
    scene: ctx => <TaskTabs ctx={ctx} labels={["基本原理", "合理载畜量", "特点"]} render={i => i === 0
      ? <TableSorter table={PRINCIPLE_ITEMS} cats={PRINCIPLES} done={ctx.done[0]} onMiss={ctx.miss} onDone={principles => ctx.complete(0, "一项生态工程往往同时体现多个原理，要抓住实例最突出的特点来判断。", { principles })} />
      : i === 1 ? <Two left={<Brief>某草场每年产草约 <b>{g.grass}</b> kg，为防止草场退化，每年最多只能利用其中的一半。每只羊每年约吃草 <b>{g.eat}</b> kg（示意数据）。</Brief>}
        right={<NumAnswer label="这片草场最多能放养多少只羊？" unit="只" answer={g.sheep} done={ctx.done[1]} onMiss={ctx.miss} hint="先算每年可利用的牧草，再除以每只羊的食草量。"
          onRight={sheep => ctx.complete(1, "放牧量超过草场的环境容纳量，就会造成草场退化、沙化，这违背了协调原理。", { sheep })} />} />
      : <Pick q="与传统的工程相比，生态工程的特点是" options={{ sustain: "少消耗、多效益、可持续", high: "高投入、高产出、高消耗", fast: "只追求短期经济效益" }} answer="sustain" done={ctx.done[2]} onMiss={ctx.miss}
        onRight={feature => ctx.complete(2, "生态工程以生态系统的自组织、自我调节功能为基础，着眼于整体的生态、经济和社会效益。", { feature })} />} />,
  };
};
