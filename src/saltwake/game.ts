import { canvas, g, label, oval, rect } from './draw';
import { person, screen, type Actor, type Role } from './people';
import { drawProp } from './props-art';
import { muted, sound, toggleSound, unlock } from './sound';
import { drawGround } from './terrain-art';
import { bagLatch, cursor, equipment, inventory, lighting, pack, paper, slots, vitals, within, type Item, type Pack } from './ui';
import { canStep, clamp, distance, ground, height, inside, origin, project, props, route, terrain, unproject, width,
  type Point, type Prop } from './world';

const actor = (role: Role, x: number, y: number, hp: number, direction: number): Actor =>
  ({ role, x, y, hp, direction, z: terrain(x, y) ?? 0, gait: 0, swing: 0, flash: 0 });
const start = { x: 8.65, y: 14.1 };
const hero = actor('warden', start.x, start.y, 60, 3);
const ferrier = actor('ferrier', 6.15, 11.86, 100, 7);
const keeper = actor('keeper', 15.1, 13.15, 100, 1);
const locals = [ferrier, keeper];
const drowned = [[20.4, 12.1], [22, 13.4], [23.1, 11.85]].map(([x, y], i) => ({
  body: actor('drowned', x, y, 32, 1 + i),
  home: { x, y },
  cooldown: i * .34,
}));
const inventoryItems: Pack[] = [
  { item: 'Tonic', count: 2 }, { item: 'Bread', count: 2 }, { item: 'Crowns', count: 8 },
  { item: 'Bone charm', count: 1 }, { item: 'Torch', count: 1 },
];
const view = { ...origin };
const camera = { ...origin };
const keys = new Set<string>();
const mouse = { x: 0, y: 0, shown: false };
type Dialogue = { actor: Actor; line: string };
type Message = { actor: Actor | Prop; text: string; age: number; color: string };
let path: Point[] = [], pending: { target: Point; run: () => void } | null = null;
let selected: Actor | undefined;
let dialogue: Dialogue | null = null;
let messages: Message[] = [];
let replies: { x: number; y: number; w: number; h: number; run: () => void }[] = [];
let paperOpen = false, packOpen = false, combat = false, night = false;
let jumps = 0, jump = 0, jumpOrigin = 0, mana = 30, xp = 0, torch = 0, fade = 1, dark = .11;
let last = 0, time = 0, swingCooldown = 0, stepClock = 0, crackleClock = 0, insideLast = false;
let picked = -1;
let drag: { id: number; from: number; x: number; y: number; moved: boolean } | null = null;
let swallowClick = false;

function say(text: string, point: Actor | Prop = hero, color = '#f1cc8d') {
  messages.push({ actor: point, text, color, age: 0 });
}

function itemCount(item: Item) { return inventoryItems.find(i => i?.item === item)?.count ?? 0; }
function addItem(item: Item, count = 1) {
  const existing = inventoryItems.find(i => i?.item === item);
  if (existing) existing.count += count;
  else {
    const free = slots.findIndex((_, i) => !inventoryItems[i]);
    if (free < 0) return;
    inventoryItems[free] = { item, count };
  }
}

function useItem(index: number) {
  const entry = inventoryItems[index];
  if (!entry) return;
  picked = index;
  if (entry.item === 'Torch') {
    torch = torch > 0 ? 0 : 45;
    sound('flame');
    return;
  }
  if (entry.item !== 'Tonic' && entry.item !== 'Bread') return;
  if (hero.hp === 60) return;
  hero.hp = Math.min(60, hero.hp + (entry.item === 'Tonic' ? 24 : 9));
  if (--entry.count === 0) {
    delete inventoryItems[index];
    picked = -1;
  }
  sound('item');
}

function heading(a: Actor, dx: number, dy: number) {
  const p = project(dx * 20, dy * 20);
  if (p.x || p.y) a.direction = (8 + Math.round(Math.atan2(p.x, p.y) / (Math.PI / 4))) % 8;
}

function move(a: Actor, dx: number, dy: number, dt: number, speed: number, rise: number) {
  const len = Math.hypot(dx, dy);
  if (len < .001) return false;
  heading(a, dx, dy);
  const stride = Math.min(speed * dt, len);
  const x = dx / len * stride, y = dy / len * stride;
  const z = ground(a) ?? a.z;
  for (const p of [{ x: a.x + x, y: a.y + y }, { x: a.x + x, y: a.y }, { x: a.x, y: a.y + y }]) {
    if (p.x === a.x && p.y === a.y || !canStep(a, p, z, rise)) continue;
    a.x = p.x;
    a.y = p.y;
    a.gait += dt * (speed > 3.8 ? 21 : 14);
    return true;
  }
  return false;
}

function walkTo(target: Point, run?: () => void) {
  path = route(hero, target);
  pending = run ? { target, run } : null;
}

function fight(target?: Actor) {
  if (hero.swing > 0 || swingCooldown > 0 || hero.hp <= 0) return;
  combat = true;
  const foe = target ?? drowned.map(g => g.body).filter(g => g.hp > 0)
    .sort((a, b) => distance(a, hero) - distance(b, hero))[0];
  hero.swing = .33;
  swingCooldown = .46;
  sound('sword');
  if (!foe || foe.hp <= 0 || distance(foe, hero) > 1.5 || Math.abs(foe.z - hero.z) > 5) return;
  heading(hero, foe.x - hero.x, foe.y - hero.y);
  const damage = 11 + Math.floor(xp / 30) * 2 + Math.floor(time * 37) % 3;
  foe.hp = Math.max(0, foe.hp - damage);
  foe.flash = .18;
  say(`−${damage}`, foe, '#ffac80');
  sound('hit');
  if (!foe.hp) {
    xp += 16;
    addItem('Crowns', 3);
    say('+16 XP   +3 crowns', foe, '#e6ce91');
    selected = undefined;
  }
}

function requestAttack(foe: Actor) {
  combat = true;
  selected = foe;
  if (distance(hero, foe) <= 1.45) {
    path = [];
    pending = null;
    fight(foe);
  } else walkTo(foe);
}

function speak(npc: Actor) {
  const name = npc === ferrier ? 'Mara, tide tender' : 'Ivo, bell keeper';
  dialogue = {
    actor: npc,
    line: npc === ferrier ? 'Hear that? The bell is ringing under the sea.' : 'The drowned still heed the little bell.',
  };
  heading(npc, hero.x - npc.x, hero.y - npc.y);
  say(name, npc, '#e5c693');
}

function openChest(chest: Prop) {
  if (chest.open) {
    say('Empty.', chest);
    return;
  }
  if (chest.id === 'relic' && !itemCount('Brass key')) {
    say('A brass lock. The sanctuary may hold its key.', chest);
    sound('door');
    return;
  }
  chest.open = true;
  sound('chest');
  if (chest.id === 'sanctuary') {
    addItem('Brass key');
    addItem('Tonic');
    say('Brass key and healing tonic', chest);
  } else {
    addItem('Tidebell');
    xp += 25;
    mana = Math.max(0, mana - 8);
    say('The tidebell is yours.', chest, '#acd9bf');
  }
}

function update(dt: number) {
  if (hero.hp <= 0) {
    Object.assign(hero, start, { hp: 60, z: 0, flash: 0, swing: 0 });
    mana = 30;
    jumps = jump = 0;
    path = [];
    pending = null;
    combat = false;
    selected = undefined;
    say('The tide carried you back.', hero);
  }
  const active = !(paperOpen || packOpen || dialogue);
  let dx = 0, dy = 0;
  if (active) {
    const horizontal = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'));
    const vertical = Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'));
    if (horizontal || vertical) {
      dx = horizontal + vertical;
      dy = vertical - horizontal;
      path = [];
      pending = null;
      selected = undefined;
    } else {
      if (selected && selected.hp > 0 && combat && distance(hero, selected) > 1.4 && !path.length) path = route(hero, selected);
      while (path.length && distance(hero, path[0]) < .035) path.shift();
      if (path.length) {
        dx = path[0].x - hero.x;
        dy = path[0].y - hero.y;
      }
    }
  }
  if (jumps > 0) {
    jumps += dt;
    jump = Math.max(0, 4 * 20 * (jumps / .72) * (1 - jumps / .72) + jumpOrigin - hero.z);
    if (jumps >= .36 && jump <= .15) {
      jumps = jump = 0;
      sound('land');
    }
  }
  const speed = keys.has('shift') ? 6.1 : 4.15;
  if (move(hero, dx, dy, dt, speed, jump >= 8 ? 8 : 4)) {
    stepClock -= dt;
    if (!jumps && stepClock <= 0) {
      sound('step');
      stepClock = speed > 5 ? .18 : .26;
    }
  } else {
    hero.gait = 0;
    if (dt > 0 && path.length && active && (dx || dy)) path = [];
  }
  const nextHeight = ground(hero) ?? hero.z;
  hero.z += clamp(nextHeight - hero.z, -dt * 52, dt * 52);
  if (active && pending && distance(hero, pending.target) < 1.53) {
    const { run } = pending;
    pending = null;
    path = [];
    run();
  }
  if (pending && !path.length) pending = null;
  if (active && selected && selected.hp > 0 && distance(hero, selected) < 1.42 && !jumps) {
    path = [];
    fight(selected);
  }

  const isInside = inside(hero);
  if (isInside !== insideLast) sound('door');
  insideLast = isInside;
  fade += clamp((isInside ? .09 : 1) - fade, -dt * 3.6, dt * 3.6);
  dark += clamp((night ? .68 : .11) - dark, -dt * 2, dt * 2);
  torch = Math.max(0, torch - dt);
  swingCooldown = Math.max(0, swingCooldown - dt);
  for (const a of [hero, ...drowned.map(g => g.body)]) {
    a.swing = Math.max(0, a.swing - dt);
    a.flash = Math.max(0, a.flash - dt);
  }
  if (active) for (const [i, ghoul] of drowned.entries()) {
    const a = ghoul.body;
    if (a.hp <= 0) continue;
    const inRange = distance(a, hero) < (combat ? 4.0 : 2.2) && distance(hero, ghoul.home) < 5;
    const target = inRange ? hero : {
      x: ghoul.home.x + .62 * Math.cos(time * .6 + i),
      y: ghoul.home.y + .62 * Math.sin(time * .6 + i),
    };
    ghoul.cooldown = Math.max(0, ghoul.cooldown - dt);
    if (inRange && distance(a, hero) < 1.02 && Math.abs(hero.z - a.z) < 5) {
      a.gait = 0;
      heading(a, hero.x - a.x, hero.y - a.y);
      if (!ghoul.cooldown && hero.hp > 0 && jump < 7) {
        a.swing = .33;
        hero.hp = Math.max(0, hero.hp - 5);
        hero.flash = .2;
        ghoul.cooldown = 1.16;
        say('−5', hero, '#e7928b');
        sound('rasp');
      }
    } else if (distance(a, target) < .13 || !move(a, target.x - a.x, target.y - a.y, dt, inRange ? 2.2 : .75, 4)) {
      a.gait = 0;
    }
    a.z = ground(a) ?? a.z;
  }

  messages = messages.filter(m => (m.age += dt) < 2.3);
  crackleClock -= dt;
  if (crackleClock <= 0) {
    const near = Math.min(...props.filter(p => p.kind === 'fire' || p.kind === 'brazier').map(p => distance(hero, p)));
    if (near < 5) sound('flame', (5 - near) / 5);
    crackleClock = .19 + (Math.sin(time * 15.4) + 1) * .18;
  }
}

function drawDialogue() {
  replies = [];
  if (!dialogue) return;
  const who = dialogue.actor, position = screen(who, view);
  const xx = clamp(position.x, 115, width - 115);
  const y = Math.max(9, position.y - 91);
  const rose = who === ferrier ? '#f1bb9b' : '#df9fba';
  label(dialogue.line, xx, y, rose, 12, 'center');
  const choices = [
    { text: 'Who keeps this shore?', response: who === ferrier ? 'Mara. I ferry whatever the sea gives back.' : 'Ivo. I tend the chapel and mind the dead.' },
    { text: 'Where should I go?', response: who === ferrier ? 'Climb the steps and find Ivo by the candles.' : 'Take the chapel key. The tidebell lies east.' },
    { text: 'Farewell.', response: '' },
  ];
  for (const [i, choice] of choices.entries()) {
    const by = y + 16 + i * 11, b = { x: xx - 67, y: by - 1, w: 134, h: 11 };
    const hovered = within(mouse, b);
    if (hovered) rect(b.x, b.y, b.w, b.h, 'rgba(27,24,31,.75)');
    label(choice.text, xx, by, hovered ? '#fff0be' : '#e9d5ad', 9, 'center');
    replies.push({ ...b, run: () => { dialogue = choice.response ? { actor: who, line: choice.response } : null; } });
  }
}

function draw() {
  const offset = project(hero.x, hero.y, hero.z);
  camera.x += (clamp(width * .52 - offset.x, 158, 281) - camera.x) * .09;
  camera.y += (clamp(height * .55 - offset.y, -18, 49) - camera.y) * .09;
  view.x = Math.round(camera.x);
  view.y = Math.round(camera.y);
  drawGround(view, time);
  const layers: { depth: number; paint: () => void }[] = [];
  const lights = [];
  for (const o of props) {
    layers.push({
      depth: o.x + o.y + o.z * .012,
      paint: () => {
        g.globalAlpha = o.cutaway ? fade : 1;
        drawProp(o, view, time);
        g.globalAlpha = 1;
      },
    });
    const spec = o.kind === 'fire' ? [52, .99, 5] : o.kind === 'brazier' ? [48, .91, 17] :
      o.kind === 'ritual' ? [38, .85, 5] : o.kind === 'altar' && insideLast ? [43, .89, 19] : null;
    if (spec) {
      const p = project(o.x, o.y, o.z);
      lights.push({ x: p.x + view.x, y: p.y + view.y - spec[2], radius: spec[0] + Math.sin(time * 7 + o.x) * 3, strength: spec[1] });
    }
  }
  for (const a of [hero, ...locals, ...drowned.map(x => x.body)]) {
    const p = screen(a, view);
    layers.push({ depth: a.x + a.y + a.z * .012, paint: () => {
      if (a === selected && a.hp) oval(p.x, p.y, 12, 4, '#80564c');
      person(p.x, p.y, a, a === hero && combat, a === hero ? jump : 0);
    } });
  }
  layers.sort((a, b) => a.depth - b.depth);
  for (const { paint } of layers) paint();
  const me = screen(hero, view);
  if (torch) lights.push({ x: me.x, y: me.y - 23 - jump, radius: 42, strength: .85 });
  lighting(dark, lights);
  for (const m of messages) {
    if (m.actor === dialogue?.actor) continue;
    const p = project(m.actor.x, m.actor.y, m.actor.z);
    g.globalAlpha = Math.min(1, (2.3 - m.age) * 2.1);
    label(m.text, clamp(view.x + p.x, 75, width - 75),
      Math.max(5, view.y + p.y - ('kind' in m.actor ? 22 : 49) - m.age * 11), m.color, 10, 'center');
  }
  g.globalAlpha = 1;
  drawDialogue();
  if (paperOpen) equipment(hero, mana, xp, inventoryItems.reduce((sum, i) => sum + (i.item === 'Crowns' ? 0 : i.count), 0), mouse);
  if (packOpen) inventory(inventoryItems, mouse, drag?.moved ? drag.from : -1, picked);
  vitals(hero.hp, mana);
  if (mouse.shown) cursor(mouse, me, combat && !paperOpen && !packOpen);
  if (time < 5 && !paperOpen && !packOpen && !dialogue && !combat && !hero.gait) {
    g.globalAlpha = Math.min(1, (5 - time) * 1.7);
    label('SALTWAKE', 19, 20, '#dbc397', 17);
    label('The Bell Below', 20, 38, '#adbac0', 11);
    label('WASD / Click  ·  Space to jump  ·  B for gear', 19, 275, '#bcb7a7', 10);
    g.globalAlpha = 1;
  }
}

function frame(now: number) {
  const dt = last ? Math.min((now - last) / 1000, .047) : 0;
  last = now;
  time += dt;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

function pointer(event: MouseEvent) {
  const r = canvas.getBoundingClientRect();
  mouse.x = Math.floor((event.clientX - r.left) * width / r.width);
  mouse.y = Math.floor((event.clientY - r.top) * height / r.height);
  mouse.shown = true;
}

function hitsActor(a: Actor) {
  if (a.hp <= 0) return false;
  const p = screen(a, view);
  return Math.abs(p.x - mouse.x) < 12 && mouse.y > p.y - 46 && mouse.y < p.y + 4;
}

canvas.addEventListener('pointermove', e => {
  pointer(e);
  if (drag && Math.hypot(mouse.x - drag.x, mouse.y - drag.y) > 4) drag.moved = true;
});
canvas.addEventListener('pointerleave', () => { mouse.shown = false; });
canvas.addEventListener('pointerdown', e => {
  pointer(e);
  unlock();
  swallowClick = false;
  if (e.button !== 0 || !packOpen) return;
  const i = slots.findIndex(slot => within(mouse, slot));
  if (i >= 0 && inventoryItems[i]) {
    drag = { id: e.pointerId, from: i, x: mouse.x, y: mouse.y, moved: false };
    canvas.setPointerCapture(e.pointerId);
  }
});
canvas.addEventListener('pointercancel', () => { drag = null; });
canvas.addEventListener('pointerup', e => {
  if (!drag || drag.id !== e.pointerId) return;
  pointer(e);
  if (drag.moved) {
    swallowClick = true;
    const to = slots.findIndex(slot => within(mouse, slot));
    if (to >= 0 && to !== drag.from) {
      [inventoryItems[to], inventoryItems[drag.from]] = [inventoryItems[drag.from], inventoryItems[to]];
      if (!inventoryItems[drag.from]) delete inventoryItems[drag.from];
      picked = to;
      sound('item');
    }
  }
  drag = null;
});
canvas.addEventListener('click', e => {
  pointer(e);
  if (swallowClick) return;
  if (paperOpen && within(mouse, bagLatch)) {
    packOpen = !packOpen;
    return;
  }
  if (packOpen && within(mouse, pack)) {
    const index = slots.findIndex(slot => within(mouse, slot));
    if (index >= 0) useItem(index);
    return;
  }
  if (paperOpen && within(mouse, paper)) return;
  const reply = replies.find(b => within(mouse, b));
  if (reply) {
    reply.run();
    return;
  }
  if (paperOpen || packOpen || hitsActor(hero)) return;
  if (dialogue) {
    dialogue = null;
    return;
  }
  const hits = [...locals, ...drowned.map(g => g.body)].filter(hitsActor).sort((a, b) => b.x + b.y - a.x - a.y);
  if (hits[0]) {
    if (hits[0].role === 'drowned') requestAttack(hits[0]);
    else {
      selected = undefined;
      const npc = hits[0];
      if (distance(hero, npc) < 2 || Math.abs(hero.z - npc.z) < 5 && distance(hero, npc) < 3) {
        path = [];
        pending = null;
        speak(npc);
      } else walkTo(npc, () => speak(npc));
    }
    return;
  }

  selected = undefined;
  const chest = props.find(p => {
    if (p.kind !== 'chest' || p.id === 'sanctuary' && !insideLast) return false;
    const q = project(p.x, p.y, p.z);
    return within(mouse, { x: q.x + view.x - 9, y: q.y + view.y - 18, w: 19, h: 24 });
  });
  if (chest) {
    if (distance(hero, chest) < 1.53) openChest(chest);
    else walkTo(chest, () => openChest(chest));
  } else {
    walkTo(unproject(mouse.x, mouse.y, view));
    if (combat && !path.length) fight();
  }
});

canvas.addEventListener('dblclick', e => {
  pointer(e);
  if (hitsActor(hero) && !(packOpen && within(mouse, pack))) paperOpen = !paperOpen;
});

window.addEventListener('keydown', e => {
  const key = e.key.toLowerCase();
  if (key === ' ' || key.startsWith('arrow')) e.preventDefault();
  keys.add(key);
  if (e.repeat) return;
  unlock();
  if (key === 'b') paperOpen = !paperOpen;
  if (key === 'i') packOpen = !packOpen;
  if (key === 'l') night = !night;
  if (key === 'u') {
    toggleSound();
    say(muted ? 'Sound off' : 'Sound on');
  }
  if (key === 'escape') {
    paperOpen = packOpen = false;
    dialogue = null;
    selected = undefined;
    pending = null;
    path = [];
  }
  if (paperOpen || packOpen || dialogue) return;
  if (key === 'c') {
    combat = !combat;
    if (!combat) selected = undefined;
  }
  if (key === 'f' || key === 'enter') fight(selected);
  if (key === ' ' && jumps === 0) {
    jumps = .001;
    jumpOrigin = hero.z;
    sound('jump');
  }
});
window.addEventListener('keyup', e => { keys.delete(e.key.toLowerCase()); });
window.addEventListener('blur', () => { keys.clear(); });

requestAnimationFrame(frame);
