/** 虚拟显微镜：放大倍数、视野亮度、清晰度、倒像与装片移动。纯函数，按种子可复现。 */
import { int, rng, shuffle } from "./rng";

export const EYEPIECE = 10;
export const OBJECTIVES = [4, 10, 40] as const;
export const APERTURES = ["小光圈", "中光圈", "大光圈"] as const;
export const magnification = (objective: number, eyepiece = EYEPIECE) => eyepiece * OBJECTIVES[objective];

/** 显微镜部件。位置是示意图（viewBox 0 0 240 320）里可点选的热区中心 */
export const PARTS = {
  eyepiece: { name: "目镜", use: "放大物像，眼睛在这里观察", at: [118, 30] },
  objective: { name: "物镜", use: "放大物像，镜头越长倍数越高", at: [104, 150] },
  nosepiece: { name: "转换器", use: "转动它来调换不同倍数的物镜", at: [112, 120] },
  stage: { name: "载物台", use: "放置玻片标本", at: [98, 190] },
  clip: { name: "压片夹", use: "固定玻片标本", at: [60, 184] },
  diaphragm: { name: "遮光器（光圈）", use: "调节进入的光线多少，改变视野亮度", at: [96, 214] },
  coarse: { name: "粗准焦螺旋", use: "大幅度升降载物台，粗略调焦", at: [196, 186] },
  fine: { name: "细准焦螺旋", use: "小幅度升降载物台，使物像更清晰", at: [196, 222] },
  light: { name: "光源", use: "照亮标本", at: [96, 262] },
  arm: { name: "镜臂", use: "连接镜头和载物台，搬动时握住这里", at: [170, 120] },
} as const;
export type Part = keyof typeof PARTS;
/** 认部件：按种子抽 5 个要找的部件 */
export const partTargets = (seed: number) => shuffle(Object.keys(PARTS) as Part[], seed + 7).slice(0, 5);

/** 视野亮度 0~1：光源亮度 × 光圈进光，倍数越高视野越暗 */
export function viewBrightness(light: number, aperture: number, objective: number) {
  const v = (Math.max(0, Math.min(10, light)) / 10) * [0.45, 0.72, 1][aperture] / [1, 1.35, 2.1][objective];
  return Math.round(Math.min(1, v) * 100) / 100;
}
export const BRIGHT_OK = [0.5, 0.92] as const;
export const brightEnough = (b: number) => b >= BRIGHT_OK[0] && b <= BRIGHT_OK[1];

/** 载物台高度 0~100（100 为最高，即离物镜最近）。合焦高度由种子决定，高倍镜与低倍镜基本齐焦 */
export const STAGE_TOP = 100;
export const COARSE_STEP = 4;
export const FINE_STEP = 0.5;
export function focusHeight(seed: number, objective: number) {
  // 低倍合焦高度落在两档粗调之间，粗调只能“大致看清”，必须再用细准焦螺旋
  const low = 50 + COARSE_STEP * int(rng(seed + 31), 0, 5);
  return low + [0, 1.5, 3][objective];
}
/** 模糊半径（视野像素），景深随倍数变浅 */
export function blur(seed: number, objective: number, z: number) {
  return Math.round(Math.min(14, Math.abs(z - focusHeight(seed, objective)) * [0.6, 0.9, 1.6][objective]) * 100) / 100;
}
export const SHARP = 0.9;
export const isSharp = (seed: number, objective: number, z: number) => blur(seed, objective, z) <= SHARP;

/** 物像在视野中的位置与装片位置相反（倒像）。标本起始偏离光轴的位置由种子决定，单位为装片步长 */
export function specimenStart(seed: number): [number, number] {
  const r = rng(seed + 53), sx = r() < 0.5 ? -1 : 1, sy = r() < 0.5 ? -1 : 1;
  return [sx * int(r, 2, 4), sy * int(r, 2, 4)];
}
/** 视野中物像的偏移（向右、向下为正）：标本向右偏，看到的像向左偏 */
export function imageOffset(seed: number, slide: [number, number]): [number, number] {
  const [ax, ay] = specimenStart(seed);
  return [-(ax + slide[0]), -(ay + slide[1])];
}
export const isCentered = (seed: number, slide: [number, number]) => imageOffset(seed, slide).every(v => v === 0);
export const DIRS = { up: "上方", down: "下方", left: "左方", right: "右方" } as const;
export function quadrant([x, y]: [number, number]) {
  return `${x < 0 ? "左" : x > 0 ? "右" : ""}${y < 0 ? "上" : y > 0 ? "下" : ""}方`.replace(/^方$/, "中央");
}

/** 视野内能看到的细胞数：与放大倍数的平方成反比 */
export function cellsInView(perLowField: number, objective: number) {
  return Math.max(1, Math.round(perLowField / (OBJECTIVES[objective] / OBJECTIVES[0]) ** 2));
}

/** 调焦动作。规范：先从侧面注视物镜把载物台升到最高，再看目镜用粗准焦螺旋下降，最后用细准焦螺旋 */
export type FocusAction = "side-raise" | "coarse-down" | "coarse-up" | "fine-down" | "fine-up";
export interface FocusRun { z: number; error: string | null }
export function runFocus(seed: number, objective: number, log: FocusAction[], start = 40): FocusRun {
  let z = start, raised = false;
  for (const a of log) {
    if (a === "side-raise") { z = STAGE_TOP; raised = true; continue; }
    if (a === "coarse-up") {
      if (objective > 0) return { z, error: "高倍镜下不能转动粗准焦螺旋，镜头可能压碎玻片" };
      if (z + COARSE_STEP > STAGE_TOP - 2 && !raised) return { z, error: "眼睛看着目镜上升载物台，玻片撞上了物镜" };
      z = Math.min(STAGE_TOP, z + COARSE_STEP); continue;
    }
    if (a === "coarse-down") {
      if (objective > 0) return { z, error: "高倍镜下不能转动粗准焦螺旋，镜头可能压碎玻片" };
      if (!raised && objective === 0) return { z, error: "先从侧面注视物镜，把载物台升到最高处" };
      z = Math.max(0, z - COARSE_STEP); continue;
    }
    z = Math.max(0, Math.min(STAGE_TOP, z + (a === "fine-up" ? FINE_STEP : -FINE_STEP)));
  }
  return { z: Math.round(z * 100) / 100, error: null };
}

/** 盖盖玻片：一侧先接触水滴、缓缓放下才不易产生气泡。角度为盖玻片与载玻片的夹角 */
export function bubbles(angle: number, seed: number) {
  if (angle >= 35 && angle <= 60) return 0;
  const r = rng(seed + 71);
  return angle < 35 ? int(r, 3, 6) : int(r, 1, 3);
}
