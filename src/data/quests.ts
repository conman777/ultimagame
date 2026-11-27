import type { GameState, QuestId } from '../types';

export const questTitles: [QuestId,string][] = [
  ['lost_key','The Lost Brass Key'],
  ['chapel_crypt','Shadows Below the Rose'],
  ['silver_thorn','The Silver Thorn']
];
export const actTwoTitles: [QuestId,string][] = [
  ['briarwood_road','The Briarwood Road'],
  ['watchtower','The Bandit Watchtower'],
  ['conspiracy','The Thorn Conspiracy']
];
export function questClue(id: QuestId,state: GameState) {
  const {open,dialogue}=state.flags;
  if(id==='lost_key') return state.quests.lost_key==='complete'
    ? open['reliquary-spell'] ? 'An Ex Por opened the chapel reliquary.' : 'The brass key opened the chapel reliquary.'
    : state.bag.includes('Brass Key') ? 'Use the brass key on the chest beside the east pews.'
    : dialogue.vale ? 'Search the west lip of the fountain, below its spout.' : 'Ask Warden Vale about the brass key.';
  if(id==='chapel_crypt') return state.quests.chapel_crypt==='complete'
    ? 'The stairs beneath Rose Chapel are open.'
    : open.reliquary ? 'The Crypt Key fits the trapdoor in the northeast sacristy.'
    : 'The scratching beneath the chapel may be linked to its sealed reliquary.';
  if(id==='briarwood_road'){
    if(!dialogue.seraMet) return 'Meet Sera by the bridge and ruined shrine.';
    return dialogue.thornwatchReached ? 'You met Sera and reached Thornwatch.' : 'Follow the road east to Thornwatch.';
  }
  if(id==='watchtower') return state.quests.watchtower==='complete' ? 'The Captain fell and his orders were recovered.'
    : state.flags.defeated['bandit-captain'] ? "Open the Captain's chest." : 'Defeat the Captain in his stone tower.';
  if(id==='conspiracy') return state.quests.conspiracy==='complete'
    ? 'The Order knows of the plot. Elira bestowed her ring.' : 'Show the orders to Elira or Brother Oren.';
  if(state.quests.silver_thorn==='complete') return open['east-road']
    ? 'Oren has the Thorn. Vale has opened the east road.'
    : 'Oren has the Thorn. Speak to Vale about the east road.';
  if(state.bag.includes('Silver Thorn')) return 'Take the Silver Thorn back to Brother Oren.';
  if(open.portcullis) return 'The gate is raised. Defeat the Bone Warden and open the gilded chest.';
  return 'Find the iron lever in the eastern chamber to open the Sanctum Vault.';
}

