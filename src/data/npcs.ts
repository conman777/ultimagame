import type { Npc, Point } from '../types';
import { apothecaryStock, smithStock } from './items';
import { COURT_INN } from './landmarks';

function npc(x: number,y: number,def: Omit<Npc,'x'|'y'|'k'>): Npc {
  return {k:'folk',x,y,...def};
}
const cloisterPatrol: Point[]=[[348,357],[365,362],[363,377],[348,368]];
const chapelPatrol: Point[]=[[423,292],[430,293],[438,288],[430,290]];
const courtPatrol: Point[]=[[532,365],[539,379],[531,397],[524,380]];
const gatePatrol: Point[]=[[674,373],[689,382],[682,402],[672,390]];
const valeInnPatrol: Point[]=[[654,337],[650,346],[660,342],[657,335]];
const provisionsPatrol: Point[]=[[630,392],[622,398],[627,407],[632,410],[627,400]];
const maraInnPatrol: Point[]=[[COURT_INN.x+81,COURT_INN.y+42],[COURT_INN.x+93,COURT_INN.y+41],
  [COURT_INN.x+94,COURT_INN.y+46],[COURT_INN.x+84,COURT_INN.y+48]];
const valeWarning='Good day. Keep clear of the east gate until the abbey is safe.';

export const monk=npc(350,357,{role:'monk',name:'Brother Oren',
  topics:{name:'Oren, of the Order of the Thorn.',job:'I keep the book of hours.',abbey:'The Rose Chapel is open to all.',
    reliquary:{action:'reliquary'},
    thorn:{action:'thorn'},reagents:{action:'trade'},orders:{action:'orders'}},
  pace:8,schedule:{byHour:[
    {hours:[10,17],shift:[null,cloisterPatrol,'Good day, pilgrim. The cloister garden asks for tending.']},
    {hours:[6,10],shift:['chapel',chapelPatrol,'Softly, pilgrim. The morning prayers have just begun.']},
    {shift:['chapel',chapelPatrol,'The chapel keeps its vigil. May the Rose watch over thee.']}
  ]}});
export const guard=npc(532,365,{role:'guard',name:'Warden Vale',
  topics:{name:'They call me Vale, the abbey warden.',job:'I watch the court and guard the east gate.',abbey:'Brother Oren keeps the chapel. Something stirs beneath it.',
    key:{action:'key'},
    road:{action:'gate'}},
  pace:11,schedule:{byHour:[
    {hours:[18,6],shift:['inn',valeInnPatrol,'Come warm thy hands. The flagstones are colder than they ought to be.']},
    {hours:[6,10],shift:[null,courtPatrol,'Good morn. There is scratching beneath the Rose Chapel flagstones.']},
    {hours:[13,16],shift:[null,gatePatrol,valeWarning]},
    {shift:[null,courtPatrol,valeWarning]}
  ]}});
export const host=npc(595,394,{role:'host',name:'Mara the Innkeeper',
  topics:{name:'Mara. My family has kept this inn for three generations.',job:'I bake bread and keep a bed for the road-weary.',abbey:'Take the stone walk west to find Brother Oren.',
    inn:{action:'inn'},
    trade:{action:'trade'}},
  pace:7,schedule:{byHour:[
    {hours:[6,10],shift:[null,provisionsPatrol,'Good morn. I am counting the provisions before I open the inn.']},
    {hours:[18,6],shift:['inn',maraInnPatrol,'Come in by the hearth. There is fresh bread for weary travelers.']},
    {shift:['inn',maraInnPatrol,'Welcome to the Pilgrim Inn. Fresh bread and a warm hearth await.']}
  ]}});
export const garrick=npc(398,301,{
  role:'smith',name:'Garrick the Blacksmith',pace:7, stock:smithStock,
  topics:{
    forge:'I temper my blades in running water from the Briarwood brook. The Captain bought six last spring.',
    orders:{action:'smithOrders'},
    trade:{action:'trade'}
  },
  schedule:{byPhase:[
    [null,[[376,355],[388,359],[395,354]],'Dawn and the coals are cold. I open the forge when the sun clears the trees.'],
    ['smithy',[[403,302],[411,300],[420,310]],'Mind the sparks. I have steel from the old kingdom, and arrows for the road.'],
    [null,[[458,381],[469,383],[469,391]],'A good evening to cool off by the well. My wares are still for sale.'],
    ['smithy',[[407,310],[402,315],[414,320]],'I bank the forge at night. Keep your voice down and we can still trade.']
  ]}
});
export const elira=npc(566,304,{
  role:'herbalist',name:'Elira the Apothecary',pace:6,stock:apothecaryStock,
  topics:{
    runes:'Greater Heal restores the whole party. Flame Nova sears every foe within reach of the caster.',
    order:'Brother Oren and I keep the same vows. That is why the black-thorn seal troubles me.',
    orders:{action:'orders'},trade:{action:'trade'}
  },
  schedule:{byPhase:[
    [null,[[570,352],[581,359],[589,352]],'The dew has barely lifted. I am sorting the herbs I gathered before sunrise.'],
    ['apothecary',[[556,300],[565,303],[571,309]],'Blessings of the thorn. Need a draught, a reagent, or a rune?'],
    ['apothecary',[[545,302],[551,311],[557,313]],'Dusk is the right time to steep nightshade. Tell me what brings you east.'],
    [null,[[519,382],[527,388],[532,380]],'I walk the square after dark. The lanterns keep the paths bright.']
  ]}
});

export const seraRoad={
    court:'The abbey bell carries over the woods. The east road is safe as far as the brook.',
    crypt:'Listen for claws on stone. I can shoot down the long passages.',
    briarwood:'The shrine marks the old pilgrim road. Bandits have nested in the stone tower to the east.',
    thornwatch:'Garrick keeps me in arrows. Elira knows more about the old Order than she lets on.'
};
export const sera = npc(438,363,{
  role:'ranger',name:'Sera the Ranger',dir:3,equip:{weapon:'Shortbow'},
  topics:{road:{action:'seraRoad'},join:{action:'join'},stay:{action:'stay'},follow:{action:'follow'}}
});
monk.dir=2;

export const seraGreeting={
  recruited:'Ready when you are, Wayfarer.',
  waiting:'The bandits have closed the old pilgrim road. We could travel together.'
};
