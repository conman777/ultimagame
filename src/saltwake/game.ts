import { catacombProps, catacombs, cryptArrival, portcullis, sanctuaryReturn, winch, type Zone } from './catacombs';
import { canvas, g, label, line, oval, rect } from './draw';
import { textWidth, wrap } from './font';
import { gearSlots, isItem, items, maxHits, maxMana, spells, startingGear, startingPack, wares, type Gear, type Item, type Pack } from './items';
import { person, screen, slash, type Actor, type Role } from './people';
import { drawProp } from './props-art';
import { muted, sound, toggleSound, unlock } from './sound';
import { swingLength } from './sprites';
import { drawGround } from './terrain-art';
import { touchControls } from './touch';
import { bagLatch, book, button, closeBox, cursor, equipment, frame as stoneFrame, icon, inventory, itemBox,
  lighting, pack, paper, pocket, slotBox, slotHint, vitals, within, type Box, type Light } from './ui';
import { canStep, clamp, cryptStair, distance, gate, ground as worldGround, headland, height, inside, project,
  props as headlandProps, route as worldRoute, scaleX, scaleY, unproject as worldUnproject, width,
  type Point, type Prop, type Site, type View } from './world';

let zone: Zone = 'headland';
const maps = { headland, catacombs };
const zoneProps = { headland: headlandProps, catacombs: catacombProps };
const arrivals = { headland: sanctuaryReturn, catacombs: cryptArrival };
const ground = (p: Point) => worldGround(p, maps[zone]);
const route = (from: Point, to: Point, reach: number) => worldRoute(from, to, reach, maps[zone]);
const unproject = (x: number, y: number, view: View) => worldUnproject(x, y, view, maps[zone]);
const inSanctuary = () => zone === 'headland' && inside(hero);

const start = { x: 8.1, y: 16.75 };
const actor = (role: Role, x: number, y: number, hp: number, direction: number): Actor =>
  ({ role, x, y, hp, direction, z: maps[zone].terrain(x, y) ?? 0, gait: 0, swing: 0, flash: 0 });
const hero = actor('warden', start.x, start.y, maxHits, 1);
const mara = actor('ferrier', 6.05, 15, 100, 1);
const ivo = actor('keeper', 15.0, 12.65, 100, 1);
const kael = actor('peddler', 9.35, 12.65, 100, 0);
const townspeople = [mara, ivo, kael];
const names = { ferrier: 'Mara the Ferryman', keeper: 'Ivo the Bell Keeper', peddler: 'Kael the Peddler' } as const;

interface Enemy {
  body: Actor; home: Point; max: number; damage: number; crowns: number;
  windup: number; cooldown: number; noticed: boolean; claimed: boolean; patrol?: Point;
}
const foe = (role: Role, x: number, y: number, max: number, damage: number, crowns: number): Enemy => ({
  body: actor(role, x, y, max, 2), home: { x, y }, max, damage, crowns,
  windup: 0, cooldown: .5, noticed: false, claimed: false,
});
const coastEnemies = [
  foe('drowned', 25.3, 11.65, 34, 8, 5),
  foe('drowned', 26.25, 14.15, 34, 8, 5),
  foe('drowned', 28.15, 13.05, 36, 9, 6),
  foe('stalker', 30.55, 13.05, 46, 11, 9),
  foe('revenant', 33.3, 12.8, 106, 15, 24),
  foe('drowned', 38.3, 18.5, 38, 9, 7),
  foe('stalker', 41.15, 22.95, 52, 12, 12),
];
const boss = coastEnemies[4];
const cryptEnemies = [
  foe('catGhoul', 8.6, 14.2, 43, 10, 8),
  foe('catGhoul', 14.2, 14.2, 45, 11, 10),
  foe('stalker', 20.2, 14.05, 58, 13, 12),
  foe('catGhoul', 21.15, 11.9, 45, 11, 10),
  foe('abyssal', 29.8, 14.45, 125, 16, 34),
  foe('stalker', 32.45, 24.8, 62, 14, 14),
];
const knight = cryptEnemies[4];
for (const [i, enemy] of cryptEnemies.entries()) {
  enemy.body.z = catacombs.terrain(enemy.home.x, enemy.home.y)!;
  if (enemy !== knight) enemy.patrol = { x: enemy.home.x, y: enemy.home.y + (i % 2 ? -1.35 : 1.35) };
}
const zoneEnemies = { headland: coastEnemies, catacombs: cryptEnemies };
const isBoss = (e: Enemy) => e === boss || e === knight;
const foeNames: Partial<Record<Role, string>> = { catGhoul: 'Drowned Ghoul', stalker: 'Bone Stalker',
  abyssal: 'Abyssal Knight', revenant: 'Tide Revenant' };
let bag = startingPack(), gear: Gear = { ...startingGear };
let mana = maxMana, xp = 0, light = 0, blessed = false, returned = false, seaFound = false;
let descended = false, clapperReturned = false, tempestLearned = false;
let path: Point[] = [], pending: { target: Anchor; run: () => void } | null = null;
let selected: Enemy | undefined, combat = false, night = false, fade = 1, dark = .06;
let time = 0, last = 0, swingCooldown = 0, stepClock = 0, crackle = 0, lastThreat = -10, insideLast = false;
const swingContact = swingLength * 2 / 3, hitStopMs = 45;
let melee: Enemy | null = null, frozenUntil = 0;
let punch = { x: 0, y: 0, until: 0 };
let leap: { from: Point; velocity: Point; age: number; z: number } | null = null, air = 0;
let projectiles: { p: Point; v: Point; z: number; age: number }[] = [];
const bursts = {
  mend: { life: .62, count: 13, speed: 30, colors: ['#ffe9a1', '#efbf75', '#fff0b7'] },
  fire: { life: .4, count: 20, speed: 67, colors: ['#f3a34f', '#ffe39a', '#cd623b'] },
  land: { life: .35, count: 13, speed: 41, colors: ['#ad9880', '#8b7764', '#c3ae92'] },
  dust: { life: .28, count: 5, speed: 24, colors: ['#ad9880', '#8b7764', '#c3ae92'] },
  steel: { life: .26, count: 10, speed: 76, colors: ['#ffd788', '#fff3cd', '#efa35c'] },
  tempest: { life: .54, count: 22, speed: 70, colors: ['#8eeaff', '#e2fcff', '#659df3'] },
  ichor: { life: .32, count: 8, speed: 51, colors: ['#a65850', '#7e3d40', '#d17d63'] },
} as const;
let sparks: { p: Point; z: number; age: number; kind: keyof typeof bursts }[] = [];

let arc: { from: Anchor; to: Anchor; age: number } | null = null;

type Overlay = 'chronicle' | 'spells' | 'shop';
interface Dialogue { actor: Actor; line: string }
type Anchor = Point & { z: number };
type Message = { anchor: Anchor; text: string; age: number; lift: number; shift: number; color: string };
let dialogue: Dialogue | null = null, overlay: Overlay | null = null;
let paperOpen = false, packOpen = false, resetArmed = false;
let messages: Message[] = [], banner = '', bannerUntil = 0;
let controls: (Box & { run: () => void })[] = [];
let drag: { id: number; entry: Pack; start: Point; moved: boolean } | null = null, swallowClick = false;
let steer: { id: number; button: number; since: number; origin: Point; dragged: boolean } | null = null;
let canvasTouch: (Point & { id: number; moved: boolean }) | null = null;
let suppressTouchClick = false;
const keys = new Set<string>(), mouse = { x: 0, y: 0, shown: false };
const touch = touchControls(command);
const cameraAt = (p: Anchor) => {
  const at = project(p.x, p.y, p.z);
  return { x: width * .54 - at.x, y: height * .55 - at.y };
};
const camera = cameraAt(hero), view = { ...camera };
const armor = () => (items[gear.shield ?? 'Crowns'].power ?? 0) + (items[gear.armor ?? 'Crowns'].power ?? 0) + Number(blessed) * 2;
const count = (item: Item) => bag.find(entry => entry.item === item)?.count ?? 0;
const isModal = () => paperOpen || packOpen || dialogue !== null || overlay !== null;

function say(text: string, at: Actor | Prop = hero, color = '#f2d49c', damage = false) {
  const nearby = messages.filter(m => distance(m.anchor, at) < .8 && m.age < .65);
  const i = nearby.length;
  messages.push({
    anchor: { x: at.x, y: at.y, z: at.z }, text, color, age: 0,
    lift: ('kind' in at ? 30 : 54) + (damage ? 9 : 0) + Math.min(i, 3) * 9,
    shift: damage ? (i % 2 ? -11 : 10) : 0,
  });
}

function announce(text: string) {
  banner = text;
  bannerUntil = time + 3.4;
}

function add(item: Item, amount = 1) {
  const old = bag.find(entry => entry.item === item);
  if (old) { old.count += amount; return; }
  const places = [
    [105, 19], [104, 59], [66, 58], [18, 60], [111, 39], [22, 13], [56, 38],
    [90, 65], [14, 42], [92, 15], [79, 40], [40, 29], [55, 65], [118, 71],
  ];
  const best = places.reduce((chosen, position) => clearance(position) > clearance(chosen) ? position : chosen);
  bag.push({ item, count: amount, x: best[0], y: best[1] });

  function clearance([x, y]: number[]) {
    return Math.min(...bag.map(entry => distance({ x, y }, entry)));
  }
}

function spend(item: Item, amount = 1) {
  const index = bag.findIndex(entry => entry.item === item);
  if (index < 0) return;
  bag[index].count -= amount;
  if (bag[index].count <= 0) bag.splice(index, 1);
}

function use(entry: Pack, toggle = true) {
  const item = entry.item, spec = items[item];
  if (spec.slot) {
    const old = gear[spec.slot];
    if (old && old !== item && !count(old)) add(old);
    gear[spec.slot] = toggle && gear[spec.slot] === item ? null : item;
    announce(gear[spec.slot] ? item + ' equipped' : item + ' stowed');
    sound(item === 'Torch' ? 'flame' : 'item');
  } else if (spec.restore) {
    if (spec.restore === 'mana' && mana < maxMana) mana = Math.min(maxMana, mana + spec.amount!);
    else if (spec.restore === 'hits' && hero.hp < maxHits) hero.hp = Math.min(maxHits, hero.hp + spec.amount!);
    else { announce(spec.restore === 'hits' ? 'Your HITS are full.' : 'Your MANA is full.'); return; }
    spend(item);
    sound('item');
    announce(item + ' used');
  }
}

function directionOf(dx: number, dy: number) {
  return (8 + Math.round(Math.atan2(dx - dy, (dx + dy) * .5) / (Math.PI / 4))) % 8;
}

function step(a: Actor, dx: number, dy: number) {
  if (Math.abs(dx) + Math.abs(dy) < .001) return false;
  const z = ground(a) ?? a.z;
  const next = { x: a.x + dx, y: a.y + dy };
  if (!canStep(a, next, z, maps[zone])) return false;
  Object.assign(a, next);
  a.z = ground(a)!;
  return true;
}

function move(a: Actor, dx: number, dy: number, dt: number, speed: number) {
  const len = Math.hypot(dx, dy);
  if (len < .001) return false;
  const factor = Math.min(speed * dt, len) / len;
  dx *= factor;
  dy *= factor;
  const collision = maps[zone].obstacle({ x: a.x + dx, y: a.y + dy });
  let slid = false;
  if (collision) {
    const d = distance(a, collision);
    if (d > .001) {
      const nx = (a.x - collision.x) / d, ny = (a.y - collision.y) / d;
      const into = Math.min(0, dx * nx + dy * ny);
      slid = step(a, dx - into * nx, dy - into * ny);
    }
  }
  if (!slid && !step(a, dx, dy) &&
      !(Math.abs(dx) >= Math.abs(dy) ? step(a, dx, 0) || step(a, 0, dy) : step(a, 0, dy) || step(a, dx, 0))) return false;
  if (!a.swing) a.direction = directionOf(dx, dy);
  a.gait += dt * (5.9 + speed * 2.35);
  return true;
}

function inputMotion(): Point {
  const h = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'));
  const v = Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'));
  return { x: h + v, y: v - h };
}

function steeringMotion() {
  const p = screen(hero, camera);
  const dx = mouse.x - p.x, dy = mouse.y - p.y;
  const pixels = Math.hypot(dx, dy);
  const horizontal = dx / scaleX, vertical = dy / scaleY;
  return { x: pixels > 4 ? (vertical + horizontal) / 2 : 0,
    y: pixels > 4 ? (vertical - horizontal) / 2 : 0, running: pixels > 35 };
}

function stop() {
  path = [];
  pending = null;
  selected = undefined;
}

function walkTo(target: Anchor, run?: () => void) {
  pending = run ? { target, run } : null;
  path = route(hero, target, run ? 1.28 : .3);
  if (run && !path.length && (distance(hero, target) > 1.55 || Math.abs(hero.z - target.z) > 6)) {
    pending = null;
    say('There is no path from here.', hero);
  }
}

function beginJump() {
  if (leap) return;
  const keyboard = inputMotion();
  const pointerAim = !keyboard.x && !keyboard.y ? (steer ? steeringMotion() : touch.motion()) : undefined;
  const m = pointerAim ?? keyboard;
  if (!m.x && !m.y && path.length) { m.x = path[0].x - hero.x; m.y = path[0].y - hero.y; }
  const len = Math.hypot(m.x, m.y);
  const speed = keys.has('shift') || pointerAim?.running ? 5.5 : 4.35;
  leap = { from: { x: hero.x, y: hero.y }, velocity: { x: len ? m.x / len * speed : 0, y: len ? m.y / len * speed : 0 }, age: 0, z: hero.z };
  if (len) hero.direction = directionOf(m.x, m.y);
  stop();
  sound('jump');
}

function updateJump(dt: number) {
  if (!leap) return;
  const travel = Math.min(dt, .69 - leap.age);
  leap.age += travel;
  const { age, from, velocity, z } = leap;
  const t = age / .69, arc = 81 * t * (1 - t);
  const next = { x: hero.x + velocity.x * travel, y: hero.y + velocity.y * travel };
  const surface = maps[zone].terrain(next.x, next.y);
  if (!maps[zone].blocked(next) && (surface === null || surface <= z + Math.max(4, arc))) Object.assign(hero, next);
  air = Math.max(0, arc + z - hero.z);
  const floor = ground(hero);
  if (t < .5 || floor !== null && z + arc > floor && t < 1) return;
  if (floor === null || floor < z - 8) {
    if (t < 1) return;
    Object.assign(hero, from, { z });
    hero.hp = Math.max(1, hero.hp - 8);
    say(zone === 'catacombs' ? 'The black water cast you back.' : 'The surf cast you back.');
  } else hero.z = floor;
  leap = null;
  air = 0;
  sound('land');
  sparks.push({ p: { ...hero }, z: hero.z, age: 0, kind: 'land' });
}

function impact(at: Point) {
  const p = project(at.x - hero.x, at.y - hero.y);
  const length = Math.hypot(p.x, p.y);
  punch = length ? { x: -p.x / length * 3, y: -p.y / length * 3, until: last + 155 } :
    { x: 2, y: -2, until: last + 155 };
  frozenUntil = last + hitStopMs;
}

function damage(enemy: Enemy, amount: number) {
  const a = enemy.body;
  if (a.hp <= 0) return;
  a.hp = Math.max(0, a.hp - amount);
  a.flash = .14;
  lastThreat = time;
  say('−' + amount, a, '#ffc09a', true);
  sound('hit');
  const d = distance(hero, a);
  const knockback = isBoss(enemy) ? .07 : .24;
  if (d > .01) step(a, (a.x - hero.x) * knockback / d, (a.y - hero.y) * knockback / d);
  if (!a.hp) {
    xp += isBoss(enemy) ? 40 : 12;
    enemy.windup = 0;
    if (selected === enemy) selected = undefined;
    if (enemy === boss) announce('Tide Revenant slain. Open the reliquary.');
    else if (enemy === knight) announce('Abyssal Knight slain. The Belfry Tome awakens.');
    else say('Loot dropped', a, '#e9c97c');
  }
}

function strike(target?: Enemy) {
  if (swingCooldown > 0 || leap) return;
  const foe = target ?? zoneEnemies[zone].filter(e => e.body.hp > 0 && Math.abs(hero.z - e.body.z) <= 5)
    .sort((a, b) => distance(a.body, hero) - distance(b.body, hero))[0];
  const close = foe && distance(hero, foe.body) <= 1.52 && Math.abs(foe.body.z - hero.z) <= 5;
  if (close) hero.direction = directionOf(foe.body.x - hero.x, foe.body.y - hero.y);
  melee = close ? foe : null;
  hero.swing = swingLength;
  swingCooldown = .48;
  combat = true;
  sound('sword');
}

function updateMelee(dt: number) {
  if (!melee || hero.swing - dt > swingContact) return false;
  const target = melee;
  melee = null;
  const a = target.body;
  if (!a.hp || leap || distance(a, hero) > 1.68 || Math.abs(a.z - hero.z) > 5 || !clearShot(hero, a)) return false;
  hero.swing = swingContact - .001;
  damage(target, (items[gear.weapon ?? 'Crowns'].power ?? 4) + Math.floor(xp / 40));
  sparks.push({ p: { ...a }, z: a.z + 23, age: 0, kind: 'steel' },
    { p: { ...a }, z: a.z + 21, age: 0, kind: 'ichor' });
  impact(a);
  return true;
}

function clearShot(from: Point, to: Point) {
  const count = Math.ceil(distance(from, to) * 10);
  for (let i = 1; i <= count; i++) {
    const p = { x: from.x + (to.x - from.x) * i / count, y: from.y + (to.y - from.y) * i / count };
    if (maps[zone].blocked(p)) return false;
  }
  return true;
}

function cast(index: number) {
  const spell = spells[index];
  if (index === 3 && !tempestLearned) { announce('Read the Belfry Tome to learn Tempest Arc.'); return; }
  if (mana < spell.cost) { announce('Not enough MANA.'); return; }
  if (index === 1 && hero.hp === maxHits) { announce('Your HITS are full.'); return; }
  const pointed = !touch.active || mouse.shown ? pointedEnemy() : undefined;
  if (index === 3) {
    const canTarget = (e: Enemy) => e.body.hp > 0 && distance(hero, e.body) < 7 &&
      Math.abs(hero.z - e.body.z) <= 8 && clearShot(hero, e.body);
    const priority = selected ?? pointed;
    const target = priority && canTarget(priority) ? priority : zoneEnemies[zone].filter(canTarget)
      .sort((a, b) => distance(hero, a.body) - distance(hero, b.body))[0];
    if (!target) { announce('No foe in reach of Tempest Arc.'); return; }
    mana -= spell.cost;
    const from = { ...hero, z: hero.z + air + 22 };
    hero.direction = directionOf(target.body.x - hero.x, target.body.y - hero.y);
    arc = { from, to: { ...target.body, z: target.body.z + 25 }, age: 0 };
    damage(target, 38);
    sparks.push({ p: arc.to, z: arc.to.z, age: 0, kind: 'tempest' });
    impact(target.body);
    return;
  }
  mana -= spell.cost;
  if (index === 0) {
    const target = selected?.body ?? pointed?.body;
    const angle = hero.direction * Math.PI / 4;
    const fallback = { x: hero.x + Math.cos(angle) + Math.sin(angle) / 2, y: hero.y + Math.cos(angle) - Math.sin(angle) / 2 };
    const aim = target ?? (mouse.shown && !overlay ? unproject(mouse.x, mouse.y, view) : fallback);
    const d = distance(hero, aim), to = d > .12 ? aim : fallback, n = distance(hero, to);
    hero.direction = directionOf(to.x - hero.x, to.y - hero.y);
    projectiles.push({ p: { x: hero.x, y: hero.y }, v: { x: (to.x - hero.x) / n * 10, y: (to.y - hero.y) / n * 10 },
      z: hero.z + air, age: 0 });
    sound('flame');
  } else if (index === 1) {
    const healed = Math.min(22, maxHits - hero.hp);
    hero.hp += healed;
    sparks.push({ p: { ...hero }, z: hero.z, age: 0, kind: 'mend' });
    say('+' + healed + ' HITS', hero, '#fce0a1');
    sound('item');
  } else {
    light = 45;
    announce('Grant Light  /  45 seconds');
    sound('flame');
  }
}

function enterZone(next: Zone, position: Point) {
  zone = next;
  Object.assign(hero, position, { z: maps[zone].terrain(position.x, position.y)!, gait: 0, swing: 0, flash: 0 });
  Object.assign(camera, cameraAt(hero));
  Object.assign(view, camera);
  stop();
  touch.release();
  melee = steer = leap = arc = null;
  air = swingCooldown = frozenUntil = punch.until = 0;
  projectiles = [];
  sparks = [];
  messages = [];
  combat = false;
  insideLast = inSanctuary();
  fade = insideLast ? .06 : 1;
  dark = zone === 'catacombs' ? .82 : night ? .86 : insideLast ? .42 : .065;
}

const chestLoot = {
  landing: [['Brass Key', 1], ['Crowns', 10]],
  sanctuary: [['Sanctuary Key', 1], ['Healing Tonic', 1], ['Mana Phial', 1]],
  sea: [['Tempered Broadsword', 1], ['Mana Phial', 1], ['Crowns', 16]],
  ridge: [['Obsidian Plate', 1], ['Crowns', 18], ['Mana Phial', 2]],
  armorCache: [['Obsidian Plate', 1], ['Mana Phial', 2], ['Crowns', 11]],
  floodCache: [['Mana Phial', 3], ['Crowns', 24], ['Healing Tonic', 2]],
} satisfies Partial<Record<Site, [Item, number][]>>;

function open(o: Prop) {
  if (o.kind === 'stairs') {
    if (zone === 'headland' && !count('Brass Key') && !returned) {
      say('The crypt stair is sealed with brass.', o);
      return;
    }
    const next = zone === 'headland' ? 'catacombs' : 'headland';
    if (next === 'catacombs') descended = cryptStair.open = true;
    enterZone(next, arrivals[next]);
    sound('door');
    announce(next === 'catacombs' ? 'Chapter II  /  The Sunken Catacombs' : 'Returned to the Gothic Sanctuary');
    return;
  }
  if (o.kind === 'lever') {
    if (winch.open) { say('The portcullis is raised.', o); return; }
    winch.open = portcullis.open = true;
    sound('door');
    announce('The Belfry portcullis rises.');
    return;
  }
  if (o.kind === 'tome') {
    if (knight.body.hp) { say('The Abyssal Knight binds the tome.', o); return; }
    if (tempestLearned) { say('You know Tempest Arc.', o); return; }
    tempestLearned = o.open = true;
    sound('item');
    announce('Tempest Arc learned  /  Press 4 to cast');
    return;
  }
  if (o.kind === 'portcullis') {
    if (o.open) {
      const exit = hero.x < o.x ? { x: 26.2, y: 14.5, z: 12 } : { x: 23.45, y: 14.5, z: 8 };
      walkTo(exit);
    }
    else say('An iron winch controls these bars.', o);
    return;
  }
  if (o.kind === 'gate') {
    if (o.open) say('The Sanctuary door stands open.', o);
    else if (count('Brass Key')) {
      o.open = true;
      sound('door');
      say('The Brass Key turns.', o);
    } else say('The Sanctuary door needs a Brass Key.', o);
    return;
  }
  if (o.kind !== 'chest' || !o.id) return;
  if (o.open) { say('Empty.', o); return; }
  if (o.id === 'relic' && boss.body.hp > 0) { say('The Tide Revenant seals the reliquary.', o); return; }
  if (o.id === 'relic' && !count('Sanctuary Key')) { say('The lock bears the Sanctuary seal.', o); return; }
  if (o.id === 'clapperChest' && knight.body.hp > 0) { say('The Abyssal Knight guards the clapper.', o); return; }
  o.open = true;
  sound('chest');
  if (o.id === 'relic') { add('Tidebell'); announce('Tidebell recovered. Return to Ivo.'); }
  else if (o.id === 'clapperChest') { add('Sunken Bell Clapper'); announce('Clapper recovered. Return to Ivo.'); }
  else if (Object.hasOwn(chestLoot, o.id)) {
    const loot = chestLoot[o.id as keyof typeof chestLoot];
    for (const [item, quantity] of loot) add(item, quantity);
    if (o.id === 'sea') seaFound = true;
    say(loot[0][0] + ' recovered', o);
  }
}

function speak(npc: Actor) {
  stop();
  npc.direction = directionOf(hero.x - npc.x, hero.y - npc.y);
  let line: string;
  if (count('Sunken Bell Clapper')) line = npc === ivo ? 'That is the voice the Tidebell lost. Let me lay its clapper to rest.' :
    npc === mara ? 'The sea grew quiet when thou returned. Bring what thou found to Ivo.' : 'Take that bronze to Ivo. He knows what it cost to bring it home.';
  else if (clapperReturned && returned) line = npc === ivo ? 'Bell and clapper lie at peace. The dead can sleep beneath the Sanctuary.' :
    npc === mara ? 'For the first time in years, the tide has no voice.' : 'Thou hast earned a dry hearth and a fair price, Warden.';
  else if (count('Tidebell')) line = npc === ivo ? 'I hear it in thy pack. Give me the Tidebell, and I shall seal the old covenant.' :
    'That bell maketh no sound, yet I hear it. Bring it to Ivo.';
  else if (returned || descended && !clapperReturned && npc !== ivo) line = npc === ivo ? 'Beneath the Sanctuary lies a broken causeway. Leap its breach, raise the Belfry gate, and bring me the lost clapper.' :
    npc === mara ? 'The Catacombs were built before the quay. The tide still reaches into their lowest rooms.' :
    'Take a torch and a mana phial below. Even the flame in thy hand can show where the stone ends.';
  else if (boss.body.hp <= 0) line = npc === ivo ? 'The Revenant has fallen. Open the eastern reliquary with the Sanctuary Key.' :
    'The mist lifts above the Barrow. Didst thou find what it guarded?';
  else if (count('Sanctuary Key')) line = npc === ivo ?
    descended && !clapperReturned ? 'Leap the broken causeway to seek the clapper. Above ground, the silver key opens the Barrow reliquary.' :
    'Up the eastern stairs, across the graves. Strike when the Revenant lowers its guard.' :
    'That silver key is Barrow work. Take a tonic if thou art bound east.';
  else if (gate.open) line = npc === ivo ? 'The silver key lies inside by the altar. It opens the Barrow reliquary.' :
    'The sanctuary is open? Then Ivo can lead thee to the bell.';
  else if (count('Brass Key')) line = npc === ivo ? 'That Brass Key fits the Sanctuary door, just north of this circle.' :
    'Aye, that is Ivo’s key. Climb the broad steps to the candle circle.';
  else line = npc === mara ? 'Hear that? The bell is ringing under the sea. Take the Brass Key from my chest west of the fire.' :
    npc === ivo ? 'Mara keeps the Brass Key in a chest on the quay. Bring it to these doors.' :
    'Steel, bread, or a light to keep the dead off. What dost thou need?';
  dialogue = { actor: npc, line: line.replaceAll('’', "'") };
}

function finishChapter() {
  if (!count('Tidebell') || returned) return;
  spend('Tidebell');
  add('Runed Blade');
  blessed = returned = true;
  xp += 24;
  mana = maxMana;
  hero.hp = maxHits;
  dialogue = { actor: ivo, line: 'The bell is home. Bear the Runed Blade and my blessing. The stair within the Sanctuary leads to the Sunken Catacombs.' };
  announce('Chapter I complete  /  Runed Blade and blessing');
  sound('chest');
}

function finishCatacombs() {
  if (!count('Sunken Bell Clapper') || clapperReturned) return;
  spend('Sunken Bell Clapper');
  add('Crowns', 24);
  add('Mana Phial', 2);
  clapperReturned = tempestLearned = true;
  mana = maxMana;
  hero.hp = maxHits;
  dialogue = { actor: ivo, line: 'The bell below is quiet. Take these crowns and phials, and remember the storm-calling rite of the Belfry.' };
  announce('Chapter II complete  /  Tempest Arc and 24 crowns');
  sound('chest');
}

function updateEnemies(dt: number) {
  const enemies = zoneEnemies[zone];
  for (const [i, enemy] of enemies.entries()) {
    const a = enemy.body;
    if (!a.hp) continue;
    const d = distance(a, hero);
    const sameTier = Math.abs(a.z - hero.z) <= 5;
    const alert = sameTier && d < (enemy.noticed ? 6.2 : 3.8) && distance(hero, enemy.home) < 8;
    enemy.noticed = alert;
    enemy.cooldown = Math.max(0, enemy.cooldown - dt);
    const reach = isBoss(enemy) ? 1.35 : 1.03;
    if (alert) lastThreat = time;
    if (enemy.windup > 0) {
      enemy.windup = Math.max(0, enemy.windup - dt);
      if (enemy.windup > 0) continue;
      a.swing = swingLength;
      enemy.cooldown = isBoss(enemy) ? 1.05 : 1.35;
      if (sameTier && d < reach + .35 && clearShot(a, hero) && air < 7 && hero.hp > 0) {
        const hit = Math.max(2, enemy.damage - armor());
        hero.hp = Math.max(0, hero.hp - hit);
        hero.flash = .18;
        say('−' + hit, hero, '#ffa793', true);
        sound('rasp');
        if (d > .01) step(hero, (hero.x - a.x) * .15 / d, (hero.y - a.y) * .15 / d);
      }
      continue;
    }
    if (alert && d < reach) {
      a.gait = 0;
      a.direction = directionOf(hero.x - a.x, hero.y - a.y);
      if (!enemy.cooldown) enemy.windup = isBoss(enemy) ? .82 : .65;
      continue;
    }
    const patrol = enemy.patrol && Math.floor(time / 3 + i) % 2 ? enemy.patrol : enemy.home;
    const target = alert ? hero : patrol;
    let dx = target.x - a.x, dy = target.y - a.y;
    for (const other of enemies) {
      if (other === enemy || other.body.hp <= 0) continue;
      const separation = distance(other.body, a);
      if (separation > 1.12 || separation < .001) continue;
      const push = (1.12 - separation) * 3 / separation;
      dx += (a.x - other.body.x) * push;
      dy += (a.y - other.body.y) * push;
    }
    if (alert && d < 2.5) {
      const side = i % 2 ? -.19 : .19;
      dx += (hero.y - a.y) * side;
      dy -= (hero.x - a.x) * side;
    }
    if (Math.hypot(dx, dy) < .04 || !move(a, dx, dy, dt, alert ? (a.role === 'stalker' ? 2.65 : 1.95) : 1.25)) a.gait = 0;
  }
}

function updateMagic(dt: number) {
  projectiles = projectiles.filter(bolt => {
    bolt.age += dt;
    bolt.p.x += bolt.v.x * dt;
    bolt.p.y += bolt.v.y * dt;
    const wall = maps[zone].blocked(bolt.p);
    const struck = !wall && zoneEnemies[zone].find(e => e.body.hp > 0 && distance(e.body, bolt.p) < .67 && Math.abs(e.body.z - bolt.z) < 11);
    if (struck) damage(struck, 25);
    if (struck || wall || bolt.age >= .88) {
      sparks.push({ p: bolt.p, z: bolt.z + 21, age: 0, kind: 'fire' });
      impact(bolt.p);
      return false;
    }
    return true;
  });
  if (time - lastThreat > 3.1) mana = Math.min(maxMana, mana + dt * (blessed ? 1.12 : .72));
}

function update(dt: number) {
  if (!hero.hp) {
    const diedBelow = zone === 'catacombs';
    enterZone(zone, diedBelow ? cryptArrival : start);
    hero.hp = maxHits;
    hero.direction = 1;
    mana = maxMana;
    announce(diedBelow ? 'You awaken beside the crypt stairs.' : 'Mara pulled you from the tide.');
  }
  if (!isModal()) {
    if (updateMelee(dt)) return;
    if (leap) updateJump(dt);
    else {
      let m = inputMotion();
      const keyMove = !!(m.x || m.y);
      const mouseMove = steer && !keyMove ? steeringMotion() : undefined;
      const stickMove = !keyMove && !mouseMove ? touch.motion() : undefined;
      if (keyMove) stop();
      else if (mouseMove) m = mouseMove;
      else if (stickMove) { stop(); m = stickMove; }
      else {
        if (selected?.body.hp && !path.length && distance(hero, selected.body) > 1.48) path = route(hero, selected.body, 1.37);
        while (path.length && distance(hero, path[0]) < .055) path.shift();
        if (path.length) m = { x: path[0].x - hero.x, y: path[0].y - hero.y };
      }
      const sprint = keys.has('shift') || mouseMove?.running || stickMove?.running;
      const speed = sprint ? 6.15 : mouseMove ? 2.8 : 4.35 * (stickMove?.strength ?? 1);
      const inputScale = keyMove ? 100 : 1;
      if (move(hero, m.x * inputScale, m.y * inputScale, dt, speed)) {
        stepClock -= dt;
        if (stepClock <= 0) {
          sound('step');
          stepClock = sprint ? .16 : .26;
          if (sprint) sparks.push({ p: { ...hero }, z: hero.z, age: 0, kind: 'dust' });
        }
      } else {
        hero.gait = 0;
        if (dt && path.length) path = [];
      }
      if (pending && distance(hero, pending.target) < 1.5 && Math.abs(hero.z - pending.target.z) <= 6) {
        const { run } = pending;
        pending = null;
        path = [];
        run();
      } else if (pending && !path.length) pending = null;
      if (selected?.body.hp && distance(hero, selected.body) < 1.52 && Math.abs(hero.z - selected.body.z) <= 5) {
        path = [];
        strike(selected);
      }
    }
    if (!isModal()) {
      updateEnemies(dt);
      updateMagic(dt);
      light = Math.max(0, light - dt);
      swingCooldown = Math.max(0, swingCooldown - dt);
      for (const a of [hero, ...zoneEnemies[zone].map(e => e.body)]) {
        a.swing = Math.max(0, a.swing - dt);
        a.flash = Math.max(0, a.flash - dt);
      }
    }
  }
  const inRoom = inSanctuary();
  if (inRoom !== insideLast) sound('door');
  insideLast = inRoom;
  fade += clamp((inRoom ? .06 : 1) - fade, -dt * 3.4, dt * 3.4);
  const darkness = zone === 'catacombs' ? .82 : night ? .86 : inRoom ? .42 : .065;
  dark += clamp(darkness - dark, -dt * 2, dt * 2);
  messages = messages.filter(m => (m.age += dt) < 2.4);
  if (!isModal()) sparks = sparks.filter(spark => (spark.age += dt) < bursts[spark.kind].life);
  if (arc && (arc.age += dt) > .38) arc = null;
  crackle -= dt;
  if (crackle <= 0) {
    const nearest = Math.min(...zoneProps[zone].filter(p => p.kind === 'fire' || p.kind === 'brazier').map(p => distance(hero, p)));
    if (nearest < 4) sound('flame', (4 - nearest) / 4);
    crackle = .25 + (Math.sin(time * 15) + 1) * .13;
  }
}

const storageKey = 'saltwake.chronicle.v2', legacyKey = 'saltwake.chapter1.v1';
const sites = [...headlandProps, ...catacombProps].filter(p => p.id);
type SavedEnemy = Point & { hp: number; claimed: boolean };

interface ChapterOneSave {
  version: 1 | 2;
  hero: Anchor & { hp: number; direction: number };
  bag: Pack[];
  gear: Gear;
  mana: number;
  xp: number;
  light: number;
  blessed: boolean;
  returned: boolean;
  seaFound: boolean;
  night: boolean;
  opened: Site[];
  enemies: SavedEnemy[];
}

interface Snapshot extends ChapterOneSave {
  version: 2;
  zone: Zone;
  descended: boolean;
  clapperReturned: boolean;
  tempestLearned: boolean;
  cryptEnemies: SavedEnemy[];
}

const saveEnemies = (foes: Enemy[]): SavedEnemy[] =>
  foes.map(({ body, claimed }) => ({ x: body.x, y: body.y, hp: body.hp, claimed }));
const freshEnemies = (foes: Enemy[]): SavedEnemy[] =>
  foes.map(e => ({ ...e.home, hp: e.max, claimed: false }));

function snapshot(): Snapshot {
  return {
    version: 2, zone, hero: { x: hero.x, y: hero.y, z: hero.z, hp: hero.hp, direction: hero.direction },
    bag, gear, mana, xp, light, blessed, returned, seaFound, night, descended, clapperReturned, tempestLearned,
    opened: sites.filter(p => p.open).map(p => p.id!),
    enemies: saveEnemies(coastEnemies), cryptEnemies: saveEnemies(cryptEnemies),
  };
}

function readSave(value: unknown): Snapshot | undefined {
  const object = (o: unknown): o is Record<string, unknown> => !!o && typeof o === 'object' && !Array.isArray(o);
  const number = (n: unknown, low: number, high: number): n is number =>
    typeof n === 'number' && Number.isFinite(n) && n >= low && n <= high;
  const flag = (v: unknown) => typeof v === 'boolean';
  const point = (p: unknown, map: typeof headland): p is Record<string, unknown> =>
    object(p) && number(p.x, 0, map.width) && number(p.y, 0, map.height) && map.terrain(p.x, p.y) !== null;
  const foes = (saved: unknown, roster: Enemy[], map: typeof headland): saved is SavedEnemy[] =>
    Array.isArray(saved) && saved.length === roster.length && saved.every((f, i) =>
      point(f, map) && number(f.hp, 0, roster[i].max) && flag(f.claimed));

  if (!object(value) || value.version !== 1 && value.version !== 2) return;
  const savedZone = value.version === 1 ? 'headland' : value.zone;
  if (savedZone !== 'headland' && savedZone !== 'catacombs') return;
  const { hero, bag, gear, opened, enemies } = value;
  if (!point(hero, maps[savedZone]) || !number(hero.hp, 1, maxHits) || !number(hero.direction, 0, 7) ||
      !Number.isInteger(hero.direction) || !number(hero.z, 0, 24) || !number(value.mana, 0, maxMana) ||
      !number(value.xp, 0, 500) || !number(value.light, 0, 45)) return;
  if (![value.blessed, value.returned, value.seaFound, value.night].every(flag)) return;
  if (!Array.isArray(bag) || !bag.every(i => object(i) && isItem(i.item) && number(i.count, 1, 10000) &&
    Number.isInteger(i.count) && number(i.x, 10, pocket.w - 10) && number(i.y, 10, pocket.h - 10)) ||
    new Set(bag.map(i => i.item)).size !== bag.length) return;
  if (!object(gear) || !gearSlots.every(slot => {
    const item = gear[slot];
    return item === null || isItem(item) && items[item].slot === slot &&
      (startingGear[slot] === item || bag.some(entry => entry.item === item));
  })) return;
  const allowedSites = value.version === 1 ? headlandProps : sites;
  if (!Array.isArray(opened) || !opened.every(id => allowedSites.some(p => p.id && p.id === id)) ||
      !foes(enemies, coastEnemies, headland)) return;

  if (value.version === 1) {
    return { ...(value as unknown as ChapterOneSave), version: 2, zone: savedZone, descended: false,
      clapperReturned: false, tempestLearned: false, cryptEnemies: freshEnemies(cryptEnemies) };
  }
  if (![value.descended, value.clapperReturned, value.tempestLearned].every(flag) ||
      !foes(value.cryptEnemies, cryptEnemies, catacombs)) return;
  return value as unknown as Snapshot;
}

function save() {
  if (leap || !hero.hp) { announce('Set foot on solid ground to save.'); return; }
  try {
    localStorage.setItem(storageKey, JSON.stringify(snapshot()));
    announce('Chronicle saved.');
    sound('item');
  } catch { announce('This browser could not save the Chronicle.'); }
}

function restore(state: Snapshot) {
  for (const p of sites) p.open = state.opened.includes(p.id!);
  portcullis.open = winch.open;
  const map = maps[state.zone];
  const fallback = state.zone === 'catacombs' ? cryptArrival :
    inside(state.hero) ? sanctuaryReturn :
    gate.open && distance(state.hero, gate) < 1.6 ? { x: gate.x, y: state.hero.y } : start;
  const position = worldGround(state.hero, map) === null ? fallback : state.hero;
  ({ gear, bag, mana, xp, light, blessed, returned, seaFound, night, descended, clapperReturned, tempestLearned } = state);
  enterZone(state.zone, position);
  hero.hp = state.hero.hp;
  hero.direction = state.hero.direction;
  for (const [area, saved] of [['headland', state.enemies], ['catacombs', state.cryptEnemies]] as const) {
    for (const [i, old] of saved.entries()) {
      const enemy = zoneEnemies[area][i];
      const p = worldGround(old, maps[area]) === null ? enemy.home : old;
      Object.assign(enemy.body, { x: p.x, y: p.y, z: maps[area].terrain(p.x, p.y), hp: old.hp,
        direction: 2, gait: 0, swing: 0, flash: 0 });
      Object.assign(enemy, { claimed: old.claimed, cooldown: .6, windup: 0, noticed: false });
    }
  }
  lastThreat = time - 4;
  closeAll();
}

function load() {
  try {
    const stored = localStorage.getItem(storageKey) ?? localStorage.getItem(legacyKey);
    if (!stored) { announce('There is no saved Chronicle.'); return; }
    const state = readSave(JSON.parse(stored));
    if (!state) { announce('This Chronicle could not be read.'); return; }
    restore(state);
    announce('Chronicle restored.');
    sound('item');
  } catch { announce('This browser could not load the Chronicle.'); }
}

function reset() {
  if (!resetArmed) {
    resetArmed = true;
    announce('Press Reset again to erase the saved Chronicle.');
    return;
  }
  try {
    localStorage.removeItem(legacyKey);
    localStorage.removeItem(storageKey);
  } catch { announce('This browser could not erase the Chronicle.'); return; }
  restore({
    version: 2, zone: 'headland', hero: { ...start, z: 0, hp: maxHits, direction: 1 },
    bag: startingPack(), gear: { ...startingGear }, mana: maxMana, xp: 0, light: 0,
    blessed: false, returned: false, seaFound: false, night: false, descended: false,
    clapperReturned: false, tempestLearned: false, opened: [],
    enemies: freshEnemies(coastEnemies), cryptEnemies: freshEnemies(cryptEnemies),
  });
  announce('A new tide rises.');
}

function action(b: Box, text: string, run: () => void, enabled = true, size = 9) {
  button(b, text, mouse, enabled, size);
  if (enabled) controls.push({ ...b, run });
}

function paintDialogue() {
  if (!dialogue) return;
  const { actor: npc, line } = dialogue, p = screen(npc, view);
  const panel = { x: 25, y: 37, w: 430, h: 220 };
  const x = touch.active ? width / 2 : clamp(p.x, 136, width - 136);
  const y = touch.active ? panel.y + 10 : clamp(p.y - 114, 12, height - 94);
  const name = names[npc.role as keyof typeof names];
  if (touch.active) {
    stoneFrame(panel, name, mouse, true, 14);
    controls.push({ ...closeBox(panel, true), run: closeAll });
  } else label(name, x, y, '#f6c586', 12, 'center');
  const lines = wrap(line, touch.active ? 192 : 252);
  lines.forEach((row, i) => label(row, x, y + (touch.active ? 31 + i * 17 : 13 + i * 10),
    '#f7e3b5', touch.active ? 14 : 11, 'center'));
  const yy = touch.active ? panel.y + 114 : y + 16 + lines.length * 10;
  const reply = (w: number, text: string, run: () => void, next = false) => {
    const b = touch.active ? { x: x - 174, y: yy + (next ? 46 : 0), w: 348, h: 42 }
      : { x: x - w / 2, y: yy + (next ? 17 : 0), w, h: 13 };
    action(b, text, run, true, touch.active ? 14 : 9);
  };
  const goodbye = () => { dialogue = null; };
  if (npc === kael) reply(112, 'Show me thy wares.', () => {
    dialogue = null;
    overlay = 'shop';
  });
  else if (npc === ivo && count('Sunken Bell Clapper')) reply(118, 'Return the Clapper', finishCatacombs);
  else if (npc === ivo && count('Tidebell')) reply(106, 'Return the Tidebell', finishChapter);
  else if (npc === mara && !seaFound) reply(130, 'What lies beyond the quay?', () => {
    dialogue = { actor: mara, line: 'Three stone piers mark the old crossing. Face down and left, then leap from the edge. The far chest is thine.' };
  });
  const hasReply = npc === kael || npc === ivo && !!(count('Tidebell') || count('Sunken Bell Clapper')) || npc === mara && !seaFound;
  reply(54, 'Farewell', goodbye, hasReply);
}

function paintBook(open: Overlay) {
  const { x, y, w } = book;
  const title = open === 'chronicle' ? 'CHRONICLE  /  THE BELL BELOW' : open === 'spells' ? 'PAGAN SPELLBOOK' : 'KAEL’S WARES';
  stoneFrame(book, title.replace('’', "'"), mouse, touch.active);
  controls.push({ ...closeBox(book, touch.active), run: closeAll });
  if (open === 'shop') {
    label(count('Crowns') + ' crowns in purse', x + 18, y + 32, '#dfb578');
    for (const [i, ware] of wares.entries()) {
      const yy = y + 50 + (touch.active ? 28 : 17) * i, price = items[ware].price!;
      icon(ware, x + 25, yy + 5);
      label(ware, x + 40, yy + 2, '#e8d7b7');
      const owned = !!items[ware].slot && !!count(ware);
      action({ x: x + w - (touch.active ? 103 : 69), y: yy - (touch.active ? 7 : 1),
        w: touch.active ? 86 : 52, h: touch.active ? 25 : 13 }, owned ? 'Owned' : price + ' crowns', () => {
        if (count('Crowns') < price || items[ware].slot && count(ware)) return;
        spend('Crowns', price);
        add(ware);
        sound('item');
        announce(ware + ' purchased.');
      }, !owned && count('Crowns') >= price);
    }
    return;
  }
  if (open === 'spells') {
    label(Math.floor(mana) + ' / ' + maxMana + ' MANA', x + 19, y + 34, '#a5cde4');
    for (const [i, spell] of spells.entries()) {
      const yy = y + 53 + 39 * i;
      label((i + 1) + '  ' + spell.name, x + 19, yy, '#e8cc9c');
      wrap(spell.detail, 147).forEach((row, n) => label(row, x + 19, yy + 12 + n * 9, '#cbd0c7'));
      const learned = i !== 3 || tempestLearned;
      action({ x: x + w - 78, y: yy + 2, w: 60, h: touch.active ? 28 : 16 }, learned ? spell.cost + ' MANA' : 'Sealed', () => {
        cast(i);
        closeAll();
      }, learned && mana >= spell.cost);
    }
    return;
  }
  const first: [boolean, string][] = [
    [!!count('Brass Key'), "Find Mara's Brass Key in the quay chest."],
    [!!gate.open, 'Open the Sanctuary above the causeway.'],
    [!!count('Sanctuary Key'), 'Recover the silver Sanctuary Key.'],
    [!boss.body.hp, 'Defeat the Tide Revenant on the Barrow dais.'],
    [returned || !!count('Tidebell'), 'Open the reliquary and take the Tidebell.'],
    [returned, 'Return the Tidebell to Ivo.'],
  ];
  const second: [boolean, string][] = [
    [descended, 'Descend the crypt stair inside the Sanctuary.'],
    [!!winch.open, 'Leap the causeway and raise the portcullis.'],
    [!knight.body.hp, 'Defeat the Abyssal Knight in the Belfry Vault.'],
    [tempestLearned, 'Learn Tempest Arc from the Belfry Tome or Ivo.'],
    [clapperReturned || !!count('Sunken Bell Clapper'), 'Recover the Sunken Bell Clapper.'],
    [clapperReturned, 'Return the Clapper to Ivo.'],
  ];
  function chapter(title: string, top: number, tasks: [boolean, string][]) {
    label(title, x + 17, y + top, '#e4c68b');
    const next = tasks.findIndex(([done]) => !done);
    tasks.forEach(([done, task], i) => label((done ? '+' : i === next ? '>' : '-') + '  ' + task,
      x + 17, y + top + 14 + i * 10, done ? '#a3c792' : i === next ? '#f3e1be' : '#9fa3a2'));
  }
  chapter('CHAPTER I  /  THE TIDEBELL' + (returned ? '   COMPLETE' : ''), 31, first);
  chapter('CHAPTER II  /  THE SUNKEN CATACOMBS' + (clapperReturned ? '   COMPLETE' : ''), 108, second);
  label((seaFound ? '+' : '-') + '  Sea stacks / Gilded chest', x + 17, y + 186, seaFound ? '#a3c792' : '#bdad8a');
  if (!touch.active) label('Space jump   F strike   1-4 cast   M spells', x + 17, y + 199, '#a7b7b9');
  const row = { y: y + (touch.active ? 201 : 213), h: touch.active ? 29 : 16 };
  action({ x: x + 17, w: 63, ...row }, touch.active ? 'Save' : 'Save F5', save);
  action({ x: x + 87, w: 63, ...row }, touch.active ? 'Load' : 'Load F9', load);
  action({ x: x + 157, w: 87, ...row }, resetArmed ? 'Confirm reset' : 'Reset', reset);
}

const inspection: Record<Prop['kind'], string> = {
  boat: 'Mara’s ferry. Salt has bleached the oarlocks.',
  fire: 'Dry driftwood crackles over hot coals.',
  ritual: 'Seven candles ring a rune cut deep in the stone.',
  altar: 'Wax pools beneath a salt-stained altar cloth.',
  grave: 'The salt has eaten the name from this grave.',
  column: 'The pillar is carved with faces turned to the sea.',
  barrel: 'A pitch-lined barrel. It smells of herring.',
  box: 'A shipping crate, stamped with a fading crown.',
  chest: 'The sea has scoured its iron bands.',
  gate: 'A brass lock binds the Sanctuary door.',
  stall: 'Kael’s counter is stocked with steel and phials.',
  bollard: 'A mooring post polished smooth by hemp.',
  books: 'A hymn to the tides. The ink has begun to run.',
  oak: 'A wind-bent oak grips the rock.',
  dead: 'Only salt and lichen cling to the dead branches.',
  boulder: 'A wedge of stone furred with salt.',
  fungi: 'Amber caps crowd the wet stone.',
  brazier: 'The brazier burns with a resinous flame.',
  wallX: 'Pale mortar binds the Sanctuary stones.',
  wallY: 'Pale mortar binds the hewn stones.',
  wallFront: 'Pale mortar binds the Sanctuary stones.',
  stairs: 'The stone stairs vanish into darkness.',
  sarcophagus: 'The knight on the lid has no name.',
  portcullis: 'An iron winch controls these bars.',
  lever: 'The winch raises the Belfry portcullis.',
  tome: 'A storm-calling rite is written here.',
  roof: 'Heavy slates cover the Sanctuary.',
  web: 'Webs fill the cracks in the old stones.',
};
const bounds: Partial<Record<Prop['kind'], [number, number]>> = {
  boat: [28, 23], chest: [14, 25], gate: [15, 51], stall: [23, 43], fire: [11, 18], column: [9, 45],
  ritual: [17, 12], altar: [12, 23], grave: [7, 17], brazier: [9, 32], oak: [28, 61], dead: [25, 56],
  box: [8, 14], barrel: [7, 13], wallX: [11, 32], wallY: [11, 32], wallFront: [13, 35],
  stairs: [15, 27], portcullis: [25, 47], lever: [9, 18], sarcophagus: [15, 15], tome: [10, 21],
};
const depth = (p: Anchor) => p.x + p.y + p.z * .012;

function draw(dt: number) {
  const aim = cameraAt(hero), blend = 1 - Math.exp(-dt * 9);
  camera.x += (aim.x - camera.x) * blend;
  camera.y += (aim.y - camera.y) * blend;
  const recoil = clamp((punch.until - last) / 110, 0, 1);
  Object.assign(view, { x: Math.round(camera.x + punch.x * recoil), y: Math.round(camera.y + punch.y * recoil) });
  const dungeon = zone === 'catacombs', enemies = zoneEnemies[zone];
  drawGround(view, time, dungeon);
  const layers: { depth: number; paint: () => void }[] = [], lights: Light[] = [];
  for (const o of zoneProps[zone]) {
    const p = project(o.x, o.y, o.z), x = p.x + view.x, y = p.y + view.y;
    if (x < -110 || x > width + 110 || y < -22 || y > height + 105) continue;
    layers.push({ depth: depth(o) + (o.kind === 'roof' ? 6.4 : 0), paint: () => {
      g.globalAlpha = o.cutaway ? fade : 1;
      drawProp(o, view, time);
      g.globalAlpha = 1;
    } });
    const r = o.kind === 'fire' ? 88 : o.kind === 'brazier' ? dungeon ? 64 : 66 :
      o.kind === 'ritual' ? 40 : o.kind === 'altar' && insideLast ? 60 : 0;
    if (r) lights.push({ x, y: y - (o.kind === 'brazier' || o.kind === 'altar' ? 17 : 6),
      radius: r + Math.sin(time * 8 + o.x) * 2.6, strength: o.kind === 'ritual' ? .82 : 1.44 });
  }
  for (const a of [hero, ...(dungeon ? [] : townspeople), ...enemies.map(e => e.body)]) {
    const p = screen(a, view);
    if (p.x < -40 || p.x > width + 40 || p.y < -10 || p.y > height + 50) continue;
    const e = enemies.find(e => e.body === a);
    layers.push({ depth: depth(a), paint: () => {
      if (a === selected?.body && a.hp) oval(p.x, p.y, 12, 4, '#815b4c');
      person(p.x, p.y, a, a === hero && combat, a === hero ? air : 0, a === hero ? gear : undefined);
      if (e && !e.claimed && !a.hp) {
        oval(p.x + 12, p.y + 1, 4, 3, '#886044');
        rect(p.x + 13, p.y - 2, 2, 2, '#e7c28d');
      }
    } });
  }
  layers.sort((a, b) => a.depth - b.depth);
  for (const layer of layers) layer.paint();

  const me = screen(hero, view);
  if (gear.light || light || blessed) lights.push({
    x: me.x, y: me.y - 21 - air, radius: light ? 94 : gear.light ? items[gear.light].power ?? 55 : 29,
    strength: light ? 1.52 : gear.light ? 1.16 : .57,
  });
  for (const bolt of projectiles) {
    const p = project(bolt.p.x, bolt.p.y, bolt.z + 21);
    lights.push({ x: view.x + p.x, y: view.y + p.y, radius: 39, strength: 1.46 });
  }
  for (const spark of sparks) {
    if (spark.kind !== 'fire') continue;
    const p = project(spark.p.x, spark.p.y, spark.z);
    lights.push({ x: view.x + p.x, y: view.y + p.y, radius: 53 - spark.age * 70,
      strength: 1.6 * (1 - spark.age / bursts.fire.life) });
  }
  if (arc) {
    const p = project(arc.to.x, arc.to.y, arc.to.z);
    lights.push({ x: view.x + p.x, y: view.y + p.y, radius: 62, strength: 1.25 * (1 - arc.age / .38) });
  }
  lighting(dark, lights, view);
  if (arc) {
    const from = project(arc.from.x, arc.from.y, arc.from.z), to = project(arc.to.x, arc.to.y, arc.to.z);
    let point = from;
    g.globalAlpha = Math.min(1, (1 - arc.age / .38) * 2.2);
    const segments = 8;
    for (let i = 1; i <= segments; i++) {
      const t = i / segments, offset = i === segments ? 0 : Math.sin(i * 13 + Math.floor(arc.age * 27)) * 10;
      const next = { x: from.x + (to.x - from.x) * t + offset * .42,
        y: from.y + (to.y - from.y) * t + offset };
      line('#408dcc', view.x + point.x, view.y + point.y, view.x + next.x, view.y + next.y, 4);
      line('#e3fdff', view.x + point.x, view.y + point.y, view.x + next.x, view.y + next.y, 1);
      if (i % 3 === 0) line('#86d8ff', view.x + next.x, view.y + next.y,
        view.x + next.x + 8, view.y + next.y + offset * 1.5);
      point = next;
    }
    g.globalAlpha = 1;
  }
  if (hero.swing && gear.weapon) slash(me.x, me.y - air, hero.direction, 1 - hero.swing / swingLength);
  for (const bolt of projectiles) {
    const p = project(bolt.p.x, bolt.p.y, bolt.z + 21), x = view.x + p.x, y = view.y + p.y;
    for (let i = 5; i >= 1; i--) {
      const tail = project(bolt.p.x - bolt.v.x * i * .011, bolt.p.y - bolt.v.y * i * .011, bolt.z + 21);
      oval(view.x + tail.x, view.y + tail.y, 2 + (5 - i) / 2, 1 + (5 - i) / 2,
        ['#833e38', '#b15c39', '#ce683d', '#fa9e46', '#ffd37e'][5 - i]);
    }
    oval(x, y, 4, 3, '#ffbd56');
    rect(x - 1, y - 1, 3, 2, '#fff3ae');
  }
  for (const s of sparks) {
    const p = project(s.p.x, s.p.y, s.z);
    const { life, count, speed, colors } = bursts[s.kind];
    const progress = s.age / life;
    g.globalAlpha = Math.min(1, (1 - progress) * 2.8);
    for (let i = 0; i < count; i++) {
      const angle = i * 2.39996 + s.p.x;
      const movement = (2 + s.age * speed) * (.62 + i % 5 * .16);
      const x = view.x + p.x + Math.cos(angle) * movement;
      const lift = s.kind === 'ichor' ? 27 * s.age - 139 * s.age ** 2 :
        s.kind === 'mend' ? 12 + movement : movement * .37;
      const y = view.y + p.y + Math.sin(angle) * movement * .48 - lift;
      const size = i % 4 === 0 && progress < .55 ? 2 : 1;
      rect(x, y, size, size, colors[i % colors.length]);
    }
  }
  g.globalAlpha = 1;
  const floatingLabels: Box[] = [];
  for (const e of enemies) {
    const a = e.body;
    if (!a.hp || a.hp === e.max && !e.windup && e !== selected && !(isBoss(e) && e.noticed)) continue;
    const p = screen(a, view), y = p.y - (isBoss(e) ? 57 : 51), w = isBoss(e) ? 31 : 23;
    if (a.hp < e.max) {
      rect(p.x - w / 2, y, w, 5, '#211c2b');
      rect(p.x - w / 2 + 1, y + 1, Math.ceil((w - 2) * a.hp / e.max), 3, '#b45e54');
      rect(p.x - w / 2 + 1, y + 1, Math.ceil((w - 2) * a.hp / e.max), 1, '#ed9580');
    }
    if (a.hp < e.max) floatingLabels.push({ x: p.x - w / 2, y, w, h: 5 });
    const name = foeNames[a.role];
    if (name && (e === selected || isBoss(e) && e.noticed)) {
      label(name, p.x, y - 10, '#e6c997', 10, 'center');
      floatingLabels.push({ x: p.x - textWidth(name) / 2, y: y - 10, w: textWidth(name), h: 9 });
    }
    if (e.windup) {
      label('!', p.x, y - 23, '#ffe197', 14, 'center');
      floatingLabels.push({ x: p.x - 4, y: y - 24, w: 8, h: 16 });
    }
  }

  for (const m of messages) {
    if (isModal()) break;
    const p = project(m.anchor.x, m.anchor.y, m.anchor.z);
    g.globalAlpha = Math.min(1, (2.4 - m.age) * 2.8);
    const w = textWidth(m.text) + 4, xx = clamp(view.x + p.x + m.shift, 8 + w / 2, width - 8 - w / 2);
    const box = { x: xx - w / 2, y: view.y + p.y - m.lift - m.age * 13, w, h: 9 };
    while (floatingLabels.some(b => box.x < b.x + b.w && box.x + w > b.x && box.y < b.y + b.h && box.y + box.h > b.y)) box.y -= 9;
    if (box.y < 9 || box.y > height - 9) continue;
    floatingLabels.push(box);
    label(m.text, xx, box.y, m.color, 10, 'center');
  }
  g.globalAlpha = 1;

  controls = [];
  paintDialogue();
  if (overlay) paintBook(overlay);
  if (paperOpen) {
    const weight = bag.reduce((sum, i) => sum + i.count * (items[i.item].weight ?? 0), 0) +
      Object.values(gear).reduce((sum, item) => sum + (item && !count(item) ? items[item].weight ?? 0 : 0), 0);
    equipment(gear, hero.hp, mana, xp, armor(), weight, mouse, touch.active);
    slotHint(gear, mouse);
    gearSlots.forEach((slot, i) => {
      const item = gear[slot];
      if (item) controls.push({ ...slotBox(i), run: () => {
        if (!count(item)) add(item);
        gear[slot] = null;
        sound('item');
      } });
    });
    controls.push({ ...bagLatch, run: () => { packOpen = !packOpen; } }, { ...closeBox(paper, touch.active), run: () => { paperOpen = false; } });
  }
  if (packOpen) {
    inventory(bag, gear, mouse, drag?.moved ? drag.entry : undefined, touch.active);
    controls.push({ ...closeBox(pack, touch.active), run: () => { packOpen = false; } });
  }
  const district = dungeon ? hero.x >= 27 ? 'Submerged Belfry Vault' : 'The Sunken Catacombs' : insideLast ? 'Gothic Sanctuary' : hero.x >= 37 ? 'The Black Ridge' : hero.x >= 24 ? 'Sunken Barrow' :
    hero.x >= 13 ? 'Upper Courtyard' : hero.y >= 19 && hero.x < 9.2 ? 'Sea Stacks' : 'Saltwake Landing';
  label(district, 11, 11, '#ebcea0');
  if (!touch.active) label(combat ? 'F strike   1 flame   2 mend   3 light' + (tempestLearned ? '   4 arc' : '') :
    clapperReturned ? 'Chapter II complete   J chronicle' : 'J chronicle   B gear   I pack   Space jump',
    11, height - 16, '#cdbfa6');
  vitals(hero.hp, mana);
  if (time < bannerUntil) label(banner, width / 2, 13, '#ffe0a1', 12, 'center');
  if (mouse.shown) cursor(mouse, me, !isModal() && combat);
}

function frame(now: number) {
  const dt = last ? clamp((now - Math.max(last, frozenUntil)) / 1000, 0, .047) : 0;
  last = now;
  if (dt) {
    time += dt;
    update(dt);
  }
  touch.setModal(isModal());
  draw(now < frozenUntil ? 0 : dt);
  requestAnimationFrame(frame);
}

function pointer(e: MouseEvent) {
  const b = canvas.getBoundingClientRect();
  mouse.x = Math.floor((e.clientX - b.left) * width / b.width);
  mouse.y = Math.floor((e.clientY - b.top) * height / b.height);
  mouse.shown = (e as PointerEvent).pointerType !== 'touch';
}

function hits(a: Actor, fallen = false, padding = 0) {
  const p = screen(a, view);
  return Math.abs(mouse.x - p.x) < (fallen ? 16 : 11) + padding &&
    mouse.y > p.y - (fallen ? 7 : 49) - padding && mouse.y < p.y + 6 + padding;
}

function pointedEnemy(padding = 0) {
  return zoneEnemies[zone].filter(e => e.body.hp > 0 && hits(e.body, false, padding)).sort((a, b) => depth(b.body) - depth(a.body))[0];
}

function pointedLocal(padding = 0) {
  if (zone !== 'headland') return;
  return townspeople.filter(a => hits(a, false, padding)).sort((a, b) => depth(b) - depth(a))[0];
}

function pointedCorpse(padding = 0) {
  return zoneEnemies[zone].find(e => !e.body.hp && !e.claimed && hits(e.body, true, padding));
}

const actionable = (p: Prop) => ['gate', 'chest', 'stairs', 'lever', 'tome', 'portcullis'].includes(p.kind);
const propVisible = (p: Prop) => p.kind !== 'roof' && !(insideLast && p.cutaway) &&
  !(!insideLast && (['altar', 'books'].includes(p.kind) || p.id === 'sanctuary' || p === cryptStair));

function padded(b: Box, n: number): Box {
  return { x: b.x - n, y: b.y - n, w: b.w + 2 * n, h: b.h + 2 * n };
}

function pointedProp(padding = 0) {
  return zoneProps[zone].filter(p => {
    if (!propVisible(p) || padding && !actionable(p)) return false;
    const at = project(p.x, p.y, p.z), [w, h] = bounds[p.kind] ?? [6, 12];
    return within(mouse, padded({ x: at.x + view.x - w, y: at.y + view.y - h, w: 2 * w, h: h + 7 }, padding));
  }).sort((a, b) => Number(actionable(b)) - Number(actionable(a)) || depth(b) - depth(a))[0];
}

function walkToPointer() {
  const target = unproject(mouse.x, mouse.y, view);
  stop();
  walkTo({ ...target, z: maps[zone].terrain(target.x, target.y) ?? hero.z });
}

function interact(at: Anchor, run: () => void) {
  stop();
  if (leap) return;
  if (distance(hero, at) < 1.52 && Math.abs(hero.z - at.z) <= 6) run();
  else walkTo(at, run);
}

function closeAll() {
  paperOpen = packOpen = resetArmed = false;
  overlay = dialogue = drag = steer = null;
}

function itemAtMouse(isTouch = false) {
  const topmost = bag.slice().reverse().find(entry => within(mouse, itemBox(entry)));
  if (topmost || !isTouch) return topmost;
  const centre = { x: mouse.x - pocket.x, y: mouse.y - pocket.y };
  return bag.filter(entry => within(mouse, padded(itemBox(entry), 6)))
    .sort((a, b) => distance(centre, a) - distance(centre, b))[0];
}

canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') {
    if (canvasTouch?.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - canvasTouch.x, e.clientY - canvasTouch.y) > 6) canvasTouch.moved = true;
  }
  pointer(e);
  if (steer?.id === e.pointerId) {
    if (!(e.buttons & (steer.button === 2 ? 2 : 1))) steer = null;
    else if (distance(mouse, steer.origin) > 4) steer.dragged = true;
  }
  if (drag?.id === e.pointerId && (e.pointerType === 'touch' ? canvasTouch?.moved : distance(mouse, drag.start) > 3)) drag.moved = true;
});
canvas.addEventListener('pointerleave', () => { mouse.shown = false; });
canvas.addEventListener('pointerdown', e => {
  const isTouch = e.pointerType === 'touch';
  if (isTouch && canvasTouch) return;
  pointer(e);
  unlock();
  swallowClick = false;
  suppressTouchClick = isTouch;
  if (isTouch) {
    canvasTouch = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
    canvas.setPointerCapture(e.pointerId);
  }
  if (!isTouch && !isModal() && !steer && (e.button === 2 || e.button === 0 &&
    !hits(hero) && !pointedLocal() && !pointedEnemy() && !pointedCorpse() && !pointedProp())) {
    stop();
    steer = { id: e.pointerId, button: e.button, since: performance.now(), origin: { ...mouse }, dragged: false };
    canvas.setPointerCapture(e.pointerId);
    return;
  }
  if (e.button !== 0 || !packOpen || !within(mouse, padded(pocket, isTouch ? 6 : 0))) return;
  const entry = itemAtMouse(isTouch);
  if (!entry) return;
  drag = { id: e.pointerId, entry, start: { ...mouse }, moved: false };
  canvas.setPointerCapture(e.pointerId);
});
function cancelPointer(e: PointerEvent) {
  if (canvasTouch?.id === e.pointerId) canvasTouch = null;
  if (drag?.id === e.pointerId) drag = null;
  if (steer?.id === e.pointerId) steer = null;
}
canvas.addEventListener('lostpointercapture', cancelPointer);
canvas.addEventListener('pointercancel', cancelPointer);
canvas.addEventListener('pointerup', e => {
  if (e.pointerType === 'touch') {
    if (canvasTouch?.id !== e.pointerId) return;
    const moved = canvasTouch.moved || Math.hypot(e.clientX - canvasTouch.x, e.clientY - canvasTouch.y) > 6;
    canvasTouch = null;
    pointer(e);
    const entry = drag?.id === e.pointerId ? drag.entry : undefined;
    drag = null;
    if (!moved) primaryAction(true);
    else if (entry) drop(entry);
    return;
  }
  if (steer?.id === e.pointerId) {
    pointer(e);
    const { button, since, dragged } = steer;
    steer = null;
    if (button === 0) {
      swallowClick = true;
      if (!dragged && performance.now() - since < 180 && !isModal() && !leap) walkToPointer();
    }
  }
  if (!drag || drag.id !== e.pointerId) return;
  pointer(e);
  const { entry, moved } = drag;
  drag = null;
  if (!moved) return;
  swallowClick = true;
  drop(entry);
});

function drop(entry: Pack) {
  if (!bag.includes(entry)) return;
  if (within(mouse, pocket)) {
    entry.x = clamp(mouse.x - pocket.x, 10, pocket.w - 10);
    entry.y = clamp(mouse.y - pocket.y, 10, pocket.h - 10);
    bag.splice(bag.indexOf(entry), 1);
    bag.push(entry);
    sound('item');
  } else if (paperOpen && within(mouse, paper) && items[entry.item].slot) use(entry, false);
}

canvas.addEventListener('click', e => {
  if (suppressTouchClick || (e as PointerEvent).pointerType === 'touch') return;
  pointer(e);
  if (!swallowClick) primaryAction(false);
});

function primaryAction(isTouch: boolean) {
  const hit = controls.find(b => within(mouse, b)) ?? (isTouch ? controls
    .filter(b => within(mouse, padded(b, 9)))
    .sort((a, b) => boxDistance(a) - boxDistance(b))[0] : undefined);
  if (hit) { hit.run(); return; }
  if (packOpen && within(mouse, pack)) {
    const entry = itemAtMouse(isTouch);
    if (entry) use(entry);
    return;
  }
  if (paperOpen && within(mouse, paper) || overlay && within(mouse, book)) return;
  if (isModal()) { closeAll(); return; }

  let npc = pointedLocal(), enemy = pointedEnemy(), fallen = pointedCorpse(), mark = pointedProp();
  if (isTouch && !npc && !enemy && !fallen && (!mark || !actionable(mark))) {
    npc = pointedLocal(7);
    enemy = pointedEnemy(7);
    fallen = pointedCorpse(7);
    mark = pointedProp(7) ?? mark;
  }
  if (enemy && (!npc || depth(enemy.body) > depth(npc))) {
    if (leap) return;
    stop();
    combat = true;
    selected = enemy;
    if (distance(hero, enemy.body) < 1.52) strike(enemy);
    return;
  }
  if (npc) { interact(npc, () => speak(npc)); return; }
  if (fallen) {
    interact(fallen.body, () => {
      fallen.claimed = true;
      add('Crowns', fallen.crowns);
      if (fallen.body.role === 'stalker') add('Mana Phial');
      if (fallen === boss) add('Healing Tonic', 2);
      if (fallen === knight) {
        add('Runed Greatsword');
        announce('Runed Greatsword recovered.');
      }
      say('+' + fallen.crowns + ' crowns', fallen.body);
      sound('item');
    });
    return;
  }
  if (mark) {
    if (mark.kind === 'gate' && mark.open) {
      say(inspection.gate.replace('binds', 'once bound'), mark);
      const doorway = { x: gate.x, y: 8.25, z: gate.z };
      stop();
      if (!leap) walkTo(doorway);
    } else if (actionable(mark)) interact(mark, () => open(mark));
    else say(inspection[mark.kind].replaceAll('’', "'"), mark);
    return;
  }
  if (!hits(hero) && !leap) walkToPointer();

  function boxDistance(b: Box) {
    return Math.hypot(mouse.x - clamp(mouse.x, b.x, b.x + b.w), mouse.y - clamp(mouse.y, b.y, b.y + b.h));
  }
}

function act() {
  if (leap) return;
  const nearest = (a: Anchor, b: Anchor) => distance(hero, a) - distance(hero, b);
  const foes = zoneEnemies[zone].filter(e => e.body.hp > 0 && Math.abs(hero.z - e.body.z) <= 5)
    .sort((a, b) => nearest(a.body, b.body));
  const enemy = foes[0];
  if (enemy && distance(hero, enemy.body) <= (combat ? 3.4 : 1.52)) { strike(enemy); return; }
  const objects = zoneProps[zone].filter(p => actionable(p) && propVisible(p) && !(p.kind === 'chest' && p.open));
  const locals = zone === 'headland' ? townspeople : [];
  const target = [...objects, ...locals].filter(p => distance(hero, p) < 2.15 && Math.abs(hero.z - p.z) <= 6)
    .sort(nearest)[0];
  if (target) interact(target, () => 'kind' in target ? open(target) : speak(target));
  else strike(enemy);
}

canvas.addEventListener('dblclick', e => {
  if (suppressTouchClick) return;
  pointer(e);
  if (!isModal() && hits(hero)) { stop(); paperOpen = true; }
});

window.addEventListener('keydown', e => {
  const key = e.key.toLowerCase();
  if ((key === ' ' || key === 'enter') && e.target instanceof HTMLButtonElement && e.target.closest('.touch-ui')) return;
  if (key === ' ' || key.startsWith('arrow') || key === 'f5' || key === 'f9') e.preventDefault();
  keys.add(key);
  if (e.repeat) return;
  unlock();
  command(key);
});

function command(key: string) {
  if (key === 'f5') save();
  if (key === 'f9') load();
  if (key === 'l') night = !night;
  if (key === 'u') { toggleSound(); announce(muted ? 'Sound off' : 'Sound on'); }
  if (key === 'escape') { closeAll(); stop(); }
  if (key === 'b' || key === 'i') {
    if (leap) return;
    overlay = dialogue = steer = null;
    if (key === 'b') paperOpen = !paperOpen;
    else packOpen = !packOpen;
    stop();
  }
  if (key === 'j' || key === 'm') {
    if (leap) return;
    const next = key === 'j' ? 'chronicle' : 'spells', open = overlay !== next;
    closeAll();
    if (open) overlay = next;
    stop();
  }
  if (isModal()) return;
  if (key === 'act') act();
  if (key === 'c') { combat = !combat; if (!combat) stop(); }
  if (key === 'f' || key === 'enter') strike(selected);
  if (key === ' ') beginJump();
  if (['1', '2', '3', '4'].includes(key)) cast(Number(key) - 1);
}
window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => { keys.clear(); drag = steer = canvasTouch = null; });

requestAnimationFrame(frame);
