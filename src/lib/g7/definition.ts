import { int, rng } from "../rng";
import { obj, sameList, sameMap, type LessonSpec } from "../spec";

export type Question = readonly [prompt: string, answer: string, ...distractors: string[]];
export type Observation = readonly [name: string, detail: string];
type SortItem = readonly [name: string, category: string];
type Trial = readonly [condition: string, value: number, detail: string];

export type Activity =
  | { kind: "sequence"; prompt: string; steps: readonly Observation[] }
  | { kind: "sort"; prompt: string; categories: readonly string[]; items: readonly SortItem[] }
  | { kind: "inspect"; prompt: string; samples: readonly Observation[] }
  | { kind: "measure"; prompt: string; metric: string; unit: string; trials: readonly Trial[]; varies: boolean };

export interface Grade7Lesson {
  title: string;
  tool: string;
  context: Observation;
  contrast: Observation;
  guess: Question;
  activity: Activity;
  check: Question;
  finding: string;
  conclusion: readonly [before: string, answer: string, distractor: string, after?: string];
  quiz: readonly [Question, Question];
}

export const sequence = (prompt: string, steps: readonly Observation[]): Activity => ({ kind: "sequence", prompt, steps });
export const sort = (prompt: string, categories: readonly string[], items: readonly SortItem[]): Activity => ({ kind: "sort", prompt, categories, items });
export const inspect = (prompt: string, samples: readonly Observation[]): Activity => ({ kind: "inspect", prompt, samples });
export const measure = (prompt: string, metric: string, unit: string, trials: readonly Trial[], varies = false): Activity =>
  ({ kind: "measure", prompt, metric, unit, trials, varies });

export function readings(activity: Extract<Activity, { kind: "measure" }>, seed: number) {
  const offset = activity.varies ? int(rng(seed + 71), 0, 2) : 0;
  return activity.trials.map(([, value]) => value === 0 ? 0 : value + offset);
}

export function activityLabels(activity: Activity) {
  switch (activity.kind) {
    case "sequence": return activity.steps.map(([name]) => name);
    case "sort": return activity.items.map(([name]) => name);
    case "inspect": return activity.samples.map(([name]) => name);
    case "measure": return activity.trials.map(([name]) => name);
  }
}

export function validateActivity(activity: Activity, seed: number, raw: unknown) {
  switch (activity.kind) {
    case "sequence":
      return sameList(raw, activityLabels(activity));
    case "sort":
      return sameMap(raw, Object.fromEntries(activity.items));
    case "inspect":
      return sameList(raw, activityLabels(activity));
    case "measure": {
      const values = readings(activity, seed);
      return sameMap(raw, Object.fromEntries(activity.trials.map(([label], i) => [label, values[i]])));
    }
  }
}

export function grade7Spec(lesson: Grade7Lesson): LessonSpec {
  return {
    tasks: 2,
    conclusion: [lesson.conclusion[1]],
    quiz: lesson.quiz.map(([q, answer, ...distractors], index) => ({ q, answer, options: index === 0 ? [...distractors, answer] : [answer, ...distractors] })),
    check(seed, raw) {
      const evidence = obj(raw);
      if (!validateActivity(lesson.activity, seed, evidence.activity)) return "操作记录与本次探究不符";
      return evidence.interpretation === lesson.check[1] ? null : "对实验结果的解释不正确";
    },
  };
}
