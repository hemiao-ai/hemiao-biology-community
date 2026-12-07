import { describe, expect, it } from "vitest";
import { answers } from "../../spec";
import {
  APP_ITEMS, BREWS, brewOf, btRate, btSurvivors, CLAIMS, CLONE_ITEMS, CLONE_REASON_ANSWER, cloneLike, CULTURE_ANSWER, cutTask, ENG_ITEMS, faultOf, FAULTS, fateTarget,
  GE_ORDER, hybridOf, INDUSTRY_ORDER, insertSite, IVF_ORDER, MAB_ORDER, matchAnswer, nitriteCurve, nitritePeak, overhang, patternOf, PCR_ORDER, pcrTask, PE_ORDER, peLength,
  plateTask, PRODUCTS, RATIOS, ratioFate, RE_ENZYMES, RISKS, SELECT_ANSWER, selectTarget, sheepRoles, splitEmbryos, STERILE_ITEMS, TISSUE_ORDER, TOOL_ITEMS, TRANSFER_ROLES, vectorEnzyme, WEAPON_ORDER,
  WEAPON_TRAIT_ANSWER, wineCurve, wineSwitch,
} from "./data";
import { HE3_LESSONS, type He3Type } from "./specs";

/** 每个知识点按种子给出的正确操作记录 */
const RIGHT: Record<He3Type, (seed: number) => Record<string, unknown>> = {
  e3ferment: s => { const b = BREWS[brewOf(s)]; return { microbe: b.microbe, temp: b.temp, o2: b.o2, day: wineSwitch(s), reagent: "dichromate", peak: nitritePeak(s), eat: "low" }; },
  e3microbe: s => { const p = plateTask(s); return { sterile: answers(STERILE_ITEMS), dilution: p.k, mean: p.mean, total: p.total, medium: SELECT_ANSWER[selectTarget(s)][0], indicator: SELECT_ANSWER[selectTarget(s)][1] }; },
  e3industry: s => ({ steps: INDUSTRY_ORDER, fix: FAULTS[faultOf(s)].fix, products: answers(PRODUCTS) }),
  e3plant: s => ({ steps: TISSUE_ORDER, ratio: RATIOS.find(r => ratioFate(r) === fateTarget(s)), enzyme: "cellpect", chrom: hybridOf(s).na + hybridOf(s).nb }),
  e3animal: s => ({ conds: [...CULTURE_ANSWER], steps: MAB_ORDER, first: "hybrid", like: cloneLike(s), stage: "mii" }),
  e3embryo: s => ({ steps: IVF_ORDER, split: "icm", offspring: splitEmbryos(s) * 2, roles: answers(TRANSFER_ROLES) }),
  e3tools: s => ({ cut: cutTask(s).cut, match: [...matchAnswer(vectorEnzyme(s))], tools: answers(TOOL_ITEMS) }),
  e3steps: s => ({ steps: GE_ORDER, cycle: PCR_ORDER, total: pcrTask(s).total, primers: pcrTask(s).primers, pattern: patternOf(insertSite(s)) }),
  e3gmapp: s => ({ apps: answers(APP_ITEMS), promoter: "milk", cell: "zygote", rate: btRate(s), refuge: "refuge" }),
  e3protein: s => ({ steps: PE_ORDER, target: "gene", bases: peLength(s) * 6, kinds: answers(ENG_ITEMS) }),
  e3safety: () => ({ claims: answers(CLAIMS), risks: answers(RISKS), attitude: "balance" }),
  e3clone: () => ({ kinds: answers(CLONE_ITEMS), reasons: [...CLONE_REASON_ANSWER], stance: "four" }),
  e3weapon: () => ({ traits: [...WEAPON_TRAIT_ANSWER], history: WEAPON_ORDER, stance: "never" }),
};
const SEEDS = [1, 2, 3, 7, 42, 1234, 98765, 20261207];

describe("选择性必修 3 知识点规格", () => {
  it("13 个知识点，每个 3 个任务、5 个结论空、3 道巩固题且答案在选项里", () => {
    expect(Object.keys(HE3_LESSONS)).toHaveLength(13);
    for (const spec of Object.values(HE3_LESSONS)) {
      expect(spec.tasks).toBe(3);
      expect(spec.conclusion).toHaveLength(5);
      expect(spec.quiz).toHaveLength(3);
      for (const q of spec.quiz) expect(q.options).toContain(q.answer);
    }
  });
  it("按种子的正确操作都能通过验算，空记录不能通过", () => {
    for (const [type, spec] of Object.entries(HE3_LESSONS) as [He3Type, (typeof HE3_LESSONS)[He3Type]][]) {
      for (const seed of SEEDS) expect(spec.check(seed, RIGHT[type](seed)), `${type} @${seed}`).toBeNull();
      expect(spec.check(1, {}), type).not.toBeNull();
    }
  });
  it("种子规则产生的数值合理", () => {
    for (const seed of SEEDS) {
      const p = plateTask(seed);
      expect(Number.isInteger(p.mean)).toBe(true);
      for (const c of p.counts) { expect(c).toBeGreaterThanOrEqual(30); expect(c).toBeLessThanOrEqual(300); }
      for (const c of p.rows[0].counts) expect(c).toBeGreaterThan(300);
      for (const c of p.rows[2].counts) expect(c).toBeLessThan(30);
      expect(p.total).toBe(p.mean * 10 ** (p.k + 1));
      const t = cutTask(seed), site = RE_ENZYMES[t.enzyme].site;
      expect(t.seq).toHaveLength(18);
      expect(t.seq.indexOf(site)).toBe(t.start);
      expect(t.seq.indexOf(site, t.start + 1)).toBe(-1);
      const pcr = pcrTask(seed);
      expect(pcr.total).toBe(pcr.m * 2 ** pcr.n);
      expect(pcr.primers).toBe(2 * pcr.total - 2 * pcr.m);
      expect(Number.isInteger(btRate(seed))).toBe(true);
      expect(btSurvivors(seed)).toBeLessThan(200);
      const roles = Object.values(sheepRoles(seed));
      expect(new Set(roles).size).toBe(3);
      const w = wineCurve(seed);
      expect(w.alcohol[wineSwitch(seed)][1]).toBe(0);
      expect(w.alcohol[wineSwitch(seed) + 1][1]).toBeGreaterThan(0);
      expect(w.o2[wineSwitch(seed)][1]).toBe(0);
      const n = nitriteCurve(seed), peak = nitritePeak(seed);
      for (const [d, v] of n) if (d !== peak) expect(v).toBeLessThan(n[peak][1]);
    }
    expect(overhang("bamhi")).toBe(overhang("bglii"));
    expect(overhang("smai")).toBe("");
    expect(matchAnswer("bamhi")).toEqual(["bamhi", "bglii"]);
    expect(ratioFate(5)).toBe("root");
    expect(ratioFate(0.2)).toBe("shoot");
    expect(ratioFate(1)).toBe("callus");
  });
});
