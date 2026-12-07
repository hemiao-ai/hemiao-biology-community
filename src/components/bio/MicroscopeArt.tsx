"use client";
import { PARTS, type Part } from "@/lib/microscope";
import type { ReactNode } from "react";

const POSITIONS: Record<Part, string> = {
  eyepiece: "图顶端的倾斜短筒",
  nosepiece: "镜筒下方的宽梯形",
  objective: "宽梯形下带色环的小筒",
  stage: "图中间的水平长平台",
  clip: "平台左端上方的小三角片",
  diaphragm: "平台下方的椭圆薄片",
  light: "底座上方的圆形部件",
  arm: "右侧连接镜筒和底座的弯曲支架",
  coarse: "右侧靠上的大旋钮",
  fine: "右侧靠下的小旋钮",
};

// 相邻部件的点击区域分开，细小的片和旋钮也容易点中。
const HIT_AREAS: Partial<Record<Part, [x: number, y: number, width: number, height: number]>> = {
  eyepiece: [94, 4, 48, 48],
  nosepiece: [83, 96, 70, 32],
  objective: [86, 128, 60, 43],
  stage: [41, 186, 130, 13],
  clip: [42, 163, 40, 23],
  diaphragm: [68, 199, 58, 27],
  light: [73, 245, 46, 46],
  coarse: [174, 165, 44, 41],
  fine: [175, 206, 42, 33],
};

/** 显微镜侧视示意图（viewBox 0 0 240 320）。部件可点选；载物台随高度升降，转换器显示当前物镜 */
export function MicroscopeArt({ z = 40, objective = 0, light = 0, onPart, highlight, found = [], className = "" }: {
  z?: number; objective?: number; light?: number; onPart?: (p: Part) => void; highlight?: Part | null; found?: Part[]; className?: string;
}) {
  const sy = 200 - z * 0.28, lens = [22, 30, 42][objective];
  const P = (id: Part, children: ReactNode) => {
    const name = found.includes(id) ? PARTS[id].name : undefined;
    const hit = onPart && HIT_AREAS[id];
    return <g key={id} data-part={id} role={onPart ? "button" : undefined} tabIndex={onPart ? 0 : undefined} aria-label={onPart ? name ?? POSITIONS[id] : undefined}
      onClick={onPart ? () => onPart(id) : undefined} onKeyDown={onPart ? event => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        if (!event.repeat) onPart(id);
      } : undefined}
      className={onPart ? "cursor-pointer [&:hover>*]:brightness-110" : ""} style={{ filter: highlight === id ? "drop-shadow(0 0 4px var(--accent))" : undefined }}>
      <title>{name ?? "显微镜部件"}</title>
      {hit && <rect x={hit[0]} y={hit[1]} width={hit[2]} height={hit[3]} fill="transparent" aria-hidden="true" />}
      {children}
    </g>;
  };
  const ink = "var(--ink)", metal = "#cfd4cf", dark = "#3a4740";
  return <svg viewBox="0 0 240 320" className={`h-auto w-full ${className}`} role={onPart ? "group" : "img"} aria-label="显微镜示意图">
    <rect x={40} y={286} width={170} height={20} rx={8} fill={dark} />
    {P("light", <><circle cx={96} cy={268} r={13} fill={light > 0 ? "#ffe9a8" : "#7d867f"} stroke={ink} strokeWidth={2} />
      {light > 0 && <circle cx={96} cy={268} r={13 + light * 1.6} fill="#ffe08a" opacity={0.25} pointerEvents="none" />}</>)}
    {P("arm", <><path d="M150 286 C150 250 186 236 186 196 L186 128 C186 96 168 82 146 78" fill="none" stroke={dark} strokeWidth={22} strokeLinecap="round" /></>)}
    {P("coarse", <><circle cx={196} cy={186} r={17} fill={metal} stroke={ink} strokeWidth={2} /><circle cx={196} cy={186} r={6} fill={dark} /></>)}
    {P("fine", <><circle cx={196} cy={222} r={10} fill={metal} stroke={ink} strokeWidth={2} /><circle cx={196} cy={222} r={3.5} fill={dark} /></>)}
    <g style={{ transition: "transform .25s" }} transform={`translate(0 ${sy - 190})`}>
      {P("stage", <><rect x={46} y={186} width={120} height={9} rx={2} fill={dark} /><rect x={92} y={186} width={10} height={9} fill="#ffe9a8" opacity={light > 0 ? 0.9 : 0.2} /></>)}
      {P("clip", <><path d="M52 184 L78 180 L80 184 Z" fill={metal} stroke={ink} strokeWidth={1.5} /></>)}
      <rect x={84} y={181} width={30} height={4} rx={1} fill="#bfe3f3" stroke={ink} strokeWidth={1} />
      {P("diaphragm", <><ellipse cx={97} cy={210} rx={22} ry={5} fill={metal} stroke={ink} strokeWidth={1.5} /><rect x={92} y={196} width={10} height={12} fill={dark} /></>)}
    </g>
    <path d="M146 78 L132 40" stroke={dark} strokeWidth={22} strokeLinecap="round" />
    {P("eyepiece", <><rect x={104} y={14} width={28} height={30} rx={4} transform="rotate(-20 118 30)" fill={metal} stroke={ink} strokeWidth={2} /></>)}
    <path d="M120 78 L146 78 L146 108 L120 108 Z" fill={dark} />
    {P("nosepiece", <><path d="M86 108 L150 108 L140 128 L94 128 Z" fill={metal} stroke={ink} strokeWidth={2} /></>)}
    {P("objective", <><rect x={98} y={128} width={14} height={lens} rx={3} fill={metal} stroke={ink} strokeWidth={2} />
      <rect x={98} y={128 + lens - 5} width={14} height={5} fill={["#d14", "#d9a400", "#2a6fc9"][objective]} />
      <rect x={124} y={126} width={11} height={16} rx={3} transform="rotate(-35 130 126)" fill={metal} stroke={ink} strokeWidth={1.5} opacity={0.8} /></>)}
  </svg>;
}
