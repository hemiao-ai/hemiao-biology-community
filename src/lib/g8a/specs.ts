/** 八年级上册 15 个知识点的答案、结论与种子规则，只按种子与操作记录判定 */
import { answers, num, obj, quiz, sameList, sameMap, sameSet, type LessonSpec } from "../spec";
import { bacteriaCount, bacteriaTask, FOODS, foodSet, isControlPair, KEEP, keepSet, MICROBES, microbeSet, moldVar, OPTIMUM, type Jar } from "./microbes";
import { antigenShape, beds, DEFENSES, epidemic, MAX_MEASURES, MEASURE_IDS, MEASURES, protectedBy, arriveDay, scenario, type Measure } from "./disease";
import { BLEEDS, bleedType, canSelfUse, cprOk, DISEASES, HABIT_LIMITS, HEALTH_ITEMS, isHealthy, medSet, bestChange, profile, type Habits } from "./health";
import { eggTargets, EXCHANGE, FROG_TRAITS, graftOk, HUMAN_EVENTS, INSECTS, insectPair, PLANT_WAYS, peakAges, scion, cuttings, goodCutting } from "./reproduction";
import { BIOTECH, inferTask, karyoSex, LEVELS, MIN_DRAWS, MIN_PLANTED, MOUSE_ORDER, pairSet, pedigree, pedigreeAnswer, punnett, RUN_SIZES, SEX_SQUARE, SPECIES, species, squareCross, TRAIT_PAIRS, VARIATIONS } from "./genetics";

export type G8aType = "microbes" | "ferment" | "epidemic" | "immunity" | "firstaid" | "lifestyle" | "human" | "metamorph" | "plantrep" | "variation" | "dna" | "mendel" | "sex" | "transgenic" | "pedigree";
const inRange = (v: unknown, [lo, hi]: readonly [number, number]) => num(v) >= lo && num(v) <= hi;
const selfMap = (keys: readonly string[]) => Object.fromEntries(keys.map(k => [k, k]));

export const G8A_LESSONS: Record<G8aType, LessonSpec> = {
  microbes: {
    tasks: 3, conclusion: ["细胞核", "细胞结构", "分裂", "孢子", "电子显微镜"],
    quiz: quiz(
      ["细菌和真菌最主要的区别是", ["细菌没有成形的细胞核", "细菌没有细胞壁", "真菌都是单细胞的"], "细菌没有成形的细胞核"],
      ["病毒只能生活在", ["其他生物的活细胞里", "潮湿的土壤中", "富含营养的培养基上"], "其他生物的活细胞里"],
      ["面包放久了长出的“毛”主要是", ["霉菌的菌丝和孢子", "细菌的菌落", "病毒"], "霉菌的菌丝和孢子"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.kinds, Object.fromEntries(microbeSet(seed).map(m => [m, MICROBES[m].kind])))) return "微生物的类群判断不正确";
      const t = bacteriaTask(seed);
      if (num(d.count) !== bacteriaCount(t.n0, t.gen, t.hours * 60)) return "细菌数量计算不正确";
      const p = Array.isArray(d.pair) ? d.pair as Jar[] : [];
      return p.length === 2 && isControlPair(moldVar(seed), p[0], p[1]) ? null : "对照实验的两组没有只改变一个变量";
    },
  },
  ferment: {
    tasks: 3, conclusion: ["酵母菌", "二氧化碳", "乳酸菌", "抑制", "杀死"],
    quiz: quiz(
      ["制作酸奶时要把容器密封，是因为乳酸菌", ["在无氧条件下才能产生乳酸", "怕光", "需要大量氧气"], "在无氧条件下才能产生乳酸"],
      ["把面团放在温暖的地方更容易发起来，是因为", ["温度适宜时酵母菌发酵快", "高温能杀死杂菌", "面粉在温暖处会膨胀"], "温度适宜时酵母菌发酵快"],
      ["青霉素能治疗细菌感染，它是从哪里提取的", ["青霉", "酵母菌", "乳酸菌"], "青霉"],
    ),
    check: (seed, d) => {
      if (num(d.optimum) !== OPTIMUM) return "发酵最适温度判断不正确";
      if (!sameMap(d.match, Object.fromEntries(foodSet(seed).map(f => [f, FOODS[f][1]])))) return "食品与微生物配对不正确";
      return sameMap(d.keep, Object.fromEntries(keepSet(seed).map(k => [k, KEEP[k][1]]))) ? null : "食品保存原理判断不正确";
    },
  },
  epidemic: {
    tasks: 3, conclusion: ["传染源", "传播途径", "易感人群", "切断传播途径", "保护易感人群"],
    quiz: quiz(
      ["给学生接种流感疫苗，属于", ["保护易感人群", "控制传染源", "切断传播途径"], "保护易感人群"],
      ["饭前便后洗手可以预防蛔虫病，属于", ["切断传播途径", "控制传染源", "保护易感人群"], "切断传播途径"],
      ["传染病能够流行，必须同时具备", ["传染源、传播途径和易感人群", "病原体和传染源", "传染源和易感人群"], "传染源、传播途径和易感人群"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.roles, answers(scenario(seed).items))) return "传染病流行环节判断不正确";
      if (!sameMap(d.cats, Object.fromEntries(MEASURE_IDS.map(m => [m, MEASURES[m].cat])))) return "防控措施分类不正确";
      const plan = Array.isArray(d.plan) ? d.plan.filter((m): m is Measure => MEASURE_IDS.includes(m as Measure)) : [];
      if (!Array.isArray(d.plan) || plan.length !== d.plan.length || plan.length === 0 || plan.length > MAX_MEASURES) return "防控方案不符合要求";
      return epidemic(plan).peak <= beds(seed) ? null : "防控方案没有把患者人数控制在床位以内";
    },
  },
  immunity: {
    tasks: 3, conclusion: ["非特异性", "特异性", "抗原", "抗体", "更快更多"],
    quiz: quiz(
      ["呼吸道黏膜上的纤毛清扫病菌，属于第几道防线", ["第一道", "第二道", "第三道"], "第一道"],
      ["接种乙肝疫苗只能预防乙肝，说明这种免疫是", ["特异性免疫", "非特异性免疫", "终生免疫"], "特异性免疫"],
      ["从免疫的角度看，接种到人体的疫苗属于", ["抗原", "抗体", "病原体的天敌"], "抗原"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.lines, answers(DEFENSES))) return "三道防线的归类不正确";
      if (d.antibody !== antigenShape(seed)) return "抗体与抗原不匹配";
      const v = Array.isArray(d.vaccines) ? d.vaccines : [];
      if (v.length === 0 || v.length > 3 || !v.every(x => inRange(x, [0, arriveDay(seed)]))) return "接种计划不符合要求";
      return protectedBy(v as number[], arriveDay(seed)) ? null : "接种时间不能让身体及时产生保护";
    },
  },
  firstaid: {
    tasks: 4, conclusion: ["心理", "非处方药", "近心端", "远心端", "100～120"],
    quiz: quiz(
      ["标有“OTC”的药品是", ["非处方药，可按说明书自行购买使用", "处方药，必须凭医生处方", "保健品"], "非处方药，可按说明书自行购买使用"],
      ["发现有人突然倒地、没有反应时，首先应该", ["确认环境安全并拨打 120", "立即给他喂水", "把他背起来跑向医院"], "确认环境安全并拨打 120"],
      ["胸外心脏按压的部位是", ["两乳头连线的中点（胸骨下半部）", "腹部正中", "左胸上方"], "两乳头连线的中点（胸骨下半部）"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.health, answers(HEALTH_ITEMS))) return "健康的三个方面判断不正确";
      if (!sameSet(d.meds, medSet(seed).filter(canSelfUse).map(c => c.id))) return "药品选择不正确";
      if (d.press !== BLEEDS[bleedType(seed)].press) return "止血方法不正确";
      return cprOk(d.cpr) ? null : "胸外按压的次数或节律不正确";
    },
  },
  lifestyle: {
    tasks: 3, conclusion: ["生活方式", "吸烟", "盐", "运动", "癌症"],
    quiz: quiz(
      ["下列做法有利于预防心血管疾病的是", ["少吃盐和油脂，坚持运动", "经常熬夜", "多喝含糖饮料"], "少吃盐和油脂，坚持运动"],
      ["导致肺癌的最主要因素是", ["吸烟", "喝水少", "运动多"], "吸烟"],
      ["关于癌症，说法正确的是", ["健康的生活方式可以降低患癌风险", "癌症只与遗传有关", "癌症会通过握手传染"], "健康的生活方式可以降低患癌风险"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.diseases, selfMap(Object.keys(DISEASES)))) return "疾病与特征配对不正确";
      if (d.change !== bestChange(profile(seed))) return "没有找到对冠心病风险影响最大的改变";
      const h = obj(d.habits);
      if (!inRange(h.salt, HABIT_LIMITS.salt) || !inRange(h.exercise, HABIT_LIMITS.exercise) || !inRange(h.sugar, HABIT_LIMITS.sugar) || !inRange(h.sleep, HABIT_LIMITS.sleep) || typeof h.smoke !== "boolean") return "生活方式设置无效";
      return isHealthy(h as unknown as Habits) ? null : "这样的生活方式仍有较高的患病风险";
    },
  },
  human: {
    tasks: 3, conclusion: ["卵巢", "输卵管", "子宫", "胎盘", "早"],
    quiz: quiz(
      ["胎儿与母体进行物质交换的结构是", ["胎盘", "卵巢", "输卵管"], "胎盘"],
      ["青春期的一个显著特点是", ["身高和体重迅速增长", "智力不再发展", "神经系统停止发育"], "身高和体重迅速增长"],
      ["人的个体发育起点是", ["受精卵", "婴儿", "卵细胞"], "受精卵"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.place, answers(HUMAN_EVENTS))) return "生殖过程发生的部位不正确";
      if (!sameMap(d.flow, answers(EXCHANGE))) return "胎盘物质交换方向不正确";
      const p = peakAges(seed), g = obj(d.peaks);
      return g.girl === p.girl && g.boy === p.boy ? null : "生长突增高峰的年龄读错了";
    },
  },
  metamorph: {
    tasks: 3, conclusion: ["蛹", "不完全变态", "水", "胚盘", "卵黄"],
    quiz: quiz(
      ["家蚕吐丝结茧发生在", ["幼虫期末", "成虫期", "卵期"], "幼虫期末"],
      ["青蛙的发育属于变态发育，它的受精方式是", ["体外受精", "体内受精", "无须受精"], "体外受精"],
      ["鸡卵中能发育成雏鸡的结构是", ["胚盘", "卵白", "气室"], "胚盘"],
    ),
    check: (seed, d) => {
      const pair = insectPair(seed), cycles = obj(d.cycles), types = obj(d.types);
      if (!pair.every(i => sameList(cycles[i], INSECTS[i].stages))) return "昆虫的发育阶段排列不正确";
      if (!pair.every(i => types[i] === (INSECTS[i].complete ? "complete" : "incomplete"))) return "完全变态与不完全变态判断不正确";
      if (!sameMap(d.frog, answers(FROG_TRAITS))) return "青蛙不同时期的特征判断不正确";
      return sameMap(d.egg, selfMap(eggTargets(seed))) ? null : "鸟卵结构没有找对";
    },
  },
  plantrep: {
    tasks: 3, conclusion: ["两性生殖细胞", "无性", "形成层", "接穗", "节"],
    quiz: quiz(
      ["用嫁接的方法繁殖果树，主要优点是", ["保持接穗品种的优良性状", "能产生新品种", "让果树长得更高"], "保持接穗品种的优良性状"],
      ["由受精卵发育成新个体的生殖方式是", ["有性生殖", "无性生殖", "营养繁殖"], "有性生殖"],
      ["组织培养属于", ["无性生殖", "有性生殖", "杂交育种"], "无性生殖"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.ways, answers(PLANT_WAYS))) return "生殖方式判断不正确";
      if (!graftOk(num(d.graft))) return "嫁接时接穗和砧木的形成层没有对齐";
      if (d.fruit !== scion(seed)) return "嫁接后结出的果实判断不正确";
      const c = cuttings(seed)[num(d.cutting)];
      return c && goodCutting(c) ? null : "扦插枝条选择不正确";
    },
  },
  variation: {
    tasks: 3, conclusion: ["相对性状", "遗传物质", "可遗传", "环境"],
    quiz: quiz(
      ["“种瓜得瓜，种豆得豆”说明的是", ["遗传现象", "变异现象", "生殖现象"], "遗传现象"],
      ["“一母生九子，九子各不同”说明的是", ["变异现象", "遗传现象", "进化现象"], "变异现象"],
      ["下列变异能遗传给后代的是", ["由遗传物质改变引起的变异", "单纯由环境引起的变异", "通过整容获得的双眼皮"], "由遗传物质改变引起的变异"],
    ),
    check: (seed, d) => {
      if (!sameSet(d.pairs, pairSet(seed).filter(p => TRAIT_PAIRS[p][1]))) return "相对性状没有选对";
      if (!sameMap(d.vars, Object.fromEntries(Object.entries(VARIATIONS).map(([k, v]) => [k, v[1] ? "heritable" : "not"])))) return "变异类型判断不正确";
      return d.env === "both" ? null : "性状与基因、环境的关系判断不正确";
    },
  },
  dna: {
    tasks: 3, conclusion: ["染色体", "DNA", "基因", "一半", "成对"],
    quiz: quiz(
      ["人的体细胞中有多少条染色体", ["23 对", "23 条", "46 对"], "23 对"],
      ["染色体主要由哪两种物质组成", ["DNA 和蛋白质", "DNA 和脂肪", "蛋白质和糖类"], "DNA 和蛋白质"],
      ["控制生物性状的基本遗传单位是", ["基因", "细胞核", "染色体"], "基因"],
    ),
    check: (seed, d) => {
      if (!sameList(d.levels, LEVELS)) return "从细胞到基因的层次排列不正确";
      const n = SPECIES[species(seed)][1], c = obj(d.counts);
      if (c.body !== n || c.gamete !== n / 2 || c.zygote !== n) return "染色体数目不正确";
      return sameMap(d.parts, { dna: "dna", protein: "protein", gene: "gene" }) ? null : "染色体的组成没有认对";
    },
  },
  mendel: {
    tasks: 3, conclusion: ["显性", "隐性", "Aa", "3:1", "越接近"],
    quiz: quiz(
      ["高茎（Aa）豌豆自交，后代中矮茎占", ["1/4", "1/2", "3/4"], "1/4"],
      ["基因组成为 aa 的豌豆表现为", ["隐性性状", "显性性状", "无法确定"], "隐性性状"],
      ["为什么孟德尔要统计大量的豌豆", ["数量越多，比例越接近理论值", "为了收获更多豌豆", "少量豌豆无法发芽"], "数量越多，比例越接近理论值"],
    ),
    check: (seed, d) => {
      const [p1, p2] = squareCross(seed);
      if (!sameList(d.square, punnett(p1, p2))) return "遗传图解填写不正确";
      const runs = Array.isArray(d.runs) ? d.runs : [];
      if (!runs.every(n => (RUN_SIZES as readonly unknown[]).includes(n)) || runs.reduce((s: number, n) => s + (n as number), 0) < MIN_PLANTED) return `至少种下 ${MIN_PLANTED} 粒种子再下结论`;
      if (d.ratio !== "3:1") return "后代性状比例判断不正确";
      return d.parents === inferTask(seed).key ? null : "亲本基因组成推断不正确";
    },
  },
  sex: {
    tasks: 3, conclusion: ["XY", "XX", "X", "Y", "1:1"],
    quiz: quiz(
      ["生男生女主要取决于", ["与卵细胞结合的精子类型", "母亲", "饮食习惯"], "与卵细胞结合的精子类型"],
      ["正常男性精子中的性染色体是", ["X 或 Y", "只有 X", "只有 Y"], "X 或 Y"],
      ["一对夫妇第一胎是女孩，第二胎是男孩的概率是", ["50%", "25%", "100%"], "50%"],
    ),
    check: (seed, d) => {
      if (d.karyo !== karyoSex(seed)) return "性别判断不正确";
      if (!sameList(d.square, SEX_SQUARE)) return "性别遗传图解填写不正确";
      if (!(num(d.draws) >= MIN_DRAWS)) return `至少模拟 ${MIN_DRAWS} 次再下结论`;
      return d.ratio === "1:1" ? null : "男女比例判断不正确";
    },
  },
  transgenic: {
    tasks: 3, conclusion: ["基因", "受精卵", "转基因", "性状"],
    quiz: quiz(
      ["超级鼠实验说明", ["基因控制生物的性状", "环境决定性状", "生长激素能遗传"], "基因控制生物的性状"],
      ["抗虫棉能抵抗棉铃虫，是因为转入了", ["苏云金杆菌的抗虫基因", "棉铃虫的基因", "农药"], "苏云金杆菌的抗虫基因"],
      ["对转基因生物正确的态度是", ["既看到好处也关注安全，依法监管", "全部禁止", "不加评估地推广"], "既看到好处也关注安全，依法监管"],
    ),
    check: (_, d) => {
      if (!sameList(d.order, MOUSE_ORDER) || d.target !== "zygote") return "超级鼠实验的步骤不正确";
      if (d.control !== "sibling") return "对照组选择不正确";
      return sameMap(d.biotech, answers(BIOTECH)) ? null : "生物技术分类不正确";
    },
  },
  pedigree: {
    tasks: 3, conclusion: ["隐性", "Aa", "1/4", "近亲结婚"],
    quiz: quiz(
      ["我国法律禁止近亲结婚，主要原因是", ["后代患隐性遗传病的机会增大", "近亲结婚不能生育", "违反风俗"], "后代患隐性遗传病的机会增大"],
      ["白化病是隐性遗传病，患者的基因组成是", ["aa", "Aa", "AA"], "aa"],
      ["表现正常的人，可能携带", ["隐性致病基因", "显性致病基因", "不携带任何基因"], "隐性致病基因"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.marks, Object.fromEntries(pedigree(seed).map(m => [m.id, pedigreeAnswer(m)])))) return "家族成员的基因组成判断不正确";
      if (d.prob !== "1/4") return "患病概率计算不正确";
      return d.cousin === "higher" ? null : "近亲结婚的影响判断不正确";
    },
  },
};
