/** 知识点规格的公共类型与判定工具 */
export interface QuizItem { q: string; options: string[]; answer: string }
export interface LessonSpec { tasks: number; conclusion: string[]; quiz: QuizItem[]; check: (seed: number, data: Record<string, unknown>) => string | null }
export const obj = (v: unknown) => (v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : {});
export const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : NaN);
export const quiz = (...q: [string, string[], string][]): QuizItem[] => q.map(([qq, options, answer]) => ({ q: qq, options, answer }));
/** 提交的映射与标准答案逐项相同（只检查标准答案里的键） */
export const sameMap = (v: unknown, answer: Record<string, unknown>) => { const o = obj(v); return Object.keys(answer).every(k => o[k] === answer[k]); };
export const sameList = (v: unknown, answer: readonly unknown[]) => Array.isArray(v) && v.length === answer.length && answer.every((x, i) => v[i] === x);
export const sameSet = (v: unknown, answer: readonly unknown[]) => Array.isArray(v) && v.length === answer.length && answer.every(x => v.includes(x));
/** 由 { key: [label, answer] } 形式的表得到 { key: answer } */
export const answers = <T extends Record<string, readonly unknown[]>>(t: T, i = 1) => Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v[i]]));
