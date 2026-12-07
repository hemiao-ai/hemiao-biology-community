import { pointKey, type Book, type Point } from "../data/catalog";
import { LESSON_PLANS } from "../data/lessons";
import type { Progress } from "./progress";

export type PointStatus = "done" | "open" | "project" | "soon";
export function pointStatus(book: Book, point: Point, progress: Progress): PointStatus {
  const key = pointKey(book.id, point.id);
  if (LESSON_PLANS[key]) return progress[key] ? "done" : "open";
  return point.kind === "project" ? "project" : "soon";
}
export function bookStats(book: Book, progress: Progress) {
  const points = book.chapters.flatMap(c => c.points), open = points.filter(p => LESSON_PLANS[pointKey(book.id, p.id)]), done = open.filter(p => progress[pointKey(book.id, p.id)]);
  return { total: points.length, chapters: book.chapters.length, open: open.length, done: done.length, projects: points.filter(p => p.kind === "project").length };
}
/** 研发中：这册教材还没有任何已开放的知识点（`LESSON_PLANS` 里没有以 `<bookId>/` 开头的键）。封面预览的其他版本（如 `pep-g7a`）不在目录里，也算研发中。 */
export function bookDeveloping(bookId: string) {
  return !Object.keys(LESSON_PLANS).some(key => key.startsWith(`${bookId}/`));
}
