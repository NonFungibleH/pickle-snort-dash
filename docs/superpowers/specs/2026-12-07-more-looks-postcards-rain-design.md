# More looks, postcards, pickle rain and fixes: design

**Why:** the second round of tester feedback. Players want more ways to dress Pickle and more reasons to keep playing: collecting postcards from famous UK landmarks and a rare bonus shower of pickles. Several things confuse them: the start place seems to change, Daily Dash goes grey with no explanation, the story is too terse, and there's no way out of a run. The release ends with the phone apps rebuilt.

**Owner's answers:** postcards name their landmarks. Daily Dash keeps its region-of-the-day start. Pickle rain comes in about 1 run in 5.

## Binding rules (unchanged)
- No names for the cat, the family, or the home coast. The rule is **lifted only for postcard landmark names**: those names go on postcards and the postcard screen, nowhere else.
- No change to physics, hitbox or difficulty. Ads never during play. Old saves survive. Item ids are fixed forever.
- Daily Dash stays identical for everyone: every new random roll in play uses `cRand`/`gRand`.
- Pickles are never called "jars" in anything a player sees. The obstacles are the giant pickles.

## 1. New looks (18 items)
Five new outfits the owner asked for, plus extras, all drawn in the existing style:

| Tab | Item (id) | Price |
|---|---|---|
| Outfits | Fairy costume (`fairy`): pink dress with see-through wings | 180 |
| Outfits | Hot dog costume (`hotdog`): bun sides, sausage, mustard zig-zag | 160 |
| Outfits | Marshmallow suit (`marshmallow`): puffy white, pink blush | 140 |
| Outfits | Frog suit (`frog`): green, pale belly; frog eyes on her head when no hat is worn | 150 |
| Outfits | Ginger cat suit (`gingercat`): orange stripes, ringed tail; cat ears when no hat is worn | 170 |
| Outfits | Pyjamas (`pyjamas`): blue with stars | 90 |
| Outfits | Knight armour (`knight`): goal "Collect all 10 postcards" | goal |
| Hats | Sun hat (`sunhat`) | 70 |
| Hats | Graduation cap (`gradcap`) | 110 |
| Hats | Mushroom cap (`mushroom`) | 130 |
| Hats | Headphones (`headphones`) | 150 |
| Specs | Snorkel mask (`snorkel`) | 100 |
| Specs | Swirly specs (`swirly`) | 80 |
| Collars | Spiky collar (`spiky`): black leather, silver spikes | 90 |
| Collars | Flower garland (`lei`) | 70 |
| Trails | Jet pack (`jetpack`): a pack on her back that spits flames behind her | 300 |
| Trails | Petals (`petals`) | 140 |
| Trails | Sparks (`sparks`) | 200 |

- The frog's eyes and the cat's ears are drawn on top of her head only when no hat is worn (`drawOutfitTop(id)`).
- The jet pack is a trail: wearing it draws the pack on her back, and its particles are flames.
- New goal kind `cards`: the number of postcards collected.

## 2. Same start every run
- Every normal run starts at the morning beach and follows the same route. The scenery scroll is reset at the start of each run, so hills, props and the first landmark look the same each time.
- **The bug today:** `scrollX` and `zAt` carry over from the last run and the menu, so each run seems to start somewhere new.
- Daily Dash keeps its region-of-the-day start.

## 3. Pickle rain
- **Chance:** about 1 run in 5. At the start of each run, a roll (`cRand`) decides whether it rains and on which point between 15 and 60.
- **The shower:** a dark cloud slides in, "It's raining pickles! 🥒" shows, and for about 6 seconds about 25 pickles fall from the top through the gaps. Each is worth 1 🥒, like any pickle.
- **What doesn't change:** falling pickles never hurt, jars don't change, and physics stays the same. There's at most one shower a run.
- **Tip:** the first shower ever shows a one-time tip.
- **Daily Dash:** the same shower happens for everyone on the same day.

## 4. Postcards are back, from famous landmarks
- **Which places:** only the ten trip landmarks have a postcard. Home places have none.

  | Place id | Landmark name |
  |---|---|
  | `stones` | Stonehenge |
  | `arch` | Durdle Door |
  | `dragon` | Conwy Castle |
  | `mountain` | Snowdon |
  | `rockcastle` | Edinburgh Castle |
  | `bridge` | Forth Bridge |
  | `columns` | Giant's Causeway |
  | `angel` | Angel of the North |
  | `spires` | Oxford |
  | `clocktower` | Big Ben |

  The owner should check these names; the dragon castle could be named differently.
- **Collecting:** the first time a run reaches a landmark's place, she collects its postcard. A small "📮 Postcard: Stonehenge!" pops up in play, and the game-over card lists new postcards. This works in Daily Dash too.
- **The collection:** called **"Scrapbook"**, with a 📮 Scrapbook button on the title next to Wardrobe. It's a grid of ten postcards: collected ones show the scene picture (`sceneShot`) with "Greetings from …"; missing ones are blank cards marked "?". It also shows a count, "4 / 10".
- **Saving:** postcards are stored in `pickleCards`, the old key, holding place ids. Old saves keep any trip cards they already had.
- **Goal:** collecting all ten unlocks Knight armour.

## 5. Fixes
- **Homescreen:** the layout no longer shifts between Easy and Standard. The best-score line keeps its height whether or not that mode has a best.
- **Leaderboards:** show every score kept, up to the best 100, in a scrolling list with your own entry highlighted. The API returns 100 instead of 10. The title's mini board scrolls in the same space.
- **Daily Dash explained:**
  - Tapping Daily Dash the first time, or when it's grey, opens a small card: "📅 Daily Dash: a new course every day, the same for everyone. 3 goes a day (watch an ad for 1 more). Your best goes on today's board. New course at midnight."
  - The card's Play button is shown only when goes are left.
  - The grey button reads "New course tomorrow".
- **Story captions:**
  - Intro:
    - "A perfect day at the beach with her favourite toy, the squeaky pickle."
    - "SQUAWK! A cheeky seagull swoops down and steals it!"
    - "Pickle is furious. One mighty snort and she's flying!"
    - "After that seagull! Get the squeaky pickle back!"
  - Ending:
    - "She caught up with the seagull and got her squeaky pickle back!"
    - "Home at last, tired and happy. The cat is not impressed."
  - The caption box grows to fit 2–3 lines.
- **Exit during play:**
  - A ✕ button sits top-left in play. It never makes her flap.
  - Tapping it pauses with a card: "Paused" with Resume and Menu.
  - Menu ends the run without a game-over card: pickles from the run are banked, no score is sent, and it counts as a game played.
- **Settings:**
  - "The story" row's button becomes "▶ Watch", and the ending row's becomes "▶ Watch", so neither touches its label.
  - "Reset best score" is removed, button and code.
- **Wording:** the cat's line "Not a single jar." becomes "Not a single pickle." Every other player-visible "jar" changes too: the share text "N jars" becomes "N points", and the page description's "pickle jars" becomes "giant pickles".

## 6. Preview picture: Pickle centre stage
`share-pug.png` (1200×630) is redrawn with Pickle as the clear focus:
- She sits dead centre and is much bigger, about 85% of the picture's height, with her feet near the bottom edge.
- The title "Pickle's Dash" runs behind her head, large, so she overlaps it but it still reads.
- There's less clutter: no jar columns at the edges, a soft glow behind her, and at most two small gherkins.
- The tagline pill stays bottom-right and small.

## 7. Rebuild
- After the merge to main (the owner OKs the push), `npm run build` and `npx cap sync`.
- Then debug-build Android (`./gradlew assembleDebug`) and iOS (`xcodebuild` for the simulator), to prove both apps compile with the changes.
- Signing, archiving and uploading to the stores stay with the owner.

## Approaches considered
- **Jet pack as an outfit** (drawn on the body) vs **as a trail**: as a trail it can spit flames from where trails already come out, and she can still wear an outfit. Picked: trail.
- **Pickle rain as random weather every run** vs **one rare shower per run, decided at the start**: deciding at the start keeps Daily Dash identical and keeps it a rare treat. Picked: one shower per run.
- **Postcards for every place** vs **only the ten trip landmarks**: landmarks only. It matches the ask ("not every place") and avoids naming the home coast.

## Left to the builder
- How each item looks within the brief above.
- Where the 📮 pop-up sits so it doesn't cover the score or the countdown bar.
- The exact cloud look for the shower.
