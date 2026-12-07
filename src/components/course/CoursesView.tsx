"use client";
import Link from "next/link";
import { useState } from "react";
import { BOOKS } from "@/data/catalog";
import { bookStats } from "@/lib/course-view";
import { useLearning } from "@/lib/progress";
import { AppShell } from "@/components/shell/AppShell";
import { ArrowRight } from "@/components/ui/Icon";
import { BookCover } from "./BookCover";

const EDITIONS = [{ id: "bsd", name: "北师大版（初中）", stage: "初中" }, { id: "pep-hs", name: "人教版（高中）", stage: "高中" }] as const;

export function CoursesView() {
  const { progress } = useLearning();
  const [editionId, setEditionId] = useState("bsd");
  const stage = EDITIONS.find(edition => edition.id === editionId)?.stage;

  return <AppShell active="/courses" title="教材课程" subtitle="北师大版初中 · 人教版高中">
    <div role="group" aria-label="选择教材版本" className="mb-5 flex flex-wrap gap-2">
      {EDITIONS.map(edition => (
        <button key={edition.id} type="button" aria-pressed={edition.id === editionId} onClick={() => setEditionId(edition.id)}
          className={`btn min-h-11 px-3 text-sm ${edition.id === editionId ? "btn-ink" : "btn-secondary"}`}>
          {edition.name}
        </button>
      ))}
    </div>
    <div className="space-y-4">{BOOKS.filter(b => b.stage === (stage ?? "初中")).map(b => { const s = bookStats(b, progress);
      return <Link key={b.id} href={`/courses/${b.id}`} className="panel group grid gap-5 p-5 transition hover:-translate-y-0.5 md:grid-cols-[144px_minmax(0,1fr)_180px]">
        <BookCover book={b} className="w-36" />
        <div className="min-w-0"><div className="label">{b.grade} · {b.theme}</div><h2 className="h-display mt-1 text-xl">{b.title}</h2>
          <ol className="mt-3 grid gap-x-6 gap-y-1 text-sm text-muted sm:grid-cols-2">{b.chapters.map(c => <li key={c.id} className="truncate"><span className="num mr-2 text-xs">{c.no}</span>{c.title}</li>)}</ol></div>
        <dl className="grid grid-cols-3 gap-2 md:grid-cols-1 md:content-start">{[["章", s.chapters], ["知识主题", s.total], ["已开放", s.open]].map(([k, v]) => <div key={k} className="md:flex md:items-baseline md:justify-between"><dt className="label">{k}</dt><dd className="num text-xl font-bold">{v}</dd></div>)}
          <span className="btn btn-secondary btn-sm col-span-3 mt-2 md:col-span-1">查看路线<ArrowRight size={13} /></span></dl>
      </Link>; })}
    </div>
  </AppShell>;
}
