import { describe, expect, it } from "vitest";
import { LESSONS } from "../lessons";
import { verifyLesson } from "../verify";
import { answers } from "../spec";
import type { G8aType } from "./specs";
import { bacteriaCount, bacteriaTask, FOODS, foodSet, JARS, KEEP, keepSet, MICROBES, microbeSet, moldVar, isControlPair, type Jar } from "./microbes";
import { antigenShape, arriveDay, DEFENSES, MEASURE_IDS, MEASURES, scenario } from "./disease";
import { BLEEDS, bleedType, canSelfUse, DISEASES, HEALTH_ITEMS, medSet, bestChange, profile } from "./health";
import { eggTargets, EXCHANGE, FROG_TRAITS, HUMAN_EVENTS, INSECTS, insectPair, PLANT_WAYS, peakAges, scion, cuttings, goodCutting, STOCK_R, SCION_R } from "./reproduction";
import { inferTask, karyoSex, LEVELS, MOUSE_ORDER, BIOTECH, pairSet, pedigree, pedigreeAnswer, punnett, SEX_SQUARE, SPECIES, species, squareCross, TRAIT_PAIRS, VARIATIONS } from "./genetics";

const wrap = (type: G8aType, data: Record<string, unknown>, extra = {}) => ({ done: LESSONS[type].tasks, data, conclusion: LESSONS[type].conclusion, quiz: LESSONS[type].quiz.map(q => q.answer), mistakes: 0, ...extra });
const self = (keys: string[]) => Object.fromEntries(keys.map(k => [k, k]));
const pair = (seed: number) => { const v = moldVar(seed), j = Object.keys(JARS) as Jar[]; for (const a of j) for (const b of j) if (isControlPair(v, a, b)) return [a, b]; return []; };

function good(type: G8aType, seed: number): Record<string, unknown> {
  switch (type) {
    case "microbes": { const t = bacteriaTask(seed); return { kinds: Object.fromEntries(microbeSet(seed).map(m => [m, MICROBES[m].kind])), count: bacteriaCount(t.n0, t.gen, t.hours * 60), pair: pair(seed) }; }
    case "ferment": return { optimum: 30, match: Object.fromEntries(foodSet(seed).map(f => [f, FOODS[f][1]])), keep: Object.fromEntries(keepSet(seed).map(k => [k, KEEP[k][1]])) };
    case "epidemic": return { roles: answers(scenario(seed).items), cats: Object.fromEntries(MEASURE_IDS.map(m => [m, MEASURES[m].cat])), plan: ["isolate", "vaccine"] };
    case "immunity": return { lines: answers(DEFENSES), antibody: antigenShape(seed), vaccines: [arriveDay(seed) - 20] };
    case "firstaid": return { health: answers(HEALTH_ITEMS), meds: medSet(seed).filter(canSelfUse).map(c => c.id), press: BLEEDS[bleedType(seed)].press, cpr: Array.from({ length: 30 }, (_, i) => i * 540) };
    case "lifestyle": return { diseases: self(Object.keys(DISEASES)), change: bestChange(profile(seed)), habits: { salt: 5, exercise: 40, smoke: false, sugar: 0, sleep: 8 } };
    case "human": return { place: answers(HUMAN_EVENTS), flow: answers(EXCHANGE), peaks: peakAges(seed) };
    case "metamorph": { const p = insectPair(seed); return { cycles: Object.fromEntries(p.map(i => [i, INSECTS[i].stages])), types: Object.fromEntries(p.map(i => [i, INSECTS[i].complete ? "complete" : "incomplete"])), frog: answers(FROG_TRAITS), egg: self(eggTargets(seed)) }; }
    case "plantrep": return { ways: answers(PLANT_WAYS), graft: STOCK_R - SCION_R, fruit: scion(seed), cutting: cuttings(seed).findIndex(goodCutting) };
    case "variation": return { pairs: pairSet(seed).filter(p => TRAIT_PAIRS[p][1]), vars: Object.fromEntries(Object.entries(VARIATIONS).map(([k, v]) => [k, v[1] ? "heritable" : "not"])), env: "both" };
    case "dna": { const n = SPECIES[species(seed)][1]; return { levels: [...LEVELS], counts: { body: n, gamete: n / 2, zygote: n }, parts: { dna: "dna", protein: "protein", gene: "gene" } }; }
    case "mendel": return { square: punnett(...squareCross(seed)), runs: [10, 100, 1000], ratio: "3:1", parents: inferTask(seed).key };
    case "sex": return { karyo: karyoSex(seed), square: [...SEX_SQUARE], draws: 120, ratio: "1:1" };
    case "transgenic": return { order: MOUSE_ORDER, target: "zygote", control: "sibling", biotech: answers(BIOTECH) };
    case "pedigree": return { marks: Object.fromEntries(pedigree(seed).map(m => [m.id, pedigreeAnswer(m)])), prob: "1/4", cousin: "higher" };
  }
}
/** 每节一个典型错误，以及期望的报错关键词 */
const BAD: Record<G8aType, [(d: Record<string, unknown>) => Record<string, unknown>, string]> = {
  microbes: [d => ({ ...d, count: (d.count as number) + 1 }), "细菌"],
  ferment: [d => ({ ...d, optimum: 60 }), "温度"],
  epidemic: [d => ({ ...d, plan: ["exercise", "disinfect"] }), "床位"],
  immunity: [d => ({ ...d, vaccines: [1000] }), "接种"],
  firstaid: [d => ({ ...d, cpr: Array.from({ length: 30 }, (_, i) => i * 900) }), "按压"],
  lifestyle: [d => ({ ...d, habits: { salt: 12, exercise: 0, smoke: true, sugar: 3, sleep: 5 } }), "风险"],
  human: [d => ({ ...d, place: { ...(d.place as object), fert: "uterus" } }), "部位"],
  metamorph: [d => ({ ...d, egg: {} }), "鸟卵"],
  plantrep: [d => ({ ...d, graft: 0 }), "形成层"],
  variation: [d => ({ ...d, env: "gene" }), "环境"],
  dna: [d => ({ ...d, counts: { body: 1, gamete: 1, zygote: 1 } }), "染色体数目"],
  mendel: [d => ({ ...d, runs: [10] }), "种下"],
  sex: [d => ({ ...d, ratio: "1:2" }), "比例"],
  transgenic: [d => ({ ...d, target: "body" }), "步骤"],
  pedigree: [d => ({ ...d, prob: "1/2" }), "概率"],
};

describe("八上验算", () => {
  for (const type of Object.keys(BAD) as G8aType[]) it(type, () => {
    for (const seed of [0, 1, 2, 7, 46, 12345]) {
      const d = good(type, seed);
      expect(verifyLesson(type, seed, wrap(type, d)).stars).toBe(3);
      expect(() => verifyLesson(type, seed, wrap(type, BAD[type][0](d)))).toThrow(BAD[type][1]);
      expect(() => verifyLesson(type, seed, wrap(type, d, { conclusion: [] }))).toThrow("结论");
    }
  });
});
