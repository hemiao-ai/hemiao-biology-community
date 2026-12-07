import { describe, expect, it } from "vitest";
import { makeField, ownerAnswer, PREP_ORDER } from "./cells";
import { LESSONS } from "./lessons";
import { focusHeight, partTargets, specimenStart, type FocusAction } from "./microscope";
import { verifyLesson } from "./verify";

const wrap = (type: "microscope" | "cells", data: Record<string, unknown>, extra = {}) => ({ done: LESSONS[type].tasks, data, conclusion: LESSONS[type].conclusion, quiz: LESSONS[type].quiz.map(q => q.answer), mistakes: 0, ...extra });
const focusLog = (seed: number): FocusAction[] => ["side-raise", ...Array<FocusAction>(Math.floor((100 - focusHeight(seed, 0)) / 4)).fill("coarse-down"), ...Array<FocusAction>(4).fill("fine-down")];

describe("验算", () => {
  for (const seed of [0, 1, 2, 9, 46, 9999]) {
    it(`练习使用显微镜 · 种子 ${seed}`, () => {
      const [ax, ay] = specimenStart(seed);
      const data = { parts: Object.fromEntries(partTargets(seed).map(p => [p, p])), light: { objective: 0, aperture: 2, light: 8 }, focus: focusLog(seed), image: "rot180", slide: [-ax, -ay], high: Array(6).fill("fine-up") };
      expect(verifyLesson("microscope", seed, wrap("microscope", data)).stars).toBe(3);
      expect(() => verifyLesson("microscope", seed, wrap("microscope", { ...data, light: { objective: 2, aperture: 2, light: 8 } }))).toThrow("对光");
      expect(() => verifyLesson("microscope", seed, wrap("microscope", { ...data, focus: focusLog(seed).slice(1) }))).toThrow("侧面");
      expect(() => verifyLesson("microscope", seed, wrap("microscope", { ...data, focus: focusLog(seed).slice(0, -4) }))).toThrow("低倍");
      expect(() => verifyLesson("microscope", seed, wrap("microscope", { ...data, image: "flipX" }))).toThrow("倒像");
      expect(() => verifyLesson("microscope", seed, wrap("microscope", { ...data, slide: [ax, ay] }))).toThrow("中央");
      expect(() => verifyLesson("microscope", seed, wrap("microscope", { ...data, high: ["coarse-up"] }))).toThrow("细准焦");
      expect(() => verifyLesson("microscope", seed, wrap("microscope", data, { quiz: [] }))).toThrow("巩固题");
    });
    it(`动植物细胞的结构 · 种子 ${seed}`, () => {
      const nuclei = (s: "onion" | "cheek") => makeField(s, seed).slice(0, 2).map(c => c.nucleus.c);
      const data = { onion: { order: PREP_ORDER, liquid: "water", angle: 45 }, cheek: { order: PREP_ORDER, liquid: "saline", angle: 45 }, nuclei: { onion: nuclei("onion"), cheek: nuclei("cheek") }, sort: ownerAnswer() };
      expect(verifyLesson("cells", seed, wrap("cells", data, { mistakes: 2 })).stars).toBe(2);
      expect(() => verifyLesson("cells", seed, wrap("cells", { ...data, cheek: { ...data.cheek, liquid: "water" } }))).toThrow("生理盐水");
      expect(() => verifyLesson("cells", seed, wrap("cells", { ...data, onion: { ...data.onion, angle: 90 } }))).toThrow("气泡");
      expect(() => verifyLesson("cells", seed, wrap("cells", { ...data, onion: { ...data.onion, order: [...PREP_ORDER].reverse() } }))).toThrow("步骤");
      expect(() => verifyLesson("cells", seed, wrap("cells", { ...data, nuclei: { ...data.nuclei, cheek: [[999, 999], [998, 998]] } }))).toThrow("细胞核");
      expect(() => verifyLesson("cells", seed, wrap("cells", { ...data, sort: { ...data.sort, wall: "both" } }))).toThrow("归类");
      expect(() => verifyLesson("cells", seed, wrap("cells", data, { done: 3 }))).toThrow("任务");
    });
  }
});
