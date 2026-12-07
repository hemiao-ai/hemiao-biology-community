/** 第13章 传染病与免疫：传播环节、防控措施与 SIR 疫情模拟、三道防线、抗原抗体、疫苗与记忆。 */
import { int, pick, rng, shuffle } from "../rng";

export type Link = "pathogen" | "source" | "route" | "host";
export const LINKS: Record<Link, string> = { pathogen: "病原体", source: "传染源", route: "传播途径", host: "易感人群" };
/** 情境：每条陈述对应一个环节 */
export const SCENARIOS = [
  { name: "流感", items: { a: ["流感病毒", "pathogen"], b: ["发烧咳嗽的同学", "source"], c: ["咳嗽喷嚏产生的飞沫", "route"], d: ["没有接种流感疫苗的同学", "host"] } },
  { name: "甲型肝炎", items: { a: ["甲型肝炎病毒", "pathogen"], b: ["甲肝患者", "source"], c: ["被病毒污染的饮食和水", "route"], d: ["没有接种甲肝疫苗的人", "host"] } },
  { name: "蛔虫病", items: { a: ["蛔虫", "pathogen"], b: ["体内有蛔虫的人", "source"], c: ["沾有虫卵的生冷蔬菜", "route"], d: ["饭前便后不洗手的儿童", "host"] } },
] as const;
export const scenario = (seed: number) => pick(SCENARIOS, seed);

export type Cat = "source" | "route" | "host";
export const CATS: Record<Cat, string> = { source: "控制传染源", route: "切断传播途径", host: "保护易感人群" };
export const MEASURES = {
  isolate: { name: "患者隔离治疗", cat: "source", beta: 0.5, immune: 0 },
  screen: { name: "每天晨检，发热及时就医", cat: "source", beta: 0.75, immune: 0 },
  mask: { name: "戴口罩、勤开窗通风", cat: "route", beta: 0.55, immune: 0 },
  disinfect: { name: "教室和公共物品消毒", cat: "route", beta: 0.8, immune: 0 },
  vaccine: { name: "接种疫苗", cat: "host", beta: 1, immune: 0.5 },
  exercise: { name: "加强体育锻炼，增强体质", cat: "host", beta: 1, immune: 0.1 },
} as const satisfies Record<string, { name: string; cat: Cat; beta: number; immune: number }>;
export type Measure = keyof typeof MEASURES;
export const MEASURE_IDS = Object.keys(MEASURES) as Measure[];

/** 离散 SIR：1000 人的学校，每天按接触传染与康复更新；只用四则运算，可复现相同结果 */
export const POP = 1000;
export function epidemic(plan: Measure[], days = 90) {
  let beta = 0.42, immune = 0;
  for (const m of new Set(plan)) { beta *= MEASURES[m].beta; immune = 1 - (1 - immune) * (1 - MEASURES[m].immune); }
  let I = 4, R = (POP - 4) * immune, S = POP - I - R;
  const series = [Math.round(I)];
  for (let d = 1; d <= days; d++) { const inf = (beta * S * I) / POP, rec = I / 8; S -= inf; I += inf - rec; R += rec; series.push(Math.round(I)); }
  return { series, peak: Math.max(...series), total: Math.round(POP - S) };
}
/** 床位数：选 2 项措施能守住，只选 1 项守不住 */
export const BEDS = [30, 40, 50] as const;
export const beds = (seed: number) => pick(BEDS, seed + 2);
export const MAX_MEASURES = 2;

/** 三道防线 */
export const DEFENSES = {
  skin: ["皮肤阻挡病原体进入", 1], cilia: ["呼吸道黏膜上的纤毛清扫异物", 1], lysozyme: ["体液中的溶菌酶溶解细菌", 2],
  phagocyte: ["吞噬细胞吞噬病原体", 2], antibody: ["淋巴细胞产生抗体", 3], memory: ["接种疫苗后获得对某种传染病的免疫力", 3],
} as const;
export const LINES = { 1: "第一道防线", 2: "第二道防线", 3: "第三道防线" } as const;

/** 抗原与抗体：形状互补才能结合（特异性） */
export const SHAPES = ["tri", "square", "round", "zig"] as const;
export type Shape = (typeof SHAPES)[number];
export const antigenShape = (seed: number): Shape => pick(SHAPES, seed + 5);
export const antibodyOrder = (seed: number) => shuffle(SHAPES, seed + 7);

/** 抗体水平：初次接触抗原约 7 天后才少量产生；7 天以前接触过同种抗原则有记忆，2 天就大量产生 */
export const MEMORY_DAYS = 7;
export const PROTECT = 50;
function response(x: number, memory: boolean) {
  const lag = memory ? 2 : 7, A = memory ? 110 : 32, rise = memory ? 2 : 4;
  if (x <= lag) return 0;
  if (x <= lag + rise) return (A * (x - lag)) / rise;
  return A * Math.max(0.18, 1 - (x - lag - rise) / 60);
}
export function antibody(day: number, exposures: number[]) {
  const ex = [...exposures].sort((a, b) => a - b);
  return Math.round(ex.reduce((s, e, i) => s + response(day - e, ex.slice(0, i).some(p => e - p >= MEMORY_DAYS)), 0));
}
/** 病原体在 arrive 天侵入：3 天内抗体达到保护水平就不会发病 */
export function protectedBy(vaccines: number[], arrive: number) {
  const ex = [...vaccines.filter(v => v <= arrive), arrive];
  return [1, 2, 3].some(k => antibody(arrive + k, ex) >= PROTECT);
}
export const arriveDay = (seed: number) => 30 + int(rng(seed + 9), 0, 4) * 5;
