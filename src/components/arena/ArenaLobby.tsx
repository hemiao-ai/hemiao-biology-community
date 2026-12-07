"use client";
import Link from "next/link";
import { CellBullet } from "@/components/bio/Motifs";
import { ArrowRight, Dna, Leaf, Microscope, Tree, Trophy } from "@/components/ui/Icon";
import { ARENA_ROOMS } from "@/data/arena-rooms";
import { useArenaRecords } from "@/lib/arena/records";
import { roomEngine } from "@/lib/arena/rooms";

const ICONS = { structures: Microscope, groups: Leaf, foodweb: Tree, genetics: Dna } as const;
const TONES = { structures: "from-[#e6f1d8] to-[#cfe6b4]", groups: "from-[#eef3e1] to-[#d9e9c0]", foodweb: "from-[#e4f0ea] to-[#c6e0d0]", genetics: "from-[#ece6f5] to-[#d8cdea]" } as const;

export function ArenaLobby() {
  const records = useArenaRecords();
  return <div className="space-y-5">
    <section className="panel flex flex-wrap items-center gap-4 p-5 sm:p-6">
      <span className="grid size-14 place-items-center rounded-full bg-accent-3/15 text-accent-3"><Trophy size={30} weight="duotone" /></span>
      <div className="min-w-0 flex-1"><h2 className="h-display text-2xl">生物竞技场</h2>
        <p className="mt-1 text-sm leading-6 text-muted">每局 15 题，越往后越难。答得又快又准拿 Perfect，连对有加成。最好成绩保存在当前浏览器。</p></div>
    </section>
    <div className="grid gap-4 sm:grid-cols-2 wide:grid-cols-3">{ARENA_ROOMS.filter(room => room.open).map(room => {
      const Icon = ICONS[room.id as keyof typeof ICONS] ?? Trophy, engine = room.open ? roomEngine(room.id) : undefined;
      const best = engine && records[room.id]?.version === engine.version ? records[room.id].best : null;
      return <Link key={room.id} href={`/arena/${room.id}`} className="panel group flex flex-col overflow-hidden p-0 transition hover:-translate-y-0.5">
        <div className={`relative flex h-28 items-center justify-center bg-gradient-to-br ${TONES[room.id as keyof typeof TONES]}`}>
          <Icon size={56} weight="duotone" className="text-accent/80 transition group-hover:scale-110" />
          {best && <span className="absolute top-3 right-3 rounded-full bg-panel-solid/90 px-2.5 py-0.5 text-xs font-black text-accent-3 shadow">{best.grade} · {best.score}</span>}
        </div>
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center gap-1.5"><CellBullet /><h3 className="font-bold">{room.title}</h3></div>
          <p className="mt-1 text-sm leading-6 text-muted">{room.subtitle}</p>
          <p className="mt-1 text-xs text-muted">{room.book}</p>
          <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-accent">{best ? "再挑战一次" : "开始挑战"}<ArrowRight size={14} /></span>
        </div>
      </Link>;
    })}</div>
  </div>;
}
