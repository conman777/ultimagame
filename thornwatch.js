const smithy=surfaceBuilding('Thornwatch Smithy',339,265,111,79,{
  sign:'SMITHY',icon:'Tempered Blade'
});
const apothecary=surfaceBuilding('The Herb & Candle Apothecary',498,263,116,81,{
  chapel:true,sign:'HERB & CANDLE',icon:'Potion'
});
const hamletRoad=(x,y)=>Math.min(
  Math.abs(y-(371+11*Math.sin(x/84)))-13,
  Math.hypot((x-478)*.57,(y-361)*.79)-57,
  Math.max(Math.abs(x-394)-9,339-y,y-374),
  Math.max(Math.abs(x-556)-9,339-y,y-374)
);
const thornwatch={
  buildings:[smithy,apothecary], objects:[smithy.door,apothecary.door],
  terrain:surfaceTerrain(hamletRoad)
};
roadPortal(thornwatch,48,367,'briarwood',[821,briarLane(821)],'BRIARWOOD','archway');
zoneProp(thornwatch,'well',479,366,{rx:14,ry:8});
for(const [x,y] of [[303,352],[449,369],[512,373],[622,353],[411,420],[550,421]]){
  zoneProp(thornwatch,'torch',x,y,{lit:()=>phaseAt(state.time)!==1,light:39});
}
for(const [x,y,l] of [[302,414,100],[540,415,98],[277,286,58],[616,286,60],[631,345,44]]){
  zoneProp(thornwatch,'fence',x,y,{length:l,solid:[x,y-2,x+l,y+2]});
}
for(const [x,y] of [[314,401],[394,416],[541,397],[631,409],[314,324],[649,337]]){
  zoneProp(thornwatch,'flowers',x,y);
}
forest(thornwatch,688,400,(x,y)=>hamletRoad(x,y)<15||x>251&&x<688&&y>225&&y<434||
  x<93&&y>318&&y<403);
for(const [x,y,variant] of [[287,336,2],[625,337,3],[655,382,0],[561,434,6],[396,439,1],[290,434,7]]){
  zoneProp(thornwatch,'tree',x,y,{variant,rx:4,ry:4});
}
roomProp(thornwatch,smithy,'hearth',38,23,{light:57,rx:10,ry:9});
roomProp(thornwatch,smithy,'anvil',48,41,{rx:9,ry:5});
roomProp(thornwatch,smithy,'quench',24,55,{rx:6,ry:5});
roomProp(thornwatch,smithy,'rack',88,27,{rx:11,ry:5,pick:[-23,-26,36,28]});
roomProp(thornwatch,smithy,'tools',65,19,{pick:[-17,-22,27,23]});
roomProp(thornwatch,smithy,'crate',90,57,{rx:7,ry:5});
roomProp(thornwatch,smithy,'torch',94,48,{light:36});
roomProp(thornwatch,apothecary,'bottles',31,27,{rx:12,ry:5});
roomProp(thornwatch,apothecary,'herbs',60,18,{});
roomProp(thornwatch,apothecary,'lectern',91,32,{rx:8,ry:6});
const kettleFire=roomProp(thornwatch,apothecary,'campfire',32,57,{light:43,rx:10,ry:6});
roomProp(thornwatch,apothecary,'cauldron',32,55,{source:kettleFire,rx:7,ry:5});
roomProp(thornwatch,apothecary,'table',85,60,{rx:12,ry:7});
roomProp(thornwatch,apothecary,'item',77,55,{item:'Candle',z:0,fixture:true,light:31});
roomProp(thornwatch,apothecary,'item',83,55,{item:'Mana Draught',z:0,fixture:true});

const smithStock=['Longbow','Tempered Blade','Kite Shield','Plate Mail','Arrows'];
const apothecaryStock=[...reagentStock,'Potion','Mana Draught','Greater Heal Scroll','Flame Nova Scroll'];
const garrick=zoneProp(thornwatch,'folk',398,301,{
  role:'smith',name:'Garrick the Blacksmith',pace:7, stock:smithStock,
  topics:{
    forge:'I temper my blades in running water from the Briarwood brook. The Captain bought six last spring.',
    orders:()=>bag.includes('Sealed Orders') ?
      'The wax bears a thorn inside a black circle. Elira will know who pressed that seal.' :
      "The highwaymen carry too much silver for common thieves. Try their Captain's watchtower.",
    trade:()=>openTrade(garrick)
  },
  shifts:[
    [null,[[376,355],[388,359],[395,354]],'Dawn and the coals are cold. I open the forge when the sun clears the trees.'],
    [smithy,[[403,302],[411,300],[420,310]],'Mind the sparks. I have steel from the old kingdom, and arrows for the road.'],
    [null,[[458,381],[469,383],[469,391]],'A good evening to cool off by the well. My wares are still for sale.'],
    [smithy,[[407,310],[402,315],[414,320]],'I bank the forge at night. Keep your voice down and we can still trade.']
  ]
});
const elira=zoneProp(thornwatch,'folk',566,304,{
  role:'herbalist',name:'Elira the Apothecary',pace:6,stock:apothecaryStock,
  topics:{
    runes:'Greater Heal restores the whole party. Flame Nova sears every foe within reach of the caster.',
    order:'Brother Oren and I keep the same vows. That is why the black-thorn seal troubles me.',
    orders:revealConspiracy,trade:()=>openTrade(elira)
  },
  shifts:[
    [null,[[570,352],[581,359],[589,352]],'The dew has barely lifted. I am sorting the herbs I gathered before sunrise.'],
    [apothecary,[[556,300],[565,303],[571,309]],'Blessings of the thorn. Need a draught, a reagent, or a rune?'],
    [apothecary,[[545,302],[551,311],[557,313]],'Dusk is the right time to steep nightshade. Tell me what brings you east.'],
    [null,[[519,382],[527,388],[532,380]],'I walk the square after dark. The lanterns keep the paths bright.']
  ]
});

function drawHamletProp(o,t){
  const x=Math.round(o.x),y=Math.round(o.y);
  if(o.k==='fence'){
    for(const j of [-9,-4]){
      box(x-4,y+j,o.length+5,3,ink);box(x-4,y+j,o.length+5,1,'#a57c4b');
    }
    for(let i=0;i<=o.length;i+=13){
      line(x+i,y,x+i-8,y-13,ink);line(x+i+1,y,x+i-7,y-13,'#c18b50');
    }
  }else if(o.k==='anvil'){
    timber(x,y,14,8,8);
    poly([[x-19,y-14],[x-13,y-17],[x+2,y-17],[x+8,y-14],[x+4,y-11],
      [x-3,y-10],[x-3,y-7],[x-10,y-7],[x-10,y-11]],'#656f75',ink);
    line(x-13,y-16,x+2,y-16,'#c8c9b9');line(x-9,y-13,x+3,y-13,'#a2a6a1');
    line(x-7,y-19,x+2,y-15,'#754928');box(x-9,y-20,5,2,'#c9b690');
  }else if(o.k==='quench'){
    oval(x,y-3,8,5,ink);oval(x,y-3,7,4,'#845331');
    oval(x,y-7,8,4,ink);oval(x,y-7,6,2,'#5a8f8d');
    line(x-3,y-8,x+2,y-8,'#bbdfbe');
    line(x-6,y-3,x-3,y-1,'#b1804b');line(x+3,y,x+6,y-3,'#a57547');
  }else if(o.k==='tools'){
    line(x-16,y-21,x+8,y-21,'#b88a54');
    for(let i=-13;i<=5;i+=6){
      line(x+i,y-20,x+i-2,y-9,'#aaada3');box(x+i-2,y-21,4,2,'#6b6863');
      box(x+i-3,y-10,3,3,'#663d2c');
    }
  }else if(o.k==='bottles'||o.k==='herbs'){
    timber(x,y,28,7,18);
    for(const j of [13,21]) for(let i=-24;i<-2;i+=5){
      if(o.k==='bottles') vial(x+i,y-j,['#ce7461','#79afa6','#b390cc','#ceb069'][hash(i,j)%4]);
      else {
        line(x+i,y-j-2,x+i+2,y-j+3,'#807650');
        box(x+i,y-j,3,3,['#88a259','#b7ac5c','#9972a0'][hash(i,j)%3]);
      }
    }
  }else if(o.k==='lectern'){
    timber(x,y,13,9,13);
    itemIcon('Book',x-13,y-16);
    itemIcon('Candle',x-2,y-14,true,t);
  }else return false;
  return true;
}
