import { seraGreeting } from '../data/npcs';
import { apothecary, chapel, inn, smithy } from '../data/zones';
import type { Npc, Schedule } from '../types';
import { setDirection } from './navigation';
import { toast } from './selection';
import { session } from './session';
import { state } from './state';

export const dayPhases=[
  {name:'Dawn', hour:6, message:'Dawn breaks.', tint:[127,64,69,54,.42]},
  {name:'Day', hour:11, message:'High noon.', tint:[127,99,53,0,0]},
  {name:'Dusk', hour:18, message:'Dusk falls.', tint:[102,48,77,94,.98]},
  {name:'Night', hour:22, message:'Night settles.', tint:[15,17,28,222,1]}
];
export const phaseAt=(t: number)=>t<5||t>=20?3:t<8?0:t<17?1:2;
export const sky=[...dayPhases[1].tint];
export let patrolTime=0;
export function resetWorld(){
  sky.splice(0,sky.length,...dayPhases[phaseAt(state.time)].tint);
  patrolTime=0;
}

export function updateWorld(dt: number){
  if(!session.overlay&&!session.speech){
    state.time=(state.time+dt/22)%24;
    patrolTime+=dt*1000;
  }
  const phase=phaseAt(state.time), target=dayPhases[phase].tint;
  const blend=Math.min(1,dt*5);
  for(let i=0;i<4;i++) sky[i]+=(target[i]-sky[i])*blend;
  const torchlight=phase===0?(.85-(state.time-5)*.26):target[4];
  sky[4]+=(torchlight-sky[4])*blend;
}
export function cycleDay(){
  const next=dayPhases[(phaseAt(state.time)+1)%dayPhases.length];
  state.time=next.hour;
  toast(next.message,state.player);
}
const rooms={apothecary,chapel,inn,smithy};

export function schedule(o: Npc): Schedule {
  if(!o.schedule) return [o.b,[],state.companion?seraGreeting.recruited:seraGreeting.waiting];
  const current=o.schedule;
  const shift='byPhase' in current?current.byPhase[phaseAt(state.time)]:current.byHour.find(({hours})=>{
    if(!hours) return true;
    const [start,end]=hours, time=state.time;
    return start<end?time>=start&&time<end:time>=start||time<end;
  })?.shift;
  if(!shift) return [null,[],''];
  const [room,points,greeting]=shift;
  return [room?rooms[room]:null,points,greeting];
}
export function followPatrol(o: Npc,t: number) {
  if(session.speech?.o===o){o.walk=0;return;}
  const [room,points]=schedule(o);
  if(!points.length||!o.pace) return;
  o.b=room;
  const period=3100, shift=o.role==='monk'?0:1400;
  const phase=(t+shift)/period, i=Math.floor(phase)%points.length;
  const [x,y]=points[i], [nx,ny]=points[(i+1)%points.length];
  const duration=Math.hypot(nx-x,ny-y)/o.pace;
  const progress=Math.min(1,((t+shift)%period/1000)/duration);
  o.x=x+(nx-x)*progress; o.y=y+(ny-y)*progress;
  setDirection(o,nx-x,ny-y);
  o.walk=progress<1 ? Math.floor(t/140)%4 : 0;
}

