/** 第16章 遗传和变异：相对性状、可遗传变异、染色体与 DNA、孟德尔杂交、性别决定、转基因、遗传病系谱。 */
import { int, pick, rng, shuffle } from "../rng";

export const TRAIT_PAIRS = {
  pea: ["豌豆的高茎和矮茎", true], eyelid: ["人的单眼皮和双眼皮", true], rabbit: ["家兔的白毛和黑毛", true], tomato: ["番茄的红果和黄果", true],
  peaMix: ["豌豆的高茎和圆粒", false], catDog: ["猫的白毛和狗的黑毛", false], hw: ["人的身高和体重", false], wool: ["绵羊的长毛和卷毛", false],
} as const;
export type TraitPair = keyof typeof TRAIT_PAIRS;
export const pairSet = (seed: number) => shuffle([...shuffle(["pea", "eyelid", "rabbit", "tomato"] as TraitPair[], seed).slice(0, 3), ...shuffle(["peaMix", "catDog", "hw", "wool"] as TraitPair[], seed + 1).slice(0, 3)], seed + 2);

export const VARIATIONS = {
  tan: ["暑假常晒太阳，皮肤变黑", false], colorblind: ["父母正常，孩子是红绿色盲", true], space: ["太空育种培育的大青椒", true],
  wheat: ["水肥充足的小麦颗粒饱满", false], polydactyly: ["遗传病多指", true], muscle: ["长期健身练出的肌肉", false],
} as const;
export const VAR_KINDS = { heritable: "可遗传的变异", not: "不可遗传的变异" } as const;

/** 细胞核 → 染色体 → DNA → 基因 */
export const LEVELS = ["细胞", "细胞核", "染色体", "DNA", "基因"] as const;
export const SPECIES = { human: ["人", 46], fly: ["果蝇", 8], rice: ["水稻", 24], corn: ["玉米", 20], pea: ["豌豆", 14], dog: ["狗", 78] } as const;
export type Species = keyof typeof SPECIES;
export const species = (seed: number): Species => pick(Object.keys(SPECIES) as Species[], seed + 6);
export const CHROMO_PARTS = { dna: "DNA（遗传物质）", protein: "蛋白质", gene: "基因（有遗传效应的 DNA 片段）" } as const;

/** 孟德尔杂交：基因型用两个字母表示，大写为显性 */
export type Geno = "AA" | "Aa" | "aa";
export const norm = (a: string, b: string): Geno => ([a, b].sort().join("") as Geno);
export const punnett = (p1: Geno, p2: Geno) => [norm(p1[0], p2[0]), norm(p1[0], p2[1]), norm(p1[1], p2[0]), norm(p1[1], p2[1])];
export const dominant = (g: Geno) => g.includes("A");
export const SQUARE_CROSSES: [Geno, Geno][] = [["Aa", "Aa"], ["Aa", "aa"], ["AA", "aa"]];
export const squareCross = (seed: number) => pick(SQUARE_CROSSES, seed + 8);
/** 种下 n 粒 F1 自交（Aa × Aa）的种子：每粒的父本、母本各随机给出一个基因 */
export function plant(seed: number, run: number, n: number) {
  const r = rng(seed * 7919 + run * 104729 + 13);
  let tall = 0;
  for (let i = 0; i < n; i++) if (r() < 0.5 || r() < 0.5) tall++;
  return { tall, short: n - tall };
}
export const RUN_SIZES = [10, 100, 1000] as const;
export const MIN_PLANTED = 500;
/** 根据后代比例推断亲本 */
export const PARENT_OPTIONS = { "Aa×Aa": ["Aa", "Aa"], "Aa×aa": ["Aa", "aa"], "AA×aa": ["AA", "aa"] } as const;
export type ParentCross = keyof typeof PARENT_OPTIONS;
export function inferTask(seed: number) {
  const key = pick(Object.keys(PARENT_OPTIONS) as ParentCross[], seed + 10), r = rng(seed + 12), n = 400 + int(r, 0, 4) * 50;
  const p = key === "Aa×Aa" ? 0.75 : key === "Aa×aa" ? 0.5 : 1, noise = key === "AA×aa" ? 0 : int(r, -12, 12);
  const tall = Math.round(n * p) + noise;
  return { key, tall, short: n - tall };
}

/** 性别决定：男 XY，女 XX */
export const karyoSex = (seed: number): "male" | "female" => (Math.abs(Math.floor(seed / 11)) % 2 ? "male" : "female");
export const SEX_SQUARE = ["XX", "XY", "XX", "XY"] as const;
/** 模拟精子与卵细胞随机结合：每次从“精子袋”（X、Y 各半）摸一个 */
export function drawBirths(seed: number, n: number) {
  const r = rng(seed * 31 + n);
  let boys = 0;
  for (let i = 0; i < n; i++) if (r() < 0.5) boys++;
  return { boys, girls: n - boys };
}
export const MIN_DRAWS = 100;

/** 转基因超级鼠实验步骤 */
export const MOUSE_STEPS = {
  extract: "从大鼠细胞中获取生长激素基因", inject: "把基因注入小鼠刚受精的卵细胞（受精卵）的细胞核", implant: "把受精卵移入母鼠的输卵管",
  born: "母鼠生下小鼠，与同胎未注入基因的小鼠比较", result: "注入基因的小鼠长得明显更大，成为“超级鼠”",
} as const;
export type MouseStep = keyof typeof MOUSE_STEPS;
export const MOUSE_ORDER: MouseStep[] = ["extract", "inject", "implant", "born", "result"];
export const BIOTECH = {
  cotton: ["转入苏云金杆菌抗虫基因的棉花", "gm"], insulin: ["能生产人胰岛素的大肠杆菌", "gm"], dolly: ["克隆羊“多莉”", "clone"],
  rice: ["袁隆平培育的杂交水稻", "hybrid"], yogurt: ["用乳酸菌制作酸奶", "ferment"],
} as const;
export const BIOTECH_KINDS = { gm: "转基因技术", clone: "克隆技术", hybrid: "杂交育种", ferment: "发酵技术" } as const;

/** 白化病系谱（隐性遗传）。成员：父 I-1、母 I-2 正常；子女中有一人患病 */
export interface Member { id: string; label: string; sex: "m" | "f"; gen: 1 | 2; affected: boolean }
export function pedigree(seed: number): Member[] {
  const r = rng(seed + 91), n = int(r, 2, 3), sick = int(r, 0, n - 1), sexes = Array.from({ length: n }, () => (r() < 0.5 ? "m" : "f") as "m" | "f");
  return [{ id: "I1", label: "I-1", sex: "m", gen: 1, affected: false }, { id: "I2", label: "I-2", sex: "f", gen: 1, affected: false },
    ...sexes.map((sex, i) => ({ id: `II${i + 1}`, label: `II-${i + 1}`, sex, gen: 2 as const, affected: i === sick }))];
}
/** 正常父母生出患病孩子 → 隐性遗传，父母都是 Aa，患病孩子是 aa，正常孩子可能是 AA 或 Aa */
export function pedigreeAnswer(m: Member): "Aa" | "aa" | "AA或Aa" { return m.gen === 1 ? "Aa" : m.affected ? "aa" : "AA或Aa"; }
export const GENO_MARKS = ["AA", "Aa", "aa", "AA或Aa"] as const;
/** 隐性致病基因携带者：人群中约 1/50；表亲之间约有 1/8 的基因相同 */
export const CARRIER = 50;
export const sickChance = (related: boolean) => (related ? 1 / (CARRIER * 8 * 4) : 1 / (CARRIER * CARRIER * 4));
