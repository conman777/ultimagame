import { box, ink } from '../engine/canvas';
import { session } from '../engine/session';
import type { Control, Point } from '../types';

// Bitmap lettering and ornamental UI. All glyph masks also define their own outline.
const glyphs = {
  A:'..X../.X.X./.X.X./.XXX./.X.X./.X.X./XX.XX', B:'XXX./.X.X/.X.X/.XX./.X.X/.X.X/XXX.',
  C:'.XXX/X..X/X.../X.../X.../X..X/.XX.', D:'XXX./.X.X/.X.X/.X.X/.X.X/.X.X/XXX.',
  E:'XXXX/.X.X/.X../.XX./.X../.X.X/XXXX', F:'XXXX/.X.X/.X../.XX./.X../.X../XXX.',
  G:'.XX/X../X../X.X/X.X/X.X/.XX', H:'X.X/X.X/X.X/XXX/X.X/X.X/X.X',
  I:'XXX/.X./.X./.X./.X./.X./XXX', J:'..X/..X/..X/..X/..X/X.X/.X.',
  K:'X.X/X.X/XX./X../XX./X.X/X.X', L:'X../X../X../X../X../X../XXX',
  M:'X...X/XX.XX/X.X.X/X.X.X/X...X/X...X/X...X', N:'X..X/XX.X/XX.X/X.XX/X.XX/X..X/X..X',
  O:'.X./X.X/X.X/X.X/X.X/X.X/.X.', P:'XX./X.X/X.X/XX./X../X../X..',
  Q:'.XX./X..X/X..X/X..X/X.XX/.XX./...X', R:'XXX./.X.X/.X.X/.XX./.X.X/.X.X/XX.X',
  S:'.XX/X../X../.X./..X/..X/XX.', T:'XXXXX/..X../..X../..X../..X../..X../.XXX.',
  U:'X.X/X.X/X.X/X.X/X.X/X.X/.X.', V:'X...X/X...X/X...X/X...X/.X.X./.X.X./..X..',
  W:'X...X/X...X/X...X/X.X.X/X.X.X/XX.XX/.X.X.', X:'X.X/X.X/X.X/.X./X.X/X.X/X.X',
  Y:'X...X/.X.X./.X.X./..X../..X../..X../.XXX.', Z:'XXX/..X/..X/.X./X../X../XXX',
  a:'.../.../.XX/X.X/XXX/X.X/.XX', b:'X../X../XX./X.X/X.X/X.X/XX.',
  c:'.../.../.XX/X../X../X../.XX', d:'..X/..X/.XX/X.X/X.X/X.X/.XX',
  e:'.../.../.X./X.X/XXX/X../.XX', f:'.XX/.X./XXX/.X./.X./.X./.X.',
  g:'.../.../.XX/X.X/X.X/.XX/..X/XX.', h:'X../X../XX./X.X/X.X/X.X/X.X',
  i:'X/./X/X/X/X/X', j:'.X/../.X/.X/.X/.X/.X/X.', k:'X../X../X.X/XX./X../XX./X.X',
  l:'X./X./X./X./X./X./.X', m:'...../...../XX.X./X.X.X/X.X.X/X...X/X...X',
  n:'.../.../XX./X.X/X.X/X.X/X.X', o:'.../.../.X./X.X/X.X/X.X/.X.',
  p:'.../.../XX./X.X/X.X/XX./X../X..', q:'.../.../.XX/X.X/X.X/.XX/..X/..X',
  r:'.../.../X.X/XX./X../X../X..', s:'.../.../.XX/X../.X./..X/XX.',
  t:'.../.X./XXX/.X./.X./.X./..X', u:'.../.../X.X/X.X/X.X/X.X/.XX',
  v:'.../.../X.X/X.X/X.X/X.X/.X.', w:'...../...../X...X/X...X/X.X.X/X.X.X/.X.X.',
  x:'.../.../X.X/X.X/.X./X.X/X.X', y:'.../.../X.X/X.X/X.X/.XX/..X/XX.',
  z:'.../.../XXX/..X/.X./X../XXX', '0':'.X./X.X/X.X/X.X/X.X/X.X/.X.',
  '1':'.X./XX./.X./.X./.X./.X./XXX', '2':'XX./..X/..X/.X./X../X../XXX',
  '3':'XX./..X/..X/.X./..X/..X/XX.', '4':'X.X/X.X/X.X/XXX/..X/..X/..X',
  '5':'XXX/X../X../XX./..X/..X/XX.', '6':'.XX/X../X../XX./X.X/X.X/.X.',
  '7':'XXX/..X/..X/.X./.X./X../X..', '8':'.X./X.X/X.X/.X./X.X/X.X/.X.',
  '9':'.X./X.X/X.X/.XX/..X/..X/XX.',
  '&':'.XX./X..X/X.X./.X../X.X./X..X/.XX.',
  '.':'././././././X', ',':'../../../../../.X/.X/X.',
  "'":'X/X/././././.', ':':'././X/././X/.', '!':'X/X/X/X/X/./X',
  '?':'XX./..X/..X/.X./.X./.../.X.', '/':'..X/..X/.X./.X./X../X../...',
  '-':'.../.../.../XXX/.../.../...', '+':'.../.X./.X./XXX/.X./.X./...',
  '×':'.../.../X.X/.X./X.X/.../...', '<':'.../..X/.X./X../.X./..X/...',
  '>':'.../X../.X./..X/.X./X../...', ' ':'..'
};
const font = Object.fromEntries(Object.entries(glyphs).map(([c,s])=>{
  const rows=s.split('/'), width=rows[0].length+1, marks: Point[]=[];
  rows.forEach((row,y)=>[...row].forEach((a,x)=>{if(a==='X') marks.push([x,y]);}));
  return [c,{width,marks}];
}));
export const goldText='#f8e830';
export const textWidth=(s: string)=>[...s].reduce((w,c)=>w+(font[c]||font['?']).width,0);
export function lettering(s: string,x: number,y: number,color=goldText,scale=1,edge=ink) {
  const marks: Point[]=[];
  for(const c of s) {
    const glyph=font[c]||font['?'];
    for(const [a,b] of glyph.marks) marks.push([x+a*scale,y+b*scale]);
    x+=glyph.width*scale;
  }
  for(const [a,b] of marks) box(a-1,b-1,scale+2,scale+2,edge);
  for(const [a,b] of marks) box(a,b,scale,scale,color);
}
export function wrapText(text: string,maxWidth: number) {
  const lines=[];
  let line='';
  for(const word of text.split(' ')){
    const attempt=line?line+' '+word:word;
    if(line && textWidth(attempt)>maxWidth){lines.push(line);line=word;}
    else line=attempt;
  }
  lines.push(line);
  return lines;
}
export function action(label: string,x: number,y: number,run: () => void,color=goldText): Control {
  const width=textWidth(label);
  const hot=session.mouse.x>=x-2&&session.mouse.x<=x+width+2&&session.mouse.y>=y-3&&session.mouse.y<y+10;
  lettering(label,x,y,hot?'#fff6b5':color);
  const control={x:x-2,y:y-3,w:width+4,h:13,run};
  session.controls.push(control);
  return control;
}

