import { box, ink, line, oval, poly } from '../engine/canvas';
import { battle } from '../engine/combat';
import { session } from '../engine/session';
import type { Enemy, Point } from '../types';
import { person } from './characters';
import { lettering, textWidth } from './text';

export function drawProjectiles(){
  for(const p of battle.projectiles){
    const x=p.x-session.cameraX,y=p.y-session.cameraY-(p.kind==='fire'?10:5);
    const tail=(d: number,color: string)=>line(x-p.dx*d,y-p.dy*d,x,y,color);
    if(p.kind==='fire'){
      for(let i=6;i>=1;i--){
        const d=i*3, r=i<3?2:1;
        box(x-p.dx*d+Math.sin(session.clock/45+i)*i*.43-r,y-p.dy*d+Math.cos(session.clock/42+i)*i*.48-r,r*2,r*2,
          ['#ffb144','#ed5b29','#aa432b'][Math.floor((i-1)/2)]);
      }
      oval(x,y,6,5,ink);oval(x,y,5,4,'#df4921');oval(x,y,3,3,'#ff9c2e');oval(x,y,2,2,'#fff4a6');
    }else{
      tail(19,'#5d4936');tail(12,ink);tail(10,'#d6b27a');
      box(x-1,y-1,3,3,ink);box(x,y,1,1,'#f9ecd1');
    }
  }
  battle.sparks=battle.sparks.filter(p=>session.clock-p.start<p.life);
  for(const p of battle.sparks){
    const age=(session.clock-p.start)/1000, x=p.x+p.vx*age-session.cameraX, y=p.y+p.vy*age+20*age*age-session.cameraY;
    const color=(p.kind==='fire'?['#fff0a2','#fd872d','#e14927']:
      p.kind==='arcane'?['#ffe38c','#a0f3e7','#4db3ac']:['#fff4c1','#ffdc76','#c9873f'])[p.i%3];
    box(x,y,p.i%5===0&&age<.32?2:1,1,color);
    if(p.i%5===0&&age<.24) box(x+1,y-1,1,3,color);
  }
}
export function enemyArt(o: Enemy) {
  const d=o.dir===3?-1:1, lunging=o.impact>battle.playTime;
  const x=Math.round(o.x)+(lunging&&o.dir>=2?d*3:0);
  const y=Math.round(o.y)+(lunging&&o.dir<2?(o.dir===1?-2:2):0);
  const step=[0,2,0,-2][o.walk],flash=o.hit>session.clock;
  const P=(points: readonly Point[],color: string)=>poly(points.map(([a,b])=>[x+a*d,y+b]),flash?'#fff6d8':color,ink);
  const L=(a: number,b: number,c: number,e: number,color: string)=>line(x+a*d,y+b,x+c*d,y+e,color);
  const D=(a: number,b: number,color: string)=>box(x+a*d,y+b,1,1,color);
  const bone='#b0a38d', gleam='#eee2be';
  if(o.kind==='wolf'){
    oval(x,y+1,17,4,'#2c382f');
    P([[-9,-7],[-16,-10],[-21,-7],[-17,-5],[-10,-4]],'#61646a');
    for(const [a,b] of [[-10,step],[3,-step]]){
      P([[a-3,-7],[a+1,-7],[a+1,-4],[a+b+2,1],[a+b-2,1],[a-3,-3]],'#515760');
      L(a-1,-4,a+b,0,'#a7a59a');
    }
    P([[-13,-5],[-13,-10],[-8,-14],[0,-12],[6,-14],[10,-7],[4,-4],[-4,-6],[-10,-3]],'#7c8181');
    P([[-12,-10],[-8,-13],[-3,-11],[1,-10],[4,-12],[3,-8],[-6,-8]],'#b5b7a7');
    const h=o.wind?-2:0;
    P([[5,-10+h],[5,-17+h],[10,-14+h],[13,-16+h],[14,-10+h],[20,-7+h],[18,-4+h],[10,-5+h]],'#8e9892');
    L(10,-8+h,17,-6+h,'#d1cdb6');D(13,-10+h,'#ffd589');D(19,-7+h,ink);
    return;
  }
  if(['highwayman','brigand','captain'].includes(o.kind)){
    const role=o.kind==='captain'?'captain':'brigand';
    person(x,y,{...o,role,combatMode:!!o.wind||lunging,
      equip:{weapon:o.ranged?'Longbow':'Tempered Blade',shield:role==='captain'?'Kite Shield':null}});
    if(flash) line(x-10,y-16,x+8,y-16,'#efd1a3');
    return;
  }
  if(o.kind==='rat'){
    const h=o.wind?-2:lunging?1:0,bob=Math.abs(step)/2;
    oval(x,y+1,10,3,'#27232b');
    L(-6,-3,-12,-3,ink);L(-12,-3,-16,0,ink);
    L(-6,-4,-12,-4,'#7c4e52');L(-12,-4,-16,-1,'#926468');
    P([[-8,-2],[-8,-6],[-4,-9-bob],[1,-8-bob],[5,-5],[6,-1],[1,0],[-5,0]],'#685158');
    P([[1,-5],[2,-9+h],[5,-10+h],[7,-7+h],[11,-4+h],[9,-2+h],[4,-2+h]],'#8c6c62');
    L(-7,-5,-3,-7-bob,'#b38b7b');L(-3,-7-bob,0,-6,'#aa8075');
    L(-4,-2,-6+step,1,ink);L(3,-2,4-step,1,ink);
    D(6,-6+h,'#ff815f');D(10,-4+h,'#dcb79d');
    if(o.wind){D(8,-2+h,gleam);D(10,-2+h,gleam);}
    return;
  }
  const boss=o.kind==='warden',h=boss?-6:0, arm=o.wind?-7:lunging?5:0;
  oval(x,y+1,boss?12:9,3,'#27232b');
  for(const [a,s] of [[-4,step],[3,-step]]){
    P([[a-1,-12],[a+2,-12],[a+1,-5+s],[a+3,-1+s],[a+3,1+s],[a-1,1+s],[a-2,-3+s]],bone);
    L(a,-10,a,-5+s,gleam);L(a,-4+s,a+1,-1+s,'#797061');
  }
  if(boss){
    P([[-7,-21],[-12,-19],[-12,-8],[-16,-2],[-9,-3],[-7,-1],[-2,-6],[1,-16]],'#672e3d');
    L(-10,-17,-10,-8,'#a84c54');L(-10,-8,-13,-3,'#ad5757');
  }
  P([[-6,-21+h],[-1,-23+h],[5,-20+h],[6,-15],[3,-10],[-4,-11],[-6,-15]],boss?'#57566a':bone);
  for(let i=-19;i<=-13;i+=2) L(-4,i,4,i+1,boss?'#a38862':'#50474b');
  L(-2,-21+h,-1,-12,gleam);
  P([[4,-20+h],[7,-20+h],[10,-16+arm],[12,-15+arm],[11,-12+arm],[8,-13+arm]],boss?'#8b7d6b':bone);
  P([[10,-15+arm],[16,-23+arm],[boss?20:18,-29+arm],[19,-23+arm],[13,-13+arm]],boss?'#ac7650':'#838e94');
  L(12,-15+arm,18,-25+arm,'#ebd6aa');L(9,-17+arm,14,-12+arm,'#af9162');
  if(boss){
    P([[-12,-20],[-9,-23],[-4,-21],[-3,-15],[-5,-9],[-9,-7],[-13,-12]],'#786341');
    L(-11,-18,-9,-11,'#d5ac66'); L(-10,-15,-6,-17,'#efd18c');
  }else L(-6,-20,-8,-13,gleam);
  P([[-8,-28+h],[-5,-30+h],[0,-29+h],[3,-26+h],[2,-23+h],[0,-23+h],[-1,-20+h],[-5,-20+h],[-6,-23+h],[-8,-24+h]],bone);
  L(-6,-27+h,0,-28+h,gleam);L(-5,-24+h,-3,-24+h,ink);D(0,-24+h,ink);
  D(-4,-24+h,boss?'#ff7256':'#e69e64');D(0,-25+h,boss?'#ff7256':'#e69e64');
  L(-4,-22+h,-1,-22+h,ink);
  if(boss){
    P([[-9,-29+h],[-10,-34+h],[-6,-32+h],[-3,-32+h],[0,-35+h],[1,-30+h],[4,-32+h],[3,-28+h]],'#917347');
    L(-8,-30+h,1,-30+h,'#e8b55f');
  }
}
export function drawCombatEffects() {
  if(battle.enemies.length){
    for(const o of battle.enemies){
      if(!o.hp||!session.visible.includes(o)) continue;
      const x=Math.round(o.x)-session.cameraX,y=Math.round(o.y)-session.cameraY+(o.kind==='rat'||o.kind==='wolf'?-19:o.kind==='warden'?-40:-34);
      if(o.hp<o.maxHp){
        box(x-9,y,19,4,ink);box(x-8,y+1,17,2,'#513335');
        box(x-8,y+1,Math.ceil(17*o.hp/o.maxHp),2,'#be503e');
      }
      if(o.wind){
        const fy=y-(o.hp<o.maxHp?2:1), fx=x+12;
        box(fx-1,fy-4,3,6,ink);box(fx,fy-3,1,3,'#ffd971');box(fx,fy+1,1,1,'#ffd971');
      }
    }
    if(battle.slash&&session.clock-battle.slash.start<165){
      const {x,y,angle,start}=battle.slash;
      const a=angle+(session.clock-start)/165*1.1;
      const point=(rad: number,r: number): Point=>[x-session.cameraX+Math.cos(a+rad)*r,y-session.cameraY+Math.sin(a+rad)*r*.67];
      poly([point(-.95,10),point(-.64,16),point(0,22),point(.52,20),point(0,18),point(-.54,14)],'#fff0bf','#9a6332');
    }
  }
  battle.effects=battle.effects.filter(e=>session.clock-e.start<1050);
  for(const e of battle.effects) lettering(e.msg,Math.round(e.x-session.cameraX-textWidth(e.msg)/2),
    Math.round(e.y-session.cameraY-(session.clock-e.start)/62),e.color,1,e.edge);
}
