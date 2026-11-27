import { itemName, items } from '../data/items';
import { spells } from '../data/spells';
import { chapel, reliquary, trapdoor } from '../data/zones';
import type { SpellId } from '../types';
import { sound } from './audio';
import { inside } from './canvas';
import { aim, battle, burst, clearShot, damageEnemy, floatText, launch } from './combat';
import { healCompanion } from './companion';
import { blocked, roomAt } from './navigation';
import { openReliquary } from './progress';
import { toast } from './selection';
import { session, setOverlay } from './session';
import { partyHere, state } from './state';

export const magic={manaRest:0,runePage:0};
export function knowsSpell(i: SpellId){return i<4||state.unlockedSpells.includes(i);}
export function learnSpell(i: SpellId){
  if(knowsSpell(i)){session.inventoryMessage='Already learned.';return false;}
  state.unlockedSpells.push(i);
  magic.runePage=1;
  session.inventoryMessage=spells[i].words+' learned.';
  sound('spell');
  return true;
}

export function updateMagic(dt: number){
  state.lightRemaining=Math.max(0,state.lightRemaining-dt);
  const inDanger=battle.enemies.some(o=>o.hp&&(o.wind||
    Math.hypot(o.x-state.player.x,o.y-state.player.y)<38&&!blocked((o.x+state.player.x)/2,(o.y+state.player.y)/2)));
  if(state.player.combatMode||inDanger||state.player.mp>=state.player.maxMp){magic.manaRest=0;return;}
  magic.manaRest+=dt;
  if(magic.manaRest>=9){state.player.mp++;magic.manaRest-=9;}
}

export function castSpell(index: SpellId){
  const fromBook=session.overlay==='spells';
  const spell=spells[index];
  if(!spell||session.speech||session.overlay&&session.overlay!=='spells') return;
  if(!knowsSpell(index)){toast('Learn this rune from Elira in Thornwatch.',state.player);return;}
  if(state.player.mp<spell.mp){toast('Not enough mana.',state.player);return;}
  const missing=spell.cost.find(id=>!state.reagents[items[id].reagent]);
  if(missing){toast('Need '+itemName(missing)+'.',state.player);return;}
  let lock;
  if(index===3&&state.zone==='court'&&inside(chapel,state.player.x,state.player.y)){
    lock=[reliquary,trapdoor].filter(o=>!state.flags.open[o.id!]&&Math.hypot(o.x-state.player.x,o.y-state.player.y)<=32)
      .sort((a,b)=>Math.hypot(a.x-state.player.x,a.y-state.player.y)-Math.hypot(b.x-state.player.x,b.y-state.player.y))[0];
  }
  if(index===3&&!lock){toast('No sealed lock nearby.',state.player);return;}
  if((index===1||index===4)&&partyHere().every(o=>o.hp===o.maxHp)){
    toast('Health is full.',state.player);return;
  }
  if(session.overlay) setOverlay(null);
  session.notice=null;
  state.player.mp-=spell.mp;
  for(const id of spell.cost) state.reagents[items[id].reagent]--;
  floatText(spell.words+'!',state.player.x,state.player.y-42,'#a9f1e5','#604723');
  sound('spell');
  if(index===0){
    state.lightRemaining=60;
    burst(state.player.x,state.player.y-15,'gold');
  }else if(index===1||index===4){
    const healing=index===4?Infinity:14;
    state.player.hp=Math.min(state.player.maxHp,state.player.hp+healing);
    healCompanion(healing);
    for(const member of partyHere()) burst(member.x,member.y-8,'gold',23);
    sound('heal');
  }else if(index===2){
    const [x,y]=aim(null,!fromBook);
    launch('fire',x,y,8+state.player.level*2);
    sound('fire');
  }else if(index===5){
    burst(state.player.x,state.player.y-11,'fire',52);
    for(const enemy of battle.enemies){
      if(!enemy.hp||enemy.b!==roomAt(state.zone,state.player.x,state.player.y)||
        Math.hypot(enemy.x-state.player.x,enemy.y-state.player.y)>65||!clearShot(enemy)) continue;
      damageEnemy(enemy,20+state.player.level*3);
      burst(enemy.x,enemy.y-11,'fire',22);
    }
    sound('burst');
  }else if(lock){
    if(lock===reliquary) openReliquary(true);
    else{
      state.flags.open.trapdoor=true;
      sound('unlock');
      toast('The iron seal releases.',lock);
    }
    burst(lock.x,lock.y-7,'arcane',24);
  }
}

