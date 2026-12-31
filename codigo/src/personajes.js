/* Personajes. En las listas van láminas fijas (img/pj); el que habla contigo está vivo: su motor (figuras.js) y su dibujo se bajan solo cuando hacen falta */
const PJV='1',PJA=new Set(['tinta','torneo','boj','oro','vidrio','pixel','gema','bauhaus','nordica','neon']);
/* centro y tamaño de la cara, en partes de la lámina */
const ATL={buho:[0.500,0.255,0.205],zorro:[0.504,0.267,0.175],gato:[0.496,0.277,0.185],panda:[0.507,0.262,0.176],dragon:[0.493,0.344,0.185],lobo:[0.500,0.257,0.146],peon:[0.500,0.265,0.171],corcel:[0.530,0.290,0.216],alfil:[0.498,0.304,0.133],torre:[0.500,0.379,0.200],dama:[0.502,0.329,0.141],rey:[0.500,0.412,0.150]};
const pjE=k=>S.mo?'torneo':PJA.has(k)?k:'torneo',pjU=(I,k)=>`/img/pj/${I}-${k}.webp?v=${PJV}`;
const PERS=(id,m='ok',v)=>{const I=ATL[id]?id:'buho',k=pjE(S.ps),M=MODO[m]?m:'ok';v=v||M!=='ok';if(v)pideAn();return`<span class="mk e-${M} c-${I}" aria-hidden="true" data-pj="${I}" data-es="${k}" data-m="${M}"${v?' data-vivo':''}><img class="fig" src="${pjU(I,k)}" alt="" width="360" height="360" decoding="async"${v?'':' loading="lazy"'}></span>`};
const cara=(id,k)=>{const I=ATL[id]?id:'buho',[x,y,r]=ATL[I],z=.5/(r*1.38);return`<span class="cara"><img src="${pjU(I,pjE(k||S.ps))}" alt="" loading="lazy" decoding="async" style="width:${(z*100).toFixed(1)}%;left:${(50-x*z*100).toFixed(1)}%;top:${(50-(y-r*.05)*z*100).toFixed(1)}%"></span>`};
const riv=(i,m='ok',v)=>`<span class="owl riv ${v?'resp':''}" role="img" aria-label="${BO[i][0]}">${PERS(BO[i][1],m)}</span>`;
/* las láminas que responden cobran vida al acercarse */
const despiertaP=m=>{if(m&&!m.dataset.vivo&&!m.dataset.on&&!QT()){m.dataset.vivo='1';m.dataset.hola='1';pideAn()}};
addEventListener('pointerover',e=>despiertaP(e.target.closest?.('.owl.resp')?.querySelector('.mk:not([data-vivo])')),{passive:true});
/* de cada ánimo, el gesto que hace al entrar */
const MODO={ok:'-',wow:'brillante',ira:'enfado',mal:'fallo',hm:'piensa',sen:'-',dor:'-',org:'bien',hab:'habla'};
const QT=()=>S.fx==='no'||matchMedia('(prefers-reduced-motion:reduce)').matches;
const VIV=new Map;let anR=0,anP=0,anA=0,rat=null,figP=null,figN=0,cua=0;
addEventListener('pointermove',e=>{rat=[e.clientX,e.clientY,performance.now()]},{passive:true});
/* si el navegador no puede con el motor, se queda la lámina */
const motorF=()=>figP||=new Promise((si,no)=>{const s=document.createElement('script');s.src='/js/figuras.js?v='+PJV;s.onload=()=>{try{self.Figuras.Malla.inicia();self.Figuras.Malla.cv.addEventListener('webglcontextlost',()=>{figN=1;for(const e of VIV.values())e.mk.classList.remove('on');VIV.clear()});si(self.Figuras)}catch(e){no(e)}};s.onerror=no;document.head.append(s)});
const veo='IntersectionObserver'in self?new IntersectionObserver(l=>{for(const x of l){const e=VIV.get(x.target);if(e){e.ve=x.isIntersecting;if(e.ve)corre()}}},{rootMargin:'40px'}):null;
const pideAn=()=>{if(anP||figN)return;anP=1;requestAnimationFrame(()=>{anP=0;for(const m of document.querySelectorAll('.mk[data-vivo]:not([data-on])')){m.dataset.on=1;alta(m)}})};
const alta=async mk=>{if(QT()&&mk.dataset.m!=='sen')return;try{const F=await motorF(),I=mk.dataset.pj,A=F.ASP[mk.dataset.es]||F.ASP.torneo;if(F.Malla.traje!==A)F.Malla.viste(A);await F.Malla.carga(I);if(!mk.isConnected||figN)return;
 const cv=document.createElement('canvas');cv.className='viva';const b=new F.Figura(cv,{quien:I}),e={mk,cv,b,I,ve:true,A,F,T:mk.dataset.tx?.split(',').map(Number)};mide(e);mk.append(cv);VIV.set(mk,e);veo?.observe(mk);for(let i=0;i<30;i++)b.paso(1/60);animo_(e,mk.dataset.m);if(mk.dataset.hola)b.haz('saludo');if(QT())for(let i=0;i<150;i++)b.paso(1/60);b.dib();mk.classList.add('on');corre()}catch{figN=1}};
/* el lienzo es más grande que su hueco: así ni las alas ni el palo se cortan. Nunca sale de un cuadro con desplazamiento */
const MUN=2300,mide=e=>{const r=e.mk.getBoundingClientRect(),w=r.width;if(!w)return;let a=-.62*w,z=1.62*w,t=-.5*w,f=1.07*w;const T=e.mk.dataset.m==='sen'&&e.T;if(T){a=Math.min(a,T[0]-16);z=Math.max(z,T[0]+16);t=Math.min(t,T[1]-16);f=Math.max(f,T[1]+16)}
 for(let p=e.mk.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(/auto|scroll/.test(s.overflowX+s.overflowY)){const q=p.getBoundingClientRect(),x=q.left+p.clientLeft-r.left-p.scrollLeft,y=q.top+p.clientTop-r.top-p.scrollTop;a=Math.max(a,x);t=Math.max(t,y);z=Math.min(z,x+Math.max(p.clientWidth,1));f=Math.min(f,Math.max(w*1.02,y+p.clientHeight));break}}
 const R=e.F.RIG[e.I],k=MUN/w,W=z-a,H=f-t,d=Math.min(devicePixelRatio||1,2,Math.sqrt(2.6e6/(W*H)));e.w=w;e.k=k;e.cv.width=Math.round(W*d);e.cv.height=Math.round(H*d);Object.assign(e.cv.style,{left:a+'px',top:t+'px',width:W+'px',height:H+'px'});const an=W*k,al=an*e.cv.height/e.cv.width;e.b.op.an=an;e.b.op.cx=800+(a+W/2-w/2)*k;e.b.op.suelo=2285+(f-w)*k;e.al=al};
const punta=e=>{const T=e.T;if(!T)return;const R=e.F.RIG[e.I];e.b.fija(R.cx+(T[0]-e.w/2)*e.k,R.suelo+45+(T[1]-e.w)*e.k)};
const animo_=(e,m)=>{const b=e.b;if(m==='sen'){mide(e);punta(e);return}b.t0=undefined;if(m==='dor')return b.siesta();if(b.est!=='reposo'&&(b.est==='fija'||b.est==='duerme'))b.calma();const g=MODO[m];if(g&&g!=='-')b.haz(g);else if(m==='ok'&&!animo_.h){animo_.h=1;b.haz('saludo')}};
const corre=()=>{if(!anR&&!QT())anR=requestAnimationFrame(reloj)};
const reloj=t=>{anR=0;const dt=Math.min(50,t-anA||16)/1000;anA=t;cua++;let n=0,i=0;const muchos=VIV.size>3;for(const[mk,e]of VIV){if(!mk.isConnected){VIV.delete(mk);veo?.unobserve(mk);continue}i++;if(!e.ve||document.hidden)continue;n++;e.d=(e.d||0)+dt;if(muchos&&(cua+i)%2)continue;const b=e.b;
  if(rat&&t-rat[2]<4000){if(!e.r||t-e.rt>400){e.rt=t;e.r=mk.getBoundingClientRect();if(Math.abs(e.r.width-e.w)>1&&e.r.width){mide(e);if(mk.dataset.m==='sen')punta(e)}}const dx=rat[0]-e.r.left-e.w/2,dy=rat[1]-e.r.top-e.w*.3,q=Math.hypot(dx,dy)||1,f=Math.min(1,q/240);b.cursor=[dx/q*f,dy/q*f*.85]}else b.cursor=null;
  b.paso(e.d);e.d=0;b.dib()}if(n)corre()};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)corre()});addEventListener('resize',()=>{for(const e of VIV.values())mide(e)});
