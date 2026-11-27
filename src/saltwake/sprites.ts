import { g, line, oval } from './draw';
import type { Actor } from './people';
import { clamp, project, type Prop, type Point, type View } from './world';

function preload(name: string) {
  const image = new Image();
  image.src = `./sprites/${name}.png`;
  return image;
}

const warden = preload('warden'), ghoul = preload('ghoul'), revenant = preload('revenant');
const npcs = preload('npcs'), props = preload('props'), paperdoll = preload('warden_paperdoll');
const arch = preload('arch');
const ready = (image: HTMLImageElement) => image.complete && image.naturalWidth > 0;
export const swingLength = .33;
const townRows = { ferrier: 0, peddler: 1, keeper: 2 };
const propCells: Readonly<Partial<Record<Prop['kind'], readonly [number, number, number]>>> = {
  column: [0, 9, 4], brazier: [1, 7, 3], chest: [2, 11, 4], oak: [4, 13, 5],
  dead: [5, 12, 4], grave: [6, 8, 3], boat: [7, 24, 7], barrel: [8, 6, 3], box: [9, 7, 3],
};

const architecture: Partial<Record<Prop['kind'], number>> = {
  wallX: 0, wallY: 1, wallFront: 2, gate: 3, roof: 5,
  stairs: 6, sarcophagus: 7, portcullis: 8, lever: 10,
};

export function architectureSprite(o: Prop, view: View) {
  const base = architecture[o.kind];
  if (base === undefined) return false;
  if (ready(arch)) {
    const index = base + Number(o.open === true && (o.kind === 'gate' || o.kind === 'portcullis' || o.kind === 'lever'));
    const { x, y } = project(o.x, o.y, o.z);
    g.imageSmoothingEnabled = false;
    g.drawImage(arch, index % 4 * 192, Math.floor(index / 4) * 144, 192, 144,
      view.x + x - 96, view.y + y - 113, 192, 144);
  }
  return true;
}

function cell(image: HTMLImageElement, col: number, row: number, h: number, x: number, y: number) {
  g.imageSmoothingEnabled = false;
  g.drawImage(image, col * 64, row * h, 64, h, Math.round(x), Math.round(y), 64, h);
}

export function actorSprite(x: number, y: number, a: Actor) {
  const { role, direction, hp, gait, swing, flash } = a;
  let image: HTMLImageElement, col: number, row = direction;
  if (role === 'ferrier' || role === 'peddler' || role === 'keeper') {
    image = npcs;
    row = townRows[role];
    col = direction;
  } else {
    const hero = role === 'warden';
    image = hero ? warden : (role === 'revenant' || role === 'abyssal') ? revenant : ghoul;
    const walk = hero ? 4 : 3, attacks = hero ? 3 : 2;
    const phase = (1 - swing / swingLength) * attacks;
    col = hp <= 0 ? 6 : swing > 0 ? 1 + walk + clamp(Math.floor(phase), 0, attacks - 1) :
      gait > 0 ? 1 + Math.floor(gait * walk / (2 * Math.PI)) % walk : 0;
  }
  if (!ready(image)) return false;
  if (hp <= 0) oval(x + 1, y + 1, 13, 4, '#322a2b');
  g.save();
  if (flash > 0) g.filter = 'brightness(1.32)';
  if (role === 'stalker') g.filter = flash > 0 ? 'saturate(.5) brightness(1.5)' : 'saturate(.5) brightness(1.18)';
  if (role === 'abyssal') g.filter = flash > 0 ? 'hue-rotate(155deg) brightness(1.45)' : 'hue-rotate(155deg) saturate(1.3)';
  if (role === 'catGhoul') g.filter = flash > 0 ? 'hue-rotate(30deg) brightness(1.45)' : 'hue-rotate(30deg) saturate(.8)';
  cell(image, col, row, 64, x - 32, y - 53);
  g.restore();
  return true;
}

export function propSprite(o: Prop, view: View, time: number): Point | undefined {
  const data = propCells[o.kind];
  if (!data || !ready(props)) return;
  const [base, rx, ry] = data, index = base + Number(o.kind === 'chest' && o.open === true);
  const p = project(o.x, o.y, o.z), x = view.x + p.x;
  const y = view.y + p.y + (o.kind === 'boat' ? Math.round(Math.sin(time * 1.6)) : 0);
  oval(x + 2, y + 1, rx, ry, o.kind === 'boat' ? '#252a3c' : '#302e2b');
  if (o.kind === 'boat') {
    line('#46526a', x - 20, y + 8, x + 4, y + 8);
    line('#46526a', x - 7, y + 11, x + 15, y + 11);
    const bollard = project(10.55, 18.6);
    line('#857252', x + 18, y - 9, view.x + bollard.x, view.y + bollard.y - 7);
  }
  cell(props, index % 5, Math.floor(index / 5), 96, x - 32, y - 77);
  return { x, y };
}

export function paperdollSprite(x: number, y: number, width: number, height: number) {
  if (!ready(paperdoll)) return false;
  g.save();
  g.beginPath();
  g.rect(x, y, width, height);
  g.clip();
  g.imageSmoothingEnabled = false;
  // The transparent studio cell keeps the cape and blade inside the stone recess.
  g.drawImage(paperdoll, x + Math.round((width - 80) / 2), y + 10, 80, 107);
  g.restore();
  return true;
}
