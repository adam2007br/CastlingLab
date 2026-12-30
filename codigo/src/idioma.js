/* piezas de lengua que dependen del idioma. IDI y LOC los pone montar.js en cada versión */
const NDEF={es:'es',en:'en',fr:'fr',de:'de',zh:'en',ar:'en'}[IDI],ID=String.raw,LP='Línea principal',SC='Sin clasificar';
/* minúscula al meter un nombre en una frase: en alemán no se toca */
const PRO=/^(English|Spanish|German|French|Italian|Portuguese|Catalan|Dutch|Swedish|Finnish|Polish|Czech|Hungarian|Romanian|Turkish|Greek|Russian)/,mi=s=>IDI==='de'||IDI==='en'&&PRO.test(s)?s:s.toLowerCase(),mi1=s=>IDI==='de'?s:s.charAt(0).toLowerCase()+s.slice(1),may=s=>s.charAt(0).toUpperCase()+s.slice(1);
/* une una lista: "a, b y c" */
const y=a=>{if(a.length<2)return a.join('');const u=a.at(-1),r=a.slice(0,-1);return IDI==='es'?r.join(', ')+(/^h?i/i.test(u)?' e ':' y ')+u:IDI==='zh'?r.join('，')+'，并'+u:IDI==='ar'?r.join('، ')+' و'+u:r.join(', ')+{en:' and ',fr:' et ',de:' und '}[IDI]+u};
/* nombre de apertura con artículo */
const art=n=>IDI==='es'?(/^(Sistema|Gambito|Ataque|Giuoco)/.test(n)?'el '+n:/^(Defensa|Apertura)/.test(n)?'la '+n:n):IDI==='en'?'the '+n:IDI==='fr'?(/^(Système|Gambit|Giuoco|Début)/.test(n)?'le '+n[0].toLowerCase()+n.slice(1):/^(Attaque|Ouverture)/.test(n)?"l'"+n[0].toLowerCase()+n.slice(1):/^(Défense|Partie)/.test(n)?'la '+n[0].toLowerCase()+n.slice(1):n):IDI==='de'?'„'+n+'“':IDI==='zh'?n:'«'+n+'»';
/* número con su nombre en árabe: 1, 2, 3 a 10 y más de 10 cambian de forma */
const arN=(n,s,d,p,a)=>{const r=n%100;return n===1?s:n===2?d:n===0||r>=3&&r<=10?n+' '+p:n+' '+a},nPa=n=>IDI==='ar'?arN(n,'مباراة واحدة','مباراتان','مباريات','مباراة'):`${n} ${n===1?'partida':'partidas'}`;
/* cómo está la posición, de ganando a perdiendo */
const ST5=['ganando','mejor','en igualdad','peor','perdiendo'],sti=w=>w>=90?0:w>=62?1:w>38?2:w>10?3:4,stt=w=>ST5[sti(w)],STP=['ganada','mejor','igualada','peor','perdida'],STS=['Sigues ganando, pero con menos ventaja que antes.','Sigues estando mejor, pero con menos ventaja que antes.','La posición sigue igualada, pero peor que antes.','Sigues estando peor, y con menos opciones que antes.','Sigues perdiendo, y la situación empeora.'],STR=['Tu rival sigue ganando, pero con menos ventaja que antes.','Tu rival sigue estando mejor, pero con menos ventaja que antes.','La posición sigue igualada, pero algo peor para tu rival.','Tu rival sigue estando peor, y con menos opciones que antes.','Tu rival sigue perdiendo, y su situación empeora.'];
/* piezas: PS como sujeto; PNC con su color */
const PS={p:'El peón',n:'El caballo',b:'El alfil',r:'La torre',q:'La dama',k:'El rey'},PNC={P:'el peón blanco',N:'el caballo blanco',B:'el alfil blanco',R:'la torre blanca',Q:'la dama blanca',K:'el rey blanco',p:'el peón negro',n:'el caballo negro',b:'el alfil negro',r:'la torre negra',q:'la dama negra',k:'el rey negro'};
const PLU={p:'peones',n:'caballos',b:'alfiles',r:'torres',q:'damas'};

/* abreviatura de segundos */
const PCT=/^(en|zh|ar)$/.test(IDI)?'%':'\u00a0%',US={zh:' 秒',ar:' ث'}[IDI]||'\u00a0s',UM={zh:' 分',ar:' د'}[IDI]||'\u00a0min',CM={zh:'，',ar:'، '}[IDI]||', ',SG=IDI==='ar'?'\u200e':'';
/* selector de idioma: cambiaIdioma() lo pone js/idioma.js */
const IDIS={es:'Español',en:'English',fr:'Français',de:'Deutsch',zh:'中文',ar:'العربية'},selI=()=>`<select data-idi aria-label="Idioma">${Object.entries(IDIS).map(([k,v])=>`<option value="${k}" lang="${k}" ${k===IDI?'selected':''}>${v}</option>`).join('')}</select>`;
