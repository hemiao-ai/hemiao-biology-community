/** 遗传速算：一对基因的遗传图解、由后代推亲代、再生一个孩子的概率、生男生女。概率用分数文字作答 */
import { int, pick, rng } from "../rng";
import { makeEngine, options } from "./base";

const TRAITS = [
  { gene: "D", dom: "高茎", rec: "矮茎", who: "豌豆" }, { gene: "A", dom: "双眼皮", rec: "单眼皮", who: "人" },
  { gene: "B", dom: "能卷舌", rec: "不能卷舌", who: "人" }, { gene: "R", dom: "圆粒", rec: "皱粒", who: "豌豆" },
] as const;
type Trait = (typeof TRAITS)[number];
const GENOS = (t: Trait) => [`${t.gene}${t.gene}`, `${t.gene}${t.gene.toLowerCase()}`, `${t.gene.toLowerCase()}${t.gene.toLowerCase()}`];
const FRACS = ["0", "1/4", "1/2", "3/4", "1"];
/** 后代中 aa 的比例（四分之几） */
function recessiveQuarters(p: string, q: string) {
  const gametes = (g: string) => [g[0], g[1]];
  let n = 0;
  for (const a of gametes(p)) for (const b of gametes(q)) if (a === a.toLowerCase() && b === b.toLowerCase()) n++;
  return n;
}
const frac = (quarters: number) => ["0", "1/4", "1/2", "3/4", "1"][quarters];
const cross = (p: string, q: string) => `${p} × ${q}`;

export interface GeneticsBody { prompt: string; answer: string; choices: string[]; explain: string; lesson: string }

export const GENETICS_ENGINE = makeEngine<GeneticsBody>("genetics", "2026-12-04.1", (seed, index, stage) => {
  const r = rng(seed), t = pick(TRAITS, int(r, 0, 99)), [AA, Aa, aa] = GENOS(t), lesson = "bsd-g8a/c16s3", o = int(r, 0, 9999);
  const head = `${t.who}的${t.dom}（${t.gene}）对${t.rec}（${t.gene.toLowerCase()}）为显性。`;
  // 题型按题号轮换，避免一局里撞题
  const kind = ([["rec", "dom", "sex", "dom", "rec"], ["parents", "offspring", "rec", "parents", "dom"], ["again", "againBoy", "sex2", "againGirl", "again"]] as const)[stage][index % 5];
  if (kind === "rec" || kind === "dom") {
    const p = pick([AA, Aa, aa], int(r, 0, 9)), q = pick([Aa, aa], int(r, 0, 9)), rq = recessiveQuarters(p, q), ans = frac(kind === "rec" ? rq : 4 - rq);
    return { prompt: `${head}亲代 ${cross(p, q)}，后代中${kind === "rec" ? t.rec : t.dom}所占的比例是？`, answer: ans, choices: options(ans, FRACS, o, 5),
      explain: `${p} 产生的生殖细胞是 ${[...new Set(p)].join("、")}，${q} 产生 ${[...new Set(q)].join("、")}，组合后 ${aa} 占 ${frac(rq)}，所以${t.rec}占 ${frac(rq)}、${t.dom}占 ${frac(4 - rq)}。`, lesson };
  }
  if (kind === "sex" || kind === "sex2") {
    const qs = kind === "sex"
      ? [["一对夫妇第一胎生了女孩，第二胎生男孩的概率是？", "1/2", "每次生育时，精子带 X 或 Y 的概率各一半，与前一胎无关，生男孩的概率仍是 1/2。"],
        ["决定一个孩子是男孩还是女孩的，是哪一种生殖细胞？", "精子", "卵细胞都含 X 染色体；精子含 X 或 Y。含 Y 的精子与卵细胞结合就发育成男孩。"],
        ["男性体细胞中的一对性染色体是？", "XY", "男性是 XY，女性是 XX。"]]
      : [["一位男性的 Y 染色体来自他的？", "父亲", "儿子的 Y 染色体只能来自父亲；X 染色体来自母亲。"],
        ["一对夫妇已有两个女孩，再生一个孩子是男孩的概率是？", "1/2", "每一胎都是独立的，生男生女的概率都是 1/2。"]];
    const [prompt, answer, explain] = pick(qs, int(r, 0, 99));
    const pool: Record<string, string[]> = { "1/2": ["1/4", "1", "0", "3/4"], 精子: ["卵细胞", "精子和卵细胞都有可能", "受精卵"], XY: ["XX", "YY", "X"], 父亲: ["母亲", "父亲或母亲", "祖母"] };
    return { prompt, answer, choices: options(answer, pool[answer], o, 4),
      explain, lesson: "bsd-g8a/c16s4" };
  }
  if (kind === "parents") {
    const ans = `${Aa} 和 ${Aa}`;
    return { prompt: `${head}一对${t.dom}的亲代生出了${t.rec}的后代，亲代的基因组成是？`, answer: ans, choices: options(ans, [`${AA} 和 ${AA}`, `${AA} 和 ${Aa}`, `${aa} 和 ${aa}`, `${AA} 和 ${aa}`], o),
      explain: `后代是${t.rec}（${aa}），两个 ${t.gene.toLowerCase()} 分别来自父母；父母又都表现为${t.dom}，所以都是 ${Aa}。`, lesson };
  }
  if (kind === "offspring") {
    const ans = `全部是 ${Aa}`;
    return { prompt: `${head}亲代 ${cross(AA, aa)}，后代的基因组成是？`, answer: ans, choices: options(ans, [`全部是 ${AA}`, `全部是 ${aa}`, `${AA} 和 ${aa} 各一半`, `${AA}、${Aa}、${aa} = 1:2:1`], o),
      explain: `${AA} 只产生 ${t.gene}，${aa} 只产生 ${t.gene.toLowerCase()}，后代全部是 ${Aa}，都表现为${t.dom}。`, lesson };
  }
  const disease = pick(["白化病", "先天性聋哑", "苯丙酮尿症"], int(r, 0, 99)), sexed = kind !== "again", who = kind === "againBoy" ? "男孩" : "女孩", ans = sexed ? "1/8" : "1/4";
  return { prompt: `${disease}是隐性遗传病。一对表现正常的夫妇生了一个患${disease}的孩子，他们再生一个${sexed ? `患病${who}` : "患病孩子"}的概率是？`, answer: ans,
    choices: options(ans, ["1/2", "1/4", "1/8", "3/4", "0"], o, 4), explain: `父母都是 Aa，孩子是 aa 的概率为 1/4${sexed ? `；同时要是${who}（1/2），所以是 1/4 × 1/2 = 1/8` : ""}。近亲结婚会增大隐性遗传病的发病风险。`, lesson: "bsd-g8a/c16s6" };
});
