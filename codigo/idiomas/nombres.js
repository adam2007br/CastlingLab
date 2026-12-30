/* Nombres de aperturas y variantes en cada idioma, a partir de su nombre en inglés */
const fs=require('fs'),lee=f=>fs.readFileSync(__dirname+'/'+f,'utf8').split('\n').filter(l=>l.includes('¦')).map(l=>l.split('¦'));
const ENT=Object.fromEntries(lee('expresiones.txt').map(([e,fr,de,zh,ar])=>[e,{en:e,fr,de,zh,ar}])),ADJ=Object.fromEntries(lee('adjetivos.txt').map(([e,m,f,de,zh,am,af])=>[e,{m,f,de,zh,am,af}])),NOM=Object.fromEntries(lee('nombres.txt').map(([e,fr,de,zh,ar])=>[e,{fr,de,zh,ar}]));
/* tipo: francés y género, alemán y género, chino, árabe (con artículo) y género */
const TIPO={Variation:['Variante','f','Variante','f','变例','تفريعة','f'],Attack:['Attaque','f','Angriff','m','进攻','هجوم','m'],Gambit:['Gambit','m','Gambit','n','弃兵','غامبيت','m'],Defense:['Défense','f','Verteidigung','f','防御','دفاع','m'],System:['Système','m','System','n','体系','نظام','m'],Line:['Ligne','f','Linie','f','线','خط','m'],Countergambit:['Contre-gambit','m','Gegengambit','n','反弃兵','غامبيت مضاد','m'],Formation:['Formation','f','Aufbau','m','阵型','تشكيل','m'],Trap:['Piège','m','Falle','f','陷阱','فخ','m'],Opening:['Ouverture','f','Eröffnung','f','开局','افتتاح','m'],Counterattack:['Contre-attaque','f','Gegenangriff','m','反击','هجوم مضاد','m'],Game:['Partie','f','Partie','f','开局','افتتاح','m']};
const FIN={f:'e',n:'es',m:'er'},CIU=/^(Moskauer|Berliner|Pariser|Wiener|Londoner|Leningrader|Warschauer|Zürcher|New-Yorker|Scheveninger|\S+ische)$/;
const adj=(a,g)=>{const b=(/el$/.test(a)?a.slice(0,-2)+'l':a)+FIN[g];return b[0].toUpperCase()+b.slice(1)};
const EST={Accepted:{fr:['accepté','acceptée'],de:'angenommen',zh:'接受',ar:['المقبول','المقبولة']},Declined:{fr:['refusé','refusée'],de:'abgelehnt',zh:'拒',ar:['المرفوض','المرفوضة']},Deferred:{fr:['différé','différée'],de:'verzögert',zh:'延迟',ar:['المؤجل','المؤجلة']}};
function pieza(e,l){if(l==='en')return e;const x=ENT[e]||ENT[e[0].toUpperCase()+e.slice(1)];if(x)return x[l];
 let m=e.match(/^with (.+)$/i);if(m)return({fr:'avec ',de:'mit ',zh:'走 ',ar:'مع '})[l]+m[1].replace(/ and /g,{fr:' et ',de:' und ',zh:' 和 ',ar:' و'}[l]);
 m=e.match(/^against (.+)$/i);if(m)return({fr:'Contre ',de:'Gegen ',zh:'应对 ',ar:'ضد '})[l]+m[1].replace(/ and /g,{fr:' et ',de:' und ',zh:' 和 ',ar:' و'}[l]);
 m=e.match(/^Delayed (.+)$/);if(m&&/ /.test(m[1]))e=m[1]+' Deferred';m=e.match(/^(.+) (Accepted|Declined|Deferred)$/);if(m){const b=pieza(m[1],l),s=EST[m[2]],k=(m[1].match(/(\w+)$/)||[])[1],t=TIPO[k]||TIPO.Gambit;return l==='fr'?b+' '+s.fr[t[1]==='f'?1:0]:l==='de'?adj(s.de,t[3])+' '+b:l==='zh'?s.zh+(/^[A-Z]/.test(b)?' ':'')+b:b+' '+s.ar[t[6]==='f'?1:0]}
 m=e.match(/^Reversed (.+)$/)||e.match(/^(.+) Reversed$/);if(m){const b=pieza(m[1],l);return l==='fr'?b+' inversé':l==='de'?b+', umgekehrt':l==='zh'?'反向'+b:b+' معكوس'}
 m=e.match(/^(.+) (Variation|Attack|Gambit|Defense|System|Line|Countergambit|Formation|Trap|Opening|Counterattack|Game)$/);if(!m)return e;
 const t=TIPO[m[2]],a=ADJ[m[1]],n=NOM[m[1]],p=m[1].replace(/'s$/,'');
 if(l==='fr')return t[0]+' '+(a?a[t[1]]:n?n.fr:p);
 if(l==='de')return a?adj(a.de,t[3])+' '+t[2]:n?CIU.test(n.de)?(/ische$/.test(n.de)?n.de.slice(0,-1)+FIN[t[3]]:n.de)+' '+t[2]:(n.de[0].toUpperCase()+n.de.slice(1))+(/-/.test(n.de)?n.de.endsWith('-')?t[2]:'-'+t[2]:t[2].toLowerCase()):p.replace(/ /g,'-')+'-'+t[2];
 if(l==='zh')return a?a.zh+t[4]:n?n.zh+t[4]:p+' '+t[4];
 return a?t[5].split(' ').map(w=>'ال'+w).join(' ')+' '+a['a'+t[6]]:t[5]+' '+(n?n.ar:p)}
/* jugadas: C, A, T, D, R del español a letras inglesas; y de inglesas a las de cada idioma */
const ES={R:'K',D:'Q',T:'R',A:'B',C:'N'},LET={fr:{K:'R',Q:'D',R:'T',B:'F',N:'C'},de:{K:'K',Q:'D',R:'T',B:'L',N:'S'}};
const aEn=s=>s.replace(/(?<![A-Za-zÁÉÍÓÚáéíóúñ])([RDTAC])(?=[a-h]?[1-8]?x?[a-h][1-8])/g,(_,c)=>ES[c]);
const jug=(s,l)=>LET[l]?s.replace(/(?<![A-Za-zÀ-ÿ])([KQRBN])(?=[a-h]?[1-8]?x?[a-h][1-8](?![a-z0-9]))/g,(_,c)=>LET[l][c]):s;
/* en árabe, las jugadas se aíslan para que se lean de izquierda a derecha */
const aisla=(s,l)=>l==='ar'&&!s.includes('<')?s.replace(/(?:[\dKQRBNO][\w.…+#=-]*|[a-h][1-8][+#]?)(?: (?:[\dKQRBNO][\w.…+#=-]*|[a-h]x?[a-h]?[1-8][+#]?)(?![\w]))*/g,q=>/[a-h][1-8]/.test(q)?'\u2066'+q+'\u2069':q):s;
const variante=(es,en,l,LP)=>{const i=en.indexOf(': '),ps=i<0?[]:en.slice(i+2).split(', ');const o=ps.map(p=>pieza(p,l));if(!o.length)o.push(LP);for(const c of es.split(', '))if(/^con /.test(c)&&!ps.some(p=>/^with /.test(p)))o.push(pieza('with '+aEn(c.slice(4)).replace(/ y /g,' and '),l));return aisla(jug(o.join({zh:'，',ar:'، '}[l]||', '),l),l)};
const suelta=(en,l)=>aisla(jug(en.split(', ').length>1&&!ENT[en]?en.split(', ').map((p,i)=>{const q=pieza(p,l);return q}).join({zh:'，',ar:'، '}[l]||', '):pieza(en,l),l),l);
module.exports={pieza,variante,suelta,jug,aisla,aEn};
