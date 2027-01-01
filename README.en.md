<div align="center">

# ♜ CastlingLab

### Learn chess from your own games.

Connect your chess.com or Lichess username. Your coach reviews every move with Stockfish<br>and explains what went well, where it went wrong and what to practice.

![Stockfish 19: in the browser](https://img.shields.io/badge/Stockfish_19-in_the_browser-6f9b58?style=flat-square&labelColor=1a1b19) ![Languages: 6](https://img.shields.io/badge/Languages-6-6f9b58?style=flat-square&labelColor=1a1b19) ![Openings: 146](https://img.shields.io/badge/Openings-146-6f9b58?style=flat-square&labelColor=1a1b19) ![Price: free](https://img.shields.io/badge/Price-free-6f9b58?style=flat-square&labelColor=1a1b19)

[Español](https://github.com/adam2007br/CastlingLab/blob/main/README.md) · **English**

### [Open CastlingLab →](https://castlinglab.com/en/)

<img src="docs/demo.en.gif" alt="CastlingLab" width="860">

[Features](#features) · [How it works](#how-it-works) · [The analysis](#how-the-analysis-works) · [Accuracy](#accuracy) · [Where it runs](#where-it-runs) · [Author](#author)

</div>

## Features

### Review your games and understand why

Every move gets a rating, from brilliant to blunder, with the reason in plain words. The review also collects your best moves and your worst mistakes.

<img src="docs/revision.en.webp" alt="A game review, with the rating and explanation of a move" width="100%">

### See it on the blackboard

If you can't see the idea, your coach draws it: which piece to look at, what it threatens and what another move would have allowed.

<img src="docs/pizarra.en.webp" alt="Dora the owl explains a move on the blackboard" width="100%">

### Find out where your clock goes

How many games you lose on time, how many of those you were winning, when time trouble starts and how to fix it.

<img src="docs/tiempo.en.webp" alt="Time analysis, with advice on not losing on the clock" width="100%">

### Learn and practice

<table>
<tr>
<td width="50%"><img src="docs/aperturas.en.webp" alt="The Italian Game explained move by move" width="100%"></td>
<td width="50%"><img src="docs/practicar.en.webp" alt="The eight opponents and the practice games" width="100%"></td>
</tr>
<tr>
<td><b>146 openings and 3,865 variations</b><br>With evaluations, recommended lines and an unaided test to see if you know it.</td>
<td><b>Eight opponents and plenty of drills</b><br>From one who hangs pieces to Stockfish, plus puzzles, endgames and timed challenges.</td>
</tr>
</table>

Also included:

- A course from scratch with 77 lessons: pieces, rules, tactics and checkmate patterns. First the idea, then more than 800 exercises to check you have learned it.
- 40 famous games, explained or as a guess-the-move challenge.
- At any point of a reviewed game, move a different piece and it tells you whether it was good, why, and how play would go on.
- Analysis of any game you add yourself: by moving the pieces, pasting a PGN or typing the moves in whatever notation you use.
- Drills built from your own mistakes, and preparation for a specific opponent.
- Your playing style and the openings that suit it.
- Chess clock, rating calculator and analysis board.
- Arrows and highlighted squares with the right mouse button, on every board.
- Notation in 18 languages, plus long, coordinate, numeric and descriptive.

### Make it yours

Ten complete themes, each with its own board, pieces, characters and blackboard. You can also mix your own.

<img src="docs/temas.en.webp" alt="The board and piece themes" width="100%">

The twelve characters are painted and animated: they wave, celebrate, get cross and point at the piece they're talking about. Each theme remakes them in its own material, from carved wood to ice or neon.

<img src="docs/personajes.webp" alt="The twelve characters in six of the ten themes" width="100%">

<details>
<summary><b>See all ten blackboards</b></summary>
<br>

![The blackboard in all ten themes](docs/pizarras.webp)

</details>

### On your phone, in six languages

<img src="docs/movil.en.webp" alt="The site on a phone: home, review, games and practice" width="100%">

Spanish, English, French, German, Simplified Chinese and Arabic. In Arabic the page runs right to left while the board stays the right way around.

<details>
<summary><b>See the home page in all six languages</b></summary>
<br>

![The home page in all six languages](docs/idiomas.webp)

</details>

## How it works

```mermaid
flowchart LR
    A["chess.com / Lichess"] -->|public games| B["Browser"]
    B <--> C["Stockfish 19<br/>WebAssembly"]
    B <-->|account, progress and reviews| D["Cloudflare Workers"]
    D <--> E[("D1<br/>SQLite")]
```

1. **Enter your username.** The browser asks the public chess.com or Lichess API for your games. Your password there is never needed. You can also import a PGN file.
2. **Pick a game.** Stockfish analyzes it on your own device, without sending it to an analysis server.
3. **Read the review.** Every move comes with its rating, the explanation and the best alternative.
4. **Practice what you missed.** Your mistakes become exercises that come back over time.
5. **It is saved.** With an account, your progress and reviews follow you to any device.

## How the analysis works

```mermaid
flowchart TD
    A["Game"] --> B["Opening book"]
    B --> C["Stockfish looks at every position"]
    C --> D["Deeper search where there was a mistake"]
    D --> E["Deeper search on sacrifices"]
    E --> F["Two models give the rating"]
    F --> G["Explanation in words"]
    F --> H["Game accuracy"]
```

### 1. Recognize theory

The first moves are compared with a book of about 56,000 positions. While you stay in it, a move is marked **Book** and never counts as a mistake.

### 2. Evaluate every position

Stockfish finds the **two best moves** in each position, not just the first. That shows whether yours was the only good move or one of several.

| Setting | Depth |
|---|:---:|
| Fast | 12 |
| Normal | 14 |
| Deep | 16 |

The work is split across several engines at once: up to four on a computer and two on a phone. Each position also has a time limit, so slow devices may not reach that depth.

### 3. Look twice at what matters

- If a move looks like a clear mistake, that position is searched again **3 levels deeper**.
- If it looks like a sacrifice, **4 levels deeper**. Many sacrifices look bad until the engine sees far enough.

### 4. Turn the advantage into winning chances

Losing a pawn in an equal game hurts; losing it when you are a queen up barely matters. So the engine's advantage, in centipawns, becomes a percentage:

```math
\text{chances} = \frac{100}{1 + e^{-0.00368208 \cdot \text{centipawns}}}
```

What counts is how far that percentage drops with your move. Rating strength is considered too: the same advantage is worth more the better you play.

### 5. Give the rating

| Rating | What it means |
|---|---|
| **Brilliant** `!!` | You give up material on purpose and it works |
| **Great** `!` | You found a key move, often the only good one |
| **Best** | The engine's choice, or just as good |
| **Excellent** | Almost as good as the best |
| **Good** | Fine, though there was something better |
| **Book** | A known opening move |
| **Inaccuracy** `?!` | You lose a little of your advantage |
| **Mistake** `?` | Your position clearly gets worse |
| **Miss** | Your opponent slipped and you didn't punish it |
| **Blunder** `??` | It changes the course of the game |

Two small decision-tree models, shipped with the site, make the call:

- **The brilliant model** only looks at possible sacrifices. It checks which piece you offer, what you get back, whether it was already lost and what happens if it is taken. It was trained on 32,204 possible sacrifices.
- **The model for everything else** uses more than 40 facts per move: how far the evaluation drops, what the engine saw at low depth, whether it was a recapture or a check, both players' ratings and more. It picks the rating that would be least wrong on average.

For Lichess games, player ratings are first converted roughly to the chess.com scale, because the numbers are not comparable.

### 6. Work out the accuracy

Each move gets a score from the winning chances it lost:

```math
\text{accuracy} = 103.1668 \cdot e^{-0.04354 \cdot \text{loss}} - 3.1669
```

The game's accuracy blends 60% arithmetic mean and 40% harmonic mean, which punishes big mistakes more. If chess.com or Lichess already gives an official accuracy for that game, that one is shown.

### 7. Explain it

No AI writes the text. The code checks what the move does on the board: whether it wins material, leaves something undefended, attacks two pieces at once, saves a piece, castles or allows mate. It builds the sentence and the blackboard drawing from that, so it never makes up something that isn't in the position.

## Accuracy

Compared with chess.com's review on 80 held-out games (6,133 moves by titled players, December 2026):

| Exact same rating | Same rating or one step away | chess.com brilliants found | Our brilliants confirmed by chess.com |
|:---:|:---:|:---:|:---:|
| **69%** | **93%** | **79 of 90** | **85%** |

On a smaller sample of 16 games by players rated around 800, the exact rating matches 63% of the time, and the same or one step away 93% (1,278 moves).

This measures agreement, not who is right. chess.com does not publish every detail of its rules, so there will always be differences.

<details>
<summary><b>Where the data comes from</b></summary>
<br>

The labeled games come from [open-brilly-finder](https://github.com/Dash1971/open-brilly-finder) (AGPL-3.0) and [ChessProfessor](https://github.com/carlopognant-spec/ChessProfessor), and are not included in this repository. 96 games were used to tune the rules, about 400 more for training, and 80 were held out for measuring.

</details>

## How it helps you improve

- **Your style.** It compares your latest games (up to 80) with what your opponents did in them: how much you enter their half, when you castle, who starts the trades. The result is one of nine styles.
- **Recommended openings.** These combine that style, your rating, how much theory each one needs and your results with it.
- **Mistake drills.** Every mistake comes back after 1, 3, 7, 16 and 35 days, grouped by cause: allowing mate, missing a check, leaving something undefended and others.
- **Your time.** It reads the game's clock marks to show where your time goes and whether thinking longer paid off.
- **Opening encyclopedia.** Each of the 3,865 variations has its evaluation. For 55 openings, the recommended lines were chosen by hand.

## Where it runs

| Part | Where |
|---|---|
| Code | GitHub. Every change to `main` is published automatically |
| Website and server | Cloudflare Workers |
| Database | Cloudflare D1 |
| Domain, HTTPS and protection | Cloudflare |
| Email | Cloudflare to receive and Resend to send |
| Sign-in | Email and password, Google or Lichess |
| Analysis | Stockfish, on each person's own device |
| Games | Public API of chess.com and Lichess |
| Donations | Ko-fi |

## Privacy

Passwords and emails are stored protected and can't be read. There are no ads or tracking cookies. The details are in the [privacy notice](https://castlinglab.com/en/legal.html).

## Technologies

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-663399?style=flat-square&logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-5FA04E?style=flat-square&logo=nodedotjs&logoColor=white)
![WebAssembly](https://img.shields.io/badge/WebAssembly-654FF0?style=flat-square&logo=webassembly&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-F38020?style=flat-square&logo=cloudflareworkers&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=flat-square&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white)

## Credits

- [Stockfish](https://stockfishchess.org) and Stockfish.js (GPL-3.0)
- [chess.js](https://github.com/jhlywa/chess.js) (BSD-2-Clause)
- Lesson exercises: [Lichess puzzle database](https://database.lichess.org/#puzzles) (CC0)
- Opening names: [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings) (CC0) and [eco.json](https://github.com/JeffML/eco.json) (MIT)
- Opening book: eco.json (MIT) and the gm2001 (Oliver Deville) and Rodent (Pawel Koziol) books
- Piece sounds: [Kenney](https://kenney.nl) (CC0)
- Tournament pieces: Colin M. L. Burnett (GPLv2 or later)

The full list is in the site's legal notice.

---

## Author

[@adam2007br](https://github.com/adam2007br)

<sub>Made with the help of artificial intelligence. CastlingLab is not affiliated with Chess.com or Lichess.</sub>
