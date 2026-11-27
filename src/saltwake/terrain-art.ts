import { catacombs } from './catacombs';
import { hash, rng } from '../random';
import { bake, g, line, poly, rect } from './draw';
import { height, mapHeight, mapWidth, pier, project, surface, terrain, width, type Surface, type View } from './world';

const palette: Record<Surface, [number, number, number]> = {
  soil: [76, 57, 44], rock: [71, 73, 71], flag: [85, 88, 82],
  crypt: [65, 74, 72], step: [89, 86, 76], floor: [74, 82, 84],
};
export const shade = (color: readonly number[], n: number) =>
  `rgb(${Math.round(color[0] + n)},${Math.round(color[1] + n)},${Math.round(color[2] + n)})`;

function stone(x: number, y: number, w: number, h: number, random: () => number, color: number[], corners: number) {
  const v = (random() - .52) * 34;
  const pts = [x - w, y, x - w * .55, y - h * .57, x, y - h, x + w * .56, y - h * .57,
    x + w, y, x + w * .54, y + h * .61, x, y + h, x - w * .52, y + h * .6];
  for (let i = 0; i < pts.length; i++) pts[i] += (random() - .5) * corners;
  poly(shade(color, v - 15), pts);
  poly(shade(color, v), pts.map((n, i) => i % 2 ? n * .83 + y * .17 - .55 : n * .91 + x * .09));
  line(shade(color, v + 16), pts[0] + 1, pts[1], pts[4], pts[5] + 1);
  line(shade(color, v - 11), pts[10] - 1, pts[11], pts[12] + 1, pts[13] - 1);
}

function top(i: number, j: number, z: number, dungeon = false) {
  const p = project(i, j, z), x = p.x, y = p.y + 6;
  const random = rng(hash(i, j, 802));
  const stair = (i === 10 || i === 11 || i === 25 || i === 26) && j >= 13 && j <= 15;
  const material = dungeon ? stair ? 'step' : 'floor' : surface(i, j);
  const color = dungeon && !stair ? [78, 83, 93] : palette[material];
  const n = (random() - .5) * 13;
  poly(shade(color, n - 19), [x, y - 6, x + 12, y, x, y + 6, x - 12, y]);
  if (material === 'flag' || material === 'floor' || material === 'step') {
    stone(x, y, 11.6, 5.65, random, color, 1.1);
    if (random() > .37) {
      const fx = x - 6 + random() * 11;
      line(shade(color, -16), fx - 1, y + 1, fx + 1, y);
      line(shade(color, -20), fx + 1, y, fx + 2, y - 2);
    }
    if (material === 'floor' && (dungeon ? (i + j * 2) % 7 === 0 : i === 15 || i === 19 || j === 4 || j === 7)) {
      line('#727064', x - 5, y, x, y - 2);
      line('#4e7777', x, y - 2, x + 4, y);
    }
  } else {
    const count = material === 'soil' ? 8 : 10;
    for (let n = 0; n < count; n++) {
      const px = (random() - .5) * 17, py = (random() - .5) * 9;
      if (Math.abs(px / 11) + Math.abs(py / 5.8) > 1.03) continue;
      stone(x + px, y + py, 1.5 + random() * 3.1, .9 + random() * 1.5, random, color, 1.5);
    }
  }
  if (material === 'step') {
    line('#aaa498', x - 11, y, x, y - 5);
    line('#625c53', x - 10, y + 1, x + 1, y - 4);
    line('#514b45', x - 10, y + 2, x + 2, y - 4);
    if (j === 14) {
      line('#b0a691', x - 10, y, x, y + 5);
      line('#695e52', x - 10, y + 2, x, y + 7);
    }
  }
  if (!dungeon && pier(i, j)) {
    line('#868c83', x - 8, y + 1, x, y + 5);
    line('#595e68', x + 1, y + 5, x + 9, y + 1);
    rect(x - 2, y - 2, 3, 1, '#a4a08c');
  }
  const moss = material !== 'floor' && random() > .65;
  const mx = x + (random() - .5) * 9;
  for (let n = 0; n < 36; n++) {
    const px = (random() - .5) * 22, py = (random() - .5) * 12;
    if (Math.abs(px / 11) + Math.abs(py / 5.6) > .97) continue;
    const c = moss && Math.abs(mx - x - px) < 3 ? [73, 77, 49] : color;
    rect(x + px, y + py, random() > .9 ? 2 : 1, 1, shade(c, (random() - .5) * 39));
  }
}

function exposed(i: number, j: number, z: number, axis: 'x' | 'y', dungeon = false) {
  const next = (dungeon ? catacombs.terrain : terrain)(i + Number(axis === 'x'), j + Number(axis === 'y'));
  if (next !== null && z <= next) return;
  const p = project(i + Number(axis === 'x'), j + Number(axis === 'y'), z);
  const sign = axis === 'x' ? -1 : 1;
  const random = rng(hash(i, j, sign + 28));
  const coast = next === null;
  const depth = z - (next ?? (dungeon ? -12 : -11));
  const color = dungeon ? coast ? [54, 53, 75] : [72, 68, 73] : coast ? (sign === 1 ? [39, 43, 79] : [49, 54, 91]) :
    (sign === 1 ? [64, 61, 56] : [74, 73, 64]);
  const pts: number[] = [];
  for (let t = 0; t <= 12; t += 2) {
    const xx = p.x + sign * t, yy = p.y + t / 2;
    const ledge = (random() - .5) * 5;
    pts.push(xx + ledge * .1, yy);
    poly(shade(color, (random() - .5) * 24), [xx, yy, xx + sign * 3, yy + 1,
      xx + sign * 4 + ledge, yy + depth - 2 + random() * 5, xx + ledge, yy + depth + random() * 3]);
    line(shade(color, 12 + random() * 13), xx, yy + 1, xx + ledge * .45, yy + depth * .43);
    line(shade(color, -11), xx + 1, yy + depth * .48, xx + ledge + 2, yy + depth + 1);
    if (coast) {
      line(shade(color, 16 + random() * 8), xx - 1, yy + 3, xx + ledge - 1, yy + depth - 2);
      if (random() > .36) {
        const surf = yy + depth + 3 + random() * 2;
        line(random() > .62 ? '#6a7b92' : '#4b587f', xx + ledge - 1, surf, xx + ledge + 3, surf);
        rect(xx + ledge + 3, surf + 2, 2, 1, '#414e72');
      }
    }
  }
  for (let i = 2; i < pts.length; i += 2) line(shade(color, 22), pts[i - 2], pts[i - 1], pts[i], pts[i + 1]);
}

const land = bake(1080, 565, () => {
  g.translate(450, 25);
  for (let depth = 0; depth < mapWidth + mapHeight; depth++) {
    for (let x = 0; x < mapWidth; x++) {
      const y = depth - x, z = terrain(x, y);
      if (z === null) continue;
      exposed(x, y, z, 'x');
      exposed(x, y, z, 'y');
      top(x, y, z);
    }
  }
});

const reefs = bake(670, 360, () => {
  g.translate(320, 25);
  for (const [x, y, w, h] of [[-197, 55, 17, 9], [-220, 70, 10, 6], [-232, 76, 5, 3],
    [-131, 32, 10, 4], [-149, 41, 6, 3], [72, 22, 11, 4], [-204, 153, 13, 5]]) {
    const random = rng(hash(x, y));
    for (let i = 0; i < 12; i++) {
      const xx = x + (random() - .5) * w * 3, yy = y + (random() - .5) * h * 2 + h;
      rect(xx, yy, 3 + random() * 9, 1, i % 2 ? '#384761' : '#2a3653');
    }
    poly('#242b43', [x - w, y + 1, x - w * .5, y - h * .7, x + 1, y - h, x + w * .6, y - h * .4,
      x + w, y + 2, x + w * .32, y + h * .63, x - w * .43, y + h * .72]);
    for (let i = 0; i < 70; i++) {
      const dx = (random() - .5) * w * 2, dy = (random() - .5) * h * 1.7;
      if (Math.abs(dx / w) + Math.abs(dy / h) < .95) rect(x + dx, y + dy, 1 + random() * 2, 1, shade([45, 49, 65], random() * 22));
    }
  }
});

const sea = bake(width, height, () => {
  const random = rng(18416);
  for (let y = 0; y < height; y++) {
    const t = y / height;
    rect(0, y, width, 1, shade([19, 23, 46], -9 + t * 13 + Math.sin(y * .17) * 2));
  }
  for (let i = 0; i < 3550; i++) {
    const x = random() * width, y = random() * height;
    const light = random();
    rect(x, y, 1 + random() * (light > .9 ? 10 : 3), 1, shade([24, 29, 51], (light - .5) * 17));
  }
});

const crypt = bake(900, 450, () => {
  g.translate(390, 24);
  for (let i = 0; i < catacombs.width; i++) for (let j = 0; j < catacombs.height; j++) {
    if (catacombs.terrain(i, j) !== null) continue;
    const random = rng(hash(i, j, 213));
    const { x, y } = project(i + .5, j + .5, -12);
    const rim = i < 2 || i > 34 || j < 8 || j > 28;
    if (rim || random() > .94) {
      const size = rim ? 7 + random() * 10 : 4 + random() * 5;
      stone(x, y, size, size * .45, random, [32, 36, 52], 3);
      if (random() > .73) {
        const tip = y - size - random() * 17;
        poly('#292e3c', [x - size, y, x - 4, tip + 4, x + 1, tip, x + size, y, x, y + 4]);
        line('#393d50', x - 4, tip + 3, x - size + 2, y);
      }
    } else {
      for (let n = 0; n < 3; n++) {
        const yy = y + random() * 7 - 3;
        const xx = x + random() * 15 - 7;
        rect(xx, yy, 2 + random() * 7, 1, n ? '#313951' : '#3d455e');
      }
    }
  }
  for (let depth = 0; depth < catacombs.width + catacombs.height; depth++) {
    for (let x = 0; x < catacombs.width; x++) {
      const y = depth - x, z = catacombs.terrain(x, y);
      if (z === null) continue;
      exposed(x, y, z, 'x', true);
      exposed(x, y, z, 'y', true);
      top(x, y, z, true);
    }
  }
});

export function drawGround(view: View, time: number, dungeon = false) {
  if (dungeon) rect(0, 0, width, height, '#303857');
  else g.drawImage(sea, 0, 0);
  for (let i = 0; i < 115; i++) {
    const x = ((hash(i, 9) % 530) + time * (1.5 + i % 4)) % 530 - 24;
    const y = hash(i, 3) % height;
    const alpha = (Math.sin(time * (1.6 + i % 3) + i) + 1) * .5;
    g.globalAlpha = alpha * (dungeon ? .64 : .37);
    rect(x, y, 3 + i % 11, 1, i % 7 ? '#41496d' : '#5a5575');
  }
  g.globalAlpha = 1;
  if (dungeon) g.drawImage(crypt, view.x - 390, view.y - 24);
  else {
    g.drawImage(reefs, view.x - 320, view.y - 25);
    g.drawImage(land, view.x - 450, view.y - 25);
  }
}
