# Pickle's Dash — endless route, France daily, and the fourth feedback batch

## Why
Testers reach the end of the route at about 200 points (one got 600), and there is nothing left to aim for. The game should be an endless arcade like Flappy Bird: every run starts at the beach, postcards keep coming at today's rate, and collecting all of them takes about 2000 points. After that it keeps going until no human can keep up. The Daily Dash becomes a short tour of another country that most players can finish, with a postcard for finishing it. France is the first one, as a test.

## Goals
- Every run starts at the beach. No checkpoints.
- 50 postcards in total: the 10 we have, plus 40 new UK places after home. The 50th is reached at about 2000 points.
- The scenery keeps changing gradually, as it does today.
- Difficulty is unchanged up to 50 points, gets harder very gently up to 2000 (hard but not impossible), then climbs fast until a human can't survive.
- Daily Dash: one fixed course in France that a decent player can finish. Finishing it gives the France postcard, then the course loops back to its start and the run carries on.
- Plus the 13 amends from 8 Dec (listed below).

## Non-goals
- No checkpoints and no starting mid-route (the Daily course is its own separate course).
- No more than one daily country this version.
- No branded or character outfits: no names, logos, crests or character features.

## Anti-goals (what would make it a failure even if it works)
- Long stretches where the background doesn't change, or a jump in difficulty you can feel.
- The first 50 points feel different from today.
- Old saves lose anything: bank, owned items, postcards, best scores and player name all survive.
- Any place, cat, family or home is named outside the postcard names.

## The route
- The 14 places we have stay exactly as they are. Home is still at 180 and the ending comic still plays there.
- After home, a second trip continues around the UK through 40 new places. Each gives a postcard the first time a run reaches it. Neighbouring places share ground and colours so changes stay gradual.
- **Place lengths:** they grow steadily from 25 to about 67 points, so place 40 starts at about 2000 points.
- **Sky cycle:** a slow day, sunset, night, dawn cycle (about every 300 points) gently tints the sky. Long places then still change as you fly.
- **After the last place:** the run loops round all 54 places again, 15 points each, at night, and difficulty keeps climbing until it's impossible.
- **The 40 new postcards (my picks, in route order):**
  - **South West:** St Michael's Mount, Land's End, Tintagel, Eden Project, Clifton Suspension Bridge, Bath's Royal Crescent, Glastonbury Tor, Cheddar Gorge.
  - **South East and London:** Seven Sisters, Brighton Palace Pier, White Cliffs of Dover, Canterbury Cathedral, Windsor Castle, Tower Bridge, London Eye.
  - **East and Midlands:** Cambridge, a Norfolk Broads windmill, Ely Cathedral, Warwick Castle, Ironbridge.
  - **North:** Blackpool Tower, Windermere, Hadrian's Wall, York Minster, Whitby Abbey, Ribblehead Viaduct, Bamburgh Castle, Lindisfarne.
  - **Scotland:** the Kelpies, Glenfinnan Viaduct, Ben Nevis, Eilean Donan, Loch Ness and Urquhart Castle, Old Man of Storr, Dunnottar Castle.
  - **Northern Ireland and Wales:** the Dark Hedges, Caernarfon Castle, Pen y Fan, the Green Bridge of Wales, Cardiff Bay.
  - Names appear only in `CARDS` and the postcard screens.
- **Outfit goals:**
  - "Make it back home" (cape) still works.
  - The Knight armour goal becomes "Collect 10 postcards".
  - One new aspirational look, the Golden pickle suit, for "Collect all 50 postcards".

## Difficulty
- Score 0 to 50: exactly as today.
- 50 to 2000: very gentle and linear. The gap narrows by about 12 px, speed rises by about 15 px/s, and the gap heights swing a little more. Hard but survivable, checked with a perfect-play bot that must reach 2000.
- After 2000: speed and gap tighten quickly, and by about 2600 the bot can't survive.
- Easy mode keeps its 60% ramp and wider gap.
- The Daily course has its own fixed, moderate difficulty (about score-30 level), so finishing it is a fair challenge.

## Daily Dash: France
- The mode switch becomes **Easy · Standard · Daily**.
- Picking Daily shows the goes left, and the title board becomes Today's board. Easy and Standard show their own boards as now. Play starts the daily run.
- **The course:** four French places in a row, about 15 points each (60 in total):
  - Paris: Eiffel Tower, café awnings, a baguette on a bike.
  - Provence: lavender fields and a stone farmhouse.
  - The Loire: a fairytale château.
  - The Riviera: a sunny harbour, yachts and striped parasols.
- **French touches (light and friendly, never mocking people):**
  - pigeons in berets instead of gulls;
  - strings of bunting;
  - a croissant from the cat instead of a carrot (worth the same);
  - café tables;
  - accordion-flavoured music only if it's cheap.
- **Finishing:** the first time a run passes the end of the course, the France postcard is collected (pop-up and game-over line). The course then loops to its start and the run continues. Score and the daily board work as they do now.
- **Same for everyone:** every gameplay roll still goes through the seeded streams.
- **Postcards screen:** two tabs, UK (N / 50) and Daily (N / 1 for now).

## The 13 amends
1. **Tap a player on the board to see their pug.** The server stores each player's outfit (the 5 slots of item ids, checked against a strict pattern) with every score post. The board returns it for player-id rows. Tapping a row opens a small card with their name, score and their pug wearing it. Old-style rows show a plain pug.
2. **Pickles on screen during play:** a small pill with the pickle icon and this run's count, top right under the sound buttons.
3. **Birds a little harder:** they sit closer to the flight line and appear more often after the first stretch. They must always be avoidable, checked by a bot.
4. **Wardrobe Buy at the bottom:** the "Buy for N?" box sits at the bottom, just above Done, instead of under the pug.
5. **New outfits:**
   - Diplodocus costume, T-rex costume, elephant costume, ghost costume.
   - Police officer (uniform, plus a police helmet hat).
   - Pirate costume.
   - Red plumber and green plumber (overalls, plus matching caps as hats).
   - Yellow mouse onesie.
   - Blue-and-white striped football kit, white-and-navy football kit.
6. **Trails:** add Glitter. Rainbow already exists; make it bolder.
7. **Owned items** get a soft mint tile background so they're easy to spot; the worn one keeps its highlight.
8. **Daily Dash** becomes a mode beside Easy and Standard, with its board beside the others (see above).
9. **Prices:**
   - Raise prices about 2.5x for things not yet owned, so saving up means something. Starters about 120, top items about 800.
   - Goal-unlocked looks stay free.
   - The 100-pickle starter gift becomes 150.
   - Owned items and banked pickles are untouched.
10. **Postcards screen** gets a Daily tab (see above).
11. **Daily course** that a player can complete, then it loops (see above).
12. **The pickle Pickle holds when she catches one** is drawn with the gameplay gherkin, not the old round one.
13. **The weather cat looks like a weather presenter, not a magician:** no top hat or wand. He wears a jacket with a tie and points at a small weather map showing a cloud raining pickles.
14. **Crash:** Pickle hits the ground and comes to rest before the score card appears. That's about 0.3 to 0.5 s longer than today.

## Constraints (unchanged)
- No names for the cat, family or home.
- Never call pickups or obstacles jars.
- No emoji on screen.
- Ads never during play.
- Daily rolls are seeded.
- Item ids are fixed forever.
- Old saves survive.
- Physics and hitbox are unchanged. Only the difficulty curve beyond 50 and the birds change, as asked.

## Approaches considered
- **Places from 15 to 67 points** (chosen): 40 new scenes, with a sky cycle so long places still feel alive.
- **Fixed 15-point places:** about 130 new scenes, too much to draw well.
- **Fewer places, each made more of:** places would feel stale.
- **Daily course:** we picked a fixed course that loops (chosen) over the current mid-route start, because finishing it needs a clear end.
