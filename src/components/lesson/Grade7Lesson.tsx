"use client";

import Image from "next/image";
import { useState } from "react";
import { Note, Pick, Sequencer, TaskTabs } from "@/components/bio/kit";
import { Books, Check, Eye, Flask, Microscope, Notebook, Tree } from "@/components/ui/Icon";
import { activityLabels, readings, type Activity, type Grade7Lesson as Content, type Observation } from "@/lib/g7/definition";
import { GRADE7_LESSON_CONTENT, type Grade7LessonType } from "@/lib/g7/lessons";
import { shuffle } from "@/lib/rng";
import { Sorter, type LessonConfig, type LessonCtx } from "./LessonShell";

const ACTIVITY_NAMES = { inspect: "查看标本", measure: "运行实验", sequence: "连接过程", sort: "整理记录" };
const MARKS = { inspect: Microscope, measure: Flask, sequence: Tree, sort: Books };
const SCENE_ART: Record<string, string> = {
  c1: "pep-g7a", c2: "suk-g7b", c3: "sh54-g7a", c4: "suj-g7b", c5: "js-g7a",
  c6: "bj-g8a", c7: "suj-g8a", c8: "lk54-g7b", c9: "bj-g8a", c10: "suj-g8a", c11: "jn-g8a",
};
type ActivityProps<T extends Activity> = { activity: T; seed: number; ctx: LessonCtx };

function MeasurePanel({ activity, seed, ctx }: ActivityProps<Extract<Activity, { kind: "measure" }>>) {
  const values = readings(activity, seed);
  const max = Math.max(1, ...values);
  const [active, setActive] = useState(0);
  const [recorded, setRecorded] = useState<number[]>(() => ctx.done[0] ? activity.trials.map((_, i) => i) : []);
  const [condition, , detail] = activity.trials[active];
  const measured = recorded.includes(active);
  const run = () => {
    if (!measured) setRecorded([...recorded, active]);
  };
  return <div className="space-y-4">
    <div className="flex flex-wrap gap-2" aria-label="选择实验条件" role="group">
      {activity.trials.map(([label], i) => <button type="button" key={label} className="choice h-auto min-h-10 py-1.5" aria-pressed={i === active}
        onClick={() => setActive(i)}>{label}{recorded.includes(i) && <Check size={15} aria-label="已测量" />}</button>)}
    </div>
    <section className="space-y-3 rounded-[12px] border border-panel-border bg-panel-solid p-4">
      <div className="flex items-start justify-between gap-3">
        <div><h3 className="font-bold">{condition}</h3><div className="label">{activity.metric}</div></div>
        {!measured && <button type="button" className="btn btn-sm shrink-0" onClick={run}>运行并记录</button>}
      </div>
      {measured ? <div aria-live="polite">
        <p className="num text-3xl font-black text-accent">{values[active]}<span className="ml-1 text-sm">{activity.unit}</span></p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-raised" aria-hidden="true"><div className="h-full bg-accent" style={{ width: `${values[active] * 100 / max}%` }} /></div>
        <p className="mt-2 text-sm leading-6 text-muted">{detail}</p>
      </div> : <p className="text-sm text-muted">运行后读取这一组的结果。</p>}
    </section>
    <dl aria-label="实验读数" className="grid gap-2 sm:grid-cols-3">
      {activity.trials.map(([label], i) => <div key={label} className="min-w-0 rounded-[10px] bg-raised p-3">
        <dt className="text-sm font-semibold">{label}</dt>
        <dd className="mt-1 text-sm text-muted">{recorded.includes(i) ? <>
          <strong className="num mr-1 text-xl text-ink">{values[i]}</strong>{activity.unit}
          <div className="mt-2 h-1.5 rounded-full bg-panel-solid" aria-hidden="true">
            <div className="h-full rounded-full bg-accent" style={{ width: `${values[i] * 100 / max}%` }} />
          </div>
        </> : "待测量"}</dd>
      </div>)}
    </dl>
    {!ctx.done[0] && <button type="button" className="btn" disabled={recorded.length !== values.length}
      onClick={() => ctx.complete(0, "读数已记录。用数据解释观察结果。", { activity: Object.fromEntries(activity.trials.map(([label], i) => [label, values[i]])) })}>提交实验记录</button>}
  </div>;
}

function InspectPanel({ activity, ctx }: ActivityProps<Extract<Activity, { kind: "inspect" }>>) {
  const [active, setActive] = useState<number | null>(ctx.done[0] ? 0 : null);
  const [seen, setSeen] = useState<number[]>(() => ctx.done[0] ? activity.samples.map((_, i) => i) : []);
  const open = (index: number) => {
    setActive(index);
    if (!seen.includes(index)) setSeen([...seen, index]);
  };
  return <div className="space-y-4">
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" aria-label="可查看的观察卡" role="group">
      {activity.samples.map(([label], i) => <button key={label} type="button" aria-pressed={active === i}
        className="choice h-auto min-h-14 py-2 text-left" onClick={() => open(i)}>
        {seen.includes(i) ? <Check size={16} aria-label="已查看" /> : <Eye size={16} aria-hidden="true" />}
        {label}
      </button>)}
    </div>
    <section className="min-h-28 rounded-[12px] border border-panel-border bg-panel-solid p-4" aria-live="polite">
      {active === null ? <p className="text-sm text-muted">选择一张卡，查看观察结果。</p> : <>
        <h3 className="font-bold">{activity.samples[active][0]}</h3>
        <p className="mt-2 text-sm leading-6 text-muted">{activity.samples[active][1]}</p>
      </>}
    </section>
    {!ctx.done[0] && <div className="flex flex-wrap items-center gap-3">
      <button type="button" className="btn" disabled={seen.length !== activity.samples.length}
        onClick={() => ctx.complete(0, "观察记录已保存。用看到的证据回答下一题。", { activity: activityLabels(activity) })}>保存观察记录</button>
      <Note>已查看 {seen.length} / {activity.samples.length} 张</Note>
    </div>}
  </div>;
}

function SequencePanel({ activity, seed, ctx }: ActivityProps<Extract<Activity, { kind: "sequence" }>>) {
  const order = activityLabels(activity);
  const details = Object.fromEntries(activity.steps.map(([label, detail]) => [label, `${label} · ${detail}`]));
  const [chosen, setChosen] = useState<string[]>(() => ctx.done[0] ? order : []);
  return <div className="space-y-4">
    <ol className="flex flex-wrap items-center gap-2 rounded-[12px] bg-raised p-3 text-sm" aria-label="已连接的步骤">
      {chosen.length === 0 && <li className="text-muted">从下方选择起点。</li>}
      {chosen.map((step, i) => <li key={step} className="flex items-center gap-2">
        {i > 0 && <span aria-hidden="true" className="text-muted">→</span>}
        <span className="rounded-lg bg-panel-solid px-2.5 py-1.5 font-semibold">{step}</span>
      </li>)}
    </ol>
    <Sequencer seed={seed} cards={details} answer={order} done={ctx.done[0]} onMiss={ctx.miss} onProgress={setChosen}
      hint={next => `这一环还没接上。找一找「${next}」对应的卡片。`}
      onDone={steps => ctx.complete(0, "路线已连接，下一步判断其中的因果关系。", { activity: steps })} />
  </div>;
}

function ActivityPanel({ activity, seed, ctx }: { activity: Activity; seed: number; ctx: LessonCtx }) {
  switch (activity.kind) {
    case "measure": return <MeasurePanel activity={activity} seed={seed} ctx={ctx} />;
    case "inspect": return <InspectPanel activity={activity} seed={seed} ctx={ctx} />;
    case "sequence": return <SequencePanel activity={activity} seed={seed} ctx={ctx} />;
    case "sort": {
      const items = Object.fromEntries(shuffle(activity.items, seed).map(([name]) => [name, name]));
      const cats = Object.fromEntries(activity.categories.map(category => [category, category]));
      return <Sorter items={items} cats={cats} answer={Object.fromEntries(activity.items)} done={ctx.done[0]} onMiss={ctx.miss}
        onDone={answer => ctx.complete(0, "归类已完成。根据刚才整理的记录解释现象。", { activity: answer })} />;
    }
  }
}

function EvidenceReview({ activity, seed }: { activity: Activity; seed: number }) {
  const labels = activityLabels(activity);
  let notes: readonly string[];
  switch (activity.kind) {
    case "measure": notes = readings(activity, seed).map(value => `${activity.metric} ${value}${activity.unit}`); break;
    case "sequence": notes = activity.steps.map(([, detail]) => detail); break;
    case "inspect": notes = activity.samples.map(([, detail]) => detail); break;
    case "sort": notes = activity.items.map(([, category]) => category); break;
  }
  return <details className="rounded-[10px] border border-panel-border p-3 text-sm">
    <summary className="cursor-pointer font-semibold">查看实验记录</summary>
    <ol className="mt-2 space-y-2 leading-6">{labels.map((label, i) => <li key={label}><b>{label}</b><span className="ml-2 text-muted">{notes[i]}</span></li>)}</ol>
  </details>;
}

function Scenario({ content, seed, ctx }: { content: Content; seed: number; ctx: LessonCtx }) {
  const [question, answer, ...distractors] = content.check;
  const options = Object.fromEntries(shuffle([answer, ...distractors], seed + 15).map(choice => [choice, choice]));
  const task = ACTIVITY_NAMES[content.activity.kind];
  return <TaskTabs ctx={ctx} labels={[task, "解释结果"]} render={index => index === 0 ? <div className="space-y-4">
    <p className="text-sm leading-6 text-muted">{content.activity.prompt}</p>
    <ActivityPanel activity={content.activity} seed={seed} ctx={ctx} />
  </div> : <div className="space-y-3">
    <Pick q={question} options={options} answer={answer} done={ctx.done[1]} onMiss={ctx.miss}
      onRight={interpretation => ctx.complete(1, content.finding, { interpretation })} />
    <EvidenceReview activity={content.activity} seed={seed} />
  </div>} />;
}

function SceneCaption({ scene, image, activity, record = false }: { scene: Observation; image?: string; activity: Activity; record?: boolean }) {
  const Icon = record ? MARKS[activity.kind] : Notebook;
  return {
    caption: scene[1],
    art: <div className="relative grid size-full place-items-center overflow-hidden bg-raised">
      {image ? <>
        <Image src={`/covers/${image}.webp`} alt="" fill unoptimized className="object-cover" />
        <span className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-[#12241d]/95 via-[#12241d]/35 to-transparent" />
      </> : <Icon size={88} weight="duotone" className="text-accent" aria-hidden="true" />}
      <strong className={`absolute inset-x-0 bottom-0 p-4 text-left text-sm sm:text-lg ${image ? "text-white" : "text-ink"}`}>{scene[0]}</strong>
    </div>,
  };
}

export function grade7Lesson(type: Grade7LessonType, seed: number): LessonConfig {
  const content = GRADE7_LESSON_CONTENT[type];
  const chapter = type.split("s")[0];
  const art = SCENE_ART[chapter];
  const [guess, guessAnswer, ...guessDistractors] = content.guess;
  const guesses = shuffle([guessAnswer, ...guessDistractors], seed + 23);
  const [before, correct, distractor, after = "。"] = content.conclusion;
  return {
    phenomenon: {
      question: guess,
      cards: [SceneCaption({ scene: content.context, image: art, activity: content.activity }), SceneCaption({ scene: content.contrast, activity: content.activity, record: true })],
    },
    guess: { question: guess, options: guesses, right: guesses.indexOf(guessAnswer), reveal: content.finding },
    tasks: [[content.tool, ACTIVITY_NAMES[content.activity.kind]], ["解释结果", "根据记录判断"]],
    title: () => content.tool,
    blanks: [{ text: [before, after], options: shuffle([correct, distractor], seed + 39) }],
    scene: ctx => <Scenario content={content} ctx={ctx} seed={seed} />,
  };
}
