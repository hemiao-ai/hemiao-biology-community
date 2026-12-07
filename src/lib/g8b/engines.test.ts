import { describe, expect, it } from "vitest";
import { millerYield, mothReplay, mothStart, treePath, fossilOrder, fossilSet, FOSSILS } from "./origin";
import { keyPath, KEY, ANIMAL_TRAITS, swarm, PLANT_MATRIX } from "./diversity";
import { sandRun, sandGoal, SAND_LIMITS, degDist, ANIMAL_SPOTS, nearSpot } from "./conservation";
import { bugPair, bugTrial, chains, WEBS, energyTask, kaibab, kaibabStable } from "./ecology";
import { carbon, germination, hyacinth, HYACINTH_GOAL, HYACINTH_WAYS, room, roomOk, type HyacinthWay } from "./humanenv";

describe("生命的发生和发展", () => {
  it("米勒实验：要有原始大气、放电和加热，混入氧气不行", () => {
    const ok = { gases: ["methane", "ammonia", "hydrogen", "water"] as const, spark: true, heat: true };
    expect(millerYield({ ...ok, gases: [...ok.gases] }, 7)).toBeGreaterThan(0);
    expect(millerYield({ ...ok, gases: [...ok.gases, "oxygen"] }, 7)).toBe(0);
    expect(millerYield({ ...ok, gases: [...ok.gases], spark: false }, 7)).toBe(0);
  });
  it("化石越古老越简单", () => { const o = fossilOrder(fossilSet(3)); expect(o.map(f => FOSSILS[f][1])).toEqual([...o.map(f => FOSSILS[f][1])].sort((a, b) => a - b)); });
  it("桦尺蛾：污染让深色比例上升，治理后下降", () => {
    const r = mothReplay(1, [{ pollution: 1, gens: 10 }, { pollution: 1, gens: 10 }, { pollution: 0, gens: 10 }, { pollution: 0, gens: 10 }]);
    expect(r.high && r.back).toBe(true);
    expect(mothReplay(1, [{ pollution: 0, gens: 10 }]).high).toBe(false);
    expect(mothStart(5)).toBeLessThan(0.1);
  });
  it("生命之树路线从原始生命开始", () => { expect(treePath("bird")).toEqual(["life", "protozoa", "invert", "fish", "amphibian", "reptile", "bird"]); expect(treePath("angio")[1]).toBe("algae"); });
});
describe("生物的多样性", () => {
  it("检索表每种动物都能走到", () => { for (const a of Object.keys(ANIMAL_TRAITS) as (keyof typeof ANIMAL_TRAITS)[]) { let n = "k1"; for (const y of keyPath(a)) n = y ? KEY[n].yes : KEY[n].no; expect(n).toBe(a); } });
  it("草履虫逃避盐、趋向肉汁", () => {
    const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
    expect(mean(swarm(1, "salt", 10))).toBeLessThan(mean(swarm(1, null, 10)));
    expect(mean(swarm(1, "broth", 10))).toBeGreaterThan(mean(swarm(1, null, 10)));
  });
  it("被子植物具有全部特征", () => { expect(PLANT_MATRIX.angio).toHaveLength(5); expect(PLANT_MATRIX.algae).toHaveLength(0); });
});
describe("动植物资源保护", () => {
  it("每个目标都能在年限内治理达标，造林过快反而变差", () => {
    for (const s of [0, 1, 2]) expect(sandRun(6, SAND_LIMITS.years[1]).at(-1)!).toBeLessThanOrEqual(sandGoal(s));
    expect(sandRun(12, 20).at(-1)!).toBeGreaterThan(sandRun(8, 20).at(-1)!);
  });
  it("示意点判定", () => { const at = ANIMAL_SPOTS.panda.at; expect(nearSpot([at[0] + 1, at[1] + 1], at)).toBe(true); expect(nearSpot([120, 40], at)).toBe(false); expect(degDist([0, 0], [0, 1])).toBeCloseTo(1); });
});
describe("生态系统", () => {
  it("鼠妇偏好阴暗潮湿", () => {
    expect(bugPair("light", "darkWet", "lightWet")).toBe(true);
    expect(bugPair("light", "darkWet", "lightDry")).toBe(false);
    const sum = Array.from({ length: 10 }, (_, t) => bugTrial(3, t, "darkWet", "lightWet")[0]).reduce((a, b) => a + b, 0);
    expect(sum).toBeGreaterThan(60);
  });
  it("食物链条数与能量", () => { expect(chains(WEBS[0])).toBe(4); expect(chains(WEBS[1])).toBe(3); const e = energyTask(5); expect(e.answer).toBe(Math.round(e.base * (e.most ? 0.2 : 0.1) ** (e.level - 1))); });
  it("凯巴森林：没有狼也不狩猎会大起大落，合理方案能稳定", () => {
    const d = kaibab({ wolves: false, hunt: 0 }).deer; expect(Math.max(...d)).toBeGreaterThan(30);
    expect(kaibabStable({ wolves: false, hunt: 0 })).toBe(false);
    expect(kaibabStable({ wolves: true, hunt: 0 })).toBe(true);
    expect(kaibabStable({ wolves: false, hunt: 20 })).toBe(true);
  });
});
describe("人与环境", () => {
  it("净化器不能降低二氧化碳，开窗才行", () => {
    expect(room(0, { window: 0, purifier: true, plants: 5 }).co2.at(-1)!).toBeGreaterThan(1000);
    expect(roomOk(0, { window: 0, purifier: true, plants: 5 })).toBe(false);
    for (const s of [0, 1, 2]) expect(roomOk(s, { window: 40, purifier: false, plants: 0 })).toBe(true);
  });
  it("酸性越强萌发率越低", () => { expect(germination(7)).toBeGreaterThan(germination(4)); expect(germination(4)).toBeGreaterThan(germination(2)); });
  it("水葫芦：单项措施不够，两项能达标", () => {
    const ways = Object.keys(HYACINTH_WAYS) as HyacinthWay[];
    for (const s of [0, 1, 2]) {
      expect(ways.every(w => hyacinth(s, [w]).at(-1)! > HYACINTH_GOAL)).toBe(true);
      expect(ways.some((a, i) => ways.slice(i + 1).some(b => hyacinth(s, [a, b]).at(-1)! <= HYACINTH_GOAL))).toBe(true);
    }
  });
  it("碳足迹", () => { expect(carbon({ transport: "bike", diet: "veg", ac: 2, shower: 10 })).toBe(4.4); });
});
