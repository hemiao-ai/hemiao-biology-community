"use client";
import { HoldButton } from "@/components/bio/HoldButton";
import { useState, type ReactNode } from "react";
import { APERTURES, BRIGHT_OK, SHARP, blur, brightEnough, imageOffset, isCentered, isSharp, magnification, OBJECTIVES, PARTS, partTargets, quadrant, runFocus, viewBrightness, type FocusAction, type Part } from "@/lib/microscope";
import { IMAGE_CHOICES, type ImageChoice } from "@/lib/lessons";
import { viewRadius, type Pt } from "@/lib/cells";
import { MicroscopeArt } from "@/components/bio/MicroscopeArt";
import { ViewField } from "@/components/bio/ViewField";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Eye, Lock } from "@/components/ui/Icon";
import { Art } from "./LabKit";
import type { LessonConfig, LessonCtx } from "./LessonShell";

/** 玻片每移动一步，标本移动的距离（标本坐标） */
const STEP = 40;
const GLYPH: Record<ImageChoice, string> = { same: "", rot180: "rotate(180)", flipX: "scale(-1 1)", flipY: "scale(1 -1)" };

function Scene({ ctx, seed }: { ctx: LessonCtx; seed: number }) {
  const targets = partTargets(seed), [found, setFound] = useState<Part[]>([]);
  const [objective, setObjective] = useState(1), [aperture, setAperture] = useState(0), [light, setLight] = useState(0);
  const [log, setLog] = useState<FocusAction[]>([]), [high, setHigh] = useState<FocusAction[]>([]), [asking, setAsking] = useState(false);
  const [slide, setSlide] = useState<Pt>([0, 0]), [trend, setTrend] = useState<"clearer" | "blurrier" | null>(null);
  const task = ctx.done.findIndex(d => !d), placed = ctx.done[1];
  const low = runFocus(seed, 0, log), z = objective === 2 && ctx.done[2] ? runFocus(seed, 2, high, low.z).z : placed ? low.z : 40;
  const b = viewBrightness(light, aperture, objective), img = imageOffset(seed, slide);

  function part(p: Part) {
    if (task !== 0) return ctx.say(`${PARTS[p].name}：${PARTS[p].use}。`);
    const want = targets[found.length];
    if (p !== want) return ctx.miss(`这是${PARTS[p].name}（${PARTS[p].use}），不是${PARTS[want].name}。`);
    const next = [...found, p]; setFound(next);
    if (next.length === targets.length) ctx.complete(0, `都找到了。${PARTS[p].name}：${PARTS[p].use}。`, { parts: Object.fromEntries(next.map(x => [x, x])) });
    else ctx.say(`对，${PARTS[p].name}：${PARTS[p].use}。`);
  }
  function checkLight() {
    if (objective !== 0) return ctx.miss("对光时要先转动转换器，让低倍物镜对准通光孔，低倍镜视野大、亮。");
    if (!brightEnough(b)) return ctx.miss(b < 0.5 ? "视野还太暗：开大光圈或调高光源亮度。" : "视野太刺眼了：调小一点光源亮度。");
    ctx.complete(1, "看到了明亮的圆形视野。已把写有“上”字的玻片放在载物台上，用压片夹固定，标本正对通光孔。", { light: { objective, aperture, light } });
  }
  /** 调焦一格；出错或已到尽头时返回 false，让按住的按钮停下 */
  function focus(a: FocusAction): boolean {
    const isHigh = ctx.done[2] && objective === 2, prev = isHigh ? high : log;
    const before = isHigh ? runFocus(seed, 2, prev, low.z) : runFocus(seed, 0, prev), run = isHigh ? runFocus(seed, 2, [...prev, a], low.z) : runFocus(seed, 0, [...prev, a]);
    if (run.error) { ctx.miss(run.error); return false; }
    if (run.z === before.z && a !== "side-raise") return false;
    (isHigh ? setHigh : setLog)([...prev, a]);
    const o = isHigh ? 2 : 0, d = blur(seed, o, run.z) - blur(seed, o, before.z);
    setTrend(a === "side-raise" ? null : d < 0 ? "clearer" : d > 0 ? "blurrier" : null);
    if (a === "side-raise") ctx.say("眼睛从侧面看着物镜，载物台升到了最高处，玻片接近物镜但没有碰到。现在看着目镜慢慢下降载物台。");
    return a !== "side-raise";
  }
  function sharpLow() {
    if (!isSharp(seed, 0, low.z)) return ctx.say(blur(seed, 0, low.z) < 2 ? "物像大致出现了，但还不够清楚，用细准焦螺旋微调。" : "视野里还看不清物像，继续调焦。", false);
    setAsking(true);
  }
  function answer(c: ImageChoice) {
    if (c !== "rot180") return ctx.miss("再仔细对比一下：显微镜下的像不仅上下颠倒，左右也颠倒了。");
    setAsking(false); ctx.complete(2, "显微镜下看到的是倒像：上下、左右都颠倒，相当于把玻片旋转了 180°。", { focus: log, image: c });
  }
  /** 移动玻片一步；物像到达中央、或这个方向已经居中时返回 false */
  function move(dx: number, dy: number): boolean {
    const next: Pt = [slide[0] + dx, slide[1] + dy], after = imageOffset(seed, next);
    if (Math.abs(after[0]) > 6 || Math.abs(after[1]) > 6) { ctx.say("物像快要移出视野了，反方向移回来。", false); return false; }
    setSlide(next);
    if (isCentered(seed, next)) { ctx.say("物像移到视野中央了。物像偏向哪里，玻片就向哪里移动。"); return false; }
    return (dx === 0 || after[0] !== 0) && (dy === 0 || after[1] !== 0);
  }
  function toHigh() {
    if (!isCentered(seed, slide)) return ctx.miss("物像还没在视野中央，换成高倍镜后视野变小，可能就找不到它了。");
    setObjective(2); setTrend(null); ctx.say("换成了高倍物镜：视野变暗、变小，物像变大但有些模糊。只用细准焦螺旋调清楚，必要时开大光圈。");
  }
  function sharpHigh() {
    if (!isSharp(seed, 2, z)) return ctx.say("还有些模糊，继续用细准焦螺旋微调。", false);
    ctx.complete(3, "高倍镜下看清楚了：只能看到“上”字的一部分笔画，视野更暗。", { slide, high });
  }

  const focusButtons: [FocusAction, string][] = [["side-raise", "侧面注视，载物台升到最高"], ["coarse-down", "粗准焦 · 载物台下降"], ["coarse-up", "粗准焦 · 载物台上升"], ["fine-down", "细准焦 · 下降"], ["fine-up", "细准焦 · 上升"]];
  return <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
    <div className={`mx-auto w-full max-w-[260px] ${task === 0 ? "xl:col-span-2" : "xl:col-start-1 xl:row-start-1"}`}>
      {task === 0 && <div className="rounded-[10px] bg-raised p-3" role="status">
        <div className="label">在显微镜示意图上点出</div>
        <div className="mt-1 text-xl font-black">{PARTS[targets[found.length]].name}</div>
        <div className="mt-1 text-xs text-muted">已找到 {found.length}/{targets.length}</div>
      </div>}
      <MicroscopeArt z={z} objective={objective} light={light} onPart={part} found={found} />
      <p className="mt-1 text-center text-xs text-muted">{task === 0 ? "点图中部件，或用 Tab 选中后按回车或空格。" : "点部件可查看名称和用途"}</p>
    </div>
    {task !== 0 && <div className="col-start-1 row-start-1 grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:col-start-2">
      <div className="flex flex-col items-center gap-2">
        <ViewField radius={viewRadius(objective)} brightness={light ? b : 0} letter={placed} shift={[-img[0] * STEP, -img[1] * STEP]} blur={placed ? blur(seed, objective, z) : 0} size={320} className="w-[220px] sm:w-[320px]" />
        <div className="num text-xs text-muted">放大 {magnification(objective)} 倍 · 目镜 10× · 物镜 {OBJECTIVES[objective]}×</div>
      </div>
      <div className="space-y-3">
        {task === 1 && <Guide title="对光：让视野变成明亮的圆形" steps={[
          ["转动转换器，选低倍物镜 4×", objective === 0],
          ["遮光器选较大的光圈", aperture >= 1],
          ["打开光源，调到合适的亮度", light > 0 && brightEnough(b)],
        ]} footer={<LightMeter b={light ? b : 0} />} />}
        {task === 2 && !asking && <Guide title="调焦：看清玻片上的“上”字" steps={[
          ["眼睛从侧面看着物镜，把载物台升到最高", log.includes("side-raise")],
          ["眼睛看目镜，粗准焦螺旋让载物台慢慢下降，直到出现物像", log.includes("coarse-down") && blur(seed, 0, low.z) < 2],
          ["换细准焦螺旋微调，直到物像清晰", isSharp(seed, 0, low.z)],
        ]} footer={log.includes("side-raise") ? <SharpMeter blur={blur(seed, 0, low.z)} trend={trend} /> : undefined} />}
        {task === 3 && <Guide title="换高倍镜：先居中，再只用细准焦螺旋" steps={[
          [isCentered(seed, slide) ? "物像已在视野中央" : `移动玻片，把物像移到视野中央：物像在${quadrant(img)}，就把玻片往${quadrant(img)}移`, isCentered(seed, slide)],
          ["转动转换器，换成高倍物镜 40×", objective === 2],
          ["只用细准焦螺旋微调，直到清晰；视野暗可开大光圈", objective === 2 && isSharp(seed, 2, z)],
        ]} footer={objective === 2 ? <SharpMeter blur={blur(seed, 2, z)} trend={trend} /> : undefined} />}
        {task >= 1 && <div className="space-y-3">
          <div><div className="label mb-1">转换器（物镜）</div><div className="seg">{OBJECTIVES.map((o, i) => <button key={o} type="button" aria-pressed={objective === i} disabled={task >= 2} onClick={() => setObjective(i)}>{o}×</button>)}</div></div>
          <div><div className="label mb-1">遮光器</div><div className="seg">{APERTURES.map((a, i) => <button key={a} type="button" aria-pressed={aperture === i} onClick={() => setAperture(i)}>{a}</button>)}</div></div>
          <label className="block"><span className="label">光源亮度 <span className="num">{light}</span></span><input type="range" min={0} max={10} value={light} onChange={e => setLight(Number(e.target.value))} className="w-full accent-[var(--accent)]" /></label>
        </div>}
        {task === 1 && <button type="button" className="btn btn-sm" onClick={checkLight}><Eye size={15} />视野明亮了</button>}
        {(task === 2 || (task === 3 && objective === 2)) && !asking && <div className="space-y-2"><div className="label">调焦</div>
          <div className="flex flex-wrap gap-2">{focusButtons.map(([a, t]) => task === 3 && !a.startsWith("fine") ? (a === "side-raise" ? null : <button key={a} type="button" className="choice text-xs opacity-45" title="高倍镜下不能使用粗准焦螺旋" onClick={() => ctx.say("高倍镜下不能转动粗准焦螺旋：物镜离玻片很近，大幅升降可能压碎玻片。", false)}><Lock size={12} />{t}</button>)
            : a === "side-raise" ? <button key={a} type="button" className="choice text-xs" onClick={() => focus(a)}>{t}</button>
            : <HoldButton key={a} onStep={() => focus(a)} interval={a.startsWith("fine") ? 140 : 110}>{t}</HoldButton>)}</div>
          <p className="text-xs text-muted">准焦螺旋按钮可以按住连续调节，松开停止。</p>
          <button type="button" className="btn btn-sm" onClick={task === 2 ? sharpLow : sharpHigh}>看清楚了</button></div>}
        {asking && <div className="rounded-[10px] bg-raised p-3"><div className="label mb-2">玻片上写的是正立的“上”。视野里看到的像是哪一个？</div>
          <div className="grid grid-cols-4 gap-2">{IMAGE_CHOICES.map(c => <button key={c} type="button" className="choice h-16 p-0" onClick={() => answer(c)} aria-label={c}>
            <svg viewBox="-30 -30 60 60" className="size-12"><g transform={GLYPH[c]}><text y={14} fontSize={40} textAnchor="middle" fontWeight={900} fill="currentColor">上</text></g></svg></button>)}</div></div>}
        {task === 3 && objective !== 2 && <div className="space-y-2"><div className="text-sm">物像现在在视野的<b>{quadrant(img)}</b>{isCentered(seed, slide) ? "，可以换高倍镜了" : ""}。</div>
          <div className="grid w-40 grid-cols-3 gap-1">{[[null, [0, -1], null], [[-1, 0], null, [1, 0]], [null, [0, 1], null]].flat().map((d, i) => d ? <HoldButton key={i} label={`向${d[1] < 0 ? "上" : d[1] > 0 ? "下" : d[0] < 0 ? "左" : "右"}移动玻片`} className="min-w-0 px-0" interval={170} onStep={() => move(d[0], d[1])}>
            {d[1] < 0 ? <ArrowUp size={16} /> : d[1] > 0 ? <ArrowDown size={16} /> : d[0] < 0 ? <ArrowLeft size={16} /> : <ArrowRight size={16} />}</HoldButton> : <span key={i} />)}</div>
          <p className="text-xs text-muted">箭头是玻片移动的方向，可以按住连续移动，到中央会自动停下。</p>
          <button type="button" className="btn btn-sm" disabled={!isCentered(seed, slide)} onClick={toHigh}>转动转换器，换成高倍物镜</button></div>}
      </div>
    </div>}
  </div>;
}

/** 按住连续触发：按下先走一格，按住 0.35 秒后按固定间隔重复；onStep 返回 false 时停止 */

/** 当前步骤的操作提示：已满足的条件打勾 */
function Guide({ title, steps, footer }: { title: string; steps: [string, boolean][]; footer?: ReactNode }) {
  return <div className="rounded-[10px] bg-raised p-3"><div className="text-sm font-bold">{title}</div>
    <ol className="mt-2 space-y-1">{steps.map(([t, ok], i) => <li key={t} className={`flex gap-2 text-[13px] leading-5 ${ok ? "text-good" : "text-muted"}`}>
      <span className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-full text-[10px] font-bold ${ok ? "bg-good text-white" : "border border-panel-border"}`}>{ok ? <Check size={9} weight="bold" /> : i + 1}</span>{t}</li>)}</ol>
    {footer}</div>;
}
/** 清晰度条：越靠右越清楚，并提示上一下调节是变清楚还是变模糊 */
function SharpMeter({ blur: bl, trend }: { blur: number; trend: "clearer" | "blurrier" | null }) {
  const v = Math.max(0, 1 - bl / 6), ok = bl <= SHARP, label = ok ? "清晰" : bl < 2 ? "有点模糊" : "很模糊";
  return <div className="mt-3"><div className="flex justify-between text-xs"><span className="label">清晰度</span>
    <span className={`font-bold ${ok ? "text-good" : "text-muted"}`}>{label}{!ok && trend && <span className={trend === "clearer" ? "text-good" : "text-danger"}> · {trend === "clearer" ? "变清楚了，继续这个方向" : "变模糊了，换个方向"}</span>}</span></div>
    <div className="relative mt-1 h-2 rounded-full bg-panel-border/60"><div className="absolute inset-y-0 right-0 rounded-full bg-good/30" style={{ width: `${(SHARP / 6) * 100}%` }} />
      <div className="absolute -top-1 h-4 w-1.5 -translate-x-1/2 rounded-full bg-ink transition-[left]" style={{ left: `${v * 100}%` }} /></div></div>;
}

/** 视野亮度条：中间绿色区间为合适亮度 */
function LightMeter({ b }: { b: number }) {
  const [lo, hi] = BRIGHT_OK, label = b === 0 ? "光源未打开" : b < lo ? "偏暗" : b > hi ? "刺眼" : "合适";
  return <div className="mt-3"><div className="flex justify-between text-xs"><span className="label">视野亮度</span><span className={`font-bold ${label === "合适" ? "text-good" : "text-muted"}`}>{label}</span></div>
    <div className="relative mt-1 h-2 rounded-full bg-panel-border/60"><div className="absolute inset-y-0 rounded-full bg-good/30" style={{ left: `${lo * 100}%`, width: `${(hi - lo) * 100}%` }} />
      <div className="absolute -top-1 h-4 w-1.5 -translate-x-1/2 rounded-full bg-ink transition-[left]" style={{ left: `${Math.min(1, b) * 100}%` }} /></div></div>;
}

export const microscope = (seed: number): LessonConfig => ({
  phenomenon: { question: "细胞那么小，怎样才能把它们看清楚？", cards: [
    { caption: "一滴池塘水，肉眼看上去什么也没有", art: <Art bg="#e8f2ec"><ellipse cx={160} cy={100} rx={70} ry={40} fill="#bfe3d0" stroke="#5c9a7a" strokeWidth={2} /><text x={160} y={160} fontSize={13} textAnchor="middle" fill="#5c7a6a">一滴水</text></Art> },
    { caption: "放到显微镜下，里面竟然挤满了小生命", art: <Art bg="#101a14"><circle cx={160} cy={90} r={78} fill="#f2efe2" />{[[130, 70, 18, 9], [185, 105, 22, 10], [150, 120, 12, 12], [190, 60, 9, 14]].map(([x, y, rx, ry]) => <ellipse key={x} cx={x} cy={y} rx={rx} ry={ry} fill="#9fd08f" stroke="#3f7d32" strokeWidth={2} />)}</Art> },
  ] },
  guess: { question: "玻片上写一个“上”字，在显微镜里看到的是", options: ["一模一样的“上”", "上下、左右都颠倒的“上”", "只是左右颠倒的“上”"], right: 1, reveal: "显微镜成倒像，上下、左右都颠倒，物像偏向哪里，玻片就向哪里移动。" },
  tasks: [["认识显微镜", "按提示点出 5 个部件"], ["对光", "低倍物镜对准通光孔，看到明亮视野"], ["调焦看清“上”字", "先从侧面升载物台，再粗调、细调"], ["移到中央换高倍", "物像居中后只用细准焦螺旋"]],
  blanks: [
    { text: ["对光时先使", "倍物镜对准通光孔。"], options: ["低", "高"] },
    { text: ["上升载物台时，眼睛要从", "注视物镜，以免压碎玻片。"], options: ["侧面", "目镜"] },
    { text: ["调焦时先转动", "准焦螺旋找到物像，"], options: ["粗", "细"] },
    { text: ["再转动", "准焦螺旋使物像更清晰。"], options: ["细", "粗"] },
    { text: ["显微镜下看到的物像是", "的。"], options: ["倒立", "正立"] },
    { text: ["物像偏向视野哪一方，玻片就向", "方向移动。"], options: ["相同", "相反"] },
    { text: ["物像的放大倍数是目镜和物镜放大倍数的", "。"], options: ["乘积", "和"] },
  ],
  title: ctx => ["认识显微镜", "对光", "调焦看清“上”字", "移到中央换高倍"][ctx.done.findIndex(d => !d)] ?? "探究完成",
  scene: ctx => <Scene ctx={ctx} seed={seed} />,
});
