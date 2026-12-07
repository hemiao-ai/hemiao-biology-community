/** 第15章 生殖和发育：人的生殖与青春期生长、昆虫和两栖类的发育、鸟卵结构、植物的有性与无性生殖。 */
import { int, pick, rng, shuffle } from "../rng";

export const ORGANS = { ovary: "卵巢", oviduct: "输卵管", uterus: "子宫", vagina: "阴道" } as const;
export type Organ = keyof typeof ORGANS;
export const HUMAN_EVENTS = {
  egg: ["产生卵细胞，分泌雌性激素", "ovary"], fert: ["精子与卵细胞结合，形成受精卵", "oviduct"],
  implant: ["胚泡植入子宫内膜（怀孕开始）", "uterus"], grow: ["胎儿发育，通过胎盘与母体交换物质", "uterus"], birth: ["胎儿和胎盘从母体产出（分娩）", "vagina"],
} as const;
export type HumanEvent = keyof typeof HUMAN_EVENTS;
/** 胎盘物质交换方向 */
export const EXCHANGE = { oxygen: ["氧气", "toFetus"], food: ["营养物质", "toFetus"], co2: ["二氧化碳", "toMother"], waste: ["代谢废物", "toMother"] } as const;
export const DIRS = { toFetus: "母体 → 胎儿", toMother: "胎儿 → 母体" } as const;

/** 青春期身高增长速度（厘米/年）。生长突增高峰：女孩早约 2 年。峰值年龄由种子决定 */
export function peakAges(seed: number) {
  const r = rng(seed + 81), d = [-0.5, 0, 0.5];
  return { girl: 11.5 + d[int(r, 0, 2)], boy: 13.5 + d[int(r, 0, 2)] };
}
export function heightSpeed(age: number, peak: number, top: number) {
  const base = age < peak ? 5.5 : Math.max(0.5, 5.5 - (age - peak) * 1.6), bump = Math.max(0, 1 - Math.abs(age - peak) / 1.6);
  return Math.round((base + (top - 5.5) * bump) * 10) / 10;
}
export const AGES = Array.from({ length: 23 }, (_, i) => 7 + i * 0.5);

/** 昆虫生活史：完全变态有蛹期，不完全变态没有 */
export const INSECTS = {
  silkworm: { name: "家蚕", stages: ["卵", "幼虫", "蛹", "成虫"], complete: true },
  butterfly: { name: "菜粉蝶", stages: ["卵", "幼虫", "蛹", "成虫"], complete: true },
  locust: { name: "蝗虫", stages: ["卵", "若虫", "成虫"], complete: false },
  cricket: { name: "蟋蟀", stages: ["卵", "若虫", "成虫"], complete: false },
} as const;
export type Insect = keyof typeof INSECTS;
export const insectPair = (seed: number): [Insect, Insect] => shuffle([pick(["silkworm", "butterfly"] as const, seed), pick(["locust", "cricket"] as const, seed + 1)], seed + 2) as [Insect, Insect];
export const STAGE_CARDS = ["卵", "幼虫", "若虫", "蛹", "成虫"] as const;

export const FROG_STAGES = { tadpole: "蝌蚪", adult: "成蛙" } as const;
export const FROG_TRAITS = { gill: ["用鳃呼吸", "tadpole"], tail: ["有尾，只能生活在水中", "tadpole"], lung: ["用肺呼吸，皮肤辅助呼吸", "adult"], limbs: ["四肢发达，能在陆地上跳跃", "adult"] } as const;

/** 鸟卵结构，坐标为剖面示意图（viewBox 0 0 300 200）中的热区 */
export const EGG_PARTS = {
  shell: { name: "卵壳", use: "保护内部结构，上面有气孔" },
  membrane: { name: "卵壳膜", use: "紧贴卵壳内侧，起保护作用" },
  air: { name: "气室", use: "储存空气，为胚胎发育提供氧气" },
  white: { name: "卵白", use: "含有水分和营养物质，起保护作用" },
  yolk: { name: "卵黄", use: "胚胎发育的主要营养来源" },
  disc: { name: "胚盘", use: "含有细胞核，受精后可发育成胚胎" },
  chalaza: { name: "系带", use: "固定卵黄的位置" },
} as const;
export type EggPart = keyof typeof EGG_PARTS;
export const eggTargets = (seed: number) => shuffle(Object.keys(EGG_PARTS) as EggPart[], seed + 13).slice(0, 4);

/** 植物生殖方式 */
export const PLANT_WAYS = {
  seed: ["用种子繁殖小麦", "sexual"], cutting: ["剪一段葡萄枝条扦插", "asexual"], graft: ["把苹果枝条嫁接到海棠上", "asexual"],
  layer: ["把石榴枝条压入土中生根（压条）", "asexual"], tissue: ["用组织培养快速繁殖兰花", "asexual"], tuber: ["用带芽眼的马铃薯块茎种植", "asexual"],
} as const;
export const WAY_KINDS = { sexual: "有性生殖", asexual: "无性生殖" } as const;

/** 嫁接：接穗形成层圆半径 18，砧木形成层圆半径 26；接穗偏到一侧、两者形成层内切时接触最好 */
export const SCION_R = 18;
export const STOCK_R = 26;
export const GRAFT_TOL = 2;
export const graftOk = (dx: number) => Math.abs(Math.abs(dx) - (STOCK_R - SCION_R)) <= GRAFT_TOL;
export const SCIONS = ["红富士苹果", "国光苹果", "嘎啦苹果"] as const;
export const scion = (seed: number) => pick(SCIONS, seed + 4);
export const STOCK = "海棠（山荆子）";

/** 扦插枝条：带节、下端斜切、上端平切、保留少量叶片的最好 */
export interface Cutting { node: boolean; slant: boolean; leaves: "few" | "many" }
const CUTS: Cutting[] = [{ node: true, slant: true, leaves: "few" }, { node: false, slant: true, leaves: "few" }, { node: true, slant: false, leaves: "few" }, { node: true, slant: true, leaves: "many" }];
export const cuttings = (seed: number) => shuffle(CUTS, seed + 21);
export const goodCutting = (c: Cutting) => c.node && c.slant && c.leaves === "few";
