/** 八年级下册 17 个知识点的答案、结论与种子规则，只按种子与操作记录判定 */
import { answers, num, obj, quiz, sameList, sameMap, sameSet, type LessonSpec } from "../spec";
import { APE_HUMAN, FLASKS, flaskSet, fossilOrder, fossilSet, HUMAN_STEPS, homininTarget, millerOk, MOTH_GENS, mothReplay, ORIGIN_STAGES, treePath, treeTarget, type Gas, type MothRun } from "./origin";
import { animalSet, ANIMALS, birdTargets, FINS, keyPath, keyTarget, paraTargets, PLANT_MATRIX, plantSet, PLANTS, PROTISTS, RANKS, relationQ, STIMULI, stimulus, type PlantGroup } from "./diversity";
import { animalTargets, ANIMAL_SPOTS, DIVERSITY_ITEMS, nearSpot, plantTargets, PLANT_SPOTS, PROJECT_ITEMS, PROJECTS, projectTargets, PROTECT_ITEMS, SAND_LIMITS, sandGoal, sandRun, VEGETATION } from "./conservation";
import { ADAPT_ITEMS, biomagChain, bugPair, bugVar, chains, edgeKey, energyTask, FACTOR_ITEMS, HUNT_MAX, kaibabStable, MIN_TRIALS, POND, web, type Box } from "./ecology";
import { acidOk, carbon, CARBON_LIMITS, carbonGoal, DIET, HABIT_ITEMS, hyacinth, HYACINTH_GOAL, HYACINTH_WAYS, IMPACT_ITEMS, roomOk, TRANSPORT, TRASH, trashSet, type HyacinthWay } from "./humanenv";

export type G8bType = "origin" | "evolution" | "humanorigin" | "classify" | "protists" | "plants" | "animals" | "fauna" | "flora" | "greening" | "environment" | "ecocomp" | "foodweb" | "stability" | "habitat" | "impact" | "biosphere";
const inRange = (v: unknown, [lo, hi]: readonly [number, number]) => num(v) >= lo && num(v) <= hi;
const selfMap = (keys: readonly string[]) => Object.fromEntries(keys.map(k => [k, k]));
const spotsOk = (v: unknown, targets: string[], at: (k: string) => [number, number]) => { const o = obj(v); return targets.every(k => nearSpot(o[k], at(k))); };

export const G8B_LESSONS: Record<G8bType, LessonSpec> = {
  origin: {
    tasks: 3, conclusion: ["氧气", "有机小分子", "原始海洋", "生物"],
    quiz: quiz(
      ["米勒实验中，火花放电模拟的是", ["原始地球的闪电", "太阳光", "火山喷发"], "原始地球的闪电"],
      ["巴斯德的鹅颈瓶实验证明了", ["肉汤中的微生物来自空气中原有的微生物", "微生物能从肉汤中自然产生", "细菌不会使肉汤变质"], "肉汤中的微生物来自空气中原有的微生物"],
      ["原始生命诞生的场所是", ["原始海洋", "原始大气", "陆地上的岩石"], "原始海洋"],
    ),
    check: (seed, d) => {
      const m = obj(d.miller), gases = Array.isArray(m.gases) ? m.gases as Gas[] : [];
      if (!millerOk({ gases, spark: m.spark === true, heat: m.heat === true })) return "米勒实验装置设置不正确";
      if (!sameMap(d.flasks, Object.fromEntries(flaskSet(seed).map(f => [f, FLASKS[f][1]])))) return "鹅颈瓶实验结果判断不正确";
      return sameList(d.stages, ORIGIN_STAGES) ? null : "生命起源的阶段排列不正确";
    },
  },
  evolution: {
    tasks: 3, conclusion: ["化石", "简单", "复杂", "自然选择", "环境"],
    quiz: quiz(
      ["研究生物进化最直接的证据是", ["化石", "现存生物的形态", "古籍记载"], "化石"],
      ["工业区深色桦尺蛾增多的原因是", ["自然选择的结果", "桦尺蛾为了躲避天敌主动变黑", "煤烟把桦尺蛾染黑了"], "自然选择的结果"],
      ["生物进化的总体趋势是", ["从简单到复杂、从低等到高等、从水生到陆生", "从复杂到简单", "从陆生到水生"], "从简单到复杂、从低等到高等、从水生到陆生"],
    ),
    check: (seed, d) => {
      if (!sameList(d.strata, fossilOrder(fossilSet(seed)))) return "化石在地层中的顺序不正确";
      const runs = Array.isArray(d.moth) ? d.moth as MothRun[] : [];
      if (!runs.length || runs.length > 40 || !runs.every(r => inRange(r?.pollution, [0, 1]) && (MOTH_GENS as readonly number[]).includes(r?.gens))) return "桦尺蛾模拟记录无效";
      const rep = mothReplay(seed, runs);
      if (!rep.high || !rep.back) return "没有完成桦尺蛾自然选择的两个阶段";
      return sameList(d.path, treePath(treeTarget(seed))) ? null : "生命之树上的进化路线不正确";
    },
  },
  humanorigin: {
    tasks: 3, conclusion: ["森林古猿", "直立行走", "工具", "脑容量"],
    quiz: quiz(
      ["人类和现代类人猿的共同祖先是", ["森林古猿", "黑猩猩", "长臂猿"], "森林古猿"],
      ["人类祖先与猿分界的重要标志是", ["直立行走", "会用火", "身上有毛"], "直立行走"],
      ["古人类在进化过程中，脑容量的变化趋势是", ["逐渐增大", "逐渐减小", "基本不变"], "逐渐增大"],
    ),
    check: (seed, d) => {
      if (!sameList(d.steps, HUMAN_STEPS)) return "人类进化的过程排列不正确";
      if (!sameMap(d.traits, answers(APE_HUMAN))) return "猿与人的骨骼特征判断不正确";
      return d.hominin === homininTarget(seed) ? null : "脑容量曲线读错了";
    },
  },
  classify: {
    tasks: 3, conclusion: ["种", "界", "越多", "越近"],
    quiz: quiz(
      ["生物分类的基本单位是", ["种", "界", "属"], "种"],
      ["同一纲的生物比同一目的生物", ["共同特征少", "共同特征多", "亲缘关系近"], "共同特征少"],
      ["对生物进行分类的主要依据是", ["形态结构等特征", "生活环境", "个体大小"], "形态结构等特征"],
    ),
    check: (seed, d) => {
      if (!sameList(d.ranks, RANKS)) return "分类单位排列不正确";
      if (!sameList(d.key, keyPath(keyTarget(seed)))) return "检索表的判断路线不正确";
      return d.relation === relationQ(seed).answer ? null : "亲缘关系判断不正确";
    },
  },
  protists: {
    tasks: 3, conclusion: ["一个细胞", "纤毛", "伸缩泡", "叶绿体"],
    quiz: quiz(
      ["草履虫的全部生命活动在", ["一个细胞内完成", "多个细胞内完成", "细胞外完成"], "一个细胞内完成"],
      ["草履虫排出体内多余水分的结构是", ["伸缩泡", "食物泡", "口沟"], "伸缩泡"],
      ["衣藻和草履虫最主要的区别是", ["衣藻有叶绿体", "衣藻有细胞核", "草履虫有细胞壁"], "衣藻有叶绿体"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.para, selfMap(paraTargets(seed)))) return "草履虫结构没有找对";
      if (d.taxis !== STIMULI[stimulus(seed)][1]) return "草履虫对刺激的反应判断不正确";
      return sameMap(d.kinds, answers(PROTISTS)) ? null : "原生生物的类群判断不正确";
    },
  },
  plants: {
    tasks: 3, conclusion: ["藻类", "苔藓", "蕨类", "种子", "果皮"],
    quiz: quiz(
      ["没有根、茎、叶分化的植物是", ["藻类", "苔藓植物", "蕨类植物"], "藻类"],
      ["裸子植物和被子植物的主要区别是", ["种子外有没有果皮包被", "有没有种子", "有没有根"], "种子外有没有果皮包被"],
      ["可以作为监测空气污染的指示植物的是", ["苔藓植物", "被子植物", "裸子植物"], "苔藓植物"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.groups, Object.fromEntries(plantSet(seed).map(p => [p, PLANTS[p][1]])))) return "植物类群判断不正确";
      const m = obj(d.matrix);
      if (!(Object.keys(PLANT_MATRIX) as PlantGroup[]).every(g => sameSet(m[g], PLANT_MATRIX[g]))) return "植物类群的结构特征填写不正确";
      return d.moss === "thin" ? null : "苔藓作为指示植物的原因判断不正确";
    },
  },
  animals: {
    tasks: 3, conclusion: ["脊柱", "鳃", "尾鳍", "胸肌", "气囊"],
    quiz: quiz(
      ["鲸生活在海洋中，它属于", ["哺乳动物", "鱼类", "两栖动物"], "哺乳动物"],
      ["鸟类特有的呼吸方式是", ["双重呼吸", "用鳃呼吸", "皮肤呼吸"], "双重呼吸"],
      ["区分脊椎动物和无脊椎动物的依据是", ["体内有没有由脊椎骨组成的脊柱", "会不会飞", "生活在水中还是陆地"], "体内有没有由脊椎骨组成的脊柱"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.groups, Object.fromEntries(animalSet(seed).map(a => [a, ANIMALS[a][1]])))) return "动物类群判断不正确";
      if (!sameMap(d.fins, answers(FINS))) return "鱼鳍的作用判断不正确";
      return sameMap(d.bird, selfMap(birdTargets(seed))) ? null : "鸟类适于飞行的特征没有找全";
    },
  },
  fauna: {
    tasks: 3, conclusion: ["就地保护", "自然保护区", "迁地保护", "物种"],
    quiz: quiz(
      ["保护生物多样性最有效的措施是", ["建立自然保护区（就地保护）", "建立动物园", "大量引进外来物种"], "建立自然保护区（就地保护）"],
      ["我国特有的珍稀水生爬行动物是", ["扬子鳄", "大鲵", "中华鲟"], "扬子鳄"],
      ["生物多样性包括基因的多样性、物种的多样性和", ["生态系统的多样性", "个体的多样性", "细胞的多样性"], "生态系统的多样性"],
    ),
    check: (seed, d) => {
      if (!spotsOk(d.spots, animalTargets(seed), k => ANIMAL_SPOTS[k as keyof typeof ANIMAL_SPOTS].at as [number, number])) return "珍稀动物的分布位置没有找对";
      if (!sameMap(d.ways, answers(PROTECT_ITEMS))) return "保护措施分类不正确";
      return sameMap(d.levels, answers(DIVERSITY_ITEMS)) ? null : "生物多样性层次判断不正确";
    },
  },
  flora: {
    tasks: 3, conclusion: ["活化石", "热带雨林", "迁地保护"],
    quiz: quiz(
      ["被称为植物界“活化石”、我国特有的植物是", ["水杉", "松", "桃"], "水杉"],
      ["植物种类最丰富的植被类型是", ["热带雨林", "荒漠", "草原"], "热带雨林"],
      ["把濒危植物移栽到植物园中保护，属于", ["迁地保护", "就地保护", "法制管理"], "迁地保护"],
    ),
    check: (seed, d) => {
      if (!spotsOk(d.spots, plantTargets(seed), k => PLANT_SPOTS[k as keyof typeof PLANT_SPOTS].at as [number, number])) return "珍稀植物的分布位置没有找对";
      if (!sameMap(d.veg, selfMap(Object.keys(VEGETATION)))) return "植被类型与特点配对不正确";
      return d.seedbank === "exSitu" ? null : "种质资源库的保护方式判断不正确";
    },
  },
  greening: {
    tasks: 3, conclusion: ["防风固沙", "植被覆盖", "适地适树", "生态"],
    quiz: quiz(
      ["塞罕坝从荒原变成林海，说明", ["人类可以通过生态建设改善环境", "沙漠无法治理", "只要多种树就行，不用考虑条件"], "人类可以通过生态建设改善环境"],
      ["干旱地区植树造林要注意", ["选择耐旱的树种，适地适树", "只种生长快的树", "种得越密越好"], "选择耐旱的树种，适地适树"],
      ["三北防护林工程的主要作用是", ["防风固沙", "生产木材", "美化城市"], "防风固沙"],
    ),
    check: (seed, d) => {
      if (!spotsOk(d.projects, projectTargets(seed), k => PROJECTS[k as keyof typeof PROJECTS].at as [number, number])) return "生态工程的位置没有找对";
      const s = obj(d.sand);
      if (!inRange(s.rate, SAND_LIMITS.rate) || !inRange(s.years, SAND_LIMITS.years)) return "沙化治理方案无效";
      if (sandRun(num(s.rate), num(s.years)).at(-1)! > sandGoal(seed)) return "沙地面积没有降到目标以下";
      return sameMap(d.uses, answers(PROJECT_ITEMS)) ? null : "生态工程的作用配对不正确";
    },
  },
  environment: {
    tasks: 3, conclusion: ["对照", "一个", "非生物", "适应", "影响"],
    quiz: quiz(
      ["探究光对鼠妇分布的影响时，实验的变量是", ["光", "水分", "温度"], "光"],
      ["实验中要用多只鼠妇并重复几次，是为了", ["减少偶然误差", "让鼠妇更活跃", "节省时间"], "减少偶然误差"],
      ["“万物生长靠太阳”说明影响生物的因素是", ["非生物因素", "生物因素", "人为因素"], "非生物因素"],
    ),
    check: (seed, d) => {
      const p = Array.isArray(d.pair) ? d.pair as Box[] : [];
      if (p.length !== 2 || !bugPair(bugVar(seed), p[0], p[1])) return "对照实验的两组没有只改变一个变量";
      if (!inRange(d.trials, [MIN_TRIALS, 30])) return `至少重复 ${MIN_TRIALS} 次实验`;
      if (!sameMap(d.factors, answers(FACTOR_ITEMS))) return "生物因素与非生物因素判断不正确";
      return sameMap(d.adapt, answers(ADAPT_ITEMS)) ? null : "适应环境与影响环境判断不正确";
    },
  },
  ecocomp: {
    tasks: 3, conclusion: ["生产者", "消费者", "分解者", "非生物"],
    quiz: quiz(
      ["生态系统中的生产者主要是", ["绿色植物", "动物", "细菌和真菌"], "绿色植物"],
      ["能把动植物遗体分解成无机物的是", ["分解者", "生产者", "消费者"], "分解者"],
      ["下列能构成一个生态系统的是", ["一片森林", "一片森林里所有的树", "一片森林里所有的鸟"], "一片森林"],
    ),
    check: (_, d) => {
      if (!sameMap(d.pond, answers(POND))) return "生态系统的组成成分判断不正确";
      if (d.litter !== "pile") return "分解者作用判断不正确";
      return d.system === "all" ? null : "生态系统的概念判断不正确";
    },
  },
  foodweb: {
    tasks: 3, conclusion: ["生产者", "食物链", "逐级递减", "富集"],
    quiz: quiz(
      ["食物链的起点是", ["生产者", "消费者", "分解者"], "生产者"],
      ["能量沿食物链流动的特点是", ["单向流动，逐级递减", "循环流动", "逐级增加"], "单向流动，逐级递减"],
      ["正确的食物链是", ["草 → 兔 → 狐", "阳光 → 草 → 兔", "兔 → 草 → 狐"], "草 → 兔 → 狐"],
    ),
    check: (seed, d) => {
      const w = web(seed);
      if (!sameSet(d.edges, w.map(edgeKey))) return "食物网中的捕食关系不正确";
      if (num(d.chains) !== chains(w)) return "食物链条数数错了";
      if (num(d.energy) !== energyTask(seed).answer) return "能量计算不正确";
      return d.top === biomagChain(seed).at(-1) ? null : "生物富集判断不正确";
    },
  },
  stability: {
    tasks: 3, conclusion: ["自动调节", "有一定限度", "复杂", "强"],
    quiz: quiz(
      ["凯巴森林的狼被大量捕杀后，鹿的数量", ["先大量增加，后又锐减", "一直增加", "一直减少"], "先大量增加，后又锐减"],
      ["生态系统的自动调节能力", ["是有一定限度的", "是无限的", "与生物种类无关"], "是有一定限度的"],
      ["下列生态系统中自动调节能力最强的是", ["热带雨林", "农田", "城市"], "热带雨林"],
    ),
    check: (_, d) => {
      if (d.removed !== true) return "还没有观察去掉狼以后的变化";
      const p = obj(d.plan);
      if (typeof p.wolves !== "boolean" || !inRange(p.hunt, [0, HUNT_MAX])) return "管理方案无效";
      if (!kaibabStable({ wolves: p.wolves, hunt: num(p.hunt) })) return "鹿群数量没有稳定在目标范围";
      return d.compare === "forest" ? null : "自动调节能力的比较不正确";
    },
  },
  habitat: {
    tasks: 3, conclusion: ["通风", "二氧化碳", "甲醛", "噪声"],
    quiz: quiz(
      ["新装修的房子不宜马上入住，主要是因为", ["装修材料会释放甲醛等有害气体", "油漆味道不好闻", "墙面还没干"], "装修材料会释放甲醛等有害气体"],
      ["降低卧室二氧化碳浓度最有效的方法是", ["开窗通风", "开空气净化器", "多放几盆花"], "开窗通风"],
      ["长期处在强噪声环境中，可能", ["损伤听力，影响休息和健康", "提高注意力", "对健康没有影响"], "损伤听力，影响休息和健康"],
    ),
    check: (seed, d) => {
      const r = obj(d.room);
      if (!inRange(r.window, [0, 60]) || typeof r.purifier !== "boolean" || !inRange(r.plants, [0, 5])) return "室内环境设置无效";
      if (!roomOk(seed, { window: num(r.window), purifier: r.purifier, plants: num(r.plants) })) return "室内空气没有达到标准";
      if (!sameMap(d.habits, answers(HABIT_ITEMS))) return "健康人居习惯判断不正确";
      return d.noise === "hearing" ? null : "噪声危害判断不正确";
    },
  },
  impact: {
    tasks: 3, conclusion: ["酸雨", "抑制", "外来物种", "天敌"],
    quiz: quiz(
      ["形成酸雨的主要原因是", ["燃烧煤和石油排放的二氧化硫等气体", "大量使用农药", "植树造林"], "燃烧煤和石油排放的二氧化硫等气体"],
      ["水葫芦在一些水域疯长的原因之一是", ["缺少天敌，水体中营养物质过多", "它是本地物种", "水太清澈"], "缺少天敌，水体中营养物质过多"],
      ["下列做法有利于保护生物圈的是", ["退耕还林还草", "围湖造田", "滥捕野生动物"], "退耕还林还草"],
    ),
    check: (seed, d) => {
      if (!acidOk(d.acid)) return "酸雨实验没有设置清水对照或强酸组";
      if (d.acidConclusion !== "inhibit") return "酸雨实验的结论不正确";
      const plan = Array.isArray(d.plan) ? d.plan.filter((w): w is HyacinthWay => w in HYACINTH_WAYS) : [];
      if (!plan.length || plan.length > 2 || plan.length !== (d.plan as unknown[]).length) return "治理方案不符合要求";
      if (hyacinth(seed, plan).at(-1)! > HYACINTH_GOAL) return "水葫芦覆盖率没有降到目标以下";
      return sameMap(d.impact, answers(IMPACT_ITEMS)) ? null : "人类活动的影响判断不正确";
    },
  },
  biosphere: {
    tasks: 3, conclusion: ["生物圈", "最大", "低碳", "可持续"],
    quiz: quiz(
      ["地球上最大的生态系统是", ["生物圈", "海洋生态系统", "森林生态系统"], "生物圈"],
      ["废电池应投入", ["有害垃圾桶", "可回收物桶", "其他垃圾桶"], "有害垃圾桶"],
      ["下列属于低碳生活方式的是", ["出行多乘公交或骑车", "长时间开着空调不关", "大量使用一次性筷子"], "出行多乘公交或骑车"],
    ),
    check: (seed, d) => {
      const c = obj(d.carbon);
      if (!(typeof c.transport === "string" && c.transport in TRANSPORT) || !(typeof c.diet === "string" && c.diet in DIET) || !inRange(c.ac, CARBON_LIMITS.ac) || !inRange(c.shower, CARBON_LIMITS.shower)) return "碳足迹设置无效";
      if (carbon(c as unknown as Parameters<typeof carbon>[0]) > carbonGoal(seed)) return "每天的碳排放没有降到目标以下";
      if (!sameMap(d.trash, Object.fromEntries(trashSet(seed).map(t => [t, TRASH[t][1]])))) return "垃圾分类不正确";
      return d.biosphere === "largest" ? null : "生物圈的判断不正确";
    },
  },
};
