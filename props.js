const itemInfo = {
  Bread:'A warm loaf from the inn.', Gold:'A gold sovereign.', Potion:'Restores lost health.',
  Key:'A little brass key.', Candle:'A beeswax taper.', Book:'An illuminated book of hours.'
};

function itemIcon(k,x,y) {
  const P=(p,c)=>poly(p.map(([a,b])=>[x+a,y+b]),c,ink);
  if(k==='Bread'){
    P([[-6,-1],[-6,-4],[-3,-7],[2,-7],[5,-5],[6,-2],[3,0],[-4,0]],'#bb7033');
    line(x-4,y-4,x-2,y-6,'#f6c67a'); line(x-1,y-3,x+1,y-6,'#f6c67a');
    line(x+2,y-3,x+3,y-5,'#eeb570'); box(x-3,y-1,6,1,'#915027');
  }else if(k==='Potion'){
    P([[-2,-9],[2,-9],[2,-5],[4,-3],[3,0],[-3,0],[-4,-2],[-2,-5]],'#ae2753');
    box(x-1,y-8,3,2,'#e4c790'); box(x-2,y-3,2,2,'#f681ae'); box(x+1,y-2,2,1,'#eb5477');
  }else if(k==='Key'){
    oval(x-3,y-5,3,3,ink); oval(x-3,y-5,2,2,'#d7a33d');
    box(x-4,y-6,2,2,'#36261b'); line(x-1,y-4,x+5,y-2,ink); line(x-1,y-5,x+5,y-3,'#f6d268');
    box(x+3,y-3,1,3,'#d8a547'); box(x+5,y-3,1,2,'#d8a547');
  }else if(k==='Candle'){
    oval(x,y-1,4,2,ink); oval(x,y-1,3,1,'#c39039');
    box(x-2,y-7,4,7,ink); box(x-1,y-7,2,6,'#ecd7a1');
    box(x,y-10,1,3,'#e98939'); box(x,y-8,1,1,'#ffec8b');
  }else if(k==='Book'){
    P([[-7,-4],[-5,-7],[0,-6],[4,-7],[8,-2],[7,0],[1,-1],[-5,0]],'#6f2937');
    poly([[x-6,y-4],[x-4,y-7],[x,y-6],[x+3,y-7],[x+7,y-3],[x+1,y-2],[x-4,y-2]],'#e5d293');
    line(x,y-5,x+1,y-3,'#9a7750'); line(x-4,y-5,x-2,y-5,'#805636'); line(x+2,y-5,x+4,y-5,'#805636');
    box(x-4,y-4,2,1,'#ac8561'); box(x+4,y-4,2,1,'#ac8561');
  }else{
    for(const [a,b] of [[-3,-1],[3,-2],[0,0]]){
      oval(x+a,y+b-2,3,2,ink); oval(x+a,y+b-2,2,1,'#cd973e');
      box(x+a-1,y+b-3,2,1,'#ffe080'); box(x+a,y+b-1,2,1,'#8c5a22');
    }
  }
}
function timber(x,y,w,d,z) {
  const a=x-Math.floor(w/2), b=y-d;
  const p=(u,v,h)=>project(a+u,b+v,h);
  for (const [u,v] of [[2,2],[w-2,2],[2,d-1],[w-2,d-1]]) {
    poly([p(u-1,v,z),p(u+2,v,z),p(u+2,v,0),p(u-1,v,0)],'#694123',ink);
    line(...p(u,v,z-2),...p(u,v,2),'#b78047');
  }
  poly([p(0,d,z),p(w,d,z),p(w,d,z-3),p(0,d,z-3)],'#53301d',ink);
  poly([p(w,0,z),p(w,d,z),p(w,d,z-3),p(w,0,z-3)],'#64391f',ink);
  poly([p(0,0,z),p(w,0,z),p(w,d,z),p(0,d,z)],'#a66e40',ink);
  for(let j=1;j<d;j++){
    const n=hash(w,j);
    line(...p(1,j,z),...p(w-1,j,z),j%4===0?'#573822':j%4===1?'#b7834b':'#95613b');
    line(...p(3+n%3,j,z),...p(w-4-n%5,j,z),j%4===0?'#63422b':'#a87344');
  }
  line(...p(1,1,z),...p(w-1,1,z),'#d19a62');
  line(...p(w-1,2,z),...p(w-1,d-1,z),'#c58b52');
}
function vial(x,y,c) {
  box(x-1,y-7,3,4,ink); box(x,y-7,1,4,'#c5c0ae');
  oval(x,y-2,4,3,ink); oval(x,y-2,3,2,c);
  box(x-2,y-3,2,1,'#eeefd2'); box(x,y-1,2,1,'#312933');
}
function flame(x,y,clock) {
  const sway=(Math.floor(clock/95)+x)%3-1;
  poly([[x-4,y],[x-4,y-3],[x-2,y-5],[x+sway,y-9],[x+1,y-5],[x+3,y-7],[x+4,y-3],[x+3,y+1]],'#a94329',ink);
  poly([[x-3,y],[x-2,y-4],[x+sway,y-6],[x+1,y-3],[x+3,y-4],[x+3,y]],'#f58f2d');
  poly([[x-2,y],[x,y-4],[x+1,y-1],[x+2,y-2],[x+2,y+1]],'#ffe992');
  box(x-2,y+1,5,1,'#d75922');
}
function door(o,cut) {
  let {x,y}=o;
  if(cut && o.open) {
    line(x-7,y-2,x-7,y-10,'#402617');
    line(x-7,y-10,x-12,y-15,'#9e6b3e');
    return;
  }
  arch(x-2,y,22,24,'#b8a586');
  arch(x-2,y,17,21,'#251d17');
  if(o.open){
    poly([[x-10,y-2],[x-10,y-17],[x-16,y-22],[x-17,y-9]],'#743f25',ink);
    line(x-13,y-18,x-14,y-8,'#b88149'); box(x-15,y-12,1,1,'#ffcf72');
  }else{
    arch(x-2,y-1,15,20,'#764829');
    for(let i=-8;i<=4;i+=3) line(x+i,y-14,x+i,y-2,i%2?'#382519':'#aa7344');
    for(const j of [6,13]) line(x-8,y-j,x+4,y-j,'#303135');
    box(x+1,y-9,3,2,'#d7ac51'); box(x+1,y-9,1,1,'#fff09e');
  }
  line(x-12,y,x+10,y,'#1e1a18');
  line(x-10,y+1,x+8,y+1,'#afa28c');
}
function well(x,y,clock) {
  const rim=(a,b)=>[[x-a,y-b-4],[x-a+5,y-b-10],[x+a-5,y-b-10],[x+a,y-b-4],[x+a,y-b+3],[x+a-5,y-b+8],[x-a+5,y-b+8],[x-a,y-b+3]];
  oval(x+3,y+4,22,7,'rgba(0,0,0,.36)');
  poly(rim(21,0),'#756c61',ink);
  poly(rim(21,6),'#aa9d84',ink);
  poly(rim(17,6),'#244747','#3c3933');
  poly(rim(14,6),'#346671','#22363d');
  for(let i=-16;i<=16;i+=6){
    line(x+i,y+3,x+i,y+7,'#4b4137'); box(x+i-1,y+4,3,1,'#958b75');
  }
  const phase=Math.floor(clock/170);
  for(let i=0;i<20;i++){
    const n=hash(i,phase%12), a=n%25-12, b=(n>>>8)%8-10;
    box(x+a,y+b,1+n%3,1,i%4===0?'#b7d8c0':'#54868f');
  }
  wall(x+2,y-3,5,9,false,5);
  oval(x-4,y-14,7,3,ink); oval(x-4,y-15,6,2,'#bdaf90'); oval(x-4,y-15,4,1,'#5690a4');
  box(x-5,y-19,1,6,'#9fd9d3'); box(x-3,y-17,1,4,'#75bbc0'); box(x-6,y-18,1,1,'#d0e7d6');
}
function foliage(x,y,salt) {
  const r=rng(salt);
  oval(x,y,12,4,'rgba(18,22,13,.47)');
  for(let i=0;i<110;i++){
    const a=(r()-.5)*22,b=(r()-.5)*13;
    if(a*a/121+b*b/42>1) continue;
    box(x+a,y-4+b,2,1,['#273920','#40552b','#5e7836','#7f8943','#96a34c'][i%5]);
    if(i%19===0) box(x+a,y-5+b,1,1,['#c47178','#e8c577','#7f71ae'][salt%3]);
  }
}

function prop(o,t) {
  const x=Math.round(o.x), y=Math.round(o.y);
  if(o.k==='folk'||o.k==='hero'){person(x,y,o);return;}
  if(o.k==='tree'){g.drawImage(trees[o.variant],x-42,y-63);return;}
  if(o.k==='shrub'){foliage(x,y,o.variant);return;}
  if(o.k==='well'){well(x,y,t);return;}
  if(o.k==='item'){itemIcon(o.item,x,y-(o.z||0));return;}
  if(o.k==='wall'){g.drawImage(o.sprite,x-25,y-23);return;}
  if(o.k==='pillar'){
    const h=o.height||15;
    wall(x-4,y-5,8,4,false,8); wall(x-3,y-4,6,h,false,6); wall(x-5,y-5,10,h+3,false,8);
    return;
  }
  if(o.k==='torch'){
    line(x,y,x-5,y-15,ink); line(x+1,y,x-4,y-15,'#997045');
    poly([[x-9,y-17],[x,y-17],[x-3,y-13],[x-6,y-13]],'#667074',ink);
    flame(x-5,y-18,t);
    return;
  }
  if(o.k==='hearth'){
    wall(x-12,y-13,25,21,false,15); arch(x-4,y-4,19,15,'#282022');
    poly([[x-15,y-4],[x+8,y-4],[x+12,y],[x-11,y]],'#696257',ink);
    for(const i of [-8,-3,2]) flame(x+i,y-5,t+i*13);
    return;
  }
  if(o.k==='table'||o.k==='altar'){
    const isAltar=o.k==='altar';
    timber(x,y,isAltar?32:31,14,9);
    if(isAltar){
      poly([[x-16,y-23],[x-2,y-23],[x-2,y-9],[x+1,y-7],[x-13,y-7],[x-16,y-9]],'#d2ba89','#513a29');
      line(x-15,y-21,x-15,y-10,'#fff0be'); line(x-14,y-10,x-4,y-10,'#9b6041');
      vial(x-15,y-15,'#c14e4b'); vial(x+1,y-15,'#487abc');
    }else{
      vial(x-17,y-16,'#437a97');
      oval(x+1,y-12,4,2,ink); oval(x+1,y-12,3,1,'#b4a791'); box(x,y-12,3,1,'#7b543b');
    }
    return;
  }
  if(o.k==='pew'||o.k==='chair'){
    const w=o.k==='pew'?22:10;
    timber(x,y,w,6,5);
    const a=x-Math.floor(w/2);
    poly([project(a,y-6,12),project(a+w,y-6,12),project(a+w,y-6,6),project(a,y-6,6)],'#714522',ink);
    line(...project(a+1,y-6,11),...project(a+w-1,y-6,11),'#c78c51');
    for(const i of o.k==='pew'?[3,8,13,18]:[3,6]) line(...project(a+i,y-6,10),...project(a+i,y-6,7),'#452a1c');
    return;
  }
  if(o.k==='shelf'){
    timber(x,y,22,8,15);
    for(let j=0;j<2;j++){
      const b=y-18+j*7,a=x-22+j*3;
      box(a,b,21,6,'#311c15');
      for(let i=1;i<20;i+=3){
        const c=['#ae4d42','#a2793a','#476773','#6e7651'][hash(i,j)%4];
        box(a+i,b+1+(i%2),2,4-(i%2),c); box(a+i,b+4,2,1,'#e1b065');
      }
      box(a,b+5,22,1,'#b07a43');
    }
    return;
  }
  if(o.k==='chest'||o.k==='crate'){
    timber(x,y,15,9,7);
    poly([[x-15,y-8],[x+1,y-8],[x+3,y-3],[x-12,y-3]],'#804c2b',ink);
    line(x-11,y-7,x-8,y-4,'#b4783e'); line(x-3,y-7,x,y-4,'#b4783e');
    box(x-6,y-7,3,3,'#daaa52'); box(x-5,y-6,1,1,ink); return;
  }
  if(o.k==='barrel'){
    oval(x,y-5,6,7,ink); oval(x,y-5,5,6,'#76502e');
    for(const i of [-3,0,3]) line(x+i,y-10,x+i,y-1,i===0?'#aa7647':'#4b3525');
    oval(x,y-11,5,3,ink); oval(x,y-11,4,2,'#aa7a4e'); line(x-2,y-11,x+2,y-11,'#57402c');
    for(const i of [3,7]) line(x-4,y-i,x+4,y-i,'#a09780');
  }
}
