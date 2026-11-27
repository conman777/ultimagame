import { itemDef } from '../data/items';
import { art, box, ink, line, oval, poly } from '../engine/canvas';
import { hash, rng } from '../random';
import type { Actor, Npc, NpcRole, Point } from '../types';
import { lettering } from './text';

const costumes = {
  hero: ['#4a1119','#821c2b','#be2936','#f05b50','#574027','#b17c39','#f5c46d'],
  guard:['#142331','#294454','#426b80','#6e9aab','#34353a','#686a70','#a3a4a3'],
  monk: ['#322118','#61432b','#946840','#bb905f','#674121','#a77a48','#d4a871'],
  ranger:['#102d27','#255a42','#417852','#9ebd73','#2d3225','#8e6342','#dea874'],
  smith:['#2a262c','#503f3d','#865d43','#ba8b5d','#382921','#775440','#cca876'],
  herbalist:['#2d213b','#4e375c','#72517e','#c09cbf','#321f29','#542f4a','#d3a16d'],
  brigand:['#291b23','#503039','#774536','#ac7762','#3f2421','#574032','#c99660'],
  captain:['#2d1824','#53253c','#813b4e','#d79559','#463b34','#786a59','#e9b260'],
  host: ['#203426','#325a3d','#578453','#8ba16a','#3f2618','#72432a','#b27a4b']
};

export function person(x: number,y: number,o: Actor,showcase=false) {
  x=Math.round(x); y=Math.round(y);
  const role=o.role || 'hero', colors=costumes[role];
  const [deep,shade,cloth,glint,root,hair,gold]=colors;
  const turn=o.dir===3?-1:1, back=o.dir===1&&!showcase;
  const step=o.combatMode&&!o.walk?2:[0,2,0,-2][o.walk||0], bob=Math.abs(step)?1:0;
  const armored=['hero','guard','captain'].includes(role)||o.equip?.armor==='Plate Mail';
  const X=(a: number)=>x+turn*a, Y=(b: number)=>y+b;
  const P=(p: readonly Point[],c: string,edge: string | null=ink)=>poly(p.map(([a,b])=>[X(a),Y(b)]),c,edge??undefined);
  const L=(a: number,b: number,c: number,d: number,color: string)=>line(X(a),Y(b),X(c),Y(d),color);
  const D=(a: number,b: number,c: string)=>box(X(a),Y(b),1,1,c);
  if(!showcase) {
    oval(x+2,y,9,3,'rgba(16,13,12,.48)');
    oval(x+1,y,6,2,'rgba(13,11,10,.50)');
  }
  for(const [a,s] of [[-4,step],[2,-step]]){
    P([[a-3,-10],[a+2,-10],[a+3,-5+s],[a+4,-1+s],[a+2,1+s],[a-2,s],[a-2,-4+s]],
      armored?'#6d7885':shade);
    L(a-1,-7,a,-2+s,armored?'#c6d1ca':glint);
    L(a+1,-1+s,a+3,-1+s,'#393234');
  }
  P([[-10,-20+bob],[-5,-22+bob],[0,-21+bob],[4,-17],[4,-10],[7,-5],[4,-4],[1,-5],[-1,-4],[-6,-7],[-9,-11]],shade);
  P([[-9,-19+bob],[-6,-21+bob],[-3,-17],[-3,-11],[1,-6],[-1,-5],[-6,-8],[-8,-11]],cloth,null);
  L(-8,-18,-7,-11,glint); L(-7,-11,-4,-8,glint);
  L(-5,-17,-4,-11,deep); L(-2,-12,3,-6,deep);
  if(role==='monk'){
    P([[-6,-20],[-1,-22],[4,-19],[6,-10],[8,-4],[5,-2],[0,-3],[-3,-6],[-4,-11]],cloth);
    L(-2,-15,3,-13,'#dab87c'); D(3,-12,'#c0955d'); L(3,-12,4,-6,shade);
  }else{
    P([[-6,-20+bob],[-1,-22+bob],[5,-19],[6,-15],[4,-11],[1,-8],[-3,-10],[-5,-14]],armored?'#828d99':cloth);
    P([[-5,-18],[-2,-20],[3,-17],[4,-14],[2,-12],[-1,-12]],armored?(back?cloth:'#bdc7c9'):glint,null);
    L(-4,-17,1,-14,armored?'#f3e9cc':shade);
    L(-2,-12,3,-11,'#3f2819'); D(1,-11,'#fcce74'); D(2,-11,'#a27539');
    if(armored){
      L(0,-16,3,-14,'#f8f5e8');
      L(4,-16,3,-13,'#55616e');
      D(-5,-19,'#e0a64f');
    }else{
      P([[-3,-17],[1,-17],[3,-15],[2,-7],[-2,-7],[-2,-13]],'#b2a181','#423325');
      L(-2,-13,1,-13,'#e2c79b');
    }
  }
  P([[2,-19],[5,-19],[7,-16],[8,-13],[7,-11],[5,-12],[5,-15]],armored?'#8998a7':cloth);
  D(5,-18,armored?'#f1e5ce':glint); D(7,-12,'#dc9f69'); D(6,-12,'#f5bf83');
  if(role==='ranger'){
    P([[-11,-8],[-16,-25],[-12,-27],[-7,-13],[-7,-8]],'#774b30');
    for(const i of [-15,-13,-11]){L(i,-24,i-2,-30,'#e8d4a4');D(i-2,-30,'#fff0b5');}
    L(-6,-20,3,-12,'#533821');D(1,-13,'#ffe2a6');
  }
  if(itemDef(o.equip?.weapon)?.ranged){
    const reach=o.combatMode?13:8;
    P([[reach-2,-23],[reach+4,-20],[reach+7,-14],[reach+6,-8],[reach,-3],
      [reach+3,-9],[reach+5,-14],[reach+3,-18]],'#a76b3d');
    L(reach-2,-22,reach,-4,'#dec99c');
    L(reach+2,-20,reach+5,-16,'#f5c17c');
    D(reach+5,-13,'#f1b96e');
  }else if(o.equip?.weapon){
    const blade=o.equip.weapon==='Blessed Blade'?'#e6bd6a':o.equip.weapon==='Steel Sword'?'#c5dadd':'#82a7c6';
    if(o.combatMode){
      P([[6,-13],[13,-13],[21,-17],[20,-14],[14,-10],[6,-10]],blade);
      L(9,-12,19,-15,'#fff4cd');
    }else{
      P([[5,-11],[10,-16],[14,-22],[14,-19],[10,-12],[8,-9]],blade);
      L(8,-12,13,-20,'#f8f6dc');
    }
    L(6,-13,10,-10,'#140d09'); L(6,-12,9,-10,'#f1b94f'); D(5,-10,'#c58a3a');
  }else if(role==='guard'){
    L(8,0,10,-27,ink); L(9,0,11,-27,'#a87847');
    P([[10,-23],[9,-27],[11,-29],[12,-25],[15,-25],[14,-22],[11,-21]],'#aebac4');
    L(11,-27,10,-24,'#f5f2df'); D(13,-24,'#f5f2df');
  }
  if(showcase||role==='guard'||o.combatMode&&o.equip?.shield){
    P([[-9,-18],[-5,-16],[-4,-12],[-5,-8],[-8,-5],[-11,-8],[-12,-15]],o.equip?.shield==='Oak Shield'?'#92613b':'#5b748f');
    L(-11,-14,-9,-17,'#ebe1a8'); L(-11,-13,-10,-9,'#b9cdd2'); L(-10,-8,-8,-6,'#b5a471');
    D(-8,-13,'#f4cb61'); D(-7,-12,'#f4cb61'); D(-8,-11,'#f4cb61'); D(-9,-12,'#f4cb61');
  }
  const top=-27+bob;
  P([[-11,top+1],[-9,top-1],[-5,top-1],[-2,top+1],[-1,top+4],[-2,top+7],[-4,top+9],[-7,top+8],[-10,top+6]],root);
  if(role==='guard'||role==='captain'){
    P([[-10,top+2],[-8,top],[-5,top],[-2,top+2],[-2,top+6],[-6,top+5],[-9,top+6]],'#8b9aa4',null);
    L(-9,top+2,-6,top+1,'#edeadc'); L(-8,top+4,-3,top+5,'#303744');
  }else if(role==='host'){
    P([[-11,top+2],[-9,top],[-5,top-1],[-2,top+1],[-3,top+3],[-6,top+2],[-9,top+6],[-11,top+5]],'#d8c3a1');
    L(-9,top+2,-6,top+1,'#fff0c5');
  }else if(['monk','ranger','brigand','herbalist'].includes(role)){
    P([[-10,top+2],[-9,top],[-6,top],[-3,top+2],[-2,top+5],[-6,top+3],[-8,top+8],[-10,top+6]],shade,null);
    L(-9,top+1,-6,top+1,glint);
  }else{
    P([[-10,top+2],[-8,top],[-5,top],[-3,top+2],[-4,top+4],[-7,top+3],[-8,top+7],[-10,top+5]],hair,null);
    L(-9,top+2,-7,top+1,gold); D(-6,top+1,gold); D(-9,top+5,gold);
  }
  if(!back){
    P([[-7,top+4],[-3,top+3],[-2,top+5],[-3,top+6],[-3,top+7],[-5,top+8],[-7,top+6]],'#d89b67',null);
    D(-5,top+4,'#f5c38d'); D(-3,top+5,'#512e24'); D(-3,top+6,'#f2b882'); D(-5,top+7,'#a75a40');
    if(role==='monk') L(-6,top+7,-4,top+8,'#b19e82');
    if(role==='guard') L(-6,top+7,-4,top+8,'#82919a');
  }
  if(role==='captain'){
    P([[-10,top+1],[-8,top-2],[-5,top-3],[-2,top-2],[1,top+1],
      [0,top+5],[-2,top+7],[-7,top+7],[-10,top+4]],'#857f80');
    L(-9,top+1,-5,top-1,'#ead1a3');L(-10,top+3,0,top+3,'#423238');
    L(-7,top+4,-3,top+4,ink);D(-3,top+3,'#e6a55e');
    P([[-9,top-1],[-12,top-5],[-17,top-5],[-13,top-8],[-9,top-7],[-6,top-2]],'#8b3542');
    L(-14,top-6,-10,top-6,'#d66b58');
    L(-4,-19,0,-17,'#d7b277');L(3,-18,6,-16,'#d7b277');
  }
  if(role==='ranger'||role==='brigand'){
    P([[-11,top+5],[-12,top+1],[-9,top-3],[-4,top-3],[0,top+1],[-2,top+3],[-6,top+2],[-8,top+5],[-8,top+8]],shade);
    L(-10,top+1,-7,top-2,glint);D(-4,top-2,cloth);
  }
}

function portrait(role: NpcRole) {
  const [deep,shade,cloth,glint,root,hair,gold]=costumes[role];
  const monk=role==='monk', host=role==='host', guard=role==='guard', smith=role==='smith';
  return art(58,70,()=>{
    poly([[0,69],[0,21],[5,10],[13,4],[22,0],[35,0],[45,5],[53,13],[57,23],[57,69]],'#614422',ink);
    poly([[3,66],[3,22],[8,12],[16,6],[24,3],[34,3],[44,8],[51,15],[54,24],[54,66]],'#d0aa62','#382315');
    poly([[6,63],[6,22],[10,14],[18,9],[25,6],[33,6],[42,10],[48,16],[51,25],[51,63]],'#262a29',ink);
    const r=rng(monk?832:host?451:672);
    for(let i=0;i<230;i++){
      const x=8+Math.floor(r()*42),y=14+Math.floor(r()*49);
      if(y>18 || (x>15&&x<44)) box(x,y,1,1,monk?(i%3?'#30342d':'#484336'):
        guard?(i%3?'#303741':'#444750'):(i%3?'#43352a':'#514232'));
    }
    poly([[7,64],[10,57],[15,53],[21,51],[23,45],[36,44],[38,50],[47,54],[51,60],[51,64]],shade,ink);
    poly([[11,63],[14,57],[24,52],[31,59],[38,51],[46,55],[49,63]],cloth);
    for(let y=57;y<=62;y++) for(let x=13;x<48;x++) {
      if((x+y)%5!==0 || (x<18&&y<60) || (x>44&&y<58)) continue;
      box(x,y,1,1,glint);
    }
    poly([[23,43],[35,43],[35,50],[39,53],[31,58],[22,53],[25,49]],'#a36a4b','#513027');
    poly([[13,33],[13,22],[18,15],[23,12],[34,11],[41,15],[44,22],[44,36],[40,47],[37,51],[25,53],[19,48]],root,ink);
    poly([[18,25],[22,19],[29,18],[37,20],[40,24],[42,32],[42,40],[37,47],[30,51],[24,48],[20,42],[17,35]],'#c58b61','#412c23');
    poly([[21,25],[26,21],[33,20],[38,23],[40,27],[38,31],[41,34],[37,41],[35,45],[31,47],[25,43],[24,39],[20,34]],'#dca676');
    poly([[32,27],[39,27],[41,31],[41,39],[36,46],[31,49],[26,47],[31,44],[37,38],[35,34]],'#af6e51');
    poly([[23,24],[27,22],[34,22],[36,24],[32,26],[24,27]],'#e8b88c');
    poly([[20,31],[22,29],[26,28],[29,30],[27,33],[22,33]],'#9b6148');
    poly([[32,30],[35,28],[38,29],[40,31],[38,33],[34,33]],'#8e5742');
    line(22,29,27,29,root); line(34,29,38,29,root);
    line(22,32,27,31,'#e8ccab'); line(35,31,39,32,'#dec4a2');
    box(25,31,2,2,host?'#3b4936':'#3e3127'); box(36,31,2,2,'#3e3127');
    box(26,31,1,1,'#eed0a4'); box(37,31,1,1,'#eed0a4');
    poly([[30,31],[31,33],[31,36],[34,38],[32,40],[28,39],[27,37]],'#dfa77a');
    line(30,32,29,37,'#f2c599'); line(30,39,33,39,'#85513d');
    line(27,43,33,43,'#683e37'); box(28,44,4,1,'#e6a17b');
    line(26,46,31,47,'#bc805f'); box(30,47,4,1,'#e2a57b');
    if(monk||guard||smith){
      poly([[21,37],[23,40],[28,41],[33,40],[36,38],[40,37],[39,45],[35,50],[30,52],[24,48]],monk?'#927c66':'#5f4537');
      line(22,41,25,46,monk?'#b9aa8c':'#966f50'); line(27,46,30,50,monk?'#d3c0a0':'#886349');
      line(33,45,34,49,monk?'#ad977e':'#926c51'); line(27,43,33,43,'#492e23');
      box(29,44,3,1,'#be8264');
    }
    if(monk){
      poly([[12,31],[15,20],[20,15],[28,11],[37,13],[43,18],[45,29],[40,23],[35,19],[27,19],[20,24],[18,37],[16,44]],shade,ink);
      line(16,29,18,21,glint); line(18,21,24,16,glint); line(26,15,34,15,'#cba374');
      line(40,19,43,25,deep);
      for(let i=0;i<14;i++){
        const x=24+i,y=43+hash(i,82)%5;
        box(x,y,1,1,i%3?'#cbb899':'#695143');
      }
      line(29,49,31,51,'#e6cba6');
      line(30,53,32,61,'#cfa461'); box(29,58,6,1,'#e2be74');
    }else if(guard){
      poly([[13,30],[15,20],[20,14],[31,11],[39,14],[44,22],[43,33],[40,28],[35,26],[19,27],[17,32]],'#637684',ink);
      line(16,24,21,17,'#cdd5ce'); line(21,17,31,14,'#e1ddc5'); line(32,14,39,17,'#a9b5ae');
      box(19,24,21,2,'#a2a89a');
      poly([[28,23],[33,22],[34,27],[33,36],[31,40],[29,38],[30,29]],'#8094a1','#35383e');
      line(31,23,32,30,'#e3dfcc'); line(32,30,31,37,'#c3c3ad');
      poly([[10,57],[18,52],[24,54],[21,61],[15,63],[9,63]],'#7b8c96','#3f444e');
      line(11,57,18,54,'#ced0bd'); line(12,61,20,59,'#d9d9c7');
      poly([[38,51],[45,53],[49,57],[50,63],[42,62],[39,57]],'#748393','#384451');
      line(42,54,47,57,'#bcc6c3');
    }else if(role==='ranger'||role==='herbalist'){
      const ranger=role==='ranger';
      poly([[13,46],[11,33],[11,24],[15,16],[23,10],[34,9],[43,15],[46,25],
        [44,35],[42,25],[37,19],[30,17],[23,19],[18,26],[17,36],[20,47]],shade,ink);
      line(13,30,15,20,cloth);line(15,20,23,13,glint);line(23,13,34,12,cloth);
      line(36,13,43,20,glint);line(18,38,19,45,cloth);
      line(21,51,28,59,glint);line(38,51,33,59,glint);
      if(ranger){
        line(48,62,52,35,'#b18957');line(47,59,48,34,'#d9be89');
        box(48,34,4,2,'#ede0a8');box(50,38,3,2,'#e6d49b');
        box(29,59,4,3,'#d9a75e');
      }else{
        oval(30,58,4,4,'#d3aa62');oval(30,58,2,2,'#8bbeb5');
        box(40,39,2,4,'#f0d4aa');
      }
    }else if(smith){
      poly([[13,34],[13,22],[20,15],[28,12],[37,13],[42,19],[44,28],[39,25],
        [36,21],[28,20],[23,22],[18,29],[18,37]],hair,ink);
      line(17,24,23,17,gold);line(26,16,36,16,'#b99363');
      line(20,52,25,59,'#a37a57');line(39,52,36,59,'#c99b67');
      poly([[13,63],[23,55],[29,59],[36,59],[42,54],[48,63]],'#633f2d',ink);
      box(26,58,2,2,'#d2a763');box(36,58,2,2,'#d2a763');
    }else{
      poly([[12,31],[15,19],[19,14],[28,11],[35,12],[41,15],[44,23],[41,26],[37,20],[34,18],[26,21],[20,26],[18,35],[20,44],[18,50],[13,44]],hair,root);
      line(15,30,19,21,gold); line(19,21,30,15,gold); line(32,15,38,17,gold);
      poly([[14,27],[15,20],[20,14],[26,12],[34,12],[41,16],[43,21],[40,22],[34,17],[26,17],[20,20],[17,25],[17,31]],'#c3b396','#59473b');
      line(18,20,24,15,'#f1dfba'); line(24,15,32,14,'#f7e5c2'); line(33,15,40,19,'#e4d1ab');
      line(15,24,15,28,'#eee0b7'); box(19,40,2,3,'#e1ba62'); box(39,41,2,2,'#edc66a');
      poly([[17,54],[21,53],[24,58],[37,58],[41,53],[44,54],[39,63],[21,63]],'#c4a785','#625343');
      line(22,60,37,60,'#ecd4a1'); box(25,62,10,1,'#9f7959');
    }
    line(7,64,50,64,'#785323');
    line(6,66,51,66,'#f1c77b');
    for(const x of [3,54]){
      box(x,26,1,37,'#efc877');
      for(let y=28;y<63;y+=5){box(x-1,y,3,1,'#8f6938');box(x,y+1,1,2,'#ffdd91');}
    }
    for(const x of [5,52]){box(x-1,64,3,3,'#f6d286');box(x,65,1,1,'#a8753b');}
  });
}
export const portraits = Object.fromEntries((['monk','guard','host','ranger','smith','herbalist'] as const).map(role=>[role,portrait(role)]));

export function drawCompanion(o: Npc){
  person(o.x,o.y,o);
  if(o.hp===undefined||!o.combatMode&&o.hp===o.maxHp) return;
  const x=Math.round(o.x),y=Math.round(o.y)-34;
  box(x-10,y,20,4,ink);box(x-9,y+1,18,2,'#513335');
  box(x-9,y+1,Math.ceil(18*o.hp/o.maxHp!),2,'#82ad64');
  if(!o.hp) lettering('Down',x-10,y-10,'#ddd5ad');
}
