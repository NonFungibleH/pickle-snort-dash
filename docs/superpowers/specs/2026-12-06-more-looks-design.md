# More looks and goals: design

The owner's ask (2026-12-06): more things for Pickle to wear, "like people like to dress up pugs", plus special outfits earned through goals so there's always something to play for. The owner left the choices to the builder ("go with whatever you think best"). Everything below is the builder's call.

## Goals
- Many more items to buy, in two new slots, **Specs** and **Outfits**, alongside Hats, Collars and Trails.
- Special items that can only be **earned**, through a mix of goals so every kind of player has something close to reach: scores, the journey, keeping at it, and skill moments in a run.
- Locked tiles show the goal and the player's progress (for example "Play 100 games · 47/100").

## Non-goals and anti-goals
- **Looks only:** nothing changes physics, hitbox, difficulty or score.
- No real place names. Journey goals are named by how far Pickle gets ("Head off on the trip", "Make it back home", "Go all the way round").
- No pop-ups or nagging. Unlocks are announced on the game-over card, as the crown is today.
- Existing owned items, worn looks and the pickle bank carry over untouched.

## Slots and drawing
Five slots, drawn in this order inside `drawPickle`:
1. A cape or robe, behind the body.
2. The body.
3. The outfit, over the body and belly.
4. The head.
5. The collar or neck item.
6. The specs, over the eyes.
7. The hat.

Each item is drawn in code, sized to Pickle's head (radius 24) and body (an ellipse 20 by 15).

## Catalogue
Prices are in pickles, at about 1 pickle for every 2 points.

| Slot | Buy | Earn (goal) |
|---|---|---|
| Hats | party 25, bobble 50, beret 60, sailor 75, flower crown 90, cowboy 110, pirate 120, chef 140, top hat 160, gherkin beanie 180, viking 220, wizard 260 | crown (score 30), explorer hat (head off on the trip: score 35), propeller cap (10 pickles in one run) |
| Specs | round specs 30, heart shades 60, star shades 80, aviators 100, 3D specs 120, monocle 150 | flying goggles (3 dog treats in one run) |
| Outfits | striped jumper 80, raincoat 120, hi-vis vest 140, life jacket 160, tutu 180 | superhero cape (make it back home: score 105), royal robe (go all the way round: score 140), dino onesie (play 100 games), gherkin onesie (collect 1000 pickles in total) |
| Collars | pink (free), blue 15, green 15, gold 60, bow tie 70, red bandana 90, tartan 100 | spotty bandana (play 25 games) |
| Trails | bubbles 80, hearts 150, snowflakes 200, music notes 180, confetti 220, rainbow 300 | gold sparkle (score 50), shooting stars (score 75) |

Score and journey goals count in either mode.

## Lifetime stats
Saved as `pickleStats` (JSON): `top` (highest score ever, kept through "Reset best scores"), `earned` (total pickles ever collected), `runPk` (most pickles in one run), and `runTreat` (most treats in one run). The games count is the existing `pickleGames`. Players who already have a best score are credited with it on first load, so a returning 50+ player gets the crown and gold sparkle straight away.

## Data
Items carry `goal:{k:'score'|'games'|'earned'|'runPk'|'runTreat', n, d:'label'}` in place of the old `medal` number. `medalUnlocks()` becomes `goalUnlocks()` and runs at the end of each run.
