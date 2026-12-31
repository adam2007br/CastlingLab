/* Curso: cada lección tiene pasos. p = explicación, e = estrellas que recoger, j = jugadas que valen */
const CURSO=[
{g:'Las piezas',c:'ap',l:[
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
{g:'Las reglas',c:'ap',l:[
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
{g:'Jugar mejor',c:'ap',l:[
{id:'apertura',n:'Cómo empezar bien',t:'Tres reglas que siempre sirven',s:[
 {f:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',m:['d4','d5','e4','e5'],p:'Primera: ocupa el centro. Desde ahí tus piezas llegan a todas partes.'},
 {f:'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',j:['Nf3','Nc3','Bc4','Bb5'],p:'Segunda: saca caballos y alfiles cuanto antes, sin mover dos veces la misma pieza. Desarrolla una.'},
 {f:'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',j:['O-O'],p:'Tercera: enroca pronto. El rey en el centro es un blanco fácil.'}]},
{id:'seguro',n:'Mira antes de mover',t:'La pregunta que evita la mitad de los errores',s:[
 {f:'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',j:['Qxf7#'],p:'Antes de cada jugada pregúntate: ¿qué amenaza mi rival y qué puedo capturar yo? Aquí las negras no se lo preguntaron.'},
 {f:'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',j:['g6','Qe7','Qf6'],p:'La misma posición una jugada antes. Juegas con negras y te amenazan mate en f7. Defiéndelo.'}]}]},
{g:'Tácticas básicas',c:'ta',l:[
{id:'doble',n:'El doble ataque',t:'Una pieza, dos amenazas',s:[
 {f:'4k3/8/8/3N4/8/8/8/4K3 w - - 0 1',a:['d5c7','c7e8','c7a8'],p:'Si atacas dos cosas a la vez, el rival solo puede salvar una. El caballo es el mejor haciéndolo.'},
 {f:'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1',j:['Nc7+'],p:'Ataca al rey y a la torre con la misma jugada.'},
 {f:'4k3/8/8/2r3r1/8/8/3P4/4K3 w - - 0 1',j:['d4'],p:'Los peones también saben. Ataca la torre avanzando.'},
 {f:'6k1/5ppp/8/8/1b6/8/5PPP/3Q2K1 w - - 0 1',j:['Qb3','Qa4','Qe1','Qd4','Qd6','Qb1'],p:'Haz una jugada con la dama que ataque el alfil de b4.'}]},
{id:'tenedor',n:'El tenedor',t:'Una pieza ataca a dos',w:'Cuando dos piezas rivales están en casillas del mismo color, un caballo puede atacarlas a la vez. Mira sobre todo el rey, la dama y las torres sin defender.',s:[
 {f:'r3k2r/1p3ppp/p7/3N4/8/8/PP3PPP/2R1K3 w kq - 0 1',j:['Nc7+'],p:'El caballo es el rey de los tenedores, porque nadie puede devolverle el ataque. Da jaque y ataca una torre a la vez.'},
 {f:'4k3/pp3pp1/2r1n3/8/3P4/8/PP3PP1/3RK3 w - - 0 1',j:['d5'],p:'Un peón también hace tenedores, y son los más baratos: ataca dos piezas a la vez.'}]},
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
{id:'doblejaque',n:'El jaque doble',t:'Dos piezas dan jaque a la vez',w:'Cuando tienes una torre, un alfil o la dama apuntando al rey con otra pieza tuya en medio. Si esa pieza se aparta dando jaque, el rival solo puede mover el rey.',s:[
 {f:'3qkb2/3p1p2/8/8/4N3/8/6PP/4R1K1 w - - 0 1',j:['Nf6#','Nd6#'],p:'Si dos piezas dan jaque a la vez, no se puede tapar ni capturar a las dos: el rey tiene que moverse. Aquí no puede.'},
 {f:'1k1r4/pp6/8/3n4/8/8/2P1P3/2BKQ3 b - - 0 1',j:['Nc3#','Ne3#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'defensor',n:'Eliminar al defensor',t:'Quita la pieza que lo aguanta todo',w:'Cuando casi tienes un mate o una captura y solo una pieza lo impide. Pregúntate si puedes capturarla, aunque sea a cambio de algo.',s:[
 {f:'r4rk1/5ppp/5n2/3N4/8/3Q4/2B3PP/6K1 w - - 0 1',j:['Nxf6+'],p:'La dama y el alfil apuntan a h7, pero el caballo de f6 lo defiende. Elimínalo.'},
 {f:'1k6/pp3b2/4q3/8/4n3/2N5/PPP5/1KR4R b - - 0 1',j:['Nxc3+'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'sobrecarga',n:'La sobrecarga',t:'Una pieza con demasiado trabajo',w:'Cuenta qué defiende cada pieza rival. Si una defiende dos cosas, ataca la primera: al acudir, soltará la segunda.',s:[
 {f:'3r2k1/5ppp/8/3n4/8/8/5PPP/3RR1K1 w - - 0 1',j:['Rxd5'],p:'La torre de d8 defiende el caballo y también vigila la última fila. Captura y mira qué pasa si recupera.'},
 {f:'1k1rr3/ppp5/8/8/4N3/8/PPP5/1K2R3 b - - 0 1',j:['Rxe4'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'intermedia',n:'La jugada intermedia',t:'Antes de recuperar, mira si hay algo mejor',w:'Cada vez que te capturen algo. Antes de recuperar, repasa los jaques y las amenazas fuertes: la pieza casi siempre seguirá ahí una jugada después.',s:[
 {f:'4r1k1/pp3ppp/8/8/8/2n5/PPQ2PPP/4R1K1 w - - 0 1',j:['Rxe8#'],p:'Las negras acaban de capturar en c3 y lo normal sería recuperar. No tengas prisa: hay una jugada mucho mejor.'},
 {f:'1k1r4/ppp2qpp/5N2/8/8/8/PPP3PP/1K1R4 b - - 0 1',j:['Rxd1#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'atrapada',n:'La pieza atrapada',t:'Quítale todas las salidas',w:'Cuando una pieza rival se mete en tu campo a por un peón. Antes de atacarla, mira qué casillas le quedan y quítaselas.',s:[
 {f:'4k3/5ppp/8/8/8/8/bPP2PPP/2K5 w - - 0 1',j:['b3'],p:'El alfil ha ido a capturar un peón demasiado lejos. Ciérrale la puerta con un peón.'},
 {f:'5k2/ppp2ppB/8/8/8/8/PPP5/3K4 b - - 0 1',j:['g6'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'rayosx',n:'Los rayos X',t:'Tu pieza llega más lejos de lo que parece',w:'Cuando una torre, un alfil o la dama tienen una pieza rival delante y algo valioso detrás. Cuenta también las piezas que están detrás: siguen atacando y defendiendo.',s:[
 {f:'7Q/6K1/5p2/5P2/3b4/R1q4r/3k4/8 w - - 0 1',a:['a3h3'],p:'La torre de a3 mira hacia h3 a través de la dama negra. Si esa dama se mueve, la torre llega al final de la fila.'},
 {f:'7Q/6K1/5p2/5P2/3b4/R1q4r/3k4/8 w - - 0 1',j:['Qxh3'],p:'Captura en h3 con la dama. Si la dama negra recupera, tu torre la estará esperando.'},
 {f:'8/p7/3b4/3k4/P5P1/5KBp/8/8 b - - 0 1',j:['h2'],p:'Juegas con negras. El alfil de d6 defiende h2 a través del alfil blanco: avanza el peón sin miedo.'}]}]},
{g:'Tácticas avanzadas',c:'ta',l:[
{id:'desviacion',n:'La desviación',t:'Obliga a una pieza a dejar su puesto',w:'Cuando una pieza rival vigila una casilla decisiva. Ofrécele algo que tenga que capturar y la casilla quedará libre.',s:[
 {f:'r5k1/5ppp/8/8/8/8/q4PPP/Q3R1K1 w - - 0 1',j:['Qxa2'],p:'La torre de a8 defiende su dama y también la última fila. No puede hacer las dos cosas: aprovéchalo.'},
 {f:'1k1r3q/ppp4Q/8/8/8/8/PPP5/1K5R b - - 0 1',j:['Qxh7'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'atraccion',n:'La atracción',t:'Lleva una pieza a la casilla que te conviene',w:'Cuando un jaque o un mate funcionaría si una pieza rival estuviera en otra casilla. Busca un sacrificio que la lleve justo ahí.',s:[
 {f:'1r5k/6pp/7N/8/2Q5/8/6PP/6K1 w - - 0 1',j:['Qg8+'],p:'El rey todavía tiene una salida en g8. Oblígale a taparla con su propia torre, aunque te cueste la dama.'},
 {f:'6rk/6pp/7N/8/8/8/6PP/6K1 w - - 0 1',j:['Nf7#'],p:'La torre ha tenido que capturar y ahora encierra a su rey. Remata.'}]},
{id:'interferencia',n:'La interferencia',t:'Ponte en medio y corta la conexión',w:'Cuando una pieza rival defiende a otra desde lejos, en línea recta o en diagonal. Coloca algo entre las dos, mejor si está protegido.',s:[
 {f:'8/8/8/2r2p2/2PR4/3K1k2/8/8 w - - 0 1',j:['Rd5'],p:'La torre negra protege el peón de f5 por la fila. Pon tu torre en medio: tu peón la defiende.'},
 {f:'8/5p2/3K1Pk1/6r1/5R2/8/8/8 b - - 0 1',j:['Rf5'],p:'Juegas con negras. La torre blanca protege el peón de f6 por la columna. Corta esa línea.'}]},
{id:'despeje',n:'El despeje',t:'Aparta tu propia pieza que estorba',w:'Cuando una jugada ganadora no se puede hacer porque tu propia pieza ocupa la casilla o la línea. Quítala con jaque o con una amenaza para no perder tiempo.',s:[
 {f:'8/4K3/5P2/8/8/3k4/R6p/7r b - - 0 1',j:['Re1+'],p:'Juegas con negras. Tu torre ocupa la casilla donde quiere coronar tu peón. Apártala dando jaque.'},
 {f:'K7/P2kn3/8/7p/8/8/8/8 w - - 0 1',j:['Kb7'],p:'Ahora con blancas. Quien estorba es tu propio rey: sal de la esquina sin soltar el peón.'}]},
{id:'tranquila',n:'La jugada tranquila',t:'Gana sin jaques ni capturas',w:'Cuando ya has mirado los jaques y las capturas y ninguno funciona. Busca una jugada que mejore tu posición y deje al rival sin una buena respuesta.',s:[
 {f:'8/8/8/8/1P4k1/6p1/6K1/8 w - - 0 1',j:['b5'],p:'No hay ningún jaque ni captura que gane. El rey negro ya no llega a tu peón: avanza.'},
 {f:'8/1K6/p7/2k5/P7/8/8/8 b - - 0 1',j:['a5'],p:'Juegas con negras. Deja quieto el peón blanco, donde tu rey pueda ir a capturarlo.'}]},
{id:'contrajaque',n:'El contrajaque',t:'Responde a un jaque con otro jaque',w:'Cuando te dan jaque y puedes taparlo o capturar. Antes de mover el rey, mira si alguna de esas jugadas también da jaque.',s:[
 {f:'7Q/8/2pK4/1k6/3P1q2/8/8/8 w - - 0 1',j:['Qe5+'],p:'Estás en jaque. Tápalo con la dama de manera que tú también des jaque.'},
 {f:'8/8/8/4Q3/1K4p1/P3kq2/8/8 b - - 0 1',j:['Qe4+'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'zugzwang',n:'El zugzwang',t:'Quien tiene que mover, pierde',w:'Sobre todo en finales con pocas piezas. Si cualquier jugada empeora la posición del rival, haz una jugada de espera y deja que se hunda solo.',s:[
 {f:'8/8/4k3/8/4K3/4P3/8/8 b - - 0 1',m:['e6'],p:'Les toca a las negras y preferirían pasar. Cualquier jugada de su rey deja entrar al blanco. Eso es zugzwang.'},
 {f:'8/8/8/4k3/8/5K2/6P1/8 b - - 0 1',j:['Kf5'],p:'Juegas con negras. Ponte enfrente del rey blanco, con una casilla en medio: será él quien tenga que apartarse.'}]},
{id:'simplificar',n:'Cambiar para ganar el final',t:'Menos piezas, final ganado',w:'Cuando tienes ventaja y el final de peones que quedaría está ganado. Antes de cambiar, cuenta con calma cuántas jugadas necesita cada rey.',s:[
 {f:'3R4/8/7p/7K/3rk2P/8/8/8 w - - 0 1',j:['Rxd4+'],p:'Cambia las torres. El rey negro quedará lejos y el tuyo capturará el peón de h6.'},
 {f:'1KQ5/6p1/qP6/2k5/8/8/8/8 b - - 0 1',j:['Qxc8+'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'perpetuo',n:'El jaque perpetuo',t:'Salva una partida perdida',w:'Cuando vas perdiendo y el rey rival está sin peones delante. Si tu dama encuentra dos casillas desde las que repetir jaque, la partida acaba en tablas.',s:[
 {f:'6k1/5p1p/5Q2/8/8/8/qr6/7K w - - 0 1',j:['Qg5+','Qd8+'],p:'Las negras tienen torre de más y amenazan mate. No puedes ganar, pero sí dar jaques sin parar. Empieza.'},
 {f:'k7/6RQ/8/8/8/2q5/P1P5/1K6 b - - 0 1',j:['Qb4+','Qe1+'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'menor',n:'Coronar en caballo',t:'A veces la dama no es lo mejor',w:'Cuando un peón va a coronar y el rey rival está a salto de caballo. También sirve pedir torre en vez de dama para no ahogar al rey.',s:[
 {f:'8/q1P1k3/8/8/8/6P1/5P1P/2K5 w - - 0 1',j:['c8=N+'],p:'Si pides una dama, sigue la pelea. Hay una pieza que da jaque y ataca la dama a la vez.'},
 {f:'2k5/5p1p/6p1/8/8/8/Q1p1K3/8 b - - 0 1',j:['c1=N+'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'molino',n:'El molino',t:'Un jaque tras otro, y una pieza en cada vuelta',w:'Cuando una torre y un alfil trabajan juntos contra el rey en la esquina. Cada jaque a la descubierta te regala una jugada libre.',s:[
 {f:'5r1k/1b3pR1/5B2/8/8/8/6PP/6K1 w - - 0 1',j:['Rxf7+'],p:'Al apartarse la torre, el alfil da jaque. Así que la torre puede capturar lo que quiera: empieza por el peón que está junto al rey.'},
 {f:'5rk1/1b3R2/5B2/8/8/8/6PP/6K1 w - - 1 2',j:['Rg7+'],p:'El rey ha salido. Vuelve con jaque para poner el molino en marcha otra vez: a la siguiente vuelta cae el alfil.'}]},
{id:'griego',n:'El regalo griego',t:'El sacrificio de alfil en h7',w:'Necesitas tres cosas: un alfil que llegue a h7, un caballo que pueda saltar a g5 y la dama con camino libre a h5. Si falta una, piénsalo dos veces.',s:[
 {f:'rnbq1rk1/pp1n1ppp/2p1p3/3pP3/1b1P4/2NB1N2/PPP2PPP/R1BQK2R w KQ - 0 1',j:['Bxh7+'],p:'Las negras han enrocado sin caballo en f6. Entrega el alfil para sacar al rey: después llegan el caballo a g5 y la dama a h5.'},
 {f:'r1bqk2r/ppp2ppp/2nb1n2/1B1p4/3Pp3/2P1P3/PP1N1PPP/RNBQ1RK1 b kq - 0 1',j:['Bxh2+'],p:'Ahora con negras. Busca la misma idea.'}]}]},
{g:'Primeros mates',c:'ma',l:[
{id:'pasillo',n:'El mate del pasillo',t:'La trampa de la última fila',s:[
 {f:'3r2k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1',j:['Rxd8#'],p:'El rey no tiene salida porque sus peones no se han movido. Remata.'},
 {f:'6k1/5ppp/8/8/8/8/r4PPP/1R4K1 w - - 0 1',j:['Rb8#'],p:'Otra vez. Para que no te pase a ti, avanza h3 o h6 cuando tengas un momento.'}]},
{id:'coz',n:'El mate de la coz',t:'El caballo ahoga al rey entre los suyos',s:[
 {f:'6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1',j:['Nf7#'],p:'El rey está rodeado por sus propias piezas. Solo un caballo puede llegar.'}]},
{id:'loco',n:'El mate del loco',t:'El más rápido que existe: dos jugadas',w:'En las primeras jugadas, si el rival mueve el peón de f y luego el de g. Para que no te pase, no toques el peón de f sin un buen motivo.',s:[
 {f:'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2',j:['Qh4#'],p:'Las blancas han movido los peones de f y g, y el camino hacia su rey está abierto. Juegas con negras.'},
 {f:'rnbqkbnr/ppppp2p/5p2/6p1/3PP3/8/PPP2PPP/RNBQKBNR w KQkq - 0 3',j:['Qh5#'],p:'Las blancas también pueden darlo si las negras abren esa diagonal. Encuéntralo.'}]},
{id:'pastor',n:'El mate del pastor',t:'Dama y alfil contra f7',w:'Es muy común entre principiantes. Para pararlo basta con defender f7 a tiempo o echar a la dama con g6 y desarrollar el caballo a f6 después.',s:[
 {f:'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',j:['Qxf7#'],p:'En f7 solo defiende el rey, y tú atacas con dos piezas. Remata.'},
 {f:'rnb1k1nr/pppp1ppp/8/2b1p3/4P2q/2N2N2/PPPP1PPP/R1BQKB1R b KQkq - 4 4',j:['Qxf2#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'beso',n:'El beso de la muerte',t:'La dama pegada al rey, con apoyo',w:'Es el mate que más se repite. Cuando tu dama pueda acercarse al rey, busca qué pieza la apoya: un caballo, un alfil, un peón o tu propio rey.',s:[
 {f:'5rk1/5ppp/8/6N1/8/3Q4/8/6K1 w - - 0 1',j:['Qxh7#'],p:'La dama junto al rey le quita casi todas las casillas. Solo necesita que otra pieza la defienda, y aquí lo hace el caballo.'},
 {f:'1k6/8/4q3/8/1n6/8/PPP5/1KR5 b - - 0 1',j:['Qxa2#'],p:'Ahora con negras. Busca la misma idea.'}]}]},
{g:'Mates con dama',c:'ma',l:[
{id:'greco',n:'El mate de Greco',t:'Alfil en la diagonal y dama por la columna h',w:'Cuando el rey está en h8, la columna h está abierta y tu alfil mira hacia g8. También funciona con una torre en lugar de la dama.',s:[
 {f:'5r1k/6p1/8/8/2B5/8/6PP/3Q2K1 w - - 0 1',j:['Qh5#'],p:'El alfil le quita g8 y su propio peón le tapa g7. Solo falta abrir fuego por la columna h.'},
 {f:'1k2q3/pp6/8/5b2/8/8/1P6/K1R5 b - - 0 1',j:['Qa4#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'lolli',n:'El mate de Lolli',t:'Un peón en f6 y la dama en g7',w:'Cuando el rival ha movido el peón de g y consigues colocar un peón o un alfil en f6. Lleva la dama a h6 y amenaza mate en g7.',s:[
 {f:'5rk1/5p1p/5PpQ/8/8/8/8/6K1 w - - 0 1',j:['Qg7#'],p:'Las negras jugaron g6 y dejaron huecos alrededor del rey. El peón de f6 los controla y apoya a la dama.'},
 {f:'1k6/8/8/8/8/qPp5/P1P5/1KR5 b - - 0 1',j:['Qb2#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'damiano',n:'El mate de Damiano',t:'Un peón en g6 y la dama en h7',w:'Cuando tienes un peón clavado en g6 y la columna h libre. A menudo las torres se sacrifican antes en h8 para que la dama llegue con jaque.',s:[
 {f:'5rk1/6p1/6P1/7Q/8/8/8/6K1 w - - 0 1',j:['Qh7#'],p:'Un peón tan avanzado vale como una pieza. El de g6 apoya a la dama: llévala junto al rey.'},
 {f:'1k6/8/8/8/q7/1p6/1P6/1KR5 b - - 0 1',j:['Qa2#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'maxlange',n:'El mate de Max Lange',t:'Alfil y dama en la última fila',w:'Cuando el rey ha salido a la segunda fila y tu alfil apunta a una casilla de la última. La dama entra ahí con jaque, protegida.',s:[
 {f:'8/6kp/4p1p1/4b3/8/B2q2PP/5Q1K/8 w - - 0 1',j:['Qf8#'],p:'El alfil protege la casilla de al lado del rey en la última fila. Mete ahí la dama.'},
 {f:'8/p1k5/2b4p/3q4/P6R/6PP/2Q4K/8 b - - 0 1',j:['Qh1#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'charreteras',n:'El mate de las charreteras',t:'El rey, entre sus dos torres',w:'Cuando el rey está en el borde con piezas propias a los dos lados. La dama enfrente cubre las tres casillas que le quedan, sin necesidad de apoyo.',s:[
 {f:'3rkr2/8/8/8/6Q1/8/6PP/6K1 w - - 0 1',j:['Qe6#'],p:'Las torres están a los lados del rey como las charreteras de un uniforme, y le quitan el sitio. Pon la dama delante, a dos casillas.'},
 {f:'1k6/pp6/8/1q6/8/8/8/2RKR3 b - - 0 1',j:['Qd3#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'golondrina',n:'El mate de la cola de golondrina',t:'Sus dos salidas están ocupadas',w:'Cuando el rey ha salido del borde y tiene piezas propias detrás en diagonal. Con la dama pegada y defendida, no hay salida.',s:[
 {f:'3r1r2/4k3/8/3P4/6Q1/8/6PP/6K1 w - - 0 1',j:['Qe6#'],p:'Al rey solo le quedarían las dos casillas de atrás, y ahí están sus torres. Pon la dama justo delante, apoyada por el peón.'},
 {f:'1k6/pp6/8/1q6/4p3/8/3K4/2R1R3 b - - 0 1',j:['Qd3#'],p:'Ahora con negras. Busca la misma idea.'}]}]},
{g:'Mates con torre',c:'ma',l:[
{id:'opera',n:'El mate de la Ópera',t:'Torre y alfil en la última fila',w:'Cuando el rey sigue en el centro y una columna abierta llega hasta él. Un alfil en g5 suele ser el apoyo perfecto para la torre.',s:[
 {f:'1n2kb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2KR4 w k - 0 17',j:['Rd8#'],p:'Así acabó Morphy su partida más famosa, en la Ópera de París. La torre remata y el alfil la defiende.'},
 {f:'2kr4/ppp2ppp/8/4p3/4P1b1/4Q3/P4PPP/1N2KB1R b K - 0 17',j:['Rd1#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'morphy',n:'El mate de Morphy',t:'La torre corta la columna g y el alfil remata',w:'Cuando desaparece el peón de g del enroque rival. Pon una torre en esa columna y busca que el alfil llegue a la diagonal que apunta a h8.',s:[
 {f:'5r1k/5p1p/8/8/7B/8/7P/6RK w - - 0 1',j:['Bf6#'],p:'El rey está en la esquina y tu torre no le deja salir por g8. Falta un jaque en la diagonal larga.'},
 {f:'kr6/p7/8/b7/8/8/P1P5/K1R5 b - - 0 1',j:['Bc3#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'arabe',n:'El mate árabe',t:'Torre y caballo en la esquina',w:'Cuando el rey está en la esquina y tienes una torre en la séptima fila. Lleva el caballo a f6, o a c6 en el otro lado.',s:[
 {f:'7k/R7/5N2/8/8/8/8/6K1 w - - 0 1',j:['Rh7#'],p:'Es uno de los más antiguos que se conocen. El caballo defiende la torre y le quita al rey la casilla que le quedaba.'},
 {f:'1k6/8/8/8/8/2n5/7r/K7 b - - 0 1',j:['Ra2#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'anastasia',n:'El mate de Anastasia',t:'Caballo en e7 y torre en la columna h',w:'Cuando tu caballo llega a e7 con jaque y el rey se va a h7 o h8. Muchas veces antes hace falta sacrificar la dama en h7 para abrir la columna.',s:[
 {f:'5r2/4Nppk/8/8/4R3/8/6PP/6K1 w - - 0 1',j:['Rh4#'],p:'El caballo de e7 vigila g8 y g6, y su propio peón le tapa g7. Lleva la torre al borde del tablero.'},
 {f:'1k6/pp6/8/3r4/8/8/KPPn4/2R5 b - - 0 1',j:['Ra5#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'esquina',n:'El mate de la esquina',t:'Torre en la columna g y salto de caballo',w:'Cuando el rey está en h8 con su peón en h7 y tú dominas la columna g. El caballo suele llegar a f7 desde g5, e5 o d6.',s:[
 {f:'7k/7p/8/6N1/8/8/7P/6RK w - - 0 1',j:['Nf7#'],p:'La torre vigila g8 y g7 en cuanto el caballo se aparte. Salta con jaque.'},
 {f:'kr6/p7/8/8/1n6/8/P7/K7 b - - 0 1',j:['Nc2#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'gancho',n:'El mate del gancho',t:'Torre, caballo y peón en cadena',w:'Cuando tu caballo está cerca del rey rival y un peón lo protege. La torre se pega al rey apoyada por el caballo.',s:[
 {f:'8/7R/6kp/7N/2r3P1/8/5n1K/8 w - - 0 1',j:['Rg7#'],p:'El peón protege al caballo y el caballo protege a la torre, como los eslabones de una cadena. Da el último jaque.'},
 {f:'7k/1Q4p1/5nP1/5PK1/4r3/8/8/8 b - - 0 1',j:['Rg4#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'caja',n:'El mate de la caja',t:'La torre junto al rey y la dama detrás',w:'Cuando tu dama puede apoyar a la torre en una casilla pegada al rey. Entre las dos cubren un cuadrado entero y no queda salida.',s:[
 {f:'8/p3R3/k2r4/1p5P/5Pq1/3n2P1/5QK1/8 w - - 0 1',j:['Rxa7#','Qxa7#'],p:'La dama protege a la torre y las dos juntas encierran al rey como en una caja. Acerca la torre.'},
 {f:'7r/1p1k3P/p3pP2/4p1N1/P2n2Q1/3R4/1qr4P/6RK b - - 0 1',j:['Rxh2#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'vukovic',n:'El mate de Vuković',t:'Torre y caballo contra un rey en el borde',w:'Cuando el rey está en el borde, tu torre llega justo a su lado y otra pieza la defiende. El caballo cubre las casillas que la torre no alcanza.',s:[
 {f:'8/1P6/5KR1/5N1k/8/8/8/8 w - - 0 1',j:['Rg5#'],p:'Tu rey defiende a la torre y el caballo vigila las salidas. Pon la torre pegada al rey negro.'},
 {f:'6K1/4r3/5kn1/8/8/8/8/8 b - - 0 1',j:['Rg7#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'cerdo',n:'Las torres en séptima',t:'Dos torres juntas que cierran todo',w:'Cuando logras meter las dos torres en la séptima fila. Una defiende a la otra, y el rey encerrado en el borde no tiene adónde ir.',s:[
 {f:'4rk2/1R4Rp/8/1K1p2p1/1P6/8/6r1/8 w - - 0 1',j:['Rbf7#'],p:'Una torre ya corta la séptima fila. Da mate con la otra, que quedará defendida.'},
 {f:'7k/pp6/4R2p/8/8/5P2/PPr3rP/4RK2 b - - 0 1',j:['Rcf2#'],p:'Ahora con negras. Busca la misma idea.'}]}]},
{g:'Mates con alfil y caballo',c:'ma',l:[
{id:'boden',n:'El mate de Boden',t:'Dos alfiles que se cruzan',w:'Contra el enroque largo, si tienes los dos alfiles activos y ya no hay peón en b7. A veces se abre el camino entregando la dama en c6.',s:[
 {f:'2kr4/3p4/8/8/5B2/3B4/6PP/6K1 w - - 0 1',j:['Ba6#'],p:'El rey ha enrocado largo y sus propias piezas le estorban. Un alfil ya corta una diagonal: usa el otro.'},
 {f:'1k6/pp6/4b3/2b5/8/8/4P3/4RK2 b - - 0 1',j:['Bh3#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'balestra',n:'El mate de la ballesta',t:'El alfil da jaque y la dama cierra el paso',w:'Se parece al mate de Boden, pero con la dama en lugar de uno de los alfiles. Mira si la dama corta una diagonal y además las casillas de delante del rey.',s:[
 {f:'4k3/8/Pn1Q2p1/8/5P2/3B2P1/1r3q2/7K w - - 0 1',j:['Bxg6#'],p:'Tu dama le quita al rey todas las salidas. Solo falta el jaque del alfil.'},
 {f:'1n2k1n1/p4pp1/8/5q2/3b2b1/5B2/PP2P2P/RNB1QK1R b - - 0 1',j:['Bh3#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'blackburne',n:'El mate de Blackburne',t:'Dos alfiles y un caballo',w:'Cuando tus dos alfiles apuntan al enroque y un caballo llega a g5. Muchas veces la dama se sacrifica antes para apartar al último defensor.',s:[
 {f:'5rk1/7p/8/6N1/8/3B4/1B4PP/6K1 w - - 0 1',j:['Bxh7#'],p:'Un alfil domina la diagonal larga y el caballo apoya en h7. Remata con el otro alfil.'},
 {f:'1k6/pp4b1/4b3/8/1n6/8/P7/1KR5 b - - 0 1',j:['Bxa2#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'asfixia',n:'El mate de la asfixia',t:'Caballo en e7 y alfil en la diagonal larga',w:'Cuando falta el peón de g y tienes un alfil en la diagonal larga. Es primo del mate de la coz: el rey se ahoga entre sus propias piezas.',s:[
 {f:'5rk1/5p1p/8/3N4/8/8/1B4PP/6K1 w - - 0 1',j:['Ne7#'],p:'El alfil controla g7 y h8, y las piezas negras tapan el resto. Lleva el caballo a dar jaque.'},
 {f:'1k6/pp4b1/8/8/4n3/8/P1P5/1KR5 b - - 0 1',j:['Nd2#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'legal2',n:'El mate de Légal',t:'Tres piezas menores contra el rey',w:'En la apertura, si el rival clava tu caballo de f3 contra la dama y tiene el rey en el centro. A veces ese caballo puede moverse igualmente.',s:[
 {f:'r2q1bnr/ppp1kBpp/2np4/4N3/4P3/2N5/PPPP1PPP/R1BbK2R w KQ - 2 8',j:['Nd5#'],p:'Las blancas han entregado la dama y el rey negro ha acabado en medio del tablero. Un caballo termina el trabajo.'},
 {f:'r1bBk2r/pppp1ppp/2n5/4p3/4n3/2NP4/PPP1KbPP/R2Q1BNR b kq - 2 8',j:['Nd4#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'reti',n:'El mate de Réti',t:'El alfil remata y la torre lo defiende',w:'Cuando el rey sale al centro muy pronto y sus piezas siguen sin moverse. Un jaque doble suele ser lo que prepara el remate.',s:[
 {f:'rnb2b1r/ppk2ppp/2p5/4q1B1/4n3/8/PPP2PPP/2KR1BNR w - - 2 11',j:['Bd8#'],p:'Réti ganó así a Tartakower en 11 jugadas. El rey tiene todas sus piezas alrededor, y ninguna le ayuda.'},
 {f:'2kr1bnr/ppp2ppp/8/4N3/4Q1b1/2P5/PPK2PPP/RNB2B1R b - - 2 11',j:['Bd1#'],p:'Ahora con negras. Busca la misma idea.'}]}]},
{g:'Mate con pocas piezas',c:'ma',l:[
{id:'escalera',c:'ap',n:'Mate con dos torres',t:'La escalera',s:[
 {f:'8/8/8/4k3/7R/6R1/8/K7 w - - 0 1',j:['Rg5+'],p:'Una torre vigila una fila y la otra da jaque en la siguiente. La de h4 ya corta el paso: da jaque con la otra.'},
 {f:'8/6R1/7R/3k4/8/8/8/K7 w - - 0 1',p:'Fila a fila, el rey se queda sin sitio. Si se acerca a una torre, llévatela al otro lado del tablero.'},
 {f:'3k4/7R/6R1/8/8/8/8/K7 w - - 0 1',j:['Rg8#'],p:'Última fila: remata.'}]},
{id:'damasola',n:'Mate con la dama',t:'Rey y dama contra rey',w:'Es el final que más vas a ganar. Encierra al rey poniendo la dama a salto de caballo, llévalo al borde, acerca tu rey y remata. Cuidado con ahogarlo.',s:[
 {f:'8/8/8/4k3/2Q5/8/8/K7 b - - 0 1',m:['c4','e5'],p:'La dama está a salto de caballo del rey. Así le va quitando terreno sin dejarse capturar.'},
 {f:'3k4/8/3K4/8/8/8/8/5Q2 w - - 0 1',j:['Qf8#'],p:'El rey ya está en el borde y el tuyo le corta el paso. Remata.'}]},
{id:'torresola',n:'Mate con una torre',t:'Rey y torre contra rey',w:'Corta al rey con la torre, acerca tu rey y, cuando los dos estén enfrentados, da jaque. Repite fila a fila hasta el borde.',s:[
 {f:'8/8/8/4k3/7R/4K3/8/8 w - - 0 1',j:['Rh5+'],p:'Los reyes están enfrentados con una casilla en medio. Es el momento de dar jaque: tendrá que retroceder.'},
 {f:'4k3/8/4K3/8/8/8/8/7R w - - 0 1',j:['Rh8#'],p:'La misma idea en el borde ya es mate.'}]},
{id:'alfiles',n:'Mate con dos alfiles',t:'Llévalo a la esquina entre los tres',w:'Es un final que siempre se gana: rey y dos alfiles contra rey. Coloca los alfiles en diagonales vecinas, acerca el rey y empuja hacia una esquina.',s:[
 {f:'7k/8/6K1/8/2B5/8/8/2B5 w - - 0 1',j:['Bb2#'],p:'Los dos alfiles juntos forman una red que el rey no puede cruzar. Con tu rey cerca, da el último jaque.'},
 {f:'5b2/8/8/5b2/8/1k6/8/K7 b - - 0 1',j:['Bg7#'],p:'Ahora con negras. Busca la misma idea.'}]},
{id:'alfilcaballo',n:'Mate de alfil y caballo',t:'El más difícil de los mates básicos',w:'Contra una buena defensa solo funciona en una esquina del color de tu alfil. Las tres piezas empujan juntas al rey por el borde hasta llegar a ella.',s:[
 {f:'7k/8/6KN/6B1/8/8/8/8 w - - 0 1',j:['Bf6#'],p:'La esquina h8 es del color de tu alfil, así que aquí sí hay mate. Da el último jaque.'}]}]},
{g:'Finales de peones',c:'ap',l:[
{id:'coronar',n:'Coronar un peón',t:'El rey ayuda',s:[
 {f:'8/8/4k3/8/3KP3/8/8/8 w - - 0 1',p:'En los finales el rey es una pieza más. Llévalo delante del peón, no detrás.'},
 {f:'8/4k3/8/3K4/4P3/8/8/8 w - - 0 1',j:['Ke5'],p:'Ponte enfrente del otro rey con una casilla en medio. Se llama oposición, y le obliga a apartarse.'},
 {f:'4k3/8/3KP3/8/8/8/8/8 w - - 0 1',j:['e7'],p:'Avanza el peón sin dar jaque: el rey negro tendrá que apartarse y dejarle paso.'}]},
{id:'cuadrado',n:'La regla del cuadrado',t:'¿Llega el rey a por el peón?',w:'Cuando un peón pasado corre solo. Dibuja un cuadrado desde el peón hasta su última fila: si el rey rival entra en él, lo alcanza.',s:[
 {f:'8/8/8/8/P6k/8/8/K7 w - - 0 1',m:['a8','b8','c8','d8','e8','e7','e6','e5','e4','d4','c4','b4','a4','a5','a6','a7'],p:'El cuadrado va del peón a la última fila y es tan ancho como alto. El rey negro está fuera: no llega.'},
 {f:'8/8/8/8/P6k/8/8/K7 w - - 0 1',j:['a5'],p:'Corre con el peón. No necesitas a tu rey.'},
 {f:'8/8/8/P3k3/8/8/8/7K b - - 0 1',j:['Kd6','Kd5'],p:'Juegas con negras. Entra en el cuadrado antes de que sea tarde.'}]},
{id:'casillasclave',n:'Las casillas clave',t:'Adónde tiene que llegar tu rey',w:'En los finales de rey y peón contra rey. Lleva primero tu rey a una casilla clave y avanza el peón después, nunca al revés.',s:[
 {f:'4k3/8/8/8/4P3/4K3/8/8 w - - 0 1',m:['d6','e6','f6'],p:'Estas son las casillas clave de un peón en e4. Si tu rey pisa cualquiera de ellas, el peón acabará coronando.'},
 {f:'8/8/5k2/8/2P5/4K3/8/8 w - - 0 1',j:['Kd4'],p:'Las casillas clave de este peón son b6, c6 y d6. Acércate a ellas con el rey.'}]},
{id:'oposicion',n:'La oposición',t:'Enfrenta a los reyes',w:'Cuando los dos reyes se miran con una casilla en medio, manda el que no tiene que mover. Sirve para ganar y también para salvar tablas.',s:[
 {f:'8/8/4k3/8/4K3/8/4P3/8 b - - 0 1',m:['e4','e6'],p:'Los reyes están enfrentados y les toca a las negras: las blancas tienen la oposición y el rey negro debe apartarse.'},
 {f:'5k2/8/4KP2/8/8/8/8/8 b - - 0 1',j:['Ke8'],p:'Juegas con negras. Elige bien: ponte enfrente del rey blanco y serán tablas.'}]},
{id:'damapeon',n:'Dama contra peón en séptima',t:'Frénalo con jaques y acerca tu rey',w:'Cuando el rival está a un paso de coronar y tú tienes una dama. Da jaques hasta que su rey se ponga delante del peón, y aprovecha ese momento para acercar el tuyo.',s:[
 {f:'Q7/K7/8/8/8/8/4pk2/8 w - - 0 1',j:['Qf8+'],p:'El peón negro amenaza con coronar. Frénalo con un jaque.'},
 {f:'8/2Q5/8/8/3K4/8/4p3/3k4 w - - 0 1',j:['Kd3'],p:'Acerca tu rey. Si las negras piden una dama, tendrás mate.'}]}]},
{g:'Finales de torres',c:'ap',l:[
{id:'torrepeon',n:'Torre y peón contra torre',t:'El puente de Lucena',w:'Cuando tu peón está en séptima, tu rey delante y el rey rival cortado por tu torre. Lleva la torre a la cuarta fila: servirá de escudo contra los jaques.',s:[
 {f:'1K6/1P2k3/8/8/8/8/r7/3R4 w - - 0 1',m:['d4'],p:'El rey blanco quiere salir, pero la torre negra le daría jaques sin parar. Hace falta un escudo.'},
 {f:'1K6/1P2k3/8/8/8/8/r7/3R4 w - - 0 1',j:['Rd4'],p:'Sube la torre a la cuarta fila. Más tarde se pondrá delante de tu rey y tapará los jaques.'},
 {f:'8/1P2k3/8/1K6/3R4/8/8/1r6 w - - 0 1',j:['Rb4'],p:'Ahora sí: tapa el jaque con la torre y el peón coronará.'}]},
{id:'philidor',n:'Defender un final de torres',t:'La defensa de Philidor',w:'Cuando tienes un peón menos. Mantén la torre en tu tercera fila para que el rey rival no avance y, cuando mueva el peón, bájala y da jaques por detrás.',s:[
 {f:'4k3/7R/r7/3KP3/8/8/8/8 w - - 0 1',a:['a6h6'],p:'La torre negra vigila toda la fila. El rey blanco no puede pasar.'},
 {f:'4k3/7R/r3P3/3K4/8/8/8/8 b - - 0 1',j:['Ra1','Ra2','Ra3'],p:'Juegas con negras. El peón ha avanzado y el rey blanco ya no puede esconderse. Baja la torre para darle jaques por detrás.'}]},
{id:'detras',n:'La torre, detrás del peón',t:'Detrás de los tuyos y de los suyos',w:'Siempre que haya un peón pasado en un final de torres. Detrás del tuyo, lo empujas y ganas espacio. Detrás del suyo, lo frenas.',s:[
 {f:'6k1/5pp1/P6p/8/8/8/5PPP/R5K1 w - - 0 1',a:['a1a6'],p:'La torre apoya al peón desde atrás: cuanto más avanza, más casillas controla la torre.'},
 {f:'r5k1/5pp1/P6p/8/8/8/5PPP/3R2K1 w - - 0 1',j:['Ra1'],p:'Tu peón está a dos pasos de coronar. Pon la torre detrás.'}]}]}];
