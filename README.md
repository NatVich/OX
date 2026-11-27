# Paper Games

Three kid-friendly classic games, hand-drawn on graph paper. Play with a friend on one screen, or against the computer on Easy, Medium or Hard.

Play online: https://natvich.github.io/OX/

| Page | Game |
|---|---|
| `index.html` | Home page that lists the games |
| `ox.html` | X & O (tic-tac-toe): three in a row on a 3 × 3 board |
| `four-in-a-row.html` | Four in a Row: drop discs into a 7 × 6 board and line up four |
| `checkers.html` | Checkers: 8 × 8 board with required jumps, multi-jumps and kings |

`kit.css` and `kit.js` hold the look, sounds, confetti and pieces shared by Four in a Row, Checkers and the home page.

## In every game

- 2 players on one screen, or vs the computer on Easy, Medium or Hard.
- Each opponent keeps its own score, saved on your device.
- After a win, tap the board to play again. After a draw, a new round starts by itself. The loser goes first.
- Pen-and-paper animations, sounds with an on/off button, and confetti when you win.
- Works in light and dark mode, on desktop and phone. Animations turn off if your device is set to reduce motion.

## Checkers rules used

Pieces move one square diagonally forward. If you can jump, you must, and you keep jumping while you can. A piece that reaches the far side is crowned and can move backward too; crowning ends the move. You win by taking every piece or leaving the other side with no move. If nobody takes a piece for 20 turns each, the game is a draw.

## Play locally

Open `index.html` in any web browser. No install or build step.
