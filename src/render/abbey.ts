import { H, W, houses, road } from '../data/zones';
import { art, box, g, ink, line, oval, poly, project } from '../engine/canvas';
import { hash, rng } from '../random';
import type { House, HouseDef, Point } from '../types';

export function cobble(x: number, y: number, grain: number) {
  const u = x + Math.sin(y * .62) * .75, v = (y + Math.cos(x * .4) * .7) * 1.52;
  const col = Math.floor(u / 10), row = Math.floor(v / 10);
  let nearest = Infinity, next = Infinity, sx = 0, sy = 0, tone = 0;
  for (let j = row - 1; j <= row + 1; j++) {
    for (let i = col - 1; i <= col + 1; i++) {
      const n = hash(i,j), dx = u - (i * 10 + 2 + n % 7), dy = v - (j * 10 + 2 + (n >>> 7) % 7);
      const d = dx * dx + dy * dy;
      if (d < nearest) { next = nearest; nearest = d; sx = dx; sy = dy; tone = (n >>> 15) % 32; }
      else if (d < next) next = d;
    }
  }
  const seam = Math.sqrt(next) - Math.sqrt(nearest);
  if (seam < .61 + grain * .045) return [61 + grain, 52 + grain, 45 + grain];
  const lit = sx + sy < 0;
  const shade = 93 + tone + grain + (lit ? 5 : -6) + (seam < 1.75 ? (lit ? 18 : -14) : 0);
  const warm = tone % 4;
  return [shade + warm * 4, shade + 2, shade - warm * 3];
}
export const terrain = art(W, H, () => {
  const terrainPixels = g.createImageData(W, H), pixels = terrainPixels.data;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const n = hash(x,y), grain = n % 23;
      const moss = Math.sin(x / 24 + Math.cos(y / 19) * 1.4) * 5 + Math.sin((x + y) / 14) * 4;
      const edge = road(x,y) + Math.sin(x * .42 + y * .29) * 2 + Math.sin(x * .19 - y * .61) * 2 + (n % 7 - 3);
      const slab = houses.some(b => b.chapel && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
      let color;
      if (edge < 0 || slab) color = cobble(x, y, grain);
      else if (edge < 5 + n % 4) color = [99 + grain, 79 + grain, 53 + grain];
      else color = [54 + moss + grain, 69 + moss + grain, 34 + moss + grain * .68];
      const i = (y * W + x) * 4;
      pixels[i] = color[0]; pixels[i+1] = color[1]; pixels[i+2] = color[2]; pixels[i+3] = 255;
    }
  }
  g.putImageData(terrainPixels, 0, 0);
  const random = rng(1992);
  for (let i = 0; i < 5800; i++) {
    const x = Math.floor(random() * W), y = Math.floor(random() * H);
    if (road(x,y) < 8 || houses.some(b => x >= b.x && x <= b.x+b.w && y >= b.y && y <= b.y+b.h)) continue;
    const colors = ['#526330','#60713a','#374825','#747c47','#293b22','#98a163'];
    line(x,y,x+(i%3)-1,y-1,colors[i%colors.length]);
    if (i % 7 === 0) {
      const flower = ['#d4b275','#746adb','#deb7a0','#e9d896'][i%4];
      box(x,y-2,1,1,flower);
      if (i%5 === 0) box(x+2,y-1,1,1,flower);
    }
  }
  const inn = houses[1];
  for (let y = 0; y < inn.h; y += 4) {
    for (let x = 0; x < inn.w; x++) {
      const n = hash(x,y), shade = 85 + hash(Math.floor((x + y * 3) / 22),y)%25 + n%10;
      box(inn.x+x,inn.y+y,1,4,`rgb(${shade+28},${shade-6},${shade-39})`);
      box(inn.x+x,inn.y+y,1,1,(x + y*3)%22 === 0 ? '#37251a' : '#6b482d');
      if ((x + y*3)%22 === 0) box(inn.x+x,inn.y+y+1,1,3,'#4f3320');
      if (n%9 === 0) box(inn.x+x,inn.y+y+2,1,1,'#a3754c');
    }
  }
});
// Samples a rectangular masonry texture on an east- or south-facing projected plane.
export function stoneFace(projectPixel: (u: number,v: number) => Point, w: number, h: number, side: boolean = false) {
  const palette = side ? [111, 107, 99] : [94, 87, 77];
  for (let j=0; j<=h; j++) {
    const row = Math.floor(j / 5);
    for (let i=0; i<=w; i++) {
      const joint = (i + (row%2)*6) % 12, n = hash(i,j), slab = hash(Math.floor((i+row%2*6)/12),row);
      const shade = slab%26 - 13 + n%15 - 7;
      const edge = j%5===0 || joint===0 ? -27 : (j%5===1 || joint===1 ? 13 : j%5===4 ? -10 : 0);
      const damp = j>h*.54 && (j%5<=1 || joint<=1) && slab%4===0;
      const color = i===0 || i===w || j===0 || j===h ? ink : damp ?
        `rgb(${58+n%24},${65+n%19},${35+n%16})` :
        `rgb(${palette[0]+shade+edge},${palette[1]+shade+edge},${palette[2]+shade+edge})`;
      box(...projectPixel(i,j),1,1,color);
    }
  }
}
export function wall(x: number,y: number,len: number,h: number,vertical=false,thickness=6) {
  const w = vertical ? thickness : len, d = vertical ? len : thickness;
  const [a,b] = project(x,y,h);
  stoneFace((i,j) => project(x+i,y+d,h-j),w,h);
  stoneFace((i,j) => project(x+w,y+i,h-j),d,h,true);
  box(a,b,w+1,d+1,ink);
  for (let j=1; j<d; j++) {
    for (let i=1; i<w; i++) {
      const along=vertical?j:i, across=vertical?i:j;
      const c = 135 + hash(x+Math.floor(along/9),y)%31 + hash(i,j)%14 - (along%9===0 ? 31 : 0) + (across===1 ? 13 : 0);
      box(a+i,b+j,1,1,`rgb(${c+8},${c+4},${c-8})`);
    }
  }
}
export function arch(x: number,y: number,w: number,h: number,color: string,outline=ink) {
  const r=Math.floor(w/2);
  poly([[x-r,y],[x-r,y-h+5],[x-2,y-h+1],[x,y-h],[x+2,y-h+1],[x+r,y-h+5],[x+r,y]],color,outline);
}
// Window coordinates are sill pixels, shared by the masonry art and night lighting.
export function facadeWindows(b: House, court: boolean) {
  const south=court?[24,b.w-19]:[19,b.w-16];
  const east=court?[29,62]:[27,b.h-13];
  return [
    ...south.map(x=>({x:x-4,y:b.h-(b.tower?9:4),east:false})),
    ...east.map(y=>({x:b.w-(b.tower?8:12),y:y-(b.tower?13:10),east:true}))
  ];
}

export const windowGlassHalf = (height: number) => height===13?0:height>=11?2:3;

export function windowLight(x: number,y: number,east=false,chapel=true) {
  const stone=chapel?'#aa9d85':'#9c754c';
  const highlight=chapel?'#d2c4a6':'#c49a63';
  arch(x,y,12,18,stone);
  arch(x,y-1,8,15,'#211e20');
  line(x-5,y-11,x-5,y-2,highlight);
  line(x-4,y-13,x-2,y-16,highlight);
  line(x+5,y-11,x+5,y-2,east?'#827968':'#67533d');
  box(x-1,y-17,3,2,highlight);
  for(let j=3;j<=13;j++){
    const half=windowGlassHalf(j);
    for(let i=-half;i<=half;i++){
      const lead=i===0||j===8||(chapel&&Math.abs(i)+Math.abs(j-10)===3);
      const glass=chapel?['#697cae','#70a3a5','#b0546d','#b48251'][(Number(i>0)+2*Number(j<8))]:
        i<0?'#edb969':'#bf854b';
      box(x+i,y-j,1,1,lead?'#615449':glass);
    }
  }
  box(x-7,y-1,15,2,ink);
  box(x-6,y-1,13,1,highlight);
  box(x-5,y+1,11,1,stone);
}
export function ivy(x: number,y: number,height: number,seed: number) {
  let last: Point=[x,y];
  for(let j=1;j<height;j++){
    const nx=x-j+Math.round(Math.sin(j/4+seed)*3), ny=y-j;
    line(...last,nx,ny,'#3e4021');
    last=[nx,ny];
    const n=hash(x,j,seed);
    if(n%5===0) continue;
    const dx=(n%2?1:-1)*(1+n%4), dy=n%3;
    line(nx,ny,nx+dx,ny-dy,'#434a24');
    oval(nx+dx,ny-dy,2,1,['#38441f','#4c582a','#637139','#7d8147'][n%4]);
    if(n%3===0) box(nx+dx,ny-dy-1,1,1,'#93934d');
  }
}
export function roof(b: HouseDef,x: number,y: number) {
  const w=b.w, d=b.h, low=25, ridge=46;
  const plane = (u: number,v: number,front: boolean) => project(x+u,y+(front?d/2:0)+v,front?ridge-v*(ridge-low)/(d/2):low+v*(ridge-low)/(d/2));
  const palette=b.chapel?['#38434f','#455663','#4b5d6a','#586979','#53616d']:['#6d372c','#824633','#8a4e37','#9a5b42','#ae6c4b'];
  for (const front of [false,true]) {
    if (front) {
      const peak=project(x+w,y+d/2,ridge), foot=project(x+w,y,low), end=project(x+w,y+d,low);
      poly([foot,peak,end],b.chapel?'#4b5154':'#644331',ink);
      for(let j=1;j<ridge-low;j++) {
        const half=d/2*(1-j/(ridge-low));
        for(let i=Math.ceil(d/2-half)+1;i<d/2+half-1;i++) {
          const n=hash(Math.floor((i+(j%8<4?5:0))/9),Math.floor(j/4))%23+hash(i,j)%13;
          const seam=j%4===0||(i+(j%8<4?5:0))%9===0;
          box(...project(x+w,y+i,low+j),1,1,seam?'#3e3936':
            b.chapel?`rgb(${69+n},${70+n},${68+n})`:`rgb(${77+n},${54+n},${43+n})`);
        }
      }
      line(...peak,...end,b.chapel?'#24292c':'#4c3027');
    }
    const corners=[plane(-3,0,front),plane(w+3,0,front),plane(w+3,d/2,front),plane(-3,d/2,front)];
    poly(corners,'#292629',ink);
    for(let v=1;v<d/2;v+=4) {
      const end=Math.min(d/2-1,v+3.5);
      for(let u=-9;u<w+3;u+=9) {
        const left=Math.max(-2,u+(v%8===1?4:0)), right=Math.min(w+2,u+(v%8===1?4:0)+8);
        if(right<=left) continue;
        const n=hash(u,v,front?3:1), c=palette[n%palette.length];
        poly([plane(left,v,front),plane(right,v,front),plane(right,end,front),plane(left,end,front)],c);
        const [a,z]=plane(left+1,v+.6,front), [j,k]=plane(Math.min(left+4,right),v+.6,front);
        line(a,z,j,k,b.chapel?'#77828a':'#c38660');
        const p=plane((left+right)/2,(v+end)/2,front);
        box(...p,1,1,palette[(n>>>8)%palette.length]);
      }
    }
    corners.forEach((p,i)=>line(...p,...corners[(i+1)%4],ink));
  }
  line(...plane(-3,0,true),...plane(w+3,0,true),b.chapel?'#b5aa87':'#d39865');
  line(...plane(-3,1,true),...plane(w+3,1,true),b.chapel?'#536270':'#774632');
}
export function facadeGable(b: House, court: boolean): Point {
  return [Math.floor(b.w/2)-2,b.h-(court?24:35)];
}
export function gable(x: number,base: number,chapel?: boolean) {
  const a=chapel?23:17;
  poly([[x-a,base],[x-a+1,base-8],[x,base-29],[x+a,base-8],[x+a,base]],chapel?'#77766e':'#77563b',ink);
  for(let j=0;j<22;j++){
    const w=Math.min(a-2,Math.round(j*.9));
    for(let i=-w;i<w;i++){
      if (j%4===3 || (i+50+Math.floor(j/4)*4)%9===0) continue;
      const n=hash(i,j)%25;
      box(x+i,base-26+j,1,1,chapel?`rgb(${114+n},${110+n},${99+n})`:`rgb(${112+n},${77+n},${51+n})`);
    }
  }
  line(x-a,base-8,x,base-29,'#c0b296');
  line(x,base-29,x+a,base-8,'#b19b76');
  if(chapel){
    oval(x,base-13,8,8,ink);
    oval(x,base-13,7,7,'#c8b790');
    oval(x,base-13,5,5,'#252841');
    for(const [dx,dy,c] of [[0,-3,'#4c8da7'],[-3,0,'#a83e52'],[3,0,'#a34d70'],[0,3,'#5475ae']] as const)
      oval(x+dx,base-13+dy,2,2,c);
    box(x,base-18,1,11,'#ba9562'); box(x-5,base-13,11,1,'#ba9562');
  }else{
    arch(x,base-2,11,13,'#241711');
    box(x-2,base-11,2,7,'#dd9a4d'); box(x+1,base-11,2,7,'#b97a39');
  }
}
export const courtArt=houses.map(b=>{
  let smoke: Point | undefined;
  const facade = art(b.w+104,b.h+100,()=>{
    const x=84,y=76,f=y+b.h;
    wall(x,y,b.h,24,true,8);
    wall(x+b.w-7,y,b.h,24,true,7);
    wall(x,f-7,b.w,24,false,7);
    for(const pane of facadeWindows(b,true)) windowLight(x+pane.x,y+pane.y,pane.east,b.chapel);
    for(const i of [9,44,b.w-7]) ivy(x+i,f+1,15+hash(i,f)%8,i);
    for(const i of [18,48,80]) ivy(x+b.w,y+i,12+hash(x,i)%9,i);
    const [a,e]=project(x,f,24);
    box(a,e,b.w,3,'#422d22');
    box(a,e,b.w,1,'#9e7650');
    for(let i=3;i<b.w;i+=11){
      poly([[a+i,e+1],[a+i+5,e+1],[a+i+5,e+4],[a+i+3,e+6],[a+i+2,e+6]],'#715035','#352820');
      box(a+i+2,e+2,1,2,'#b48a5b');
    }
    roof(b,x,y);
    if(!b.chapel) {
      const [sx,sy]=project(x+95,y+32,39);
      poly([[sx-2,sy-10],[sx+8,sy-10],[sx+12,sy+5],[sx+2,sy+5]],'#8b7e6f',ink);
      poly([[sx+8,sy-10],[sx+12,sy-13],[sx+16,sy+1],[sx+12,sy+5]],'#655950',ink);
      for(let j=0;j<3;j++){
        const a=sx-1+j,b=sy-6+j*4;
        line(a,b,a+9,b,'#5a4d44'); line(a+1,b+1,a+8,b+1,'#ad9b81');
        box(a+2+j%2*3,b-2,1,2,'#6a5d53');
        line(a+10,b,a+13,b-3,'#463b35');
      }
      poly([[sx-5,sy-12],[sx+7,sy-12],[sx+11,sy-17],[sx+16,sy-16],[sx+16,sy-14],
        [sx+11,sy-8],[sx-4,sy-8]],'#77695d',ink);
      poly([[sx-5,sy-12],[sx,sy-17],[sx+15,sy-17],[sx+10,sy-12]],'#ad9b80',ink);
      line(sx-4,sy-12,sx+9,sy-12,'#d3ba92');
      poly([[sx,sy-13],[sx+3,sy-16],[sx+10,sy-16],[sx+7,sy-13]],'#191619','#5d5147');
      smoke=[b.x+sx-84+5,b.y+sy-76-15];
    }
    const [gx,gy]=facadeGable(b,true);
    gable(x+gx,y+gy,b.chapel);
    for(const i of [-11,11]) wall(x+Math.floor(b.w/2)+i-4,f-2,5,21,false,5);
  });
  const back = art(b.w+30,b.h+27,()=>{
    const x=23,y=23;
    wall(x,y,b.h,19,true);
    wall(x,y,b.w,19);
    for(const i of [27,63,103]) windowLight(x+i-4,y+7,false,b.chapel);
    for(const i of [26,57]) windowLight(x-6,y+i-9,true,b.chapel);
  });
  const front = art(b.w+15,b.h+11,()=>{
    const x=8,y=5,m=Math.floor(b.w/2);
    wall(x+b.w-6,y+3,b.h-3,5,true);
    wall(x,y+b.h-5,m-8,5,false,5);
    wall(x+m+8,y+b.h-5,b.w-m-8,5,false,5);
    for(const i of [-11,9]) wall(x+m+i,y+b.h-4,3,9,false,4);
  });
  return [b,{facade,back,front,rugs:courtRugs(b),smoke}] as const;
});
export function carpet(x: number,y: number,w: number,h: number,red=false) {
  const colors=red?['#4e1428','#7c2338','#9c3048','#bf5360']:['#141744','#22297c','#293293','#3e50b4'];
  box(x,y,w,h,ink);
  box(x+1,y+1,w-2,h-2,'#ba8734');
  box(x+2,y+2,w-4,h-4,'#f1c662');
  box(x+3,y+3,w-6,h-6,'#77501e');
  box(x+4,y+4,w-8,h-8,colors[1]);
  for(let j=4;j<h-4;j++) for(let i=4;i<w-4;i++){
    const n=hash(i,j);
    if(n%4===0) box(x+i,y+j,1,1,colors[n%13===0?3:n%3]);
    const s=Math.min(i,w-i-1),v=Math.min(j,h-j-1);
    if((s===5||v===5)&&(i+j)%3===0) box(x+i,y+j,1,1,'#e9ba59');
  }
  for(let y0=y+12;y0<y+h-9;y0+=13){
    const m=x+(w>>1);
    poly([[m,y0-4],[m+4,y0],[m,y0+4],[m-4,y0]],colors[0],'#a77d39');
    box(m,y0,1,1,'#ffe28a');
  }
}
function courtRugs(b: House) {
  return art(b.w,b.h,()=>{
    if(b.chapel) {
      box(0,0,b.w,b.h,'#534e46');
      for(let y=0;y<b.h;y+=8) for(let x=y%16===0?0:-8;x<b.w;x+=16){
        const n=hash(x,y), s=109+n%22;
        const left=Math.max(0,x+1), right=Math.min(b.w,x+15), h=Math.min(7,b.h-y);
        box(left,y,right-left,h,`rgb(${s},${s-4},${s-12})`);
        box(left,y,right-left,1,`rgb(${s+26},${s+21},${s+8})`);
        for(let j=1;j<h;j++) for(let i=left;i<right;i++){
          if(hash(i,y+j)%5===0) box(i,y+j,1,1,'rgba(42,36,32,.19)');
        }
        if(n%4===0) line(left+2,y+2,Math.min(right-1,left+5),y+4,'#80766b');
      }
      carpet(20,10,90,27);
      carpet(50,34,31,52);
      for(const [x,y,c] of [[25,28,'#af84ac'],[56,26,'#dab176'],[95,26,'#738fcb'],[30,56,'#7e90c3']] as const){
        for(let j=0;j<15;j++) for(let i=0;i<11;i++){
          if((i-5)**2/25+(j-7)**2/52>1 || hash(i,j)%11===0) continue;
          if(i===5||j===7) continue;
          box(x+i+j*.65,y+j,1,1,c+'55');
        }
      }
    } else {
      carpet(27,23,69,49,true);
      carpet(52,59,24,27,true);
    }
  });
}

const crowns = [
  ['#452b11','#68401a','#86501c','#a26315','#be811e','#d59828','#ecb43c','#f3ce64'],
  ['#232d19','#2e4320','#3d5427','#50612b','#61752e','#7c8937','#9a9e45','#b9b258'],
  ['#382412','#603418','#854420','#a95421','#bc6527','#d97f32','#ef9b4b','#f5bd62'],
  ['#192b1b','#233923','#34512b','#416234','#527137','#6a8340','#83964a','#a6a859']
];
export const trees = Array.from({length:8},(_,i)=>art(64,68,()=>{
  const r=rng(682+i*12), colors=crowns[i%crowns.length], leaves=[];
  for(let n=0;n<18;n++){
    const angle=n*2.399, d=Math.sqrt(n/18);
    leaves.push([25+Math.round(Math.cos(angle)*17*d),26+Math.round(Math.sin(angle)*19*d),4+Math.round(r()*5),5+Math.round(r()*4)]);
  }
  oval(43,62,18,4,'rgba(14,20,13,.52)');
  oval(39,62,12,3,'rgba(13,17,10,.6)');
  poly([[39,64],[36,57],[27,44],[17,35],[21,30],[34,44],[40,53],[44,62],[47,64],[43,65]],'#59412a',ink);
  line(21,35,39,57,'#9b7040'); line(38,56,41,62,'#b48852');
  line(31,47,40,33,'#201a10'); line(32,48,41,36,'#795335');
  for(let y=0;y<55;y++)for(let x=0;x<55;x++){
    let mass=0;
    for(const [a,b,rx,ry] of leaves) mass=Math.max(mass,1-((x-a)/rx)**2-((y-b)/ry)**2);
    const n=hash(x,y,i), fleck=(n%9)*.036;
    if(mass<.03+fleck) continue;
    const glint=Math.sin(x*.58+y*.49)+Math.cos(x*.44-y*.61);
    const light=3.2+glint*.75 + (27-x)*.06+(26-y)*.043 + n%5*.61 - (mass<.32?2.5:0);
    box(x,y,1,1,colors[Math.max(0,Math.min(7,Math.floor(light)))]);
    if(n%43===0 && light>3 && mass>.55) box(x,y-1,1,1,colors[7]);
  }
}));
