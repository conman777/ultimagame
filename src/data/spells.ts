import type { SpellDef } from '../types';

// The spell list drives both the grimoire and the quick-cast keys.
export const spellIds = [0,1,2,3,4,5] as const;
export const spells: readonly [SpellDef,SpellDef,SpellDef,SpellDef,SpellDef,SpellDef]=[
  {words:'In Lor', name:'Light', mp:3, cost:['Ash'], note:'Golden light for 60 seconds.'},
  {words:'An Mani', name:'Heal', mp:4, cost:['Garlic','Ginseng'], note:'Restores 14 health.'},
  {words:'Vas Flam', name:'Firebolt', mp:5, cost:['Ash','Nightshade'], note:'Hurls a bolt of living flame.'},
  {words:'An Ex Por', name:'Unlock', mp:4, cost:['Ash','Garlic'], note:'Unseals a nearby lock.'},
  {words:'In Vas Mani',name:'Greater Heal',mp:8,cost:['Garlic','Ginseng','Ash'],note:'Fully heals the party nearby.'},
  {words:'Kal Vas Flam',name:'Flame Nova',mp:10,cost:['Ash','Nightshade','Ginseng'],note:'Heavy fire damage around you.'}
];
