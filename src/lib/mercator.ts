/** Web 墨卡托投影（EPSG:3857）。纯函数。 */
export const TILE = 256;
export function toWorld(lon: number, lat: number, z: number): [number, number] {
  const s = TILE * 2 ** z, r = (Math.max(-85, Math.min(85, lat)) * Math.PI) / 180;
  return [((lon + 180) / 360) * s, ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * s];
}
export interface Frame { z: number; x0: number; y0: number; w: number; h: number }
/** 覆盖经纬度范围 [西, 南, 东, 北] 的画幅 */
export function frameOf([w, s, e, n]: [number, number, number, number], z: number): Frame {
  const [x0, y0] = toWorld(w, n, z), [x1, y1] = toWorld(e, s, z);
  return { z, x0, y0, w: x1 - x0, h: y1 - y0 };
}
export const proj = (f: Frame, lon: number, lat: number): [number, number] => { const [x, y] = toWorld(lon, lat, f.z); return [x - f.x0, y - f.y0]; };
/** 两个经纬度点之间的近似距离（度），用于点击判定 */
export const degDist = (a: [number, number], b: [number, number]) => Math.hypot((a[0] - b[0]) * Math.cos(((a[1] + b[1]) / 2) * Math.PI / 180), a[1] - b[1]);
/** 中国生物分布点位所用经纬度画幅 [西, 南, 东, 北] */
export const CHINA_BBOX: [number, number, number, number] = [72, 1.5, 136, 54.5];
export type LonLat = [number, number];
