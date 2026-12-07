# Tester Feedback Batch Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship the 11 tester-feedback changes: no postcards, longer places, pickles as clear money, short first-time help, a clear treat shield, carrots from the cat, gherkin-looking pickles, a Christmas tab, about 20 new items, and a sitting pug on the share picture and icon.

**Architecture:** All game changes are in the single file `index.html`. The canvas sprites are drawn in code, and saves live in localStorage. Pictures are made by rendering the game's own drawing code in headless Chrome. Each task is one commit on branch `feedback`, with a headless-Chrome test file in the scratchpad.

**Tech Stack:** Vanilla JS + canvas, Capacitor 9 (`@capacitor/assets` for native icons), headless Chrome tests (`ward/run.sh`).

**Spec:** `docs/superpowers/specs/2026-12-07-tester-feedback-design.md`

## Global Constraints

- Everything stays in `index.html`; sprites drawn in code. No new dependencies.
- **No names:** never name the cat, the family or any real place, in the UI or in code comments. `route/names.sh` must print `PASS NAMES CLEAN` after every task.
- No change to physics, hitbox, jar gaps or the difficulty curve (`diff()`, `GRAV`, flap, `JW`, `SPACING`).
- No new ads, no ad-limit changes, ads never during play. No server changes.
- **Daily Dash:** every player gets the same run on the same day. New gameplay rolls use `gRand()`/`grnd()` (jars) or the seeded cat stream `cRand()` (cat visits and what she throws), never `Math.random`. Looks-only randomness may use `Math.random`.
- **Saves must survive:**
  - `pickleBank`, `pickleOwned`, `pickleWear`, `pickleStats`, the best scores, `pickleDaily`, `pickleIntro` and `pickleHome` keep their meaning.
  - New keys: `pickleTips` (JSON array of tip ids) and `pickleHow` (`'1'`).
  - `pickleCards` is left in storage, unused.
- Item ids are fixed forever; never reuse an id.
- Commit author `3UILD`. Every commit message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Keep `CLAUDE.md` true: each task updates the bullets its change makes stale.

**Test conventions** (scratchpad `S=/private/tmp/claude-501/s/979959429055/scratchpad`):
- A test file defines `window.__test=async(ev,ok)=>{…}`. `ev(str)` evaluates inside the game's scope; `ok(name,cond,info)` records the result.
- Run one file with `bash $S/ward/run.sh $S/fb/tN.js [w h]` (prints PASS/FAIL lines). Use `bash $S/daily/runlong.sh` when a test needs more than 30 s of virtual time.
- New test files go in `$S/fb/`. Add each to the list in `$S/looks/suite.sh`, before `ward/t1`.
- Full suite: `bash $S/looks/suite.sh` (prints `PASS N / N`). Run it in the background; headless Chrome sometimes hangs, so kill and rerun if no output for 2 minutes.
- When an existing test fails because its expected behaviour was meant to change (listed per task), update its expectation. Any other failure is a bug.

## Review Focus

1. **An existing player's save after the update.** They keep their bank, owned items and what they wear, including a Royal robe already owned. They don't get the first-launch comic or the How to play card again. Pinned in Task 1 and Task 5.
2. **Wearing a Christmas item stays worn after closing and reopening the game.** The item must survive `loadWard`/`wearing()`, which only recognise ids in their own slot's tab today. Pinned in Task 8.
3. **A Daily Dash run is still identical everywhere** once the cat also throws carrots: same visit jars and the same treat/carrot order for the same day. Pinned in Task 7.
4. **A carrot thrown while treat power is on, or into the last gap before a place change,** is still catchable and never lands inside a jar. Pinned in Task 7.
5. **The wardrobe at 320 px wide** with 6 tabs: all tabs reachable, nothing cut off. Pinned in Task 8.

---

### Task 1: Postcards out

**Files:**
- Modify: `index.html`. Remove:
  - `#album` and `#albBtn` and their CSS;
  - `CARD_CAP`, `CARDS`, `loadCards`/`saveCards`, `winCard`, `cardCount`, `renderAlbum`, `openAlbum`/`closeAlbum`, `runCards` and the "📮 New postcard!" texts;
  - the postcard line on the game-over card and the postcard picture in sharing;
  - `PC` (the goal type).
- Modify: `CLAUDE.md`, the story-and-postcards bullet.
- Test: `$S/fb/t1.js`. Expected changes in old tests: `story/c1`, `story/c2`, `story/fix`, `story/s2`, `daily/t1`, `daily/t2`, `daily/fix`, `dbl/t1`, `looks/t1`, `looks/t3` and `route/play` lose their postcard assertions. Remove those assertions, and leave everything else in those files as it is.

**Interfaces:**
- Produces: Settings rows `#settStory` ("▶ Watch the story", always shown) and `#settEnd` ("▶ Watch the ending", shown only when `localStorage.pickleHome==='1'`). Each opens `openComic(name, cb)`, and `cb` re-opens `#settings`.
- Produces: the Royal robe `goal:G('games',50,'Play 50 games')`.

- [ ] **Step 1: Write `fb/t1.js`** with these tests:
  - `'no postcards'`: `!document.getElementById('album')&&!document.getElementById('albBtn')&&typeof CARDS==='undefined'&&!document.body.innerHTML.includes('📮')`
  - `'robe goal'`: `shopItem('outfit','robe').goal.d==='Play 50 games'&&shopItem('outfit','robe').goal.n===50`
  - `'robe kept'`: set `pickleOwned` to `["robe"]` and `pickleWear` to `{"outfit":"robe"}`, run `loadWard()`; expect `W8.owned.has('robe')&&wearing('outfit')==='robe'`
  - `'story in settings'`: open Settings: `#settStory` is visible and `#settEnd` is hidden; with `pickleHome='1'` and Settings reopened, `#settEnd` is visible; clicking `#settStory` gives `comicOpen===true&&comicName==='intro'`
  - `'run with old postcards'`: set `pickleCards` to `'["beach"]'`, `flap()`, cross into the next place (`score=ZSTART[1]-1`, pass a jar); no error, and the texts have no 📮
- [ ] **Step 2: Run** `bash $S/ward/run.sh $S/fb/t1.js`. Expected: FAIL on all five.
- [ ] **Step 3: Implement.** Remove the postcard code listed under Files. Add `#settStory`/`#settEnd` to the `#settings` card, wired as described under Interfaces. Change the robe's goal.
- [ ] **Step 4: Run** `fb/t1.js`. Expected: 5 PASS. Then run the suite and update the old tests listed under Files. Expected: `PASS N / N`.
- [ ] **Step 5: Run** `route/names.sh` (expected `PASS NAMES CLEAN`), update CLAUDE.md, and commit: `git commit -m "Postcards out; the story moves to Settings; Royal robe for 50 games"`

### Task 2: Pickles that look like pickles

**Files:**
- Modify: `index.html`, `drawPk` (non-heart, non-treat branch). The How to play icon (`data-i="pk"`) and `wardIcon` use it already, so no separate change there.
- Test: `$S/fb/t2.js`, plus a picture check.

**Interfaces:**
- Produces: `drawPk(p)` draws a gherkin. `drawPkIcon(x,y,s)` draws the same gherkin at scale `s` with no bobbing; it is used by Task 10 and the How to play card.

- [ ] **Step 1: Write `fb/t2.js`.** Draw one pickle on a blank 80×80 canvas at its centre with `ctx` swapped in. Test `'gherkin shape'`: the bounding box of pixels with alpha > 128 is at least 1.8× as tall as wide, or as wide as tall, along the rotated long axis. Measure it on an unrotated `drawPkIcon`. Test `'lime not jar green'`: the average colour of opaque pixels has G > 150 and G > R + 40, which is brighter than the jar green `#3f6b2a`. Test `'white outline'`: at least 20 near-white pixels (R, G and B > 230) with alpha > 128 border the shape.
- [ ] **Step 2: Run it.** Expected: FAIL (today's pickle is a round bean, 8×14).
- [ ] **Step 3: Implement the gherkin.**
  - Shape: an elongated, slightly curved body, about 9×24 game px, lime `#8fd14f` to `#5fae3a`.
  - A 2 px white outline, 4–6 lighter wart dots, a brown-green stalk nub at one end and a highlight streak.
  - Keep the soft glow circle behind it, and a twinkle: a small 4-point star that pulses with `t`.
  - Tilt it 0.5 rad, as now.
- [ ] **Step 4: Run** `fb/t2.js` (3 PASS) and the full suite. Take a screenshot of a run with pickles on screen: `bash $S/story/shot.sh <setup that spawns 3 pks near the pug> $S/fb/pk.png 375 812`. Look at it: a pickle must not read as a small jar.
- [ ] **Step 5: Commit:** `"Pickles look like little gherkins"`

### Task 3: Longer places

**Files:**
- Modify: `index.html`, the `ZONES` literal. Keep only these 14 ids, in this order, each with `len:15`:
  `beach, harbour, stones, arch, dragon, mountain, rockcastle, bridge, columns, angel, spires, clocktower, wide, downs`.
  Keep each entry's other fields unchanged, with `leg:'trip'` on stones and `leg:'home'` on wide as now. Leave the other places' `bg…`/`gr…` functions in the file unused, as the spec says.
- Modify: `CLAUDE.md`, the route/zones bullet.
- Test: `$S/fb/t3.js`. Expected changes in old tests: route tests that assert place counts, `ZLOOP`, specific dropped ids or 5–6 jar lengths (`route/t1`–`t7`, `route/pace`, `route/play`, `route/scenes`, `looks/t3`, `story/c1`, `story/s1`, `daily/t1`, `ward/chk1` if run). Update the numbers to the new route.

- [ ] **Step 1: Write `fb/t3.js`** with these tests:
  - `'14 places'`: `ZONES.length===14&&ZONES.every(z=>z.len===15)&&ZLOOP===210`
  - `'two per region'`: for each rg from 0 to 6, `ZONES.filter(z=>z.rg===rg).length===2`, with the regions in non-decreasing order
  - `'goals move'`: `reachAt('trip')===30&&reachAt('home')===180`
  - `'comic places exist'`: `zoneIndex('harbour')>=0&&zoneIndex('downs')>=0`
  - `'place lasts 15 jars'`: in a run, pass jars one at a time from score 0. `zone` stays 0 through 14 jars and becomes 1 at the 15th.
  - `'daily starts at region'`: for 7 consecutive days `d`, `ZONES[zoneFor(ZSTART[ZONES.findIndex(z=>z.rg===dailyRegion(d))])].rg===dailyRegion(d)`
- [ ] **Step 2: Run it.** Expected: FAIL (`ZONES.length===37`).
- [ ] **Step 3: Edit the `ZONES` literal** as listed under Files.
- [ ] **Step 4: Run** `fb/t3.js` (6 PASS), the suite (updating the expected tests), and `route/names.sh`.
- [ ] **Step 5: Commit:** `"Each place lasts 15 jars; the route keeps two places per region"`

### Task 4: Pickles are money; affordable items first

**Files:**
- Modify: `index.html`:
  - `updBank()`;
  - the game-over line in `endRun` (around `$('ovP')…' saved'`) and the Double pickles line in `doubleUp`;
  - `renderWard`, `#wardBtn`, `#ovWard`, and CSS for `.badge`.
- Test: `$S/fb/t4.js`. Expected changes in old tests: `ward/t1`, `ward/t2`, `ward/t3` and `dbl/t1` assert "saved" text and grid order. Update those strings and that order.

**Interfaces:**
- Produces: `spendText(n)` returns `'🥒 '+n+' to spend'`.
- Produces: `canBuyNew()` returns a boolean: true when any priced item that isn't owned (non-goal, `p>0`) in any tab costs `p<=W8.bank`.
- Produces: `wardOrder(tab)` returns the `SHOP[tab]` items, sorted. Task 8 extends it for the Christmas tab.
- Produces: `updBadge()` toggles class `badge` on `#wardBtn` and `#ovWard` from `canBuyNew()`. It is called from `updBank()`, from `endRun`, from `closeWard`, and after buying.

- [ ] **Step 1: Write `fb/t4.js`** with these tests:
  - `'title bank'`: with `W8.bank=130` and `updBank()`, `#menuBank` text === `'🥒 130 to spend'`; with bank 0 it is `''`
  - `'wardrobe bank'`: after `openWard()`, `#wardBank` === `'🥒 130 to spend'`
  - `'game over line'`: a run with `pickles=12` and a bank of 100 gives `#ovP` === `'+12 🥒 · 112 to spend'`
  - `'badge when affordable'`: bank 20 with only pink owned gives the `badge` class on `#wardBtn` (Blue costs 15); bank 0 gives no badge
  - `'can buy line'`: when `canBuyNew()`, the game-over card shows `#ovBuy` with text `'You can buy something new!'`, otherwise `#ovBuy` is hidden
  - `'affordable first'`: bank 130 in the outfit tab gives the tile order (`data-id`) `jumper,raincoat,hivis,lifejacket,tutu,cape,robe,dino,gherkin`, and the first two tiles' price text is `'Buy · 🥒 80'` and `'Buy · 🥒 120'`. After buying the jumper (bank 50), the order starts with `jumper` (worn), then `raincoat`.
  - `'owned order'`: with owned `[pink,blue,green]` and blue worn, the collar tab order starts `blue` (worn), then `pink,green` (owned, in list order), then the affordable ones
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement.**
  - The tile order rule from the spec: buy-now cheapest first, then owned (worn first), then too expensive cheapest first, then goals. `#ovBuy` is a small `<p>` under `#ovP`.
  - The badge is a coral dot at the top-right of the button: `.badge::after`, 10 px, `#ff6f8e`, with a white 2 px ring.
- [ ] **Step 4: Run** `fb/t4.js` (7 PASS) and the suite.
- [ ] **Step 5: Commit:** `"Pickles read as money to spend; affordable looks come first"`

### Task 5: Short How to play, first-launch card and first-time tips

**Files:**
- Modify: `index.html`:
  - the `#howto` card markup (3 lines);
  - `drawIcons` (icons `pug`, `pk`, `heart`);
  - `playFromMenu`, `showHow` and the `#go2` handler;
  - a new `tipOnce`.
- Test: `$S/fb/t5.js`. Expected changes in old tests: `story/s2`, `story/fix`, `daily/t2` and `daily/t3` set `pickleIntro` and may count How to play lines; also set `pickleHow='1'` where they assume no card.

**Interfaces:**
- Produces: `tipOnce(id,text)` returns a boolean. If `id` isn't in `pickleTips`, it shows `text` as big outlined text (size 30, white, `life` 2.2) at `LW/2, 150`, saves the id and returns true. Otherwise it returns false. Ids are `'bird'`, `'treat'` and `'carrot'`. Task 6 uses `'treat'` and Task 7 uses `'carrot'`.
- Produces: `howFirst` (a boolean). When true, `#go2` starts the run with `play()` instead of `playFromMenu()`.

- [ ] **Step 1: Write `fb/t5.js`** with these tests:
  - `'three lines'`: `#howto li` count is 3. The texts, with spaces collapsed, are:
    - `'Tap to snort up. Fly through the gaps.'`
    - `'Grab pickles 🥒 and spend them on clothes in the Wardrobe.'`
    - `'One bump and it's over. Easy mode gives you 5 lives.'`
  - `'first launch shows card once'`: clear localStorage, click `#start`, finish the comic (`closeComic(false)`). Then `#howto` is visible and `state==='menu'||state==='ready'`. Click `#go2`, and `state==='ready'`. Return to the menu and click `#start`: `#howto` stays hidden and `state==='ready'`.
  - `'old player no card'`: with `pickleIntro='1'` and no `pickleHow`, click `#start`: `state==='ready'` and `#howto` stays hidden.
  - `'skip comic still shows card'`: on a fresh launch, skip the comic (`closeComic(true)`), and `#howto` is visible.
  - `'tip once'`: `tipOnce('bird','Dodge the birds!')===true`, then calling it again returns `false`. `JSON.parse(localStorage.pickleTips)` includes `'bird'`, and `texts.some(m=>m.s==='Dodge the birds!')`.
  - `'bird tip on first bird'`: set `pickleTips` to `'[]'`, start a run and push a gull (the same way `newJar` does). The next update gives `texts` containing `'Dodge the birds!'`.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement.**
  - The card text is exactly as tested, with icons pug, pk and heart.
  - First-launch flow: Play opens the intro comic. When the comic closes (skipped or finished), and `pickleHow` isn't `'1'`, set `pickleHow='1'` and `howFirst=true`, then show `#howto`. Otherwise call `play()` as now.
  - The bird tip fires when a gull is first created during play.
- [ ] **Step 4: Run** `fb/t5.js` (6 PASS) and the suite.
- [ ] **Step 5: Commit:** `"Three-line How to play, shown once after the intro; first-time tips"`

### Task 6: Treat shield bubble and countdown bar

**Files:**
- Modify: `index.html`: the `power>0` drawing in `draw()` (replace the glow and ring) and the treat pickup in `update` (call `tipOnce`).
- Test: `$S/fb/t6.js`.

**Interfaces:**
- Consumes: `tipOnce` (Task 5).
- Produces: the constant `POWER_S=5`, used wherever `power=5` is set today, and `drawShield()`.

- [ ] **Step 1: Write `fb/t6.js`** with these tests:
  - `'bar shrinks'`: in play, set `power=5` and draw. Sample a row of the canvas 8–14 px under the score's baseline (game y≈100). The gold run (R > 220, G > 170, B < 120) is about `LW*.6` wide. At `power=2.5` it is about half that, and at `power=0` it is gone (±6 px).
  - `'bubble'`: with `power=3`, pixels on a circle of radius 44 around `P` are tinted gold/white (alpha changes compared with `power=0`).
  - `'first treat tip'`: with an empty `pickleTips`, collecting a treat gives `texts` containing `'Treat! Nothing can hurt Pickle for 5 seconds'`. A second treat doesn't add it again.
  - `'still invincible'`: with `power=3`, put the pug inside a jar. `state` stays `'play'`, as before.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement.**
  - The bubble is a gold-white circle of radius about 44 around the pug, with a moving shine arc. It flickers when `power<1`.
  - The bar sits at game y=100, centred, `LW*.6` wide, 10 px tall and rounded. It has a dark track, and the gold fill width is `power/POWER_S`.
- [ ] **Step 4: Run** `fb/t6.js` (4 PASS) and the suite.
- [ ] **Step 5: Commit:** `"Treat shield bubble, countdown bar and a first-time explainer"`

### Task 7: The cat throws carrots

**Files:**
- Modify: `index.html`:
  - the cat visit in `update` (`catCd`, around line 375);
  - the cat throw (around line 382), and a `carrot` pickup in the `pks` filter;
  - `drawPk` dispatches to a new `drawCarrot`;
  - `reset()` resets `catN=0`.
- Modify: `CLAUDE.md`, the cat bullet.
- Test: `$S/fb/t7.js`. Expected changes in old tests: `story/c1`, `story/s1` and `route/play` assume the 25–35 gap; update them to 18–26.

**Interfaces:**
- Consumes: `tipOnce` (Task 5), `cRand` (existing).
- Produces: `catN`, the visit counter. Odd visits (1st, 3rd…) throw a treat and even visits throw a carrot. Also `p.carrot` pickups worth `CARROT_PK=5`.

- [ ] **Step 1: Write `fb/t7.js`** with these tests:
  - `'alternates'`: drive 4 cat visits (set `catCd=1` and pass a jar, then wait until `cat.done`). The thrown pickups are `treat,carrot,treat,carrot`.
  - `'carrot worth 5'`: catching a carrot raises `pickles` by 5 and pops a `'+5'` text.
  - `'first carrot tip'`: with an empty `pickleTips`, the first catch shows `'Carrot! Worth 5 🥒'` once.
  - `'visit gap'`: over 200 `cRand` draws, the gap after a visit is always between 18 and 26 jars inclusive.
  - `'daily same carrots'`: two Daily Dash runs on the same `runDay`, each passing 80 jars, give identical arrays of the jar numbers where the cat visits and what she throws.
  - `'carrot in open air'`: for each throw, the carrot's resting point is not inside any jar rectangle (`x` within the jar's width and `y` outside the gap ±10). Run this with `power=3` too.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement.**
  - The carrot uses the same throw path as the treat, with `{carrot:true}` instead of `{treat:true}`. The cat gap becomes `18+(cRand()*9|0)`.
  - `drawCarrot`: an orange tapered carrot about 26 px long, with 3 green leaf fronds, darker ridge lines and the soft glow. The commit 48e6364 `drawCarrot(k,x,y,s)` can be a starting point.
  - A carrot counts toward `pickles` (so the bank and `runPk` get it through `endRun` as today). It does not count toward `runTreats`.
- [ ] **Step 4: Run** `fb/t7.js` with `runlong.sh` (6 PASS) and the suite.
- [ ] **Step 5: Commit:** `"The cat throws carrots, worth 5 pickles, alternating with treats"`

### Task 8: Christmas tab

**Files:**
- Modify: `index.html`:
  - `SHOP` gets an `xmas` list, with a slot `s` on each item;
  - `shopItem`, `buy`, `wear`, `wearing`, `loadWard` and `wardOrder` learn about slots;
  - `#wardTabs` gets a 🎄 tab;
  - `drawHat`/`drawOutfit`/`drawCollar`/`drawTrail` (or the existing per-slot drawers) learn the new ids;
  - `wardIcon` draws them.
- Modify: `CLAUDE.md`, the wardrobe bullet.
- Test: `$S/fb/t8.js`.

**Interfaces:**
- Produces: `SHOP.xmas`, with exactly these ids:
  - `{id:'santahat',n:'Santa hat',p:60,s:'hat'}`
  - `{id:'elfhat',n:'Elf hat',p:60,s:'hat'}`
  - `{id:'scarf',n:'Snowman scarf',p:80,s:'collar'}`
  - `{id:'jingle',n:'Jingle bell collar',p:90,s:'collar'}`
  - `{id:'antlers',n:'Reindeer antlers',p:120,s:'hat'}`
  - `{id:'xjumper',n:'Christmas jumper',p:150,s:'outfit'}`
  - `{id:'tinsel',n:'Tinsel trail',p:160,s:'trail'}`
  - `{id:'elf',n:'Elf costume',p:180,s:'outfit'}`
  - `{id:'santa',n:'Santa suit',p:200,s:'outfit'}`
- Produces: `slotOf(tab,id)` returns `it.s||tab`. `itemFor(slot,id)` finds the item in `SHOP[slot]`, or in `SHOP.xmas` with `s===slot`. `wearing(slot)` and `loadWard` validate with `itemFor`. `buy(tab,id)` and `wear(tab,id)` write `W8.wear[slotOf(tab,id)]`.

- [ ] **Step 1: Write `fb/t8.js`** with these tests:
  - `'xmas tab'`: `#wardTabs button[data-c=xmas]` exists, and rendering it gives 9 tiles
  - `'buy santa suit'`: with bank 300, tap `santa`. The bank becomes 100, `W8.wear.outfit==='santa'` and `wearing('outfit')==='santa'`.
  - `'worn after reload'`: after `saveWard()` then `loadWard()`, `wearing('outfit')==='santa'` and `wearing('hat')` is unchanged.
  - `'swaps slot'`: wearing `antlers` while `bobble` is owned and worn gives `wearing('hat')==='antlers'`.
  - `'drawn'`: for each xmas id, `wardIcon` on a blank canvas puts at least 30 more opaque pixels than the bare pug icon. That check is how we know the item is drawn.
  - `'tabs fit 320'`: at a 320 px wide window (`run.sh fb/t8.js 320 640`), every `#wardTabs button`'s `getBoundingClientRect().right` is at most the card's right edge, or the tab bar scrolls (`scrollWidth>clientWidth`) and every tab can be reached with `scrollIntoView`.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement.**
  - The tab is labelled `🎄 Xmas` with `aria-label="Christmas"` and sits first in `#wardTabs`, so it's seen. (The spec says "Christmas 🎄"; the shorter label keeps six tabs usable on a phone.)
  - The tab bar scrolls sideways if it doesn't fit.
  - Draw each item in the existing style:
    - Santa hat: red with a white trim and bobble.
    - Elf hat: green with a bell.
    - Antlers: brown, plus a red nose dot on the pug's nose.
    - Christmas jumper: red with a white zig-zag and a tree.
    - Santa suit: red with a white trim and a black belt.
    - Elf costume: green with a red collar and buttons.
    - Scarf: red and white stripes.
    - Jingle collar: red, with gold bells.
    - Tinsel: gold and red sparkle particles.
- [ ] **Step 4: Run** `fb/t8.js` at the default size and at 320×640 (6 PASS), and the suite. Screenshot the wardrobe on the Christmas tab with the Santa suit on, and look at it.
- [ ] **Step 5: Commit:** `"Christmas tab: Santa, elf, reindeer, jumper, scarf, bells, tinsel"`

### Task 9: More outfits and accessories

**Files:**
- Modify: `index.html`: `SHOP` entries, the per-slot drawers and `wardIcon`.
- Test: `$S/fb/t9.js`.

**Interfaces:** append to the existing tabs (ids fixed):
- `hat`:
  - `{id:'cap',n:'Baseball cap',p:70}`
  - `{id:'bucket',n:'Bucket hat',p:80}`
  - `{id:'hardhat',n:'Hard hat',p:100}`
  - `{id:'bunny',n:'Bunny ears',p:130}`
  - `{id:'unicorn',n:'Unicorn horn',p:200}`
  - `{id:'halo',n:'Halo',p:240}`
- `specs`:
  - `{id:'nerdy',n:'Nerdy glasses',p:50}`
  - `{id:'skigoggles',n:'Ski goggles',p:90}`
  - `{id:'pixel',n:'Pixel shades',p:140}`
- `outfit`:
  - `{id:'hoodie',n:'Hoodie',p:100}`
  - `{id:'dungarees',n:'Dungarees',p:130}`
  - `{id:'bee',n:'Bee costume',p:200}`
  - `{id:'tux',n:'Tuxedo',p:250}`
  - `{id:'astronaut',n:'Astronaut suit',goal:G('score',100,'Score 100')}`
- `collar`:
  - `{id:'daisy',n:'Daisy chain',p:40}`
  - `{id:'pearls',n:'Pearl necklace',p:120}`
  - `{id:'medal',n:'Gold medal',goal:G('score',40,'Score 40')}`
- `trail`:
  - `{id:'leaves',n:'Leaves',p:120}`
  - `{id:'minipk',n:'Mini pickles',p:180}` (uses `drawPkIcon` from Task 2)
  - `{id:'fireworks',n:'Fireworks',p:260}`

- [ ] **Step 1: Write `fb/t9.js`** with these tests:
  - `'all new items'`: every id above exists in its tab with that price or goal, and every id across `SHOP` is unique
  - `'drawn'`: the same pixel check as Task 8, for each new hat, specs, outfit and collar id. For each new trail, spawn its particles for 1 s and check that more than 5 particles exist.
  - `'goal unlocks'`: with `ST.top=40`, `goalUnlocks()` includes `medal`. With `ST.top=100` it includes `astronaut`.
  - `'old save fine'`: an old `pickleOwned` gives the same owned set, with the new items not owned.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement** each drawing in the existing style.
- [ ] **Step 4: Run** `fb/t9.js` (4 PASS) and the suite. Screenshot each tab and look at it.
- [ ] **Step 5: Commit:** `"20 new looks: caps, ears, halo, specs, hoodie to tuxedo, daisy chain, pearls, medal, trails"`

### Task 10: Sitting pug on the share picture and app icon

**Files:**
- Modify: `index.html`: add `drawPickleSit(x,y,s)`, a front-facing sitting pug in the `drawPickle` palette. Update the `og:image`/`twitter:image` URLs to the new file.
- Create: `share-pug.png` (1200×630). Delete: `share-card.png`. Update `.capacitorignore` to the new name.
- Replace: `assets/icon-only.png`, `assets/icon-foreground.png` (1024×1024) and `app-icons/icon-180.png`, `icon-192.png`, `icon-512.png`.
- Regenerate the native icons: `npx @capacitor/assets generate --iconBackgroundColor '#8fd3f4'` (Android and iOS icon files only; check `git status` afterwards and keep only icon changes). This is generated output, so it gets no test.
- Test: `$S/fb/t10.js`, plus a look at the pictures.

**Interfaces:**
- Produces: `drawPickleSit(x,y,s,wear=false)`, where `(x,y)` is the bottom-centre of the sitting pug and `s` is the scale (s=1 is about 70 game px tall). With `wear=true` it draws the current `W8.wear` hat and specs. The share picture and icon use the default `false`.

- [ ] **Step 1: Write `fb/t10.js`.** Test `'sitting pug drawn'`: `drawPickleSit(100,180,2)` on a blank 200×200 canvas puts at least 3000 opaque pixels, with a bounding box taller than wide. Test `'tags point to new picture'`: `og:image` and `twitter:image` end in `/share-pug.png`, and `share-card.png` isn't in the page.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement `drawPickleSit`.** She sits on her haunches with the front legs straight, the body as a pear shape, the head on top with the black mask, ears, eyes with shine, tongue out, the pink collar, and the curled tail visible at the side.
- [ ] **Step 4: Render the pictures** with the scratchpad script `$S/pwa/og.sh` and a new setup `$S/fb/og2.js`:
  - **Share picture:** the seaside scene, then "Pickle's Dash" (outlined, size 150, `#ffe27a`, centred at y≈210), then `drawPickleSit` large and centred so she overlaps the bottom half of the title (her head top at about y=150, sitting on the sand at y≈560). Add 3–4 gherkins around her and the tagline pill bottom-right. Save it as `share-pug.png`.
  - **Icon:** a 1024 square with the sky and grass (as now). The sitting pug fills about 70% of the height, centred. "Pickle's Dash" goes behind her only if it reads at 48 px (render at 48 px and look). If it doesn't, the icon is the pug only.
  - Export `icon-only.png`, then `icon-foreground.png` (the pug only, transparent, inside the centre 66% safe zone). Make the 180/192/512 PNGs with `sips -z`.
- [ ] **Step 5: Look at all the pictures** (Read each PNG), run `fb/t10.js` (2 PASS), the suite and `route/names.sh`, then commit: `"Sitting pug: new share picture and app icon"`

### Task 12: Free looks and a starting gift (run after Task 10, before Task 11)

**Files:**
- Modify: `index.html`:
  - `SHOP` prices: `party`, `cap`, `round`, `nerdy`, `jumper`, `blue`, `green`, `daisy` and `bubbles` get `p:0`;
  - `loadWard` adds every `p:0` id to `owned`;
  - the wardrobe tile price text shows `'Free'` for an unworn `p:0` item;
  - the gift on load, and `#giftMsg` on the title.
- Modify: `CLAUDE.md`, the wardrobe bullet.
- Test: `$S/fb/t12.js`. Expected changes in old tests: `fb/t4` (orders, badge), `ward/t1`–`t3` and `dbl/t1`, wherever they assume those items cost pickles or a bank of 0 on a fresh save. Update those expectations.

**Interfaces:**
- Produces: `FREE_IDS`, derived from `SHOP` (every item with `p===0`). `GIFT=100`. The localStorage flag `pickleGift='1'`.

- [ ] **Step 1: Write `fb/t12.js`** with these tests:
  - `'free owned'`: after clearing storage and calling `loadWard()`, every one of the 10 ids (including `pink`) is owned. With an old `pickleOwned=["bobble"]`, the result is still `bobble` plus all 10.
  - `'free label'`: in the hat tab, the party tile's price text is `'Free'` when not worn and `'On'` when worn
  - `'gift once'`: on a fresh save, after the startup code (`loadWard();giveGift()`), `W8.bank===100` and the flag is set. Running `giveGift()` again leaves it at `100`. An old save with bank 50 and no flag gives `150` once.
  - `'gift message'`: after the gift, `#giftMsg` is visible on the title with text `'🎁 100 🥒 to start you off! Spend them in the Wardrobe'`. It is hidden after `openWard()`, and it stays hidden after the title is shown again.
  - `'free not counted as buyable'`: `canBuyNew()` ignores items that are already owned, including the free ones.
- [ ] **Step 2: Run it.** Expected: FAIL.
- [ ] **Step 3: Implement.** `giveGift()` runs once at startup after `loadWard()`. The message stays until the first time the wardrobe is opened, so store `pickleGiftSeen='1'` when it's dismissed.
- [ ] **Step 4: Run** `fb/t12.js` (5 PASS), then the suite with the expected test updates.
- [ ] **Step 5: Commit:** `"More free looks and 100 pickles to start with"`

### Task 11: Wrap-up

- [ ] **Step 1:** Run the full suite, `node $S/daily/server.mjs` (8/8), `route/names.sh` and `npm run build`. Expected: all green.
- [ ] **Step 2:** Update the `CLAUDE.md` bullets not already updated: postcards, route, cat, wardrobe and pictures. Commit: `"Notes for the tester feedback batch"`
