import { items, reagentStock } from '../data/items';
import { spellIds, spells } from '../data/spells';
import { art, box, g, ink, line, oval, poly } from '../engine/canvas';
import { toggleSpellbook } from '../engine/interaction';
import { castSpell, knowsSpell, magic } from '../engine/magic';
import { session } from '../engine/session';
import { state } from '../engine/state';
import { hash } from '../random';
import type { Point } from '../types';
import { itemIcon } from './props';
import { action, lettering, textWidth, wrapText } from './text';
import { centered, uiCream, uiGold } from './ui';

const grimoire=art(328,200,()=>{
  const outline: Point[]=[[2,12],[12,5],[155,5],[164,11],[174,5],[315,5],[325,12],[326,182],
    [317,193],[179,193],[164,199],[149,193],[11,193],[1,182]];
  poly(outline,'#572c29',ink);
  line(12,7,152,7,'#c08353');line(177,7,315,7,'#c08353');
  line(13,190,148,190,'#a96148');line(179,190,315,190,'#a96148');
  for(let i=13;i<317;i+=5){
    line(i,8,i+2,9,'#e1ab68');
    line(i,188,i+2,189,'#e1ab68');
  }
  for(const side of [1,-1]){
    const origin=side===1?0:327;
    const P=(points: readonly Point[],color: string,edge?: string)=>poly(points.map(([x,y])=>[origin+x*side,y]),color,edge);
    const L=(x: number,y: number,a: number,b: number,c: string)=>line(origin+x*side,y,origin+a*side,b,c);
    for(let i=19;i<181;i+=5) L(6,i,8,i+2,'#d8a062');
    const page: Point[]=[[12,18],[20,13],[135,13],[151,16],[163,22],[163,188],[148,181],[133,179],[19,179],[12,174]];
    P(page.map(([x,y])=>[x,y+5]),'#9a6f47','#3e251b');
    P(page.map(([x,y])=>[x,y+3]),'#d1ac72','#794e35');
    P(page,'#e3bc7f','#542f25');
    P([[15,20],[22,16],[133,16],[149,19],[160,24],[160,183],[147,176],[132,175],[22,175],[15,171]],
      side===1?'#edcc92':'#e9c68c','#f5dbab');
    for(let j=23;j<174;j++) for(let i=18+hash(j,side)%9;i<155;i+=9){
      const x=origin+i*side;
      box(x,j,1,1,hash(i,j)%3?'#e1bd83':'#f4d8a0');
    }
    P([[151,21],[156,22],[163,26],[163,186],[158,182],[154,180]],'#d6a96d');
    L(162,25,162,184,'#aa7850');
    for(const y of [25,170]){
      L(20,y,29,y,'#ac7044');L(20,y,20,y+(y===25?8:-8),'#ac7044');
      L(21,y+(y===25?4:-4),25,y,'#ad7654');
    }
  }
  box(163,27,2,159,'#704631');line(164,28,164,185,'#ab734b');
  poly([[159,15],[165,17],[165,43],[161,40],[158,43]],'#963743','#55273a');
});

const sigils=[
  [[0,-7],[2,-2],[7,0],[2,2],[0,7],[-2,2],[-7,0],[-2,-2],[0,-7]],
  [[-6,-2],[-2,-6],[0,-3],[2,-6],[6,-2],[0,6],[-6,-2],[6,-2]],
  [[0,-7],[1,-2],[4,-4],[6,2],[2,6],[-3,6],[-6,2],[-3,-3],[-2,0],[0,-7]],
  [[-1,-7],[5,-3],[1,1],[-5,-3],[-1,-7],[-1,6],[4,6],[4,3]],
  [[0,-8],[0,8],[-2,2],[-7,0],[-2,-2],[0,-8],[2,-2],[7,0],[2,2],[0,8]],
  [[-7,2],[0,-7],[7,2],[0,7],[-7,2],[0,0],[7,2]]
];

export function spellbook(){
  const x=36,y=23, edge='#f1d19d', script='#47251e';
  g.drawImage(grimoire,x,y);
  centered('The Book of Runes',x+14,y+25,135,script,edge);
  centered('Reagent Pouch',x+179,y+25,134,script,edge);
  const mana='MP '+state.player.mp+'/'+state.player.maxMp;
  lettering(mana,x+123-textWidth(mana)/2,y+159,'#365d63',1,edge);
  oval(x+301,y+26,6,6,'#653a2d');oval(x+301,y+26,5,5,'#9a5440');
  action('×',x+300,y+23,toggleSpellbook,'#ffe1a3');
  for(const dx of [-1,1]){
    const spine=x+83;
    line(spine+dx*13,y+51,spine+dx*49,y+51,'#b38351');
    line(spine+dx*31,y+47,spine+dx*36,y+51,'#c59862');
    line(spine+dx*31,y+55,spine+dx*36,y+51,'#c59862');
  }
  poly([[x+83,y+42],[x+92,y+51],[x+83,y+60],[x+74,y+51]],'#ca9b63','#a46c43');
  poly([[x+83,y+47],[x+87,y+51],[x+83,y+55],[x+79,y+51]],'#983f3c','#6f4136');
  for(const [i,id] of reagentStock.entries()){
    const xx=x+182+(i%2)*65, yy=y+39+Math.floor(i/2)*14;
    itemIcon(id,xx+5,yy+7,false);
    lettering((id==='Ash'?'Ash':id)+' '+state.reagents[items[id].reagent],xx+13,yy,script,1,edge);
  }
  const start=magic.runePage?4:0, end=magic.runePage?6:4;
  for(const i of spellIds.slice(start,end)){
    const spell=spells[i], left=magic.runePage?i===4:i<2;
    const xx=x+(left?23:180), yy=y+71+(magic.runePage?0:i%2*45);
    const cx=xx+10,cy=yy+14, colors=['#ad7533','#777638','#9a4539','#4d7175','#53784a','#b54d34'];
    oval(cx,cy,12,12,ink);oval(cx,cy,11,11,colors[i]);oval(cx,cy,8,8,'#573832');
    const rune=sigils[i];
    for(let j=1;j<rune.length;j++) line(cx+rune[j-1][0],cy+rune[j-1][1],cx+rune[j][0],cy+rune[j][1],'#ffdd9c');
    for(const [dx,dy] of [[0,-10],[0,10],[-10,0],[10,0]]) box(cx+dx,cy+dy,1,1,'#ffdc93');
    lettering((i+1)+' '+spell.words,xx+25,yy,script,1,edge);
    const cost=spell.mp+' MP';
    lettering(cost,xx+122-textWidth(cost),yy+(magic.runePage?13:0),'#365d63',1,edge);
    lettering(spell.name,xx+25,yy+11,colors[i],1,edge);
    const costs=spell.cost.map(id=>'1 '+id).join(' + ');
    wrapText(costs,magic.runePage?126:102).forEach((line,j)=>
      lettering(line,xx+(magic.runePage?0:25),yy+(magic.runePage?40:22)+j*9,script,1,edge));
    if(knowsSpell(i)){
      const buttonY=yy+(magic.runePage?71:9);
      box(xx+98,buttonY,27,12,'#63392d');
      box(xx+99,buttonY+1,25,10,'#9f6c41');
      action('Cast',xx+104,buttonY+2,()=>castSpell(i),uiGold);
    }else lettering('Learn from Elira',xx,yy+73,'#865043',1,edge);
    wrapText(spell.note,132).forEach((line,j)=>
      lettering(line,xx,yy+(magic.runePage?57:33)+j*9,script,1,edge));
  }
  action('Act I',x+173,y+166,()=>{magic.runePage=0;},magic.runePage?uiCream:uiGold);
  action('Act II',x+216,y+166,()=>{magic.runePage=1;},magic.runePage?uiGold:uiCream);
  lettering(magic.runePage?'Keys 5-6':'Keys 1-4',x+265,y+166,script,1,edge);
}

export function drawMagicAura(){
  if(state.lightRemaining<=0) return;
  for(let i=0;i<12;i++){
    const t=session.clock/690+i*.524;
    const x=state.player.x+Math.cos(t)*(19+i%3*3)-session.cameraX;
    const y=state.player.y+Math.sin(t)*9-4-(session.clock/89+i*6)%19-session.cameraY;
    if(Math.sin(t*3)>.6){
      box(x-1,y,3,1,'#dc9e45');box(x,y-1,1,3,'#dc9e45');
    }
    box(x,y,1,1,i%3?'#ffdb78':'#fff3bc');
  }
}
