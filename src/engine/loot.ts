import type { DroppedItem, LootId, Scenery } from '../types';
import { roomAt } from './navigation';
import { state } from './state';

export const drops: Scenery[]=[];
export function addDrop(item: LootId,x: number,y: number,extra: Pick<DroppedItem,'gold'>={}){
  const data: DroppedItem={id:`drop-${state.flags.nextDrop++}`,item,x,y,zone:state.zone,...extra};
  state.flags.dropped.push(data);
  drops.push(dropObject(data));
}
export function dropObject(data: DroppedItem): Scenery {
  return {...data,k:'item',b:roomAt(data.zone,data.x,data.y)};
}
