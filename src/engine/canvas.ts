import type { HouseDef, Point } from '../types';

// Ground coordinates are orthogonal. Every pixel of elevation projects northwest.
export const surface = (width: number, height: number) => Object.assign(document.createElement('canvas'), {width, height});
export const screen = document.querySelector('canvas')!;
export const buffer = surface(400, 250);
export let g = buffer.getContext('2d')!;
g.imageSmoothingEnabled = false;
export const ink = '#000000';

export function box(x: number, y: number, w: number, h: number, color: string) {
  g.fillStyle = color;
  g.fillRect(Math.floor(x), Math.floor(y), w, h);
}
export function line(x: number, y: number, a: number, b: number, color: string) {
  x = Math.round(x); y = Math.round(y); a = Math.round(a); b = Math.round(b);
  const dx = Math.abs(a - x), dy = -Math.abs(b - y), sx = x < a ? 1 : -1, sy = y < b ? 1 : -1;
  let err = dx + dy;
  while (true) {
    box(x, y, 1, 1, color);
    if (x === a && y === b) break;
    const twice = 2 * err;
    if (twice >= dy) { err += dy; x += sx; }
    if (twice <= dx) { err += dx; y += sy; }
  }
}
export function poly(points: readonly Point[], color: string, outline?: string) {
  const ys = points.map(p => p[1]), lo = Math.ceil(Math.min(...ys)), hi = Math.floor(Math.max(...ys));
  for (let y = lo; y <= hi; y++) {
    const cuts = [];
    for (let i = 0; i < points.length; i++) {
      const [a, b] = points[i], [c, d] = points[(i + 1) % points.length];
      if ((b <= y && d > y) || (d <= y && b > y)) cuts.push(a + (y - b) * (c - a) / (d - b));
    }
    cuts.sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i += 2) {
      const x = Math.ceil(cuts[i]);
      box(x, y, Math.max(0, Math.ceil(cuts[i + 1]) - x), 1, color);
    }
  }
  if (outline) points.forEach(([x,y], i) => line(x,y,...points[(i + 1) % points.length],outline));
}
export function oval(x: number, y: number, rx: number, ry: number, color: string) {
  for (let j = -ry; j <= ry; j++) {
    const n = Math.round(rx * Math.sqrt(1 - (j / ry) ** 2));
    box(x - n, y + j, n * 2 + 1, 1, color);
  }
}
export function art(w: number, h: number, draw: () => void) {
  const result = surface(w, h), previous = g;
  g = result.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  draw();
  g = previous;
  return result;
}

export function project(x: number,y: number,z: number): Point { return [x-z,y-z]; }

export function inside(b: HouseDef, x: number, y: number) {
  return x > b.x + 3 && x < b.x+b.w-3 && y > b.y + 3 && y < b.y+b.h;
}
