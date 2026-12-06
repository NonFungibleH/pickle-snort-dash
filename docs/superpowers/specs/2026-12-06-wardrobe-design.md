# Wardrobe (pickle shop): design

Approved by the owner on 2026-12-06.

## Why
Collected pickles currently vanish after each run. Giving them a use keeps players coming back. It also makes every shared score picture show off what they've earned.

## Goals
- Keep a pickle total that carries over between games.
- A Wardrobe screen where players spend pickles on looks for Pickle.
- Some items can only be earned with medals, giving good players something to aim for.

## Non-goals and anti-goals
- **Nothing changes gameplay.** The owner chose "looks only": no shields, no slower speed, no bigger gaps. Leaderboard scores must stay comparable.
- No real-money purchases of pickles. Remove ads is a separate piece of work.
- No image files. Everything is drawn in code like the rest of the game.
- No names: items get generic names, like everything else in the game.

## Approaches
1. **Save in localStorage, draw in code, one screen with tabs (chosen).** It matches how the game already saves best scores and settings. Nothing needs a server.
2. Keep the bank on the server alongside the leaderboard. Rejected: it adds accounts or device IDs, and gives no benefit for looks.
3. Make some items purchasable with real money. Rejected for now, because the owner chose looks earned with pickles. It could be revisited later.

## Design
- **Saving:** `pickleBank` (total in localStorage) gets this run's `pickles` added at the end of each run, once per run, before or after a Continue. The game-over card says `+N pickles · TOTAL saved`. The title screen shows the total.
- **Items:** owned items are kept as `pickleOwned` (a JSON list of ids) and the current look as `pickleWear` (JSON `{hat, collar, trail}`).
  - Hats: party hat 25, bobble hat 50, sailor cap 75, pirate hat 120, gherkin beanie 180, crown (medal: Top dog, score 30).
  - Collars: pink (free, the default), blue 15, green 15, gold 60, tartan 100.
  - Trails, a small puff on each snort: bubbles 80, hearts 150, rainbow 300, gold sparkle (medal: Legend, score 50).
  - Medal items unlock when a run reaches that score in either mode.
- **Screen:** a 🎩 button on the title screen opens the Wardrobe overlay. It has a live preview of Pickle wearing the selected look, the saved total, tabs for Hats, Collars and Trails, a grid of items, and Done.
  - An item you can afford shows its price; tapping it buys and wears it.
  - An item you own shows "Wear" or "On"; tapping it wears it, or takes off a hat or trail.
  - An item you can't afford is dimmed and shows its price.
  - A medal item shows a lock and how to unlock it.
- **Where it shows:** `drawPickle` draws the hat, collar colour and trail everywhere Pickle appears: in the game, on the menu, on the new-best card and on the score picture.
- **Settings:** "Reset best scores" doesn't touch the bank or the owned items.

## Left to the builder
- How exactly each hat is drawn (anchor: top of the head, about (8,-26) in Pickle's own coordinates, tilting with the head).
- Grid layout and sizes, within the existing card styles and safe-area padding.
- The sound and haptic feedback when buying.
