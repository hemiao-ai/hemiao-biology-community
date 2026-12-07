"use client";
/** 选择性必修 3 第 4 章：生物技术的安全性与伦理问题（只讲教材观点） */
import { MultiPick, Pick, Sequencer, TaskTabs } from "@/components/bio/kit";
import {
  ATTITUDES, CLAIM_KINDS, CLAIMS, CLONE_ITEMS, CLONE_KINDS, CLONE_REASON_ANSWER, CLONE_REASONS, CLONE_STANCES, RISK_KINDS, RISKS, WEAPON_HISTORY, WEAPON_ORDER,
  WEAPON_STANCES, WEAPON_TRAIT_ANSWER, WEAPON_TRAITS,
} from "@/lib/hs/e3/data";
import { Art } from "../../LabKit";
import type { LessonConfig } from "../../LessonShell";
import { Brief, TableSorter } from "../kit";

/* ---------------- 4.1 转基因产品的安全性 ---------------- */
export const e3safety = (): LessonConfig => ({
  phenomenon: { question: "超市里有的大豆油标着“转基因大豆加工品”。转基因食品到底安不安全？该听谁的？", cards: [
    { caption: "转基因产品的标识", art: <Art bg="#f4ead8"><rect x={110} y={30} width={100} height={130} rx={12} fill="#f0c860" stroke="#a8743a" strokeWidth={3} /><rect x={122} y={90} width={76} height={30} rx={4} fill="#fff" stroke="#a8743a" /><path d="M130 105 h60" stroke="#a8743a" strokeWidth={3} /></Art> },
    { caption: "田间的安全性监测", art: <Art bg="#e6efe6">{[60, 110, 160, 210, 260].map(x => <path key={x} d={`M${x} 160 v-60 m0 20 l-12 -12 m12 4 l12 -12`} stroke="#5a9a3a" strokeWidth={4} fill="none" />)}<rect x={20} y={20} width={60} height={30} rx={4} fill="#fff" stroke="#888" /></Art> },
  ] },
  guess: { question: "判断一种转基因产品是否安全，最可靠的依据是", options: ["科学的检测和评价", "网络上的传言", "它是不是“天然”的"], right: 0, reveal: "转基因产品上市前要经过严格的安全性评价，我们应当依据科学证据理性看待。" },
  tasks: [["辨别说法", "有没有科学依据"], ["安全性问题", "食物安全与生物安全"], ["理性看待", "我们的态度"]],
  blanks: [
    { text: ["转基因产品在上市前要经过严格的", "。"], options: ["安全性评价", "口味测试"] },
    { text: ["我国对农业转基因生物实行", "制度。"], options: ["标识", "自由销售"] },
    { text: ["转基因食品可能出现新的过敏原，属于", "问题。"], options: ["食物安全", "伦理"] },
    { text: ["外源基因随花粉扩散到近缘野生植物，属于", "问题。"], options: ["生物安全", "食物安全"] },
    { text: ["对待转基因技术，应当", "，理性看待。"], options: ["趋利避害", "全盘否定"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["辨别说法", "安全性问题", "理性看待"]} render={i => i === 0
    ? <TableSorter table={CLAIMS} cats={CLAIM_KINDS} done={ctx.done[0]} onMiss={ctx.miss}
      onDone={claims => ctx.complete(0, "食物中的 DNA 会被消化分解，不会整合进人的基因组；转基因产品要经过安全性评价并持续监测。", { claims })} />
    : i === 1 ? <TableSorter table={RISKS} cats={RISK_KINDS} done={ctx.done[1]} onMiss={ctx.miss}
      onDone={risks => ctx.complete(1, "人们对转基因产品安全性的关注主要集中在食物安全和生物安全（环境安全）等方面。", { risks })} />
    : <Pick q="面对转基因技术，正确的态度是" options={ATTITUDES} answer="balance" done={ctx.done[2]} onMiss={ctx.miss}
      onRight={attitude => ctx.complete(2, "既要看到转基因技术的巨大价值，也要依靠科学评价和法规管理防范风险。", { attitude })} />} />,
});

/* ---------------- 4.2 关注生殖性克隆人 ---------------- */
export const e3clone = (): LessonConfig => ({
  phenomenon: { question: "克隆羊多莉诞生后，有人担心：会不会有人克隆人？治疗性克隆和生殖性克隆有什么不同？", cards: [
    { caption: "实验室里的胚胎干细胞研究", art: <Art bg="#eef0f6"><circle cx={160} cy={90} r={60} fill="#fdf4e8" stroke="#a8743a" strokeWidth={3} />{[[-20, -14], [12, -20], [22, 10], [-8, 18], [-26, 8]].map(([a, b]) => <circle key={`${a}${b}`} cx={160 + a} cy={90 + b} r={12} fill="#c9a0d8" stroke="#6b4ea0" />)}</Art> },
    { caption: "伦理讨论", art: <Art bg="#f4ead8">{[100, 160, 220].map(x => <g key={x}><circle cx={x} cy={80} r={18} fill="#e8c8a0" /><rect x={x - 20} y={100} width={40} height={50} rx={14} fill="#6a8ab0" /></g>)}<rect x={120} y={20} width={80} height={30} rx={10} fill="#fff" stroke="#888" /></Art> },
  ] },
  guess: { question: "我国政府对生殖性克隆人的态度是", options: ["不赞成、不允许、不支持、不接受", "有条件地支持", "不管不问"], right: 0, reveal: "中国政府不赞成、不允许、不支持、不接受任何生殖性克隆人实验，但不反对治疗性克隆。" },
  tasks: [["区分", "生殖性克隆与治疗性克隆"], ["理由", "为什么反对克隆人"], ["立场", "我国政府的态度"]],
  blanks: [
    { text: ["生殖性克隆是指通过克隆技术产生", "。"], options: ["独立生存的新个体", "细胞或组织"] },
    { text: ["治疗性克隆是为了获得", "。"], options: ["用于治疗的细胞、组织或器官", "新的个体"] },
    { text: ["中国政府", "任何生殖性克隆人实验。"], options: ["不赞成、不允许、不支持、不接受", "有条件地支持"] },
    { text: ["中国政府不反对", "。"], options: ["治疗性克隆", "生殖性克隆"] },
    { text: ["生殖性克隆人技术尚", "，可能导致严重后果。"], options: ["不成熟", "完全成熟"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["区分", "理由", "立场"]} render={i => i === 0
    ? <TableSorter table={CLONE_ITEMS} cats={CLONE_KINDS} done={ctx.done[0]} onMiss={ctx.miss}
      onDone={kinds => ctx.complete(0, "两者的根本区别在于目的：生殖性克隆是产生新个体，治疗性克隆是治疗疾病。", { kinds })} />
    : i === 1 ? <MultiPick q="反对生殖性克隆人的理由有哪些？（选出全部）" options={CLONE_REASONS} answer={[...CLONE_REASON_ANSWER]} done={ctx.done[1]} onMiss={ctx.miss}
      onRight={reasons => ctx.complete(1, "生殖性克隆人严重违反人类伦理道德，是克隆技术的滥用；技术上也还存在很多问题。", { reasons })} />
    : <Pick q="中国政府对生殖性克隆人的立场是" options={CLONE_STANCES} answer="four" done={ctx.done[2]} onMiss={ctx.miss}
      onRight={stance => ctx.complete(2, "中国政府的态度是“四不”：不赞成、不允许、不支持、不接受任何生殖性克隆人实验；不反对治疗性克隆。", { stance })} />} />,
});

/* ---------------- 4.3 禁止生物武器 ---------------- */
export const e3weapon = (): LessonConfig => ({
  phenomenon: { question: "历史上曾有人把病菌用作武器，给人类带来深重灾难。国际社会和我国是怎样对待生物武器的？", cards: [
    { caption: "和平鸽", art: <Art bg="#eef0f6"><path d="M90 110 q40 -60 100 -30 q30 -40 60 -30 q-20 20 -30 50 q-40 40 -130 10z" fill="#fff" stroke="#6a8ab0" strokeWidth={3} /><path d="M250 50 l20 -6" stroke="#5a9a3a" strokeWidth={4} /></Art> },
    { caption: "国际公约", art: <Art bg="#f4ead8"><rect x={110} y={24} width={100} height={136} rx={6} fill="#fff" stroke="#a8743a" strokeWidth={3} />{[50, 70, 90, 110].map(y => <path key={y} d={`M126 ${y} h68`} stroke="#c9a070" strokeWidth={3} />)}<circle cx={190} cy={136} r={12} fill="#cc4130" /></Art> },
  ] },
  guess: { question: "我国政府在生物武器问题上的态度是", options: ["在任何情况下不发展、不生产、不储存生物武器", "可以为了防御而储存", "只反对别国使用"], right: 0, reveal: "我国在任何情况下不发展、不生产、不储存生物武器，并反对生物武器及其技术和设备的扩散。" },
  tasks: [["认识危害", "生物武器的特点"], ["历程", "禁止生物武器"], ["立场", "我国政府的态度"]],
  blanks: [
    { text: ["1972 年开放签署、1975 年生效的是", "。"], options: ["《禁止生物武器公约》", "《生物多样性公约》"] },
    { text: ["我国于", "年加入《禁止生物武器公约》。"], options: ["1984", "2001"] },
    { text: ["我国在任何情况下", "生物武器。"], options: ["不发展、不生产、不储存", "只储存不使用"] },
    { text: ["我国反对生物武器及其技术和设备的", "。"], options: ["扩散", "研究"] },
    { text: ["生物技术应当用于造福人类、维护", "。"], options: ["和平", "霸权"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["认识危害", "历程", "立场"]} render={i => i === 0
    ? <MultiPick q="生物武器为什么危害极大？（选出全部）" options={WEAPON_TRAITS} answer={[...WEAPON_TRAIT_ANSWER]} done={ctx.done[0]} onMiss={ctx.miss}
      onRight={traits => ctx.complete(0, "生物武器一旦使用，可能大范围传播、难以控制，对人类和生态环境造成严重而持久的危害，因此必须全面禁止。", { traits })} />
    : i === 1 ? <div className="space-y-3"><Brief>按时间先后，把这些事件排好顺序。</Brief>
      <Sequencer cards={WEAPON_HISTORY} answer={WEAPON_ORDER} seed={7} done={ctx.done[1]} onMiss={ctx.miss}
        onDone={history => ctx.complete(1, "历史教训警示我们：生物技术绝不能被用于制造武器，国际社会已通过公约全面禁止生物武器。", { history })} /></div>
    : <Pick q="我国政府对生物武器的立场是" options={WEAPON_STANCES} answer="never" done={ctx.done[2]} onMiss={ctx.miss}
      onRight={stance => ctx.complete(2, "我国在任何情况下不发展、不生产、不储存生物武器，并反对生物武器及其技术和设备的扩散。", { stance })} />} />,
});
