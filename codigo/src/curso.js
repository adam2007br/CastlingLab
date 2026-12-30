/* Curso: cada lección tiene pasos. p = explicación, e = estrellas que recoger, j = jugadas que valen */
const CURSO=[
{g:'Las piezas',l:[
{id:'tablero',n:'El tablero',t:'Filas, columnas y dónde va cada pieza',s:[
 {f:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - - 0 1',p:'Así empieza una partida. Las blancas mueven primero y luego cada bando hace una jugada por turno.'},
 {f:'8/8/8/8/8/8/8/8 w - - 0 1',m:['e1','e2','e3','e4','e5','e6','e7','e8'],p:'Las líneas verticales son columnas y tienen letra. Esta es la columna e.'},
 {f:'8/8/8/8/8/8/8/8 w - - 0 1',m:['a4','b4','c4','d4','e4','f4','g4','h4'],p:'Las horizontales son filas y tienen número. Esta es la fila 4. Donde se cruzan está la casilla e4.'},
 {f:'8/8/8/8/8/8/8/3QK3 w - - 0 1',m:['d1','h1'],p:'Dos trucos para colocar bien el tablero: la casilla de abajo a la derecha es blanca, y la dama empieza en una casilla de su color.'}]},
{id:'torre',n:'La torre',t:'En línea recta, todo lo que quiera',s:[
 {f:'8/8/8/3R4/8/8/8/8 w - - 0 1',m:['d1','d2','d3','d4','d6','d7','d8','a5','b5','c5','e5','f5','g5','h5'],p:'La torre se mueve en horizontal y en vertical, tantas casillas como quieras. No salta por encima de otras piezas.'},
 {f:'8/8/8/8/8/8/8/R7 w - - 0 1',e:['a6','g6'],p:'Recoge las estrellas con la torre.'},
 {f:'8/8/8/8/2R5/8/8/8 w - - 0 1',e:['c8','h8','h2'],p:'Ahora tres. Piensa el orden.'}]},
{id:'alfil',n:'El alfil',t:'En diagonal, siempre en su color',s:[
 {f:'8/8/8/3B4/8/8/8/8 w - - 0 1',m:['a2','b3','c4','e6','f7','g8','a8','b7','c6','e4','f3','g2','h1'],p:'El alfil va en diagonal. Si empieza en casilla blanca, nunca pisará una negra: por eso tienes uno de cada color.'},
 {f:'8/8/8/8/8/8/8/2B5 w - - 0 1',e:['g5','d8'],p:'Recoge las estrellas con el alfil.'},
 {f:'8/8/8/8/8/8/6B1/8 w - - 0 1',e:['c6','e8','h5'],p:'Tres seguidas.'}]},
{id:'dama',n:'La dama',t:'La pieza más fuerte',s:[
 {f:'8/8/8/3Q4/8/8/8/8 w - - 0 1',m:['d1','d2','d3','d4','d6','d7','d8','a5','b5','c5','e5','f5','g5','h5','a2','b3','c4','e6','f7','g8','a8','b7','c6','e4','f3','g2','h1'],p:'La dama suma torre y alfil: recto y en diagonal. Es tan valiosa que conviene no sacarla demasiado pronto.'},
 {f:'8/8/8/8/8/8/8/3Q4 w - - 0 1',e:['h5','e8','a4'],p:'Tres estrellas, tres jugadas.'}]},
{id:'rey',n:'El rey',t:'Un paso, pero es el que decide',s:[
 {f:'8/8/8/3K4/8/8/8/8 w - - 0 1',m:['c4','c5','c6','d4','d6','e4','e5','e6'],p:'El rey avanza una casilla en cualquier dirección. Si lo atrapan, pierdes la partida, así que nunca puede ponerse donde lo capturen.'},
 {f:'8/8/8/8/3K4/8/8/8 w - - 0 1',e:['e5','e6','d7'],p:'Paso a paso.'}]},
{id:'caballo',n:'El caballo',t:'Salta en forma de L',s:[
 {f:'8/8/8/3N4/8/8/8/8 w - - 0 1',m:['b4','b6','c3','c7','e3','e7','f4','f6'],p:'Dos casillas en una dirección y una hacia el lado, como una L. Es la única pieza que salta por encima de las demás.'},
 {f:'8/8/8/8/8/8/8/1N6 w - - 0 1',e:['c3','d5','f6'],p:'Salta de estrella en estrella.'},
 {f:'8/8/8/8/8/5N2/8/8 w - - 0 1',e:['g5','e6','d8'],p:'Otra vez, un poco más lejos.'}]},
{id:'peon',n:'El peón',t:'Avanza recto y captura en diagonal',s:[
 {f:'8/8/8/8/8/8/4P3/8 w - - 0 1',m:['e3','e4'],p:'El peón avanza una casilla. En su primera jugada puede avanzar dos. Nunca retrocede.'},
 {f:'8/8/8/3p1p2/4P3/8/8/8 w - - 0 1',m:['d5','f5'],p:'Para capturar cambia: lo hace en diagonal hacia delante. Lo que tiene justo enfrente le bloquea.'},
 {f:'4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1',j:['exd5'],p:'Captura el peón negro.'},
 {f:'8/P3k3/8/8/8/8/8/4K3 w - - 0 1',j:['a8=Q','a8=R'],p:'Si llega a la última fila se convierte en otra pieza. Corona este peón y pide una dama.'}]}]},
{g:'Las reglas',l:[
{id:'valor',n:'Cuánto vale cada pieza',t:'Para saber qué cambios te convienen',s:[
 {f:'8/8/8/8/1P1N1B2/8/2R2Q2/8 w - - 0 1',p:'Peón 1, caballo 3, alfil 3, torre 5 y dama 9. Cambiar un caballo por una torre es buen negocio. El rey no tiene precio.'},
 {f:'4k3/8/2r1p3/3P4/8/8/8/4K3 w - - 0 1',j:['dxc6'],p:'Puedes capturar dos piezas. ¿Cuál vale más?'},
 {f:'3qk3/8/8/8/6b1/5N2/8/3QK3 w - - 0 1',j:['Qxd8+'],p:'La dama negra está al alcance. Antes de capturar comprueba siempre qué pasa después: aquí ganas dama por dama y sigues teniendo el caballo.'}]},
{id:'jaque',n:'El jaque',t:'Tres formas de salir de él',s:[
 {f:'4k3/8/8/8/8/8/8/4RK2 b - - 0 1',a:['e1e8'],p:'Cuando una pieza ataca al rey hay jaque, y es obligatorio salir. Hay tres maneras: mover el rey, tapar o capturar a quien da jaque.'},
 {f:'4r1k1/8/8/8/8/8/3P1P2/3QKB2 w - - 0 1',j:['Be2','Qe2'],p:'Tapa el jaque de la torre poniendo una pieza en medio.'},
 {f:'6k1/8/8/8/7b/8/5R2/4K3 b - - 0 1',p:'Este alfil clava la torre: si se mueve, el rey queda en jaque. Una pieza así está clavada y no se puede apartar.',a:['h4e1']},
 {f:'6k1/8/8/6N1/7r/8/8/7K w - - 0 1',j:['Kg1','Kg2','Nh3'],p:'Estás en jaque. Sal de él como quieras.'}]},
{id:'mate',n:'El jaque mate',t:'Así se gana',s:[
 {f:'3R2k1/5ppp/8/8/8/8/8/6K1 b - - 0 1',a:['d8g8'],p:'Si el rey está en jaque y no hay ninguna forma de salir, es jaque mate y la partida termina. Aquí sus propios peones lo encierran.'},
 {f:'6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',j:['Ra8#'],p:'Tu turno: da mate en una jugada.'},
 {f:'7k/8/5K2/8/8/8/8/6Q1 w - - 0 1',j:['Qg7#'],p:'La dama da mate si el rey la protege. Encuéntralo.'},
 {f:'6k1/R7/8/8/8/8/8/1R5K w - - 0 1',j:['Rb8#'],p:'Con dos torres, una corta el paso y la otra remata.'}]},
{id:'tablas',n:'Ahogado y tablas',t:'Cuando no gana nadie',s:[
 {f:'7k/5Q2/6K1/8/8/8/8/8 b - - 0 1',p:'Las negras no están en jaque, pero no tienen ninguna jugada legal. Es ahogado: tablas. Cuidado con esto cuando vas ganando.'},
 {f:'7k/8/6K1/8/8/8/8/5Q2 w - - 0 1',j:['Qf8#'],p:'Gana sin ahogar al rey: da mate directamente.'},
 {f:'8/8/4k3/8/8/3K4/8/8 w - - 0 1',p:'También son tablas si no queda material para dar mate, si se repite tres veces la misma posición, si pasan 50 jugadas sin capturas ni peones, o si los dos lo acuerdan.'}]},
{id:'enroque',n:'El enroque',t:'Rey a salvo y torre en juego',s:[
 {f:'4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1',j:['O-O'],p:'Es la única jugada que mueve dos piezas. Lleva el rey dos casillas hacia la torre. Hazlo: arrastra el rey a g1.'},
 {f:'4k3/8/8/8/8/8/PPP5/R3K3 w Q - 0 1',j:['O-O-O'],p:'También existe el largo, hacia el otro lado. Lleva el rey a c1.'},
 {f:'4kr2/8/8/8/8/8/6PP/4K2R w K - 0 1',a:['f8f1'],p:'No puedes enrocar si el rey o esa torre ya se han movido, si hay piezas en medio, si estás en jaque o si el rey pasa por una casilla atacada, como aquí f1.'}]},
{id:'alpaso',n:'Captura al paso',t:'La regla que casi nadie conoce',s:[
 {f:'4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2',j:['exd6'],a:['d7d5'],p:'El peón negro acaba de avanzar dos casillas y ha quedado junto al tuyo. Solo en esta jugada puedes capturarlo como si hubiera avanzado una: ve en diagonal a d6.'}]}]},
{g:'Tácticas',l:[
{id:'doble',n:'El doble ataque',t:'Una pieza, dos amenazas',s:[
 {f:'4k3/8/8/3N4/8/8/8/4K3 w - - 0 1',a:['d5c7','c7e8','c7a8'],p:'Si atacas dos cosas a la vez, el rival solo puede salvar una. El caballo es el mejor haciéndolo.'},
 {f:'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1',j:['Nc7+'],p:'Ataca al rey y a la torre con la misma jugada.'},
 {f:'4k3/8/8/2r3r1/8/8/3P4/4K3 w - - 0 1',j:['d4'],p:'Los peones también saben. Ataca la torre avanzando.'},
 {f:'6k1/5ppp/8/8/1b6/8/5PPP/3Q2K1 w - - 0 1',j:['Qb3','Qa4','Qe1','Qd4','Qd6','Qb1'],p:'Haz una jugada con la dama que ataque el alfil de b4.'}]},
{id:'clavada',n:'La clavada',t:'Que no se pueda mover',s:[
 {f:'4k3/8/2n5/1B6/8/8/8/4K3 b - - 0 1',a:['b5e8'],p:'El caballo no puede moverse porque dejaría al rey en jaque. Está clavado, y una pieza clavada no defiende bien.'},
 {f:'4k3/4r3/8/8/8/8/8/R3K3 w - - 0 1',p:'Fíjate: la torre negra protege a su rey por la columna. Si le pones enfrente una torre tuya bien defendida, no podrá irse.',a:['a1e1']},
 {f:'4k3/8/8/4q3/8/8/5PPP/R5K1 w - - 0 1',j:['Re1'],p:'Clava la dama negra contra su rey.'}]},
{id:'enfilada',n:'La enfilada',t:'La clavada al revés',s:[
 {f:'8/8/2k3q1/8/8/8/8/R6K w - - 0 1',j:['Ra6+'],p:'Da jaque al rey. Cuando se aparte, detrás aparecerá la dama.'},
 {f:'q7/8/8/3k4/8/8/8/5B1K w - - 0 1',j:['Bg2+'],p:'Ahora en diagonal, con el alfil.'}]},
{id:'descubierto',n:'El ataque a la descubierta',t:'Una se aparta y la otra dispara',s:[
 {f:'4k3/8/8/4N3/8/8/8/4RK2 w - - 0 1',a:['e1e8'],p:'Si el caballo se quita, la torre da jaque. El caballo puede aprovechar para ir a donde más duela.'},
 {f:'4k3/7q/8/4N3/8/8/8/4RK2 w - - 0 1',j:['Ng6+','Nf7+','Ng4+','Nd7+','Nf3+','Nc4+','Nc6+','Nd3+'],p:'Aparta el caballo para que la torre dé jaque.'}]},
{id:'pasillo',n:'El mate del pasillo',t:'La trampa de la última fila',s:[
 {f:'3r2k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1',j:['Rxd8#'],p:'El rey no tiene salida porque sus peones no se han movido. Remata.'},
 {f:'6k1/5ppp/8/8/8/8/r4PPP/1R4K1 w - - 0 1',j:['Rb8#'],p:'Otra vez. Para que no te pase a ti, avanza h3 o h6 cuando tengas un momento.'}]},
{id:'coz',n:'El mate de la coz',t:'El caballo ahoga al rey entre los suyos',s:[
 {f:'6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1',j:['Nf7#'],p:'El rey está rodeado por sus propias piezas. Solo un caballo puede llegar.'}]}]},
{g:'Jugar mejor',l:[
{id:'apertura',n:'Cómo empezar bien',t:'Tres reglas que siempre sirven',s:[
 {f:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',m:['d4','d5','e4','e5'],p:'Primera: ocupa el centro. Desde ahí tus piezas llegan a todas partes.'},
 {f:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',j:['Nf3','Nc3','Bc4','Bb5'],p:'Segunda: saca caballos y alfiles cuanto antes, sin mover dos veces la misma pieza. Desarrolla una.'},
 {f:'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',j:['O-O'],p:'Tercera: enroca pronto. El rey en el centro es un blanco fácil.'}]},
{id:'seguro',n:'Mira antes de mover',t:'La pregunta que evita la mitad de los errores',s:[
 {f:'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',j:['Qxf7#'],p:'Antes de cada jugada pregúntate: ¿qué amenaza mi rival y qué puedo capturar yo? Aquí las negras no se lo preguntaron.'},
 {f:'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',j:['g6','Qe7','Qf6'],p:'La misma posición una jugada antes. Juegas con negras y te amenazan mate en f7. Defiéndelo.'}]},
{id:'escalera',n:'Mate con dos torres',t:'La escalera',s:[
 {f:'8/8/8/4k3/7R/6R1/8/K7 w - - 0 1',j:['Rg5+'],p:'Una torre vigila una fila y la otra da jaque en la siguiente. La de h4 ya corta el paso: da jaque con la otra.'},
 {f:'8/6R1/7R/3k4/8/8/8/K7 w - - 0 1',p:'Fila a fila, el rey se queda sin sitio. Si se acerca a una torre, llévatela al otro lado del tablero.'},
 {f:'3k4/7R/6R1/8/8/8/8/K7 w - - 0 1',j:['Rg8#'],p:'Última fila: remata.'}]},
{id:'coronar',n:'Coronar un peón',t:'El rey ayuda',s:[
 {f:'8/8/4k3/8/3KP3/8/8/8 w - - 0 1',p:'En los finales el rey es una pieza más. Llévalo delante del peón, no detrás.'},
 {f:'8/4k3/8/3K4/4P3/8/8/8 w - - 0 1',j:['Ke5'],p:'Ponte enfrente del otro rey con una casilla en medio. Se llama oposición, y le obliga a apartarse.'},
 {f:'4k3/8/3KP3/8/8/8/8/8 w - - 0 1',j:['e7'],p:'Avanza el peón sin dar jaque: el rey negro tendrá que apartarse y dejarle paso.'}]}]}];
