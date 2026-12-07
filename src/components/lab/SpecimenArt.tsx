"use client";
import { useEffect, useState, type MouseEvent } from "react";
import type { Pt, Slide, StructureId, Swimmer } from "@/lib/specimens";

export interface Pick { s: StructureId; id: string }
type OnPick = (pick: Pick) => void;

const near = (at: Pt, c: Pt, R: number, m = 0) => Math.abs(at[0] - c[0]) < R + m && Math.abs(at[1] - c[1]) < R + m;
const pts = (poly: Pt[]) => poly.map(p => p.join(",")).join(" ");
const centre = (poly: Pt[]): Pt => [poly.reduce((a, p) => a + p[0], 0) / poly.length, poly.reduce((a, p) => a + p[1], 0) / poly.length];

/** 按标本类型绘制视野范围内的结构；每个可点选的元素都带结构名和实例编号 */
export function SpecimenArt({ slide, c, R, unit, stained, onPick, still = false }: { slide: Slide; c: Pt; R: number; unit: number; stained: boolean; onPick: OnPick; still?: boolean }) {
  const hit = (pick: Pick) => (e: MouseEvent) => { e.stopPropagation(); onPick(pick); };
  const sw = (px: number) => Math.max(px * unit, 0.4);
  const cells = slide.cells.filter(cell => near(centre(cell.poly), c, R, 340));
  const sp = slide.specimen;
  return <g>
    {sp === "onion" && cells.map(cell => <g key={cell.id}>
      <polygon points={pts(cell.poly)} className="scope-stain" fill={stained ? "#e2bd62" : "#f4eed8"} fillOpacity={0.9} data-s="vacuole" onClick={hit({ s: "vacuole", id: cell.id })} />
      <polygon points={pts(cell.poly)} fill="none" className="scope-stain" stroke={stained ? "#8a5a1a" : "#b9ab84"} strokeWidth={sw(2.2)} strokeLinejoin="round" pointerEvents="none" />
      <polygon points={pts(cell.poly)} fill="none" stroke="transparent" strokeWidth={sw(9)} data-s="wall" onClick={hit({ s: "wall", id: cell.id })} />
      {cell.nucleus && <ellipse cx={cell.nucleus.c[0]} cy={cell.nucleus.c[1]} rx={cell.nucleus.r[0]} ry={cell.nucleus.r[1]} className="scope-stain"
        fill={stained ? "#6b3c10" : "#dcd2b2"} fillOpacity={stained ? 0.9 : 0.6} data-s="nucleus" onClick={hit({ s: "nucleus", id: cell.nucleus.id })} />}
    </g>)}
    {sp === "cheek" && cells.map(cell => <g key={cell.id}>
      <polygon points={pts(cell.poly)} className="scope-stain" fill={stained ? "#e9d39c" : "#eef0f1"} fillOpacity={0.85} stroke={stained ? "#9b7b3c" : "#c3c8cf"} strokeWidth={sw(1.2)} strokeLinejoin="round" data-s="cytoplasm" onClick={hit({ s: "cytoplasm", id: cell.id })} />
      <polygon points={pts(cell.poly)} fill="none" stroke="transparent" strokeWidth={sw(7)} data-s="membrane" onClick={hit({ s: "membrane", id: cell.id })} />
      {cell.nucleus && <ellipse cx={cell.nucleus.c[0]} cy={cell.nucleus.c[1]} rx={cell.nucleus.r[0]} ry={cell.nucleus.r[1]} className="scope-stain"
        fill={stained ? "#74450f" : "#d3d7dd"} data-s="nucleus" onClick={hit({ s: "nucleus", id: cell.nucleus.id })} />}
    </g>)}
    {sp === "elodea" && cells.map((cell, i) => {
      const [x0, y0] = cell.poly[0], w = cell.poly[1][0] - x0, h = cell.poly[2][1] - y0, n = cell.chloroplasts ?? 10;
      return <g key={cell.id}>
        <polygon points={pts(cell.poly)} fill="#dcecc6" data-s="cytoplasm" onClick={hit({ s: "cytoplasm", id: cell.id })} />
        <polygon points={pts(cell.poly)} fill="none" stroke="#7aa35a" strokeWidth={sw(1.8)} pointerEvents="none" />
        <polygon points={pts(cell.poly)} fill="none" stroke="transparent" strokeWidth={sw(8)} data-s="wall" onClick={hit({ s: "wall", id: cell.id })} />
        {R < 600 && <g transform={`translate(${x0 + w / 2} ${y0 + h / 2}) scale(${(w / 2 - 4) / 10} ${(h / 2 - 3) / 10})`}>
          <g className={`scope-cyclosis ${i % 2 ? "rev" : ""}`} style={{ animationDelay: `-${(i * 7) % 16}s` }}>
            {Array.from({ length: n }, (_, k) => { const a = (k / n) * Math.PI * 2; return <ellipse key={k} cx={Math.round(Math.cos(a) * 80) / 10} cy={Math.round(Math.sin(a) * 80) / 10} rx={1.6} ry={1.3} fill="#3f8a2e" data-s="chloroplast" onClick={hit({ s: "chloroplast", id: cell.id })} />; })}
          </g>
        </g>}
      </g>;
    })}
    {sp === "stomata" && <>
      {cells.map(cell => <polygon key={cell.id} points={pts(cell.poly)} fill="#f1f4ea" stroke="#a9b796" strokeWidth={sw(1.4)} strokeLinejoin="round" data-s="epidermis" onClick={hit({ s: "epidermis", id: cell.id })} />)}
      {slide.stomata.filter(s => near(s.c, c, R, 60)).map(s => <g key={s.id} transform={`translate(${s.c[0]} ${s.c[1]}) rotate(${s.angle})`}>
        {[-1, 1].map(side => <g key={side} data-s="guard" onClick={hit({ s: "guard", id: s.id })}>
          <ellipse cx={0} cy={side * 6.5} rx={15} ry={6.5} fill="#8fc46a" stroke="#4f7d34" strokeWidth={sw(1.2)} />
          {[-8, -2, 4, 9].map(x => <circle key={x} cx={x} cy={side * 6.5 + (x % 2 ? 1 : -1)} r={1.3} fill="#2f6b23" pointerEvents="none" />)}
        </g>)}
        <ellipse cx={0} cy={0} rx={9} ry={2.4} fill="#3a4a2a" className="scope-pore" style={{ animationDelay: `-${(s.open * 7) / 100}s` }} data-s="stoma" onClick={hit({ s: "stoma", id: s.id })} />
      </g>)}
    </>}
    {sp === "paramecium" && <>
      {slide.fibers.map((f, i) => <polyline key={i} points={pts(f)} fill="none" stroke="#ddd5c2" strokeWidth={14} strokeLinecap="round" opacity={0.8} />)}
      <Swimmers swimmers={slide.swimmers} unit={unit} hit={hit} still={still} />
    </>}
    {sp === "blood" && <>
      <defs><radialGradient id="rbc"><stop offset="0.35" stopColor="#f4b4a8" /><stop offset="1" stopColor="#d86a5c" /></radialGradient></defs>
      {slide.blood.filter(b => near(b.c, c, R, 12)).map(b => b.s === "rbc"
        ? <circle key={b.id} cx={b.c[0]} cy={b.c[1]} r={b.r} fill="url(#rbc)" data-s="rbc" onClick={hit({ s: "rbc", id: b.id })} />
        : b.s === "platelet" ? <circle key={b.id} cx={b.c[0]} cy={b.c[1]} r={b.r} fill="#8e5aa8" data-s="platelet" onClick={hit({ s: "platelet", id: b.id })} />
        : <g key={b.id} data-s="wbc" onClick={hit({ s: "wbc", id: b.id })}>
          <circle cx={b.c[0]} cy={b.c[1]} r={b.r} fill="#e7def0" stroke="#b9a5cf" strokeWidth={sw(0.8)} />
          {b.lobes === 3 ? [[-2.2, -1.2], [1.8, -1.8], [0.4, 2]].map(([dx, dy], k) => <circle key={k} cx={b.c[0] + dx} cy={b.c[1] + dy} r={1.9} fill="#5b3a8c" />)
            : <circle cx={b.c[0]} cy={b.c[1]} r={b.r * 0.72} fill="#5b3a8c" />}
        </g>)}
    </>}
    {slide.bubbles.filter(b => near(b.c, c, R, b.r)).map(b => <g key={b.id} data-s="bubble" onClick={hit({ s: "bubble", id: b.id })}>
      <circle cx={b.c[0]} cy={b.c[1]} r={b.r} fill="#fdfdf9" stroke="#1d1d1a" strokeOpacity={0.75} strokeWidth={b.r * 0.16} />
      <circle cx={b.c[0] - b.r * 0.25} cy={b.c[1] - b.r * 0.25} r={b.r * 0.22} fill="#fff" pointerEvents="none" />
    </g>)}
  </g>;
}

/** 草履虫沿各自的椭圆路线旋转前进；位置只在浏览器里随时间计算，计数和编号由种子决定 */
function Swimmers({ swimmers, unit, hit, still }: { swimmers: Swimmer[]; unit: number; hit: (pick: Pick) => (e: MouseEvent) => void; still: boolean }) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (still || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0, last = 0;
    const tick = (now: number) => { if (now - last > 40) { setT(now / 1000); last = now; } frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [still]);
  const body = "M-100 0 C-100 -28 -46 -30 0 -27 C56 -24 100 -30 100 0 C100 28 58 31 0 27 C-46 23 -100 29 -100 0Z";
  return <>{swimmers.map(p => {
    // 静止模式（竞技场）：草履虫停在自己的编号位置，方便点选
    const a = p.turn * (t / 14) * Math.PI * 2 + p.phase / 16, x = still ? p.c[0] : p.c[0] + p.loop[0] * Math.cos(a), y = still ? p.c[1] : p.c[1] + p.loop[1] * Math.sin(a);
    const heading = still ? (p.phase % 2 ? 20 : -15) : (Math.atan2(p.turn * p.loop[1] * Math.cos(a), -p.turn * p.loop[0] * Math.sin(a)) * 180) / Math.PI;
    return <g key={p.id} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${heading.toFixed(1)})`}>
      <path d={body} fill="none" stroke="#9db8a8" strokeWidth={Math.max(6, 10 * unit)} strokeDasharray="2 4" className="scope-cilia" transform="scale(1.07)" data-s="cilia" onClick={hit({ s: "cilia", id: p.id })} />
      <path d={body} fill="#e9efe4" fillOpacity={0.92} stroke="#7d9a87" strokeWidth={2} data-s="protist" onClick={hit({ s: "protist", id: p.id })} />
      <path d="M-6 -22 Q14 -6 34 4" fill="none" stroke="#6f8f7a" strokeWidth={9} strokeLinecap="round" data-s="groove" onClick={hit({ s: "groove", id: p.id })} />
      <ellipse cx={-6} cy={-2} rx={22} ry={11} fill="#a993c4" data-s="macronucleus" onClick={hit({ s: "macronucleus", id: p.id })} />
      {[-64, 62].map((cx, k) => <g key={cx} transform={`translate(${cx} 0)`} data-s="contractile" onClick={hit({ s: "contractile", id: p.id })}>
        {[0, 60, 120, 180, 240, 300].map(d => <line key={d} x1={0} y1={0} x2={Math.round(Math.cos((d * Math.PI) / 180) * 16)} y2={Math.round(Math.sin((d * Math.PI) / 180) * 12)} stroke="#a7c7d8" strokeWidth={2.4} />)}
        <circle r={7} fill="#cfe6f2" stroke="#7fa8c0" strokeWidth={1.5} className="scope-pulse" style={{ animationDelay: `${k * 1.1}s` }} />
      </g>)}
      {p.food.map(([fx, fy], k) => <circle key={k} cx={fx} cy={fy} r={4.5} fill="#d9c38e" stroke="#a88b4a" strokeWidth={1} data-s="food" onClick={hit({ s: "food", id: p.id })} />)}
    </g>;
  })}</>;
}
