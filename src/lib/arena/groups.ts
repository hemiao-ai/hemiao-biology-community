/** 类群速分：把生物归入类群，第三段只给特征判断类群。资料按北师大版八下第 18 章整理，待审校 */
import { int, pick, rng } from "../rng";
import { makeEngine, options } from "./base";

export const PLANT_GROUPS = ["藻类", "苔藓植物", "蕨类植物", "裸子植物", "被子植物"] as const;
export const ANIMAL_GROUPS = ["鱼类", "两栖类", "爬行类", "鸟类", "哺乳类"] as const;
export const INVERT_GROUPS = ["刺胞动物", "环节动物", "软体动物", "节肢动物"] as const;

const PLANTS: Record<(typeof PLANT_GROUPS)[number], string[]> = {
  藻类: ["海带", "紫菜", "水绵", "衣藻", "石花菜"], 苔藓植物: ["葫芦藓", "地钱", "墙藓"], 蕨类植物: ["肾蕨", "铁线蕨", "卷柏", "贯众", "桫椤"],
  裸子植物: ["银杏", "松", "苏铁", "侧柏", "水杉"], 被子植物: ["桃", "水稻", "玉米", "向日葵", "大豆"],
};
/** 第二段混入名字容易误导的生物：鲸、鲍鱼、娃娃鱼（大鲵）、鳄鱼、海马、鸭嘴兽 */
const ANIMALS: Record<(typeof ANIMAL_GROUPS)[number], string[]> = {
  鱼类: ["鲫鱼", "鲨鱼", "海马", "带鱼"], 两栖类: ["青蛙", "蟾蜍", "大鲵（娃娃鱼）", "蝾螈"], 爬行类: ["蜥蜴", "龟", "蛇", "扬子鳄"],
  鸟类: ["家鸽", "企鹅", "鸵鸟", "丹顶鹤"], 哺乳类: ["鲸", "蝙蝠", "鸭嘴兽", "家兔", "海豚"],
};
const FEATURES: [string, string][] = [
  ["没有根、茎、叶的分化，多生活在水中", "藻类"], ["有茎和叶，只有假根，没有输导组织", "苔藓植物"], ["有根、茎、叶和输导组织，用孢子繁殖", "蕨类植物"],
  ["用种子繁殖，种子裸露，外面没有果皮包被", "裸子植物"], ["用种子繁殖，种子外面有果皮包被", "被子植物"],
  ["身体呈辐射对称，有口无肛门", "刺胞动物"], ["身体由许多相似的环状体节构成", "环节动物"], ["身体柔软，有外套膜，大多有贝壳", "软体动物"],
  ["体表有外骨骼，身体和附肢都分节", "节肢动物"], ["生活在水中，用鳃呼吸，用鳍游泳", "鱼类"], ["幼体在水中用鳃呼吸，成体用肺呼吸、皮肤辅助", "两栖类"],
  ["体表有鳞片或甲，在陆地产卵，卵有坚韧的卵壳", "爬行类"], ["体表被覆羽毛，前肢变成翼，体温恒定", "鸟类"], ["体表被毛，胎生、哺乳，体温恒定", "哺乳类"],
];
const ALL_GROUPS = [...PLANT_GROUPS, ...INVERT_GROUPS, ...ANIMAL_GROUPS];
const plantNote: Record<string, string> = { 藻类: "藻类没有根、茎、叶的分化。", 苔藓植物: "苔藓植物有茎和叶，只有假根，没有输导组织，可作空气污染的指示植物。", 蕨类植物: "蕨类植物有真正的根、茎、叶和输导组织，用孢子繁殖。", 裸子植物: "裸子植物的种子裸露，没有果皮包被。", 被子植物: "被子植物的种子外有果皮包被，形成果实。" };
const animalNote: Record<string, string> = { 鱼类: "鱼类终生生活在水中，用鳃呼吸，用鳍游泳。", 两栖类: "两栖类幼体生活在水中用鳃呼吸，成体用肺呼吸、皮肤辅助。", 爬行类: "爬行类体表有鳞片或甲，在陆地产卵，是真正的陆生脊椎动物。", 鸟类: "鸟类体表被覆羽毛，前肢变成翼，体温恒定。", 哺乳类: "哺乳类胎生、哺乳（鸭嘴兽卵生但哺乳），体温恒定；鲸、海豚生活在水中也是哺乳类。" };

export interface GroupBody { card: string; feature: boolean; prompt: string; answer: string; choices: string[]; explain: string; lesson: string }

export const GROUPS_ENGINE = makeEngine<GroupBody>("groups", "2026-12-04.1", (seed, _index, stage) => {
  const r = rng(seed);
  if (stage === 2) {
    const [feature, group] = pick(FEATURES, int(r, 0, 999));
    const near = PLANT_GROUPS.includes(group as never) ? PLANT_GROUPS : INVERT_GROUPS.includes(group as never) ? INVERT_GROUPS : ANIMAL_GROUPS;
    return { card: feature, feature: true, prompt: "具有这些特征的生物属于？", answer: group, choices: options(group, [...near, ...ALL_GROUPS], int(r, 0, 9999)),
      explain: plantNote[group] ?? animalNote[group] ?? `${feature}，这是${group}的主要特征。`, lesson: PLANT_GROUPS.includes(group as never) ? "bsd-g8b/c18s3" : "bsd-g8b/c18s4" };
  }
  const table: Record<string, string[]> = stage === 0 ? PLANTS : ANIMALS, groups = Object.keys(table);
  const group = pick(groups, int(r, 0, 999)), card = pick(table[group], int(r, 0, 999));
  return { card, feature: false, prompt: `${card}属于哪一类？`, answer: group, choices: options(group, groups, int(r, 0, 9999), 5),
    explain: (stage === 0 ? plantNote : animalNote)[group], lesson: stage === 0 ? "bsd-g8b/c18s3" : "bsd-g8b/c18s4" };
});
