import { describe, expect, it } from "vitest";
import { ANIMAL_PARTS, hitNucleus, makeField, ownerAnswer, rightLiquid, STRUCTURES, visibleCells } from "./cells";

describe("细胞", () => {
  it("动物细胞没有细胞壁、叶绿体和液泡", () => {
    expect(ANIMAL_PARTS).not.toContain("wall");
    expect(ANIMAL_PARTS).not.toContain("chloroplast");
    expect(ANIMAL_PARTS).not.toContain("vacuole");
    expect(ownerAnswer().mitochondrion).toBe("both");
    expect(STRUCTURES.nucleus.owner).toBe("both");
  });
  it("按种子生成的视野可复现，坐标为整数", () => {
    for (const s of ["onion", "cheek"] as const) {
      expect(makeField(s, 42)).toEqual(makeField(s, 42));
      expect(makeField(s, 42)).not.toEqual(makeField(s, 43));
      expect(makeField(s, 9).every(c => c.poly.flat().every(Number.isInteger) && c.nucleus.c.every(Number.isInteger))).toBe(true);
    }
  });
  it("点中细胞核才算数", () => {
    const f = makeField("cheek", 7), n = f[0].nucleus.c;
    expect(hitNucleus(f, n)).toBe(true);
    expect(hitNucleus(f, [n[0] + 40, n[1] + 40])).toBe(false);
    expect(visibleCells(makeField("onion", 1), 160).length).toBeGreaterThan(5);
  });
  it("植物细胞滴清水，口腔上皮滴生理盐水", () => {
    expect(rightLiquid("onion")).toBe("water");
    expect(rightLiquid("cheek")).toBe("saline");
  });
});
