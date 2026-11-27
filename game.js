const objects=[];
const keys=new Set();
const mouse={x:0,y:0,shown:false};
let cameraX=0,cameraY=0,playerWalk=0,overlay=null,selected=-1,inventoryMessage='';
let path=[],speech=null,notice=null,visible=[],clock=0,last=0,drag=null,ignoreClick=false,pending=null;
let tradeMode='buy', tradePage=0, resetPending=false;
let trader=null,stepDistance=0;
let packMember='wayfarer', chronicleAct=1;
const surfaces={
  court:{terrain,buildings:houses,objects},
  briarwood,thornwatch
};
function roomAt(zone,x,y){return surfaces[zone]?.buildings.find(b=>inside(b,x,y));}
function paperdollMember(){return packMember==='sera'&&state.companion||player;}
const drops=[];

function add(k,x,y,extra={}) {
  const object={k,x,y,...extra};
  objects.push(object);
  return object;
}
function furniture(b,k,x,y,extra={}) {
  return add(k,b.x+x,b.y+y,{b,...extra});
}
function loot(item,x,y,b=null,z=0,itemDepth=y) {
  return add('item',x,y,{item,b,z,depth:itemDepth,light:item==='Candle'?25:0,lit:false});
}
function tabletop(item,table,dx,dy,extra={}) {
  const o=loot(item,table.x-9+dx,table.y+dy,table.b,9,table.y+.2);
  Object.assign(o,extra);
  if(o.fixture) o.lit=true;
  return o;
}

const [chapel,inn]=houses;
for(const b of houses) objects.push(b.door);
const altar=furniture(chapel,'altar',72,35,{rx:14,ry:10,light:32});
tabletop('Book',altar,4,-6);
tabletop('Potion',altar,-7,-1);
loot('Candle',chapel.x+118,chapel.y+17,chapel,10,chapel.y+17);
furniture(chapel,'tapestry',38,6,{red:true});
furniture(chapel,'tapestry',108,6);
for(const y of [50,65,79]) for(const x of [29,102]) furniture(chapel,'pew',x,y,{rx:9,ry:5});
furniture(chapel,'shelf',31,26,{rx:11,ry:6});
furniture(chapel,'shelf',119,14,{rx:10,ry:6});
const reliquary=furniture(chapel,'chest',116,84,{id:'reliquary',rx:7,ry:4,locked:true,relicChest:true});
const trapdoor=furniture(chapel,'trapdoor',99,26,{id:'trapdoor',pick:[-14,-14,29,16]});
furniture(chapel,'pillar',21,37,{rx:4,ry:4});
furniture(chapel,'pillar',118,42,{rx:4,ry:4});
furniture(chapel,'torch',14,69,{rx:2,ry:2,light:39});
furniture(chapel,'torch',121,67,{rx:2,ry:2,light:36});

const dinner=furniture(inn,'table',43,60,{rx:14,ry:10});
tabletop('Bread',dinner,-1,-6);
tabletop('Candle',dinner,9,-3,{fixture:true});
const study=furniture(inn,'table',95,73,{rx:14,ry:10});
tabletop('Bread',study,-1,-6);
tabletop('Candle',study,9,-3,{fixture:true});
tabletop('Potion',study,14,-7);
const hearth=furniture(inn,'hearth',112,23,{rx:10,ry:9,light:57});
furniture(inn,'cauldron',108,43,{source:hearth,rx:6,ry:5});
const bed=furniture(inn,'bed',33,34,{rx:10,ry:15});
furniture(inn,'chest',18,40,{rx:6,ry:4});
furniture(inn,'bar',76,32,{rx:18,ry:8});
for(const x of [53,66,79]) furniture(inn,'barrel',x,18,{rx:5,ry:4,tap:true});
for(const [x,y] of [[24,63],[50,71],[87,57],[112,75]]) furniture(inn,'chair',x,y,{rx:4,ry:4});
furniture(inn,'barrel',107,85,{rx:5,ry:4});
furniture(inn,'torch',12,69,{light:39});

add('well',501,353,{rx:22,ry:9});
loot('Gold',509,359,null,5,353.4).gold=5;
loot('Brass Key',487,351,null,6,353.4);
add('crate',575,383,{rx:6,ry:4});
loot('Bread',566,381,null,6,383.1);
add('barrel',584,383,{rx:5,ry:4});
add('barrel',655,389,{rx:5,ry:4});
add('barrel',667,389,{rx:5,ry:4});
add('crate',650,395,{rx:6,ry:4});
add('sign',652,381,{rx:2,ry:2});
add('cart',640,402,{rx:10,ry:5});
add('board',476,380,{rx:8,ry:3});
add('banner',403,338,{red:true,rx:2,ry:2,facade:chapel});
add('banner',442,337,{rx:2,ry:2,facade:chapel});
add('flowers',467,351,{rx:15,ry:9});
add('flowers',571,404,{rx:15,ry:9});
add('torch',390,346,{rx:2,ry:2,light:48});
add('torch',460,339,{rx:2,ry:2,light:42});
add('torch',551,382,{rx:2,ry:2,light:49});
add('torch',628,387,{rx:2,ry:2,light:47});
add('torch',338,353,{rx:2,ry:2,light:60});
add('torch',370,390,{rx:2,ry:2,light:42});
add('torch',609,414,{rx:2,ry:2,light:39});

function gardenWall(x,y,len,vertical,height) {
  const sprite=art((vertical?7:len)+28,(vertical?len:7)+27,()=>wall(25,23,len,height,vertical,6));
  const pick=vertical?[-height,len/2-height,12,len/2+height]:[-height,-height,len+height,10];
  add('wall',x,y,{sprite,pick,depth:y+(vertical?len:6),solid:[x,y,x+(vertical?6:len),y+(vertical?len:6)]});
}
gardenWall(305,324,29,false,13);
gardenWall(305,324,43,true,10);
gardenWall(312,363,17,false,10);
gardenWall(350,323,12,false,12);
gardenWall(349,296,26,true,12);
gardenWall(391,417,47,false,8);
gardenWall(439,417,23,false,8);
gardenWall(665,412,30,false,10);
gardenWall(691,379,34,true,9);
add('pillar',331,326,{rx:4,ry:4});
add('pillar',352,325,{rx:4,ry:4});
add('pillar',465,423,{rx:4,ry:4,height:11});
add('pillar',391,423,{rx:4,ry:4,height:11});
const eastGate=add('east-gate',698,382,{
  id:'east-road',destination:'briarwood',arrival:[58,briarLane(58)],
  label:'EAST ROAD',pick:[-43,-36,62,58]
});

const treesInTown=[
  [324,314,0],[351,294,1],[374,250,3],[511,287,0],[539,282,1],[567,243,2],
  [694,289,3],[721,321,0],[712,362,1],[701,410,2],[695,445,0],[675,448,3],
  [595,452,0],[577,442,1],[512,457,2],[462,455,3],[417,461,0],[380,448,1],
  [343,428,2],[318,421,1],[304,391,3],[296,352,3],[331,409,0]
];
for(const [x,y,variant] of treesInTown) add('tree',x,y,{variant,rx:4,ry:4});
const woodland=rng(7713);
for(let i=0;i<235;i++){
  const x=Math.floor(woodland()*W),y=Math.floor(woodland()*H);
  if(x>270&&x<744&&y>206&&y<461 || road(x,y)<29) continue;
  add('tree',x,y,{variant:i%8,rx:4,ry:4});
}
for(const [i,[x,y]] of [[304,344],[313,350],[322,360],[353,334],[381,342],[491,333],[477,408],
  [395,427],[416,434],[447,435],[535,419],[561,409],[665,409],[688,385],[702,431],
  [708,334],[693,312],[652,284],[536,297],[520,321],[384,378],[306,417]].entries()){
  add('shrub',x,y,{variant:i+8});
}
const monk=add('folk',350,357,{role:'monk',name:'Brother Oren',
  topics:{name:'Oren, of the Order of the Thorn.',job:'I keep the book of hours.',abbey:'The Rose Chapel is open to all.',
    reliquary:()=>{
      if(state.quests.silver_thorn==='complete') return 'The Thorn is in our care. Tell Vale what thou hast done.';
      if(!state.flags.open.reliquary) return 'The reliquary by the east pews is sealed. Vale lost its brass key on his rounds.';
      return 'The parchment tells of a trapdoor in the northeast sacristy. The Thorn lies below.';
    },
    thorn:()=>{
      if(state.quests.silver_thorn==='complete') return 'The abbey bell rings in thy honor, Wayfarer.';
      const index=bag.indexOf('Silver Thorn');
      if(index<0) return 'Find the Thorn in the Sanctum Vault and bring it back to me.';
      bag.splice(index,1); bag.push('Blessed Blade');
      state.quests.silver_thorn='complete';
      gainXP(15); player.hp=player.maxHp;
      return 'The Silver Thorn! Take the Blessed Blade. The bell rings for thee. Tell Vale the abbey is safe.';
    },reagents:()=>openTrade(monk),orders:revealConspiracy},
  patrol:[[348,357],[365,362],[363,377],[348,368]],pace:8,
  indoorPatrol:[[423,292],[430,293],[438,288],[430,290]]});
const guard=add('folk',532,365,{role:'guard',name:'Warden Vale',
  topics:{name:'They call me Vale, the abbey warden.',job:'I watch the court and guard the east gate.',abbey:'Brother Oren keeps the chapel. Something stirs beneath it.',
    key:()=>{
      state.flags.dialogue.vale=true;
      return bag.includes('Brass Key')?'Aye, that opens the chapel reliquary. Listen for the scratching under the flagstones.':
        'I leaned over the fountain at dawn. Try the west lip, under the spout. Mind the scratching beneath the chapel.';
    },
    road:()=>{
      if(state.quests.silver_thorn!=='complete') return 'The east road stays barred until Oren has the Silver Thorn.';
      state.flags.open['east-road']=true;
      sound('lever');
      return 'The Silver Thorn is home! I have raised the east gate. Safe travels, Wayfarer.';
    }},
  patrol:[[532,365],[539,379],[531,397],[524,380]],pace:11,
  gatePatrol:[[674,373],[689,382],[682,402],[672,390]],
  indoorPatrol:[[654,337],[650,346],[660,342],[657,335]]});
const host=add('folk',595,394,{role:'host',name:'Mara the Innkeeper',
  topics:{name:'Mara. My family has kept this inn for three generations.',job:'I bake bread and keep a bed for the road-weary.',abbey:'Take the stone walk west to find Brother Oren.',
    inn:()=>{
      state.flags.dialogue.mara=true;
      return 'Vale came in cold after searching the fountain. Take a lantern if you are going below the chapel.';
    },
    trade:()=>openTrade(host)},
  patrol:[[630,392],[622,398],[627,407],[632,410],[627,400]],pace:7,
  indoorPatrol:[[inn.x+81,inn.y+42],[inn.x+93,inn.y+41],[inn.x+94,inn.y+46],[inn.x+84,inn.y+48]]});
monk.dir=2;

for(const [id,item,x,y] of [['garden-garlic','Garlic',341,348],['garden-ginseng','Ginseng',362,344],
  ['garden-nightshade','Nightshade',341,374],['court-ash','Ash',559,395],['court-arrows','Arrows',580,391]]){
  Object.assign(loot(item,x,y),{id,amount:item==='Arrows'?8:1});
}
for(const [id,item,x,y] of [['crypt-ash','Ash',84,164],['crypt-nightshade','Nightshade',95,211],
  ['crypt-ginseng','Ginseng',268,190],['crypt-garlic','Garlic',169,110],['crypt-arrows','Arrows',65,179]]){
  cryptObjects.push({k:'item',id,item,x,y,amount:item==='Arrows'?8:1});
}
for(const [list,prefix] of [...Object.entries(surfaces).map(([name,zone])=>[zone.objects,name]),[cryptObjects,'crypt']]){
  list.forEach((o,i)=>{
    o.id??=prefix+'-'+i;
    if(o.k==='door'||o.k==='chest') persistToggle(o,'open',false);
    if(o.light) persistToggle(o,'lit',o.k==='torch'&&!o.b&&prefix==='court'
      ?()=>phaseAt(state.time)!==1:o.lit??true);
  });
}
function persistToggle(o,key,initial){
  Object.defineProperty(o,key,{
    get:()=>state.flags[key][o.id]??(typeof initial==='function'?initial():initial),
    set:value=>{state.flags[key][o.id]=value;}
  });
}
for(const chest of [reliquary,ordersChest]){
  Object.defineProperty(chest,'locked',{get:()=>!chest.open});
}
function addDrop(item,x,y,extra={}){
  const data={id:'drop-'+state.flags.nextDrop++,item,x,y,zone:state.zone,...extra};
  state.flags.dropped.push(data);
  drops.push(dropObject(data));
}
function dropObject(data){
  return {...data,k:'item',b:roomAt(data.zone,data.x,data.y)};
}
function restoreGame(saved){
  state=saved;player=state.player;bag=state.bag;playerWalk=0;
  drops.splice(0,drops.length,...saved.flags.dropped.map(dropObject));
  visible=[];path=[];speech=null;notice=null;pending=null;
  sky=[...dayPhases[phaseAt(state.time)].tint];patrolTime=0;manaRest=0;stepDistance=0;
  setOverlay(null);keys.clear();resetCombat();resetCompanion();
  chronicleAct=1;packMember='wayfarer';
  syncSound();
}
function changeZone(zone,x,y){
  state.zone=zone;player.x=x;player.y=y;player.dir=0;playerWalk=0;
  player.combatMode=false;pending=null;path=[];speech=null;notice=null;visible=[];
  resetCombat();resetCompanion(zone,x,y);stepDistance=0;
}
function rescue(){
  changeZone('court',bed.x+12,bed.y+3);
  player.hp=Math.ceil(player.maxHp/2);
  keys.clear();
  speech={o:host,msg:'Easy now. We brought thee back to the inn. Rest here until thy strength returns.'};
}

for(const zone of Object.values(surfaces)){
  zone.solids=zone.objects.filter(o=>o.rx||o.solid);
  zone.portals=zone.objects.filter(o=>o.destination);
}
function blocked(x,y) {
  if(state.zone==='crypt') return cryptBlocked(x,y);
  const zone=surfaces[state.zone];
  if(state.zone==='court'&&!state.flags.open['east-road']&&Math.abs(x-eastGate.x)<4&&Math.abs(y-eastGate.y)<18) return true;
  if(zone.blocked?.(x,y)) return true;
  if(x<8||y<8||x>W-8||y>H-8) return true;
  for(const b of zone.buildings){
    const u=x-b.x,v=y-b.y;
    if(u<0||u>b.w||v<0||v>b.h+1) continue;
    if(u<6||u>b.w-6||v<6) return true;
    if(v>b.h-5&&(Math.abs(x-b.door.x)>7||!b.door.open)) return true;
  }
  return zone.solids.some(o=>o.solid
    ? x>=o.solid[0]&&y>=o.solid[1]&&x<=o.solid[2]&&y<=o.solid[3]
    : Math.abs(x-o.x)<o.rx&&y>o.y-o.ry&&y<o.y+2);
}
function findRoute(x,y,actor) {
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
  const route=[];
  for(let n=best;n!==start;n=prev[n]) route.push([(n%cols)*unit,Math.floor(n/cols)*unit]);
  return route.reverse();
}
function route(x,y){path=findRoute(x,y,player);}
function useRoad(o){
  if(o===eastGate&&!state.flags.open['east-road']){
    toast('The east road is barred until Warden Vale opens it.',o);
    return;
  }
  const {destination,arrival}=o;
  changeZone(destination,...arrival);
  if(destination==='briarwood'&&state.quests.briarwood_road==='hidden'){
    state.quests.briarwood_road='active';
    state.quests.watchtower='active';
  }
  if(destination==='thornwatch'){
    state.flags.dialogue.thornwatchReached=true;
    updateRoadQuest();
  }
  sound('doorOpen');
  toast({court:"Pilgrim's Court",briarwood:'Briarwood Road',thornwatch:'Thornwatch Hamlet'}[destination],player);
}
function setDirection(o,dx,dy) {
  o.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?2:3):(dy<0?1:0);
}
function walk(dt) {
  if(overlay) {playerWalk=0;return;}
  let dx=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
  let dy=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
  let step=dt*60;
  if(dx||dy) {path=[]; pending=null; engagement=null;}
  else if(path.length){
    while(path.length&&Math.hypot(path[0][0]-player.x,path[0][1]-player.y)<.4){
      [player.x,player.y]=path.shift();
    }
    if(path.length){dx=path[0][0]-player.x;dy=path[0][1]-player.y;step=Math.min(Math.hypot(dx,dy),step);}
  }
  const distance=Math.hypot(dx,dy);
  playerWalk=0;
  if(!distance) return;
  speech=null;
  const [x,y]=path.length&&step===distance?path[0]:[player.x+dx/distance*step,player.y+dy/distance*step];
  const oldX=player.x,oldY=player.y;
  if(!blocked(x,player.y)) player.x=x;
  if(!blocked(player.x,y)) player.y=y;
  const crossing=surfaces[state.zone]?.portals.find(o=>
    Math.abs(player.x-o.x)<(o===eastGate?14:8)&&Math.abs(player.y-o.y)<(o===eastGate?17:13));
  if(crossing){
    if(crossing!==eastGate||state.flags.open['east-road']||!notice||notice.until<clock) useRoad(crossing);
    if(crossing!==eastGate||state.flags.open['east-road']) return;
  }
  stepDistance+=Math.hypot(player.x-oldX,player.y-oldY);
  if(stepDistance>=12){
    sound(state.zone==='crypt'?'stone':roomAt(state.zone,player.x,player.y)||state.zone==='briarwood'&&onBridge(player.x,player.y)?'wood':'cobble');
    stepDistance-=12;
  }
  setDirection(player,dx,dy);
  playerWalk=Math.floor(clock/110)%4;
}
function followPatrol(o,t) {
  if(speech?.o===o){o.walk=0;return;}
  const [room,points]=schedule(o);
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

const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
const shadeLayer=surface(1,1);
const shadeContext=shadeLayer.getContext('2d');
let shadeImage,lightMap,warmMap;
function nightShade(w,h,active) {
  if(shadeLayer.width!==w||shadeLayer.height!==h||!shadeImage){
    shadeLayer.width=w; shadeLayer.height=h;
    shadeImage=shadeContext.createImageData(w,h);
    lightMap=new Float32Array(w*h);
    warmMap=new Float32Array(w*h);
  }
  lightMap.fill(0);
  warmMap.fill(0);
  const underground=state.zone==='crypt', [red,green,blue,darkness,glow]=sky;
  const lampGlow=underground?1:glow;
  const lamps=visible.filter(o=>o.light&&o.lit).map(o=>{
    const offset=o.k==='torch'?18:o.k==='item'?o.z+9:11;
    const flicker=Math.sin(clock/131+o.x)*.035;
    return [o.x-(o.k==='item'?0:5),o.y-offset,o.light,(.97+flicker)*lampGlow,.64,o.k==='torch'?.71:.84];
  });
  for(const b of surfaces[state.zone]?.buildings||[]) {
    if(b===active||b.x>cameraX+w+80||b.x+b.w<cameraX-80) continue;
    for(const i of [24,b.w-19]){
      lamps.push([b.x+i-7,b.y+b.h-11,13,.91*glow,1,.85]);
      lamps.push([b.x+i-3,b.y+b.h+6,24,.87*glow,1,.55]);
    }
    for(const i of [29,62]) lamps.push([b.x+b.w-9,b.y+i-8,17,.77*glow,1,.72]);
  }
  const carried=playerStats().light, magic=state.lightRemaining>0;
  const radius=underground?24:active?36:29;
  lamps.push([player.x-4,player.y-8,radius+carried+(magic?44:0),
    magic?.96+Math.sin(clock/150)*.035:.92*lampGlow,magic?.86:carried===32?.78:carried?.46:.22,.84]);
  for(const p of projectiles) if(p.kind==='fire') lamps.push([p.x,p.y-10,34,.99,1,.81]);
  for(const p of sparks) if(p.kind==='fire'&&p.i===0)
    lamps.push([p.x,p.y,33,Math.max(0,1-(clock-p.start)/380),.9,.86]);

  for(const [wx,wy,r,strength,warm,aspect] of lamps){
    const x=Math.round(wx-cameraX),y=Math.round(wy-cameraY),yr=r*aspect;
    for(let j=Math.max(0,Math.ceil(y-yr));j<=Math.min(h-1,Math.floor(y+yr));j++){
      const dy=((j-y)/yr)**2;
      for(let i=Math.max(0,Math.ceil(x-r));i<=Math.min(w-1,Math.floor(x+r));i++){
        const d=dy+((i-x)/r)**2;
        if(d>=1) continue;
        const v=strength*Math.min(1,(1-d)/.61), idx=j*w+i;
        lightMap[idx]=Math.max(lightMap[idx],v);
        warmMap[idx]=Math.max(warmMap[idx],v*warm);
      }
    }
  }
  const data=shadeImage.data;
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const i=y*w+x,v=lightMap[i];
    const d=(bayer[((y+cameraY)&3)*4+((x+cameraX)&3)]+.5)/16;
    const warm=warmMap[i], lit=v>d, index=i*4;
    data[index]=lit?64+warm*171:underground?15:red;
    data[index+1]=lit?42+warm*95:underground?17:green;
    data[index+2]=lit?26+warm*18:underground?28:blue;
    data[index+3]=lit?Math.round((underground?1:Math.min(1,darkness/95))*55*(1-v)+warm*59):underground?170:Math.round(darkness);
  }
  shadeContext.putImageData(shadeImage,0,0);
  g.drawImage(shadeLayer,0,0);
}

function smoke(b) {
  if(!b.smoke||!hearth.lit) return;
  const [x,y]=b.smoke;
  for(let i=3;i>=0;i--){
    const age=(clock/92+i*8)%32,a=x+age*.47+Math.sin(age/5)*2,k=y-age*.52;
    const alpha=(1-age/32)*.68;
    oval(a,k,2+Math.floor(age/11),1+Math.floor(age/14),`rgba(165,149,132,${alpha})`);
    box(a-1,k-1,2+Math.floor(age/12),1,`rgba(216,197,169,${alpha*.7})`);
  }
}
function ambient(active) {
  if(active) return;
  const night=phaseAt(state.time)===3;
  for(let i=0;i<37;i++){
    const n=hash(i,16), phase=clock/1000+(n%48)/8;
    const x=295+(n>>>9)%420+Math.cos(phase)*8+(night?0:phase*5%31);
    const y=303+(n>>>20)%137+Math.sin(phase*1.4)*6;
    if(houses.some(b=>x>b.x-40&&x<b.x+b.w+1&&y>b.y-28&&y<b.y+b.h+2)) continue;
    if(night){
      if(Math.sin(phase*2.7)<.12) continue;
      box(x-1,y,3,1,'#81783a'); box(x,y-1,1,3,'#81783a'); box(x,y,1,1,'#e6d980');
    }else{
      const colors=['#ebaf47','#c97a35','#a95732','#e6c36a'];
      line(x,y,x+2,y+Math.round(Math.sin(phase*3)),colors[i%4]);
    }
  }
}
function drawEastGate(o){
  const {x,y}=o,b=state.flags.open['east-road']?-15:0;
  for(const a of [-17,15]) wall(x-2,y+a,6,14,true,7);
  for(let a=-13;a<=14;a+=4){
    line(x-16,y+a-16,x+b,y+a+b,ink);
    line(x-15,y+a-16,x+1+b,y+a+b,'#867560');
  }
  line(x-12,y-26,x-12,y+1,'#605745');
  roadBoard(x-19,y-28,o.label);
}
function drawCrypt(){
  g.drawImage(cryptFloor,0,0);
  visible=[...cryptObjects.filter(o=>!state.flags.collected[o.id]),...drops.filter(o=>o.zone==='crypt'),
    ...enemies.filter(o=>o.hp),...(companionActor()?[companionSprite]:[])];
  const layers=[...visible,{...player,k:'hero',walk:playerWalk}].sort((a,b)=>a.y-b.y);
  for(const o of layers) {
    if(o.k==='enemy') enemyArt(o);
    else if(o===companionSprite) drawCompanion(o);
    else cryptProp(o,clock);
  }
  g.drawImage(cryptRim,0,0);
}
function drawScene(active,w,h) {
  g.save();
  g.translate(-cameraX,-cameraY);
  const zone=surfaces[state.zone], ally=companionActor();
  g.drawImage(zone.terrain,0,0);
  if(zone===briarwood) drawBrook(clock);
  if(active){
    g.drawImage(active.rugs,active.x,active.y);
    g.drawImage(active.back,active.x-23,active.y-23);
  }
  visible=[...zone.objects.filter(o=>o!==sera||!state.companion),...drops.filter(o=>o.zone===state.zone),
    ...enemies.filter(o=>o.hp),...(ally?[ally]:[])].filter(o=>!state.flags.collected[o.id]&&(!o.facade||o.facade!==active)&&(!o.b||o.b===active||o.k==='door')&&
    o.x>=cameraX-100&&o.x<=cameraX+w+70&&o.y>=cameraY-20&&o.y<=cameraY+h+77);
  const layers=[...visible,{...player,k:'hero',walk:playerWalk}];
  for(const b of zone.buildings){
    if(b.x>cameraX+w+90||b.x+b.w<cameraX-40) continue;
    layers.push({b,k:b===active?'front':'roof',y:b.y+b.h,depth:b.y+b.h-.1});
  }
  layers.sort((a,b)=>(a.depth??a.y)-(b.depth??b.y));
  for(const o of layers){
    if(o.k==='roof'){
      g.drawImage(o.b.facade,o.b.x-84,o.b.y-76);
      smoke(o.b);
    }
    else if(o.k==='front') g.drawImage(o.b.front,o.b.x-8,o.b.y-5);
    else if(o.k==='door') door(o,o.b===active);
    else if(o.k==='east-gate') drawEastGate(o);
    else if(o.k==='enemy') enemyArt(o);
    else if(o===ally) drawCompanion(o);
    else if(drawActTwoProp(o,clock)||drawHamletProp(o,clock)) continue;
    else if(o===trapdoor) cryptProp(o,clock);
    else prop(o,clock);
  }
  g.restore();
}

function frame(now){
  const dt=Math.min(35,now-last)/1000;
  last=now;clock=now;
  updateWorld(dt);
  walk(dt);
  if(pending&&Math.hypot(pending.x-player.x,pending.y-player.y)<15){
    const {run}=pending;
    pending=null;path=[];run();
  }
  if(!overlay&&!speech){updateMagic(dt);updateProjectiles(dt);updateCombat(dt);updateCompanion(dt);}
  updateSound();
  const underground=state.zone==='crypt';
  const active=roomAt(state.zone,player.x,player.y);
  const w=400,h=250;
  const anchorX=active?(active.x+active.w/2+(overlay==='pack'?91:overlay==='trade'?69:12)):player.x-11;
  const anchorY=active?(active.y+active.h/2-3):player.y-53;
  cameraX=underground?0:Math.max(0,Math.min(W-w,Math.round(anchorX-w/2)));
  cameraY=underground?0:Math.max(0,Math.min(H-h,Math.round(anchorY-h/2)));
  if(underground) drawCrypt();
  else{
    const residents=state.zone==='court'?[monk,guard,host]:state.zone==='thornwatch'?[garrick,elira]:[];
    for(const o of residents) followPatrol(o,patrolTime);
    drawScene(active,w,h);
  }
  if(underground||sky[3]>.5||state.lightRemaining>0||projectiles.some(p=>p.kind==='fire')) nightShade(w,h,active);
  if(state.zone==='court'){
    g.save();g.translate(-cameraX,-cameraY);ambient(active);g.restore();
  }
  drawMagicAura();
  drawProjectiles();
  drawCombatEffects();
  controls=[];
  if(speech) dialogue(active);
  if(overlay==='pack') inventory();
  if(overlay==='chronicle') chronicle();
  if(overlay==='trade') tavernTrade();
  if(overlay==='spells') spellbook();
  if(notice&&notice.until>clock){
    const {x,y,w:width}=notice.anchor;
    const tx=overlay?Math.round((w-textWidth(notice.msg))/2):
      Math.max(6,Math.min(w-textWidth(notice.msg)-6,Math.round(x+width/2-cameraX-textWidth(notice.msg)/2)));
    const rise=(2400-(notice.until-clock))/170;
    lettering(notice.msg,tx,overlay?11:Math.max(7,Math.min(h-10,Math.round(y-cameraY-11-rise))),'#ffe48c');
  }
  if(mouse.shown) hand(mouse.x,mouse.y,controls.some(c=>hits(c,mouse.x,mouse.y))||
    (!overlay&&!!hitting(mouse.x+cameraX,mouse.y+cameraY)),player.combatMode&&!overlay&&!speech);
  const output=screen.getContext('2d');
  output.imageSmoothingEnabled=false;
  output.drawImage(buffer,0,0);
  requestAnimationFrame(frame);
}

function toast(msg,o) {
  const anchor=o===player?{x:o.x,y:o.y-22,w:0}:bounds(o);
  notice={msg,anchor,until:clock+2400};
}
function setOverlay(next){
  overlay=next;selected=-1;inventoryMessage='';speech=null;path=[];drag=null;
  pending=null;engagement=null;resetPending=false;
}
function togglePack(){setOverlay(overlay==='pack'?null:'pack');}
function toggleChronicle(){setOverlay(overlay==='chronicle'?null:'chronicle');}
function openTrade(o){trader=o;tradeMode='buy';tradePage=0;setOverlay('trade');}
function useItem(){
  const member=paperdollMember();
  const id=bag[selected], item=items[id];
  if(!item) return;
  if(item.slot){
    const previous=member.equip[item.slot];
    member.equip[item.slot]=id;
    if(previous) bag.splice(selected,1,previous);
    else bag.splice(selected,1);
    inventoryMessage=id+' equipped.';
  }else if(item.spell!==undefined){
    if(!learnSpell(item.spell)) return;
    bag.splice(selected,1);
  }else if(item.heal||item.mana){
    const heals=item.heal&&member.hp<member.maxHp;
    const restores=item.mana&&member===player&&player.mp<player.maxMp;
    if(!heals&&!restores){inventoryMessage='Nothing to restore.';return;}
    if(heals) member.hp=Math.min(member.maxHp,member.hp+item.heal);
    if(restores) player.mp=Math.min(player.maxMp,player.mp+item.mana);
    sound(item.mana?'potion':'bread');
    bag.splice(selected,1);
    inventoryMessage=itemName(id)+' used.';
  }else return;
  selected=-1;
}
function unequip(slot){
  const member=paperdollMember(), id=member.equip[slot];
  if(!id) return;
  bag.push(id);member.equip[slot]=null;
  selected=bag.length-1;inventoryMessage=id+' removed.';
}
function dropItem(){
  const item=bag[selected];
  if(!item) return;
  const active=x=>roomAt(state.zone,...x);
  const room=active([player.x,player.y]);
  const spots=[[8,9],[-8,9],[15,1],[-15,1],[0,7]];
  const [dx,dy]=spots.find(([dx,dy])=>{
    const x=player.x+dx,y=player.y+dy;
    return !blocked(x,y)&&active([x,y])===room;
  })||[0,0];
  addDrop(item,player.x+dx,player.y+dy);
  bag.splice(selected,1);
  selected=-1;inventoryMessage=itemName(item)+' dropped.';
}
function hits(c,x,y) {return x>=c.x&&x<c.x+c.w&&y>=c.y&&y<c.y+c.h;}
function pointer(e){
  const r=screen.getBoundingClientRect();
  mouse.x=Math.floor((e.clientX-r.left)*buffer.width/r.width);
  mouse.y=Math.floor((e.clientY-r.top)*buffer.height/r.height);
  mouse.shown=e.pointerType!=='touch';
}
function bounds(o){
  let shape=o.pick||propBounds[o.k]||[-14,-21,26,24];
  if(o.k==='item'){
    const w={Gold:7,Potion:5,Candle:4,Book:9,Bread:7}[o.item]??8;
    shape=[-w,-(o.z||0)-12,w*2+1,15];
  }
  if(o.k==='door') shape=o.open?inside(o.b,player.x,player.y)?[-13,-16,8,17]:[-18,-23,8,22]:[-13,-24,24,27];
  if(o.k==='folk') shape=[-11,-29,22,31];
  if(o.k==='tree') shape=[-24,-33,28,19];
  if(o.k==='wall') shape=o.pick;
  const [x,y,w,h]=shape;
  return {x:o.x+x,y:o.y+y,w,h};
}
function hitting(x,y){
  const candidates=visible.filter(o=>hits(bounds(o),x,y));
  const priority=o=>o.k==='enemy'?2:o.k==='item'||o.k==='trapdoor'||o.k==='lever'||o.k==='stairs'?1:0;
  const distance=o=>Math.hypot(x-o.x,y-o.y+(o.z||0)+4);
  return candidates.sort((a,b)=>priority(b)-priority(a)||(b.depth??b.y)-(a.depth??a.y)||
    (a.k==='item'&&b.k==='item'?distance(a)-distance(b):0))[0];
}

screen.addEventListener('pointerdown',e=>{
  unlockAudio();
  pointer(e);
  ignoreClick=false;
  const slot=controls.find(c=>c.itemIndex!==undefined&&hits(c,mouse.x,mouse.y));
  if(overlay!=='pack'||!slot||e.button!==0) return;
  slot.run();
  screen.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,index:slot.itemIndex,x:mouse.x,y:mouse.y,moved:false};
});
screen.addEventListener('pointermove',e=>{
  pointer(e);
  if(drag?.id===e.pointerId&&Math.hypot(mouse.x-drag.x,mouse.y-drag.y)>4) drag.moved=true;
});
screen.addEventListener('pointercancel',()=>{drag=null;});
screen.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId) return;
  pointer(e);
  const {index,moved}=drag;
  drag=null;
  if(!moved) return;
  ignoreClick=true;
  const target=controls.find(c=>hits(c,mouse.x,mouse.y));
  if(target?.itemIndex!==undefined&&target.itemIndex!==index){
    const [item]=bag.splice(index,1);
    bag.splice(target.itemIndex,0,item);
    selected=target.itemIndex;
  }else if(target?.drop||(!target&&hits({x:0,y:0,w:buffer.width,h:buffer.height},mouse.x,mouse.y))){
    dropItem();
  }else if(target?.use) useItem();
});
screen.addEventListener('pointerleave',()=>{mouse.shown=false;});
function takeLoot(o){
  if(state.flags.collected[o.id]) return;
  const index=drops.indexOf(o);
  if(index>=0){
    drops.splice(index,1);
    state.flags.dropped=state.flags.dropped.filter(drop=>drop.id!==o.id);
  }
  state.flags.collected[o.id]=true;
  if(o.gold){
    player.gold+=o.gold;
    sound('coin');
    toast(o.gold+' gold taken.',o);
    return;
  }
  receiveItem(o.item,o.amount);
  sound('item');
  toast(items[o.item].ammo?(o.amount??items[o.item].ammo)+' arrows taken.':itemName(o.item)+' taken.',o);
}
function openReliquary(magic=false){
  reliquary.open=true;
  if(magic) state.flags.open['reliquary-spell']=true;
  bag.push('Crypt Key','Parchment');
  state.quests.lost_key='complete';
  if(state.quests.chapel_crypt!=='complete') state.quests.chapel_crypt='active';
  sound('unlock');
  toast('Crypt Key and parchment taken.',reliquary);
}
function interact(o){
  if(o.destination){useRoad(o);return;}
  if(o.k==='door'){
    if(o.open&&Math.abs(player.x-o.x)<=8&&Math.abs(player.y-o.y)<6) return;
    o.open=!o.open;path=[];
    sound(o.open?'doorOpen':'doorClose');
    toast(o.b.name+(o.open?' opens.':' closes.'),o);
  }else if(o.k==='folk'){
    path=[];notice=null;
    state.flags.dialogue[o.role+'Met']=true;
    if(o.role==='ranger'){state.flags.dialogue.seraMet=true;updateRoadQuest();}
    if(o===guard&&state.quests.chapel_crypt==='hidden') state.quests.chapel_crypt='active';
    speech={o,msg:o===guard&&state.quests.silver_thorn==='complete'
      ?'The Thorn is home! Ask me about the east road.':schedule(o)[2]};
  }else if(o.k==='item'&&!o.fixture) takeLoot(o);
  else if(o===reliquary){
    if(o.open){toast('The chapel reliquary lies open.',o);return;}
    if(!bag.includes('Brass Key')) {toast('Locked. A brass key might fit.',o);return;}
    openReliquary();
  }else if(o===trapdoor){
    if(!state.flags.open.trapdoor&&!bag.includes('Crypt Key')){
      toast('Locked with an iron seal. Check the reliquary.',o);return;
    }
    if(!state.flags.open.trapdoor) sound('unlock');
    state.flags.open.trapdoor=true;
    state.quests.chapel_crypt='complete';
    if(state.quests.silver_thorn==='hidden') state.quests.silver_thorn='active';
    changeZone('crypt',...cryptEntry);
    toast('Rose Chapel Crypt',player);
  }else if(o.k==='stairs'){
    changeZone('court',trapdoor.x-6,trapdoor.y+9);
    toast('Rose Chapel',player);
  }else if(o.k==='lever'){
    if(!state.flags.open.portcullis) sound('lever');
    state.flags.open.portcullis=true;
    toast('The iron portcullis rises.',o);
  }else if(o.k==='gate') toast(state.flags.open.portcullis?'The portcullis is raised.':'The portcullis is barred.',o);
  else if(o.k==='chest'&&state.zone==='crypt'){
    if(o.open){toast('The chest is empty.',o);return;}
    if(o.id==='thorn-chest'&&!state.flags.defeated['bone-warden']){
      toast('The Bone Warden guards the Thorn.',o);return;
    }
    o.open=true;
    sound('unlock');
    if(o.id==='thorn-chest'){
      bag.push('Silver Thorn','Plate Mail');
      toast('Silver Thorn and Plate Mail taken.',o);
    }else{
      bag.push('Kite Shield');player.gold+=9;
      toast('Kite Shield and 9 gold taken.',o);
    }
  }else if(o===ordersChest){
    if(o.open){toast('The chest is empty.',o);return;}
    if(!state.flags.defeated['bandit-captain']){toast('The Captain guards the Sealed Orders.',o);return;}
    o.open=true;receiveItem('Sealed Orders');sound('unlock');
    state.quests.watchtower='complete';
    state.quests.conspiracy='active';
    toast('Sealed Orders taken.',o);
  }else if(o.k==='chest'){
    o.open=!o.open;
    sound(o.open?'doorOpen':'doorClose');
    toast(propNames.chest,o);
  }else if(o===bed){
    state.time=6;
    player.hp=player.maxHp;player.mp=player.maxMp;manaRest=0;player.combatMode=false;
    if(state.companion) state.companion.hp=state.companion.maxHp;
    toast('You rest until dawn. Health and mana restored.',o);
  }else if(o.light&&o.k!=='altar'){
    o.lit=!o.lit;
    sound('flame');
    const name=o.fixture?'The candle':o.k==='hearth'?'The hearth':state.zone==='crypt'?'The sconce':'The brazier';
    toast(name+(o.lit?' is lit.':' goes dark.'),o);
  }else toast((o.k==='cauldron'&&!o.source.lit?'a kettle of cooling broth':propNames[o.k])||
    (o.k==='shrine'?'Runes of the Order of the Thorn.':o.k==='rack'?'A rack of weapons.':o.k==='web'?'An old cobweb.':o.k==='sarcophagus'?'A stone sarcophagus.':'The bones of a pilgrim.'),o);
}
screen.addEventListener('click',e=>{
  pointer(e);
  if(ignoreClick){ignoreClick=false;return;}
  const {x,y}=mouse;
  const control=controls.find(c=>hits(c,x,y));
  if(control){control.run();return;}
  if(overlay) return;
  const wx=x+cameraX,wy=y+cameraY;
  const avatar=Math.abs(wx-player.x+2)<14&&wy>=player.y-29&&wy<=player.y+4;
  if(avatar&&e.detail===2){togglePack();return;}
  const o=hitting(wx,wy);
  if(o?.k==='enemy'){
    engage(o);
    if(items[player.equip.weapon]?.ranged){engagement=null;strike(o);}
    return;
  }
  if(avatar&&!o) return;
  if(o?.k!=='folk') speech=null;
  pending=null;engagement=null;path=[];
  if(o) {
    if((o.destination||o===trapdoor||o===ordersChest||
      (state.zone==='crypt'||state.zone==='briarwood')&&['item','lever','stairs','chest','torch'].includes(o.k))&&
      Math.hypot(o.x-player.x,o.y-player.y)>=15){
      pending={x:o.x,y:o.y,run:()=>interact(o)};
      route(o.x,o.y);
    }else if(o.k==='altar'&&wy<=o.y-16&&Math.abs(wx-o.x+7)>=8){
      o.lit=!o.lit;sound('flame');toast(o.lit?'The candelabra is lit.':'The candelabra goes dark.',o);
    }else interact(o);
  }else route(wx,wy);
});
addEventListener('keydown',e=>{
  const key=e.key.toLowerCase();
  if(key.startsWith('arrow')||[' ','f5','f9'].includes(key)) e.preventDefault();
  if(e.repeat) return;
  unlockAudio();
  keys.add(key);
  if(key==='b') togglePack();
  if(key==='j') toggleChronicle();
  if(key==='m') toggleSpellbook();
  if(/^[1-6]$/.test(key)&&!overlay) castSpell(Number(key)-1);
  if(key==='c') toggleCombat();
  if(key===' '&&player.combatMode&&!overlay){path=[];pending=null;strike(engagement);}
  if(key==='l'&&!overlay&&!speech) cycleDay();
  if(key==='u') toggleSound();
  if(key==='f5') saveGame();
  if(key==='f9') loadGame();
  if(key==='escape'){
    if(overlay) setOverlay(null);
    else {speech=null; pending=null; engagement=null;path=[];}
  }
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
addEventListener('blur',()=>keys.clear());
resetCombat();
requestAnimationFrame(frame);
