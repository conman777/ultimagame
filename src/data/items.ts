import type { EquipmentSlot, ItemDef, ItemId, LootId, ReagentId, ReagentItemId } from '../types';
import { spells } from './spells';

// Gold is handled as currency when picked up and has no inventory actions.
const catalog = {
  'Short Sword': {slot:'weapon', atk:3, sell:2},
  'Steel Sword': {slot:'weapon', atk:6, buy:12, sell:6},
  'Shortbow': {slot:'weapon', atk:4, ranged:true, buy:10, sell:5},
  'Longbow': {slot:'weapon', atk:7, ranged:true, buy:18, sell:9},
  'Tempered Blade': {slot:'weapon', atk:8, buy:20, sell:10},
  'Leather Jerkin': {slot:'armor', def:1, sell:2},
  'Mana Draught': {mana:12, buy:7, sell:3},
  'Greater Heal Scroll': {spell:4, buy:10},
  'Flame Nova Scroll': {spell:5, buy:14},
  'Sealed Orders': {note:'Take the orders to Elira or Brother Oren.'},
  'Arcane Ring': {note:"Elira's blessing: +4 maximum mana."},
  'Blessed Blade': {slot:'weapon', atk:9},
  'Oak Shield': {slot:'shield', def:2, sell:2},
  'Kite Shield': {slot:'shield', def:4, buy:14, sell:5},
  'Chain Hauberk': {slot:'armor', def:2, sell:3},
  'Plate Mail': {slot:'armor', def:4, buy:19, sell:7},
  'Candle': {slot:'light', light:14, sell:1},
  'Brass Lantern': {slot:'light', light:32, buy:8, sell:4},
  'Bread': {heal:3, buy:2, sell:1},
  'Potion': {name:'Healing Potion', heal:10, mana:6, buy:6, sell:3},
  'Arrows': {name:'Quiver of 10 Arrows', ammo:10, buy:4},
  'Garlic': {reagent:'garlic', buy:2},
  'Ginseng': {reagent:'ginseng', buy:2},
  'Ash': {name:'Sulfurous Ash', reagent:'ash', buy:2},
  'Nightshade': {reagent:'nightshade', buy:3},
  'Brass Key': {note:'Opens the Rose Chapel reliquary.'},
  'Crypt Key': {note:'Fits the iron seal on the chapel trapdoor.'},
  'Parchment': {note:'Below the northeast sacristy, the Thorn lies behind a barred gate.'},
  'Silver Thorn': {note:'Return this sacred relic to Brother Oren.'},
  'Book': {note:'An illuminated book of hours.', sell:2}
} satisfies Record<ItemId,ItemDef>;
export const items: Record<ItemId,ItemDef> & Record<ReagentItemId,ItemDef & {reagent: ReagentId}> = catalog;

export function itemDef(id: LootId | null | undefined): ItemDef | undefined {
  return id && id!=='Gold'?items[id]:undefined;
}
export const reagentStock: readonly ReagentItemId[] = ['Garlic','Ginseng','Ash','Nightshade'];
export const tavernStock: readonly ItemId[] = ['Shortbow','Arrows',...reagentStock,'Bread','Potion','Brass Lantern','Steel Sword'];
export const equipmentSlots: readonly EquipmentSlot[] = ['weapon','shield','armor','light'];
export const smithStock: readonly ItemId[]=['Longbow','Tempered Blade','Kite Shield','Plate Mail','Arrows'];
export const apothecaryStock: readonly ItemId[]=[...reagentStock,'Potion','Mana Draught','Greater Heal Scroll','Flame Nova Scroll'];
export function itemName(id: ItemId) { return items[id]?.name || id; }
export function describeItem(id: ItemId) {
  const item=items[id];
  if(!item) return '';
  if(item.note) return item.note;
  if(item.atk) return '+'+item.atk+' ATK';
  if(item.def) return '+'+item.def+' DEF';
  if(item.light) return '+'+item.light+' light';
  if(item.spell!==undefined) return 'Teaches '+spells[item.spell].words+'.';
  if(!item.heal&&item.mana) return 'Restores '+item.mana+' MP.';
  return 'Restores '+item.heal+' HP'+(item.mana?' and '+item.mana+' MP.':'.');
}
