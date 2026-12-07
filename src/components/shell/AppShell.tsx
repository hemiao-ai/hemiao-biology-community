"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { BookOpenText, Dna, House, Moon, Sun, Trophy } from "@/components/ui/Icon";
import { setTheme, useTheme } from "@/lib/settings";

const pages = [
  { href: "/", label: "首页", Icon: House },
  { href: "/courses", label: "教材课程", Icon: BookOpenText },
  { href: "/arena", label: "竞技场", Icon: Trophy },
];

export function AppShell({ active, title, subtitle, actions, children }: { active: string; title: string; subtitle?: string; actions?: ReactNode; children: ReactNode }) {
  const theme = useTheme();
  return <div className="min-h-dvh lg:flex">
    <aside className="bio-aside border-b border-panel-border bg-panel-solid/70 px-4 py-3 lg:sticky lg:top-0 lg:h-dvh lg:w-[232px] lg:shrink-0 lg:border-r lg:border-b-0 lg:py-5">
      <Link href="/" className="mb-2 flex w-fit items-center gap-3 rounded-xl p-2 lg:mb-6">
        <span className="bio-icon-cell grid size-10 place-items-center bg-accent/15 text-accent"><Dna size={24} /></span>
        <span><span className="block font-black">禾苗生物</span><span className="block text-xs text-muted">社区版</span></span>
      </Link>
      <nav aria-label="主导航" className="flex flex-wrap gap-1 lg:flex-col">
        {pages.map(({ href, label, Icon }) => <Link key={href} href={href} aria-current={active === href ? "page" : undefined}
          className={`flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-bold ${active === href ? "bg-accent/15 text-accent" : "text-muted hover:bg-raised hover:text-ink"}`}>
          <Icon size={21} />{label}
        </Link>)}
      </nav>
    </aside>
    <div className="min-w-0 flex-1">
      <header className="bio-header flex min-h-[76px] flex-wrap items-center justify-between gap-3 border-b border-panel-border px-4 py-3 sm:px-6">
        <div className="min-w-0 flex-1"><h1 className="h-display text-xl">{title}</h1>{subtitle && <p className="mt-1 text-xs text-muted">{subtitle}</p>}</div>
        <div className="flex flex-wrap items-center gap-2">{actions}
          <button type="button" className="btn btn-secondary btn-sm" aria-label={theme === "night" ? "切换浅色主题" : "切换深色主题"} onClick={() => setTheme(theme === "night" ? "paper" : "night")}>
            {theme === "night" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6">{children}</main>
    </div>
  </div>;
}

export function Card({ title, extra, children }: { title: ReactNode; extra?: ReactNode; children: ReactNode }) {
  return <section className="panel p-5">
    <div className="mb-3 flex items-center justify-between gap-2"><h2 className="h-display text-lg">{title}</h2>{extra}</div>
    {children}
  </section>;
}
