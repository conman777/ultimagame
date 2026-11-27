import { hash } from '../random';
import { distance, type Point, type Prop, type ZoneMap } from './world';

export type Zone = 'headland' | 'catacombs';
export const cryptArrival = { x: 5.1, y: 14.4 };
export const sanctuaryReturn = { x: 16.75, y: 5.7 };

function terrain(x: number, y: number): number | null {
  const i = Math.floor(x), j = Math.floor(y);
  if (i >= 2 && i <= 9 && j >= 11 && j <= 18) return 0;
  if (i >= 10 && i <= 11 && j >= 13 && j <= 16) return (i - 9) * 4;
  if (i >= 12 && i <= 15 && j >= 9 && j <= 19) return 8;
  // Two tiles of open water split the causeway along the x axis.
  if (i >= 18 && i <= 24 && j >= 13 && j <= 15) return 8;
  if (i >= 19 && i <= 22 && j >= 8 && j <= 20) return 8;
  if (i >= 25 && i <= 26 && j >= 13 && j <= 15) return (i - 23) * 4;
  if (i >= 27 && i <= 34 && j >= 10 && j <= 19) return 16;
  if (i >= 30 && i <= 34 && j >= 20 && j <= 25) return 16;
  if (i >= 32 && i <= 33 && j >= 26 && j <= 28) return 16;
  return null;
}

const prop = (kind: Prop['kind'], x: number, y: number, radius = 0, id?: Prop['id']): Prop =>
  ({ kind, x, y, radius, id, z: terrain(x, y) ?? 0, seed: hash(Math.round(x * 41), Math.round(y * 41)) });

export const winch = prop('lever', 22.1, 18.65, .32, 'belfryLever');
export const portcullis = prop('portcullis', 24.95, 14.5);
export const catacombProps = [
  prop('stairs', 3.6, 14.33, .67),
  prop('brazier', 3.0, 12.65, .23), prop('brazier', 5.0, 16.7, .24),
  prop('brazier', 9.4, 12.8, .23), prop('brazier', 13.8, 15.9, .23),
  prop('brazier', 19.65, 15.7, .23), prop('brazier', 22.3, 16.1, .23),
  prop('brazier', 23.8, 13.25, .23), prop('brazier', 28.15, 11.25, .23),
  prop('brazier', 28.15, 17.6, .23), prop('brazier', 32.15, 15.9, .23),
  prop('brazier', 32.25, 20.9, .23), prop('brazier', 32.15, 26.1, .23),
  prop('chest', 13.0, 11.0, .40, 'armorCache'),
  prop('chest', 21.0, 9.35, .40, 'floodCache'),
  prop('chest', 32.8, 12.3, .45, 'clapperChest'),
  prop('tome', 33.5, 17.2, .30, 'belfryTome'),
  ...[[5.8, 12.1], [7.8, 12.1], [6.2, 17.8], [8.25, 17.8], [13.1, 17.4],
    [14.7, 18.65], [20.4, 11.05], [21.3, 19.82], [29.65, 12.0], [30.6, 17.6],
    [32.9, 23.1], [33.25, 27.4]].map(([x, y]) => prop('sarcophagus', x, y, .54)),
  ...[[4.5, 11.45], [9.25, 17], [12.3, 13], [15.3, 13.08], [18.55, 13.27], [23.9, 15.7],
    [27.6, 13.17], [27.6, 15.83], [30.5, 10.55], [34.55, 11.4], [34.55, 18.4],
    [31.6, 23.8]].map(([x, y]) => prop('column', x, y, .25)),
  ...[[3.0, 11.17], [4.675, 11.17], [6.35, 11.17], [8.025, 11.17], [12.84, 9.15],
    [14.515, 9.15], [19.84, 8.13], [21.515, 8.13], [27.88, 10.16], [29.555, 10.16],
    [31.23, 10.16], [32.9, 10.16], [34.15, 10.16]].map(([x, y]) => prop('wallX', x, y, .25)),
  winch, portcullis,
];

const solids = catacombProps.filter(p => p.radius);
function obstacle(p: Point) {
  return solids.find(o => o.kind === 'wallX'
    ? Math.abs(o.x - p.x) < .86 && Math.abs(o.y - p.y) < .24
    : distance(o, p) < o.radius + .12);
}

export const catacombs: ZoneMap = {
  width: 36, height: 30, terrain, obstacle,
  blocked: p => !winch.open && p.y >= 12.9 && p.y <= 16.1 && Math.abs(p.x - portcullis.x) < .26 || !!obstacle(p),
};
