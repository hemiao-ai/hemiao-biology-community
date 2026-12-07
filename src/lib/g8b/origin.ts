/** 第17章 生命的发生和发展：米勒实验、巴斯德鹅颈瓶、化石地层、桦尺蛾自然选择、生命之树、人类起源。纯函数，按种子可复现。 */
import { pick, rng, shuffle, int } from "../rng";

/** 米勒实验：原始大气（甲烷、氨、氢气、水蒸气）+ 火花放电 + 加热才能合成氨基酸；混入氧气则产物被氧化 */
export const GASES = { methane: "甲烷", ammonia: "氨", hydrogen: "氢气", water: "水蒸气", oxygen: "氧气" } as const;
export type Gas = keyof typeof GASES;
export interface MillerSetup { gases: Gas[]; spark: boolean; heat: boolean }
export function millerYield(s: MillerSetup, day: number) {
  const has = (g: Gas) => s.gases.includes(g);
  if (has("oxygen") || !s.spark || !s.heat || !has("methane") || !has("ammonia") || !has("water")) return 0;
  return Math.round(Math.min(100, Math.max(0, day - 1) * (has("hydrogen") ? 14 : 9)));
}
export const MILLER_DAYS = 7;
export const millerOk = (s: MillerSetup) => millerYield(s, MILLER_DAYS) > 0;

/** 巴斯德实验：直颈瓶落入空气中的微生物会变质；鹅颈瓶不倾斜时微生物被弯管挡住，肉汤保持新鲜 */
export const FLASKS = { straight: ["直颈瓶，煮沸后放置", "spoiled"], swan: ["鹅颈瓶，煮沸后放置", "fresh"], tilted: ["鹅颈瓶，煮沸后倾斜，肉汤流进弯管再流回", "spoiled"], unboiled: ["鹅颈瓶，不煮沸直接放置", "spoiled"] } as const;
export const FLASK_STATES = { spoiled: "几天后变质", fresh: "保持新鲜" } as const;
export const flaskSet = (seed: number) => shuffle(Object.keys(FLASKS) as (keyof typeof FLASKS)[], seed + 5).slice(0, 3);

export const ORIGIN_STAGES = ["无机小分子物质", "有机小分子物质", "有机大分子物质", "原始生命"] as const;

/** 化石地层：越古老的地层越深，生物越简单、越低等 */
export const FOSSILS = {
  trilobite: ["三叶虫", 1], fish: ["古代鱼类（盾皮鱼）", 2], fern: ["蕨类植物（鳞木）", 3], dinosaur: ["恐龙", 4], archaeopteryx: ["始祖鸟", 5], mammoth: ["猛犸象", 6],
} as const;
export type Fossil = keyof typeof FOSSILS;
export const fossilSet = (seed: number) => shuffle(Object.keys(FOSSILS) as Fossil[], seed + 7).slice(0, 5);
export const fossilOrder = (set: Fossil[]) => [...set].sort((a, b) => FOSSILS[a][1] - FOSSILS[b][1]);

/** 桦尺蛾：树干越黑（污染越重），深色个体越不容易被鸟发现。p 为深色个体比例 */
export function mothSurvival(pollution: number) { const k = Math.max(0, Math.min(1, pollution)); return { dark: 0.5 + 0.4 * k, light: 0.9 - 0.4 * k }; }
export const mothStart = (seed: number) => [0.04, 0.06, 0.08][int(rng(seed + 11), 0, 2)];
export function mothRun(p: number, pollution: number, gens: number) {
  const s = mothSurvival(pollution), out: number[] = [];
  for (let g = 0; g < gens; g++) { p = Math.max(0.001, Math.min(0.999, (p * s.dark) / (p * s.dark + (1 - p) * s.light))); out.push(p); }
  return out;
}
export interface MothRun { pollution: number; gens: number }
export const MOTH_HIGH = 0.8;
export const MOTH_LOW = 0.3;
export const MOTH_GENS = [5, 10] as const;
/** 重放操作：先让深色比例达到 80%，之后再降到 30% 以下 */
export function mothReplay(seed: number, runs: MothRun[]) {
  let p = mothStart(seed), high = false, back = false;
  const series = [p];
  for (const r of runs) for (const v of mothRun(p, r.pollution, r.gens)) { p = v; series.push(v); if (v >= MOTH_HIGH) high = true; if (high && v <= MOTH_LOW) back = true; }
  return { series: series.map(v => Math.round(v * 1000) / 1000), high, back };
}

/** 生命之树：每个节点的父节点 */
export const TREE = {
  life: { name: "原始生命", parent: null, line: "root", example: "原始海洋中的原始生命" },
  algae: { name: "藻类", parent: "life", line: "plant", example: "衣藻、海带" },
  moss: { name: "苔藓植物", parent: "algae", line: "plant", example: "葫芦藓" },
  fern: { name: "蕨类植物", parent: "moss", line: "plant", example: "肾蕨" },
  gymno: { name: "裸子植物", parent: "fern", line: "plant", example: "松、银杏" },
  angio: { name: "被子植物", parent: "gymno", line: "plant", example: "桃、水稻" },
  protozoa: { name: "原生动物", parent: "life", line: "animal", example: "草履虫" },
  invert: { name: "无脊椎动物", parent: "protozoa", line: "animal", example: "水母、蝗虫" },
  fish: { name: "鱼类", parent: "invert", line: "animal", example: "鲫鱼" },
  amphibian: { name: "两栖类", parent: "fish", line: "animal", example: "青蛙" },
  reptile: { name: "爬行类", parent: "amphibian", line: "animal", example: "蜥蜴" },
  bird: { name: "鸟类", parent: "reptile", line: "animal", example: "家鸽" },
  mammal: { name: "哺乳类", parent: "reptile", line: "animal", example: "家兔" },
} as const satisfies Record<string, { name: string; parent: string | null; line: string; example: string }>;
export type TreeNode = keyof typeof TREE;
export const TREE_TARGETS: TreeNode[] = ["bird", "mammal", "angio", "gymno"];
export const treeTarget = (seed: number) => pick(TREE_TARGETS, seed + 13);
export function treePath(target: TreeNode): TreeNode[] {
  const out: TreeNode[] = [];
  for (let n: TreeNode | null = target; n; n = TREE[n].parent as TreeNode | null) out.unshift(n);
  return out;
}

/** 人类起源 */
export const HUMAN_STEPS = ["树栖的森林古猿", "一部分古猿下到地面生活", "直立行走，前肢解放出来", "制造和使用工具", "大脑越来越发达，产生了语言"] as const;
export const APE_HUMAN = {
  spineArc: ["脊柱呈弓形", "ape"], spineS: ["脊柱呈 S 形，支撑直立", "human"], pelvisNarrow: ["骨盆窄而长", "ape"],
  pelvisWide: ["骨盆宽而短，托住内脏", "human"], armLong: ["上肢比下肢长，适于攀援", "ape"], legLong: ["下肢比上肢长，适于行走", "human"],
} as const;
export const APE_KINDS = { ape: "类人猿", human: "现代人" } as const;
/** 古人类脑容量（毫升，约数）与生活年代（万年前） */
export const HOMININS = { australo: ["南方古猿", 400, 450], habilis: ["能人", 200, 650], erectus: ["直立人", 150, 1000], sapiens: ["智人", 20, 1400] } as const;
export type Hominin = keyof typeof HOMININS;
export const homininTarget = (seed: number): Hominin => pick(Object.keys(HOMININS) as Hominin[], seed + 17);
