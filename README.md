<div align="center">

# ♜ CastlingLab

### Aprende ajedrez con tus propias partidas.

Conecta tu usuario de chess.com o de Lichess. Tu entrenador revisa cada jugada con Stockfish<br>y te explica qué salió bien, qué se torció y qué practicar.

![Stockfish 19: en el navegador](https://img.shields.io/badge/Stockfish_19-en_el_navegador-6f9b58?style=flat-square&labelColor=1a1b19) ![Idiomas: 6](https://img.shields.io/badge/Idiomas-6-6f9b58?style=flat-square&labelColor=1a1b19) ![Aperturas: 146](https://img.shields.io/badge/Aperturas-146-6f9b58?style=flat-square&labelColor=1a1b19) ![Precio: gratis](https://img.shields.io/badge/Precio-gratis-6f9b58?style=flat-square&labelColor=1a1b19)

**Español** · [English](https://github.com/adam2007br/CastlingLab/blob/main/README.en.md)

### [Abrir CastlingLab →](https://castlinglab.com)

<img src="docs/demo.es.gif" alt="CastlingLab" width="860">

[Funciones](#funciones) · [Cómo funciona](#cómo-funciona) · [El análisis](#cómo-funciona-el-análisis) · [Precisión](#precisión) · [Dónde está montado](#dónde-está-montado) · [Autor](#autor)

</div>

## Funciones

### Revisa tus partidas y entiende por qué

Cada jugada recibe una nota, de brillante a error grave, con la razón en palabras normales. La revisión reúne también tus mejores jugadas y tus peores errores.

<img src="docs/revision.es.webp" alt="Revisión de una partida, con la nota y la explicación de una jugada" width="100%">

### Míralo en la pizarra

Si no ves la idea, tu entrenador la dibuja: qué pieza mirar, qué amenaza y qué habría pasado con otra jugada.

<img src="docs/pizarra.es.webp" alt="La lechuza Dora explica una jugada en la pizarra" width="100%">

### Descubre en qué se te va el reloj

Cuántas partidas pierdes por tiempo, en cuántas ibas ganando, hacia qué jugada empiezan los apuros y cómo arreglarlo.

<img src="docs/tiempo.es.webp" alt="Análisis del tiempo, con consejos para no perder por reloj" width="100%">

### Aprende y practica

<table>
<tr>
<td width="50%"><img src="docs/aperturas.es.webp" alt="Apertura Italiana explicada jugada a jugada" width="100%"></td>
<td width="50%"><img src="docs/practicar.es.webp" alt="Los ocho rivales y los juegos de práctica" width="100%"></td>
</tr>
<tr>
<td><b>146 aperturas y 3865 variantes</b><br>Con evaluación, líneas recomendadas y una prueba sin ayuda para ver si te la sabes.</td>
<td><b>Ocho rivales y muchos juegos</b><br>Desde quien se deja piezas hasta Stockfish, además de problemas, finales y contrarreloj.</td>
</tr>
</table>

Y además:

- Un curso desde cero con 77 lecciones: piezas, reglas, tácticas y patrones de mate. Primero la idea y luego más de 800 ejercicios para comprobar si la has aprendido.
- 40 partidas célebres, explicadas o para adivinar la jugada.
- En cualquier punto de una partida revisada, mueve otra pieza y te dice si es buena, por qué y cómo seguiría.
- Análisis de cualquier partida que añadas tú: moviendo las piezas, pegando un PGN o escribiendo las jugadas en la notación que uses.
- Comparte una partida revisada o el problema del día con un enlace y una imagen. Quien lo abre no necesita cuenta, y la partida va dentro del enlace, sin guardarse en el servidor.
- Repaso de tus propios fallos y preparación contra un rival concreto.
- Tu estilo de juego y las aperturas que mejor le van.
- Reloj de ajedrez, calculadora de Elo y tablero de análisis.
- Flechas y casillas marcadas con el clic derecho, en todos los tableros.
- Notación en 18 idiomas, además de la larga, la de coordenadas, la numérica y las descriptivas.

### Ponlo a tu gusto

Diez temas completos, cada uno con su tablero, sus piezas, sus personajes y su pizarra. También puedes mezclar los tuyos.

<img src="docs/temas.es.webp" alt="Los temas de tablero y piezas" width="100%">

Los doce personajes están pintados y animados: saludan, celebran, se enfadan y señalan la pieza de la que hablan. Cada tema los rehace en su material, de la madera tallada al hielo o el neón.

<img src="docs/personajes.webp" alt="Los doce personajes en seis de los diez temas" width="100%">

<details>
<summary><b>Ver las diez pizarras</b></summary>
<br>

![La pizarra en los diez temas](docs/pizarras.webp)

</details>

### En el móvil y en seis idiomas

<img src="docs/movil.es.webp" alt="La web en el móvil: inicio, revisión, partidas y práctica" width="100%">

Español, inglés, francés, alemán, chino simplificado y árabe. En árabe la página va de derecha a izquierda y el tablero no se invierte.

<details>
<summary><b>Ver la portada en los seis idiomas</b></summary>
<br>

![La portada en los seis idiomas](docs/idiomas.webp)

</details>

## Cómo funciona

```mermaid
flowchart LR
    A["chess.com / Lichess"] -->|partidas públicas| B["Navegador"]
    B <--> C["Stockfish 19<br/>WebAssembly"]
    B <-->|cuenta, progreso y revisiones| D["Cloudflare Workers"]
    D <--> E[("D1<br/>SQLite")]
```

1. **Pones tu usuario.** El navegador pide tus partidas a la API pública de chess.com o de Lichess. No hace falta tu contraseña de allí. También puedes importar un archivo PGN.
2. **Eliges una partida.** Stockfish la analiza en tu propio dispositivo, sin enviarla a ningún servidor de análisis.
3. **Lees la revisión.** Cada jugada sale con su nota, la explicación y la mejor alternativa.
4. **Practicas lo que fallaste.** Tus errores se convierten en ejercicios que vuelven con el tiempo.
5. **Se guarda.** Con una cuenta, tu progreso y tus revisiones te siguen a cualquier dispositivo.

## Cómo funciona el análisis

```mermaid
flowchart TD
    A["Partida"] --> B["Libro de aperturas"]
    B --> C["Stockfish mira todas las posiciones"]
    C --> D["Más profundidad donde hubo un fallo"]
    D --> E["Más profundidad en los sacrificios"]
    E --> F["Dos modelos ponen la nota"]
    F --> G["Explicación en palabras"]
    F --> H["Precisión de la partida"]
```

### 1. Reconocer la teoría

Las primeras jugadas se comparan con un libro de unas 56.000 posiciones. Mientras sigas en él, la jugada se marca como **Teoría** y no cuenta como fallo.

### 2. Evaluar cada posición

Stockfish busca las **dos mejores jugadas** de cada posición, no solo la primera. Así se sabe si tu jugada era la única buena o una entre varias.

| Ajuste | Profundidad |
|---|:---:|
| Rápido | 12 |
| Normal | 14 |
| Profundo | 16 |

El trabajo se reparte entre varios motores a la vez: hasta cuatro en un ordenador y dos en un móvil. Cada posición tiene también un tiempo máximo, así que en equipos lentos puede no llegar a esa profundidad.

### 3. Mirar dos veces lo importante

- Si una jugada parece un fallo claro, esa posición se repite con **3 niveles más** de profundidad.
- Si parece un sacrificio, se repite con **4 más**. Muchos sacrificios parecen malos hasta que el motor mira lo bastante lejos.

### 4. Pasar la ventaja a opciones de ganar

Perder un peón con la partida igualada duele; perderlo con una dama de más, casi nada. Por eso la ventaja del motor, en centipeones, se convierte en un porcentaje:

```math
\text{opciones} = \frac{100}{1 + e^{-0{,}00368208 \cdot \text{centipeones}}}
```

Lo que cuenta es cuánto baja ese porcentaje con tu jugada. Para juzgarla también se tiene en cuenta el Elo: la misma ventaja vale más cuanto mejor juegas.

### 5. Poner la nota

| Nota | Qué significa |
|---|---|
| **Brillante** `!!` | Entregas material a propósito y funciona |
| **Genial** `!` | Encontraste una jugada clave, a menudo la única buena |
| **Mejor** | La que elegiría el motor, o igual de buena |
| **Excelente** | Casi tan buena como la mejor |
| **Buena** | Correcta, aunque había algo mejor |
| **Teoría** | Jugada conocida de apertura |
| **Imprecisión** `?!` | Pierdes un poco de ventaja |
| **Error** `?` | Empeoras de forma clara |
| **Omisión** | El rival falló y no lo aprovechaste |
| **Error grave** `??` | Cambia el rumbo de la partida |

La decisión la toman dos modelos pequeños de árboles de decisión, incluidos en la web:

- **El de brillantes** solo mira los posibles sacrificios. Comprueba qué pieza ofreces, qué recuperas, si ya estaba perdida y qué pasa si el rival se la come. Se entrenó con 32.204 posibles sacrificios.
- **El de las demás notas** usa más de 40 datos por jugada: cuánto baja la evaluación, qué veía el motor a poca profundidad, si era una recaptura, si había jaque, el Elo de los dos y más. Elige la nota que menos se equivocaría de media.

Con partidas de Lichess, el Elo se pasa antes a la escala de chess.com de forma aproximada, porque los números no son comparables.

### 6. Calcular la precisión

Cada jugada recibe una puntuación según las opciones de ganar que perdió:

```math
\text{precisión} = 103{,}1668 \cdot e^{-0{,}04354 \cdot \text{pérdida}} - 3{,}1669
```

La de la partida mezcla un 60 % de media normal y un 40 % de media armónica, que castiga más los fallos gordos. Si chess.com o Lichess ya dan una precisión oficial para esa partida, se enseña esa.

### 7. Explicarlo

El texto no lo escribe una IA. El código comprueba qué hace la jugada en el tablero: si gana material, deja algo sin defender, ataca dos piezas a la vez, salva una pieza, enroca o permite un mate. Con eso construye la frase y dibuja la pizarra, así que no se inventa nada que no esté en la posición.

## Precisión

Comparado con la revisión de chess.com en 80 partidas que no se usaron para ajustar el análisis (6133 jugadas de jugadores titulados, diciembre de 2026):

| Misma nota exacta | Misma nota o la de al lado | Brillantes de chess.com encontradas | Brillantes nuestras que confirma chess.com |
|:---:|:---:|:---:|:---:|
| **69 %** | **93 %** | **79 de 90** | **85 %** |

En una muestra más pequeña de 16 partidas de jugadores de unos 800 de Elo, coincide la nota exacta en el 63 % y la misma o la de al lado en el 93 % (1278 jugadas).

Mide cuánto coinciden, no quién tiene razón. chess.com no publica todos los detalles de sus reglas, así que siempre habrá diferencias.

<details>
<summary><b>De dónde salen los datos</b></summary>
<br>

Las partidas etiquetadas vienen de [open-brilly-finder](https://github.com/Dash1971/open-brilly-finder) (AGPL-3.0) y [ChessProfessor](https://github.com/carlopognant-spec/ChessProfessor), y no se incluyen en este repositorio. Se usaron 96 partidas para ajustar las reglas, unas 400 más para entrenar y 80 reservadas para medir.

</details>

## Cómo te ayuda a mejorar

- **Tu estilo.** Compara tus últimas partidas (hasta 80) con lo que hicieron tus rivales en ellas: cuánto pisas su campo, cuándo enrocas, quién empieza los cambios. De ahí sale uno de nueve estilos, de Muro a Atacante directo.
- **Aperturas recomendadas.** Combina ese estilo, tu Elo, cuánta teoría pide cada una y tus resultados con ella.
- **Repaso de fallos.** Cada error vuelve a los 1, 3, 7, 16 y 35 días. Se agrupan por causa: permitir un mate, no ver un jaque, dejar algo sin defensa y otras.
- **Tu tiempo.** Usa las marcas de reloj de la partida para ver dónde lo gastas y si pensar más te sirvió de algo.
- **Enciclopedia de aperturas.** Cada una de las 3865 variantes tiene su evaluación. En 55 aperturas, las líneas recomendadas están elegidas a mano.

## Dónde está montado

| Parte | Dónde |
|---|---|
| Código | GitHub. Cada cambio en `main` se publica solo |
| Web y servidor | Cloudflare Workers |
| Base de datos | Cloudflare D1 |
| Dominio, HTTPS y protección | Cloudflare |
| Correo | Cloudflare para recibir y Resend para enviar |
| Inicio de sesión | Correo y contraseña, Google o Lichess |
| Análisis | Stockfish, en el dispositivo de cada persona |
| Partidas | API pública de chess.com y de Lichess |
| Donaciones | Ko-fi |

## Privacidad

Las contraseñas y los correos se guardan protegidos y no se pueden leer. No hay publicidad ni cookies de seguimiento. Los detalles están en el [aviso de privacidad](https://castlinglab.com/legal.html).

## Tecnologías

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-663399?style=flat-square&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-5FA04E?style=flat-square&logo=nodedotjs&logoColor=white)
![WebAssembly](https://img.shields.io/badge/WebAssembly-654FF0?style=flat-square&logo=webassembly&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-F38020?style=flat-square&logo=cloudflareworkers&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=flat-square&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white)

## Créditos

- [Stockfish](https://stockfishchess.org) y Stockfish.js (GPL-3.0)
- [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause)
- Ejercicios de las lecciones: [base de problemas de Lichess](https://database.lichess.org/#puzzles) (CC0)
- Nombres de aperturas: [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0) y [eco.json](https://github.com/JeffML/eco.json) (MIT)
- Libro de aperturas: eco.json (MIT) y los libros gm2001 (Oliver Deville) y Rodent (Pawel Koziol)
- Sonido de las piezas: [Kenney](https://kenney.nl) (CC0)
- Piezas del tema Torneo: Colin M. L. Burnett (GPLv2 o posterior)

La lista completa está en el aviso legal de la web.

---

## Autor

[@adam2007br](https://github.com/adam2007br)

<sub>Hecho con ayuda de inteligencia artificial. CastlingLab no está afiliada a Chess.com ni a Lichess.</sub>
