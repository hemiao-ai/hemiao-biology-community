/** 第21章 人与环境：室内通风、酸雨与种子萌发、水葫芦入侵、碳足迹、垃圾分类。示意模型，只用四则运算。 */
import { pick, shuffle } from "../rng";

/** 室内空气（示意模型）：4 人在卧室 8 小时。window 为每小时开窗分钟数 */
export interface Room { window: number; purifier: boolean; plants: number }
export const CO2_LIMIT = 1000;
export const HCHO_LIMIT = 0.08;
export const hchoStart = (seed: number) => [0.14, 0.16, 0.18][Math.abs(seed) % 3];
export function room(seed: number, r: Room, hours = 8) {
  let c = 450, f = hchoStart(seed);
  const co2 = [c], hcho = [f];
  for (let h = 0; h < hours; h++) {
    const ex = (Math.max(0, Math.min(60, r.window)) / 60) * 0.85;
    c = c + 220 - ex * (c - 420); f = f + 0.015 - ex * 0.8 * f - (r.purifier ? 0.3 * f : 0) - Math.min(5, r.plants) * 0.005 * f;
    co2.push(Math.round(c)); hcho.push(Math.round(f * 1000) / 1000);
  }
  return { co2, hcho };
}
export const roomOk = (seed: number, r: Room) => { const x = room(seed, r); return x.co2[x.co2.length - 1] <= CO2_LIMIT && x.hcho[x.hcho.length - 1] <= HCHO_LIMIT; };
export const HABITS = { good: "有利于健康", bad: "不利于健康" } as const;
export const HABIT_ITEMS = {
  vent: ["每天定时开窗通风", "good"], green: ["使用环保建材，装修后通风一段时间再入住", "good"], plant: ["室内摆放绿植，同时注意通风", "good"],
  move: ["新装修的房子马上入住", "bad"], smoke: ["在室内吸烟", "bad"], loud: ["深夜在居民楼里大声播放音乐", "bad"],
} as const;

/** 酸雨模拟（示意）：不同 pH 的“雨水”浇灌种子，7 天后的萌发率 */
export function germination(pH: number) {
  const p = Math.max(2, Math.min(7, pH));
  return Math.round(p >= 6 ? 92 : p >= 5 ? 80 + (p - 5) * 12 : p >= 4 ? 52 + (p - 4) * 28 : p >= 3 ? 20 + (p - 3) * 32 : 4 + (p - 2) * 16);
}
export const PH_OPTIONS = [2, 3, 4, 5, 6, 7] as const;
export const acidOk = (runs: unknown) => Array.isArray(runs) && runs.length >= 3 && runs.every(x => (PH_OPTIONS as readonly unknown[]).includes(x)) && runs.includes(7) && runs.some(x => (x as number) <= 4);

/** 水葫芦（示意）：水面覆盖率按月增长。选两项以内的治理措施，两年后覆盖率降到目标以下 */
export const HYACINTH_WAYS = {
  dredge: { name: "人工和机械打捞", r: 0, cut: 1.5 }, sewage: { name: "减少生活污水和化肥流入", r: -0.2, cut: 0 },
  enemy: { name: "经科学评估后引入专食天敌（水葫芦象甲）", r: -0.1, cut: 0 }, ignore: { name: "放任不管，等它自然消失", r: 0, cut: 0 },
} as const;
export type HyacinthWay = keyof typeof HYACINTH_WAYS;
export const hyacinthStart = (seed: number) => [12, 15, 18][Math.abs(seed) % 3];
export const HYACINTH_GOAL = 30;
export function hyacinth(seed: number, plan: HyacinthWay[], months = 24) {
  let c = hyacinthStart(seed), r = 0.32, cut = 0;
  for (const w of new Set(plan)) { r += HYACINTH_WAYS[w].r; cut += HYACINTH_WAYS[w].cut; }
  const out = [c];
  for (let m = 0; m < months; m++) { c = Math.max(0, Math.min(100, c + Math.max(0, r) * c * (1 - c / 100) - cut)); out.push(Math.round(c * 10) / 10); }
  return out;
}
export const IMPACT = { good: "有利于生物圈", bad: "破坏生物圈" } as const;
export const IMPACT_ITEMS = {
  returnForest: ["退耕还林还草", "good"], reserve: ["建立自然保护区", "good"], wetland: ["恢复湿地", "good"],
  deforest: ["滥砍滥伐森林", "bad"], hunt: ["滥捕野生动物", "bad"], sewage: ["工业废水直接排入河流", "bad"], alien: ["随意引进外来物种", "bad"],
} as const;

/** 碳足迹（示意，千克二氧化碳/天） */
export const TRANSPORT = { car: ["私家车上学", 6], bus: ["坐公交车", 1.2], bike: ["骑车或步行", 0] } as const;
export const DIET = { meat: ["顿顿大鱼大肉", 5], mixed: ["荤素搭配", 3], veg: ["多吃蔬菜粮食", 1.6] } as const;
export type Transport = keyof typeof TRANSPORT;
export type Diet = keyof typeof DIET;
export interface Carbon { transport: Transport; diet: Diet; ac: number; shower: number }
export const carbon = (c: Carbon) => Math.round((TRANSPORT[c.transport][1] + DIET[c.diet][1] + c.ac * 0.8 + c.shower * 0.12) * 10) / 10;
export const carbonGoal = (seed: number) => pick([6, 7, 8], seed + 3);
export const CARBON_LIMITS = { ac: [0, 10], shower: [0, 30] } as const;

export const BINS = { recycle: "可回收物", hazard: "有害垃圾", kitchen: "厨余垃圾", other: "其他垃圾" } as const;
export const TRASH = {
  paper: ["旧报纸", "recycle"], bottle: ["塑料饮料瓶", "recycle"], battery: ["废电池", "hazard"], medicine: ["过期药品", "hazard"],
  peel: ["果皮", "kitchen"], leftover: ["剩饭剩菜", "kitchen"], tissue: ["用过的纸巾", "other"], ceramic: ["陶瓷碎片", "other"],
} as const;
export const trashSet = (seed: number) => shuffle(Object.keys(TRASH) as (keyof typeof TRASH)[], seed + 9).slice(0, 6);
