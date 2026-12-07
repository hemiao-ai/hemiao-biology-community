import Image from "next/image";
import type { Book } from "@/data/catalog";
import { Plant } from "@/components/ui/Icon";

export function BookCover({ book, edition: editionProp, level: levelProp, className = "" }: {
  book: Pick<Book, "id" | "title" | "color"> & Partial<Pick<Book, "topic" | "stage" | "edition">>;
  edition?: string;
  level?: "初中" | "高中";
  className?: string;
}) {
  // 目录里的高中教材（人教版）与封面预览一样，标出版本和学段
  const edition = editionProp ?? (book.stage === "高中" ? book.edition : undefined), level = levelProp ?? book.stage ?? "初中";
  const artwork = book.topic ? "top-[38%]" : "top-[24%]";
  return (
    <div className={`@container relative aspect-[3/4] overflow-hidden rounded-[10px] text-white shadow-[0_10px_24px_-14px_rgba(0,0,0,.6)] ${className}`} style={{ backgroundColor: book.color }}>
      <div className={`absolute inset-0 ${edition ? `${artwork} [clip-path:polygon(0_14%,100%_0,100%_100%,0_100%)]` : ""}`}>
        <Image src={`/covers/${book.id}.webp`} alt="" fill unoptimized className="object-cover" />
        {edition && (
          <span className="absolute inset-x-0 bottom-0 h-[37%] bg-linear-to-t from-[#0c3024] to-transparent" />
        )}
      </div>
      <div className="absolute left-[7%] top-[5%] flex flex-col items-start gap-[1.65cqw] leading-none">
        <span className="text-[7cqw] font-bold text-[#fff4d3]">{edition ?? "北师大版 · 2024"}</span>
        <span className="whitespace-nowrap text-[16cqw] font-black">{level}生物学</span>
        <span className="rounded-[1.5cqw] bg-[#ffe49a] px-[2.3cqw] py-[0.85cqw] text-[9.5cqw] font-black text-[#33271a]">
          {book.title.replace(/^(北师大版|人教版)\s+/, "")}
        </span>
        {book.topic && <span className="text-[8.8cqw] font-extrabold">{book.topic}</span>}
      </div>
      <span className="absolute bottom-[5%] right-[6%] flex flex-col items-end gap-[0.6cqw] text-[8.5cqw] font-extrabold leading-none text-[#f2f8e6]">
        <Plant className="size-[9cqw] text-[#d9ef91]" weight="fill" aria-hidden="true" />
        禾苗生物
      </span>
    </div>
  );
}
