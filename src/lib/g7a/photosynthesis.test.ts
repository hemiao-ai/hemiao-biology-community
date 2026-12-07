import { describe, expect, it } from "vitest";
import { verifyLesson } from "../verify";
import { bubbleCount, PHOTOSYNTHESIS_LESSON } from "./photosynthesis";

const seed = 20261202;
const evidence = {
  done: PHOTOSYNTHESIS_LESSON.tasks,
  conclusion: PHOTOSYNTHESIS_LESSON.conclusion,
  quiz: PHOTOSYNTHESIS_LESSON.quiz.map(item => item.answer),
  mistakes: 0,
  data: {
    leaf: { covered: "right", blue: "left" },
    comparisons: {
      light: { light: false, carbon: "high", bubbles: 0 },
      carbon: { light: true, carbon: "low", bubbles: bubbleCount(seed, { light: true, carbon: "low" }) },
    },
  },
};

describe("光合作用课验算", () => {
  it("接受任一侧遮光，并按种子复核两组读数", () => {
    expect(verifyLesson("photosynthesis", seed, evidence).stars).toBe(3);
    const mirrored = structuredClone(evidence);
    mirrored.data.leaf = { covered: "left", blue: "right" };
    expect(verifyLesson("photosynthesis", seed, mirrored).stars).toBe(3);
  });

  it("拒绝把遮光组记为有淀粉", () => {
    const wrong = structuredClone(evidence);
    wrong.data.leaf.blue = "right";
    expect(() => verifyLesson("photosynthesis", seed, wrong)).toThrow("蓝黑");
  });

  it("拒绝一次改两个条件，即使得到零气泡", () => {
    const wrong = structuredClone(evidence);
    wrong.data.comparisons.light.carbon = "low";
    expect(() => verifyLesson("photosynthesis", seed, wrong)).toThrow("光照对照");
  });

  it("拒绝与模拟结果不符的气泡数", () => {
    const wrong = structuredClone(evidence);
    wrong.data.comparisons.carbon.bubbles += 1;
    expect(() => verifyLesson("photosynthesis", seed, wrong)).toThrow("二氧化碳对照");
  });
});
