# Story and Postcards Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a postcard for each of the 37 places, plus a light story: an opening comic, a thief seagull that crosses the sky with Pickle's squeaky pickle toy, the toy caught when Pickle gets home, and an ending comic. None of it ever pauses a run.

**Architecture:** Everything stays in the single file `index.html`.
- **Postcards** are a set of place ids, saved as `pickleCards`. A card is won when the zone changes in `update()`, and the robe's goal becomes a new `cards` goal kind.
- **The album and comics** are new DOM overlays (`.ov` / `.card`) like the Wardrobe. Their pictures are drawn in code by swapping the global `ctx`, the same way `drawFamilyCard()` and `wardIcon()` do.
- **The thief seagull and the toy** are drawn in the background with no collision. The catch happens when the run enters the first home-again place.

**Tech Stack:** Plain JS and canvas, Capacitor 9 for the apps. Tests use the headless Chrome harness in the scratchpad.

**Spec:** `docs/superpowers/specs/2026-12-06-journey-story-design.md`, the Story and Postcards sections. The robe's new goal is under "The extra looks".

**Depends on:** the `pacing` branch (`d8acacf`). It sets places to 5 and 6 points, so home is at 185 and the loop at 210. This plan reads those numbers from `reachAt()`, never as literals.

## Global Constraints

- **No names anywhere** (project rule): not the places, the cat or the family, in the UI, the captions or code comments. Captions "are jokes about what's in the picture and never say where it is". `route/names.sh` must still print `PASS NAMES CLEAN`.
- **Nothing pauses a run.** Comics only play before the first game, after the run where Pickle first gets home (before the game-over card), and from the album.
- **One tap from the title screen to flying,** after the opening comic has been seen once. The How to play card (`#go2`) and the keyboard start a game through `playFromMenu()` too.
- **No new full-screen ads,** and no change to the ad rules. While a comic shows, the banner is hidden.
- **Physics, the hitbox and the difficulty are unchanged.** The thief seagull and the toy have no collision.
- **The cat never blocks or kills Pickle.** Seagulls stay out of the flight path, including the thief: it flies at y 36–58, above every gap, and is drawn behind the jars.
- **New saves:**
  - `pickleCards`: a JSON list of place ids;
  - `pickleHome`: `'1'` once the toy has been caught;
  - `pickleIntro`: `'1'` once the opening comic has started.
  - "Reset best score" leaves all three alone.
- **Commits:** author name `3UILD`, and every message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Tests:**
  - Test files go under `/private/tmp/claude-501/s/979959429055/scratchpad/story/`.
  - Run one with `bash <scratchpad>/ward/run.sh <test.js> [w h]`. Tests use `ev(code)` to run code inside the game's scope.
  - Each new test file is added to the list in `<scratchpad>/looks/suite.sh`. The whole suite must stay green; it passes 236/236 on `pacing`.

## Review Focus

1. **Damaged or odd saves.** If `pickleCards` isn't JSON, isn't a list, or holds unknown or repeated ids, the game neither crashes nor miscounts: only real place ids count. Existing players get their back-filled cards once, never again. *(Task 1 test "odd saves")*
2. **Dying while the toy is falling.**
   - After a Continue, the catch still finishes.
   - Without one, nothing is saved, and the next run starts with the seagull carrying the toy again.
   *(Task 3 test "death mid-drop")*
3. **Keys and ads while a comic shows.** Space or Enter turns the page and never starts or flaps a run behind the comic, and the banner stays hidden. *(Task 4 test "comic owns the keys")*
4. **The album on small phones.**
   - The 37 cards scroll inside the card, and nothing spills off-screen at 375×812 or 375×667.
   - It only draws pictures for cards you've collected.
   *(Task 2 test "album fits")*
5. **Postcards with Continue and the loop.**
   - A revived run keeps its count of new cards.
   - Flying past the loop doesn't win cards again.
   - The game-over line counts every card won during the run.
   *(Task 1 test "run count")*

## Builder's calls in this plan (owner to confirm at review)

- **Existing players see the opening comic once too,** the first time they tap Play after the update. They've never seen the story, and the seagull carrying the toy needs explaining. It can be skipped.
- The **beach card** is won on a run's first snort, since that's when the run "reaches" the first place.
- **Existing players** get back-filled cards only if they have played before (`pickleGames>0` or a best score above 0). A brand-new player wins the beach card on their first run, with its "New postcard!" moment.
- **The thief seagull's flight** crosses the screen left to right, about 150 px/s, in the sky above the gaps. It appears:
  - on a run's first snort;
  - at the start of each new region, while Pickle doesn't have the toy;
  - once Pickle has the toy, never again in that run.
- **The catch:**
  - When the run enters the first home-again place, the seagull flies in and lets go of the toy above Pickle.
  - The toy homes in on Pickle's mouth and is always caught within 1.5 seconds.
  - Pickle then carries it in their mouth for the rest of the run. This is drawn only, and is not part of the hitbox.
- **After a finished opening comic** (not a skipped one), its last tap starts flying straight away ("Get it back! Tap to fly"). A skip goes to the usual "Tap to snort!" screen.
- **The comics:**
  - the opening has 4 panels;
  - the ending has 2: the toy back at sunset, then home with the family and the unimpressed cat. The family are simple waving figures seen from behind, so there are no faces to name.

---

### Task 1: Postcards: winning, saving, back-fill, game-over line, robe goal

**Files:**
- Modify: `index.html`:
  - the `SHOP` robe entry (around line 183);
  - `goalHave` (line 201);
  - `reset()` (line 225);
  - `txt()` (line 288);
  - `flap()` (line 291);
  - `endRun()` (lines 304–311);
  - the zone change in `update()` (line 334);
  - the game-over card HTML (line 148);
  - startup (line 1367).
- Test: `<scratchpad>/story/c1.js`

**Interfaces:**
- Produces:
  - `const CARD_CAP` — `{[placeId]: string}`, one caption for each of the 37 ids (table below).
  - `let CARDS` — a `Set<string>` of won place ids.
  - `loadCards(): void` and `saveCards(): void`.
  - `winCard(id: string): boolean` — adds and saves; returns `true` only if the card is new.
  - `cardCount(): number` — how many ids in `CARDS` are real places in `ZONES`.
  - `let runCards` — the number of cards won this run. It's reset in `reset()` and not in `revive()`.
  - The new goal kind `'cards'`, made by `const PC=d=>({k:'cards',d,get n(){return ZONES.length}})`, alongside `G` and `R`.
  - `txt(s,x,y,c,sz,life=.8)` — gains an optional `life`.

- [ ] **Step 1: Write the failing test `story/c1.js`.** It checks:
  - "captions": every `ZONES` id has a `CARD_CAP` entry of 12–48 characters, and there are no extra keys;
  - "new player starts empty": `localStorage.clear()`, then `loadWard();loadStats();loadCards()` gives `cardCount()===0` and no `pickleCards` key written;
  - "beach on first snort": `play();flap()` gives `CARDS.has('beach')`, `runCards===1`, and a text containing `New postcard`;
  - "card on entering a place":
    - with `score=reachAt('trip')-1`, passing one jar via `update(.016)` adds `'stones'`;
    - `JSON.parse(localStorage.pickleCards)` includes `'stones'`;
    - `runCards===2`;
  - "no repeat": entering `stones` again in a new run leaves `runCards` at 1 (just the beach, when the beach was already won);
  - "run count": `revive()` mid-run keeps `runCards`;
  - "game-over line":
    - after a run that won 2 cards, `#ovC` reads `📮 2 new postcards`;
    - after one card it reads `📮 1 new postcard`;
    - after none, `#ovC` is hidden;
  - "back-fill once":
    - with `pickleBest1Hit='40'` and no `pickleCards`, `loadStats();loadCards()` owns exactly the ids whose `ZSTART<=40`: the 7 home-coast places plus `stones`, 8 cards at 5/6 points;
    - a second `loadCards()` after `CARDS.clear();saveCards()` stays empty;
  - "odd saves": `pickleCards` set to `'nope'`, `'{"a":1}'` and `'["beach","beach","nowhere",5]'` each load without throwing, with `cardCount()` 0, 0 and 1;
  - "robe needs every postcard":
    - `shopItem('outfit','robe').goal` has `k==='cards'`, `n===37` and `d==='Collect every postcard'`;
    - with 36 cards `goalUnlocks()` leaves the robe locked; with 37 it unlocks it;
    - an existing owner keeps the robe whatever their card count.

  In the same step, move the three existing checks that pin the robe to "Go all the way round" over to the new goal:
  - `looks/t1` "loop: royal robe" becomes "every postcard: royal robe";
  - `looks/t3` "robe n from route" becomes `n===ZONES.length`;
  - the `looks/t3` "labels" check ends `|Collect every postcard`.

- [ ] **Step 2: Run it.** Command: `bash <scratchpad>/ward/run.sh <scratchpad>/story/c1.js`. Expected: FAIL, because `CARD_CAP`, `loadCards` and `#ovC` don't exist yet.

- [ ] **Step 3: Implement in `index.html`:**
  - **Saves:** `loadCards` reads with `jget`, keeps only strings, and back-fills when the key is missing and `(+pickleGames>0||ST.top>0)`. It must run after `loadStats()`.
  - **Winning cards:**
    - in `flap()`, on ready→play: `if(winCard(ZONES[0].id)){runCards++;txt('📮 New postcard!',LW/2,140,'#fff',24,1.6)}`;
    - the same call goes in `update()` after `zone=z`, using `ZONES[z].id`.
  - **The robe:** its goal becomes `PC('Collect every postcard')`, and `goalHave` returns `cardCount()` for `k==='cards'`.
  - **The game-over line:** add `<p class="small hide" id="ovC" style="margin:0 0 10px;font-weight:800;opacity:1"></p>` after `#ovU`. Fill it in `endRun()`.
  - **Startup:** `loadWard();loadStats();loadCards();newLooks=goalUnlocks();…`.
  - **The captions** are exactly these:

| id | caption | id | caption |
|---|---|---|---|
| beach | Sand in places sand shouldn't be. | rockcastle | A castle on a rock. Hard to sniff. |
| harbour | So many boats. Not one for me. | horses | Two giant horses. I won the staring contest. |
| air | Very stylish. Nobody let me fly a plane. | bridge | A very red bridge. Trains go over. I flew. |
| huts | Tried every little door. All locked. | loch | Something in the water. Probably a log. |
| oldpier | This pier has seen better days. | viaduct | Steam train, hairy cows. Very dramatic. |
| palace | Someone built a palace out of onions. | columns | Stepping stones for a giant. Took them anyway. |
| nightpier | Too many lights. Not enough snacks. | cranes | Big yellow cranes. Not the bird kind. |
| stones | Big rocks in a ring. Nobody knows why. | wall | Someone built a very long wall. Hopped it. |
| crescent | Posh houses. Lovely lawn. Not allowed on it. | angel | Big metal wings. Mine are ears. Still works. |
| arch | The sea made a door and swam through it. | abbey | Spooky ruins up top. Chips down below. |
| village | Steep hill. Smelled chips. Worth it. | spires | Pointy towers and boats pushed with poles. |
| isle | A castle on an island. Wet paws. | skyline | One of these buildings looks like a pickle. |
| dragon | A dragon on the flag. Didn't see one. | bascule | The bridge opened just for me. Probably. |
| mountain | A train that climbs mountains. Show-off. | clocktower | Big clock. Still late. |
| lakes | Sat in a rowing boat. Very tiring. | cliffs | White cliffs. Nearly home. Ears tired. |
| tower | A red tower by the sea. Couldn't see the top. | wide | Home beach. Smells right. |
| waterfront | Fancy buildings. The gulls liked them too. | fort | A round fort. Didn't stop me. |
| | | town | Busy streets. Everyone pointed at the flying pug. |
| | | regency | Cream houses all in a row. Very fancy. |
| | | downs | Sunset on the hills. Best view yet. |

- [ ] **Step 4: Run `story/c1.js`.** Expected: all PASS. Then run `looks/suite.sh`. Expected: all PASS.

- [ ] **Step 5: Commit** `index.html` with the message `Postcards: one for every place, saved and counted`.

---

### Task 2: The postcard album

**Files:**
- Modify: `index.html`:
  - the title screen `.mrow` (line 137);
  - a new `#album` overlay after `#ward` (line 155);
  - the CSS next to `.wgrid` / `.wtile` (lines 116–120);
  - the wiring near the Wardrobe listeners (line 1354).
- Test: `<scratchpad>/story/c2.js`

**Interfaces:**
- Consumes: `CARD_CAP`, `CARDS`, `cardCount()` (Task 1).
- Produces:
  - `sceneShot(z:number, w:number, h:number): HTMLCanvasElement` — place `z`'s background and ground drawn as they look 420 px into the place, cropped to `w×h`. It restores `ctx`, `scrollX`, `t` and `zAt[z]` afterwards.
  - `openAlbum()`, `closeAlbum()`, `renderAlbum()`.
  - The `#albIntro` and `#albEnd` buttons. Task 4 wires their clicks.

- [ ] **Step 1: Write the failing test `story/c2.js`.** It checks:
  - "title has the album button": `#albBtn` is visible on the menu, and its text is `📮 Postcards`;
  - "opens over the title": clicking it shows `#album` and hides `#menu`;
  - "37 cards in route order": `#albGrid .atile` has 37 tiles in `ZONES` order;
  - "collected cards show picture and caption":
    - with `CARDS={beach,harbour}`, those 2 tiles have a canvas that isn't plain (≥ 20 distinct colours in its pixels) and an `.acap` equal to `CARD_CAP[id]`;
    - the other 35 have class `lock`, no canvas, and the text `?`;
  - "counter": `#albCount` reads `2 / 37 collected`;
  - "only collected pictures are drawn": counting `sceneShot` calls during `renderAlbum()` gives 2;
  - "state restored": `scrollX`, `t` and `ctx` are the same before and after `renderAlbum()`;
  - "ending button only after home": `#albEnd` is hidden without `pickleHome`, and shown with `pickleHome='1'`; `#albIntro` is always shown;
  - "album fits": at `375 812` and at `375 667`:
    - the `#album .card` rect lies inside the window;
    - `#albGrid` has `scrollHeight>clientHeight` and `overflow-y` of `auto`;
    - the Done button is inside the window;
  - "done returns to the title": `#albDone` hides `#album` and shows `#menu`.

- [ ] **Step 2: Run it.** Command: `bash <scratchpad>/ward/run.sh <scratchpad>/story/c2.js`, then the same with `375 667`. Expected: FAIL, because `#albBtn` doesn't exist.

- [ ] **Step 3: Implement.**
  - **Layout:**
    - the album card is laid out like `.wcard`;
    - its tiles are 2 columns wide, each a 150×100 canvas (300×200 backing) above a 13 px caption;
    - a locked tile is a cream card with a big `?`.
  - **`sceneShot`:** draws into one reused off-screen canvas of `LW×GH`, then `drawImage` crops the band from `GROUND-300` to `GROUND+40`.
  - **The banner** behaves as it does for the Wardrobe (`syncBanner()` on open and close).

- [ ] **Step 4: Run `c2.js` at both sizes, and the suite.** Expected: all PASS.

- [ ] **Step 5: Look at it.** Screenshot the album with every card won, and with 5 won, at 375×812. Check:
  - each picture shows its place's landmark;
  - the captions don't overflow.

  Save the shots as `<scratchpad>/story/album_all.png` and `album_some.png`.

- [ ] **Step 6: Commit** `index.html` with the message `Postcards: the album`.

---

### Task 3: The squeaky pickle, the thief seagull and the catch

**Files:**
- Modify: `index.html`:
  - `reset()` and `flap()`;
  - the zone change in `update()`;
  - `update()` (the thief and toy movement);
  - `draw()` (after `layer(bgZ)`, and after `drawPickle`);
  - new draw helpers next to `drawGull` (line 1083).
- Test: `<scratchpad>/story/s1.js`

**Interfaces:**
- Consumes: `reachAt('home')`, `zoneIndex`, `ZONES[i].rg` and `ZONES[i].leg`.
- Produces:
  - `drawToy(x:number, y:number, s:number, rot:number): void` — a plush green pickle with two dot eyes and a stitched smile, so it doesn't look like a pick-up.
  - `let thief` — `null|{x,y,ph,drop:boolean}`;
  - `let toy` — `null|{x,y,t}`, the toy in the air;
  - `let hasToy=false`;
  - `let endingDue=false` — set when the first catch ever happens; read by Task 4.
  - `startThief(drop:boolean): void`.
  - All of these are reset in `reset()`, except `endingDue`, which Task 4 clears.

- [ ] **Step 1: Write the failing test `story/s1.js`.** It checks:
  - "toy draws": `drawToy` paints at least 150 px on a 120×120 canvas, and its colours differ from `drawPk`'s;
  - "seagull on first snort": `play();flap()` gives `thief` that isn't null with `drop===false`;
  - "seagull at each new region":
    - with `thief=null`, crossing from `isle` (region 1) into `dragon` (region 2) sets `thief`;
    - crossing between two places in the same region doesn't;
  - "seagull stays above the gaps": over 3 s of `update(.016)`, `thief.y` stays in 36–58 and `thief.x` only rises;
  - "seagull is harmless":
    - with `P.y=thief.y` and `P.x=thief.x`, `update(.016)` keeps `state==='play'` and `hp` the same;
    - `gulls` stays empty;
  - "drawn behind the jars": with a draw-call log, the thief's first draw comes before the first `drawJar` draw in `draw()`;
  - "catch at home":
    - with `score=reachAt('home')-1`, passing a jar starts a `drop` thief;
    - within 3 s of `update(.016)` steps (with jars kept far away, as in `route/play.js`), `hasToy===true`;
    - a text `Got it!` is added;
    - `localStorage.pickleHome==='1'` and `endingDue===true`;
  - "second catch is quiet": with `pickleHome='1'` already saved, the catch gives `hasToy` but `endingDue===false`;
  - "no seagull once caught": crossing into the next region with `hasToy` leaves `thief` null;
  - "death mid-drop":
    - die while `toy` is in the air, so `pickleHome` isn't set;
    - then `revive()` and run `update` for 3 s, which gives `hasToy`;
    - in a fresh run with no revive, `endRun()` leaves `pickleHome` unset, and the next run has `hasToy===false`;
  - "carried toy is drawn only": with `hasToy`, the hitbox maths (`hitJar` radius 14 at `P.x+5`) is unchanged, and `draw()` paints the toy near `P.x+26`.

- [ ] **Step 2: Run it.** Expected: FAIL, because `drawToy` isn't defined.

- [ ] **Step 3: Implement.**
  - **The flight:** the thief moves at 150 px/s on screen, from x −50 to `LW+60`, at y 36–58 with a bob. It's drawn at 0.8 scale with `drawToy` in its beak, unless it has dropped it.
  - **The drop:** a `drop` thief lets go when `thief.x>=P.x+40`. The toy then moves towards `(P.x+26,P.y+4)`, faster as it goes, and must arrive by 1.5 s.
  - **On the catch:** `hasToy=true`, `toy=null`, `txt('Got it!',P.x+20,P.y-50,'#ffd23f',30,1.4)`, `sfx.cheer()` and `haptic(20)`. Save `pickleHome`; if it wasn't already `'1'`, set `endingDue=true`.
  - **When the seagull appears:**
    - region changes call `startThief(false)` when `!hasToy`;
    - entering the zone with `leg==='home'` calls `startThief(true)` instead.
  - **Where it's drawn:** the seagull and the falling toy are drawn right after `layer(bgZ)`; the carried toy after `drawPickle`, rotated with `P.rot`.
  - **Daily Dash** (stage 5) will skip the catch; leave no hook for it now.

- [ ] **Step 4: Run `s1.js`, `route/play.js` and the suite.** Expected: all PASS.

- [ ] **Step 5: Look at it.** Take screenshots at 375×812 of:
  - the thief over the beach;
  - the drop above Pickle;
  - Pickle carrying the toy.

  Save them as `<scratchpad>/story/thief.png`. Check:
  - the thief is small, behind the jars and above the gaps;
  - the toy reads as a toy, not as a pick-up.

- [ ] **Step 6: Commit** `index.html` with the message `Story: the thief seagull and the squeaky pickle`.

---

### Task 4: The comics: opening, ending and replays

**Files:**
- Modify: `index.html`:
  - a new `#comic` overlay and its CSS;
  - the `#start` and `#go2` listeners and the keydown handler (lines 1306–1313);
  - the end of `endRun()`;
  - `syncBanner()` (line 1293);
  - `frame()` (line 1220);
  - the album buttons (Task 2).
- Test: `<scratchpad>/story/s2.js`

**Interfaces:**
- Consumes: `drawToy`, `endingDue` (Task 3); `#albIntro`, `#albEnd`, `openAlbum` (Task 2); `drawPickle`, `drawCat(x,y,s,pose)`, `drawGull`, `sceneShot`.
- Produces:
  - `const COMICS` — `{intro:[{s:string, d:(k)=>void}], ending:[…]}`;
  - `openComic(name:'intro'|'ending', after:()=>void)`;
  - `comicNext()` and `closeComic(skipped:boolean)`;
  - `let comicOpen=false`;
  - `playFromMenu()`.

- [ ] **Step 1: Write the failing test `story/s2.js`.** It checks:
  - "first Play opens the story":
    - with `localStorage.clear()`, clicking `#start` shows `#comic` and keeps `state==='menu'`;
    - `localStorage.pickleIntro==='1'`;
    - `#comicT` reads `A perfect day at the beach…`;
  - "panels in order": three `comicNext()` calls step the captions through `SQUAWK! The squeaky pickle!` → `One mighty snort…` → `Get it back!`;
  - "last tap flies": one more `comicNext()` hides `#comic`, and gives `state==='play'` and `P.vy<0`;
  - "skip goes to ready":
    - in a fresh start, clicking `#comicSkip` hides `#comic` with `state==='ready'`;
    - `pickleIntro` is saved;
  - "one tap after the first time": with `pickleIntro='1'`, clicking `#start` gives `state==='ready'` with `#comic` hidden; the same goes for `#go2`, and for Space on the menu;
  - "comic owns the keys": while `#comic` shows, a Space `keydown` advances the panel, and `state` stays `'menu'` until the last panel;
  - "banner hidden": with a stub `ads` and `bannerUp` tracking, `syncBanner()` wants no banner while `comicOpen`;
  - "ending after the first catch":
    - set `endingDue=true`, then `die()` and wait 950 ms;
    - `#comic` shows `Got it back!` and `#over` is hidden;
    - two `comicNext()` calls then hide `#comic`, show `#over`, and leave `endingDue===false`;
  - "no ending otherwise": a normal death shows `#over` straight away;
  - "replays from the album":
    - `#albIntro` opens the intro, and closing it returns to `#album`;
    - with `pickleHome='1'`, `#albEnd` opens the ending;
  - "panels draw": every panel's `d` paints the comic canvas with ≥ 20 distinct colours, and no two panels are pixel-identical.

- [ ] **Step 2: Run it.** Expected: FAIL, because `#comic` doesn't exist.

- [ ] **Step 3: Implement.**
  - **The overlay:** `#comic` is a `.ov` with a `.card`, holding:
    - a `<canvas id="comicC" width="640" height="480">` shown at 320×240;
    - `<p id="comicT">` in Lilita One at 24 px;
    - a small "Tap to carry on" hint;
    - a `linkbtn` `#comicSkip` reading `Skip`.

    Tapping the card turns the page.
  - **Drawing:** `frame()` redraws the current panel each frame while `comicOpen`, so the panels can move gently.
  - **The panels:**
    - intro:
      1. `A perfect day at the beach…` — the beach scene via `sceneShot`, Pickle sitting next to the toy;
      2. `SQUAWK! The squeaky pickle!` — a big seagull with the toy in its beak;
      3. `One mighty snort…` — Pickle lifting off with snort puffs;
      4. `Get it back!` — Pickle flying towards the seagull, small in the distance;
    - ending:
      1. `Got it back!` — Pickle with the toy, over the downs at sunset (`sceneShot(zoneIndex('downs'),…)`);
      2. `Home at last. The cat is not impressed.` — a lit front door at sunset, with the family as simple figures seen from behind, waving: no faces, no names. Pickle sits in front with the toy and pink hearts, as in `drawFamilyCard`, and `drawCat(…,'lick')` sits beside them, looking away.
  - **Starting a game:**
    - `playFromMenu()`: if `pickleIntro` isn't `'1'`, save it, then `openComic('intro',…)`; otherwise `play()`;
    - after the intro: when finished, `play();flap()`; when skipped, `play()`.
  - **The ending:** at the end of `endRun()`, if `endingDue`, set `endingDue=false`, keep `#over` hidden, and run `openComic('ending',()=>{$('over').classList.remove('hide');syncBanner()})`.
  - **The keyboard:** while `comicOpen`, keydown calls `comicNext()` and returns.
  - **The banner:** `syncBanner` adds `&&!comicOpen` to `want`.
  - **Sound:** each new panel plays `sfx.pick()`, and the ending's last panel plays `sfx.cheer()`.

- [ ] **Step 4: Run `s2.js` and the suite.** Expected: all PASS.

- [ ] **Step 5: Look at it.** Make a sheet of all 6 panels at 375×812 and save it as `<scratchpad>/story/comics.png`. Check:
  - each panel reads without its caption;
  - nothing is cut off;
  - no text other than the caption appears.

- [ ] **Step 6: Commit** `index.html` with the message `Story: opening and ending comics`.

---

### Task 5: Notes, full check and build

**Files:**
- Modify: `CLAUDE.md`.
- Test: the full suite and `route/names.sh`.

- [ ] **Step 1: Update `CLAUDE.md`:**
  - **Screens:** add the album and the comics.
  - **Wardrobe:** the robe's goal is now "Collect every postcard" (`cards`).
  - **A new "Story and postcards" bullet**, covering:
    - the save keys (`pickleCards`, `pickleHome`, `pickleIntro`);
    - that `winCard()` fires on zone changes and on the first snort;
    - when the thief appears;
    - that the catch happens at `reachAt('home')`;
    - that captions live in `CARD_CAP` keyed by place id, so every new place needs one;
    - that comics never play during a run.
- [ ] **Step 2: Run the full suite and the name check.** Commands: `bash <scratchpad>/looks/suite.sh` and `bash <scratchpad>/route/names.sh`. Expected: `PASS n / n` and `PASS NAMES CLEAN`.
- [ ] **Step 3: Run a whole-route play-through.** Extend `route/play.js` to also check, while flying the full route:
  - `hasToy` becomes true right after entering `wide`;
  - `cardCount()===37` at the end;
  - there are no errors.

  Run it. Expected: PASS.
- [ ] **Step 4: Build.** Command: `npm run build && npx cap sync`. Expected: exit code 0.
- [ ] **Step 5: Commit** `CLAUDE.md` with the message `Story and postcards: notes`.
