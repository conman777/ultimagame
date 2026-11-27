import { rng } from '../random';
import { g, label, line, oval, poly, rect } from './draw';
import { person, type Actor } from './people';
import { clamp, height, width, type Point } from './world';

export type Item = 'Tonic' | 'Bread' | 'Crowns' | 'Brass key' | 'Bone charm' | 'Torch' | 'Tidebell';
export interface Pack { item: Item; count: number }
export const paper = { x: 338, y: 35, w: 130, h: 154 };
export const pack = { x: 12, y: 52, w: 153, h: 132 };
export const bagLatch = { x: paper.x + 10, y: paper.y + 113, w: 38, h: 24 };
export const slots = Array.from({ length: 8 }, (_, i) => ({ x: pack.x + 14 + i % 4 * 32, y: pack.y + 42 + Math.floor(i / 4) * 28, w: 27, h: 24 }));
export const within = (p: Point, b: { x: number; y: number; w: number; h: number }) =>
  p.x >= b.x && p.x < b.x + b.w && p.y >= b.y && p.y < b.y + b.h;

function bevel(x: number, y: number, w: number, h: number, fill: string, light: string, dark: string) {
  rect(x + 2, y + 3, w + 1, h, '#15171c');
  rect(x, y, w, h, fill);
  line(light, x, y, x + w - 1, y);
  line(light, x, y, x, y + h - 1);
  line(dark, x + w - 1, y + 1, x + w - 1, y + h - 1);
  line(dark, x + 1, y + h - 1, x + w - 1, y + h - 1);
}

export function icon(item: Item, x: number, y: number) {
  switch (item) {
    case 'Tonic':
      poly('#3f8172', [x - 2, y - 5, x + 2, y - 5, x + 2, y - 2, x + 5, y + 2, x + 4, y + 6,
        x - 4, y + 6, x - 5, y + 3, x - 2, y - 2]);
      poly('#bc7255', [x - 4, y + 1, x + 3, y + 1, x + 4, y + 4, x + 2, y + 5, x - 3, y + 5]);
      rect(x - 2, y - 7, 4, 2, '#d0ab76');
      rect(x - 3, y, 1, 3, '#e7c987');
      break;
    case 'Bread':
      oval(x, y + 1, 8, 4, '#7d5137');
      oval(x - 1, y, 7, 3.5, '#b58248');
      for (let i = -4; i <= 4; i += 4) line('#dbb372', x + i - 1, y - 2, x + i + 1, y);
      break;
    case 'Crowns':
      for (const [dx, dy] of [[-4, 2], [4, 2], [-1, -2], [2, 4]]) {
        oval(x + dx, y + dy, 4, 2, '#917343');
        oval(x + dx, y + dy - 1, 4, 1.2, '#d4af61');
      }
      break;
    case 'Brass key':
      oval(x - 4, y - 2, 4, 3, '#c4985e');
      oval(x - 4, y - 2, 2, 1.2, '#352e2a');
      line('#d9b976', x - 1, y - 2, x + 6, y + 3, 2);
      rect(x + 2, y + 2, 2, 3, '#b28753');
      break;
    case 'Bone charm':
      oval(x, y - 1, 5, 5, '#b4ae92');
      rect(x - 3, y + 2, 7, 4, '#8c8b76');
      rect(x - 3, y - 1, 2, 2, '#494043');
      rect(x + 2, y - 1, 2, 2, '#494043');
      rect(x, y + 3, 1, 2, '#5f534a');
      break;
    case 'Torch':
      line('#a77853', x - 5, y + 6, x + 2, y - 1, 2);
      poly('#b8694b', [x, y, x + 1, y - 5, x + 6, y - 9, x + 5, y - 5, x + 7, y - 2, x + 4, y + 1]);
      rect(x + 3, y - 4, 2, 3, '#ffd281');
      break;
    case 'Tidebell':
      poly('#71a39b', [x - 6, y + 4, x - 4, y + 1, x - 4, y - 4, x, y - 7, x + 4, y - 4,
        x + 4, y + 1, x + 6, y + 4]);
      line('#dbce88', x - 6, y + 4, x + 6, y + 4);
      rect(x, y + 5, 2, 2, '#dbce88');
      break;
  }
}

export function equipment(hero: Actor, mana: number, xp: number, weight: number, mouse: Point) {
  const { x, y, w, h } = paper;
  bevel(x, y, w, h, '#465653', '#99a99a', '#253634');
  bevel(x + 5, y + 5, w - 10, h - 10, '#313e40', '#718982', '#71928b');
  for (const dx of [3, w - 10]) for (const dy of [3, h - 10]) {
    poly('#826a4c', [x + dx, y + dy + 7, x + dx, y + dy, x + dx + 7, y + dy]);
    rect(x + dx + 1, y + dy + 1, 2, 2, '#c3a474');
  }
  label('WARDEN', x + w / 2, y + 10, '#d8b985', 14, 'center');
  line('#667f79', x + 12, y + 27, x + w - 13, y + 27);
  oval(x + 36, y + 75, 22, 32, '#29383a');
  person(x + 35, y + 92, { ...hero, direction: 1, swing: 0, gait: 0, hp: 1 }, true, 0, false);
  const names = ['STR', 'INT', 'DEX', 'ARMR', 'HITS', 'MANA', 'WGHT'];
  const values = [16 + Math.floor(xp / 30), 12, 14, 8, hero.hp, mana, weight];
  for (let i = 0; i < names.length; i++) {
    label(names[i], x + 62, y + 34 + i * 10, '#b6ae8f', 8);
    label(String(values[i]), x + 112, y + 34 + i * 10, '#a9c698', 9, 'right');
  }
  const hp = clamp(hero.hp / 60, 0, 1), mp = mana / 30;
  for (const [i, ratio, color] of [[0, hp, '#b75858'], [1, mp, '#6297bf']] as const) {
    rect(x + 58, y + 116 + 9 * i, 57, 6, '#202a2b');
    rect(x + 59, y + 117 + 9 * i, Math.round(55 * ratio), 4, color);
  }
  bevel(bagLatch.x, bagLatch.y, bagLatch.w, bagLatch.h, within(mouse, bagLatch) ? '#606047' : '#3e4639', '#97916c', '#222e2d');
  label('PACK', bagLatch.x + bagLatch.w / 2, bagLatch.y + 7, '#e1c18a', 9, 'center');
}

export function inventory(items: Pack[], mouse: Point, dragged: number, picked: number) {
  const { x, y, w, h } = pack;
  poly('#222026', [x + 2, y + 12, x + 10, y + 3, x + w - 12, y + 3, x + w + 3, y + 14,
    x + w - 3, y + h - 5, x + w - 17, y + h + 3, x + 13, y + h + 3, x, y + h - 8]);
  poly('#5a4037', [x, y + 12, x + 11, y + 2, x + w - 14, y + 2, x + w, y + 12, x + w - 5, y + h - 6,
    x + w - 17, y + h, x + 13, y + h, x + 3, y + h - 9]);
  const random = rng(89045);
  for (let i = 0; i < 147; i++) {
    const xx = x + 10 + random() * (w - 20), yy = y + 6 + random() * (h - 12);
    rect(xx, yy, 1 + random() * 2, 1, i % 5 ? '#705044' : '#946951');
  }
  poly('#795744', [x + 6, y + 12, x + 13, y + 4, x + w - 15, y + 4, x + w - 7, y + 13,
    x + w - 18, y + 32, x + 17, y + 32]);
  line('#a77d58', x + 13, y + 4, x + w - 15, y + 4);
  for (const sx of [x + 18, x + w - 23]) {
    rect(sx, y + 8, 5, 27, '#79444a');
    line('#aa665a', sx + 1, y + 9, sx + 1, y + 32);
    bevel(sx - 2, y + 23, 9, 6, '#674e3b', '#c09c65', '#4f3e32');
  }
  label('TRAVEL ROLL', x + w / 2, y + 14, '#ead1a5', 12, 'center');
  bevel(x + 8, y + 36, w - 16, 63, '#352c2b', '#372827', '#a77855');
  for (const [i, slot] of slots.entries()) {
    const hovered = within(mouse, slot);
    bevel(slot.x, slot.y, slot.w, slot.h, hovered || picked === i ? '#544139' : '#412f2d', '#79594a', '#29252a');
    if (!items[i] || dragged === i) continue;
    icon(items[i].item, slot.x + 13, slot.y + 11);
    if (items[i].count > 1) label(String(items[i].count), slot.x + 24, slot.y + 15, '#d8bd8d', 8, 'right');
  }
  const selected = items[slots.findIndex(slot => within(mouse, slot))] ?? items[picked];
  label(selected?.item ?? 'Choose an item', x + w / 2, y + 108, '#e5c193', 10, 'center');
  if (dragged >= 0 && items[dragged]) icon(items[dragged].item, mouse.x + 5, mouse.y + 7);
}

export function vitals(hp: number, mana: number) {
  const x = width - 25, y = height - 27;
  poly('#333c3c', [x + 1, y + 2, x + 5, y, x + 16, y, x + 21, y + 5, x + 21, y + 19,
    x + 16, y + 24, x + 5, y + 24, x, y + 19, x, y + 6]);
  line('#99a897', x + 5, y, x + 16, y);
  line('#958665', x + 5, y + 23, x + 16, y + 23);
  for (const [i, n, color, bright] of [[0, hp / 60, '#a24a4d', '#e38674'], [1, mana / 30, '#4179aa', '#8fc3d5']] as const) {
    const xx = x + 4 + 8 * i, h = Math.round(clamp(n, 0, 1) * 16);
    rect(xx, y + 4, 5, 16, '#22272d');
    if (h) {
      rect(xx, y + 20 - h, 5, h, color);
      line(bright, xx + 1, y + 20 - h, xx + 1, y + 19);
    }
  }
}

export function cursor(mouse: Point, from: Point, combat: boolean) {
  const angle = Math.atan2(mouse.y - from.y, mouse.x - from.x);
  const theta = Math.round(angle / (Math.PI / 4)) * Math.PI / 4;
  const c = Math.cos(theta), s = Math.sin(theta);
  const at = (x: number, y: number) => [mouse.x + x * c - y * s, mouse.y + x * s + y * c];
  poly('#252432', [...at(5, 0), ...at(-2, -4), ...at(-2, -2), ...at(-6, -2), ...at(-6, 2), ...at(-2, 2), ...at(-2, 4)]);
  poly(combat ? '#e18070' : '#9bc4d1', [...at(4, 0), ...at(-1, -2.5), ...at(-1, -1),
    ...at(-5, -1), ...at(-5, 1), ...at(-1, 1), ...at(-1, 2.5)]);
}

export function lighting(night: number, lights: { x: number; y: number; radius: number; strength: number }[]) {
  mask.clearRect(0, 0, width, height);
  mask.fillStyle = `rgba(12,17,42,${night})`;
  mask.fillRect(0, 0, width, height);
  mask.globalCompositeOperation = 'destination-out';
  for (const { x, y, radius, strength } of lights) {
    const gradient = mask.createRadialGradient(x, y, 2, x, y, radius);
    gradient.addColorStop(0, `rgba(0,0,0,${strength})`);
    gradient.addColorStop(.42, `rgba(0,0,0,${strength * .72})`);
    gradient.addColorStop(1, 'transparent');
    mask.fillStyle = gradient;
    mask.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  mask.globalCompositeOperation = 'source-over';
  g.drawImage(lightingMask, 0, 0);
  g.globalCompositeOperation = 'screen';
  for (const { x, y, radius, strength } of lights) {
    const gradient = g.createRadialGradient(x, y, 1, x, y, radius * .76);
    gradient.addColorStop(0, `rgba(219,98,38,${strength * (.19 + night * .35)})`);
    gradient.addColorStop(.45, `rgba(199,77,32,${strength * (.08 + night * .16)})`);
    gradient.addColorStop(1, 'transparent');
    g.fillStyle = gradient;
    g.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  g.globalCompositeOperation = 'source-over';
}
const lightingMask = document.createElement('canvas');
lightingMask.width = width;
lightingMask.height = height;
const mask = lightingMask.getContext('2d')!;
