const bestiary = {
  rat:{name:'Crypt Rat',hp:8,atk:5,speed:40,reach:12,windup:340,recovery:830,xp:5,gold:3},
  guard:{name:'Skeletal Guard',hp:19,atk:8,speed:29,reach:16,windup:520,recovery:990,xp:13,gold:6,drop:'Potion'},
  wolf:{name:'Timber Wolf',hp:15,atk:7,speed:53,reach:14,windup:300,recovery:860,xp:9,gold:4},
  highwayman:{name:'Briar Highwayman',hp:22,atk:9,speed:37,reach:17,windup:440,recovery:960,xp:14,gold:7},
  brigand:{name:'Briar Highwayman',hp:19,atk:7,speed:33,reach:64,ranged:true,windup:690,recovery:1580,xp:14,gold:7},
  captain:{name:'Bandit Captain',hp:56,atk:13,speed:32,reach:19,windup:530,recovery:950,xp:30,gold:27},
  warden:{name:'Bone Warden',hp:37,atk:11,speed:25,reach:19,windup:630,recovery:1050,xp:22,gold:10}
};
const encounters = {crypt:[
  ['rat-west','rat',[[104,176],[120,164],[131,173],[108,185]]],
  ['rat-east','rat',[[235,194],[253,184],[254,205],[234,200]]],
  ['rat-hall','rat',[[159,116],[180,111],[181,126],[159,127]]],
  ['bone-guard','guard',[[201,144],[214,146],[202,174],[193,151]]],
  ['bone-warden','warden',[[304,62],[322,59],[317,71],[293,68]]]
],briarwood:[
  ['wolf-bank','wolf',[[335,358],[349,348],[357,361],[337,370]]],
  ['wolf-bridge','wolf',[[460,383],[472,376],[485,393],[458,398]]],
  ['wolf-east','wolf',[[749,396],[766,405],[768,387]]],
  ['briar-blade','highwayman',[[584,357],[604,365],[588,377]]],
  ['briar-bow','brigand',[[638,352],[656,360],[644,375]]],
  ['bandit-captain','captain',[[609,260],[623,263],[628,277],[605,273]]]
]};
let enemies=[], engagement=null, effects=[], slash=null;
let projectiles=[], sparks=[];
let playTime=0,strikeAt=0,swings=0,repathAt=0;
const meleeReach=18;
function resetCombat() {
  engagement=null; effects=[]; slash=null; strikeAt=0; swings=0; repathAt=0;
  projectiles=[];sparks=[];
  enemies=(encounters[state.zone]||[]).filter(([id])=>!state.flags.defeated[id]).map(([id,kind,patrol])=>({
    k:'enemy',id,kind,patrol,...bestiary[kind],
    b:roomAt(state.zone,...patrol[0]),
    maxHp:bestiary[kind].hp,
    x:patrol[0][0],y:patrol[0][1],dir:2,walk:0,waypoint:1,hit:0,wind:0,ready:0,impact:0,
    pick:kind==='rat'||kind==='wolf'?[-16,-17,33,21]:[-19,-36,39,40]
  }));
}
function floatText(msg,x,y,color=goldText,edge=ink) {
  effects.push({msg,x,y,color,edge,start:clock});
}
function moveEnemy(o,x,y,step) {
  const dx=x-o.x,dy=y-o.y,distance=Math.hypot(dx,dy);
  if(distance<.1) return;
  setDirection(o,dx,dy);
  const mx=o.x+dx/distance*Math.min(step,distance),my=o.y+dy/distance*Math.min(step,distance);
  const canMove=(x,y)=>!blocked(x,y)&&(o.k!=='enemy'||roomAt(state.zone,x,y)===o.b);
  if(canMove(mx,o.y)) o.x=mx;
  if(canMove(o.x,my)) o.y=my;
  o.walk=Math.floor(playTime/105)%4;
}
function engage(o) {
  player.combatMode=true;
  engagement=o;
  path=[]; speech=null; pending=null; repathAt=0;
}
function toggleCombat() {
  player.combatMode=!player.combatMode;
  if(engagement) path=[];
  engagement=null;
}
function strike(target) {
  if(!enemies.length||!player.combatMode||overlay||playTime<strikeAt) return;
  if(items[player.equip.weapon]?.ranged){
    strikeAt=playTime+560;
    if(!player.arrows){toast('Out of arrows.',player);return;}
    const [x,y]=aim(target);
    if(launch('arrow',x,y,playerStats().atk)){
      player.arrows--;
      sound('bow');
    }
    return;
  }
  const distance=o=>Math.hypot(player.x-o.x,player.y-o.y);
  const hittable=o=>o.hp>0&&distance(o)<=meleeReach&&!blocked((player.x+o.x)/2,(player.y+o.y)/2);
  const enemy=target ? (hittable(target)?target:null)
    : enemies.filter(hittable).sort((a,b)=>distance(a)-distance(b))[0];
  const dx=enemy?enemy.x-player.x:player.dir===3?-1:player.dir===2?1:0;
  const dy=enemy?enemy.y-player.y:player.dir===1?-1:player.dir===0?1:0;
  setDirection(player,dx,dy);
  slash={x:player.x-3,y:player.y-11,angle:Math.atan2(dy,dx),start:clock};
  sound('sword');
  strikeAt=playTime+410;
  if(!enemy||++swings%7===0){
    floatText('MISS',enemy?.x??player.x,(enemy?.y??player.y)-19,'#e2d1a7');
    sound('miss');
    return;
  }
  damageEnemy(enemy,playerStats().atk);
}
function damageEnemy(enemy,damage){
  sound('hit');
  enemy.hp=Math.max(0,enemy.hp-damage);
  enemy.hit=clock+150;
  floatText('-'+damage,enemy.x,enemy.y-(enemy.kind==='rat'||enemy.kind==='wolf'?23:enemy.kind==='warden'?51:46),'#fff2ba');
  if(enemy.hp) return;
  state.flags.defeated[enemy.id]=true;
  if(engagement===enemy){ engagement=null;path=[]; }
  addDrop('Gold',enemy.x,enemy.y,{gold:enemy.gold});
  const drop=enemy.kind==='captain'?(player.equip.weapon==='Longbow'?'Plate Mail':'Longbow'):enemy.drop;
  if(drop) addDrop(drop,enemy.x+9,enemy.y);
  gainXP(enemy.xp);
}
function aim(target=null,usePointer=true){
  const wx=mouse.x+cameraX,wy=mouse.y+cameraY;
  const hovered=usePointer&&mouse.shown&&hitting(wx,wy);
  const nearest=enemies.filter(o=>o.hp&&o.b===roomAt(state.zone,player.x,player.y)&&clearShot(o))
    .sort((a,b)=>Math.hypot(a.x-player.x,a.y-player.y)-Math.hypot(b.x-player.x,b.y-player.y))[0];
  const foe=target||(hovered?.k==='enemy'?hovered:nearest);
  if(foe) return [foe.x,foe.y];
  if(usePointer&&mouse.shown&&Math.hypot(wx-player.x,wy-player.y)>3) return [wx,wy];
  const [dx,dy]=[[0,1],[0,-1],[1,0],[-1,0]][player.dir];
  return [player.x+dx*100,player.y+dy*100];
}
function clearShot(o,origin=player){
  const dx=o.x-origin.x,dy=o.y-origin.y,steps=Math.ceil(Math.hypot(dx,dy)/4);
  if(steps>45) return false;
  for(let i=1;i<steps;i++) if(blocked(origin.x+dx*i/steps,origin.y+dy*i/steps)) return false;
  return true;
}
function launch(kind,x,y,damage,origin=player){
  const dx=x-origin.x,dy=y-origin.y,distance=Math.hypot(dx,dy);
  if(distance<.1) return false;
  setDirection(origin,dx,dy);
  projectiles.push({kind,x:origin.x,y:origin.y,dx:dx/distance,dy:dy/distance,damage,hostile:origin.k==='enemy',
    remaining:kind==='fire'?180:155});
  return true;
}
function updateProjectiles(dt){
  const zone=state.zone;
  projectiles=projectiles.filter(p=>{
    if(state.zone!==zone) return false;
    const fire=p.kind==='fire', travel=Math.min(p.remaining,dt*(fire?126:207));
    const steps=Math.ceil(travel/2);
    for(let i=0;i<steps;i++){
      p.x+=p.dx*travel/steps;
      p.y+=p.dy*travel/steps;
      const wall=blocked(p.x,p.y);
      const targets=p.hostile?partyHere():enemies;
      const foe=!wall&&targets.find(o=>o.hp&&Math.hypot(o.x-p.x,o.y-p.y)<(fire?9:7));
      if(wall||foe){
        if(foe&&p.hostile) hurtPartyMember(foe,p.damage);
        else if(foe) damageEnemy(foe,p.damage);
        burst(p.x,p.y-(fire?10:5),fire?'fire':'gold',fire?23:6);
        if(fire) sound('burst');
        else if(!foe) sound('miss');
        return false;
      }
    }
    p.remaining-=travel;
    if(p.remaining>0) return true;
    if(fire){burst(p.x,p.y-10,'fire',16);sound('burst');}
    else sound('miss');
    return false;
  });
}
function burst(x,y,kind,count=16){
  for(let i=0;i<count;i++){
    const angle=i*2.399, speed=9+(hash(i,Math.round(x))%31);
    const rising=kind!=='fire';
    sparks.push({x,y,kind,start:clock,life:350+(i*47)%430,
      vx:Math.cos(angle)*speed*(rising?.57:1),vy:Math.sin(angle)*speed-(rising?30:5),i});
  }
}
function drawProjectiles(){
  for(const p of projectiles){
    const x=p.x-cameraX,y=p.y-cameraY-(p.kind==='fire'?10:5);
    const tail=(d,color)=>line(x-p.dx*d,y-p.dy*d,x,y,color);
    if(p.kind==='fire'){
      for(let i=6;i>=1;i--){
        const d=i*3, r=i<3?2:1;
        box(x-p.dx*d+Math.sin(clock/45+i)*i*.43-r,y-p.dy*d+Math.cos(clock/42+i)*i*.48-r,r*2,r*2,
          ['#ffb144','#ed5b29','#aa432b'][Math.floor((i-1)/2)]);
      }
      oval(x,y,6,5,ink);oval(x,y,5,4,'#df4921');oval(x,y,3,3,'#ff9c2e');oval(x,y,2,2,'#fff4a6');
    }else{
      tail(19,'#5d4936');tail(12,ink);tail(10,'#d6b27a');
      box(x-1,y-1,3,3,ink);box(x,y,1,1,'#f9ecd1');
    }
  }
  sparks=sparks.filter(p=>clock-p.start<p.life);
  for(const p of sparks){
    const age=(clock-p.start)/1000, x=p.x+p.vx*age-cameraX, y=p.y+p.vy*age+20*age*age-cameraY;
    const color=(p.kind==='fire'?['#fff0a2','#fd872d','#e14927']:
      p.kind==='arcane'?['#ffe38c','#a0f3e7','#4db3ac']:['#fff4c1','#ffdc76','#c9873f'])[p.i%3];
    box(x,y,p.i%5===0&&age<.32?2:1,1,color);
    if(p.i%5===0&&age<.24) box(x+1,y-1,1,3,color);
  }
}
function hurtPartyMember(member,attack){
  const damage=Math.max(1,attack-playerStats(member).def);
  member.hp=Math.max(0,member.hp-damage);
  sound('hit');
  floatText('-'+damage,member.x,member.y-30,'#ff8572');
  if(!member.hp&&member===player){rescue();return true;}
  return false;
}
function updateCombat(dt) {
  if(overlay||!enemies.length) return;
  playTime+=dt*1000;
  if(engagement){
    if(Math.hypot(engagement.x-player.x,engagement.y-player.y)<=meleeReach&&
      !blocked((engagement.x+player.x)/2,(engagement.y+player.y)/2)) {
      path=[];
      strike(engagement);
    }else if(playTime>=repathAt){
      route(engagement.x,engagement.y);
      repathAt=playTime+210;
    }
  }
  for(const o of enemies){
    if(!o.hp) continue;
    o.walk=0;
    const [ox,oy]=o.patrol[0];
    const territory=member=>roomAt(state.zone,member.x,member.y)===o.b&&
      (o.kind==='warden'?member.y<84:Math.hypot(member.x-ox,member.y-oy)<(o.b?90:82));
    const target=o.wind?o.target:partyHere().filter(member=>member.hp&&territory(member))
      .sort((a,b)=>Math.hypot(a.x-o.x,a.y-o.y)-Math.hypot(b.x-o.x,b.y-o.y))[0];
    const distance=target?Math.hypot(target.x-o.x,target.y-o.y):Infinity;
    const inSight=target&&territory(target)&&clearShot(target,o);
    if(o.wind){
      if(playTime<o.wind) continue;
      o.wind=0; o.ready=playTime+o.recovery; o.impact=playTime+130;
      if(target.hp&&distance<=o.reach+2&&inSight){
        if(o.ranged){launch('arrow',target.x,target.y,o.atk,o);sound('bow');}
        else if(hurtPartyMember(target,o.atk)) return;
      }else {floatText('MISS',target.x,target.y-28,'#e2d1a7');sound('miss');}
      continue;
    }
    if(distance<=o.reach&&inSight){
      setDirection(o,target.x-o.x,target.y-o.y);
      if(playTime>=o.ready){o.wind=playTime+o.windup;o.target=target;}
    }else if(distance<(o.ranged?85:60)&&inSight){
      moveEnemy(o,target.x,target.y,dt*o.speed);
    }else{
      const point=o.patrol[o.waypoint];
      if(Math.hypot(point[0]-o.x,point[1]-o.y)<1) o.waypoint=(o.waypoint+1)%o.patrol.length;
      moveEnemy(o,...o.patrol[o.waypoint],dt*o.speed*.32);
    }
  }
}
function enemyArt(o) {
  const d=o.dir===3?-1:1, lunging=o.impact>playTime;
  const x=Math.round(o.x)+(lunging&&o.dir>=2?d*3:0);
  const y=Math.round(o.y)+(lunging&&o.dir<2?(o.dir===1?-2:2):0);
  const step=[0,2,0,-2][o.walk],flash=o.hit>clock;
  const P=(points,color)=>poly(points.map(([a,b])=>[x+a*d,y+b]),flash?'#fff6d8':color,ink);
  const L=(a,b,c,e,color)=>line(x+a*d,y+b,x+c*d,y+e,color);
  const D=(a,b,color)=>box(x+a*d,y+b,1,1,color);
  const bone='#b0a38d', gleam='#eee2be';
  if(o.kind==='wolf'){
    oval(x,y+1,17,4,'#2c382f');
    P([[-9,-7],[-16,-10],[-21,-7],[-17,-5],[-10,-4]],'#61646a');
    for(const [a,b] of [[-10,step],[3,-step]]){
      P([[a-3,-7],[a+1,-7],[a+1,-4],[a+b+2,1],[a+b-2,1],[a-3,-3]],'#515760');
      L(a-1,-4,a+b,0,'#a7a59a');
    }
    P([[-13,-5],[-13,-10],[-8,-14],[0,-12],[6,-14],[10,-7],[4,-4],[-4,-6],[-10,-3]],'#7c8181');
    P([[-12,-10],[-8,-13],[-3,-11],[1,-10],[4,-12],[3,-8],[-6,-8]],'#b5b7a7');
    const h=o.wind?-2:0;
    P([[5,-10+h],[5,-17+h],[10,-14+h],[13,-16+h],[14,-10+h],[20,-7+h],[18,-4+h],[10,-5+h]],'#8e9892');
    L(10,-8+h,17,-6+h,'#d1cdb6');D(13,-10+h,'#ffd589');D(19,-7+h,ink);
    return;
  }
  if(['highwayman','brigand','captain'].includes(o.kind)){
    const role=o.kind==='captain'?'captain':'brigand';
    person(x,y,{...o,role,combatMode:!!o.wind||lunging,
      equip:{weapon:o.ranged?'Longbow':'Tempered Blade',shield:role==='captain'?'Kite Shield':null}});
    if(flash) line(x-10,y-16,x+8,y-16,'#efd1a3');
    return;
  }
  if(o.kind==='rat'){
    const h=o.wind?-2:lunging?1:0,bob=Math.abs(step)/2;
    oval(x,y+1,10,3,'#27232b');
    L(-6,-3,-12,-3,ink);L(-12,-3,-16,0,ink);
    L(-6,-4,-12,-4,'#7c4e52');L(-12,-4,-16,-1,'#926468');
    P([[-8,-2],[-8,-6],[-4,-9-bob],[1,-8-bob],[5,-5],[6,-1],[1,0],[-5,0]],'#685158');
    P([[1,-5],[2,-9+h],[5,-10+h],[7,-7+h],[11,-4+h],[9,-2+h],[4,-2+h]],'#8c6c62');
    L(-7,-5,-3,-7-bob,'#b38b7b');L(-3,-7-bob,0,-6,'#aa8075');
    L(-4,-2,-6+step,1,ink);L(3,-2,4-step,1,ink);
    D(6,-6+h,'#ff815f');D(10,-4+h,'#dcb79d');
    if(o.wind){D(8,-2+h,gleam);D(10,-2+h,gleam);}
    return;
  }
  const boss=o.kind==='warden',h=boss?-6:0, arm=o.wind?-7:lunging?5:0;
  oval(x,y+1,boss?12:9,3,'#27232b');
  for(const [a,s] of [[-4,step],[3,-step]]){
    P([[a-1,-12],[a+2,-12],[a+1,-5+s],[a+3,-1+s],[a+3,1+s],[a-1,1+s],[a-2,-3+s]],bone);
    L(a,-10,a,-5+s,gleam);L(a,-4+s,a+1,-1+s,'#797061');
  }
  if(boss){
    P([[-7,-21],[-12,-19],[-12,-8],[-16,-2],[-9,-3],[-7,-1],[-2,-6],[1,-16]],'#672e3d');
    L(-10,-17,-10,-8,'#a84c54');L(-10,-8,-13,-3,'#ad5757');
  }
  P([[-6,-21+h],[-1,-23+h],[5,-20+h],[6,-15],[3,-10],[-4,-11],[-6,-15]],boss?'#57566a':bone);
  for(let i=-19;i<=-13;i+=2) L(-4,i,4,i+1,boss?'#a38862':'#50474b');
  L(-2,-21+h,-1,-12,gleam);
  P([[4,-20+h],[7,-20+h],[10,-16+arm],[12,-15+arm],[11,-12+arm],[8,-13+arm]],boss?'#8b7d6b':bone);
  P([[10,-15+arm],[16,-23+arm],[boss?20:18,-29+arm],[19,-23+arm],[13,-13+arm]],boss?'#ac7650':'#838e94');
  L(12,-15+arm,18,-25+arm,'#ebd6aa');L(9,-17+arm,14,-12+arm,'#af9162');
  if(boss){
    P([[-12,-20],[-9,-23],[-4,-21],[-3,-15],[-5,-9],[-9,-7],[-13,-12]],'#786341');
    L(-11,-18,-9,-11,'#d5ac66'); L(-10,-15,-6,-17,'#efd18c');
  }else L(-6,-20,-8,-13,gleam);
  P([[-8,-28+h],[-5,-30+h],[0,-29+h],[3,-26+h],[2,-23+h],[0,-23+h],[-1,-20+h],[-5,-20+h],[-6,-23+h],[-8,-24+h]],bone);
  L(-6,-27+h,0,-28+h,gleam);L(-5,-24+h,-3,-24+h,ink);D(0,-24+h,ink);
  D(-4,-24+h,boss?'#ff7256':'#e69e64');D(0,-25+h,boss?'#ff7256':'#e69e64');
  L(-4,-22+h,-1,-22+h,ink);
  if(boss){
    P([[-9,-29+h],[-10,-34+h],[-6,-32+h],[-3,-32+h],[0,-35+h],[1,-30+h],[4,-32+h],[3,-28+h]],'#917347');
    L(-8,-30+h,1,-30+h,'#e8b55f');
  }
}
function drawCombatEffects() {
  if(enemies.length){
    for(const o of enemies){
      if(!o.hp||!visible.includes(o)) continue;
      const x=Math.round(o.x)-cameraX,y=Math.round(o.y)-cameraY+(o.kind==='rat'||o.kind==='wolf'?-19:o.kind==='warden'?-40:-34);
      if(o.hp<o.maxHp){
        box(x-9,y,19,4,ink);box(x-8,y+1,17,2,'#513335');
        box(x-8,y+1,Math.ceil(17*o.hp/o.maxHp),2,'#be503e');
      }
      if(o.wind){
        const fy=y-(o.hp<o.maxHp?2:1), fx=x+12;
        box(fx-1,fy-4,3,6,ink);box(fx,fy-3,1,3,'#ffd971');box(fx,fy+1,1,1,'#ffd971');
      }
    }
    if(slash&&clock-slash.start<165){
      const {x,y,angle,start}=slash;
      const a=angle+(clock-start)/165*1.1;
      const point=(rad,r)=>[x-cameraX+Math.cos(a+rad)*r,y-cameraY+Math.sin(a+rad)*r*.67];
      poly([point(-.95,10),point(-.64,16),point(0,22),point(.52,20),point(0,18),point(-.54,14)],'#fff0bf','#9a6332');
    }
  }
  effects=effects.filter(e=>clock-e.start<1050);
  for(const e of effects) lettering(e.msg,Math.round(e.x-cameraX-textWidth(e.msg)/2),
    Math.round(e.y-cameraY-(clock-e.start)/62),e.color,1,e.edge);
}
