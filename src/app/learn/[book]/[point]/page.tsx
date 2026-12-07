import { notFound } from "next/navigation";
import Link from "next/link";
import { BOOKS, findPoint, pointKey } from "@/data/catalog";
import { LESSON_PLANS } from "@/data/lessons";
import { Workbench } from "@/components/lesson/Workbench";
import { AppShell, Card } from "@/components/shell/AppShell";

export function generateStaticParams() {
  return BOOKS.flatMap(b => b.chapters.flatMap(c => c.points.map(p => ({ book: b.id, point: p.id }))));
}
export default async function Page({ params }: { params: Promise<{ book: string; point: string }> }) {
  const { book, point } = await params, found = findPoint(book, point);
  if (!found) notFound();
  const plan = LESSON_PLANS[pointKey(book, point)], crumb = `${found.book.short} · ${found.chapter.no} ${found.chapter.title} · ${found.point.section ?? found.point.title}`;
  if (!plan) return <AppShell active="/courses" title={found.point.title} subtitle={crumb}>
    <Card title={found.point.kind === "project" ? "项目课即将开放" : "这一节正在制作中"}><p className="text-sm leading-7 text-muted">{found.point.kind === "project" ? "这是跨学科实践活动，即将开放。先回到课程路线，选择已经开放的互动课。" : "回到课程路线，可选择已经开放的互动课。"}</p>
      <Link href={`/courses/${book}`} className="btn btn-secondary mt-4">返回课程路线</Link></Card>
  </AppShell>;
  return <Workbench bookId={book} pointId={point} type={plan.type} title={plan.title} backHref={`/courses/${book}`} crumb={crumb} />;
}
