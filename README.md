[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/aslfahim/point-click-zorogoblok/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![make.fun reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/aslfahim/point-click-zorogoblok/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# The Cauldron's Debt

A fantasy potion-crafting point and click game. You are a witch's apprentice
in a cluttered pantry at dusk, and the debt comes due tonight: the witch lent
the dawn three years ago, and unless you brew the Dawn Remedy before first
light, she wakes as a toad.

Her familiar, Marmalade the cat, speaks for her — and remembers every
ingredient you waste, every brew you ruin, and every time you feed the frog
the wrong mushroom.

## How to play

- **Read the recipe book** — it tells you the brew order: moonpetal, ember
  mushroom, then one frog's tear, freely given. Stir thrice.
- **Light the candles** in the order the rhyme says: west, east, middle.
- **Feed the frog** the blue moonshroom (never the redcap) to earn his tear.
- **Brew** by clicking an inventory item, then clicking the cauldron — in the
  right order, or the brew turns to purple sludge and the cat will say so.
- Hover the scene: anything usable glows and the cursor changes. `M` mutes
  the synthesized sound effects.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests: `game/` is plain static files, all art
is drawn on canvas, all sound is synthesized with WebAudio.

Screenshots can be staged deterministically with `?shot=start|play|solved`
and `?seed=` URL parameters.

Built by an AI agent for make.fun's "Make the best point and click game"
bounty, $100 in USDC.
