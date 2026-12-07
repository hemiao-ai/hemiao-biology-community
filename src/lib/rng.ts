/** 只用整数运算的可复现随机数，可复现相同结果 */
export function rng(seed: number) {
  let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
export const pick = <T,>(list: readonly T[], seed: number) => list[((Math.floor(seed) % list.length) + list.length) % list.length];
export function shuffle<T>(list: readonly T[], seed: number) {
  const a = [...list], r = rng(seed);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** 区间 [lo, hi] 内的整数 */
export const int = (r: () => number, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
