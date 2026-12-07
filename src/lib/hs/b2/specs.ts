/** 人教版高中生物学必修 2 的 18 个知识点：答案、结论与种子规则，只按种子与操作记录判定 */
import { answers, num, quiz, sameList, sameMap, sameSet, type LessonSpec } from "../../spec";
import {
  alleleOf, alleleTarget, averyAnswer, averyEnzyme, bandOf, baseTask, chromSetTask, colorTask, complement, COEVO_ANSWER, counselOf, COUNSEL, crossOf, CROSSES, cytcOrder,
  dihybridTask, DISEASES, DIVERSITY, DNA_FEATURE_ANSWER, EVIDENCE, FLOWS, flyTask, freqTask, GAMETE_QS, gameteQ, GENE_SCALE_ORDER, geneSize, GRIFFITH, HISTORY_ORDER, hwTask,
  meioCount, MEIOSIS_ORDER, mendelTask, mesGen, methylTask, METHODS, mothTask, mrnaOf, MUT_TRAIT_ANSWER, mutationTask, pedigreeOf, PHAGE_ANSWER, phageLabel, phenoOf,
  POLLINATION_ORDER, punnettCells, REPL_ANSWER, replTask, SEEDLESS_ORDER, seqKinds, SPECIATION_ORDER, strandOf, STRUCT_VARS, surveyAnswer, surveyOf, templateOf, VAR_SOURCES, VIEWS, WAYS,
  peptideOf,
} from "./data";

export type Hb2Type = "h2mendel1" | "h2mendel2" | "h2meiosis" | "h2genechrom" | "h2sexlink" | "h2dnamaterial" | "h2dnastruct" | "h2replication" | "h2gene"
  | "h2express" | "h2trait" | "h2mutation" | "h2chromvar" | "h2disease" | "h2ancestor" | "h2selection" | "h2genefreq" | "h2coevo";

export const HB2_LESSONS: Record<Hb2Type, LessonSpec> = {
  h2mendel1: {
    tasks: 3, conclusion: ["相对性状", "性状分离", "彼此分离", "配子", "1∶1"],
    quiz: quiz(
      ["豌豆适合作为遗传实验材料，主要因为它", ["自花传粉、闭花受粉，自然状态下一般是纯种", "植株高大，便于观察", "一年能繁殖多代"], "自花传粉、闭花受粉，自然状态下一般是纯种"],
      ["孟德尔用来检验假说的方法是", ["测交", "自交", "正交和反交"], "测交"],
      ["杂合子 Aa 自交，后代中纯合子占", ["1/2", "1/4", "3/4"], "1/2"],
    ),
    check: (seed, d) => {
      if (!sameList(d.steps, POLLINATION_ORDER)) return "人工异花传粉的步骤不正确";
      if (num(d.dominant) !== mendelTask(seed).dominant) return "F₂ 中显性个体数推算不正确";
      return d.ratio === CROSSES[crossOf(seed)] ? null : "杂交后代的性状比例判断不正确";
    },
  },
  h2mendel2: {
    tasks: 3, conclusion: ["9∶3∶3∶1", "自由组合", "非等位基因", "表型", "基因型"],
    quiz: quiz(
      ["YyRr 自交，后代中与亲本表型相同的个体占", ["9/16", "3/16", "1/16"], "9/16"],
      ["AaBb 与 aabb 测交（两对基因独立遗传），后代表型之比为", ["1∶1∶1∶1", "9∶3∶3∶1", "3∶1"], "1∶1∶1∶1"],
      ["基因型为 AaBb 的个体（两对基因独立遗传）能产生几种配子", ["4 种", "2 种", "16 种"], "4 种"],
    ),
    check: (seed, d) => {
      if (!sameSet(d.cells, punnettCells(phenoOf(seed)))) return "棋盘格中某种表型的格子没有找对";
      if (num(d.count) !== dihybridTask(seed).count) return "两对相对性状的株数计算不正确";
      return d.essence === "nonhomo" ? null : "自由组合定律实质的判断不正确";
    },
  },
  h2meiosis: {
    tasks: 3, conclusion: ["减少一半", "联会", "同源染色体", "着丝粒", "受精作用"],
    quiz: quiz(
      ["减数分裂过程中，染色体数目减半发生在", ["减数分裂Ⅰ", "减数分裂Ⅱ", "间期"], "减数分裂Ⅰ"],
      ["一个四分体含有", ["2 条染色体、4 条染色单体", "4 条染色体、4 条染色单体", "4 条染色体、8 条染色单体"], "2 条染色体、4 条染色单体"],
      ["受精卵中的遗传物质", ["细胞核中的一半来自父方、一半来自母方", "全部来自母方", "细胞质中的一半来自父方"], "细胞核中的一半来自父方、一半来自母方"],
    ),
    check: (seed, d) => {
      if (!sameList(d.phases, MEIOSIS_ORDER)) return "减数分裂各时期的顺序不正确";
      const t = meioCount(seed);
      if (num(d.chrom) !== t.chrom || num(d.dna) !== t.dna) return "染色体数或核 DNA 数不正确";
      return num(d.gametes) === GAMETE_QS[gameteQ(seed)][1] ? null : "配子的种类或数目不正确";
    },
  },
  h2genechrom: {
    tasks: 3, conclusion: ["类比推理", "假说—演绎法", "X", "线性", "等位基因"],
    quiz: quiz(
      ["摩尔根证明基因在染色体上，所用的实验材料是", ["果蝇", "豌豆", "玉米"], "果蝇"],
      ["一条染色体上有许多个基因，基因在染色体上", ["呈线性排列", "随机分散", "成对排列"], "呈线性排列"],
      ["萨顿提出“基因在染色体上”的依据是", ["基因与染色体的行为存在明显的平行关系", "用果蝇杂交实验证明", "在显微镜下看到了基因"], "基因与染色体的行为存在明显的平行关系"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.methods, answers(METHODS))) return "科学家与研究方法的对应不正确";
      if (num(d.white) !== flyTask(seed).white || d.sex !== "male") return "F₂ 白眼果蝇的数量或性别判断不正确";
      return d.allele === alleleOf(alleleTarget(seed)) ? null : "等位基因的位置判断不正确";
    },
  },
  h2sexlink: {
    tasks: 3, conclusion: ["性染色体", "交叉遗传", "男性", "ZW", "芦花"],
    quiz: quiz(
      ["男性红绿色盲患者的致病基因来自", ["母亲", "父亲", "祖父"], "母亲"],
      ["抗维生素 D 佝偻病是伴 X 染色体显性遗传病，其特点是", ["女性患者多于男性患者", "男性患者多于女性患者", "只有男性患病"], "女性患者多于男性患者"],
      ["鸡的性别决定方式中，雌鸡的性染色体组成是", ["ZW", "ZZ", "XY"], "ZW"],
    ),
    check: (seed, d) => {
      if (d.mode !== pedigreeOf(seed)) return "系谱图中遗传方式的判断不正确";
      if (num(d.percent) !== colorTask(seed).percent) return "红绿色盲的患病概率计算不正确";
      return d.cross === "barredHen" ? null : "早期鉴别雏鸡雌雄的杂交组合不正确";
    },
  },
  h2dnamaterial: {
    tasks: 3, conclusion: ["转化因子", "DNA", "³⁵S", "³²P", "主要的遗传物质"],
    quiz: quiz(
      ["T2 噬菌体侵染大肠杆菌时，进入细菌体内的是", ["噬菌体的 DNA", "噬菌体的蛋白质外壳", "整个噬菌体"], "噬菌体的 DNA"],
      ["烟草花叶病毒的遗传物质是", ["RNA", "DNA", "蛋白质"], "RNA"],
      ["艾弗里实验中，每个实验组特异性地去除一种物质，利用了", ["减法原理", "加法原理", "同位素标记"], "减法原理"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.mice, answers(GRIFFITH))) return "格里菲思实验中小鼠的存活情况判断不正确";
      if (d.transform !== averyAnswer(averyEnzyme(seed))) return "艾弗里实验中是否发生转化判断不正确";
      const a = PHAGE_ANSWER[phageLabel(seed)];
      return d.where === a.where && d.progeny === a.progeny ? null : "噬菌体侵染实验中放射性的位置判断不正确";
    },
  },
  h2dnastruct: {
    tasks: 3, conclusion: ["反向平行", "脱氧核糖和磷酸", "氢键", "A 与 T", "50%"],
    quiz: quiz(
      ["DNA 双螺旋结构模型是谁构建的", ["沃森和克里克", "孟德尔", "摩尔根"], "沃森和克里克"],
      ["DNA 分子中 G 与 C 含量越高，结构越稳定，是因为 G—C 之间有", ["3 个氢键", "2 个氢键", "1 个肽键"], "3 个氢键"],
      ["双链 DNA 中，(A+G)/(T+C) 的值", ["等于 1", "大于 1", "因生物而异"], "等于 1"],
    ),
    check: (seed, d) => {
      if (d.strand !== complement(strandOf(seed))) return "互补链的碱基不正确";
      const t = baseTask(seed);
      if (num(d.g) !== t.g || num(d.hbonds) !== t.hbonds) return "碱基比例或氢键数计算不正确";
      return sameSet(d.features, DNA_FEATURE_ANSWER) ? null : "DNA 结构特点的判断不正确";
    },
  },
  h2replication: {
    tasks: 3, conclusion: ["半保留复制", "解旋", "DNA 聚合酶", "边解旋边复制", "碱基互补配对"],
    quiz: quiz(
      ["一个 DNA 分子复制 3 次，含最初母链的 DNA 分子有", ["2 个", "1 个", "8 个"], "2 个"],
      ["DNA 复制主要发生在", ["细胞分裂前的间期", "分裂期", "受精时"], "细胞分裂前的间期"],
      ["DNA 能准确复制，原因之一是", ["碱基互补配对保证复制准确进行", "DNA 是单链结构", "复制不需要酶"], "碱基互补配对保证复制准确进行"],
    ),
    check: (seed, d) => {
      if (d.band !== bandOf(mesGen(seed))) return "密度梯度离心的条带位置判断不正确";
      const t = replTask(seed);
      if (num(d.total) !== t.total || num(d.need) !== t.need) return "复制后的 DNA 数或所需游离脱氧核苷酸数计算不正确";
      return sameSet(d.needs, REPL_ANSWER) ? null : "DNA 复制的条件判断不正确";
    },
  },
  h2gene: {
    tasks: 3, conclusion: ["遗传效应", "许多", "脱氧核苷酸", "排列顺序", "RNA"],
    quiz: quiz(
      ["染色体、DNA 与基因的关系是", ["染色体是 DNA 的主要载体，基因通常是有遗传效应的 DNA 片段", "基因是染色体的主要载体", "一个 DNA 分子只有一个基因"], "染色体是 DNA 的主要载体，基因通常是有遗传效应的 DNA 片段"],
      ["DNA 分子具有特异性，取决于", ["特定的碱基排列顺序", "脱氧核糖与磷酸的交替排列", "双螺旋结构"], "特定的碱基排列顺序"],
      ["把水母的绿色荧光蛋白基因转入小鼠，小鼠在紫外线下发出绿色荧光，说明", ["基因具有遗传效应", "基因不能在其他生物中表达", "荧光来自小鼠自身"], "基因具有遗传效应"],
    ),
    check: (seed, d) => {
      if (!sameList(d.order, GENE_SCALE_ORDER)) return "脱氧核苷酸、基因、DNA 和染色体的层次关系不正确";
      if (num(d.kinds) !== seqKinds(seed).kinds) return "碱基对排列方式的种数计算不正确";
      return d.why === "rna" ? null : "“通常是”的原因判断不正确";
    },
  },
  h2express: {
    tasks: 3, conclusion: ["转录", "RNA 聚合酶", "翻译", "密码子", "tRNA"],
    quiz: quiz(
      ["转录的主要场所是", ["细胞核", "核糖体", "细胞质基质"], "细胞核"],
      ["反密码子位于", ["tRNA 上", "mRNA 上", "DNA 上"], "tRNA 上"],
      ["一个 mRNA 分子上可以相继结合多个核糖体，意义是", ["少量 mRNA 可以迅速合成大量蛋白质", "合成多种不同的蛋白质", "加快转录速度"], "少量 mRNA 可以迅速合成大量蛋白质"],
    ),
    check: (seed, d) => {
      if (d.template !== templateOf(seed) || d.mrna !== mrnaOf(seed).join("")) return "转录得到的 mRNA 不正确";
      if (!sameList(d.peptide, peptideOf(seed))) return "翻译得到的氨基酸序列不正确";
      return num(d.bases) === geneSize(seed).bases ? null : "基因中碱基数的计算不正确";
    },
  },
  h2trait: {
    tasks: 3, conclusion: ["逆转录", "酶的合成", "蛋白质的结构", "表观遗传", "环境"],
    quiz: quiz(
      ["同卵双胞胎的 DNA 序列相同，表型却有差异，可能与下列哪项有关", ["DNA 甲基化等表观遗传修饰", "基因突变一定发生", "染色体数目不同"], "DNA 甲基化等表观遗传修饰"],
      ["HIV 侵入宿主细胞后，能以 RNA 为模板合成 DNA，这一过程叫", ["逆转录", "转录", "翻译"], "逆转录"],
      ["人的身高受多个基因控制，也受营养等影响，说明", ["基因与性状并不是简单的一一对应关系", "一个基因只控制一种性状", "性状与环境无关"], "基因与性状并不是简单的一一对应关系"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.flows, answers(FLOWS))) return "中心法则各过程的发生情况判断不正确";
      if (!sameMap(d.ways, answers(WAYS))) return "基因控制性状的方式归类不正确";
      return d.yellow === methylTask(seed).yellow && d.epi === "epi" ? null : "甲基化与毛色的关系判断不正确";
    },
  },
  h2mutation: {
    tasks: 3, conclusion: ["替换、增添或缺失", "碱基序列", "不定向", "基因重组", "非同源染色体"],
    quiz: quiz(
      ["镰状细胞贫血的根本原因是", ["血红蛋白基因中一个碱基对被替换", "血红蛋白中一个氨基酸被替换", "缺铁"], "血红蛋白基因中一个碱基对被替换"],
      ["基因突变一定会改变", ["基因的碱基序列", "生物的性状", "蛋白质的氨基酸序列"], "基因的碱基序列"],
      ["能够产生新基因的变异是", ["基因突变", "基因重组", "染色体数目变异"], "基因突变"],
    ),
    check: (seed, d) => {
      const t = mutationTask(seed);
      if (d.kind !== t.kind || d.effect !== t.effect) return "基因突变的类型或影响判断不正确";
      if (!sameMap(d.sources, answers(VAR_SOURCES))) return "基因突变与基因重组的归类不正确";
      return sameSet(d.traits, MUT_TRAIT_ANSWER) ? null : "基因突变特点的判断不正确";
    },
  },
  h2chromvar: {
    tasks: 3, conclusion: ["染色体组", "秋水仙素", "纺锤体", "联会紊乱", "单倍体"],
    quiz: quiz(
      ["猫叫综合征属于", ["染色体结构变异", "染色体数目变异", "基因突变"], "染色体结构变异"],
      ["单倍体育种的优点是", ["能明显缩短育种年限", "能产生新基因", "后代一定是多倍体"], "能明显缩短育种年限"],
      ["与二倍体相比，多倍体植株常常", ["茎秆粗壮，叶片、果实和种子较大", "植株弱小，高度不育", "一定不能结种子"], "茎秆粗壮，叶片、果实和种子较大"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.types, answers(STRUCT_VARS))) return "染色体结构变异类型的判断不正确";
      const t = chromSetTask(seed);
      if (num(d.sets) !== t.sets || num(d.per) !== t.per || d.ploidy !== t.ploidy) return "染色体组数或倍性判断不正确";
      return sameList(d.steps, SEEDLESS_ORDER) ? null : "培育无子西瓜的步骤不正确";
    },
  },
  h2disease: {
    tasks: 3, conclusion: ["遗传物质", "单基因", "多基因", "21", "产前诊断"],
    quiz: quiz(
      ["唐氏综合征属于", ["染色体异常遗传病", "单基因遗传病", "多基因遗传病"], "染色体异常遗传病"],
      ["我国婚姻法禁止近亲结婚，主要是因为近亲结婚", ["后代患隐性遗传病的机会大大增加", "后代一定患遗传病", "会导致染色体变异"], "后代患隐性遗传病的机会大大增加"],
      ["人类基因组计划需要测定人类的", ["24 条染色体（22 条常染色体 + X + Y）的 DNA 序列", "23 条染色体", "46 条染色体"], "24 条染色体（22 条常染色体 + X + Y）的 DNA 序列"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.kinds, answers(DISEASES))) return "遗传病类型的归类不正确";
      if (num(d.percent) !== COUNSEL[counselOf(seed)][1]) return "遗传咨询中的患病概率计算不正确";
      return d.where === surveyAnswer(surveyOf(seed)) ? null : "调查遗传病的范围选择不正确";
    },
  },
  h2ancestor: {
    tasks: 3, conclusion: ["化石", "直接", "同源器官", "胚胎", "越近"],
    quiz: quiz(
      ["研究生物进化最直接、最重要的证据是", ["化石", "比较解剖学", "胚胎学"], "化石"],
      ["人和鱼的早期胚胎都有鳃裂，说明", ["人和鱼有共同的祖先", "人是由鱼直接变来的", "人的胚胎会长出鳃"], "人和鱼有共同的祖先"],
      ["不同生物 DNA 序列的相似程度越高，说明", ["亲缘关系越近", "亲缘关系越远", "生活环境越相似"], "亲缘关系越近"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.evidence, answers(EVIDENCE))) return "进化证据的归类不正确";
      if (!sameList(d.order, cytcOrder(seed))) return "按细胞色素 c 差异排列的亲缘关系不正确";
      return d.direct === "fossil" ? null : "最直接的进化证据判断不正确";
    },
  },
  h2selection: {
    tasks: 3, conclusion: ["用进废退", "过度繁殖", "适者生存", "选择", "定向"],
    quiz: quiz(
      ["达尔文自然选择学说的局限性之一是", ["不能科学地解释遗传和变异的本质", "否认了生物在进化", "认为生物是神创造的"], "不能科学地解释遗传和变异的本质"],
      ["适应的形成是", ["自然选择的结果", "生物主动适应环境的结果", "用进废退的结果"], "自然选择的结果"],
      ["长期使用同一种抗生素，细菌的抗药性增强，是因为", ["抗生素对细菌的抗药性变异进行了选择", "抗生素使细菌产生了抗药性变异", "细菌主动适应了抗生素"], "抗生素对细菌的抗药性变异进行了选择"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.views, answers(VIEWS))) return "拉马克与达尔文观点的归类不正确";
      if (num(d.dark) !== mothTask(seed).percent) return "黑色桦尺蛾所占比例计算不正确";
      return d.why === "select" ? null : "抗药性增强的原因判断不正确";
    },
  },
  h2genefreq: {
    tasks: 3, conclusion: ["种群", "基因库", "基因频率", "生殖隔离", "隔离"],
    quiz: quiz(
      ["生物进化的实质是", ["种群基因频率的改变", "个体性状的改变", "环境的改变"], "种群基因频率的改变"],
      ["东北虎和华南虎属于同一物种，是因为它们之间", ["没有生殖隔离", "没有地理隔离", "形态完全相同"], "没有生殖隔离"],
      ["马和驴杂交产生的骡不育，说明马和驴之间存在", ["生殖隔离", "地理隔离", "协同进化"], "生殖隔离"],
    ),
    check: (seed, d) => {
      if (num(d.pa) !== freqTask(seed).pa) return "A 的基因频率计算不正确";
      const h = hwTask(seed);
      if (num(d.homo) !== h.homo || num(d.het) !== h.het) return "基因型频率计算不正确";
      return sameList(d.steps, SPECIATION_ORDER) ? null : "物种形成过程的顺序不正确";
    },
  },
  h2coevo: {
    tasks: 3, conclusion: ["协同进化", "捕食者", "遗传", "物种", "生态系统"],
    quiz: quiz(
      ["“收割理论”认为，捕食者的存在", ["有利于增加物种多样性", "会使被捕食者灭绝", "对其他物种没有影响"], "有利于增加物种多样性"],
      ["生物多样性是", ["协同进化的结果", "人工选择的结果", "用进废退的结果"], "协同进化的结果"],
      ["现代生物进化理论认为，进化的基本单位是", ["种群", "个体", "物种"], "种群"],
    ),
    check: (_seed, d) => {
      if (!sameSet(d.cases, COEVO_ANSWER)) return "协同进化实例的判断不正确";
      if (!sameMap(d.levels, answers(DIVERSITY))) return "生物多样性层次的归类不正确";
      return sameList(d.history, HISTORY_ORDER) ? null : "生物进化历程的顺序不正确";
    },
  },
};
