export type ChromoPart = "dna" | "protein" | "gene";

export function ChromosomeDiagram({ selected, onPick }: { selected: ChromoPart | null; onPick: (p: ChromoPart) => void }) {
  return <div className="rounded-[12px] bg-raised p-3"><p className="mb-2 text-xs text-muted">点选图中的 DNA、蛋白质和基因片段。</p>
    <svg viewBox="0 0 320 120" className="w-full">{[0, 1, 2, 3, 4, 5].map(i => <circle key={i} cx={40 + i * 48} cy={60} r={16} fill="#e0a33a" stroke={selected === "protein" ? "#d49a17" : "none"} strokeWidth={4} className="cursor-pointer" onClick={() => onPick("protein")} />)}
      {[0, 1].map(k => <path key={k} d={Array.from({ length: 33 }, (_, i) => `${i ? "L" : "M"}${10 + i * 9.4} ${Math.round(60 + Math.cos(i * 0.8 + k * Math.PI) * 26)}`).join(" ")} fill="none" stroke="#2a6fc9" strokeWidth={4} className="cursor-pointer" onClick={() => onPick("dna")} />)}
      <rect x={180} y={28} width={70} height={64} rx={8} fill="#d9363e" fillOpacity={0.25} stroke="#d9363e" strokeWidth={selected === "gene" ? 4 : 2} className="cursor-pointer" onClick={() => onPick("gene")} /></svg></div>;
}
