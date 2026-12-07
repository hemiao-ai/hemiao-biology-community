/**
 * 人教版高中生物学选择性必修 2《生物与环境》14 个知识点的数据与按种子出题的规则（纯函数）。
 * 数值都是示意的整数或简单小数，只用四则运算，保证两端结果一致；曲线数据直接写成整数表，不用三角函数。
 */
import { pick, rng, shuffle } from "../../rng";

/* ---------------- 1.1 种群的数量特征 ---------------- */
/** 五点取样：5 个 1 m² 样方的个体数（平均值为整数） */
export function quadratTask(seed: number) {
  const r = rng(seed + 101), mean = 4 + Math.floor(r() * 6), devs = shuffle([-2, -1, 0, 1, 2], seed + 102);
  return { counts: devs.map(d => mean + d), density: mean };
}
/** 标记重捕法：N = M × n ÷ m */
export function markTask(seed: number) {
  const r = rng(seed + 103), m = [4, 5, 8, 10][Math.floor(r() * 4)], n = m * [3, 4, 5, 6][Math.floor(r() * 4)], M = [20, 30, 40, 50][Math.floor(r() * 4)];
  return { M, n, m, N: (M * n) / m };
}
export const AGE_KINDS = { grow: "增长型", stable: "稳定型", decline: "衰退型" } as const;
export type AgeKind = keyof typeof AGE_KINDS;
/** 幼年、成年、老年个体所占的百分比（示意） */
export const AGE_BARS: Record<AgeKind, [number, number, number]> = { grow: [55, 30, 15], stable: [36, 34, 30], decline: [15, 35, 50] };
export const ageOf = (seed: number): AgeKind => pick(["grow", "stable", "decline"] as const, seed + 104);

/* ---------------- 1.2 种群数量的变化 ---------------- */
/** J 形增长：Nt = N0 × λ^t */
export function jTask(seed: number) {
  const r = rng(seed + 111), n0 = [10, 20, 50][Math.floor(r() * 3)], lambda = [2, 3][Math.floor(r() * 2)], t = lambda === 2 ? 3 + Math.floor(r() * 3) : 2 + Math.floor(r() * 2);
  let nt = n0;
  for (let i = 0; i < t; i++) nt *= lambda;
  return { n0, lambda, t, nt };
}
export const kOf = (seed: number) => pick([400, 600, 800, 1000] as const, seed + 112);
/** S 形增长的离散模型（只用于画图）：N(t+1) = N + rN(1 − N/K) */
export function logistic(k: number, r: number, steps = 30, n0 = 10) {
  const out: [number, number][] = [[0, n0]];
  let n = n0;
  for (let t = 1; t <= steps; t++) { n = n + r * n * (1 - n / k); out.push([t, Math.round(n)]); }
  return out;
}
/** 血细胞计数板：5 个中方格共 X 个，25 个中方格，计数室 0.1 mm³，稀释倍数 d；答案单位 ×10⁵ 个/mL */
export function yeastCount(seed: number) {
  const r = rng(seed + 113), x = 24 + 4 * Math.floor(r() * 11), dilution = [1, 10][Math.floor(r() * 2)];
  return { x, dilution, per5: (x * 5 * dilution) / 10 };
}

/* ---------------- 1.3 影响种群数量变化的因素 ---------------- */
export const FACTOR_KINDS = { density: "密度制约因素", nondensity: "非密度制约因素" } as const;
export const FACTOR_ITEMS = {
  food: ["食物短缺", "density"], enemy: ["天敌捕食", "density"], disease: ["传染病流行", "density"], intra: ["种内竞争加剧", "density"],
  cold: ["寒潮突然降温", "nondensity"], drought: ["干旱", "nondensity"], fire: ["森林火灾", "nondensity"],
} as const;
/** 捕食关系的两条曲线（示意整数）：被捕食者先增先减，捕食者后增后减 */
export const PREY = [40, 62, 84, 90, 72, 46, 30, 34, 52, 78, 90, 76, 50];
export const PREDATOR = [20, 22, 30, 42, 52, 50, 40, 28, 22, 24, 34, 46, 52];
/** 图中的“甲”是不是捕食者 */
export const predatorLabel = (seed: number) => pick(["a", "b"] as const, seed + 121);

/* ---------------- 2.1 群落的结构 ---------------- */
export const RELATIONS = { predation: "捕食", competition: "种间竞争", mutualism: "互利共生", parasitism: "寄生" } as const;
export type Relation = keyof typeof RELATIONS;
/** 三种关系的示意曲线（甲、乙两个种群的数量） */
export const RELATION_CURVES: Record<"predation" | "competition" | "mutualism", [number[], number[]]> = {
  predation: [PREY, PREDATOR],
  competition: [[10, 20, 36, 52, 66, 76, 82, 86, 88, 88, 88, 88, 88], [10, 18, 28, 34, 34, 30, 24, 17, 11, 6, 3, 1, 0]],
  mutualism: [[20, 28, 40, 54, 66, 72, 62, 50, 44, 50, 60, 70, 74], [16, 24, 34, 46, 56, 62, 54, 42, 38, 42, 52, 60, 64]],
};
export const relationOf = (seed: number) => pick(["predation", "competition", "mutualism"] as const, seed + 131);
export const SPACE_KINDS = { vertical: "垂直结构", horizontal: "水平结构", none: "不属于群落的空间结构" } as const;
export const SPACE_ITEMS = {
  tree: ["森林中乔木、灌木、草本植物分层分布", "vertical"], bird: ["林冠层、中层、林下层栖息着不同的鸟", "vertical"], fish: ["池塘中鳙鱼、草鱼、青鱼分布在不同水层", "vertical"],
  patch: ["草地上不同地段分布着不同的植物种群，呈镶嵌分布", "horizontal"], salt: ["由于土壤湿度和盐碱度不同，植物分布不同", "horizontal"],
  bamboo: ["一片竹林中的竹子高矮不一", "none"], mountain: ["高山从山脚到山顶依次分布着不同的植被", "none"],
} as const;
/** 土壤小动物：三个样品中各种动物的个体数 */
export const SOIL_ANIMALS = ["鼠妇", "蚯蚓", "蜈蚣", "马陆", "蜘蛛", "蚂蚁", "跳虫", "甲虫幼虫"] as const;
export function soilTask(seed: number) {
  const r = rng(seed + 132), present = SOIL_ANIMALS.map(() => r() < 0.6);
  for (let i = 0; present.filter(Boolean).length < 4; i++) present[i] = true;
  const rows = [0, 1, 2].map(() => SOIL_ANIMALS.map((_, k) => (present[k] ? Math.floor(r() * 5) : 0)));
  rows.forEach(row => row.forEach((_, k) => { if (present[k] && rows.every(rr => rr[k] === 0)) row[k] = 1; }));
  return { rows, richness: present.filter(Boolean).length };
}

/* ---------------- 2.2 群落的主要类型 ---------------- */
export const BIOMES = { desert: "荒漠生物群落", grassland: "草原生物群落", forest: "森林生物群落" } as const;
export type Biome = keyof typeof BIOMES;
export const ADAPT_ITEMS = {
  cactus: ["仙人掌的叶退化成刺，茎肉质", "desert"], camelthorn: ["骆驼刺地下的根比地上部分长得多", "desert"], lizard: ["蜥蜴表皮有角质鳞片，以固态尿酸盐排泄", "desert"],
  narrow: ["植物叶片狭窄、表面有茸毛或蜡质层", "grassland"], antelope: ["羚羊善于奔跑，许多动物挖洞穴居", "grassland"],
  shade: ["阴生植物茎细长、叶薄、叶绿体颗粒大", "forest"], climb: ["树栖和攀缘生活的动物种类特别多", "forest"],
} as const;
/** 某地年降水量（示意，mm） */
export const CLIMATES: Record<Biome, number[]> = { desert: [60, 120, 180], grassland: [300, 400, 500], forest: [1000, 1500, 2000] };
export function climateTask(seed: number) {
  const r = rng(seed + 141), biome = (["desert", "grassland", "forest"] as const)[Math.floor(r() * 3)];
  return { biome, rain: CLIMATES[biome][Math.floor(r() * 3)] };
}
/** 三种鸟取食的高度范围（m，示意） */
export const NICHE_SETS: Record<string, [number, number]>[] = [
  { a: [0, 6], b: [2, 8], c: [7, 14] },
  { a: [0, 5], b: [10, 15], c: [1, 7] },
  { a: [0, 4], b: [5, 12], c: [6, 13] },
];
export const PAIRS = { ab: "甲和乙", ac: "甲和丙", bc: "乙和丙" } as const;
export type Pair = keyof typeof PAIRS;
export const nicheOf = (seed: number) => NICHE_SETS[pick([0, 1, 2], seed + 142)];
const overlap = (x: [number, number], y: [number, number]) => Math.max(0, Math.min(x[1], y[1]) - Math.max(x[0], y[0]));
export function nicheAnswer(seed: number): Pair {
  const s = nicheOf(seed), o: Record<Pair, number> = { ab: overlap(s.a, s.b), ac: overlap(s.a, s.c), bc: overlap(s.b, s.c) };
  return (Object.keys(o) as Pair[]).reduce((best, k) => (o[k] > o[best] ? k : best), "ab");
}

/* ---------------- 2.3 群落的演替 ---------------- */
export const PRIMARY = { rock: "裸岩阶段", lichen: "地衣阶段", moss: "苔藓阶段", herb: "草本植物阶段", shrub: "灌木阶段", tree: "乔木阶段" } as const;
export const PRIMARY_ORDER = Object.keys(PRIMARY) as (keyof typeof PRIMARY)[];
export const SUCCESSION_KINDS = { primary: "初生演替", secondary: "次生演替" } as const;
export const SUCCESSION_ITEMS = {
  glacier: ["冰川泥上开始的演替", "primary"], dune: ["沙丘上开始的演替", "primary"], lava: ["火山岩上开始的演替", "primary"],
  farm: ["弃耕农田上的演替", "secondary"], burnt: ["火灾过后的草原上的演替", "secondary"], cut: ["过量砍伐后的森林上的演替", "secondary"],
} as const;
export const TRENDS = {
  rich: "物种丰富度一般逐渐增加", complex: "群落结构逐渐变得复杂", organic: "有机物总量一般逐渐增加", replace: "优势种被后来的物种取代（优势取代，不是取而代之）",
  vanish: "原有物种全部消失", forest: "演替最终都能形成森林", human: "人类活动不会改变演替的方向和速度",
} as const;
export const TREND_ANSWER = ["rich", "complex", "organic", "replace"] as const;

/* ---------------- 3.1 生态系统的结构 ---------------- */
export const ROLE_KINDS = { producer: "生产者", consumer: "消费者", decomposer: "分解者", abiotic: "非生物的物质和能量" } as const;
export const ROLE_ITEMS = {
  plant: ["绿色植物", "producer"], nitrifier: ["硝化细菌", "producer"], cyano: ["蓝细菌", "producer"],
  rabbit: ["兔", "consumer"], dodder: ["菟丝子（寄生植物）", "consumer"],
  mushroom: ["蘑菇", "decomposer"], earthworm: ["蚯蚓", "decomposer"], vulture: ["秃鹫（以动物尸体为食）", "decomposer"],
  sun: ["阳光", "abiotic"], water: ["水和无机盐", "abiotic"],
} as const;
export interface Web { names: Record<string, string>; eats: Record<string, string[]>; pos: Record<string, [number, number]>; focus: string }
/** 三个示意食物网：eats 记录“谁吃谁”，pos 是画图位置（整数） */
export const WEBS: Web[] = [
  {
    names: { grass: "草", rabbit: "兔", mouse: "鼠", insect: "昆虫", bird: "食虫鸟", snake: "蛇", fox: "狐", hawk: "鹰" },
    eats: { grass: [], rabbit: ["grass"], mouse: ["grass"], insect: ["grass"], bird: ["insect"], snake: ["mouse"], fox: ["rabbit", "mouse"], hawk: ["rabbit", "mouse", "snake", "bird"] },
    pos: { grass: [160, 200], rabbit: [60, 140], mouse: [160, 140], insect: [260, 140], bird: [260, 80], snake: [180, 80], fox: [60, 60], hawk: [160, 24] }, focus: "hawk",
  },
  {
    names: { grass: "草", locust: "蝗虫", spider: "蜘蛛", frog: "青蛙", mouse: "鼠", snake: "蛇", hawk: "鹰" },
    eats: { grass: [], locust: ["grass"], spider: ["locust"], frog: ["locust", "spider"], mouse: ["grass"], snake: ["frog", "mouse"], hawk: ["snake", "mouse"] },
    pos: { grass: [160, 200], locust: [80, 150], mouse: [250, 150], spider: [40, 90], frog: [120, 90], snake: [180, 60], hawk: [260, 24] }, focus: "snake",
  },
  {
    names: { alga: "浮游植物", zoo: "浮游动物", shrimp: "虾", small: "小鱼", big: "大鱼", duck: "鸭" },
    eats: { alga: [], zoo: ["alga"], shrimp: ["alga", "zoo"], small: ["zoo"], big: ["small", "shrimp"], duck: ["small", "shrimp"] },
    pos: { alga: [160, 200], zoo: [80, 140], shrimp: [240, 140], small: [100, 70], big: [220, 60], duck: [40, 24] }, focus: "big",
  },
];
export const webOf = (seed: number) => pick([0, 1, 2], seed + 151);
/** 列出从生产者到最高营养级的全部食物链 */
export function chainsOf(web: Web) {
  const eaten = (id: string) => Object.keys(web.eats).filter(k => web.eats[k].includes(id));
  const out: string[][] = [];
  const walk = (path: string[]) => { const next = eaten(path[path.length - 1]); if (!next.length) out.push(path); else next.forEach(n => walk([...path, n])); };
  Object.keys(web.eats).filter(k => !web.eats[k].length).forEach(p => walk([p]));
  return out;
}
/** 某种生物在各条食物链中所处的营养级（l3 表示第三营养级） */
export const levelsOf = (web: Web, id: string) => [...new Set(chainsOf(web).flatMap(c => (c.includes(id) ? [c.indexOf(id) + 1] : [])))].sort().map(n => `l${n}`);
export const LEVEL_NAMES = { l2: "第二营养级", l3: "第三营养级", l4: "第四营养级", l5: "第五营养级" } as const;

/* ---------------- 3.2 生态系统的能量流动 ---------------- */
/** 某营养级：摄入量 = 同化量 + 粪便量；同化量 = 呼吸作用散失 + 用于生长、发育和繁殖 */
export function intakeTask(seed: number) {
  const r = rng(seed + 161), assim = 100 * (4 + Math.floor(r() * 6)), feces = 50 * (2 + Math.floor(r() * 5)), resp = assim / 2 + 50 * Math.floor(r() * 3);
  return { intake: assim + feces, feces, assim, resp, growth: assim - resp };
}
/** 相邻两营养级的同化量与传递效率（%） */
export function effTask(seed: number) {
  const r = rng(seed + 162), from = [500, 1000, 2000, 2500][Math.floor(r() * 4)], eff = [10, 12, 15, 16, 20][Math.floor(r() * 5)];
  return { from, to: (from * eff) / 100, eff };
}
/** 最高营养级增重 x kg，至少（按 20%）或至多（按 10%）消耗生产者多少 kg */
export function needTask(seed: number) {
  const r = rng(seed + 163), x = [1, 2, 5][Math.floor(r() * 3)], links = 2 + Math.floor(r() * 2), least = r() < 0.5;
  let need = x;
  for (let i = 0; i < links; i++) need *= least ? 5 : 10;
  return { x, links, least, need };
}

/* ---------------- 3.3 生态系统的物质循环 ---------------- */
export const CYCLE_ROLES = { atm: "大气中的 CO₂ 库", producer: "生产者", consumer: "消费者", decomposer: "分解者" } as const;
export type CycleRole = keyof typeof CYCLE_ROLES;
export const LETTERS = ["A", "B", "C", "D"] as const;
/** 碳循环示意图中 A~D 各代表什么 */
export function cycleRoles(seed: number): Record<string, CycleRole> {
  const roles = shuffle(["atm", "producer", "consumer", "decomposer"] as const, seed + 171);
  return Object.fromEntries(LETTERS.map((l, i) => [l, roles[i]]));
}
/** 碳循环中的箭头（按角色） */
export const CYCLE_ARROWS: [CycleRole, CycleRole][] = [["atm", "producer"], ["producer", "atm"], ["producer", "consumer"], ["producer", "decomposer"], ["consumer", "decomposer"], ["consumer", "atm"], ["decomposer", "atm"]];
/** 生物富集：四种生物体内某有害物质的浓度（ppm，示意） */
export const ENRICH = [0.04, 0.5, 2, 25] as const;
export const ORGS = { jia: "甲", yi: "乙", bing: "丙", ding: "丁" } as const;
export type Org = keyof typeof ORGS;
export function enrichTask(seed: number) {
  const vals = shuffle([...ENRICH], seed + 172), conc = Object.fromEntries((Object.keys(ORGS) as Org[]).map((o, i) => [o, vals[i]])) as Record<Org, number>;
  return { conc, chain: (Object.keys(ORGS) as Org[]).sort((a, b) => conc[a] - conc[b]) };
}
export const FLOW_FACTS = {
  carrier: "物质是能量沿食物链（网）流动的载体", power: "能量是物质在生态系统中往复循环的动力", global: "物质循环具有全球性",
  reuse: "能量也可以在生态系统中循环利用", co2: "碳在生物群落内部以 CO₂ 的形式传递", compound: "物质循环指各种化合物在生物群落内部循环",
} as const;
export const FLOW_ANSWER = ["carrier", "power", "global"] as const;

/* ---------------- 3.4 生态系统的信息传递 ---------------- */
export const INFO_KINDS = { physical: "物理信息", chemical: "化学信息", behavior: "行为信息" } as const;
export const INFO_ITEMS = {
  firefly: ["萤火虫发出的闪光", "physical"], bat: ["蝙蝠的回声定位", "physical"], daylength: ["植物感受日照长度开花", "physical"],
  pheromone: ["昆虫释放的性外激素", "chemical"], urine: ["狗用尿液标记领地", "chemical"],
  dance: ["蜜蜂跳圆圈舞或摆尾舞", "behavior"], peacock: ["雄孔雀开屏", "behavior"],
} as const;
export const INFO_ROLES = { life: "保证生命活动正常进行", breed: "有利于种群的繁衍", regulate: "调节种间关系，维持生态系统的平衡与稳定" } as const;
export const ROLE_CASES = {
  lettuce: ["莴苣种子必须接受某种波长的光才能萌发", "life"], echo: ["蝙蝠依靠回声定位捕食、飞行", "life"],
  flower: ["植物开花需要接受一定的日照时长", "breed"], court: ["雄鸟求偶时进行复杂的炫耀", "breed"],
  smell: ["狼根据兔留下的气味捕食，兔根据狼的气味躲避", "regulate"],
} as const;
export const APPLY_CASES = {
  lamp: ["用黑光灯诱捕有趋光性的昆虫", "physical"], lure: ["用人工合成的性引诱剂诱捕雄虫，干扰雌雄交尾", "chemical"],
  hen: ["延长光照时间，提高鸡的产蛋率", "physical"], sound: ["播放结群信号的录音，诱捕鸟类", "physical"],
} as const;
export const applyOf = (seed: number) => pick(Object.keys(APPLY_CASES) as (keyof typeof APPLY_CASES)[], seed + 181);

/* ---------------- 3.5 生态系统的稳定性 ---------------- */
export const FEEDBACK_KINDS = { negative: "负反馈", positive: "正反馈" } as const;
export const FEEDBACK_ITEMS = {
  rabbit: ["兔增多 → 草被大量啃食 → 兔因食物不足而减少", "negative"], pest: ["害虫增多 → 食虫鸟增多 → 害虫减少", "negative"],
  lake: ["湖泊受污染 → 鱼类死亡 → 尸体腐烂使污染更严重", "positive"], grazing: ["过度放牧 → 植被减少 → 土地沙化 → 植被更少", "positive"],
} as const;
export const STABLE_PAIRS = [
  { a: "热带雨林", b: "北极苔原", attr: "抵抗力稳定性", answer: "a", why: "热带雨林物种多、营养结构复杂，自我调节能力强。" },
  { a: "森林生态系统", b: "草原生态系统", attr: "受到同等程度破坏后的恢复力稳定性", answer: "b", why: "草原结构较简单，受破坏后恢复较快；森林抵抗力稳定性高，恢复却较慢。" },
  { a: "农田生态系统", b: "天然草原生态系统", attr: "抵抗力稳定性", answer: "b", why: "农田物种单一，需要人不断投入才能维持；天然草原物种更多。" },
] as const;
export const stableOf = (seed: number) => pick([0, 1, 2], seed + 191);
export const TANK = {
  seal: "生态缸要密封", light: "放在通风、光线良好、但避免阳光直射的地方", parts: "生产者、消费者、分解者和非生物成分齐全", ratio: "各种生物的数量比例要适中",
  many: "动物放得越多越好", sun: "放在阳光直射处", open: "每天打开缸盖投喂食物",
} as const;
export const TANK_ANSWER = ["seal", "light", "parts", "ratio"] as const;

/* ---------------- 4.1 人类活动对生态环境的影响 ---------------- */
/** 人均生态足迹与人均生态承载力（单位 hm²，以 0.1 为单位的整数换算） */
export function footprintTask(seed: number) {
  const r = rng(seed + 201), foot = 20 + Math.floor(r() * 21), cap = 6 + Math.floor(r() * 11);
  return { foot: foot / 10, cap: cap / 10, deficit: (foot - cap) / 10 };
}
export const PROBLEMS = { warming: "全球气候变化", acid: "酸雨", ozone: "臭氧层破坏", water: "水体富营养化" } as const;
export const PROBLEM_ITEMS = {
  fossil: ["大量燃烧化石燃料，大气中 CO₂ 增多", "warming"], deforest: ["森林大量砍伐，CO₂ 的吸收减少", "warming"],
  so2: ["燃煤排放大量 SO₂ 和氮氧化物", "acid"], cfc: ["氟氯烃等物质的大量使用和排放", "ozone"],
  sewage: ["含 N、P 的生活污水大量排入湖泊", "water"],
} as const;
export const REDUCE = {
  bike: "多乘公共交通或骑自行车出行", veg: "适当多吃植物性食物、少吃肉", save: "节约用水用电、垃圾分类回收",
  car: "多开私家车", meat: "多吃牛羊肉", throwaway: "多用一次性筷子和塑料袋",
} as const;
export const REDUCE_ANSWER = ["bike", "veg", "save"] as const;

/* ---------------- 4.2 生物多样性及其保护 ---------------- */
export const VALUE_KINDS = { direct: "直接价值", indirect: "间接价值", potential: "潜在价值" } as const;
export const VALUE_ITEMS = {
  artemisia: ["从黄花蒿中提取青蒿素治疗疟疾", "direct"], art: ["许多生物激发了文学艺术创作的灵感", "direct"], tour: ["自然景观供人旅游观赏", "direct"],
  water: ["森林涵养水源、保持水土", "indirect"], wetland: ["湿地蓄洪防旱、调节气候", "indirect"], carbon: ["植物通过光合作用固碳供氧", "indirect"],
  unknown: ["许多野生生物的使用价值目前还不清楚", "potential"],
} as const;
export const PROTECT_KINDS = { insitu: "就地保护", exsitu: "易地保护", biotech: "生物技术保护", law: "法制管理" } as const;
export const PROTECT_ITEMS = {
  reserve: ["建立卧龙等自然保护区", "insitu"], park: ["建立国家公园", "insitu"],
  zoo: ["把濒危动物迁入动物园、繁育中心", "exsitu"], garden: ["在植物园保存濒危植物", "exsitu"],
  bank: ["建立精子库、种子库、基因库", "biotech"], rule: ["颁布野生动物保护法，打击非法捕猎", "law"],
} as const;
export const DIVERSITY_LEVELS = { gene: "遗传多样性（基因多样性）", species: "物种多样性", eco: "生态系统多样性" } as const;
export const LEVEL_CASES = {
  rice: ["同一种水稻有成千上万个品种", "gene"], dog: ["家犬有许多形态差异很大的品种", "gene"],
  bird: ["某自然保护区记录到鸟类 300 多种", "species"], eco: ["我国有森林、草原、荒漠、湿地等多种生态系统", "eco"],
} as const;
export const levelCaseOf = (seed: number) => pick(Object.keys(LEVEL_CASES) as (keyof typeof LEVEL_CASES)[], seed + 211);

/* ---------------- 4.3 生态工程 ---------------- */
export const PRINCIPLES = { self: "自生", cycle: "循环", harmony: "协调", whole: "整体" } as const;
export const PRINCIPLE_ITEMS = {
  plants: ["湿地修复时选择净化能力强的多种水生植物并合理布设", "self"], biogas: ["粪便进沼气池，沼渣、沼液再用来肥田", "cycle"],
  dryland: ["在干旱地区种植耐旱的沙棘、柠条", "harmony"], capacity: ["放牧时考虑草场的环境容纳量", "harmony"],
  income: ["林业工程同时考虑农民的生计和经济收入", "whole"],
} as const;
/** 合理载畜量：可利用的牧草只占产草量的一半 */
export function grazeTask(seed: number) {
  const r = rng(seed + 221), eat = [500, 600, 800][Math.floor(r() * 3)], sheep = 40 + 10 * Math.floor(r() * 9);
  return { grass: 2 * sheep * eat, eat, sheep };
}
