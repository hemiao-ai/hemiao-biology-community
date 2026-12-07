"use client";
/** 生物学科的特色元素：培养皿徽标、细胞符号、藤蔓进度条、细胞分裂加载、显微镜视野徽章、叶脉分隔线 */
import type { ReactNode } from "react";

/** 培养皿徽标：玻璃外沿 + 琼脂 + 菌落/细胞 + 叶绿体 */
export function PetriMark({ size = 40 }: { size?: number }) {
  return <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" className="shrink-0">
    <circle cx={20} cy={20} r={19} fill="var(--accent)" />
    <circle cx={20} cy={20} r={16} fill="#e7f4d8" />
    <circle cx={20} cy={20} r={16} fill="none" stroke="#fff" strokeOpacity={0.7} strokeWidth={1.2} strokeDasharray="18 82" strokeDashoffset={-6} pathLength={100} />
    <ellipse cx={15} cy={17} rx={6.5} ry={5} fill="#cfe8b8" stroke="#5e9a4a" strokeWidth={1} />
    <circle cx={16.5} cy={16} r={2} fill="var(--accent-2)" />
    <ellipse cx={25} cy={25} rx={5} ry={4} fill="#cfe8b8" stroke="#5e9a4a" strokeWidth={1} />
    <circle cx={25.5} cy={24.6} r={1.5} fill="var(--accent-2)" />
    {[[24, 13], [27, 16], [12, 25]].map(([x, y]) => <ellipse key={x} cx={x} cy={y} rx={1.8} ry={1.1} fill="#3f9a3a" />)}
  </svg>;
}

/** 卡片标题前的小细胞 */
export const CellBullet = () => <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden="true" className="shrink-0">
  <ellipse cx={8} cy={8} rx={7} ry={6} fill="color-mix(in oklab, var(--accent) 16%, transparent)" stroke="var(--accent)" strokeWidth={1.3} />
  <circle cx={9.2} cy={7.4} r={2.2} fill="var(--accent-2)" />
</svg>;

/** 藤蔓进度条：沿着藤蔓长出叶子，长到哪里叶子长到哪里 */
export function VineProgress({ value, label }: { value: number; label?: string }) {
  const v = Math.max(0, Math.min(1, value)), w = 300, x = Math.round(v * w);
  const leaves = Array.from({ length: 9 }, (_, i) => Math.round(((i + 0.6) / 9) * w)).filter(lx => lx <= x);
  return <svg viewBox={`0 0 ${w} 28`} className="h-7 w-full" role="img" aria-label={label ?? `进度 ${Math.round(v * 100)}%`}>
    <path d={`M0 15 Q${w / 4} 9 ${w / 2} 15 T${w} 15`} fill="none" stroke="var(--panel-border)" strokeWidth={3} strokeLinecap="round" />
    <clipPath id="vine-clip"><rect width={x} height={28} /></clipPath>
    <g clipPath="url(#vine-clip)"><path d={`M0 15 Q${w / 4} 9 ${w / 2} 15 T${w} 15`} fill="none" stroke="var(--accent)" strokeWidth={3.5} strokeLinecap="round" /></g>
    {leaves.map((lx, i) => <path key={lx} d={i % 2 ? "M0 0 q6 -9 13 -6 q-4 8 -13 6z" : "M0 0 q6 9 13 6 q-4 -8 -13 -6z"} transform={`translate(${lx} ${i % 2 ? 13 : 16})`} fill="var(--accent)" fillOpacity={0.85} />)}
    {x > 0 && x < w && <circle cx={x} cy={15} r={3.5} fill="#cfe8b8" stroke="var(--accent)" strokeWidth={1.5} />}
  </svg>;
}

/** 细胞分裂加载动画：一个细胞缢裂成两个 */
export const CellLoader = ({ label = "细胞正在分裂…" }: { label?: string }) => <div className="flex flex-col items-center gap-2" role="status">
  <svg viewBox="0 0 80 48" width={96} height={58} aria-hidden="true"><g className="bio-divide">
    <ellipse className="bio-divide-a" cx={40} cy={24} rx={18} ry={16} fill="color-mix(in oklab, var(--accent) 14%, transparent)" stroke="var(--accent)" strokeWidth={2} />
    <ellipse className="bio-divide-b" cx={40} cy={24} rx={18} ry={16} fill="color-mix(in oklab, var(--accent) 14%, transparent)" stroke="var(--accent)" strokeWidth={2} />
    <circle className="bio-divide-a" cx={40} cy={24} r={5} fill="var(--accent-2)" /><circle className="bio-divide-b" cx={40} cy={24} r={5} fill="var(--accent-2)" />
  </g></svg><span className="text-xs text-muted">{label}</span></div>;

/** 显微镜视野徽章：圆形视野 + 目镜刻度，里面放图标 */
export const ScopeBadge = ({ children, size = 64 }: { children: ReactNode; size?: number }) => <span className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
  <svg viewBox="0 0 64 64" width={size} height={size} className="absolute inset-0" aria-hidden="true"><circle cx={32} cy={32} r={30} fill="#1c2e24" /><circle cx={32} cy={32} r={25} fill="#f2f7ea" />
    {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={Math.round(32 + Math.cos(a) * 26)} y1={Math.round(32 + Math.sin(a) * 26)} x2={Math.round(32 + Math.cos(a) * 29)} y2={Math.round(32 + Math.sin(a) * 29)} stroke="#cfe8b8" strokeWidth={1.5} />; })}</svg>
  <span className="relative text-accent">{children}</span></span>;

/** 叶脉分隔线 */
export const VeinDivider = ({ className = "" }: { className?: string }) => <svg viewBox="0 0 300 14" preserveAspectRatio="none" className={`h-3.5 w-full ${className}`} aria-hidden="true">
  <path d="M0 7 H300" stroke="var(--accent)" strokeOpacity={0.35} strokeWidth={1.4} />
  {Array.from({ length: 14 }, (_, i) => 12 + i * 21).map((x, i) => <path key={x} d={`M${x} 7 l${i % 2 ? 9 : 9} ${i % 2 ? -5 : 5}`} stroke="var(--accent)" strokeOpacity={0.3} strokeWidth={1.1} fill="none" />)}
</svg>;
