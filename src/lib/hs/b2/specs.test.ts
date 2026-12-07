import { describe, expect, it } from "vitest";
import { answers } from "../../spec";
import {
  alleleOf, alleleTarget, averyAnswer, averyEnzyme, bandOf, baseTask, chromSetTask, colorTask, complement, COEVO_ANSWER, counselOf, COUNSEL, crossOf, CROSSES, cytcOrder, CYTC,
  dihybridTask, DISEASES, DIVERSITY, DNA_FEATURE_ANSWER, EVIDENCE, FLOWS, flyTask, freqTask, GAMETE_QS, gameteQ, GENE_SCALE_ORDER, geneSize, GRIFFITH, HISTORY_ORDER, hwTask,
  meioCount, MEIOSIS_ORDER, mendelTask, mesGen, methylTask, METHODS, mothTask, mrnaOf, MUT_TRAIT_ANSWER, mutationTask, pedigreeOf, peptideOf, PHAGE_ANSWER, phageLabel,
  phenoOf, POLLINATION_ORDER, punnett, punnettCells, REPL_ANSWER, replTask, SEEDLESS_ORDER, seqKinds, SPECIATION_ORDER, strandOf, STRUCT_VARS, surveyAnswer, surveyOf,
  templateOf, VAR_SOURCES, VIEWS, WAYS,
} from "./data";
import { HB2_LESSONS, type Hb2Type } from "./specs";

/** 每个知识点按种子给出的正确操作记录 */
const RIGHT: Record<Hb2Type, (seed: number) => Record<string, unknown>> = {
  h2mendel1: s => ({ steps: POLLINATION_ORDER, dominant: mendelTask(s).dominant, ratio: CROSSES[crossOf(s)] }),
  h2mendel2: s => ({ cells: punnettCells(phenoOf(s)), count: dihybridTask(s).count, essence: "nonhomo" }),
  h2meiosis: s => ({ phases: MEIOSIS_ORDER, chrom: meioCount(s).chrom, dna: meioCount(s).dna, gametes: GAMETE_QS[gameteQ(s)][1] }),
  h2genechrom: s => ({ methods: answers(METHODS), white: flyTask(s).white, sex: "male", allele: alleleOf(alleleTarget(s)) }),
  h2sexlink: s => ({ mode: pedigreeOf(s), percent: colorTask(s).percent, cross: "barredHen" }),
  h2dnamaterial: s => ({ mice: answers(GRIFFITH), transform: averyAnswer(averyEnzyme(s)), ...PHAGE_ANSWER[phageLabel(s)] }),
  h2dnastruct: s => ({ strand: complement(strandOf(s)), g: baseTask(s).g, hbonds: baseTask(s).hbonds, features: [...DNA_FEATURE_ANSWER] }),
  h2replication: s => ({ band: bandOf(mesGen(s)), total: replTask(s).total, need: replTask(s).need, needs: [...REPL_ANSWER] }),
  h2gene: s => ({ order: GENE_SCALE_ORDER, kinds: seqKinds(s).kinds, why: "rna" }),
  h2express: s => ({ template: templateOf(s), mrna: mrnaOf(s).join(""), peptide: peptideOf(s), bases: geneSize(s).bases }),
  h2trait: s => ({ flows: answers(FLOWS), ways: answers(WAYS), yellow: methylTask(s).yellow, epi: "epi" }),
  h2mutation: s => ({ kind: mutationTask(s).kind, effect: mutationTask(s).effect, sources: answers(VAR_SOURCES), traits: [...MUT_TRAIT_ANSWER] }),
  h2chromvar: s => ({ types: answers(STRUCT_VARS), sets: chromSetTask(s).sets, per: chromSetTask(s).per, ploidy: chromSetTask(s).ploidy, steps: SEEDLESS_ORDER }),
  h2disease: s => ({ kinds: answers(DISEASES), percent: COUNSEL[counselOf(s)][1], where: surveyAnswer(surveyOf(s)) }),
  h2ancestor: s => ({ evidence: answers(EVIDENCE), order: cytcOrder(s), direct: "fossil" }),
  h2selection: s => ({ views: answers(VIEWS), dark: mothTask(s).percent, why: "select" }),
  h2genefreq: s => ({ pa: freqTask(s).pa, homo: hwTask(s).homo, het: hwTask(s).het, steps: SPECIATION_ORDER }),
  h2coevo: () => ({ cases: [...COEVO_ANSWER], levels: answers(DIVERSITY), history: HISTORY_ORDER }),
};
const SEEDS = [1, 2, 3, 7, 42, 1234, 98765, 20261207];

describe("必修 2 知识点规格", () => {
  it("18 个知识点，每个 3 个任务、5 个结论空、3 道巩固题且答案在选项里", () => {
    expect(Object.keys(HB2_LESSONS)).toHaveLength(18);
    for (const spec of Object.values(HB2_LESSONS)) {
      expect(spec.tasks).toBe(3);
      expect(spec.conclusion).toHaveLength(5);
      expect(spec.quiz).toHaveLength(3);
      for (const q of spec.quiz) expect(q.options).toContain(q.answer);
    }
  });
  it("按种子的正确操作都能通过验算，空记录不能通过", () => {
    for (const [type, spec] of Object.entries(HB2_LESSONS) as [Hb2Type, (typeof HB2_LESSONS)[Hb2Type]][]) {
      for (const seed of SEEDS) expect(spec.check(seed, RIGHT[type](seed)), `${type} @${seed}`).toBeNull();
      expect(spec.check(1, {}), type).not.toBeNull();
    }
  });
  it("种子规则产生的数值合理", () => {
    expect(punnettCells("yr")).toHaveLength(9);
    expect(punnettCells("gw")).toEqual([15]);
    expect(punnett(0).genotype).toBe("YYRR");
    for (const seed of SEEDS) {
      expect(Number.isInteger(mendelTask(seed).dominant)).toBe(true);
      const d = dihybridTask(seed);
      expect(Number.isInteger(d.count) && d.count > 0, `dihybrid @${seed}`).toBe(true);
      const m = meioCount(seed);
      expect(Number.isInteger(m.chrom) && Number.isInteger(m.dna)).toBe(true);
      expect(m.dna).toBeGreaterThanOrEqual(m.chrom);
      expect(alleleOf(alleleOf(alleleTarget(seed)))).toBe(alleleTarget(seed));
      expect(colorTask(seed).percent % 25).toBe(0);
      expect(complement(complement(strandOf(seed)))).toBe(strandOf(seed));
      const b = baseTask(seed);
      expect(Number.isInteger(b.aCount) && Number.isInteger(b.gCount)).toBe(true);
      expect(2 * (b.aCount + b.gCount)).toBe(b.total);
      expect(replTask(seed).need % replTask(seed).a).toBe(0);
      expect(templateOf(seed)).toHaveLength(15);
      expect(peptideOf(seed)[0]).toBe("met");
      expect(peptideOf(seed)[4]).toBe("stop");
      const mu = mutationTask(seed);
      expect(mu.mut.length - mu.orig.length).toBe(mu.kind === "ins" ? 1 : mu.kind === "del" ? -1 : 0);
      expect(mu.mut).not.toBe(mu.orig);
      const c = chromSetTask(seed);
      expect(c.origin === "zygote" ? c.sets >= 2 : c.ploidy === "hap").toBe(true);
      expect(Number.isInteger(mothTask(seed).percent)).toBe(true);
      const f = freqTask(seed);
      expect(f.AA + f.Aa + f.aa).toBe(100);
      expect(f.aa).toBeGreaterThan(0);
      const h = hwTask(seed);
      expect(h.homo + h.het + (100 - h.q) * (100 - h.q) / 100).toBe(100);
      const o = cytcOrder(seed);
      for (let i = 1; i < o.length; i++) expect(CYTC[o[i]][1]).toBeGreaterThan(CYTC[o[i - 1]][1]);
    }
    expect(bandOf(1)).toBe("mid");
    expect(bandOf(3)).toBe("quarter");
    expect(averyAnswer("dnase")).toBe("no");
  });
});
