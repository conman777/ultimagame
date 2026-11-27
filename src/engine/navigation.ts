import { H, W, briarwood, court, cryptObjects, eastGate, inCrypt, surfaces, thornwatch } from '../data/zones';
import type { Actor, Point, Position, ZoneId } from '../types';
import { inside } from './canvas';
import { session } from './session';
import { state } from './state';

export function roomAt(zone: ZoneId,x: number,y: number){return zone==='crypt'?undefined:surfaces[zone].buildings.find(b=>inside(b,x,y));}
export function blocked(x: number,y: number) {
  if(state.zone==='crypt') return cryptBlocked(x,y);
  const zone=surfaces[state.zone];
  if(state.zone==='court'&&!state.flags.open['east-road']&&Math.abs(x-eastGate.x)<4&&Math.abs(y-eastGate.y)<18) return true;
  if('blocked' in zone&&zone.blocked?.(x,y)) return true;
  if(x<8||y<8||x>W-8||y>H-8) return true;
  for(const b of zone.buildings){
    const u=x-b.x,v=y-b.y;
    if(u<0||u>b.w||v<0||v>b.h+1) continue;
    if(u<6||u>b.w-6||v<6) return true;
    if(v>b.h-5&&(Math.abs(x-b.door.x)>7||!b.door.open)) return true;
  }
  return solids[state.zone].some(o=>o.solid
    ? x>=o.solid[0]&&y>=o.solid[1]&&x<=o.solid[2]&&y<=o.solid[3]
    : o.rx!==undefined&&o.ry!==undefined&&Math.abs(x-o.x)<o.rx&&y>o.y-o.ry&&y<o.y+2);
}
export function findRoute(x: number,y: number,actor: Position) {
  const unit=4, cols=Math.ceil((state.zone==='crypt'?400:W)/unit), rows=Math.ceil((state.zone==='crypt'?250:H)/unit);
  const start=Math.round(actor.x/unit)+cols*Math.round(actor.y/unit);
  const prev=new Int32Array(cols*rows).fill(-2), queue=[start];
  prev[start]=-1;
  let best=start,distance=Infinity;
  for(let head=0;head<queue.length;head++){
    const n=queue[head], a=n%cols,b=Math.floor(n/cols);
    const d=Math.hypot(a*unit-x,b*unit-y);
    if(d<distance){distance=d;best=n;}
    if(d<unit*.72) break;
    for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
      const u=a+dx,v=b+dy,i=u+v*cols;
      if(u<0||u>=cols||v<0||v>=rows||prev[i]!==-2) continue;
      if(blocked(u*unit,v*unit)||blocked((a+u)*unit/2,(b+v)*unit/2)) continue;
      prev[i]=n; queue.push(i);
    }
  }
  const route: Point[]=[];
  for(let n=best;n!==start;n=prev[n]) route.push([(n%cols)*unit,Math.floor(n/cols)*unit]);
  return route.reverse();
}
export function route(x: number,y: number){session.path=findRoute(x,y,state.player);}
function cryptBlocked(x: number,y: number) {
  return !inCrypt(x,y) || !inCrypt(x-2,y) || !inCrypt(x+2,y) ||
    !inCrypt(x,y-2) || !inCrypt(x,y+2) ||
    (!state.flags.open.portcullis&&y>=84&&y<=91&&x>=216&&x<248) ||
    cryptObjects.some(o=>o.rx&&o.rx!==undefined&&o.ry!==undefined&&Math.abs(x-o.x)<o.rx&&y>o.y-o.ry&&y<o.y+2);
}
export function setDirection(o: Actor,dx: number,dy: number) {
  o.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?2:3):(dy<0?1:0);
}

const solids={
  court:court.objects.filter(o=>o.rx||o.solid),
  briarwood:briarwood.objects.filter(o=>o.rx||o.solid),
  thornwatch:thornwatch.objects.filter(o=>o.rx||o.solid)
};
