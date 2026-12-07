/** 人教版高中生物学选择性必修 2 的 14 个知识点：答案、结论与种子规则，只按种子与操作记录判定 */
import { answers, num, quiz, sameList, sameMap, sameSet, type LessonSpec } from "../../spec";
import {
  ADAPT_ITEMS, ageOf, applyOf, APPLY_CASES, chainsOf, climateTask, cycleRoles, effTask, enrichTask, FACTOR_ITEMS, FEEDBACK_ITEMS, FLOW_ANSWER, footprintTask, grazeTask,
  INFO_ITEMS, intakeTask, jTask, kOf, LEVEL_CASES, levelCaseOf, levelsOf, markTask, needTask, nicheAnswer, predatorLabel, PRIMARY_ORDER, PRINCIPLE_ITEMS, PROBLEM_ITEMS,
  PROTECT_ITEMS, quadratTask, REDUCE_ANSWER, relationOf, ROLE_CASES, ROLE_ITEMS, soilTask, SPACE_ITEMS, stableOf, STABLE_PAIRS, SUCCESSION_ITEMS, TANK_ANSWER, TREND_ANSWER,
  VALUE_ITEMS, webOf, WEBS, yeastCount,
} from "./data";

export type He2Type = "e2density" | "e2growth" | "e2factor" | "e2community" | "e2biome" | "e2succession" | "e2structure" | "e2energy" | "e2cycle" | "e2signal"
  | "e2stable" | "e2footprint" | "e2diversity" | "e2project";

export const HE2_LESSONS: Record<He2Type, LessonSpec> = {
  e2density: {
    tasks: 3, conclusion: ["种群密度", "随机取样", "标记重捕法", "年龄结构", "出生率和死亡率"],
    quiz: quiz(
      ["调查某草地上蒲公英的种群密度，常用的方法是", ["样方法", "标记重捕法", "逐个计数法"], "样方法"],
      ["标记重捕法调查时，若部分标记物脱落，估算值会", ["偏大", "偏小", "不受影响"], "偏大"],
      ["用性引诱剂诱杀害虫的雄性个体，主要通过改变哪项特征降低害虫密度", ["性别比例", "年龄结构", "迁入率"], "性别比例"],
    ),
    check: (seed, d) => {
      if (num(d.density) !== quadratTask(seed).density) return "样方法估算的种群密度不正确";
      if (num(d.mark) !== markTask(seed).N) return "标记重捕法估算的种群数量不正确";
      return d.age === ageOf(seed) ? null : "年龄结构类型判断不正确";
    },
  },
  e2growth: {
    tasks: 3, conclusion: ["λ", "环境容纳量", "K/2", "抽样检测", "血细胞计数板"],
    quiz: quiz(
      ["J 形增长的种群，其增长率", ["保持不变", "逐渐增大", "先增大后减小"], "保持不变"],
      ["为持续获得最大捕捞量，捕捞后鱼群的数量应保持在", ["K/2 左右", "K 左右", "K/4 左右"], "K/2 左右"],
      ["用血细胞计数板计数时，应", ["先盖盖玻片，再在边缘滴加培养液", "先滴培养液，再盖盖玻片", "直接把培养液倒在计数板上"], "先盖盖玻片，再在边缘滴加培养液"],
    ),
    check: (seed, d) => {
      if (num(d.nt) !== jTask(seed).nt) return "J 形增长的种群数量计算不正确";
      if (num(d.half) !== kOf(seed) / 2) return "增长速率最大时的种群数量判断不正确";
      return num(d.yeast) === yeastCount(seed).per5 ? null : "酵母菌密度的计算不正确";
    },
  },
  e2factor: {
    tasks: 3, conclusion: ["密度制约", "非密度制约", "后增后减", "环境容纳量", "K/2"],
    quiz: quiz(
      ["下列影响种群数量的因素中，作用强度与种群密度无关的是", ["气温骤降", "食物不足", "传染病"], "气温骤降"],
      ["捕食者与被捕食者的数量变化通常表现为", ["周期性波动，被捕食者先增先减", "同步增加、同步减少", "一方最终灭绝"], "周期性波动，被捕食者先增先减"],
      ["要持久地控制鼠害，最根本的措施是", ["降低其环境容纳量", "大量投放鼠药", "人工捕捉"], "降低其环境容纳量"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.factors, answers(FACTOR_ITEMS))) return "密度制约与非密度制约因素的归类不正确";
      if (d.predator !== predatorLabel(seed)) return "捕食者曲线判断不正确";
      return d.control === "k" ? null : "防治鼠害措施的判断不正确";
    },
  },
  e2community: {
    tasks: 3, conclusion: ["物种组成", "种间竞争", "垂直结构", "水平结构", "物种丰富度"],
    quiz: quiz(
      ["区别不同群落的重要特征是", ["群落的物种组成", "种群密度", "年龄结构"], "群落的物种组成"],
      ["森林中植物分层主要与哪个因素有关", ["光照", "温度", "土壤湿度"], "光照"],
      ["调查土壤中小动物类群的丰富度，常用", ["取样器取样法", "标记重捕法", "样方法"], "取样器取样法"],
    ),
    check: (seed, d) => {
      if (d.relation !== relationOf(seed)) return "种间关系曲线的判断不正确";
      if (!sameMap(d.space, answers(SPACE_ITEMS))) return "群落空间结构的判断不正确";
      return num(d.richness) === soilTask(seed).richness ? null : "物种丰富度统计不正确";
    },
  },
  e2biome: {
    tasks: 3, conclusion: ["水分", "荒漠", "森林", "生态位", "协同进化"],
    quiz: quiz(
      ["荒漠中的爬行动物以固态尿酸盐形式排泄含氮废物，这有利于", ["减少水分散失", "保持体温", "快速奔跑"], "减少水分散失"],
      ["研究某种动物的生态位，通常要研究它的", ["栖息地、食物、天敌以及与其他物种的关系", "只研究它的形态结构", "只研究它的种群密度"], "栖息地、食物、天敌以及与其他物种的关系"],
      ["群落中每种生物都占据着相对稳定的生态位，这是", ["物种之间及生物与环境间协同进化的结果", "人为安排的结果", "偶然形成的"], "物种之间及生物与环境间协同进化的结果"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.adapt, answers(ADAPT_ITEMS))) return "生物适应特征与群落类型的对应不正确";
      if (d.biome !== climateTask(seed).biome) return "按降水量判断群落类型不正确";
      return d.niche === nicheAnswer(seed) ? null : "生态位重叠的判断不正确";
    },
  },
  e2succession: {
    tasks: 3, conclusion: ["初生演替", "次生演替", "地衣", "优势取代", "速度和方向"],
    quiz: quiz(
      ["弃耕农田上的演替比裸岩上的演替快，主要因为", ["原有土壤条件基本保留，还可能有种子或繁殖体", "弃耕农田光照更强", "裸岩上没有生物会去"], "原有土壤条件基本保留，还可能有种子或繁殖体"],
      ["在裸岩上首先定居的生物通常是", ["地衣", "苔藓", "草本植物"], "地衣"],
      ["退耕还林、还草说明人类活动可以", ["改变群落演替的速度和方向", "让演替停止", "使演替只能向森林发展"], "改变群落演替的速度和方向"],
    ),
    check: (_seed, d) => {
      if (!sameList(d.order, PRIMARY_ORDER)) return "裸岩上初生演替的顺序不正确";
      if (!sameMap(d.kinds, answers(SUCCESSION_ITEMS))) return "初生演替与次生演替的归类不正确";
      return sameSet(d.trend, TREND_ANSWER) ? null : "演替规律的判断不正确";
    },
  },
  e2structure: {
    tasks: 3, conclusion: ["生产者", "分解者", "食物链", "营养级", "食物网"],
    quiz: quiz(
      ["生态系统的基石是", ["生产者", "消费者", "分解者"], "生产者"],
      ["食物链的第一营养级一定是", ["生产者", "植食性动物", "分解者"], "生产者"],
      ["食物网中某种生物减少，其他生物数量受影响，是因为", ["食物网中各生物通过取食关系相互联系", "它们生活在同一地点", "它们属于同一物种"], "食物网中各生物通过取食关系相互联系"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.roles, answers(ROLE_ITEMS))) return "生态系统组成成分的归类不正确";
      const web = WEBS[webOf(seed)];
      if (num(d.chains) !== chainsOf(web).length) return "食物链条数不正确";
      return sameSet(d.levels, levelsOf(web, web.focus)) ? null : "所处营养级判断不正确";
    },
  },
  e2energy: {
    tasks: 3, conclusion: ["生产者固定的太阳能", "同化量", "单向流动", "逐级递减", "10%～20%"],
    quiz: quiz(
      ["某营养级粪便中的能量属于", ["上一营养级同化的能量", "该营养级同化的能量", "分解者同化的能量"], "上一营养级同化的能量"],
      ["食物链一般不超过五个营养级，是因为", ["能量逐级递减，传到高营养级时已经很少", "物质逐级减少", "生物种类太少"], "能量逐级递减，传到高营养级时已经很少"],
      ["研究能量流动的意义之一是", ["使能量持续高效地流向对人类最有益的部分", "使能量循环利用", "提高能量传递效率到 100%"], "使能量持续高效地流向对人类最有益的部分"],
    ),
    check: (seed, d) => {
      const t = intakeTask(seed);
      if (num(d.assim) !== t.assim || num(d.growth) !== t.growth) return "同化量或用于生长、发育和繁殖的能量计算不正确";
      if (num(d.eff) !== effTask(seed).eff) return "能量传递效率计算不正确";
      return num(d.need) === needTask(seed).need ? null : "消耗生产者的量计算不正确";
    },
  },
  e2cycle: {
    tasks: 3, conclusion: ["CO₂", "含碳有机物", "全球性", "生物富集", "载体"],
    quiz: quiz(
      ["碳在生物群落与非生物环境之间主要以什么形式循环", ["CO₂", "含碳有机物", "碳酸盐"], "CO₂"],
      ["生物富集的物质在食物链中", ["营养级越高，浓度越高", "营养级越高，浓度越低", "各营养级浓度相同"], "营养级越高，浓度越高"],
      ["缓解温室效应的根本措施是", ["减少化石燃料燃烧并大力植树造林", "多施化肥", "增加用电"], "减少化石燃料燃烧并大力植树造林"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.roles, cycleRoles(seed))) return "碳循环示意图中各成分的判断不正确";
      if (!sameList(d.chain, enrichTask(seed).chain)) return "根据生物富集排出的食物链不正确";
      return sameSet(d.relation, FLOW_ANSWER) ? null : "能量流动与物质循环关系的判断不正确";
    },
  },
  e2signal: {
    tasks: 3, conclusion: ["物理", "化学", "行为", "种群的繁衍", "种间关系"],
    quiz: quiz(
      ["蝙蝠利用超声波回声定位，属于", ["物理信息", "化学信息", "行为信息"], "物理信息"],
      ["利用昆虫信息素诱捕害虫属于", ["生物防治", "化学防治", "机械防治"], "生物防治"],
      ["生态系统中信息传递的方向", ["往往是双向的", "只能从生产者到消费者", "只能单向传递"], "往往是双向的"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.kinds, answers(INFO_ITEMS))) return "信息种类的归类不正确";
      if (!sameMap(d.roles, answers(ROLE_CASES))) return "信息传递作用的判断不正确";
      return d.apply === APPLY_CASES[applyOf(seed)][1] ? null : "信息传递应用实例的判断不正确";
    },
  },
  e2stable: {
    tasks: 3, conclusion: ["自我调节能力", "负反馈", "抵抗力", "恢复力", "复杂"],
    quiz: quiz(
      ["生态系统自我调节能力的基础是", ["负反馈调节", "正反馈调节", "能量流动"], "负反馈调节"],
      ["一般来说，生态系统的组分越多、食物网越复杂", ["抵抗力稳定性越高", "恢复力稳定性越高", "越容易被破坏"], "抵抗力稳定性越高"],
      ["设计制作的生态缸应该", ["密封，并放在散射光下", "敞口放在阳光直射处", "只放动物不放植物"], "密封，并放在散射光下"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.feedback, answers(FEEDBACK_ITEMS))) return "正反馈与负反馈的判断不正确";
      if (d.stable !== STABLE_PAIRS[stableOf(seed)].answer) return "两种生态系统稳定性的比较不正确";
      return sameSet(d.tank, TANK_ANSWER) ? null : "生态缸的设计要求判断不正确";
    },
  },
  e2footprint: {
    tasks: 3, conclusion: ["生态足迹", "生态赤字", "化石燃料", "氟氯烃", "富营养化"],
    quiz: quiz(
      ["生态足迹的值越大，代表人类所需的资源", ["越多，对生态和环境的影响越大", "越少", "与环境影响无关"], "越多，对生态和环境的影响越大"],
      ["与步行相比，开车出行会", ["增大生态足迹", "减小生态足迹", "不影响生态足迹"], "增大生态足迹"],
      ["形成酸雨的主要污染物是", ["SO₂ 和氮氧化物", "CO₂", "氟氯烃"], "SO₂ 和氮氧化物"],
    ),
    check: (seed, d) => {
      if (num(d.deficit) !== footprintTask(seed).deficit) return "生态赤字计算不正确";
      if (!sameMap(d.problems, answers(PROBLEM_ITEMS))) return "全球性生态环境问题与成因的对应不正确";
      return sameSet(d.reduce, REDUCE_ANSWER) ? null : "减小生态足迹做法的判断不正确";
    },
  },
  e2diversity: {
    tasks: 3, conclusion: ["遗传多样性", "间接价值", "栖息地", "就地保护", "易地保护"],
    quiz: quiz(
      ["生物多样性的间接价值明显大于它的", ["直接价值", "潜在价值", "经济价值的总和"], "直接价值"],
      ["对生物多样性最有效的保护是", ["就地保护", "易地保护", "建立种子库"], "就地保护"],
      ["生物多样性丧失的主要原因之一是", ["人类活动导致栖息地丧失和碎片化", "生物自然死亡", "物种进化太快"], "人类活动导致栖息地丧失和碎片化"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.values, answers(VALUE_ITEMS))) return "生物多样性价值的归类不正确";
      if (!sameMap(d.protect, answers(PROTECT_ITEMS))) return "保护措施的归类不正确";
      return d.level === LEVEL_CASES[levelCaseOf(seed)][1] ? null : "生物多样性层次的判断不正确";
    },
  },
  e2project: {
    tasks: 3, conclusion: ["自生", "循环", "协调", "整体", "可持续"],
    quiz: quiz(
      ["“无废弃物农业”主要遵循的生态工程原理是", ["循环", "协调", "自生"], "循环"],
      ["在西北干旱地区大量种植需水多的乔木，违背了", ["协调原理", "循环原理", "自生原理"], "协调原理"],
      ["与传统工程相比，生态工程的特点是", ["少消耗、多效益、可持续", "高投入、高产出", "只追求经济效益"], "少消耗、多效益、可持续"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.principles, answers(PRINCIPLE_ITEMS))) return "生态工程原理的归类不正确";
      if (num(d.sheep) !== grazeTask(seed).sheep) return "合理载畜量计算不正确";
      return d.feature === "sustain" ? null : "生态工程特点的判断不正确";
    },
  },
};
