import { grade7Spec } from "./definition";
import { UPPER_FOUNDATION } from "./upper-foundation";
import { UPPER_PLANTS } from "./upper-plants";
import { LOWER_NUTRITION } from "./lower-nutrition";
import { LOWER_REGULATION } from "./lower-regulation";

export const GRADE7_UPPER = { ...UPPER_FOUNDATION, ...UPPER_PLANTS };
export const GRADE7_LOWER = { ...LOWER_NUTRITION, ...LOWER_REGULATION };
export const GRADE7_LESSON_CONTENT = { ...GRADE7_UPPER, ...GRADE7_LOWER };
export type Grade7LessonType = keyof typeof GRADE7_LESSON_CONTENT;

export function isGrade7Lesson(type: string): type is Grade7LessonType {
  return Object.hasOwn(GRADE7_LESSON_CONTENT, type);
}

export const GRADE7_LESSON_SPECS = Object.fromEntries(
  Object.entries(GRADE7_LESSON_CONTENT).map(([type, lesson]) => [type, grade7Spec(lesson)]),
) as Record<Grade7LessonType, ReturnType<typeof grade7Spec>>;
