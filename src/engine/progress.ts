import { reliquary } from '../data/zones';
import { sound } from './audio';
import { awardXP } from './combat';
import { toast } from './selection';
import { receiveItem, state } from './state';

export function updateRoadQuest(){
  if(state.flags.dialogue.seraMet&&state.flags.dialogue.thornwatchReached) state.quests.briarwood_road='complete';
}
export function revealConspiracy(){
  if(state.quests.conspiracy==='complete') return 'The Order watches the east road now. Keep the ring as our thanks.';
  const orders=state.bag.indexOf('Sealed Orders');
  if(orders<0) return "Bring me the Captain's sealed orders. The watchtower lies west of Thornwatch.";
  state.bag.splice(orders,1);
  receiveItem('Arcane Ring');
  state.player.maxMp+=4;
  state.player.mp=state.player.maxMp;
  state.quests.conspiracy='complete';
  awardXP(22);
  sound('heal');
  return "The captain was paid to hunt the Order of the Thorn. Our riders will warn the abbey. Wear Elira's Arcane Ring.";
}
export function openReliquary(magic=false){
  reliquary.open=true;
  if(magic) state.flags.open['reliquary-spell']=true;
  state.bag.push('Crypt Key','Parchment');
  state.quests.lost_key='complete';
  if(state.quests.chapel_crypt!=='complete') state.quests.chapel_crypt='active';
  sound('unlock');
  toast('Crypt Key and parchment taken.',reliquary);
}
