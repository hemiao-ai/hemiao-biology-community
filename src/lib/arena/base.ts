/** 生物竞技场的公共出题工具：每局 15 题分三段；选择题作答为选项文字，判定为全等 */
import { shuffle } from "../rng";
import type { ArenaQuestion, ArenaStage, RoomEngine } from "./engine";

export const ROUND = 15;
export const STAGES: readonly ArenaStage[] = [
  { from: 0, points: 100, targetMs: 7000, label: "第一段" },
  { from: 5, points: 120, targetMs: 9000, label: "第二段" },
  { from: 10, points: 150, targetMs: 12000, label: "第三段" },
];
export const stageOf = (index: number) => (index >= 10 ? 2 : index >= 5 ? 1 : 0);
export interface ChoiceBody { prompt: string; answer: string; choices: string[]; explain: string; lesson: string }
export type BioQuestion<B> = ArenaQuestion & B & { answer: string; explain: string; lesson: string };

/** 选项：正确答案 + 干扰项去重后按种子打乱，最多 n 个 */
export function options(answer: string, distractors: readonly string[], seed: number, n = 4) {
  const rest = shuffle([...new Set(distractors.filter(d => d !== answer))], seed).slice(0, n - 1);
  return shuffle([answer, ...rest], seed + 1);
}

export function makeEngine<B extends { answer: string; explain: string; lesson: string; choices?: string[] }>(id: string, version: string, build: (seed: number, index: number, stage: number) => B): RoomEngine<BioQuestion<B>, string> {
  return {
    id, version, round: ROUND, stages: STAGES,
    question(seed, index) {
      const stage = stageOf(index), s = STAGES[stage];
      return { index, stage, points: s.points, targetMs: s.targetMs, ...build(seed * 31 + index * 977 + 13, index, stage) };
    },
    check: (q, input) => input === q.answer,
    allowsRetry: q => !q.choices || q.choices.length > 2,
    validInput: (input): input is string => typeof input === "string" && input.length > 0 && input.length <= 60,
  };
}
