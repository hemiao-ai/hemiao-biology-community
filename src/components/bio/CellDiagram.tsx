import { STRUCTURES, type Structure } from "@/lib/cells";

export type CellKind = "plant" | "animal";

export function CellDiagram({ kind, selected, onPick }: { kind: CellKind; selected: Structure | null; onPick: (s: Structure) => void }) {
  const st = (s: Structure, extra = {}) => ({ fill: STRUCTURES[s].color, stroke: selected === s ? "var(--accent-3)" : "none", strokeWidth: 4, onClick: () => onPick(s), className: "cursor-pointer", ...extra });
  return <div className="rounded-[12px] bg-raised p-3"><p className="mb-2 text-xs text-muted">在结构示意图中点选细胞的各部分。</p>
    <svg viewBox="0 0 320 220" className="w-full">
      {kind === "plant" ? <>
        <rect x={20} y={20} width={280} height={180} rx={18} {...st("wall", { fillOpacity: 0.45 })} />
        <rect x={32} y={32} width={256} height={156} rx={14} {...st("membrane", { fillOpacity: 0.45 })} />
        <rect x={40} y={40} width={240} height={140} rx={12} {...st("cytoplasm")} />
        <ellipse cx={140} cy={110} rx={86} ry={52} {...st("vacuole", { fillOpacity: 0.8 })} />
        <circle cx={250} cy={70} r={20} {...st("nucleus")} />
        {[[60, 60], [70, 160], [250, 150], [200, 168], [52, 110]].map(([x, y]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx={11} ry={6} {...st("chloroplast")} />)}
        {[[230, 120], [100, 172]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width={16} height={7} rx={3.5} {...st("mitochondrion")} />)}
      </> : <>
        <ellipse cx={160} cy={110} rx={140} ry={92} {...st("membrane", { fillOpacity: 0.5 })} />
        <ellipse cx={160} cy={110} rx={130} ry={84} {...st("cytoplasm")} />
        <circle cx={160} cy={110} r={30} {...st("nucleus")} />
        {[[90, 80], [230, 140], [110, 160], [220, 70], [70, 120]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width={18} height={8} rx={4} {...st("mitochondrion")} />)}
      </>}
    </svg></div>;
}
