import { rng } from '../random';
import type { House, HouseDef, LootId, Npc, Point, PropKind, Quad, Scenery, SurfaceZoneId, ZoneLayout } from '../types';
import { COURT_INN } from './landmarks';
import { elira, garrick, guard, host, monk, sera } from './npcs';

export function road(x: number, y: number) {
  const court = Math.hypot((x - 497) * .64, (y - 368) * 1.12) - 54;
  const lane = Math.abs(y - (385 + Math.sin((x - 400) / 49) * 15)) - (13 + 4 * Math.sin(x / 31));
  const chapel = Math.abs(x - (422 + (y - 336) * .42)) - 15;
  const chapelWalk = Math.max(chapel, 328 - y, y - 379);
  const innWalk = Math.max(Math.abs(x - (613 - (y - 378) * .46)) - 15, 368 - y, y - 416);
  const west = Math.max(Math.abs(x - (339 + Math.sin(y / 24) * 6)) - 11, 297 - y, y - 402);
  return Math.min(court, lane, chapelWalk, innWalk, west);
}

// The warped Voronoi cells leave dark mortar and rounded shoulders between the stones.

export const W = 900, H = 640;
function house(def: HouseDef): House {
  const room: House = {...def, door:{k:'door',x:def.x+Math.floor(def.w/2),y:def.y+def.h,open:false}};
  room.door.b=room;
  return room;
}
export const chapel=house({x:357,y:245,w:131,h:91,name:'Rose Chapel',chapel:true});
export const inn=house(COURT_INN);
export const houses=[chapel,inn];

const briarLane=(x: number)=>368+Math.round(14*Math.sin((x-48)/100)+7*Math.cos(x/49));
export const brookX=(y: number)=>371+34*Math.sin((y-220)/128)+12*Math.sin(y/49);
export const brook=(x: number,y: number)=>Math.abs(x-brookX(y))-(16+4*Math.cos(y/39));
export const bridge={left:368,right:438,top:355,bottom:383};
export const onBridge=(x: number,y: number)=>x>=bridge.left&&x<=bridge.right&&y>=bridge.top+2&&y<=bridge.bottom-2;
const tower=house({name:'Bandit Watchtower',x:567,y:226,w:86,h:79,tower:true,sign:'WATCHTOWER'});
export const briarRoad=(x: number,y: number)=>Math.min(Math.abs(y-briarLane(x))-13,
  Math.max(Math.abs(x-(610+(y-305)*.48))-11,302-y,y-381),
  Math.hypot((x-470)*.75,y-286)-22);
export const briarwood: ZoneLayout={
  buildings:[tower],objects:[],
  blocked:(x: number,y: number)=>brook(x,y)<=0&&!onBridge(x,y)
};

function zoneProp(zone: ZoneLayout,k: PropKind,x: number,y: number,extra: Partial<Scenery>={}){
  const o: Scenery={k,x,y,...extra};
  zone.objects.push(o);
  return o;
}
function roomProp(zone: ZoneLayout,b: House,k: PropKind,x: number,y: number,extra: Partial<Scenery>={}){
  return zoneProp(zone,k,b.x+x,b.y+y,{b,...extra});
}
function roadPortal(zone: ZoneLayout,x: number,y: number,destination: SurfaceZoneId,arrival: Point,label: string,kind: 'roadstone' | 'archway'='roadstone'){
  return zoneProp(zone,'portal',x,y,{destination,arrival,label,kind,pick:[-26,-36,44,40]});
}
roadPortal(briarwood,38,briarLane(38),'court',[673,390],"PILGRIM'S COURT");
roadPortal(briarwood,849,briarLane(849),'thornwatch',[69,367],'THORNWATCH','archway');
briarwood.objects.push(tower.door);
export const ordersChest=roomProp(briarwood,tower,'chest',72,62,{
  id:'sealed-orders-chest',relicChest:true,rx:7,ry:5
});
roomProp(briarwood,tower,'crate',70,25,{rx:7,ry:5});
roomProp(briarwood,tower,'crate',71,35,{rx:7,ry:5});
roomProp(briarwood,tower,'barrel',21,53,{rx:5,ry:4});
for(const [x,y] of [[17,27],[76,47]]) roomProp(briarwood,tower,'torch',x,y,{light:35});
roomProp(briarwood,tower,'banner',41,26,{red:true});
zoneProp(briarwood,'campfire',568,352,{light:43,pick:[-18,-22,34,28],rx:9,ry:5});
zoneProp(briarwood,'rack',542,329,{pick:[-23,-26,36,28],rx:12,ry:5});
zoneProp(briarwood,'crate',553,353,{rx:7,ry:4});
zoneProp(briarwood,'barrel',562,331,{rx:5,ry:5});
zoneProp(briarwood,'shrine',448,321,{light:23,pick:[-31,-28,52,31],rx:14,ry:9});
for(const [x,y,h] of [[438,294,13],[463,289,17],[475,307,10],[430,328,8]])
  zoneProp(briarwood,'pillar',x,y,{zone:'briarwood',height:h,rx:4,ry:4,pick:[-15,-h-6,25,h+9]});
for(const [i,item,x,y] of [['nightshade','Nightshade',481,307],['ash','Ash',453,324],
  ['garlic','Garlic',494,323],['ginseng','Ginseng',496,302]] as const){
  zoneProp(briarwood,'item',x,y,{item,id:`briar-${i}`});
}
for(const [x,y,s] of [[368,316,13],[416,336,9],[368,410,12],[415,395,10],[446,270,11],
  [474,284,8],[504,342,9],[522,401,10],[323,345,9],[376,438,10]]){
  zoneProp(briarwood,'boulder',x,y,{size:s,pick:[-s,-s,s*2+1,s+4],rx:s-2,ry:4});
}

function forest(zone: ZoneLayout,seed: number,count: number,clear: (x: number,y: number) => boolean){
  const r=rng(seed), planted: Point[]=[];
  for(let i=0;i<count;i++){
    const x=Math.floor(18+r()*(W-36)), y=Math.floor(45+r()*(H-65)), variant=Math.floor(r()*8);
    if(clear(x,y)||planted.some(([a,b])=>Math.hypot(x-a,y-b)<21)) continue;
    planted.push([x,y]);zoneProp(zone,'tree',x,y,{variant,rx:4,ry:4});
    if(i%3===0) zoneProp(zone,'shrub',x+14,y+8,{variant:i});
  }
}
forest(briarwood,7602,535,(x,y)=>briarRoad(x,y)<17||brook(x,y)<19||
  x>414&&x<510&&y>251&&y<391||x>524&&x<665&&y>191&&y<392||
  x>293&&x<514&&y>357&&y<442||x>817&&y>320&&y<419);
for(const [x,y,variant] of [[323,301,0],[349,325,6],[337,418,3],[410,454,2],[487,282,1],
  [520,303,4],[435,267,7],[300,334,2],[523,438,0],[455,458,6]]){
  zoneProp(briarwood,'tree',x,y,{variant,rx:4,ry:4});
}

export const smithy=house({name:'Thornwatch Smithy',x:339,y:265,w:111,h:79,sign:'SMITHY',icon:'Tempered Blade'});
export const apothecary=house({name:'The Herb & Candle Apothecary',x:498,y:263,w:116,h:81,chapel:true,sign:'HERB & CANDLE',icon:'Potion'});
export const hamletRoad=(x: number,y: number)=>Math.min(
  Math.abs(y-(371+11*Math.sin(x/84)))-13,
  Math.hypot((x-478)*.57,(y-361)*.79)-57,
  Math.max(Math.abs(x-394)-9,339-y,y-374),
  Math.max(Math.abs(x-556)-9,339-y,y-374)
);
export const thornwatch: ZoneLayout={
  buildings:[smithy,apothecary], objects:[smithy.door,apothecary.door],
};
roadPortal(thornwatch,48,367,'briarwood',[821,briarLane(821)],'BRIARWOOD','archway');
zoneProp(thornwatch,'well',479,366,{rx:14,ry:8});
for(const [x,y] of [[303,352],[449,369],[512,373],[622,353],[411,420],[550,421]]){
  zoneProp(thornwatch,'torch',x,y,{autoLight:true,light:39});
}
for(const [x,y,l] of [[302,414,100],[540,415,98],[277,286,58],[616,286,60],[631,345,44]]){
  zoneProp(thornwatch,'fence',x,y,{length:l,solid:[x,y-2,x+l,y+2]});
}
for(const [x,y] of [[314,401],[394,416],[541,397],[631,409],[314,324],[649,337]]){
  zoneProp(thornwatch,'flowers',x,y);
}
forest(thornwatch,688,400,(x,y)=>hamletRoad(x,y)<15||x>251&&x<688&&y>225&&y<434||
  x<93&&y>318&&y<403);
for(const [x,y,variant] of [[287,336,2],[625,337,3],[655,382,0],[561,434,6],[396,439,1],[290,434,7]]){
  zoneProp(thornwatch,'tree',x,y,{variant,rx:4,ry:4});
}
roomProp(thornwatch,smithy,'hearth',38,31,{light:57,rx:10,ry:9});
roomProp(thornwatch,smithy,'anvil',36,51,{rx:9,ry:5});
roomProp(thornwatch,smithy,'quench',18,61,{rx:6,ry:5});
roomProp(thornwatch,smithy,'rack',93,31,{rx:11,ry:5,pick:[-23,-26,36,28]});
roomProp(thornwatch,smithy,'tools',63,25,{pick:[-17,-22,27,23]});
roomProp(thornwatch,smithy,'crate',90,57,{rx:7,ry:5});
roomProp(thornwatch,smithy,'torch',94,48,{light:36});
roomProp(thornwatch,apothecary,'bottles',31,27,{rx:12,ry:5});
roomProp(thornwatch,apothecary,'herbs',65,28,{});
roomProp(thornwatch,apothecary,'lectern',91,32,{rx:8,ry:6});
const kettleFire=roomProp(thornwatch,apothecary,'campfire',32,57,{light:43,rx:10,ry:6});
roomProp(thornwatch,apothecary,'cauldron',32,55,{source:kettleFire,rx:7,ry:5});
roomProp(thornwatch,apothecary,'table',85,60,{rx:12,ry:7});
roomProp(thornwatch,apothecary,'item',77,55,{item:'Candle',z:0,fixture:true,light:31});
roomProp(thornwatch,apothecary,'item',83,55,{item:'Mana Draught',z:0,fixture:true});

const cryptRooms = [
  [40,152,112,224], [112,96,264,224], [264,168,280,200],
  [280,136,376,224], [216,80,248,96], [192,40,376,80]
];
export const cryptEntry: Point = [66,196];
export const inCrypt = (x: number,y: number) => cryptRooms.some(([a,b,c,d])=>x>=a&&x<c&&y>=b&&y<d);
export const cryptObjects: Scenery[] = [
  {k:'stairs',id:'stairs',x:65,y:213,pick:[-13,-24,31,24]},
  {k:'torch',id:'entry-sconce',x:68,y:156,light:49,lit:true},
  {k:'torch',id:'hall-sconce',x:174,y:106,light:56,lit:false},
  {k:'torch',id:'gate-sconce',x:261,y:107,light:48,lit:true},
  {k:'torch',id:'east-sconce',x:327,y:141,light:53,lit:true},
  {k:'torch',id:'vault-sconce',x:355,y:50,light:53,lit:true},
  {k:'torch',id:'apse-sconce',x:218,y:47,light:42,lit:true},
  {k:'lever',id:'portcullis',x:355,y:153,pick:[-13,-23,22,25]},
  {k:'gate',id:'gate-bars',x:232,y:87,pick:[-19,-20,39,22]},
  {k:'chest',id:'kite-chest',x:347,y:195,rx:8,ry:8},
  {k:'chest',id:'thorn-chest',x:354,y:69,rx:8,ry:7,relicChest:true},
  ...[[151,151],[244,151],[151,212],[244,212]].map(([x,y])=>
    ({k:'pillar' as const,x,y,rx:5,ry:7,height:19})),
  ...[[186,148],[221,176],[135,186],[302,208]].map(([x,y])=>
    ({k:'sarcophagus' as const,x,y,rx:9,ry:10,pick:[-20,-21,23,23] as Quad})),
  ...[[51,159],[141,106],[258,214],[370,143],[198,47]].map(([x,y])=>
    ({k:'web' as const,x,y,pick:[-18,-22,18,16] as Quad})),
  ...[[76,217],[164,179],[233,136],[303,155],[333,73],[366,211]].map(([x,y])=>
    ({k:'skulls' as const,x,y,pick:[-7,-9,15,12] as Quad}))
];


const objects: (Scenery | Npc)[]=[];
export const court: ZoneLayout={buildings:houses,objects};
function add(k: PropKind,x: number,y: number,extra: Partial<Scenery>={}) {
  const object: Scenery={k,x,y,...extra};
  objects.push(object);
  return object;
}
function furniture(b: House,k: PropKind,x: number,y: number,extra: Partial<Scenery>={}) {
  return add(k,b.x+x,b.y+y,{b,...extra});
}
function loot(item: LootId,x: number,y: number,b: House | null=null,z=0,itemDepth=y) {
  return add('item',x,y,{item,b,z,depth:itemDepth,light:item==='Candle'?25:0,lit:false});
}
function tabletop(item: LootId,table: Scenery,dx: number,dy: number,extra: Partial<Scenery>={}) {
  const o=loot(item,table.x-9+dx,table.y+dy,table.b,9,table.y+.2);
  Object.assign(o,extra);
  if(o.fixture) o.lit=true;
  return o;
}

for(const b of houses) objects.push(b.door);
const altar=furniture(chapel,'altar',72,35,{rx:14,ry:10,light:32});
tabletop('Book',altar,4,-6);
tabletop('Potion',altar,-7,-1);
loot('Candle',chapel.x+118,chapel.y+26,chapel,10,chapel.y+26);
furniture(chapel,'tapestry',38,6,{red:true});
furniture(chapel,'tapestry',108,6);
for(const [west,east] of [[50,56],[65,68],[79,80]]){
  furniture(chapel,'pew',29,west,{rx:9,ry:5});
  furniture(chapel,'pew',99,east,{rx:9,ry:5});
}
furniture(chapel,'shelf',43,29,{rx:11,ry:6});
furniture(chapel,'shelf',120,26,{rx:10,ry:6});
export const reliquary=furniture(chapel,'chest',116,84,{id:'reliquary',rx:7,ry:4,locked:true,relicChest:true});
export const trapdoor=furniture(chapel,'trapdoor',108,41,{id:'trapdoor',pick:[-14,-14,29,16]});
furniture(chapel,'pillar',21,37,{rx:4,ry:4});
furniture(chapel,'pillar',121,60,{rx:4,ry:4});
furniture(chapel,'torch',14,69,{rx:2,ry:2,light:39});
furniture(chapel,'torch',121,67,{rx:2,ry:2,light:36});

const dinner=furniture(inn,'table',43,60,{rx:14,ry:10});
tabletop('Bread',dinner,-1,-6);
tabletop('Candle',dinner,9,-3,{fixture:true});
const study=furniture(inn,'table',95,73,{rx:14,ry:10});
tabletop('Bread',study,-1,-6);
tabletop('Candle',study,9,-3,{fixture:true});
tabletop('Potion',study,14,-7);
export const hearth=furniture(inn,'hearth',112,23,{rx:10,ry:9,light:57});
furniture(inn,'cauldron',108,43,{source:hearth,rx:6,ry:5});
export const bed=furniture(inn,'bed',33,34,{rx:10,ry:15});
furniture(inn,'chest',18,40,{rx:6,ry:4});
furniture(inn,'bar',76,32,{rx:18,ry:8});
for(const x of [53,66,79]) furniture(inn,'barrel',x,18,{rx:5,ry:4,tap:true});
for(const [x,y] of [[24,63],[50,71],[87,57],[112,75]]) furniture(inn,'chair',x,y,{rx:4,ry:4});
furniture(inn,'barrel',107,85,{rx:5,ry:4});
furniture(inn,'torch',12,69,{light:39});

add('well',501,353,{rx:22,ry:9});
loot('Gold',509,359,null,5,353.4).gold=5;
loot('Brass Key',487,351,null,6,353.4);
add('crate',575,383,{rx:6,ry:4});
loot('Bread',566,381,null,6,383.1);
add('barrel',584,383,{rx:5,ry:4});
add('barrel',655,389,{rx:5,ry:4});
add('barrel',667,389,{rx:5,ry:4});
add('crate',650,395,{rx:6,ry:4});
add('sign',652,381,{rx:2,ry:2});
add('cart',640,402,{rx:10,ry:5});
add('board',476,380,{rx:8,ry:3});
add('banner',403,338,{red:true,rx:2,ry:2,facade:chapel});
add('banner',442,337,{rx:2,ry:2,facade:chapel});
add('flowers',467,351,{rx:15,ry:9});
add('flowers',571,404,{rx:15,ry:9});
add('torch',390,346,{rx:2,ry:2,light:48});
add('torch',460,339,{rx:2,ry:2,light:42});
add('torch',551,382,{rx:2,ry:2,light:49});
add('torch',628,387,{rx:2,ry:2,light:47});
add('torch',338,353,{rx:2,ry:2,light:60});
add('torch',370,390,{rx:2,ry:2,light:42});
add('torch',609,414,{rx:2,ry:2,light:39});

function gardenWall(x: number,y: number,len: number,vertical: boolean,height: number) {

  const pick: Quad=vertical?[-height,len/2-height,12,len/2+height]:[-height,-height,len+height,10];
  add('wall',x,y,{wall:{len,vertical,height},pick,depth:y+(vertical?len:6),solid:[x,y,x+(vertical?6:len),y+(vertical?len:6)]});
}
gardenWall(305,324,29,false,13);
gardenWall(305,324,43,true,10);
gardenWall(312,363,17,false,10);
gardenWall(350,323,12,false,12);
gardenWall(349,296,26,true,12);
gardenWall(391,417,47,false,8);
gardenWall(439,417,23,false,8);
gardenWall(665,412,30,false,10);
gardenWall(691,379,34,true,9);
add('pillar',331,326,{rx:4,ry:4});
add('pillar',352,325,{rx:4,ry:4});
add('pillar',465,423,{rx:4,ry:4,height:11});
add('pillar',391,423,{rx:4,ry:4,height:11});
export const eastGate=add('east-gate',698,382,{
  id:'east-road',destination:'briarwood',arrival:[58,briarLane(58)],
  label:'EAST ROAD',pick:[-43,-36,62,58]
});

const treesInTown=[
  [324,314,0],[351,294,1],[374,250,3],[511,287,0],[539,282,1],[567,243,2],
  [694,289,3],[721,321,0],[712,362,1],[701,410,2],[695,445,0],[675,448,3],
  [595,452,0],[577,442,1],[512,457,2],[462,455,3],[417,461,0],[380,448,1],
  [343,428,2],[318,421,1],[304,391,3],[296,352,3],[331,409,0]
];
for(const [x,y,variant] of treesInTown) add('tree',x,y,{variant,rx:4,ry:4});
const woodland=rng(7713);
for(let i=0;i<235;i++){
  const x=Math.floor(woodland()*W),y=Math.floor(woodland()*H);
  if(x>270&&x<744&&y>206&&y<461 || road(x,y)<29) continue;
  add('tree',x,y,{variant:i%8,rx:4,ry:4});
}
for(const [i,[x,y]] of [[304,344],[313,350],[322,360],[353,334],[381,342],[491,333],[477,408],
  [395,427],[416,434],[447,435],[535,419],[561,409],[665,409],[688,385],[702,431],
  [708,334],[693,312],[652,284],[536,297],[520,321],[384,378],[306,417]].entries()){
  add('shrub',x,y,{variant:i+8});
}


objects.push(monk,guard,host);
thornwatch.objects.push(garrick,elira);
briarwood.objects.push(sera);

for(const [id,item,x,y] of [['garden-garlic','Garlic',341,348],['garden-ginseng','Ginseng',362,344],
  ['garden-nightshade','Nightshade',341,374],['court-ash','Ash',559,395],['court-arrows','Arrows',580,391]] as const){
  Object.assign(loot(item,x,y),{id,amount:item==='Arrows'?8:1});
}
for(const [id,item,x,y] of [['crypt-ash','Ash',84,164],['crypt-nightshade','Nightshade',95,211],
  ['crypt-ginseng','Ginseng',268,190],['crypt-garlic','Garlic',169,110],['crypt-arrows','Arrows',65,179]] as const){
  cryptObjects.push({k:'item',id,item,x,y,amount:item==='Arrows'?8:1});
}

export const surfaces = {court,briarwood,thornwatch} satisfies Record<SurfaceZoneId, ZoneLayout>;
