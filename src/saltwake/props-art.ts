import { rng } from '../random';
import { bake, g, line, oval, poly, rect } from './draw';
import { propSprite } from './sprites';
import { shade } from './terrain-art';
import { project, type Prop, type View } from './world';

function wood(x: number, y: number, r: () => number, leafy: boolean) {
  oval(x + 3, y, leafy ? 18 : 13, 5, '#292821');
  const bark = [72, 62, 47];
  const branches = [[0, 0, -3, -15, 0, -32, -4, -48], [-2, -17, -12, -25, -18, -37, -24, -39],
    [-3, -24, 8, -33, 14, -42, 21, -45], [-1, -30, -6, -40, -8, -52, -5, -59],
    [5, -32, 10, -40, 10, -53, 15, -59], [-11, -25, -17, -29, -24, -30, -28, -35]];
  for (const [i, b] of branches.entries()) {
    const w = i === 0 ? 6 : i < 3 ? 4 : 2;
    poly(shade(bark, -17), [x + b[0] - w, y + b[1], x + b[2] - w, y + b[3], x + b[4] - 2, y + b[5],
      x + b[6], y + b[7], x + b[4] + 2, y + b[5], x + b[2] + w, y + b[3], x + b[0] + w, y + b[1]]);
    for (let q = 0; q < 3; q++) {
      line(shade(bark, 18 - q * 9), x + b[q * 2] - 1, y + b[q * 2 + 1], x + b[q * 2 + 2], y + b[q * 2 + 3]);
      if (q < 2) line('#786b51', x + b[q * 2 + 2], y + b[q * 2 + 3], x + b[q * 2 + 2] + (r() - .5) * 14, y + b[q * 2 + 3] - 9);
    }
  }
  for (let i = 0; i < 7; i++) {
    const d = (r() - .5) * 27, v = r() * 6;
    poly(shade(bark, r() * 30 - 13), [x - 3, y - 7, x + 4, y - 4, x + d * .55, y + v * .64, x + d, y + v]);
  }
  if (!leafy) return;
  const leaves = [[-25, -42, 15, 9], [-15, -49, 13, 8], [6, -54, 14, 11], [21, -47, 12, 9], [-4, -41, 18, 8], [13, -38, 15, 9], [-22, -33, 10, 6]];
  for (const [dx, dy, w, h] of leaves) {
    for (let i = 0; i < 105; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r());
      const rx = Math.cos(a) * d * w, ry = Math.sin(a) * d * h;
      const glint = r() * 29 - ry * 2;
      rect(x + dx + rx, y + dy + ry, 1 + Math.floor(r() * 4), 1 + Number(r() > .44), shade([45, 53, 32], glint));
    }
    for (let i = 0; i < 5; i++) {
      const xx = x + dx + (r() - .5) * w * 1.7, yy = y + dy + h * .6;
      line('#4f5634', xx, yy, xx + (r() - .5) * 4, yy + 2 + r() * 7);
    }
  }
}

function stoneBox(x: number, y: number, w: number, h: number, base: number[] = [91, 95, 90]) {
  poly(shade(base, -12), [x - w, y - h, x, y + w * .5 - h, x, y + w * .5, x - w, y]);
  poly(shade(base, -30), [x, y + w * .5 - h, x + w, y - h, x + w, y, x, y + w * .5]);
  poly(shade(base, 12), [x - w, y - h, x, y - w * .5 - h, x + w, y - h, x, y + w * .5 - h]);
  line(shade(base, 27), x - w, y - h, x, y - w * .5 - h);
  line(shade(base, 1), x - w + 1, y - h + 1, x, y + w * .5 - h);
}

function column(x: number, y: number, h: number, r: () => number) {
  oval(x + 7, y, 13, 5, '#333736');
  stoneBox(x, y, 10, 4);
  stoneBox(x, y - 4, 8, 4);
  stoneBox(x, y - 8, 5, h - 8);
  for (let i = 0; i < 4; i++) {
    const xx = x - 4 + i * 2;
    line(i < 2 ? '#a0a092' : '#464d49', xx, y - 9, xx, y - h + 2);
  }
  for (let i = 14; i < h - 2; i += 8) {
    line('#4b514d', x - 5, y - i, x, y - i + 2);
    line('#3c4641', x + 1, y - i + 2, x + 4, y - i);
    rect(x - 4 + r() * 6, y - i + 2, 2, 2, '#69704d');
  }
  stoneBox(x, y - h + 3, 7, 4);
  stoneBox(x, y - h - 2, 9, 3);
  if (h > 32) poly('#777d75', [x - 8, y - h - 5, x - 1, y - h - 11, x + 6, y - h - 10, x + 9, y - h - 5, x + 1, y - h - 2]);
}

function wall(x: number, y: number, sign: number, r: () => number, cut: boolean) {
  const w = 11, h = 35;
  const lift = (v: number) => v * .5 * sign;
  function quad(c: string, left: number, top: number, right: number, bottom: number) {
    poly(c, [x + left, y + lift(left) - top, x + right, y + lift(right) - top,
      x + right, y + lift(right) - bottom, x + left, y + lift(left) - bottom]);
  }
  quad(sign > 0 ? '#424944' : '#555b58', -w * .5 - 1, h, w * .5 + 2, 0);
  for (let by = 1; by < h; by += 5) {
    for (let bx = -w * .5; bx < w * .5; bx += 3.7) {
      const right = Math.min(w * .5 + 1, bx + 3.4);
      const c = [76, 85, 82], light = (r() - .5) * 28 + sign * -7;
      quad(shade(c, light), bx, by + 4, right, by);
      quad(shade(c, light + 14), bx, by + 4, right, by + 3.2);
    }
  }
  if (r() > .43) {
    poly('#252d32', [x - 3, y - 12, x - 3, y - 23, x, y - 29, x + 3, y - 22, x + 3, y - 10]);
    line('#6e8e87', x, y - 23, x, y - 13);
    rect(x - 1, y - 19, 3, 1, '#67857e');
  }
  line(cut ? '#94968a' : '#868880', x - 6, y + lift(-6) - h, x + 7, y + lift(7) - h, 2);
  if (r() > .7) {
    const xx = x + (r() - .5) * 6;
    line('#536849', xx, y - 28, xx + 1, y - 15);
    for (let i = 0; i < 7; i++) rect(xx - 2 + r() * 5, y - 29 + r() * 18, 2, 1, '#687253');
  }
}

function roof(view: View, r: () => number) {
  const tile = (wx: number, wy: number, z: number) => {
    const p = project(wx, wy, z);
    return [view.x + p.x, view.y + p.y];
  };
  const a = tile(13.95, 2.84, 51), b = tile(21.05, 2.84, 51);
  const c = tile(21.05, 9.23, 51), d = tile(13.95, 9.23, 51);
  const left = tile(13.95, 6.03, 73), right = tile(21.05, 6.03, 73);
  poly('#3d4648', [...a, ...b, ...right, ...left]);
  poly('#252e37', [...left, ...right, ...c, ...d]);
  poly('#273337', [...b, ...right, ...c]);
  for (let f = 0; f < 2; f++) {
    for (let j = 0; j < 9; j++) {
      for (let i = 0; i < 25; i++) {
        const wy = 6.03 + (f ? 1 : -1) * j * .35, wx = 14 + i * .277;
        const z = 72 - Math.abs(wy - 6.03) * 6.8;
        const p = tile(wx, wy, z), q = tile(wx + .24, wy, z);
        const s = tile(wx, wy + (f ? .34 : -.34), z - 2.3);
        poly(shade(f ? [47, 61, 64] : [62, 72, 69], (r() - .55) * 25), [...p, ...q, q[0] + s[0] - p[0], q[1] + s[1] - p[1], ...s]);
        if (r() > .31) line(f ? '#526965' : '#687a70', p[0], p[1], q[0], q[1]);
      }
    }
  }
  for (const [p, q] of [[left, right], [a, b], [d, c], [right, c], [left, d]]) line('#828879', p[0], p[1], q[0], q[1], 2);
  for (const p of [left, right]) {
    line('#91a293', p[0], p[1] - 7, p[0], p[1] + 1, 2);
    rect(p[0] - 3, p[1] - 5, 7, 1, '#718577');
  }
}

function fire(x: number, y: number, t: number, r: () => number, small = false) {
  const size = small ? .64 : 1;
  for (let i = 0; i < 9; i++) {
    const h = (4 + r() * 15 + Math.sin(t * (5 + i) + i * 3) * 3) * size;
    const dx = (r() - .5) * 15 * size, sway = Math.sin(t * 8 + i * 5) * 3 * size;
    const c = ['#8f402d', '#cb6738', '#e99144', '#ffd477', '#fff0a8'][Math.min(4, Math.floor(i * .56))];
    poly(c, [x + dx - 3 * size, y, x + dx - size, y - h * .62, x + dx + sway, y - h, x + dx + 2 * size, y - h * .45, x + dx + 4 * size, y]);
  }
  for (let i = 0; i < 12; i++) {
    const age = (t * (9 + i % 4) + i * 8.2) % 30;
    const xx = x + Math.sin(i + age * .18) * (3 + age * .24);
    g.globalAlpha *= 1 - age / 36;
    rect(xx, y - (5 + age) * size, 1, 1, i % 3 ? '#f4ad61' : '#fbd893');
    g.globalAlpha /= 1 - age / 36;
  }
}

function paintProp(o: Prop, view: View, t: number) {
  const p = project(o.x, o.y, o.z), x = view.x + p.x, y = view.y + p.y;
  const r = rng(o.seed);
  switch (o.kind) {
    case 'bollard':
      stoneBox(x, y, 4, 3);
      for (let i = -2; i <= 2; i++) rect(x + i, y - 10, 1, 9, shade([101, 86, 66], -i * 9));
      oval(x, y - 10, 2, 1, '#b5a47d');
      break;
    case 'stall': {
      oval(x + 5, y, 27, 9, '#322d29');
      for (const [dx, dy] of [[-19, 0], [19, 4], [3, -11]]) {
        line('#48372e', x + dx, y + dy, x + dx, y + dy - 35, 3);
        line('#987554', x + dx, y + dy - 2, x + dx, y + dy - 32);
      }
      stoneBox(x, y + 4, 17, 10, [112, 76, 51]);
      for (let i = 0; i < 6; i++) {
        const xx = x - 12 + i * 5, yy = y - 7 + Math.abs(i - 2);
        oval(xx, yy, 2, 2, i % 2 ? '#774d72' : '#49866c');
        rect(xx, yy - 4, 1, 2, '#c9a676');
      }
      for (let i = 0; i < 8; i++) {
        const xx = x - 21 + i * 5, yy = y - 37 + i * .6;
        poly(i % 2 ? '#99503b' : '#b19164', [xx, yy, xx + 21, yy - 12, xx + 26, yy - 11, xx + 5, yy + 1]);
        rect(xx, yy + 1, 5, 4, i % 2 ? '#66333a' : '#806240');
        rect(xx + 1, yy + 5, 3, 1, i % 2 ? '#b26448' : '#c4a670');
      }
      break;
    }
    case 'books':
      stoneBox(x, y, 8, 6);
      for (let i = 0; i < 3; i++) {
        stoneBox(x + i * 3 - 3, y - 7 - i, 3, 2, i % 2 ? [117, 64, 52] : [76, 109, 96]);
        rect(x + i * 3 - 1, y - 6 - i, 2, 1, '#ccb883');
      }
      break;
    case 'oak':
    case 'dead': wood(x, y, r, o.kind === 'oak'); break;
    case 'boulder':
      poly('#333940', [x - 9, y + 1, x - 8, y - 4, x - 3, y - 9, x + 4, y - 8, x + 9, y - 2, x + 8, y + 3, x, y + 5]);
      poly('#676b65', [x - 8, y - 4, x - 3, y - 9, x + 4, y - 8, x + 7, y - 4, x + 2, y, x - 5, y]);
      for (let i = 0; i < 25; i++) rect(x + (r() - .5) * 13, y - r() * 6, 1, 1, shade([89, 93, 77], r() * 19));
      break;
    case 'boat': {
      const by = y + Math.round(Math.sin(t * 1.6));
      oval(x, by + 5, 23, 10, '#24283e');
      line('#46526a', x - 21, by + 8, x + 3, by + 8);
      line('#46526a', x - 7, by + 12, x + 13, by + 12);
      poly('#36232a', [x - 24, by + 7, x - 15, by - 6, x + 20, by - 13, x + 12, by + 2, x - 13, by + 12]);
      poly('#967152', [x - 24, by + 7, x - 14, by - 6, x + 20, by - 13, x + 9, by - 1, x - 13, by + 8]);
      poly('#50392e', [x - 19, by + 5, x - 12, by - 4, x + 15, by - 11, x + 7, by - 2, x - 12, by + 5]);
      for (let i = 0; i < 4; i++) line('#765339', x - 17 + i * 2, by + 5 - i * 2, x + 8 + i * 2, by - 3 - i * 2);
      for (let i = 0; i < 3; i++) line('#aa8558', x - 14 + i * 10, by - 4 - i * 2, x - 11 + i * 10, by + 5 - i * 3, 2);
      line('#ab8962', x - 8, by - 13, x + 9, by + 7);
      line('#a07b54', x + 9, by + 7, x + 13, by + 12, 2);
      const mooring = project(10.55, 18.6);
      line('#857252', x + 17, by - 11, view.x + mooring.x, view.y + mooring.y - 7);
      break;
    }
    case 'box':
      stoneBox(x, y, 7, 8, [116, 80, 53]);
      line('#916c46', x - 6, y - 6, x - 1, y + 1, 2);
      line('#59463a', x + 1, y - 3, x + 6, y - 6);
      break;
    case 'barrel':
      oval(x, y, 5, 2, '#302925');
      for (let i = -5; i <= 5; i++) rect(x + i, y - 10, 1, 9 + Number(i > -4 && i < 4), shade([107, 75, 49], 18 - Math.abs(i + 2) * 6));
      oval(x, y - 11, 5, 2, '#947552');
      for (const by of [y - 8, y - 3]) rect(x - 5, by, 11, 1, '#505153');
      break;
    case 'fungi':
      for (let i = 0; i < 6; i++) {
        const xx = x + (r() - .5) * 12, yy = y + (r() - .5) * 5, h = 2 + r() * 5;
        line('#a69577', xx, yy - h, xx + 1, yy);
        oval(xx, yy - h, 2 + r() * 2, 1.2, i % 2 ? '#b79265' : '#9c684e');
        rect(xx - 1, yy - h - 1, 1, 1, '#d4ad78');
      }
      break;
    case 'column': column(x, y, 26 + Math.floor(r() * 22), r); break;
    case 'fire':
      oval(x, y, 12, 5, '#4c3c32');
      for (let i = 0; i < 9; i++) {
        const a = i * Math.PI * 2 / 9;
        oval(x + Math.cos(a) * 10, y + Math.sin(a) * 4, 2.2, 1.2, shade([106, 87, 65], r() * 35));
      }
      line('#a55c3d', x - 6, y + 1, x + 6, y - 2, 2);
      line('#945634', x - 6, y - 2, x + 6, y + 2, 2);
      fire(x, y, t, r);
      break;
    case 'brazier':
      stoneBox(x, y, 6, 3, [76, 80, 75]);
      line('#67665a', x, y - 4, x, y - 11, 3);
      poly('#544742', [x - 7, y - 16, x + 7, y - 16, x + 3, y - 10, x - 3, y - 10]);
      oval(x, y - 16, 7, 2, '#b07d54');
      fire(x, y - 16, t, r, true);
      break;
    case 'ritual':
      oval(x, y, 21, 11, '#34363a');
      oval(x, y, 17, 8, '#523f36');
      oval(x, y, 15, 7, '#2d2e32');
      for (let i = 0; i < 18; i++) {
        const a = i * Math.PI / 9, xx = x + Math.cos(a) * 17, yy = y + Math.sin(a) * 8;
        line(i % 3 === 0 ? '#d08453' : '#8f583e', xx, yy, x + Math.cos(a + .19) * 14, y + Math.sin(a + .19) * 6);
        if (i % 3 === 0) {
          rect(xx, yy - 4, 2, 4, '#cfbe86');
          rect(xx, yy - 6 + Number(Math.sin(t * 8 + i) > .6), 1, 2, '#f8ba62');
          line('#b36948', x + Math.cos(a) * 10, y + Math.sin(a) * 5, x + Math.cos(a + 2.094) * 10, y + Math.sin(a + 2.094) * 5);
        }
      }
      rect(x - 1, y - 1, 3, 3, '#b07353');
      break;
    case 'wallX':
    case 'wallY': wall(x, y, o.kind === 'wallX' ? 1 : -1, r, !!o.cutaway); break;
    case 'gate':
      column(x - 15, y - 7, 33, r);
      column(x + 15, y + 7, 33, r);
      for (const side of [-1, 1]) {
        poly('#737b72', [x + side * 16, y + side * 8 - 32, x + side * 14, y + side * 7 - 38,
          x, y - 51, x, y - 43, x + side * 10, y + side * 5 - 29, x + side * 12, y + side * 6 - 27]);
        line('#9c9d8b', x + side * 15, y + side * 8 - 36, x, y - 50);
      }
      if (!o.open) {
        poly('#352b29', [x - 11, y - 6, x - 11, y - 29, x, y - 43, x + 10, y - 29, x + 10, y + 5]);
        for (let i = -9; i <= 9; i += 3) {
          line(i % 2 ? '#6f5943' : '#53443b', x + i, y + i / 2 - 1, x + i, y - 41 + Math.abs(i) * 1.3, 2);
        }
        line('#899080', x - 10, y - 19, x + 10, y - 9, 2);
        rect(x + 1, y - 14, 3, 4, '#b39459');
      }
      break;
    case 'roof': roof(view, r); break;
    case 'altar':
      stoneBox(x, y, 10, 3);
      stoneBox(x, y - 3, 6, 9);
      stoneBox(x, y - 12, 10, 3);
      poly('#31625e', [x - 3, y - 13, x + 3, y - 10, x + 3, y - 4, x - 3, y - 7]);
      line('#c8ad70', x - 1, y - 11, x - 1, y - 6);
      for (const c of [-7, 6]) {
        rect(x + c, y - 20, 2, 6, '#d4be8e');
        rect(x + c, y - 22 - Number(Math.sin(t * 8 + c) > .4), 1, 2, '#ffe095');
      }
      break;
    case 'grave':
      stoneBox(x, y, 6, 2, [75, 87, 80]);
      poly('#74847a', [x - 4, y, x - 4, y - 11, x - 2, y - 14, x + 1, y - 15, x + 4, y - 11, x + 4, y - 2]);
      line('#535e58', x, y - 11, x, y - 4);
      line('#535e58', x - 2, y - 9, x + 2, y - 10);
      break;
    case 'chest':
      stoneBox(x, y, 9, 8, o.id === 'sea' || o.id === 'relic' ? [131, 96, 48] : [91, 66, 48]);
      poly(o.open ? '#2b2424' : '#79624c', [x - 8, y - 8, x, y - 13, x + 8, y - 9, x, y - 5]);
      if (o.open) poly('#6c5343', [x - 8, y - 8, x - 9, y - 16, x - 1, y - 20, x, y - 13]);
      line('#aa9670', x - 8, y - 7, x, y - 4);
      rect(x - 5, y - 5, 3, 3, '#bfad78');
      if (o.id === 'sea' || o.id === 'relic') {
        line('#d7b567', x - 7, y - 6, x - 7, y + 1);
        line('#a27a45', x + 5, y - 6, x + 5, y + 1);
        if (!o.open && Math.sin(t * 3) > .65) rect(x - 5, y - 6, 1, 1, '#fff0a5');
      }
      break;
    case 'web':
      for (let i = 0; i < 7; i++) line('#92958a', x - 5, y - 27, x + 4 + i, y - 25 + i * 3);
      for (let i = 0; i < 3; i++) line('#7c837a', x + i * 3, y - 26, x + i * 3, y - 21 + i * 3);
      break;
  }
}

const animated = new Set<Prop['kind']>(['boat', 'chest', 'fire', 'brazier', 'ritual', 'altar', 'gate']);
const scenery = new WeakMap<Prop, HTMLCanvasElement>();

export function drawProp(o: Prop, view: View, time: number) {
  const at = propSprite(o, view, time);
  if (at) {
    if (o.kind === 'brazier') fire(at.x, at.y - 16, time, rng(o.seed), true);
    return;
  }
  if (animated.has(o.kind)) { paintProp(o, view, time); return; }
  const p = project(o.x, o.y, o.z);
  const x = o.kind === 'roof' ? 100 : 54, y = o.kind === 'roof' ? 104 : 78;
  let sprite = scenery.get(o);
  if (!sprite) {
    sprite = bake(x * 2, y + 18, () => paintProp(o, { x: x - p.x, y: y - p.y }, 0));
    scenery.set(o, sprite);
  }
  g.drawImage(sprite, view.x + p.x - x, view.y + p.y - y);
}
