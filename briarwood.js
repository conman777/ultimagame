// Shared surface construction uses the same ground plane and masonry as Pilgrim's Court.
function surfaceTerrain(roadAt,waterAt=()=>Infinity){
  return art(W,H,()=>{
    const img=g.createImageData(W,H);
    for(let y=0;y<H;y++) for(let x=0;x<W;x++){
      const n=hash(x,y), grain=n%20, water=waterAt(x,y);
      const moss=Math.sin(x/24+Math.cos(y/19)*1.4)*6+Math.sin((x+y)/14)*5;
      const edge=roadAt(x,y)+Math.sin(x*.26+y*.29)*3+n%5-2;
      const source=water<-2 ? [24+grain*.45,69+grain+Math.sin(y*.8+x*.2)*8,80+grain] :
        water<0 ? [24,40,35] : water<4 ? [98+grain,94+grain,66+grain] :
        edge<-5 ? cobble(x,y,grain) : edge<4 ? [101+grain,77+grain,48+grain] :
        [53+moss+grain,70+moss+grain,36+moss+grain*.6];
      const i=(y*W+x)*4;
      img.data[i]=source[0];img.data[i+1]=source[1];img.data[i+2]=source[2];img.data[i+3]=255;
    }
    g.putImageData(img,0,0);
    const r=rng(1614);
    const leaves=['#ae7438','#cf9947','#994e28','#7e833d','#384c28','#8b9749'];
    for(let i=0;i<6900;i++){
      const x=Math.floor(r()*W), y=Math.floor(r()*H);
      if(roadAt(x,y)<5||waterAt(x,y)<4) continue;
      line(x,y,x+i%4-1,y-1,leaves[i%6]);
      if(i%7===0) box(x+2,y-2,1,1,'#d3b976');
    }
  });
}
function surfaceBuilding(name,x,y,w,h,{
  tower=false,chapel=false,sign,icon
}){
  const b={name,x,y,w,h,chapel};
  const mid=Math.floor(w/2);
  b.door={k:'door',x:x+mid,y:y+h,b};
  b.rugs=art(w,h,()=>{
    box(0,0,w,h,'#514539');
    for(let j=0;j<h;j+=6) for(let i=j%4?-8:0;i<w;i+=16){
      const v=88+hash(i,j)%33, xx=Math.max(0,i);
      box(xx,j,Math.min(i+15,w)-xx,Math.min(5,h-j),tower?
        `rgb(${v},${v-5},${v-13})`:`rgb(${v+24},${v-3},${v-25})`);
      line(xx,j,Math.min(w-1,i+14),j,tower?'#94836b':'#9f794e');
    }
    carpet(mid-12,17,25,h-25,tower||!chapel);
  });
  b.back=art(w+30,h+27,()=>{
    wall(23,23,h,19,true,8);
    wall(23,23,w,19,false,8);
    for(const i of [26,w-20]) windowLight(23+i,29,2,false,chapel);
    if(!tower){
      for(const i of [8,38,w-9]) line(23+i-17,8,23+i,25,'#482e21');
      for(const i of [18,50]) line(6,23+i-17,23,23+i,'#543323');
    }
  });
  b.front=art(w+15,h+11,()=>{
    wall(w+2,8,h-3,5,true);
    wall(8,h,mid-8,5);
    wall(16+mid,h,w-mid-8,5);
  });
  b.facade=art(w+104,h+100,()=>{
    const a=84,c=76,f=c+h,z=tower?48:25;
    wall(a,c,h,z,true,8);
    wall(a+w-7,c,h,z,true,7);
    wall(a,f-7,w,z,false,7);
    for(const i of [19,w-16]) windowLight(a+i,f,8,false,chapel);
    for(const i of [17,h-13]) windowLight(a+w,c+i,8,true,chapel);
    if(tower){
      box(a-z,f-h-z,w,h,'#5d5a52');
      wall(a,c,w,z+5,false,8);wall(a,c,h,z+5,true,8);
      wall(a+w-7,c,h,z+5,true,7);wall(a,f-7,w,z+5,false,7);
      for(let i=0;i<w-4;i+=13) wall(a+i,f-7,7,z+10,false,7);
      for(let i=0;i<h-4;i+=13) wall(a+w-7,c+i,7,z+10,true,7);
      for(const i of [7,19,w-8]) ivy(a+i,f+1,20+hash(i,f)%12,i);
    }else{
      for(const i of [3,27,w-7]){
        line(a+i,f,a+i-24,f-24,'#251d19');
        line(a+i+1,f,a+i-22,f-25,'#906346');
      }
      roof(b,a,c);
      gable(a+mid-16,f,chapel);
    }
    if(sign) roadBoard(a+mid-18,f-23,sign,icon);
  });
  return b;
}

const briarLane=x=>368+Math.round(14*Math.sin((x-48)/100)+7*Math.cos(x/49));
const brookX=y=>371+34*Math.sin((y-220)/128)+12*Math.sin(y/49);
const brook=(x,y)=>Math.abs(x-brookX(y))-(16+4*Math.cos(y/39));
const bridge={left:368,right:438,top:355,bottom:383};
const onBridge=(x,y)=>x>=bridge.left&&x<=bridge.right&&y>=bridge.top+2&&y<=bridge.bottom-2;
const tower=surfaceBuilding('Bandit Watchtower',567,226,86,79,{tower:true,sign:'WATCHTOWER'});
const briarRoad=(x,y)=>Math.min(Math.abs(y-briarLane(x))-13,
  Math.max(Math.abs(x-(610+(y-305)*.48))-11,302-y,y-381),
  Math.hypot((x-470)*.75,y-286)-22);
const briarwood={
  buildings:[tower],objects:[],
  terrain:surfaceTerrain(briarRoad,brook),
  blocked:(x,y)=>brook(x,y)<=0&&!onBridge(x,y)
};

function zoneProp(zone,k,x,y,extra={}){
  const o={k,x,y,...extra};
  zone.objects.push(o);
  return o;
}
function roomProp(zone,b,k,x,y,extra={}){
  return zoneProp(zone,k,b.x+x,b.y+y,{b,...extra});
}
function roadPortal(zone,x,y,destination,arrival,label,kind='roadstone'){
  return zoneProp(zone,'portal',x,y,{destination,arrival,label,kind,pick:[-26,-36,44,40]});
}
const briarWest=roadPortal(briarwood,38,briarLane(38),'court',[673,390],"PILGRIM'S COURT");
const briarEast=roadPortal(briarwood,849,briarLane(849),'thornwatch',[69,367],'THORNWATCH','archway');
briarwood.objects.push(tower.door);
const ordersChest=roomProp(briarwood,tower,'chest',72,62,{
  id:'sealed-orders-chest',relicChest:true,rx:7,ry:5
});
roomProp(briarwood,tower,'crate',70,25,{rx:7,ry:5});
roomProp(briarwood,tower,'crate',71,35,{rx:7,ry:5});
roomProp(briarwood,tower,'barrel',19,62,{rx:5,ry:4});
for(const [x,y] of [[15,17],[72,47]]) roomProp(briarwood,tower,'torch',x,y,{light:35});
roomProp(briarwood,tower,'banner',40,14,{red:true});
zoneProp(briarwood,'campfire',568,352,{light:43,pick:[-18,-22,34,28],rx:9,ry:5});
zoneProp(briarwood,'rack',542,329,{pick:[-23,-26,36,28],rx:12,ry:5});
zoneProp(briarwood,'crate',553,353,{rx:7,ry:4});
zoneProp(briarwood,'barrel',562,331,{rx:5,ry:5});
zoneProp(briarwood,'shrine',448,321,{light:23,pick:[-31,-28,52,31],rx:14,ry:9});
for(const [x,y,h] of [[426,293,17],[459,284,23],[475,307,11],[422,325,8]])
  zoneProp(briarwood,'pillar',x,y,{height:h,rx:4,ry:4});
for(const [i,item,x,y] of [['nightshade','Nightshade',481,307],['ash','Ash',453,324],
  ['garlic','Garlic',494,323],['ginseng','Ginseng',496,302]]){
  zoneProp(briarwood,'item',x,y,{item,id:'briar-'+i});
}
for(const [x,y,s] of [[368,316,13],[416,336,9],[368,410,12],[415,395,10],[446,270,11],
  [474,284,8],[504,342,9],[522,401,10],[323,345,9],[376,438,10]]){
  zoneProp(briarwood,'boulder',x,y,{size:s,pick:[-s,-s,s*2+1,s+4],rx:s-2,ry:4});
}

function forest(zone,seed,count,clear){
  const r=rng(seed), planted=[];
  for(let i=0;i<count;i++){
    const x=Math.floor(18+r()*(W-36)), y=Math.floor(45+r()*(H-65)), variant=Math.floor(r()*8);
    if(clear(x,y)||planted.some(([a,b])=>Math.hypot(x-a,y-b)<21)) continue;
    planted.push([x,y]);zoneProp(zone,'tree',x,y,{variant,rx:4,ry:4});
    if(i%3===0) zoneProp(zone,'shrub',x+14,y+8,{variant:i});
  }
}
forest(briarwood,7602,535,(x,y)=>briarRoad(x,y)<17||brook(x,y)<19||
  x>414&&x<510&&y>251&&y<391||x>524&&x<665&&y>191&&y<392||
  x>293&&x<514&&y>357&&y<442||x>817&&y>320&&y<419);
for(const [x,y,variant] of [[323,301,0],[349,325,6],[337,418,3],[410,454,2],[487,282,1],
  [520,303,4],[435,267,7],[300,334,2],[523,438,0],[455,458,6]]){
  zoneProp(briarwood,'tree',x,y,{variant,rx:4,ry:4});
}

function drawBrook(t){
  for(let i=0;i<260;i++){
    const n=hash(i,71), y=(n%H+Math.floor(t/105))%H;
    const x=Math.round(brookX(y))+(n>>>12)%26-13;
    const phase=(Math.floor(t/175)+i*3)%17;
    if(phase>11||brook(x,y)>-3) continue;
    const c=['#2f7580','#4995a0','#72b8ba','#b1d9c8'][phase<8?i%3:3];
    line(x-1,y,x+1+i%3,y,c);
    if(phase===10&&i%8===0){line(x,y-2,x,y+2,'#cef0d1');box(x,y,1,1,'#fcffe3');}
  }
  const {left,right,top,bottom}=bridge;
  box(left-3,top+1,right-left+9,bottom-top+5,'#222f29');
  box(left-1,top-1,right-left+3,bottom-top+3,ink);
  for(let x=left;x<right;x+=5){
    const n=hash(x,top);
    box(x,top,4,bottom-top, n%3===0?'#a1683b':'#855433');
    line(x,top+1,x,bottom-2,'#c78e52');
    line(x+2,top+5,x+2,bottom-4,'#9e713f');
    box(x+2,top+2,1,1,'#49352b');box(x+2,bottom-3,1,1,'#49352b');
  }
  for(const y of [top,bottom]){
    line(left-5,y-4,right+3,y-4,ink);
    line(left-5,y-5,right+3,y-5,'#925f35');
    line(left-5,y-6,right+3,y-6,'#d3a161');
    for(const x of [left-3,left+15,right-13,right+2]){
      line(x,y,x-6,y-9,ink);line(x+1,y,x-5,y-9,'#be8650');
    }
  }
}

function roadBoard(x,y,label,icon){
  const width=Math.max(26,textWidth(label)+8+(icon?13:0));
  const a=x-Math.floor(width/2);
  poly([[a-2,y-7],[a+width-5,y-7],[a+width,y-4],[a+width-4,y+5],[a,y+5]],'#764d2d',ink);
  line(a,y-6,a+width-6,y-6,'#c19656');
  if(icon) itemIcon(icon,a+7,y+4,false);
  lettering(label,a+(icon?15:3),y-4,'#ffe2a5');
}
function drawActTwoProp(o,t){
  const x=Math.round(o.x),y=Math.round(o.y);
  const P=(points,c)=>poly(points.map(([a,b])=>[x+a,y+b]),c,ink);
  if(o.k==='portal'){
    if(o.kind==='archway'){
      wall(x-9,y-21,7,23,true,8);
      wall(x-9,y+15,7,23,true,8);
      wall(x-8,y-18,37,27,true,9);
      for(const j of [-18,-6,7,18]) line(x-35,y+j-27,x-27,y+j-27,'#e0c395');
    }else wall(x-5,y-16,10,17,false,9);
    roadBoard(x-12,y-31,o.label);
  }else if(o.k==='boulder'){
    const s=o.size;
    oval(x,y+1,s+2,4,'#35412d');
    P([[-s,-3],[-s+2,-8],[-3,-s],[s-4,-s+2],[s,-6],[s-1,0],[2,3],[-s+2,1]],'#6e7065');
    P([[-s+3,-6],[-3,-s+1],[s-4,-s+3],[2,-6],[-4,-4]],'#91917b');
    line(x-s+3,y-6,x-3,y-s+2,'#b7b398');
    for(let i=0;i<s*2-4;i++) if(hash(x,i)%3) box(x-s+2+i,y-2-i%3,2,1,i%2?'#768243':'#4e632f');
  }else if(o.k==='shrine'){
    wall(x-19,y-9,37,4,false,13);
    wall(x-13,y-9,26,11,false,10);
    wall(x-16,y-10,32,14,false,11);
    P([[-20,-22],[-16,-24],[-10,-22],[-14,-17],[-20,-18]],'#55505a');
    line(x-18,y-22,x-13,y-20,'#afd3b2');line(x-15,y-22,x-18,y-19,'#afd3b2');
    for(const i of [-12,-5,3]){line(x+i,y-21,x+i-3,y-17,'#567b71');box(x+i-2,y-19,1,1,'#c1d6a0');}
    if(o.lit) for(const i of [-25,9]) taperFlame(x+i,y-17,t);
  }else if(o.k==='campfire'){
    oval(x,y+2,16,6,'#4a372b');
    for(let i=0;i<9;i++){
      const a=i*2*Math.PI/9, px=x+Math.cos(a)*12, py=y+Math.sin(a)*5;
      oval(px,py,3,2,ink);oval(px,py-1,2,1,'#99806a');
    }
    line(x-8,y+1,x+8,y-4,'#61362b');line(x-6,y-4,x+8,y+1,'#a56342');
    if(o.lit){
      flame(x-2,y-4,t);flame(x+4,y-3,t+120);
      for(let i=0;i<5;i++) box(x+(hash(i,3)%15)-7,y-7-(Math.floor(t/68)+i*5)%24,1,1,i%2?'#ffbd65':'#d77542');
    }
  }else if(o.k==='rack'){
    timber(x,y,29,6,8);
    for(const i of [-17,5]){
      line(x+i,y-3,x+i-4,y-23,ink);line(x+i+1,y-3,x+i-3,y-23,'#c38f50');
    }
    line(x-21,y-21,x+2,y-21,'#9f6c3e');
    itemIcon('Tempered Blade',x-15,y-8);itemIcon('Longbow',x-2,y-9);
  }else return false;
  return true;
}
