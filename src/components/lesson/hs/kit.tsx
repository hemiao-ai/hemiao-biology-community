"use client";
/** 高中各册场景共用的小工具 */
import type { ReactNode } from "react";
import { Sorter } from "../LessonShell";

/** 由 { key: [文字, 类别] } 表直接出一个归类题 */
export function TableSorter<K extends string>({ table, cats, done, onMiss, onDone }: {
  table: Record<string, readonly [string, K]>; cats: Record<K, string>; done: boolean; onMiss: (t: string) => void; onDone: (picked: Record<string, K>) => void;
}) {
  const items = Object.fromEntries(Object.entries(table).map(([k, v]) => [k, v[0]]));
  const answer = Object.fromEntries(Object.entries(table).map(([k, v]) => [k, v[1]])) as Record<string, K>;
  return <Sorter items={items} cats={cats} answer={answer} done={done} onMiss={onMiss} onDone={onDone} />;
}

/** 左边示意图、右边操作的两栏 */
export const Two = ({ left, right }: { left: ReactNode; right: ReactNode }) =>
  <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"><div className="min-w-0 space-y-2">{left}</div><div className="min-w-0 space-y-3">{right}</div></div>;

/** 灰底的说明框 */
export const Brief = ({ children }: { children: ReactNode }) => <div className="rounded-[10px] bg-raised p-3 text-sm leading-6">{children}</div>;
