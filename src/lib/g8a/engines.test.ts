import { describe, expect, it } from "vitest";
import { bacteriaCount, isControlPair, microbeSet, MICROBES, moldCover, visibleIn, yeastGas, yeastRate } from "./microbes";
import { antibody, BEDS, epidemic, MEASURE_IDS, protectedBy } from "./disease";
import { applyChange, bestChange, cprOk, cprRate, isHealthy, medSet, canSelfUse, PROFILES, risks } from "./health";
import { graftOk, heightSpeed, peakAges, SCION_R, STOCK_R, cuttings, goodCutting } from "./reproduction";
import { drawBirths, inferTask, pedigree, plant, punnett, sickChance } from "./genetics";

describe("微生物", () => {
  it("每种类群各 2 个，病毒只能在电子显微镜下看到", () => {
    for (const s of [1, 2, 3]) { const set = microbeSet(s); expect(set).toHaveLength(6); for (const k of ["bacteria", "fungi", "virus"]) expect(set.filter(m => MICROBES[m].kind === k)).toHaveLength(2); }
    expect(visibleIn("flu", "light")).toBe(false);
    expect(visibleIn("flu", "electron")).toBe(true);
  });
  it("细菌每代翻倍", () => { expect(bacteriaCount(1, 20, 180)).toBe(512); expect(bacteriaCount(2, 30, 59)).toBe(4); });
  it("霉菌在温暖湿润处长得最快，干燥不长", () => {
    expect(moldCover("warmWet", 5)).toBeGreaterThan(moldCover("coldWet", 5));
    expect(moldCover("warmDry", 7)).toBe(0);
    expect(isControlPair("water", "warmWet", "warmDry")).toBe(true);
    expect(isControlPair("water", "warmWet", "coldDry")).toBe(false);
  });
  it("酵母约 30℃ 产气最多，煮过不产气", () => {
    expect(yeastRate(30, true, true)).toBeGreaterThan(yeastRate(10, true, true));
    expect(yeastRate(30, true, true)).toBeGreaterThan(yeastRate(45, true, true));
    expect(yeastGas(30, false, true, 30)).toBe(0);
  });
});
describe("传染病与免疫", () => {
  it("措施越多高峰越低；单项守不住床位，两项可以", () => {
    expect(epidemic(["mask"]).peak).toBeLessThan(epidemic([]).peak);
    const singles = Math.min(...MEASURE_IDS.map(m => epidemic([m]).peak));
    for (const b of BEDS) {
      expect(singles).toBeGreaterThan(b);
      expect(MEASURE_IDS.some((a, i) => MEASURE_IDS.slice(i + 1).some(c => epidemic([a, c]).peak <= b))).toBe(true);
    }
  });
  it("二次免疫更快更多；疫苗至少提前 7 天", () => {
    expect(antibody(35, [0, 30])).toBeGreaterThan(antibody(5 + 14, [5]));
    expect(protectedBy([], 30)).toBe(false);
    expect(protectedBy([28], 30)).toBe(false);
    expect(protectedBy([10], 30)).toBe(true);
    expect(protectedBy([0], 45)).toBe(true);
  });
});
describe("健康", () => {
  it("药品至少一种可自行使用", () => { for (const s of [1, 2, 3, 4]) expect(medSet(s).filter(canSelfUse)).toHaveLength(1); });
  it("按压节律", () => {
    const ok = Array.from({ length: 30 }, (_, i) => 1000 + i * 545);
    expect(cprRate(ok)).toBe(110);
    expect(cprOk(ok)).toBe(true);
    expect(cprOk(Array.from({ length: 30 }, (_, i) => i * 1000))).toBe(false);
    expect(cprOk(ok.slice(0, 20))).toBe(false);
  });
  it("每个起点都有唯一最有效的改变，并且能调到健康", () => {
    for (const p of PROFILES) {
      const best = bestChange(p), heart = risks(applyChange(p, best)).heart;
      for (const c of ["quitSmoke", "lessSalt", "exercise", "noSugar"] as const) if (c !== best) expect(risks(applyChange(p, c)).heart).toBeGreaterThan(heart);
      expect(isHealthy(p)).toBe(false);
    }
    expect(isHealthy({ salt: 5, exercise: 30, smoke: false, sugar: 0, sleep: 8 })).toBe(true);
  });
});
describe("生殖发育", () => {
  it("女孩生长高峰比男孩早", () => { const p = peakAges(5); expect(p.boy - p.girl).toBeGreaterThanOrEqual(1); expect(heightSpeed(p.girl, p.girl, 9)).toBe(9); });
  it("嫁接要让形成层内切", () => { expect(graftOk(0)).toBe(false); expect(graftOk(STOCK_R - SCION_R)).toBe(true); expect(graftOk(SCION_R - STOCK_R)).toBe(true); });
  it("扦插枝条只有一根合格", () => { expect(cuttings(3).filter(goodCutting)).toHaveLength(1); });
});
describe("遗传", () => {
  it("遗传图解", () => { expect(punnett("Aa", "Aa")).toEqual(["AA", "Aa", "Aa", "aa"]); expect(punnett("AA", "aa")).toEqual(["Aa", "Aa", "Aa", "Aa"]); });
  it("种得越多越接近 3:1", () => {
    const big = plant(7, 0, 4000);
    expect(Math.abs(big.tall / 4000 - 0.75)).toBeLessThan(0.03);
    expect(plant(7, 1, 10)).toEqual(plant(7, 1, 10));
  });
  it("推断亲本的数据与比例一致", () => {
    for (let s = 0; s < 12; s++) { const t = inferTask(s), r = t.tall / (t.tall + t.short); expect(t.key === "AA×aa" ? r === 1 : t.key === "Aa×aa" ? Math.abs(r - 0.5) < 0.05 : Math.abs(r - 0.75) < 0.05).toBe(true); }
  });
  it("男女比例接近 1:1；系谱里正好一个患者", () => {
    const b = drawBirths(3, 2000); expect(Math.abs(b.boys / 2000 - 0.5)).toBeLessThan(0.04);
    for (let s = 0; s < 8; s++) expect(pedigree(s).filter(m => m.affected)).toHaveLength(1);
    expect(sickChance(true) / sickChance(false)).toBeCloseTo(6.25);
  });
});
