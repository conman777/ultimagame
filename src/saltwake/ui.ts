import { rng } from '../random';
import { bake, g, label, line, oval, poly, rect } from './draw';
import { gearSlots, items, maxHits, maxMana, type Gear, type Item, type Pack, type Slot } from './items';
import { paperdollSprite } from './sprites';
import { clamp, height, width, type Point } from './world';

export interface Box extends Point { w: number; h: number }
export const paper = { x: 306, y: 33, w: 157, h: 205 };
export const pack = { x: 20, y: 50, w: 165, h: 163 };
export const book = { x: 108, y: 28, w: 264, h: 244 };
export const bagLatch = { x: paper.x + 93, y: paper.y + 157, w: 50, h: 19 };
export const pocket = { x: pack.x + 16, y: pack.y + 55, w: 133, h: 81 };
export const closeBox = (b: Box, touch = false) => touch
  ? { x: b.x + b.w - 29, y: b.y + 4, w: 23, h: 21 }
  : { x: b.x + b.w - 20, y: b.y + 7, w: 13, h: 13 };
export const within = (p: Point, b: Box) => p.x >= b.x && p.x < b.x + b.w && p.y >= b.y && p.y < b.y + b.h;
export const itemBox = ({ x, y }: Pack) => ({ x: pocket.x + x - 10, y: pocket.y + y - 9, w: 21, h: 20 });
export const slotBox = (i: number) => ({ x: paper.x + 13 + i * 20, y: paper.y + 156, w: 18, h: 21 });

function bevel({ x, y, w, h }: Box, fill: string, light: string, dark: string) {
  rect(x, y, w, h, fill);
  rect(x, y, w - 1, 1, light);
  rect(x, y, 1, h - 1, light);
  rect(x + w - 1, y + 1, 1, h - 1, dark);
  rect(x + 1, y + h - 1, w - 1, 1, dark);
}

export function button(b: Box, text: string, mouse: Point, enabled = true, size = 9) {
  const hot = enabled && within(mouse, b);
  bevel(b, hot ? '#585c54' : '#303839', hot ? '#a69f82' : '#697775', '#20242d');
  label(text, b.x + b.w / 2, b.y + (b.h - (size >= 14 ? 14 : 7)) / 2,
    enabled ? (hot ? '#ffe2a0' : '#e5d3a7') : '#87867d', size, 'center');
}

const frames = new Map<string, HTMLCanvasElement>();
export function frame(b: Box, title: string, mouse: Point, touch = false, titleSize = 12) {
  const { x, y, w, h } = b, key = w + '/' + h;
  let plate = frames.get(key);
  if (!plate) {
    plate = bake(w, h, () => {
      bevel({ x: 0, y: 0, w, h }, '#8c9496', '#e0ded0', '#43474d');
      bevel({ x: 3, y: 3, w: w - 6, h: h - 6 }, '#777f83', '#aeb4b2', '#505861');
      const random = rng(w * h);
      for (let i = 0; i < w * 4; i++) {
        const xx = 4 + random() * (w - 8), yy = 4 + random() * (h - 8);
        rect(xx, yy, 1 + random() * 2, 1, ['#686e73', '#999b98', '#b1ae9e'][i % 3]);
      }
      bevel({ x: 8, y: 25, w: w - 16, h: h - 34 }, '#323b40', '#474c56', '#c6c7b8');
      bevel({ x: 10, y: 27, w: w - 20, h: h - 38 }, '#30373c', '#636d70', '#252931');
      for (let i = 14; i < w - 12; i += 9) {
        line('#525a63', i, h - 7, i + 3, h - 4);
        rect(i + 2, h - 6, 2, 1, '#b5b4a2');
      }
      for (const xx of [6, w - 7]) for (const yy of [6, h - 7]) {
        oval(xx, yy, 3, 3, '#4b4c51');
        oval(xx, yy - 1, 2, 2, '#afaf9f');
        rect(xx - 1, yy - 2, 2, 1, '#e6ddbf');
      }
    });
    frames.set(key, plate);
  }
  rect(x + 3, y + 4, w, h, '#18202a');
  g.drawImage(plate, x, y);
  label(title, x + w / 2, y + (titleSize >= 14 ? 6 : 10), '#f3dfaf', titleSize, 'center');
  button(closeBox(b, touch), '×', mouse, true, touch ? 14 : 9);
}

export function icon(item: Item, x: number, y: number) {
  const slot = items[item].slot;
  if (slot === 'weapon') {
    line('#393844', x - 5, y + 6, x + 7, y - 7, 3);
    line(item.startsWith('Runed') ? '#78b9cd' : '#8a9ca7', x - 4, y + 3, x + 7, y - 7, 2);
    line('#e4e0ca', x - 3, y + 2, x + 7, y - 8);
    line('#cf9d57', x - 6, y, x - 1, y + 5, 2);
    rect(x - 6, y + 6, 2, 2, '#b38c5b');
    return;
  }
  if (slot === 'shield') {
    const end = item === 'Kite Shield' ? 9 : 6;
    poly('#bca174', [x - 6, y - 5, x, y - 8, x + 6, y - 5, x + 5, y + 3, x, y + end, x - 5, y + 3]);
    poly(item === 'Kite Shield' ? '#50648c' : '#39636b',
      [x - 4, y - 4, x, y - 6, x + 4, y - 4, x + 3, y + 2, x, y + end - 2, x - 3, y + 2]);
    rect(x - 1, y - 2, 3, 4, '#c4be9f');
    return;
  }
  if (slot === 'armor') {
    poly(item === 'Obsidian Plate' ? '#655a7b' : '#849695',
      [x - 8, y - 4, x - 4, y - 7, x, y - 5, x + 4, y - 7, x + 8, y - 4,
        x + 5, y, x + 4, y + 6, x - 4, y + 6, x - 5, y]);
    for (let i = -3; i < 5; i += 2) line('#454653', x - 4, y + i, x + 4, y + i);
    line('#b7b5af', x - 5, y - 4, x - 3, y + 4);
    return;
  }
  switch (item) {
    case 'Healing Tonic':
    case 'Mana Phial':
      poly('#668477', [x - 2, y - 6, x + 2, y - 6, x + 2, y - 2, x + 5, y + 2, x + 4, y + 6,
        x - 4, y + 6, x - 5, y + 3, x - 2, y - 2]);
      poly(item === 'Mana Phial' ? '#5369b8' : '#ae504a', [x - 4, y + 1, x + 3, y + 1, x + 4, y + 4, x + 2, y + 5, x - 3, y + 5]);
      rect(x - 2, y - 7, 4, 2, '#d0ab76');
      rect(x - 3, y, 1, 3, item === 'Mana Phial' ? '#9fdef2' : '#f4c18a');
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
    case 'Brass Key':
    case 'Sanctuary Key': {
      const key = item === 'Brass Key' ? '#d2ae6c' : '#a9c5bf';
      oval(x - 4, y - 2, 4, 3, key);
      oval(x - 4, y - 2, 2, 1.2, '#352e2a');
      line(key, x - 1, y - 2, x + 6, y + 3, 2);
      rect(x + 2, y + 2, 2, 3, key);
      break;
    }
    case 'Bone Charm':
      oval(x, y - 1, 5, 5, '#b4ae92');
      rect(x - 3, y + 2, 7, 4, '#8c8b76');
      rect(x - 3, y - 1, 2, 2, '#494043');
      rect(x + 2, y - 1, 2, 2, '#494043');
      break;
    case 'Torch':
      line('#a77853', x - 5, y + 6, x + 2, y - 1, 2);
      poly('#b8694b', [x, y, x + 1, y - 5, x + 6, y - 9, x + 5, y - 5, x + 7, y - 2, x + 4, y + 1]);
      rect(x + 3, y - 4, 2, 3, '#ffd281');
      break;
    case 'Sunken Bell Clapper':
      oval(x - 4, y - 5, 3, 2.5, '#87a794');
      oval(x - 4, y - 5, 1, 1, '#34363e');
      line('#b9a16d', x - 2, y - 4, x + 3, y + 3, 2);
      oval(x + 4, y + 5, 4, 3, '#88734f');
      rect(x + 3, y + 3, 3, 1, '#cdb781');
      break;
    case 'Tidebell':
      poly('#71a39b', [x - 6, y + 4, x - 4, y + 1, x - 4, y - 4, x, y - 7, x + 4, y - 4,
        x + 4, y + 1, x + 6, y + 4]);
      line('#dbce88', x - 6, y + 4, x + 6, y + 4);
      rect(x, y + 5, 2, 2, '#dbce88');
      break;
  }
}

function portrait(x: number, y: number, gear: Gear) {
  const plate = gear.armor === 'Obsidian Plate', steel = plate ? '#6a627d' : '#889da6';
  const sheen = plate ? '#a99eb8' : '#d3dbd3';
  const shape = (color: string, points: number[]) => poly(color, points.map((p, i) => p + (i % 2 ? y : x)));
  oval(x, y, 23, 5, '#242831');
  shape('#392836', [-14,-65,13,-65,18,-46,20,-12,7,-8,-16,-10,-21,-17]);
  shape('#78383c', [-15,-62,-8,-56,-10,-20,-17,-12,-20,-16]);
  shape('#a94b44', [5,-51,13,-60,17,-22,14,-13,6,-16]);
  for (const side of [-1, 1]) {
    const sx = x + side * 6;
    poly('#252a34', [sx-5,y-34,sx+5,y-34,sx+6,y-19,sx+4,y-4,sx+8,y,sx-6,y,sx-6,y-16]);
    poly(steel, [sx-4,y-33,sx+3,y-33,sx+4,y-21,sx+2,y-5,sx-4,y-4,sx-4,y-16]);
    line(sheen, sx-3,y-27,sx-2,y-11,2);
    line('#47555e', sx-4,y-18,sx+4,y-20);
    rect(sx-3,y-2,8,1,'#768083');
  }
  shape('#282c38', [-13,-64,8,-68,16,-62,12,-49,10,-35,-9,-32,-13,-48]);
  shape(steel, [-11,-63,6,-65,13,-60,10,-49,6,-39,-7,-38,-10,-47]);
  shape(plate ? '#44394f' : '#526572', [2,-64,13,-60,10,-49,6,-39,-1,-39,5,-49]);
  line(sheen,x-9,y-62,x-7,y-48,2);
  line(sheen,x-8,y-61,x+3,y-63);
  for (let i=0;i<4;i++) {
    line('#33323e',x-8,y-48+i*2,x+8-i,y-50+i*2);
    rect(x-6,y-47+i*2,4,1,sheen);
  }
  shape('#a3443b', [-9,-39,9,-43,10,-23,1,-22,-2,-28,-8,-22]);
  line('#db7757',x-6,y-38,x-6,y-26,2);
  line('#593a36',x-9,y-37,x+9,y-40,3);
  rect(x-1,y-39,4,4,'#b9945e');
  rect(x,y-38,2,2,'#4a362f');
  for (const side of [-1,1]) {
    const sx = x + side * 13;
    poly('#553d32', [sx-6,y-62,sx-3,y-66,sx+4,y-67,sx+8,y-60,sx+6,y-55,sx-4,y-53]);
    poly('#b38b52', [sx-5,y-61,sx-3,y-65,sx+4,y-65,sx+6,y-60,sx+4,y-56,sx-4,y-55]);
    line('#f4d58d',sx-3,y-63,sx+3,y-64,2);
    line('#725638',sx-4,y-58,sx+5,y-60);
    line(steel,sx,y-54,sx+side*4,y-42,4);
    line(sheen,sx-1,y-53,sx+side*4-1,y-45);
    rect(sx+side*4,y-43,3,5,'#a68261');
  }
  shape('#323b47', [-8,-69,-8,-76,-4,-81,2,-84,7,-80,8,-70,4,-64,-4,-64]);
  shape(steel, [-7,-71,-6,-76,-3,-80,2,-82,6,-78,6,-72,3,-70]);
  line(sheen,x-4,y-78,x-5,y-73,2);
  line('#c2a788',x-4,y-68,x+4,y-69,2);
  line('#262532',x-6,y-72,x+6,y-73,2);
  rect(x+1,y-72,3,1,'#eee0aa');
  line('#667783',x-3,y-66,x+4,y-67);
  if (gear.weapon) {
    const color = gear.weapon === 'Runed Blade' ? '#90ccd6' : '#acbdc2';
    shape('#30333e', [-20,-42,-30,-71,-28,-77,-24,-74,-15,-44]);
    shape(color, [-19,-44,-29,-72,-28,-75,-25,-73,-16,-45]);
    line('#e4e5d6',x-28,y-73,x-18,y-45);
    line('#c29a5b',x-22,y-43,x-14,y-46,2);
  }
  if (gear.shield) {
    const kite = gear.shield === 'Kite Shield';
    const end = kite ? -22 : -29;
    shape('#403a39', [9,-50,19,-56,28,-52,29,-40,24,-34,17,end,11,-34]);
    shape('#ad9062', [11,-49,19,-54,27,-50,27,-40,23,-35,17,end-2,12,-35]);
    shape(kite ? '#50668d' : '#3a6571', [13,-48,19,-51,25,-48,25,-41,21,-36,17,end-5,14,-36]);
    line('#85a6ad',x+15,y-45,x+20,y-49);
    oval(x+19,y-42,kite?2:3,kite?5:3,'#cfbd89');
    rect(x+18,y-44,2,1,'#f5d9a0');
  }
  if (gear.light) icon('Torch', x + 20, y - 11);
}

function crystal(x: number, y: number, w: number, hits: number, mana: number) {
  bevel({ x, y, w, h: 12 }, '#252832', '#4c525c', '#a0a195');
  const half = (w - 10) / 2;
  for (const [xx, value, color, bright] of [
    [x + 2, mana / maxMana, '#376ba0', '#78b5d3'], [x + half + 8, hits / maxHits, '#9b4450', '#e27f73'],
  ] as const) {
    const run = Math.floor(half * clamp(value, 0, 1));
    rect(xx, y + 2, half, 7, '#30313d');
    rect(xx, y + 3, run, 5, color);
    rect(xx, y + 3, run, 1, bright);
    if (run >= 2) rect(xx + run - 2, y + 4, 1, 3, bright);
  }
  poly('#cbb072', [x+w/2,y+1,x+w/2+4,y+5,x+w/2,y+10,x+w/2-4,y+5]);
  rect(x+w/2-1,y+4,2,2,'#f5d693');
}

export function equipment(gear: Gear, hits: number, mana: number, xp: number, armor: number, weight: number, mouse: Point, touch: boolean) {
  const { x, y, w } = paper;
  frame(paper, 'WARDEN', mouse, touch);
  bevel({ x: x + 13, y: y + 32, w: 68, h: 120 }, '#3f4b53', '#212932', '#6c7775');
  for (let r = 35; r < 149; r += 5) line('#455059', x + 15, y + r, x + 78, y + r);
  if (!paperdollSprite(x + 14, y + 33, 66, 118)) portrait(x + 47, y + 142, gear);
  const names = ['STR', 'INT', 'DEX', 'ARMR', 'HITS', 'MANA', 'WGHT'];
  const values = [16 + Math.floor(xp / 40), 12, 14, armor, Math.ceil(hits), Math.floor(mana), weight.toFixed(1)];
  for (let i = 0; i < names.length; i++) {
    const yy = y + 38 + i * 15;
    label(names[i], x + 88, yy, '#d8d3bb');
    label(String(values[i]), x + 143, yy, '#a9de9b', 9, 'right');
    rect(x + 88, yy + 10, 55, 1, '#414a4d');
  }
  for (const [i, slot] of gearSlots.entries()) {
    const b = slotBox(i), item = gear[slot];
    bevel(b, within(mouse, b) ? '#4a5152' : '#282b34', '#1f242d', '#636d6c');
    if (item) icon(item, b.x + 9, b.y + 10);
  }
  button(bagLatch, 'Pack (I)', mouse);
  crystal(x + 14, y + 181, w - 28, hits, mana);
}

const leather = bake(pack.w, pack.h, () => {
  const { w, h } = pack;
  poly('#171924', [0,28,8,9,30,3,133,3,w-4,15,w,32,w-2,143,147,161,18,h,2,149]);
  poly('#55332e', [1,29,10,11,32,3,132,4,w-7,17,w-3,33,w-6,141,145,157,19,158,5,145]);
  poly('#855038', [4,30,13,12,30,5,131,7,155,19,160,38,153,139,141,151,22,153,10,141]);
  const random = rng(43512);
  for (let i = 0; i < 510; i++) {
    const xx = 11 + random() * (w - 22), yy = 16 + random() * 132;
    rect(xx, yy, 1 + Number(i % 7 === 0), 1, ['#a36544', '#693f34', '#956046'][i % 3]);
  }
  poly('#a26e46', [9,21,27,7,132,8,155,21,148,39,129,51,39,52,16,42]);
  for (let i = 0; i < 7; i++) {
    line(i % 2 ? '#b58353' : '#9b633f', 18 + i, 23 + i * 3, 146 - i, 25 + i * 3);
  }
  poly('#281f22', [12,53,24,47,139,48,153,56,149,126,139,136,25,136,16,127]);
  poly('#352629', [16,55,27,53,139,53,149,58,144,125,135,133,28,133,20,125]);
  for (let i = 0; i < 180; i++) {
    rect(21 + random() * 122, 58 + random() * 72, 1 + Number(i % 9 === 0), 1, i % 2 ? '#3b2b2c' : '#422e2d');
  }
  for (const sx of [23, 132]) {
    poly('#492a32', [sx-2,13,sx+7,13,sx+10,30,sx+8,60,sx,60,sx+1,31]);
    line('#a25951', sx+1,15,sx+4,53,2);
    line('#7f443e', sx+5,16,sx+7,59,2);
    bevel({ x:sx-2,y:35,w:13,h:10 }, '#9e784d', '#e4c384', '#57392f');
    rect(sx+1,37,7,5,'#482831');
    rect(sx+3,40,5,1,'#cfaa6c');
  }
  for (let i = 20; i < 146; i += 4) {
    rect(i, 139 + Math.round(Math.sin(i / 42) * 3), 2, 1, '#c49362');
    rect(i, 46 + Math.round(Math.sin(i / 40) * 3), 2, 1, '#d39e6a');
  }
});

export function inventory(entries: Pack[], gear: Gear, mouse: Point, dragged: Pack | undefined, touch: boolean) {
  const { x, y, w } = pack;
  g.drawImage(leather, x, y);
  label('LEATHER PACK', x + w / 2, y + 22, '#f2d7a0', 11, 'center');
  button(closeBox(pack, touch), '×', mouse, true, touch ? 14 : 9);
  for (const entry of entries) {
    if (entry === dragged) continue;
    const xx = pocket.x + entry.x, yy = pocket.y + entry.y;
    if (within(mouse, itemBox(entry))) oval(xx, yy + 2, 11, 8, '#5d3c38');
    icon(entry.item, xx, yy);
    if (entry.count > 1) label(String(entry.count), xx + 10, yy + 5, '#eacb90', 9, 'right');
  }
  const hovered = dragged ?? entries.slice().reverse().find(entry => within(mouse, itemBox(entry)));
  const text = hovered ? hovered.item + (Object.values(gear).includes(hovered.item) ? ' (Worn)' : '') :
    touch ? 'Tap to use / drag to move' : 'Click to use / drag to move';
  label(text, x + w / 2, y + 146, '#f5d4a0', 10, 'center');
  if (dragged) icon(dragged.item, mouse.x, mouse.y);
}

export function slotHint(gear: Gear, mouse: Point): Slot | undefined {
  const slot = gearSlots.find((_, i) => within(mouse, slotBox(i)));
  if (slot) label(gear[slot] ?? slot, paper.x + paper.w / 2, paper.y + 150, '#f7da99', 10, 'center');
  return slot;
}

export function vitals(hp: number, mana: number) {
  crystal(width - 86, height - 19, 76, hp, mana);
}

export function cursor(mouse: Point, from: Point, combat: boolean) {
  const angle = Math.atan2(mouse.y - from.y, mouse.x - from.x);
  const theta = Math.round(angle / (Math.PI / 4)) * Math.PI / 4;
  const c = Math.cos(theta), s = Math.sin(theta);
  const at = (x: number, y: number) => [mouse.x + x * c - y * s, mouse.y + x * s + y * c];
  poly('#252432', [...at(5, 0), ...at(-2, -4), ...at(-2, -2), ...at(-6, -2), ...at(-6, 2), ...at(-2, 2), ...at(-2, 4)]);
  poly(combat ? '#e18070' : '#b1d4d4', [...at(4, 0), ...at(-1, -2.5), ...at(-1, -1),
    ...at(-5, -1), ...at(-5, 1), ...at(-1, 1), ...at(-1, 2.5)]);
}

export interface Light extends Point { radius: number; strength: number }
const mask = document.createElement('canvas');
mask.width = width;
mask.height = height;
const context = mask.getContext('2d')!;
const pixels = context.createImageData(width, height);
const glow = new Float32Array(width * height);
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const falloff = Float32Array.from({ length: 257 }, (_, i) => (1 - Math.sqrt(i / 256)) ** 1.1);

export function lighting(dark: number, lights: Light[], view: Point) {
  glow.fill(0);
  for (const { x, y, radius, strength } of lights) {
    const r2 = radius * radius, yr = radius * .8;
    for (let yy = Math.max(0, Math.ceil(y - yr)); yy < Math.min(height, y + yr); yy++) {
      const dy = ((yy - y) / .8) ** 2;
      for (let xx = Math.max(0, Math.ceil(x - radius)); xx < Math.min(width, x + radius); xx++) {
        const index = ((xx - x) ** 2 + dy) / r2 * 256;
        if (index >= 256) continue;
        glow[yy * width + xx] += falloff[index | 0] * strength;
      }
    }
  }
  for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i++) {
    const heat = Math.min(1, glow[i]), threshold = bayer[((y - view.y) & 3) * 4 + ((x - view.x) & 3)] / 16;
    const shadow = Math.floor(dark * Math.max(0, 1 - heat * 1.45) * 16 + threshold) / 16;
    const warm = Math.floor(heat * (1.25 + dark * 5) + threshold) / 16;
    const a = shadow + warm * (1 - shadow), ratio = a ? warm * (1 - shadow) / a : 0;
    const p = i * 4;
    pixels.data[p] = 10 + ratio * 229;
    pixels.data[p + 1] = 12 + ratio * 120;
    pixels.data[p + 2] = 31 + ratio * 23;
    pixels.data[p + 3] = a * 255;
  }
  context.putImageData(pixels, 0, 0);
  g.drawImage(mask, 0, 0);
}
