/** 动植物细胞：结构清单、归属与功能，以及按种子生成的显微视野。坐标为整数，单位是标本坐标（视野中心为 0,0）。 */
import { int, rng } from "./rng";

export type Owner = "plant" | "animal" | "both";
export const OWNERS: Record<Owner, string> = { animal: "动物细胞特有", plant: "植物细胞特有", both: "动植物细胞都有" };
export const STRUCTURES = {
  wall: { name: "细胞壁", owner: "plant", use: "在细胞最外层，支持和保护细胞", color: "#8a6a2f" },
  membrane: { name: "细胞膜", owner: "both", use: "紧贴细胞壁内侧或在动物细胞最外层，保护细胞并控制物质进出", color: "#d98a4a" },
  cytoplasm: { name: "细胞质", owner: "both", use: "细胞膜以内、细胞核以外的部分，能缓缓流动，是生命活动的主要场所", color: "#e9d9a8" },
  nucleus: { name: "细胞核", owner: "both", use: "含有遗传物质，是细胞生命活动的控制中心", color: "#6b4ea0" },
  chloroplast: { name: "叶绿体", owner: "plant", use: "绿色部分的细胞才有，进行光合作用，把光能转变为化学能", color: "#3f9a3a" },
  vacuole: { name: "液泡", owner: "plant", use: "含细胞液，溶解着糖分、色素等物质，成熟植物细胞中很大", color: "#7fb9d4" },
  mitochondrion: { name: "线粒体", owner: "both", use: "进行呼吸作用，把有机物中的能量释放出来供细胞利用", color: "#cc4130" },
} as const satisfies Record<string, { name: string; owner: Owner; use: string; color: string }>;
export type Structure = keyof typeof STRUCTURES;
export const STRUCTURE_IDS = Object.keys(STRUCTURES) as Structure[];
export const ANIMAL_PARTS = STRUCTURE_IDS.filter(s => STRUCTURES[s].owner !== "plant");
export const PLANT_PARTS = STRUCTURE_IDS;
export const ownerAnswer = () => Object.fromEntries(STRUCTURE_IDS.map(s => [s, STRUCTURES[s].owner])) as Record<Structure, Owner>;

export type Pt = [number, number];
export interface FieldCell { poly: Pt[]; nucleus: { c: Pt; r: Pt } }
export type Specimen = "onion" | "cheek";

/** 洋葱鳞片叶内表皮：长方形细胞像砖墙一样排列，细胞核多贴近一侧 */
function onion(seed: number): FieldCell[] {
  const r = rng(seed + 101), W = 120, H = 44, cells: FieldCell[] = [];
  for (let row = -12; row <= 12; row++) {
    const shift = row % 2 === 0 ? 0 : W / 2;
    for (let col = -6; col <= 6; col++) {
      const x0 = col * W + shift - W / 2, y0 = row * H - H / 2, j = () => int(r, -5, 5);
      const poly: Pt[] = [[x0 + j(), y0 + j()], [x0 + W + j(), y0 + j()], [x0 + W + j(), y0 + H + j()], [x0 + j(), y0 + H + j()]];
      cells.push({ poly, nucleus: { c: [x0 + int(r, 18, W - 18), y0 + int(r, 14, H - 14)], r: [int(r, 7, 9), int(r, 6, 8)] } });
    }
  }
  return cells;
}
/** 口腔上皮：扁平、不规则的多边形细胞，零散分布，细胞核在中央附近 */
function cheek(seed: number): FieldCell[] {
  const r = rng(seed + 202), cells: FieldCell[] = [];
  for (let i = 0; i < 26; i++) {
    const cx = int(r, -440, 440), cy = int(r, -440, 440), rad = int(r, 48, 66), n = int(r, 6, 8), rot = r() * 6.28;
    if (cells.some(c => Math.hypot(c.nucleus.c[0] - cx, c.nucleus.c[1] - cy) < rad * 1.6)) continue;
    const poly: Pt[] = Array.from({ length: n }, (_, k) => { const a = rot + (k / n) * 6.2832, rr = rad * (0.78 + r() * 0.3); return [Math.round(cx + Math.cos(a) * rr), Math.round(cy + Math.sin(a) * rr)]; });
    cells.push({ poly, nucleus: { c: [cx + int(r, -8, 8), cy + int(r, -8, 8)], r: [int(r, 9, 12), int(r, 8, 11)] } });
  }
  return cells;
}
export const makeField = (specimen: Specimen, seed: number) => (specimen === "onion" ? onion(seed) : cheek(seed));

/** 视野半径（标本坐标）随物镜倍数缩小 */
export const viewRadius = (objective: number) => [400, 160, 60][objective];
/** 点到细胞核：落在细胞核椭圆（放宽到 1.7 倍）内算点中 */
export function hitNucleus(field: FieldCell[], p: Pt) {
  return field.some(({ nucleus: { c, r } }) => ((p[0] - c[0]) / (r[0] * 1.7)) ** 2 + ((p[1] - c[1]) / (r[1] * 1.7)) ** 2 <= 1);
}
/** 视野里能看到的细胞（只要中心在视野圆内） */
export function visibleCells(field: FieldCell[], radius: number, at: Pt = [0, 0]) {
  return field.filter(c => Math.hypot(c.nucleus.c[0] - at[0], c.nucleus.c[1] - at[1]) <= radius);
}

/** 制作临时装片的步骤。两种装片步骤相同，区别在滴什么液体和取什么材料 */
export const PREP_STEPS = {
  wipe: "擦拭载玻片和盖玻片",
  drop: "在载玻片中央滴一滴液体",
  take: "取材",
  spread: "把材料在液滴中展平或涂抹均匀",
  cover: "盖上盖玻片",
  stain: "在盖玻片一侧滴染液",
  absorb: "在另一侧用吸水纸吸引",
} as const;
export type PrepStep = keyof typeof PREP_STEPS;
export const PREP_ORDER: PrepStep[] = ["wipe", "drop", "take", "spread", "cover", "stain", "absorb"];
export const LIQUIDS = { water: "清水", saline: "生理盐水（0.9%）" } as const;
export type Liquid = keyof typeof LIQUIDS;
/** 植物细胞有细胞壁，滴清水不会吸水涨破；动物细胞要滴生理盐水才能保持原有形态 */
export const rightLiquid = (specimen: Specimen): Liquid => (specimen === "onion" ? "water" : "saline");
