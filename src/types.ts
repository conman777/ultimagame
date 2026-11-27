export const zoneIds = ['court','crypt','briarwood','thornwatch'] as const;
export type ZoneId = typeof zoneIds[number];
export type SurfaceZoneId = Exclude<ZoneId,'crypt'>;
export type ItemId = ReagentItemId | 'Short Sword' | 'Steel Sword' | 'Shortbow' | 'Longbow' |
  'Tempered Blade' | 'Leather Jerkin' | 'Mana Draught' | 'Greater Heal Scroll' | 'Flame Nova Scroll' |
  'Sealed Orders' | 'Arcane Ring' | 'Blessed Blade' | 'Oak Shield' | 'Kite Shield' | 'Chain Hauberk' |
  'Plate Mail' | 'Candle' | 'Brass Lantern' | 'Bread' | 'Potion' | 'Arrows' | 'Brass Key' | 'Crypt Key' |
  'Parchment' | 'Silver Thorn' | 'Book';
export type LootId = ItemId | 'Gold';
export type SpellId = 0 | 1 | 2 | 3 | 4 | 5;
export type ReagentId = 'garlic' | 'ginseng' | 'ash' | 'nightshade';
export type ReagentItemId = 'Garlic' | 'Ginseng' | 'Ash' | 'Nightshade';
export type QuestId = 'lost_key' | 'chapel_crypt' | 'silver_thorn' | 'briarwood_road' | 'watchtower' | 'conspiracy';
export type QuestStatus = 'hidden' | 'active' | 'complete';
export type EquipmentSlot = 'weapon' | 'shield' | 'armor' | 'light';
export type Equipment = Record<EquipmentSlot, ItemId | null>;
export type NpcRole = 'monk' | 'guard' | 'host' | 'ranger' | 'smith' | 'herbalist';
export type EnemyKind = 'rat' | 'guard' | 'wolf' | 'highwayman' | 'brigand' | 'captain' | 'warden';
export type EnemyId = 'rat-west' | 'rat-east' | 'rat-hall' | 'bone-guard' | 'bone-warden' |
  'wolf-bank' | 'wolf-bridge' | 'wolf-east' | 'briar-blade' | 'briar-bow' | 'bandit-captain';
export type ObjectId = `${ZoneId}-${number}` | `drop-${number}` | `briar-${ReagentId}` |
  `garden-${Exclude<ReagentId,'ash'>}` | `crypt-${ReagentId | 'arrows'}` | 'court-ash' | 'court-arrows' |
  'east-road' | 'reliquary' | 'trapdoor' | 'sealed-orders-chest' | 'stairs' | 'portcullis' | 'gate-bars' |
  'entry-sconce' | 'hall-sconce' | 'gate-sconce' | 'east-sconce' | 'vault-sconce' | 'apse-sconce' |
  'kite-chest' | 'thorn-chest';
export type DialogueFlag = `${NpcRole}Met` | 'vale' | 'mara' | 'seraMet' | 'thornwatchReached';

export type Point = [x: number,y: number];
export type Quad = [number,number,number,number];
export interface Position { x: number; y: number }
export interface Rect extends Position { w: number; h: number }
export type Direction = 0 | 1 | 2 | 3;
export interface Actor extends Position {
  dir?: Direction;
  walk?: number;
  combatMode?: boolean;
  role?: NpcRole | 'hero' | 'captain' | 'brigand';
  equip?: Partial<Equipment>;
}

export interface PartyMember extends Actor {
  dir: Direction;
  hp: number;
  maxHp: number;
  level: number;
  xp: number;
  nextXp: number;
  equip: Equipment;
}

export interface PlayerState extends PartyMember {
  gold: number;
  mp: number;
  maxMp: number;
  arrows: number;
  combatMode: boolean;
}

export interface CompanionState extends PartyMember {
  zone: ZoneId;
  following: boolean;
}

export interface DroppedItem extends Position {
  id: `drop-${number}`;
  item: LootId;
  zone: ZoneId;
  gold?: number;
}

export interface GameState {
  version: 3;
  zone: ZoneId;
  time: number;
  muted: boolean;
  lightRemaining: number;
  player: PlayerState;
  companion: CompanionState | null;
  unlockedSpells: SpellId[];
  reagents: Record<ReagentId,number>;
  bag: ItemId[];
  quests: Record<QuestId,QuestStatus>;
  flags: {
    open: Partial<Record<ObjectId | 'reliquary-spell',boolean>>;
    lit: Partial<Record<ObjectId,boolean>>;
    collected: Partial<Record<ObjectId,boolean>>;
    defeated: Partial<Record<EnemyId,boolean>>;
    dialogue: Partial<Record<DialogueFlag,boolean>>;
    dropped: DroppedItem[];
    nextDrop: number;
  };
}

export interface ItemDef {
  name?: string;
  note?: string;
  slot?: EquipmentSlot;
  atk?: number;
  def?: number;
  ranged?: boolean;
  light?: number;
  heal?: number;
  mana?: number;
  ammo?: number;
  reagent?: ReagentId;
  spell?: SpellId;
  buy?: number;
  sell?: number;
}

export interface SpellDef {
  words: string;
  name: string;
  mp: number;
  cost: readonly ReagentItemId[];
  note: string;
}

export interface HouseDef extends Rect {
  name: string;
  chapel?: boolean;
  tower?: boolean;
  sign?: string;
  icon?: ItemId;
}
export interface House extends HouseDef { door: Scenery }
export interface HouseArt {
  facade: HTMLCanvasElement;
  back: HTMLCanvasElement;
  front: HTMLCanvasElement;
  rugs: HTMLCanvasElement;
  smoke?: Point;
}

export type PropKind = 'altar' | 'anvil' | 'banner' | 'bar' | 'barrel' | 'bed' | 'board' | 'bottles' |
  'boulder' | 'bridge-rail' | 'campfire' | 'cart' | 'cauldron' | 'chair' | 'chest' | 'crate' | 'door' | 'east-gate' |
  'fence' | 'flowers' | 'front' | 'gate' | 'hearth' | 'herbs' | 'hero' | 'item' | 'lectern' | 'lever' |
  'pew' | 'pillar' | 'portal' | 'quench' | 'rack' | 'roof' | 'sarcophagus' | 'shelf' | 'shrub' |
  'shrine' | 'sign' | 'skulls' | 'stairs' | 'table' | 'tapestry' | 'tools' | 'torch' | 'trapdoor' | 'tree' |
  'wall' | 'web' | 'well';

interface ObjectPlacement extends Actor {
  b?: House | null;
  zone?: ZoneId;
  depth?: number;
  z?: number;
  pick?: Quad;
  solid?: Quad;
  rx?: number;
  ry?: number;
  light?: number;
  lit?: boolean;
  autoLight?: boolean;
  open?: boolean;
  locked?: boolean;
  facade?: House;
  fixture?: boolean;
  red?: boolean;
  tap?: boolean;
  relicChest?: boolean;
  height?: number;
  variant?: number;
  size?: number;
  length?: number;
  source?: Scenery;
  wall?: {len: number; vertical: boolean; height: number};
  item?: LootId;
  amount?: number;
  gold?: number;
  destination?: SurfaceZoneId;
  arrival?: Point;
  label?: string;
}
export interface Scenery extends ObjectPlacement {
  k: PropKind;
  id?: ObjectId;
  kind?: 'archway' | 'roadstone';
}

export type TopicAction = 'reliquary' | 'thorn' | 'trade' | 'orders' | 'key' | 'gate' | 'inn' |
  'smithOrders' | 'seraRoad' | 'join' | 'stay' | 'follow';
export type Schedule = [room: House | null | undefined, patrol: Point[], greeting: string];
export type RoomId = 'chapel' | 'inn' | 'smithy' | 'apothecary';
export type NpcShift = [room: RoomId | null, patrol: Point[], greeting: string];
export interface TimedShift {
  hours?: readonly [start: number, end: number];
  shift: NpcShift;
}

export interface Npc extends ObjectPlacement {
  k: 'folk';
  id?: ObjectId;
  role: NpcRole;
  name: string;
  topics: Record<string,string | {action: TopicAction}>;
  pace?: number;
  schedule?: { byHour: TimedShift[] } | { byPhase: [NpcShift,NpcShift,NpcShift,NpcShift] };
  stock?: readonly ItemId[];
  hp?: number;
  maxHp?: number;
}

export interface EnemyTemplate {
  name: string;
  hp: number;
  atk: number;
  speed: number;
  reach: number;
  windup: number;
  recovery: number;
  xp: number;
  gold: number;
  drop?: ItemId;
  ranged?: boolean;
}

export interface Enemy extends ObjectPlacement, EnemyTemplate {
  k: 'enemy';
  id: EnemyId;
  kind: EnemyKind;
  gold: number;
  patrol: Point[];
  dir: Direction;
  walk: number;
  maxHp: number;
  waypoint: number;
  hit: number;
  wind: number;
  ready: number;
  impact: number;
  target?: PartyMember;
}

export type WorldObject = Scenery | Npc | Enemy;

export interface ZoneLayout {
  buildings: House[];
  objects: (Scenery | Npc)[];
  blocked?: (x: number,y: number) => boolean;
}

export type ProjectileKind = 'arrow' | 'fire';
export type SparkKind = 'fire' | 'gold' | 'arcane';
export interface Projectile extends Position {
  kind: ProjectileKind;
  dx: number;
  dy: number;
  damage: number;
  hostile: boolean;
  remaining: number;
}
export interface Spark extends Position {
  kind: SparkKind;
  start: number;
  life: number;
  vx: number;
  vy: number;
  i: number;
}
export interface FloatingText extends Position { msg: string; color: string; edge: string; start: number }
export interface Slash extends Position { angle: number; start: number }
export interface Control extends Rect {
  run: () => void;
  itemIndex?: number;
  drop?: boolean;
  use?: boolean;
}
export interface Speech { o: Npc; msg: string }
export interface Notice { msg: string; anchor: Position & {w: number}; until: number }
export interface Drag extends Position { id: number; index: number; moved: boolean }
export type Overlay = 'pack' | 'chronicle' | 'spells' | 'trade';
