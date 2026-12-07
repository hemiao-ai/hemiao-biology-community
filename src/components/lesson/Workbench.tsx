"use client";
import { CellLoader } from "@/components/bio/Motifs";
import Link from "next/link";
import { motion } from "motion/react";
import { useState } from "react";
import { pointKey } from "@/data/catalog";
import type { LessonType } from "@/lib/lessons";
import { saveLocalResult } from "@/lib/progress";
import { verifyLesson, type LabResult } from "@/lib/verify";
import { Callout, FrameContext, LabFrame, type FrameMeta } from "./LabFrame";
import { LessonView } from "./LessonView";
import { ArrowsClockwise, CaretLeft, Star } from "@/components/ui/Icon";

type Outcome = { result: LabResult } | { error: string };

export function Workbench({ bookId, pointId, type, crumb, title, backHref }: { bookId: string; pointId: string; type: LessonType; crumb: string; title: string; backHref: string }) {
  const [seed, setSeed] = useState<number | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const meta: FrameMeta = { backHref, crumb, title };

  function start() {
    setOutcome(null);
    setSeed(Math.floor(Math.random() * 1_000_000));
  }

  function finish(evidence: unknown) {
    if (seed === null) return;
    try {
      const result = verifyLesson(type, seed, evidence);
      saveLocalResult(pointKey(bookId, pointId), result);
      setOutcome({ result });
    } catch (error) {
      setOutcome({ error: (error as Error).message });
    }
  }

  if (seed === null) return <FrameContext.Provider value={meta}><LabFrame step={0}><div className="m-auto text-center">
    <CellLoader label="准备好走进实验室了吗？" />
    <button type="button" className="btn mt-4" onClick={start}>开始探究</button>
    <p className="mt-3 text-xs text-muted">学习记录保存在当前浏览器。</p>
  </div></LabFrame></FrameContext.Provider>;
  if (outcome) return <FrameContext.Provider value={meta}><LabFrame step={4}><div className="m-auto w-full max-w-md py-10 text-center">
    {"error" in outcome ? <div className="panel space-y-4 p-6"><Callout tone="bad">{outcome.error}</Callout><button type="button" className="btn btn-secondary" onClick={start}>重新探究</button></div>
      : <motion.div initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="panel p-8">
        <div className="flex justify-center gap-2">{[0, 1, 2].map(i => <motion.span key={i} initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.15 + i * 0.15, type: "spring" }}>
          <Star size={48} weight={i < outcome.result.stars ? "fill" : "regular"} className={i < outcome.result.stars ? "text-accent-3" : "text-muted/40"} /></motion.span>)}</div>
        <h2 className="mt-4 text-2xl font-black">探究完成！</h2>
        <p className="mt-2 text-sm text-muted">{outcome.result.mistakes ? `过程中有 ${outcome.result.mistakes} 次判断需要修正。` : "全程判断正确，非常棒！"}</p>
        <p className="mt-1 text-xs text-muted">本次探究已在浏览器验算。</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2"><Link href={backHref} className="btn btn-secondary"><CaretLeft size={15} />返回课程</Link>
          <button type="button" className="btn" onClick={start}><ArrowsClockwise size={16} />换一组再探</button></div>
      </motion.div>}
  </div></LabFrame></FrameContext.Provider>;
  return <FrameContext.Provider value={meta}>
    <LessonView key={seed} type={type} seed={seed} onFinish={finish} />
  </FrameContext.Provider>;
}
