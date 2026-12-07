"use client";
import { useCallback, useEffect, useRef, type PointerEvent, type ReactNode } from "react";

/** 按住连续触发：按下先动一格，约 0.35 秒后按 interval 连续触发；onStep 返回 false 时停下 */
export function HoldButton({ onStep, interval, label, className = "text-xs", children }: { onStep: () => boolean; interval: number; label?: string; className?: string; children: ReactNode }) {
  const step = useRef(onStep), timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => { step.current = onStep; });
  const stop = useCallback(() => { if (timer.current) clearTimeout(timer.current); timer.current = null; }, []);
  useEffect(() => stop, [stop]);
  const start = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId); stop();
    if (!step.current()) return;
    const loop = () => { timer.current = setTimeout(() => { if (step.current()) loop(); else stop(); }, interval); };
    timer.current = setTimeout(loop, 350 - interval);
  };
  return <button type="button" aria-label={label} className={`choice touch-none select-none ${className}`} onPointerDown={start} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}
    onClick={e => { if (e.detail === 0) step.current(); }} onContextMenu={e => e.preventDefault()}>{children}</button>;
}
