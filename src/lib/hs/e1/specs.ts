/** 人教版高中生物学选择性必修 1《稳态与调节》的 18 个知识点：答案、结论与种子规则，只按种子与操作记录判定 */
import { answers, num, quiz, sameList, sameMap, sameSet, type LessonSpec } from "../../spec";
import {
  abaMark, abnormalOf, ALLERGY_ORDER, apTask, ARC_DAMAGE, ARC_ORDER, auxinPair, AUXIN_SETUPS, AUTO_ITEMS, AXIS_CASES, axisOf, CASCADE_ORDER, cellOf, CENTER_ITEMS,
  COMPARE_ITEMS, CORTEX_ITEMS, damageOf, DISORDER_ITEMS, donorTask, DRUGS, drugOf, ENV_CELLS, ENV_ITEMS, envCell, FACTOR_ITEMS, flowerTask, FUNC_CASES, funcOf, GALVO, galvoOf,
  GLAND_ITEMS, glucoseTask, GRAVITY_CASES, gravityOf, HUMORAL_ORDER, IMMUNE_PARTS, LINE_ITEMS, MEMORY_ITEMS, METHOD_ITEMS, neuronMarks, NS_PARTS, organTask, PAIR_ITEMS,
  patientOf, PHYTO_ITEMS, REFLEX_ITEMS, REG_ITEMS, rootTask, salineTask, secondTask, SECRETIN_CASES, secretinPair, tcellMark, THERMO_ANSWER, thermoEnv, URINE_CASES, urineOf,
  USE_ITEMS, WATER_CASES, waterMark, waterOf,
} from "./data";

export type He1Type = "e1env" | "e1homeo" | "e1nervous" | "e1reflex" | "e1impulse" | "e1grade" | "e1brain" | "e1hormone" | "e1glucose" | "e1thermo"
  | "e1immune" | "e1specific" | "e1disorder" | "e1vaccine" | "e1auxin" | "e1phyto" | "e1regulator" | "e1envplant";

export const HE1_LESSONS: Record<He1Type, LessonSpec> = {
  e1env: {
    tasks: 3, conclusion: ["细胞外液", "组织液", "淋巴液", "蛋白质", "Na⁺和Cl⁻"],
    quiz: quiz(
      ["人体毛细血管壁细胞直接生活的环境是", ["血浆和组织液", "血浆和淋巴液", "组织液和淋巴液"], "血浆和组织液"],
      ["下列物质中，不属于内环境成分的是", ["血红蛋白", "血浆蛋白", "葡萄糖"], "血红蛋白"],
      ["人体血浆的 pH 约为", ["7.35～7.45", "6.35～6.45", "8.35～8.45"], "7.35～7.45"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.items, answers(ENV_ITEMS))) return "内环境成分的判断不正确";
      if (!sameSet(d.fluids, ENV_CELLS[envCell(seed)].fluids)) return "细胞直接生活的环境判断不正确";
      return num(d.salt) === salineTask(seed).grams ? null : "生理盐水中 NaCl 的质量计算不正确";
    },
  },
  e1homeo: {
    tasks: 3, conclusion: ["缓冲物质", "相对稳定", "神经—体液—免疫", "一定限度", "必要条件"],
    quiz: quiz(
      ["剧烈运动后，血浆 pH 不会明显下降，主要是因为血浆中含有", ["HCO₃⁻、H₂PO₄⁻ 等缓冲物质", "大量的水", "大量的蛋白质酶"], "HCO₃⁻、H₂PO₄⁻ 等缓冲物质"],
      ["内环境稳态是指内环境的", ["化学成分和理化性质保持相对稳定的状态", "成分和性质恒定不变", "温度始终为 37 ℃"], "化学成分和理化性质保持相对稳定的状态"],
      ["高原反应（头痛、乏力）说明", ["人体维持稳态的调节能力是有一定限度的", "内环境稳态与外界环境无关", "缺氧不影响内环境"], "人体维持稳态的调节能力是有一定限度的"],
    ),
    check: (seed, d) => {
      if (d.water !== waterMark(seed)) return "模拟生物体维持 pH 稳定的实验，曲线判断不正确";
      if (!sameSet(d.abnormal, abnormalOf(seed))) return "化验单中超出参考范围的项目判断不正确";
      return d.net === "nhi" ? null : "稳态调节机制的判断不正确";
    },
  },
  e1nervous: {
    tasks: 3, conclusion: ["脑和脊髓", "自主神经系统", "交感神经", "神经元", "树突"],
    quiz: quiz(
      ["自主神经系统包括", ["交感神经和副交感神经", "脑神经和脊神经", "传入神经和传出神经"], "交感神经和副交感神经"],
      ["人在紧张时心跳加快、胃肠蠕动减弱，这时占优势的是", ["交感神经", "副交感神经", "躯体运动神经"], "交感神经"],
      ["神经胶质细胞的作用是", ["对神经元起辅助作用，具有支持、保护、营养和修复等功能", "传导神经冲动", "构成反射弧中的神经中枢"], "对神经元起辅助作用，具有支持、保护、营养和修复等功能"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.parts, answers(NS_PARTS))) return "中枢神经系统与外周神经系统的归类不正确";
      if (!sameMap(d.auto, answers(AUTO_ITEMS))) return "交感神经与副交感神经的作用判断不正确";
      return sameList(d.path, neuronMarks(seed)) ? null : "信息在神经元上的传递路径不正确";
    },
  },
  e1reflex: {
    tasks: 3, conclusion: ["反射", "反射弧", "效应器", "完整", "大脑皮层"],
    quiz: quiz(
      ["直接刺激传出神经，效应器发生反应，这", ["不属于反射，因为没有经过完整的反射弧", "属于非条件反射", "属于条件反射"], "不属于反射，因为没有经过完整的反射弧"],
      ["条件反射建立之后要维持下去，需要", ["非条件刺激的强化", "不断重复无关刺激", "切断传入神经"], "非条件刺激的强化"],
      ["膝跳反射的神经中枢位于", ["脊髓", "大脑皮层", "小脑"], "脊髓"],
    ),
    check: (seed, d) => {
      if (!sameList(d.arc, ARC_ORDER)) return "反射弧的组成顺序不正确";
      if (d.damage !== ARC_DAMAGE[damageOf(seed)][1]) return "反射弧受损后结果的判断不正确";
      return sameMap(d.kinds, answers(REFLEX_ITEMS)) ? null : "条件反射与非条件反射的归类不正确";
    },
  },
  e1impulse: {
    tasks: 3, conclusion: ["外正内负", "K⁺外流", "Na⁺内流", "单向", "突触"],
    quiz: quiz(
      ["兴奋在神经纤维上传导时，膜内局部电流的方向与兴奋传导的方向", ["相同", "相反", "无关"], "相同"],
      ["兴奋在神经元之间只能单向传递，是因为", ["神经递质只能由突触前膜释放，作用于突触后膜", "突触后膜不能产生兴奋", "突触间隙太宽"], "神经递质只能由突触前膜释放，作用于突触后膜"],
      ["适当提高细胞外液的 Na⁺ 浓度，动作电位的峰值会", ["升高", "降低", "不变"], "升高"],
    ),
    check: (seed, d) => {
      if (num(d.amp) !== apTask(seed).amp || d.rise !== "naIn") return "动作电位的幅度或形成原因判断不正确";
      if (num(d.deflect) !== GALVO[galvoOf(seed)].times) return "电流表指针偏转次数判断不正确";
      return d.drug === DRUGS[drugOf(seed)][1] ? null : "药物对突触传递影响的判断不正确";
    },
  },
  e1grade: {
    tasks: 3, conclusion: ["大脑皮层", "倒置", "脑干", "脊髓", "分级"],
    quiz: quiz(
      ["大脑皮层运动代表区范围的大小与", ["躯体运动的精细程度有关", "躯体的大小有关", "肌肉的多少无关"], "躯体运动的精细程度有关"],
      ["成年人能有意识地“憋尿”，说明", ["脊髓的低级中枢受大脑皮层中相应高级中枢的调控", "排尿反射的中枢在大脑皮层", "排尿不需要脊髓参与"], "脊髓的低级中枢受大脑皮层中相应高级中枢的调控"],
      ["醉酒的人走路不稳，主要是因为酒精麻痹了", ["小脑", "脑干", "下丘脑"], "小脑"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.cortex, answers(CORTEX_ITEMS))) return "第一运动区代表区位置的判断不正确";
      if (d.urine !== URINE_CASES[urineOf(seed)][1]) return "排尿反射的分级调节判断不正确";
      return sameMap(d.centers, answers(CENTER_ITEMS)) ? null : "各级神经中枢功能的对应不正确";
    },
  },
  e1brain: {
    tasks: 3, conclusion: ["言语区", "S区", "H区", "突触", "左半球"],
    quiz: quiz(
      ["某人能看懂文字、听懂别人讲话，却不能用词语表达自己的思想，受损的是", ["S 区", "H 区", "V 区"], "S 区"],
      ["长时记忆可能与", ["突触形态及功能的改变以及新突触的建立有关", "神经元的数量减少有关", "小脑的发育有关"], "突触形态及功能的改变以及新突触的建立有关"],
      ["语言、学习、记忆和情绪中，人脑特有的高级功能是", ["语言功能", "学习", "情绪"], "语言功能"],
    ),
    check: (seed, d) => {
      if (d.area !== patientOf(seed)) return "受损言语区的判断不正确";
      if (!sameMap(d.memory, answers(MEMORY_ITEMS))) return "短时记忆与长时记忆的归类不正确";
      return d.side === "left" ? null : "主导语言功能的大脑半球判断不正确";
    },
  },
  e1hormone: {
    tasks: 3, conclusion: ["促胰液素", "体液", "胰腺", "减法原理", "内分泌腺"],
    quiz: quiz(
      ["促胰液素是由哪里分泌的", ["小肠黏膜", "胰腺", "胃黏膜"], "小肠黏膜"],
      ["班廷用结扎胰管使胰腺萎缩的方法提取胰岛素，是为了避免", ["胰液中的胰蛋白酶分解胰岛素", "胰岛素分泌过多", "胰岛细胞死亡"], "胰液中的胰蛋白酶分解胰岛素"],
      ["下列激素中由垂体分泌的是", ["生长激素", "甲状腺激素", "肾上腺素"], "生长激素"],
    ),
    check: (seed, d) => {
      if (!sameList(d.secretin, secretinPair(seed).map(c => SECRETIN_CASES[c][1]))) return "促胰液素发现实验的结果判断不正确";
      if (!sameMap(d.glands, answers(GLAND_ITEMS))) return "激素与内分泌腺的对应不正确";
      return sameMap(d.method, answers(METHOD_ITEMS)) ? null : "加法原理与减法原理的判断不正确";
    },
  },
  e1glucose: {
    tasks: 3, conclusion: ["胰岛素", "胰高血糖素", "分级", "负反馈", "微量和高效"],
    quiz: quiz(
      ["唯一能降低血糖的激素是", ["胰岛素", "胰高血糖素", "肾上腺素"], "胰岛素"],
      ["激素一经靶细胞接受并起作用后就", ["失活", "进入下一个靶细胞继续起作用", "被储存起来"], "失活"],
      ["饥饿时，胰高血糖素主要作用于", ["肝，促进肝糖原分解和非糖物质转变成糖", "肌肉，促进肌糖原分解成葡萄糖", "胰岛 B 细胞"], "肝，促进肝糖原分解和非糖物质转变成糖"],
    ),
    check: (seed, d) => {
      const g = glucoseTask(seed);
      if (num(d.peak) !== g.peak || d.insulin !== g.insulinMark) return "血糖曲线的读取或胰岛素曲线的判断不正确";
      if (!sameList(d.axis, AXIS_CASES[axisOf(seed)][1])) return "甲状腺激素分级调节中激素变化的判断不正确";
      return sameList(d.cascade, CASCADE_ORDER) ? null : "甲状腺激素分泌的分级与反馈调节过程排序不正确";
    },
  },
  e1thermo: {
    tasks: 3, conclusion: ["下丘脑", "产热", "散热", "抗利尿激素", "神经调节"],
    quiz: quiz(
      ["抗利尿激素由下丘脑合成，由", ["垂体释放", "肾上腺释放", "甲状腺释放"], "垂体释放"],
      ["产生渴觉的部位是", ["大脑皮层", "下丘脑", "垂体"], "大脑皮层"],
      ["幼年时甲状腺激素缺乏会影响脑的发育，说明", ["内分泌腺分泌的激素也可以影响神经系统的发育和功能", "神经调节与体液调节无关", "甲状腺激素只影响代谢"], "内分泌腺分泌的激素也可以影响神经系统的发育和功能"],
    ),
    check: (seed, d) => {
      if (!sameSet(d.resp, THERMO_ANSWER[thermoEnv(seed)])) return "体温调节中机体反应的判断不正确";
      if (!sameList(d.water, WATER_CASES[waterOf(seed)][1])) return "水盐平衡调节的判断不正确";
      return sameMap(d.compare, answers(COMPARE_ITEMS)) ? null : "神经调节与体液调节特点的比较不正确";
    },
  },
  e1immune: {
    tasks: 3, conclusion: ["免疫器官", "骨髓", "胸腺", "非特异性", "免疫监视"],
    quiz: quiz(
      ["唾液、泪液中的溶菌酶杀菌属于", ["第一道防线", "第二道防线", "第三道防线"], "第一道防线"],
      ["免疫活性物质不包括", ["神经递质", "抗体", "细胞因子"], "神经递质"],
      ["机体清除衰老、损伤的细胞，体现了免疫系统的", ["免疫自稳功能", "免疫防御功能", "免疫监视功能"], "免疫自稳功能"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.parts, answers(IMMUNE_PARTS))) return "免疫系统组成的归类不正确";
      if (!sameMap(d.lines, answers(LINE_ITEMS))) return "人体三道防线的归类不正确";
      return d.func === FUNC_CASES[funcOf(seed)][1] ? null : "免疫系统功能的判断不正确";
    },
  },
  e1specific: {
    tasks: 3, conclusion: ["抗原呈递细胞", "辅助性T细胞", "浆细胞", "细胞毒性T细胞", "记忆细胞"],
    quiz: quiz(
      ["在体液免疫和细胞免疫中都起关键作用的是", ["辅助性 T 细胞", "浆细胞", "细胞毒性 T 细胞"], "辅助性 T 细胞"],
      ["靶细胞被裂解后，释放出的病原体", ["可被抗体结合或被其他细胞吞噬掉", "会立即死亡", "进入下一个靶细胞不再被清除"], "可被抗体结合或被其他细胞吞噬掉"],
      ["二次免疫反应快而强，主要是因为", ["记忆细胞能迅速增殖分化", "抗体在体内长期存在且数量不变", "浆细胞能识别抗原"], "记忆细胞能迅速增殖分化"],
    ),
    check: (seed, d) => {
      if (!sameList(d.humoral, HUMORAL_ORDER)) return "体液免疫的过程排序不正确";
      if (num(d.times) !== secondTask(seed).times || d.why !== "memory") return "二次免疫曲线的读取或原因判断不正确";
      return d.cell === cellOf(seed) ? null : "免疫细胞功能的判断不正确";
    },
  },
  e1disorder: {
    tasks: 3, conclusion: ["再次", "过敏原", "自身免疫病", "辅助性T细胞", "免疫缺陷病"],
    quiz: quiz(
      ["过敏反应的特点之一是", ["有明显的遗传倾向和个体差异", "初次接触过敏原就会发生", "一般会破坏组织细胞"], "有明显的遗传倾向和个体差异"],
      ["HIV 侵入人体后，主要攻击", ["辅助性 T 细胞", "红细胞", "浆细胞"], "辅助性 T 细胞"],
      ["下列行为中，一般不会传播艾滋病的是", ["与艾滋病患者握手、共同进餐", "共用注射器", "输入含 HIV 的血液"], "与艾滋病患者握手、共同进餐"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.kinds, answers(DISORDER_ITEMS))) return "免疫失调类型的归类不正确";
      if (d.tcell !== tcellMark(seed) || d.target !== "th") return "HIV 感染曲线的判断不正确";
      return sameList(d.allergy, ALLERGY_ORDER) ? null : "过敏反应的过程排序不正确";
    },
  },
  e1vaccine: {
    tasks: 3, conclusion: ["抗原", "记忆细胞", "抗体", "HLA", "免疫抑制剂"],
    quiz: quiz(
      ["被毒蛇咬伤后，应尽快注射", ["抗蛇毒血清（含抗体）", "蛇毒疫苗", "免疫抑制剂"], "抗蛇毒血清（含抗体）"],
      ["有些疫苗需要接种两次或多次，目的是", ["使机体产生更多的抗体和记忆细胞", "让疫苗直接杀死病原体", "降低免疫力"], "使机体产生更多的抗体和记忆细胞"],
      ["器官移植后发生免疫排斥，主要是哪种细胞起作用", ["细胞毒性 T 细胞", "红细胞", "血小板"], "细胞毒性 T 细胞"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.uses, answers(USE_ITEMS))) return "免疫学应用的归类不正确";
      if (d.donor !== donorTask(seed).best) return "器官移植供者的选择不正确";
      return d.vaccine === "memory" ? null : "疫苗作用原理的判断不正确";
    },
  },
  e1auxin: {
    tasks: 3, conclusion: ["尖端", "背光", "极性运输", "抑制", "根"],
    quiz: quiz(
      ["温特实验证明，胚芽鞘弯曲生长是由", ["尖端产生的某种化学物质引起的", "单侧光直接作用于尖端下部引起的", "琼脂引起的"], "尖端产生的某种化学物质引起的"],
      ["顶端优势现象中，侧芽生长受抑制是因为", ["侧芽处生长素浓度过高", "侧芽处缺少生长素", "侧芽得不到光照"], "侧芽处生长素浓度过高"],
      ["生长素在植物体内主要的合成部位是", ["芽、幼嫩的叶和发育中的种子", "成熟的叶片", "根冠和萎蔫的叶片"], "芽、幼嫩的叶和发育中的种子"],
    ),
    check: (seed, d) => {
      if (!sameList(d.bends, auxinPair(seed).map(s => AUXIN_SETUPS[s].bend))) return "胚芽鞘生长情况的预测不正确";
      if (d.effect !== organTask(seed).effect) return "生长素浓度对器官作用的判断不正确";
      return d.apical === "high" ? null : "顶端优势原因的判断不正确";
    },
  },
  e1phyto: {
    tasks: 3, conclusion: ["赤霉素", "细胞分裂素", "脱落酸", "乙烯", "多种激素"],
    quiz: quiz(
      ["水稻恶苗病中植株疯长，是因为赤霉菌产生了", ["赤霉素", "乙烯", "脱落酸"], "赤霉素"],
      ["小麦即将成熟时遇连续干热后又遇大雨，种子在穗上发芽，与哪种激素被降解有关", ["脱落酸", "生长素", "细胞分裂素"], "脱落酸"],
      ["决定器官生长、发育的，往往是", ["不同激素的相对含量", "某一种激素的绝对含量", "生长素一种激素"], "不同激素的相对含量"],
    ),
    check: (seed, d) => {
      if (!sameMap(d.jobs, answers(PHYTO_ITEMS))) return "植物激素与作用的对应不正确";
      if (d.aba !== abaMark(seed)) return "种子萌发过程中脱落酸曲线的判断不正确";
      return sameMap(d.pairs, answers(PAIR_ITEMS)) ? null : "激素间相互作用的判断不正确";
    },
  },
  e1regulator: {
    tasks: 3, conclusion: ["预实验", "浸泡法", "无关变量", "乙烯利", "施用浓度"],
    quiz: quiz(
      ["与植物激素相比，植物生长调节剂的优点是", ["原料广泛、容易合成、效果稳定", "在植物体内含量高", "一定没有副作用"], "原料广泛、容易合成、效果稳定"],
      ["用一定浓度的生长素类调节剂处理未受粉的番茄雌蕊柱头，得到的无子番茄果肉细胞染色体数目", ["与普通番茄相同", "是普通番茄的一半", "是普通番茄的两倍"], "与普通番茄相同"],
      ["探究插条生根最适浓度的实验中，自变量是", ["生长素类调节剂的浓度", "插条的生根数", "插条的长度"], "生长素类调节剂的浓度"],
    ),
    check: (seed, d) => {
      if (num(d.best) !== rootTask(seed).best || d.next !== "narrow") return "预实验结果的分析不正确";
      if (!sameMap(d.uses, answers(REG_ITEMS))) return "植物生长调节剂应用的归类不正确";
      return d.seedless === "same" ? null : "无子番茄的判断不正确";
    },
  },
  e1envplant: {
    tasks: 3, conclusion: ["光敏色素", "长日照", "春化作用", "平衡石", "基因表达"],
    quiz: quiz(
      ["光敏色素主要吸收", ["红光和远红光", "绿光", "紫外光"], "红光和远红光"],
      ["冬小麦在春季播种，往往", ["不能正常开花结实", "提前开花", "开花时间不变"], "不能正常开花结实"],
      ["植物生长发育的调控，是由", ["基因表达调控、激素调节和环境因素调节共同完成的", "环境因素单独决定的", "激素单独决定的"], "基因表达调控、激素调节和环境因素调节共同完成的"],
    ),
    check: (seed, d) => {
      if (!sameSet(d.flower, flowerTask(seed).answer)) return "能开花的光照条件判断不正确";
      if (!sameMap(d.factors, answers(FACTOR_ITEMS))) return "环境因素的归类不正确";
      return d.gravity === GRAVITY_CASES[gravityOf(seed)][1] ? null : "横放植物生长素分布与生长情况的判断不正确";
    },
  },
};
