/**
 * 人教版高中生物学选择性必修 1《稳态与调节》18 个知识点的数据与按种子出题的规则（纯函数）。
 * 数值都是示意的整数或简单小数，只用四则运算，保证两端结果一致。
 */
import { pick, rng, shuffle } from "../../rng";

/** 曲线、结构的代号 */
export const MARKS = ["甲", "乙", "丙", "丁"] as const;
export const UPDOWN = { up: "升高（增加）", down: "降低（减少）" } as const;
export type UpDown = keyof typeof UPDOWN;

/* ---------------- 1.1 细胞生活的环境 ---------------- */
export const ENV_KINDS = { in: "属于内环境的成分", out: "不属于内环境的成分" } as const;
export const ENV_ITEMS = {
  glucose: ["葡萄糖", "in"], co2: ["CO₂", "in"], hormone: ["激素", "in"], antibody: ["抗体", "in"], urea: ["尿素", "in"], albumin: ["血浆蛋白", "in"],
  hemoglobin: ["血红蛋白（在红细胞内）", "out"], resp: ["呼吸酶（在细胞内）", "out"], pepsin: ["胃液中的胃蛋白酶", "out"], urine: ["膀胱中的尿液", "out"],
} as const;
export const FLUIDS = { plasma: "血浆", tissue: "组织液", lymph: "淋巴液" } as const;
export type Fluid = keyof typeof FLUIDS;
/** 几种细胞直接生活的环境 */
export const ENV_CELLS = {
  rbc: { name: "血液中的红细胞", fluids: ["plasma"] },
  capillary: { name: "毛细血管壁细胞", fluids: ["plasma", "tissue"] },
  lymphCap: { name: "毛细淋巴管壁细胞", fluids: ["lymph", "tissue"] },
  liver: { name: "肝细胞（组织细胞）", fluids: ["tissue"] },
  lymphocyte: { name: "淋巴细胞", fluids: ["lymph", "plasma"] },
} as const satisfies Record<string, { name: string; fluids: readonly Fluid[] }>;
export type EnvCell = keyof typeof ENV_CELLS;
export const envCell = (seed: number): EnvCell => pick(Object.keys(ENV_CELLS) as EnvCell[], seed + 3);
/** 配制质量分数 0.9% 的生理盐水需要的 NaCl 克数（按 1 mL ≈ 1 g 估算） */
export function salineTask(seed: number) {
  const ml = pick([100, 200, 500, 1000], seed + 5);
  return { ml, grams: (ml * 9) / 1000 };
}

/* ---------------- 1.2 内环境的稳态 ---------------- */
export const PH_MATERIALS = { water: "自来水", buffer: "缓冲液", tissue: "生物材料（肝匀浆）" } as const;
export type PhMaterial = keyof typeof PH_MATERIALS;
export const phReagent = (seed: number) => pick(["acid", "base"] as const, seed + 7);
/** 三条曲线按种子打乱后的代号：第 i 条曲线对应的材料 */
export const phOrder = (seed: number) => shuffle(Object.keys(PH_MATERIALS) as PhMaterial[], seed + 9);
export const waterMark = (seed: number) => (["甲", "乙", "丙"] as const)[phOrder(seed).indexOf("water")];
/** 滴加 drops 滴 0.1 mol/L HCl 或 NaOH 后的 pH（示意） */
export function phAfter(m: PhMaterial, reagent: "acid" | "base", drops: number) {
  const start = m === "tissue" ? 7.2 : 7, k = m === "water" ? 0.2 : m === "buffer" ? 0.01 : 0.015;
  const v = reagent === "acid" ? Math.max(2, start - k * drops) : Math.min(12, start + k * drops);
  return Math.round(v * 10) / 10;
}
/** 血液生化检查项目：[名称, 单位, 参考下限, 参考上限, 显示时除以的倍数]，数值是示意的 */
export const LAB_ITEMS = {
  glu: ["葡萄糖（空腹）", "mmol/L", 39, 61, 10], urea: ["尿素", "mmol/L", 25, 71, 10], tg: ["甘油三酯", "mmol/L", 5, 17, 10],
  k: ["钾", "mmol/L", 35, 55, 10], alt: ["丙氨酸氨基转移酶", "U/L", 9, 50, 1],
} as const;
export type LabItem = keyof typeof LAB_ITEMS;
export function labReport(seed: number) {
  const r = rng(seed + 11), keys = Object.keys(LAB_ITEMS) as LabItem[], bad = shuffle(keys, seed + 13).slice(0, 1 + Math.floor(r() * 3));
  return keys.map(id => {
    const [, , lo, hi] = LAB_ITEMS[id], span = hi - lo, isBad = bad.includes(id), high = r() < 0.6;
    const value = !isBad ? lo + Math.floor(span * (0.2 + r() * 0.6)) : high ? hi + 1 + Math.floor(span * (0.1 + r() * 0.5)) : lo - 1 - Math.floor(lo * (0.1 + r() * 0.3));
    return { id, value, bad: isBad };
  });
}
export const abnormalOf = (seed: number) => labReport(seed).filter(x => x.bad).map(x => x.id);

/* ---------------- 2.1 神经调节的结构基础 ---------------- */
export const NS_KINDS = { central: "中枢神经系统", peripheral: "外周神经系统" } as const;
export const NS_PARTS = {
  cerebrum: ["大脑", "central"], cerebellum: ["小脑", "central"], stem: ["脑干", "central"], hypo: ["下丘脑", "central"], cord: ["脊髓", "central"],
  cranial: ["脑神经", "peripheral"], spinal: ["脊神经", "peripheral"], symp: ["交感神经", "peripheral"], para: ["副交感神经", "peripheral"],
} as const;
export const AUTO_KINDS = { symp: "交感神经活动占优势", para: "副交感神经活动占优势" } as const;
export const AUTO_ITEMS = {
  heartUp: ["心跳加快", "symp"], bronchus: ["支气管扩张", "symp"], gutDown: ["胃肠蠕动和消化腺分泌减弱", "symp"], pupilBig: ["瞳孔扩张", "symp"],
  heartDown: ["心跳减慢", "para"], gutUp: ["胃肠蠕动和消化液分泌加强", "para"], pupilSmall: ["瞳孔收缩", "para"],
} as const;
/** 神经元四个部位（信息传递顺序）及种子决定的代号 */
export const NEURON_PARTS = { dendrite: "树突", soma: "细胞体", axon: "轴突", terminal: "神经末梢" } as const;
export const NEURON_ORDER = Object.keys(NEURON_PARTS) as (keyof typeof NEURON_PARTS)[];
export const neuronMarks = (seed: number) => shuffle(["A", "B", "C", "D"], seed + 15);

/* ---------------- 2.2 神经调节的基本方式 ---------------- */
export const ARC = { receptor: "感受器", afferent: "传入神经", center: "神经中枢", efferent: "传出神经", effector: "效应器" } as const;
export const ARC_ORDER = Object.keys(ARC) as (keyof typeof ARC)[];
export const ARC_OUTCOMES = { both: "有感觉，也有反应", feel: "有感觉，但没有反应", none: "没有感觉，也没有反应" } as const;
export type ArcOutcome = keyof typeof ARC_OUTCOMES;
/** 某处受损后刺激感受器的结果（神经中枢指脊髓中的低级中枢，这里不考） */
export const ARC_DAMAGE = {
  receptor: ["感受器", "none"], afferent: ["传入神经", "none"], efferent: ["传出神经", "feel"], effector: ["效应器", "feel"],
} as const satisfies Record<string, readonly [string, ArcOutcome]>;
export type ArcDamage = keyof typeof ARC_DAMAGE;
export const damageOf = (seed: number): ArcDamage => pick(Object.keys(ARC_DAMAGE) as ArcDamage[], seed + 17);
export const REFLEX_KINDS = { uncond: "非条件反射", cond: "条件反射" } as const;
export const REFLEX_ITEMS = {
  knee: ["膝跳反射", "uncond"], blink: ["异物靠近眼睛时眨眼", "uncond"], suck: ["婴儿的吮吸", "uncond"], plum: ["吃到酸梅分泌唾液", "uncond"],
  thinkPlum: ["望梅止渴", "cond"], tiger: ["谈虎色变", "cond"], bell: ["听到下课铃声走出教室", "cond"],
} as const;

/* ---------------- 2.3 神经冲动的产生和传导 ---------------- */
/** 动作电位（示意）：静息电位、峰值，单位 mV */
export function apTask(seed: number) {
  const rest = -pick([60, 65, 70, 75, 80], seed + 19), peak = pick([25, 30, 35, 40], seed + 21);
  return { rest, peak, amp: peak - rest };
}
/** 膜电位随时间变化（示意），t 单位 0.1 ms，0~60 */
export function apAt(t: number, rest: number, peak: number) {
  if (t <= 10 || t >= 45) return rest;
  if (t <= 18) return Math.round(rest + ((peak - rest) * (t - 10)) / 8);
  if (t <= 30) return Math.round(peak - ((peak - rest + 10) * (t - 18)) / 12);
  return Math.round(rest - 10 + (10 * (t - 30)) / 15);
}
export const IONS = { naIn: "Na⁺ 内流", kOut: "K⁺ 外流", clIn: "Cl⁻ 内流" } as const;
/** 电流表两电极都接在膜外，刺激后指针偏转的次数 */
export const GALVO = {
  side: { text: "刺激点在两个电极的同一侧（a 的左侧）", stim: 60, synapse: false, times: 2 },
  middle: { text: "刺激点恰好在两个电极连线的中点", stim: 190, synapse: false, times: 0 },
  between: { text: "刺激点在两个电极之间，离 a 更近", stim: 160, synapse: false, times: 2 },
  synFwd: { text: "a、b 分别在突触前、后两个神经元上，刺激突触前神经元", stim: 70, synapse: true, times: 2 },
  synBack: { text: "a、b 分别在突触前、后两个神经元上，刺激突触后神经元", stim: 290, synapse: true, times: 1 },
} as const;
export type GalvoCase = keyof typeof GALVO;
export const galvoOf = (seed: number): GalvoCase => pick(Object.keys(GALVO) as GalvoCase[], seed + 23);
export const DRUG_EFFECTS = { keep: "突触后神经元持续兴奋", none: "突触后神经元不能兴奋", normal: "传递不受影响" } as const;
export type DrugEffect = keyof typeof DRUG_EFFECTS;
export const DRUGS = {
  esterase: ["抑制分解兴奋性递质（乙酰胆碱）的酶的活性", "keep"], block: ["与突触后膜上的受体结合，但不能打开离子通道", "none"],
  release: ["阻止突触前膜释放神经递质", "none"], reuptake: ["阻止突触前膜回收兴奋性递质", "keep"],
} as const satisfies Record<string, readonly [string, DrugEffect]>;
export type Drug = keyof typeof DRUGS;
export const drugOf = (seed: number): Drug => pick(Object.keys(DRUGS) as Drug[], seed + 25);

/* ---------------- 2.4 神经系统的分级调节 ---------------- */
export const CORTEX_KINDS = { upper: "中央前回的上部（顶部）", lower: "中央前回的下部" } as const;
export const CORTEX_ITEMS = {
  toe: ["脚趾", "upper"], knee: ["膝", "upper"], ankle: ["踝", "upper"], tongue: ["舌", "lower"], lip: ["唇", "lower"], face: ["面部", "lower"],
} as const;
export const URINE_OUTCOMES = { control: "能排尿，也能有意识地控制排尿", reflex: "能完成排尿反射，但不能有意识地控制", none: "不能完成排尿反射" } as const;
export type UrineOutcome = keyof typeof URINE_OUTCOMES;
export const URINE_CASES = {
  adult: ["健康的成年人", "control"], baby: ["婴儿（大脑发育尚未完善）", "reflex"],
  chest: ["胸部脊髓横断的患者（腰骶部脊髓完好）", "reflex"], sacral: ["腰骶部脊髓中的排尿中枢受损的患者", "none"],
} as const satisfies Record<string, readonly [string, UrineOutcome]>;
export type UrineCase = keyof typeof URINE_CASES;
export const urineOf = (seed: number): UrineCase => pick(Object.keys(URINE_CASES) as UrineCase[], seed + 27);
export const BRAIN_CENTERS = { cortex: "大脑皮层", cerebellum: "小脑", stem: "脑干", hypo: "下丘脑", cord: "脊髓" } as const;
export const CENTER_ITEMS = {
  speak: ["语言、学习和记忆", "cortex"], balance: ["协调运动、维持身体平衡", "cerebellum"], breath: ["调节呼吸、心脏功能的基本中枢", "stem"],
  temp: ["体温调节、水平衡调节中枢", "hypo"], kneeJerk: ["膝跳反射的中枢", "cord"],
} as const;

/* ---------------- 2.5 人脑的高级功能 ---------------- */
export const SPEECH_AREAS = { W: "W 区（书写）", V: "V 区（视觉性）", S: "S 区（运动性）", H: "H 区（听觉性）" } as const;
export type SpeechArea = keyof typeof SPEECH_AREAS;
export const PATIENTS = {
  W: "能看懂文字、听懂别人谈话，也能讲话，但不会书写",
  V: "能写字、能讲话、能听懂别人谈话，但看不懂文字",
  S: "能看懂文字、听懂别人谈话，却不能讲话",
  H: "能讲话、能写字、能看懂文字，但听不懂别人的谈话",
} as const satisfies Record<SpeechArea, string>;
export const patientOf = (seed: number): SpeechArea => pick(["W", "V", "S", "H"] as const, seed + 29);
export const MEMORY_KINDS = { short: "短时记忆", long: "长时记忆" } as const;
export const MEMORY_ITEMS = {
  chat: ["可能与神经元之间即时的信息交流有关", "short"], hippo: ["与大脑皮层下一个形状像海马的脑区有关", "short"], phone: ["临时记住一个只用一次的验证码", "short"],
  synapse: ["可能与突触形态及功能的改变以及新突触的建立有关", "long"], repeat: ["经过反复运用、强化而形成", "long"],
} as const;

/* ---------------- 3.1 激素与内分泌系统 ---------------- */
export const SECRETION_RESULTS = { yes: "胰腺分泌胰液", no: "胰腺不分泌胰液" } as const;
export const SECRETIN_CASES = {
  gut: ["把稀盐酸注入狗的上段小肠肠腔", "yes"], blood: ["把稀盐酸直接注入狗的血液", "no"],
  cut: ["切除通向这段小肠的神经，只留下血管，再向肠腔注入稀盐酸", "yes"], extract: ["把小肠黏膜与稀盐酸混合研磨，将提取液注入另一只狗的静脉", "yes"],
} as const;
export type SecretinCase = keyof typeof SECRETIN_CASES;
export const secretinPair = (seed: number) => shuffle(Object.keys(SECRETIN_CASES) as SecretinCase[], seed + 31).slice(0, 2);
export const GLAND_KINDS = { hypo: "下丘脑", pituitary: "垂体", thyroid: "甲状腺", adrenal: "肾上腺", islet: "胰岛", gonad: "性腺" } as const;
export const GLAND_ITEMS = {
  trh: ["促甲状腺激素释放激素", "hypo"], adh: ["抗利尿激素（合成）", "hypo"], gh: ["生长激素", "pituitary"], tsh: ["促甲状腺激素", "pituitary"],
  th: ["甲状腺激素", "thyroid"], epi: ["肾上腺素", "adrenal"], insulin: ["胰岛素", "islet"], glucagon: ["胰高血糖素", "islet"], testo: ["睾酮", "gonad"],
} as const;
export const METHOD_KINDS = { sub: "减法原理（去除某种因素）", add: "加法原理（人为增加某种因素）" } as const;
export const METHOD_ITEMS = {
  castrate: ["摘除公鸡的睾丸", "sub"], transplant: ["给阉割的公鸡重新移植睾丸", "add"], pancreas: ["切除狗的胰腺", "sub"],
  inject: ["给糖尿病狗注射胰岛提取液", "add"], thyroidCut: ["摘除幼年狗的甲状腺", "sub"], feed: ["给蝌蚪饲喂甲状腺激素", "add"],
} as const;

/* ---------------- 3.2 激素调节的过程 ---------------- */
/** 进食后血糖与两种激素（示意）：t 单位分钟，0~180 */
export function glucoseTask(seed: number) {
  const peak = pick([7, 8, 9], seed + 33), insulinFirst = pick([true, false], Math.floor(seed / 4) + 35);
  const glu = (t: number) => Math.round((t <= 30 ? 5 + ((peak - 5) * t) / 30 : Math.max(5, peak - ((peak - 5) * (t - 30)) / 90)) * 10) / 10;
  const insulin = (t: number) => Math.round(10 + (glu(t) - 5) * 20), glucagon = (t: number) => Math.round(50 - (glu(t) - 5) * 8);
  return { peak, glu, insulin, glucagon, insulinMark: insulinFirst ? MARKS[0] : MARKS[1] };
}
/** 甲状腺激素的分级调节：几种情况下 TRH、TSH、甲状腺激素的变化 */
export const AXIS_CASES = {
  iodine: ["长期缺碘", ["up", "up", "down"]], inject: ["长期注射较多的甲状腺激素", ["down", "down", "up"]],
  pituitary: ["切除垂体", ["up", "down", "down"]], cut: ["切除甲状腺", ["up", "up", "down"]],
} as const satisfies Record<string, readonly [string, readonly UpDown[]]>;
export type AxisCase = keyof typeof AXIS_CASES;
export const axisOf = (seed: number): AxisCase => pick(Object.keys(AXIS_CASES) as AxisCase[], seed + 37);
export const AXIS_HORMONES = ["促甲状腺激素释放激素（TRH）", "促甲状腺激素（TSH）", "甲状腺激素"] as const;
export const CASCADE = {
  hypo: "下丘脑分泌促甲状腺激素释放激素（TRH）",
  pit: "TRH 作用于垂体，垂体分泌促甲状腺激素（TSH）",
  thy: "TSH 作用于甲状腺，甲状腺分泌甲状腺激素",
  fb: "甲状腺激素含量增加到一定程度，抑制下丘脑和垂体的分泌",
} as const;
export const CASCADE_ORDER = Object.keys(CASCADE) as (keyof typeof CASCADE)[];

/* ---------------- 3.3 体液调节与神经调节的关系 ---------------- */
export const THERMO_RESP = {
  vasoCon: "皮肤血管收缩", vasoDil: "皮肤血管舒张", sweatUp: "汗腺分泌增加", sweatDown: "汗腺分泌减少",
  shiver: "骨骼肌战栗", hormone: "甲状腺激素、肾上腺素分泌增加",
} as const;
export type ThermoResp = keyof typeof THERMO_RESP;
export const THERMO_ANSWER = { cold: ["vasoCon", "sweatDown", "shiver", "hormone"], hot: ["vasoDil", "sweatUp"] } as const satisfies Record<string, readonly ThermoResp[]>;
export const thermoEnv = (seed: number) => pick(["cold", "hot"] as const, seed + 39);
export const WATER_CASES = {
  salty: ["一次吃了过咸的食物", ["up", "up", "down"]], thirsty: ["长时间没有喝水", ["up", "up", "down"]], drink: ["一次大量饮水", ["down", "down", "up"]],
} as const satisfies Record<string, readonly [string, readonly UpDown[]]>;
export type WaterCase = keyof typeof WATER_CASES;
export const waterOf = (seed: number): WaterCase => pick(Object.keys(WATER_CASES) as WaterCase[], seed + 41);
export const WATER_VARS = ["细胞外液渗透压", "垂体释放的抗利尿激素", "尿量"] as const;
export const COMPARE_KINDS = { nerve: "神经调节", humor: "体液调节" } as const;
export const COMPARE_ITEMS = {
  arc: ["作用途径是反射弧", "nerve"], fluid: ["作用途径是体液运输", "humor"], fast: ["反应速度迅速", "nerve"], slow: ["反应速度较缓慢", "humor"],
  narrow: ["作用范围准确、比较局限", "nerve"], wide: ["作用范围较广泛", "humor"], short: ["作用时间短暂", "nerve"], long: ["作用时间比较长", "humor"],
} as const;

/* ---------------- 4.1 免疫系统的组成和功能 ---------------- */
export const IMMUNE_KINDS = { organ: "免疫器官", cell: "免疫细胞", substance: "免疫活性物质" } as const;
export const IMMUNE_PARTS = {
  marrow: ["骨髓", "organ"], thymus: ["胸腺", "organ"], spleen: ["脾", "organ"], node: ["淋巴结", "organ"],
  b: ["B 细胞", "cell"], t: ["T 细胞", "cell"], macro: ["巨噬细胞", "cell"], dc: ["树突状细胞", "cell"],
  antibody: ["抗体", "substance"], cytokine: ["细胞因子", "substance"], lysozyme: ["溶菌酶", "substance"],
} as const;
export const LINE_KINDS = { first: "第一道防线", second: "第二道防线", third: "第三道防线" } as const;
export const LINE_ITEMS = {
  skin: ["皮肤", "first"], mucosa: ["呼吸道黏膜上的纤毛", "first"], tear: ["泪液中的溶菌酶", "first"],
  blood: ["体液中的杀菌物质（如溶菌酶）", "second"], phago: ["吞噬细胞的吞噬作用", "second"],
  humoral: ["抗体与病原体特异性结合", "third"], cellular: ["细胞毒性 T 细胞裂解靶细胞", "third"],
} as const;
export const IMMUNE_FUNCS = { defense: "免疫防御", stable: "免疫自稳", surveil: "免疫监视" } as const;
export type ImmuneFunc = keyof typeof IMMUNE_FUNCS;
export const FUNC_CASES = {
  flu: ["清除侵入人体的流感病毒", "defense"], toxin: ["中和破伤风杆菌产生的毒素", "defense"], old: ["清除体内衰老、损伤的红细胞", "stable"],
  tumor: ["识别并清除体内突变产生的肿瘤细胞", "surveil"],
} as const satisfies Record<string, readonly [string, ImmuneFunc]>;
export type FuncCase = keyof typeof FUNC_CASES;
export const funcOf = (seed: number): FuncCase => pick(Object.keys(FUNC_CASES) as FuncCase[], seed + 43);

/* ---------------- 4.2 特异性免疫 ---------------- */
export const HUMORAL = {
  contact: "一些病原体与 B 细胞接触，为激活 B 细胞提供第一个信号",
  present: "抗原呈递细胞摄取、处理病原体，将抗原呈递给辅助性 T 细胞",
  bind: "辅助性 T 细胞表面的特定分子发生变化并与 B 细胞结合（第二个信号），并分泌细胞因子",
  divide: "B 细胞增殖、分化为浆细胞和记忆 B 细胞",
  secrete: "浆细胞分泌抗体，抗体与病原体结合，抑制其增殖或对人体细胞的黏附",
} as const;
export const HUMORAL_ORDER = Object.keys(HUMORAL) as (keyof typeof HUMORAL)[];
/** 两次接触同种抗原后的抗体浓度（示意）：第二次峰值是第一次的 times 倍 */
export function secondTask(seed: number) {
  const r = rng(seed + 45), p1 = [10, 12, 15, 20][Math.floor(r() * 4)], times = [5, 6, 8, 10][Math.floor(r() * 4)], day2 = [28, 35, 42][Math.floor(r() * 3)];
  const at = (d: number) => {
    const first = d < 4 ? 0 : d <= 14 ? Math.round((p1 * (d - 4)) / 10) : Math.max(1, Math.round(p1 - ((p1 - 1) * (d - 14)) / 14));
    if (d <= day2) return first;
    const k = d - day2, p2 = p1 * times;
    return k <= 1 ? first : k <= 7 ? Math.round(first + ((p2 - first) * (k - 1)) / 6) : Math.max(1, Math.round(p2 - (p2 * (k - 7)) / 40));
  };
  return { p1, times, day2, p2: p1 * times, at };
}
export const IMMUNE_CELLS = { apc: "抗原呈递细胞", th: "辅助性 T 细胞", plasma: "浆细胞", ctl: "细胞毒性 T 细胞", memB: "记忆 B 细胞" } as const;
export type ImmuneCell = keyof typeof IMMUNE_CELLS;
export const CELL_DESC = {
  apc: "摄取、加工处理抗原，并把抗原信息暴露在细胞表面，呈递给其他免疫细胞",
  th: "分泌细胞因子，促进 B 细胞和细胞毒性 T 细胞的分裂、分化",
  plasma: "不能识别抗原，但能分泌大量抗体",
  ctl: "识别、接触并裂解被同样病原体感染的靶细胞",
  memB: "再次接触同种抗原时，能迅速增殖分化，分化后快速产生大量抗体",
} as const satisfies Record<ImmuneCell, string>;
export const cellOf = (seed: number): ImmuneCell => pick(Object.keys(CELL_DESC) as ImmuneCell[], seed + 47);

/* ---------------- 4.3 免疫失调 ---------------- */
export const DISORDER_KINDS = { allergy: "过敏反应", auto: "自身免疫病", defect: "免疫缺陷病" } as const;
export const DISORDER_ITEMS = {
  pollen: ["花粉引起的过敏性鼻炎", "allergy"], penicillin: ["注射青霉素后出现休克", "allergy"], rheum: ["风湿性心脏病", "auto"], lupus: ["系统性红斑狼疮", "auto"],
  ra: ["类风湿关节炎", "auto"], aids: ["艾滋病", "defect"], thymus: ["先天性胸腺发育不全", "defect"],
} as const;
/** HIV 浓度与辅助性 T 细胞数量（示意）：year 0~10 */
export const hivAt = (y: number) => (y <= 1 ? Math.round(80 * y) : y <= 2 ? Math.round(80 - 60 * (y - 1)) : y <= 7 ? 20 + Math.round(2 * (y - 2)) : Math.min(100, Math.round(30 + 25 * (y - 7))));
export const tcellAt = (y: number) => (y <= 1 ? Math.round(100 - 20 * y) : y <= 2 ? Math.round(80 + 5 * (y - 1)) : Math.max(5, Math.round(85 - 10 * (y - 2))));
export const tcellMark = (seed: number) => pick([MARKS[0], MARKS[1]], seed + 49);
export const ALLERGY = {
  first: "过敏原初次进入机体，刺激机体产生抗体",
  adsorb: "抗体吸附在某些细胞（如肥大细胞）的表面",
  again: "相同的过敏原再次进入机体，与吸附在细胞表面的抗体结合",
  release: "这些细胞释放组胺等物质",
  sign: "毛细血管扩张、血管壁通透性增强、平滑肌收缩，出现过敏症状",
} as const;
export const ALLERGY_ORDER = Object.keys(ALLERGY) as (keyof typeof ALLERGY)[];

/* ---------------- 4.4 免疫学的应用 ---------------- */
export const USE_KINDS = { prevent: "免疫预防", diagnose: "免疫诊断", treat: "免疫治疗" } as const;
export const USE_ITEMS = {
  hbv: ["接种乙肝疫苗", "prevent"], bcg: ["新生儿接种卡介苗", "prevent"], test: ["用抗体检测血液中是否有某种病原体的抗原", "diagnose"],
  hcg: ["用试纸检测尿液中的 hCG（早孕检测）", "diagnose"], cytokine: ["给患者输入细胞因子增强免疫功能", "treat"], suppress: ["器官移植后使用免疫抑制剂", "treat"],
} as const;
/** 器官移植供者配型：四位候选供者 HLA 相合的位点数（示意，满分 6） */
export function donorTask(seed: number) {
  const matches = shuffle([2, 3, 4, 5, 6], seed + 51).slice(0, 4);
  return { matches, best: MARKS[matches.indexOf(Math.max(...matches))] };
}

/* ---------------- 5.1 植物生长素 ---------------- */
export const BENDS = { left: "向左弯曲生长", right: "向右弯曲生长", straight: "直立生长", none: "不生长也不弯曲" } as const;
export type Bend = keyof typeof BENDS;
/** 胚芽鞘实验（光都从右侧照来） */
export const AUXIN_SETUPS = {
  intact: { text: "完整的胚芽鞘，右侧单侧光照射", tip: true, cap: false, base: false, light: true, agar: false, sheet: false, bend: "right" },
  noTip: { text: "切去尖端，右侧单侧光照射", tip: false, cap: false, base: false, light: true, agar: false, sheet: false, bend: "none" },
  capTip: { text: "尖端罩上不透光的锡箔小帽，右侧单侧光照射", tip: true, cap: true, base: false, light: true, agar: false, sheet: false, bend: "straight" },
  capBase: { text: "用锡箔遮住尖端下面的一段，右侧单侧光照射", tip: true, cap: false, base: true, light: true, agar: false, sheet: false, bend: "right" },
  agar: { text: "切去尖端，在切面左侧放一块含生长素的琼脂块（黑暗中）", tip: false, cap: false, base: false, light: false, agar: true, sheet: false, bend: "right" },
  sheet: { text: "在尖端与下部之间隔一层琼脂片，右侧单侧光照射", tip: true, cap: false, base: false, light: true, agar: false, sheet: true, bend: "right" },
} as const satisfies Record<string, { text: string; tip: boolean; cap: boolean; base: boolean; light: boolean; agar: boolean; sheet: boolean; bend: Bend }>;
export type AuxinSetup = keyof typeof AUXIN_SETUPS;
export const auxinPair = (seed: number) => shuffle(Object.keys(AUXIN_SETUPS) as AuxinSetup[], seed + 53).slice(0, 2);
export const ORGANS = { root: { name: "根", opt: -10 }, bud: { name: "芽", opt: -8 }, stem: { name: "茎", opt: -4 } } as const;
export type Organ = keyof typeof ORGANS;
export const EFFECTS = { promote: "促进生长", none: "既不促进也不抑制", inhibit: "抑制生长" } as const;
export type Effect = keyof typeof EFFECTS;
/** 生长素浓度为 10^e mol/L 时对某器官的作用（示意，正为促进、负为抑制） */
export const auxinEffect = (organ: Organ, e: number) => {
  const d = e - ORGANS[organ].opt;
  return d < 0 ? Math.max(0, 100 - 25 * d * d) : Math.max(-100, 100 - 25 * d * d);
};
export const effectKind = (v: number): Effect => (v > 0 ? "promote" : v < 0 ? "inhibit" : "none");
export function organTask(seed: number) {
  const organ = pick(Object.keys(ORGANS) as Organ[], seed + 55);
  const list = Array.from({ length: 11 }, (_, k) => k - 12).filter(e => Math.abs(auxinEffect(organ, e)) >= 50);
  const e = pick(list, seed + 57);
  return { organ, e, effect: effectKind(auxinEffect(organ, e)) };
}

/* ---------------- 5.2 其他植物激素 ---------------- */
export const PHYTO_KINDS = { ga: "赤霉素", ck: "细胞分裂素", aba: "脱落酸", eth: "乙烯", br: "油菜素内酯" } as const;
export const PHYTO_ITEMS = {
  tall: ["促进细胞伸长，引起植株增高；促进种子萌发", "ga"], divide: ["促进细胞分裂；促进芽的分化、侧枝发育", "ck"],
  dormant: ["抑制细胞分裂；促进气孔关闭；维持种子休眠", "aba"], ripen: ["促进果实成熟；促进叶、花、果实脱落", "eth"],
  pollen: ["促进茎、叶细胞的扩展和分裂，促进花粉管生长", "br"],
} as const;
/** 种子萌发过程中两种激素的含量（示意，day 0~10） */
export const abaAt = (d: number) => Math.max(5, 80 - 8 * d);
export const gaAt = (d: number) => Math.min(85, 10 + 8 * d);
export const abaMark = (seed: number) => pick([MARKS[0], MARKS[1]], seed + 59);
export const PAIR_KINDS = { same: "作用效果相同（协同）", opposite: "作用效果相反" } as const;
export const PAIR_ITEMS = {
  gaAba: ["赤霉素与脱落酸：对种子萌发", "opposite"], iaaCk: ["生长素与细胞分裂素：对细胞分裂", "same"],
  iaaGa: ["生长素与赤霉素：对细胞伸长", "same"], ckAba: ["细胞分裂素与脱落酸：对细胞分裂", "opposite"],
} as const;

/* ---------------- 5.3 植物生长调节剂的应用 ---------------- */
export const CONCS = [0, 50, 100, 150, 200, 250, 300] as const;
/** 2,4-D 浓度（mg/L，示意）与插条平均生根数（示意） */
export function rootTask(seed: number) {
  const p = pick([2, 3, 4], seed + 61), roots = CONCS.map((_, i) => (i === 0 ? 6 : Math.max(2, 22 - 5 * Math.abs(i - p))));
  return { roots, best: CONCS[p] as number, lo: CONCS[p - 1] as number, hi: CONCS[p + 1] as number };
}
export const REG_KINDS = { auxin: "生长素类调节剂", ga: "赤霉素类", eth: "乙烯类（乙烯利）", ck: "细胞分裂素类" } as const;
export const REG_ITEMS = {
  cutting: ["用 NAA 处理插条，促进生根", "auxin"], weed: ["用高浓度 2,4-D 除去单子叶农田中的双子叶杂草", "auxin"],
  beer: ["处理大麦种子，无须发芽就能产生 α-淀粉酶", "ga"], grape: ["使葡萄果实增大、无核", "ga"],
  banana: ["催熟香蕉、菠萝", "eth"], fresh: ["蔬菜保鲜，延长贮藏期", "ck"],
} as const;

/* ---------------- 5.4 环境因素参与调节植物的生命活动 ---------------- */
export const LIGHT_PLANS = { h8: "每天光照 8 小时", h10: "每天光照 10 小时", h12: "每天光照 12 小时", h14: "每天光照 14 小时", h16: "每天光照 16 小时", flash: "每天光照 8 小时，但长夜中间闪光打断" } as const;
export type LightPlan = keyof typeof LIGHT_PLANS;
const HOURS: Record<LightPlan, number> = { h8: 8, h10: 10, h12: 12, h14: 14, h16: 16, flash: 8 };
export function flowerTask(seed: number) {
  const long = pick([true, false], seed + 63), crit = pick([11, 13], Math.floor(seed / 2) + 65);
  const answer = (Object.keys(LIGHT_PLANS) as LightPlan[]).filter(p => (p === "flash" ? long : long ? HOURS[p] > crit : HOURS[p] < crit));
  return { long, crit, answer };
}
export const FACTOR_KINDS = { light: "光", temp: "温度", gravity: "重力" } as const;
export const FACTOR_ITEMS = {
  lettuce: ["莴苣种子需要在有光的条件下才能萌发", "light"], phyto: ["光敏色素感受红光和远红光，结构改变后影响基因表达", "light"],
  wheat: ["冬小麦经历一段时期低温后才能开花", "temp"], ring: ["树木形成年轮", "temp"],
  root: ["根向地生长，茎背地生长", "gravity"], starch: ["淀粉体沿重力方向沉降，引起生长素分布不均", "gravity"],
} as const;
export const GRAVITY_RESULTS = { highSlow: "生长素浓度较高，生长较慢", highFast: "生长素浓度较高，生长较快", lowSlow: "生长素浓度较低，生长较慢", lowFast: "生长素浓度较低，生长较快" } as const;
export type GravityResult = keyof typeof GRAVITY_RESULTS;
export const GRAVITY_CASES = {
  rootNear: ["根的近地侧", "highSlow"], rootFar: ["根的远地侧", "lowFast"], stemNear: ["茎的近地侧", "highFast"], stemFar: ["茎的远地侧", "lowSlow"],
} as const satisfies Record<string, readonly [string, GravityResult]>;
export type GravityCase = keyof typeof GRAVITY_CASES;
export const gravityOf = (seed: number): GravityCase => pick(Object.keys(GRAVITY_CASES) as GravityCase[], seed + 67);
