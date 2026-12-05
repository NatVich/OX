# Paper Games

Seventeen kid-friendly games, hand-drawn on graph paper. Play with a friend on one screen, against the computer, or chase your own best score. Most games have Easy, Medium and Hard levels.

Play online: https://natvich.github.io/OX/

| Page | Game |
|---|---|
| `index.html` | Home page that lists the games |
| `maze.html` | Pencil Maze: draw a line through a new maze from the dot to the star, against the clock |
| `worm.html` | Doodle Worm: steer a pencil worm to the apples and grow without bumping into yourself |
| `slide.html` | Picture Slide: slide the tiles back into place to rebuild a page of doodles |
| `tune.html` | Copy the Tune: four coloured pads play a growing tune for you to repeat |
| `word-search.html` | Word Search: find the hidden words, with a doodle next to each word |
| `drawing.html` | What Am I Drawing?: a pencil draws a picture piece by piece; guess it in 7, 5 or 3 turns |
| `mancala.html` | Mancala: sow seeds around 12 pits; land in your store to go again, or capture across |
| `space-doodles.html` | Space Doodles: fly a pen-drawn rocket, pop doodles and catch stars (1 player or 2 taking turns) |
| `ox.html` | X & O (tic-tac-toe): three in a row on a 3 × 3 board |
| `four-in-a-row.html` | Four in a Row: drop discs into a 7 × 6 board and line up four |
| `checkers.html` | Checkers: 8 × 8 board with required jumps, multi-jumps and kings |
| `dots-and-boxes.html` | Dots and Boxes: draw lines between dots, close a box to claim it and go again |
| `reversi.html` | Reversi: trap the other player's discs to flip them to your color |
| `memory.html` | Memory: turn over two cards at a time and find matching pairs |
| `sea-battle.html` | Sea Battle: the classic battleships game on an 8 × 8 sea |
| `snowman.html` | Snowman: a kid-friendly Hangman; guess the word before the snowman melts |
| `snakes-and-ladders.html` | Snakes and Ladders: roll the dice and race to square 100 |

`kit.css` and `kit.js` hold what the games share: the look, sounds, confetti and game pieces. They also run the turns, scores, levels and restarts for Dots and Boxes, Reversi, Memory, Sea Battle, Snakes and Ladders and Mancala. The "beat the score" games (Pencil Maze, Doodle Worm, Picture Slide, Copy the Tune and Word Search) share the start, turn and results screens. `pictures.js` holds the 40 pen-drawn pictures used by What Am I Drawing?, Picture Slide and Word Search.

## In every game

- 2 players on one screen, or vs the computer on Easy, Medium or Hard (Snakes and Ladders is all luck, so it has no levels).
- In the "beat the score" games (Space Doodles and the five newest), 1 player chases a best score for each level, and 2 players take turns with the better result winning the round.
- Each opponent keeps its own score, saved on your device.
- After a win, tap the board to play again. After a draw, a new round starts by itself. The loser goes first.
- Pen-and-paper animations, sounds with an on/off button, and confetti when you win.
- Works in light and dark mode, on desktop and phone. Animations turn off if your device is set to reduce motion.

## Rules used

- **Checkers:** pieces move one square diagonally forward. If you can jump, you must, and you keep jumping while you can. A piece that reaches the far side is crowned and can move backward too; crowning ends the move. You win by taking every piece or leaving the other side with no move. If nobody takes a piece for 20 turns each, the game is a draw.
- **Dots and Boxes:** 4 × 4 boxes. Drawing the last side of a box claims it and gives you another turn.
- **Reversi:** if you can't move, your turn is skipped. The game ends when nobody can move.
- **Memory:** 8 pairs. Finding a pair gives you another turn. The computer only knows cards it has seen, and how many it remembers depends on the level.
- **Sea Battle:** each side has ships of 4, 3, 3 and 2 squares that never touch. Players take turns firing one shot. When a ship sinks, the water around it is marked. In a 2-player game both fleets stay hidden so you can share one screen.
- **Snowman:** you can miss 7 times. Against the computer, it picks the word (Easy: 3 to 4 letters, Medium: 5 to 6, Hard: 6 to 10 with the clue held back until 4 misses). With 2 players, one types a secret word and the other guesses, then you swap.
- **What Am I Drawing?:** 40 pictures, each drawn in 7 pieces from vague to obvious. After each piece you pick from 8 words or ask to see more. Easy gives 7 turns, Medium 5, Hard 3. Against the computer, guess before your turns run out; with 2 players, take turns guessing and the first right answer wins (nobody right is a draw).
- **Mancala:** 6 pits a side with 4 seeds each. Seeds are sown counter-clockwise into your own store but never the other player's. Last seed in your store: go again. Last seed in an empty pit on your side: capture it and the pit opposite. When one side is empty, each player keeps the seeds on their side.
- **Space Doodles:** the rocket fires by itself; drag or use the arrow keys to fly. Blobs, zigzag bugs, rocks (3 hits) and ink-firing spinners come in waves, with the Big Scribble every fifth wave. Stars give points, hearts an extra life, shields block a hit and 2× doubles your shots. Easy has 5 hearts and slower doodles; Hard is faster with more ink. With 2 players, each takes a turn and the higher score wins.
- **Pencil Maze:** a new maze every round: 7, 11 or 15 squares across. The clock starts with your first move. Slide back along your line to rub it out. With 2 players, both race through the same maze from opposite corners and the quicker time wins.
- **Doodle Worm:** apples are worth 1 point and make the worm longer and a little faster. After every 5 apples a star appears for a short time and is worth 5. On Easy the worm can go off one edge and come back on the other; on Medium and Hard the edges are walls, and Hard adds ink blots.
- **Picture Slide:** 3 × 3, 4 × 4 or 5 × 5 tiles, mixed up by random slides so the puzzle can always be solved. Every tile you move counts as one move. With 2 players, both get the same mix-up and fewer moves wins.
- **Copy the Tune:** the tune starts with one note and grows by one each time you copy it. Easy is slow and gives one second chance; Medium and Hard are faster. Your score is the longest tune you copied.
- **Word Search:** Easy hides 5 short words across or down in an 8 × 8 grid; Medium hides 7 in 10 × 10, some slanted; Hard hides 9 in 12 × 12, in any direction including backwards. With 2 players, each gets a fresh puzzle and the quicker time wins.
- **Snakes and Ladders:** you need the exact roll to land on 100; if the roll is too big, you stay where you are.

## Play locally

Open `index.html` in any web browser. No install or build step.
