/**
 * 显微镜的玻片标本（竞技场）：按种子生成，单位为微米（μm），坐标取整、只用整数随机数，重复载入时按种子得到相同结果。
 * 视野半径按总放大倍数估算：90000 ÷（目镜 × 物镜）μm，10× 目镜配 4× 物镜时视野直径约 4.5 mm。倍数越大，看到的范围越小。
 */
import { int, rng } from "./rng";

export type Pt = [number, number];
export const OBJECTIVES = [4, 10, 40] as const;
export const EYEPIECES = [5, 10, 16] as const;
export const totalMagnification = (objective: number, eyepiece: number) => OBJECTIVES[objective] * EYEPIECES[eyepiece];
export const viewRadius = (objective: number, eyepiece: number) => Math.round(90000 / totalMagnification(objective, eyepiece));

export const STRUCTURES = {
  wall: { name: "细胞壁", use: "位于植物细胞最外层，支持和保护细胞", lesson: "bsd-g7a/c2s1k2" },
  membrane: { name: "细胞膜", use: "控制物质进出细胞；动物细胞没有细胞壁，细胞膜就是最外层", lesson: "bsd-g7a/c2s1k2" },
  nucleus: { name: "细胞核", use: "含有遗传物质，是细胞的控制中心；碘液染色后颜色最深", lesson: "bsd-g7a/c2s1k2" },
  cytoplasm: { name: "细胞质", use: "细胞膜以内、细胞核以外的部分，能缓缓流动，加快物质交换", lesson: "bsd-g7a/c2s1k2" },
  vacuole: { name: "液泡", use: "成熟植物细胞中央的大液泡，含细胞液，把细胞质挤到细胞边缘", lesson: "bsd-g7a/c2s1k2" },
  chloroplast: { name: "叶绿体", use: "绿色的颗粒，是光合作用的场所；会随细胞质环绕流动", lesson: "bsd-g7a/c4s1" },
  epidermis: { name: "表皮细胞", use: "排列紧密、无色透明，保护叶片内部", lesson: "bsd-g7a/c4s5" },
  guard: { name: "保卫细胞", use: "成对的半月形细胞，含叶绿体，控制气孔张开和闭合", lesson: "bsd-g7a/c4s5" },
  stoma: { name: "气孔", use: "两个保卫细胞之间的空隙，是蒸腾作用水分散失和气体进出的“窗口”", lesson: "bsd-g7a/c4s5" },
  protist: { name: "草履虫（一个细胞）", use: "整个身体只由一个细胞构成，能独立完成运动、取食、呼吸和排泄等生命活动", lesson: "bsd-g8b/c18s2" },
  cilia: { name: "纤毛", use: "草履虫靠纤毛的摆动在水中旋转前进", lesson: "bsd-g8b/c18s2" },
  groove: { name: "口沟", use: "细菌和微小的浮游植物由口沟进入体内", lesson: "bsd-g8b/c18s2" },
  macronucleus: { name: "大核", use: "草履虫的细胞核之一，与营养、代谢有关", lesson: "bsd-g8b/c18s2" },
  contractile: { name: "伸缩泡", use: "收集体内多余的水和废物，通过收缩排出体外", lesson: "bsd-g8b/c18s2" },
  food: { name: "食物泡", use: "食物在食物泡里被消化，随细胞质流动", lesson: "bsd-g8b/c18s2" },
  rbc: { name: "红细胞", use: "数量最多，两面凹的圆饼状，没有细胞核，运输氧气", lesson: "bsd-g7b/c7s1" },
  wbc: { name: "白细胞", use: "数量少、个体大、有细胞核，能吞噬病菌，防御疾病", lesson: "bsd-g7b/c7s1" },
  platelet: { name: "血小板", use: "最小的血细胞，形状不规则，没有细胞核，促进止血和凝血", lesson: "bsd-g7b/c7s1" },
  bubble: { name: "气泡", use: "不是细胞：圆形、边缘又黑又粗、中间发亮。盖盖玻片时一侧先接触水滴、缓缓放下就能避免", lesson: "bsd-g7a/c2s1k2" },
} as const;
export type StructureId = keyof typeof STRUCTURES;

export const SPECIMENS = {
  onion: { title: "洋葱鳞片叶内表皮", prep: "临时装片 · 清水", stain: "碘液", lesson: "bsd-g7a/c2s1k2", hint: "细胞排列整齐，像一块块砖；滴碘液后细胞核最明显", structures: ["wall", "vacuole", "nucleus", "bubble"] },
  cheek: { title: "人的口腔上皮细胞", prep: "临时装片 · 生理盐水", stain: "碘液", lesson: "bsd-g7a/c2s1k2", hint: "细胞形状不规则、常常几个聚在一起，没有细胞壁", structures: ["membrane", "cytoplasm", "nucleus", "bubble"] },
  elodea: { title: "黑藻叶片", prep: "临时装片 · 清水", stain: null, lesson: "bsd-g7a/c4s1", hint: "叶片只有一层细胞，换高倍镜能看到叶绿体在流动", structures: ["wall", "chloroplast", "cytoplasm"] },
  stomata: { title: "蚕豆叶下表皮", prep: "临时装片 · 清水", stain: null, lesson: "bsd-g7a/c4s5", hint: "无色的表皮细胞之间，散布着成对的半月形保卫细胞", structures: ["epidermis", "guard", "stoma"] },
  paramecium: { title: "草履虫培养液", prep: "载玻片上滴一滴培养液，放几丝棉花纤维", stain: null, lesson: "bsd-g8b/c18s2", hint: "草履虫会游动，用棉花纤维限制它的运动；低倍镜下先找到它", structures: ["protist", "cilia", "groove", "macronucleus", "contractile", "food"] },
  blood: { title: "人血永久涂片", prep: "永久装片 · 已染色", stain: null, lesson: "bsd-g7b/c7s1", hint: "红细胞最多；白细胞少而大、有紫色的核；血小板最小", structures: ["rbc", "wbc", "platelet"] },
} as const satisfies Record<string, { title: string; prep: string; stain: string | null; lesson: string; hint: string; structures: readonly StructureId[] }>;
export type SpecimenId = keyof typeof SPECIMENS;
export const SPECIMEN_IDS = Object.keys(SPECIMENS) as SpecimenId[];

/** 可点选、可计数的实例；侦探任务按 id 验算 */
export interface Instance { id: string; s: StructureId; at: Pt }
export interface Cell { id: string; poly: Pt[]; nucleus?: { id: string; c: Pt; r: Pt }; chloroplasts?: number }
export interface Stoma { id: string; c: Pt; angle: number; open: number }
export interface Swimmer { id: string; c: Pt; loop: Pt; phase: number; turn: 1 | -1; food: Pt[] }
export interface BloodCell { id: string; s: "rbc" | "wbc" | "platelet"; c: Pt; r: number; lobes?: number }
export interface Slide {
  specimen: SpecimenId; half: Pt; cells: Cell[]; stomata: Stoma[]; swimmers: Swimmer[]; blood: BloodCell[];
  bubbles: { id: string; c: Pt; r: number }[]; fibers: Pt[][]; instances: Instance[];
}

const jitter = (r: () => number, d: number) => int(r, -d, d);

function onion(r: () => number): Slide {
  const half: Pt = [1500, 1100], cells: Cell[] = [], H = 64;
  for (let y = -half[1]; y < half[1]; y += H) {
    let x = -half[0] - int(r, 0, 200), lean = jitter(r, 10);
    while (x < half[0]) {
      const w = int(r, 200, 320), lean2 = jitter(r, 10), id = `c${cells.length}`;
      const poly: Pt[] = [[x, y], [x + w, y], [x + w + lean2, y + H], [x + lean, y + H]];
      cells.push({ id, poly, nucleus: { id: `n${cells.length}`, c: [x + int(r, 50, w - 50), y + int(r, 20, H - 20)], r: [int(r, 10, 13), int(r, 7, 10)] } });
      x += w; lean = lean2;
    }
  }
  return finish("onion", half, { cells, bubbles: bubbles(r, half) });
}

function cheek(r: () => number): Slide {
  const half: Pt = [1300, 950], cells: Cell[] = [];
  for (let k = 0; k < 14; k++) {
    const cx = int(r, -half[0] + 120, half[0] - 120), cy = int(r, -half[1] + 120, half[1] - 120);
    for (let j = int(r, 2, 6); j > 0; j--) {
      const c: Pt = [cx + jitter(r, 90), cy + jitter(r, 80)], R = int(r, 26, 36), id = `c${cells.length}`;
      // 八边形近似、半径抖动：只用整数比例，不用三角函数
      const dirs: Pt[] = [[10, 0], [7, 7], [0, 10], [-7, 7], [-10, 0], [-7, -7], [0, -10], [7, -7]];
      const poly = dirs.map(([dx, dy]): Pt => { const k2 = R + jitter(r, 7); return [c[0] + Math.round((dx * k2) / 10), c[1] + Math.round((dy * k2) / 10)]; });
      cells.push({ id, poly, nucleus: { id: `n${cells.length}`, c: [c[0] + jitter(r, 8), c[1] + jitter(r, 8)], r: [int(r, 5, 7), int(r, 4, 6)] } });
    }
  }
  return finish("cheek", half, { cells, bubbles: bubbles(r, half) });
}

function elodea(r: () => number): Slide {
  const half: Pt = [900, 640], cells: Cell[] = [], W = 64, H = 26;
  for (let row = 0, y = -half[1]; y < half[1]; row++, y += H) {
    for (let x = -half[0] - (row % 2 ? W / 2 : 0); x < half[0]; x += W) {
      const d = jitter(r, 3);
      cells.push({ id: `c${cells.length}`, poly: [[x, y], [x + W + d, y], [x + W + d, y + H], [x, y + H]], chloroplasts: int(r, 9, 13) });
    }
  }
  return finish("elodea", half, { cells });
}

function stomata(r: () => number): Slide {
  const half: Pt = [900, 700], cells: Cell[] = [], stomata: Stoma[] = [], G = 56;
  for (let y = -half[1]; y < half[1]; y += G) for (let x = -half[0]; x < half[0]; x += G) {
    const dirs: Pt[] = [[0, 0], [5, -1], [10, 0], [11, 5], [10, 10], [5, 11], [0, 10], [-1, 5]];
    cells.push({ id: `c${cells.length}`, poly: dirs.map(([dx, dy]): Pt => [x + Math.round((dx * G) / 10) + jitter(r, 4), y + Math.round((dy * G) / 10) + jitter(r, 4)]) });
    if (r() < 0.22) stomata.push({ id: `s${stomata.length}`, c: [x + G / 2 + jitter(r, 6), y + G / 2 + jitter(r, 6)], angle: int(r, -40, 40), open: int(r, 0, 99) });
  }
  return finish("stomata", half, { cells, stomata });
}

function paramecium(r: () => number): Slide {
  const half: Pt = [900, 640], swimmers: Swimmer[] = [], fibers: Pt[][] = [];
  for (let i = int(r, 3, 6); i > 0; i--) {
    swimmers.push({ id: `p${swimmers.length}`, c: [int(r, -half[0] + 260, half[0] - 260), int(r, -half[1] + 220, half[1] - 220)],
      loop: [int(r, 90, 220), int(r, 60, 160)], phase: int(r, 0, 99), turn: r() < 0.5 ? 1 : -1,
      food: Array.from({ length: int(r, 3, 5) }, (): Pt => [int(r, -40, 50), int(r, -12, 12)]) });
  }
  for (let i = 0; i < 4; i++) {
    const a: Pt = [int(r, -half[0], half[0]), int(r, -half[1], half[1])];
    fibers.push([a, [a[0] + int(r, -500, 500), a[1] + int(r, -300, 300)], [a[0] + int(r, -700, 700), a[1] + int(r, -500, 500)]]);
  }
  return finish("paramecium", half, { swimmers, fibers });
}

function blood(r: () => number): Slide {
  const half: Pt = [200, 200], cells: BloodCell[] = [], P = 9;
  for (let y = -half[1]; y <= half[1]; y += P) for (let x = -half[0]; x <= half[0]; x += P) {
    if (r() < 0.16) continue;
    cells.push({ id: `r${cells.length}`, s: "rbc", c: [x + jitter(r, 2), y + jitter(r, 2)], r: int(r, 36, 40) / 10 });
  }
  // 白细胞替换几处红细胞，血小板散在空隙里
  for (let i = int(r, 6, 9); i > 0; i--) {
    const k = int(r, 0, cells.length - 1), c = cells[k].c;
    for (let j = cells.length - 1; j >= 0; j--) if (cells[j].s === "rbc" && Math.abs(cells[j].c[0] - c[0]) < 10 && Math.abs(cells[j].c[1] - c[1]) < 10) cells.splice(j, 1);
    cells.push({ id: `w${i}`, s: "wbc", c, r: int(r, 60, 70) / 10, lobes: r() < 0.65 ? 3 : 1 });
  }
  for (let i = 0; i < 30; i++) cells.push({ id: `t${i}`, s: "platelet", c: [int(r, -half[0], half[0]), int(r, -half[1], half[1])], r: int(r, 10, 16) / 10 });
  return finish("blood", half, { blood: cells });
}

function bubbles(r: () => number, half: Pt) {
  return Array.from({ length: 2 }, (_, i) => ({ id: `b${i}`, c: [int(r, -half[0] + 120, half[0] - 120), int(r, -half[1] + 100, half[1] - 100)] as Pt, r: int(r, 38, 66) }));
}

function finish(specimen: SpecimenId, half: Pt, part: Partial<Slide>): Slide {
  const slide: Slide = { specimen, half, cells: [], stomata: [], swimmers: [], blood: [], bubbles: [], fibers: [], instances: [], ...part };
  const centre = (poly: Pt[]): Pt => [Math.round(poly.reduce((a, p) => a + p[0], 0) / poly.length), Math.round(poly.reduce((a, p) => a + p[1], 0) / poly.length)];
  for (const c of slide.cells) {
    slide.instances.push({ id: c.id, s: specimen === "cheek" ? "cytoplasm" : specimen === "stomata" ? "epidermis" : specimen === "onion" ? "vacuole" : "cytoplasm", at: centre(c.poly) });
    if (c.nucleus) slide.instances.push({ id: c.nucleus.id, s: "nucleus", at: c.nucleus.c });
  }
  for (const s of slide.stomata) slide.instances.push({ id: s.id, s: "stoma", at: s.c });
  for (const p of slide.swimmers) slide.instances.push({ id: p.id, s: "macronucleus", at: p.c });
  for (const b of slide.blood) slide.instances.push({ id: b.id, s: b.s, at: b.c });
  for (const b of slide.bubbles) slide.instances.push({ id: b.id, s: "bubble", at: b.c });
  return slide;
}

const MAKERS: Record<SpecimenId, (r: () => number) => Slide> = { onion, cheek, elodea, stomata, paramecium, blood };
/** 同一个种子、同一种标本，生成的玻片完全相同 */
export const makeSlide = (specimen: SpecimenId, seed: number) => MAKERS[specimen](rng(seed * 7 + SPECIMEN_IDS.indexOf(specimen) * 1009 + 3));
export const countOf = (slide: Slide, s: StructureId) => slide.instances.filter(i => i.s === s).length;
