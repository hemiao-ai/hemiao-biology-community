/** 第14章 健康：健康的三个方面、安全用药、止血、心肺复苏节律、生活方式与慢性病风险。 */
import { int, pick, rng, shuffle } from "../rng";

export const HEALTH_DIMS = { body: "身体健康", mind: "心理健康", social: "社会适应良好" } as const;
export const HEALTH_ITEMS = {
  a: ["按时吃饭、坚持锻炼，很少生病", "body"], b: ["考试前紧张时，用深呼吸让自己平静下来", "mind"], c: ["转学后很快和新同学成为朋友", "social"],
  d: ["遇到挫折时向家人倾诉，不钻牛角尖", "mind"], e: ["积极参加小组合作，能听取别人的意见", "social"], f: ["视力正常，体检各项合格", "body"],
} as const;

/** 药品：非处方药（OTC）可自行购买，处方药要凭医生处方；过期药不能用 */
export const MEDS = {
  cold: { name: "感冒清热颗粒", otc: true }, ibuprofen: { name: "布洛芬混悬液", otc: true }, banlangen: { name: "板蓝根颗粒", otc: true },
  amoxicillin: { name: "阿莫西林胶囊", otc: false }, cefixime: { name: "头孢克肟片", otc: false },
} as const;
export type Med = keyof typeof MEDS;
export interface MedCard { id: Med; expire: string }
export const TODAY = "2026-11-21";
/** 三种药：至少一种既是 OTC 又没过期，至少一种是处方药或已过期 */
export function medSet(seed: number): MedCard[] {
  const r = rng(seed + 61), otc = shuffle(["cold", "ibuprofen", "banlangen"] as Med[], seed), rx = pick(["amoxicillin", "cefixime"] as Med[], seed + 1);
  const ok: MedCard = { id: otc[0], expire: `2027-0${int(r, 3, 9)}-15` }, expired: MedCard = { id: otc[1], expire: `2026-0${int(r, 3, 9)}-10` }, rxCard: MedCard = { id: rx, expire: `2028-0${int(r, 1, 9)}-01` };
  return shuffle([ok, expired, rxCard], seed + 63);
}
export const canSelfUse = (c: MedCard) => MEDS[c.id].otc && c.expire > TODAY;

/** 出血类型与止血位置：动脉出血压近心端，静脉出血压远心端，毛细血管出血清洗后贴创可贴 */
export const BLEEDS = {
  artery: { name: "动脉出血", look: "血色鲜红，随心跳从伤口喷射而出", press: "proximal" },
  vein: { name: "静脉出血", look: "血色暗红，缓慢而连续地流出", press: "distal" },
  capillary: { name: "毛细血管出血", look: "血液从伤口慢慢渗出，量少", press: "wound" },
} as const;
export type Bleed = keyof typeof BLEEDS;
export const PRESS = { proximal: "伤口近心端（靠近心脏一侧）", distal: "伤口远心端（远离心脏一侧）", wound: "清洗伤口后贴创可贴" } as const;
export const bleedType = (seed: number): Bleed => pick(Object.keys(BLEEDS) as Bleed[], seed + 3);

/** 心肺复苏：按压频率 100~120 次/分，每轮 30 次。用最后 30 次按压的时间间隔计算 */
export const CPR_COUNT = 30;
export const CPR_RANGE = [100, 120] as const;
export function cprRate(ts: number[]) {
  if (ts.length < 2) return 0;
  const last = ts.slice(-CPR_COUNT), span = last[last.length - 1] - last[0];
  return span > 0 ? Math.round((60000 * (last.length - 1)) / span) : 0;
}
/** 允许 ±5 的误差带；时间戳必须递增且间隔合理 */
export function cprOk(ts: unknown) {
  if (!Array.isArray(ts) || ts.length < CPR_COUNT || ts.length > 400 || !ts.every((t, i) => typeof t === "number" && Number.isFinite(t) && (i === 0 || (t > ts[i - 1] && t - ts[i - 1] < 2000)))) return false;
  const r = cprRate(ts as number[]);
  return r >= CPR_RANGE[0] - 5 && r <= CPR_RANGE[1] + 5;
}

/** 生活方式模拟：按习惯估算 50 岁时几种慢性病的相对风险（0~100，示意模型） */
export interface Habits { salt: number; exercise: number; smoke: boolean; sugar: number; sleep: number }
const clamp = (v: number) => Math.round(Math.max(0, Math.min(100, v)));
export function risks(h: Habits) {
  const lazy = Math.max(0, 30 - h.exercise), shortSleep = Math.max(0, 7 - h.sleep);
  return {
    hypertension: clamp(8 + (h.salt - 5) * 6 + lazy * 0.5 + (h.smoke ? 10 : 0)),
    heart: clamp(6 + (h.salt - 5) * 2 + (h.smoke ? 26 : 0) + lazy * 0.6 + h.sugar * 6),
    diabetes: clamp(6 + h.sugar * 16 + lazy * 0.7 + shortSleep * 6),
    lungCancer: clamp(5 + (h.smoke ? 48 : 0)),
  };
}
export type Risk = keyof ReturnType<typeof risks>;
export const RISK_NAMES: Record<Risk, string> = { hypertension: "高血压", heart: "冠心病", diabetes: "2 型糖尿病", lungCancer: "肺癌" };
export const SAFE = 30;
export const isHealthy = (h: Habits) => Object.values(risks(h)).every(v => v <= SAFE);
export const HABIT_LIMITS = { salt: [3, 15], exercise: [0, 90], sugar: [0, 3], sleep: [5, 10] } as const;
/** 起点：不健康的生活方式 */
export const PROFILES: Habits[] = [
  { salt: 12, exercise: 10, smoke: true, sugar: 1, sleep: 7 },
  { salt: 13, exercise: 5, smoke: false, sugar: 3, sleep: 6 },
  { salt: 9, exercise: 0, smoke: true, sugar: 2, sleep: 8 },
];
export const profile = (seed: number) => pick(PROFILES, seed);
/** 只改一个习惯，看哪一项让冠心病风险下降最多 */
export const CHANGES = { quitSmoke: "戒烟", lessSalt: "每天吃盐减到 5 克", exercise: "每天运动 30 分钟", noSugar: "不喝含糖饮料" } as const;
export type Change = keyof typeof CHANGES;
export function applyChange(h: Habits, c: Change): Habits {
  return c === "quitSmoke" ? { ...h, smoke: false } : c === "lessSalt" ? { ...h, salt: 5 } : c === "exercise" ? { ...h, exercise: Math.max(h.exercise, 30) } : { ...h, sugar: 0 };
}
export function bestChange(h: Habits): Change {
  return (Object.keys(CHANGES) as Change[]).reduce((b, c) => (risks(applyChange(h, c)).heart < risks(applyChange(h, b)).heart ? c : b));
}
export const DISEASES = { heart: ["心血管疾病", "血管内壁脂肪沉积、管腔变窄，心肌供血不足"], cancer: ["癌症", "细胞不受控制地分裂，形成恶性肿瘤，可以转移"], diabetes: ["糖尿病", "胰岛素分泌不足或作用减弱，血糖长期偏高"] } as const;
