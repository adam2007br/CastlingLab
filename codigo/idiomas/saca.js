/* Saca de un archivo de código todos los textos visibles y, si se le da un diccionario, los cambia.
   Una plantilla `<p>${n} de ${m}</p>` da el texto "{0} de {1}"; las etiquetas b, i, em, small y br se quedan dentro del texto. */
const acorn=require('acorn');
const DEN=/^(?:<\/?(?:b|i|em|strong|br)(?:\s[^<>]*)?>)/i,ATR=/\b(aria-label|placeholder|title|alt|data-t)="([^"]*)"/g;
const LET=/[A-Za-zÁÉÍÓÚÑáéíóúñü¿¡]{2,}/;
/* parte un texto con marcas \u0001n\u0002 en tramos traducibles: [[desde,hasta]] */
function tramos(s,html){const o=[];const mete=(a,b)=>{while(a<b&&/\s/.test(s[a]))a++;while(b>a&&/\s/.test(s[b-1]))b--;if(b>a&&LET.test(s.slice(a,b).replace(/\u0001\d+\u0002/g,'').replace(/<[^>]*>/g,'').replace(/&\w+;/g,'')))o.push([a,b])};
 if(!html||!/[<>]/.test(s)){mete(0,s.length);return o}
 let i=0,a=0;const n=s.length;/* si empieza dentro de una etiqueta (trozo de atributos), se busca el cierre */
 while(i<n){if(s[i]==='<'&&/[a-z\/!]/i.test(s[i+1]||'')){let j=i+1,q=0;while(j<n&&(q||s[j]!=='>')){if(s[j]==='\u0001')while(s[j]!=='\u0002')j++;if(s[j]==='"')q=!q;j++}const tag=s.slice(i,j+1);if(DEN.test(tag)){for(const m of tag.matchAll(ATR))mete(i+m.index+m[1].length+2,i+m.index+m[1].length+2+m[2].length);i=j+1;continue}mete(a,i);for(const m of tag.matchAll(ATR)){const x=i+m.index+m[1].length+2;mete(x,x+m[2].length)}i=a=j+1}else i++}
 mete(a,n);return o}
const esTexto=(s)=>{if(!LET.test(s))return false;if(/^[a-z0-9_:.#\-\/]+$/.test(s))return false;if(/^[a-zA-Z]+:\/\//.test(s))return false;if(/^[MmLlHhVvCcSsZzAaQq\d\s.,\-]+$/.test(s))return false;return true};
function recorre(cod,cb){const ast=acorn.parse(cod,{ecmaVersion:'latest',ranges:true});const cam=[];
 const ve=(n,pa,cl)=>{if(!n||typeof n!=='object')return;if(Array.isArray(n)){n.forEach(x=>ve(x,pa,cl));return}
  if(n.type==='TemplateLiteral'){n.expressions.forEach(e=>ve(e,n,'exp'));if(pa&&pa.type==='TaggedTemplateExpression')return;let s='';n.quasis.forEach((q,i)=>{s+=q.value.cooked;if(i<n.expressions.length)s+=`\u0001${i}\u0002`});const ex=n.expressions.map(e=>cod.slice(e.start,e.end));for(const[a,b]of tramos(s,true))cb({nodo:n,s,a,b,ex,cam,tpl:true,pa});return}
  if(n.type==='Literal'&&typeof n.value==='string'){if(cl==='key'||cl==='case')return;const cmp=pa?.type==='MemberExpression'||pa?.type==='BinaryExpression'&&/^[=!]==?$/.test(pa.operator);for(const[a,b]of tramos(n.value,true))cb({nodo:n,s:n.value,a,b,ex:[],cam,pa,cmp});return}
  for(const k in n){if(k==='type'||k==='range'||k==='start'||k==='end')continue;const v=n[k];if(v&&typeof v==='object')ve(v,n,n.type==='Property'&&k==='key'&&!n.computed?'key':n.type==='SwitchCase'&&k==='test'?'case':k)}};
 ve(ast);return ast}
const clave=(s,a,b,ex)=>{const m=[];const t=s.slice(a,b).replace(/\u0001(\d+)\u0002/g,(_,i)=>{let j=m.indexOf(+i);if(j<0){m.push(+i);j=m.length-1}return`{${j}}`});return{t,m,e:m.map(i=>ex[i])}};
const CJK=/^[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/,CJF=/[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]$/;
/* cambia los tramos de s por su traducción; {0} es un hueco y {=codigo} mete código propio de ese idioma */
function cambia(s,tr,busca,zh){let o='',p=0;for(const{a,b}of tr){const{t,m}=clave(s,a,b,[]),x=busca(t);if(x==null)continue;let a1=s.slice(p,a),r=x.replace(/\{=((?:[^{}]|\{[^{}]*\})*)\}/g,'\u0003$1\u0004').replace(/\{(\d+)\}/g,(_,i)=>'\u0001'+m[+i]+'\u0002');if(zh&&CJK.test(r))a1=a1.replace(/ $/,'');p=b;if(zh&&CJF.test(r)&&s[p]===' ')p++;o+=a1+r}return o+s.slice(p)}
const escT=q=>q.replace(/\\/g,'\\\\').replace(/`/g,'\\`').replace(/\$\{/g,'\\${'),escS=q=>"'"+q.replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/\n/g,'\\n')+"'";
/* reescribe un archivo de código en otro idioma. busca(texto) da la traducción o undefined; vale(x,texto) dice si es texto visible */
function traduce(cod,busca,vale,zh){const N=new Map;recorre(cod,x=>{const k=clave(x.s,x.a,x.b,x.ex).t;if(x.cmp||!vale(x,k)||busca(k)==null)return;if(!N.has(x.nodo))N.set(x.nodo,{s:x.s,tr:[],tpl:x.tpl});N.get(x.nodo).tr.push({a:x.a,b:x.b})});
 const L=[...N].sort((p,q)=>p[0].start-q[0].start);
 const gen=(ini,fin)=>{let o='',p=ini;for(const[n,d]of L){if(n.start<p||n.end>fin||n.start<ini)continue;o+=cod.slice(p,n.start);const t=cambia(d.s,d.tr,busca,zh);if(d.tpl||t.includes('\u0003'))o+='`'+escT(t).replace(/\u0001(\d+)\u0002/g,(_,i)=>'${'+gen(n.expressions[+i].start,n.expressions[+i].end)+'}').replace(/\u0003([^\u0004]*)\u0004/g,(_,c)=>'${'+c+'}')+'`';else o+=escS(t);p=n.end}return o+cod.slice(p,fin)};
 return gen(0,cod.length)}
const pagina=(h,busca,zh)=>cambia(h,tramos(h,true).map(([a,b])=>({a,b})),busca,zh);
module.exports={recorre,clave,esTexto,tramos,traduce,pagina};
