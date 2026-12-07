"use client";
import { createContext, useContext, type ReactNode } from "react";
import { CHINA_BBOX, frameOf, proj, type Frame, type LonLat } from "@/lib/mercator";

const Ctx = createContext<Frame | null>(null);
export function useProj() {
  const f = useContext(Ctx)!;
  return (p: LonLat) => { const [x, y] = proj(f, p[0], p[1]); return [Math.round(x * 10) / 10, Math.round(y * 10) / 10] as [number, number]; };
}
/** 叠加在地图上的折线（防护林走向等示意） */
export function MapLine({ line, color = "var(--accent)", width = 4, dash, label }: { line: LonLat[]; color?: string; width?: number; dash?: string; label?: ReactNode }) {
  const P = useProj(), pts = line.map(P), mid = pts[Math.floor(pts.length / 2)];
  return <g><polyline points={pts.map(p => p.join(",")).join(" ")} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} />{label && <g transform={`translate(${mid[0]} ${mid[1]})`}>{label}</g>}</g>;
}
export function MapPin({ at, label, color = "var(--accent)", active }: { at: LonLat; label?: string; color?: string; active?: boolean }) {
  const [x, y] = useProj()(at);
  return <g transform={`translate(${x} ${y})`}><circle r={active ? 9 : 7} fill={color} stroke="#fff" strokeWidth={2.5} />{label && <text x={11} y={5} fontSize={15} fontWeight={800} fill="var(--ink)" paintOrder="stroke" stroke="#fff" strokeWidth={4}>{label}</text>}</g>;
}

export function ObservationMap({ onPick, children }: { onPick: (p: LonLat) => void; children: ReactNode }) {
  const frame = frameOf(CHINA_BBOX, 4);
  const { w, h, x0, y0, z } = frame;
  const longitudes = [80, 90, 100, 110, 120, 130];
  const northLatitudes = [10, 20, 30, 40, 50];
  function pick(event: React.MouseEvent<SVGSVGElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width * w + x0;
    const y = (event.clientY - bounds.top) / bounds.height * h + y0;
    const scale = 256 * 2 ** z;
    const longitude = x / scale * 360 - 180;
    const latitude = Math.atan(Math.sinh(Math.PI * (1 - 2 * y / scale))) * 180 / Math.PI;
    onPick([Math.round(longitude * 100) / 100, Math.round(latitude * 100) / 100]);
  }
  return <figure className="overflow-hidden rounded-[12px] border border-panel-border bg-raised">
    <svg viewBox={`0 0 ${w} ${h}`} className="block h-auto w-full cursor-crosshair" role="img" aria-label="生物保护点位经纬网" onClick={pick}>
      <g pointerEvents="none" stroke="var(--muted)" strokeOpacity={0.35} strokeDasharray="4 6" fill="none">
        {longitudes.map(longitude => { const [x] = proj(frame, longitude, 0); return <path key={longitude} d={`M ${x} 0 v ${h}`} />; })}
        {northLatitudes.map(latitude => { const [, y] = proj(frame, 0, latitude); return <path key={latitude} d={`M 0 ${y} h ${w}`} />; })}
      </g>
      <g pointerEvents="none" fill="var(--ink)" fontSize={15}>
        {longitudes.map(longitude => { const [x] = proj(frame, longitude, 0); return <text key={longitude} x={x} y={20} textAnchor="middle">{longitude}°E</text>; })}
        {northLatitudes.map(latitude => { const [, y] = proj(frame, 0, latitude); return <text key={latitude} x={8} y={y - 5}>{latitude}°N</text>; })}
      </g>
      <Ctx.Provider value={frame}>{children}</Ctx.Provider>
    </svg>
    <figcaption className="border-t border-panel-border px-3 py-2 text-xs text-muted">分布点位示意 · 东经与北纬</figcaption>
  </figure>;
}
