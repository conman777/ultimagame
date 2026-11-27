import { describeItem, equipmentSlots, itemDef, itemName, items, reagentStock, tavernStock } from '../data/items';
import { garrick, host, monk } from '../data/npcs';
import { actTwoTitles, questClue, questTitles } from '../data/quests';
import { sound, toggleSound } from '../engine/audio';
import { art, box, buffer, g, ink, line, oval, poly } from '../engine/canvas';
import { toggleCombat } from '../engine/combat';
import { dropItem, eraseChronicle, paperdollMember, restoreChronicle, saveChronicle, toggleChronicle, togglePack, toggleSpellbook, topicReply, unequip, useItem } from '../engine/interaction';
import { learnSpell } from '../engine/magic';
import { session, setOverlay } from '../engine/session';
import { playerStats, receiveItem, state } from '../engine/state';
import { dayPhases, phaseAt } from '../engine/world';
import { hash, rng } from '../random';
import type { House, PartyMember, Point } from '../types';
import { portraits } from './characters';
import { itemIcon } from './props';
import { action, lettering, textWidth, wrapText } from './text';

export function hand(x: number,y: number,active: boolean,combat: boolean) {
  const p=(pts: readonly Point[]): Point[]=>pts.map(([a,b])=>[x+a,y+b]);
  poly(p([[0,0],[3,0],[8,5],[9,3],[11,4],[13,7],[14,7],[18,11],[14,16],[12,15],[9,15],[5,12],[5,10],[7,10],[2,4]]),'#dda87b',ink);
  poly(p([[1,1],[3,1],[9,7],[9,5],[10,5],[14,9],[12,12],[9,12],[6,11],[8,11],[9,10]]),active?'#fff0b9':'#f8d6ad');
  line(x+10,y+8,x+12,y+10,'#a96f52');
  poly(p([[14,8],[18,11],[14,16],[11,13]]),'#cf993c',ink);
  line(x+14,y+9,x+16,y+11,'#ffe58c'); line(x+13,y+12,x+14,y+14,'#8c5a27');
  if(combat){
    for(const d of [-1,1]){
      line(x+17-5*d,y+13,x+17+6*d,y+23,ink);
      line(x+17-4*d,y+13,x+17+5*d,y+22,'#fff0c5');
      line(x+17+2*d,y+22,x+17+6*d,y+18,'#efad52');
    }
  }
}
let gearCacheKey='',gearCache: HTMLCanvasElement | undefined;
function paperArmor(member: PartyMember){
  const ranger=member!==state.player;
  const {armor,shield,weapon,light}=member.equip, key=ranger+'|'+Object.values(member.equip).join('|');
  if(key===gearCacheKey&&gearCache) return gearCache;
  gearCacheKey=key;
  gearCache=art(86,97,()=>{
  const layer=(p: readonly Point[],c: string)=>poly(p,c,ink);
  const metal=armor&&armor!=='Leather Jerkin';
  const steel=armor==='Plate Mail'?'#bfcfd6':metal?'#a2adb0':'#796348';
  // Draped wool, with steel plates kept on a separate silhouette.
  layer([[27,20],[39,17],[56,21],[62,36],[59,50],[63,62],[68,77],[60,82],[53,79],[48,84],[41,80],[35,86],[24,81],[17,84],[18,75],[23,65],[23,53],[20,40]],
    ranger?'#164033':'#641422');
  poly([[27,23],[35,22],[33,34],[29,51],[30,61],[26,75],[21,80],[22,72],[26,60],[24,48],[24,37]],ranger?'#2a724d':'#a52235');
  poly([[49,27],[55,25],[58,34],[56,49],[59,62],[63,73],[63,78],[57,75],[53,69],[47,65]],ranger?'#316649':'#a42a39');
  line(29,26,25,36,ranger?'#a5b975':'#ed6660'); line(25,36,26,47,ranger?'#6c9a61':'#cc3e44');
  line(29,60,24,74,ranger?'#82a966':'#d44948'); line(57,59,61,73,ranger?'#668e52':'#da474c');
  oval(42,92,25,3,'#623916');

  for(const [x,y,sign] of [[33,55,-1],[47,55,1]]){
    const points=(p: readonly Point[]): Point[]=>p.map(([dx,dy])=>[x+dx*sign,y+dy]);
    const highlight=(a: Point,b: Point,color: string)=>line(x+a[0]*sign,y+a[1],x+b[0]*sign,y+b[1],color);
    layer(points([[-7,0],[4,-2],[7,1],[7,13],[5,17],[6,25],[9,31],[10,34],[7,37],[0,36],[-4,33],[-3,29],[-3,21],[-6,17],[-7,11]]),'#647289');
    layer(points([[-6,2],[5,1],[6,10],[4,16],[-4,17],[-6,14]]),'#8c9ba4');
    poly(points([[-4,3],[3,2],[3,8],[1,13],[-3,15],[-4,11]]),'#c1c9c2');
    poly(points([[-4,18],[1,17],[4,18],[2,26],[3,30],[0,31],[-1,28],[-2,22]]),'#a8b6b8');
    highlight([-4,5],[-3,12],'#eee9d2');
    highlight([-1,19],[0,27],'#ece9cf');
    highlight([2,34],[7,34],'#3a4a5d');
    highlight([-3,16],[4,15],'#d9d9c8');
  }

  layer([[30,22],[36,20],[47,20],[55,23],[59,29],[55,38],[53,46],[52,52],[54,57],[48,62],[43,59],[38,62],[30,59],[28,54],[30,48],[27,39],[24,31]],'#6a7782');
  layer([[30,25],[37,23],[46,23],[54,26],[54,34],[49,42],[43,46],[34,43],[30,37]],steel);
  poly([[33,26],[39,24],[46,25],[50,27],[50,32],[47,36],[42,38],[36,36],[32,34]],metal?'#d6dacc':'#a38256');
  poly([[34,28],[42,26],[46,27],[47,30],[42,33],[37,34],[34,32]],metal?'#f6ebce':'#c09c6a');
  if(armor==='Chain Hauberk'){
    for(let j=28;j<42;j+=2) for(let i=34+(j%4);i<47;i+=3) box(i,j,1,1,'#717c83');
  }
  line(31,38,36,42,'#d8d9c9'); line(36,42,43,44,'#afbcb7'); line(43,44,49,40,'#495768');
  line(35,39,41,41,'#c5cdc1'); line(42,41,49,37,'#8797a5');
  line(36,27,42,26,'#fff9de'); line(35,28,37,28,'#fff9de');
  line(44,35,48,32,'#f9efcc'); line(44,36,49,32,'#aab8be');
  layer([[27,48],[38,50],[48,49],[53,46],[54,50],[46,55],[35,56],[28,54]],'#42291e');
  box(40,50,6,4,'#b78a42');box(41,50,4,1,'#ffdf8f');box(42,51,2,2,'#4c3528');
  line(31,55,35,58,'#bfc6b9'); line(46,57,51,55,'#bfc6b9');
  if(ranger&&!shield){
    layer([[18,33],[25,34],[26,40],[24,45],[26,49],[25,54],[21,56],[18,53],[17,46],[16,40]],'#48382a');
    poly([[18,36],[22,36],[23,40],[21,45],[21,48],[18,47],[17,41]],'#79593b');
    line(18,38,18,44,'#b08c5c');
    layer([[18,45],[21,46],[24,45],[25,48],[23,50],[19,49]],'#927147');
    line(19,46,22,47,'#cfab6b');
    poly([[20,50],[23,49],[25,50],[24,53],[21,54],[20,53]],'#71573d');
    line(22,51,24,51,'#b59063');box(21,53,1,1,'#b59063');
  }
  layer([[24,24],[29,24],[31,28],[29,35],[23,39],[18,38],[16,34],[18,28]],'#8f99a7');
  line(19,29,24,26,'#e6debe');line(18,33,25,31,'#c7cdc2');
  line(19,28,23,26,'#fff6d8');
  layer([[51,23],[57,24],[62,28],[63,34],[59,39],[55,40],[51,36]],'#8a96a6');
  line(54,25,60,28,'#e6debe');line(54,31,61,33,'#cad4cc');
  line(55,25,60,27,'#ffefc8'); line(54,37,58,38,'#4e6077');
  layer([[57,36],[62,34],[66,38],[68,44],[66,48],[62,46],[61,42]],'#65778a');
  poly([[60,37],[62,36],[65,39],[66,43],[64,44]],'#b6c2bb');box(63,39,1,3,'#e2dcbb');
  layer([[64,43],[68,43],[71,46],[69,50],[64,49],[62,47]],'#b37d52');
  box(66,45,3,1,'#eeb889');

  // A folded gorget and an uncovered face, with a few single-pixel metal catches.
  layer([[31,16],[33,10],[37,5],[42,3],[48,5],[53,11],[54,17],[48,23],[39,24],[33,21]],'#71502d');
  poly([[32,15],[34,9],[38,5],[44,5],[48,7],[50,12],[47,13],[45,10],[42,10],[39,13],[37,17],[38,20],[35,20]],'#a57337');
  line(35,10,39,7,'#efbd64');line(39,7,45,6,'#ebad50');
  poly([[38,13],[42,11],[46,11],[50,14],[50,17],[48,21],[45,23],[41,22],[38,18]],'#d9a270');
  poly([[41,13],[46,12],[49,14],[47,17],[49,17],[48,19],[45,20],[42,18]],'#ecb98a');
  line(41,14,44,14,'#99623f'); line(46,14,49,15,'#75482f');
  box(42,15,3,1,'#efd9ac'); box(44,15,1,1,'#332a2a');
  box(47,16,2,1,'#704737'); box(47,17,1,1,'#f4c797');
  line(39,17,41,20,'#ab7350'); line(41,21,45,22,'#9b6348');
  box(43,20,4,1,'#a56854');box(44,21,3,1,'#edb480');
  line(35,20,40,24,'#ddc7a7');line(42,24,49,22,'#dbd7bd');
  for(const [x,y] of [[34,24],[51,24],[30,38],[52,36],[34,45],[45,46],[47,57],[31,65],[50,68],[52,81]]) box(x,y,1,1,'#f9edc8');

  if(ranger){
    layer([[48,20],[52,16],[55,8],[59,9],[58,17],[54,24]],'#785239');
    for(const x of [55,58,61]){line(x,12,x+2,4,'#bea47b');box(x+2,4,2,2,'#eee0ae');}
    layer([[31,19],[30,11],[34,5],[41,1],[48,3],[53,8],[54,15],[51,16],[48,11],
      [43,8],[39,10],[36,14],[36,20],[39,23],[33,23]],'#326649');
    line(32,12,37,6,'#98b77b');line(37,6,43,4,'#a1ba76');line(44,4,50,8,'#729761');
    line(34,16,35,22,'#579060');box(37,21,2,2,'#e8b666');
  }
  if(shield){
  const shieldShape: Point[]=[[11,36],[17,32],[24,33],[31,36],[33,42],[31,55],[26,64],[21,68],[15,66],[10,59],[7,49],[7,42]];
  layer(shieldShape,'#c4ae75');
  layer([[12,38],[18,35],[24,36],[29,39],[30,44],[29,53],[25,61],[21,65],[16,63],[12,57],[10,48],[10,42]],shield==='Kite Shield'?'#526d86':'#81532e');
  poly([[13,41],[18,37],[23,37],[26,40],[22,44],[21,52],[17,61],[14,56],[11,48]],shield==='Kite Shield'?'#7895a5':'#ad7644');
  line(10,44,12,54,'#f0d49a');line(12,55,16,63,'#c4be9d');line(16,35,23,35,'#f0d49a');
  poly([[20,43],[22,43],[22,47],[26,49],[22,50],[22,54],[20,57],[18,54],[19,50],[15,49],[19,47]],'#d6ac5a','#554938');
  box(20,47,1,5,'#ffde88');box(16,48,3,1,'#ffde88');
  for(const [x,y] of [[11,40],[26,36],[29,50],[16,62],[13,54]]) box(x,y,1,1,'#f5dea0');

  }
  if(itemDef(weapon)?.ranged){
    poly([[60,25],[71,31],[76,40],[76,50],[70,61],[60,69],[63,64],[69,57],[73,49],[73,40],[69,33]],'#aa6638',ink);
    line(60,26,60,67,'#e4d4a2');line(70,33,74,43,'#f5c576');
    line(74,48,71,56,'#e5a65e');
  }else if(weapon){
  layer([[66,45],[71,39],[79,24],[82,17],[83,19],[82,29],[76,41],[71,48],[68,50]],weapon==='Blessed Blade'?'#e1b55d':weapon==='Steel Sword'?'#b3cbd4':'#829ab1');
  line(70,44,81,23,'#f8eed1');line(72,44,78,34,'#bbcbd0');
  layer([[64,42],[67,43],[75,49],[75,51],[73,52],[64,46],[62,45]],'#c99c54');
  line(64,44,72,49,'#ffe4a1');
  layer([[66,46],[69,49],[64,55],[61,54]],'#604236');
  line(65,50,67,51,'#bd8f59'); line(63,52,65,53,'#bd8f59');
  oval(62,55,2,2,'#5e3927'); oval(62,55,1,1,'#ebc277');
  }
  for(const x of [34,37,49]) box(x,52,1,1,'#c29857');
  if(light) itemIcon(light,52,64);
  });
  return gearCache;
}
const doll=art(92,140,()=>{
  const outer: Point[]=[[0,6],[5,1],[86,1],[91,6],[91,133],[85,139],[6,139],[0,133]];
  poly(outer,'#6c3f1b',ink);
  poly([[2,7],[6,3],[86,3],[89,7],[89,132],[85,136],[6,136],[2,132]],'#cc9a43','#442916');
  poly([[5,9],[9,6],[83,6],[86,9],[86,129],[82,133],[9,133],[5,129]],'#a66d2a','#f2c568');
  poly([[8,13],[13,9],[78,9],[83,13],[83,125],[78,130],[13,130],[8,125]],'#865318','#6c421d');
  const r=rng(506);
  for(let i=0;i<1700;i++){
    const x=9+Math.floor(r()*73),y=10+Math.floor(r()*119);
    box(x,y,1,1,i%3?'#8e5a1e':'#7b491c');
  }
  for(const [x,turn] of [[7,1],[84,-1]]) for(const [y,down] of [[7,1],[130,-1]]){
    const p=(a: number,b: number): Point=>[x+a*turn,y+b*down];
    for(const [a,b,c,d] of [[0,11,1,4],[1,4,5,1],[5,1,14,1],[2,8,5,5],[5,5,9,5],[9,5,10,7],[10,7,8,8],[3,15,5,12],[5,12,3,10]]){
      line(...p(a,b),...p(c,d),'#d4a046');
    }
    box(...p(5,5),2,2,'#f7cf6b');
  }
  for(let y=24;y<116;y+=8) for(const x of [6,85]){
    box(x,y,1,3,'#d0a14d'); box(x,y+3,1,1,'#edc468');
  }
  box(17,115,58,1,'#6f411f'); box(19,116,54,1,'#b78038');
});
const hideBag=art(117,125,()=>{
  const body: Point[]=[[2,41],[7,27],[20,23],[18,13],[9,8],[8,4],[19,1],[31,5],[41,2],[53,5],[66,1],[82,3],[92,1],[106,5],[109,11],[99,17],[97,23],[109,30],[114,44],[116,91],[113,106],[104,116],[91,120],[71,119],[58,124],[40,121],[21,119],[10,112],[4,101],[1,81]];
  poly(body,'#804725',ink);
  poly([[6,43],[13,29],[24,24],[39,25],[52,27],[74,23],[92,24],[105,34],[111,49],[112,95],[104,111],[91,115],[72,115],[57,120],[40,117],[22,115],[12,107],[8,95],[5,79]],'#a76536','#b9854d');
  poly([[12,45],[21,31],[38,31],[54,35],[76,29],[94,31],[104,45],[106,90],[98,104],[87,108],[72,105],[56,111],[39,109],[22,107],[15,100],[12,87]],'#4b2a1b','#48271b');
  const r=rng(612), mask=g.getImageData(0,0,117,125).data;
  for(let i=0;i<2100;i++){
    const x=Math.floor(r()*104)+6,y=Math.floor(r()*107)+8;
    if(mask[(y*117+x)*4+3]===0) continue;
    box(x,y,1,1,i%2?'rgba(246,182,112,.10)':'rgba(56,24,16,.16)');
  }
  poly([[11,6],[20,4],[31,9],[43,6],[55,10],[68,6],[81,7],[94,5],[104,8],[98,14],[88,19],[70,19],[57,23],[42,21],[30,21],[22,17]],'#b77a48','#54301c');
  poly([[19,8],[33,11],[44,9],[56,13],[69,9],[82,11],[97,8],[92,14],[80,16],[68,14],[56,18],[41,14],[29,16]],'#41251b');
  line(24,17,47,21,'#e3ae68'); line(65,20,92,17,'#de9e5d');
  for(let j=0;j<14;j++) {
    const y=39+j*5, bend=Math.floor(Math.abs(j-7)/2);
    line(8+bend,y,9+bend,y+2,'#e9b779'); line(108-bend,y,107-bend,y+2,'#ddae71');
  }
  for(let i=0;i<15;i++){const x=22+i*5,y=110+Math.round(Math.sin(i/3)*2);line(x,y,x+2,y+1,'#e4ad72');}
  poly([[25,24],[21,22],[18,25],[22,29],[29,27],[30,24],[25,24]],'#c29054','#392016');
  poly([[90,22],[95,20],[99,23],[97,27],[92,28],[87,25]],'#c29054','#392016');
});
export function dialogue(active: House | undefined) {
  if(!session.speech) return;
  const {o,msg}=session.speech;
  const x=10,y=active?buffer.height-79:9, tx=x+68;
  const width=Math.min(278,buffer.width-tx-14), right=tx+width+5;
  const lines=wrapText(msg,width-12);
  poly([[x+55,y+2],[right-5,y+2],[right,y+7],[right,y+63],[right-5,y+68],[x+55,y+68]],'#513824','#1b1510');
  poly([[x+58,y+4],[right-6,y+4],[right-2,y+8],[right-2,y+62],[right-6,y+66],[x+58,y+66]],'#272323','#987440');
  g.drawImage(portraits[o.role],x,y);
  lettering(o.name,tx,y+9,'#ffe98d');
  line(tx,y+20,right-9,y+20,'#6c5032');
  lines.forEach((s,i)=>lettering(s,tx,y+25+i*10,'#e4cf9e'));
  let xx=tx;
  const topics=o.role==='ranger' ? ['road',...(state.companion?['stay','follow']:['join'])] :
    Object.keys(o.topics).filter(k=>(k!=='thorn'||state.quests.silver_thorn!=='hidden')&&
      (o!==monk||k!=='orders'||state.quests.conspiracy!=='hidden'));
  for(const key of [...topics,'bye']){
    const label='+'+key;
    action(label,xx,y+54,()=>{
      if(key==='bye'){session.speech=null;return;}
      const reply=topicReply(o,key);
      if(session.speech&&reply!==undefined) session.speech.msg=reply;
    });
    xx+=textWidth(label)+10;
  }
  session.controls.push({x,y,w:right-x,h:70,run:()=>{}});
}

export const uiGold='#ffde81', uiCream='#f1d6a1';

function panel(x: number,y: number,w: number,h: number){
  const shape=(n: number): Point[]=>[[x+n,y+7+n],[x+7+n,y+n],[x+w-8-n,y+n],
    [x+w-1-n,y+7+n],[x+w-1-n,y+h-8-n],[x+w-8-n,y+h-1-n],
    [x+7+n,y+h-1-n],[x+n,y+h-8-n]];
  poly(shape(0),'#69411f',ink);
  poly(shape(2),'#b08443','#e1b565');
  poly(shape(5),'#79502b','#623a20');
  poly(shape(8),'#53402e','#d9aa5b');
  for(let j=10;j<h-10;j++) for(let i=10+(hash(j,w)%6);i<w-10;i+=7)
    box(x+i,y+j,1,1,hash(i,j)%2?'#604831':'#4a392c');
  for(const [cx,dx] of [[x+6,1],[x+w-7,-1]]) for(const [cy,dy] of [[y+6,1],[y+h-7,-1]]){
    line(cx,cy+dy*12,cx,cy+dy*4,'#946437');
    line(cx,cy+dy*4,cx+dx*4,cy,'#ebbf6b');
    line(cx+dx*4,cy,cx+dx*12,cy,'#ebbf6b');
    box(cx+dx*4,cy+dy*4,2,2,'#f3cb7c');
  }
}
function rule(x: number,y: number,w: number){
  box(x,y,w,1,'#9c733d');
  box(x+Math.floor(w/2)-2,y-1,5,3,'#a47846');
  box(x+Math.floor(w/2),y,1,1,'#f5d58b');
}
export function centered(label: string,x: number,y: number,w: number,color=uiGold,edge=ink){
  lettering(label,x+Math.floor((w-textWidth(label))/2),y,color,1,edge);
}

export function inventory() {
  const x=buffer.width-221,y=17,bx=x+98,by=y+18;
  const member=paperdollMember();
  g.drawImage(doll,x,y);
  g.drawImage(paperArmor(member),x+3,y+19);
  if(state.companion){
    for(const [id,label,xx,w] of [['wayfarer','Wayfarer',x+1,49],['sera','Sera',x+52,39]] as const){
      const active=(member===state.player)===(id==='wayfarer');
      const top=y-14;
      poly([[xx,top+4],[xx+4,top],[xx+w-5,top],[xx+w-1,top+4],
        [xx+w-1,y],[xx,y]],active?'#7c5029':'#443326',ink);
      box(xx+4,top+1,w-9,1,active?'#e6b966':'#9c7b4d');
      action(label,xx+Math.floor((w-textWidth(label))/2),y-10,()=>{
        session.packMember=id;session.inventoryMessage='';
      },active?uiGold:uiCream);
    }
  }
  g.drawImage(hideBag,bx,by);
  centered(member===state.player?'Wayfarer':'Sera the Ranger',x,y+11,92);
  const {atk,def}=playerStats(member);
  lettering('HP '+member.hp+'/'+member.maxHp,x+9,y+121,uiCream);
  if(member===state.player) lettering('MP '+state.player.mp+'/'+state.player.maxMp,x+48,y+121,'#a9e5df');
  panel(x,y+135,92,93);
  lettering('LVL '+member.level,x+10,y+145,uiCream);
  lettering('GOLD '+state.player.gold,x+45,y+145,uiCream);
  lettering('ATK '+atk,x+10,y+156,uiCream);
  lettering('DEF '+def,x+52,y+156,uiCream);
  rule(x+10,y+166,72);
  for(const [i,slot] of equipmentSlots.entries()){
    const id=member.equip[slot], yy=y+171+Math.floor(i/2)*13,xx=x+15+(i%2)*36;
    if(id) itemIcon(id,xx+4,yy+7,false);
    else lettering('-',xx+2,yy,uiCream);
    action({weapon:'W',shield:'S',armor:'A',light:'L'}[slot],xx+15,yy,()=>{
      if(id) unequip(slot);
      else session.inventoryMessage='Empty '+slot+' slot.';
    },uiCream);
  }
  clockEmblem(x+10,y+196);
  action('C',x+75,y+197,toggleCombat,state.player.combatMode?'#ff9676':uiGold);
  action('J Chronicle',x+9,y+211,toggleChronicle,uiGold);
  action('M Spells',x+53,y+211,toggleSpellbook,uiGold);

  centered('Leather Backpack',bx,by+11,117);
  action('×',bx+105,by+31,togglePack);
  itemIcon('Arrows',bx+25,by+38,false);
  lettering('Arrows '+state.player.arrows,bx+36,by+31,uiCream);
  const page=Math.floor(Math.max(0,session.selected<0?state.bag.length-1:session.selected)/12);
  state.bag.forEach((item,i)=>{
    const slot=i-page*12;
    if(slot<0||slot>=12) return;
    const cx=bx+24+(slot%4)*22,cy=by+50+Math.floor(slot/4)*17;
    if(session.selected===i) oval(cx,cy-3,9,6,'#b68142');
    if(!session.drag?.moved||session.drag.index!==i) itemIcon(item,cx,cy,false);
    session.controls.push({x:cx-9,y:cy-13,w:18,h:16,itemIndex:i,run:()=>{
      session.selected=i;session.inventoryMessage=itemName(item)+' / '+describeItem(item);
    }});
  });
  const selectPage=(i: number)=>{session.selected=i;session.inventoryMessage=itemName(state.bag[i])+' / '+describeItem(state.bag[i]);};
  if(page>0) action('<',bx+12,by+89,()=>selectPage((page-1)*12));
  if((page+1)*12<state.bag.length) action('>',bx+99,by+89,()=>selectPage((page+1)*12));
  if(session.selected>=0){
    const item=items[state.bag[session.selected]];
    if(item.slot||item.heal||item.mana||item.spell!==undefined) action(item.slot?'Equip':'Use',bx+24,by+98,useItem).use=true;
    action('Drop',bx+70,by+98,dropItem).drop=true;
  }
  if(session.inventoryMessage){
    const lines=wrapText(session.inventoryMessage,96);
    panel(bx,by+122,117,Math.max(31,lines.length*10+18));
    lines.forEach((s,i)=>lettering(s,bx+11,by+132+i*10,uiCream));
  }
  session.controls.push({x,y,w:92,h:228,run:()=>{}},{x:bx,y:by,w:117,h:125,run:()=>{}});
  if(session.drag?.moved) itemIcon(state.bag[session.drag.index],session.mouse.x-3,session.mouse.y+3);
}

export function chronicle(){
  const x=49,y=24,w=302,h=203, tx=x+17;
  panel(x,y,w,h);
  centered('Chronicle',x,y+12,w);
  action('Act I',tx+82,y+24,()=>{session.chronicleAct=1;},session.chronicleAct===1?uiGold:uiCream);
  action('Act II',tx+138,y+24,()=>{session.chronicleAct=2;},session.chronicleAct===2?uiGold:uiCream);
  action('×',x+w-20,y+12,toggleChronicle);
  clockEmblem(tx,y+11);
  action(state.muted?'Sound Off':'Sound On',x+w-68,y+24,toggleSound);
  rule(tx,y+36,w-34);
  const paperTop=y+41, paperBottom=y+137;
  poly([[x+14,paperTop],[x+w-15,paperTop],[x+w-11,paperTop+4],[x+w-11,paperBottom-5],
    [x+w-16,paperBottom],[x+13,paperBottom],[x+10,paperBottom-4],[x+10,paperTop+5]],'#ba935e','#704921');
  for(let j=paperTop+3;j<paperBottom-2;j++) for(let i=x+14+hash(j,4)%9;i<x+w-14;i+=9)
    box(i,j,1,1,hash(i,j)%3?'#c39d66':'#aa814e');
  let yy=y+47;
  if(session.chronicleAct===2&&state.quests.briarwood_road==='hidden'){
    lettering('Ask Warden Vale to open the east road.',tx,yy,'#522718',1,'#d3ad76');
  }
  for(const [id,title] of session.chronicleAct===1?questTitles:actTwoTitles){
    const status=state.quests[id];
    if(status==='hidden') continue;
    const scriptEdge='#d3ad76';
    lettering(title,tx,yy,'#522718',1,scriptEdge);
    const label=status==='complete'?'Completed':'Active';
    lettering(label,x+w-17-textWidth(label),yy,status==='complete'?'#294b2b':'#64391d',1,scriptEdge);
    const lines=wrapText(questClue(id,state),w-36);
    lines.forEach((s,i)=>lettering(s,tx,yy+11+i*10,'#36241b',1,scriptEdge));
    yy+=15+lines.length*10;
  }
  rule(tx,y+142,w-34);
  lettering('WASD / Click   Walk        C / Space   Fight',tx,y+150,uiCream);
  lettering('M  Spells    1-6  Cast    L  Cycle Day    U  Sound',tx,y+161,uiCream);
  action('Save / F5',tx,y+181,saveChronicle);
  action('Load / F9',tx+85,y+181,restoreChronicle);
  if(session.resetPending){
    action('Erase save',tx+167,y+181,eraseChronicle,'#ffc18a');
    action('Cancel',tx+236,y+181,()=>{session.resetPending=false;});
  }else action('Reset',tx+167,y+181,()=>{session.resetPending=true;},'#ffc18a');
}

export function tavernTrade(){
  const x=204,y=25,w=186,h=201, tx=x+15;
  const trader=session.trader;
  if(!trader) return;
  const tavern=trader===host;
  g.drawImage(portraits[trader.role],x-55,y);
  panel(x,y,w,h);
  centered(tavern?'Tavern Trade':trader===garrick?'Smithy Trade':'Herb Trade',x,y+12,w);
  centered(trader.name,x,y+24,w,uiCream);
  action('×',x+w-18,y+11,()=>setOverlay(null));
  rule(tx,y+37,w-30);
  action('Buy',tx,y+45,()=>{session.tradeMode='buy';session.tradePage=0;session.inventoryMessage='';},session.tradeMode==='buy'?uiGold:uiCream);
  if(tavern) action('Sell',tx+25,y+45,()=>{session.tradeMode='sell';session.tradePage=0;session.inventoryMessage='';},session.tradeMode==='sell'?uiGold:uiCream);
  const money='GOLD '+state.player.gold;
  lettering(money,x+w-15-textWidth(money),y+45,uiGold);
  const buying=session.tradeMode==='buy';
  const stock=(buying?trader.stock||(tavern?tavernStock:reagentStock):[...new Set(state.bag)]).flatMap(id=>{
    const {spell,buy,sell}=items[id];
    const price=buying?buy:sell;
    return price&&(!buying||spell===undefined||!state.unlockedSpells.includes(spell))?[{id,price}]:[];
  });
  if(!stock.length) centered('No spare goods to sell.',x,y+79,w,uiCream);
  const pages=Math.max(1,Math.ceil(stock.length/6));
  session.tradePage=Math.min(session.tradePage,pages-1);
  stock.slice(session.tradePage*6,session.tradePage*6+6).forEach(({id,price},i)=>{
    const yy=y+63+i*17;
    box(tx-2,yy-5,w-26,17,i%2?'#52402e':'#46372b');
    itemIcon(id,tx+9,yy+6,false);
    const quantity=buying?'':' x'+state.bag.filter(item=>item===id).length;
    lettering(itemName(id)+quantity,tx+23,yy,uiCream);
    action(price+'g',x+w-36,yy,()=>{
      if(buying){
        if(state.player.gold<price){session.inventoryMessage='You need more gold.';return;}
        state.player.gold-=price;
        const spell=items[id].spell;
        if(spell!==undefined){learnSpell(spell);return;}
        receiveItem(id);
      }else{
        const pos=state.bag.indexOf(id);
        if(pos<0) return;
        state.bag.splice(pos,1);state.player.gold+=price;
      }
      sound('coin');
      session.inventoryMessage=(buying?'Bought ':'Sold ')+itemName(id)+'.';
    });
  });
  if(session.tradePage>0) action('<',tx,y+165,()=>session.tradePage--);
  if(session.tradePage+1<pages) action('>',x+w-20,y+165,()=>session.tradePage++);
  if(pages>1) centered((session.tradePage+1)+' / '+pages,x,y+165,w,uiCream);
  rule(tx,y+179,w-30);
  const message=wrapText(session.inventoryMessage||'Choose a price to trade.',w-24);
  message.forEach((line,i)=>centered(line,x,y+183+i*8,w,uiCream));
}

function clockEmblem(x: number,y: number){
  const phase=phaseAt(state.time), moon=phase===3;
  oval(x+5,y+4,6,6,ink);oval(x+5,y+4,5,5,'#986d38');oval(x+5,y+4,4,4,'#443345');
  if(moon){
    oval(x+5,y+4,3,3,'#bddbe4');oval(x+7,y+2,2,2,'#443345');
  }else{
    const color=phase===1?'#ffe5a4':'#ffb46b';
    oval(x+5,y+4,2,2,color);
    for(const [dx,dy] of [[-3,0],[3,0],[0,-3],[0,3]]) box(x+5+dx,y+4+dy,1,1,color);
  }
  const minute=Math.floor(state.time*60), two=(n: number)=>String(n).padStart(2,'0');
  lettering(dayPhases[phase].name+' '+two(Math.floor(minute/60))+':'+two(minute%60),x+14,y+1,uiCream);
}

