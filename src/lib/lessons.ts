/** 七上样板知识点的答案与种子规则，并汇总各册知识点 */
import { brightEnough, bubbles, isCentered, isSharp, partTargets, runFocus, viewBrightness, type FocusAction, type Part } from "./microscope";
import { hitNucleus, makeField, ownerAnswer, PREP_ORDER, rightLiquid, STRUCTURE_IDS, type Pt, type Specimen } from "./cells";

import { G8A_LESSONS, type G8aType } from "./g8a/specs";
import { G8B_LESSONS, type G8bType } from "./g8b/specs";
import { HB1_LESSONS, type Hb1Type } from "./hs/b1/specs";
import { HB2_LESSONS, type Hb2Type } from "./hs/b2/specs";
import { HE1_LESSONS, type He1Type } from "./hs/e1/specs";
import { HE2_LESSONS, type He2Type } from "./hs/e2/specs";
import { HE3_LESSONS, type He3Type } from "./hs/e3/specs";
import { PHOTOSYNTHESIS_LESSON } from "./g7a/photosynthesis";
import { GRADE7_LESSON_SPECS, type Grade7LessonType } from "./g7/lessons";
import { num, obj, quiz, type LessonSpec } from "./spec";

export type { LessonSpec, QuizItem } from "./spec";
export type LessonType = "microscope" | "cells" | "photosynthesis" | Grade7LessonType | G8aType | G8bType | Hb1Type | Hb2Type | He1Type | He2Type | He3Type;

const pt = (v: unknown): Pt | null => Array.isArray(v) && v.length === 2 && v.every(x => typeof x === "number" && Number.isFinite(x)) ? [v[0], v[1]] : null;
const ACTIONS: FocusAction[] = ["side-raise", "coarse-down", "coarse-up", "fine-down", "fine-up"];
const actions = (v: unknown): FocusAction[] | null => Array.isArray(v) && v.length <= 400 && v.every(a => ACTIONS.includes(a)) ? v as FocusAction[] : null;

/** 倒像辨认的四个候选：原样、旋转 180°、左右翻转、上下翻转 */
export const IMAGE_CHOICES = ["same", "rot180", "flipX", "flipY"] as const;
export type ImageChoice = (typeof IMAGE_CHOICES)[number];

/** 低倍调焦后的载物台高度，高倍镜在此基础上只用细准焦螺旋 */
export function lowFocus(seed: number, log: FocusAction[]) { return runFocus(seed, 0, log); }

function checkPrep(seed: number, specimen: Specimen, raw: unknown) {
  const d = obj(raw), order = d.order;
  if (!Array.isArray(order) || order.length !== PREP_ORDER.length || order.some((s, i) => s !== PREP_ORDER[i])) return "装片的制作步骤不正确";
  if (d.liquid !== rightLiquid(specimen)) return specimen === "cheek" ? "口腔上皮装片应滴生理盐水" : "洋葱表皮装片应滴清水";
  return bubbles(num(d.angle), seed) === 0 ? null : "盖盖玻片时产生了气泡";
}
function checkNuclei(seed: number, specimen: Specimen, raw: unknown) {
  const pts = Array.isArray(raw) ? raw.map(pt) : [], field = makeField(specimen, seed);
  if (pts.length < 2 || pts.some(p => !p || !hitNucleus(field, p))) return false;
  return Math.hypot(pts[0]![0] - pts[1]![0], pts[0]![1] - pts[1]![1]) > 20;
}

export const LESSONS: Record<LessonType, LessonSpec> = {
  ...G8A_LESSONS,
  ...G8B_LESSONS,
  ...HB1_LESSONS,
  ...HB2_LESSONS,
  ...HE1_LESSONS,
  ...HE2_LESSONS,
  ...HE3_LESSONS,
  ...GRADE7_LESSON_SPECS,
  photosynthesis: PHOTOSYNTHESIS_LESSON,
  microscope: {
    tasks: 4, conclusion: ["低", "侧面", "粗", "细", "倒立", "相同", "乘积"],
    quiz: quiz(
      ["目镜是 10×，物镜是 40×，物像被放大了多少倍？", ["400 倍", "50 倍", "4000 倍"], "400 倍"],
      ["视野中的物像位于右下方，要把它移到视野中央，应把玻片向哪个方向移动？", ["右下方", "左上方", "右上方"], "右下方"],
      ["由低倍物镜换成高倍物镜后，视野会", ["变暗，看到的细胞数目变少", "变亮，看到的细胞数目变多", "亮度和细胞数目都不变"], "变暗，看到的细胞数目变少"],
    ),
    check: (seed, d) => {
      const parts = obj(d.parts);
      if (partTargets(seed).some((t: Part) => parts[t] !== t)) return "显微镜部件没有全部找对";
      const l = obj(d.light);
      if (l.objective !== 0 || !brightEnough(viewBrightness(num(l.light), num(l.aperture), 0))) return "对光不正确：应使低倍物镜对准，视野明亮";
      const log = actions(d.focus);
      if (!log || log[0] !== "side-raise") return "调焦前应先从侧面注视物镜，把载物台升到最高";
      const low = lowFocus(seed, log);
      if (low.error || !isSharp(seed, 0, low.z) || !log.some(a => a.startsWith("fine"))) return "低倍镜下的物像没有调清楚";
      if (d.image !== "rot180") return "倒像判断不正确";
      const slide = pt(d.slide);
      if (!slide || !isCentered(seed, slide)) return "物像没有移到视野中央";
      const high = actions(d.high);
      if (!high || high.some(a => a.startsWith("coarse") || a === "side-raise")) return "换高倍镜后只能用细准焦螺旋";
      const run = runFocus(seed, 2, high, low.z);
      return !run.error && isSharp(seed, 2, run.z) ? null : "高倍镜下的物像没有调清楚";
    },
  },
  cells: {
    tasks: 4, conclusion: ["细胞壁", "液泡", "细胞核", "生理盐水", "细胞膜"],
    quiz: quiz(
      ["洋葱鳞片叶内表皮细胞中没有的结构是", ["叶绿体", "细胞核", "液泡"], "叶绿体"],
      ["切西瓜时流出的红色汁液主要来自细胞的", ["液泡", "细胞核", "细胞膜"], "液泡"],
      ["动物细胞和植物细胞都有的能量转换器是", ["线粒体", "叶绿体", "细胞壁"], "线粒体"],
    ),
    check: (seed, d) => {
      const bad = checkPrep(seed, "onion", d.onion) ?? checkPrep(seed, "cheek", d.cheek);
      if (bad) return bad;
      const n = obj(d.nuclei);
      if (!checkNuclei(seed, "onion", n.onion) || !checkNuclei(seed, "cheek", n.cheek)) return "没有在两种细胞中各找到两个细胞核";
      const sort = obj(d.sort), answer = ownerAnswer();
      return STRUCTURE_IDS.every(s => sort[s] === answer[s]) ? null : "细胞结构的归类不正确";
    },
  },
};
