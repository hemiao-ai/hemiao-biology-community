import { describe, expect, it } from "vitest";
import { answers } from "../../spec";
import {
  abaMark, abnormalOf, ALLERGY_ORDER, apAt, apTask, ARC_DAMAGE, ARC_ORDER, auxinEffect, auxinPair, AUXIN_SETUPS, AUTO_ITEMS, AXIS_CASES, axisOf, CASCADE_ORDER, cellOf,
  CENTER_ITEMS, COMPARE_ITEMS, CORTEX_ITEMS, damageOf, DISORDER_ITEMS, donorTask, DRUGS, drugOf, ENV_CELLS, ENV_ITEMS, envCell, FACTOR_ITEMS, flowerTask, FUNC_CASES, funcOf,
  GALVO, galvoOf, GLAND_ITEMS, glucoseTask, GRAVITY_CASES, gravityOf, HUMORAL_ORDER, IMMUNE_PARTS, LAB_ITEMS, labReport, LINE_ITEMS, MEMORY_ITEMS, METHOD_ITEMS, neuronMarks,
  NS_PARTS, organTask, PAIR_ITEMS, patientOf, phAfter, PHYTO_ITEMS, REFLEX_ITEMS, REG_ITEMS, rootTask, salineTask, secondTask, SECRETIN_CASES, secretinPair, tcellMark,
  THERMO_ANSWER, thermoEnv, URINE_CASES, urineOf, USE_ITEMS, WATER_CASES, waterMark, waterOf,
} from "./data";
import { HE1_LESSONS, type He1Type } from "./specs";

/** 每个知识点按种子给出的正确操作记录 */
const RIGHT: Record<He1Type, (seed: number) => Record<string, unknown>> = {
  e1env: s => ({ items: answers(ENV_ITEMS), fluids: [...ENV_CELLS[envCell(s)].fluids], salt: salineTask(s).grams }),
  e1homeo: s => ({ water: waterMark(s), abnormal: abnormalOf(s), net: "nhi" }),
  e1nervous: s => ({ parts: answers(NS_PARTS), auto: answers(AUTO_ITEMS), path: neuronMarks(s) }),
  e1reflex: s => ({ arc: ARC_ORDER, damage: ARC_DAMAGE[damageOf(s)][1], kinds: answers(REFLEX_ITEMS) }),
  e1impulse: s => ({ amp: apTask(s).amp, rise: "naIn", deflect: GALVO[galvoOf(s)].times, drug: DRUGS[drugOf(s)][1] }),
  e1grade: s => ({ cortex: answers(CORTEX_ITEMS), urine: URINE_CASES[urineOf(s)][1], centers: answers(CENTER_ITEMS) }),
  e1brain: s => ({ area: patientOf(s), memory: answers(MEMORY_ITEMS), side: "left" }),
  e1hormone: s => ({ secretin: secretinPair(s).map(c => SECRETIN_CASES[c][1]), glands: answers(GLAND_ITEMS), method: answers(METHOD_ITEMS) }),
  e1glucose: s => ({ peak: glucoseTask(s).peak, insulin: glucoseTask(s).insulinMark, axis: [...AXIS_CASES[axisOf(s)][1]], cascade: CASCADE_ORDER }),
  e1thermo: s => ({ resp: [...THERMO_ANSWER[thermoEnv(s)]], water: [...WATER_CASES[waterOf(s)][1]], compare: answers(COMPARE_ITEMS) }),
  e1immune: s => ({ parts: answers(IMMUNE_PARTS), lines: answers(LINE_ITEMS), func: FUNC_CASES[funcOf(s)][1] }),
  e1specific: s => ({ humoral: HUMORAL_ORDER, times: secondTask(s).times, why: "memory", cell: cellOf(s) }),
  e1disorder: s => ({ kinds: answers(DISORDER_ITEMS), tcell: tcellMark(s), target: "th", allergy: ALLERGY_ORDER }),
  e1vaccine: s => ({ uses: answers(USE_ITEMS), donor: donorTask(s).best, vaccine: "memory" }),
  e1auxin: s => ({ bends: auxinPair(s).map(x => AUXIN_SETUPS[x].bend), effect: organTask(s).effect, apical: "high" }),
  e1phyto: s => ({ jobs: answers(PHYTO_ITEMS), aba: abaMark(s), pairs: answers(PAIR_ITEMS) }),
  e1regulator: s => ({ best: rootTask(s).best, next: "narrow", uses: answers(REG_ITEMS), seedless: "same" }),
  e1envplant: s => ({ flower: flowerTask(s).answer, factors: answers(FACTOR_ITEMS), gravity: GRAVITY_CASES[gravityOf(s)][1] }),
};
const SEEDS = [1, 2, 3, 7, 42, 1234, 98765, 20261207];

describe("选择性必修 1 知识点规格", () => {
  it("18 个知识点，每个 3 个任务、5 个结论空、3 道巩固题且答案在选项里", () => {
    expect(Object.keys(HE1_LESSONS)).toHaveLength(18);
    for (const spec of Object.values(HE1_LESSONS)) {
      expect(spec.tasks).toBe(3);
      expect(spec.conclusion).toHaveLength(5);
      expect(spec.quiz).toHaveLength(3);
      for (const q of spec.quiz) expect(q.options).toContain(q.answer);
    }
  });
  it("按种子的正确操作都能通过验算，空记录不能通过", () => {
    for (const [type, spec] of Object.entries(HE1_LESSONS) as [He1Type, (typeof HE1_LESSONS)[He1Type]][]) {
      for (const seed of SEEDS) expect(spec.check(seed, RIGHT[type](seed)), `${type} @${seed}`).toBeNull();
      expect(spec.check(1, {}), type).not.toBeNull();
    }
  });
  it("种子规则产生的数值合理", () => {
    for (const seed of SEEDS) {
      const ap = apTask(seed);
      expect(ap.rest).toBeLessThan(0);
      expect(apAt(15, ap.rest, ap.peak)).toBeGreaterThan(ap.rest);
      expect(apAt(18, ap.rest, ap.peak)).toBe(ap.peak);
      const report = labReport(seed), bad = report.filter(x => x.bad);
      expect(bad.length).toBeGreaterThan(0);
      expect(bad.length).toBeLessThan(report.length);
      for (const x of report) {
        const [, , lo, hi] = LAB_ITEMS[x.id];
        expect(x.value > 0).toBe(true);
        expect(x.value < lo || x.value > hi, `${x.id} @${seed}`).toBe(x.bad);
      }
      const g = glucoseTask(seed);
      expect(g.glu(30)).toBe(g.peak);
      expect(g.insulin(30)).toBeGreaterThan(g.insulin(0));
      expect(g.glucagon(30)).toBeLessThan(g.glucagon(0));
      const sec = secondTask(seed);
      expect(sec.at(sec.day2 + 7)).toBe(sec.p2);
      const d = donorTask(seed);
      expect(d.matches.filter(m => m === Math.max(...d.matches))).toHaveLength(1);
      const o = organTask(seed);
      expect(o.effect).not.toBe("none");
      const f = flowerTask(seed);
      expect(f.answer.length).toBeGreaterThan(0);
      expect(f.answer.includes("flash")).toBe(f.long);
      const r = rootTask(seed);
      expect(Math.max(...r.roots)).toBe(r.roots[[0, 50, 100, 150, 200, 250, 300].indexOf(r.best)]);
      expect(r.lo).toBeLessThan(r.best);
      expect(r.hi).toBeGreaterThan(r.best);
      expect(phAfter("water", "acid", 20)).toBeLessThan(phAfter("buffer", "acid", 20));
    }
    expect(auxinEffect("root", -10)).toBe(100);
    expect(auxinEffect("root", -6)).toBeLessThan(0);
    expect(auxinEffect("stem", -5)).toBeGreaterThan(0);
    expect(salineTask(1).grams * 1000 / salineTask(1).ml).toBe(9);
  });
});
