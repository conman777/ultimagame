import { hash } from '../random';

export const width = 480, height = 300;
export const mapWidth = 48, mapHeight = 36;
export const scaleX = 12, scaleY = 6;
export interface Point { x: number; y: number }
export type View = Point;
export const project = (x: number, y: number, z = 0): Point => ({
  x: Math.round((x - y) * scaleX),
  y: Math.round((x + y) * scaleY - z),
});
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

const shore = [14, 16, 18, 20, 20, 19, 19, 19, 19, 19, 19, 21, 23, 24, 25, 26, 28, 29, 30, 31];
export function pier(x: number, y: number) {
  return x >= 7 && x < 9 && [20, 21, 23, 24, 26, 27].includes(Math.floor(y));
}

export function terrain(x: number, y: number): number | null {
  const i = Math.floor(x), j = Math.floor(y);
  if (pier(i, j)) return 0;
  if (i < 0 || i >= mapWidth) return null;
  const north = i < 10 ? 6 - Math.floor(i / 2) : Math.max(1, Math.floor((i - 36) * .6));
  const south = shore[i] ?? Math.floor(35 - (i > 32 ? (i - 32) ** 1.25 * .56 : (32 - i) * .32));
  if (j < north || j >= south) return null;
  if (i < 10) return 0;
  if (i < 14) return j >= 10 && j < 15 ? (i - 9) * 4 : i >= 12 ? 16 : 0;
  if (i >= 29) return 24;
  if (i >= 27 && j >= 10 && j < 16) return (i - 22) * 4;
  return 16;
}

export type Surface = 'rock' | 'soil' | 'flag' | 'crypt' | 'step' | 'floor';
export function surface(x: number, y: number): Surface {
  if ((x >= 10 && x < 14 && y >= 10 && y < 15) || (x >= 27 && x < 29 && y >= 10 && y < 16)) return 'step';
  if (x >= 14 && x <= 20 && y >= 3 && y < 9) return 'floor';
  if (pier(x, y) || (x >= 4 && x < 11 && y >= 12 && y < 19)) return 'flag';
  if (x >= 24 && y >= 9 && y < 21) return x >= 29 && x < 36 && y < 15 ? 'flag' : 'crypt';
  if (x >= 14 && x < 26 && y < 18) return 'flag';
  return y < 11 + 2 * Math.sin(x * .77) || hash(x, y, 16) % 11 === 0 ? 'soil' : 'rock';
}

export type Kind = 'oak' | 'dead' | 'boulder' | 'boat' | 'fire' | 'box' | 'barrel' | 'fungi' |
  'column' | 'brazier' | 'ritual' | 'wallX' | 'wallY' | 'gate' | 'roof' | 'altar' | 'grave' | 'chest' |
  'web' | 'stall' | 'books' | 'bollard' | 'wallFront' | 'stairs' | 'sarcophagus' | 'portcullis' | 'lever' | 'tome';
export type Site = 'landing' | 'sanctuary' | 'relic' | 'sea' | 'ridge' | 'door' |
  'cryptEntry' | 'armorCache' | 'floodCache' | 'clapperChest' | 'belfryLever' | 'belfryTome';
export interface Prop extends Point {
  kind: Kind;
  seed: number;
  z: number;
  radius: number;
  id?: Site;
  open?: boolean;
  cutaway?: boolean;
}
const prop = (kind: Kind, x: number, y: number, radius = 0, extra: Partial<Prop> = {}): Prop =>
  ({ kind, x, y, radius, z: terrain(x, y) ?? -8, seed: hash(Math.floor(x * 41), Math.floor(y * 41)), ...extra });

export const gate = prop('gate', 17.47, 8.96, 0, { id: 'door', cutaway: true });
export const cryptStair = prop('stairs', 16.75, 4.45, .62, { id: 'cryptEntry' });
export const props: Prop[] = [
  prop('boat', 10.1, 20.9, 0, { z: -10 }),
  prop('bollard', 10.55, 18.6, .19), prop('bollard', 5.35, 18.6, .19),
  prop('oak', 1.25, 10.45, .62), prop('dead', 2.7, 16.95, .44),
  prop('boulder', 3.95, 19.2, .46), prop('fungi', 2.7, 18.67),
  prop('oak', 3.5, 14.5, .57), prop('oak', 7.45, 8.65, .65),
  prop('oak', 11.8, 5.1, .6), prop('dead', 2.95, 8.3, .48),
  prop('dead', 15.6, 18.1, .5), prop('dead', 24.1, 12.4, .45),
  prop('boulder', 4.4, 16.3, .4), prop('boulder', 9.6, 16.7, .42),
  prop('fire', 5.85, 16.55, .48), prop('box', 5.65, 13.5, .36), prop('barrel', 5.55, 14.5, .37),
  prop('stall', 9.15, 11.5, .9), prop('box', 8.0, 11.2, .36), prop('fungi', 3.6, 15.8),
  prop('fungi', 7.5, 9.2), prop('fungi', 11.4, 8.4), prop('fungi', 13.05, 15.65),
  prop('chest', 5.25, 12.2, .41, { id: 'landing' }),
  prop('chest', 8.42, 27.2, .32, { id: 'sea' }),
  prop('column', 12.45, 9.45, .35), prop('column', 13.55, 15.35, .42),
  prop('column', 17.5, 14.9, .4), prop('column', 18.4, 10, .38),
  prop('column', 22.6, 9.4, .41), prop('column', 24.1, 15.5, .4),
  prop('web', 22.57, 9.42),
  prop('brazier', 14.8, 9.85, .32), prop('brazier', 17.95, 13.9, .37),
  prop('ritual', 16.05, 12.1),
  prop('altar', 19.7, 4.65, .65), prop('books', 15.35, 4.75, .33),
  prop('chest', 19.4, 7.05, .49, { id: 'sanctuary' }),
  prop('chest', 34.45, 12.65, .52, { id: 'relic' }),
  prop('ritual', 33.7, 12.2), prop('brazier', 31.3, 10.1, .38), prop('brazier', 31.1, 15.8, .38),
  prop('chest', 42.7, 23.8, .46, { id: 'ridge' }),
  ...[[25, 15.6], [26.6, 16.4], [28.9, 16.4], [29.7, 17.4], [27.5, 9.6], [30.2, 7.5],
    [32, 18.5], [34, 16.6], [36, 13.6], [37.5, 14.2], [37.8, 11.5]].map(([x, y]) => prop('grave', x, y, .35)),
  ...[[23, 13], [26.7, 13.5], [30.3, 10.1], [30.3, 15.9], [35.2, 10.1], [35.2, 15.9],
    [36.2, 7], [38.4, 13.4], [42.5, 22.7], [45.2, 19.6]].flatMap(([x, y], i) =>
    [prop('column', x, y, .37), ...(i % 2 ? [prop('web', x, y)] : [])]),
  ...Array.from({ length: 89 }, (_, i) => {
    const x = 14 + (hash(i, 179) % 324) / 10, y = 3 + (hash(i, 378) % 308) / 10;
    if (terrain(x, y) === null || x < 39 && y < 19 || x < 21 && y < 25 || distance({ x, y }, { x: 42.7, y: 23.8 }) < 2) return [];
    return [prop((['oak', 'dead', 'boulder', 'fungi'] as const)[i % 4], x, y, i % 4 === 3 ? 0 : .48)];
  }).flat(),
  ...Array.from({ length: 4 }, (_, i) => prop('wallY', 14.12, 3.08 + (i + .5) * 1.47)),
  ...Array.from({ length: 4 }, (_, i) => prop('wallX', 14.12 + (i + .5) * 1.675, 3.08)),
  ...Array.from({ length: 4 }, (_, i) => prop('wallY', 20.82, 3.08 + (i + .5) * 1.47, 0, { cutaway: true })),
  ...[15.215, 19.725].map(x => prop('wallFront', x, 8.96, 0, { cutaway: true })),
  gate, cryptStair, prop('roof', 17.47, 6.02, 0, { cutaway: true }),
];

const solids = props.filter(o => o.radius);
export function inside(p: Point) {
  return p.x > 14.22 && p.x < 20.74 && p.y > 3.16 && p.y < 8.93;
}

export function obstacle(p: Point) {
  return solids.find(o => Math.abs(o.x - p.x) < o.radius + .12 && distance(o, p) < o.radius + .12);
}

export function blocked(p: Point) {
  return (p.y > 2.88 && p.y < 9.16 && (Math.abs(p.x - 14.12) < .23 || Math.abs(p.x - 20.82) < .23)) ||
    (p.x > 13.9 && p.x < 21.05 &&
      (Math.abs(p.y - 3.08) < .23 || Math.abs(p.y - 8.96) < .24 && (!gate.open || p.x < 16.44 || p.x > 18.50))) ||
    !!obstacle(p);
}

export interface ZoneMap {
  width: number;
  height: number;
  terrain: typeof terrain;
  blocked: typeof blocked;
  obstacle: (p: Point) => Prop | undefined;
}

export const headland: ZoneMap = { width: mapWidth, height: mapHeight, terrain, blocked, obstacle };

export function ground(p: Point, map: ZoneMap = headland) {
  return map.blocked(p) ? null : map.terrain(p.x, p.y);
}

const grid = 2;
export function route(start: Point, target: Point, reach = .29, map: ZoneMap = headland): Point[] {
  const row = map.height * grid;
  const source = Math.floor(start.x * grid) * row + Math.floor(start.y * grid);
  const point = (n: number): Point => ({ x: (Math.floor(n / row) + .5) / grid, y: (n % row + .5) / grid });
  const open = [source];
  const from = new Map([[source, source]]), costs = new Map([[source, 0]]);
  const remaining = (n: number) => distance(n === source ? start : point(n), target);
  let best = source, nearest = remaining(source);
  while (open.length) {
    open.sort((a, b) => costs.get(b)! + remaining(b) - costs.get(a)! - remaining(a));
    const n = open.pop()!, left = remaining(n);
    if (left < nearest) { best = n; nearest = left; }
    if (left <= reach) { best = n; break; }
    const p = n === source ? start : point(n), z = ground(p, map);
    if (z === null) continue;
    for (const delta of [-row, row, -1, 1, -row - 1, -row + 1, row - 1, row + 1]) {
      const t = n + delta, next = point(t);
      if (t < 0 || t >= map.width * grid * row || distance(p, next) > 1.1 || !canStep(p, next, z, map)) continue;
      const cost = costs.get(n)! + distance(next, p);
      if (cost >= (costs.get(t) ?? Infinity)) continue;
      costs.set(t, cost);
      from.set(t, n);
      open.push(t);
    }
  }
  const path: Point[] = [];
  while (best !== source) {
    path.push(point(best));
    best = from.get(best)!;
  }
  path.reverse();
  const last = path.at(-1) ?? start, z = ground(last, map);
  if (reach < .4 && z !== null && distance(last, target) <= .7 && canStep(last, target, z, map)) path.push(target);
  return path;
}

export function canStep(from: Point, to: Point, z: number, map: ZoneMap = headland) {
  const samples = Math.max(1, Math.ceil(distance(from, to) * 9));
  for (let i = 1; i <= samples; i++) {
    const next = ground({ x: from.x + (to.x - from.x) * i / samples, y: from.y + (to.y - from.y) * i / samples }, map);
    if (next === null || Math.abs(next - z) > 4) return false;
  }
  return true;
}

export function unproject(sx: number, sy: number, view: View, map: ZoneMap = headland): Point {
  const x = (sx - view.x) / scaleX, y = (sy - view.y) / scaleY;
  for (const z of [24, 20, 16, 12, 8, 4, 0]) {
    const p = { x: (x + y + z / scaleY) / 2, y: (y + z / scaleY - x) / 2 };
    if (map.terrain(p.x, p.y) === z) return p;
  }
  return { x: (x + y) / 2, y: (y - x) / 2 };
}
