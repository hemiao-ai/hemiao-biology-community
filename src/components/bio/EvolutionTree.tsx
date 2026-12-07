import { TREE, type TreeNode } from "@/lib/g8b/origin";

/** 节点在树上的位置：植物向左、动物向右，越往上越晚出现 */
const POS: Record<TreeNode, [number, number]> = {
  life: [0, -3], algae: [-1.2, -1.8], moss: [-1.9, -0.7], fern: [-2.4, 0.5], gymno: [-2.6, 1.7], angio: [-2.5, 2.9],
  protozoa: [1.1, -1.9], invert: [1.8, -0.9], fish: [2.3, 0.1], amphibian: [2.6, 1.0], reptile: [2.5, 1.9], bird: [1.7, 3.0], mammal: [3.3, 3.0],
};
const LINE_COLOR = { root: 0x8a6a2f, plant: 0x3f9a3a, animal: 0x2a6fc9 } as const;
const NODES = Object.keys(TREE) as TreeNode[];


export function EvolutionTree({ selected, onPick, done = [] }: { selected: TreeNode | null; onPick: (n: TreeNode) => void; done?: TreeNode[] }) {
  return <div className="rounded-[12px] bg-raised p-3"><p className="mb-2 text-xs text-muted">点选进化树上的类群。</p>
    <svg viewBox="-4 -4 8 7.4" className="w-full">{NODES.map(id => { const n = TREE[id], [x, y] = POS[id]; return <g key={id}>
      {n.parent && <line x1={POS[n.parent as TreeNode][0]} y1={-POS[n.parent as TreeNode][1]} x2={x} y2={-y} stroke={`#${LINE_COLOR[n.line as keyof typeof LINE_COLOR].toString(16).padStart(6, "0")}`} strokeWidth={0.08} />}</g>; })}
      {NODES.map(id => { const [x, y] = POS[id]; return <g key={id} className="cursor-pointer" data-node={id} onClick={() => onPick(id)}><circle cx={x} cy={-y} r={0.26} fill={done.includes(id) ? "#2f8a55" : selected === id ? "#d49a17" : "#fff"} stroke="#1c2e24" strokeWidth={0.05} />
        <text x={x} y={-y - 0.36} fontSize={0.3} textAnchor="middle" fontWeight={700} fill="var(--ink)">{TREE[id].name}</text></g>; })}</svg></div>;
}
