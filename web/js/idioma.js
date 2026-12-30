/* Idioma: la primera vez se elige el del navegador, o inglés si no lo tenemos; después, el último que se haya escogido */
(()=>{const L=['es','en','fr','de','zh','ar'],h=document.documentElement.lang.slice(0,2),ruta=l=>l==='es'?'/':'/'+l+'/';let g=null;try{g=JSON.parse(localStorage.getItem('ajz:idioma'))}catch{}
 window.cambiaIdioma=l=>{if(!L.includes(l))return;try{localStorage.setItem('ajz:idioma',JSON.stringify(l))}catch{}if(l!==h)location.href=ruta(l)+location.hash};
 const p=location.pathname;if((p==='/'||p==='/index.html')&&!/bot|crawl|spider|slurp|preview/i.test(navigator.userAgent)){let l=g;if(!L.includes(l)){const q=((navigator.languages||[])[0]||navigator.language||'').slice(0,2).toLowerCase();l=L.includes(q)?q:/^(ca|gl|eu)$/.test(q)?'es':'en'}if(l!=='es')location.replace(ruta(l)+location.search+location.hash)}
 /* enlaces entre idiomas para los buscadores */
 const e=(r,u,x)=>{const k=document.createElement('link');k.rel=r;k.href=location.origin+u;if(x)k.hreflang=x;document.head.append(k)},q=/legal/.test(p)?'legal':'';e('canonical',ruta(h)+q);for(const l of L)e('alternate',ruta(l)+q,l);e('alternate','/'+q,'x-default');
 document.addEventListener('click',v=>{const a=v.target.closest?.('a[data-l]');if(a){v.preventDefault();cambiaIdioma(a.dataset.l);if(a.dataset.l===h)scrollTo({top:0,behavior:'smooth'})}});
 document.addEventListener('DOMContentLoaded',()=>{const a=document.querySelector('[data-t1]'),b=document.querySelector('[data-t2]');if(a)a.textContent=window.TITULAR||'';if(b)b.textContent=window.CORREO||''})})();
