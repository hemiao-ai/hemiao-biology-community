"use client";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/shell/AppShell";
import { ArrowCounterClockwise, ArrowLeft, ArrowRight, Lightning, Play, Timer, Trophy } from "@/components/ui/Icon";
import { arenaRoom, type ArenaRoomDef } from "@/data/arena-rooms";
import { comboMultiplier, createPlay, currentQuestion, finish, submit, type PlayState, type RunResult } from "@/lib/arena/play";
import { saveArenaRun, useArenaRecords } from "@/lib/arena/records";
import { roomEngine } from "@/lib/arena/rooms";
import type { Web } from "@/lib/arena/foodweb";
import { STRUCTURES, type Pt, type SpecimenId, type StructureId } from "@/lib/specimens";
import { Choices, FoodwebGraph, StructureField, type Reveal } from "./QuestionViews";

import { sfx } from "@/lib/arena/sound";

type Phase = "ready" | "count" | "play" | "result";
type Q = { index: number; stage: number; points: number; targetMs: number; answer: string; explain: string; lesson: string; prompt?: string; choices?: string[]; card?: string; feature?: boolean;
  web?: Web; specimen?: SpecimenId; slideSeed?: number; centre?: Pt; R?: number; target?: StructureId };
interface Fx { kind: "correct" | "retry" | "skip"; text: string; key: number }
interface Miss { q: Q; chosen: string[] }
const clock = (ms: number) => `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
/** 结算音效的长短：评级越高旋律越长（sfx.fanfare 取 0–4） */
const GRADE_FANFARE: Record<string, number> = { SSS: 4, SS: 4, S: 3, A: 2, B: 1, C: 0 };
const GRADE_TONE: Record<string, string> = { SSS: "text-accent-3", SS: "text-accent-3", S: "text-accent", A: "text-accent", B: "text-ink", C: "text-muted" };

export function ArenaRoom({ roomId }: { roomId: string }) {
  const room = arenaRoom(roomId)!, engine = roomEngine(roomId)!, records = useArenaRecords();
  const [phase, setPhase] = useState<Phase>("ready"), [count, setCount] = useState(3);
  const [state, setState] = useState<PlayState | null>(null);
  const [fx, setFx] = useState<Fx | null>(null), [reveal, setReveal] = useState<Reveal>(null), [result, setResult] = useState<{ run: RunResult; improved: boolean } | null>(null);
  const [misses, setMisses] = useState<Miss[]>([]), [now, setNow] = useState(0);
  const t0 = useRef(0), lastAt = useRef(0), lock = useRef(false), wrongs = useRef<string[]>([]);
  const revealTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(revealTimer.current), []);

  useEffect(() => {
    if (phase !== "count") return;
    sfx.countdown(count);
    const t = window.setTimeout(() => { if (count <= 1) { t0.current = performance.now(); sfx.go(); setPhase("play"); } else setCount(c => c - 1); }, 650);
    return () => window.clearTimeout(t);
  }, [phase, count]);
  useEffect(() => { if (phase !== "play") return; const t = window.setInterval(() => setNow(performance.now() - t0.current), 250); return () => window.clearInterval(t); }, [phase]);

  function start() {
    sfx.unlock();
    setResult(null);
    setMisses([]);
    lastAt.current = 0;
    wrongs.current = [];
    lock.current = false;
    setFx(null);
    setReveal(null);
    setNow(0);
    setState(createPlay(Math.floor(Math.random() * 2 ** 31)));
    setCount(3);
    setPhase("count");
  }

  const done = useCallback((final: PlayState, at: number) => {
    const run = finish(engine, final, at);
    const { improved } = saveArenaRun(roomId, engine.version, run);
    setResult({ run, improved });
    setPhase("result");
    sfx.fanfare(GRADE_FANFARE[run.grade] ?? 2);
  }, [engine, roomId]);

  const answer = useCallback((input: string) => {
    if (!state || lock.current || state.done) return;
    const at = Math.max(Math.round(performance.now() - t0.current), lastAt.current + 1);
    lastAt.current = at;
    const q = currentQuestion(engine, state) as unknown as Q, { state: next, event } = submit(engine, state, input, at);
    if (event.type === "correct") {
      sfx.correct(event.combo, event.judge === "perfect");
      setFx({ kind: "correct", text: `${event.judge === "perfect" ? "Perfect" : "Great"} +${event.gained}`, key: at });
      const tried = wrongs.current; wrongs.current = [];
      if (tried.length) setMisses(m => [...m, { q, chosen: tried }]);
      setReveal(null);
      if (next.done) { lock.current = true; done(next, at); } else setState(next);
      return;
    }
    wrongs.current = [...wrongs.current, input];
    if (event.retry) { sfx.retry(); setFx({ kind: "retry", text: "再试一次", key: at }); setReveal({ wrong: input }); setState(next); return; }
    // 第二次答错：揭晓答案和解析，稍后进入下一题（这段时间计入下一题用时）
    const tried = wrongs.current; wrongs.current = [];
    sfx.wrong();
    setFx({ kind: "skip", text: "答案揭晓", key: at }); setReveal({ wrong: input, answer: q.answer }); setMisses(m => [...m, { q, chosen: tried }]);
    lock.current = true;
    revealTimer.current = window.setTimeout(() => { lock.current = false; setReveal(null); if (next.done) { lock.current = true; done(next, at); } else setState(next); }, 2200);
  }, [state, engine, done]);

  const best = records[roomId]?.version === engine.version ? records[roomId].best : null;
  if (phase === "ready" || !state) return <Shell room={room}><Ready room={room} best={best} onStart={start} /></Shell>;
  if (phase === "count") return <Shell room={room}><div className="grid min-h-[50vh] place-items-center"><motion.span key={count} initial={{ scale: 1.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="h-display text-[96px] text-accent">{count}</motion.span></div></Shell>;
  if (phase === "result" && result) return <Shell room={room}><Result result={result} misses={misses} onAgain={start} /></Shell>;

  const q = currentQuestion(engine, state) as unknown as Q, stage = engine.stages[q.stage];
  return <Shell room={room}>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]">
      <section className="panel relative overflow-hidden p-5 sm:p-6">
        <header className="flex flex-wrap items-center gap-3 text-sm">
          <span className="rounded-full bg-accent/12 px-2.5 py-0.5 text-xs font-bold text-accent">{stage.label}</span>
          <span className="num font-bold">第 {state.index + 1} / {engine.round} 题</span>
          <span className="ml-auto flex items-center gap-1 text-muted"><Timer size={15} /><span className="num">{clock(now)}</span></span>
        </header>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-raised"><motion.div className="h-full rounded-full bg-accent" animate={{ width: `${(state.index / engine.round) * 100}%` }} /></div>
        <div className={`mt-5 ${fx?.kind === "retry" ? "animate-[shake_.3s]" : ""}`}>
          {q.target ? <StructureField specimen={q.specimen!} slideSeed={q.slideSeed!} centre={q.centre!} R={q.R!} target={q.target} reveal={reveal} onAnswer={answer} />
            : <div className={q.web ? "grid items-start gap-5 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]" : "mx-auto max-w-[680px]"}>
              {q.web && <FoodwebGraph web={q.web} />}
              <div>
                {q.card && <div className={`grid min-h-28 place-items-center rounded-[16px] border-2 border-dashed border-accent/40 bg-accent/[0.06] px-5 py-6 text-center ${q.feature ? "text-lg leading-8" : "h-display text-[34px]"}`}>{q.card}</div>}
                <h2 className={`h-display leading-snug ${q.card ? "mt-4 text-xl" : "text-[22px] sm:text-[26px]"}`}>{q.prompt}</h2>
                <Choices choices={q.choices ?? []} reveal={reveal} onAnswer={answer} />
                {reveal?.answer && <p className="mt-3 text-sm leading-6 text-good">{q.explain}</p>}
              </div>
            </div>}
        </div>
        <AnimatePresence>{fx && <motion.div key={fx.key} initial={{ opacity: 0, y: 8, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
          onAnimationComplete={() => window.setTimeout(() => setFx(f => (f?.key === fx.key ? null : f)), 700)}
          className={`pointer-events-none absolute top-4 right-1/2 translate-x-1/2 rounded-full px-4 py-1.5 text-sm font-black text-white shadow-lg ${fx.kind === "correct" ? "bg-accent" : fx.kind === "retry" ? "bg-accent-3" : "bg-danger"}`}>{fx.text}</motion.div>}</AnimatePresence>
      </section>
      <aside className="space-y-3">
        <section className="panel grid grid-cols-2 gap-2 p-4 text-center">
          <div><div className="label">得分</div><div className="num text-2xl font-black">{state.score}</div></div>
          <div><div className="label">连击</div><div className={`num flex items-center justify-center gap-1 text-2xl font-black ${state.combo >= 3 ? "text-accent-3" : ""}`}>{state.combo >= 3 && <Lightning size={18} weight="fill" />}{state.combo}</div>
            <div className="text-[11px] text-muted">{comboMultiplier(state.combo) > 1 ? `得分 ×${comboMultiplier(state.combo)}` : "连对 3 题起加成"}</div></div>
        </section>
        <section className="panel p-4 text-xs leading-5 text-muted"><div className="label mb-1">窍门</div>{room.tips}</section>
      </aside>
    </div>
  </Shell>;
}

function Shell({ room, children }: { room: ArenaRoomDef; children: React.ReactNode }) {
  return <AppShell active="/arena" title={room.title} subtitle={room.book} actions={<Link href="/arena" className="btn btn-secondary btn-sm"><ArrowLeft size={15} />大厅</Link>}>{children}</AppShell>;
}

function Ready({ room, best, onStart }: { room: ArenaRoomDef; best: RunResult | null; onStart: () => void }) {
  return <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
    <section className="panel p-6 sm:p-8">
      <p className="label">{room.book}</p>
      <h2 className="h-display mt-2 text-[32px]">{room.title}</h2>
      <p className="mt-2 text-[15px] leading-7 text-muted">{room.subtitle}。每局 15 题分三段，越往后越难；首次作答且在目标用时内答对为 Perfect，连对 3 题起得分加成，答错可以再试一次。</p>
      <ol className="mt-5 grid gap-2 sm:grid-cols-3">{room.stages?.map((s, i) => <li key={s} className="rounded-[12px] border border-panel-border bg-panel-solid p-3 text-sm"><span className="label">第 {i + 1} 段</span><span className="mt-1 block leading-6">{s}</span></li>)}</ol>
      <div className="mt-5 rounded-[12px] bg-raised p-4 text-sm leading-6"><span className="font-bold">窍门：</span>{room.tips}</div>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" className="btn" onClick={onStart}><Play size={16} weight="fill" />开始挑战</button>
        <span className="text-xs text-muted">成绩保存在当前浏览器。</span>
      </div>
    </section>
    <aside className="space-y-3">
      <section className="panel p-4"><h3 className="text-sm font-bold">我的最好成绩</h3>
        {best ? <div className="mt-2 flex items-end gap-3"><span className={`h-display text-4xl ${GRADE_TONE[best.grade]}`}>{best.grade}</span><span className="pb-1 text-sm"><span className="num font-black">{best.score}</span> 分 · {Math.round(best.accuracy * 100)}% · {clock(best.elapsedMs)}</span></div>
          : <p className="mt-2 text-xs text-muted">还没有成绩，来一局吧。</p>}</section>
    </aside>
  </div>;
}

function Result({ result, misses, onAgain }: { result: { run: RunResult; improved: boolean }; misses: Miss[]; onAgain: () => void }) {
  const r = result.run;
  return <div className="mx-auto w-full max-w-4xl">
    <section className="panel p-6 sm:p-8">
      <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 220, damping: 14 }} className="text-center">
        <div className={`h-display text-[88px] leading-none ${GRADE_TONE[r.grade]}`}>{r.grade}</div>
        <p className="mt-2 text-sm text-muted">{result.improved ? "刷新了你的最好成绩！" : "继续加油，下一局冲更高的评级。"}</p>
      </motion.div>
      <dl className="mt-6 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">{([["得分", r.score], ["正确率", `${Math.round(r.accuracy * 100)}%`], ["最高连击", r.maxCombo], ["用时", clock(r.elapsedMs)]] as const).map(([k, v]) =>
        <div key={k} className="rounded-[12px] bg-raised p-3"><dt className="label">{k}</dt><dd className="num mt-1 text-xl font-black">{v}</dd></div>)}</dl>
      <p className="mt-4 text-center text-xs text-muted">成绩保存在当前浏览器。</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2"><button type="button" className="btn" onClick={onAgain}><ArrowCounterClockwise size={16} />再来一局</button><Link href="/arena" className="btn btn-secondary"><Trophy size={15} />回到大厅</Link></div>
      {misses.length > 0 && <div className="mt-8">
        <h3 className="text-sm font-bold">这局答错的题（{misses.length}）</h3>
        <ul className="mt-2 space-y-2">{misses.map(({ q, chosen }, i) => <li key={i} className="rounded-[12px] border border-panel-border bg-panel-solid p-3 text-sm">
          <p className="font-semibold">{q.card ? `${q.card} · ` : ""}{q.prompt ?? (q.target ? `在显微视野里点出${STRUCTURES[q.target].name}` : "")}</p>
          <p className="mt-1 text-xs text-muted">你的作答：{chosen.map(c => (q.target ? STRUCTURES[c as StructureId]?.name ?? "空白处" : c)).join("、")} · 正确：<span className="font-bold text-good">{q.target ? STRUCTURES[q.target].name : q.answer}</span></p>
          <p className="mt-1 text-xs leading-5">{q.explain}</p>
          <div className="mt-1 flex flex-wrap items-center gap-3"><Link href={`/learn/${q.lesson}`} className="inline-flex items-center gap-1 text-xs font-semibold text-accent">回看相关课程<ArrowRight size={12} /></Link>
            </div>
        </li>)}</ul>
      </div>}
    </section>
  </div>;
}
