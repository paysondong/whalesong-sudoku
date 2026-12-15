# Whalesong Sudoku

**[Play in your browser](https://paysondong.github.io/whalesong-sudoku/)** · [Meet other players](https://github.com/paysondong/whalesong-sudoku/discussions) · [Report a bug](https://github.com/paysondong/whalesong-sudoku/issues/new) · [Contribute](CONTRIBUTING.md)

Two people can solve the same Sudoku and hear different songs. Each musical cell adds a note to your melody when you solve it. The numbers set the pitches. You choose the order.

[![Moonlit Bay in Echo mode, with six musical notes on a 9 by 9 board beneath an aurora](preview.jpg)](https://paysondong.github.io/whalesong-sudoku/)

Play on a phone, tablet or computer. The game includes **432 puzzles**, with a fresh arrangement of familiar boards after the first 12 in each combination. There are no ads, accounts or paid levels.

## Try your first duet

Open **9 × 9 · Easy** and choose **Echo**. Tap a gold note to see its partner. If the first number is 7, the other must be 3. Try solving the same puzzle with a friend, starting from opposite corners. When you finish, open **My songs** and compare the two melodies.

[Share your note sequence](https://github.com/paysondong/whalesong-sudoku/discussions) and tell us which instrument you chose. A few numbers are enough to join in. Keep personal details private.

## How to play

Fill every row, column and outlined box with the numbers from 1 to the grid size. Each number appears once per group. Tap the grid size above the board to switch puzzles. Every combination keeps its own progress.

| Grid | Box | Echo pair total | Difficulty |
| --- | --- | --- | --- |
| 4 × 4 | 2 × 2 | 5 | Easy, Medium, Expert |
| 6 × 6 | 2 × 3 | 7 | Easy, Medium, Expert |
| 9 × 9 | 3 × 3 | 10 | Easy, Medium, Expert, Maestro |
| 12 × 12 | 3 × 4 | 13 | Easy, Medium, Expert, Maestro |
| 16 × 16 | 4 × 4 | 17 | Easy, Medium, Expert, Maestro |

- **Classic** uses the usual Sudoku rules. The musical cells record your song.
- **Echo** adds pairs of matching notes. Their numbers must add up to one more than the grid size. Tap either note to see the link.
- **Maestro** adds two gold diagonals to either mode. Each diagonal must contain every number exactly once. Try 16 × 16 Echo on Maestro for the biggest challenge.

### Controls

Tap a cell, then a number. Hold a number key to hear its pitch. **Notes** toggles pencil marks, **Hint** explains a deduction, and the magnifier lets you zoom and drag a large board. Choose Celesta, Marimba or Bubbles in **Settings**.

On a keyboard, move with the arrow keys. Use 1–9 for numbers and A–G for 10–16. Press P for pencil marks, Delete or Backspace to erase, Ctrl+Z or Command+Z to undo and Escape to pause.

## Take it offline

1. Open the [game](https://paysondong.github.io/whalesong-sudoku/) while connected. Use **Add to Home Screen** in the browser menu or the iPhone Share menu.
2. Launch it from the new icon while online. Open **Settings** and wait for **Ready offline**.
3. Switch to airplane mode and reopen the game to test it. If the browser clears its cache, reconnect and open it again.

You can also select **Settings → Download offline game** for a single HTML file. Open it with a browser that runs local scripts. Some phone file viewers only show a preview.

Progress and up to 180 recent songs stay in browser storage. A different device, browser or website has a separate collection. Clearing site data removes saved games. The game has no analytics or score server. The community links open GitHub when you choose to visit.

## Run and develop

The published game is ready to run. With Git and Python 3 installed, use the following commands.

```sh
git clone https://github.com/paysondong/whalesong-sudoku.git
cd whalesong-sudoku
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost on port 8000](http://127.0.0.1:8000/). Stop the server with Ctrl+C. On Windows, use `py -3` in place of `python3`.

Use Node.js 20 or newer for development. The build and puzzle verifier use only built-in modules.

```sh
node verify.cjs
node build.cjs --file
node build.cjs --check
```

The verifier plays each puzzle from the clues, checks every deduction against the answer, and stops on a contradiction or a missing step. The build refreshes `index.html` and `sw.js`. The optional `--file` flag also writes a standalone game to `dist/Whalesong-Sudoku-Offline.html`.

| Files | Purpose |
| --- | --- |
| `index.tpl`, `style.css`, `icons.js`, `tail.svg` | Layout, controls, artwork and responsive sizing |
| `game.js`, `menus.js`, `sound.js` | Input, saved games, dialogs and synthesized music |
| `logic.js`, `boards.json` | Puzzle geometry, deduction engine and puzzle bank |
| `make.cjs`, `maestro.cjs` | Seeded generators for the standard and diagonal boards |
| `sw.tpl`, `app.webmanifest`, `build.cjs` | Offline cache, installation and static build |
| `verify.cjs`, `smoke-test.cjs` | Puzzle verification and an optional browser test |

For your own GitHub Pages deployment, choose **Settings → Pages → Deploy from a branch**, then **main** and **/ (root)**. Change the community and play links to point to your fork. Keep the generated files together with the manifest and icons.

## Build something with us

What would make the next puzzle more fun? A softer instrument, a clearer hint, a new kind of duet? [Start a conversation](https://github.com/paysondong/whalesong-sudoku/discussions) or [pick an issue](https://github.com/paysondong/whalesong-sudoku/issues). Playtest reports, sketches, translations and pull requests are all welcome. See [how to contribute](CONTRIBUTING.md) and our [community guidelines](CODE_OF_CONDUCT.md).

## Credits and license

Whalesong Sudoku is available under the [MIT License](LICENSE). The Moonlit Bay artwork was generated for this game with OpenAI ImageGen. Music is synthesized in the browser. The bundled DM Sans and Cormorant Garamond fonts are distributed under the [SIL Open Font License 1.1](font-licenses.txt).
