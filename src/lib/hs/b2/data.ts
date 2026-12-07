/**
 * 人教版高中生物学必修 2《遗传与进化》18 个知识点的数据与按种子出题的规则（纯函数）。
 * 数值都是整数或简单的百分数，只用四则运算，保证两端结果一致。
 */
import { int, pick, rng, shuffle } from "../../rng";

/* ---------------- 1.1 孟德尔的豌豆杂交实验（一） ---------------- */
/** 人工异花传粉的步骤 */
export const POLLINATION = {
  emasculate: "去雄：在花蕾期除去母本的全部雄蕊",
  bag1: "套袋：防止外来花粉干扰",
  pollinate: "人工授粉：花成熟时，把父本的花粉涂在母本雌蕊的柱头上",
  bag2: "再套袋：保证只接受所授的花粉",
} as const;
export const POLLINATION_ORDER = Object.keys(POLLINATION) as (keyof typeof POLLINATION)[];
/** 豌豆的相对性状：[显性, 隐性] */
export const PEA_TRAITS = {
  height: ["高茎", "矮茎"], shape: ["圆粒", "皱粒"], color: ["黄色子叶", "绿色子叶"], flower: ["紫花", "白花"], pod: ["绿色豆荚", "黄色豆荚"],
} as const;
export type PeaTrait = keyof typeof PEA_TRAITS;
/** F₂ 共 total 株，理论上显性个体占 3/4 */
export function mendelTask(seed: number) {
  const r = rng(seed + 71), trait = pick(Object.keys(PEA_TRAITS) as PeaTrait[], int(r, 0, 99)), total = [400, 600, 800, 1000, 1200][int(r, 0, 4)];
  return { trait, total, dominant: total * 3 / 4 };
}
export const RATIOS = { r31: "显性∶隐性 = 3∶1", r11: "显性∶隐性 = 1∶1", dom: "全部为显性", rec: "全部为隐性" } as const;
export type Ratio = keyof typeof RATIOS;
export const CROSSES = { "Aa × aa": "r11", "Aa × Aa": "r31", "AA × aa": "dom", "AA × Aa": "dom", "aa × aa": "rec" } as const satisfies Record<string, Ratio>;
export type Cross = keyof typeof CROSSES;
export const crossOf = (seed: number): Cross => pick(Object.keys(CROSSES) as Cross[], seed + 73);

/* ---------------- 1.2 孟德尔的豌豆杂交实验（二） ---------------- */
export const GAMETES = ["YR", "Yr", "yR", "yr"] as const;
export const PHENO = { yr: "黄色圆粒", yw: "黄色皱粒", gr: "绿色圆粒", gw: "绿色皱粒" } as const;
export type Pheno = keyof typeof PHENO;
/** 棋盘格第 i 格（行 = 父本配子，列 = 母本配子）的基因型与表型 */
export function punnett(i: number) {
  const a = GAMETES[Math.floor(i / 4)], b = GAMETES[i % 4];
  const genotype = [a[0], b[0]].sort().join("") + [a[1], b[1]].sort().join("");
  const pheno = ((genotype.includes("Y") ? "y" : "g") + (genotype.includes("R") ? "r" : "w")) as Pheno;
  return { genotype, pheno };
}
export const phenoOf = (seed: number): Pheno => pick(Object.keys(PHENO) as Pheno[], seed + 79);
export const punnettCells = (p: Pheno) => Array.from({ length: 16 }, (_, i) => i).filter(i => punnett(i).pheno === p);
/** 一对基因两个亲本杂交，子代显性表型占几个 1/4 */
const domQuarters = (g1: string, g2: string) => [g1[0], g1[1]].flatMap(x => [g2[0], g2[1]].map(y => x + y)).filter(z => /[A-Z]/.test(z)).length;
export const DIHYBRID_PARENTS = [["AaBb", "AaBb"], ["AaBb", "aabb"], ["AaBb", "Aabb"], ["AaBb", "aaBb"], ["AABb", "aaBb"], ["Aabb", "aaBb"]] as const;
export const GENE_TRAITS = { a: ["黄色", "绿色"], b: ["圆粒", "皱粒"] } as const;
/** 两对基因独立遗传，子代共 160 株（示意），求某表型的株数 */
export function dihybridTask(seed: number) {
  const r = rng(seed + 83), [p1, p2] = DIHYBRID_PARENTS[int(r, 0, DIHYBRID_PARENTS.length - 1)];
  const qa = domQuarters(p1.slice(0, 2), p2.slice(0, 2)), qb = domQuarters(p1.slice(2), p2.slice(2));
  const options = ([[true, true], [true, false], [false, true], [false, false]] as const).filter(([x, y]) => (x ? qa : 4 - qa) > 0 && (y ? qb : 4 - qb) > 0);
  const [aDom, bDom] = options[int(r, 0, options.length - 1)], total = 160;
  const count = total * (aDom ? qa : 4 - qa) * (bDom ? qb : 4 - qb) / 16;
  return { p1, p2, aDom, bDom, total, count, label: GENE_TRAITS.a[aDom ? 0 : 1] + GENE_TRAITS.b[bDom ? 0 : 1] };
}

/* ---------------- 2.1 减数分裂和受精作用 ---------------- */
export const MEIOSIS = {
  pro1: "减数分裂Ⅰ前期：同源染色体联会，形成四分体",
  meta1: "减数分裂Ⅰ中期：同源染色体成对排列在赤道板两侧",
  ana1: "减数分裂Ⅰ后期：同源染色体分离，非同源染色体自由组合",
  meta2: "减数分裂Ⅱ中期：每条染色体的着丝粒排列在赤道板上",
  ana2: "减数分裂Ⅱ后期：着丝粒分裂，姐妹染色单体分开移向两极",
} as const;
export const MEIOSIS_ORDER = Object.keys(MEIOSIS) as (keyof typeof MEIOSIS)[];
/** 各时期染色体数、核 DNA 数相当于 n 的几倍 */
export const MEIO_STAGES = {
  pro1: { name: "减数分裂Ⅰ前期的初级精母细胞", c: 2, d: 4 },
  meta1: { name: "减数分裂Ⅰ中期的初级精母细胞", c: 2, d: 4 },
  meta2: { name: "减数分裂Ⅱ中期的次级精母细胞", c: 1, d: 2 },
  ana2: { name: "减数分裂Ⅱ后期的次级精母细胞", c: 2, d: 2 },
  sperm: { name: "精细胞", c: 1, d: 1 },
} as const;
export type MeioStage = keyof typeof MEIO_STAGES;
export function meioCount(seed: number) {
  const r = rng(seed + 89), n2 = [4, 6, 8, 24, 46][int(r, 0, 4)], stage = pick(Object.keys(MEIO_STAGES) as MeioStage[], int(r, 0, 99)), s = MEIO_STAGES[stage];
  return { n2, stage, chrom: n2 / 2 * s.c, dna: n2 / 2 * s.d };
}
export const GAMETE_QS = {
  one: ["一个基因型为 AaBb 的精原细胞（两对基因位于两对同源染色体上，不考虑互换）经减数分裂，能产生几种精细胞？", 2],
  body: ["基因型为 AaBbCc 的个体（三对基因位于三对同源染色体上，不考虑互换），能产生几种配子？", 8],
  egg: ["一个卵原细胞经减数分裂，能产生几个卵细胞？", 1],
  sperm: ["一个精原细胞经减数分裂，能产生几个精细胞？", 4],
} as const;
export const gameteQ = (seed: number) => pick(Object.keys(GAMETE_QS) as (keyof typeof GAMETE_QS)[], seed + 97);

/* ---------------- 2.2 基因在染色体上 ---------------- */
export const METHOD_KINDS = { analogy: "类比推理", deduce: "假说—演绎法", model: "建构物理模型" } as const;
export const METHODS = {
  sutton: ["萨顿：基因和染色体的行为存在明显的平行关系，推测基因位于染色体上", "analogy"],
  morgan: ["摩尔根：果蝇眼色杂交实验，证明白眼基因位于 X 染色体上", "deduce"],
  mendel: ["孟德尔：豌豆杂交实验，提出分离定律", "deduce"],
  watson: ["沃森和克里克：制作 DNA 双螺旋结构模型", "model"],
} as const;
/** 红眼雌果蝇 × 白眼雄果蝇，F₁ 全红眼，F₁ 相互交配得 F₂ 共 total 只 */
export const flyTask = (seed: number) => { const total = pick([400, 800, 1200, 1600, 2000], seed + 101); return { total, white: total / 4 }; };
export const FLY_SEX = { male: "全是雄性", female: "全是雌性", both: "雌雄各半" } as const;
/** 一对同源染色体上三个位点的基因：左边染色体与右边染色体 */
export const LOCI = { left: ["A", "b", "D"], right: ["a", "B", "d"] } as const;
export type Locus = "A" | "a" | "B" | "b" | "D" | "d";
export const LOCUS_LIST: Locus[] = ["A", "a", "B", "b", "D", "d"];
export const alleleTarget = (seed: number): Locus => pick(["A", "b", "D", "a", "B", "d"] as const, seed + 103);
export const alleleOf = (g: Locus): Locus => { const i = (LOCI.left as readonly string[]).indexOf(g); return (i >= 0 ? LOCI.right[i] : LOCI.left[(LOCI.right as readonly string[]).indexOf(g)]) as Locus; };

/* ---------------- 2.3 伴性遗传 ---------------- */
export const PED_KINDS = { ar: "常染色体隐性遗传", ad: "常染色体显性遗传", xr: "伴 X 染色体隐性遗传", xd: "伴 X 染色体显性遗传" } as const;
export type PedKind = keyof typeof PED_KINDS;
/** 两代系谱：父、母、三个孩子 [性别, 是否患病] */
export const PEDIGREES = {
  ar: { parents: [false, false], kids: [["m", false], ["f", true], ["m", false]], note: "" },
  ad: { parents: [true, true], kids: [["f", false], ["m", true], ["m", false]], note: "" },
  xr: { parents: [false, false], kids: [["m", true], ["f", false], ["m", false]], note: "已知父亲不携带该病的致病基因。" },
} as const satisfies Record<string, { parents: readonly [boolean, boolean]; kids: readonly (readonly ["m" | "f", boolean])[]; note: string }>;
export const pedigreeOf = (seed: number) => pick(Object.keys(PEDIGREES) as (keyof typeof PEDIGREES)[], seed + 107);
export const MOTHER_GT = ["XᴮXᴮ", "XᴮXᵇ", "XᵇXᵇ"] as const;
export const FATHER_GT = ["XᴮY", "XᵇY"] as const;
export const ASK = { son: "儿子", daughter: "女儿", child: "孩子" } as const;
/** 红绿色盲：母亲含 b 的个数 m、父亲含 b 的个数 f，求某类孩子患病的百分率 */
export function colorTask(seed: number) {
  const r = rng(seed + 109), [m, f] = ([[1, 0], [1, 1], [2, 0], [0, 1], [2, 1]] as const)[int(r, 0, 4)], ask = pick(Object.keys(ASK) as (keyof typeof ASK)[], int(r, 0, 99));
  const son = m * 50, daughter = f * m * 50;
  return { mother: MOTHER_GT[m], father: FATHER_GT[f], ask, percent: ask === "son" ? son : ask === "daughter" ? daughter : (son + daughter) / 2 };
}
export const CHICKEN = { barredHen: "芦花雌鸡（ZᴮW）× 非芦花雄鸡（ZᵇZᵇ）", plainHen: "非芦花雌鸡（ZᵇW）× 芦花雄鸡（ZᴮZᴮ）", both: "芦花雌鸡（ZᴮW）× 芦花雄鸡（ZᴮZᵇ）" } as const;

/* ---------------- 3.1 DNA 是主要的遗传物质 ---------------- */
export const MICE = { live: "小鼠存活", die: "小鼠死亡" } as const;
export const GRIFFITH = {
  r: ["注射活的 R 型细菌", "live"], s: ["注射活的 S 型细菌", "die"], heat: ["注射加热致死的 S 型细菌", "live"], mix: ["注射活的 R 型细菌与加热致死的 S 型细菌混合液", "die"],
} as const;
export const AVERY_ENZ = { protease: "蛋白酶", rnase: "RNA 酶", esterase: "酯酶", dnase: "DNA 酶" } as const;
export type AveryEnz = keyof typeof AVERY_ENZ;
export const averyEnzyme = (seed: number): AveryEnz => pick(Object.keys(AVERY_ENZ) as AveryEnz[], seed + 113);
export const averyAnswer = (e: AveryEnz) => (e === "dnase" ? "no" : "yes");
export const PHAGE_LABEL = { s35: "³⁵S 标记的噬菌体（标记蛋白质）", p32: "³²P 标记的噬菌体（标记 DNA）" } as const;
export type PhageLabel = keyof typeof PHAGE_LABEL;
export const phageLabel = (seed: number): PhageLabel => pick(["s35", "p32"] as const, seed + 127);
export const PHAGE_WHERE = { sup: "上清液", pellet: "沉淀物" } as const;
export const PHAGE_PROGENY = { none: "子代噬菌体都不含该放射性标记", some: "少数子代噬菌体含该放射性标记", all: "全部子代噬菌体都含该放射性标记" } as const;
export const PHAGE_ANSWER = { s35: { where: "sup", progeny: "none" }, p32: { where: "pellet", progeny: "some" } } as const;

/* ---------------- 3.2 DNA 的结构 ---------------- */
export const BASES = ["A", "T", "G", "C"] as const;
export const PAIR: Record<string, string> = { A: "T", T: "A", G: "C", C: "G" };
export const complement = (s: string) => [...s].map(b => PAIR[b]).join("");
/** 一条脱氧核苷酸链（8 个碱基） */
export const strandOf = (seed: number) => { const r = rng(seed + 131); return Array.from({ length: 8 }, () => BASES[int(r, 0, 3)]).join(""); };
/** 双链 DNA 共 total 个碱基，A 占 a%，求 G 占比与氢键数 */
export function baseTask(seed: number) {
  const r = rng(seed + 137), total = [200, 400, 600, 800, 1000][int(r, 0, 4)], a = [15, 20, 22, 26, 30, 35][int(r, 0, 5)], g = 50 - a;
  const aCount = total * a / 100, gCount = total * g / 100;
  return { total, a, g, aCount, gCount, hbonds: 2 * aCount + 3 * gCount };
}
export const DNA_FEATURES = {
  anti: "两条链按反向平行方式盘旋成双螺旋", backbone: "脱氧核糖和磷酸交替连接，排列在外侧，构成基本骨架", pair: "碱基排列在内侧，通过氢键形成碱基对",
  out: "碱基排列在外侧，构成基本骨架", same: "两条链按同向平行方式盘旋", ag: "A 与 G 配对，T 与 C 配对",
} as const;
export const DNA_FEATURE_ANSWER = ["anti", "backbone", "pair"] as const;

/* ---------------- 3.3 DNA 的复制 ---------------- */
export const BANDS = { heavy: "全部为重带", mid: "全部为中带", half: "一半中带、一半轻带", quarter: "1/4 中带、3/4 轻带" } as const;
export type Band = keyof typeof BANDS;
/** ¹⁵N 标记的大肠杆菌转到 ¹⁴N 培养基中繁殖 n 代 */
export const mesGen = (seed: number) => pick([1, 2, 3], seed + 139);
export const bandOf = (n: number): Band => (n === 1 ? "mid" : n === 2 ? "half" : "quarter");
/** 含 a 个腺嘌呤的 DNA 复制 n 次 */
export function replTask(seed: number) {
  const r = rng(seed + 149), a = [40, 60, 100, 120, 200][int(r, 0, 4)], n = int(r, 2, 4), total = 2 ** n;
  return { a, n, total, need: a * (total - 1) };
}
export const REPL_NEEDS = {
  template: "模板：亲代 DNA 的两条链", material: "原料：4 种游离的脱氧核苷酸", energy: "能量：ATP", enzyme: "酶：解旋酶、DNA 聚合酶",
  rna: "原料：4 种核糖核苷酸", rnap: "酶：RNA 聚合酶",
} as const;
export const REPL_ANSWER = ["template", "material", "energy", "enzyme"] as const;

/* ---------------- 3.4 基因通常是有遗传效应的 DNA 片段 ---------------- */
export const GENE_SCALE = {
  nucleotide: "脱氧核苷酸：基本组成单位", gene: "基因：通常是有遗传效应的 DNA 片段", dna: "DNA：一个 DNA 分子上有许多个基因", chrom: "染色体：DNA 的主要载体",
} as const;
export const GENE_SCALE_ORDER = Object.keys(GENE_SCALE) as (keyof typeof GENE_SCALE)[];
/** n 个碱基对的 DNA 片段，碱基对的排列方式有 4ⁿ 种 */
export const seqKinds = (seed: number) => { const n = pick([2, 3, 4, 5], seed + 151); return { n, kinds: 4 ** n }; };

/* ---------------- 4.1 基因指导蛋白质的合成 ---------------- */
export const AMINO = { met: "甲硫氨酸", phe: "苯丙氨酸", gly: "甘氨酸", ala: "丙氨酸", trp: "色氨酸", lys: "赖氨酸", glu: "谷氨酸", leu: "亮氨酸", stop: "终止（不编码氨基酸）" } as const;
export type Amino = keyof typeof AMINO;
/** 密码子表（节选） */
export const CODON_TABLE: Record<string, Amino> = { AUG: "met", UUU: "phe", GGC: "gly", GCU: "ala", UGG: "trp", AAA: "lys", GAA: "glu", CUG: "leu", UAA: "stop" };
const MIDDLE = ["UUU", "GGC", "GCU", "UGG", "AAA", "GAA", "CUG"];
/** mRNA：起始密码子 + 3 个密码子 + 终止密码子 */
export const mrnaOf = (seed: number) => { const r = rng(seed + 157); return ["AUG", ...Array.from({ length: 3 }, () => MIDDLE[int(r, 0, MIDDLE.length - 1)]), "UAA"]; };
const TEMPLATE_PAIR: Record<string, string> = { A: "T", U: "A", G: "C", C: "G" };
/** 转录 mRNA 所用的 DNA 模板链（与 mRNA 互补，3′→5′） */
export const templateOf = (seed: number) => [...mrnaOf(seed).join("")].map(b => TEMPLATE_PAIR[b]).join("");
export const peptideOf = (seed: number) => mrnaOf(seed).map(c => CODON_TABLE[c]);
/** 蛋白质含 m 个氨基酸，控制它合成的基因中至少有 6m 个碱基（不考虑终止密码子） */
export const geneSize = (seed: number) => { const m = pick([50, 100, 150, 200, 300], seed + 163); return { m, mrna: 3 * m, bases: 6 * m }; };

/* ---------------- 4.2 基因表达与性状的关系 ---------------- */
export const FLOW_KINDS = { all: "细胞生物中普遍发生", virus: "某些 RNA 病毒侵入宿主细胞后才发生" } as const;
export const FLOWS = {
  replicate: ["DNA 复制（DNA → DNA）", "all"], transcribe: ["转录（DNA → RNA）", "all"], translate: ["翻译（RNA → 蛋白质）", "all"],
  reverse: ["逆转录（RNA → DNA）", "virus"], rnarep: ["RNA 复制（RNA → RNA）", "virus"],
} as const;
export const WAY_KINDS = { enzyme: "控制酶的合成来控制代谢过程", structure: "控制蛋白质的结构直接控制性状" } as const;
export const WAYS = {
  pea: ["豌豆皱粒：编码淀粉分支酶的基因异常，淀粉少、蔗糖多", "enzyme"], albino: ["白化病：缺少酪氨酸酶，不能合成黑色素", "enzyme"],
  cf: ["囊性纤维化：CFTR 蛋白结构异常，转运氯离子的功能异常", "structure"], sickle: ["镰状细胞贫血：血红蛋白结构异常", "structure"],
} as const;
/** 四只基因型都是 Aᵛʸa 的小鼠，Aᵛʸ 基因的甲基化程度（%，示意）：甲基化越低，Aᵛʸ 表达越多，毛色越黄 */
export function methylTask(seed: number) {
  const levels = shuffle([10, 35, 60, 85], seed + 167);
  const mice = (["甲", "乙", "丙", "丁"] as const).map((name, i) => ({ key: `m${i}` as "m0" | "m1" | "m2" | "m3", name, level: levels[i] }));
  return { mice, yellow: mice.find(m => m.level === 10)!.key };
}

/* ---------------- 5.1 基因突变和基因重组 ---------------- */
export const MUT_KINDS = { sub: "碱基的替换", ins: "碱基的增添", del: "碱基的缺失" } as const;
export type MutKind = keyof typeof MUT_KINDS;
export const MUT_EFFECT = { one: "最多改变一个氨基酸，也可能不改变", after: "突变位置之后的氨基酸序列一般都会改变", none: "一定不影响蛋白质" } as const;
/** 一段 12 个碱基的编码链发生一处突变 */
export function mutationTask(seed: number) {
  const r = rng(seed + 173), orig = Array.from({ length: 12 }, () => BASES[int(r, 0, 3)]), kind = pick(["sub", "ins", "del"] as const, int(r, 0, 99)), p = int(r, 3, 8);
  const other = BASES.filter(b => b !== orig[p])[int(r, 0, 2)];
  const mut = kind === "sub" ? [...orig.slice(0, p), other, ...orig.slice(p + 1)] : kind === "ins" ? [...orig.slice(0, p), other, ...orig.slice(p)] : [...orig.slice(0, p), ...orig.slice(p + 1)];
  return { orig: orig.join(""), mut: mut.join(""), kind, pos: p, effect: (kind === "sub" ? "one" : "after") as keyof typeof MUT_EFFECT };
}
export const VAR_KINDS = { mutation: "基因突变", recomb: "基因重组" } as const;
export const VAR_SOURCES = {
  sickle: ["镰状细胞贫血：血红蛋白基因中一个碱基对被替换", "mutation"], space: ["太空育种获得的新品种", "mutation"], xray: ["X 射线照射后，果蝇出现新的性状", "mutation"],
  cross: ["杂交育种中，F₂ 出现亲本没有的性状组合", "recomb"], exchange: ["四分体时期，同源染色体的非姐妹染色单体之间互换", "recomb"], free: ["减数分裂Ⅰ后期，非同源染色体自由组合", "recomb"],
} as const;
export const MUT_TRAITS = {
  universal: "普遍性：在生物界普遍存在", random: "随机性：可以发生在个体发育的任何时期、任何 DNA 分子上", undirected: "不定向性：一个基因可以发生不同的突变",
  rare: "低频性：自然状态下突变频率很低", directed: "定向性：环境需要什么性状，就突变出什么性状", frequent: "高频性：每次 DNA 复制都会发生突变",
} as const;
export const MUT_TRAIT_ANSWER = ["universal", "random", "undirected", "rare"] as const;

/* ---------------- 5.2 染色体变异 ---------------- */
export const STRUCT_KINDS = { deletion: "缺失", duplication: "重复", inversion: "倒位", translocation: "易位" } as const;
export const STRUCT_VARS = {
  del: ["ABCDE → ABDE", "deletion"], dup: ["ABCDE → ABCCDE", "duplication"], inv: ["ABCDE → ADCBE", "inversion"],
  trans: ["ABCDE 与非同源染色体 MNOP → ABCOP 与 MNDE", "translocation"], cry: ["猫叫综合征：第 5 号染色体部分片段丢失", "deletion"],
} as const;
export const PLOIDY = { hap: "单倍体", di: "二倍体", tri: "三倍体", tetra: "四倍体" } as const;
export type Ploidy = keyof typeof PLOIDY;
/** 细胞中有 per 种形态的染色体、每种 sets 条；origin 表示个体由受精卵还是配子发育而来 */
export function chromSetTask(seed: number) {
  const r = rng(seed + 179), per = int(r, 3, 5), origin = pick(["zygote", "gamete"] as const, int(r, 0, 99)), sets = origin === "zygote" ? int(r, 2, 4) : int(r, 1, 3);
  const ploidy: Ploidy = origin === "gamete" ? "hap" : (["di", "tri", "tetra"] as const)[sets - 2];
  return { per, sets, origin, ploidy, total: per * sets };
}
export const SEEDLESS = {
  colch: "用秋水仙素处理二倍体西瓜的幼苗，得到四倍体植株",
  cross: "以四倍体植株作母本、二倍体植株作父本进行杂交",
  seed: "得到三倍体种子，第二年种下长成三倍体植株",
  pollen: "三倍体植株开花时授以二倍体的成熟花粉，刺激子房发育",
  fruit: "结出无子西瓜（三倍体减数分裂时联会紊乱，不能形成正常配子）",
} as const;
export const SEEDLESS_ORDER = Object.keys(SEEDLESS) as (keyof typeof SEEDLESS)[];

/* ---------------- 5.3 人类遗传病 ---------------- */
export const DISEASE_KINDS = { single: "单基因遗传病", multi: "多基因遗传病", chrom: "染色体异常遗传病" } as const;
export const DISEASES = {
  albino: ["白化病", "single"], cb: ["红绿色盲", "single"], poly: ["多指", "single"], hyper: ["原发性高血压", "multi"], diabetes: ["青少年型糖尿病", "multi"],
  down: ["唐氏综合征（21 三体综合征）", "chrom"], cry: ["猫叫综合征", "chrom"], turner: ["特纳综合征（只有一条 X 染色体）", "chrom"],
} as const;
export const COUNSEL = {
  carriers: ["一对表型正常的夫妇已生了一个白化病孩子，再生一个孩子患白化病的概率是多少？", 25],
  albinoParent: ["丈夫患白化病（aa），妻子是携带者（Aa），孩子患白化病的概率是多少？", 50],
  poly: ["丈夫患多指（Aa），妻子手指正常（aa），孩子患多指的概率是多少？", 50],
  cbSon: ["妻子是红绿色盲基因携带者，丈夫色觉正常，他们所生儿子患色盲的概率是多少？", 50],
  cbChild: ["妻子是红绿色盲基因携带者，丈夫色觉正常，他们所生孩子患色盲的概率是多少？", 25],
} as const;
export const counselOf = (seed: number) => pick(Object.keys(COUNSEL) as (keyof typeof COUNSEL)[], seed + 181);
export const SURVEY_GOALS = { rate: "某种遗传病的发病率", mode: "某种遗传病的遗传方式" } as const;
export const SURVEY_WHERE = { crowd: "在广大人群中随机抽样调查", family: "在患者家系中调查" } as const;
export const surveyOf = (seed: number) => pick(["rate", "mode"] as const, seed + 191);
export const surveyAnswer = (g: keyof typeof SURVEY_GOALS) => (g === "rate" ? "crowd" : "family");

/* ---------------- 6.1 生物有共同祖先的证据 ---------------- */
export const EVIDENCE_KINDS = { fossil: "化石证据", anatomy: "比较解剖学证据", embryo: "胚胎学证据", molecular: "细胞和分子水平的证据" } as const;
export const EVIDENCE = {
  bird: ["始祖鸟化石：既有鸟类的羽毛，又有爬行动物的牙齿和尾骨", "fossil"], strata: ["越晚近形成的地层中，化石生物越复杂、越高等", "fossil"],
  limb: ["人的上肢、蝙蝠的翼手、鲸的鳍肢，骨骼排列方式基本一致", "anatomy"], vest: ["人的阑尾、动耳肌等退化器官", "anatomy"],
  embryo: ["鱼、鸡、人的早期胚胎都有鳃裂和尾", "embryo"], cytc: ["不同生物细胞色素 c 的氨基酸序列存在差异", "molecular"], cell: ["几乎所有生物都以 DNA 为遗传物质、共用一套遗传密码", "molecular"],
} as const;
/** 与人的细胞色素 c 相比，氨基酸序列不同的个数（约） */
export const CYTC = {
  chimp: ["黑猩猩", 0], monkey: ["猕猴", 1], dog: ["狗", 11], chicken: ["鸡", 13], snake: ["响尾蛇", 14], tuna: ["金枪鱼", 21], moth: ["天蚕蛾", 31], wheat: ["小麦", 35], yeast: ["酵母菌", 44],
} as const;
export type CytcId = keyof typeof CYTC;
export const cytcSet = (seed: number) => shuffle(Object.keys(CYTC) as CytcId[], seed + 193).slice(0, 5);
export const cytcOrder = (seed: number) => [...cytcSet(seed)].sort((a, b) => CYTC[a][1] - CYTC[b][1]);

/* ---------------- 6.2 自然选择与适应的形成 ---------------- */
export const VIEW_KINDS = { lamarck: "拉马克的进化学说", darwin: "达尔文的自然选择学说" } as const;
export const VIEWS = {
  use: ["用进废退：经常使用的器官发达，不用就退化", "lamarck"], acquired: ["获得性遗传：后天获得的性状能遗传给后代", "lamarck"],
  over: ["过度繁殖", "darwin"], struggle: ["生存斗争", "darwin"], vary: ["遗传变异", "darwin"], fit: ["适者生存", "darwin"],
} as const;
/** 桦尺蛾：树干被煤烟熏黑后，100 只中黑色 dark 只、浅色 light 只，存活率分别为 ds%、ls%（示意） */
export function mothTask(seed: number) {
  const [dark, light, ds, ls] = pick([[20, 80, 60, 10], [40, 60, 90, 40], [20, 80, 80, 5], [30, 70, 70, 10], [25, 75, 60, 20]] as const, seed + 197);
  const d = dark * ds / 100, l = light * ls / 100;
  return { dark, light, ds, ls, liveDark: d, liveLight: l, percent: d * 100 / (d + l) };
}

/* ---------------- 6.3 种群基因组成的变化与物种的形成 ---------------- */
/** 100 个个体中 AA、Aa、aa 的个数，求 A 的基因频率（%） */
export function freqTask(seed: number) {
  const r = rng(seed + 199), AA = int(r, 10, 50), Aa = 2 * int(r, 5, 20), aa = 100 - AA - Aa;
  return { AA, Aa, aa, pa: AA + Aa / 2 };
}
/** 遗传平衡的种群，a 的基因频率为 q%，求 aa、Aa 的基因型频率（%） */
export const hwTask = (seed: number) => { const q = pick([10, 20, 30, 40], seed + 211); return { q, homo: q * q / 100, het: 2 * (100 - q) * q / 100 }; };
export const SPECIATION = {
  geo: "地理隔离：一个种群被分隔成两个种群", vary: "两个种群各自出现不同的突变和基因重组", select: "自然选择使两个种群的基因频率发生不同的定向改变",
  pool: "两个种群的基因库差异越来越大", repro: "出现生殖隔离，形成两个物种",
} as const;
export const SPECIATION_ORDER = Object.keys(SPECIATION) as (keyof typeof SPECIATION)[];

/* ---------------- 6.4 协同进化与生物多样性的形成 ---------------- */
export const COEVO = {
  orchid: "某种兰花的花距细长，为它传粉的蛾的口器也细长", cheetah: "猎豹与斑马在追与逃中，奔跑速度都提高了", oxygen: "光合生物使大气中有了氧气，为好氧生物的出现创造了条件",
  giraffe: "长颈鹿因经常伸长脖子吃高处的树叶，脖子越来越长", goldfish: "人们按照喜好选育出多种多样的金鱼",
} as const;
export const COEVO_ANSWER = ["orchid", "cheetah", "oxygen"] as const;
export const DIVERSITY_KINDS = { gene: "遗传多样性（基因多样性）", species: "物种多样性", eco: "生态系统多样性" } as const;
export const DIVERSITY = {
  rice: ["水稻有数万个不同的品种", "gene"], person: ["同一种群中，个体的基因组成各不相同", "gene"],
  plants: ["我国有高等植物 3 万多种", "species"], forest: ["一片森林中生活着鸟、兽、昆虫等许多种生物", "species"],
  biome: ["地球上有森林、草原、荒漠、湿地、海洋等生态系统", "eco"],
} as const;
export const HISTORY = {
  pro: "原核生物出现", euk: "真核生物出现", sex: "有性生殖出现，生物进化的速度明显加快", cambrian: "寒武纪生物大爆发", land: "生物登陆，陆地生态系统逐渐形成",
} as const;
export const HISTORY_ORDER = Object.keys(HISTORY) as (keyof typeof HISTORY)[];
