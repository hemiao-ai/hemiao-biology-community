import { notFound } from "next/navigation";
import { BOOKS, bookById } from "@/data/catalog";
import { CourseDetail } from "@/components/course/CourseDetail";

export function generateStaticParams() { return BOOKS.map(b => ({ book: b.id })); }
export default async function Page({ params }: { params: Promise<{ book: string }> }) {
  const { book } = await params;
  if (!bookById(book)) notFound();
  return <CourseDetail bookId={book} />;
}
