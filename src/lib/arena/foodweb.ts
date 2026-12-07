/** 食物网推演：从一张“谁吃谁”的总表里按种子挑物种，组成食物网；数食物链、找顶端生物、辨认写法、推断数量变化 */
import { int, pick, rng, shuffle } from "../rng";
import { makeEngine, options } from "./base";

export type Sp = "grass" | "rabbit" | "mouse" | "insect" | "frog" | "bird" | "snake" | "fox" | "hawk";
export const NAMES: Record<Sp, string> = { grass: "草", rabbit: "兔", mouse: "鼠", insect: "食草昆虫", frog: "青蛙", bird: "食虫鸟", snake: "蛇", fox: "狐", hawk: "鹰" };
const EATS: [Sp, Sp][] = [["grass", "rabbit"], ["grass", "mouse"], ["grass", "insect"], ["insect", "frog"], ["insect", "bird"], ["frog", "snake"], ["mouse", "snake"],
  ["mouse", "fox"], ["rabbit", "fox"], ["mouse", "hawk"], ["rabbit", "hawk"], ["snake", "hawk"], ["bird", "hawk"]];
export interface Web { species: Sp[]; edges: [Sp, Sp][] }

export function makeWeb(seed: number): Web {
  const r = rng(seed);
  for (let attempt = 0; ; attempt++) {
    const keep = new Set<Sp>(["grass"]);
    for (const s of shuffle(["rabbit", "mouse", "insect"] as Sp[], int(r, 0, 9999)).slice(0, int(r, 2, 3))) keep.add(s);
    for (const s of ["frog", "bird", "snake", "fox", "hawk"] as Sp[]) if (r() < 0.7) keep.add(s);
    // 只保留有食物来源的消费者（按营养级顺序逐层检查）
    for (const s of ["frog", "bird", "snake", "fox", "hawk"] as Sp[]) if (keep.has(s) && !EATS.some(([a, b]) => b === s && keep.has(a))) keep.delete(s);
    const species = (Object.keys(NAMES) as Sp[]).filter(s => keep.has(s)), edges = EATS.filter(([a, b]) => keep.has(a) && keep.has(b));
    const web = { species, edges }, n = chains(web).length;
    if ((n >= 3 && n <= 7) || attempt > 40) return web;
  }
}
export function chains(web: Web) {
  const out: Sp[][] = [];
  const walk = (path: Sp[]) => { const next = web.edges.filter(([a]) => a === path.at(-1)).map(([, b]) => b); if (!next.length) out.push(path); next.forEach(n => walk([...path, n])); };
  walk(["grass"]);
  return out.filter(c => c.length > 1);
}
export const tops = (web: Web) => web.species.filter(s => s !== "grass" && !web.edges.some(([a]) => a === s));
const fmt = (c: Sp[]) => c.map(s => NAMES[s]).join("→");

export interface FoodwebBody { web: Web; prompt: string; answer: string; choices: string[]; explain: string; lesson: string }

export const FOODWEB_ENGINE = makeEngine<FoodwebBody>("foodweb", "2026-12-04.1", (seed, index, stage) => {
  const r = rng(seed), web = makeWeb(int(r, 1, 999_999)), all = chains(web), lesson = "bsd-g8b/c20s3";
  const kind = stage === 0 ? (index % 2 ? "top" : "count") : stage === 1 ? "chain" : "change";
  if (kind === "count") {
    const n = all.length;
    return { web, prompt: "这个食物网中一共有几条食物链？", answer: `${n} 条`, choices: options(`${n} 条`, [n - 1, n + 1, n + 2, n - 2].filter(v => v > 0).map(v => `${v} 条`), int(r, 0, 9999)),
      explain: `从草出发，沿箭头走到没有箭头指出的生物为止：${all.map(fmt).join("；")}。`, lesson };
  }
  if (kind === "top") {
    const top = pick(tops(web), int(r, 0, 99)), others = web.species.filter(s => !tops(web).includes(s));
    return { web, prompt: "下列生物中，处在食物链最顶端（不被其他生物吃）的是？", answer: NAMES[top], choices: options(NAMES[top], others.map(s => NAMES[s]), int(r, 0, 9999)),
      explain: `${NAMES[top]}只吃别的生物，没有箭头从它指出去，处在食物链的最顶端；有毒物质沿食物链积累，它体内最多。`, lesson };
  }
  if (kind === "chain") {
    const c = pick(all, int(r, 0, 99)), wrong = [[...c].reverse().map(s => NAMES[s]).join("→"), fmt(c.slice(1)), `${fmt(c)}→细菌`, `阳光→${fmt(c)}`];
    return { web, prompt: "下列食物链的写法正确的是？", answer: fmt(c), choices: options(fmt(c), wrong, int(r, 0, 9999)),
      explain: "食物链从生产者开始，箭头指向吃它的生物；不包括分解者（如细菌、真菌）和非生物部分（如阳光）。", lesson };
  }
  // 数量变化：捕杀捕食者 → 被捕食者增加；只以某种生物为食的捕食者，在食物减少后减少
  const sole = web.edges.filter(([, b]) => web.edges.filter(([, b2]) => b2 === b).length === 1);
  if (sole.length && r() < 0.5) {
    const [prey, pred] = pick(sole, int(r, 0, 99));
    return { web, prompt: `如果${NAMES[prey]}的数量大量减少，短时间内${NAMES[pred]}的数量会？`, answer: "减少", choices: ["增加", "减少", "基本不变"],
      explain: `在这个食物网里，${NAMES[pred]}只吃${NAMES[prey]}，食物减少后它会因缺少食物而减少。`, lesson: "bsd-g8b/c20s4" };
  }
  const [prey, pred] = pick(web.edges.filter(([a]) => a !== "grass"), int(r, 0, 99)) ?? web.edges[0];
  return { web, prompt: `如果人们大量捕杀${NAMES[pred]}，短时间内${NAMES[prey]}的数量会？`, answer: "增加", choices: ["增加", "减少", "基本不变"],
    explain: `${NAMES[pred]}以${NAMES[prey]}为食，捕食者减少后，${NAMES[prey]}被吃得少了，短时间内会增加（之后又会因食物不足等原因减少）。`, lesson: "bsd-g8b/c20s4" };
});
