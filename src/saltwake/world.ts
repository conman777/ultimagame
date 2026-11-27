import { hash } from '../random';

export const width = 480;
export const height = 300;
export const scaleX = 12;
export const scaleY = 6;
export interface Point { x: number; y: number }
export interface View { x: number; y: number }
export const origin: View = { x: 263, y: 27 };
export const project = (x: number, y: number, z = 0): Point => ({
  x: Math.round((x - y) * scaleX),
  y: Math.round((x + y) * scaleY - z),
});
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

export function terrain(x: number, y: number) {
  const i = Math.floor(x), j = Math.floor(y);
  const rim = [13, 16, 19, 20, 19, 16, 16, 18, 19, 18, 18, 17, 17, 18, 19, 19, 18, 17, 17, 18, 19, 19, 18, 17, 15, 12];
  if (i < 0 || i >= rim.length || j < 1 + (i < 7 ? 5 - Math.floor(i / 2) : 0) || j > rim[i]) return null;
  if (i >= 14) return 16;
  if (i < 10) return 0;
  return j >= 10 && j < 14 ? 4 * (i - 9) : i >= 12 ? 16 : 0;
}

export type Surface = 'rock' | 'soil' | 'flag' | 'crypt' | 'step' | 'floor';
export function surface(x: number, y: number): Surface {
  if (x >= 10 && x < 14 && y >= 10 && y < 14) return 'step';
  if (x >= 14 && x < 21 && y >= 3 && y < 9) return 'floor';
  if (x >= 19 && y >= 10) return 'crypt';
  if (x >= 12 && terrain(x, y) === 16) return 'flag';
  return y < 11 + 2 * Math.sin(x * .77) || hash(x, y, 16) % 11 === 0 ? 'soil' : 'rock';
}

export type Kind = 'oak' | 'dead' | 'boulder' | 'boat' | 'fire' | 'box' | 'barrel' | 'fungi' |
  'column' | 'brazier' | 'ritual' | 'wallX' | 'wallY' | 'gate' | 'roof' | 'altar' | 'plinth' | 'grave' | 'chest' | 'web';
export interface Prop extends Point {
  kind: Kind;
  seed: number;
  z: number;
  radius: number;
  id?: 'sanctuary' | 'relic';
  open?: boolean;
  cutaway?: boolean;
}
const prop = (kind: Kind, x: number, y: number, radius = 0, extra: Partial<Prop> = {}): Prop =>
  ({ kind, x, y, radius, z: terrain(x, y) ?? -7, seed: hash(Math.floor(x * 41), Math.floor(y * 41)), ...extra });

export const props: Prop[] = [
  prop('boat', 6.55, 19.05, 0, { z: -8 }),
  prop('oak', 1.25, 10.45, .62), prop('dead', 2.7, 16.95, .44),
  prop('boulder', 3.95, 19.2, .46), prop('fungi', 2.7, 18.67),
  prop('oak', 3.5, 14.5, .57), prop('oak', 7.45, 8.65, .65),
  prop('oak', 11.8, 5.1, .6), prop('dead', 2.95, 8.3, .48),
  prop('dead', 15.6, 18.1, .5), prop('dead', 24.1, 12.4, .45),
  prop('boulder', 4.4, 16.3, .4), prop('boulder', 9.6, 16.7, .42),
  prop('boulder', 8.45, 18.5, .45), prop('boulder', 6.35, 15.7, .3),
  prop('fire', 6.6, 13.1), prop('box', 5.65, 12, .36), prop('barrel', 5.55, 13.5, .37),
  prop('box', 7.05, 12.05, .36), prop('fungi', 3.6, 15.8), prop('fungi', 8.7, 16.5),
  prop('fungi', 7.5, 9.2), prop('fungi', 11.4, 8.4), prop('fungi', 13.05, 15.65),
  prop('column', 12.45, 9.45, .35), prop('column', 13.55, 14.35, .42),
  prop('column', 17.5, 14.9, .4), prop('column', 18.4, 10, .38),
  prop('column', 22.6, 9.4, .41), prop('column', 24.1, 15.5, .4),
  prop('web', 22.57, 9.42),
  prop('brazier', 14.8, 9.85, .32), prop('brazier', 17.95, 13.9, .37),
  prop('ritual', 16.05, 12.1),
  prop('plinth', 17.25, 16.05), prop('altar', 19.7, 4.65, .65),
  prop('chest', 19.4, 7.05, .49, { id: 'sanctuary' }),
  prop('chest', 23.5, 14.15, .52, { id: 'relic' }),
  ...[[20, 15.6], [21.6, 16.4], [22.9, 16.4], [23.7, 17.4], [24.6, 13.6]].map(([x, y]) => prop('grave', x, y, .35)),
  ...Array.from({ length: 7 }, (_, i) => prop('wallY', 14.12, 3.5 + i * .84, 0)),
  ...Array.from({ length: 7 }, (_, i) => prop('wallX', 14.5 + i * .92, 3.08, 0)),
  ...Array.from({ length: 7 }, (_, i) => prop('wallY', 20.82, 3.5 + i * .84, 0, { cutaway: true })),
  ...[14.5, 15.42, 18.76, 19.68, 20.6].map(x => prop('wallX', x, 8.96, 0, { cutaway: true })),
  prop('gate', 17.05, 8.96, 0, { cutaway: true }),
  prop('roof', 20.43, 8.7, 0, { cutaway: true }),
];

export function inside(p: Point) {
  return p.x > 14.22 && p.x < 20.74 && p.y > 3.16 && p.y < 8.93;
}

export function ground(p: Point): number | null {
  if ((p.y > 3 && p.y < 9 && (Math.abs(p.x - 14.12) < .19 || Math.abs(p.x - 20.82) < .19)) ||
      (p.x > 14.03 && p.x < 20.94 &&
      (Math.abs(p.y - 3.08) < .19 || Math.abs(p.y - 8.96) < .19 && (p.x < 16 || p.x > 18.18)))) return null;
  if (props.some(o => o.radius && distance(o, p) < o.radius)) return null;
  const z = terrain(p.x, p.y);
  if (z !== null && Math.abs(p.x - 17.25) < .46 && Math.abs(p.y - 16.05) < .46) return z + 8;
  return z;
}

const grid = 2;
const index = (x: number, y: number) => x * 64 + y;
export function route(start: Point, target: Point): Point[] {
  const sx = Math.floor(start.x * grid), sy = Math.floor(start.y * grid);
  const source = index(sx, sy);
  const open = [source];
  const from = new Map<number, number>([[source, source]]);
  const distances = new Map<number, number>([[source, 0]]);
  const point = (n: number): Point => ({ x: (Math.floor(n / 64) + .5) / grid, y: (n % 64 + .5) / grid });
  const remaining = (n: number) => distance(point(n), target);
  let best = source;
  const seen = new Set<number>();
  while (open.length) {
    open.sort((a, b) => distances.get(b)! + remaining(b) - distances.get(a)! - remaining(a));
    const n = open.pop()!;
    if (seen.has(n)) continue;
    seen.add(n);
    if (remaining(n) < remaining(best)) best = n;
    if (remaining(n) < .4) break;
    const p = n === source ? start : point(n);
    const z = ground(p) ?? terrain(p.x, p.y);
    if (z === null) continue;
    for (const delta of [-64, 64, -1, 1, -65, -63, 63, 65]) {
      const t = n + delta;
      const next = point(t);
      if (!canStep(p, next, z, 4)) continue;
      const cost = distances.get(n)! + distance(next, point(n));
      if (cost >= (distances.get(t) ?? Infinity)) continue;
      distances.set(t, cost);
      from.set(t, n);
      open.push(t);
    }
  }
  const path = [];
  while (best !== source) {
    path.push(point(best));
    best = from.get(best)!;
  }
  path.reverse();
  const last = path.at(-1) ?? start;
  const z = ground(last);
  if (z !== null && distance(last, target) <= .65 && canStep(last, target, z, 4)) path.push(target);
  return path;
}

export function canStep(from: Point, to: Point, z: number, rise: number) {
  const samples = Math.max(2, Math.ceil(distance(from, to) * 10));
  for (let i = 1; i <= samples; i++) {
    const x = from.x + (to.x - from.x) * i / samples;
    const y = from.y + (to.y - from.y) * i / samples;
    const next = ground({ x, y });
    if (next === null || next - z > rise || z - next > Math.max(4, rise)) return false;
  }
  return true;
}

export function unproject(sx: number, sy: number, view: View) {
  const x = (sx - view.x) / scaleX;
  const y = (sy - view.y) / scaleY;
  for (const z of [24, 16, 12, 8, 4, 0]) {
    const p = { x: (x + y + z / scaleY) / 2, y: (y + z / scaleY - x) / 2 };
    if (ground(p) === z) return p;
  }
  return { x: (x + y) / 2, y: (y - x) / 2 };
}
