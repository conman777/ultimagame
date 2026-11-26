// Raster primitives. All geometry is sampled on integer scanlines.
const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
const screen=document.querySelector('canvas'),buffer=surface(480,270);
let g=buffer.getContext('2d'), seed=1732;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.floor(x),Math.floor(y),w,h)}
function oval(x,y,w,h,c){for(let j=-h;j<=h;j++){let n=Math.round(w*Math.sqrt(1-j*j/(h*h)));box(x-n,y+j,n*2+1,1,c)}}
function art(w,h,fn){let s=surface(w,h),prev=g;g=s.getContext('2d');fn();g=prev;return s}
const grass=['#5c7337','#657b3d','#536b34','#758747','#85904e'],stone=['#96927a','#a19c84','#8b8872','#aba58c','#87856e'],wood=['#976535','#81532f','#a97740','#906036'],roof=['#884835','#ab5940','#be6847','#a4573c','#985039'],slate=['#485667','#56657a','#606e80','#49596e'];
const pick=a=>a[Math.floor(rand()*a.length)];
const W=960,H=720;
const houses=[{x:356,y:244,w:122,h:78,name:'Rose Chapel',chapel:true},{x:568,y:318,w:100,h:69,name:'Pilgrim Inn'}];
const terrain=art(W,H,()=>{
 box(0,0,W,H,grass[0]);for(let i=0;i<145000;i++){let x=rand()*W,y=rand()*H;box(x,y,1+Math.floor(rand()*4),1,pick(grass));if(i%13===0)box(x,y-1,1,1,'#99a45a');if(i%101===0)box(x,y,2,1,pick(['#c09aba','#e0c06d','#dcd1ad']))}
 for(let y=0;y<H;y+=4)for(let x=-10;x<W;x+=10){let xx=x+((y/4)%2)*5+Math.floor(rand()*2),d=Math.hypot((xx-507)/1.5,y-380);if(d<78+rand()*5||Math.abs(y-377-Math.sin(xx/80)*16)<14+rand()*4||Math.abs(xx-490-Math.sin(y/85)*26)<15+rand()*3){box(xx,y,10,4,'#655f4c');box(xx+1,y,8,3,pick(stone));box(xx+2,y,4,1,'#b0aa8c')}else if(d<90||Math.abs(y-377-Math.sin(xx/80)*16)<21)box(xx,y,5,2,pick(['#97815b','#8c7856']))}
 for(const b of houses){for(let j=0;j<b.h;j+=4){box(b.x,b.y+j,b.w,4,'#553c29');box(b.x,b.y+j,b.w,3,pick(wood));for(let i=j%17;i<b.w;i+=25)box(b.x+i,b.y+j,1,3,'#66452b')}box(b.x+b.w/2-10,b.y+5,20,b.h-10,'#9e703f');box(b.x+b.w/2-8,b.y+7,16,b.h-14,'#843e39');for(let j=10;j<b.h-10;j+=6)box(b.x+b.w/2-2,b.y+j,4,2,'#c49a5b')}
});
function masonry(x,y,w,h){box(x,y,w,h,'#5d5b50');for(let j=0;j<h;j+=4)for(let i=-6;i<w;i+=12){let l=Math.max(0,i+(j%8?6:0)),r=Math.min(w,i+(j%8?6:0)+11);if(r>l){box(x+l,y+j,r-l,3,pick(stone));box(x+l,y+j,Math.min(5,r-l),1,'#bcb49a')}}}
function facade(b){let w=b.w,h=b.h;return art(w+32,h+65,()=>{let y=h+35;masonry(20,y-22,w,27);for(let j=0;j<h;j++)box(7+j*13/h,y-h+j-21,14,24,'#68695b');
 for(let j=0;j<h+9;j++){let shift=Math.floor(j*.27),yy=7+j;box(0+shift,yy,w+5,1,'#4f403c');for(let i=-10;i<w+5;i+=10){let q=i+(Math.floor(j/5)%2)*5,l=Math.max(0,q),r=Math.min(w+5,q+9);if(r>l){seed=((q+50)*137+Math.floor(j/5)*7351)>>>0;rand();box(shift+l,yy,r-l,1,j%5===4?(b.chapel?'#394551':'#753b2d'):pick(b.chapel?slate:roof));if(j%5===0)box(shift+l,yy,Math.min(5,r-l),1,b.chapel?'#859098':'#d9865c')}}}
 for(let i of [12,w-22]){box(20+i,y-18,11,15,'#565344');box(22+i,y-20,7,17,'#454d53');box(23+i,y-17,2,11,'#d1a65b');box(27+i,y-17,2,11,'#a97947');box(20+i,y-4,12,2,'#c5b99b')}
 if(b.chapel){
 // Projecting entrance gable with stepped coping and a leaded rose window.
 let mid=20+(w>>1);
 for(let j=0;j<25;j++){box(mid-j,y-46+j,j*2+1,1,pick(stone));box(mid-j,y-46+j,3,1,'#c4bca4');box(mid+j,y-46+j,2,1,'#696b60')}
 oval(mid,y-32,6,6,'#c9bea1');oval(mid,y-32,5,5,'#515869');oval(mid,y-32,3,3,'#ac6660');box(mid,y-36,1,9,'#dec98b');box(mid-4,y-32,9,1,'#dec98b');
 masonry(8,0,18,29);box(10,3,14,14,'#403d37');oval(16,11,4,5,'#b88a4b');box(11,14,11,2,'#d2a75b');for(let j=0;j<8;j++)box(4+j,-1+j,25-2*j,1,'#70808a')}else{masonry(18,0,10,19);box(16,0,14,3,'#c4ab86')}
 })}
const buildings=houses.map(facade);
const trees=Array.from({length:8},()=>art(58,66,()=>{oval(33,59,20,5,'#475b32');box(25,30,7,31,'#58452f');box(26,38,2,23,'#927044');for(let i=0;i<130;i++){let a=rand()*6.283,r=Math.sqrt(rand()),x=28+Math.cos(a)*19*r,y=25+Math.sin(a)*18*r;oval(x,y,6,6,'#344d31')}for(let i=0;i<650;i++){let a=rand()*6.283,r=Math.sqrt(rand()),x=27+Math.cos(a)*22*r,y=24+Math.sin(a)*20*r;box(x,y,2+Math.floor(rand()*4),2,pick(x+y<49?['#869047','#748740','#8d984f','#657c3c']:['#496838','#58733a','#637c3e']))}}));
