/** 人教版高中生物学必修 1 的 19 个知识点：答案、结论与种子规则，只按种子与操作记录判定 */
import { answers, num, quiz, sameList, sameMap, sameSet, type LessonSpec } from "../../spec";
import {
  aminoAnswer, ATP_ITEMS, CELL_THEORY_ORDER, countTask, curveKind, DEATH_ITEMS, DIFFUSION_ITEMS, ELEMENTS, ENZYMES, enzymeOf, fatGrams, ENERGY, GENES, graftTask,
  HIGH_POWER_ORDER, imageAt, ION_SYMPTOMS, levelOrganism, LIPIDS, lightTask, MEMBRANE_ORDER, MICROBES, NA_ITEMS, NA_ORGANISMS, naOrganism, NUCLEUS_JOBS, ORGANELLE_JOBS,
  ORGANISMS, osmoTask, peptideTask, PHASE_ORDER, PHOSPHATE, phosphateOf, PIGMENT_ORDER, redCellArea, RESP_ANSWER, respTarget, rightReagent, ROOT_TIP_ORDER, sampleOf,
  SECRETION_ORDER, SHARED_ANSWER, STAGE_ITEMS, SUGARS, suddenAnswer, suddenOf, TOTIPOTENCY_ANSWER, TRANSPORT_ITEMS, AGING_ANSWER, WATER_ITEMS, yeastTask,
} from "./data";

export type Hb1Type = "h1cell" | "h1diverse" | "h1elements" | "h1water" | "h1sugar" | "h1protein" | "h1nucleic" | "h1membrane" | "h1organelle" | "h1nucleus"
  | "h1passive" | "h1active" | "h1enzyme" | "h1atp" | "h1resp" | "h1photo" | "h1mitosis" | "h1differ" | "h1aging";

export const HB1_LESSONS: Record<Hb1Type, LessonSpec> = {
  h1cell: {
    tasks: 3, conclusion: ["施莱登和施旺", "统一性", "老细胞", "细胞", "活细胞"],
    quiz: quiz(
      ["细胞学说揭示了", ["动物和植物的统一性", "动物和植物细胞的区别", "细胞为什么能产生新细胞"], "动物和植物的统一性"],
      ["下列生物中，一个细胞就是一个个体的是", ["草履虫", "冷箭竹", "大熊猫"], "草履虫"],
      ["新冠病毒没有细胞结构，它", ["只有寄生在活细胞中才能增殖", "能在培养基上独立繁殖", "属于生命系统最基本的层次"], "只有寄生在活细胞中才能增殖"],
    ),
    check: (seed, d) => {
      if (!sameList(d.theory, CELL_THEORY_ORDER)) return "细胞学说的建立过程排序不正确";
      if (!sameSet(d.levels, ORGANISMS[levelOrganism(seed)].levels)) return "生命系统结构层次判断不正确";
      return d.virus === "host" ? null : "病毒与细胞的关系判断不正确";
    },
  },
  h1diverse: {
    tasks: 3, conclusion: ["中央", "细准焦螺旋", "核膜", "核糖体", "统一性"],
    quiz: quiz(
      ["蓝细菌能进行光合作用，是因为细胞内含有", ["藻蓝素和叶绿素", "叶绿体", "线粒体"], "藻蓝素和叶绿素"],
      ["原核细胞与真核细胞最主要的区别是", ["有无以核膜为界限的细胞核", "有无细胞膜", "有无核糖体"], "有无以核膜为界限的细胞核"],
      ["用高倍镜观察时，视野中物像在右下方，应把装片向哪里移动", ["右下方", "左上方", "左下方"], "右下方"],
    ),
    check: (seed, d) => {
      if (!sameList(d.steps, HIGH_POWER_ORDER)) return "高倍镜的使用步骤不正确";
      if (d.move !== imageAt(seed)) return "移动装片的方向不正确";
      if (!sameMap(d.kinds, answers(MICROBES))) return "原核生物与真核生物的归类不正确";
      return sameSet(d.shared, SHARED_ANSWER) ? null : "原核细胞与真核细胞共有的结构判断不正确";
    },
  },
  h1elements: {
    tasks: 3, conclusion: ["大量", "斐林试剂", "水浴加热", "紫色", "蛋白质"],
    quiz: quiz(
      ["下列都属于微量元素的一组是", ["Fe、Mn、Zn", "Ca、Mg、K", "C、H、O"], "Fe、Mn、Zn"],
      ["检测花生子叶中的脂肪，用苏丹Ⅲ染液染色后应", ["用体积分数 50% 的酒精洗去浮色", "水浴加热", "先加 NaOH 溶液"], "用体积分数 50% 的酒精洗去浮色"],
      ["活细胞中含量最多的化合物是", ["水", "蛋白质", "糖类"], "水"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.elements, answers(ELEMENTS))) return "大量元素与微量元素的归类不正确";
      const s = sampleOf(seed), r = rightReagent(s);
      if (d.reagent !== r || (r === "fehling" && d.heat !== true)) return "检测所用的试剂或条件不正确";
      return d.most === "protein" ? null : "含量最多的有机物判断不正确";
    },
  },
  h1water: {
    tasks: 3, conclusion: ["自由水", "结合水", "降低", "化合物", "生命活动"],
    quiz: quiz(
      ["新鲜种子晒干时失去的水主要是", ["自由水", "结合水", "两者一样多"], "自由水"],
      ["哺乳动物血液中 Ca²⁺ 含量太低时，会出现", ["抽搐", "贫血", "肌无力"], "抽搐"],
      ["细胞中大多数无机盐以什么形式存在", ["离子", "化合物", "单质"], "离子"],
    ),
    check: (_seed, d) => {
      if (!sameMap(d.water, answers(WATER_ITEMS))) return "自由水和结合水的功能判断不正确";
      if (d.winter !== "down") return "越冬时自由水与结合水比值的变化判断不正确";
      return sameMap(d.ions, answers(ION_SYMPTOMS)) ? null : "无机盐与缺乏症的对应不正确";
    },
  },
  h1sugar: {
    tasks: 3, conclusion: ["葡萄糖", "纤维素", "脂肪", "磷脂", "固醇"],
    quiz: quiz(
      ["植物细胞特有的多糖是", ["淀粉和纤维素", "糖原", "几丁质"], "淀粉和纤维素"],
      ["等质量的脂肪比糖原彻底氧化放能多，是因为脂肪中", ["H 的比例高、O 的比例低", "C 的比例低", "含有 N 和 P"], "H 的比例高、O 的比例低"],
      ["人体肝脏和肌肉中储存的多糖是", ["糖原", "淀粉", "纤维素"], "糖原"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.sugars, answers(SUGARS))) return "糖类的归类不正确";
      if (num(d.energy) !== fatGrams(seed) * ENERGY.fat) return "脂肪释放的能量计算不正确";
      return sameMap(d.lipids, answers(LIPIDS)) ? null : "脂质的种类与功能对应不正确";
    },
  },
  h1protein: {
    tasks: 3, conclusion: ["同一个碳原子", "脱水缩合", "肽键", "空间结构", "多样性"],
    quiz: quiz(
      ["组成人体蛋白质的氨基酸有多少种", ["21 种", "8 种", "64 种"], "21 种"],
      ["连接两个氨基酸的化学键叫", ["肽键", "氢键", "磷酸二酯键"], "肽键"],
      ["鸡蛋煮熟后容易消化，是因为高温", ["使蛋白质的空间结构变得伸展、松散", "使肽键断裂成氨基酸", "使蛋白质变成糖类"], "使蛋白质的空间结构变得伸展、松散"],
    ),
    check: (seed, d) => {
      if (!sameSet(d.amino, aminoAnswer(seed))) return "氨基酸的判断不正确";
      const t = peptideTask(seed);
      if (num(d.bonds) !== t.bonds || num(d.mass) !== t.mass) return "肽键数或蛋白质相对分子质量计算不正确";
      return d.denature === "shape" ? null : "蛋白质变性的判断不正确";
    },
  },
  h1nucleic: {
    tasks: 3, conclusion: ["核苷酸", "脱氧核糖", "U", "排列顺序", "DNA"],
    quiz: quiz(
      ["组成 DNA 的基本单位是", ["脱氧核苷酸", "核糖核苷酸", "氨基酸"], "脱氧核苷酸"],
      ["HIV 的遗传物质是", ["RNA", "DNA", "蛋白质"], "RNA"],
      ["豌豆叶肉细胞中，含有碱基 A、G、C、T 的核苷酸共有", ["7 种", "4 种", "8 种"], "7 种"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.na, answers(NA_ITEMS))) return "DNA 与 RNA 的比较不正确";
      const o = NA_ORGANISMS[naOrganism(seed)];
      if (num(d.bases) !== o.bases || num(d.nucleotides) !== o.nucleotides) return "碱基或核苷酸的种类数不正确";
      return d.info === "order" ? null : "遗传信息储存方式的判断不正确";
    },
  },
  h1membrane: {
    tasks: 3, conclusion: ["磷脂双分子层", "蛋白质", "流动性", "选择透过性", "糖被"],
    quiz: quiz(
      ["细胞膜的主要成分是", ["脂质和蛋白质", "糖类和核酸", "蛋白质和核酸"], "脂质和蛋白质"],
      ["人鼠细胞融合实验说明", ["细胞膜具有流动性", "细胞膜具有选择透过性", "细胞膜由磷脂双分子层构成"], "细胞膜具有流动性"],
      ["与细胞表面识别、信息传递关系密切的是", ["糖被", "磷脂", "胆固醇"], "糖被"],
    ),
    check: (seed, d) => {
      if (!sameList(d.history, MEMBRANE_ORDER)) return "细胞膜结构的探索历程排序不正确";
      if (num(d.area) !== redCellArea(seed)) return "红细胞表面积推算不正确";
      return d.fusion === "flow" ? null : "人鼠细胞融合实验的结论不正确";
    },
  },
  h1organelle: {
    tasks: 3, conclusion: ["核糖体", "内质网", "高尔基体", "线粒体", "生物膜系统"],
    quiz: quiz(
      ["既有双层膜、又含有 DNA 的细胞器是", ["线粒体和叶绿体", "内质网和高尔基体", "核糖体和中心体"], "线粒体和叶绿体"],
      ["分泌蛋白在细胞内运输时，膜面积基本不变的是", ["高尔基体", "内质网", "细胞膜"], "高尔基体"],
      ["被称为“消化车间”的细胞器是", ["溶酶体", "液泡", "核糖体"], "溶酶体"],
    ),
    check: (_seed, d) => {
      if (!sameMap(d.jobs, answers(ORGANELLE_JOBS))) return "细胞器的功能对应不正确";
      if (!sameList(d.path, SECRETION_ORDER)) return "分泌蛋白的合成和运输途径不正确";
      return sameSet(d.nomem, ["ribo", "centro"]) ? null : "无膜细胞器判断不正确";
    },
  },
  h1nucleus: {
    tasks: 3, conclusion: ["细胞核", "核孔", "染色质", "遗传信息库", "控制中心"],
    quiz: quiz(
      ["染色质和染色体的关系是", ["同样的物质在细胞不同时期的两种存在状态", "两种不同的物质", "染色体由染色质和 RNA 组成"], "同样的物质在细胞不同时期的两种存在状态"],
      ["蛋白质合成旺盛的细胞中，往往", ["核孔数目多、核仁较大", "核膜层数多", "没有核仁"], "核孔数目多、核仁较大"],
      ["哺乳动物成熟的红细胞没有细胞核，所以", ["寿命较短，不能分裂", "能无限增殖", "能合成大量蛋白质"], "寿命较短，不能分裂"],
    ),
    check: (seed, d) => {
      if (d.cap !== graftTask(seed).root) return "伞藻嫁接实验的结果判断不正确";
      if (!sameMap(d.parts, answers(NUCLEUS_JOBS))) return "细胞核各部分的功能对应不正确";
      return d.center === "control" ? null : "细胞核功能的判断不正确";
    },
  },
  h1passive: {
    tasks: 3, conclusion: ["半透膜", "浓度差", "原生质层", "大于", "转运蛋白"],
    quiz: quiz(
      ["成熟植物细胞的原生质层包括", ["细胞膜、液泡膜和两层膜之间的细胞质", "细胞壁、细胞膜和细胞质", "细胞膜和细胞核"], "细胞膜、液泡膜和两层膜之间的细胞质"],
      ["自由扩散和协助扩散的共同点是", ["顺浓度梯度运输，不消耗能量", "都需要转运蛋白", "都消耗 ATP"], "顺浓度梯度运输，不消耗能量"],
      ["发生质壁分离的细胞，放入清水后又复原，说明细胞", ["是活细胞", "已经死亡", "没有液泡"], "是活细胞"],
    ),
    check: (seed, d) => {
      if (d.level !== osmoTask(seed).answer) return "渗透装置液面变化判断不正确";
      if (!sameList(d.plasmolysis, ["sucrose", "water"])) return "质壁分离与复原的操作不正确";
      return sameMap(d.diffusion, answers(DIFFUSION_ITEMS)) ? null : "自由扩散与协助扩散的归类不正确";
    },
  },
  h1active: {
    tasks: 3, conclusion: ["逆浓度梯度", "载体蛋白", "能量", "流动性", "胞吐"],
    quiz: quiz(
      ["加入呼吸抑制剂后，明显受影响的运输方式是", ["主动运输", "自由扩散", "协助扩散"], "主动运输"],
      ["胞吞、胞吐体现了细胞膜", ["具有一定的流动性", "具有全透性", "由磷脂单层构成"], "具有一定的流动性"],
      ["载体蛋白与通道蛋白的区别之一是", ["载体蛋白每次转运都会发生自身构象的改变", "通道蛋白要与被转运的分子结合", "载体蛋白只转运水"], "载体蛋白每次转运都会发生自身构象的改变"],
    ),
    check: (seed, d) => {
      if (d.curve !== curveKind(seed)) return "运输速率曲线对应的运输方式判断不正确";
      if (!sameMap(d.transport, answers(TRANSPORT_ITEMS))) return "物质运输方式的归类不正确";
      return d.inhibitor === "active" ? null : "呼吸抑制剂影响的判断不正确";
    },
  },
  h1enzyme: {
    tasks: 3, conclusion: ["活化能", "高效性", "专一性", "最适", "空间结构"],
    quiz: quiz(
      ["绝大多数酶的化学本质是", ["蛋白质", "RNA", "脂质"], "蛋白质"],
      ["保存酶制剂应在", ["低温、最适 pH 条件下", "最适温度条件下", "高温条件下"], "低温、最适 pH 条件下"],
      ["胃蛋白酶进入小肠后不再起作用，是因为", ["小肠中 pH 偏碱，胃蛋白酶失活", "小肠温度太低", "小肠中没有蛋白质"], "小肠中 pH 偏碱，胃蛋白酶失活"],
    ),
    check: (seed, d) => {
      if (d.best !== "liver") return "过氧化氢分解最快的一组判断不正确";
      if (num(d.optimum) !== ENZYMES[enzymeOf(seed)].optimum) return "最适 pH 判断不正确";
      return d.reagent === "fehling" ? null : "检测专一性所用的试剂不正确";
    },
  },
  h1atp: {
    tasks: 3, conclusion: ["腺苷", "特殊的化学键", "远离", "ADP", "能量货币"],
    quiz: quiz(
      ["ATP 的结构简式是", ["A—P～P～P", "A～P～P～P", "A—P—P～P"], "A—P～P～P"],
      ["ATP 与 ADP 相互转化", ["时刻不停地发生并处于动态平衡", "只在细胞分裂时发生", "所需的酶相同"], "时刻不停地发生并处于动态平衡"],
      ["植物细胞合成 ATP 的能量来自", ["细胞呼吸和光合作用", "只来自细胞呼吸", "ATP 的水解"], "细胞呼吸和光合作用"],
    ),
    check: (seed, d) => {
      if (d.bond !== "far") return "ATP 水解时断裂的化学键判断不正确";
      if (!sameMap(d.atp, answers(ATP_ITEMS))) return "ATP 合成与水解的归类不正确";
      return num(d.bonds) === PHOSPHATE[phosphateOf(seed)].bonds ? null : "特殊化学键的数目不正确";
    },
  },
  h1resp: {
    tasks: 3, conclusion: ["线粒体", "CO₂", "酒精", "细胞质基质", "少量"],
    quiz: quiz(
      ["有氧呼吸产生的水中的氧来自", ["O₂", "葡萄糖", "丙酮酸"], "O₂"],
      ["人在剧烈运动时，肌肉细胞无氧呼吸的产物是", ["乳酸", "酒精和 CO₂", "CO₂ 和水"], "乳酸"],
      ["储存水果、蔬菜时应", ["低温、低氧、适宜湿度", "高温、无氧、干燥", "高温、高氧"], "低温、低氧、适宜湿度"],
    ),
    check: (seed, d) => {
      const [reagent, color] = RESP_ANSWER[respTarget(seed)];
      if (d.reagent !== reagent || d.color !== color) return "检测产物的试剂或颜色变化不正确";
      if (!sameMap(d.stages, answers(STAGE_ITEMS))) return "细胞呼吸各阶段的场所不正确";
      return num(d.times) === yeastTask(seed).times ? null : "葡萄糖消耗量的计算不正确";
    },
  },
  h1photo: {
    tasks: 3, conclusion: ["无水乙醇", "胡萝卜素", "类囊体薄膜", "叶绿体基质", "光补偿点"],
    quiz: quiz(
      ["研磨绿叶时加入碳酸钙的作用是", ["防止研磨中色素被破坏", "使研磨更充分", "溶解色素"], "防止研磨中色素被破坏"],
      ["光反应为暗反应提供", ["ATP 和 NADPH", "CO₂ 和 H₂O", "C₅ 和 ADP"], "ATP 和 NADPH"],
      ["叶绿素主要吸收", ["红光和蓝紫光", "绿光", "黄光"], "红光和蓝紫光"],
    ),
    check: (seed, d) => {
      if (!sameList(d.pigments, PIGMENT_ORDER)) return "色素带的顺序不正确";
      if (num(d.comp) !== lightTask(seed).comp) return "光补偿点判断不正确";
      return d.c3 === suddenAnswer(suddenOf(seed)) ? null : "C₃ 和 C₅ 含量变化判断不正确";
    },
  },
  h1mitosis: {
    tasks: 3, conclusion: ["间期", "着丝粒", "赤道板", "解离", "分生区"],
    quiz: quiz(
      ["观察有丝分裂时，视野中数目最多的是处于哪个时期的细胞", ["间期", "中期", "后期"], "间期"],
      ["动植物细胞有丝分裂的区别之一在于", ["末期细胞质的分裂方式不同", "染色体复制的方式不同", "后期着丝粒是否分裂"], "末期细胞质的分裂方式不同"],
      ["观察染色体形态和数目的最佳时期是", ["中期", "前期", "末期"], "中期"],
    ),
    check: (seed, d) => {
      if (!sameList(d.phases, PHASE_ORDER)) return "细胞周期各时期的排序不正确";
      if (!sameList(d.roottip, ROOT_TIP_ORDER)) return "根尖装片的制作步骤不正确";
      const t = countTask(seed);
      return num(d.chrom) === t.chrom && num(d.dna) === t.dna ? null : "染色体数或核 DNA 数不正确";
    },
  },
  h1differ: {
    tasks: 3, conclusion: ["选择性表达", "遗传物质", "全能性", "细胞核", "干细胞"],
    quiz: quiz(
      ["同一个人的神经细胞与肌细胞形态功能不同，根本原因是", ["基因的选择性表达", "所含的遗传物质不同", "细胞器种类完全不同"], "基因的选择性表达"],
      ["细胞分化一般是", ["持久、稳定、不可逆的", "可以随时逆转的", "只发生在胚胎时期的"], "持久、稳定、不可逆的"],
      ["一般来说，全能性最高的细胞是", ["受精卵", "神经细胞", "红细胞"], "受精卵"],
    ),
    check: (_seed, d) => {
      if (d.essence !== "express") return "细胞分化实质的判断不正确";
      if (!sameMap(d.genes, answers(GENES))) return "基因表达情况的归类不正确";
      return sameSet(d.totipotent, TOTIPOTENCY_ANSWER) ? null : "体现全能性的实例判断不正确";
    },
  },
  h1aging: {
    tasks: 3, conclusion: ["降低", "增大", "凋亡", "基因", "端粒"],
    quiz: quiz(
      ["老年人头发变白，主要是因为", ["细胞中酪氨酸酶活性降低", "细胞中缺少酪氨酸酶基因", "细胞全部死亡"], "细胞中酪氨酸酶活性降低"],
      ["细胞凋亡是", ["由基因决定的细胞自动结束生命的过程", "不利因素导致的细胞损伤和死亡", "对生物体有害的"], "由基因决定的细胞自动结束生命的过程"],
      ["细胞自噬时，分解受损细胞器的是", ["溶酶体", "核糖体", "中心体"], "溶酶体"],
    ),
    check: (_seed, d) => {
      if (!sameSet(d.aging, AGING_ANSWER)) return "衰老细胞特征的判断不正确";
      if (!sameMap(d.death, answers(DEATH_ITEMS))) return "细胞凋亡与细胞坏死的归类不正确";
      return d.theory === "telomere" ? null : "细胞衰老学说的判断不正确";
    },
  },
};
