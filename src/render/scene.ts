import { sera } from '../data/npcs';
import { briarRoad, briarwood, bridge, brook, cryptObjects, hamletRoad, hearth, houses, surfaces, thornwatch, trapdoor } from '../data/zones';
import { box, g, ink, line, oval, surface } from '../engine/canvas';
import { battle } from '../engine/combat';
import { companionActor } from '../engine/companion';
import { drops } from '../engine/loot';
import { session } from '../engine/session';
import { playerStats, state } from '../engine/state';
import { phaseAt, sky } from '../engine/world';
import { hash } from '../random';
import type { House, HouseArt, Point, Scenery, WorldObject } from '../types';
import { courtArt, facadeGable, facadeWindows, terrain, wall, windowGlassHalf } from './abbey';
import { drawActTwoProp, drawBrook, drawBridgeRail, surfaceBuilding, surfaceTerrain } from './briarwood';
import { drawCompanion } from './characters';
import { enemyArt } from './combat';
import { cryptFloor, cryptProp, cryptRim } from './crypt';
import { door, prop, roadBoard } from './props';
import { drawHamletProp } from './thornwatch';

const terrainByZone={court:terrain,briarwood:surfaceTerrain(briarRoad,brook),thornwatch:surfaceTerrain(hamletRoad)};
const buildingArt=new Map<House,HouseArt>(courtArt);
for(const b of [...briarwood.buildings,...thornwatch.buildings]) buildingArt.set(b,surfaceBuilding(b));

const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const shadeLayer=surface(1,1);
const shadeContext=shadeLayer.getContext('2d')!;
const facadePixels=new WeakMap<HTMLCanvasElement,ImageData>();
type Lamp = [x: number,y: number,radius: number,strength: number,warmth: number,aspect: number,
  mask?: 'window' | 'rose' | 'attic' | 'outdoors'];
let shadeImage: ImageData,lightMap: Float32Array,warmMap: Float32Array;
export function nightShade(w: number,h: number,active: House | undefined) {
  if(shadeLayer.width!==w||shadeLayer.height!==h||!shadeImage){
    shadeLayer.width=w; shadeLayer.height=h;
    shadeImage=shadeContext.createImageData(w,h);
    lightMap=new Float32Array(w*h);
    warmMap=new Float32Array(w*h);
  }
  lightMap.fill(0);
  warmMap.fill(0);
  const underground=state.zone==='crypt', [red,green,blue,darkness,glow]=sky;
  const lampGlow=underground?1:glow;
  const lamps: Lamp[]=session.visible.filter(o=>o.light&&o.lit).map(o=>{
    const offset=o.k==='torch'?18:o.k==='item'?(o.z??0)+9:11;
    const flicker=Math.sin(session.clock/131+o.x)*.035;
    return [o.x-(o.k==='item'?0:5),o.y-offset,o.light!,(.97+flicker)*lampGlow,.64,o.k==='torch'?.71:.84];
  });
  const facades: {x: number;y: number;image: ImageData}[]=[];
  if(state.zone!=='crypt'&&glow>0){
    const court=state.zone==='court';
    for(const b of surfaces[state.zone].buildings){
      if(b===active||b.x>session.cameraX+w+85||b.x+b.w<session.cameraX-25) continue;
      const facade=buildingArt.get(b)!.facade;
      let image=facadePixels.get(facade);
      if(!image){
        image=facade.getContext('2d')!.getImageData(0,0,facade.width,facade.height);
        facadePixels.set(facade,image);
      }
      facades.push({x:b.x-84-session.cameraX,y:b.y-76-session.cameraY,image});
      for(const pane of facadeWindows(b,court)){
        const x=b.x+pane.x,y=b.y+pane.y;
        lamps.push([x,y-8,8,glow,1,1,'window']);
        lamps.push([x+(pane.east?17:2),y+13,pane.east?18:23,(pane.east?.62:.88)*glow,1,.56,'outdoors']);
      }
      if(!b.tower){
        const [x,y]=facadeGable(b,court);
        lamps.push([b.x+x,b.y+y-(b.chapel?13:8),6,.88*glow,.82,1,b.chapel?'rose':'attic']);
      }
    }
  }
  const carried=playerStats().light, magic=state.lightRemaining>0;
  const radius=underground?24:active?36:29;
  lamps.push([state.player.x-4,state.player.y-8,radius+carried+(magic?44:0),
    magic?.96+Math.sin(session.clock/150)*.035:.92*lampGlow,magic?.86:carried===32?.78:carried?.46:.22,.84]);
  for(const p of battle.projectiles) if(p.kind==='fire') lamps.push([p.x,p.y-10,34,.99,1,.81]);
  for(const p of battle.sparks) if(p.kind==='fire'&&p.i===0)
    lamps.push([p.x,p.y,33,Math.max(0,1-(session.clock-p.start)/380),.9,.86]);

  for(const [wx,wy,r,strength,warm,aspect,mask] of lamps){
    const x=Math.round(wx-session.cameraX),y=Math.round(wy-session.cameraY),yr=r*aspect;
    for(let j=Math.max(0,Math.ceil(y-yr));j<=Math.min(h-1,Math.floor(y+yr));j++){
      const dy=((j-y)/yr)**2;
      for(let i=Math.max(0,Math.ceil(x-r));i<=Math.min(w-1,Math.floor(x+r));i++){
        const d=dy+((i-x)/r)**2;
        if(d>=1) continue;
        if(mask==='outdoors'){
          if(facades.some(({x,y,image})=>{
            const u=i-x,v=j-y;
            return u>=0&&u<image.width&&v>=0&&v<image.height&&image.data[(v*image.width+u)*4+3]>0;
          })) continue;
        }else if(mask==='window'){
          const height=8+y-j;
          if(height<3||height>13||Math.abs(i-x)>windowGlassHalf(height)) continue;
        }else if(mask==='rose'){
          if((i-x)**2+(j-y)**2>19||i===x||j===y) continue;
        }else if(mask==='attic'){
          if(i===x||Math.abs(i-x)>2||Math.abs(j-y)>3) continue;
        }
        const v=strength*Math.min(1,(1-d)/.61), idx=j*w+i;
        lightMap[idx]=Math.max(lightMap[idx],v);
        warmMap[idx]=Math.max(warmMap[idx],v*warm);
      }
    }
  }
  const data=shadeImage.data;
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const i=y*w+x,v=lightMap[i];
    const d=(bayer[((y+session.cameraY)&3)*4+((x+session.cameraX)&3)]+.5)/16;
    const warm=warmMap[i], lit=v>d, index=i*4;
    data[index]=lit?64+warm*171:underground?15:red;
    data[index+1]=lit?42+warm*95:underground?17:green;
    data[index+2]=lit?26+warm*18:underground?28:blue;
    data[index+3]=lit?Math.round((underground?1:Math.min(1,darkness/95))*55*(1-v)+warm*59):underground?170:Math.round(darkness);
  }
  shadeContext.putImageData(shadeImage,0,0);
  g.drawImage(shadeLayer,0,0);
}

function smoke(origin: Point | undefined) {
  if(!origin||!hearth.lit) return;
  const [x,y]=origin;
  for(let i=3;i>=0;i--){
    const age=(session.clock/92+i*8)%32,a=x+age*.47+Math.sin(age/5)*2,k=y-age*.52;
    const alpha=(1-age/32)*.68;
    oval(a,k,2+Math.floor(age/11),1+Math.floor(age/14),`rgba(165,149,132,${alpha})`);
    box(a-1,k-1,2+Math.floor(age/12),1,`rgba(216,197,169,${alpha*.7})`);
  }
}
export function ambient(active: House | undefined) {
  if(active) return;
  const night=phaseAt(state.time)===3;
  for(let i=0;i<37;i++){
    const n=hash(i,16), phase=session.clock/1000+(n%48)/8;
    const x=295+(n>>>9)%420+Math.cos(phase)*8+(night?0:phase*5%31);
    const y=303+(n>>>20)%137+Math.sin(phase*1.4)*6;
    if(houses.some(b=>x>b.x-40&&x<b.x+b.w+1&&y>b.y-28&&y<b.y+b.h+2)) continue;
    if(night){
      if(Math.sin(phase*2.7)<.12) continue;
      box(x-1,y,3,1,'#81783a'); box(x,y-1,1,3,'#81783a'); box(x,y,1,1,'#e6d980');
    }else{
      const colors=['#ebaf47','#c97a35','#a95732','#e6c36a'];
      line(x,y,x+2,y+Math.round(Math.sin(phase*3)),colors[i%4]);
    }
  }
}
function drawEastGate(o: WorldObject){
  const {x,y}=o,b=state.flags.open['east-road']?-15:0;
  for(const a of [-17,15]) wall(x-2,y+a,6,14,true,7);
  for(let a=-13;a<=14;a+=4){
    line(x-16,y+a-16,x+b,y+a+b,ink);
    line(x-15,y+a-16,x+1+b,y+a+b,'#867560');
  }
  line(x-12,y-26,x-12,y+1,'#605745');
  roadBoard(x-19,y-28,o.label!);
}
export function drawCrypt(){
  g.drawImage(cryptFloor,0,0);
  const ally=companionActor();
  session.visible=[...cryptObjects.filter(o=>(!o.id||!state.flags.collected[o.id])),...drops.filter(o=>o.zone==='crypt'),
    ...battle.enemies.filter(o=>o.hp),...(ally?[ally]:[])];
  const actor: Scenery={...state.player,k:'hero',walk:session.playerWalk};
  const layers=[...session.visible,actor].sort((a,b)=>a.y-b.y);
  for(const o of layers) {
    if(o.k==='enemy') enemyArt(o);
    else if(o===ally) drawCompanion(ally);
    else cryptProp(o,session.clock);
  }
  g.drawImage(cryptRim,0,0);
}
export function drawScene(active: House | undefined,w: number,h: number) {
  if(state.zone==='crypt') return;
  g.save();
  g.translate(-session.cameraX,-session.cameraY);
  const zone=surfaces[state.zone], ally=companionActor();
  g.drawImage(terrainByZone[state.zone],0,0);
  if(zone===briarwood) drawBrook(session.clock);
  session.visible=[...zone.objects.filter(o=>o!==sera||!state.companion),...drops.filter(o=>o.zone===state.zone),
    ...battle.enemies.filter(o=>o.hp),...(ally?[ally]:[])].filter(o=>(o.k==='enemy'||!o.id||!state.flags.collected[o.id])&&(!o.facade||o.facade!==active)&&(!o.b||o.b===active||o.k==='door')&&
    o.x>=session.cameraX-100&&o.x<=session.cameraX+w+70&&o.y>=session.cameraY-20&&o.y<=session.cameraY+h+77);
  const behindRoom=(o: WorldObject)=>active&&(o.k==='tree'||o.k==='shrub')&&o.y<=active.y+active.h&&
    o.x>=active.x-30&&o.x<=active.x+active.w+35;
  if(active){
    for(const o of session.visible.filter(behindRoom).sort((a,b)=>a.y-b.y)) prop(o,session.clock);
    const {rugs,back}=buildingArt.get(active)!;
    g.drawImage(rugs,active.x,active.y);
    g.drawImage(back,active.x-23,active.y-23);
  }
  const layers: WorldObject[]=[...session.visible.filter(o=>!behindRoom(o)),{...state.player,k:'hero',walk:session.playerWalk}];
  if(zone===briarwood) layers.push({x:bridge.left,y:bridge.bottom,depth:bridge.bottom,k:'bridge-rail'});
  for(const b of zone.buildings){
    if(b.x>session.cameraX+w+90||b.x+b.w<session.cameraX-40) continue;
    layers.push({b,k:b===active?'front':'roof',x:b.x,y:b.y+b.h,depth:b.y+b.h-.1});
  }
  layers.sort((a,b)=>(a.depth??a.y)-(b.depth??b.y));
  for(const o of layers){
    if(o.k==='roof'){
      const {facade,smoke:origin}=buildingArt.get(o.b!)!;
      g.drawImage(facade,o.b!.x-84,o.b!.y-76);
      smoke(origin);
    }
    else if(o.k==='bridge-rail') drawBridgeRail(o.y);
    else if(o.k==='front') g.drawImage(buildingArt.get(o.b!)!.front,o.b!.x-8,o.b!.y-5);
    else if(o.k==='door') door(o,o.b===active);
    else if(o.k==='east-gate') drawEastGate(o);
    else if(o.k==='enemy') enemyArt(o);
    else if(o===ally) drawCompanion(ally);
    else if(drawActTwoProp(o,session.clock)||drawHamletProp(o,session.clock)) continue;
    else if(o===trapdoor) cryptProp(o,session.clock);
    else prop(o,session.clock);
  }
  g.restore();
}

