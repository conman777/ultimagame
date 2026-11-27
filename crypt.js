// Cutaway masonry uses the same ground plane and northwest height projection as the court.
const cryptRooms = [
  [40,152,112,224], [112,96,264,224], [264,168,280,200],
  [280,136,376,224], [216,80,248,96], [192,40,376,80]
];
const cryptEntry = [66,196];
const inCrypt = (x,y) => cryptRooms.some(([a,b,c,d])=>x>=a&&x<c&&y>=b&&y<d);
const cryptObjects = [
  {k:'stairs',id:'stairs',x:65,y:213,pick:[-13,-24,31,24]},
  {k:'torch',id:'entry-sconce',x:68,y:156,light:49,lit:true},
  {k:'torch',id:'hall-sconce',x:174,y:106,light:56,lit:false},
  {k:'torch',id:'gate-sconce',x:261,y:107,light:48,lit:true},
  {k:'torch',id:'east-sconce',x:327,y:141,light:53,lit:true},
  {k:'torch',id:'vault-sconce',x:355,y:50,light:53,lit:true},
  {k:'torch',id:'apse-sconce',x:218,y:47,light:42,lit:true},
  {k:'lever',id:'portcullis',x:355,y:153,pick:[-13,-23,22,25]},
  {k:'gate',id:'gate-bars',x:232,y:87,pick:[-19,-20,39,22]},
  {k:'chest',id:'kite-chest',x:347,y:195,rx:8,ry:8},
  {k:'chest',id:'thorn-chest',x:354,y:69,rx:8,ry:7,relicChest:true},
  ...[[151,151],[244,151],[151,212],[244,212]].map(([x,y])=>
    ({k:'pillar',x,y,rx:5,ry:7,height:19})),
  ...[[186,148],[221,176],[135,186],[302,208]].map(([x,y])=>
    ({k:'sarcophagus',x,y,rx:9,ry:10,pick:[-20,-21,23,23]})),
  ...[[51,159],[141,106],[258,214],[370,143],[198,47]].map(([x,y])=>
    ({k:'web',x,y,pick:[-18,-22,18,16]})),
  ...[[76,217],[164,179],[233,136],[303,155],[333,73],[366,211]].map(([x,y])=>
    ({k:'skulls',x,y,pick:[-7,-9,15,12]}))
];

const cryptFloor = art(400,250,()=>{
  box(0,0,400,250,'#131219');
  for(let y=36;y<228;y++) for(let x=36;x<380;x++){
    if(!inCrypt(x,y)) continue;
    const row=Math.floor(y/8), u=x+(row%2)*5, tile=hash(Math.floor(u/11),row,92);
    const grain=hash(x,y,73), joint=y%8===0||u%11===0;
    const v=joint?38+tile%9:65+tile%20+grain%13+(y%8===1?10:0);
    box(x,y,1,1,`rgb(${v+5},${v+3},${v})`);
    if(tile%8===0&&grain%7===0&&!joint) box(x,y,1,1,'#535440');
  }
  // Inset burial tiles and the worn processional path to the vault.
  for(let y=101;y<211;y+=12){
    box(198,y,9,6,'#403c3e');box(199,y+1,7,4,'#655953');
    box(202,y+1,1,4,'#827160'); box(200,y+2,5,1,'#827160');
  }
  for(let x=259;x<339;x+=14) {
    line(x,56,x+6,62,'#938375');line(x+6,62,x+12,56,'#938375');
    line(x,66,x+6,72,'#4b4345');line(x+6,72,x+12,66,'#4b4345');
  }
  // Trace only exposed edges so shared passages remain open.
  for(let y=40;y<=224;y+=8) for(let x=40;x<=376;x+=8){
    if(inCrypt(x,y)&&!inCrypt(x,y-1)){
      let end=x+8;
      while(inCrypt(end,y)&&!inCrypt(end,y-1)) end+=8;
      wall(x,y-5,end-x,18,false,5); x=end-8;
    }
  }
  for(let x=40;x<=376;x+=8) for(let y=40;y<=224;y+=8){
    if(inCrypt(x,y)&&!inCrypt(x-1,y)){
      let end=y+8;
      while(inCrypt(x,end)&&!inCrypt(x-1,end)) end+=8;
      wall(x-5,y,end-y,17,true,5); y=end-8;
    }
  }
});
const cryptRim = art(400,250,()=>{
  for(let y=40;y<=224;y+=8) for(let x=40;x<=376;x+=8){
    if(!inCrypt(x,y)&&inCrypt(x,y-1)){
      let end=x+8;
      while(!inCrypt(end,y)&&inCrypt(end,y-1)) end+=8;
      wall(x,y+1,end-x,5,false,6); x=end-8;
    }
  }
  for(let x=40;x<=376;x+=8) for(let y=40;y<=224;y+=8){
    if(!inCrypt(x,y)&&inCrypt(x-1,y)){
      let end=y+8;
      while(!inCrypt(x,end)&&inCrypt(x-1,end)) end+=8;
      wall(x+1,y,end-y,6,true,5); y=end-8;
    }
  }
});

function cryptBlocked(x,y) {
  return !inCrypt(x,y) || !inCrypt(x-2,y) || !inCrypt(x+2,y) ||
    !inCrypt(x,y-2) || !inCrypt(x,y+2) ||
    (!state.flags.open.portcullis&&y>=84&&y<=91&&x>=216&&x<248) ||
    cryptObjects.some(o=>o.rx&&Math.abs(x-o.x)<o.rx&&y>o.y-o.ry&&y<o.y+2);
}
function cryptProp(o,t) {
  const x=Math.round(o.x), y=Math.round(o.y);
  const P=(points,color)=>poly(points.map(([a,b])=>[x+a,y+b]),color,ink);
  const L=(a,b,c,d,color)=>line(x+a,y+b,x+c,y+d,color);
  if(o.k==='stairs'||o.k==='trapdoor'){
    if(o.k==='stairs'||state.flags.open.trapdoor){
      P([[-13,-22],[1,-22],[15,-8],[15,-1],[-13,-1]],'#221e21');
      for(let i=0;i<5;i++){
        const [a,b]=o.k==='stairs'?[i*2-12,i*4-21]:[i*2-12,i*3-17];
        P([[a,b],[a+16,b],[a+18,b+3],[a,b+3]],['#716e69','#666463','#585653','#484648','#3e3b40'][i]);
        L(a+1,b+1,a+16,b+1,'#948b7a');
      }
    }else {
      P([[-14,-14],[3,-14],[14,-5],[14,-1],[-9,-1],[-14,-6]],'#674326');
      for(let b=-12;b<-2;b+=3) L(-11,b,b+15,b,'#aa7842');
      L(-12,-13,1,-13,'#bc9464');L(-8,-2,12,-2,'#917454');
      L(-11,-13,-6,-2,'#a9a093');L(1,-13,8,-2,'#a9a093');
      box(x-2,y-8,4,3,ink);box(x-1,y-7,2,1,'#eac675');
    }
  }else if(o.k==='gate'){
    const raised=state.flags.open.portcullis, bottom=raised?-16:0;
    for(const a of [-19,15]){
      wall(x+a+8,y-2,5,17,true,5);
      L(a,-21,a,-1,'#7b7066');
    }
    for(let a=-14;a<=14;a+=4){
      P([[a-4,-23],[a-2,-23],[a+1,bottom-3],[a,bottom],[a-1,bottom-2]],'#6c7378');
      L(a-2,-21,a,bottom-3,'#a5a29a');
    }
    for(const b of [-21,bottom-5]) P([[-17,b],[16,b],[17,b+2],[-17,b+2]],'#64686a');
    for(let a=-13;a<=13;a+=8) box(x+a,y+bottom-4,1,1,'#c9ad77');
  }else if(o.k==='lever'){
    P([[-11,-19],[1,-19],[7,-12],[7,-6],[-11,-6]],'#4b4d50');
    L(-10,-18,0,-18,'#948b80'); box(x-7,y-13,6,5,ink);
    const a=state.flags.open.portcullis?5:-12,b=state.flags.open.portcullis?-10:-22;
    L(-4,-11,a,b,ink);L(-3,-11,a+1,b,'#a6a6a1');
    oval(x+a,y+b,3,2,ink);box(x+a-1,y+b-1,3,2,'#b95437');
  }else if(o.k==='sarcophagus'){
    wall(x-8,y-17,17,7,true,15);
    P([[-18,-24],[-8,-24],[-3,-20],[-3,-11],[-7,-7],[-15,-7],[-19,-13]],'#77746d');
    L(-17,-22,-9,-22,'#aca18f'); L(-17,-21,-17,-13,'#9f958a');
    L(-12,-21,-10,-11,'#48474b'); L(-15,-17,-7,-17,'#48474b');
    L(-11,-21,-9,-11,'#9e907a'); L(-14,-18,-7,-18,'#9e907a');
    L(-5,-18,1,-12,'#5c5855');
  }else if(o.k==='web'){
    for(const a of [-18,-14,-9,-4,0]) L(-18,-22,a,-7,'#77737a');
    for(const b of [-18,-14,-10]) L(-18,b,-5,b+2,'#92878b');
    box(x-13,y-14,2,2,ink);
  }else if(o.k==='skulls'){
    P([[-5,-6],[-3,-8],[1,-8],[4,-6],[4,-3],[1,-1],[-2,-1],[-2,-3],[-5,-3]],'#a89a7c');
    box(x-3,y-5,2,2,ink);box(x+1,y-5,2,2,ink);box(x-1,y-2,1,1,ink);
    L(3,-1,7,1,'#aea18d');L(4,1,7,-2,'#8d806f');
  }else prop(o,t);
}
