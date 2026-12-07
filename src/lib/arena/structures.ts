/** 结构速认：在静止的显微视野里点出指定结构。作答为点中的结构名（StructureId），与题目要找的结构一致即对 */
import { int, pick, rng } from "../rng";
import { makeSlide, STRUCTURES, type Pt, type SpecimenId, type StructureId } from "../specimens";
import { makeEngine } from "./base";

type Target = { specimen: SpecimenId; target: StructureId; R: number };
const TARGETS: readonly (readonly Target[])[] = [
  [{ specimen: "onion", target: "nucleus", R: 160 }, { specimen: "onion", target: "wall", R: 260 }, { specimen: "onion", target: "vacuole", R: 260 }, { specimen: "onion", target: "bubble", R: 300 },
    { specimen: "cheek", target: "nucleus", R: 110 }, { specimen: "cheek", target: "membrane", R: 110 }, { specimen: "cheek", target: "cytoplasm", R: 110 }],
  [{ specimen: "elodea", target: "chloroplast", R: 70 }, { specimen: "elodea", target: "wall", R: 90 }, { specimen: "stomata", target: "guard", R: 70 }, { specimen: "stomata", target: "stoma", R: 70 },
    { specimen: "stomata", target: "epidermis", R: 120 }, { specimen: "blood", target: "rbc", R: 40 }, { specimen: "blood", target: "wbc", R: 40 }],
  [{ specimen: "blood", target: "platelet", R: 34 }, { specimen: "blood", target: "wbc", R: 34 }, { specimen: "paramecium", target: "groove", R: 170 }, { specimen: "paramecium", target: "macronucleus", R: 170 },
    { specimen: "paramecium", target: "contractile", R: 170 }, { specimen: "paramecium", target: "food", R: 170 }, { specimen: "paramecium", target: "cilia", R: 170 }],
];
/** 视野中心放在一个目标实例上：细胞壁、液泡等按所在细胞，气孔的保卫细胞按气孔，草履虫的结构按草履虫 */
const ANCHOR: Partial<Record<StructureId, StructureId>> = { wall: "vacuole", membrane: "cytoplasm", guard: "stoma", chloroplast: "cytoplasm", groove: "macronucleus", contractile: "macronucleus", food: "macronucleus", cilia: "macronucleus" };

export interface StructureBody { specimen: SpecimenId; slideSeed: number; centre: Pt; R: number; target: StructureId; answer: StructureId; explain: string; lesson: string }

export const STRUCTURES_ENGINE = makeEngine<StructureBody>("structures", "2026-12-04.1", (seed, _index, stage) => {
  const r = rng(seed), t = pick(TARGETS[stage], int(r, 0, 999)), slideSeed = int(r, 1, 999_999), slide = makeSlide(t.specimen, slideSeed);
  const kind = t.specimen === "elodea" && t.target === "wall" ? "cytoplasm" : ANCHOR[t.target] ?? t.target;
  const anchors = slide.instances.filter(x => x.s === kind && Math.abs(x.at[0]) < slide.half[0] - t.R && Math.abs(x.at[1]) < slide.half[1] - t.R);
  const at = (anchors.length ? anchors : slide.instances.filter(x => x.s === kind))[int(r, 0, Math.max(0, (anchors.length || 1) - 1))]?.at ?? [0, 0];
  return { specimen: t.specimen, slideSeed, centre: [at[0], at[1]], R: t.R, target: t.target, answer: t.target, explain: STRUCTURES[t.target].use, lesson: STRUCTURES[t.target].lesson };
});
