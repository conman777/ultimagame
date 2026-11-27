// Persistent progress owns game data. Animation, pathfinding and gumps are transient.
const items = {
  'Short Sword': {slot:'weapon', atk:3, sell:2},
  'Steel Sword': {slot:'weapon', atk:6, buy:12, sell:6},
  'Blessed Blade': {slot:'weapon', atk:9},
  'Oak Shield': {slot:'shield', def:2, sell:2},
  'Kite Shield': {slot:'shield', def:4, sell:5},
  'Chain Hauberk': {slot:'armor', def:2, sell:3},
  'Plate Mail': {slot:'armor', def:4, sell:7},
  'Candle': {slot:'light', light:14, sell:1},
  'Brass Lantern': {slot:'light', light:32, buy:8, sell:4},
  'Bread': {heal:3, buy:2, sell:1},
  'Potion': {name:'Healing Potion', heal:10, buy:6, sell:3},
  'Brass Key': {note:'Opens the Rose Chapel reliquary.'},
  'Crypt Key': {note:'Fits the iron seal on the chapel trapdoor.'},
  'Parchment': {note:'Below the northeast sacristy, the Thorn lies behind a barred gate.'},
  'Silver Thorn': {note:'Return this sacred relic to Brother Oren.'},
  'Book': {note:'An illuminated book of hours.', sell:2}
};
const tavernStock = ['Bread','Potion','Brass Lantern','Steel Sword'];
const equipmentSlots = ['weapon','shield','armor','light'];
const saveKey = 'vesper-abbey.act-i';
const questTitles = {
  lost_key:'The Lost Brass Key',
  chapel_crypt:'Shadows Below the Rose',
  silver_thorn:'The Silver Thorn'
};
function newGame() {
  return {
    version:1, zone:'court', night:false,
    player:{x:508,y:383,dir:2,hp:24,maxHp:30,level:1,xp:0,nextXp:18,gold:10,combatMode:false,
      equip:{weapon:'Short Sword',shield:'Oak Shield',armor:'Chain Hauberk',light:null}},
    bag:['Bread'], quests:{lost_key:'active',chapel_crypt:'hidden',silver_thorn:'hidden'},
    flags:{open:{}, lit:{}, collected:{}, defeated:{}, dialogue:{}, dropped:[], nextDrop:0}
  };
}
let state = newGame();
let player = state.player, bag = state.bag;
function playerStats() {
  const stats = {atk:player.level+1,def:0,light:0};
  for(const item of Object.values(player.equip)) {
    const gear=items[item];
    stats.atk+=gear?.atk||0;
    stats.def+=gear?.def||0;
    stats.light+=gear?.light||0;
  }
  return stats;
}
function itemName(id) { return items[id]?.name || id; }
function describeItem(id) {
  const item=items[id];
  if(!item) return '';
  if(item.note) return item.note;
  if(item.atk) return '+'+item.atk+' ATK';
  if(item.def) return '+'+item.def+' DEF';
  if(item.light) return '+'+item.light+' light';
  return 'Restores '+item.heal+' HP.';
}
function gainXP(amount) {
  player.xp+=amount;
  while(player.xp>=player.nextXp) {
    player.xp-=player.nextXp;
    player.nextXp+=14;
    player.level++;
    player.maxHp+=4;
    player.hp=player.maxHp;
    floatText('Level Up!',player.x,player.y-38,'#ffe48c');
  }
}
function saveGame() {
  try {
    localStorage.setItem(saveKey,JSON.stringify(state));
    toast('Chronicle saved.',player);
  } catch {
    toast('Chronicle could not be saved.',player);
  }
}
function loadGame() {
  try {
    const saved=JSON.parse(localStorage.getItem(saveKey));
    if(!saved) { toast('No chronicle has been saved.',player); return; }
    if(saved.version!==1||!['court','crypt'].includes(saved.zone)||!saved.player?.equip||
      !Number.isFinite(saved.player.x)||!Number.isFinite(saved.player.y)||!Array.isArray(saved.bag)||
      !saved.quests||!saved.flags||!Array.isArray(saved.flags.dropped)) {
      toast('This chronicle cannot be restored.',player);
      return;
    }
    restoreGame(saved);
    toast('Chronicle restored.',player);
  } catch {
    toast('This chronicle cannot be restored.',player);
  }
}
function resetGame() {
  try { localStorage.removeItem(saveKey); }
  catch { toast('Chronicle could not be erased.',player);return; }
  restoreGame(newGame());
  toast('A new journey begins.',player);
}
function questClue(id) {
  const {open,dialogue}=state.flags;
  if(id==='lost_key') return state.quests.lost_key==='complete'
    ? 'The brass key opened the chapel reliquary.'
    : bag.includes('Brass Key') ? 'Use the brass key on the chest beside the east pews.'
    : dialogue.vale ? 'Search the west lip of the fountain, below its spout.' : 'Ask Warden Vale about the brass key.';
  if(id==='chapel_crypt') return state.quests.chapel_crypt==='complete'
    ? 'The stairs beneath Rose Chapel are open.'
    : open.reliquary ? 'The Crypt Key fits the trapdoor in the northeast sacristy.'
    : 'The scratching beneath the chapel may be linked to its sealed reliquary.';
  if(state.quests.silver_thorn==='complete') return open['east-road']
    ? 'Oren has the Thorn. Vale has opened the east road.'
    : 'Oren has the Thorn. Speak to Vale about the east road.';
  if(bag.includes('Silver Thorn')) return 'Take the Silver Thorn back to Brother Oren.';
  if(open.portcullis) return 'The gate is raised. Defeat the Bone Warden and open the gilded chest.';
  return 'Find the iron lever in the eastern chamber to open the Sanctum Vault.';
}
