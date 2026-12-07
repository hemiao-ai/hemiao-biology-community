/**
 * 教材目录：北师大版 2024 初中生物学四册、人教版 2019 高中生物学五册（必修 1、2，选择性必修 1、2、3）。
 * 依据公开网页目录整理，待用教材 PDF 复核；知识点 ID 发布后不得重新编号。高中各章的“探究·实践”项目课暂不做，不列入目录。
 */
export interface Point { id: string; title: string; kind: "lesson" | "project"; section?: string }
export interface Chapter { id: string; no: string; title: string; points: Point[] }
export type Stage = "初中" | "高中";
/** edition 是封面上的版本名；topic 是高中分册的主题（封面上的副标题） */
export interface Book { id: string; title: string; short: string; grade: string; theme: string; color: string; chapters: Chapter[]; stage: Stage; edition: string; topic?: string }

/** 一节可以拆成多个知识点：[节标题, [知识点…]]，ID 形如 c2s1k1 */
type Item = string | [string, string[]];
const chapter = (id: string, no: string, title: string, items: Item[]): Chapter => ({
  id, no, title, points: items.flatMap((t, i): Point[] => typeof t === "string" ? [{ id: `${id}s${i + 1}`, title: t, kind: "lesson" }]
    : t[1].map((k, j) => ({ id: `${id}s${i + 1}k${j + 1}`, title: k, kind: "lesson", section: t[0] }))),
});
/** 跨学科实践活动做成项目课，不计入掌握度 */
const activities = (titles: string[]): Chapter => ({ id: "a", no: "实践", title: "跨学科实践活动", points: titles.map((t, i) => ({ id: `as${i + 1}`, title: t, kind: "project" })) });

export const BOOKS: Book[] = [
  { id: "bsd-g7a", title: "北师大版 七年级上册", short: "七上", grade: "七年级", theme: "细胞与植物的生活", color: "#3f7d3a", stage: "初中", edition: "北师大版", chapters: [
    chapter("c1", "第1章", "认识生物和生物学", ["形形色色的生物", "生物学是探索生命的科学", "生物学研究的基本方法"]),
    chapter("c2", "第2章", "细胞", [["细胞的基本结构和功能", ["练习使用显微镜", "动植物细胞的结构"]], "细胞是生命活动的单位"]),
    chapter("c3", "第3章", "生物体的结构层次", ["细胞通过分裂而增殖", "细胞分化形成组织", "生物体的器官、系统"]),
    chapter("c4", "第4章", "绿色开花植物的生活方式", ["光合作用", "呼吸作用", "吸收作用", "运输作用", "蒸腾作用", "植物在生物圈中的作用"]),
    chapter("c5", "第5章", "绿色开花植物的生活史", ["种子萌发形成幼苗", "营养器官的生长", "生殖器官的生长"]),
    activities(["栽培番茄，观察并描绘其一生的变化", "无土栽培一种植物"]),
  ] },
  { id: "bsd-g7b", title: "北师大版 七年级下册", short: "七下", grade: "七年级", theme: "人体的结构和生理", color: "#b4483c", stage: "初中", edition: "北师大版", chapters: [
    chapter("c6", "第6章", "人体的营养", ["人类的食物", "食物的消化和营养物质的吸收", "合理膳食与食品安全"]),
    chapter("c7", "第7章", "人体的物质运输", ["血液", "血液循环"]),
    chapter("c8", "第8章", "人体的能量供应", ["食物中能量的释放", "人体细胞获得氧气的过程"]),
    chapter("c9", "第9章", "人体代谢废物的排出", ["人体产生的代谢废物", "尿的形成与排出", "皮肤与汗液分泌"]),
    chapter("c10", "第10章", "人体的自我调节", ["神经系统与神经调节", "感受器和感觉器官", "激素调节"]),
    chapter("c11", "第11章", "人体的运动", ["人体的骨骼", "人体的骨骼肌", "运动的形成"]),
    activities(["自制实验装置，认识吸烟有害健康", "制作可调节的成像模型模拟眼球成像"]),
  ] },
  { id: "bsd-g8a", title: "北师大版 八年级上册", short: "八上", grade: "八年级", theme: "健康地生活与生命的延续", color: "#6b4ea0", stage: "初中", edition: "北师大版", chapters: [
    chapter("c12", "第12章", "微生物与人的生活", ["微生物的特点和主要类型", "微生物与人类的关系"]),
    chapter("c13", "第13章", "传染病及其预防", ["预防传染病", "人体免疫"]),
    chapter("c14", "第14章", "健康的生活方式", ["健康及其条件", "当代主要疾病和预防"]),
    chapter("c15", "第15章", "生物的生殖和发育", ["人的生殖和发育", "动物的生殖和发育", "植物的生殖方式"]),
    chapter("c16", "第16章", "生物的遗传和变异", ["遗传和变异现象", "性状遗传的物质基础", "性状遗传有一定的规律性", "性别和性别决定", "遗传与转基因技术", "遗传病与人类健康"]),
    activities(["制作泡菜并检测亚硝酸盐含量的变化", "自制人工孵化箱孵化鸡卵"]),
  ] },
  { id: "bsd-g8b", title: "北师大版 八年级下册", short: "八下", grade: "八年级", theme: "生物的多样性与生物与环境", color: "#1f7a86", stage: "初中", edition: "北师大版", chapters: [
    chapter("c17", "第17章", "生命的发生和发展", ["生命的起源", "生物的进化", "人类的起源"]),
    chapter("c18", "第18章", "生物的多样性", ["生物的分类", "原生生物的主要类群", "植物的主要类群", "动物的主要类群"]),
    chapter("c19", "第19章", "动植物资源保护", ["我国的动物资源及保护", "我国的植物资源及保护", "我国的绿色生态工程"]),
    chapter("c20", "第20章", "生态系统及其稳定性", ["生物的生存依赖一定的环境", "生态系统的组成", "生态系统的结构和功能", "生态系统的稳定性"]),
    chapter("c21", "第21章", "人与环境", ["人居环境与健康", "人类活动对生物圈的影响", "保护生物圈是全人类的共同义务"]),
    activities(["制作水族箱，饲养热带鱼", "设计并制作生态瓶，观察其稳定性"]),
  ] },
  { id: "pep-hs-b1", title: "人教版 必修 1", short: "必修1", grade: "高一", theme: "分子与细胞", topic: "分子与细胞", color: "#164b36", stage: "高中", edition: "人教版", chapters: [
    chapter("c1", "第1章", "走近细胞", ["细胞是生命活动的基本单位", "细胞的多样性和统一性"]),
    chapter("c2", "第2章", "组成细胞的分子", ["细胞中的元素和化合物", "细胞中的无机物", "细胞中的糖类和脂质", "蛋白质是生命活动的主要承担者", "核酸是遗传信息的携带者"]),
    chapter("c3", "第3章", "细胞的基本结构", ["细胞膜的结构和功能", "细胞器之间的分工合作", "细胞核的结构和功能"]),
    chapter("c4", "第4章", "细胞的物质输入和输出", ["被动运输", "主动运输与胞吞、胞吐"]),
    chapter("c5", "第5章", "细胞的能量供应和利用", ["降低化学反应活化能的酶", "细胞的能量“货币”ATP", "细胞呼吸的原理和应用", "光合作用与能量转化"]),
    chapter("c6", "第6章", "细胞的生命历程", ["细胞的增殖", "细胞的分化", "细胞的衰老和死亡"]),
  ] },
  { id: "pep-hs-b2", title: "人教版 必修 2", short: "必修2", grade: "高一", theme: "遗传与进化", topic: "遗传与进化", color: "#423572", stage: "高中", edition: "人教版", chapters: [
    chapter("c1", "第1章", "遗传因子的发现", ["孟德尔的豌豆杂交实验（一）", "孟德尔的豌豆杂交实验（二）"]),
    chapter("c2", "第2章", "基因和染色体的关系", ["减数分裂和受精作用", "基因在染色体上", "伴性遗传"]),
    chapter("c3", "第3章", "基因的本质", ["DNA 是主要的遗传物质", "DNA 的结构", "DNA 的复制", "基因通常是有遗传效应的 DNA 片段"]),
    chapter("c4", "第4章", "基因的表达", ["基因指导蛋白质的合成", "基因表达与性状的关系"]),
    chapter("c5", "第5章", "基因突变及其他变异", ["基因突变和基因重组", "染色体变异", "人类遗传病"]),
    chapter("c6", "第6章", "生物的进化", ["生物有共同祖先的证据", "自然选择与适应的形成", "种群基因组成的变化与物种的形成", "协同进化与生物多样性的形成"]),
  ] },
  { id: "pep-hs-e1", title: "人教版 选择性必修 1", short: "选必1", grade: "高二", theme: "稳态与调节", topic: "稳态与调节", color: "#7c352f", stage: "高中", edition: "人教版", chapters: [
    chapter("c1", "第1章", "人体的内环境与稳态", ["细胞生活的环境", "内环境的稳态"]),
    chapter("c2", "第2章", "神经调节", ["神经调节的结构基础", "神经调节的基本方式", "神经冲动的产生和传导", "神经系统的分级调节", "人脑的高级功能"]),
    chapter("c3", "第3章", "体液调节", ["激素与内分泌系统", "激素调节的过程", "体液调节与神经调节的关系"]),
    chapter("c4", "第4章", "免疫调节", ["免疫系统的组成和功能", "特异性免疫", "免疫失调", "免疫学的应用"]),
    chapter("c5", "第5章", "植物生命活动的调节", ["植物生长素", "其他植物激素", "植物生长调节剂的应用", "环境因素参与调节植物的生命活动"]),
  ] },
  { id: "pep-hs-e2", title: "人教版 选择性必修 2", short: "选必2", grade: "高二", theme: "生物与环境", topic: "生物与环境", color: "#1e5c54", stage: "高中", edition: "人教版", chapters: [
    chapter("c1", "第1章", "种群及其动态", ["种群的数量特征", "种群数量的变化", "影响种群数量变化的因素"]),
    chapter("c2", "第2章", "群落及其演替", ["群落的结构", "群落的主要类型", "群落的演替"]),
    chapter("c3", "第3章", "生态系统及其稳定性", ["生态系统的结构", "生态系统的能量流动", "生态系统的物质循环", "生态系统的信息传递", "生态系统的稳定性"]),
    chapter("c4", "第4章", "人与环境", ["人类活动对生态环境的影响", "生物多样性及其保护", "生态工程"]),
  ] },
  { id: "pep-hs-e3", title: "人教版 选择性必修 3", short: "选必3", grade: "高二", theme: "生物技术与工程", topic: "生物技术与工程", color: "#234565", stage: "高中", edition: "人教版", chapters: [
    chapter("c1", "第1章", "发酵工程", ["传统发酵技术的应用", "微生物的培养技术及应用", "发酵工程及其应用"]),
    chapter("c2", "第2章", "细胞工程", ["植物细胞工程", "动物细胞工程", "胚胎工程"]),
    chapter("c3", "第3章", "基因工程", ["重组 DNA 技术的基本工具", "基因工程的基本操作程序", "基因工程的应用", "蛋白质工程的原理和应用"]),
    chapter("c4", "第4章", "生物技术的安全性与伦理问题", ["转基因产品的安全性", "关注生殖性克隆人", "禁止生物武器"]),
  ] },
];

export const bookById = (id: string) => BOOKS.find(b => b.id === id);
export function findPoint(bookId: string, pointId: string) {
  const book = bookById(bookId);
  for (const chapter of book?.chapters ?? []) {
    const point = chapter.points.find(p => p.id === pointId);
    if (point && book) return { book, chapter, point };
  }
  return null;
}
export const pointKey = (bookId: string, pointId: string) => `${bookId}/${pointId}`;
export const pointHref = (bookId: string, pointId: string) => `/learn/${bookId}/${pointId}`;
/** 课程路线里的编号：2.1、2.1①，活动课不编号 */
export function pointNo(point: Point) {
  const m = /^c(\d+)s(\d+)(?:k(\d+))?$/.exec(point.id);
  return m ? `${m[1]}.${m[2]}${m[3] ? "①②③④⑤"[Number(m[3]) - 1] : ""}` : "";
}
