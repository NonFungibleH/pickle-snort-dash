# Journey, story, postcards and Daily Dash: design

Agreed in conversation with the owner on 2026-12-06. This replaces the "Chapters" idea, which the owner dropped as too complicated.

## Why
The owner wants people to play for a long time, keep coming back, share the game, and watch the optional ads. But it must stay **as light as Flappy Bird**:
- one tap to fly;
- short runs;
- an instant restart;
- nothing to learn.

In the owner's words: "more of a game than flappy birds, but don't … overcomplicate it so it becomes complicated or takes the fun out." The clothes stay a big part of the appeal ("like people like to dress up pugs").

Flappy Bird had only a score, a best score, medals, a share button and a leaderboard. Pickle's Dash already has all of that plus the Wardrobe. This work adds a few light reasons to tap Play again, all around the run and never inside it.

## Goals
1. **A bigger UK journey.** Many more recognisable sights, so getting one place further is the goal. This gives the feel of levels without any levels.
2. **A light story.** A short opening comic, the thief seagull seen now and then along the way, and an ending when Pickle makes it home.
3. **Postcards.** One for each place, collected the first time you reach it, kept in a small album.
4. **Daily Dash.** One run a day that's the same for everyone, with a board for that day and a result to share.
5. **More optional rewarded ads,** each one giving the player something good: double pickles, and an extra Daily Dash go.
6. **Finish the extra looks** already half-built on the `more-looks` branch (Specs and Outfits).

## Non-goals and anti-goals
- **No levels, chapters, stars, missions, streak calendars, energy or timed events.** The owner turned these down as too complicated.
- **Nothing pauses a run.** Story moments during a run happen in the background while you keep flying. The comics only play before the first game and after the run where Pickle gets home.
- **One tap from the title screen to flying,** after the very first launch.
- **No new full-screen ads,** and no change to the current limits (every 3rd Again, at least 90s apart, never in the first 3 games). Extra ad views come only from rewarded ads the player chooses.
- **Physics, the hitbox and the difficulty curve are unchanged.** Only the lengths of the places change (see Route).
- **No names anywhere** (project rule): not the places, the cat or the family, in the UI or in code comments. Postcard captions are jokes about what's in the picture and never say where it is.
- **The cat never blocks or kills Pickle,** and seagulls stay out of the flight path, including the thief seagull.

## Approaches considered
1. **Endless run with a bigger route, postcards and a daily run (chosen).** This keeps the Flappy core and adds discovery and a daily habit around it.
2. **A level map with stars** (the Candy Crush style). It gives unlimited content and lots of wins, but the owner rejected it as too complicated and not Flappy.
3. **Six story chapters.** These are finite and add menus. The owner dropped them.

## Route
There are 37 places in six regions, in this order. In the list below, **✓** means the place is drawn already and **★** means it's new. The real names here are for the builder only; in the game the drawings speak for themselves.

1. **Home coast** (the start): beach with wind turbines ✓, harbour ✓, the art deco airport ✓ (kept as it is), beach huts ✓, burnt-out old pier ✓, onion-domed palace ✓, night pier ✓.
2. **South West:**
   - stone circle ✓;
   - a curved Georgian crescent of houses with a lawn ★;
   - a rock arch over a cove ★;
   - a fishing village with harbour cottages on a hill ★;
   - the island castle reached by a causeway ✓.
3. **Wales and the North West:**
   - the castle with the dragon flag ✓;
   - a mountain with a little rack railway train and sheep ★;
   - lakes and fells with rowing boats ★;
   - the seaside tower ✓;
   - the waterfront ✓.

   The tower and the waterfront swap their current order.
4. **Scotland:**
   - the castle on the rock ✓;
   - two giant steel horse-head sculptures ★;
   - the red cantilever rail bridge ★;
   - a loch with a ruined castle and a suspicious hump in the water ★;
   - the curved viaduct with a steam train and Highland cows ✓.
5. **Across the water and back:**
   - hexagonal basalt columns at the sea ★;
   - two big yellow shipyard cranes ★;
   - a long Roman wall over the hills ★;
   - the steel angel ✓;
   - a ruined abbey on a cliff over a harbour ★.
6. **The way home:**
   - spires and punts on a river ★;
   - a city skyline with a gherkin-shaped tower (a joke that suits a game full of pickles) ★;
   - the bascule bridge with two towers ★;
   - the clock tower with a red bus ✓;
   - the white cliffs ✓;
   - then the home-again places ✓ (wide beach, fort, town, regency seafront, the downs at sunset).

**Small British touches:** red phone boxes, post boxes, black cabs, bunting, sheep and a fish-and-chip shop, scattered in the foreground of new scenes wherever they fit.

**Lengths (builder's call, owner to confirm):**
- the home coast and the home-again places last 5 points each;
- the trip places last 6 points each;
- so a run **gets home** (reaches the first home-again place) at 7×5 + 25×6 = **185**, and **goes all the way round** at **210**.

*Changed 2026-12-06 after the owner played it: the first lengths (4 and 5 points, home at 153) moved through the places too fast. Each place now lasts about 7–9 seconds, and places cross-fade over 5 seconds, eased in and out.*

Today those points are 105 and 140. At the old lengths, the 37 places would put home at 210 and the full loop at 245, which almost nobody would reach. Shorter places also mean more variety in each run. After the full loop, the route goes round again as it does today.

## Story
- **Opening comic.** It plays once, on the first launch, before the first game, and it can be skipped with a tap. It can be watched again from the postcard album. Three or four panels, drawn in code, each with one short line:
  1. a picnic on the beach, with Pickle and the squeaky pickle toy;
  2. a seagull swoops in and steals it;
  3. Pickle's mighty snort lifts off;
  4. "Get it back!" Tap to fly.
- **The thief seagull.** At the start of each region it flies across the sky in the background, carrying the toy. It isn't an obstacle and can't touch Pickle. It reminds players there's somewhere to get to.
- **The ending.** *(Builder's call: every run is a chase.)*
  - A normal run reaches home at score 185. When it does, the seagull drops the toy and Pickle catches it, still flying. A line of text says "Got it!", and the run carries on.
  - The **first time ever** this happens, the ending comic plays once after that run, before the game-over card. It shows the toy back and home at sunset with the family, while the cat looks unimpressed. It can be skipped.
  - That first time is saved (`pickleHome`), which unlocks the ending in the album so it can be watched again.
  - Every run starts the chase again, with the seagull carrying the toy as it flies over each region. No other saved story state changes the scenery.

## Postcards
- There's one postcard for each of the 37 places. A place's card is won the first time any run reaches it, in any mode, including Daily Dash.
- **During the run:** a small "📮 New postcard!" floats up, like the pickle pick-up text, without stopping play.
- **On the game-over card:** a line such as "2 new postcards". There are no pop-ups.
- **The album:** a 📮 button on the title screen opens a grid of cards. Each card is a small picture of the scene with a funny caption. Places you haven't reached show as a blank card with "?". The album also has buttons to watch the opening and ending comics again (the ending only once you've unlocked it).
- **Saving:** postcards are saved as `pickleCards` (a JSON list of place ids). Each place in the route gets a fixed id, so reordering places later doesn't mix cards up.
- **Existing players:** on first load they're given the cards for every place up to their best score so far, on the new route.

## Daily Dash
- A **Daily Dash** button on the title screen starts today's run. It's the same run for everyone that day, with the same jar gaps, pickles and seagulls.
  - The game's random rolls use a seed made from the date in UTC.
  - Sounds and effects can stay random.
- **Each day starts in a different region,** chosen by the date. This lets everyone see places they would never fly far enough to reach. The difficulty still starts from score 0.
- **It uses the Standard rules** (one hit), whatever mode is chosen for normal play.
- **Goes:**
  - 3 goes a day, and the best one counts;
  - an optional rewarded ad gives one extra go each day (app only; the website gets 3);
  - the button shows how many goes are left and today's best.
- **Today's board:** a top-10 board for the day, using the existing leaderboard server with a new key for each date (kept for 3 days), and the same initials entry and checks as now. The server only accepts today's date or yesterday's (UTC).
- **Sharing:** the result shares as text with the link, for example `Daily Dash 🐾 27 jars · 🏰` (an emoji for the region reached), plus the existing share picture with "Daily Dash" and the date on it.
- **What a Daily Dash counts for** *(builder's call)*: a Daily Dash starts partway along the route, so its score doesn't match how far Pickle has come.
  - **It counts for:** pickles, postcards, and games played (`pickleGames`).
  - **It doesn't count for:**
    - the best score, medals or the main leaderboards;
    - the lifetime top score (`ST.top`), which drives the score goals;
    - the journey goals (explorer hat and superhero cape);
    - the toy catch and the ending, which belong to normal runs.
- **No Continue in a Daily Dash** *(builder's call, the owner can change it)*:
  - It keeps today's board fair between the app and the website, and keeps every run the same, since a Continue clears the nearby jars.
  - The extra-go ad takes the Continue's place.

## Rewarded ads (all optional, app only)
1. **Continue:** unchanged in normal runs, and not offered in a Daily Dash.
2. **Double pickles:** a new button on the game-over card, shown when the run won at least 5 pickles and a rewarded ad is loaded. It's offered once per run, and watching the ad adds the run's pickles to the bank again.
3. **An extra Daily Dash go:** once a day.

The Remove ads purchase still removes only banners and full-screen ads, so buyers keep these optional ones.

## The extra looks (finishing the `more-looks` branch)
- This follows `2026-12-06-more-looks-design.md` (the catalogue, goals and lifetime stats are already built and tested).
- What's left:
  - five Wardrobe tabs (Hats, Specs, Outfits, Collars, Trails);
  - locked tiles that show the goal and progress, for example "Play 100 games · 47/100";
  - a visual check of every item.
- **Journey goals follow the new route,** worked out from where places start rather than fixed numbers:
  - explorer hat: "Head off on the trip" (reach the first South West place, score 35);
  - superhero cape: "Make it back home" (score 185);
  - royal robe: now **"Collect every postcard"**, using a new `cards` goal type.

## Build order
Each stage gets its own plan and branch, and is merged only when the owner says so:
1. Finish the extra looks.
2. The new route: reorder the places, set the new lengths and give each place a fixed id, then draw the 15 new scenes region by region, with a screenshot check of each region.
3. Story and postcards.
4. Double pickles.
5. Daily Dash (game and server).

## Left to the builder
- How each scene, comic panel and postcard is drawn, within the game's existing style.
- The postcard captions (funny, short, no names).
- The seeded random generator and how gameplay rolls are kept apart from cosmetic ones.
- Button placement on the title screen and game-over card, within the existing styles and safe areas.
