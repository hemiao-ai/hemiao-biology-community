import Link from "next/link";
import { AppShell } from "@/components/shell/AppShell";
import { ArrowRight, BookOpenText, Trophy } from "@/components/ui/Icon";
import { BookCover } from "@/components/course/BookCover";
import { BOOKS } from "@/data/catalog";

export default function Home() {
  const firstBook = BOOKS[0];
  return <AppShell active="/" title="禾苗生物社区版">
    <section className="panel grid items-center gap-6 p-6 sm:grid-cols-[minmax(0,1fr)_156px] sm:p-8">
      <div>
        <h2 className="h-display text-3xl sm:text-4xl">动手学懂生物</h2>
        <p className="mt-3 max-w-xl text-sm leading-7 text-muted">从摆放玻片、寻找细胞核，到推演食物网和遗传规律。按教材选一个知识点，带着问题做一次互动探究。</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link className="btn" href="/courses"><BookOpenText size={18} />选择教材</Link>
          <Link className="btn btn-secondary" href={`/courses/${firstBook.id}`}>从七年级上册开始<ArrowRight size={15} /></Link>
        </div>
      </div>
      <BookCover book={firstBook} className="hidden w-full sm:block" />
    </section>
    <section className="panel mt-4 flex flex-wrap items-center gap-4 p-5 sm:p-6">
      <span className="bio-icon-cell grid size-12 shrink-0 place-items-center bg-accent-3/15 text-accent-3"><Trophy size={27} /></span>
      <div className="min-w-48 flex-1"><h2 className="h-display text-xl">生物竞技场</h2>
        <p className="mt-1 text-sm leading-6 text-muted">四种挑战，每局 15 题。成绩和探究进度保存在当前浏览器。</p></div>
      <Link className="btn btn-secondary" href="/arena">查看挑战<ArrowRight size={15} /></Link>
    </section>
  </AppShell>;
}
