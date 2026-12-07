/** 第18章 生物的多样性：分类等级、二歧检索表、草履虫、植物与动物类群。 */
import { pick, shuffle } from "../rng";

export const RANKS = ["界", "门", "纲", "目", "科", "属", "种"] as const;

/** 二歧检索表：每一步按特征二选一，走到叶子即为生物 */
export const ANIMAL_TRAITS = {
  locust: { name: "蝗虫", traits: "身体分节，有外骨骼，没有脊柱" }, carp: { name: "鲫鱼", traits: "有脊柱，体温不恒定，终生生活在水中，用鳃呼吸" },
  frog: { name: "青蛙", traits: "有脊柱，体温不恒定，皮肤裸露湿润，幼体用鳃呼吸" }, snake: { name: "蛇", traits: "有脊柱，体温不恒定，体表覆盖角质鳞片，用肺呼吸" },
  pigeon: { name: "家鸽", traits: "有脊柱，体温恒定，体表被覆羽毛" }, rabbit: { name: "家兔", traits: "有脊柱，体温恒定，体表被毛，胎生哺乳" },
} as const;
export type KeyAnimal = keyof typeof ANIMAL_TRAITS;
export interface KeyStep { q: string; yes: string | KeyAnimal; no: string | KeyAnimal }
export const KEY: Record<string, KeyStep> = {
  k1: { q: "1. 体内有脊柱吗？", yes: "k2", no: "locust" },
  k2: { q: "2. 体温恒定吗？", yes: "k3", no: "k4" },
  k3: { q: "3. 体表被覆羽毛吗？", yes: "pigeon", no: "rabbit" },
  k4: { q: "4. 终生生活在水中、用鳃呼吸吗？", yes: "carp", no: "k5" },
  k5: { q: "5. 皮肤裸露、湿润吗？", yes: "frog", no: "snake" },
};
export const keyTarget = (seed: number): KeyAnimal => pick(Object.keys(ANIMAL_TRAITS) as KeyAnimal[], seed + 3);
/** 走到目标需要的答案序列（true = 是） */
export function keyPath(target: KeyAnimal): boolean[] {
  const walk = (node: string, acc: boolean[]): boolean[] | null => {
    if (node === target) return acc;
    const s = KEY[node]; if (!s) return null;
    return walk(s.yes, [...acc, true]) ?? walk(s.no, [...acc, false]);
  };
  return walk("k1", [])!;
}
/** 亲缘关系：同属的两种生物共同特征最多 */
export const TAXA = {
  tiger: { name: "虎", genus: "豹属", family: "猫科", order: "食肉目" }, leopard: { name: "豹", genus: "豹属", family: "猫科", order: "食肉目" },
  cat: { name: "家猫", genus: "猫属", family: "猫科", order: "食肉目" }, dog: { name: "狗", genus: "犬属", family: "犬科", order: "食肉目" },
  wolf: { name: "狼", genus: "犬属", family: "犬科", order: "食肉目" }, fox: { name: "赤狐", genus: "狐属", family: "犬科", order: "食肉目" },
} as const;
export type Taxon = keyof typeof TAXA;
export const RELATION_QS: { focus: Taxon; options: Taxon[]; answer: Taxon }[] = [
  { focus: "tiger", options: ["leopard", "cat", "dog"], answer: "leopard" },
  { focus: "dog", options: ["wolf", "fox", "cat"], answer: "wolf" },
];
export const relationQ = (seed: number) => pick(RELATION_QS, seed + 5);

/** 草履虫结构 */
export const PARAMECIUM = {
  cilia: { name: "纤毛", use: "摆动使草履虫在水中旋转前进" }, groove: { name: "口沟", use: "把细菌和有机碎屑摄入体内" },
  vacuole: { name: "食物泡", use: "消化食物" }, contractile: { name: "伸缩泡", use: "收集体内多余的水分和废物，排出体外" },
  macro: { name: "大核", use: "控制细胞的生命活动" }, pellicle: { name: "表膜", use: "氧气进入、二氧化碳排出" },
} as const;
export type ParaPart = keyof typeof PARAMECIUM;
export const paraTargets = (seed: number) => shuffle(Object.keys(PARAMECIUM) as ParaPart[], seed + 9).slice(0, 4);
/** 趋性：对盐粒逃避，对肉汁趋向 */
export const STIMULI = { salt: ["盐粒", "away"], broth: ["肉汁", "toward"] } as const;
export type Stimulus = keyof typeof STIMULI;
export const stimulus = (seed: number): Stimulus => pick(["salt", "broth"] as const, seed + 1);
export const TAXIS = { away: "逃避刺激，游向另一侧", toward: "趋向刺激，聚集过来" } as const;
/** 一群草履虫在 t 秒后的横坐标（0～100，刺激在右侧 100 处） */
export function swarm(seed: number, s: Stimulus | null, t: number) {
  const r = (i: number) => ((i * 7919 + seed * 31) % 1000) / 1000;
  return Array.from({ length: 24 }, (_, i) => {
    const x0 = 20 + r(i) * 60, drift = s === null ? 0 : (STIMULI[s][1] === "toward" ? 1 : -1) * Math.min(1, t / 10) * (35 + r(i + 50) * 15);
    return Math.round(Math.max(4, Math.min(96, x0 + drift)));
  });
}
export const PROTISTS = { chlamy: ["衣藻：有叶绿体，能进行光合作用", "algae"], diatom: ["硅藻：有叶绿体，外面有硅质的壳", "algae"], para: ["草履虫：没有叶绿体，靠摄取食物生活", "protozoa"], amoeba: ["变形虫：没有叶绿体，靠伸出伪足运动和取食", "protozoa"], plasmodium: ["疟原虫：寄生在人体血细胞中", "protozoa"] } as const;
export const PROTIST_KINDS = { algae: "单细胞藻类", protozoa: "原生动物" } as const;

/** 植物五大类群 */
export const PLANT_GROUPS = { algae: "藻类", moss: "苔藓植物", fern: "蕨类植物", gymno: "裸子植物", angio: "被子植物" } as const;
export type PlantGroup = keyof typeof PLANT_GROUPS;
export const PLANTS = {
  kelp: ["海带", "algae"], spirogyra: ["水绵", "algae"], funaria: ["葫芦藓", "moss"], marchantia: ["地钱", "moss"], nephrolepis: ["肾蕨", "fern"],
  selaginella: ["卷柏", "fern"], pine: ["松", "gymno"], ginkgo: ["银杏", "gymno"], peach: ["桃", "angio"], rice: ["水稻", "angio"],
} as const;
export const plantSet = (seed: number) => shuffle(Object.keys(PLANTS) as (keyof typeof PLANTS)[], seed + 15).slice(0, 7);
export const FEATURES = { root: "有真正的根", stemLeaf: "有茎和叶", vessel: "有输导组织", seed: "用种子繁殖", fruit: "种子外有果皮（有果实）" } as const;
export type Feature = keyof typeof FEATURES;
export const PLANT_MATRIX: Record<PlantGroup, Feature[]> = {
  algae: [], moss: ["stemLeaf"], fern: ["root", "stemLeaf", "vessel"], gymno: ["root", "stemLeaf", "vessel", "seed"], angio: ["root", "stemLeaf", "vessel", "seed", "fruit"],
};
/** 苔藓长势（0～100）随二氧化硫浓度下降 */
export const mossHealth = (so2: number) => Math.round(Math.max(0, 100 - so2 * 1.6));

/** 动物类群 */
export const ANIMAL_GROUPS = { invert: "无脊椎动物", fish: "鱼类", amphibian: "两栖类", reptile: "爬行类", bird: "鸟类", mammal: "哺乳类" } as const;
export const ANIMALS = {
  jellyfish: ["水母", "invert"], earthworm: ["蚯蚓", "invert"], snail: ["蜗牛", "invert"], shark: ["鲨鱼", "fish"], seahorse: ["海马", "fish"], salamander: ["大鲵（娃娃鱼）", "amphibian"],
  toad: ["蟾蜍", "amphibian"], turtle: ["龟", "reptile"], crocodile: ["扬子鳄", "reptile"], penguin: ["企鹅", "bird"], bat: ["蝙蝠", "mammal"], whale: ["鲸", "mammal"],
} as const;
export const animalSet = (seed: number) => shuffle(Object.keys(ANIMALS) as (keyof typeof ANIMALS)[], seed + 19).slice(0, 8);
/** 鱼鳍：束缚后游动出现的问题，对应鳍的作用 */
export const FINS = { tail: ["尾鳍", "drive"], dorsal: ["背鳍", "balance"], pectoral: ["胸鳍", "turn"] } as const;
export const FIN_USES = { drive: "产生前进的动力，控制方向", balance: "保持身体平衡，防止侧翻", turn: "协助保持平衡和转换方向" } as const;
export type Fin = keyof typeof FINS;
export const FIN_EFFECT: Record<Fin, string> = { tail: "游得很慢，难以转向", dorsal: "身体左右摇晃，容易侧翻", pectoral: "转向困难，身体有些不稳" };
export const BIRD_FEATURES = {
  shape: { name: "身体呈流线型", use: "减小飞行时的空气阻力" }, wing: { name: "前肢变成翼", use: "扇动产生升力" },
  muscle: { name: "胸肌发达", use: "牵动两翼完成飞行动作" }, bone: { name: "长骨中空", use: "减轻体重" }, sac: { name: "有气囊辅助肺呼吸", use: "双重呼吸，提供充足的氧气" },
} as const;
export type BirdFeature = keyof typeof BIRD_FEATURES;
export const birdTargets = (seed: number) => shuffle(Object.keys(BIRD_FEATURES) as BirdFeature[], seed + 21);
