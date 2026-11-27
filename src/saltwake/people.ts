import type { Gear } from './items';
import { line, oval, poly, rect } from './draw';
import { actorSprite } from './sprites';
import { project, type Point, type View } from './world';

export type Role = 'warden' | 'ferrier' | 'keeper' | 'peddler' | 'drowned' | 'stalker' | 'revenant' | 'abyssal' | 'catGhoul';
export interface Actor extends Point {
  role: Role;
  z: number;
  direction: number;
  gait: number;
  swing: number;
  flash: number;
  hp: number;
}

export function screen(actor: Actor, view: View) {
  const p = project(actor.x, actor.y, actor.z);
  return { x: p.x + view.x, y: p.y + view.y };
}

export function person(x: number, y: number, a: Actor, guard: boolean, jump = 0, gear?: Gear) {
  if (a.hp > 0) {
    oval(x + 4, y, 10 - jump * .15, 3, jump > 1 ? '#323132' : '#303432');
    oval(x + 1, y, 7 - jump * .13, 2, '#25292b');
  }
  y -= Math.round(jump);
  if (actorSprite(x, y, a)) {
    if (gear?.light) heldTorch(x, y, a);
    return;
  }
  if (a.hp <= 0) {
    const bone = a.role === 'stalker';
    oval(x + 1, y + 2, 15, 4, '#2e232c');
    poly(bone ? '#a29779' : '#3d4940', [x - 13, y + 2, x - 9, y - 5, x + 3, y - 5, x + 10, y - 1, x + 13, y + 4, x + 4, y + 4]);
    poly('#5d6049', [x - 8, y - 2, x + 3, y - 5, x + 8, y - 1, x + 4, y + 1, x - 4, y + 1]);
    rect(x - 11, y - 4, 4, 3, bone ? '#d2cdb1' : '#747b5b');
    line(bone ? '#c3b795' : '#78805f', x - 7, y + 1, x - 2, y + 3, 2);
    line('#28262c', x + 2, y - 3, x + 9, y + 2);
    rect(x - 9, y - 4, 1, 1, '#29262b');
    return;
  }

  const angle = a.direction * Math.PI / 4;
  const side = Math.sin(angle), front = Math.cos(angle);
  const rear = front < -.28, profile = Math.abs(front) < .3;
  const warden = a.role === 'warden';
  const bone = a.role === 'stalker', boss = (a.role === 'revenant' || a.role === 'abyssal');
  const monster = (a.role === 'drowned' || a.role === 'catGhoul') || bone || boss;
  const obsidian = gear?.armor === 'Obsidian Plate';
  const merchant = a.role === 'peddler';
  const hood = a.role === 'keeper';
  const stride = Math.sin(a.gait) * (a.gait ? 4.1 : 0);
  const bob = a.gait ? Number(Math.cos(a.gait * 2) > .4) : 0;
  const lean = monster ? 2 : 0;
  const hp = a.flash > 0;
  const steel = hp ? '#e9cbb3' : obsidian ? '#514d68' : '#899aa2';
  const metalDark = hp ? '#a98e7f' : obsidian ? '#312e44' : '#49545f';
  const metalBright = hp ? '#f7e0b7' : obsidian ? '#968ca4' : '#c1ced1';
  const cloth = warden ? '#9c443b' : boss ? '#4a7585' : bone ? '#a2987a' : hood ? '#784e6f' : merchant ? '#8c6d42' : monster ? '#605e46' : '#618883';
  const dark = warden ? '#462631' : boss ? '#2d435e' : hood ? '#473647' : merchant ? '#55404a' : monster ? '#383e37' : '#33494e';
  const skin = boss ? '#92b6b4' : bone ? '#c7c0a1' : monster ? (hp ? '#dabc87' : '#83946c') : '#be936b';
  const px = (u: number) => x + u;
  const py = (v: number) => y + v - bob;

  for (const s of [-1, 1]) {
    const hip = px(s * 3 + lean), knee = hip + side * 2 + s * stride * .48;
    const foot = px(s * 3 + side * 2 + s * stride);
    const dy = Math.max(0, s * stride) * -.48;
    const leg = warden ? steel : boss ? '#576c82' : bone ? '#aaa082' : monster ? '#6c7858' : '#766f59';
    poly(s === -1 ? metalDark : leg, [hip - 3, py(-17), hip + 2, py(-17), knee + 2, py(-8),
      foot + 2, py(-2 + dy), foot - 2, py(-1 + dy), knee - 2, py(-8)]);
    if (warden || bone || boss) {
      line(warden ? metalBright : skin, knee - 1, py(-9), foot - .5, py(-3 + dy));
      rect(knee - 1, py(-10), 3, 1, warden ? '#687783' : '#d6c6a1');
    }
    poly('#343430', [foot - 2, py(-4 + dy), foot + 2, py(-4 + dy), foot + side * 3 + 2, py(-1 + dy),
      foot + side * 3 + 2, py(dy), foot - 2, py(dy)]);
  }

  if (a.role === 'ferrier') {
    line('#785338', x - 11, y - 34 - bob, x - 12, y + 1, 2);
    line('#b69262', x - 12, y - 34 - bob, x - 13, y);
  }
  const shoulder = lean + side * 2, torsoW = boss ? 9 : profile ? 5 : 7;
  const swing = a.swing > 0 ? Math.sin((1 - a.swing / .33) * Math.PI) : 0;
  const arm = (s: number, far: boolean) => {
    const ax = px(shoulder + s * torsoW);
    const ready = guard || a.swing > 0 || monster;
    const elbow = ax + s * (ready ? 3 : 1) + (ready ? side * 2 : 0);
    const hand = elbow + (ready ? side * (2 + swing * 13) : -s * stride * .38) + swing * s * 10;
    const hy = ready ? -22 - swing * 11 + s * 2 : -17 + s * stride * .5;
    const ay = monster ? -30 : -33;
    poly(warden ? metalDark : dark, [ax - 2, py(ay), ax + 2, py(ay), elbow + 2, py(-25),
      hand + 2, py(hy), hand - 2, py(hy + 2), elbow - 2, py(-24), ax - 3, py(ay + 4)]);
    if (warden) {
      poly(far ? '#817055' : '#b2905b', [ax - 3, py(-33), ax + 1, py(-35), ax + 4, py(-33),
        ax + 5, py(-30), ax - 1, py(-28), ax - 3, py(-30)]);
      line(far ? '#b99d69' : '#d4b984', ax - 2, py(-33), ax + 2, py(-34));
      line(steel, elbow - 1, py(-25), hand, py(hy - 1), 2);
      line('#66462e', ax - 3, py(-30), ax + 4, py(-31));
      rect(ax, py(-34), 2, 1, '#fff0bc');
      if (!far && gear?.shield) {
        const sx = hand + s * 2, sy = py(hy - 4);
        const kite = gear.shield === 'Kite Shield';
        const shield = kite ? '#434c76' : '#34616b';
        poly('#403842', [sx - 7, sy - 4, sx, sy - 8, sx + 7, sy - 5, sx + 6, sy + 5, sx, sy + (kite ? 13 : 8), sx - 6, sy + 5]);
        poly('#bd9a64', [sx - 6, sy - 4, sx, sy - 7, sx + 6, sy - 4, sx + 5, sy + 4, sx, sy + (kite ? 11 : 7), sx - 5, sy + 4]);
        poly(shield, [sx - 4, sy - 3, sx, sy - 5, sx + 4, sy - 3, sx + 4, sy + 3, sx, sy + (kite ? 8 : 5), sx - 4, sy + 3]);
        line('#d9d9af', sx - 2, sy + 3, sx + 2, sy - 3);
        if (kite) rect(sx - 3, sy, 7, 1, '#9d9d9b');
        else oval(sx, sy, 2, 2, '#d0aa70');
      }
      if (far && gear?.weapon) {
        const sx = hand + s * (5 + swing * 12), sy = py(hy - (ready ? 17 - swing * 5 : 5));
        line('#3a3745', hand, py(hy), sx, sy, 3);
        line(gear.weapon === 'Runed Blade' ? '#a4e6ee' : '#acb9bd', hand, py(hy - 1), sx, sy - 1, 2);
        line('#ecede4', hand, py(hy - 2), sx, sy - 2);
        line('#ca9e5b', hand - 3, py(hy - 1), hand + 3, py(hy + 1), 2);
      }
    } else {
      line(skin, elbow, py(-24), hand, py(hy), 2);
      if (monster) rect(hand + Math.sign(side), py(hy), 2, 1, '#a39970');
    }
  };
  const far = side >= 0 ? -1 : 1;
  arm(far, true);
  poly(dark, [px(shoulder - torsoW), py(-33), px(shoulder + torsoW), py(-34),
    px(lean + 4), py(-21), px(lean + (hood ? 9 : 6)), py(hood ? -3 : -13), px(lean - 5), py(hood ? -4 : -12),
    px(lean - 4), py(-20)]);
  poly(cloth, [px(shoulder - torsoW + 1), py(-32), px(shoulder + 3), py(-33),
    px(lean + 2), py(-22), px(lean + 4), py(hood ? -6 : -15), px(lean - 4), py(hood ? -5 : -13)]);
  if (warden && !rear) {
    poly(steel, [px(shoulder - 5), py(-33), px(shoulder + 4), py(-33), px(shoulder + 4), py(-28),
      px(lean + 2), py(-23), px(lean - 3), py(-24)]);
    line(metalBright, px(shoulder - 4), py(-32), px(shoulder - 3), py(-27));
    line('#976f51', px(shoulder + 3), py(-33), px(lean - 4), py(-24));
    line('#d17353', px(lean - 2), py(-21), px(lean - 3), py(-15));
    for (let k = 0; k < 3; k++) {
      line(obsidian ? '#282737' : '#525f69', px(shoulder - 4), py(-30 + k * 2), px(lean + 3), py(-31 + k * 2));
      rect(px(shoulder - 3), py(-31 + k * 2), 2, 1, metalBright);
    }
    line('#382732', px(lean - 4), py(-22), px(lean + 4), py(-23), 2);
    rect(px(lean), py(-22), 2, 2, '#c69454');
    line('#bd995f', px(lean - 4), py(-15), px(lean + 3), py(-16));
    rect(px(shoulder + 2), py(-29), 1, 1, '#c3c2a3');
  }
  if (warden && (rear || profile)) {
    const bag = px(shoulder - side * 4);
    poly('#513e34', [bag - 6, py(-34), bag + 4, py(-32), bag + 6, py(-26), bag + 2, py(-21), bag - 5, py(-23)]);
    poly('#836347', [bag - 5, py(-33), bag + 3, py(-31), bag + 4, py(-27), bag - 5, py(-28)]);
    line('#a48352', bag - 4, py(-27), bag + 3, py(-26));
    rect(bag - 1, py(-26), 2, 2, '#c5a471');
  }
  if (!warden) {
    line(monster ? '#9a9162' : '#ad9062', px(lean - 4), py(-20), px(lean + 4), py(-20));
    if (monster) {
      line('#9eab7c', px(shoulder - 3), py(-31), px(lean + 1), py(-25));
      rect(px(lean + 2), py(-27), 3, 1, '#515d45');
      for (let rib = 0; rib < 3; rib++) rect(px(lean - 2), py(-29 + rib * 2), 4, 1, hp ? '#d6ad76' : '#959779');
      poly('#494834', [px(lean - 5), py(-15), px(lean - 1), py(-14), px(lean - 3), py(-10)]);
    }
  }
  arm(-far, false);

  const hx = px(shoulder + side * 1.6);
  if (merchant || hood || boss) {
    line(merchant ? '#d3a864' : '#a7797c', px(shoulder - 6), py(-32), px(lean - 4), py(hood ? -6 : -16));
    line(boss ? '#8eabb2' : '#45313d', px(shoulder + 5), py(-31), px(lean + 4), py(-16));
  }
  const hy = boss ? -44 : monster ? -39 : -45;
  rect(hx - 2, py(-38), 4, 8, monster ? '#50594d' : warden ? '#525863' : '#725542');
  if (warden || hood || boss || merchant) {
    poly(warden ? metalDark : dark, [hx - 5, py(hy + 8), hx - 5, py(hy + 1),
      hx - 2, py(hy - 4), hx + 2, py(hy - 4), hx + 5, py(hy), hx + 5, py(hy + 7), hx + 1, py(hy + 9)]);
    poly(warden ? steel : cloth, [hx - 4, py(hy + 3), hx - 4, py(hy), hx - 2, py(hy - 3), hx + 2, py(hy - 3),
      hx + 3, py(hy + 1), hx + 2, py(hy + 5), hx - 3, py(hy + 6)]);
    if (!rear) {
      rect(hx + side - 3, py(hy + 3), 6, 2, warden ? '#303f44' : '#382b37');
      rect(hx + side - 1, py(hy + 5), 3, 2, warden ? '#a88966' : skin);
    }
    if (warden || boss) {
      line(warden ? metalBright : '#8dbeca', hx - 2, py(hy - 2), hx - 3, py(hy + 2));
      if (!rear) rect(hx + side, py(hy + 3), 2, 1, boss ? '#9ef9f4' : '#e6c7a1');
      rect(hx + 3, py(hy + 5), 1, 2, '#667984');
    }
    if (merchant) line('#d4a75c', hx - 4, py(hy + 2), hx + 4, py(hy + 1));
    if (hood) rect(hx + side - 1, py(hy + 3), 2, 1, '#dbab85');
  } else {
    poly('#38312e', [hx - 5, py(hy), hx - 2, py(hy - 5), hx + 3, py(hy - 5), hx + 5, py(hy + 1), hx + 3, py(hy + 7), hx - 2, py(hy + 7)]);
    poly(skin, [hx - 3, py(hy + 4), hx - 4, py(hy), hx - 2, py(hy - 3), hx + 3, py(hy - 3),
      hx + 4, py(hy + 3), hx + 2, py(hy + 6), hx - 1, py(hy + 6)]);
    if (!monster) poly('#a29170', [hx - 4, py(hy), hx - 5, py(hy - 2), hx - 2, py(hy - 5), hx + 3, py(hy - 4), hx + 4, py(hy), hx + 1, py(hy - 1)]);
    line(monster ? '#b4b592' : '#dfb589', hx - 3, py(hy), hx - 1, py(hy - 2));
    rect(hx + 1, py(hy + 4), 2, 1, '#685648');
    if (!rear) {
      rect(hx + side - 2, py(hy + 1), 5, 1, monster ? '#4c583e' : '#664d3b');
      if (monster) rect(hx + side + 1, py(hy + 1), 1, 1, '#d6b764');
    }
  }
  if (boss) {
    line('#8ba0ac', hx - 5, py(hy + 1), hx - 8, py(hy - 6), 2);
    line('#879cad', hx + 4, py(hy + 1), hx + 7, py(hy - 7), 2);
    line('#d4ba76', hx - 5, py(hy), hx + 5, py(hy), 2);
    rect(hx, py(hy - 2), 2, 2, '#aee5df');
  }
  if (gear?.light) heldTorch(x, y, a);
}

function heldTorch(x: number, y: number, a: Actor) {
  const xx = x + (a.direction > 4 ? -12 : 12), yy = y + Number(Math.sin(a.gait) > .6);
  rect(xx, yy - 19, 2, 9, '#967446');
  rect(xx - 1, yy - 24, 4, 5, '#c36d38');
  rect(xx, yy - 26, 2, 6, '#ffd273');
}

export function slash(x: number, y: number, direction: number, progress: number) {
  const start = direction * Math.PI / 4 - 1.22, end = start + .5 + progress * 2;
  for (let a = Math.max(start, end - 1.05); a < end; a += .055) {
    const dx = Math.sin(a), dy = Math.cos(a), r = 18 + progress * 7;
    rect(x + dx * r, y - 20 + dy * r * .5, 2, 2, '#767f8a');
    rect(x + dx * (r + 2), y - 21 + dy * r * .54, 2, 1, '#e0e4d6');
    if (a > end - .24) rect(x + dx * (r + 4), y - 21 + dy * r * .53, 2, 1, '#fff2cb');
  }
}
