/* materiales del tablero: se dibujan una vez en un lienzo, sin imágenes descargadas */
const SP={madera:'Madera',torneo:'Torneo, más grave',piedra:'Piedra',suave:'Fieltro',digital:'Digital'};
const MAT={liso:'Liso',madera:'Madera',marmol:'Mármol',piedra:'Piedra',fieltro:'Fieltro',vidrio:'Vidrio',azulejo:'Azulejo',trama:'Rayado',pixel:'Píxel',rejilla:'Luz'};
const ruido=sem=>{const p=new Uint8Array(512);let s=sem*9301+49297;for(let i=0;i<256;i++)p[i]=i;for(let i=255;i>0;i--){s=(s*1103515245+12345)&0x7fffffff;const j=s%(i+1),t=p[i];p[i]=p[j];p[j]=t}for(let i=0;i<256;i++)p[i+256]=p[i];const h=(x,y)=>p[p[x&255]+(y&255)]/255,q=t=>t*t*(3-2*t);return(x,y)=>{const a=Math.floor(x),b=Math.floor(y),u=q(x-a),v=q(y-b),m=h(a,b),n=h(a+1,b),o=h(a,b+1),r=h(a+1,b+1);return m+(n-m)*u+(o-m)*v+(m-n-o+r)*u*v}};
const lienzo=(tx,l,d,W=720,N=8)=>{const cv=document.createElement('canvas');cv.width=cv.height=W;const g=cv.getContext('2d'),q=W/N,k=q/90,L=rgb(l),D=rgb(d);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){g.fillStyle=(x+y)%2?d:l;g.fillRect(Math.round(x*q),Math.round(y*q),Math.ceil(q)+1,Math.ceil(q)+1)}
 const im=['madera','marmol','piedra','fieltro'].includes(tx)&&g.getImageData(0,0,W,W);
 if(im){const a=im.data,n=ruido(7),n2=ruido(23);for(let Y=0;Y<W;Y++){const cy=Y/q|0,v=Y/k;for(let X=0;X<W;X++){const cx=X/q|0,u=X/k,dk=(cx+cy)%2,id=cx*17+cy*31,i=(Y*W+X)*4;let t=0;
   if(tx==='madera'){const ox=id*3.7,w=n(u*.011+ox,v*.02+id)*5,r=Math.sin((v*.085+w+n(u*.004+ox,v*.05)*3+id)*2.1);t=r*.055+(n2(u*.03+id,v*1.1)-.5)*.13+(n(id,id*1.7)-.5)*.16;t*=dk?1.15:.8}
   else if(tx==='marmol'){const o=id*5.3,a1=n(u*.008+o,v*.008)*2.6+n2(u*.03,v*.03+o)*.7+n(u*.09,v*.09)*.16,z=Math.abs(Math.sin(u*.011+v*.019+a1*2+id)),f=(1-z)**9*n(u*.02+o*2,v*.02+3)*1.5;t=(n(u*.02+o,v*.02)-.5)*.1+(dk?f*.42:-f*.26)}
   else if(tx==='piedra'){const z=n(u*.13,v*.13),e=n2(u*.31+9,v*.31);t=(n(u*.9,v*.9)-.5)*.09+(e>.8?(dk?.17:-.13):0)+(z>.83?(dk?-.12:.08):0)}
   else t=(n(u*1.9,v*1.9)-.5)*.13+(n2(u*.8+v*.3,v*.8-u*.3)-.5)*.1;
   const T=t>0?255:0,m=Math.abs(t);for(let c=0;c<3;c++)a[i+c]+=(T-a[i+c])*m}}g.putImageData(im,0,0)}
 const cas=f=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)f(x*q,y*q,(x+y)%2)};
 if(tx==='madera'||tx==='marmol'||tx==='piedra')cas((x,y)=>{g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x,y,q,1.2*k);g.fillRect(x,y,1.2*k,q);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x,y+q-1.2*k,q,1.2*k);g.fillRect(x+q-1.2*k,y,1.2*k,q)});
 if(tx==='fieltro'){g.lineWidth=1.6*k;g.setLineDash([7*k,5*k]);cas((x,y,o)=>{if(!o)return;g.strokeStyle='rgba(255,255,255,.3)';g.strokeRect(x+6*k,y+6*k,q-12*k,q-12*k)});g.setLineDash([])}
 if(tx==='vidrio')cas((x,y,o)=>{const z=g.createLinearGradient(x,y,x+q,y+q);z.addColorStop(0,`rgba(255,255,255,${o?.34:.75})`);z.addColorStop(.42,'rgba(255,255,255,.05)');z.addColorStop(.43,'rgba(255,255,255,0)');z.addColorStop(1,`rgba(10,40,70,${o?.24:.1})`);g.fillStyle=z;g.fillRect(x,y,q,q);g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1.5*k;g.strokeRect(x+.8*k,y+.8*k,q-1.6*k,q-1.6*k)});
 if(tx==='azulejo'){g.fillStyle=mix(d,0,.34);g.fillRect(0,0,W,W);cas((x,y,o)=>{const c=o?d:l,m=2.4*k,r=9*k,b=(X,Y,w,h,f)=>{g.fillStyle=f;g.beginPath();g.roundRect(X,Y,w,h,r);g.fill()};b(x+m,y+m,q-2*m,q-2*m,mix(c,0,.2));b(x+m,y+m,q-2*m,q-2*m-4*k,mix(c,1,.3));b(x+m,y+m+2*k,q-2*m,q-2*m-6*k,c)})}
 if(tx==='trama')cas((x,y,o)=>{if(!o)return;g.save();g.beginPath();g.rect(x,y,q,q);g.clip();g.fillStyle=l;g.fillRect(x,y,q,q);g.strokeStyle=d;g.lineWidth=2*k;for(let i=-q;i<q;i+=7.5*k){g.beginPath();g.moveTo(x+i,y+q);g.lineTo(x+i+q,y);g.stroke()}g.restore()});
 if(tx==='pixel'){const s=q/15;cas((x,y,o)=>{const c=o?d:l;for(let j=0;j<15;j++)for(let i=0;i<15;i++){const e=i===0||j===0,z=i===14||j===14;if(e||z){g.fillStyle=mix(c,e?1:0,.16)}else if((i*7+j*13+(x/q|0)*5+(y/q|0)*3)%23===0)g.fillStyle=mix(c,o?1:0,.09);else continue;g.fillRect(Math.floor(x+i*s),Math.floor(y+j*s),Math.ceil(s),Math.ceil(s))}})}
 if(tx==='rejilla'){cas((x,y,o)=>{const z=g.createRadialGradient(x+q/2,y+q/2,0,x+q/2,y+q/2,q*.75);z.addColorStop(0,o?'rgba(0,0,0,.25)':'rgba(255,255,255,.05)');z.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=z;g.fillRect(x,y,q,q)});for(const[w,a]of[[7,.1],[1.4,.62]]){g.lineWidth=w*k;g.strokeStyle=`rgba(120,190,255,${a})`;for(let i=0;i<=N;i++){g.beginPath();g.moveTo(i*q,0);g.lineTo(i*q,W);g.moveTo(0,i*q);g.lineTo(W,i*q);g.stroke()}}}
 return cv};
/* el tablero grande es el fondo de todos los .board: no parpadea al mover */
const TEX={k:'',ok:false,u:''},texAp=()=>{const k=[S.tx,S.l,S.d].join(),R=document.documentElement;if(TEX.k===k)return;TEX.k=k;TEX.ok=false;R.classList.remove('matt');if(S.tx==='liso'||!MAT[S.tx])return;try{lienzo(S.tx,S.l,S.d).toBlob(b=>{if(TEX.k!==k||!b)return;if(TEX.u)URL.revokeObjectURL(TEX.u);TEX.u=URL.createObjectURL(b);const i=new Image;i.onload=()=>{if(TEX.k!==k)return;R.style.setProperty('--tab',`url(${TEX.u})`);TEX.ok=true;R.classList.add('matt')};i.src=TEX.u},'image/png')}catch{}};
const MUE={},muestra=(tx,l,d,n=4,w=176)=>MUE[[tx,l,d,n,w]]||=lienzo(tx,l,d,w,n).toDataURL('image/png');
/* tableros: claro, oscuro, material, última jugada */
const BT={Imprenta:['#fbf8ef','#4b4640','trama','#a0967f'],Torneo:['#eeedd6','#6f9a57','liso','#f4dc4e'],Taller:['#e2bd8b','#8d5834','madera','#f0c23c'],Palacio:['#ebe7dc','#3b6b5c','marmol','#e3bd5f'],Glaciar:['#e9f4f9','#79aecb','vidrio','#ffd75e'],Arcade:['#ffe9b8','#c9705a','pixel','#7fd4ff'],Cantera:['#e8dcc6','#8a7fa8','piedra','#ffd166'],Bauhaus:['#f6eedc','#dccfb2','liso','#f0b429'],Nórdico:['#e8e2d4','#8d9a86','fieltro','#eec35a'],Neón:['#232842','#12141f','rejilla','#7d5cff'],Azulejo:['#eff0d8','#77a068','azulejo','#f5d251'],Arándano:['#e6e9f3','#5b6fa6','liso','#ffd35c']};
/* temas: piezas, letra y tres tableros propios. Lo demás solo se toca en «Tu tema» */
const TEM={
 Imprenta:{ps:'tinta',ft:'elegante',ar:'#1c1a19',t:'Como un libro antiguo',v:[['Rayado',...BT.Imprenta],['Gris','#fbf8ef','#bdb6a6','liso','#8f8570'],['Sepia','#f8efdc','#7a5b3e','trama','#c2a26b']]},
 Torneo:{ps:'torneo',ft:'geist',t:'El clásico de competición',v:[['Verde',...BT.Torneo],['Azul','#e9edf2','#6a8bb0','liso','#f4dc4e'],['Marrón','#f0d9b5','#b58863','liso','#e9d24a']]},
 Taller:{ps:'boj',ft:'geist',fr:'madera',t:'Madera de verdad, veta a veta',v:[['Nogal',...BT.Taller],['Cerezo','#edc79a','#a4492f','madera','#f0c23c'],['Ébano','#dcbd92','#6f4a35','madera','#e8b53a']]},
 Palacio:{ps:'oro',ft:'geist',fr:'fino',t:'Mármol, oro y acero',v:[['Verde',...BT.Palacio],['Gris','#edeae2','#a19c92','marmol','#e3bd5f'],['Azul','#ebe7dc','#47627f','marmol','#e3bd5f']]},
 Glaciar:{ps:'vidrio',ft:'geist',t:'Todo de cristal',v:[['Hielo',...BT.Glaciar],['Profundo','#dcebf5','#5d9cc2','vidrio','#ffd75e'],['Aurora','#e3f5ef','#6fb5ac','vidrio','#ffd75e']]},
 Arcade:{ps:'pixel',ft:'pixel',t:'Una recreativa de los 80',v:[['Volcán',...BT.Arcade],['Bosque','#eaf7c8','#4fa06e','pixel','#ffcf4a'],['Espacio','#cfcaf5','#8578cf','pixel','#ffcf4a']]},
 Cantera:{ps:'gema',ft:'geist',t:'Piezas talladas a facetas',v:[['Amatista',...BT.Cantera],['Jade','#e8dcc6','#6f9a86','piedra','#ffd166'],['Pizarra','#dcd8d0','#77808a','piedra','#ffd166']]},
 Bauhaus:{ps:'bauhaus',ft:'tecnica',t:'Círculo, cuadrado y triángulo',v:[['Arena',...BT.Bauhaus],['Azul','#f6eedc','#8fb0dd','liso','#f0b429'],['Rojo','#f6eedc','#eba79b','liso','#f0b429']]},
 Nórdico:{ps:'nordica',ft:'geist',t:'Fieltro cosido y formas suaves',v:[['Musgo',...BT.Nórdico],['Niebla','#e8e6e2','#8c9aa8','fieltro','#eec35a'],['Arcilla','#efe6dc','#bf9682','fieltro','#eec35a']]},
 Neón:{ps:'neon',ft:'tecnica',t:'Para jugar de noche',v:[['Violeta',...BT.Neón],['Cian','#17323d','#0b171d','rejilla','#1c9bb5'],['Magenta','#371c3a','#170d1a','rejilla','#b0318a']]}};
/* cada tema trae su versión clara y la oscura: fondo, paneles, texto, principal, victorias, derrotas */
const PARE={
 Imprenta:['c',['#f5f1e7','#fffdf7','#181614','#2b2724','#2c6e4c','#a8372a'],['#141312','#1f1d1b','#f3efe4','#f3efe4','#9fc9ac','#e99583']],
 Torneo:['o',['#f1f3ea','#ffffff','#181c15','#3f6c29','#1f6b82','#b3402a'],['#171a16','#21261f','#f1f3ea','#a3cf7e','#7cc7d6','#f0876b']],
 Taller:['o',['#f6ecdd','#fffaf1','#2a1a10','#8a4a1b','#3b6b41','#ad3b22'],['#17110d','#231a14','#f6ecdf','#e2a65c','#8cc98f','#ee8465']],
 Palacio:['o',['#eef0ea','#ffffff','#13211b','#75560f','#22654f','#ad3f2a'],['#0d1512','#16211d','#f3eee0','#e3bd5f','#74cba0','#f0876b']],
 Glaciar:['c',['#e6f0f5','#ffffff','#10242f','#1f6a90','#26704b','#b2412d'],['#0b1a24','#122734','#e8f5fb','#86c8e8','#7fd6ae','#ff9a86']],
 Arcade:['o',['#fbeed0','#fff9ea','#231f45','#9c3b1a','#1b6547','#a8274f'],['#151329','#211e3f','#fdf3dc','#ffcf4a','#5fe0a2','#ff7d9b']],
 Cantera:['o',['#f1ebe0','#fffdf8','#211d3d','#58469a','#1c6a61','#ab3c29'],['#15142a','#1f1f3c','#f4ecdd','#e9b872','#7fd0b4','#f0876b']],
 Bauhaus:['c',['#efe8d8','#fbf7ec','#1b1b1d','#1f55a5','#266c42','#b83426'],['#17181b','#232428','#f7f1e3','#f0b429','#7fcf9a','#ff8a74']],
 Nórdico:['c',['#eae8e2','#fbfaf7','#222a30','#3d5a50','#2a634e','#a84928'],['#191f1d','#242c29','#eef0ea','#a9c4b4','#93cfa9','#ee9a7c']],
 Neón:['o',['#eef3fb','#ffffff','#101728','#0a6a80','#0b7049','#ae1c6b'],['#080a11','#10141f','#e9f6ff','#6ff2ff','#7dffb0','#ff74d0']]};
const esOsc=ui=>rl(ui[0])<.3;
/* la otra versión de una paleta hecha a mano */
const gira=ui=>{if(esOsc(ui)){const b=mx2(ui[2],'#ffffff',.35);return[b,'#ffffff',mx2(ui[0],'#101114',.35),ui[3],ui[4],ui[5]]}const b=mx2(ui[2],'#0f1013',.62);return[b,mx2(b,'#ffffff',.06),mx2(ui[0],'#ffffff',.3),ui[3],ui[4],ui[5]]};
const TNM={Imprenta:'Imprenta',Torneo:'Torneo',Taller:'Taller',Palacio:'Palacio',Glaciar:'Glaciar',Arcade:'Arcade',Cantera:'Cantera',Bauhaus:'Bauhaus','Nórdico':'Nórdico','Neón':'Neón'},TN=k=>TNM[k]||k;
const uiDe=c=>{const m=c.mod==='auto'?osc.matches?'o':'c':c.mod;if(PARE[c.tem]){const p=PARE[c.tem];return p[(m||p[0])==='c'?1:2]}const u=c.uib||PARE.Imprenta[1];return!m||(m==='o')===esOsc(u)?u:gira(u)};
const MIO=['l','d','tx','hl','ar','ps','mc','w','b','fr','ft','uib'];
const temAp=(n,va=0)=>{if(n==='mio'){if(!S.mio){S.uib=S.ui;S.ori=S.tem;S.mio=Object.fromEntries(MIO.map(k=>[k,S[k]]))}else Object.assign(S,S.mio);S.tem='mio';S.mod='';return}const t=TEM[n],b=t.v[va]||t.v[0];[,S.l,S.d,S.tx,S.hl]=b;S.va=va;S.ps=t.ps;S.fr=t.fr||'no';S.ft=t.ft;S.mc=false;S.ar=t.ar||'#e9a23b';if(S.tem!==n&&S.mod!=='auto')S.mod='';S.tem=n};
