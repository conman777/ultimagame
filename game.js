const player={x:508,y:383,dir:2,walk:0,hp:24,maxHp:30};
const objects=[];
const keys=new Set();
const mouse={x:0,y:0,shown:false};
const bag=['Gold'];
let cameraX=0,cameraY=0,night=false,pack=false,selected=-1,inventoryMessage='';
let path=[],speech=null,notice=null,visible=[],clock=0,last=0;

function add(k,x,y,extra={}) {
  const object={k,x,y,...extra};
  objects.push(object);
  return object;
}
function furniture(b,k,x,y,extra={}) {
  return add(k,b.x+x,b.y+y,{b,...extra});
}
function loot(item,x,y,b=null,z=0,itemDepth=y) {
  return add('item',x,y,{item,b,z,depth:itemDepth});
}
function tabletop(item,table,dx,dy) {
  return loot(item,table.x-9+dx,table.y+dy,table.b,9,table.y+.2);
}

const [chapel,inn]=houses;
for(const b of houses) objects.push(b.door);
const altar=furniture(chapel,'altar',66,35,{rx:14,ry:10});
tabletop('Book',altar,4,-6);
tabletop('Candle',altar,13,-3);
tabletop('Potion',altar,-5,-2);
for(const y of [50,65,79]) for(const x of [29,102]) furniture(chapel,'pew',x,y,{rx:9,ry:5});
furniture(chapel,'hearth',121,22,{rx:11,ry:9,light:57});
furniture(chapel,'shelf',24,26,{rx:11,ry:6});
furniture(chapel,'shelf',49,18,{rx:10,ry:6});
furniture(chapel,'chest',114,83,{rx:7,ry:4});
furniture(chapel,'pillar',21,37,{rx:4,ry:4});
furniture(chapel,'pillar',113,37,{rx:4,ry:4});
furniture(chapel,'torch',14,69,{rx:2,ry:2,light:39});
furniture(chapel,'torch',121,67,{rx:2,ry:2,light:36});

const dinner=furniture(inn,'table',45,52,{rx:14,ry:10});
tabletop('Bread',dinner,2,-4);
tabletop('Candle',dinner,11,-3);
const study=furniture(inn,'table',91,68,{rx:14,ry:10});
tabletop('Book',study,3,-5);
tabletop('Potion',study,11,-4);
furniture(inn,'hearth',109,24,{rx:13,ry:9,light:63});
furniture(inn,'shelf',62,27,{rx:9,ry:7});
furniture(inn,'chest',26,82,{rx:6,ry:4});
furniture(inn,'pillar',18,38,{rx:4,ry:4,height:13});
furniture(inn,'pillar',107,42,{rx:4,ry:4,height:13});
for(const [x,y] of [[22,52],[43,66],[83,57],[109,70]]) furniture(inn,'chair',x,y,{rx:4,ry:4});
furniture(inn,'barrel',105,84,{rx:5,ry:4});
furniture(inn,'torch',12,69,{light:39});

add('well',501,353,{rx:22,ry:9});
loot('Gold',509,359,null,5,353.4);
loot('Key',487,351,null,6,353.4);
add('crate',574,385,{rx:6,ry:4});
loot('Bread',565,383,null,6,385.1);
add('barrel',582,386,{rx:5,ry:4});
add('barrel',655,389,{rx:5,ry:4});
add('barrel',667,389,{rx:5,ry:4});
add('crate',650,395,{rx:6,ry:4});
add('torch',400,346,{rx:2,ry:2,light:48});
add('torch',447,343,{rx:2,ry:2,light:42});
add('torch',542,383,{rx:2,ry:2,light:49});
add('torch',628,387,{rx:2,ry:2,light:47});
add('torch',338,353,{rx:2,ry:2,light:60});
add('torch',370,390,{rx:2,ry:2,light:42});
add('torch',609,414,{rx:2,ry:2,light:39});

function gardenWall(x,y,len,vertical,height) {
  const sprite=art((vertical?7:len)+28,(vertical?len:7)+27,()=>wall(25,23,len,height,vertical,6));
  add('wall',x,y,{sprite,depth:y+(vertical?len:6),solid:[x,y,x+(vertical?6:len),y+(vertical?len:6)]});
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

const treesInTown=[
  [324,314,0],[351,294,1],[374,250,3],[511,287,0],[539,282,1],[567,243,2],
  [694,289,3],[721,321,0],[712,362,1],[687,404,2],[695,445,0],[657,438,3],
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
for(const [i,[x,y]] of [[304,344],[313,350],[322,360],[353,334],[381,342],[472,328],[477,408],
  [395,427],[416,434],[447,435],[535,419],[561,409],[665,409],[688,385],[702,431],
  [708,334],[693,312],[652,284],[536,297],[520,321],[384,378],[306,417]].entries()){
  add('shrub',x,y,{variant:i+8});
}
const monk=add('folk',350,357,{role:'monk',name:'Brother Oren',
  greeting:'Well met, pilgrim. The west cloister keeps its vigil long past the setting of the sun.',
  topics:{name:'Oren, of the order of the thorn.',job:'I tend the west lamps and keep the book of hours.',abbey:'The Rose Chapel is open to all. Mind the candles by the altar.'},
  patrol:[[348,357],[365,362],[363,377],[348,368]],pace:8});
add('folk',532,365,{role:'guard',name:'Warden Vale',
  greeting:'Good eve, traveler. Keep to the torchlight when the court grows dark.',
  topics:{name:'They call me Vale.',job:'I watch the court and guard the east gate.',abbey:'The brother can tell you about the chapel. I mind the gates.'},
  patrol:[[532,365],[539,379],[531,397],[524,380]],pace:11});
add('folk',595,394,{role:'host',name:'Mara the Host',
  greeting:'Our hearth is warm and the bread is fresh. Come in, if the road has worn you thin.',
  topics:{name:'Mara. My family has kept this inn for three generations.',job:'I bake bread and keep a bed for the road-weary.',abbey:'Take the stone walk to the west. The brother will see you in.'},
  patrol:[[595,395],[586,399],[592,413],[605,406]],pace:7});
monk.dir=2;

const solids=objects.filter(o=>o.rx||o.solid);
function blocked(x,y) {
  if(x<8||y<8||x>W-8||y>H-8) return true;
  for(const b of houses){
    const u=x-b.x,v=y-b.y;
    if(u<0||u>b.w||v<0||v>b.h+1) continue;
    if(u<6||u>b.w-6||v<6) return true;
    if(v>b.h-5&&(Math.abs(x-b.door.x)>7||!b.door.open)) return true;
  }
  return solids.some(o=>o.solid
    ? x>=o.solid[0]&&y>=o.solid[1]&&x<=o.solid[2]&&y<=o.solid[3]
    : Math.abs(x-o.x)<o.rx&&y>o.y-o.ry&&y<o.y+2);
}
function route(x,y) {
  const unit=4, cols=Math.ceil(W/unit), rows=Math.ceil(H/unit);
  const start=Math.round(player.x/unit)+cols*Math.round(player.y/unit);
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
  path=[];
  for(let n=best;n!==start;n=prev[n]) path.push([(n%cols)*unit,Math.floor(n/cols)*unit]);
  path.reverse();
}
function setDirection(o,dx,dy) {
  o.dir=Math.abs(dx)>Math.abs(dy)?(dx>0?2:3):(dy<0?1:0);
}
function walk(dt) {
  if(pack) {player.walk=0;return;}
  let dx=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
  let dy=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));
  let step=dt*60;
  if(dx||dy) path=[];
  else if(path.length){
    while(path.length&&Math.hypot(path[0][0]-player.x,path[0][1]-player.y)<.4) path.shift();
    if(path.length){dx=path[0][0]-player.x;dy=path[0][1]-player.y;step=Math.min(Math.hypot(dx,dy),step);}
  }
  const distance=Math.hypot(dx,dy);
  player.walk=0;
  if(!distance) return;
  const x=player.x+dx/distance*step,y=player.y+dy/distance*step;
  if(!blocked(x,player.y)) player.x=x;
  if(!blocked(player.x,y)) player.y=y;
  setDirection(player,dx,dy);
  player.walk=Math.floor(clock/110)%4;
}
function followPatrol(o,t) {
  if(speech?.o===o){o.walk=0;return;}
  const points=o.patrol, period=3100, shift=o.role==='monk'?0:1400;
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
let shadeImage,lightMap;
function nightShade(w,h,active) {
  if(shadeLayer.width!==w||shadeLayer.height!==h||!shadeImage){
    shadeLayer.width=w; shadeLayer.height=h;
    shadeImage=shadeContext.createImageData(w,h);
    lightMap=new Float32Array(w*h);
    for(let i=0;i<shadeImage.data.length;i+=4){
      shadeImage.data[i]=16;shadeImage.data[i+1]=15;shadeImage.data[i+2]=20;
    }
  }
  lightMap.fill(0);
  const lamps=visible.filter(o=>o.light).map(o=>[o.x-(o.k==='torch'?5:3),o.y-(o.k==='torch'?15:5),o.light,.99]);
  for(const b of houses) {
    if(Math.abs(b.x-cameraX)>w+80) continue;
    for(const i of [24,b.w-19]) lamps.push([b.x+i-8,b.y+b.h-2,24,.73]);
  }
  lamps.push([player.x-4,player.y-8,active?54:48,.98]);
  for(const [wx,wy,r,strength] of lamps){
    const x=Math.round(wx-cameraX),y=Math.round(wy-cameraY),yr=r*.84;
    for(let j=Math.max(0,Math.ceil(y-yr));j<=Math.min(h-1,Math.floor(y+yr));j++){
      const dy=((j-y)/yr)**2;
      for(let i=Math.max(0,x-r);i<=Math.min(w-1,x+r);i++){
        const d=dy+((i-x)/r)**2;
        if(d>=1) continue;
        const v=strength*Math.min(1,(1-d)/.61), idx=j*w+i;
        if(v>lightMap[idx]) lightMap[idx]=v;
      }
    }
  }
  const data=shadeImage.data;
  for(let y=0;y<h;y++) for(let x=0;x<w;x++){
    const i=y*w+x,v=lightMap[i];
    const d=(bayer[((y+cameraY)&3)*4+((x+cameraX)&3)]+.5)/16;
    data[i*4+3]=v===0?226:v>d?Math.round(49*(1-v)):232;
  }
  shadeContext.putImageData(shadeImage,0,0);
  g.drawImage(shadeLayer,0,0);
}

function drawScene(active,w,h) {
  g.save();
  g.translate(-cameraX,-cameraY);
  g.drawImage(terrain,0,0);
  if(active){
    g.drawImage(active.rugs,active.x,active.y);
    g.drawImage(active.back,active.x-23,active.y-23);
  }
  visible=objects.filter(o=>(!o.b||o.b===active||o.k==='door')&&
    o.x>=cameraX-100&&o.x<=cameraX+w+70&&o.y>=cameraY-20&&o.y<=cameraY+h+77);
  const layers=[...visible,{...player,k:'hero'}];
  for(const b of houses){
    if(b.x>cameraX+w+90||b.x+b.w<cameraX-40) continue;
    layers.push({b,k:b===active?'front':'roof',y:b.y+b.h,depth:b.y+b.h-.1});
  }
  layers.sort((a,b)=>(a.depth??a.y)-(b.depth??b.y));
  for(const o of layers){
    if(o.k==='roof') g.drawImage(o.b.facade,o.b.x-84,o.b.y-76);
    else if(o.k==='front') g.drawImage(o.b.front,o.b.x-8,o.b.y-5);
    else if(o.k==='door') door(o,o.b===active);
    else prop(o,clock);
  }
  g.restore();
}

function frame(now){
  const dt=Math.min(35,now-last)/1000;
  last=now;clock=now;
  walk(dt);
  for(const o of objects) if(o.k==='folk') followPatrol(o,now);
  const ratio=innerWidth/innerHeight;
  const w=Math.max(400,Math.min(W,Math.round(250*ratio)));
  const h=Math.max(250,Math.min(H,Math.round(400/ratio)));
  if(buffer.width!==w||buffer.height!==h){
    buffer.width=screen.width=w;buffer.height=screen.height=h;
  }
  g.imageSmoothingEnabled=false;
  const active=houses.find(b=>inside(b,player.x,player.y));
  const anchorX=active?(active.x+active.w/2+(pack?91:12)):player.x-11;
  const anchorY=active?(active.y+active.h/2-3):player.y-53;
  cameraX=Math.max(0,Math.min(W-w,Math.round(anchorX-w/2)));
  cameraY=Math.max(0,Math.min(H-h,Math.round(anchorY-h/2)));
  drawScene(active,w,h);
  if(night) nightShade(w,h,active);
  controls=[];
  if(speech) dialogue();
  if(pack) inventory();
  if(notice&&notice.until>clock&&!pack&&!speech){
    const x=Math.max(6,Math.min(w-textWidth(notice.msg)-6,Math.round(player.x-cameraX-textWidth(notice.msg)/2)));
    lettering(notice.msg,x,Math.max(7,player.y-cameraY-37));
  }
  if(mouse.shown) hand(mouse.x,mouse.y,controls.some(c=>hits(c,mouse.x,mouse.y)));
  const output=screen.getContext('2d');
  output.imageSmoothingEnabled=false;
  output.drawImage(buffer,0,0);
  requestAnimationFrame(frame);
}

function toast(msg) {notice={msg,until:clock+2200};}
function togglePack(){
  pack=!pack;selected=-1;inventoryMessage='';speech=null;path=[];
}
function useItem(){
  const item=bag[selected];
  if(!item) return;
  if(item==='Bread'||item==='Potion'){
    player.hp=Math.min(player.maxHp,player.hp+(item==='Potion'?10:3));
    bag.splice(selected,1);
    inventoryMessage=item==='Bread'?'You eat the bread.':'You drink the potion.';
    selected=-1;
  }else inventoryMessage=itemInfo[item];
}
function dropItem(){
  const item=bag[selected];
  if(!item) return;
  const active=houses.find(b=>inside(b,player.x,player.y))||null;
  const spots=[[8,9],[-8,9],[15,1],[-15,1],[0,7]];
  const [dx,dy]=spots.find(([dx,dy])=>{
    const x=player.x+dx,y=player.y+dy;
    return !blocked(x,y)&&(houses.find(b=>inside(b,x,y))||null)===active;
  })||[8,5];
  loot(item,player.x+dx,player.y+dy,active);
  bag.splice(selected,1);
  selected=-1;inventoryMessage=item+' dropped.';
}
function hits(c,x,y) {return x>=c.x&&x<c.x+c.w&&y>=c.y&&y<c.y+c.h;}
function pointer(e){
  const r=screen.getBoundingClientRect();
  mouse.x=Math.floor((e.clientX-r.left)*buffer.width/r.width);
  mouse.y=Math.floor((e.clientY-r.top)*buffer.height/r.height);
  mouse.shown=e.pointerType!=='touch';
}
function hitting(x,y){
  const candidates=visible.filter(o=>{
    if(o.k==='item') return Math.abs(x-o.x)<9&&y>=o.y-(o.z||0)-11&&y<=o.y-(o.z||0)+3;
    if(o.k==='door') return Math.abs(x-o.x+1)<12&&y>=o.y-24&&y<=o.y+2;
    if(o.k==='folk') return Math.abs(x-o.x)<13&&y>=o.y-29&&y<=o.y+3;
    return false;
  });
  return candidates.sort((a,b)=>((b.depth??b.y)-(a.depth??a.y)))[0];
}

screen.addEventListener('pointermove',pointer);
screen.addEventListener('pointerleave',()=>{mouse.shown=false;});
screen.addEventListener('click',e=>{
  pointer(e);
  const {x,y}=mouse;
  const control=controls.find(c=>hits(c,x,y));
  if(control){control.run();return;}
  if(pack) return;
  const wx=x+cameraX,wy=y+cameraY;
  const avatar=Math.abs(wx-player.x+2)<14&&wy>=player.y-29&&wy<=player.y+4;
  if(avatar&&e.detail===2){togglePack();return;}
  const o=hitting(wx,wy);
  if(avatar&&o?.k!=='item') return;
  if(o){
    if(o.k==='door'){
      if(o.open&&Math.abs(player.x-o.x)<=8&&Math.abs(player.y-o.y)<6) return;
      o.open=!o.open;path=[];
    }
    else if(o.k==='item'){
      const index=objects.indexOf(o);
      if(index===-1) return;
      bag.push(o.item);
      objects.splice(index,1);
      toast(o.item+' taken.');
    }else {
      path=[];
      speech={o,msg:o.greeting};
    }
  }else{
    speech=null;
    route(wx,wy);
  }
});
addEventListener('keydown',e=>{
  const key=e.key.toLowerCase();
  if(key.startsWith('arrow')) e.preventDefault();
  keys.add(key);
  if(e.repeat) return;
  if(key==='b') togglePack();
  if(key==='l') night=!night;
  if(key==='escape'){
    if(pack) togglePack();
    else speech=null;
  }
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
addEventListener('blur',()=>keys.clear());
requestAnimationFrame(frame);
