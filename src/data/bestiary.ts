import type { EnemyId, EnemyKind, EnemyTemplate, Point, ZoneId } from '../types';

export const bestiary: Record<EnemyKind,EnemyTemplate> = {
  rat:{name:'Crypt Rat',hp:8,atk:5,speed:40,reach:12,windup:340,recovery:830,xp:5,gold:3},
  guard:{name:'Skeletal Guard',hp:19,atk:8,speed:29,reach:16,windup:520,recovery:990,xp:13,gold:6,drop:'Potion'},
  wolf:{name:'Timber Wolf',hp:15,atk:7,speed:53,reach:14,windup:300,recovery:860,xp:9,gold:4},
  highwayman:{name:'Briar Highwayman',hp:22,atk:9,speed:37,reach:17,windup:440,recovery:960,xp:14,gold:7},
  brigand:{name:'Briar Highwayman',hp:19,atk:7,speed:33,reach:64,ranged:true,windup:690,recovery:1580,xp:14,gold:7},
  captain:{name:'Bandit Captain',hp:56,atk:13,speed:32,reach:19,windup:530,recovery:950,xp:30,gold:27},
  warden:{name:'Bone Warden',hp:37,atk:11,speed:25,reach:19,windup:630,recovery:1050,xp:22,gold:10}
};
export const encounters: Partial<Record<ZoneId,[EnemyId,EnemyKind,Point[]][]>> = {crypt:[
  ['rat-west','rat',[[104,176],[120,164],[131,173],[108,185]]],
  ['rat-east','rat',[[235,194],[253,184],[254,205],[234,200]]],
  ['rat-hall','rat',[[159,116],[180,111],[181,126],[159,127]]],
  ['bone-guard','guard',[[201,144],[214,146],[202,174],[193,151]]],
  ['bone-warden','warden',[[304,62],[322,59],[317,71],[293,68]]]
],briarwood:[
  ['wolf-bank','wolf',[[335,358],[349,348],[357,361],[337,370]]],
  ['wolf-bridge','wolf',[[460,383],[472,376],[485,393],[458,398]]],
  ['wolf-east','wolf',[[749,396],[766,405],[768,387]]],
  ['briar-blade','highwayman',[[584,357],[604,365],[588,377]]],
  ['briar-bow','brigand',[[638,352],[656,360],[644,375]]],
  ['bandit-captain','captain',[[609,260],[623,263],[628,277],[605,273]]]
]};
