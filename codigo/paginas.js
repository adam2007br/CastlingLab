/* Páginas propias para los buscadores: una por apertura, táctica, mate, lección y herramienta, en cada idioma.
   Usan los mismos textos que la web, así que no hay nada que mantener dos veces. */
const fs=require('fs'),{Chess}=require('chess.js'),N=require('./idiomas/nombres.js');
module.exports=({W,LL,LG,WEB,html,busca,textos,aper,VAR,P,letra})=>{
const E=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const TX=Object.fromEntries(fs.readFileSync('idiomas/paginas.txt','utf8').trim().split('\n').map(l=>{const p=l.split('¦');return[p[0],Object.fromEntries(LL.map((k,i)=>[k,p[i+1]]))]})),X=(k,l,o={})=>{if(!TX[k])throw Error('falta '+k);return TX[k][l].replace(/\{(\w)\}/g,(_,c)=>o[c])};
const NT={es:{K:'R',Q:'D',R:'T',B:'A',N:'C'}},san=(s,l)=>{const r=l==='es'?s.replace(/[KQRBN]/g,c=>NT.es[c]):N.jug(s,l).replace(/=([QRBN])/,(_,c)=>'='+({fr:{Q:'D',R:'T',B:'F',N:'C'},de:{Q:'D',R:'T',B:'L',N:'S'}}[l]?.[c]||c));return l==='ar'?'\u2066'+r+'\u2069':r};
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/ø/g,'o').toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^(el|la|los|las|the|le|les|der|die|das)-/,'').replace(/^l(?=(attaque|echec|attraction|echiquier|enfilade|evitement)\b)/,'').replace(/^-|-$/g,'');
const base=l=>l==='es'?'/':'/'+l+'/',CASAS=(()=>{let d='';for(let y=0;y<8;y++)for(let x=0;x<8;x++)if((x+y)%2)d+=`M${x*45} ${y*45}h45v45h-45z`;return d})();
/* tablero estático, con las piezas como imágenes que se guardan en la memoria del navegador */
const tab=(fen,o={})=>{const f=o.flip,xy=q=>{const x=q.charCodeAt(0)-97,y=8-q[1];return f?[7-x,7-y]:[x,y]};let s=`<svg class="tb" viewBox="0 0 360 360" role="img" aria-label="${E(o.al||'')}" data-g="${f?1:0}"><path class="cl" d="M0 0h360v360H0z"/><path class="co" d="${CASAS}"/><g class="mk">`;
 for(const q of o.m||[]){const[x,y]=xy(q);s+=`<path d="M${x*45} ${y*45}h45v45h-45z"/>`}s+='</g><g class="pz">';
 fen.split(' ')[0].split('/').forEach((r,y)=>{let x=0;for(const c of r){if(+c){x+=+c;continue}const q='abcdefgh'[x]+(8-y),[a,b]=xy(q);s+=`<image href="/img/p/${c<'a'?'w':'b'}${c.toUpperCase()}.svg" x="${a*45+1.9}" y="${b*45+2.3}" width="41.2" height="41.2"/>`;x++}});s+='</g>';
 for(const w of o.a||[]){const[a,b]=xy(w.slice(0,2)),[c,d]=xy(w.slice(2,4)),l=Math.hypot(c-a,d-b),u=(c-a)/l,v=(d-b)/l,X=c*45+22.5,Y=d*45+22.5;s+=`<path class="fl" d="M${(a*45+22.5+u*8).toFixed(1)} ${(b*45+22.5+v*8).toFixed(1)}L${(X-u*14).toFixed(1)} ${(Y-v*14).toFixed(1)}"/><path class="fp" d="M${X} ${Y}L${(X-u*17-v*11).toFixed(1)} ${(Y-v*17+u*11).toFixed(1)}L${(X-u*17+v*11).toFixed(1)} ${(Y-v*17-u*11).toFixed(1)}z"/>`}
 return s+'</svg>'};
const mueve=(fen,s)=>{const c=new Chess(fen,{skipValidation:true}),m=c.move(s);return{f:c.fen(),m}};
/* un ejercicio: se responde pulsando la pieza y el destino, y la solución está siempre a mano */
const ejer=(l,fen,js,txt,nom)=>{const ms=js.map(j=>mueve(fen,j)),neg=fen.split(' ')[1]==='b';return`<div class="ej" data-s="${ms.map(x=>x.m.from+x.m.to).join(' ')}" data-f="${ms[0].f.split(' ')[0]}" data-ok="${E(X('ok',l))}" data-no="${E(X('no',l))}">${tab(fen,{flip:neg,al:nom+'. '+X(neg?'b':'w',l)})}<div><p class="tu">${X(neg?'b':'w',l)}</p><p>${E(txt)}</p><p class="re" role="status"></p><details><summary>${X('sol',l)}</summary><p><b>${js.map(j=>san(j,l)).join(', ')}</b></p></details></div></div>`};
const CURSO=new Function(fs.readFileSync('src/curso.js','utf8')+';return CURSO')(),t1=(k,l)=>{if(l==='es')return k;const r=busca(l,'curso')(k);if(r==null)throw Error('sin traducir '+l+': '+k);return r};
const PRA=JSON.parse(fs.readFileSync('src/practica.json','utf8')),sigu=(u,n,v,m,l)=>`<nav class="sg"><a class="sn" href="${u}"><span>${X('sig',l)}</span><b>${E(n)}</b></a><a href="${v}">${X('vol',l,{n:m})}</a></nav>`;
const OPS=(l)=>{const O=[];let o,v;for(const r of textos(l).op.trim().split('\n')){if(r[0]==='#'){const[id,n,c,lv,t]=r.slice(2).split('|');O.push(o={id,n,c,lv,t,l:[]})}else if(r[0]==='=')o.l.push(v={n:r.slice(2),m:[]});else{const[a,b]=r.split(' > ');v.m.push([a,b])}}return O};
const OE=OPS('es'),fam=[...new Set(OE.map(o=>o.n))].map(n=>({n,i:OE.map((o,i)=>o.n===n?i:-1).filter(i=>i>=0)})),AE=aper('es');
const M={};   // clave -> {l:{url,t,d,h}}
const pon=(k,l,u,t,d,c,o={})=>{(M[k]||={})[l]={u,t,d,c,...o}};
const LEC=CURSO.flatMap((g,gi)=>g.l.map(x=>({...x,g:gi}))),SEC=x=>x.c||CURSO[x.g].c;
for(const l of LL){const B=base(l),en=OPS('en'),O=OPS(l),AP=aper(l),raiz=s=>B+X('sec.'+s,l)+'/',us=new Set,nu=(s,n,e)=>{let q=slug(l==='zh'||l==='ar'?e:n)||slug(e);const b=q;for(let i=2;us.has(s+q);i++)q=b+'-'+i;us.add(s+q);return raiz(s)+q+'/'};
 const corta=s=>{s=s.replace(/\s+/g,' ').trim();if(s.length<=158)return s;const c=s.slice(0,158),i=Math.max(c.lastIndexOf('. '),c.lastIndexOf('。'),c.lastIndexOf('؟ '));return i>70?c.slice(0,i+1):c.slice(0,c.lastIndexOf(' ')>60?c.lastIndexOf(' '):157)+'…'};
 const cta=(k,h)=>`<aside class="ct"><div><h2>${X('cta.'+k,l)}</h2><p>${X('cta.'+k+'.d',l)}</p></div><a class="bt" href="${B}#${h}">${X('cta.x',l)}</a></aside>`;
 /* aperturas */
 const ur=fam.map(f=>nu('op',O[f.i[0]].n,en[f.i[0]].n));
 fam.forEach((f,k)=>{const o0=O[f.i[0]],nom=o0.n;let h=`<p class="en">${E(o0.t)}</p>`,z=0;
  for(const i of f.i){const o=O[i];if(f.i.length>1)h+=`<section><h2>${X('con.'+o.c,l)}</h2>${i===f.i[0]?'':`<p>${E(o.t)}</p>`}`;else h+='<section>';h+=`<p class="mu">${f.i.length>1?'':X('con.'+o.c,l)+' · '}${X('niv',l)}: ${E(o.lv)}</p>`;
   for(const v of o.l){const c=new Chess(),fs_=[c.fen().split(' ')[0]],mv=[];for(const[s,b]of v.m){const m=c.move(s);fs_.push(c.fen().split(' ')[0]);mv.push([m,b])}
    h+=`<article class="ln" data-f="${fs_.join('|')}" data-m="|${mv.map(([m])=>m.from+m.to).join('|')}"><div>${tab(fs_.at(-1),{flip:o.c==='b',al:v.n,m:[mv.at(-1)[0].from,mv.at(-1)[0].to]})}<div class="pa" hidden><button type="button" data-d="-1">${X('ant',l)}</button><button type="button" data-d="1">${X('sig',l)}</button></div></div><div><h3>${E(v.n)}</h3><ol>${mv.map(([m,b],i)=>`${i%2?'':'<li>'}<span class="mv" data-i="${i+1}">${san(m.san,l)}</span>${b?` <span class="ex">${E(b)}</span>`:''}${i%2||i===mv.length-1?'</li>':' '}`).join('')}</ol></div></article>`}
   h+='</section>'}
  const ai=AE.map((a,i)=>a.n===f.n||a.n.startsWith(f.n+' ')||a.n.startsWith(f.n+',')?i:-1).filter(i=>i>=0),vs=ai.flatMap(i=>AP[i].v).filter(v=>v[2]).sort((a,b)=>a[2].length-b[2].length).filter((v,i,a)=>a.findIndex(x=>x[1]===v[1])===i).slice(0,14);
  const num=s=>{const m=s.split(' ').map((q,i)=>(i%2?'':(i/2+1)+'.')+(l==='ar'?q:san(q,l))).join(' ');return l==='ar'?'\u2066'+m+'\u2069':m};
  if(vs.length>3)h+=`<section><h2>${X('var',l)}</h2><div class="tw"><table>${vs.map(v=>`<tr><td>${v[0]}</td><th scope="row">${E(v[1])}</th><td>${num(v[2])}</td></tr>`).join('')}</table></div></section>`;
  {const g=fam.map((_,j)=>j).filter(j=>OE[fam[j].i[0]].c===OE[f.i[0]].c),z=g[(g.indexOf(k)+1)%g.length];h+=sigu(ur[z],O[fam[z].i[0]].n,raiz('op'),X('nav.op',l),l)}
  h+=cta('op','abrir-ap-'+OE[f.i[0]].id);const her=fam.map((g,j)=>j).filter(j=>j!==k&&OE[fam[j].i[0]].c===OE[f.i[0]].c),st=her.findIndex(j=>j>k),se=[...her.slice(Math.max(0,st)),...her].slice(0,6);h+=`<nav class="ma"><h2>${X('mas',l)}</h2><ul>${se.map(j=>`<li><a href="${ur[j]}">${E(O[fam[j].i[0]].n)}</a></li>`).join('')}</ul></nav>`;
  pon('op'+k,l,ur[k],X('ti.op',l,{n:nom}),corta(o0.t+' '+o0.l[0].m.slice(0,4).map(q=>q[1]).filter(Boolean).join(' ')),`<h1>${E(nom)}</h1>`+h,{s:'op',n:nom})});
 {const L=c=>fam.map((f,k)=>[f,k]).filter(([f])=>OE[f.i[0]].c===c).map(([f,k])=>{const o=O[f.i[0]],c=new Chess();for(const[s]of o.l[0].m.slice(0,6))c.move(s);return`<li><a href="${ur[k]}">${tab(c.fen(),{flip:o.c==='b',al:o.n})}<b>${E(o.n)}</b><span>${E(o.t)}</span></a></li>`}).join('');
  pon('hop',l,raiz('op'),X('hub.op.t',l),X('hub.op.d',l),`<h1>${X('hub.op.t',l)}</h1><p class="en">${X('hub.op.d',l)}</p><section><h2>${X('con.w',l)}</h2><ul class="tj">${L('w')}</ul></section><section><h2>${X('con.b',l)}</h2><ul class="tj">${L('b')}</ul></section>`+cta('x','crear'),{s:'op',n:X('nav.op',l),h:1})}
 /* lecciones */
 const ul=LEC.map(x=>nu(SEC(x),t1(x.n,l),t1(x.n,'en')));
 LEC.forEach((x,k)=>{const n=t1(x.n,l),pa=x.s.filter(s=>!s.j&&!s.e),ej=x.s.filter(s=>s.j),es=x.s.filter(s=>s.e&&!s.j);let h=`<p class="en">${E(t1(x.t,l))}.</p>`;
  for(const s of pa)h+=`<section class="ej">${tab(s.f,{flip:s.f.split(' ')[1]==='b',m:s.m,a:s.a,al:n})}<div><p>${E(t1(s.p,l))}</p></div></section>`;
  if(x.w)h+=`<section class="cu"><h2>${X('cua',l)}</h2><p>${E(t1(x.w,l))}</p></section>`;
  if(ej.length)h+=`<section><h2>${X('eje',l)}</h2>${ej.map(s=>ejer(l,s.f,s.j,t1(s.p,l),n)).join('')}</section>`;
  const pr=(PRA[x.id]||[]).filter(e=>e[1][0]!=='*'),un=pr.filter(e=>!e[1].includes(' ')),q=[...un.slice(0,3),...pr.filter(e=>!un.includes(e)).slice(0,6-Math.min(3,un.length))].slice(0,5);
  if(q.length)h+=`<section><h2>${X('sin',l)}</h2>${q.map(([f,j])=>{const m=j.split(' ');return ejer(l,f,[m[0]],X(/#$/.test(j)?m.length>1?'pr2':'pr1':'pr3',l),n)}).join('')}</section>`;
  {const g=LEC.map((_,j)=>j).filter(j=>SEC(LEC[j])===SEC(x)),z=g[(g.indexOf(k)+1)%g.length];h+=sigu(ul[z],t1(LEC[z].n,l),raiz(SEC(x)),X('nav.'+SEC(x),l),l)}
  h+=cta('le','abrir-le-'+x.id);const her=LEC.map((_,j)=>j).filter(j=>j!==k&&SEC(LEC[j])===SEC(x)),st=her.findIndex(j=>j>k),se=[...(st<0?[]:her.slice(st)),...her].slice(0,6);h+=`<nav class="ma"><h2>${X('mas',l)}</h2><ul>${se.map(j=>`<li><a href="${ul[j]}">${E(t1(LEC[j].n,l))}</a></li>`).join('')}</ul></nav>`;
  pon('le'+x.id,l,ul[k],X('ti.le',l,{n}),corta(t1(x.t,l)+(l==='zh'?'。':'. ')+t1(x.s[0].p,l)),`<h1>${E(n)}</h1>`+h,{s:SEC(x),n})});
 for(const s of['ta','ma','ap']){const gs=[...new Set(LEC.filter(x=>SEC(x)===s).map(x=>x.g))];pon('h'+s,l,raiz(s),X(`hub.${s}.t`,l),X(`hub.${s}.d`,l),`<h1>${X(`hub.${s}.t`,l)}</h1><p class="en">${X(`hub.${s}.d`,l)}</p>`+gs.map(g=>`<section>${gs.length>1?`<h2>${E(t1(CURSO[g].g,l))}</h2>`:''}<ul class="tj">${LEC.map((x,k)=>x.g!==g||SEC(x)!==s?'':(q=>`<li><a href="${ul[k]}">${tab(q.f,{flip:q.f.split(' ')[1]==='b',m:q.m,a:q.a,al:t1(x.n,l)})}<b>${E(t1(x.n,l))}</b><span>${E(t1(x.t,l))}</span></a></li>`)(x.s.find(s=>s.j||s.a||s.m)||x.s[0])).join('')}</ul></section>`).join('')+cta('x','crear'),{s,n:X('nav.'+s,l),h:1})}
 /* herramientas */
 const par=(k,n)=>Array.from({length:n},(_,i)=>`<section class="tx"><h2>${X(`${k}.${i+1}h`,l)}</h2><p>${X(`${k}.${i+1}`,l)}</p></section>`).join(''),cab=k=>`<h1>${X(k+'.t',l)}</h1><p class="en">${X(k+'.d',l)}</p>`;
 pon('an',l,raiz('an'),X('an.t',l),X('an.d',l),cab('an')+`<p><a class="bt" href="${B}#crear">${X('cta.x',l)}</a></p>`+par('an',3)+cta('x','crear'),{s:'an',n:X('nav.an',l),h:1});
 pon('pg',l,raiz('pg'),X('pg.t',l),X('pg.d',l),cab('pg')+`<p><a class="bt" href="${B}#abrir-pg">${X('cta.x',l)}</a></p>`+par('pg',3)+cta('x','abrir-pg'),{s:'pg',n:X('nav.pg',l),h:1});
 pon('ju',l,raiz('ju'),X('ju.t',l),X('ju.d',l),cab('ju')+`<p><a class="bt" href="${B}#abrir-ju">${X('cta.x',l)}</a></p>`+par('ju',2)+cta('x','abrir-ju'),{s:'ju',n:X('nav.ju',l),h:1});
 pon('el',l,raiz('el'),X('el.t',l),X('el.d',l),cab('el')+`<form class="elo" id="elo"><label>${X('el.yo',l)}<input type="number" name="a" value="1200" min="0" max="3500" inputmode="numeric"></label><label>${X('el.ri',l)}<input type="number" name="b" value="1300" min="0" max="3500" inputmode="numeric"></label><label>${X('el.k',l)}<select name="k"><option>10</option><option selected>20</option><option>40</option></select></label></form><dl class="eres" id="eres">${['g','e','p','x'].map((q,i)=>`<div><dt>${X('el.'+q,l)}</dt><dd>${['+13','+3','−7','36&nbsp;%'][i]}</dd></div>`).join('')}</dl>`+par('el',2)+cta('x','crear'),{s:'el',n:X('nav.el',l),h:1});
 const pz=P.filter(p=>p[0]==='m1').slice(0,40).map(p=>{const c=new Chess(p[1],{skipValidation:true}),u=q=>c.move({from:q.slice(0,2),to:q.slice(2,4),promotion:q[4]});if(p[2])u(p[2]);const f=c.fen(),js=c.moves().filter(m=>/#/.test(m));return[f,js]}).filter(p=>p[1].length===1).slice(0,12);
 pon('pz',l,raiz('pz'),X('pz.t',l),X('pz.d',l),cab('pz')+pz.map(([f,js],i)=>`<section>${ejer(l,f,js,X('pz.n',l,{n:i+1}),X('pz.n',l,{n:i+1}))}</section>`).join('')+cta('x','abrir-pz'),{s:'pz',n:X('nav.pz',l),h:1});
}
/* escribir */
const NAV=['op','ta','ma','ap','pz','an'],HK={op:'hop',ta:'hta',ma:'hma',ap:'hap',pz:'pz',an:'an',pg:'pg',el:'el',ju:'ju'};
for(const l of LL)for(const s in HK)fs.rmSync(W+base(l).slice(1)+X('sec.'+s,l),{recursive:true,force:true});
const xs=[],hl=k=>k==='zh'?'zh-Hans':k;
for(const k in M){const alt=LL.map(l=>`<link rel="alternate" hreflang="${hl(l)}" href="${WEB+M[k][l].u}">`).join('')+`<link rel="alternate" hreflang="x-default" href="${WEB+M[k].en.u}">`;
 for(const l of LL){const p=M[k][l],B=base(l),t=p.t.length>52?p.t:p.t+' | CastlingLab',mi=[[X('ini',l),B],...(p.h?[]:[[X('nav.'+p.s,l),M[HK[p.s]][l].u]]),[p.n,p.u]];
  const cuerpo=`${html(l)}<head><meta charset="utf-8"><title>${E(t)}</title><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${E(p.d)}"><link rel="canonical" href="${WEB+p.u}">${alt}<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/img/icono-180.png"><meta property="og:type" content="article"><meta property="og:site_name" content="CastlingLab"><meta property="og:locale" content="${LG[l].og}"><meta property="og:title" content="${E(p.t)}"><meta property="og:description" content="${E(p.d)}"><meta property="og:url" content="${WEB+p.u}"><meta property="og:image" content="${WEB}/img/og-${l}.jpg"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#171a16"><link rel="preload" href="/fonts/${l==='ar'?'arabe':'geist'}.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="/css/pagina.css"><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:mi.map(([n,u],i)=>({'@type':'ListItem',position:i+1,name:n,item:WEB+u}))}).replace(/</g,'\\u003c')}</script></head><body>
<header><a class="lo" href="${B}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 36h24v-4H8zM11 29h18l-2-13h4V6h-5v4h-3V6h-6v4h-3V6H9v10h4z"/></svg>CastlingLab</a><nav>${NAV.map(s=>`<a href="${M[HK[s]][l].u}"${s===p.s?' aria-current="true"':''}>${X('nav.'+s,l)}</a>`).join('')}</nav><a class="bt" href="${B}#crear">${X('crear',l)}</a></header>
<main>${p.h?'':`<nav class="mi">${mi.slice(0,-1).map(([n,u])=>`<a href="${u}">${E(n)}</a>`).join('')}</nav>`}${p.c}</main>
<footer><nav>${['op','ta','ma','ap','pz','an','pg','ju','el'].map(s=>`<a href="${M[HK[s]][l].u}">${X('nav.'+s,l)}</a>`).join('')}</nav><nav>${LL.map(q=>q===l?`<span>${LG[q].n}</span>`:`<a href="${M[k][q].u}" hreflang="${hl(q)}" lang="${q}">${LG[q].n}</a>`).join('')}</nav><p><a href="${B}legal.html">${X('priv',l)}</a></p></footer><script src="/js/pagina.js" defer></script></body></html>
`;const d=W+p.u.slice(1);fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'index.html',letra(cuerpo,l))}
 xs.push(...LL.map(l=>`<url><loc>${WEB+M[k][l].u}</loc>${alt.replace(/<link /g,'<xhtml:link ').replace(/">/g,'"/>')}</url>`))}
const enl=Object.fromEntries(LL.map(l=>[l,['op','ta','ma','ap','pz','an','pg','ju','el'].map(s=>`<a href="${M[HK[s]][l].u}">${X('nav.'+s,l)}</a>`).join('')]));
return{xs,enl,n:Object.keys(M).length}};
