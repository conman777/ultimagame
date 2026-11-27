const sera = zoneProp(briarwood,'folk',438,363,{
  role:'ranger',name:'Sera the Ranger',dir:3,equip:{weapon:'Shortbow'}
});
const seraTopics={
  road:()=>({
    court:'The abbey bell carries over the woods. The east road is safe as far as the brook.',
    crypt:'Listen for claws on stone. I can shoot down the long passages.',
    briarwood:'The shrine marks the old pilgrim road. Bandits have nested in the stone tower to the east.',
    thornwatch:'Garrick keeps me in arrows. Elira knows more about the old Order than she lets on.'
  })[state.zone],
  join:()=>{
    state.companion={x:sera.x,y:sera.y,zone:state.zone,dir:sera.dir,following:true,hp:25,maxHp:25,
      level:1,xp:0,nextXp:18,equip:{weapon:'Shortbow',armor:'Leather Jerkin',shield:null,light:null}};
    return 'My bow is yours. Let us see what the Captain is hiding.';
  },
  stay:()=>{
    state.companion.following=false;
    return 'I will keep watch here. Call when you need me.';
  },
  follow:()=>{
    state.companion.following=true;
    return 'Lead on, Wayfarer.';
  }
};
sera.topics=seraTopics;

let companionPath=[],companionRouteAt=0,companionAttackAt=0,companionBanterAt=0;
function companionHere(){
  return state.companion?.zone===state.zone ? state.companion : null;
}
function partyHere(){
  const member=companionHere();
  return member ? [player,member] : [player];
}
const companionSprite={k:'folk',role:'ranger',name:sera.name,topics:seraTopics};
function companionActor(){
  const member=companionHere();
  if(!member) return null;
  return Object.assign(companionSprite,member,{
    b:roomAt(state.zone,member.x,member.y)});
}
function resetCompanion(zone,x,y){
  companionPath=[];companionRouteAt=companionAttackAt=0;companionBanterAt=clock+12000;
  if(!state.companion?.following||!zone) return;
  const [dx,dy]=[[-13,4],[13,4],[0,13],[0,-13]].find(([a,b])=>
    !blocked(x+a,y+b)&&roomAt(zone,x+a,y+b)===roomAt(zone,x,y)&&
    !blocked(x+a/2,y+b/2))||[0,0];
  Object.assign(state.companion,{zone,x:x+dx,y:y+dy,walk:0,combatMode:false});
}
function healCompanion(amount){
  const member=companionHere();
  if(member) member.hp=Math.min(member.maxHp,member.hp+amount);
}
function updateCompanion(dt){
  const ally=companionHere();
  if(!ally) return;
  ally.walk=0;ally.combatMode=false;
  if(!ally.hp) return;
  const ranged=items[ally.equip.weapon]?.ranged;
  const distance=o=>Math.hypot(o.x-ally.x,o.y-ally.y);
  const foe=enemies.filter(o=>o.hp&&o.b===roomAt(state.zone,ally.x,ally.y)&&distance(o)<96&&clearShot(o,ally))
    .sort((a,b)=>distance(a)-distance(b))[0];
  const reach=ranged?85:meleeReach;
  const nearby=foe&&distance(foe)<=reach;
  ally.combatMode=!!foe;
  if(nearby){
    companionPath=[];
    setDirection(ally,foe.x-ally.x,foe.y-ally.y);
    if(clock>=companionAttackAt){
      companionAttackAt=clock+(ranged?970:700);
      if(ranged){launch('arrow',foe.x,foe.y,playerStats(ally).atk,ally);sound('bow');}
      else {sound('sword');damageEnemy(foe,playerStats(ally).atk);}
      if(clock>=companionBanterAt){
        floatText(ranged?'I have the shot!':'With me!',ally.x,ally.y-42,'#c4e5a2');
        companionBanterAt=clock+17000;
      }
    }
    return;
  }
  const target=foe||player;
  if(!ally.following||distance(target)<(foe?14:18)) return;
  if(clearShot(target,ally)){
    companionPath=[];
    moveEnemy(ally,target.x,target.y,dt*70);
  }else{
    if(clock>=companionRouteAt){
      companionPath=findRoute(target.x,target.y,ally);
      companionRouteAt=clock+340;
    }
    if(companionPath.length){
      const [x,y]=companionPath[0];
      moveEnemy(ally,x,y,dt*70);
      if(Math.hypot(ally.x-x,ally.y-y)<.1) companionPath.shift();
    }
  }
  if(!foe&&state.zone==='thornwatch'&&clock>=companionBanterAt){
    floatText('Garrick keeps a good forge.',ally.x,ally.y-38,'#c4e5a2');
    companionBanterAt=clock+26000;
  }
}
function drawCompanion(o){
  person(o.x,o.y,o);
  if(o.hp===undefined||!o.combatMode&&o.hp===o.maxHp) return;
  const x=Math.round(o.x),y=Math.round(o.y)-34;
  box(x-10,y,20,4,ink);box(x-9,y+1,18,2,'#513335');
  box(x-9,y+1,Math.ceil(18*o.hp/o.maxHp),2,'#82ad64');
  if(!o.hp) lettering('Down',x-10,y-10,'#ddd5ad');
}
