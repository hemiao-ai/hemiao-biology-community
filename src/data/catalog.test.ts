import { describe, expect, it } from "vitest";
import { BOOKS, findPoint, pointNo } from "./catalog";
import { LESSON_PLANS } from "./lessons";

describe("生物教材目录", () => {
  it("初中四册、高中五册，知识点 ID 唯一", () => {
    expect(BOOKS.map(b => b.id)).toEqual(["bsd-g7a", "bsd-g7b", "bsd-g8a", "bsd-g8b", "pep-hs-b1", "pep-hs-b2", "pep-hs-e1", "pep-hs-e2", "pep-hs-e3"]);
    expect(BOOKS.filter(b => b.stage === "高中").every(b => b.edition === "人教版" && b.topic)).toBe(true);
    for (const b of BOOKS) { const ids = b.chapters.flatMap(c => c.points.map(p => p.id)); expect(new Set(ids).size).toBe(ids.length); }
  });
  it("初中章号跨册连续，高中每册从第 1 章起、不含项目课", () => {
    expect(BOOKS.filter(b => b.stage === "初中").flatMap(b => b.chapters.filter(c => c.id !== "a").map(c => c.id))).toEqual(Array.from({ length: 21 }, (_, i) => `c${i + 1}`));
    for (const b of BOOKS.filter(x => x.stage === "高中")) {
      expect(b.chapters.map(c => c.id)).toEqual(b.chapters.map((_, i) => `c${i + 1}`));
      expect(b.chapters.flatMap(c => c.points).every(p => p.kind === "lesson")).toBe(true);
    }
  });
  it("已开放的知识点都在目录里，且标题对得上", () => {
    for (const [key, plan] of Object.entries(LESSON_PLANS)) { const [b, p] = key.split("/"); expect(findPoint(b, p)?.point.title).toBe(plan.title); }
  });
  it("一节拆成多个知识点时保留节标题和编号", () => {
    const f = findPoint("bsd-g7a", "c2s1k2")!;
    expect(f.point).toMatchObject({ title: "动植物细胞的结构", section: "细胞的基本结构和功能" });
    expect(pointNo(f.point)).toBe("2.1②");
    expect(findPoint("bsd-g7a", "c2s2")?.point.title).toBe("细胞是生命活动的单位");
    expect(findPoint("bsd-g7a", "as1")?.point.kind).toBe("project");
  });
});
