const dayPhases=[
  {name:'Dawn', hour:6, message:'Dawn breaks.', tint:[127,64,69,54,.42]},
  {name:'Day', hour:11, message:'High noon.', tint:[127,99,53,0,0]},
  {name:'Dusk', hour:18, message:'Dusk falls.', tint:[102,48,77,94,.98]},
  {name:'Night', hour:22, message:'Night settles.', tint:[15,17,28,222,1]}
];
const phaseAt=t=>t<5||t>=20?3:t<8?0:t<17?1:2;
let sky=[...dayPhases[1].tint], patrolTime=0;

function updateWorld(dt){
  if(!overlay&&!speech){
    state.time=(state.time+dt/22)%24;
    patrolTime+=dt*1000;
  }
  const phase=phaseAt(state.time), target=dayPhases[phase].tint;
  const blend=Math.min(1,dt*5);
  for(let i=0;i<4;i++) sky[i]+=(target[i]-sky[i])*blend;
  const torchlight=phase===0?(.85-(state.time-5)*.26):target[4];
  sky[4]+=(torchlight-sky[4])*blend;
}
function cycleDay(){
  const next=dayPhases[(phaseAt(state.time)+1)%dayPhases.length];
  state.time=next.hour;
  toast(next.message,player);
}
function clockEmblem(x,y){
  const phase=phaseAt(state.time), moon=phase===3;
  oval(x+5,y+4,6,6,ink);oval(x+5,y+4,5,5,'#986d38');oval(x+5,y+4,4,4,'#443345');
  if(moon){
    oval(x+5,y+4,3,3,'#bddbe4');oval(x+7,y+2,2,2,'#443345');
  }else{
    const color=phase===1?'#ffe5a4':'#ffb46b';
    oval(x+5,y+4,2,2,color);
    for(const [dx,dy] of [[-3,0],[3,0],[0,-3],[0,3]]) box(x+5+dx,y+4+dy,1,1,color);
  }
  const minute=Math.floor(state.time*60), two=n=>String(n).padStart(2,'0');
  lettering(dayPhases[phase].name+' '+two(Math.floor(minute/60))+':'+two(minute%60),x+14,y+1,uiCream);
}

function schedule(o){
  if(o.shifts) return o.shifts[phaseAt(state.time)];
  if(o.role==='ranger') return [o.b,null,state.companion ?
    'Ready when you are, Wayfarer.' : 'The bandits have closed the old pilgrim road. We could travel together.'];
  const t=state.time, morning=t>=6&&t<10;
  if(o===monk){
    if(t>=10&&t<17) return [null,o.patrol,'Good day, pilgrim. The cloister garden asks for tending.'];
    return [chapel,o.indoorPatrol,morning?'Softly, pilgrim. The morning prayers have just begun.':
      'The chapel keeps its vigil. May the Rose watch over thee.'];
  }
  if(o===guard){
    if(t<6||t>=18) return [inn,o.indoorPatrol,'Come warm thy hands. The flagstones are colder than they ought to be.'];
    const nearGate=t>=13&&t<16;
    return [null,nearGate?o.gatePatrol:o.patrol,morning?'Good morn. There is scratching beneath the Rose Chapel flagstones.':
      'Good day. Keep clear of the east gate until the abbey is safe.'];
  }
  return morning?[null,o.patrol,'Good morn. I am counting the provisions before I open the inn.']:
    [inn,o.indoorPatrol,t>=18||t<6?'Come in by the hearth. There is fresh bread for weary travelers.':
      'Welcome to the Pilgrim Inn. Fresh bread and a warm hearth await.'];
}
