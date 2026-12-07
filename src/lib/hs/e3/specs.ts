/** 人教版高中生物学选择性必修 3 的 13 个知识点：答案、结论与种子规则，只按种子与操作记录判定 */
import { answers, num, quiz, sameList, sameMap, sameSet, type LessonSpec } from "../../spec";
import {
  APP_ITEMS, BREWS, brewOf, btRate, CLAIMS, CLONE_ITEMS, CLONE_REASON_ANSWER, cloneLike, CULTURE_ANSWER, cutTask, ENG_ITEMS, faultOf, FAULTS, fateTarget, GE_ORDER,
  hybridOf, INDUSTRY_ORDER, insertSite, IVF_ORDER, MAB_ORDER, matchAnswer, nitritePeak, patternOf, PCR_ORDER, pcrTask, PE_ORDER, peLength, plateTask, PRODUCTS, ratioFate,
  RISKS, SELECT_ANSWER, selectTarget, splitEmbryos, STERILE_ITEMS, TISSUE_ORDER, TOOL_ITEMS, TRANSFER_ROLES, vectorEnzyme, WEAPON_ORDER, WEAPON_TRAIT_ANSWER, wineSwitch,
} from "./data";

export type He3Type = "e3ferment" | "e3microbe" | "e3industry" | "e3plant" | "e3animal" | "e3embryo" | "e3tools" | "e3steps" | "e3gmapp" | "e3protein"
  | "e3safety" | "e3clone" | "e3weapon";

export const HE3_LESSONS: Record<He3Type, LessonSpec> = {
  e3ferment: {
    tasks: 3, conclusion: ["酵母菌", "30～35 ℃", "灰绿色", "乳酸菌", "先增加后减少"],
    quiz: quiz(
      ["制作泡菜时，泡菜坛要用水密封坛口，主要是为了", ["创造无氧环境，利于乳酸菌发酵", "防止水分蒸发", "便于观察发酵情况"], "创造无氧环境，利于乳酸菌发酵"],
      ["果酒发酵后转入果醋发酵，需要改变的条件是", ["升高温度并通入无菌空气", "降低温度并密封", "加入大量蔗糖"], "升高温度并通入无菌空气"],
      ["当缺少糖源时，醋酸菌能将", ["乙醇转化为乙醛，再转化为乙酸", "乳酸转化为乙酸", "CO₂ 转化为乙酸"], "乙醇转化为乙醛，再转化为乙酸"],
    ),
    check: (seed, d) => {
      const b = BREWS[brewOf(seed)];
      if (d.microbe !== b.microbe || d.temp !== b.temp || d.o2 !== b.o2) return "发酵菌种或条件选择不正确";
      if (num(d.day) !== wineSwitch(seed) || d.reagent !== "dichromate") return "酒精开始产生的时间或检测试剂不正确";
      return num(d.peak) === nitritePeak(seed) && d.eat === "low" ? null : "亚硝酸盐含量变化的判断不正确";
    },
  },
  e3microbe: {
    tasks: 3, conclusion: ["灭菌", "30～300", "稀释涂布平板法", "唯一氮源", "偏低"],
    quiz: quiz(
      ["平板划线时，每次划线前后都要灼烧接种环，划线结束后灼烧的目的是", ["杀死残留的菌种，避免污染环境和感染操作者", "使接种环冷却", "让菌种更活跃"], "杀死残留的菌种，避免污染环境和感染操作者"],
      ["下列方法中，既能分离微生物又能计数的是", ["稀释涂布平板法", "平板划线法", "斜面培养法"], "稀释涂布平板法"],
      ["培养基一般都含有", ["水、碳源、氮源和无机盐", "只有葡萄糖和水", "抗生素和激素"], "水、碳源、氮源和无机盐"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.sterile, answers(STERILE_ITEMS))) return "消毒与灭菌的归类不正确";
      const p = plateTask(seed);
      if (num(d.dilution) !== p.k || num(d.mean) !== p.mean || num(d.total) !== p.total) return "菌落计数的稀释度选择或计算不正确";
      const [medium, indicator] = SELECT_ANSWER[selectTarget(seed)];
      return d.medium === medium && d.indicator === indicator ? null : "选择培养基或鉴别方法不正确";
    },
  },
  e3industry: {
    tasks: 3, conclusion: ["性状优良", "发酵罐内发酵", "中性和弱碱性", "提取、分离和纯化", "单细胞蛋白"],
    quiz: quiz(
      ["发酵工程的中心环节是", ["发酵罐内发酵", "选育菌种", "分离、提纯产物"], "发酵罐内发酵"],
      ["发酵工程中，培养基和发酵设备都必须经过严格的", ["灭菌", "消毒", "冷藏"], "灭菌"],
      ["用发酵工程生产的微生物肥料、微生物农药，体现了它在哪方面的应用", ["农牧业", "医药工业", "食品工业"], "农牧业"],
    ),
    check: (seed, d) => {
      if (!sameList(d.steps, INDUSTRY_ORDER)) return "发酵工程的基本环节排序不正确";
      if (d.fix !== FAULTS[faultOf(seed)].fix) return "发酵条件的调控措施不正确";
      return sameMap(d.products, answers(PRODUCTS)) ? null : "发酵产品的分离方法归类不正确";
    },
  },
  e3plant: {
    tasks: 3, conclusion: ["全能性", "愈伤组织", "根", "纤维素酶和果胶酶", "远缘杂交不亲和"],
    quiz: quiz(
      ["植物组织培养中，脱分化形成愈伤组织时一般", ["不需要光照", "需要强光照", "需要每天更换一次培养基"], "不需要光照"],
      ["用茎尖进行组织培养可以获得脱毒苗，是因为茎尖", ["病毒极少，甚至无病毒", "细胞全能性最低", "含有抗病毒基因"], "病毒极少，甚至无病毒"],
      ["诱导植物原生质体融合可以用", ["PEG 或电融合法", "灭活的病毒", "胰蛋白酶"], "PEG 或电融合法"],
    ),
    check: (seed, d) => {
      if (!sameList(d.steps, TISSUE_ORDER)) return "植物组织培养的步骤不正确";
      if (ratioFate(num(d.ratio)) !== fateTarget(seed)) return "生长素与细胞分裂素的比值不符合要求";
      const h = hybridOf(seed);
      return d.enzyme === "cellpect" && num(d.chrom) === h.na + h.nb ? null : "植物体细胞杂交的去壁方法或染色体数不正确";
    },
  },
  e3animal: {
    tasks: 3, conclusion: ["血清", "维持培养液的 pH", "杂交瘤细胞", "抗体检测", "细胞核"],
    quiz: quiz(
      ["动物细胞培养时，用胰蛋白酶处理组织的目的是", ["使组织分散成单个细胞", "杀死杂菌", "促进细胞分化"], "使组织分散成单个细胞"],
      ["单克隆抗体的优点是", ["能准确识别抗原的细微差异，可大量制备", "能识别所有抗原", "不需要细胞培养"], "能准确识别抗原的细微差异，可大量制备"],
      ["与植物原生质体融合相比，诱导动物细胞融合特有的方法是", ["灭活病毒诱导法", "PEG 融合法", "电融合法"], "灭活病毒诱导法"],
    ),
    check: (seed, d) => {
      if (!sameSet(d.conds, CULTURE_ANSWER)) return "动物细胞培养条件的判断不正确";
      if (!sameList(d.steps, MAB_ORDER) || d.first !== "hybrid") return "单克隆抗体的制备流程或第一次筛选不正确";
      return d.like === cloneLike(seed) && d.stage === "mii" ? null : "核移植的判断不正确";
    },
  },
  e3embryo: {
    tasks: 3, conclusion: ["获能", "MⅡ 期", "同期发情", "内细胞团", "免疫排斥"],
    quiz: quiz(
      ["受精过程中，防止多精入卵的屏障有", ["透明带反应和卵细胞膜反应", "顶体反应", "精子获能"], "透明带反应和卵细胞膜反应"],
      ["进行胚胎分割时，应选择发育良好、形态正常的", ["桑葚胚或囊胚", "受精卵", "原肠胚"], "桑葚胚或囊胚"],
      ["对囊胚做性别鉴定时，一般取", ["滋养层细胞", "内细胞团细胞", "透明带"], "滋养层细胞"],
    ),
    check: (seed, d) => {
      if (!sameList(d.steps, IVF_ORDER)) return "体外受精与胚胎移植的步骤不正确";
      if (d.split !== "icm" || num(d.offspring) !== splitEmbryos(seed) * 2) return "胚胎分割的操作或后代数不正确";
      return sameMap(d.roles, answers(TRANSFER_ROLES)) ? null : "供体与受体的分工不正确";
    },
  },
  e3tools: {
    tasks: 3, conclusion: ["特定的核苷酸序列", "磷酸二酯键", "黏性末端", "T4 DNA 连接酶", "质粒"],
    quiz: quiz(
      ["限制酶切割后形成的末端有", ["黏性末端和平末端", "只有黏性末端", "只有平末端"], "黏性末端和平末端"],
      ["作为基因工程的载体，质粒必须具备的条件之一是", ["有一个至多个限制酶切割位点", "能使受体细胞死亡", "含有大量蛋白质"], "有一个至多个限制酶切割位点"],
      ["E.coli DNA 连接酶与 T4 DNA 连接酶的区别是", ["前者只能连接黏性末端，后者还能连接平末端", "前者能连接平末端，后者不能", "两者都不能连接黏性末端"], "前者只能连接黏性末端，后者还能连接平末端"],
    ),
    check: (seed, d) => {
      if (num(d.cut) !== cutTask(seed).cut) return "限制酶的切割位置不正确";
      if (!sameSet(d.match, matchAnswer(vectorEnzyme(seed)))) return "能与载体连接的 DNA 片段判断不正确";
      return sameMap(d.tools, answers(TOOL_ITEMS)) ? null : "三种基本工具的特点归类不正确";
    },
  },
  e3steps: {
    tasks: 3, conclusion: ["基因表达载体的构建", "耐高温的 DNA 聚合酶", "引物", "标记基因", "农杆菌转化法"],
    quiz: quiz(
      ["基因表达载体中，RNA 聚合酶识别和结合的部位是", ["启动子", "终止子", "标记基因"], "启动子"],
      ["将目的基因导入动物细胞最常用的方法是", ["显微注射法", "农杆菌转化法", "用 Ca²⁺ 处理"], "显微注射法"],
      ["检测目的基因是否翻译出蛋白质，可用", ["抗原—抗体杂交", "PCR 扩增", "DNA 测序"], "抗原—抗体杂交"],
    ),
    check: (seed, d) => {
      if (!sameList(d.steps, GE_ORDER)) return "基因工程的基本操作程序排序不正确";
      const p = pcrTask(seed);
      if (!sameList(d.cycle, PCR_ORDER) || num(d.total) !== p.total || num(d.primers) !== p.primers) return "PCR 的过程或计算不正确";
      return d.pattern === patternOf(insertSite(seed)) ? null : "利用标记基因筛选的判断不正确";
    },
  },
  e3gmapp: {
    tasks: 3, conclusion: ["Bt 抗虫蛋白", "乳腺中特异表达的基因的启动子", "受精卵", "工程菌", "庇护所"],
    quiz: quiz(
      ["利用乳腺生物反应器生产药物，相比工程菌的优点之一是", ["能对蛋白质进行加工，产物更接近天然", "不需要导入目的基因", "所有细胞都能分泌药物"], "能对蛋白质进行加工，产物更接近天然"],
      ["转基因抗虫棉中的 Bt 基因来自", ["苏云金杆菌", "大肠杆菌", "棉铃虫"], "苏云金杆菌"],
      ["用基因工程方法生产凝乳酶，属于基因工程在哪方面的应用", ["食品工业", "农牧业", "医药卫生"], "食品工业"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.apps, answers(APP_ITEMS))) return "基因工程应用实例的归类不正确";
      if (d.promoter !== "milk" || d.cell !== "zygote") return "乳腺生物反应器的构建不正确";
      return num(d.rate) === btRate(seed) && d.refuge === "refuge" ? null : "抗虫效果计算或延缓抗性的措施不正确";
    },
  },
  e3protein: {
    tasks: 3, conclusion: ["预期的蛋白质功能", "基因", "氨基酸序列", "自然界没有", "第二代基因工程"],
    quiz: quiz(
      ["蛋白质工程中，直接改造的对象是", ["基因", "蛋白质分子", "氨基酸"], "基因"],
      ["蛋白质工程不直接改造蛋白质的原因之一是", ["改造后的基因可以遗传，蛋白质不能遗传", "蛋白质不含氨基酸", "蛋白质太小无法操作"], "改造后的基因可以遗传，蛋白质不能遗传"],
      ["蛋白质工程的流程与中心法则的方向", ["相反", "完全相同", "无关"], "相反"],
    ),
    check: (seed, d) => {
      if (!sameList(d.steps, PE_ORDER)) return "蛋白质工程的流程排序不正确";
      if (d.target !== "gene" || num(d.bases) !== peLength(seed) * 6) return "改造对象或基因碱基数的推算不正确";
      return sameMap(d.kinds, answers(ENG_ITEMS)) ? null : "蛋白质工程与基因工程的区分不正确";
    },
  },
  e3safety: {
    tasks: 3, conclusion: ["安全性评价", "标识", "食物安全", "生物安全", "趋利避害"],
    quiz: quiz(
      ["对待转基因技术，正确的态度是", ["理性看待，趋利避害", "全盘否定", "盲目推广"], "理性看待，趋利避害"],
      ["转基因生物的外源基因随花粉扩散到近缘野生植物，属于", ["生物安全问题", "食物安全问题", "伦理问题"], "生物安全问题"],
      ["判断转基因产品是否安全，应依据", ["科学的检测和评价", "网络传言", "个人感觉"], "科学的检测和评价"],
    ),
    check: (_seed, d) => {
      if (!sameMap(d.claims, answers(CLAIMS))) return "对转基因说法的判断不正确";
      if (!sameMap(d.risks, answers(RISKS))) return "安全性问题的归类不正确";
      return d.attitude === "balance" ? null : "对待转基因技术的态度不正确";
    },
  },
  e3clone: {
    tasks: 3, conclusion: ["独立生存的新个体", "用于治疗的细胞、组织或器官", "不赞成、不允许、不支持、不接受", "治疗性克隆", "不成熟"],
    quiz: quiz(
      ["中国政府对生殖性克隆人的态度是", ["不赞成、不允许、不支持、不接受任何生殖性克隆人实验", "有条件地支持", "不加干预"], "不赞成、不允许、不支持、不接受任何生殖性克隆人实验"],
      ["治疗性克隆与生殖性克隆的主要区别在于", ["目的不同", "都要把胚胎移入子宫", "所用的细胞核来源不同"], "目的不同"],
      ["我国对治疗性克隆的态度是", ["不反对，但要有效监控和严格审查", "全面禁止", "完全放开"], "不反对，但要有效监控和严格审查"],
    ),
    check: (_seed, d) => {
      if (!sameMap(d.kinds, answers(CLONE_ITEMS))) return "生殖性克隆与治疗性克隆的区分不正确";
      if (!sameSet(d.reasons, CLONE_REASON_ANSWER)) return "反对生殖性克隆人的理由判断不正确";
      return d.stance === "four" ? null : "我国政府立场的判断不正确";
    },
  },
  e3weapon: {
    tasks: 3, conclusion: ["《禁止生物武器公约》", "1984", "不发展、不生产、不储存", "扩散", "和平"],
    quiz: quiz(
      ["我国政府对生物武器的态度是", ["在任何情况下不发展、不生产、不储存生物武器", "可以为防御储存少量生物武器", "只反对别国使用"], "在任何情况下不发展、不生产、不储存生物武器"],
      ["生物武器的危害之一是", ["传染性强、影响范围广，难以防治", "只影响作战人员", "对生态环境没有影响"], "传染性强、影响范围广，难以防治"],
      ["生物技术应当用于", ["造福人类，维护和平", "制造武器", "无约束地研究"], "造福人类，维护和平"],
    ),
    check: (_seed, d) => {
      if (!sameSet(d.traits, WEAPON_TRAIT_ANSWER)) return "生物武器危害的判断不正确";
      if (!sameList(d.history, WEAPON_ORDER)) return "禁止生物武器的历程排序不正确";
      return d.stance === "never" ? null : "我国政府立场的判断不正确";
    },
  },
};
