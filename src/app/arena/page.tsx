import type { Metadata } from "next";
import { ArenaLobby } from "@/components/arena/ArenaLobby";
import { AppShell } from "@/components/shell/AppShell";

export const metadata: Metadata = { title: "竞技场 · 禾苗生物" };

export default function Page() {
  return <AppShell active="/arena" title="竞技场" subtitle="结构速认、类群速分、食物网推演、遗传速算">
    <ArenaLobby />
  </AppShell>;
}
