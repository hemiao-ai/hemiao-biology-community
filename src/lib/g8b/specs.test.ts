import { describe, expect, it } from "vitest";
import { LESSONS } from "../lessons";
import { verifyLesson } from "../verify";
import { answers } from "../spec";
import type { G8bType } from "./specs";
import { APE_HUMAN, FLASKS, flaskSet, fossilOrder, fossilSet, HUMAN_STEPS, homininTarget, ORIGIN_STAGES, treePath, treeTarget } from "./origin";
import { animalSet, ANIMALS, birdTargets, FINS, keyPath, keyTarget, paraTargets, PLANT_MATRIX, plantSet, PLANTS, PROTISTS, RANKS, relationQ, STIMULI, stimulus } from "./diversity";
import { animalTargets, ANIMAL_SPOTS, DIVERSITY_ITEMS, plantTargets, PLANT_SPOTS, PROJECT_ITEMS, PROJECTS, projectTargets, PROTECT_ITEMS, VEGETATION } from "./conservation";
import { ADAPT_ITEMS, biomagChain, bugVar, chains, edgeKey, energyTask, FACTOR_ITEMS, POND, web } from "./ecology";
import { HABIT_ITEMS, IMPACT_ITEMS, TRASH, trashSet } from "./humanenv";

const wrap = (type: G8bType, data: Record<string, unknown>, extra = {}) => ({ done: LESSONS[type].tasks, data, conclusion: LESSONS[type].conclusion, quiz: LESSONS[type].quiz.map(q => q.answer), mistakes: 0, ...extra });
const self = (keys: string[]) => Object.fromEntries(keys.map(k => [k, k]));
const at = <T extends Record<string, { at: readonly [number, number] }>>(t: T, keys: (keyof T)[]) => Object.fromEntries(keys.map(k => [k, [...t[k].at]]));
const MOTH = [{ pollution: 1, gens: 10 }, { pollution: 1, gens: 10 }, { pollution: 0, gens: 10 }, { pollution: 0, gens: 10 }];

function good(type: G8bType, seed: number): Record<string, unknown> {
  switch (type) {
    case "origin": return { miller: { gases: ["methane", "ammonia", "hydrogen", "water"], spark: true, heat: true }, flasks: Object.fromEntries(flaskSet(seed).map(f => [f, FLASKS[f][1]])), stages: [...ORIGIN_STAGES] };
    case "evolution": return { strata: fossilOrder(fossilSet(seed)), moth: MOTH, path: treePath(treeTarget(seed)) };
    case "humanorigin": return { steps: [...HUMAN_STEPS], traits: answers(APE_HUMAN), hominin: homininTarget(seed) };
    case "classify": return { ranks: [...RANKS], key: keyPath(keyTarget(seed)), relation: relationQ(seed).answer };
    case "protists": return { para: self(paraTargets(seed)), taxis: STIMULI[stimulus(seed)][1], kinds: answers(PROTISTS) };
    case "plants": return { groups: Object.fromEntries(plantSet(seed).map(p => [p, PLANTS[p][1]])), matrix: PLANT_MATRIX, moss: "thin" };
    case "animals": return { groups: Object.fromEntries(animalSet(seed).map(a => [a, ANIMALS[a][1]])), fins: answers(FINS), bird: self(birdTargets(seed)) };
    case "fauna": return { spots: at(ANIMAL_SPOTS, animalTargets(seed)), ways: answers(PROTECT_ITEMS), levels: answers(DIVERSITY_ITEMS) };
    case "flora": return { spots: at(PLANT_SPOTS, plantTargets(seed)), veg: self(Object.keys(VEGETATION)), seedbank: "exSitu" };
    case "greening": return { projects: at(PROJECTS, projectTargets(seed)), sand: { rate: 6, years: 30 }, uses: answers(PROJECT_ITEMS) };
    case "environment": return { pair: bugVar(seed) === "light" ? ["darkWet", "lightWet"] : ["darkWet", "darkDry"], trials: 3, factors: answers(FACTOR_ITEMS), adapt: answers(ADAPT_ITEMS) };
    case "ecocomp": return { pond: answers(POND), litter: "pile", system: "all" };
    case "foodweb": return { edges: web(seed).map(edgeKey), chains: chains(web(seed)), energy: energyTask(seed).answer, top: biomagChain(seed).at(-1) };
    case "stability": return { removed: true, plan: { wolves: true, hunt: 0 }, compare: "forest" };
    case "habitat": return { room: { window: 40, purifier: false, plants: 1 }, habits: answers(HABIT_ITEMS), noise: "hearing" };
    case "impact": return { acid: [7, 5, 3], acidConclusion: "inhibit", plan: ["sewage", "enemy"], impact: answers(IMPACT_ITEMS) };
    case "biosphere": return { carbon: { transport: "bike", diet: "veg", ac: 2, shower: 10 }, trash: Object.fromEntries(trashSet(seed).map(t => [t, TRASH[t][1]])), biosphere: "largest" };
  }
}
const BAD: Record<G8bType, [(d: Record<string, unknown>) => Record<string, unknown>, string]> = {
  origin: [d => ({ ...d, miller: { gases: ["methane", "ammonia", "water", "oxygen"], spark: true, heat: true } }), "米勒"],
  evolution: [d => ({ ...d, moth: [{ pollution: 1, gens: 10 }, { pollution: 1, gens: 10 }] }), "两个阶段"],
  humanorigin: [d => ({ ...d, steps: [...HUMAN_STEPS].reverse() }), "过程"],
  classify: [d => ({ ...d, key: [] }), "检索表"],
  protists: [d => ({ ...d, taxis: d.taxis === "away" ? "toward" : "away" }), "刺激"],
  plants: [d => ({ ...d, matrix: { ...PLANT_MATRIX, moss: ["root"] } }), "结构特征"],
  animals: [d => ({ ...d, fins: { tail: "balance" } }), "鱼鳍"],
  fauna: [d => ({ ...d, spots: {} }), "分布位置"],
  flora: [d => ({ ...d, seedbank: "inSitu" }), "种质资源库"],
  greening: [d => ({ ...d, sand: { rate: 1, years: 5 } }), "沙地"],
  environment: [d => ({ ...d, pair: ["darkWet", "lightDry"] }), "对照"],
  ecocomp: [d => ({ ...d, pond: { ...(d.pond as object), bacteria: "consumer" } }), "组成"],
  foodweb: [d => ({ ...d, chains: 99 }), "食物链"],
  stability: [d => ({ ...d, plan: { wolves: false, hunt: 0 } }), "鹿群"],
  habitat: [d => ({ ...d, room: { window: 0, purifier: true, plants: 5 } }), "空气"],
  impact: [d => ({ ...d, plan: ["dredge"] }), "水葫芦"],
  biosphere: [d => ({ ...d, carbon: { transport: "car", diet: "meat", ac: 10, shower: 30 } }), "碳排放"],
};
describe("八下验算", () => {
  for (const type of Object.keys(BAD) as G8bType[]) it(type, () => {
    for (const seed of [0, 1, 2, 7, 46, 12345]) {
      const d = good(type, seed);
      expect(verifyLesson(type, seed, wrap(type, d)).stars).toBe(3);
      expect(() => verifyLesson(type, seed, wrap(type, BAD[type][0](d)))).toThrow(BAD[type][1]);
      expect(() => verifyLesson(type, seed, wrap(type, d, { quiz: [] }))).toThrow("巩固题");
    }
  });
});
