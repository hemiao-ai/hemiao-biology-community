/** 第12章 微生物：类群特征、细菌分裂增殖、霉菌生长条件、发酵与食品保存。纯函数，按种子可复现。 */
import { int, pick, rng, shuffle } from "../rng";

export type MicrobeKind = "bacteria" | "fungi" | "virus";
export const KINDS: Record<MicrobeKind, string> = { bacteria: "细菌", fungi: "真菌", virus: "病毒" };
export const MICROBES = {
  coccus: { name: "葡萄球菌", kind: "bacteria", um: 1, note: "球形，成串排列；有细胞壁、细胞膜、细胞质，没有成形的细胞核" },
  bacillus: { name: "大肠杆菌", kind: "bacteria", um: 2, note: "杆形，有的长有鞭毛；DNA 集中在一个区域，没有成形的细胞核" },
  spirillum: { name: "螺旋菌", kind: "bacteria", um: 5, note: "螺旋形；单细胞，没有成形的细胞核" },
  yeast: { name: "酵母菌", kind: "fungi", um: 6, note: "单细胞，有成形的细胞核和液泡，正在出芽生殖" },
  penicillium: { name: "青霉", kind: "fungi", um: 40, note: "多细胞，由菌丝构成；直立菌丝顶端有扫帚状的孢子" },
  mucor: { name: "根霉（面包霉）", kind: "fungi", um: 60, note: "多细胞，菌丝顶端有球形孢子囊，里面有大量孢子" },
  tmv: { name: "烟草花叶病毒", kind: "virus", um: 0.3, note: "杆状；没有细胞结构，由蛋白质外壳和内部的遗传物质组成" },
  phage: { name: "噬菌体", kind: "virus", um: 0.2, note: "像蝌蚪；没有细胞结构，只能寄生在细菌细胞内" },
  flu: { name: "流感病毒", kind: "virus", um: 0.1, note: "球形；没有细胞结构，只能寄生在活细胞里" },
} as const satisfies Record<string, { name: string; kind: MicrobeKind; um: number; note: string }>;
export type Microbe = keyof typeof MICROBES;
/** 每种类群抽 2 个，共 6 个样本 */
export function microbeSet(seed: number): Microbe[] {
  const ids = Object.keys(MICROBES) as Microbe[], by = (k: MicrobeKind) => shuffle(ids.filter(i => MICROBES[i].kind === k), seed + k.length).slice(0, 2);
  return shuffle([...by("bacteria"), ...by("fungi"), ...by("virus")], seed + 3);
}
/** 光学显微镜看不清病毒，要用电子显微镜 */
export const visibleIn = (m: Microbe, scope: "light" | "electron") => scope === "electron" || MICROBES[m].kind !== "virus";

/** 细菌分裂：每隔一代时间数量翻倍 */
export function bacteriaTask(seed: number) {
  const r = rng(seed + 17);
  return { n0: int(r, 1, 3), gen: pick([20, 30] as const, int(r, 0, 9)), hours: int(r, 2, 3) };
}
export const bacteriaCount = (n0: number, gen: number, minutes: number) => n0 * 2 ** Math.floor(Math.max(0, minutes) / gen);

/** 霉菌生长：四个培养瓶，温度与水分两个变量。返回第 day 天菌落覆盖率 0~100 */
export const JARS = {
  warmWet: { temp: "warm", water: "wet", label: "室温 25℃ · 湿润面包" },
  warmDry: { temp: "warm", water: "dry", label: "室温 25℃ · 烤干面包" },
  coldWet: { temp: "cold", water: "wet", label: "冰箱 4℃ · 湿润面包" },
  coldDry: { temp: "cold", water: "dry", label: "冰箱 4℃ · 烤干面包" },
} as const;
export type Jar = keyof typeof JARS;
export function moldCover(jar: Jar, day: number) {
  const { temp, water } = JARS[jar];
  if (water === "dry") return 0;
  const rate = temp === "warm" ? 1 : 0.18, x = Math.max(0, day - (temp === "warm" ? 1.5 : 3)) * rate;
  return Math.round(Math.min(95, x * x * 6));
}
export type MoldVar = "water" | "temp";
export const moldVar = (seed: number): MoldVar => pick(["water", "temp"] as const, seed + 1);
export const jarOrder = (seed: number) => shuffle(Object.keys(JARS) as Jar[], seed + 29);
/** 对照实验：两瓶只在要探究的变量上不同 */
export function isControlPair(v: MoldVar, a: Jar, b: Jar) {
  if (a === b) return false;
  const other: MoldVar = v === "water" ? "temp" : "water";
  return JARS[a][v] !== JARS[b][v] && JARS[a][other] === JARS[b][other];
}

/** 酵母发酵：产气速率随温度先升后降（约 32℃ 最适），煮过的酵母不产气。返回 t 分钟后气体体积（mL） */
export function yeastRate(tempC: number, alive: boolean, sugar: boolean) {
  if (!alive || !sugar || tempC <= 2 || tempC >= 55) return 0;
  const d = Math.abs(tempC - 32);
  return Math.round(Math.max(0, 1 - (d / 24) ** 2) * 100) / 100;
}
export const yeastGas = (tempC: number, alive: boolean, sugar: boolean, minutes: number) => Math.round(Math.min(240, yeastRate(tempC, alive, sugar) * 6 * minutes));
export const TEMP_CHOICES = [10, 20, 30, 45, 60] as const;
export const OPTIMUM = 30;

/** 发酵食品与微生物 */
export const FOODS = { yogurt: ["酸奶、泡菜", "lacto"], bread: ["馒头、面包", "yeast"], vinegar: ["醋", "aceto"], sauce: ["酱、酱油", "mold"], penicillin: ["青霉素", "penicillium"], biogas: ["沼气", "methano"] } as const;
export const FERMENTERS = { lacto: "乳酸菌", yeast: "酵母菌", aceto: "醋酸菌", mold: "霉菌", penicillium: "青霉", methano: "甲烷菌" } as const;
export const foodSet = (seed: number) => shuffle(Object.keys(FOODS) as (keyof typeof FOODS)[], seed + 41).slice(0, 5);

/** 食品保存：原理分为高温灭菌、低温抑制、减少水分（干燥或高浓度糖盐） */
export const KEEP = { canned: ["罐头", "kill"], pasteur: ["巴氏消毒牛奶", "kill"], frozen: ["冷冻肉", "cold"], fridge: ["冷藏蔬菜", "cold"], salted: ["咸鱼", "dry"], jam: ["果脯", "dry"], dried: ["香菇干", "dry"] } as const;
export const KEEP_WAYS = { kill: "高温杀死微生物", cold: "低温抑制微生物生长繁殖", dry: "减少水分或提高糖盐浓度，抑制微生物" } as const;
export const keepSet = (seed: number) => shuffle(Object.keys(KEEP) as (keyof typeof KEEP)[], seed + 43).slice(0, 5);
