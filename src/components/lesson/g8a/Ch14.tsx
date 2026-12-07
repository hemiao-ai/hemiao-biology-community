"use client";
import { useEffect, useRef, useState } from "react";
import { applyChange, BLEEDS, bleedType, canSelfUse, CHANGES, CPR_COUNT, CPR_RANGE, cprOk, cprRate, DISEASES, HABIT_LIMITS, HEALTH_DIMS, HEALTH_ITEMS, isHealthy, medSet, MEDS, profile, PRESS, RISK_NAMES, risks, SAFE, TODAY, bestChange, type Change, type Habits, type Risk } from "@/lib/g8a/health";
import { MultiPick, Note, Pick, Slider, TaskTabs } from "@/components/bio/kit";
import { Art } from "../LabKit";
import { Sorter, type LessonConfig, type LessonCtx } from "../LessonShell";

/* ---------------- 14.1 健康及其条件 ---------------- */
function Meds({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const set = medSet(seed);
  return <div className="space-y-4">
    <div className="rounded-[10px] bg-raised p-3 text-sm">今天是 <b className="num">{TODAY}</b>。你有点感冒，家里药箱里有这三盒药。仔细看包装。</div>
    <MultiPick<string> q="哪些药可以按照说明书自己服用？" done={ctx.done[1]} onMiss={ctx.miss} answer={set.filter(canSelfUse).map(c => c.id)}
      options={Object.fromEntries(set.map(c => [c.id, <span key={c.id} className="flex w-full items-center justify-between gap-2"><span>{MEDS[c.id].name}<span className="num block text-xs font-normal opacity-70">有效期至 {c.expire}</span></span>
        <span className={`rounded px-1.5 py-0.5 text-[11px] font-black ${MEDS[c.id].otc ? "bg-[#2f8a55] text-white" : "bg-[#cc4130] text-white"}`}>{MEDS[c.id].otc ? "OTC" : "Rx 处方药"}</span></span>]))}
      onRight={meds => ctx.complete(1, "非处方药（OTC）可以按说明书自行使用；处方药要凭医生处方购买和使用；过期的药一律不能用。", { meds })} />
  </div>;
}
function Arm({ type, onPress, chosen }: { type: keyof typeof BLEEDS; onPress?: (p: keyof typeof PRESS) => void; chosen?: string | null }) {
  const color = type === "artery" ? "#e0262e" : type === "vein" ? "#7a1420" : "#d0464c";
  const zone = (id: keyof typeof PRESS, x: number, label: string) => <g className={onPress ? "cursor-pointer" : ""} onClick={() => onPress?.(id)}>
    <rect x={x - 26} y={58} width={52} height={64} rx={8} fill={chosen === id ? "rgba(47,125,50,.25)" : "rgba(0,0,0,0.001)"} stroke={onPress ? "var(--accent)" : "none"} strokeDasharray="4 3" />
    <text x={x} y={140} fontSize={11} textAnchor="middle" fill="var(--accent)" fontWeight={700}>{label}</text></g>;
  return <svg viewBox="0 0 360 160" className="w-full rounded-[12px] bg-[var(--canvas)]">
    <text x={20} y={24} fontSize={11} fill="var(--muted)">← 心脏方向（肩膀）</text>
    <path d="M10 70 Q180 56 350 78 L350 112 Q180 120 10 106 Z" fill="#f2c9a8" stroke="#c99a7a" strokeWidth={2} />
    <ellipse cx={180} cy={88} rx={14} ry={6} fill="#a8322f" />
    {type === "artery" && <g><path d="M180 82 Q190 50 210 30" stroke={color} strokeWidth={5} fill="none" className="flow" style={{ animationDuration: "0.6s" }} /><path d="M180 82 Q174 54 160 38" stroke={color} strokeWidth={4} fill="none" className="flow" style={{ animationDuration: "0.6s" }} /></g>}
    {type === "vein" && <path d="M182 94 Q186 120 184 150" stroke={color} strokeWidth={6} fill="none" className="flow" style={{ animationDuration: "2.4s" }} />}
    {type === "capillary" && [172, 180, 188].map(x => <circle key={x} cx={x} cy={88} r={2.5} fill={color} />)}
    {zone("proximal", 110, "近心端")}{zone("wound", 180, "伤口处")}{zone("distal", 250, "远心端")}
  </svg>;
}
function Bleeding({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const t = bleedType(seed), [chosen, setChosen] = useState<string | null>(ctx.done[2] ? BLEEDS[t].press : null);
  return <div className="space-y-3"><div className="rounded-[10px] bg-raised p-3 text-sm">同学的手臂受伤了：<b>{BLEEDS[t].look}</b>。先判断是哪种血管出血，再点出应该按压或处理的位置。</div>
    <Arm type={t} chosen={chosen} onPress={ctx.done[2] ? undefined : p => { if (p !== BLEEDS[t].press) return ctx.miss(p === "wound" ? "出血较多时只贴创可贴止不住血。" : t === "artery" ? "动脉里的血从心脏流向远处，要在伤口和心脏之间（近心端）压住。" : t === "vein" ? "静脉里的血流回心脏，要压住伤口的远心端。" : "毛细血管出血量少，压近心端或远心端没有必要。"); setChosen(p); ctx.complete(2, `${BLEEDS[t].name}：${PRESS[BLEEDS[t].press]}。大出血时要立即拨打 120。`, { press: p }); }} />
    <Note>动脉把血液从心脏运往全身，静脉把血液运回心脏。想一想血液流动的方向。</Note></div>;
}
/** 心肺复苏：按住节拍按压 30 次。可开节拍器（110 次/分）辅助 */
function Cpr({ ctx }: { ctx: LessonCtx }) {
  const [ts, setTs] = useState<number[]>([]), [beat, setBeat] = useState(false), [pulse, setPulse] = useState(0), audio = useRef<AudioContext | null>(null);
  useEffect(() => {
    if (!beat) return;
    const ac = audio.current ?? (audio.current = new AudioContext());
    const id = setInterval(() => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.15, ac.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.08); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + 0.09); }, 60000 / 110);
    return () => clearInterval(id);
  }, [beat]);
  const rate = cprRate(ts), n = ts.length;
  function press() {
    if (ctx.done[3]) return;
    const now = performance.now(), next = ts.length && now - ts[ts.length - 1] > 2000 ? [now] : [...ts, now];
    setTs(next); setPulse(p => p + 1);
    if (next.length === CPR_COUNT) {
      if (cprOk(next)) ctx.complete(3, `30 次按压完成，频率约 ${cprRate(next)} 次/分。接着进行 2 次人工呼吸，按 30:2 循环，直到专业急救人员到达。`, { cpr: next.map(t => Math.round(t)) });
      else { ctx.miss(`频率约 ${cprRate(next)} 次/分，${cprRate(next) < CPR_RANGE[0] ? "太慢了" : "太快了"}。要保持每分钟 100～120 次，重新来一轮。`); setTs([]); }
    }
  }
  const tone = !n ? "text-muted" : rate >= CPR_RANGE[0] && rate <= CPR_RANGE[1] ? "text-good" : "text-danger";
  return <div className="grid items-center gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="flex flex-col items-center gap-3">
      <button type="button" onPointerDown={press} onKeyDown={e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); press(); } }} disabled={ctx.done[3]}
        className="relative grid size-48 touch-none place-items-center rounded-full bg-[#f2c9a8] text-lg font-black text-[#6b2a20] shadow-inner select-none active:scale-95" style={{ transition: "transform .06s" }} aria-label="按压">
        <span key={pulse} className="absolute inset-0 animate-ping rounded-full bg-danger/20" style={{ animationIterationCount: 1 }} />按压</button>
      <Note>点击或按空格键模拟按压。双手掌根叠放在胸骨下半部，手臂伸直，下压 5～6 厘米。</Note>
    </div>
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3"><div className="rounded-[10px] bg-raised p-3"><div className="label">按压次数</div><div className="num text-3xl font-black">{n}<span className="text-base text-muted">/{CPR_COUNT}</span></div></div>
        <div className="rounded-[10px] bg-raised p-3"><div className="label">频率（次/分）</div><div className={`num text-3xl font-black ${tone}`}>{n > 1 ? rate : "—"}</div></div></div>
      <div className="relative h-3 rounded-full bg-panel-border/60"><div className="absolute inset-y-0 rounded-full bg-good/30" style={{ left: `${(CPR_RANGE[0] - 60) / 1.2}%`, width: `${(CPR_RANGE[1] - CPR_RANGE[0]) / 1.2}%` }} />
        {n > 1 && <div className="absolute -top-1 h-5 w-1.5 -translate-x-1/2 rounded-full bg-ink" style={{ left: `${Math.max(0, Math.min(100, (rate - 60) / 1.2))}%` }} />}</div>
      <div className="flex justify-between text-[10px] text-muted"><span>60</span><span>100～120</span><span>180</span></div>
      <button type="button" className="btn btn-sm btn-secondary" aria-pressed={beat} onClick={() => setBeat(b => !b)}>{beat ? "关闭节拍器" : "打开节拍器（110 次/分）"}</button>
    </div>
  </div>;
}
export const firstaid = (seed: number): LessonConfig => ({
  phenomenon: { question: "健康只是“不生病”吗？遇到受伤、有人晕倒，我们能做些什么？", cards: [
    { caption: "身体强壮的小明，却因为和同学闹矛盾，整天闷闷不乐", art: <Art bg="#eef0f6"><circle cx={160} cy={80} r={30} fill="#f2c9a8" /><path d="M146 92 Q160 84 174 92" stroke="#6b2a20" strokeWidth={3} fill="none" /><rect x={130} y={112} width={60} height={50} rx={14} fill="#7fa9d4" /></Art> },
    { caption: "有人在操场上突然倒地，没有反应，也没有正常呼吸", art: <Art bg="#e8f2ec"><rect x={60} y={120} width={200} height={14} rx={7} fill="#7fa9d4" /><circle cx={70} cy={112} r={14} fill="#f2c9a8" /><path d="M250 60 l10 -20 l10 20 M260 40 v40" stroke="#cc4130" strokeWidth={5} /></Art> },
  ] },
  guess: { question: "健康是指", options: ["身体没有疾病", "身体、心理和社会适应方面都处于良好状态", "力气大、跑得快"], right: 1, reveal: "健康不仅是没有疾病，而是身体、心理和社会适应方面都处于良好的状态。" },
  tasks: [["健康的三个方面", "身体、心理、社会适应"], ["安全用药", "看懂药品包装"], ["止血", "判断出血类型"], ["心肺复苏", "30 次按压，100～120 次/分"]],
  blanks: [
    { text: ["考试前能调节紧张情绪，属于", "健康。"], options: ["心理", "身体"] },
    { text: ["标有 OTC 的是", "，可以按说明书自行使用。"], options: ["非处方药", "处方药"] },
    { text: ["动脉出血时，要按压伤口的", "。"], options: ["近心端", "远心端"] },
    { text: ["静脉出血时，要按压伤口的", "。"], options: ["远心端", "近心端"] },
    { text: ["胸外心脏按压的频率是每分钟", "次。"], options: ["100～120", "60～80"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["三个方面", "安全用药", "止血", "心肺复苏"]} render={i => i === 0
    ? <Sorter items={Object.fromEntries(Object.entries(HEALTH_ITEMS).map(([k, v]) => [k, v[0]]))} cats={HEALTH_DIMS} answer={Object.fromEntries(Object.entries(HEALTH_ITEMS).map(([k, v]) => [k, v[1]])) as Record<string, keyof typeof HEALTH_DIMS>} done={ctx.done[0]} onMiss={ctx.miss}
      onDone={health => ctx.complete(0, "健康包括身体健康、心理健康和社会适应良好三个方面。", { health })} />
    : i === 1 ? <Meds ctx={ctx} seed={seed} /> : i === 2 ? <Bleeding ctx={ctx} seed={seed} /> : <Cpr ctx={ctx} />} />,
});

/* ---------------- 14.2 当代主要疾病和预防 ---------------- */
function RiskBars({ h, base }: { h: Habits; base?: Habits }) {
  const r = risks(h), b = base ? risks(base) : null;
  return <div className="space-y-2">{(Object.keys(RISK_NAMES) as Risk[]).map(k => <div key={k}><div className="flex justify-between text-xs"><span className="font-semibold">{RISK_NAMES[k]}</span><span className={`num font-bold ${r[k] > SAFE ? "text-danger" : "text-good"}`}>{r[k]}{b && b[k] !== r[k] ? `（${r[k] - b[k] > 0 ? "+" : ""}${r[k] - b[k]}）` : ""}</span></div>
    <div className="relative h-2.5 rounded-full bg-panel-border/60"><div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${r[k]}%`, background: r[k] > SAFE ? "var(--danger)" : "var(--good)", transition: "width .25s" }} />
      <div className="absolute -top-0.5 h-3.5 w-0.5 bg-ink" style={{ left: `${SAFE}%` }} /></div></div>)}
    <Note>50 岁时的相对风险（示意模型）。竖线是低风险线 {SAFE}。</Note></div>;
}
/** 动脉横截面：冠心病风险越高，血管内壁沉积越厚 */
function Vessel({ risk }: { risk: number }) {
  const t = 4 + risk * 0.32;
  return <svg viewBox="0 0 120 120" className="mx-auto w-full max-w-[160px]"><circle cx={60} cy={60} r={52} fill="#e8a39b" /><circle cx={60} cy={60} r={44} fill="#f2e3a8" /><circle cx={60} cy={60} r={Math.max(6, 44 - t)} fill="#c8282e" style={{ transition: "r .25s" }} />
    <text x={60} y={116} fontSize={9} textAnchor="middle" fill="var(--muted)">血管横截面</text></svg>;
}
function OneChange({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const p = profile(seed), [trial, setTrial] = useState<Change | null>(null), h = trial ? applyChange(p, trial) : p;
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="space-y-3"><div className="rounded-[10px] bg-raised p-3 text-sm leading-6">王叔叔的生活习惯：每天吃盐 <b className="num">{p.salt}</b> 克，每天运动 <b className="num">{p.exercise}</b> 分钟，{p.smoke ? "吸烟" : "不吸烟"}，每天喝 <b className="num">{p.sugar}</b> 杯含糖饮料，睡 <b className="num">{p.sleep}</b> 小时。</div>
      <div className="flex flex-wrap gap-2">{(Object.keys(CHANGES) as Change[]).map(c => <button key={c} type="button" className="choice text-xs" aria-pressed={trial === c} onClick={() => setTrial(t => (t === c ? null : c))}>试试：{CHANGES[c]}</button>)}</div>
      <Pick q="如果王叔叔只能先改一个习惯，哪一项最能降低他患冠心病的风险？" options={CHANGES} answer={bestChange(p)} done={ctx.done[1]} onMiss={ctx.miss} onRight={change => ctx.complete(1, "不同的人风险来源不同，找到影响最大的不良习惯先改变，效果最明显。", { change })} /></div>
    <div className="space-y-3"><Vessel risk={risks(h).heart} /><RiskBars h={h} base={trial ? p : undefined} /></div>
  </div>;
}
function Plan({ ctx }: { ctx: LessonCtx }) {
  const [h, setH] = useState<Habits>({ salt: 12, exercise: 10, smoke: true, sugar: 2, sleep: 6 }), set = (k: keyof Habits) => (v: number | boolean) => setH(o => ({ ...o, [k]: v }));
  return <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
    <div className="space-y-3"><div className="text-sm font-bold">调整生活习惯，让四种疾病的风险都降到低风险线以下</div>
      <Slider label="每天吃盐" value={h.salt} min={HABIT_LIMITS.salt[0]} max={HABIT_LIMITS.salt[1]} set={set("salt")} unit=" 克" />
      <Slider label="每天运动" value={h.exercise} min={0} max={90} step={5} set={set("exercise")} unit=" 分钟" />
      <Slider label="每天含糖饮料" value={h.sugar} min={0} max={3} set={set("sugar")} unit=" 杯" />
      <Slider label="每天睡眠" value={h.sleep} min={5} max={10} set={set("sleep")} unit=" 小时" />
      <div className="seg">{([true, false] as const).map(v => <button key={String(v)} type="button" aria-pressed={h.smoke === v} onClick={() => set("smoke")(v)}>{v ? "吸烟" : "不吸烟"}</button>)}</div>
      {!ctx.done[2] && <button type="button" className="btn btn-sm" onClick={() => isHealthy(h) ? ctx.complete(2, "合理膳食、适量运动、戒烟限酒、作息规律，可以大大降低患心血管疾病、糖尿病和癌症的风险。", { habits: h }) : ctx.miss("还有疾病的风险高于低风险线，继续调整。")}>保存我的健康计划</button>}</div>
    <div className="space-y-3"><Vessel risk={risks(h).heart} /><RiskBars h={h} /></div>
  </div>;
}
export const lifestyle = (seed: number): LessonConfig => ({
  phenomenon: { question: "心脏病、糖尿病、癌症……这些病是“命中注定”的吗？", cards: [
    { caption: "一顿外卖的盐，可能超过一天的推荐量", art: <Art bg="#f6eedd"><rect x={90} y={70} width={140} height={70} rx={10} fill="#e8b878" /><circle cx={240} cy={60} r={18} fill="#fff" stroke="#9aa9b5" strokeWidth={3} /><text x={240} y={65} fontSize={14} textAnchor="middle" fill="#6d6f72">盐</text></Art> },
    { caption: "久坐不动、熬夜、吸烟，血管在悄悄变窄", art: <Art bg="#f5e9e7"><circle cx={110} cy={90} r={46} fill="#e8a39b" /><circle cx={110} cy={90} r={38} fill="#c8282e" /><circle cx={220} cy={90} r={46} fill="#e8a39b" /><circle cx={220} cy={90} r={38} fill="#f2e3a8" /><circle cx={220} cy={90} r={16} fill="#c8282e" /></Art> },
  ] },
  guess: { question: "心血管疾病、糖尿病和癌症的发生", options: ["只和遗传有关", "与生活方式密切相关", "都是传染引起的"], right: 1, reveal: "这些“生活方式病”除了遗传因素，还与饮食、运动、吸烟、作息等生活方式密切相关。" },
  tasks: [["认识三类疾病", "特征配对"], ["只改一个习惯", "找出影响最大的"], ["制订健康计划", "所有风险降到低风险线以下"]],
  blanks: [
    { text: ["心血管疾病、糖尿病、癌症被称为“", "病”。"], options: ["生活方式", "传染"] },
    { text: ["导致肺癌的最主要危险因素是", "。"], options: ["吸烟", "饮水"] },
    { text: ["吃太咸容易导致高血压，每天吃", "不宜超过 5 克。"], options: ["盐", "糖"] },
    { text: ["坚持适量", "有助于预防心血管疾病和糖尿病。"], options: ["运动", "熬夜"] },
    { text: ["不吸烟、合理膳食能降低患", "的风险。"], options: ["癌症", "近视"] },
  ],
  scene: ctx => <TaskTabs ctx={ctx} labels={["认识疾病", "只改一个习惯", "健康计划"]} render={i => i === 0
    ? <Sorter items={Object.fromEntries(Object.entries(DISEASES).map(([k, v]) => [k, v[1]]))} cats={Object.fromEntries(Object.entries(DISEASES).map(([k, v]) => [k, v[0]]))} answer={Object.fromEntries(Object.keys(DISEASES).map(k => [k, k]))} done={ctx.done[0]} onMiss={ctx.miss}
      onDone={diseases => ctx.complete(0, "心血管疾病、癌症和糖尿病是威胁人类健康的主要疾病。", { diseases })} />
    : i === 1 ? <OneChange ctx={ctx} seed={seed} /> : <Plan ctx={ctx} />} />,
});
