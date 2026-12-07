"use client";
import type { LessonType } from "@/lib/lessons";
import { isGrade7Lesson, type Grade7LessonType } from "@/lib/g7/lessons";
import { LessonShell, type LessonConfig } from "./LessonShell";
import { grade7Lesson } from "./Grade7Lesson";
import { microscope } from "./MicroscopeLesson";
import { cells } from "./CellLesson";
import { photosynthesis } from "./PhotosynthesisLesson";
import { ferment, microbes } from "./g8a/Ch12";
import { epidemic_, immunity } from "./g8a/Ch13";
import { firstaid, lifestyle } from "./g8a/Ch14";
import { human, metamorph, plantrep } from "./g8a/Ch15";
import { dna, mendel, pedigree_, sex, transgenic, variation } from "./g8a/Ch16";
import { evolution, humanorigin, origin } from "./g8b/Ch17";
import { animals, classify, plants, protists } from "./g8b/Ch18";
import { fauna, flora, greening } from "./g8b/Ch19";
import { ecocomp, environment, foodweb, stability } from "./g8b/Ch20";
import { biosphere, habitat, impact } from "./g8b/Ch21";
import { h1cell, h1diverse, h1elements, h1nucleic, h1protein, h1sugar, h1water } from "./hs/b1/Molecules";
import { h1active, h1membrane, h1nucleus, h1organelle, h1passive } from "./hs/b1/Structure";
import { h1aging, h1atp, h1differ, h1enzyme, h1mitosis, h1photo, h1resp } from "./hs/b1/Energy";
import { h2genechrom, h2meiosis, h2mendel1, h2mendel2, h2sexlink } from "./hs/b2/Heredity";
import { h2dnamaterial, h2dnastruct, h2express, h2gene, h2replication, h2trait } from "./hs/b2/Molecular";
import { h2ancestor, h2chromvar, h2coevo, h2disease, h2genefreq, h2mutation, h2selection } from "./hs/b2/Evolution";
import { e1brain, e1env, e1grade, e1homeo, e1impulse, e1nervous, e1reflex } from "./hs/e1/Nerve";
import { e1disorder, e1glucose, e1hormone, e1immune, e1specific, e1thermo, e1vaccine } from "./hs/e1/Humoral";
import { e1auxin, e1envplant, e1phyto, e1regulator } from "./hs/e1/Plant";
import { e2biome, e2community, e2density, e2factor, e2growth, e2succession } from "./hs/e2/Population";
import { e2cycle, e2energy, e2signal, e2stable, e2structure } from "./hs/e2/Ecosystem";
import { e2diversity, e2footprint, e2project } from "./hs/e2/Human";
import { e3ferment, e3industry, e3microbe } from "./hs/e3/Ferment";
import { e3animal, e3embryo, e3plant } from "./hs/e3/Cells";
import { e3gmapp, e3protein, e3steps, e3tools } from "./hs/e3/Genes";
import { e3clone, e3safety, e3weapon } from "./hs/e3/Ethics";

const CONFIGS: Record<Exclude<LessonType, Grade7LessonType>, (seed: number) => LessonConfig> = {
  microscope, cells, photosynthesis, microbes, ferment, epidemic: epidemic_, immunity, firstaid, lifestyle, human, metamorph, plantrep, variation, dna, mendel, sex, transgenic, pedigree: pedigree_,
  origin, evolution, humanorigin, classify, protists, plants, animals, fauna, flora, greening, environment, ecocomp, foodweb, stability, habitat, impact, biosphere,
  h1cell, h1diverse, h1elements, h1water, h1sugar, h1protein, h1nucleic, h1membrane, h1organelle, h1nucleus, h1passive, h1active,
  h1enzyme, h1atp, h1resp, h1photo, h1mitosis, h1differ, h1aging,
  h2mendel1, h2mendel2, h2meiosis, h2genechrom, h2sexlink, h2dnamaterial, h2dnastruct, h2replication, h2gene,
  h2express, h2trait, h2mutation, h2chromvar, h2disease, h2ancestor, h2selection, h2genefreq, h2coevo,
  e1env, e1homeo, e1nervous, e1reflex, e1impulse, e1grade, e1brain, e1hormone, e1glucose, e1thermo, e1immune, e1specific, e1disorder, e1vaccine, e1auxin, e1phyto, e1regulator, e1envplant,
  e2density, e2growth, e2factor, e2community, e2biome, e2succession, e2structure, e2energy, e2cycle, e2signal, e2stable, e2footprint, e2diversity, e2project,
  e3ferment, e3microbe, e3industry, e3plant, e3animal, e3embryo, e3tools, e3steps, e3gmapp, e3protein, e3safety, e3clone, e3weapon,
};
export function LessonView({ type, seed, onFinish }: { type: LessonType; seed: number; onFinish: (e: unknown) => void }) {
  const config = isGrade7Lesson(type) ? grade7Lesson(type, seed) : CONFIGS[type](seed);
  return <LessonShell type={type} config={config} onFinish={onFinish} />;
}
