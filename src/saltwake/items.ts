export const maxHits = 60, maxMana = 30;
export type Slot = 'weapon' | 'shield' | 'armor' | 'light';
export const gearSlots: Slot[] = ['weapon', 'shield', 'armor', 'light'];
interface ItemSpec {
  slot?: Slot;
  power?: number;
  price?: number;
  weight?: number;
  restore?: 'hits' | 'mana';
  amount?: number;
}
const catalog = {
  'Iron Sword': { slot: 'weapon', power: 12, weight: 3 },
  'Tempered Broadsword': { slot: 'weapon', power: 18, weight: 4, price: 18 },
  'Runed Greatsword': { slot: 'weapon', power: 33, weight: 5 },
  'Runed Blade': { slot: 'weapon', power: 25, weight: 3 },
  'Round Shield': { slot: 'shield', power: 2, weight: 3 },
  'Kite Shield': { slot: 'shield', power: 4, weight: 4, price: 12 },
  'Scale Mail': { slot: 'armor', power: 3, weight: 6 },
  'Obsidian Plate': { slot: 'armor', power: 7, weight: 9, price: 24 },
  'Torch': { slot: 'light', power: 55, weight: 1, price: 4 },
  'Healing Tonic': { restore: 'hits', amount: 24, price: 4, weight: .3 },
  'Mana Phial': { restore: 'mana', amount: 16, price: 5, weight: .3 },
  'Bread': { restore: 'hits', amount: 9, price: 2, weight: .2 },
  'Crowns': {},
  'Brass Key': {},
  'Sanctuary Key': {},
  'Sunken Bell Clapper': { weight: 2 },
  'Tidebell': { weight: 1 },
  'Bone Charm': { weight: .2 },
} as const satisfies Record<string, ItemSpec>;
export type Item = keyof typeof catalog;
export const items: Record<Item, ItemSpec> = catalog;
export const isItem = (key: unknown): key is Item => typeof key === 'string' && Object.hasOwn(items, key);
export const wares: Item[] = ['Healing Tonic', 'Mana Phial', 'Bread', 'Tempered Broadsword', 'Kite Shield', 'Obsidian Plate', 'Torch'];
export type Gear = Record<Slot, Item | null>;
export const startingGear: Gear = { weapon: 'Iron Sword', shield: 'Round Shield', armor: 'Scale Mail', light: null };
export interface Pack { item: Item; count: number; x: number; y: number }
export const startingPack = (): Pack[] => [
  { item: 'Healing Tonic', count: 2, x: 28, y: 31 },
  { item: 'Bread', count: 2, x: 49, y: 20 },
  { item: 'Crowns', count: 8, x: 86, y: 37 },
  { item: 'Mana Phial', count: 2, x: 72, y: 16 },
  { item: 'Bone Charm', count: 1, x: 41, y: 55 },
];

export const spells = [
  { name: 'Flame Bolt', cost: 6, detail: 'Hurl witchfire at a foe. Aim with the pointer or face thy mark.' },
  { name: 'Restoration', cost: 8, detail: 'Mend wounds and restore up to 22 HITS.' },
  { name: 'Grant Light', cost: 5, detail: 'Carry a mantle of warm light for 45 seconds.' },
  { name: 'Tempest Arc', cost: 9, detail: 'Strike a nearby foe with lightning for 38 damage.' },
] as const;
