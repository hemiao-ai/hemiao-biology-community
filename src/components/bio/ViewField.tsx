"use client";
import { useId, type MouseEvent } from "react";
import type { FieldCell, Pt, Specimen } from "@/lib/cells";

const STYLE: Record<Specimen, { fill: string; stroke: string; nucleus: string }> = {
  onion: { fill: "#f1e3a8", stroke: "#a3822f", nucleus: "#7c4f17" },
  cheek: { fill: "#dce6f6", stroke: "#7a93c6", nucleus: "#34489a" },
};
export const LETTER_SIZE = 260;

/**
 * 显微镜视野：标本坐标系里画内容，整体旋转 180° 得到倒像。
 * shift 是标本（随玻片）相对光轴的位置；radius 是视野半径（标本坐标）。
 */
export function ViewField({ radius, shift = [0, 0], blur = 0, brightness = 0.75, letter, field, specimen = "onion", bubbles = 0, marks = [], onPoint, size = 360, className = "" }: {
  radius: number; shift?: Pt; blur?: number; brightness?: number; letter?: boolean; field?: FieldCell[]; specimen?: Specimen; bubbles?: number; marks?: Pt[];
  onPoint?: (specimenPt: Pt) => void; size?: number; className?: string;
}) {
  const id = useId().replace(/:/g, ""), R = radius, unit = (2 * R) / size, st = STYLE[specimen];
  const dark = Math.max(0, Math.min(0.96, 1 - brightness / 0.62)), glare = Math.max(0, Math.min(0.8, (brightness - 0.92) * 5));
  function click(e: MouseEvent<SVGSVGElement>) {
    if (!onPoint) return;
    const box = e.currentTarget.getBoundingClientRect(), vx = ((e.clientX - box.left) / box.width) * 2 * R - R, vy = ((e.clientY - box.top) / box.height) * 2 * R - R;
    if (Math.hypot(vx, vy) > R) return;
    onPoint([Math.round(-vx - shift[0]), Math.round(-vy - shift[1])]);
  }
  return <svg viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`} width={size} height={size} onClick={click}
    className={`block aspect-square h-auto max-w-full rounded-full bg-black ${onPoint ? "cursor-crosshair" : ""} ${className}`} role="img" aria-label="显微镜视野">
    <defs>
      <clipPath id={`c${id}`}><circle r={R} /></clipPath>
      <filter id={`b${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={blur * unit} /></filter>
      <radialGradient id={`v${id}`}><stop offset="0.72" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.5} /></radialGradient>
    </defs>
    <g clipPath={`url(#c${id})`}>
      <circle r={R} fill="#f6f3e8" />
      <g filter={blur > 0.05 ? `url(#b${id})` : undefined} transform="rotate(180)">
        <g transform={`translate(${shift[0]} ${shift[1]})`}>
          {field?.map((c, i) => <g key={i}>
            <polygon points={c.poly.map(p => p.join(",")).join(" ")} fill={st.fill} fillOpacity={0.85} stroke={st.stroke} strokeWidth={Math.max(1.2, 1.6 * unit)} strokeLinejoin="round" />
            <ellipse cx={c.nucleus.c[0]} cy={c.nucleus.c[1]} rx={c.nucleus.r[0]} ry={c.nucleus.r[1]} fill={st.nucleus} fillOpacity={0.85} />
          </g>)}
          {letter && <text x={0} y={LETTER_SIZE * 0.36} fontSize={LETTER_SIZE} textAnchor="middle" fontWeight={900} fill="#1c2e24" fontFamily="var(--font-ui)">上</text>}
          {Array.from({ length: bubbles }, (_, i) => <circle key={i} cx={-160 + i * 70} cy={(i % 2 ? -1 : 1) * 60} r={34 + (i % 3) * 8} fill="none" stroke="#1c2e24" strokeWidth={6} strokeOpacity={0.55} />)}
        </g>
      </g>
      {marks.map((p, i) => <g key={i} transform={`rotate(180) translate(${p[0] + shift[0]} ${p[1] + shift[1]})`}><circle r={10 * unit} fill="none" stroke="var(--accent)" strokeWidth={3 * unit} /><circle r={2.5 * unit} fill="var(--accent)" /></g>)}
      <rect x={-R} y={-R} width={2 * R} height={2 * R} fill="#000" opacity={dark} />
      <rect x={-R} y={-R} width={2 * R} height={2 * R} fill="#fff" opacity={glare} />
      <circle r={R} fill={`url(#v${id})`} />
    </g>
  </svg>;
}
