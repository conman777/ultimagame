import { itemDef } from '../data/items';
import { art, box, g, ink, line, oval, poly, project } from '../engine/canvas';
import { hash, rng } from '../random';
import type { ItemId, LootId, Point, WorldObject } from '../types';
import { arch, stoneFace, trees, wall } from './abbey';
import { person } from './characters';
import { lettering, textWidth } from './text';

export function itemIcon(k: LootId,x: number,y: number,lit=true,t=0) {
  const P=(p: readonly Point[],c: string)=>poly(p.map(([a,b])=>[x+a,y+b]),c,ink);
  if(k==='Bread'){
    P([[-6,-1],[-6,-4],[-3,-7],[2,-7],[5,-5],[6,-2],[3,0],[-4,0]],'#bb7033');
    line(x-4,y-4,x-2,y-6,'#f6c67a'); line(x-1,y-3,x+1,y-6,'#f6c67a');
    line(x+2,y-3,x+3,y-5,'#eeb570'); box(x-3,y-1,6,1,'#915027');
  }else if(k==='Potion'||k==='Mana Draught'){
    P([[-2,-9],[2,-9],[2,-5],[4,-3],[3,0],[-3,0],[-4,-2],[-2,-5]],k==='Potion'?'#ae2753':'#377e9b');
    box(x-1,y-8,3,2,'#e4c790'); box(x-2,y-3,2,2,k==='Potion'?'#f681ae':'#a2e5ed'); box(x+1,y-2,2,1,'#eb5477');
  }else if(k==='Brass Key'||k==='Crypt Key'){
    oval(x-3,y-5,3,3,ink); oval(x-3,y-5,2,2,k==='Crypt Key'?'#929ba7':'#d7a33d');
    box(x-4,y-6,2,2,'#36261b'); line(x-1,y-4,x+5,y-2,ink); line(x-1,y-5,x+5,y-3,'#f6d268');
    box(x+3,y-3,1,3,'#d8a547'); box(x+5,y-3,1,2,'#d8a547');
  }else if(k==='Candle'){
    oval(x,y-1,4,2,ink); oval(x,y-1,3,1,'#c39039');
    box(x-2,y-7,4,7,ink); box(x-1,y-7,2,6,'#ecd7a1');
    box(x,y-8,1,1,'#4b3529');
    if(lit) taperFlame(x,y-8,t);
  }else if(itemDef(k)?.spell!==undefined||k==='Sealed Orders'){
    P([[-6,-9],[3,-9],[7,-7],[4,0],[-5,0],[-7,-3]],'#ba935d');
    line(x-5,y-8,x+3,y-8,'#f1daa1');line(x-4,y-6,x+3,y-6,'#876646');
    oval(x+2,y-3,2,2,k==='Greater Heal Scroll'?'#438d69':'#8b3943');
    box(x+2,y-4,1,1,'#f5c38d');
  }else if(k==='Arcane Ring'){
    oval(x,y-4,5,4,ink);oval(x,y-4,4,3,'#dbb55d');oval(x,y-4,2,1,'#49332b');
    oval(x+2,y-7,2,2,'#71c4b1');box(x+2,y-8,1,1,'#ecf5c8');
  }else if(k==='Book'||k==='Parchment'){
    P([[-7,-4],[-5,-7],[0,-6],[4,-7],[8,-2],[7,0],[1,-1],[-5,0]],'#6f2937');
    poly([[x-6,y-4],[x-4,y-7],[x,y-6],[x+3,y-7],[x+7,y-3],[x+1,y-2],[x-4,y-2]],'#e5d293');
    line(x,y-5,x+1,y-3,'#9a7750'); line(x-4,y-5,x-2,y-5,'#805636'); line(x+2,y-5,x+4,y-5,'#805636');
    box(x-4,y-4,2,1,'#ac8561'); box(x+4,y-4,2,1,'#ac8561');
  }else if(k==='Silver Thorn'){
    P([[-6,-6],[2,-8],[6,-5],[5,-1],[-3,0],[-6,-2]],'#79354d');
    line(x-5,y-5,x+1,y-7,'#d5a25a'); line(x-4,y-1,x+4,y-2,'#d5a25a');
    line(x-3,y-2,x+4,y-6,'#c2cdd4'); line(x-1,y-4,x-1,y-6,'#e7ead7');
    line(x+1,y-4,x+3,y-3,'#acb9cd'); box(x+2,y-6,1,1,'#fff2ce');
  }else if(k==='Brass Lantern'){
    P([[-4,-1],[-4,-8],[-2,-10],[2,-10],[4,-8],[4,-1],[2,0],[-2,0]],'#b68038');
    box(x-2,y-7,5,5,'#e3a84b'); box(x-1,y-6,2,3,'#fff1a1');
    line(x,y-8,x,y-2,'#78532e'); box(x-1,y-11,3,1,ink);
  }else if(itemDef(k)?.ranged){
    P([[-4,-12],[1,-11],[5,-8],[6,-5],[4,-2],[-2,1],[0,-2],[3,-5],[2,-8]],'#9b582d');
    line(x-4,y-11,x-2,y,'#edd79a');line(x+1,y-10,x+4,y-7,'#f6c57b');
    box(x+3,y-5,2,2,'#ce9353');
  }else if(k==='Arrows'){
    P([[-5,-3],[2,-9],[6,-6],[0,0]],'#a75d3a');
    for(const [a,b] of [[-3,-4],[-1,-5],[1,-6]]){
      line(x+a,y+b,x+a-2,y+b-4,ink);box(x+a-2,y+b-4,2,2,'#e7d19d');
    }
    line(x-2,y-2,x+4,y-7,'#eab46d');
  }else if(k==='Garlic'){
    line(x,y-4,x+2,y-10,ink);line(x,y-4,x+1,y-9,'#91aa57');
    P([[-5,-4],[-3,-6],[0,-6],[3,-5],[5,-3],[3,0],[-2,0],[-5,-2]],'#d8ccb7');
    line(x-2,y-4,x-1,y-1,'#fff1d5');line(x+1,y-4,x+2,y-1,'#b19597');
  }else if(k==='Ginseng'){
    P([[0,-8],[2,-7],[2,-5],[5,-2],[4,0],[1,-2],[-1,0],[-3,0],[-2,-4],[-4,-6],[-2,-7]],'#b77b4d');
    line(x-1,y-4,x-2,y-1,'#ffd097');line(x+1,y-4,x+4,y-1,'#e0a969');
    line(x,y-7,x-3,y-10,'#6c9a4a');line(x+1,y-8,x+4,y-10,'#9bb762');
  }else if(k==='Ash'){
    P([[-6,-2],[-2,-5],[0,-4],[4,-5],[6,-1],[3,0],[-4,0]],'#827b7e');
    line(x-5,y-2,x-2,y-4,'#c2b8ac');box(x+2,y-3,2,1,'#dfab51');
    box(x-1,y-2,1,1,'#e2ce93');box(x+4,y-1,1,1,'#50444a');
  }else if(k==='Nightshade'){
    line(x-4,y-1,x+2,y-8,ink);line(x-3,y-1,x+2,y-8,'#79a05b');
    P([[-6,-5],[-5,-8],[-1,-6],[0,-4],[-3,-3]],'#567245');
    P([[0,-7],[2,-10],[5,-9],[6,-6],[3,-4],[1,-5]],'#874b9f');
    box(x+3,y-8,2,1,'#d799d1');box(x+2,y-6,1,1,'#efa96f');
  }else if(itemDef(k)?.slot==='weapon'){
    const color=k==='Blessed Blade'?'#ffe08f':k==='Steel Sword'?'#d4e8e8':'#9eb2b9';
    P([[-5,-1],[-2,-5],[4,-11],[6,-11],[6,-9],[0,-3],[-3,0]],color);
    line(x-1,y-5,x+4,y-10,'#fff1d4');line(x-4,y-6,x+1,y-2,'#c69c50');
    box(x-5,y-1,2,2,'#956a36');
  }else if(itemDef(k)?.slot==='shield'){
    P([[-6,-10],[-3,-12],[4,-12],[6,-10],[5,-5],[1,0],[-3,-2],[-6,-6]],'#ba9a60');
    P([[-4,-10],[4,-10],[4,-6],[1,-2],[-3,-4],[-4,-7]],k==='Kite Shield'?'#41668a':'#8c542c');
    line(x,y-9,x,y-4,'#f4d37e');line(x-2,y-7,x+2,y-7,'#f4d37e');
  }else if(itemDef(k)?.slot==='armor'){
    P([[-3,-11],[3,-11],[7,-8],[5,-5],[3,-6],[3,0],[-4,0],[-4,-6],[-6,-5],[-8,-8]],'#8f9b9e');
    line(x-5,y-8,x+3,y-9,'#e4e1ce');
    for(let i=-7;i<0;i+=2) line(x-3,y+i,x+2,y+i,k==='Plate Mail'?'#c9d4d3':'#525c6b');
  }else{
    for(const [a,b] of [[-3,-1],[3,-2],[0,0]]){
      oval(x+a,y+b-2,3,2,ink); oval(x+a,y+b-2,2,1,'#cd973e');
      box(x+a-1,y+b-3,2,1,'#ffe080'); box(x+a,y+b-1,2,1,'#8c5a22');
    }
  }
}
export function timber(x: number,y: number,w: number,d: number,z: number) {
  const a=x-Math.floor(w/2), b=y-d;
  const p=(u: number,v: number,h: number)=>project(a+u,b+v,h);
  for (const [u,v] of [[2,2],[w-2,2],[2,d-1],[w-2,d-1]]) {
    poly([p(u-1,v,z),p(u+2,v,z),p(u+2,v,0),p(u-1,v,0)],'#694123',ink);
    line(...p(u,v,z-2),...p(u,v,2),'#b78047');
  }
  poly([p(0,d,z),p(w,d,z),p(w,d,z-3),p(0,d,z-3)],'#53301d',ink);
  poly([p(w,0,z),p(w,d,z),p(w,d,z-3),p(w,0,z-3)],'#64391f',ink);
  poly([p(0,0,z),p(w,0,z),p(w,d,z),p(0,d,z)],'#a66e40',ink);
  for(let j=1;j<d;j++){
    const n=hash(w,j);
    line(...p(1,j,z),...p(w-1,j,z),j%4===0?'#573822':j%4===1?'#b7834b':'#95613b');
    line(...p(3+n%3,j,z),...p(w-4-n%5,j,z),j%4===0?'#63422b':'#a87344');
  }
  line(...p(1,1,z),...p(w-1,1,z),'#d19a62');
  line(...p(w-1,2,z),...p(w-1,d-1,z),'#c58b52');
}
export function vial(x: number,y: number,c: string) {
  box(x-1,y-7,3,4,ink); box(x,y-7,1,4,'#c5c0ae');
  oval(x,y-2,4,3,ink); oval(x,y-2,3,2,c);
  box(x-2,y-3,2,1,'#eeefd2'); box(x,y-1,2,1,'#312933');
}
export function flame(x: number,y: number,clock: number) {
  const sway=(Math.floor(clock/95)+x)%3-1;
  poly([[x-4,y],[x-4,y-3],[x-2,y-5],[x+sway,y-9],[x+1,y-5],[x+3,y-7],[x+4,y-3],[x+3,y+1]],'#a94329',ink);
  poly([[x-3,y],[x-2,y-4],[x+sway,y-6],[x+1,y-3],[x+3,y-4],[x+3,y]],'#f58f2d');
  poly([[x-2,y],[x,y-4],[x+1,y-1],[x+2,y-2],[x+2,y+1]],'#ffe992');
  box(x-2,y+1,5,1,'#d75922');
}
export function taperFlame(x: number,y: number,t: number) {
  box(x,y-3,1,3,'#db7930');
  box(x+Math.floor(t/143+x)%3-1,y-4,1,2,'#e9a740');
  box(x,y-2,1,2,'#fff3b2');
}
export function door(o: WorldObject,cut: boolean) {
  let {x,y}=o;
  if(cut && o.open) {
    line(x-7,y-2,x-7,y-10,'#402617');
    line(x-7,y-10,x-12,y-15,'#9e6b3e');
    return;
  }
  arch(x-2,y,22,24,'#b8a586');
  arch(x-2,y-2,20,22,'#c8b391','#7a6c57');
  arch(x-2,y,17,21,'#251d17');
  for(const [dx,dy] of [[-9,-18],[-6,-21],[2,-21],[5,-18]]){
    box(x+dx,y+dy,2,1,'#766a59'); box(x+dx,y+dy+1,1,1,'#e0c8a0');
  }
  poly([[x-4,y-24],[x,y-24],[x-1,y-21],[x-3,y-21]],'#cfb88f','#86745b');
  if(o.open){
    poly([[x-10,y-2],[x-10,y-17],[x-16,y-22],[x-17,y-9]],'#743f25',ink);
    line(x-13,y-18,x-14,y-8,'#b88149'); box(x-15,y-12,1,1,'#ffcf72');
  }else{
    arch(x-2,y-1,15,20,'#764829');
    for(let i=-8;i<=4;i+=3) line(x+i,y-14,x+i,y-2,i%2?'#382519':'#aa7344');
    for(const j of [6,13]) line(x-8,y-j,x+4,y-j,'#303135');
    box(x+1,y-9,3,2,'#d7ac51'); box(x+1,y-9,1,1,'#fff09e');
  }
  line(x-12,y,x+10,y,'#1e1a18');
  line(x-10,y+1,x+8,y+1,'#afa28c');
}
function well(x: number,y: number,clock: number) {
  const rim=(a: number,b: number): Point[]=>[[x-a,y-b-4],[x-a+5,y-b-10],[x+a-5,y-b-10],[x+a,y-b-4],[x+a,y-b+3],[x+a-5,y-b+8],[x-a+5,y-b+8],[x-a,y-b+3]];
  oval(x+3,y+4,22,7,'rgba(0,0,0,.36)');
  poly(rim(21,0),'#756c61',ink);
  poly(rim(21,6),'#aa9d84',ink);
  poly(rim(17,6),'#244747','#3c3933');
  poly(rim(14,6),'#346671','#22363d');
  for(let i=-16;i<=16;i+=6){
    line(x+i,y+3,x+i,y+7,'#4b4137'); box(x+i-1,y+4,3,1,'#958b75');
  }
  const phase=Math.floor(clock/170);
  for(let i=0;i<20;i++){
    const n=hash(i,phase%12), a=n%25-12, b=(n>>>8)%8-10;
    box(x+a,y+b,1+n%3,1,i%4===0?'#b7d8c0':'#54868f');
  }
  for(let i=0;i<2;i++){
    const radius=2+Math.floor(clock/170+i*5)%10;
    for(const side of [-1,1]){
      line(x-4+side*radius,y-9,x-4+side*(radius-2),y-8+Math.floor(radius/4),'#8ab4b1');
      box(x-4+side*(radius-2),y-10,1,1,'#abc8b7');
    }
  }
  wall(x+2,y-3,5,9,false,5);
  oval(x-4,y-14,7,3,ink); oval(x-4,y-15,6,2,'#bdaf90'); oval(x-4,y-15,4,1,'#5690a4');
  box(x-5,y-19,1,6,'#9fd9d3'); box(x-3,y-17,1,4,'#75bbc0'); box(x-6,y-18,1,1,'#d0e7d6');
}
function foliage(x: number,y: number,salt: number) {
  const r=rng(salt);
  oval(x,y,12,4,'rgba(18,22,13,.47)');
  for(let i=0;i<110;i++){
    const a=(r()-.5)*22,b=(r()-.5)*13;
    if(a*a/121+b*b/42>1) continue;
    box(x+a,y-4+b,2,1,['#273920','#40552b','#5e7836','#7f8943','#96a34c'][i%5]);
    if(i%19===0) box(x+a,y-5+b,1,1,['#c47178','#e8c577','#7f71ae'][salt%3]);
  }
}

function banner(x: number,y: number,t: number,red?: boolean) {
  const sway=Math.round(Math.sin(t/570+x)*2);
  const cloth=red?'#8c2d3b':'#3a4989', fold=red?'#b94954':'#596aab';
  line(x-10,y-23,x+10,y-23,'#b99058');
  box(x-11,y-24,2,3,'#deb472'); box(x+10,y-24,2,3,'#deb472');
  poly([[x-7,y-22],[x+8,y-22],[x+7+sway,y-5],[x+sway,y-1],[x-7+sway,y-5]],cloth,ink);
  line(x-6,y-21,x-6+sway,y-5,fold); line(x+6,y-20,x+5+sway,y-6,fold);
  line(x-6+sway,y-5,x+sway,y-2,'#c99c5c'); line(x+sway,y-2,x+6+sway,y-5,'#c99c5c');
  line(x,y-17,x+sway,y-7,'#d9a853'); line(x-3,y-13,x+4,y-13,'#e5c57d');
  line(x-2,y-15,x+3,y-10,'#b5894e'); box(x,y-13,1,1,'#fff0af');
}
function flowerbed(x: number,y: number) {
  wall(x-17,y-12,33,3,false,14);
  box(x-18,y-14,29,10,'#4b3b25');
  for(let i=0;i<55;i++){
    const n=hash(i,x), a=x-17+n%27,b=y-13+(n>>>9)%8;
    box(a,b,1,1,i%3?'#777238':'#654b2f');
    if(i%4===0){
      line(a,b,a+1,b-3,'#556536');
      box(a,b-3,3,1,['#d5ad56','#aa5b69','#8f85b2'][i%3]);
      box(a+1,b-4,1,1,'#e4cb99');
    }
  }
}
function placeSetting(x: number,y: number,cheese: boolean) {
  oval(x,y,4,2,'#473b32'); oval(x,y-1,3,1,'#d2c3a2');
  box(x-2,y-1,1,1,'#eee0b5');
  if(cheese){
    poly([[x-2,y-1],[x+1,y-4],[x+3,y-2],[x+2,y]],'#d9a447','#80562e');
    box(x+1,y-2,1,1,'#ffda7f');
  }
  box(x+5,y-2,3,1,'#b39061');
  box(x+6,y-5,1,4,'#ceab74');
  poly([[x+4,y-7],[x+8,y-7],[x+7,y-4],[x+5,y-4]],'#b49b70','#43352c');
  box(x+5,y-7,3,1,'#e5c29a');
}

export function prop(o: WorldObject,t: number) {
  const x=Math.round(o.x), y=Math.round(o.y);
  if(o.k==='folk'||o.k==='hero'){person(x,y,o);return;}
  if(o.k==='tree'){g.drawImage(trees[o.variant!],x-42,y-63);return;}
  if(o.k==='shrub'){foliage(x,y,o.variant!);return;}
  if(o.k==='well'){well(x,y,t);return;}
  if(o.k==='item'){itemIcon(o.item!,x,y-(o.z||0),o.lit,t);return;}
  if(o.k==='wall'){g.drawImage(wallSprite(o),x-25,y-23);return;}
  if(o.k==='pillar'){
    const h=o.height||15;
    wall(x-4,y-5,8,4,false,8);
    wall(x-3,y-4,6,h,false,6);
    wall(x-h-4,y-h-5,10,3,false,8);
    box(x-h-5,y-h+1,10,1,'#754f3a');
    for(let i=-4;i<4;i+=3) box(x-h+i,y-h,1,2,'#d1b58a');
    return;
  }
  if(o.k==='torch'){
    line(x,y,x-5,y-15,ink); line(x+1,y,x-4,y-15,'#997045');
    poly([[x-9,y-17],[x,y-17],[x-3,y-13],[x-6,y-13]],'#667074',ink);
    if(o.lit) flame(x-5,y-18,t);
    return;
  }
  if(o.k==='hearth'){
    const front=(i: number,j: number): Point=>[x-25+i+Math.floor(j*.47),y-25+j];
    const side=(i: number,j: number): Point=>[x+i+Math.floor(j*.47),y-25-i+j];
    stoneFace(front,25,22);
    stoneFace(side,7,22,true);
    poly([[x-25,y-25],[x-18,y-32],[x+7,y-32],[x,y-25]],'#9b8a74',ink);
    line(x-23,y-26,x-2,y-26,'#b9a488');
    for(const i of [-14,-5]) line(x+i,y-26,x+i+6,y-31,'#6c6155');
    arch(x-4,y-4,21,17,'#a18d76','#574c43');
    arch(x-4,y-4,17,14,'#282022');
    poly([[x-15,y-4],[x+8,y-4],[x+12,y],[x-11,y]],'#696257',ink);
    box(x-12,y-4,16,2,'#322621');
    if(o.lit) {
      for(const i of [-8,-3,2]) flame(x+i,y-5,t+i*13);
      for(let i=0;i<9;i++) box(x-11+i*2,y-4+hash(i,3)%2,1,1,Math.floor(t/120+i)%4?'#bc522b':'#ffbb55');
    }
    return;
  }
  if(o.k==='table'||o.k==='altar'){
    const isAltar=o.k==='altar';
    timber(x,y,isAltar?32:31,14,9);
    if(isAltar){
      poly([[x-16,y-23],[x-2,y-23],[x-2,y-9],[x+1,y-7],[x-13,y-7],[x-16,y-9]],'#d2ba89','#513a29');
      line(x-15,y-21,x-15,y-10,'#fff0be'); line(x-14,y-10,x-4,y-10,'#9b6041');
      vial(x-19,y-12,'#c14e4b'); vial(x+5,y-13,'#487abc');
      for(const side of [-1,1]){
        const a=x-7+side*13,b=y-16;
        box(a-2,b+4,5,1,'#9e713e'); line(a,b-2,a,b+4,'#e8bd67');
        line(a-3,b-2,a+3,b-2,'#c08d46');
        for(const i of [-3,0,3]){
          box(a+i,b-5,1,3,'#f8dda1');
          if(o.lit) taperFlame(a+i,b-5,t);
        }
      }
    }else{
      placeSetting(x-18,y-12,true);
      placeSetting(x-3,y-19,false);
      placeSetting(x+1,y-11,true);
    }
    return;
  }
  if(o.k==='pew'||o.k==='chair'){
    const w=o.k==='pew'?22:10;
    timber(x,y,w,6,5);
    const a=x-Math.floor(w/2);
    poly([project(a,y-6,12),project(a+w,y-6,12),project(a+w,y-6,6),project(a,y-6,6)],'#714522',ink);
    line(...project(a+1,y-6,11),...project(a+w-1,y-6,11),'#c78c51');
    for(const i of o.k==='pew'?[3,8,13,18]:[3,6]) line(...project(a+i,y-6,10),...project(a+i,y-6,7),'#452a1c');
    return;
  }
  if(o.k==='shelf'){
    timber(x,y,22,8,15);
    for(let j=0;j<2;j++){
      const b=y-18+j*7,a=x-22+j*3;
      box(a,b,21,6,'#311c15');
      for(let i=1;i<20;i+=3){
        const c=['#ae4d42','#a2793a','#476773','#6e7651'][hash(i,j)%4];
        box(a+i,b+1+(i%2),2,4-(i%2),c); box(a+i,b+4,2,1,'#e1b065');
      }
      box(a,b+5,22,1,'#b07a43');
    }
    return;
  }
  if(o.k==='chest'||o.k==='crate'){
    timber(x,y,15,9,6);
    if(o.open){
      poly([[x-14,y-12],[x+1,y-12],[x+1,y-7],[x-14,y-7]],'#614027',ink);
      line(x-13,y-11,x,y-11,'#d09b53');
      poly([[x-14,y-7],[x+1,y-7],[x+3,y-3],[x-12,y-3]],'#2c2422',ink);
    }else{
      poly([[x-15,y-8],[x-14,y-10],[x,y-10],[x+3,y-3],[x-12,y-3]],'#804c2b',ink);
      line(x-13,y-9,x-10,y-4,'#b4783e'); line(x-4,y-9,x-1,y-4,'#b4783e');
      if(o.k==='chest') box(x-6,y-6,3,3,'#daaa52');
      if(o.locked) box(x-5,y-5,1,1,ink);
    }
    for(const i of [-11,0]){
      line(x+i,y-3,x+i+1,y,'#4b3f32'); box(x+i,y-3,1,1,'#ae9471');
    }
    if(o.relicChest){
      box(x-7,y-2,4,2,'#cdaa66');
      box(x-6,y-3,2,1,'#f0c67a'); box(x-5,y-1,1,1,'#775032');
      if(!o.open) box(x-6,y-7,2,1,'#f0cd83');
      line(x-13,y-3,x+1,y-3,'#aa7841');
      if(o.open){
        line(x-14,y-12,x+1,y-12,'#b88848');
        line(x-13,y-11,x-11,y-7,'#d2a457');
        line(x-2,y-11,x,y-7,'#d2a457');
      }
    }
    return;
  }
  if(o.k==='barrel'){
    oval(x,y-5,6,7,ink); oval(x,y-5,5,6,'#76502e');
    for(const i of [-3,0,3]) line(x+i,y-10,x+i,y-1,i===0?'#aa7647':'#4b3525');
    oval(x,y-11,5,3,ink); oval(x,y-11,4,2,'#aa7a4e'); line(x-2,y-11,x+2,y-11,'#57402c');
    for(const i of [3,7]) line(x-4,y-i,x+4,y-i,'#a09780');
    if(o.tap){
      box(x-1,y-4,4,2,'#be8d48'); box(x+2,y-5,1,4,'#e5b263');
    }
    return;
  }
  if(o.k==='banner'||o.k==='tapestry'){
    if(o.k==='banner') line(x+5,y,x+5,y-23,'#4b3627');
    banner(x,y,o.k==='banner'?t:0,o.red);
    return;
  }
  if(o.k==='flowers'){flowerbed(x,y);return;}
  if(o.k==='sign'||o.k==='board'){
    const sign=o.k==='sign', dx=sign?-7:0;
    line(x+5,y,x+5,y-25,ink); line(x+6,y,x+6,y-25,sign?'#807872':'#a37349');
    if(sign){
      line(x+5,y-25,x-15,y-25,'#3a3531'); line(x+3,y-24,x-4,y-19,'#5e5754');
      for(const i of [-13,-1]) line(x+i,y-25,x+i,y-18,'#8e8675');
    }else{
      line(x-11,y,x-11,y-19,'#423021'); line(x-10,y,x-10,y-19,'#a37349');
    }
    box(x-11+dx,y-20,23-(sign?5:0),14,ink);
    box(x-10+dx,y-19,21-(sign?5:0),12,sign?'#50372b':'#805534');
    line(x-10+dx,y-18,x+10+dx-(sign?5:0),y-18,'#b48a55');
    if(sign){
      poly([[x-13,y-17],[x-5,y-17],[x-6,y-12],[x-11,y-12]],'#cc9d53','#2f2420');
      box(x-12,y-17,6,2,'#f0d99e'); line(x-5,y-16,x-3,y-14,'#cc9d53');
      box(x-10,y-12,1,3,'#dcad67'); box(x-12,y-10,5,1,'#bf8e4a');
    }else for(const [a,b,w] of [[-8,-17,6],[0,-16,8],[-4,-13,6]]){
      box(x+a,y+b,w,5,'#ddc094'); line(x+a+1,y+b+2,x+a+w-2,y+b+2,'#8f7150');
      box(x+a+2,y+b,1,1,'#5e4937');
    }
    return;
  }
  if(o.k==='cart'){
    timber(x,y-2,21,11,6);
    for(const side of [-1,1]) line(x+3,y-6+side*3,x+14,y-1+side*2,'#9a754a');
    for(const a of [-13,0]){
      oval(x+a,y-3,5,5,'#29231f'); oval(x+a,y-3,4,4,'#ac7b45'); oval(x+a,y-3,3,3,'#453524');
      line(x+a-3,y-3,x+a+3,y-3,'#9b714b'); line(x+a,y-6,x+a,y,'#9b714b');
      box(x+a,y-3,1,1,'#d49d64');
    }
    oval(x-11,y-13,5,3,'#64472b'); oval(x-11,y-14,4,2,'#a67b51');
    line(x-12,y-15,x-10,y-14,'#593e2b');
    return;
  }
  if(o.k==='bed'){
    timber(x,y,22,20,5);
    poly([[x-15,y-24],[x+6,y-24],[x+6,y-17],[x-15,y-17]],'#684329',ink);
    line(x-14,y-23,x+5,y-23,'#bd8b53');
    box(x-13,y-21,10,5,'#d1b79b'); box(x-12,y-21,7,1,'#efdbb5');
    box(x-14,y-15,20,10,'#a7454c');
    for(let j=0;j<9;j+=3) for(let i=0;i<19;i+=3) {
      box(x-13+i,y-15+j,2,2,(i+j)%2?'#d08269':'#78516c');
    }
    box(x-13,y-5,19,2,'#d4ad73'); return;
  }
  if(o.k==='bar'){
    timber(x,y,41,10,8);
    line(x-27,y-7,x+11,y-7,'#c18a54');
    for(let i=-25;i<=10;i+=7) box(x+i,y-6,1,3,'#543620');
    for(const i of [-20,-4]) placeSetting(x+i,y-13,false);
    vial(x+8,y-11,'#628866'); return;
  }
  if(o.k==='cauldron'){
    oval(x,y-1,8,2,'#211b18');
    for(const i of [-4,4]) line(x+i,y-4,x+i,y,'#635345');
    oval(x,y-6,9,5,'#231f20'); oval(x-1,y-6,7,4,'#444143');
    line(x-7,y-6,x-5,y-3,'#71635a');
    oval(x,y-10,9,3,'#938174'); oval(x,y-10,7,2,'#322826');
    oval(x,y-10,6,1,o.source?.lit?'#85613b':'#494032');
    if(o.source?.lit) {
      box(x-3,y-2,7,1,'#923f27');
      box(x-1,y-2,2,1,'#e68a39');
    }
    if(o.source?.lit) for(let i=0;i<4;i++){
      const age=(Math.floor(t/130)+i*3)%12,a=x+hash(i,1)%10-5;
      box(a,age<3?y-10:y-11-age,age<3?2:1,1,age<3?'#d1ae62':'rgba(206,194,176,.5)');
    }
  }
}

const wallSprites=new WeakMap<WorldObject,HTMLCanvasElement>();
function wallSprite(o: WorldObject): HTMLCanvasElement {
  const cached=wallSprites.get(o);
  if(cached) return cached;
  const {len,vertical,height}=o.wall!;
  const sprite=art((vertical?7:len)+28,(vertical?len:7)+27,()=>wall(25,23,len,height,vertical,6));
  wallSprites.set(o,sprite);
  return sprite;
}

export function roadBoard(x: number,y: number,label: string,icon?: ItemId){
  const width=Math.max(26,textWidth(label)+8+(icon?13:0));
  const a=x-Math.floor(width/2);
  poly([[a-2,y-7],[a+width-5,y-7],[a+width,y-4],[a+width-4,y+5],[a,y+5]],'#764d2d',ink);
  line(a,y-6,a+width-6,y-6,'#c19656');
  if(icon) itemIcon(icon,a+7,y+4,false);
  lettering(label,a+(icon?15:3),y-4,'#ffe2a5');
}

