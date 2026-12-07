"use client";
import Link from "next/link";
import { bookById, pointHref, pointKey, pointNo } from "@/data/catalog";
import { LESSON_PLANS } from "@/data/lessons";
import { bookDeveloping, bookStats, pointStatus } from "@/lib/course-view";
import { useLearning } from "@/lib/progress";
import { AppShell } from "@/components/shell/AppShell";
import { ArrowRight, CaretLeft, Microscope, Star } from "@/components/ui/Icon";
import { BookCover } from "./BookCover";
import { VeinDivider } from "@/components/bio/Motifs";

export function CourseDetail({ bookId }: { bookId: string }) {
  const book = bookById(bookId)!, { progress } = useLearning(), s = bookStats(book, progress);
  return <AppShell active="/courses" title={book.title} subtitle={`${book.theme} · ${s.chapters} 章 · ${s.total} 个知识主题`} actions={<>{bookDeveloping(book.id) && <span className="label">研发中</span>}<Link href="/courses" className="btn btn-secondary btn-sm"><CaretLeft size={14} />全部教材</Link></>}>
    <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="space-y-4 lg:sticky lg:top-0 lg:self-start"><BookCover book={book} className="w-[160px]" />
        <dl className="divide-y divide-panel-border text-sm">{[["已开放", `${s.done} / ${s.open} 完成`], ["项目课", `${s.projects} 节`]].map(([k, v]) => <div key={k} className="flex justify-between py-2.5"><dt className="text-muted">{k}</dt><dd className="num font-bold">{v}</dd></div>)}</dl>
        <p className="text-xs leading-5 text-muted">点「开始探究」进入已开放的互动课。跨学科实践项目课即将开放。</p></aside>
      <div className="space-y-8">{book.chapters.map(chapter => <section key={chapter.id}>
        <div className="flex items-center gap-3 pb-1"><span className="bio-chapter-no">{chapter.no}</span><h2 className="h-display text-xl">{chapter.title}</h2><span className="ml-auto text-xs text-muted">{chapter.points.length} 节</span></div><VeinDivider />
        <ol className="divide-y divide-panel-border">{chapter.points.map(p => { const st = pointStatus(book, p, progress), key = pointKey(book.id, p.id), plan = LESSON_PLANS[key], live = st === "open" || st === "done";
          // 项目课、制作中的知识点还没有页面内容，只展示不链接
          const row = `group flex min-h-14 items-center gap-4 py-3 ${live ? "" : "text-muted"}`;
          const content = <>
            <span className="num w-10 shrink-0 text-sm text-muted">{pointNo(p)}</span>
            <span className="min-w-0 flex-1"><span className={`block truncate text-[15px] ${live ? "font-semibold text-ink" : ""}`}>{p.title}</span>
              {p.section && <span className="block truncate text-xs text-muted">{p.section}</span>}
              {plan && <span className="mt-0.5 flex items-center gap-1.5 text-xs text-accent"><Microscope size={13} weight="fill" />{plan.tools.join(" · ")}</span>}</span>
            {st === "done" ? <span className="flex text-accent-3">{[0, 1, 2].map(k => <Star key={k} size={14} weight={k < progress[key].stars ? "fill" : "regular"} />)}</span>
              : st === "open" ? <span className="btn btn-sm">开始探究<ArrowRight size={13} weight="bold" /></span>
              : <span className={`text-xs ${st === "project" ? "rounded-[6px] border border-dashed border-accent-2/70 px-2 py-0.5 text-accent-2" : ""}`}>{st === "project" ? "项目课 · 即将" : "制作中"}</span>}</>;
          return <li key={p.id}>{live ? <Link href={pointHref(book.id, p.id)} className={row}>{content}</Link> : <div className={row}>{content}</div>}</li>; })}</ol>
      </section>)}</div>
    </div>
  </AppShell>;
}
