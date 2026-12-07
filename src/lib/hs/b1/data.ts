/**
 * 人教版高中生物学必修 1《分子与细胞》19 个知识点的数据与按种子出题的规则（纯函数）。
 * 数值都是示意的整数或简单小数，只用四则运算，保证两端结果一致。
 */
import { pick, rng, shuffle } from "../../rng";

/* ---------------- 1.1 细胞是生命活动的基本单位 ---------------- */
/** 细胞学说的建立过程（按时间） */
export const CELL_THEORY = {
  vesalius: "维萨里：发表《人体构造》，揭示器官水平的结构（1543 年）",
  hooke: "胡克：用显微镜观察木栓，把看到的小室命名为细胞（1665 年）",
  leeuwenhoek: "列文虎克：观察到细菌、红细胞等活细胞",
  schleiden: "施莱登和施旺：提出动植物都由细胞构成（1838—1839 年）",
  virchow: "魏尔肖：所有的细胞都来源于先前存在的细胞（1858 年）",
} as const;
export const CELL_THEORY_ORDER = Object.keys(CELL_THEORY) as (keyof typeof CELL_THEORY)[];
export const LEVELS = { cell: "细胞", tissue: "组织", organ: "器官", system: "系统", individual: "个体" } as const;
export type Level = keyof typeof LEVELS;
/** 三种生物各自具有的结构层次：植物没有系统，单细胞生物的一个细胞就是一个个体 */
export const ORGANISMS = {
  panda: { name: "大熊猫", levels: ["cell", "tissue", "organ", "system", "individual"] },
  bamboo: { name: "冷箭竹", levels: ["cell", "tissue", "organ", "individual"] },
  paramecium: { name: "草履虫", levels: ["cell", "individual"] },
} as const satisfies Record<string, { name: string; levels: readonly Level[] }>;
export type OrganismId = keyof typeof ORGANISMS;
export const levelOrganism = (seed: number): OrganismId => pick(["panda", "bamboo", "paramecium"] as const, seed + 3);

/* ---------------- 1.2 细胞的多样性和统一性 ---------------- */
export const QUADRANTS = { ul: "左上方", ur: "右上方", ll: "左下方", lr: "右下方" } as const;
export type Quadrant = keyof typeof QUADRANTS;
/** 物像在视野的哪个方位（显微镜成倒像，玻片要向同一方位移动） */
export const imageAt = (seed: number): Quadrant => pick(["ul", "ur", "ll", "lr"] as const, seed + 5);
export const HIGH_POWER = {
  find: "在低倍镜下找到物像，看清楚",
  center: "把要观察的物像移到视野中央",
  turn: "转动转换器，换上高倍物镜",
  light: "调大光圈或换凹面镜，使视野明亮",
  fine: "只转动细准焦螺旋，使物像清晰",
} as const;
export const HIGH_POWER_ORDER = Object.keys(HIGH_POWER) as (keyof typeof HIGH_POWER)[];
export const CELL_KINDS = { pro: "原核生物", eu: "真核生物" } as const;
export const MICROBES = {
  ecoli: ["大肠杆菌", "pro"], cyan: ["蓝细菌", "pro"], nostoc: ["发菜", "pro"], lactic: ["乳酸菌", "pro"],
  yeast: ["酵母菌", "eu"], chlamy: ["衣藻", "eu"], paramecium: ["草履虫", "eu"], mold: ["青霉", "eu"],
} as const;
export const SHARED_PARTS = { membrane: "细胞膜", cytoplasm: "细胞质", ribosome: "核糖体", dna: "DNA（遗传物质）", envelope: "核膜", mito: "线粒体" } as const;
export const SHARED_ANSWER = ["membrane", "cytoplasm", "ribosome", "dna"] as const;

/* ---------------- 2.1 细胞中的元素和化合物 ---------------- */
export const ELEMENT_KINDS = { major: "大量元素", trace: "微量元素" } as const;
export const ELEMENTS = {
  C: ["C", "major"], N: ["N", "major"], P: ["P", "major"], K: ["K", "major"], Ca: ["Ca", "major"], Mg: ["Mg", "major"],
  Fe: ["Fe", "trace"], Zn: ["Zn", "trace"], Cu: ["Cu", "trace"], B: ["B", "trace"], Mo: ["Mo", "trace"], Mn: ["Mn", "trace"],
} as const;
export const SAMPLES = {
  apple: { name: "苹果匀浆", main: "reducing" }, peanut: { name: "花生子叶切片", main: "fat" },
  soy: { name: "豆浆", main: "protein" }, potato: { name: "马铃薯匀浆", main: "starch" },
} as const;
export type Sample = keyof typeof SAMPLES;
export const REAGENTS = { fehling: "斐林试剂", sudan: "苏丹Ⅲ染液", biuret: "双缩脲试剂", iodine: "碘液" } as const;
export type Reagent = keyof typeof REAGENTS;
const DETECTS: Record<Reagent, { target: string; color: string; heat: boolean }> = {
  fehling: { target: "reducing", color: "砖红色沉淀", heat: true }, sudan: { target: "fat", color: "橘黄色", heat: false },
  biuret: { target: "protein", color: "紫色", heat: false }, iodine: { target: "starch", color: "蓝色", heat: false },
};
export const sampleOf = (seed: number): Sample => pick(["apple", "peanut", "soy", "potato"] as const, seed + 7);
/** 检测结果：试剂对、需要时水浴加热，才出现颜色 */
export function detect(sample: Sample, reagent: Reagent, heat: boolean) {
  const d = DETECTS[reagent];
  if (d.target !== SAMPLES[sample].main) return { ok: false, color: reagent === "fehling" ? "蓝色（试剂本身的颜色）" : reagent === "biuret" ? "浅蓝色（几乎不变）" : "没有明显变化" };
  if (d.heat && !heat) return { ok: false, color: "蓝色（还没有水浴加热）" };
  return { ok: true, color: d.color };
}
export const rightReagent = (sample: Sample) => (Object.keys(DETECTS) as Reagent[]).find(r => DETECTS[r].target === SAMPLES[sample].main)!;

/* ---------------- 2.2 细胞中的无机物 ---------------- */
export const WATER_KINDS = { free: "自由水", bound: "结合水" } as const;
export const WATER_ITEMS = {
  solvent: ["细胞内良好的溶剂", "free"], react: ["参与许多生物化学反应", "free"], carry: ["运送营养物质和代谢废物", "free"],
  part: ["细胞结构的重要组成部分", "bound"], dried: ["种子烘烤后失去，种子不能萌发", "bound"], sun: ["种子晒干时失去，种子仍能萌发", "free"],
} as const;
/** 越冬时自由水 / 结合水的比值（示意），月份 0 = 9 月 */
export const waterRatio = (month: number) => Math.round((4 - 0.45 * Math.min(month, 5)) * 10) / 10;
export const IONS = { Fe: "Fe²⁺（血红素）", Mg: "Mg²⁺（叶绿素）", Ca: "Ca²⁺", Na: "Na⁺", I: "I（碘）" } as const;
export type Ion = keyof typeof IONS;
export const ION_SYMPTOMS = {
  anemia: ["缺铁性贫血", "Fe"], yellow: ["叶片发黄（叶绿素合成受阻）", "Mg"], cramp: ["血液中含量太低时抽搐", "Ca"],
  nerve: ["缺乏时神经、肌肉细胞的兴奋性降低", "Na"], goiter: ["缺乏时甲状腺肿大", "I"],
} as const;

/* ---------------- 2.3 细胞中的糖类和脂质 ---------------- */
export const SUGAR_KINDS = { mono: "单糖", di: "二糖", poly: "多糖" } as const;
export const SUGARS = {
  glucose: ["葡萄糖", "mono"], ribose: ["核糖", "mono"], deoxy: ["脱氧核糖", "mono"], fructose: ["果糖", "mono"],
  sucrose: ["蔗糖", "di"], maltose: ["麦芽糖", "di"], lactose: ["乳糖", "di"],
  starch: ["淀粉", "poly"], cellulose: ["纤维素", "poly"], glycogen: ["糖原", "poly"], chitin: ["几丁质", "poly"],
} as const;
export const LIPID_KINDS = { fat: "脂肪", phospho: "磷脂", sterol: "固醇" } as const;
export const LIPIDS = {
  store: ["细胞内良好的储能物质", "fat"], keep: ["保温、缓冲和减压", "fat"], membrane: ["构成细胞膜的重要成分", "phospho"],
  chol: ["胆固醇：动物细胞膜的成分，参与血液中脂质的运输", "sterol"], sex: ["性激素：促进生殖器官发育和生殖细胞形成", "sterol"], vd: ["维生素 D：促进肠道吸收钙和磷", "sterol"],
} as const;
/** 每克彻底氧化分解释放的能量（千焦，约） */
export const ENERGY = { glycogen: 17, fat: 39 } as const;
export const fatGrams = (seed: number) => pick([2, 3, 4, 5, 6], seed + 11);

/* ---------------- 2.4 蛋白质是生命活动的主要承担者 ---------------- */
/** 候选分子：至少一个氨基和一个羧基连在同一个碳原子上才是组成蛋白质的氨基酸 */
export const MOLECULES = {
  gly: ["H₂N—CH₂—COOH", true], ala: ["H₂N—CH(CH₃)—COOH", true], cys: ["H₂N—CH(CH₂SH)—COOH", true], asp: ["HOOC—CH₂—CH(NH₂)—COOH", true],
  beta: ["H₂N—CH₂—CH₂—COOH", false], amine: ["H₂N—CH₂—CH₂OH", false], acid: ["CH₃—CH₂—COOH", false],
} as const;
export type MoleculeId = keyof typeof MOLECULES;
export const moleculeSet = (seed: number) => shuffle(Object.keys(MOLECULES) as MoleculeId[], seed + 13).slice(0, 5);
export const aminoAnswer = (seed: number) => moleculeSet(seed).filter(m => MOLECULES[m][1]);
/** 脱水缩合：n 个氨基酸、m 条肽链，氨基酸平均相对分子质量 a */
export function peptideTask(seed: number) {
  const r = rng(seed + 17), n = [51, 100, 124, 150, 200][Math.floor(r() * 5)], m = 1 + Math.floor(r() * 3), a = 120 + 10 * Math.floor(r() * 3);
  return { n, m, a, bonds: n - m, mass: n * a - 18 * (n - m) };
}

/* ---------------- 2.5 核酸是遗传信息的携带者 ---------------- */
export const NA_KINDS = { dna: "DNA", rna: "RNA" } as const;
export const NA_ITEMS = {
  deoxy: ["五碳糖是脱氧核糖", "dna"], ribose: ["五碳糖是核糖", "rna"], t: ["特有的碱基是 T（胸腺嘧啶）", "dna"], u: ["特有的碱基是 U（尿嘧啶）", "rna"],
  double: ["一般由两条脱氧核苷酸链构成", "dna"], nucleus: ["真核细胞中主要分布在细胞核", "dna"], cyto: ["真核细胞中主要分布在细胞质", "rna"],
} as const;
export const NA_ORGANISMS = {
  human: { name: "人的口腔上皮细胞", bases: 5, nucleotides: 8 },
  phage: { name: "T2 噬菌体（DNA 病毒）", bases: 4, nucleotides: 4 },
  hiv: { name: "HIV（RNA 病毒）", bases: 4, nucleotides: 4 },
  pea: { name: "豌豆叶肉细胞", bases: 5, nucleotides: 8 },
} as const;
export const naOrganism = (seed: number) => pick(Object.keys(NA_ORGANISMS) as (keyof typeof NA_ORGANISMS)[], seed + 19);

/* ---------------- 3.1 细胞膜的结构和功能 ---------------- */
export const MEMBRANE_HISTORY = {
  overton: "欧文顿：脂溶性物质更容易通过细胞膜，推测膜是由脂质组成的",
  gorter: "戈特和格伦德尔：红细胞脂质铺成的单分子层面积是红细胞表面积的 2 倍",
  robertson: "罗伯特森：电镜下看到“暗—亮—暗”三层结构",
  fusion: "荧光标记的小鼠细胞和人细胞融合，两种颜色均匀分布",
  model: "辛格和尼科尔森：提出流动镶嵌模型",
} as const;
export const MEMBRANE_ORDER = Object.keys(MEMBRANE_HISTORY) as (keyof typeof MEMBRANE_HISTORY)[];
/** 红细胞表面积（μm²，示意）：单分子层面积 = 2 × 表面积 */
export const redCellArea = (seed: number) => pick([96, 108, 120, 135, 140], seed + 23);
/** 人鼠细胞融合后荧光均匀分布的百分比（示意）：温度越高越快，低于 15 ℃ 几乎不混合 */
export const mixing = (temp: number, minute: number) => Math.round(Math.min(100, temp < 15 ? minute * 0.2 : minute * (temp - 10) / 27 * 2.5));

/* ---------------- 3.2 细胞器之间的分工合作 ---------------- */
export const ORGANELLES = {
  mito: "线粒体", chloro: "叶绿体", er: "内质网", golgi: "高尔基体", ribo: "核糖体", lyso: "溶酶体",
} as const;
export type Organelle = keyof typeof ORGANELLES;
export const ORGANELLE_JOBS = {
  resp: ["有氧呼吸的主要场所", "mito"], photo: ["光合作用的场所", "chloro"], fold: ["蛋白质的加工、脂质的合成车间", "er"],
  pack: ["对蛋白质进行加工、分类和包装", "golgi"], make: ["合成蛋白质的场所", "ribo"], digest: ["分解衰老、损伤的细胞器", "lyso"],
} as const;
/** 分泌蛋白合成、运输的途径 */
export const SECRETION = { ribo: "核糖体（附着在内质网上）", er: "内质网", vesicle1: "囊泡", golgi: "高尔基体", vesicle2: "囊泡", membrane: "细胞膜（分泌到细胞外）" } as const;
export const SECRETION_ORDER = Object.keys(SECRETION) as (keyof typeof SECRETION)[];
/** 3H 标记的亮氨酸出现在各结构的放射性高峰时间（分钟，示意） */
export const PULSE = { ribo: 3, er: 10, golgi: 20, vesicle: 37, out: 117 } as const;
export const NO_MEMBRANE = { ribo: "核糖体", centro: "中心体", mito: "线粒体", golgi: "高尔基体", lyso: "溶酶体", er: "内质网" } as const;

/* ---------------- 3.3 细胞核的结构和功能 ---------------- */
/** 伞藻嫁接：新长出的伞帽由假根（含细胞核）决定 */
export const ACETAB = { med: "地中海伞藻（伞形帽）", cren: "细圆齿伞藻（菊花形帽）" } as const;
export type Acetab = keyof typeof ACETAB;
export const graftTask = (seed: number) => { const stalk: Acetab = pick(["med", "cren"] as const, seed + 29); return { stalk, root: (stalk === "med" ? "cren" : "med") as Acetab }; };
export const NUCLEUS_PARTS = { envelope: "核膜", pore: "核孔", chromatin: "染色质", nucleolus: "核仁" } as const;
export const NUCLEUS_JOBS = {
  sep: ["双层膜，把核内物质与细胞质分开", "envelope"], pass: ["实现核质之间频繁的物质交换和信息交流", "pore"],
  dna: ["主要由 DNA 和蛋白质组成，是遗传信息的载体", "chromatin"], rrna: ["与某种 RNA 的合成以及核糖体的形成有关", "nucleolus"],
} as const;

/* ---------------- 4.1 被动运输 ---------------- */
/** 渗透装置：漏斗内是蔗糖溶液，烧杯中的溶液浓度不同，漏斗液面怎样变化 */
export const OSMO = { rise: "上升", fall: "下降", same: "不变" } as const;
export type Osmo = keyof typeof OSMO;
export function osmoTask(seed: number) {
  const r = rng(seed + 31), inside = [10, 20, 30][Math.floor(r() * 3)], outside = pick([0, 10, 20, 30, 40].filter(x => x !== inside), Math.floor(r() * 100));
  return { inside, outside, answer: (outside < inside ? "rise" : "fall") as Osmo };
}
/** 质壁分离：外界溶液浓度大于细胞液浓度时失水 */
export const SOLUTIONS = { sucrose: "0.3 g/mL 蔗糖溶液", water: "清水" } as const;
export const DIFFUSION_KINDS = { simple: "自由扩散", facilitated: "协助扩散" } as const;
export const DIFFUSION_ITEMS = {
  o2: ["O₂ 进入肺泡细胞", "simple"], co2: ["CO₂ 排出细胞", "simple"], glycerol: ["甘油进入细胞", "simple"], ethanol: ["乙醇进入胃黏膜细胞", "simple"],
  glucose: ["葡萄糖进入红细胞", "facilitated"], aqua: ["水分子经水通道蛋白进入细胞", "facilitated"], kchannel: ["K⁺ 经通道蛋白流出神经细胞", "facilitated"],
} as const;

/* ---------------- 4.2 主动运输与胞吞、胞吐 ---------------- */
export const TRANSPORT = { simple: "自由扩散", facilitated: "协助扩散", active: "主动运输", bulk: "胞吞或胞吐" } as const;
export type Transport = keyof typeof TRANSPORT;
export const TRANSPORT_ITEMS = {
  gut: ["小肠上皮细胞吸收葡萄糖", "active"], chara: ["轮藻细胞从水中吸收 K⁺（细胞内浓度远高于水中）", "active"], amoeba: ["变形虫摄取食物颗粒", "bulk"],
  insulin: ["胰岛 B 细胞分泌胰岛素", "bulk"], oxygen: ["O₂ 进入红细胞", "simple"], rbc: ["葡萄糖进入红细胞", "facilitated"],
} as const;
/** 运输速率随 O₂ 浓度变化（示意）：只有主动运输需要细胞呼吸供能 */
export const rateCurve = (kind: "simple" | "active", o2: number) => kind === "simple" ? 50 : Math.round(10 + 40 * Math.min(1, o2 / 6));
export const curveKind = (seed: number) => pick(["simple", "active"] as const, seed + 37);

/* ---------------- 5.1 降低化学反应活化能的酶 ---------------- */
export const TUBES = { room: "常温", hot: "90 ℃ 水浴", fecl3: "加 2 滴 FeCl₃ 溶液", liver: "加 2 滴肝脏研磨液" } as const;
export type Tube = keyof typeof TUBES;
/** 过氧化氢分解产生的气泡（示意） */
export const BUBBLES: Record<Tube, number> = { room: 0, hot: 3, fecl3: 6, liver: 20 };
export const ENZYMES = {
  amylase: { name: "唾液淀粉酶", optimum: 7 }, pepsin: { name: "胃蛋白酶", optimum: 2 }, trypsin: { name: "胰蛋白酶", optimum: 8 },
} as const;
export type Enzyme = keyof typeof ENZYMES;
export const enzymeOf = (seed: number): Enzyme => pick(["amylase", "pepsin", "trypsin"] as const, seed + 41);
/** 相对活性（示意）：最适 pH 时 100，每偏离 1 个单位降低 30，过酸过碱失活 */
export const activity = (e: Enzyme, ph: number) => Math.max(0, 100 - 30 * Math.abs(ph - ENZYMES[e].optimum));

/* ---------------- 5.2 细胞的能量“货币”ATP ---------------- */
export const PHOSPHATE = { atp: { name: "ATP", bonds: 2 }, adp: { name: "ADP", bonds: 1 }, amp: { name: "AMP（腺嘌呤核糖核苷酸）", bonds: 0 } } as const;
export const phosphateOf = (seed: number) => pick(["atp", "adp", "amp"] as const, seed + 43);
export const ATP_KINDS = { make: "合成 ATP（储存能量）", use: "水解 ATP（释放能量）" } as const;
export const ATP_ITEMS = {
  resp: ["细胞呼吸", "make"], photo: ["光合作用的光反应", "make"], muscle: ["肌肉收缩", "use"], pump: ["主动运输", "use"],
  firefly: ["萤火虫发光", "use"], build: ["蛋白质等大分子的合成", "use"],
} as const;

/* ---------------- 5.3 细胞呼吸的原理和应用 ---------------- */
export const RESP_TARGETS = { co2: "CO₂", ethanol: "酒精" } as const;
export const RESP_REAGENTS = { btb: "溴麝香草酚蓝溶液", dichromate: "酸性重铬酸钾溶液", biuret: "双缩脲试剂" } as const;
export type RespReagent = keyof typeof RESP_REAGENTS;
export const RESP_COLORS = { btbYellow: "由蓝变绿再变黄", grayGreen: "由橙色变成灰绿色", purple: "变成紫色" } as const;
export const RESP_ANSWER = { co2: ["btb", "btbYellow"], ethanol: ["dichromate", "grayGreen"] } as const;
export const respTarget = (seed: number) => pick(["co2", "ethanol"] as const, seed + 47);
export const STAGES = { cyto: "细胞质基质", matrix: "线粒体基质", inner: "线粒体内膜" } as const;
export const STAGE_ITEMS = {
  one: ["第一阶段：葡萄糖分解成丙酮酸和少量 [H]，释放少量能量", "cyto"],
  two: ["第二阶段：丙酮酸和水彻底分解成 CO₂ 和 [H]，释放少量能量", "matrix"],
  three: ["第三阶段：[H] 与 O₂ 结合生成水，释放大量能量", "inner"],
  anaerobic: ["无氧呼吸的全过程", "cyto"],
} as const;
/** 酵母菌消耗 O₂ 与释放 CO₂ 的量（mol）：有氧呼吸消耗葡萄糖 = O₂ / 6，无氧呼吸消耗葡萄糖 = (CO₂ − O₂) / 2 */
export function yeastTask(seed: number) {
  const [o2, co2] = pick([[6, 12], [6, 8], [6, 10], [12, 24], [12, 16]] as const, seed + 53);
  return { o2, co2, times: (co2 - o2) / 2 / (o2 / 6) };
}

/* ---------------- 5.4 光合作用与能量转化 ---------------- */
/** 纸层析后从上到下的四条色素带 */
export const PIGMENTS = { carotene: "胡萝卜素（橙黄色）", xanth: "叶黄素（黄色）", chlA: "叶绿素 a（蓝绿色）", chlB: "叶绿素 b（黄绿色）" } as const;
export const PIGMENT_ORDER = Object.keys(PIGMENTS) as (keyof typeof PIGMENTS)[];
export const LIGHTS = [0, 2, 4, 6, 8, 10, 12] as const;
/** 光照强度（klx）与 O₂ 净释放速率（示意）：总光合 = min(k × 光照, 上限)，净 = 总 − 呼吸 */
export function lightTask(seed: number) {
  const r = rng(seed + 59), k = [2, 3][Math.floor(r() * 2)], comp = [2, 4][Math.floor(r() * 2)], resp = k * comp, max = k * 8;
  return { k, resp, comp, rate: (l: number) => Math.min(k * l, max) - resp };
}
export const SUDDEN = { light: "突然停止光照", co2: "突然停止供应 CO₂" } as const;
export const C3C5 = { c3up: "C₃ 增加、C₅ 减少", c3down: "C₃ 减少、C₅ 增加", same: "都不变" } as const;
export const suddenOf = (seed: number) => pick(["light", "co2"] as const, seed + 61);
export const suddenAnswer = (s: keyof typeof SUDDEN) => (s === "light" ? "c3up" : "c3down") as keyof typeof C3C5;

/* ---------------- 6.1 细胞的增殖 ---------------- */
export const PHASES = {
  inter: "间期：完成 DNA 复制和有关蛋白质的合成",
  pro: "前期：出现染色体和纺锤体，核膜、核仁消失",
  meta: "中期：染色体的着丝粒排列在赤道板上",
  ana: "后期：着丝粒分裂，姐妹染色单体分开移向两极",
  telo: "末期：核膜、核仁重新出现，形成两个子细胞",
} as const;
export const PHASE_ORDER = Object.keys(PHASES) as (keyof typeof PHASES)[];
export const ROOT_TIP = { dissociate: "解离：盐酸和酒精混合液使细胞分离", rinse: "漂洗：洗去解离液", stain: "染色：甲紫溶液使染色体着色", press: "制片：盖上盖玻片，压片使细胞分散" } as const;
export const ROOT_TIP_ORDER = Object.keys(ROOT_TIP) as (keyof typeof ROOT_TIP)[];
/** 体细胞染色体数为 2n 的生物在有丝分裂某时期的染色体数、核 DNA 数 */
export function countTask(seed: number) {
  const r = rng(seed + 67), n2 = [4, 6, 8, 12, 46][Math.floor(r() * 5)], phase = (["pro", "meta", "ana"] as const)[Math.floor(r() * 3)];
  return { n2, phase, chrom: phase === "ana" ? n2 * 2 : n2, dna: n2 * 2 };
}

/* ---------------- 6.2 细胞的分化 ---------------- */
export const GENE_KINDS = { all: "几乎所有细胞都表达", some: "只在特定细胞中表达" } as const;
export const GENES = {
  respEnzyme: ["呼吸酶基因", "all"], atpSynthase: ["ATP 合成酶基因", "all"], riboProtein: ["核糖体蛋白基因", "all"],
  insulin: ["胰岛素基因", "some"], hemoglobin: ["血红蛋白基因", "some"], crystallin: ["晶状体蛋白基因", "some"],
} as const;
export const TOTIPOTENCY = {
  carrot: "胡萝卜韧皮部细胞培养成完整植株", dolly: "将体细胞核移入去核卵母细胞，培育出克隆羊",
  blood: "造血干细胞分化成各种血细胞", seed: "玉米种子萌发长成新植株",
} as const;
export const TOTIPOTENCY_ANSWER = ["carrot", "dolly"] as const;

/* ---------------- 6.3 细胞的衰老和死亡 ---------------- */
export const AGING = {
  water: "细胞内的水分减少，细胞萎缩、体积变小", enzyme: "细胞内多种酶的活性降低", pigment: "细胞内的色素逐渐积累",
  nucleus: "细胞核的体积增大，染色质收缩、染色加深", membrane: "细胞膜通透性改变，物质运输功能降低",
  fast: "细胞代谢速率加快", divide: "细胞能够无限增殖",
} as const;
export const AGING_ANSWER = ["water", "enzyme", "pigment", "nucleus", "membrane"] as const;
export const DEATH_KINDS = { apoptosis: "细胞凋亡", necrosis: "细胞坏死" } as const;
export const DEATH_ITEMS = {
  tail: ["蝌蚪尾的消失", "apoptosis"], finger: ["胎儿手指间的细胞消失", "apoptosis"], infected: ["被病原体感染的细胞被清除", "apoptosis"],
  burn: ["烫伤导致皮肤细胞大量死亡", "necrosis"], ischemia: ["心肌缺血导致心肌细胞死亡", "necrosis"],
} as const;
/** 端粒学说：端粒 DNA 随细胞分裂次数增加而缩短（示意，单位 kb） */
export const telomere = (divisions: number) => Math.max(4, Math.round((15 - divisions * 0.2) * 10) / 10);
