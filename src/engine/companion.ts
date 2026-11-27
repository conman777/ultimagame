import { itemDef } from '../data/items';
import { sera } from '../data/npcs';
import type { Npc, Point, Position, ZoneId } from '../types';
import { sound } from './audio';
import { battle, clearShot, damageEnemy, floatText, launch, meleeReach, moveEnemy } from './combat';
import { blocked, findRoute, roomAt, setDirection } from './navigation';
import { session } from './session';
import { companionHere, playerStats, state } from './state';

let companionPath: Point[]=[],companionRouteAt=0,companionAttackAt=0,companionBanterAt=0;
const companionSprite: Npc={k:'folk',x:sera.x,y:sera.y,role:'ranger',name:sera.name,topics:sera.topics};
export function companionActor(){
  const member=companionHere();
  if(!member) return null;
  return Object.assign(companionSprite,member,{
    b:roomAt(state.zone,member.x,member.y)});
}
export function resetCompanion(zone?: ZoneId,x?: number,y?: number){
  companionPath=[];companionRouteAt=companionAttackAt=0;companionBanterAt=session.clock+12000;
  if(!state.companion?.following||zone===undefined||x===undefined||y===undefined) return;
  const [dx,dy]=[[-13,4],[13,4],[0,13],[0,-13]].find(([a,b])=>
    !blocked(x+a,y+b)&&roomAt(zone,x+a,y+b)===roomAt(zone,x,y)&&
    !blocked(x+a/2,y+b/2))||[0,0];
  Object.assign(state.companion,{zone,x:x+dx,y:y+dy,walk:0,combatMode:false});
}
export function healCompanion(amount: number){
  const member=companionHere();
  if(member) member.hp=Math.min(member.maxHp,member.hp+amount);
}
export function updateCompanion(dt: number){
  const ally=companionHere();
  if(!ally) return;
  ally.walk=0;ally.combatMode=false;
  if(!ally.hp) return;
  const ranged=itemDef(ally.equip.weapon)?.ranged;
  const distance=(o: Position)=>Math.hypot(o.x-ally.x,o.y-ally.y);
  const foe=battle.enemies.filter(o=>o.hp&&o.b===roomAt(state.zone,ally.x,ally.y)&&distance(o)<96&&clearShot(o,ally))
    .sort((a,b)=>distance(a)-distance(b))[0];
  const reach=ranged?85:meleeReach;
  const nearby=foe&&distance(foe)<=reach;
  ally.combatMode=!!foe;
  if(nearby){
    companionPath=[];
    setDirection(ally,foe.x-ally.x,foe.y-ally.y);
    if(session.clock>=companionAttackAt){
      companionAttackAt=session.clock+(ranged?970:700);
      if(ranged){launch('arrow',foe.x,foe.y,playerStats(ally).atk,ally);sound('bow');}
      else {sound('sword');damageEnemy(foe,playerStats(ally).atk);}
      if(session.clock>=companionBanterAt){
        floatText(ranged?'I have the shot!':'With me!',ally.x,ally.y-42,'#c4e5a2');
        companionBanterAt=session.clock+17000;
      }
    }
    return;
  }
  const target=foe||state.player;
  if(!ally.following||distance(target)<(foe?14:18)) return;
  if(clearShot(target,ally)){
    companionPath=[];
    moveEnemy(ally,target.x,target.y,dt*70);
  }else{
    if(session.clock>=companionRouteAt){
      companionPath=findRoute(target.x,target.y,ally);
      companionRouteAt=session.clock+340;
    }
    if(companionPath.length){
      const [x,y]=companionPath[0];
      moveEnemy(ally,x,y,dt*70);
      if(Math.hypot(ally.x-x,ally.y-y)<.1) companionPath.shift();
    }
  }
  if(!foe&&state.zone==='thornwatch'&&session.clock>=companionBanterAt){
    floatText('Garrick keeps a good forge.',ally.x,ally.y-38,'#c4e5a2');
    companionBanterAt=session.clock+26000;
  }
}
