import { glyph, textWidth } from './font';

export const canvas = document.querySelector('canvas')!;
export let g = canvas.getContext('2d', { alpha: false })!;
g.imageSmoothingEnabled = false;

export function rect(x: number, y: number, w: number, h: number, color: string) {
  g.fillStyle = color;
  g.fillRect(Math.round(x), Math.round(y), w, h);
}

export function poly(color: string, points: number[]) {
  g.beginPath();
  g.moveTo(Math.round(points[0]), Math.round(points[1]));
  for (let i = 2; i < points.length; i += 2) g.lineTo(Math.round(points[i]), Math.round(points[i + 1]));
  g.closePath();
  g.fillStyle = color;
  g.fill();
}

export function line(color: string, x: number, y: number, xx: number, yy: number, w = 1) {
  const dx = Math.round(xx) - Math.round(x), dy = Math.round(yy) - Math.round(y);
  const steps = Math.max(Math.abs(dx), Math.abs(dy), 1);
  for (let i = 0; i <= steps; i++) rect(x + dx * i / steps, y + dy * i / steps, w, w, color);
}

export function oval(x: number, y: number, rx: number, ry: number, color: string) {
  for (let i = -Math.floor(ry); i <= ry; i++) {
    const span = Math.floor(rx * Math.sqrt(1 - (i / ry) ** 2));
    rect(x - span, y + i, span * 2 + 1, 1, color);
  }
}

export function label(str: string, x: number, y: number, color = '#f1d7a3', size = 10, align: CanvasTextAlign = 'left') {
  const scale = size >= 14 ? 2 : 1, w = textWidth(str) * scale;
  const start = Math.round(x - (align === 'center' ? w / 2 : align === 'right' ? w : 0));
  y = Math.round(y);
  const pixels: [number, number][] = [];
  let pen = start;
  for (const letter of str) {
    const shape = glyph(letter);
    for (const [dx, dy] of shape.pixels) pixels.push([pen + dx * scale, y + dy * scale]);
    pen += shape.advance * scale;
  }
  g.fillStyle = '#17151f';
  for (const [xx, yy] of pixels) g.fillRect(xx - 1, yy, scale + 2, scale + 2);
  g.fillStyle = color;
  for (const [xx, yy] of pixels) g.fillRect(xx, yy, scale, scale);
}

export function bake(w: number, h: number, paint: () => void) {
  const image = document.createElement('canvas');
  image.width = w;
  image.height = h;
  const previous = g;
  g = image.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  try { paint(); } finally { g = previous; }
  return image;
}
