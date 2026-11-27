# Paper Games

Six kid-friendly classic games, hand-drawn on graph paper. Play with a friend on one screen, or against the computer on Easy, Medium or Hard.

Play online: https://natvich.github.io/OX/

| Page | Game |
|---|---|
| `index.html` | Home page that lists the games |
| `ox.html` | X & O (tic-tac-toe): three in a row on a 3 × 3 board |
| `four-in-a-row.html` | Four in a Row: drop discs into a 7 × 6 board and line up four |
| `checkers.html` | Checkers: 8 × 8 board with required jumps, multi-jumps and kings |
| `dots-and-boxes.html` | Dots and Boxes: draw lines between dots, close a box to claim it and go again |
| `reversi.html` | Reversi: trap the other player's discs to flip them to your color |
| `memory.html` | Memory: turn over two cards at a time and find matching pairs |

`kit.css` and `kit.js` hold what the games share: the look, sounds, confetti, game pieces, and (for Dots and Boxes, Reversi and Memory) the turns, scores, levels and restarts.

## In every game

- 2 players on one screen, or vs the computer on Easy, Medium or Hard.
- Each opponent keeps its own score, saved on your device.
- After a win, tap the board to play again. After a draw, a new round starts by itself. The loser goes first.
- Pen-and-paper animations, sounds with an on/off button, and confetti when you win.
- Works in light and dark mode, on desktop and phone. Animations turn off if your device is set to reduce motion.

## Rules used

- **Checkers:** pieces move one square diagonally forward. If you can jump, you must, and you keep jumping while you can. A piece that reaches the far side is crowned and can move backward too; crowning ends the move. You win by taking every piece or leaving the other side with no move. If nobody takes a piece for 20 turns each, the game is a draw.
- **Dots and Boxes:** 4 × 4 boxes. Drawing the last side of a box claims it and gives you another turn.
- **Reversi:** if you can't move, your turn is skipped. The game ends when nobody can move.
- **Memory:** 8 pairs. Finding a pair gives you another turn. The computer only knows cards it has seen, and how many it remembers depends on the level.

## Play locally

Open `index.html` in any web browser. No install or build step.
