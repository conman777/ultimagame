import { itemName, items } from '../data/items';
import { guard, host, sera, seraRoad } from '../data/npcs';
import { propNames } from '../data/props';
import { bed, cryptEntry, cryptObjects, eastGate, onBridge, ordersChest, reliquary, surfaces, trapdoor } from '../data/zones';
import { zoneIds } from '../types';
import type { EquipmentSlot, GameState, Npc, Point, Scenery, WorldObject, ZoneId } from '../types';
import { sound, syncSound } from './audio';
import { awardXP, resetCombat } from './combat';
import { resetCompanion } from './companion';
import { addDrop, dropObject, drops } from './loot';
import { learnSpell, magic } from './magic';
import { blocked, roomAt, setDirection } from './navigation';
import { openReliquary, revealConspiracy, updateRoadQuest } from './progress';
import { toast } from './selection';
import { session, setOverlay } from './session';
import { loadGame, receiveItem, resetGame, saveGame, state } from './state';
import { phaseAt, resetWorld, schedule } from './world';

export function paperdollMember(){return session.packMember==='sera'&&state.companion||state.player;}
for(const [list,prefix] of zoneIds.map(zone=>[zone==='crypt'?cryptObjects:surfaces[zone].objects,zone] as const)){
  list.forEach((o,i)=>{
    o.id??=`${prefix}-${i}`;
    if(o.k==='door'||o.k==='chest') persistToggle(o,'open',false);
    if(o.light) persistToggle(o,'lit',o.autoLight||o.k==='torch'&&!o.b&&prefix==='court'
      ?()=>phaseAt(state.time)!==1:o.lit??true);
  });
}
function persistToggle(o: Scenery | Npc,key: 'open' | 'lit',initial: boolean | (() => boolean)){
  const id=o.id!;
  Object.defineProperty(o,key,{
    get:()=>state.flags[key][id]??(typeof initial==='function'?initial():initial),
    set:(value: boolean)=>{state.flags[key][id]=value;}
  });
}
for(const chest of [reliquary,ordersChest]){
  Object.defineProperty(chest,'locked',{get:()=>!chest.open});
}
function restoreGame(saved: GameState){
  Object.assign(state,saved);session.playerWalk=0;
  drops.splice(0,drops.length,...saved.flags.dropped.map(dropObject));
  session.visible=[];session.path=[];session.speech=null;session.notice=null;session.pending=null;
  resetWorld();magic.manaRest=0;session.stepDistance=0;
  setOverlay(null);session.keys.clear();resetCombat();resetCompanion();
  session.chronicleAct=1;session.packMember='wayfarer';
  syncSound();
}
function changeZone(zone: ZoneId,x: number,y: number){
  state.zone=zone;state.player.x=x;state.player.y=y;state.player.dir=0;session.playerWalk=0;
  state.player.combatMode=false;session.pending=null;session.path=[];session.speech=null;session.notice=null;session.visible=[];
  resetCombat();resetCompanion(zone,x,y);session.stepDistance=0;
}
export function rescue(){
  changeZone('court',bed.x+12,bed.y+3);
  state.player.hp=Math.ceil(state.player.maxHp/2);
  session.keys.clear();
  session.speech={o:host,msg:'Easy now. We brought thee back to the inn. Rest here until thy strength returns.'};
}

function useRoad(o: WorldObject){
  if(o===eastGate&&!state.flags.open['east-road']){
    toast('The east road is barred until Warden Vale opens it.',o);
    return;
  }
  const {destination,arrival}=o;
  if(!destination||!arrival) return;
  changeZone(destination,...arrival);
  if(destination==='briarwood'&&state.quests.briarwood_road==='hidden'){
    state.quests.briarwood_road='active';
    state.quests.watchtower='active';
  }
  if(destination==='thornwatch'){
    state.flags.dialogue.thornwatchReached=true;
    updateRoadQuest();
  }
  sound('doorOpen');
  toast({court:"Pilgrim's Court",briarwood:'Briarwood Road',thornwatch:'Thornwatch Hamlet'}[destination],state.player);
}
export function togglePack(){setOverlay(session.overlay==='pack'?null:'pack');}
export function toggleChronicle(){setOverlay(session.overlay==='chronicle'?null:'chronicle');}
function openTrade(o: Npc){session.trader=o;session.tradeMode='buy';session.tradePage=0;setOverlay('trade');}
export function useItem(){
  const member=paperdollMember();
  const id=state.bag[session.selected], item=items[id];
  if(!item) return;
  if(item.slot){
    const previous=member.equip[item.slot];
    member.equip[item.slot]=id;
    if(previous) state.bag.splice(session.selected,1,previous);
    else state.bag.splice(session.selected,1);
    session.inventoryMessage=id+' equipped.';
  }else if(item.spell!==undefined){
    if(!learnSpell(item.spell)) return;
    state.bag.splice(session.selected,1);
  }else if(item.heal||item.mana){
    const heals=item.heal&&member.hp<member.maxHp;
    const restores=item.mana&&member===state.player&&state.player.mp<state.player.maxMp;
    if(!heals&&!restores){session.inventoryMessage='Nothing to restore.';return;}
    if(heals) member.hp=Math.min(member.maxHp,member.hp+item.heal!);
    if(restores) state.player.mp=Math.min(state.player.maxMp,state.player.mp+item.mana!);
    sound(item.mana?'potion':'bread');
    state.bag.splice(session.selected,1);
    session.inventoryMessage=itemName(id)+' used.';
  }else return;
  session.selected=-1;
}
export function unequip(slot: EquipmentSlot){
  const member=paperdollMember(), id=member.equip[slot];
  if(!id) return;
  state.bag.push(id);member.equip[slot]=null;
  session.selected=state.bag.length-1;session.inventoryMessage=id+' removed.';
}
export function dropItem(){
  const item=state.bag[session.selected];
  if(!item) return;
  const active=(x: Point)=>roomAt(state.zone,...x);
  const room=active([state.player.x,state.player.y]);
  const spots=[[8,9],[-8,9],[15,1],[-15,1],[0,7]];
  const [dx,dy]=spots.find(([dx,dy])=>{
    const x=state.player.x+dx,y=state.player.y+dy;
    return !blocked(x,y)&&active([x,y])===room;
  })||[0,0];
  addDrop(item,state.player.x+dx,state.player.y+dy);
  state.bag.splice(session.selected,1);
  session.selected=-1;session.inventoryMessage=itemName(item)+' dropped.';
}
function takeLoot(o: Scenery){
  if(!o.id||state.flags.collected[o.id]) return;
  const index=drops.indexOf(o);
  if(index>=0){
    drops.splice(index,1);
    state.flags.dropped=state.flags.dropped.filter(drop=>drop.id!==o.id);
  }
  state.flags.collected[o.id]=true;
  if(o.gold){
    state.player.gold+=o.gold;
    sound('coin');
    toast(o.gold+' gold taken.',o);
    return;
  }
  if(!o.item||o.item==='Gold') return;
  receiveItem(o.item,o.amount);
  sound('item');
  toast(items[o.item].ammo?(o.amount??items[o.item].ammo)+' arrows taken.':itemName(o.item)+' taken.',o);
}
export function interact(o: WorldObject){
  if(o.k==='enemy') return;
  if(o.destination){useRoad(o);return;}
  if(o.k==='door'){
    if(o.open&&Math.abs(state.player.x-o.x)<=8&&Math.abs(state.player.y-o.y)<6) return;
    o.open=!o.open;session.path=[];
    sound(o.open?'doorOpen':'doorClose');
    toast(o.b!.name+(o.open?' opens.':' closes.'),o);
  }else if(o.k==='folk'){
    session.path=[];session.notice=null;
    state.flags.dialogue[`${o.role}Met`]=true;
    if(o.role==='ranger'){state.flags.dialogue.seraMet=true;updateRoadQuest();}
    if(o===guard&&state.quests.chapel_crypt==='hidden') state.quests.chapel_crypt='active';
    session.speech={o,msg:o===guard&&state.quests.silver_thorn==='complete'
      ?'The Thorn is home! Ask me about the east road.':schedule(o)[2]};
  }else if(o.k==='item'&&!o.fixture) takeLoot(o);
  else if(o===reliquary){
    if(o.open){toast('The chapel reliquary lies open.',o);return;}
    if(!state.bag.includes('Brass Key')) {toast('Locked. A brass key might fit.',o);return;}
    openReliquary();
  }else if(o===trapdoor){
    if(!state.flags.open.trapdoor&&!state.bag.includes('Crypt Key')){
      toast('Locked with an iron seal. Check the reliquary.',o);return;
    }
    if(!state.flags.open.trapdoor) sound('unlock');
    state.flags.open.trapdoor=true;
    state.quests.chapel_crypt='complete';
    if(state.quests.silver_thorn==='hidden') state.quests.silver_thorn='active';
    changeZone('crypt',...cryptEntry);
    toast('Rose Chapel Crypt',state.player);
  }else if(o.k==='stairs'){
    changeZone('court',trapdoor.x-6,trapdoor.y+9);
    toast('Rose Chapel',state.player);
  }else if(o.k==='lever'){
    if(!state.flags.open.portcullis) sound('lever');
    state.flags.open.portcullis=true;
    toast('The iron portcullis rises.',o);
  }else if(o.k==='gate') toast(state.flags.open.portcullis?'The portcullis is raised.':'The portcullis is barred.',o);
  else if(o.k==='chest'&&state.zone==='crypt'){
    if(o.open){toast('The chest is empty.',o);return;}
    if(o.id==='thorn-chest'&&!state.flags.defeated['bone-warden']){
      toast('The Bone Warden guards the Thorn.',o);return;
    }
    o.open=true;
    sound('unlock');
    if(o.id==='thorn-chest'){
      state.bag.push('Silver Thorn','Plate Mail');
      toast('Silver Thorn and Plate Mail taken.',o);
    }else{
      state.bag.push('Kite Shield');state.player.gold+=9;
      toast('Kite Shield and 9 gold taken.',o);
    }
  }else if(o===ordersChest){
    if(o.open){toast('The chest is empty.',o);return;}
    if(!state.flags.defeated['bandit-captain']){toast('The Captain guards the Sealed Orders.',o);return;}
    o.open=true;receiveItem('Sealed Orders');sound('unlock');
    state.quests.watchtower='complete';
    state.quests.conspiracy='active';
    toast('Sealed Orders taken.',o);
  }else if(o.k==='chest'){
    o.open=!o.open;
    sound(o.open?'doorOpen':'doorClose');
    toast(propNames.chest!,o);
  }else if(o===bed){
    state.time=6;
    state.player.hp=state.player.maxHp;state.player.mp=state.player.maxMp;magic.manaRest=0;state.player.combatMode=false;
    if(state.companion) state.companion.hp=state.companion.maxHp;
    toast('You rest until dawn. Health and mana restored.',o);
  }else if(o.light&&o.k!=='altar'){
    o.lit=!o.lit;
    sound('flame');
    const name=o.fixture?'The candle':o.k==='hearth'?'The hearth':state.zone==='crypt'?'The sconce':'The brazier';
    toast(name+(o.lit?' is lit.':' goes dark.'),o);
  }else toast((o.k==='cauldron'&&!o.source?.lit?'a kettle of cooling broth':propNames[o.k])||
    (o.k==='shrine'?'Runes of the Order of the Thorn.':o.k==='rack'?'A rack of weapons.':o.k==='web'?'An old cobweb.':o.k==='sarcophagus'?'A stone sarcophagus.':'The bones of a pilgrim.'),o);
}

export function topicReply(o: Npc, key: string): string | void {
  const topic=o.topics[key];
  if(typeof topic==='string') return topic;
  switch(topic?.action){
    case 'reliquary': {
      if(state.quests.silver_thorn==='complete') return 'The Thorn is in our care. Tell Vale what thou hast done.';
      if(!state.flags.open.reliquary) return 'The reliquary by the east pews is sealed. Vale lost its brass key on his rounds.';
      return 'The parchment tells of a trapdoor in the northeast sacristy. The Thorn lies below.';
    }
    case 'thorn': {
      if(state.quests.silver_thorn==='complete') return 'The abbey bell rings in thy honor, Wayfarer.';
      const index=state.bag.indexOf('Silver Thorn');
      if(index<0) return 'Find the Thorn in the Sanctum Vault and bring it back to me.';
      state.bag.splice(index,1); state.bag.push('Blessed Blade');
      state.quests.silver_thorn='complete';
      awardXP(15); state.player.hp=state.player.maxHp;
      return 'The Silver Thorn! Take the Blessed Blade. The bell rings for thee. Tell Vale the abbey is safe.';
    }
    case 'key': {
      state.flags.dialogue.vale=true;
      return state.bag.includes('Brass Key')?'Aye, that opens the chapel reliquary. Listen for the scratching under the flagstones.':
        'I leaned over the fountain at dawn. Try the west lip, under the spout. Mind the scratching beneath the chapel.';
    }
    case 'gate': {
      if(state.quests.silver_thorn!=='complete') return 'The east road stays barred until Oren has the Silver Thorn.';
      state.flags.open['east-road']=true;
      sound('lever');
      return 'The Silver Thorn is home! I have raised the east gate. Safe travels, Wayfarer.';
    }
    case 'inn': {
      state.flags.dialogue.mara=true;
      return 'Vale came in cold after searching the fountain. Take a lantern if you are going below the chapel.';
    }
    case 'join': {
    state.companion={x:sera.x,y:sera.y,zone:state.zone,dir:sera.dir??3,following:true,hp:25,maxHp:25,
      level:1,xp:0,nextXp:18,equip:{weapon:'Shortbow',armor:'Leather Jerkin',shield:null,light:null}};
    return 'My bow is yours. Let us see what the Captain is hiding.';
    }
    case 'stay': {
    if(state.companion) state.companion.following=false;
    return 'I will keep watch here. Call when you need me.';
    }
    case 'follow': {
    if(state.companion) state.companion.following=true;
    return 'Lead on, Wayfarer.';
    }
    case 'orders': return revealConspiracy();
    case 'trade': return openTrade(o);
    case 'seraRoad': return seraRoad[state.zone];
    case 'smithOrders': return state.bag.includes('Sealed Orders') ?
      'The wax bears a thorn inside a black circle. Elira will know who pressed that seal.' :
      "The highwaymen carry too much silver for common thieves. Try their Captain's watchtower.";
  }
}

export function restoreChronicle(){
  const saved=loadGame();
  if(typeof saved==='string'){
    toast(saved==='missing'?'No chronicle has been saved.':'This chronicle cannot be restored.',state.player);
    return;
  }
  restoreGame(saved);
  toast('Chronicle restored.',state.player);
}
export function eraseChronicle(){
  const fresh=resetGame();
  if(!fresh){toast('Chronicle could not be erased.',state.player);return;}
  restoreGame(fresh);
  toast('A new journey begins.',state.player);
}
export function toggleSpellbook(){setOverlay(session.overlay==='spells'?null:'spells');}

export function walk(dt: number) {
  if(session.overlay) {session.playerWalk=0;return;}
  let dx=Number(session.keys.has('d')||session.keys.has('arrowright'))-Number(session.keys.has('a')||session.keys.has('arrowleft'));
  let dy=Number(session.keys.has('s')||session.keys.has('arrowdown'))-Number(session.keys.has('w')||session.keys.has('arrowup'));
  let step=dt*60;
  if(dx||dy) {session.path=[]; session.pending=null; session.engagement=null;}
  else if(session.path.length){
    while(session.path.length&&Math.hypot(session.path[0][0]-state.player.x,session.path[0][1]-state.player.y)<.4){
      [state.player.x,state.player.y]=session.path.shift()!;
    }
    if(session.path.length){dx=session.path[0][0]-state.player.x;dy=session.path[0][1]-state.player.y;step=Math.min(Math.hypot(dx,dy),step);}
  }
  const distance=Math.hypot(dx,dy);
  session.playerWalk=0;
  if(!distance) return;
  session.speech=null;
  const [x,y]=session.path.length&&step===distance?session.path[0]:[state.player.x+dx/distance*step,state.player.y+dy/distance*step];
  const oldX=state.player.x,oldY=state.player.y;
  if(!blocked(x,state.player.y)) state.player.x=x;
  if(!blocked(state.player.x,y)) state.player.y=y;
  const crossing=state.zone==='crypt'?undefined:surfaces[state.zone].objects.find(o=>o.destination&&
    Math.abs(state.player.x-o.x)<(o===eastGate?14:8)&&Math.abs(state.player.y-o.y)<(o===eastGate?17:13));
  if(crossing){
    if(crossing!==eastGate||state.flags.open['east-road']||!session.notice||session.notice.until<session.clock) useRoad(crossing);
    if(crossing!==eastGate||state.flags.open['east-road']) return;
  }
  session.stepDistance+=Math.hypot(state.player.x-oldX,state.player.y-oldY);
  if(session.stepDistance>=12){
    sound(state.zone==='crypt'?'stone':roomAt(state.zone,state.player.x,state.player.y)||state.zone==='briarwood'&&onBridge(state.player.x,state.player.y)?'wood':'cobble');
    session.stepDistance-=12;
  }
  setDirection(state.player,dx,dy);
  session.playerWalk=Math.floor(session.clock/110)%4;
}

export function saveChronicle(){
  toast(saveGame()?'Chronicle saved.':'Chronicle could not be saved.',state.player);
}
