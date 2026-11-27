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
  '>':'.../X../.X./..X/.X./X../...', ' ':'..', '(':'..X/.X./.X./.X./.X./.X./..X', ')':'X../.X./.X./.X./.X./.X./X..'
};

const font = Object.fromEntries(Object.entries(glyphs).map(([letter, mask]) => {
  const rows = mask.split('/');
  const pixels: [number, number][] = [];
  rows.forEach((row, y) => [...row].forEach((pixel, x) => { if (pixel === 'X') pixels.push([x, y]); }));
  return [letter, { advance: rows[0].length + 1, pixels }];
}));
export const glyph = (letter: string) => font[letter === '−' ? '-' : letter] ?? font['?'];
export const textWidth = (value: string) => [...value].reduce((sum, letter) => sum + glyph(letter).advance, 0);
export function wrap(value: string, width: number) {
  const rows: string[] = [];
  let current = '';
  for (const word of value.split(' ')) {
    const joined = current ? current + ' ' + word : word;
    if (current && textWidth(joined) > width) {
      rows.push(current);
      current = word;
    } else current = joined;
  }
  if (current) rows.push(current);
  return rows;
}
