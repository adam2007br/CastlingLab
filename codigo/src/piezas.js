/* piezas propias: un perfil torneado por figura y varios materiales.
   Cada parte se escribe solo por su mitad derecha (radio, altura) y se refleja. */
const PIE=(()=>{
const f1=v=>+v.toFixed(2);
/* mitad: [[tipo,...puntos r,y]] ; k encoge el radio para sacar sombras y brillos */
const seg=h=>{const o=[];let p=[h[0][1],h[0][2]];for(const s of h.slice(1)){const q=s.slice(1);o.push([s[0],p,...Array.from({length:q.length/2},(_,i)=>[q[i*2],q[i*2+1]])]);p=q.slice(-2)}return o};
const ida=(g,k)=>g.map(s=>s[0]+s.slice(2).map(([r,y])=>f1(50+r*k)+' '+f1(y)).join(' ')).join('');
const vta=(g,k)=>[...g].reverse().map(s=>s[0]+s.slice(1,-1).reverse().map(([r,y])=>f1(50+r*k)+' '+f1(y)).join(' ')).join('');
const cuerpo=h=>{const g=seg(h),[,r,y]=h[0],e=g.at(-1).at(-1);return`M${f1(50+r)} ${y}${ida(g,1)}L${f1(50-e[0])} ${e[1]}${vta(g,-1)}z`};
const franja=(h,a,b)=>{const g=seg(h),[,r,y]=h[0],e=g.at(-1).at(-1);return`M${f1(50+r*b)} ${y}${ida(g,b)}L${f1(50+e[0]*a)} ${e[1]}${vta(g,a)}z`};
/* bola y aro */
const bola=(y,r)=>[['M',0,y-r],['C',r*.56,y-r,r,y-r*.56,r,y],['C',r,y+r*.56,r*.56,y+r,0,y+r]];
const aro=(y,r,h,q=h*.45)=>[['M',0,y],['L',r-q,y],['Q',r,y,r,y+q],['L',r,y+h-q],['Q',r,y+h,r-q,y+h],['L',0,y+h]];
const pie=(r,a=80)=>[['M',0,a],['L',r-6,a],['C',r-1,a,r,a+3,r,a+6],['L',r,90],['Q',r,92.5,r-2.5,92.5],['L',0,92.5]];
/* figuras: lista de partes, de abajo a arriba. n = trazado suelto del caballo */
const CAB={d:'M27 80C26 67 37 62 41 52C36 55 32 55 29.500 58.500C27 62 23 62.500 20 60.500C15.500 57.500 13 53 14.500 48.500C17 43 22 38 25 31C27 26 30 22 34.500 19.500L35 9.500C39 10.500 42.500 13 45 16.500C66 17 79 36 78 58C77.700 67 76 74 75 80z',
 s:'M45 16.500C66 17 79 36 78 58C77.700 67 76 74 75 80L61 80C66 62 66 36 45 16.500z',h:'M29 34C31 28 34 24.500 38 23.500C36 27 34 31 32.500 35z',
 l:'M48 27C57 32 62 41 63 51M41 52C46 50 49.500 46.500 50.500 42',e:[35,33.500,2.700],o:[20.500,51,1.600]};
const FAM={
 clasica:{p:[pie(25),[['M',0,48],['L',8.5,48],['C',10,62,14,72,20,80],['L',0,80]],aro(44,15.5,6.5),bola(31,14)],
  r:[pie(29),[['M',0,38],['L',17.5,38],['C',18.500,56,20,70,24,80],['L',0,80]],[['M',0,32],['L',24,32],['Q',24,39,18.500,41],['L',0,41]],'torre'],
  b:[pie(27),[['M',0,54],['L',9,54],['C',10.500,66,14,74,21,80],['L',0,80]],aro(50,16.5,6.5),[['M',0,17],['C',10,24,18,33,17,41],['C',16.500,46,14,49,11,51],['L',0,51]],bola(13.500,5.5)],
  q:[pie(30),[['M',0,46],['L',13,46],['C',14,60,17,72,24,80],['L',0,80]],aro(46,19,6.5),'dama'],
  k:[pie(30),[['M',0,50],['L',12.500,50],['C',14,62,17,72,24,80],['L',0,80]],aro(49,19,6.5),'rey'],
  n:[pie(29),'cab']},
 nordica:{p:[[['M',0,42],['L',5,42],['C',7,62,14,82,22,92],['L',0,92]],bola(33,13)],
  r:[[['M',0,16],['L',19,16],['Q',21,16,21,18.500],['C',21,34,15,46,15,58],['C',15,72,20,84,24,92],['L',0,92]],'muesca'],
  b:[[['M',0,48],['L',6,48],['C',8,66,16,82,24,92],['L',0,92]],[['M',0,8],['C',9,22,16,30,15,39],['C',14,48,7,52,0,52]]],
  q:[[['M',0,40],['L',7,40],['C',9,62,18,82,26,92],['L',0,92]],[['M',0,20],['L',25,20],['C',22,36,14,46,0,46]],bola(14,5.5)],
  k:[[['M',0,40],['L',7,40],['C',9,62,18,82,26,92],['L',0,92]],[['M',0,24],['L',17,24],['C',18,36,12,46,0,46]],'cruz2'],
  n:['cabN']},
};
/* piezas sueltas que no salen de un torno */
const SUE={
 torre:{d:'M25 12h10.500v7h9v-7h11v7h9v-7H75v17q0 5-5 5H30q-5 0-5-5z',s:'M64.500 12H75v17q0 5-5 5H60q4.500-5 4.500-15z',h:'M28.500 15.500h3V28h-3z'},
 dama:{d:'M31 47L20.500 23.500L34 32.500L37.500 16L46 29.500L50 13L54 29.500L62.500 16L66 32.500L79.500 23.500L69 47z',s:'M62.500 16L66 32.500L79.500 23.500L69 47H57Q63 34 62.500 16z',h:'M27 32.500l7 5 1 6h-3.500z',b:[[19.5,21,4.2],[37,13.5,4.2],[50,9.5,4.6],[63,13.5,4.2],[80.5,21,4.2]]},
 rey:{d:'M50 30C46 22 28 20 24 31C21 40 31 45 33.500 51H66.500C69 45 79 40 76 31C72 20 54 22 50 30z',s:'M56 25C63 21 73.500 22.500 76 31C79 40 69 45 66.500 51H57C63 42 64 33 56 25z',h:'M30 28.500c3-2.500 7-2.500 10-1c-4 1-7 3-8.500 7c-2-1.500-2.500-4-1.500-6z',c:'M46.500 27.500V19.500H39.500V12.500H46.500V5.500H53.500V12.500H60.500V19.500H53.500V27.500z'},
 muesca:{x:'M44 15.500h12v11q0 3-3 3h-6q-3 0-3-3z'},
 cruz2:{d:'M46.500 24V17H40V10.500H46.500V4H53.500V10.500H60V17H53.500V24z',s:'M51.500 4H53.500V10.500H60V17H53.500V24H51.500z'},
 cab:CAB,
 cabN:{d:'M26 92C27 72 42 62 40 50L22 56C16 54 14 48 17 43L34 24L36 11C58 12 72 30 72 54C72 70 74 82 78 92z',s:'M36 11C58 12 72 30 72 54C72 70 74 82 78 92H60C62 70 62 36 36 11z',h:'M32 30l3-3.500 3 1-6 9z',e:[36,34,2.500]}};
/* pinta una parte lisa a dos tonos con contorno */
const lisa=(P,c,w=4.2)=>{const[o,b,s,h]=c,st=`stroke="${o}" stroke-width="${w}" stroke-linejoin="round"`,pt=(d,f)=>`<path d="${d}" fill="${f}"/>`;
 if(typeof P!=='string')return`<path d="${cuerpo(P)}" fill="${b}" ${st}/>${pt(franja(P,.34,1),s)}${pt(franja(P,-.8,-.56),h)}`;
 const z=SUE[P];if(z.x)return pt(z.x,o);
 return`${z.b?z.b.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${x>60?s:b}" ${st}/>`).join(''):''}${z.c?`<path d="${z.c}" fill="${b}" ${st}/><path d="M51 5.500h2.500V12.500H60.500V19.500H53.500V27.500H51z" fill="${s}"/>`:''}<path d="${z.d}" fill="${b}" ${st}/>${pt(z.s,s)}${z.h?pt(z.h,h):''}${z.l?`<path d="${z.l}" fill="none" stroke="${o}" stroke-width="${w*.72}" stroke-linecap="round"/>`:''}${z.e?`<circle cx="${z.e[0]}" cy="${z.e[1]}" r="${z.e[2]}" fill="${o}"/>`:''}${z.o?`<circle cx="${z.o[0]}" cy="${z.o[1]}" r="${z.o[2]}" fill="${o}"/>`:''}`};
const todo=(t,fam,c,w)=>FAM[fam][t].map(P=>lisa(P,c,w)).join('')+(t==='b'&&fam==='clasica'?`<path d="M52 37L60 26" stroke="${c[0]}" stroke-width="4" stroke-linecap="round"/>`:'');
/* silueta de una vez, para cristal, neón y tinta */
const sil=(t,fam)=>FAM[fam][t].map(P=>typeof P==='string'?(SUE[P].d||'')+(SUE[P].c||'')+(SUE[P].b||[]).map(([x,y,r])=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`).join(''):cuerpo(P));
const som=(t,fam)=>FAM[fam][t].map(P=>typeof P==='string'?SUE[P].s||'':franja(P,.34,1));
const bri=(t,fam)=>FAM[fam][t].map(P=>typeof P==='string'?SUE[P].h||'':franja(P,-.8,-.56));
/* gema: tallas planas */
const GEM={p:{o:[[50,18],[63,28],[62,42],[56,48],[60,66],[73,80],[70,92],[30,92],[27,80],[40,66],[44,48],[38,42],[37,28]],c:[[50,33],[50,48],[50,68],[50,84]]},
 r:{o:[[28,12],[38,12],[42,20],[58,20],[62,12],[72,12],[74,30],[64,40],[66,66],[78,80],[75,92],[25,92],[22,80],[34,66],[36,40],[26,30]],c:[[50,30],[50,42],[50,66],[50,82]]},
 n:{o:[[40,8],[52,16],[70,28],[78,50],[74,70],[79,80],[76,92],[26,92],[23,80],[34,68],[44,52],[28,60],[15,54],[15,46],[28,30],[36,20]],c:[[46,34],[60,46],[56,68],[50,84]]},
 b:{o:[[50,7],[60,22],[67,36],[60,50],[58,66],[75,80],[72,92],[28,92],[25,80],[42,66],[40,50],[33,36],[40,22]],c:[[50,32],[50,50],[50,68],[50,84]]},
 q:{o:[[50,8],[58,26],[68,14],[69,30],[82,24],[70,48],[62,54],[62,66],[80,80],[77,92],[23,92],[20,80],[38,66],[38,54],[30,48],[18,24],[31,30],[32,14],[42,26]],c:[[50,36],[50,52],[50,68],[50,84]]},
 k:{o:[[46,5],[54,5],[54,12],[61,12],[61,19],[54,19],[54,26],[70,24],[78,34],[66,50],[62,66],[80,80],[77,92],[23,92],[20,80],[38,66],[34,50],[22,34],[30,24],[46,26],[46,19],[39,19],[39,12],[46,12]],c:[[50,36],[50,52],[50,68],[50,84]]}};
const gema=(t,c)=>{const{o,c:K}=GEM[t],n=o.length,cer=p=>K.reduce((a,k)=>Math.hypot(k[0]-p[0],(k[1]-p[1])*1.2)<Math.hypot(a[0]-p[0],(a[1]-p[1])*1.2)?k:a);let s='';for(let i=0;i<n;i++){const a=o[i],b=o[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],k=cer(m),nx=b[1]-a[1],ny=a[0]-b[0],l=Math.hypot(nx,ny)||1,luz=(nx*-.62+ny*-.78)/l,ix=luz>.55?3:luz>.05?2:luz>-.5?1:0,ka=cer(a),kb=cer(b);s+=`<path d="M${a}L${b}L${kb}${ka===kb?'':'L'+ka}z" fill="${c[ix]}" stroke="${c[ix]}" stroke-width=".5"/>`}
 return`<path d="M${o.join('L')}z" fill="${c[1]}" stroke="${c[4]}" stroke-width="4" stroke-linejoin="round"/>${s}<path d="M${o.join('L')}z" fill="none" stroke="${c[4]}" stroke-width="2.400" stroke-linejoin="round"/><path d="M${K.map(k=>k.join(' ')).join('L')}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.200"/>`};
/* píxel: 16 x 16, # contorno, o base, s sombra, h brillo */
const PIX={p:`......####......
.....#hoos#.....
....#hooooS#....
....#hoooos#....
....#ooooos#....
.....#ooos#.....
....########....
...#hooooos#....
....########....
.....#hos#......
.....#hos#......
....#hooos#.....
...#hoooooos#...
..############..
..#hoooooooss#..
..############..`,r:`..###.####.###..
..#h#.#oo#.#s#..
..#h###oo###s#..
..#hoooooooss#..
..############..
...#hoooooos#...
....########....
....#hoooos#....
....#hoooos#....
....#hoooos#....
....#hoooos#....
...#hoooooos#...
..############..
.#hoooooooooss#.
.#hoooooooosss#.
.##############.`,n:`......##........
.....#h###......
....#hoooo##....
...#hoooooos#...
..#ho#ooooos##..
.#hooooooooos#..
#hoooooooooos#..
#oo#oo##ooooss#.
.##.##.#oooos#..
......#hoooos#..
.....#hoooooss#.
....#hoooooos#..
..############..
.#hoooooooooss#.
.#hoooooooosss#.
.##############.`,b:`.......##.......
......#hs#......
.......##.......
......#ho#......
.....#hoo#s#....
....#hoo#oos#...
....#ho#ooos#...
....#hooooos#...
.....#ooooo#....
....########....
.....#hoos#.....
.....#hoos#.....
....#hoooos#....
..############..
..#hoooooooss#..
..############..`,q:`.##....##....##.
#hs#..#hs#..#hs#
.##.#..##..#.##.
.#o##.#oo#.##s#.
.#hoo#oooo#oos#.
..#hooooooooss#.
..#hoooooooos#..
...#hoooooos#...
...##########...
....#hoooos#....
....#hoooos#....
...#hoooooos#...
..############..
.#hoooooooooss#.
.#hoooooooosss#.
.##############.`,k:`.......##.......
.....##hs##.....
.....#hoos#.....
.....##hs##.....
..####.##.####..
.#hooo#oo#ooos#.
.#hooooooooooS#.
.#hooooooooos#..
..#hooooooos#...
...##########...
....#hoooos#....
...#hoooooos#...
..############..
.#hoooooooooss#.
.#hoooooooosss#.
.##############.`};
const pixel=(t,c)=>{let s='';PIX[t].split('\n').forEach((r,y)=>{for(let x=0;x<16;){const k=r[x].toLowerCase();if(k==='.'){x++;continue}let n=1;while(x+n<16&&r[x+n].toLowerCase()===k)n++;s+=`<path fill="${{'#':c[0],o:c[1],s:c[2],h:c[3]}[k]}" d="M${x*6+2} ${y*5.8+1}h${n*6+.15}v5.950h${-n*6-.15}z"/>`;x+=n}});return`<g shape-rendering="crispEdges">${s}</g>`};
/* bauhaus: solo círculos, cuadrados y triángulos */
const BAU={p:(a,b)=>`<circle cx="50" cy="40" r="17" fill="${a}"/><path d="M31 86a19 19 0 0 1 38 0z" fill="${b}"/>`,r:(a,b)=>`<path d="M26 14h14v14h20V14h14v36H26z" fill="${a}"/><path d="M26 54h48v32H26z" fill="${b}"/>`,n:(a,b)=>`<path d="M34 12a40 40 0 0 1 40 40v34H52V56H18z" fill="${a}"/><path d="M52 56h22v30H30z" fill="${b}"/><circle cx="43" cy="36" r="4.500" fill="${b}"/>`,b:(a,b)=>`<path d="M50 8L72 52H28z" fill="${a}"/><path d="M26 86a24 24 0 0 1 48 0z" fill="${b}"/><circle cx="50" cy="42" r="5" fill="${b}"/>`,q:(a,b)=>`<path d="M18 18l16 16 16-20 16 20 16-16-8 36H26z" fill="${a}"/><path d="M24 86a26 26 0 0 1 52 0z" fill="${b}"/>`,k:(a,b)=>`<path d="M42 6h16v12h12v14H58v12H42V32H30V18h12z" fill="${a}"/><path d="M22 86V50h56v36z" fill="${b}"/><circle cx="50" cy="68" r="8" fill="${a}"/>`};
return{todo,sil,som,bri,gema,pixel,BAU,FAM,CAB}})();
/* juegos: nombre, colores claros y oscuros propios. Con «Mis colores» se recalculan */
const JGO={
 tinta:['Grabado','#fffdf6','#1c1a19'],torneo:['Torneo','#ffffff','#262626'],boj:['Boj y ébano','#f7dcae','#4a2d20'],nordica:['Nórdica','#f3e6d0','#3d4a57'],gema:['Gema','#f1dcb4','#36407a'],vidrio:['Vidrio','#ffffff','#1d3d5c'],oro:['Oro y acero','#f2c65a','#5d6673'],bauhaus:['Bauhaus','#f7f1e3','#20242b'],pixel:['Píxel','#fff4d6','#4a4f7d'],neon:['Neón','#6ff2ff','#ff74d0']};
/* juego de torneo de Colin M. L. Burnett, el clásico de los diagramas en red */
const TORN={},torU=(t,w)=>{const d=D.torneo,k=(w?'w':'b');return'data:image/svg+xml,'+encodeURIComponent(d[k+t]||d[k+t.toUpperCase()])};
const tin=c=>{const l=lum(c);return l>.5?[mix(mx2(c,'#3a2418',.86),0,.2),c,mx2(c,'#7a5a3c',.24),mix(c,1,.75)]:[mix(c,0,.72),c,mix(c,0,.28),mix(c,1,.22)]};
const pieza=(k,t,w,cw,cb)=>{const P=PIE,c=(w?cw:cb)||(JGO[k]||JGO.tinta)[w?1:2],q=tin(c),id=w?'W':'B';
 if(k==='torneo')return`<image href="${TORN[(w?'w':'b')+t]||=torU(t,w)}" x="5" y="5" width="90" height="90"/>`;
 if(k==='nordica')return P.todo(t,'nordica',q,3.6);
 if(k==='gema')return P.gema(t,w?[mx2(c,'#8a4f1e',.62),mx2(c,'#a8672b',.34),c,mix(c,1,.72),'#4a2b14']:[mix(c,0,.5),mix(c,0,.12),mix(c,1,.2),mix(c,1,.52),'#0c0f24']);
 if(k==='pixel')return P.pixel(t,q);
 if(k==='bauhaus'){const o=w?'#1b1b1d':'#fffaf0';return`<g stroke="${o}" stroke-width="${w?3.4:2.6}" stroke-linejoin="round">${P.BAU[t](w?c:c,w?'#e0543e':'#f0b429')}</g>`}
 if(k==='boj'||k==='oro'){const g=(k==='boj'?'mb':'mo')+id,o=mix(c,0,k==='boj'?.62:.68);return P.sil(t,'clasica').map((d,i)=>`<path d="${d}" fill="url(#${g})" stroke="${o}" stroke-width="2.600" stroke-linejoin="round"/>${k==='boj'?`<path d="${d}" fill="url(#veta)" opacity="${w?.5:.7}"/>`:''}<path d="${P.bri(t,'clasica')[i]}" fill="#fff" opacity="${k==='oro'?.62:w?.42:.2}"/>`).join('')+(t==='n'?`<path d="${P.CAB.l}" fill="none" stroke="${o}" stroke-width="2.600" stroke-linecap="round"/><circle cx="35" cy="33.500" r="2.600" fill="${o}"/>`:t==='b'?`<path d="M52 37L60 26" stroke="${o}" stroke-width="3.400" stroke-linecap="round"/>`:'')}
 if(k==='vidrio')return P.sil(t,'clasica').map((d,i)=>`<path d="${d}" fill="${c}" fill-opacity="${w?.62:.72}" stroke="${w?'#2f5469':'#06121f'}" stroke-width="2.600" stroke-linejoin="round"/><path d="${P.som(t,'clasica')[i]}" fill="${w?'#7fb4cf':'#4fa3d8'}" opacity="${w?.42:.4}"/><path d="${P.bri(t,'clasica')[i]}" fill="#fff" opacity="${w?.95:.62}"/>`).join('')+(t==='n'?`<circle cx="35" cy="33.500" r="2.600" fill="${w?'#5f7f92':'#bfe6ff'}"/>`:'');
 if(k==='tinta'){const o='#1c1a19',d=P.sil(t,'clasica');return d.map((d,i)=>`<path d="${d}" fill="${w?'#fffdf6':o}" stroke="${w?o:'#fffdf6'}" stroke-width="${w?3.6:5}" stroke-linejoin="round"/><path d="${d}" fill="${w?'none':o}" stroke="${o}" stroke-width="${w?0:2.4}" stroke-linejoin="round"/><path d="${P.som(t,'clasica')[i]}" fill="url(#raya${id})"/>${w?'':`<path d="${P.bri(t,'clasica')[i]}" fill="#fffdf6" opacity=".9"/>`}`).join('')+(t==='n'?`<path d="${P.CAB.l}" fill="none" stroke="${w?o:'#fffdf6'}" stroke-width="2.600" stroke-linecap="round"/><circle cx="35" cy="33.500" r="2.800" fill="${w?o:'#fffdf6'}"/>`:t==='b'?`<path d="M52 37L60 26" stroke="${w?o:'#fffdf6'}" stroke-width="3" stroke-linecap="round"/>`:'')}
 if(k==='neon'){const d=P.sil(t,'clasica').map(d=>`<path d="${d}"/>`).join('');return`<g stroke-linejoin="round"><g fill="#0c0f18" stroke="${c}" stroke-opacity=".28" stroke-width="9">${d}</g><g fill="#0c0f18" stroke="${c}" stroke-width="3.400">${d}</g><g fill="${c}" fill-opacity=".1" stroke="#fff" stroke-opacity=".75" stroke-width=".9">${d}</g></g>${t==='n'?`<circle cx="35" cy="33.500" r="3" fill="${c}"/>`:''}`}
 return P.todo(t,'clasica',q)};
const DEFP=()=>DEFE()+(()=>{const g=(id,a)=>`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0">${a.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`,mc=S.mc,w=mc&&S.w,b=mc&&S.b,B=(id,c)=>g(id,[[0,mix(c,0,.22)],[.22,mix(c,1,.28)],[.5,c],[1,mix(c,0,.42)]]),O=(id,c)=>g(id,[[0,mix(c,0,.4)],[.16,mix(c,1,.55)],[.32,c],[.55,mix(c,0,.34)],[.7,mix(c,1,.42)],[.84,c],[1,mix(c,0,.5)]]);
 return B('mbW',w||JGO.boj[1])+B('mbB',b||JGO.boj[2])+O('moW',w||JGO.oro[1])+O('moB',b||JGO.oro[2])+`<pattern id="veta" width="100" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(84)"><path d="M0 4C30 1 60 8 100 4M0 11C40 16 70 7 100 11M0 19C20 15 60 23 100 19M0 26C50 30 70 21 100 26M0 34C30 30 80 38 100 34" fill="none" stroke="#2a1206" stroke-opacity=".42" stroke-width="1.300"/></pattern><pattern id="rayaW" width="4.500" height="4.500" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><path d="M0 1h4.500" stroke="#1c1a19" stroke-width="1.500"/></pattern><pattern id="rayaB" width="4.500" height="4.500" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><path d="M0 1h4.500" stroke="#fffdf6" stroke-opacity=".34" stroke-width=".9"/></pattern>`})();
