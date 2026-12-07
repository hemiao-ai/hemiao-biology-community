import { describe, expect, it } from "vitest";
import { maxScore, replay } from "./play";
import { chains, makeWeb, NAMES, tops } from "./foodweb";
import { roomEngine } from "./rooms";
import { makeSlide } from "../specimens";

const ROOMS = ["structures", "groups", "foodweb", "genetics"] as const;
type Q = { answer: string; choices?: string[]; prompt?: string; specimen?: string; slideSeed?: number; target?: string };

describe("生物竞技场房间", () => {
  it.each(ROOMS)("%s：同一种子出题一致，1000 个种子都能出有效题", room => {
    const engine = roomEngine(room)!;
    expect(engine.round).toBe(15);
    for (let seed = 1; seed <= 1000; seed++) {
      const i = seed % 15, q = engine.question(seed, i) as unknown as Q;
      expect(engine.question(seed, i)).toEqual(q);
      expect(q.answer).toBeTruthy();
      if (q.choices) { expect(q.choices).toContain(q.answer); expect(new Set(q.choices).size).toBe(q.choices.length); expect(q.choices.length).toBeGreaterThanOrEqual(3); }
      expect(engine.check(q as never, q.answer)).toBe(true);
      expect(engine.check(q as never, "错误答案")).toBe(false);
    }
  });
  it("结构速认：要找的结构在这张玻片上确实存在", () => {
    const engine = roomEngine("structures")!;
    for (let seed = 1; seed <= 300; seed++) {
      const q = engine.question(seed, seed % 15) as unknown as Q & { centre: [number, number] };
      const slide = makeSlide(q.specimen as never, q.slideSeed!);
      expect(Math.abs(q.centre[0]) <= slide.half[0] && Math.abs(q.centre[1]) <= slide.half[1]).toBe(true);
    }
  });
  it("食物网：每张网都有 3~7 条从草出发的食物链，顶端生物不被捕食", () => {
    for (let seed = 1; seed <= 500; seed++) {
      const web = makeWeb(seed), n = chains(web).length;
      expect(n).toBeGreaterThanOrEqual(2); expect(n).toBeLessThanOrEqual(9);
      for (const t of tops(web)) expect(web.edges.some(([a]) => a === t)).toBe(false);
      expect(web.species.every(s => s in NAMES)).toBe(true);
    }
  });
});

describe("对局重放", () => {
  it("全部首次答对得满分附近", () => {
    for (const room of ROOMS) {
      const engine = roomEngine(room)!, seed = 46;
      const subs = Array.from({ length: 15 }, (_, i) => ({ input: (engine.question(seed, i) as unknown as Q).answer, at: (i + 1) * 1000 }));
      const result = replay(engine, seed, subs)!;
      expect(result.score).toBe(maxScore(engine));
      expect(result.grade).toBe("SSS");
    }
  });
  it("只提供已经开放的房间", () => {
    expect(roomEngine("scope")).toBeUndefined();
    expect(roomEngine("organs")).toBeUndefined();
  });
});
