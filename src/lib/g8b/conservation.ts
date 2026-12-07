/** 第19章 动植物资源保护：珍稀物种（示意分布点）、保护措施、生物多样性层次、植被类型、生态工程与沙化治理模型。 */
import { shuffle } from "../rng";

export type LonLat = [number, number];
export interface Species { name: string; level: string; habitat: string; at: LonLat }
/** 位置为代表性保护区或分布区的示意点，不是精确分布范围 */
export const ANIMAL_SPOTS = {
  panda: { name: "大熊猫", level: "国家一级", habitat: "四川卧龙等地的高山竹林", at: [103.3, 31.0] },
  ibis: { name: "朱鹮", level: "国家一级", habitat: "陕西洋县的稻田、溪流和高树", at: [107.5, 33.2] },
  alligator: { name: "扬子鳄", level: "国家一级", habitat: "安徽宣城一带的湖泊沼泽", at: [118.8, 30.9] },
  antelope: { name: "藏羚羊", level: "国家一级", habitat: "青藏高原可可西里的高寒荒漠草原", at: [92.5, 35.4] },
  crane: { name: "丹顶鹤", level: "国家一级", habitat: "黑龙江扎龙的芦苇沼泽湿地", at: [124.2, 47.2] },
  monkey: { name: "川金丝猴", level: "国家一级", habitat: "湖北神农架等地的山地森林", at: [110.3, 31.6] },
} as const satisfies Record<string, Species>;
export const PLANT_SPOTS = {
  davidia: { name: "珙桐", level: "国家一级", habitat: "湖北、四川等地的山地森林，花像白鸽", at: [110.5, 31.4] },
  cathaya: { name: "银杉", level: "国家一级", habitat: "广西花坪等地的山脊", at: [109.9, 25.6] },
  metasequoia: { name: "水杉", level: "国家一级", habitat: "湖北利川一带，被称为“活化石”", at: [108.9, 30.3] },
  alsophila: { name: "桫椤", level: "国家二级", habitat: "贵州赤水等地的沟谷，是现存的木本蕨类", at: [105.8, 28.4] },
  camellia: { name: "金花茶", level: "国家二级", habitat: "广西防城港一带的石灰岩山地", at: [108.1, 21.8] },
  parashorea: { name: "望天树", level: "国家一级", habitat: "云南西双版纳的热带雨林", at: [101.3, 21.6] },
} as const satisfies Record<string, Species>;
export type AnimalSpot = keyof typeof ANIMAL_SPOTS;
export type PlantSpot = keyof typeof PLANT_SPOTS;
export const animalTargets = (seed: number) => shuffle(Object.keys(ANIMAL_SPOTS) as AnimalSpot[], seed + 3).slice(0, 4);
export const plantTargets = (seed: number) => shuffle(Object.keys(PLANT_SPOTS) as PlantSpot[], seed + 5).slice(0, 4);
export const SPOT_TOL = 3.5;
export const degDist = (a: LonLat, b: LonLat) => Math.hypot((a[0] - b[0]) * Math.cos((((a[1] + b[1]) / 2) * Math.PI) / 180), a[1] - b[1]);
export const nearSpot = (p: unknown, at: LonLat) => Array.isArray(p) && p.length === 2 && p.every(x => typeof x === "number" && Number.isFinite(x)) && degDist(p as LonLat, at) <= SPOT_TOL;

export const PROTECT_WAYS = { inSitu: "就地保护", exSitu: "迁地保护", law: "法制管理与宣传教育" } as const;
export const PROTECT_ITEMS = {
  reserve: ["建立卧龙大熊猫自然保护区", "inSitu"], park: ["建立三江源国家公园", "inSitu"], breed: ["把濒危的朱鹮移到繁育中心人工繁殖", "exSitu"],
  zoo: ["在动物园、植物园中保护珍稀物种", "exSitu"], seedbank: ["把珍稀植物的种子存入种质资源库", "exSitu"], law: ["颁布《中华人民共和国野生动物保护法》", "law"],
  edu: ["开展“爱鸟周”宣传活动", "law"],
} as const;
export const DIVERSITY = { gene: "基因（遗传）的多样性", species: "物种的多样性", eco: "生态系统的多样性" } as const;
export const DIVERSITY_ITEMS = {
  rice: ["我国有数万个水稻品种", "gene"], dogs: ["狗有藏獒、柴犬等许多品种", "gene"], kinds: ["我国有大熊猫、金丝猴等丰富的野生动物", "species"],
  plants: ["我国有 3 万多种高等植物", "species"], habitats: ["我国有森林、草原、湿地、荒漠、海洋等", "eco"], wetland: ["从热带雨林到高寒草甸都有分布", "eco"],
} as const;
export const VEGETATION = { rainforest: "热带雨林", evergreen: "常绿阔叶林", deciduous: "落叶阔叶林", conifer: "针叶林", grassland: "草原", desert: "荒漠" } as const;
export const VEG_TRAITS = {
  rainforest: "终年高温多雨，植物种类最丰富，有板状根和附生植物", evergreen: "四季常绿，叶片革质有光泽，分布在长江以南",
  deciduous: "夏季繁茂，冬季落叶，分布在华北和东北南部", conifer: "以松、杉等为主，叶多为针形，耐寒",
  grassland: "以耐旱的多年生草本植物为主", desert: "降水稀少，植物稀疏，多有发达的根系和退化的叶",
} as const;

/** 生态工程的示意位置 */
export const PROJECTS = {
  saihanba: { name: "塞罕坝机械林场", at: [117.3, 42.4], note: "几代人在荒原上种出百万亩人工林" },
  kubuqi: { name: "库布其沙漠治理区", at: [108.5, 40.2], note: "种植耐旱植物，治理沙漠" },
  maowusu: { name: "毛乌素沙地", at: [109.0, 38.6], note: "大部分沙地已经变绿" },
  sanjiangyuan: { name: "三江源国家公园", at: [96.0, 34.5], note: "长江、黄河、澜沧江的源头，被称为“中华水塔”" },
} as const satisfies Record<string, { name: string; at: LonLat; note: string }>;
export type Project = keyof typeof PROJECTS;
export const projectTargets = (seed: number) => shuffle(Object.keys(PROJECTS) as Project[], seed + 7).slice(0, 2);
/** 三北防护林大致走向的示意线（不是界线） */
export const SANBEI_LINE: LonLat[] = [[80, 42], [88, 43.5], [96, 40.5], [104, 39], [110, 40.5], [117, 42], [124, 45], [128, 47]];
export const PROJECT_USES = { wind: "防风固沙", soil: "保持水土", forest: "保护天然森林", water: "涵养水源" } as const;
export const PROJECT_ITEMS = { sanbei: ["三北防护林工程", "wind"], grain: ["退耕还林还草", "soil"], natural: ["天然林保护工程", "forest"], source: ["三江源生态保护", "water"] } as const;

/** 沙化治理（示意模型）：每年按造林速度提高植被覆盖率，覆盖率越高沙地面积缩小越快；造林过快、树苗缺水，成活率减半 */
export const SAND_START = 70;
export const sandGoal = (seed: number) => [30, 35, 40][Math.abs(seed) % 3];
export function sandRun(rate: number, years: number) {
  const eff = rate > 8 ? rate * 0.4 : rate;
  let cover = 0.05, sand = SAND_START;
  const out = [Math.round(sand)];
  for (let y = 0; y < years; y++) { cover = Math.min(0.9, cover + (eff / 100) * (1 - cover) * 1.5); sand = Math.max(0, Math.min(100, sand * (1 + 0.02 - 0.12 * cover))); out.push(Math.round(sand)); }
  return out;
}
export const SAND_LIMITS = { rate: [0, 12], years: [5, 30] } as const;
