import { propBounds } from '../data/props';
import type { LootId, PlayerState, Rect, WorldObject } from '../types';
import { inside } from './canvas';
import { session } from './session';
import { state } from './state';

export function toast(msg: string,o: WorldObject | PlayerState) {
  const anchor=!('k' in o)?{x:o.x,y:o.y-22,w:0}:bounds(o);
  session.notice={msg,anchor,until:session.clock+2400};
}
export function hits(c: Rect,x: number,y: number) {return x>=c.x&&x<c.x+c.w&&y>=c.y&&y<c.y+c.h;}
const itemWidths: Partial<Record<LootId,number>>={Gold:7,Potion:5,Candle:4,Book:9,Bread:7};

function bounds(o: WorldObject){
  let shape=o.pick||(o.k==='folk'||o.k==='enemy'?undefined:propBounds[o.k])||[-14,-21,26,24];
  if(o.k==='item'){
    const w=(o.item&&itemWidths[o.item])||8;
    shape=[-w,-(o.z||0)-12,w*2+1,15];
  }
  if(o.k==='door') shape=o.open?inside(o.b!,state.player.x,state.player.y)?[-13,-16,8,17]:[-18,-23,8,22]:[-13,-24,24,27];
  if(o.k==='folk') shape=[-11,-29,22,31];
  if(o.k==='tree') shape=[-24,-33,28,19];
  const [x,y,w,h]=shape;
  return {x:o.x+x,y:o.y+y,w,h};
}
export function hitting(x: number,y: number){
  const candidates=session.visible.filter(o=>hits(bounds(o),x,y));
  const priority=(o: WorldObject)=>o.k==='enemy'?2:o.k==='item'||o.k==='trapdoor'||o.k==='lever'||o.k==='stairs'?1:0;
  const distance=(o: WorldObject)=>Math.hypot(x-o.x,y-o.y+(o.z||0)+4);
  return candidates.sort((a,b)=>priority(b)-priority(a)||(b.depth??b.y)-(a.depth??a.y)||
    (a.k==='item'&&b.k==='item'?distance(a)-distance(b):0))[0];
}

