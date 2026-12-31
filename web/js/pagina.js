/* Páginas sueltas: ejercicios que se responden en el tablero, aperturas paso a paso y calculadora de Elo */
(()=>{
const NS='http://www.w3.org/2000/svg',xy=(q,g)=>{const x=q.charCodeAt(0)-97,y=8-q[1];return g?[7-x,7-y]:[x,y]};
const pinta=(s,f,m)=>{const g=s.dataset.g==='1',P=s.querySelector('.pz'),K=s.querySelector('.mk');P.replaceChildren();K.replaceChildren();
 for(const q of m||[]){const[x,y]=xy(q,g),r=document.createElementNS(NS,'path');r.setAttribute('d',`M${x*45} ${y*45}h45v45h-45z`);K.append(r)}
 f.split('/').forEach((r,y)=>{let x=0;for(const c of r){if(+c){x+=+c;continue}const[a,b]=xy('abcdefgh'[x]+(8-y),g),i=document.createElementNS(NS,'image');for(const[k,v]of Object.entries({href:`/img/p/${c<'a'?'w':'b'}${c.toUpperCase()}.svg`,x:a*45+1.9,y:b*45+2.3,width:41.2,height:41.2}))i.setAttribute(k,v);P.append(i);x++}})};
for(const e of document.querySelectorAll('.ej[data-s]')){const s=e.querySelector('.tb'),R=e.querySelector('.re'),g=s.dataset.g==='1',sol=e.dataset.s.split(' ');let a=null,fin=false;s.classList.add('ac');
 const marca=q=>{const K=s.querySelector('.mk');K.replaceChildren();if(!q)return;const[x,y]=xy(q,g),r=document.createElementNS(NS,'path');r.setAttribute('d',`M${x*45} ${y*45}h45v45h-45z`);K.append(r)};
 const hecho=m=>{fin=true;s.classList.remove('ac');pinta(s,e.dataset.f,[sol[0].slice(0,2),sol[0].slice(2)]);if(m){R.textContent=e.dataset.ok;R.className='re si'}};
 s.addEventListener('click',v=>{if(fin)return;const b=s.getBoundingClientRect(),x=Math.min(7,(v.clientX-b.left)/b.width*8|0),y=Math.min(7,(v.clientY-b.top)/b.height*8|0),q=g?'abcdefgh'[7-x]+(y+1):'abcdefgh'[x]+(8-y);
  if(!a){a=q;marca(q);return}if(a===q){a=null;marca();return}const u=a+q;a=null;marca();if(sol.includes(u)){if(u===sol[0])hecho(1);else{fin=true;R.textContent=e.dataset.ok;R.className='re si'}}else{R.textContent=e.dataset.no;R.className='re no'}});
 e.querySelector('details').addEventListener('toggle',v=>{if(v.target.open&&!fin)hecho()})}
for(const e of document.querySelectorAll('.ln')){const s=e.querySelector('.tb'),f=e.dataset.f.split('|'),m=e.dataset.m.split('|'),B=e.querySelector('.pa'),mv=[...e.querySelectorAll('.mv')];let i=f.length-1;B.hidden=false;
 const ve=n=>{i=Math.max(0,Math.min(f.length-1,n));pinta(s,f[i],m[i]?[m[i].slice(0,2),m[i].slice(2)]:[]);for(const x of mv)x.classList.toggle('ya',+x.dataset.i===i);B.children[0].disabled=!i;B.children[1].disabled=i===f.length-1};
 B.addEventListener('click',v=>{const d=v.target.dataset?.d;if(d)ve(i+ +d)});e.querySelector('ol').addEventListener('click',v=>{const x=v.target.closest('.mv');if(x)ve(+x.dataset.i)});ve(0)}
const F=document.getElementById('elo');if(F){const D=[...document.querySelectorAll('#eres dd')],sg=n=>(n>0?'+':n<0?'−':'')+Math.abs(n),c=()=>{const a=+F.a.value,b=+F.b.value,k=+F.k.value,x=1/(1+10**(Math.max(-400,Math.min(400,b-a))/400));[1,.5,0].forEach((r,i)=>{D[i].textContent=sg(Math.round(k*(r-x)))});D[3].textContent=Math.round(x*100)+D[3].dataset.u};D[3].dataset.u=/^(en|zh|ar)/.test(document.documentElement.lang)?'%':'\u00a0%';F.addEventListener('input',c);F.addEventListener('submit',v=>v.preventDefault());c()}
})();
