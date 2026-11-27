import { H, W, bridge, brook, brookX } from '../data/zones';
import { art, box, g, ink, line, oval, poly } from '../engine/canvas';
import { hash, rng } from '../random';
import type { House, HouseArt, Point, WorldObject } from '../types';
import { carpet, cobble, facadeGable, facadeWindows, gable, ivy, roof, stoneFace, wall, windowLight } from './abbey';
import { flame, itemIcon, roadBoard, taperFlame, timber } from './props';

// Shared surface construction uses the same ground plane and masonry as Pilgrim's Court.
export function surfaceTerrain(roadAt: (x: number,y: number) => number,waterAt: (x: number,y: number) => number=()=>Infinity){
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
export function surfaceBuilding(b: House): HouseArt {
  const {w,h,tower=false,chapel=false,sign,icon}=b;
  const mid=Math.floor(w/2);
  const rugs=art(w,h,()=>{
    box(0,0,w,h,'#514539');
    for(let j=0;j<h;j+=6) for(let i=j%4?-8:0;i<w;i+=16){
      const v=88+hash(i,j)%33, xx=Math.max(0,i);
      box(xx,j,Math.min(i+15,w)-xx,Math.min(5,h-j),tower?
        `rgb(${v},${v-5},${v-13})`:`rgb(${v+24},${v-3},${v-25})`);
      line(xx,j,Math.min(w-1,i+14),j,tower?'#94836b':'#9f794e');
    }
    carpet(mid-12,17,25,h-25,tower||!chapel);
  });
  const back=art(w+30,h+27,()=>{
    wall(23,23,h,19,true,8);
    wall(23,23,w,19,false,8);
    for(const i of [tower?26:49,w-20]) windowLight(19+i,32,false,chapel);
    if(!tower){
      for(const i of [8,38,w-9]) line(23+i-17,8,23+i,25,'#482e21');
      for(const i of [18,50]) line(6,23+i-17,23,23+i,'#543323');
    }
  });
  const front=art(w+15,h+11,()=>{
    wall(w+2,8,h-3,5,true);
    wall(8,h,mid-8,5);
    wall(16+mid,h,w-mid-8,5);
  });
  const facade=art(w+104,h+100,()=>{
    const a=84,c=76,f=c+h;
    if(tower){
      const z=38, lean=15, tx=a-lean, ty=c-z;
      stoneFace((u,v)=>[a+u-Math.round((z-v)*lean/z),f-z+v],w,z);
      stoneFace((u,v)=>[a+w-Math.round((z-v)*lean/z),c+u-z+v],h,z,true);
      box(tx,ty,w,h,'#57554e');
      for(let j=5;j<h;j+=7) for(let i=5;i<w;i+=11){
        const tone=86+hash(i,j)%29;
        box(tx+i,ty+j,Math.min(10,w-i),6,`rgb(${tone},${tone-2},${tone-9})`);
      }
      const course=5, block=10, rim=5;
      wall(tx,ty,w,course,false,rim);
      wall(tx,ty+rim,h-rim,course,true,rim);
      wall(tx+w-rim,ty+rim,h-rim,course,true,rim);
      wall(tx,ty+h-rim,w,course,false,rim);
      const merlon=(x: number,y: number,side=false)=>{
        // Seat each block on the top course, using a short height for its own face.
        wall(x-course,y-course,8,block-course,side,rim);
      };
      for(let i=0;i<=w-8;i+=13) merlon(tx+i,ty);
      for(let i=13;i<=h-13;i+=13){
        merlon(tx,ty+i,true);
        merlon(tx+w-rim,ty+i,true);
      }
      for(let i=0;i<=w-8;i+=13) merlon(tx+i,ty+h-rim);
    }else{
      wall(a,c,h,25,true,8);
      wall(a+w-7,c,h,25,true,7);
      wall(a,f-7,w,25,false,7);
    }
    if(tower){
      for(const i of [7,19,w-8]) ivy(a+i,f+1,14+hash(i,f)%7,i);
    }else{
      for(const i of [3,w-1]){
        line(a+i,f,a+i-24,f-24,'#251d19');
        line(a+i+1,f,a+i-22,f-25,'#906346');
      }
      roof(b,a,c);
      const [gx,gy]=facadeGable(b,false);
      gable(a+gx,c+gy,chapel);
    }
    for(const pane of facadeWindows(b,false)) windowLight(a+pane.x,c+pane.y,pane.east,chapel);
    if(sign) roadBoard(a+mid-2,f-(tower?32:30),sign,icon);
  });
  return {rugs,back,front,facade};
}

export function drawBrook(t: number){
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
  drawBridgeRail(top);
}

export function drawBridgeRail(y: number){
  const {left,right}=bridge;
  for(const x of [left-3,left+15,right-13,right+2]){
    poly([[x-1,y],[x-2,y-9],[x+1,y-9],[x+2,y]],'#765031',ink);
    box(x-1,y-8,1,7,'#c2945c');
  }
  line(left-5,y-4,right+3,y-4,ink);
  line(left-5,y-5,right+3,y-5,'#925f35');
  line(left-5,y-6,right+3,y-6,'#d3a161');
}

export function drawActTwoProp(o: WorldObject,t: number){
  const x=Math.round(o.x),y=Math.round(o.y);
  const P=(points: readonly Point[],c: string)=>poly(points.map(([a,b])=>[x+a,y+b]),c,ink);
  if(o.k==='portal'){
    if(o.kind==='archway'){
      wall(x-9,y-21,7,23,true,8);
      wall(x-9,y+15,7,23,true,8);
      wall(x-8,y-18,37,27,true,9);
      for(const j of [-18,-6,7,18]) line(x-35,y+j-27,x-27,y+j-27,'#e0c395');
    }else wall(x-5,y-16,10,17,false,9);
    roadBoard(x-12,y-31,o.label!);
  }else if(o.k==='boulder'){
    const s=o.size!;
    oval(x,y+1,s+2,4,'#35412d');
    P([[-s,-3],[-s+2,-8],[-3,-s],[s-4,-s+2],[s,-6],[s-1,0],[2,3],[-s+2,1]],'#6e7065');
    P([[-s+3,-6],[-3,-s+1],[s-4,-s+3],[2,-6],[-4,-4]],'#91917b');
    line(x-s+3,y-6,x-3,y-s+2,'#b7b398');
    for(let i=0;i<s*2-4;i++) if(hash(x,i)%3) box(x-s+2+i,y-2-i%3,2,1,i%2?'#768243':'#4e632f');
  }else if(o.k==='pillar'&&o.zone==='briarwood'){
    const h=o.height!, w=6+hash(x,y)%3, lean=Math.floor(h/3);
    oval(x,y,10,4,'#34432c');
    wall(x-w,y-7,w*2,3,false,9);
    P([[-w,-3],[-w-lean,-h],[-w+2-lean,-h-3],[w-lean,-h-1],[w,-6],[w-2,-3]],'#67665b');
    P([[-w+2,-5],[-w+1-lean,-h],[-lean,-h-1],[2,-5]],'#92907b');
    for(let j=7;j<h;j+=5){
      const slant=Math.floor(j/3);
      line(x-w-slant,y-j,x+w-slant-1,y-j-1,'#4d4b43');
      line(x-w-slant+2,y-j+1,x+1-slant,y-j,'#aaa58b');
    }
    P([[-w-lean,-h],[-w-lean+3,-h-4],[-lean-1,-h-5],[1-lean,-h-3],[w-lean-2,-h-4],
      [w-lean,-h-1],[3-lean,-h+1],[-2-lean,-h-1]],'#83816c');
    line(x-w-lean+2,y-h-2,x-lean-2,y-h-4,'#bbb696');
    for(let i=-w+1;i<w-1;i++) if(hash(x,i)%3)
      box(x-lean+i,y-h+(Math.abs(i)%3)-2,2,1,i%2?'#58683b':'#79854a');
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
