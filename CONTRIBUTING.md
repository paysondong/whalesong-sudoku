# Contributing to Whalesong Sudoku

Welcome! Start with a single puzzle. If a clue surprises you or a tap feels awkward, that is useful feedback.

## Join a conversation

- [Discussions](https://github.com/paysondong/whalesong-sudoku/discussions) is the place to say hello, swap note sequences, compare solving strategies and sketch new ideas.
- [Issues](https://github.com/paysondong/whalesong-sudoku/issues) are for reproducible bugs and specific changes. Check for an existing thread first.
- A useful playtest report includes the grid size, difficulty, mode, puzzle number, device type and the shortest steps that show what happened. Please crop out names and notifications.
- New to code? Try rewriting a hint in plain English or testing the largest board in landscape mode. A thoughtful comment is a contribution.

## Make a change

1. Fork the repository and clone your fork.
2. Create a branch with `git switch -c clearer-echo-hint` or another descriptive name.
3. Edit the source files listed in the [README](README.md). Make a small, focused change. For a new game mode, start a discussion first so we can agree on the rules.
4. Run the checks below. Include the updated `index.html` and `sw.js` whenever the build changes them.
5. Commit, push the branch to your fork and open a pull request against `paysondong/whalesong-sudoku:main`. Describe the player experience before and after your change. Link any related issue.

## Checks

Run these commands from the repository root with Node.js 20 or newer.

```sh
node verify.cjs
node build.cjs --file
node build.cjs --check
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local game](http://127.0.0.1:8000/). An older game can remain open while the new cache installs. Reload after the update or use a fresh browser profile.

For an optional touch and offline test, install Google Chrome and run the following in a second terminal. The test uses its own browser context.

```sh
npm install --no-save --package-lock=false playwright-core
node smoke-test.cjs
```

For changes to the interface, check a small phone width and a desktop. For game logic, try both Classic and Echo, then zoom a 16 × 16 Maestro grid. Check pencil marks, undo, hints, a completed song and a reload with the network disabled. Include screenshots for visible changes when possible.

## Puzzle bank

A key such as `12-1-3` means a 12 × 12 grid, Echo on, Maestro difficulty. The last number runs from 0 to 3. Each entry contains the solution in base 17, a given-cell mask and zero-based note positions. Adjacent entries in the note list form pairs.

The existing puzzles are indexed by saved games. Keep their order and answers stable. If you are experimenting with generation, use a disposable copy. Running `node make.cjs` replaces the bank with the standard boards and `node maestro.cjs` adds the diagonal ones. Run the verifier afterward. Changes to existing puzzles need a plan for saved games.

## Community

Keep the game playable without an account or network. Avoid remote scripts, trackers and unnecessary dependencies. Include the source and license of any asset you contribute. By submitting your own work, you agree to offer it under the project’s MIT license, with third-party assets retaining their own notices. Please read the [community guidelines](CODE_OF_CONDUCT.md).
