import { box, ink, line, oval, poly } from '../engine/canvas';
import { hash } from '../random';
import type { WorldObject } from '../types';
import { itemIcon, timber, vial } from './props';

export function drawHamletProp(o: WorldObject,t: number){
  const x=Math.round(o.x),y=Math.round(o.y);
  if(o.k==='fence'){
    for(const j of [-9,-4]){
      box(x-4,y+j,o.length!+5,3,ink);box(x-4,y+j,o.length!+5,1,'#a57c4b');
    }
    for(let i=0;i<=o.length!;i+=13){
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
