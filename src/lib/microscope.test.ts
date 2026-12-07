import { describe, expect, it } from "vitest";
import { blur, bubbles, cellsInView, focusHeight, imageOffset, isCentered, isSharp, magnification, quadrant, runFocus, specimenStart, viewBrightness, brightEnough } from "./microscope";

describe("虚拟显微镜", () => {
  it("放大倍数是目镜与物镜倍数的乘积", () => {
    expect([0, 1, 2].map(o => magnification(o))).toEqual([40, 100, 400]);
  });
  it("倍数越高视野越暗、细胞越少", () => {
    expect(viewBrightness(8, 2, 0)).toBeGreaterThan(viewBrightness(8, 2, 2));
    expect(brightEnough(viewBrightness(8, 2, 0))).toBe(true);
    expect(brightEnough(viewBrightness(3, 0, 0))).toBe(false);
    expect(cellsInView(60, 0)).toBe(60);
    expect(cellsInView(60, 1)).toBeLessThan(15);
  });
  for (const seed of [0, 5, 77, 1234]) it(`调焦 · 种子 ${seed}`, () => {
    const f = focusHeight(seed, 0), downs = Math.floor((100 - f) / 4);
    const coarse = runFocus(seed, 0, ["side-raise", ...Array(downs).fill("coarse-down")]);
    expect(coarse.error).toBeNull();
    expect(isSharp(seed, 0, coarse.z)).toBe(false);
    const fine = runFocus(seed, 0, ["side-raise", ...Array(downs).fill("coarse-down"), ...Array(4).fill("fine-down")]);
    expect(blur(seed, 0, fine.z)).toBe(0);
    expect(runFocus(seed, 0, ["coarse-down"]).error).toMatch("侧面");
    expect(runFocus(seed, 2, ["coarse-up"], fine.z).error).toMatch("高倍镜");
    const high = runFocus(seed, 2, Array(6).fill("fine-up"), fine.z);
    expect(isSharp(seed, 2, fine.z)).toBe(false);
    expect(isSharp(seed, 2, high.z)).toBe(true);
  });
  it("物像和装片移动方向相反，像偏哪里就往哪里移", () => {
    for (const seed of [1, 2, 3, 4]) {
      const [ax, ay] = specimenStart(seed), img = imageOffset(seed, [0, 0]);
      expect(img).toEqual([-ax, -ay]);
      expect(isCentered(seed, [img[0] === 0 ? 0 : -ax, -ay])).toBe(true);
    }
    expect(quadrant([-2, -3])).toBe("左上方");
    expect(quadrant([0, 0])).toBe("中央");
  });
  it("盖玻片要斜着缓缓放下", () => {
    expect(bubbles(45, 3)).toBe(0);
    expect(bubbles(5, 3)).toBeGreaterThan(0);
    expect(bubbles(90, 3)).toBeGreaterThan(0);
  });
});
