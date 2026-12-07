import { describe, expect, it } from "vitest";
import { answers } from "../../spec";
import {
  ADAPT_ITEMS, AGE_BARS, ageOf, applyOf, APPLY_CASES, chainsOf, climateTask, cycleRoles, effTask, enrichTask, FACTOR_ITEMS, FEEDBACK_ITEMS, FLOW_ANSWER, footprintTask, grazeTask,
  INFO_ITEMS, intakeTask, jTask, kOf, LEVEL_CASES, levelCaseOf, levelsOf, logistic, markTask, needTask, nicheAnswer, predatorLabel, PRIMARY_ORDER, PRINCIPLE_ITEMS,
  PROBLEM_ITEMS, PROTECT_ITEMS, quadratTask, REDUCE_ANSWER, relationOf, ROLE_CASES, ROLE_ITEMS, soilTask, SPACE_ITEMS, stableOf, STABLE_PAIRS, SUCCESSION_ITEMS,
  TANK_ANSWER, TREND_ANSWER, VALUE_ITEMS, webOf, WEBS, yeastCount,
} from "./data";
import { HE2_LESSONS, type He2Type } from "./specs";

/** 每个知识点按种子给出的正确操作记录 */
const RIGHT: Record<He2Type, (seed: number) => Record<string, unknown>> = {
  e2density: s => ({ density: quadratTask(s).density, mark: markTask(s).N, age: ageOf(s) }),
  e2growth: s => ({ nt: jTask(s).nt, half: kOf(s) / 2, yeast: yeastCount(s).per5 }),
  e2factor: s => ({ factors: answers(FACTOR_ITEMS), predator: predatorLabel(s), control: "k" }),
  e2community: s => ({ relation: relationOf(s), space: answers(SPACE_ITEMS), richness: soilTask(s).richness }),
  e2biome: s => ({ adapt: answers(ADAPT_ITEMS), biome: climateTask(s).biome, niche: nicheAnswer(s) }),
  e2succession: () => ({ order: PRIMARY_ORDER, kinds: answers(SUCCESSION_ITEMS), trend: [...TREND_ANSWER] }),
  e2structure: s => { const w = WEBS[webOf(s)]; return { roles: answers(ROLE_ITEMS), chains: chainsOf(w).length, levels: levelsOf(w, w.focus) }; },
  e2energy: s => ({ assim: intakeTask(s).assim, growth: intakeTask(s).growth, eff: effTask(s).eff, need: needTask(s).need }),
  e2cycle: s => ({ roles: cycleRoles(s), chain: enrichTask(s).chain, relation: [...FLOW_ANSWER] }),
  e2signal: s => ({ kinds: answers(INFO_ITEMS), roles: answers(ROLE_CASES), apply: APPLY_CASES[applyOf(s)][1] }),
  e2stable: s => ({ feedback: answers(FEEDBACK_ITEMS), stable: STABLE_PAIRS[stableOf(s)].answer, tank: [...TANK_ANSWER] }),
  e2footprint: s => ({ deficit: footprintTask(s).deficit, problems: answers(PROBLEM_ITEMS), reduce: [...REDUCE_ANSWER] }),
  e2diversity: s => ({ values: answers(VALUE_ITEMS), protect: answers(PROTECT_ITEMS), level: LEVEL_CASES[levelCaseOf(s)][1] }),
  e2project: s => ({ principles: answers(PRINCIPLE_ITEMS), sheep: grazeTask(s).sheep, feature: "sustain" }),
};
const SEEDS = [1, 2, 3, 7, 42, 1234, 98765, 20261207];

describe("选择性必修 2 知识点规格", () => {
  it("14 个知识点，每个 3 个任务、5 个结论空、3 道巩固题且答案在选项里", () => {
    expect(Object.keys(HE2_LESSONS)).toHaveLength(14);
    for (const spec of Object.values(HE2_LESSONS)) {
      expect(spec.tasks).toBe(3);
      expect(spec.conclusion).toHaveLength(5);
      expect(spec.quiz).toHaveLength(3);
      for (const q of spec.quiz) expect(q.options).toContain(q.answer);
    }
  });
  it("按种子的正确操作都能通过验算，空记录不能通过", () => {
    for (const [type, spec] of Object.entries(HE2_LESSONS) as [He2Type, (typeof HE2_LESSONS)[He2Type]][]) {
      for (const seed of SEEDS) expect(spec.check(seed, RIGHT[type](seed)), `${type} @${seed}`).toBeNull();
      expect(spec.check(1, {}), type).not.toBeNull();
    }
  });
  it("种子规则产生的数值合理", () => {
    for (const seed of SEEDS) {
      const q = quadratTask(seed);
      expect(q.counts.reduce((a, b) => a + b, 0)).toBe(q.density * 5);
      const m = markTask(seed);
      expect(Number.isInteger(m.N)).toBe(true);
      expect(m.N).toBeGreaterThanOrEqual(m.M);
      expect(Number.isInteger(jTask(seed).nt)).toBe(true);
      expect(Number.isInteger(yeastCount(seed).per5)).toBe(true);
      const soil = soilTask(seed);
      expect(soil.richness).toBe(soil.rows[0].filter((_, k) => soil.rows.some(r => r[k] > 0)).length);
      const t = intakeTask(seed);
      expect(t.growth).toBeGreaterThan(0);
      expect(t.intake).toBe(t.assim + t.feces);
      const e = effTask(seed);
      expect(Number.isInteger(e.to)).toBe(true);
      expect(e.to * 100).toBe(e.from * e.eff);
      expect(footprintTask(seed).deficit).toBeGreaterThan(0);
      expect(new Set(Object.values(cycleRoles(seed))).size).toBe(4);
      const en = enrichTask(seed);
      expect(en.conc[en.chain[0]]).toBeLessThan(en.conc[en.chain[3]]);
      const g = grazeTask(seed);
      expect(g.grass / 2 / g.eat).toBe(g.sheep);
    }
    expect(chainsOf(WEBS[0])).toHaveLength(6);
    expect(levelsOf(WEBS[0], "hawk")).toEqual(["l3", "l4"]);
    expect(levelsOf(WEBS[1], "snake")).toEqual(["l3", "l4", "l5"]);
    for (const k of [400, 1000]) { const c = logistic(k, 0.6); expect(c[c.length - 1][1]).toBeLessThanOrEqual(k); expect(c[c.length - 1][1]).toBeGreaterThan(k * 0.9); }
    expect(AGE_BARS.grow[0]).toBeGreaterThan(AGE_BARS.grow[2]);
    expect(AGE_BARS.decline[0]).toBeLessThan(AGE_BARS.decline[2]);
    expect(needTask(1).need % needTask(1).x).toBe(0);
  });
});
