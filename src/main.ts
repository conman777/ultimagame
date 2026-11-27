import { itemDef } from './data/items';
import { elira, garrick, guard, host, monk } from './data/npcs';
import { spellIds } from './data/spells';
import { H, W, ordersChest, trapdoor } from './data/zones';
import { sound, toggleSound, unlockAudio, updateSound } from './engine/audio';
import { buffer, g, screen } from './engine/canvas';
import { battle, engage, resetCombat, strike, toggleCombat, updateCombat, updateProjectiles } from './engine/combat';
import { updateCompanion } from './engine/companion';
import { dropItem, interact, rescue, restoreChronicle, saveChronicle, toggleChronicle, togglePack, toggleSpellbook, useItem, walk } from './engine/interaction';
import { castSpell, updateMagic } from './engine/magic';
import { roomAt, route } from './engine/navigation';
import { hits, hitting, toast } from './engine/selection';
import { session, setOverlay } from './engine/session';
import { state } from './engine/state';
import { cycleDay, followPatrol, patrolTime, sky, updateWorld } from './engine/world';
import { drawCombatEffects, drawProjectiles } from './render/combat';
import { ambient, drawCrypt, drawScene, nightShade } from './render/scene';
import { drawMagicAura, spellbook } from './render/spellbook';
import { lettering, textWidth } from './render/text';
import { chronicle, dialogue, hand, inventory, tavernTrade } from './render/ui';

let last=0;
function frame(now: number){
  const dt=Math.min(35,now-last)/1000;
  last=now;session.clock=now;
  updateWorld(dt);
  walk(dt);
  if(session.pending&&Math.hypot(session.pending.x-state.player.x,session.pending.y-state.player.y)<15){
    const {run}=session.pending;
    session.pending=null;session.path=[];run();
  }
  if(!session.overlay&&!session.speech){updateMagic(dt);updateProjectiles(dt,rescue);updateCombat(dt,rescue);updateCompanion(dt);}
  updateSound();
  const underground=state.zone==='crypt';
  const active=roomAt(state.zone,state.player.x,state.player.y);
  const w=400,h=250;
  const anchorX=active?(active.x+active.w/2+(session.overlay==='pack'?91:session.overlay==='trade'?69:12)):state.player.x-11;
  const anchorY=active?(active.y+active.h/2-3):state.player.y-53;
  session.cameraX=underground?0:Math.max(0,Math.min(W-w,Math.round(anchorX-w/2)));
  session.cameraY=underground?0:Math.max(0,Math.min(H-h,Math.round(anchorY-h/2)));
  if(underground) drawCrypt();
  else{
    const residents=state.zone==='court'?[monk,guard,host]:state.zone==='thornwatch'?[garrick,elira]:[];
    for(const o of residents) followPatrol(o,patrolTime);
    drawScene(active,w,h);
  }
  if(underground||sky[3]>.5||state.lightRemaining>0||battle.projectiles.some(p=>p.kind==='fire')) nightShade(w,h,active);
  if(state.zone==='court'){
    g.save();g.translate(-session.cameraX,-session.cameraY);ambient(active);g.restore();
  }
  drawMagicAura();
  drawProjectiles();
  drawCombatEffects();
  session.controls=[];
  if(session.speech) dialogue(active);
  if(session.overlay==='pack') inventory();
  if(session.overlay==='chronicle') chronicle();
  if(session.overlay==='trade') tavernTrade();
  if(session.overlay==='spells') spellbook();
  if(session.notice&&session.notice.until>session.clock){
    const {x,y,w:width}=session.notice.anchor;
    const tx=session.overlay?Math.round((w-textWidth(session.notice.msg))/2):
      Math.max(6,Math.min(w-textWidth(session.notice.msg)-6,Math.round(x+width/2-session.cameraX-textWidth(session.notice.msg)/2)));
    const rise=(2400-(session.notice.until-session.clock))/170;
    lettering(session.notice.msg,tx,session.overlay?11:Math.max(7,Math.min(h-10,Math.round(y-session.cameraY-11-rise))),'#ffe48c');
  }
  if(session.mouse.shown) hand(session.mouse.x,session.mouse.y,session.controls.some(c=>hits(c,session.mouse.x,session.mouse.y))||
    (!session.overlay&&!!hitting(session.mouse.x+session.cameraX,session.mouse.y+session.cameraY)),state.player.combatMode&&!session.overlay&&!session.speech);
  const output=screen.getContext('2d')!;
  output.imageSmoothingEnabled=false;
  output.drawImage(buffer,0,0);
  requestAnimationFrame(frame);
}

function pointer(e: PointerEvent){
  const r=screen.getBoundingClientRect();
  session.mouse.x=Math.floor((e.clientX-r.left)*buffer.width/r.width);
  session.mouse.y=Math.floor((e.clientY-r.top)*buffer.height/r.height);
  session.mouse.shown=e.pointerType!=='touch';
}
screen.addEventListener('pointerdown',e=>{
  unlockAudio();
  pointer(e);
  session.ignoreClick=false;
  const slot=session.controls.find(c=>c.itemIndex!==undefined&&hits(c,session.mouse.x,session.mouse.y));
  if(session.overlay!=='pack'||!slot||slot.itemIndex===undefined||e.button!==0) return;
  slot.run();
  screen.setPointerCapture(e.pointerId);
  session.drag={id:e.pointerId,index:slot.itemIndex,x:session.mouse.x,y:session.mouse.y,moved:false};
});
screen.addEventListener('pointermove',e=>{
  pointer(e);
  if(session.drag?.id===e.pointerId&&Math.hypot(session.mouse.x-session.drag.x,session.mouse.y-session.drag.y)>4) session.drag.moved=true;
});
screen.addEventListener('pointercancel',()=>{session.drag=null;});
screen.addEventListener('pointerup',e=>{
  if(session.drag?.id!==e.pointerId) return;
  pointer(e);
  const {index,moved}=session.drag;
  session.drag=null;
  if(!moved) return;
  session.ignoreClick=true;
  const target=session.controls.find(c=>hits(c,session.mouse.x,session.mouse.y));
  if(target?.itemIndex!==undefined&&target.itemIndex!==index){
    const [item]=state.bag.splice(index,1);
    state.bag.splice(target.itemIndex,0,item);
    session.selected=target.itemIndex;
  }else if(target?.drop||(!target&&hits({x:0,y:0,w:buffer.width,h:buffer.height},session.mouse.x,session.mouse.y))){
    dropItem();
  }else if(target?.use) useItem();
});
screen.addEventListener('pointerleave',()=>{session.mouse.shown=false;});
screen.addEventListener('click',e=>{
  pointer(e);
  if(session.ignoreClick){session.ignoreClick=false;return;}
  const {x,y}=session.mouse;
  const control=session.controls.find(c=>hits(c,x,y));
  if(control){control.run();return;}
  if(session.overlay) return;
  const wx=x+session.cameraX,wy=y+session.cameraY;
  const avatar=Math.abs(wx-state.player.x+2)<14&&wy>=state.player.y-29&&wy<=state.player.y+4;
  if(avatar&&e.detail===2){togglePack();return;}
  const o=hitting(wx,wy);
  if(o?.k==='enemy'){
    engage(o);
    if(itemDef(state.player.equip.weapon)?.ranged){session.engagement=null;strike(o);}
    return;
  }
  if(avatar&&!o) return;
  if(o?.k!=='folk') session.speech=null;
  session.pending=null;session.engagement=null;session.path=[];
  if(o) {
    if((o.destination||o===trapdoor||o===ordersChest||
      (state.zone==='crypt'||state.zone==='briarwood')&&['item','lever','stairs','chest','torch'].includes(o.k))&&
      Math.hypot(o.x-state.player.x,o.y-state.player.y)>=15){
      session.pending={x:o.x,y:o.y,run:()=>interact(o)};
      route(o.x,o.y);
    }else if(o.k==='altar'&&wy<=o.y-16&&Math.abs(wx-o.x+7)>=8){
      o.lit=!o.lit;sound('flame');toast(o.lit?'The candelabra is lit.':'The candelabra goes dark.',o);
    }else interact(o);
  }else route(wx,wy);
});
addEventListener('keydown',e=>{
  const key=e.key.toLowerCase();
  if(key.startsWith('arrow')||[' ','f5','f9'].includes(key)) e.preventDefault();
  if(e.repeat) return;
  unlockAudio();
  session.keys.add(key);
  if(key==='b') togglePack();
  if(key==='j') toggleChronicle();
  if(key==='m') toggleSpellbook();
  if(/^[1-6]$/.test(key)&&!session.overlay) castSpell(spellIds[Number(key)-1]);
  if(key==='c') toggleCombat();
  if(key===' '&&state.player.combatMode&&!session.overlay){session.path=[];session.pending=null;strike(session.engagement);}
  if(key==='l'&&!session.overlay&&!session.speech) cycleDay();
  if(key==='u') toggleSound();
  if(key==='f5') saveChronicle();
  if(key==='f9') restoreChronicle();
  if(key==='escape'){
    if(session.overlay) setOverlay(null);
    else {session.speech=null; session.pending=null; session.engagement=null;session.path=[];}
  }
});
addEventListener('keyup',e=>session.keys.delete(e.key.toLowerCase()));
addEventListener('blur',()=>session.keys.clear());
resetCombat();
requestAnimationFrame(frame);
