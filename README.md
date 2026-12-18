# alley-duel

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/ahhamuse/alley-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/ahhamuse/alley-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Alley Duel · 弄堂牌王** is a Shanghai teahouse card duel. Uncle Zhou has held
the corner table for thirty years; you are Ah Zhen, and you want his teapot.
Both duelists start at **30 ♥**. His next move is always telegraphed — a
strike, a guard-and-charge, a brew — so every hand is a decision: race him,
guard, weaken the incoming hit, or chain the same suit for a 连击 combo.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080. No build step, no dependencies, no network
requests — the whole game is `game/index.html` plus plain ES modules that
draw every card, portrait and lantern as inline SVG.

## How to play

- Pick one of three 18-card decks: **Teahouse Regular** (guard and heal),
  **Lantern Runner** (big red strikes), or **Ledger Keeper** (steam tricks).
- Four suits, told apart by shape *and* colour: 茶盏 Tea Cup, 点心 Snack,
  灯笼 Lantern, 算盘 Abacus. Every card shows its steam cost, ⚔ strike and
  🛡 guard right on its face.
- You get **3 steam ♨** a turn and draw two cards; unplayed cards stay in hand, so saving a combo piece is a real choice. Discard any
  card (right-click or **D**) for +1 steam when the hand is wrong.
- **连击 combo:** play the same suit back-to-back and each link adds +2 to
  the next card's strike or guard. A three-link tea chain turns a 4 into an 8.
- Uncle Zhou's intent bubble shows exactly what he does when you end your
  turn — Strike, Guard & Charge (a heavy strike follows), Brew, or the
  charged Heavy Strike. Bitter Leaf and Settle Up shave points off it.
- Shield absorbs damage first and halves at the start of your turn, so
  guarding early is a loan, not a wall. First teapot to 0 ♥ loses.
- Keyboard friendly: **1–5** play, arrows select, **D** discard, **Space**
  end turn, **M** mute, **R** rematch. Animations respect
  `prefers-reduced-motion`; the little WebAudio pops can be muted.

## Source layout

- `game/src/cards.js` — suits, the sixteen card faces, three decks
- `game/src/duel-engine.js` — pure turn logic and the telegraphed rival
- `game/src/card-art.js` — suit silhouettes, portraits, card backs (SVG)
- `game/src/table-render.js` — both hands, intent, combo meter, HUD
- `game/src/effects-and-sound.js` — floating numbers, particles, WebAudio
- `game/src/main.js` — title, duel and end screens, input, shot scenes

## Screenshots

`1-duel-in-play.jpg` mid-duel with a live combo · `2-title-decks.jpg` title
and deck choice · `3-win.jpg` victory stats · `4-loss.jpg` defeat stats.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
