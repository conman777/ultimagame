import { line, oval, poly, rect } from './draw';
import { project, type Point, type View } from './world';

export type Role = 'warden' | 'ferrier' | 'keeper' | 'drowned';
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

export function person(x: number, y: number, a: Actor, guard: boolean, jump = 0, shadow = true) {
  if (shadow) {
    oval(x + 4, y, 10 - jump * .15, 3, jump > 1 ? '#323132' : '#303432');
    oval(x + 1, y, 7 - jump * .13, 2, '#25292b');
  }
  y -= Math.round(jump);
  if (a.hp <= 0) {
    poly('#3d4940', [x - 13, y + 2, x - 9, y - 5, x + 3, y - 5, x + 10, y - 1, x + 13, y + 4, x + 4, y + 4]);
    poly('#5d6049', [x - 8, y - 2, x + 3, y - 5, x + 8, y - 1, x + 4, y + 1, x - 4, y + 1]);
    rect(x - 11, y - 4, 4, 3, '#747b5b');
    return;
  }

  const angle = a.direction * Math.PI / 4;
  const side = Math.sin(angle), front = Math.cos(angle);
  const rear = front < -.28, profile = Math.abs(front) < .3;
  const warden = a.role === 'warden';
  const monster = a.role === 'drowned';
  const hood = a.role === 'keeper';
  const stride = Math.sin(a.gait) * (a.gait ? 4.1 : 0);
  const bob = a.gait ? Number(Math.cos(a.gait * 2) > .4) : 0;
  const lean = monster ? 2 : 0;
  const hp = a.flash > 0;
  const steel = hp ? '#e9cbb3' : '#839599';
  const metalDark = hp ? '#a98e7f' : '#536568';
  const metalBright = hp ? '#f7e0b7' : '#a7b2ab';
  const cloth = warden ? '#286467' : hood ? '#734756' : monster ? '#746648' : '#805e40';
  const dark = warden ? '#233e48' : hood ? '#473647' : monster ? '#4e4a36' : '#564739';
  const skin = monster ? (hp ? '#dabc87' : '#83946c') : '#be936b';
  const px = (u: number) => x + u;
  const py = (v: number) => y + v - bob;

  for (const s of [-1, 1]) {
    const hip = px(s * 3 + lean), knee = hip + side * 2 + s * stride * .48;
    const foot = px(s * 3 + side * 2 + s * stride);
    const dy = Math.max(0, s * stride) * -.48;
    const leg = warden ? steel : monster ? '#6c7858' : '#766f59';
    poly(s === -1 ? metalDark : leg, [hip - 3, py(-17), hip + 2, py(-17), knee + 2, py(-8),
      foot + 2, py(-2 + dy), foot - 2, py(-1 + dy), knee - 2, py(-8)]);
    if (warden) line(metalBright, knee, py(-8), foot - .5, py(-3 + dy));
    poly('#343430', [foot - 2, py(-4 + dy), foot + 2, py(-4 + dy), foot + side * 3 + 2, py(-1 + dy),
      foot + side * 3 + 2, py(dy), foot - 2, py(dy)]);
  }

  const shoulder = lean + side * 2, torsoW = profile ? 5 : 7;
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
      if (!far && ready) {
        const sx = hand + (side < -.25 ? -5 : 5), sy = py(hy - 6);
        if (a.swing > 0) {
          const dx = Math.sign(side || 1) * (5 + swing * 12), dy = -14 + swing * 9;
          line('#4d4c49', hand, py(hy), hand + dx, py(hy + dy), 2);
          line('#dce1d2', hand, py(hy - 1), hand + dx, py(hy + dy - 1));
          line('#c4a16a', hand - 2, py(hy - 2), hand + 3, py(hy + 1));
        } else {
          poly('#524f45', [sx - 6, sy - 5, sx + 2, sy - 8, sx + 7, sy - 4, sx + 5, sy + 5, sx, sy + 10, sx - 5, sy + 4]);
          poly('#888061', [sx - 5, sy - 4, sx + 2, sy - 7, sx + 5, sy - 3, sx + 4, sy + 4, sx, sy + 8, sx - 4, sy + 3]);
          poly('#366466', [sx - 3, sy - 3, sx + 2, sy - 5, sx + 4, sy - 2, sx + 2, sy + 4, sx, sy + 6, sx - 3, sy + 2]);
          line('#ddc28e', sx - 2, sy + 2, sx + 2, sy - 3);
        }
      } else if (far && ready) {
        const sx = hand + Math.sign(side || 1) * 5;
        line('#80928f', hand, py(hy), sx, py(hy - 14), 2);
        line('#bfc7bc', hand, py(hy - 1), sx, py(hy - 14));
        line('#c4a16a', hand - 2, py(hy - 2), hand + 3, py(hy - 1));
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
    line('#557e78', px(lean - 2), py(-21), px(lean - 3), py(-15));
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
  const hy = monster ? -37 : -42;
  if (warden || hood) {
    poly(warden ? metalDark : dark, [hx - 5, py(hy + 8), hx - 5, py(hy + 1),
      hx - 2, py(hy - 4), hx + 2, py(hy - 4), hx + 5, py(hy), hx + 5, py(hy + 7), hx + 1, py(hy + 9)]);
    poly(warden ? steel : cloth, [hx - 4, py(hy + 3), hx - 4, py(hy), hx - 2, py(hy - 3), hx + 2, py(hy - 3),
      hx + 3, py(hy + 1), hx + 2, py(hy + 5), hx - 3, py(hy + 6)]);
    if (!rear) {
      rect(hx + side - 3, py(hy + 3), 6, 2, warden ? '#303f44' : '#382b37');
      rect(hx + side - 1, py(hy + 5), 3, 2, warden ? '#a88966' : skin);
    }
    if (warden) line(metalBright, hx - 2, py(hy - 2), hx - 3, py(hy + 2));
  } else {
    poly(skin, [hx - 3, py(hy + 4), hx - 4, py(hy), hx - 2, py(hy - 3), hx + 3, py(hy - 3),
      hx + 4, py(hy + 3), hx + 2, py(hy + 6), hx - 1, py(hy + 6)]);
    if (!monster) poly('#a29170', [hx - 4, py(hy), hx - 5, py(hy - 2), hx - 2, py(hy - 5), hx + 3, py(hy - 4), hx + 4, py(hy), hx + 1, py(hy - 1)]);
    if (!rear) {
      rect(hx + side - 2, py(hy + 1), 5, 1, monster ? '#4c583e' : '#664d3b');
      if (monster) rect(hx + side + 1, py(hy + 1), 1, 1, '#d6b764');
    }
  }
}
