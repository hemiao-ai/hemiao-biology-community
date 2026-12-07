import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArenaRoom } from "@/components/arena/ArenaRoom";
import { ARENA_ROOMS, arenaRoom } from "@/data/arena-rooms";

export const metadata: Metadata = { title: "竞技场 · 禾苗生物" };
export function generateStaticParams() {
  return ARENA_ROOMS.filter(r => r.open).map(r => ({ room: r.id }));
}
export default async function Page({ params }: { params: Promise<{ room: string }> }) {
  const { room } = await params;
  if (!arenaRoom(room)) notFound();
  return <ArenaRoom roomId={room} />;
}
