const people=[
'   hhhh   |  hHHHHh  |  hssssH  |   skks   |   ssss   |  mHHHHm  | mhMMMMhm | shHMMHhs |  hgbbgh  |  hHHHHh  |  hHHHHh  |   kk kk  |   bb bb  ',
'   hhhh   |  hHHHHh  |  hHHHHh  |   hHHh   |   hhhh   |  hHHHHh  | hhHHHHhh | shHHHHhs |  hHHHHh  |  hHHHHh  |  hHHHHh  |   kk kk  |   bb bb  ',
'   hhhh   |  hHHHHh  |  hHHsss  |   hHskss |   hhsss  |  hhMMh   |  hHMMms  |  hHHmss  |  hHHbg   |  hHHHh   |  hHHHh   |   kk kk  |   bb bb  '];
function person(x,y,o){let side=o.dir||0,rows=people[Math.min(2,side)].split('|'),p={h:o.dark||'#743631',H:o.color||'#b84838',s:'#daad78',k:'#443831',m:'#909ca0',M:'#bfcbbe',b:'#634732',g:'#e1b668'};oval(x,y,6,2,'#575844');rows.forEach((row,j)=>[...row].forEach((v,i)=>{if(p[v])box(x+(side===3?9-i:i)-5,y-16+j+(j>10&&o.walk?(i<5?1:-1):0),1, j===10?3:1,p[v])}))}
