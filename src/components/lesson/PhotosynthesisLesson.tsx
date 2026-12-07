"use client";

import Image from "next/image";
import { useState } from "react";
import { Note, Pick, TaskTabs } from "@/components/bio/kit";
import { Drop, Plant, Sun } from "@/components/ui/Icon";
import { BUBBLE_CONTROL, bubbleCount, LEAF_LABELS, LEAF_SIDES, litSide, type BubbleConditions, type BubbleTrial, type LeafSide } from "@/lib/g7a/photosynthesis";
import type { LessonConfig, LessonCtx } from "./LessonShell";

interface LeafResult { covered: LeafSide; blue: LeafSide }
type Comparisons = Partial<Record<"light" | "carbon", BubbleTrial>>;

const LEAF_STEPS = ["选择要遮光的一侧", "遮光并模拟照光", "去掉黑纸并脱色", "滴加碘液"] as const;

function LeafPicture({ covered, phase = 0 }: { covered?: LeafSide; phase?: number }) {
  const partName = (side: LeafSide) => {
    if (phase >= 3) return side === covered ? "浅黄褐色" : "蓝黑色";
    if (phase === 2) return "已脱色";
    return side === covered ? (phase === 1 ? "已遮光" : "准备遮光") : "绿色";
  };
  return <div role="img" aria-label={`叶片，左半边${partName("left")}，右半边${partName("right")}`}
    className="grid h-full min-h-32 w-full place-items-center rounded-[12px] bg-[var(--canvas)] px-6 py-4 sm:min-h-44">
    <div className="relative grid h-23 w-full max-w-60 grid-cols-2 overflow-hidden rounded-[65%_10%_65%_10%] border-2 border-ink/30 shadow-sm sm:h-30 sm:max-w-72">
      {LEAF_SIDES.map(side => {
        const coveredNow = side === covered && phase < 2;
        const pigment = phase >= 3 && side !== covered ? "bg-[#28395f]" : phase >= 2 ? "bg-[#d7bc74]" : "bg-[#6caa4d]";
        return <div key={side} className={pigment}>
          {coveredNow && <div aria-hidden="true" className={`absolute inset-y-0 z-10 w-1/2 bg-[#252a29] bg-[repeating-linear-gradient(135deg,transparent_0_7px,#ffffff18_7px_9px)] ${side === "left" ? "left-0" : "right-0"}`} />}
        </div>;
      })}
      <div aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px -rotate-[22deg] bg-white/40" />
      <div aria-hidden="true" className="absolute inset-y-0 left-1/2 z-20 border-l border-dashed border-white/70" />
    </div>
  </div>;
}

function LeafLab({ result, onRecord, onMiss }: { result?: LeafResult; onRecord: (result: LeafResult) => void; onMiss: LessonCtx["miss"] }) {
  const [covered, setCovered] = useState<LeafSide | undefined>(result?.covered);
  const [phase, setPhase] = useState(result ? 3 : 0);
  return <div className="space-y-4">
    <p className="text-sm leading-6 text-muted">{phase === 0
      ? "叶片已经过暗处理，消耗了原有的淀粉。请选择一侧用黑纸盖住，把同一片叶的两半作对照。"
      : phase === 3 ? "对比同一片叶的两半，观察滴碘后的颜色。" : "保留同一片叶的见光和遮光条件，继续完成显色实验。"}</p>
    <LeafPicture covered={covered} phase={phase} />
    <div className="grid grid-cols-2 gap-2 text-center text-sm leading-5" aria-live="polite">
      {LEAF_SIDES.map(side => <div className="rounded-[10px] bg-raised p-2" key={side}>
        <strong>{LEAF_LABELS[side]}</strong> <span className="text-muted">{side === covered ? "遮光组" : covered ? "见光组" : "待设置"}</span>
        {phase >= 3 && <p className="font-semibold">{side === covered ? "浅黄褐色" : "蓝黑色"}</p>}
      </div>)}
    </div>
    <div className="flex flex-wrap items-center gap-2">
      {phase === 0 && LEAF_SIDES.map(side => <button key={side} type="button" className="choice" aria-pressed={covered === side} onClick={() => setCovered(side)}>遮住{LEAF_LABELS[side]}</button>)}
      {phase < 3 && <button type="button" className="btn" disabled={!covered} onClick={() => setPhase(phase + 1)}>{LEAF_STEPS[phase + 1]}</button>}
      {phase > 0 && !result && <button type="button" className="btn btn-secondary" onClick={() => { setCovered(undefined); setPhase(0); }}>重做显色</button>}
    </div>
    {phase === 1 && <Note>两侧照光时间相同，黑纸遮住的一侧接收不到光。</Note>}
    {phase === 2 && <Note>脱去叶片原有的绿色，有助于看清加碘后的颜色。</Note>}
    {phase === 3 && covered && <Pick q="哪半边变成蓝黑色，说明检测到了淀粉？"
      options={LEAF_LABELS} answer={litSide(covered)} done={Boolean(result)} onMiss={onMiss}
      onRight={blue => onRecord({ covered, blue })} />}
  </div>;
}

function BubbleJar({ label, conditions, count }: { label: string; conditions: BubbleConditions; count: number }) {
  return <div className="min-w-0 rounded-[12px] border border-panel-border bg-panel-solid p-3 text-center sm:p-4">
    <h3 className="text-sm font-bold">{label}</h3>
    <p className="mt-1 text-xs text-muted">{conditions.light ? "有光" : "无光"} · CO₂ {conditions.carbon === "high" ? "较多" : "较少"}</p>
    <div aria-hidden="true" className={`relative mx-auto mt-3 h-28 w-full max-w-36 overflow-hidden rounded-b-2xl border-2 border-t-0 border-[#6b9ea0] ${conditions.light ? "bg-[#e0f4e9]" : "bg-[#b8cbc8]"}`}>
      <div className="absolute inset-x-0 bottom-0 h-21 border-t border-[#6b9ea0] bg-[#a9dcd0]" />
      {Array.from({ length: count }, (_, i) => <span key={i} className="absolute z-10 rounded-full border border-[#3d7a7a] bg-white/75"
        style={{ width: 5 + i % 3 * 2, height: 5 + i % 3 * 2, left: `${33 + i * 17 % 39}%`, bottom: `${36 + i * 13 % 53}%` }} />)}
      <Plant className="absolute inset-x-0 bottom-1 mx-auto size-13 text-[#35734c]" weight="fill" />
    </div>
    <p className="mt-2 text-sm" aria-live="polite"><strong className="num text-xl">{count}</strong> 个气泡</p>
  </div>;
}

function WaterweedLab({ seed, comparisons, onRecord, onMiss }: { seed: number; comparisons: Comparisons; onRecord: (comparisons: Comparisons) => void; onMiss: LessonCtx["miss"] }) {
  const [trial, setTrial] = useState<BubbleConditions>(comparisons.carbon ?? BUBBLE_CONTROL);
  const reference = bubbleCount(seed, BUBBLE_CONTROL);
  const bubbles = bubbleCount(seed, trial);
  const changed = Number(!trial.light) + Number(trial.carbon === "low");
  const factor = trial.light ? "carbon" : "light";
  const recorded = changed === 1 && Boolean(comparisons[factor]);
  const done = Boolean(comparisons.light && comparisons.carbon);

  const record = () => {
    if (changed !== 1) {
      onMiss(changed === 0 ? "两组条件一样。请先改变其中一个条件。" : "光照和二氧化碳都变了。每次只改变一个条件，才能判断它的作用。");
      return;
    }
    onRecord({ ...comparisons, [factor]: { ...trial, bubbles } });
  };

  return <div className="space-y-4">
    <p className="text-sm leading-6 text-muted">对照组一直有光，且二氧化碳供应较多。用同样的水草和观察时长，每次只改实验组的一个条件。</p>
    <div className="grid grid-cols-2 gap-2 sm:gap-4">
      <BubbleJar label="对照组" conditions={BUBBLE_CONTROL} count={reference} />
      <BubbleJar label="实验组" conditions={trial} count={bubbles} />
    </div>
    <div className="flex flex-wrap gap-x-6 gap-y-3">
      <fieldset><legend className="label mb-1">实验组光照</legend><div className="seg">
        <button type="button" aria-pressed={trial.light} onClick={() => setTrial({ ...trial, light: true })}>有光</button>
        <button type="button" aria-pressed={!trial.light} onClick={() => setTrial({ ...trial, light: false })}>无光</button>
      </div></fieldset>
      <fieldset><legend className="label mb-1">实验组二氧化碳</legend><div className="seg">
        <button type="button" aria-pressed={trial.carbon === "high"} onClick={() => setTrial({ ...trial, carbon: "high" })}>较多</button>
        <button type="button" aria-pressed={trial.carbon === "low"} onClick={() => setTrial({ ...trial, carbon: "low" })}>较少</button>
      </div></fieldset>
    </div>
    <div className="flex flex-wrap items-center gap-3">
      {!done && <button type="button" className="btn" disabled={recorded} onClick={record}>{recorded ? "本组已记录" : "记录这组对照"}</button>}
      <Note>气泡数为模拟读数，用于比较产氧现象。</Note>
    </div>
    <dl className="grid gap-2 text-sm sm:grid-cols-2" aria-label="对照记录" aria-live="polite">
      {([["light", "只改变光照"], ["carbon", "只改变二氧化碳"]] as const).map(([key, label]) => <div key={key} className="rounded-[10px] bg-raised p-3">
        <dt className="font-semibold">{label}</dt>
        <dd className="mt-1 text-muted">{comparisons[key] ? `气泡数 ${reference} → ${comparisons[key].bubbles}` : "待记录"}</dd>
      </div>)}
    </dl>
  </div>;
}

function PhotosynthesisLab({ seed, ctx }: { seed: number; ctx: LessonCtx }) {
  const [leaf, setLeaf] = useState<LeafResult>();
  const [comparisons, setComparisons] = useState<Comparisons>({});
  return <TaskTabs ctx={ctx} labels={["叶片显色", "水草气泡"]} render={i => i === 0
    ? <LeafLab result={leaf} onMiss={ctx.miss} onRecord={result => {
      setLeaf(result);
      ctx.complete(0, "见光的一侧变成蓝黑色，说明在本实验中见光部分产生并积累了淀粉。", { leaf: result });
    }} />
    : <WaterweedLab seed={seed} comparisons={comparisons} onMiss={ctx.miss} onRecord={results => {
      setComparisons(results);
      if (results.light && results.carbon) ctx.complete(1, "保持其他条件相同，两组对照分别显示光照和二氧化碳供应会影响产氧。", { comparisons: results });
      else ctx.say(results.light ? "光照对照已记录。接下来恢复光照，只改变二氧化碳供应。" : "二氧化碳对照已记录。接下来恢复二氧化碳供应，只改变光照。");
    }} />} />;
}

export const photosynthesis = (seed: number): LessonConfig => ({
  phenomenon: {
    question: "同一片叶，一半有光、一半无光，哪一半能积累淀粉？",
    cards: [
      { caption: "在温室里，叶片利用光提供的能量制造有机物。", art: <div className="relative size-full"><Image src="/covers/suj-g7b.webp" alt="温室里的幼苗" fill unoptimized className="object-cover object-[50%_58%]" /></div> },
      { caption: "把叶片分成两半，就能比较见光和遮光的结果。", art: <div className="relative size-full overflow-hidden"><LeafPicture covered="left" /><Sun size={25} weight="fill" className="absolute right-[9%] top-3 text-[#c88424]" aria-hidden="true" /><Drop size={20} weight="fill" className="absolute bottom-3 left-[9%] text-[#6f5a92]" aria-hidden="true" /></div> },
    ],
  },
  guess: { question: "实验结束时，哪半片叶滴碘后会变蓝黑？", options: ["被黑纸盖住的一半", "见光的一半", "两半都会变蓝黑"], right: 1,
    reveal: "在本次对照实验中，叶片见光处积累了淀粉，滴碘后变成蓝黑色。" },
  tasks: [["叶片显色", "遮光、照光、滴碘"], ["水草气泡", "一次只改变一个条件"]],
  title: () => "光合作用实验",
  blanks: [
    { text: ["绿色植物进行光合作用需要", "。"], options: ["光", "土壤"] },
    { text: ["碘液让见光处变蓝黑，说明这里积累了", "。"], options: ["淀粉", "氧气"] },
    { text: ["绿色叶片进行光合作用的主要场所是", "。"], options: ["液泡", "叶绿体"] },
    { text: ["光合作用的原料是", "。"], options: ["有机物和氧气", "二氧化碳和水"] },
    { text: ["绿色植物制造有机物时还会释放", "。"], options: ["二氧化碳", "氧气"] },
  ],
  scene: ctx => <PhotosynthesisLab seed={seed} ctx={ctx} />,
});
