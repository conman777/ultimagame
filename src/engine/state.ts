import { equipmentSlots, items } from '../data/items';
import { actTwoTitles, questTitles } from '../data/quests';
import { zoneIds } from '../types';
import type { GameState, ItemId, PartyMember, ZoneId } from '../types';

// Persistent progress owns game data. Animation, pathfinding and gumps are transient.
const saveKey = 'vesper-abbey.act-i';
function newGame(): GameState {
  return {
    version:3, zone:'court', time:10, muted:false, lightRemaining:0,
    player:{x:508,y:383,dir:2,hp:24,maxHp:30,level:1,xp:0,nextXp:18,gold:10,combatMode:false,
      mp:14,maxMp:14,arrows:0,
      equip:{weapon:'Short Sword',shield:'Oak Shield',armor:'Chain Hauberk',light:null}},
    companion:null, unlockedSpells:[],
    reagents:{garlic:2,ginseng:2,ash:3,nightshade:2},
    bag:['Bread'], quests:{lost_key:'active',chapel_crypt:'hidden',silver_thorn:'hidden',briarwood_road:'hidden',watchtower:'hidden',conspiracy:'hidden'},
    flags:{open:{}, lit:{}, collected:{}, defeated:{}, dialogue:{}, dropped:[], nextDrop:0}
  };
}
export const state = newGame();
export function playerStats(member: PartyMember=state.player) {
  const stats = {atk:member.level+1,def:0,light:0};
  for(const item of Object.values(member.equip)) {
    const gear=item?items[item]:undefined;
    stats.atk+=gear?.atk||0;
    stats.def+=gear?.def||0;
    stats.light+=gear?.light||0;
  }
  return stats;
}
export function receiveItem(id: ItemId,amount?: number) {
  const item=items[id];
  if(item.ammo) state.player.arrows+=amount??item.ammo;
  else if(item.reagent) state.reagents[item.reagent]+=amount??1;
  else state.bag.push(id);
}
export function gainXP(amount: number, onLevel: (member: PartyMember) => void) {
  for(const member of partyHere()){
    member.xp+=amount;
    while(member.xp>=member.nextXp) {
      member.xp-=member.nextXp;
      member.nextXp+=14;
      member.level++;
      member.maxHp+=4;
      member.hp=member.maxHp;
      if(member===state.player) state.player.maxMp+=2;
      onLevel(member);
    }
  }
}
export function saveGame(): boolean {
  try {
    localStorage.setItem(saveKey,JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function loadGame(): GameState | 'missing' | 'invalid' {
  try {
    const stored=localStorage.getItem(saveKey);
    if(stored===null) return 'missing';
    const raw: unknown=JSON.parse(stored);
    return migrateSave(raw)??'invalid';
  } catch {
    return 'invalid';
  }
}

export function resetGame(): GameState | undefined {
  try {
    localStorage.removeItem(saveKey);
    return newGame();
  } catch {
    return undefined;
  }
}

function isRecord(value: unknown): value is Record<string,unknown> {
  return typeof value==='object'&&value!==null&&!Array.isArray(value);
}

function isZone(value: unknown): value is ZoneId {
  return zoneIds.some(zone=>zone===value);
}

function isItem(value: unknown): value is ItemId {
  return typeof value==='string'&&Object.hasOwn(items,value);
}

function isNumber(value: unknown): value is number {
  return typeof value==='number'&&Number.isFinite(value);
}

function isPosition(o: Record<string,unknown>,zone: ZoneId): boolean {
  const [w,h]=zone==='crypt'?[400,250]:[900,640];
  return isNumber(o.x)&&isNumber(o.y)&&o.x>=0&&o.x<w&&o.y>=0&&o.y<h;
}

function isMember(o: unknown,zone: ZoneId): o is PartyMember {
  if(!isRecord(o)||!isRecord(o.equip)||'role' in o||'k' in o) return false;
  if(o.walk!==undefined&&![0,1,2,3].some(step=>step===o.walk)) return false;
  if(o.combatMode!==undefined&&typeof o.combatMode!=='boolean') return false;
  const {equip}=o;
  return isPosition(o,zone)&&[0,1,2,3].some(dir=>dir===o.dir)&&
    ['hp','maxHp','level','xp'].every(key=>isNumber(o[key])&&o[key]>=0)&&
    isNumber(o.nextXp)&&o.nextXp>0&&
    equipmentSlots.every(slot=>{
      const id=equip[slot];
      return id===null||isItem(id)&&items[id].slot===slot;
    });
}

function isFlags(value: unknown): value is GameState['flags'] {
  if(!isRecord(value)||!isNumber(value.nextDrop)||!Number.isSafeInteger(value.nextDrop)||value.nextDrop<0) return false;
  const maps=['open','lit','collected','defeated','dialogue'];
  if(!maps.every(key=>{
    const map=value[key];
    return isRecord(map)&&Object.values(map).every(flag=>typeof flag==='boolean');
  })) return false;
  return Array.isArray(value.dropped)&&value.dropped.every((drop: unknown)=>
    isRecord(drop)&&isZone(drop.zone)&&isPosition(drop,drop.zone)&&
    typeof drop.id==='string'&&/^drop-\d+$/.test(drop.id)&&
    (drop.item==='Gold'?isNumber(drop.gold)&&drop.gold>0:isItem(drop.item)&&drop.gold===undefined));
}

function isCurrentSave(o: Record<string,unknown>): o is GameState & Record<string,unknown> {
  if(!isZone(o.zone)||!isNumber(o.time)||o.time<0||o.time>=24||!isNumber(o.lightRemaining)||
    typeof o.muted!=='boolean'||!isFlags(o.flags)||!isRecord(o.player)||!isMember(o.player,o.zone)) return false;
  const p=o.player;
  if(typeof p.combatMode!=='boolean'||!['gold','mp','maxMp','arrows'].every(key=>isNumber(p[key])&&p[key]>=0)) return false;
  const member=o.companion;
  if(member!==null&&(!isRecord(member)||!isZone(member.zone)||!isMember(member,member.zone)||
    typeof member.following!=='boolean')) return false;
  const {reagents,quests}=o;
  return Array.isArray(o.bag)&&o.bag.every(isItem)&&
    Array.isArray(o.unlockedSpells)&&o.unlockedSpells.every(id=>id===4||id===5)&&
    isRecord(reagents)&&['garlic','ginseng','ash','nightshade'].every(key=>isNumber(reagents[key])&&reagents[key]>=0)&&
    isRecord(quests)&&[...questTitles,...actTwoTitles].every(([id])=>
      quests[id]==='hidden'||quests[id]==='active'||quests[id]==='complete');
}

function migrateSave(raw: unknown): GameState | undefined {
  if(!isRecord(raw)||!isRecord(raw.player)||!isRecord(raw.quests)||!isRecord(raw.flags)) return undefined;
  const {version}=raw;
  if(version!==1&&version!==2&&version!==3) return undefined;
  const fresh=newGame();
  const legacy=version===1?{
    time:raw.night?22:10,muted:false,lightRemaining:0,reagents:fresh.reagents
  }:{};
  const level=raw.player.level;
  const maxMp=isNumber(level)?14+2*(level-1):NaN;
  const migrated={
    ...raw,...legacy,version:3,
    player:version===1?{...raw.player,mp:maxMp,maxMp,arrows:0}:raw.player,
    companion:version<3?fresh.companion:raw.companion,
    unlockedSpells:version<3?fresh.unlockedSpells:raw.unlockedSpells,
    quests:version<3?{...fresh.quests,...raw.quests}:raw.quests,
    flags:version<3?{...fresh.flags,...raw.flags}:raw.flags
  };
  if(!isCurrentSave(migrated)) return undefined;
  const {zone,time,muted,lightRemaining,player,companion,unlockedSpells,reagents,bag,quests,flags}=migrated;
  return {version:3,zone,time,muted,lightRemaining,player,companion,unlockedSpells,reagents,bag,quests,flags};
}

export function companionHere(){
  return state.companion?.zone===state.zone ? state.companion : null;
}
export function partyHere(){
  const member=companionHere();
  return member ? [state.player,member] : [state.player];
}
