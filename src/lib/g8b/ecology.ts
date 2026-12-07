/** 第20章 生态系统：鼠妇实验、生物与非生物因素、生态系统组成、食物网与能量流动、生物富集、凯巴森林捕食者模型。 */
import { pick, rng, shuffle } from "../rng";

/** 鼠妇实验：鼠妇偏好阴暗、潮湿 */
export const BOXES = { darkWet: { light: "dark", water: "wet", label: "阴暗 · 潮湿" }, lightWet: { light: "light", water: "wet", label: "明亮 · 潮湿" }, darkDry: { light: "dark", water: "dry", label: "阴暗 · 干燥" }, lightDry: { light: "light", water: "dry", label: "明亮 · 干燥" } } as const;
export type Box = keyof typeof BOXES;
export type BugVar = "light" | "water";
export const bugVar = (seed: number): BugVar => pick(["light", "water"] as const, seed + 2);
export function bugPair(v: BugVar, a: Box, b: Box) {
  const o: BugVar = v === "light" ? "water" : "light";
  return a !== b && BOXES[a][v] !== BOXES[b][v] && BOXES[a][o] === BOXES[b][o];
}
/** 一次实验：10 只鼠妇放在中间，10 分钟后两侧各有多少只 */
export function bugTrial(seed: number, trial: number, a: Box, b: Box) {
  const score = (x: Box) => (BOXES[x].light === "dark" ? 2 : 0) + (BOXES[x].water === "wet" ? 2 : 0) + 1;
  const pa = score(a) / (score(a) + score(b)), r = rng(seed * 131 + trial * 17 + 3);
  let na = 0; for (let i = 0; i < 10; i++) if (r() < pa) na++;
  return [na, 10 - na] as [number, number];
}
export const MIN_TRIALS = 3;
export const FACTORS = { abiotic: "非生物因素", biotic: "生物因素" } as const;
export const FACTOR_ITEMS = {
  sun: ["阳光", "abiotic"], temp: ["温度", "abiotic"], water: ["水分", "abiotic"], ladybug: ["七星瓢虫捕食蚜虫", "biotic"],
  weed: ["稻田里水稻和杂草争夺阳光养料", "biotic"], ant: ["蚂蚁分工合作搬运食物", "biotic"],
} as const;
export const ADAPT = { adapt: "生物适应环境", affect: "生物影响环境" } as const;
export const ADAPT_ITEMS = {
  cactus: ["仙人掌的叶变成了刺", "adapt"], bear: ["北极熊有厚厚的脂肪和白色的毛", "adapt"], camelthorn: ["骆驼刺的根扎得很深", "adapt"],
  earthworm: ["蚯蚓疏松土壤", "affect"], forest: ["森林能增加空气湿度、调节气候", "affect"], ant: ["千里之堤，溃于蚁穴", "affect"],
} as const;

/** 池塘生态系统组成 */
export const ROLES = { producer: "生产者", consumer: "消费者", decomposer: "分解者", abiotic: "非生物部分" } as const;
export const POND = {
  sun: ["阳光", "abiotic"], water: ["水和无机盐", "abiotic"], weed: ["水草", "producer"], algae: ["浮游植物", "producer"],
  shrimp: ["小虾", "consumer"], fish: ["鲫鱼", "consumer"], bacteria: ["淤泥中的细菌和真菌", "decomposer"],
} as const;
/** 落叶堆积量（示意）：没有分解者时逐年增加 */
export const litter = (year: number, decomposers: boolean) => Math.round(decomposers ? 20 + 10 * Math.min(1, year / 2) : 20 + year * 18);

/** 食物网：箭头由被吃者指向吃者 */
export const ORGS = { grass: "草", insect: "食草昆虫", rabbit: "兔", mouse: "鼠", bird: "食虫鸟", snake: "蛇", fox: "狐", hawk: "鹰" } as const;
export type Org = keyof typeof ORGS;
export type Edge = [Org, Org];
export const WEBS: Edge[][] = [
  [["grass", "rabbit"], ["grass", "mouse"], ["rabbit", "fox"], ["mouse", "fox"], ["mouse", "snake"], ["snake", "hawk"], ["rabbit", "hawk"]],
  [["grass", "insect"], ["insect", "bird"], ["bird", "hawk"], ["grass", "mouse"], ["mouse", "snake"], ["snake", "hawk"], ["mouse", "hawk"]],
];
export const web = (seed: number) => pick(WEBS, seed + 4);
export const webOrgs = (w: Edge[]) => [...new Set(w.flat())] as Org[];
export function chains(w: Edge[]) {
  const preds = (o: Org) => w.filter(e => e[0] === o).map(e => e[1]);
  const count = (o: Org): number => { const p = preds(o); return p.length ? p.reduce((s, x) => s + count(x), 0) : 1; };
  return count("grass");
}
export const edgeKey = (e: Edge) => `${e[0]}>${e[1]}`;
export const eat = (e: Edge) => `${ORGS[e[1]]}吃${ORGS[e[0]]}`;
/** 能量逐级递减：传递效率 10%～20% */
export function energyTask(seed: number) {
  const r = rng(seed + 23), base = [10000, 20000, 50000][Math.floor(r() * 3)], level = r() < 0.5 ? 3 : 4, most = r() < 0.5;
  return { base, level, most, answer: Math.round(base * (most ? 0.2 : 0.1) ** (level - 1)) };
}
/** 生物富集：营养级越高，体内难以分解的有毒物质越多 */
export const BIOMAG_CHAINS = [["浮游植物", "浮游动物", "小鱼", "大鱼"], ["水草", "虾", "鲫鱼", "白鹭"], ["草", "蝗虫", "青蛙", "蛇"]] as const;
export const biomagChain = (seed: number) => pick(BIOMAG_CHAINS, seed + 6);
export const biomagLevels = (chain: readonly string[]) => chain.map((_, i) => Math.round(0.04 * 10 ** i * 100) / 100);

/** 凯巴森林（示意模型）：鹿吃草，狼吃鹿。按年份更新 */
export interface Kaibab { wolves: boolean; hunt: number }
export function kaibab(p: Kaibab, years = 40) {
  let D = 4, G = 100;
  const deer = [D], grass = [G];
  for (let y = 0; y < years; y++) {
    const born = 0.3 * D * (G / 100), die = (0.06 + (p.wolves ? 0.14 * Math.min(1, D / 6) : 0) + p.hunt / 100) * D + (G < 30 ? 0.35 * D : 0);
    D = Math.max(0.2, D + born - die); G = Math.max(0, Math.min(100, G + 0.25 * G * (1 - G / 100) + 3 - 0.9 * D * (G / 100)));
    deer.push(Math.round(D * 100) / 100); grass.push(Math.round(G));
  }
  return { deer, grass };
}
/** 鹿群“稳定”：第 10 年以后都在目标范围内（单位：千头） */
export const DEER_BAND = [4, 15] as const;
export const kaibabStable = (p: Kaibab) => kaibab(p).deer.slice(10).every(d => d >= DEER_BAND[0] && d <= DEER_BAND[1]);
export const HUNT_MAX = 30;
export const shuffleOrgs = (seed: number, orgs: Org[]) => shuffle(orgs, seed + 8);
