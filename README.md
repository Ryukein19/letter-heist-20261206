# Letter Heist

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Ryukein19/letter-heist-20261206/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Ryukein19/letter-heist-20261206/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**One stolen letter. Two new words.**

Letter Heist is a small, complete word game you can actually play. One game, one theme, four jobs, twelve puzzles — plus one unscored tutorial. No timer, no lives, no setup, no network. Open the page and play.

Built for the [make.fun bounty "Build a Word Game People Want to Play"](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) ($100 in USDC).

## How to play

- **Play in the browser:** open `index.html` — a single self-contained page (inline CSS + inline JavaScript, zero external assets). It works from `file://` with no network.
- **Verify the game:** run `node main.ts`. It validates every prepared solution by letter accounting, proves each Seam ribbon has exactly one solution against the embedded word list, checks every Shrink rung removes exactly one letter, self-plays all 12 puzzles plus the tutorial, rejects wrong answers, and asserts the scoring math (perfect run 1,650; all-hinted 600). It exits 0 and prints a deterministic log.

## The four jobs

### Job 1 — The Steal

Steal exactly one letter from the top word and give it to the bottom word. Rearrange both sets of letters to make two new words. Use every letter once. For example, PLANE gives E to STAR: PLAN and STARE. Any pair accepted by the game's word list counts. There is no timer, and wrong guesses are free. Solve without hints to build a bonus streak. Stuck? Reveal a letter with Hint, or reveal the answer with Skip. Finish twelve heists to see your score.

### Job 2 — The Seam

Split the ribbon into two real words — you may flip one side, never both. Example: STARPART → STAR + PART.

### Job 3 — The Echo

Overlap the two fragments so their shared letters spell one real word. Example: STAR + ART → START (overlap AR).

### Job 4 — The Shrink

Drop one letter at a time, rearranging what's left into a real word each step, until three letters remain. Example: PLANETS → PLANET → PLANT → PLAN → PAN.

## Scoring

- Jobs 1–3 pay 10 points per answer letter plus 30 per puzzle.
- The Shrink pays 25 points per rung plus 30 per puzzle.
- A clean solve in a row adds a streak bonus: second in a row +10, third and later +20.
- A hinted solve pays exactly 50 points and resets the streak. A skip pays 0 and resets the streak.
- A perfect run — all twelve puzzles solved unaided — scores 1,650 points.

Every puzzle has Hint (once per puzzle) and Skip. Wrong guesses are free, and the game tells you exactly what is wrong: which word needs another letter, which letter is extra, or which word is not in the game's word list. Any answer the word list accepts counts — never only the prepared one.

Press Play Again to replay with the three puzzles inside each job shuffled (seeded, run key shown on the results screen).

The game embeds a curated list of 793 common English words (3–9 letters) — no obscure or archaic words, no abbreviations, no proper names. A word the list does not hold is rejected with "Not in this game's word list." The list is identical in `index.html` and `main.ts`.

## Files

- `index.html` — the playable game.
- `main.ts` — the deterministic self-play verification entrypoint (Node 22+, erasable-syntax-only TypeScript, no imports beyond Node builtins, no network, no randomness).
- `README.md` — this file.
- `LICENSE` — MIT.
