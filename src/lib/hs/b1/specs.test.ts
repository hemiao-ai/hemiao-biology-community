import { describe, expect, it } from "vitest";
import { answers } from "../../spec";
import {
  aminoAnswer, ATP_ITEMS, CELL_THEORY_ORDER, countTask, curveKind, DEATH_ITEMS, detect, DIFFUSION_ITEMS, ELEMENTS, ENERGY, ENZYMES, enzymeOf, fatGrams, GENES, graftTask,
  HIGH_POWER_ORDER, imageAt, ION_SYMPTOMS, levelOrganism, lightTask, LIPIDS, MEMBRANE_ORDER, MICROBES, NA_ITEMS, NA_ORGANISMS, naOrganism, NUCLEUS_JOBS, ORGANELLE_JOBS,
  ORGANISMS, osmoTask, peptideTask, PHASE_ORDER, PHOSPHATE, phosphateOf, PIGMENT_ORDER, redCellArea, RESP_ANSWER, respTarget, rightReagent, ROOT_TIP_ORDER, sampleOf,
  SECRETION_ORDER, SHARED_ANSWER, STAGE_ITEMS, SUGARS, suddenAnswer, suddenOf, TOTIPOTENCY_ANSWER, TRANSPORT_ITEMS, AGING_ANSWER, WATER_ITEMS, yeastTask,
} from "./data";
import { HB1_LESSONS, type Hb1Type } from "./specs";

/** 每个知识点按种子给出的正确操作记录 */
const RIGHT: Record<Hb1Type, (seed: number) => Record<string, unknown>> = {
  h1cell: s => ({ theory: CELL_THEORY_ORDER, levels: [...ORGANISMS[levelOrganism(s)].levels], virus: "host" }),
  h1diverse: s => ({ steps: HIGH_POWER_ORDER, move: imageAt(s), kinds: answers(MICROBES), shared: [...SHARED_ANSWER] }),
  h1elements: s => ({ elements: answers(ELEMENTS), reagent: rightReagent(sampleOf(s)), heat: true, most: "protein" }),
  h1water: () => ({ water: answers(WATER_ITEMS), winter: "down", ions: answers(ION_SYMPTOMS) }),
  h1sugar: s => ({ sugars: answers(SUGARS), energy: fatGrams(s) * ENERGY.fat, lipids: answers(LIPIDS) }),
  h1protein: s => ({ amino: aminoAnswer(s), bonds: peptideTask(s).bonds, mass: peptideTask(s).mass, denature: "shape" }),
  h1nucleic: s => ({ na: answers(NA_ITEMS), bases: NA_ORGANISMS[naOrganism(s)].bases, nucleotides: NA_ORGANISMS[naOrganism(s)].nucleotides, info: "order" }),
  h1membrane: s => ({ history: MEMBRANE_ORDER, area: redCellArea(s), fusion: "flow" }),
  h1organelle: () => ({ jobs: answers(ORGANELLE_JOBS), path: SECRETION_ORDER, nomem: ["ribo", "centro"] }),
  h1nucleus: s => ({ cap: graftTask(s).root, parts: answers(NUCLEUS_JOBS), center: "control" }),
  h1passive: s => ({ level: osmoTask(s).answer, plasmolysis: ["sucrose", "water"], diffusion: answers(DIFFUSION_ITEMS) }),
  h1active: s => ({ curve: curveKind(s), transport: answers(TRANSPORT_ITEMS), inhibitor: "active" }),
  h1enzyme: s => ({ best: "liver", optimum: ENZYMES[enzymeOf(s)].optimum, reagent: "fehling" }),
  h1atp: s => ({ bond: "far", atp: answers(ATP_ITEMS), bonds: PHOSPHATE[phosphateOf(s)].bonds }),
  h1resp: s => ({ reagent: RESP_ANSWER[respTarget(s)][0], color: RESP_ANSWER[respTarget(s)][1], stages: answers(STAGE_ITEMS), times: yeastTask(s).times }),
  h1photo: s => ({ pigments: PIGMENT_ORDER, comp: lightTask(s).comp, c3: suddenAnswer(suddenOf(s)) }),
  h1mitosis: s => ({ phases: PHASE_ORDER, roottip: ROOT_TIP_ORDER, chrom: countTask(s).chrom, dna: countTask(s).dna }),
  h1differ: () => ({ essence: "express", genes: answers(GENES), totipotent: [...TOTIPOTENCY_ANSWER] }),
  h1aging: () => ({ aging: [...AGING_ANSWER], death: answers(DEATH_ITEMS), theory: "telomere" }),
};
const SEEDS = [1, 2, 3, 7, 42, 1234, 98765, 20261207];

describe("必修 1 知识点规格", () => {
  it("19 个知识点，每个 3 个任务、5 个结论空、3 道巩固题且答案在选项里", () => {
    expect(Object.keys(HB1_LESSONS)).toHaveLength(19);
    for (const spec of Object.values(HB1_LESSONS)) {
      expect(spec.tasks).toBe(3);
      expect(spec.conclusion).toHaveLength(5);
      expect(spec.quiz).toHaveLength(3);
      for (const q of spec.quiz) expect(q.options).toContain(q.answer);
    }
  });
  it("按种子的正确操作都能通过验算，空记录不能通过", () => {
    for (const [type, spec] of Object.entries(HB1_LESSONS) as [Hb1Type, (typeof HB1_LESSONS)[Hb1Type]][]) {
      for (const seed of SEEDS) expect(spec.check(seed, RIGHT[type](seed)), `${type} @${seed}`).toBeNull();
      expect(spec.check(1, {}), type).not.toBeNull();
    }
  });
  it("种子规则产生的数值合理", () => {
    for (const seed of SEEDS) {
      expect(Number.isInteger(yeastTask(seed).times)).toBe(true);
      const l = lightTask(seed);
      expect(l.rate(l.comp)).toBe(0);
      expect(l.rate(0)).toBeLessThan(0);
      const o = osmoTask(seed);
      expect(o.inside).not.toBe(o.outside);
      expect(detect(sampleOf(seed), rightReagent(sampleOf(seed)), true).ok).toBe(true);
    }
    expect(detect("apple", "fehling", false).ok).toBe(false);
    expect(countTask(1).dna).toBe(countTask(1).n2 * 2);
  });
});
