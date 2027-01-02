/* Reúne todos los textos visibles de la web: código, página, aperturas, partidas célebres, servidor y aviso legal */
const fs=require('fs'),{recorre,clave,tramos}=require('./saca.js');
const MOD=['idioma','curso','iconos','piezas','temas','estilos','personajes','core','notas','dibujos','data','stats','review','clase','tactica','learn','juegos','aprender','entreno','momentos','propia','compartir','tiempo','app','arranque'];
const DIAS=/^(lunes|martes|miércoles|jueves|viernes|sábado|domingo)$/,PZS=/^(caballo|alfil|torre|dama|rey)$/;
/* una palabra suelta en minúsculas puede ser un identificador: solo cuenta como texto en ciertos sitios */
const vale=(x,k,f)=>{if(!/^[a-zñáéíóúü]+$/.test(k)||x.tpl)return true;const t=x.pa?.type;return f==='idioma'||t==='ConditionalExpression'||t==='BinaryExpression'&&!x.cmp||k==='material'||t==='ArrayExpression'&&(DIAS.test(k)||f==='momentos'&&PZS.test(k)||f==='stats'&&/^(blancas|negras)$/.test(k))};
const html=(s,cb)=>{for(const[a,b]of tramos(s,true))cb(s.slice(a,b))};
function aperturas(t,cb){return t.split('\n').map(l=>{if(l[0]==='#'){const p=l.slice(2).split('|');p[1]=cb(p[1]);p[3]=cb(p[3]);p[4]=cb(p[4]);return'# '+p.join('|')}if(l.startsWith('= '))return'= '+cb(l.slice(2));const i=l.indexOf(' > ');return i<0?l:l.slice(0,i+3)+cb(l.slice(i+3))}).join('\n')}
function celebres(t,cb){return t.split('\n').map(l=>{if(l[0]==='#')return'# '+cb(l.slice(2));const p=l.split('|');if(p.length<9)return l;p[2]=cb(p[2],'n');p[3]=cb(p[3],'n');for(const i of[4,5,6,7])p[i]=cb(p[i]);return p.join('|')}).join('\n')}
module.exports={MOD,vale,html,aperturas,celebres};
