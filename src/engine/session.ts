import type { Control, Drag, Enemy, Notice, Npc, Overlay, Point, Position, Speech, WorldObject } from '../types';

interface Session {
  keys: Set<string>;
  mouse: Position & {shown: boolean};
  clock: number;
  cameraX: number;
  cameraY: number;
  playerWalk: number;
  overlay: Overlay | null;
  selected: number;
  inventoryMessage: string;
  path: Point[];
  speech: Speech | null;
  notice: Notice | null;
  visible: WorldObject[];
  controls: Control[];
  drag: Drag | null;
  ignoreClick: boolean;
  pending: (Position & {run: () => void}) | null;
  tradeMode: 'buy' | 'sell';
  tradePage: number;
  resetPending: boolean;
  trader: Npc | null;
  stepDistance: number;
  packMember: 'wayfarer' | 'sera';
  chronicleAct: 1 | 2;
  engagement: Enemy | null;
}

export const session: Session = {
  keys: new Set(), mouse: {x:0,y:0,shown:false}, clock: 0,
  cameraX: 0, cameraY: 0, playerWalk: 0, overlay: null, selected: -1, inventoryMessage: '',
  path: [], speech: null, notice: null, visible: [], controls: [], drag: null,
  ignoreClick: false, pending: null, tradeMode: 'buy', tradePage: 0, resetPending: false,
  trader: null, stepDistance: 0, packMember: 'wayfarer', chronicleAct: 1, engagement: null
};

export function setOverlay(next: Overlay | null) {
  session.overlay=next;session.selected=-1;session.inventoryMessage='';session.speech=null;
  session.path=[];session.drag=null;session.pending=null;session.engagement=null;session.resetPending=false;
}
