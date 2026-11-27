import { bestiary, encounters } from '../data/bestiary';
import { itemDef } from '../data/items';
import { hash } from '../random';
import type { CompanionState, Enemy, FloatingText, PartyMember, PlayerState, Position, Projectile, ProjectileKind, Slash, Spark, SparkKind } from '../types';
import { sound } from './audio';
import { ink } from './canvas';
import { addDrop } from './loot';
import { blocked, roomAt, route, setDirection } from './navigation';
import { hitting, toast } from './selection';
import { session } from './session';
import { gainXP, partyHere, playerStats, state } from './state';

export const battle: {
  enemies: Enemy[];
  effects: FloatingText[];
  slash: Slash | null;
  projectiles: Projectile[];
  sparks: Spark[];
  playTime: number;
} = {enemies:[],effects:[],slash:null,projectiles:[],sparks:[],playTime:0};
let strikeAt=0,swings=0,repathAt=0;
export const meleeReach=18;
export function resetCombat() {
  session.engagement=null; battle.effects=[]; battle.slash=null; strikeAt=0; swings=0; repathAt=0;
  battle.projectiles=[];battle.sparks=[];
  battle.enemies=(encounters[state.zone]||[]).filter(([id])=>!state.flags.defeated[id]).map(([id,kind,patrol])=>({
    k:'enemy',id,kind,patrol,...bestiary[kind],
    b:roomAt(state.zone,...patrol[0]),
    maxHp:bestiary[kind].hp,
    x:patrol[0][0],y:patrol[0][1],dir:2,walk:0,waypoint:1,hit:0,wind:0,ready:0,impact:0,
    pick:kind==='wolf'?[-26,-26,53,36]:kind==='rat'?[-16,-17,33,21]:[-19,-36,39,40]
  }));
}
export function floatText(msg: string,x: number,y: number,color='#f8e830',edge=ink) {
  battle.effects.push({msg,x,y,color,edge,start:session.clock});
}
export function moveEnemy(o: Enemy | CompanionState,x: number,y: number,step: number) {
  const dx=x-o.x,dy=y-o.y,distance=Math.hypot(dx,dy);
  if(distance<.1) return;
  setDirection(o,dx,dy);
  const mx=o.x+dx/distance*Math.min(step,distance),my=o.y+dy/distance*Math.min(step,distance);
  const canMove=(x: number,y: number)=>!blocked(x,y)&&(!('k' in o)||roomAt(state.zone,x,y)===o.b);
  if(canMove(mx,o.y)) o.x=mx;
  if(canMove(o.x,my)) o.y=my;
  o.walk=Math.floor(battle.playTime/105)%4;
}
export function engage(o: Enemy) {
  state.player.combatMode=true;
  session.engagement=o;
  session.path=[]; session.speech=null; session.pending=null; repathAt=0;
}
export function toggleCombat() {
  state.player.combatMode=!state.player.combatMode;
  if(session.engagement) session.path=[];
  session.engagement=null;
}
export function strike(target: Enemy | null) {
  if(!battle.enemies.length||!state.player.combatMode||session.overlay||battle.playTime<strikeAt) return;
  if(itemDef(state.player.equip.weapon)?.ranged){
    strikeAt=battle.playTime+560;
    if(!state.player.arrows){toast('Out of arrows.',state.player);return;}
    const [x,y]=aim(target);
    if(launch('arrow',x,y,playerStats().atk)){
      state.player.arrows--;
      sound('bow');
    }
    return;
  }
  const distance=(o: Position)=>Math.hypot(state.player.x-o.x,state.player.y-o.y);
  const hittable=(o: Enemy)=>o.hp>0&&distance(o)<=meleeReach&&!blocked((state.player.x+o.x)/2,(state.player.y+o.y)/2);
  const enemy=target ? (hittable(target)?target:null)
    : battle.enemies.filter(hittable).sort((a,b)=>distance(a)-distance(b))[0];
  const dx=enemy?enemy.x-state.player.x:state.player.dir===3?-1:state.player.dir===2?1:0;
  const dy=enemy?enemy.y-state.player.y:state.player.dir===1?-1:state.player.dir===0?1:0;
  setDirection(state.player,dx,dy);
  battle.slash={x:state.player.x-3,y:state.player.y-11,angle:Math.atan2(dy,dx),start:session.clock};
  sound('sword');
  strikeAt=battle.playTime+410;
  if(!enemy||++swings%7===0){
    floatText('MISS',enemy?.x??state.player.x,(enemy?.y??state.player.y)-19,'#e2d1a7');
    sound('miss');
    return;
  }
  damageEnemy(enemy,playerStats().atk);
}
export function damageEnemy(enemy: Enemy,damage: number){
  sound('hit');
  enemy.hp=Math.max(0,enemy.hp-damage);
  enemy.hit=session.clock+150;
  floatText('-'+damage,enemy.x,enemy.y-(enemy.kind==='rat'||enemy.kind==='wolf'?23:enemy.kind==='warden'?51:46),'#fff2ba');
  if(enemy.hp) return;
  state.flags.defeated[enemy.id]=true;
  if(session.engagement===enemy){ session.engagement=null;session.path=[]; }
  addDrop('Gold',enemy.x,enemy.y,{gold:enemy.gold});
  const drop=enemy.kind==='captain'?(state.player.equip.weapon==='Longbow'?'Plate Mail':'Longbow'):enemy.drop;
  if(drop) addDrop(drop,enemy.x+9,enemy.y);
  awardXP(enemy.xp);
}
export function aim(target: Enemy | null=null,usePointer=true){
  const wx=session.mouse.x+session.cameraX,wy=session.mouse.y+session.cameraY;
  const hovered=usePointer&&session.mouse.shown?hitting(wx,wy):undefined;
  const nearest=battle.enemies.filter(o=>o.hp&&o.b===roomAt(state.zone,state.player.x,state.player.y)&&clearShot(o))
    .sort((a,b)=>Math.hypot(a.x-state.player.x,a.y-state.player.y)-Math.hypot(b.x-state.player.x,b.y-state.player.y))[0];
  const foe=target||(hovered?.k==='enemy'?hovered:nearest);
  if(foe) return [foe.x,foe.y];
  if(usePointer&&session.mouse.shown&&Math.hypot(wx-state.player.x,wy-state.player.y)>3) return [wx,wy];
  const [dx,dy]=[[0,1],[0,-1],[1,0],[-1,0]][state.player.dir];
  return [state.player.x+dx*100,state.player.y+dy*100];
}
export function clearShot(o: Position,origin: Position=state.player){
  const dx=o.x-origin.x,dy=o.y-origin.y,steps=Math.ceil(Math.hypot(dx,dy)/4);
  if(steps>45) return false;
  for(let i=1;i<steps;i++) if(blocked(origin.x+dx*i/steps,origin.y+dy*i/steps)) return false;
  return true;
}
export function launch(kind: ProjectileKind,x: number,y: number,damage: number,origin: PlayerState | Enemy | CompanionState=state.player){
  const dx=x-origin.x,dy=y-origin.y,distance=Math.hypot(dx,dy);
  if(distance<.1) return false;
  setDirection(origin,dx,dy);
  battle.projectiles.push({kind,x:origin.x,y:origin.y,dx:dx/distance,dy:dy/distance,damage,hostile:'k' in origin,
    remaining:kind==='fire'?180:155});
  return true;
}
export function updateProjectiles(dt: number, rescue: () => void){
  const zone=state.zone;
  battle.projectiles=battle.projectiles.filter(p=>{
    if(state.zone!==zone) return false;
    const fire=p.kind==='fire', travel=Math.min(p.remaining,dt*(fire?126:207));
    const steps=Math.ceil(travel/2);
    for(let i=0;i<steps;i++){
      p.x+=p.dx*travel/steps;
      p.y+=p.dy*travel/steps;
      const wall=blocked(p.x,p.y);
      const targets=p.hostile?partyHere():battle.enemies;
      const foe=!wall&&targets.find(o=>o.hp&&Math.hypot(o.x-p.x,o.y-p.y)<(fire?9:7));
      if(wall||foe){
        if(foe){
          if('k' in foe) damageEnemy(foe,p.damage);
          else hurtPartyMember(foe,p.damage,rescue);
        }
        burst(p.x,p.y-(fire?10:5),fire?'fire':'gold',fire?23:6);
        if(fire) sound('burst');
        else if(!foe) sound('miss');
        return false;
      }
    }
    p.remaining-=travel;
    if(p.remaining>0) return true;
    if(fire){burst(p.x,p.y-10,'fire',16);sound('burst');}
    else sound('miss');
    return false;
  });
}
export function burst(x: number,y: number,kind: SparkKind,count=16){
  for(let i=0;i<count;i++){
    const angle=i*2.399, speed=9+(hash(i,Math.round(x))%31);
    const rising=kind!=='fire';
    battle.sparks.push({x,y,kind,start:session.clock,life:350+(i*47)%430,
      vx:Math.cos(angle)*speed*(rising?.57:1),vy:Math.sin(angle)*speed-(rising?30:5),i});
  }
}
function hurtPartyMember(member: PartyMember,attack: number,rescue: () => void){
  const damage=Math.max(1,attack-playerStats(member).def);
  member.hp=Math.max(0,member.hp-damage);
  sound('hit');
  floatText('-'+damage,member.x,member.y-30,'#ff8572');
  if(!member.hp&&member===state.player){rescue();return true;}
  return false;
}
export function updateCombat(dt: number, rescue: () => void) {
  if(session.overlay||!battle.enemies.length) return;
  battle.playTime+=dt*1000;
  if(session.engagement){
    if(Math.hypot(session.engagement.x-state.player.x,session.engagement.y-state.player.y)<=meleeReach&&
      !blocked((session.engagement.x+state.player.x)/2,(session.engagement.y+state.player.y)/2)) {
      session.path=[];
      strike(session.engagement);
    }else if(battle.playTime>=repathAt){
      route(session.engagement.x,session.engagement.y);
      repathAt=battle.playTime+210;
    }
  }
  for(const o of battle.enemies){
    if(!o.hp) continue;
    o.walk=0;
    const [ox,oy]=o.patrol[0];
    const territory=(member: PartyMember)=>roomAt(state.zone,member.x,member.y)===o.b&&
      (o.kind==='warden'?member.y<84:Math.hypot(member.x-ox,member.y-oy)<(o.b?90:82));
    const target=o.wind?o.target:partyHere().filter(member=>member.hp&&territory(member))
      .sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y))[0];
    const distance=target?Math.hypot(target.x-o.x,target.y-o.y):Infinity;
    const inSight=target&&territory(target)&&clearShot(target,o);
    if(o.wind){
      if(battle.playTime<o.wind) continue;
      o.wind=0; o.ready=battle.playTime+o.recovery; o.impact=battle.playTime+130;
      if(target?.hp&&distance<=o.reach+2&&inSight){
        if(o.ranged){launch('arrow',target.x,target.y,o.atk,o);sound('bow');}
        else if(hurtPartyMember(target,o.atk,rescue)) return;
      }else if(target){floatText('MISS',target.x,target.y-28,'#e2d1a7');sound('miss');}
      continue;
    }
    if(distance<=o.reach&&inSight){
      setDirection(o,target.x-o.x,target.y-o.y);
      if(battle.playTime>=o.ready){o.wind=battle.playTime+o.windup;o.target=target;}
    }else if(distance<(o.ranged?85:60)&&inSight){
      moveEnemy(o,target.x,target.y,dt*o.speed);
    }else{
      const point=o.patrol[o.waypoint];
      if(Math.hypot(point[0]-o.x,point[1]-o.y)<1) o.waypoint=(o.waypoint+1)%o.patrol.length;
      moveEnemy(o,...o.patrol[o.waypoint],dt*o.speed*.32);
    }
  }
}

export function awardXP(amount: number) {
  gainXP(amount,member=>{
    sound('level');
    floatText('Level Up!',member.x,member.y-38,'#ffe48c');
  });
}
