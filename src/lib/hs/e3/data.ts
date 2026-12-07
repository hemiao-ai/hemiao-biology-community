/**
 * 人教版高中生物学选择性必修 3《生物技术与工程》13 个知识点的数据与按种子出题的规则（纯函数）。
 * 数值都是示意的整数，只用四则运算，保证两端结果一致。
 */
import { int, pick, rng, shuffle } from "../../rng";

/* ---------------- 1.1 传统发酵技术的应用 ---------------- */
export const FERMENT_MICROBES = { yeast: "酵母菌", aceto: "醋酸菌", lactic: "乳酸菌", mold: "毛霉" } as const;
export type FermentMicrobe = keyof typeof FERMENT_MICROBES;
export const FERMENT_TEMPS = { t18: "18～30 ℃", t30: "30～35 ℃", t60: "60～65 ℃" } as const;
export type FermentTemp = keyof typeof FERMENT_TEMPS;
export const FERMENT_O2 = { seal: "基本密封，无氧发酵", air: "持续通入无菌空气", open: "敞口放置，不加处理" } as const;
export type FermentO2 = keyof typeof FERMENT_O2;
/** 果酒、果醋的菌种与条件 */
export const BREWS = {
  wine: { name: "果酒", microbe: "yeast", temp: "t18", o2: "seal" },
  vinegar: { name: "果醋", microbe: "aceto", temp: "t30", o2: "air" },
} as const satisfies Record<string, { name: string; microbe: FermentMicrobe; temp: FermentTemp; o2: FermentO2 }>;
export type Brew = keyof typeof BREWS;
export const brewOf = (seed: number): Brew => pick(["wine", "vinegar"] as const, seed + 3);
/** 果酒发酵（示意）：第 s 天瓶内 O₂ 耗尽，此后酵母菌进行无氧呼吸产生酒精 */
export const wineSwitch = (seed: number) => pick([2, 3, 4], seed + 5);
export function wineCurve(seed: number) {
  const s = wineSwitch(seed), days = Array.from({ length: 11 }, (_, d) => d);
  return {
    o2: days.map(d => [d, Math.max(0, 100 - Math.round((100 * d) / s))] as [number, number]),
    yeast: days.map(d => [d, Math.min(90, 20 + Math.round((70 * d) / s))] as [number, number]),
    alcohol: days.map(d => [d, d <= s ? 0 : Math.min(90, (d - s) * 15)] as [number, number]),
  };
}
export const ALCOHOL_REAGENTS = { dichromate: "酸性重铬酸钾溶液", iodine: "碘液", biuret: "双缩脲试剂" } as const;
/** 泡菜发酵中亚硝酸盐含量（示意，mg/kg）：先增加，第 p 天达到最高，之后下降 */
export const nitritePeak = (seed: number) => pick([3, 4, 5, 6], seed + 7);
export function nitriteCurve(seed: number) {
  const p = nitritePeak(seed);
  return Array.from({ length: 15 }, (_, d) => [d, d <= p ? Math.round((d * 20) / p) : Math.max(3, 20 - (d - p) * 3)] as [number, number]);
}

/* ---------------- 1.2 微生物的培养技术及应用 ---------------- */
export const STERILE_KINDS = { sterilize: "灭菌", disinfect: "消毒" } as const;
export const STERILE_ITEMS = {
  loop: ["接种环在酒精灯火焰上灼烧", "sterilize"], glass: ["培养皿放入干热灭菌箱", "sterilize"], medium: ["培养基放入高压蒸汽灭菌锅", "sterilize"],
  milk: ["牛奶用巴氏消毒法处理", "disinfect"], hand: ["用体积分数 75% 的酒精擦拭双手", "disinfect"], uv: ["接种室用紫外线照射", "disinfect"], boil: ["餐具煮沸 5～6 分钟", "disinfect"],
} as const;
/** 稀释涂布平板计数：在稀释度 10^k 时三个平板菌落数都在 30～300，涂布体积 0.1 mL */
export function plateTask(seed: number) {
  const r = rng(seed + 11), k = pick([4, 5, 6], seed + 13);
  const c = [int(r, 60, 250), int(r, 60, 250), int(r, 60, 250)];
  c[2] -= (c[0] + c[1] + c[2]) % 3;
  const mean = (c[0] + c[1] + c[2]) / 3;
  return {
    k, counts: c, mean, total: mean * Math.pow(10, k + 1),
    rows: [
      { k: k - 1, counts: c.map(x => x * 9 + int(r, 10, 90)) },
      { k, counts: c },
      { k: k + 1, counts: c.map(x => Math.floor(x / 10) + int(r, 0, 3)) },
    ],
  };
}
export const SELECT_TARGETS = { urea: "土壤中分解尿素的细菌", cellulose: "土壤中分解纤维素的微生物" } as const;
export type SelectTarget = keyof typeof SELECT_TARGETS;
export const selectTarget = (seed: number): SelectTarget => pick(["urea", "cellulose"] as const, seed + 17);
export const SELECT_MEDIA = { urea: "以尿素为唯一氮源的培养基", cellulose: "以纤维素为唯一碳源的培养基", rich: "牛肉膏蛋白胨培养基" } as const;
export const SELECT_INDICATORS = { phenol: "加入酚红指示剂，菌落周围变红", congo: "加入刚果红，菌落周围出现透明圈", iodine: "加入碘液，菌落周围变蓝" } as const;
export const SELECT_ANSWER = { urea: ["urea", "phenol"], cellulose: ["cellulose", "congo"] } as const satisfies Record<SelectTarget, readonly [keyof typeof SELECT_MEDIA, keyof typeof SELECT_INDICATORS]>;

/* ---------------- 1.3 发酵工程及其应用 ---------------- */
export const INDUSTRY_STEPS = {
  breed: "选育性状优良的菌种", expand: "扩大培养", prepare: "配制培养基", sterilize: "灭菌",
  inoculate: "接种", ferment: "在发酵罐内发酵", separate: "分离、提纯产物",
} as const;
export const INDUSTRY_ORDER = Object.keys(INDUSTRY_STEPS) as (keyof typeof INDUSTRY_STEPS)[];
/** 谷氨酸发酵时探头读数异常（示意） */
export const FAULTS = {
  hot: { name: "温度", normal: "32 ℃", now: "41 ℃", fix: "cool" },
  acid: { name: "pH", normal: "7.2", now: "5.6", fix: "base" },
  lowO2: { name: "溶解氧", normal: "30%", now: "4%", fix: "air" },
} as const;
export type Fault = keyof typeof FAULTS;
export const faultOf = (seed: number): Fault => pick(["hot", "acid", "lowO2"] as const, seed + 19);
export const FIXES = { cool: "加大冷却水的流量", base: "加入碱性物质，把 pH 调到中性或弱碱性", air: "加大通气量、加快搅拌", feed: "多加葡萄糖" } as const;
export const PRODUCT_KINDS = { cell: "菌体本身：过滤、沉淀获得", metab: "代谢物：提取、分离和纯化" } as const;
export const PRODUCTS = {
  scp: ["单细胞蛋白（用作饲料的酵母菌体）", "cell"], bt: ["微生物农药（苏云金杆菌）", "cell"], fertilizer: ["根瘤菌肥", "cell"],
  penicillin: ["青霉素", "metab"], glutamate: ["谷氨酸（味精的原料）", "metab"], citric: ["柠檬酸", "metab"], amylase: ["α-淀粉酶", "metab"],
} as const;

/* ---------------- 2.1 植物细胞工程 ---------------- */
export const TISSUE_STEPS = {
  sterilize: "外植体消毒", inoculate: "接种到诱导愈伤组织的培养基上", dediff: "脱分化，形成愈伤组织（避光）",
  rediff: "转接到诱导生芽、生根的培养基上再分化（光照）", transplant: "炼苗后移栽",
} as const;
export const TISSUE_ORDER = Object.keys(TISSUE_STEPS) as (keyof typeof TISSUE_STEPS)[];
/** 生长素与细胞分裂素用量的比值（示意档位） */
export const RATIOS = [0.1, 0.2, 0.5, 1, 2, 5, 10] as const;
export const FATES = { root: "有利于根的分化", shoot: "有利于芽的分化", callus: "促进愈伤组织的形成" } as const;
export type Fate = keyof typeof FATES;
export const ratioFate = (ratio: number): Fate => (ratio > 1 ? "root" : ratio < 1 ? "shoot" : "callus");
export const fateTarget = (seed: number): Fate => pick(["root", "shoot", "callus"] as const, seed + 23);
export const HYBRIDS = [
  { a: "白菜", na: 20, b: "甘蓝", nb: 18 },
  { a: "番茄", na: 24, b: "马铃薯", nb: 48 },
  { a: "普通烟草", na: 48, b: "矮牵牛", nb: 14 },
] as const;
export const hybridOf = (seed: number) => pick(HYBRIDS, seed + 29);
export const WALL_ENZYMES = { cellpect: "纤维素酶和果胶酶", trypsin: "胰蛋白酶", ligase: "DNA 连接酶" } as const;

/* ---------------- 2.2 动物细胞工程 ---------------- */
export const CULTURE_CONDS = {
  sterile: "无菌、无毒的环境（定期更换培养液）", serum: "合成培养基中通常加入血清等天然成分", temp: "36.5 ℃ ± 0.5 ℃，pH 7.2～7.4",
  gas: "95% 空气和 5% CO₂ 的混合气体", light: "充足的光照", auxin: "加入生长素和细胞分裂素", o2: "通入纯氧",
} as const;
export const CULTURE_ANSWER = ["sterile", "serum", "temp", "gas"] as const;
export const MAB_STEPS = {
  inject: "给小鼠注射特定抗原", take: "从脾中取出已免疫的 B 淋巴细胞", fuse: "与骨髓瘤细胞融合（PEG、灭活病毒或电融合）",
  select: "用特定的选择培养基筛选出杂交瘤细胞", clone: "克隆化培养和抗体检测，选出能产生所需抗体的细胞", grow: "体外培养或注射到小鼠腹腔内增殖", harvest: "从培养液或腹水中获取单克隆抗体",
} as const;
export const MAB_ORDER = Object.keys(MAB_STEPS) as (keyof typeof MAB_STEPS)[];
export const FUSED_CELLS = { bb: "B 细胞与 B 细胞融合的细胞", mm: "骨髓瘤细胞自身融合的细胞", hybrid: "杂交瘤细胞" } as const;
/** 核移植：三只羊扮演的角色按种子打乱 */
export const SHEEP_ROLES = { nucleus: "提供乳腺细胞（细胞核）", egg: "提供卵母细胞（去核）", mother: "代孕母羊" } as const;
export type SheepRole = keyof typeof SHEEP_ROLES;
export const SHEEP = { A: "白面羊", B: "黑面羊", C: "灰面羊" } as const;
export type SheepId = keyof typeof SHEEP;
export function sheepRoles(seed: number) {
  const roles = shuffle(Object.keys(SHEEP_ROLES) as SheepRole[], seed + 31);
  return { A: roles[0], B: roles[1], C: roles[2] } as Record<SheepId, SheepRole>;
}
export const cloneLike = (seed: number): SheepId => (Object.entries(sheepRoles(seed)).find(([, r]) => r === "nucleus")![0]) as SheepId;

/* ---------------- 2.3 胚胎工程 ---------------- */
export const IVF_STEPS = {
  collect: "采集卵母细胞，培养到 MⅡ 期", capacitate: "精子获能处理", fertilize: "在获能溶液或专用受精溶液中完成受精",
  culture: "早期胚胎培养到桑葚胚或囊胚", transfer: "移植到同期发情的受体母牛子宫内",
} as const;
export const IVF_ORDER = Object.keys(IVF_STEPS) as (keyof typeof IVF_STEPS)[];
export const SPLIT_PARTS = { icm: "将内细胞团均等分割", trophoblast: "只分割滋养层", any: "随便切成两半即可" } as const;
export const splitEmbryos = (seed: number) => pick([3, 4, 5, 6, 8], seed + 37);
export const ROLE_KINDS = { donor: "供体", recipient: "受体" } as const;
export const TRANSFER_ROLES = {
  gene: ["具有优良的遗传性能和生产性能", "donor"], super: ["用促性腺激素处理，使其超数排卵", "donor"], heredity: ["后代的遗传特性主要来自它", "donor"],
  healthy: ["有健康的体质和正常繁殖能力", "recipient"], pregnant: ["负责妊娠和分娩", "recipient"],
} as const;

/* ---------------- 3.1 重组 DNA 技术的基本工具 ---------------- */
/** 限制酶：识别序列（上链 5'→3'）和切点前的碱基数 */
export const RE_ENZYMES = {
  ecori: { name: "EcoRⅠ", site: "GAATTC", at: 1 }, bamhi: { name: "BamHⅠ", site: "GGATCC", at: 1 }, bglii: { name: "BglⅡ", site: "AGATCT", at: 1 },
  hindiii: { name: "HindⅢ", site: "AAGCTT", at: 1 }, smai: { name: "SmaⅠ", site: "CCCGGG", at: 3 },
} as const;
export type ReEnzyme = keyof typeof RE_ENZYMES;
const BASES = "ATGC";
export const complement = (s: string) => s.split("").map(b => ({ A: "T", T: "A", G: "C", C: "G" })[b] ?? b).join("");
/** 黏性末端（单链突出部分）；平末端为空 */
export const overhang = (e: ReEnzyme) => { const { site, at } = RE_ENZYMES[e]; return site.length - 2 * at > 0 ? site.slice(at, site.length - at) : ""; };
/** 一段 18 bp 的 DNA，其中只出现一次所选酶的识别序列 */
export function cutTask(seed: number) {
  const enzyme = pick(["ecori", "bamhi", "hindiii", "smai"] as const, seed + 41), r = rng(seed + 43), { site, at } = RE_ENZYMES[enzyme];
  const p = int(r, 3, 9);
  let seq = "";
  for (let t = 0; t < 50; t++) {
    const rand = (n: number) => Array.from({ length: n }, () => BASES[Math.floor(r() * 4)]).join("");
    seq = rand(p) + site + rand(18 - p - site.length);
    if (seq.indexOf(site) === p && seq.indexOf(site, p + 1) < 0) break;
  }
  return { enzyme, seq, start: p, cut: p + at };
}
export const vectorEnzyme = (seed: number) => pick(["ecori", "bamhi", "hindiii"] as const, seed + 47);
export const FRAGMENT_ENZYMES = ["ecori", "bamhi", "bglii", "hindiii", "smai"] as const;
export const matchAnswer = (e: ReEnzyme) => FRAGMENT_ENZYMES.filter(f => overhang(f) !== "" && overhang(f) === overhang(e));
export const TOOL_KINDS = { re: "限制酶", ligase: "DNA 连接酶", vector: "载体" } as const;
export const TOOL_ITEMS = {
  recognize: ["识别双链 DNA 分子的特定核苷酸序列", "re"], source: ["主要从原核生物中分离纯化出来", "re"], cutbond: ["使特定部位的磷酸二酯键断开", "re"],
  join: ["把两个 DNA 片段之间的磷酸二酯键连接起来", "ligase"], t4: ["T4 来源的这种酶也能连接平末端", "ligase"],
  plasmid: ["质粒：能自我复制，有限制酶切割位点和标记基因", "vector"], phage: ["噬菌体、动植物病毒", "vector"],
} as const;

/* ---------------- 3.2 基因工程的基本操作程序 ---------------- */
export const GE_STEPS = { get: "目的基因的筛选与获取", build: "基因表达载体的构建", intro: "将目的基因导入受体细胞", detect: "目的基因的检测与鉴定" } as const;
export const GE_ORDER = Object.keys(GE_STEPS) as (keyof typeof GE_STEPS)[];
export const PCR_STEPS = { denature: "变性：90 ℃以上，双链解开", anneal: "复性：50 ℃左右，引物与单链结合", extend: "延伸：72 ℃左右，耐高温的 DNA 聚合酶合成子链" } as const;
export const PCR_ORDER = Object.keys(PCR_STEPS) as (keyof typeof PCR_STEPS)[];
/** m 个模板 DNA 经 n 轮循环：DNA 分子数 m·2ⁿ，消耗引物 m·(2ⁿ⁺¹ − 2) 个 */
export function pcrTask(seed: number) {
  const n = pick([3, 4, 5, 6], seed + 53), m = pick([1, 2, 3], seed + 59);
  return { n, m, total: m * Math.pow(2, n), primers: m * (Math.pow(2, n + 1) - 2) };
}
/** 目的基因插在质粒的哪个抗性基因中间 */
export const insertSite = (seed: number) => pick(["tet", "amp"] as const, seed + 61);
export const PATTERNS = { a1t0: "能在含氨苄青霉素的平板上生长，不能在含四环素的平板上生长", a0t1: "不能在含氨苄青霉素的平板上生长，能在含四环素的平板上生长", a1t1: "两种平板上都能生长", a0t0: "两种平板上都不能生长" } as const;
export type Pattern = keyof typeof PATTERNS;
export const patternOf = (site: "tet" | "amp"): Pattern => (site === "tet" ? "a1t0" : "a0t1");

/* ---------------- 3.3 基因工程的应用 ---------------- */
export const APP_KINDS = { agri: "农牧业", med: "医药卫生", food: "食品工业" } as const;
export const APP_ITEMS = {
  btcotton: ["转 Bt 基因抗虫棉", "agri"], herbicide: ["抗除草剂的大豆", "agri"], lactose: ["乳汁中乳糖含量较少的转基因奶牛", "agri"],
  insulin: ["工程菌生产人胰岛素", "med"], mammary: ["乳腺生物反应器生产药用蛋白", "med"], interferon: ["工程菌生产干扰素", "med"],
  rennin: ["工程菌生产凝乳酶，用于制作奶酪", "food"], enzymes: ["工程菌生产淀粉酶、脂肪酶等食品工业用酶", "food"],
} as const;
export const MILK_PROTEINS = ["人凝血因子Ⅸ", "人血清白蛋白", "抗凝血酶Ⅲ"] as const;
export const milkProtein = (seed: number) => pick(MILK_PROTEINS, seed + 67);
export const PROMOTERS = { milk: "乳腺中特异表达的基因的启动子", any: "任意一种细菌的启动子", none: "不需要启动子" } as const;
export const RECIPIENTS = { zygote: "受精卵", mammary: "成熟的乳腺细胞", sperm: "精子" } as const;
/** 抗虫实验（示意）：每组 200 头棉铃虫幼虫，转基因组存活 s 头 */
export const btSurvivors = (seed: number) => pick([10, 16, 24, 30, 40], seed + 71);
export const btRate = (seed: number) => (200 - btSurvivors(seed)) / 2;
export const REFUGES = { refuge: "在抗虫棉田边种植一定比例的非转基因棉（庇护所）", more: "加大 Bt 蛋白的表达量就能一劳永逸", spray: "停种抗虫棉，改用大量化学农药" } as const;

/* ---------------- 3.4 蛋白质工程的原理和应用 ---------------- */
export const PE_STEPS = {
  func: "从预期的蛋白质功能出发", structure: "设计预期的蛋白质结构", sequence: "推测应有的氨基酸序列",
  gene: "找到并改变相对应的脱氧核苷酸序列（基因）或合成新的基因", product: "获得所需要的蛋白质",
} as const;
export const PE_ORDER = Object.keys(PE_STEPS) as (keyof typeof PE_STEPS)[];
export const PE_TARGETS = { gene: "改造或合成基因", protein: "直接改造蛋白质分子", mrna: "直接修改 mRNA" } as const;
/** 预期蛋白质的氨基酸数，求基因至少含有的碱基数（不考虑终止密码子等） */
export const peLength = (seed: number) => pick([51, 100, 124, 153, 200], seed + 73);
export const ENG_KINDS = { protein: "蛋白质工程", gene: "基因工程" } as const;
export const ENG_ITEMS = {
  novel: ["可以生产自然界没有的蛋白质", "protein"], start: ["从预期的蛋白质功能出发", "protein"], fastins: ["改变个别氨基酸，得到速效胰岛素类似物", "protein"],
  interferon: ["把干扰素的一个半胱氨酸变成丝氨酸，延长保存时间", "protein"], natural: ["原则上只能生产自然界已存在的蛋白质", "gene"],
  bt: ["把 Bt 基因导入棉花，培育抗虫棉", "gene"], insulin: ["把人胰岛素基因导入大肠杆菌，生产人胰岛素", "gene"],
} as const;

/* ---------------- 4.1 转基因产品的安全性 ---------------- */
export const CLAIM_KINDS = { sound: "有科学依据", myth: "没有科学依据" } as const;
export const CLAIMS = {
  review: ["转基因产品上市前要经过严格的安全性评价", "sound"], label: ["我国对农业转基因生物实行标识制度", "sound"],
  monitor: ["种植抗虫作物要监测害虫是否产生抗性", "sound"], flow: ["要评估外源基因随花粉扩散到近缘野生植物的可能", "sound"],
  integrate: ["吃了转基因食品，外源基因会整合到人的基因组里", "myth"], poison: ["凡是转基因的食品都有毒", "myth"], forever: ["经过评价批准的转基因产品就永远不需要再关注", "myth"],
} as const;
export const RISK_KINDS = { food: "食物安全", env: "生物安全（环境安全）" } as const;
export const RISKS = {
  allergen: ["可能出现新的过敏原", "food"], nutrient: ["营养成分可能发生改变", "food"], toxin: ["可能产生对人体有害的物质", "food"],
  weed: ["可能通过基因漂移形成“超级杂草”", "env"], nontarget: ["可能影响非目标生物", "env"], diversity: ["可能影响当地的生物多样性", "env"],
} as const;
export const ATTITUDES = { balance: "趋利避害，不能因噎废食", ban: "全面禁止一切转基因研究", ignore: "完全不必评价，放开种植" } as const;

/* ---------------- 4.2 关注生殖性克隆人 ---------------- */
export const CLONE_KINDS = { repro: "生殖性克隆", thera: "治疗性克隆" } as const;
export const CLONE_ITEMS = {
  goal: ["以产生新个体为目的", "repro"], womb: ["把克隆胚胎移入子宫，发育成个体", "repro"], forbid: ["中国政府不赞成、不允许、不支持、不接受", "repro"],
  cells: ["目的是获得用于治疗的细胞、组织或器官", "thera"], stem: ["利用胚胎干细胞治疗疾病的研究", "thera"], notoppose: ["我国不反对，但要有效监控和严格审查", "thera"],
} as const;
export const CLONE_REASONS = {
  ethics: "严重违反人类伦理道德，克隆人在家庭中的地位难以确定", tech: "技术尚不成熟，可能出现流产率高、畸形率高、出生后死亡率高等问题",
  same: "克隆人与核供体的遗传物质完全相同，所以没有任何问题", easy: "克隆人技术已经完全成熟、十分安全",
} as const;
export const CLONE_REASON_ANSWER = ["ethics", "tech"] as const;
export const CLONE_STANCES = { four: "不赞成、不允许、不支持、不接受任何生殖性克隆人实验", allow: "在严格审批下允许生殖性克隆人实验", free: "由个人自由决定" } as const;

/* ---------------- 4.3 禁止生物武器 ---------------- */
export const WEAPON_HISTORY = {
  war: "二战期间，侵华日军 731 部队对我国军民使用细菌武器，犯下滔天罪行",
  sign: "1972 年，《禁止生物武器公约》开放签署（1975 年生效）",
  join: "1984 年，我国加入《禁止生物武器公约》",
  state: "1998 年，中美两国元首在联合声明中重申：在任何情况下不发展、不生产、不储存生物武器",
} as const;
export const WEAPON_ORDER = Object.keys(WEAPON_HISTORY) as (keyof typeof WEAPON_HISTORY)[];
export const WEAPON_TRAITS = {
  spread: "传染性强，可能在人群中蔓延", wide: "影响范围广，难以控制", hard: "难以防治，危害持久",
  precise: "只伤害目标，绝不殃及平民", harmless: "对环境和生态没有影响",
} as const;
export const WEAPON_TRAIT_ANSWER = ["spread", "wide", "hard"] as const;
export const WEAPON_STANCES = {
  never: "在任何情况下不发展、不生产、不储存生物武器，并反对生物武器及其技术和设备的扩散",
  defense: "只要用于防御就可以储存", research: "可以为了研究而生产少量生物武器",
} as const;
