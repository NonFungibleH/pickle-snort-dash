# Launch Prep Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The story opens on Brighton Pier and plays on a player's first open; there's a new splash screen; full-screen ads come every 2nd restart; and Remove ads comes with an exclusive outfit.

**Architecture:** Everything lives in the single-file game `index.html`: the comic (`COMICS`, `openComic`), startup at the end of the main script, the ads (`again()`, `INTER_EVERY`), the purchase (`setNoAds`, `buyNoAds`, `restoreNoAds`, `updIap`) and the wardrobe (`SHOP`, `renderWard`, `wardTap`, `drawOutfitMore`). The splash is rendered from the game's own drawing code by a new script, then turned into native resources with `@capacitor/assets`.

**Tech Stack:** Vanilla JS and canvas in `index.html`; Capacitor 9 (`@capacitor/assets` 4); tests are headless-Chrome page tests run by `$S/ward/run.sh`.

**Spec:** `docs/superpowers/specs/2026-12-10-launch-prep-design.md`

`$S` = `/private/tmp/claude-501/s/979959429055/scratchpad`. A test file sets `window.__test=async(ev,ok)=>{…}`. Run one with `bash $S/ward/run.sh $S/<dir>/<t>.js` (prints PASS/FAIL lines). Run the full suite with `bash $S/looks/suite3.sh` (prints `PASS N / N`), plus `$S/feel/t1…t9` and `bash $S/route/names.sh`.

## Global Constraints

- Story copy, exactly:
  - Page 1: "A sunny walk on Brighton Pier with her favourite toy, the squeaky pickle."
  - Page 2: "SQUAWK! A cheeky seagull swoops down and steals it!"
  - Pages 3–4 and the ending: unchanged.
- "Brighton Pier" may appear only in the page-1 story caption. Function names, ids and comments stay generic (for example `cPier`).
- Don't name the cat or the family. No emoji on screen. Obstacles are never called jars.
- Ads never during play. Full-screen ads: `INTER_EVERY=2`; `INTER_AFTER_GAMES=3` and `INTER_GAP=90e3` are unchanged.
- The supporter outfit is the **Superstar suit**, id `superstar`, in the Outfit tab. (Ruling: the spec's name, "Golden pickle suit", is already taken by the `goldsuit` postcard reward.) It's owned only while `noAds` is true and is hidden when there's no store (`IAP` null, as on the web).
- Purchase copy:
  - Settings label: "Remove ads + Superstar suit"
  - Game-over link: "Remove ads + Superstar suit · " + `iapPrice`
  - Bought: "Thanks! Ads removed. Superstar suit unlocked!"
  - Restored: "Ads removed. Superstar suit unlocked!"
  - The wardrobe tile line: "Comes with Remove ads"
- Old saves survive: `pickleIntro`, `pickleOwned` and `pickleWear` keep their formats.
- Commit as 3UILD (`git -c user.name=3UILD -c user.email=3uild@users.noreply.github.com commit`), with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never `--force`. Push `main` at the end so the PWA updates.
- Leave the untracked `ios/App/App.xcodeproj/project.xcworkspace/xcshareddata/swiftpm/` alone. No app rebuild.

## Review Focus

1. **A player who closes the app mid-story** has `pickleIntro` set on open, so they won't see it again. That's acceptable, and it's how the story already works. Pin it: the story doesn't come back on reload after Skip (Task 1).
2. **A purchase refund while wearing the suit:** Pickle must fall back to her default outfit on the next `iapCheck`, with no blank or broken drawing (Task 4).
3. **An old save that has `superstar` in `pickleOwned` but no Remove ads** (for example a restored backup): it must not count as owned (Task 4).
4. **Web players:** they must never see the Superstar tile or any purchase copy (Task 4).
5. **The comic at first open on a short screen (375 × 667):** the caption and Skip must stay on screen (Task 2, visual check).

---

### Task 1: The story plays on first open; Play no longer shows it

**Files:**
- Modify: `index.html`: `playFromMenu` (about line 3056), `COMICS.intro` (about line 3046), and the end of the main script (`loadWard();loadStats();giveGift();…`).
- Modify: `$S/ward/run.sh` and `$S/daily/runlong.sh`: inject `<script>try{localStorage.setItem('pickleIntro','1')}catch(e){}</script>` right after `<head>`, unless `FRESH=1` is set. With `FRESH=1`, inject `localStorage.clear()` instead.
- Test: `$S/launch/t1.js` (new). Update `$S/story/s2.js` and `$S/story/fix.js`.

**Interfaces:**
- Produces: `firstOpen()`. If `localStorage.pickleIntro!=='1'`, it sets `pickleIntro='1'` and `pickleHow='1'`, then calls `openComic('start',…)`. Closing the comic (finish or Skip) shows `#menu` with `state==='menu'` and calls `updDailyBtn()`. It's called once at the end of startup.
- `playFromMenu()` becomes `daily=false; playPicked()`. `COMICS.intro` is removed.

- [ ] **Step 1: Update the harness and write `$S/launch/t1.js` (run with `FRESH=1`)**
  - `ok('story opens on first open', vis('comic') && ev('comicName')==='start' && ev('comicI')===0)`
  - `ok('first page is the pier', $('comicT').textContent==="A sunny walk on Brighton Pier with her favourite toy, the squeaky pickle.")`. This stays FAIL until Task 2.
  - After four `comicReadyAt=0;comicNext()` calls: `ok('ends on the home screen', !vis('comic') && vis('menu') && ev('state')==='menu')`
  - `ok('saves seen', localStorage.pickleIntro==='1' && localStorage.pickleHow==='1')`
  - `$('play').click()` (or the Play button's id) → `ok('Play goes straight to the run', !vis('comic') && ev('state')==='ready')`
  - `ev('firstOpen()')` → `ok('not shown again', !vis('comic'))`
  - Reset `pickleIntro`, call `firstOpen()`, click `#comicSkip` → `ok('skip lands on home', vis('menu') && ev('state')==='menu')`
  - `ok('banner hidden during the story', …)`, with the same check as `story/s2.js` line 23.
- [ ] **Step 2: Run it.** `FRESH=1 bash $S/ward/run.sh $S/launch/t1.js`. Expected: FAIL on "story opens on first open".
- [ ] **Step 3: Implement `firstOpen()` and simplify `playFromMenu()`. Remove `COMICS.intro`.**
- [ ] **Step 4: Update the old story tests.**
  - `story/s2.js`: "first Play opens the story" becomes "first Play goes straight to ready".
  - `story/fix.js`: the double-tap-on-Play check now calls `firstOpen()` twice and expects `comicName==='start'` and `comicI===0`.
- [ ] **Step 5: Run.** `FRESH=1 bash $S/ward/run.sh $S/launch/t1.js`. Expected: everything passes except "first page is the pier". Then run `bash $S/looks/suite3.sh`. Expected: `PASS N / N`.
- [ ] **Step 6: Commit** `index.html`: "Story plays on first open, straight after the splash; Play starts the run".

### Task 2: The story starts on the pier

**Files:**
- Modify: `index.html`: `COMICS.start[0]` and `[1]` (about line 3036); a new `cPier()` beside `cdraw`/`cbg`.
- Modify: `$S/route/names.sh`: also drop the one line matching `^ \{s:'A sunny walk on Brighton Pier` before the name grep, and fail if more than one line matches.
- Test: `$S/launch/t2.js` (new), `$S/launch/t1.js`.

**Interfaces:**
- Produces: `cPier()`, which draws the comic backdrop in comic coordinates (320 × 240 after `cdraw`'s 2× transform):
  - a sunny sky and the sea
  - the pier's wooden deck across the lower third, with railings and lamp posts
  - the helter-skelter and the domed pier building behind
- Page 1: `cPier()`, then Pickle walking with the toy (`cpug(…, true)`).
- Page 2: `cPier()`, then the gull flying off with the toy (`cgull(…, true)`) and Pickle looking up.

- [ ] **Step 1: Write `$S/launch/t2.js`**
  - Page 1 and page 2 captions match the Global Constraints exactly.
  - Render each page to an image with `drawComic()`. Check each has at least 20 distinct colours, and that page 1 differs from the old beach page (compare to a `cdraw` of `cbg(0)`, with at least 30% of pixels changed).
  - `ok('names check allows only the caption', …)`: run `bash $S/route/names.sh` separately and expect `PASS NAMES CLEAN`.
- [ ] **Step 2: Run.** Expected: FAIL on the captions.
- [ ] **Step 3: Implement `cPier()` and the two pages, and update `names.sh`.** Match the style of the existing comic pages: flat shapes, soft shading, the game's palette, vivid but warm.
- [ ] **Step 4: Run** `t2`, `FRESH=1 … t1`, `names.sh` and the suite. Expected: all PASS. Screenshot both pages at 375 × 667 and 500 × 812, and check that Skip and the caption are visible.
- [ ] **Step 5: Commit**: "Story: Pickle's walk on the pier and the seagull's swoop". Also update CLAUDE.md: the Story paragraph, and the "No names anywhere" rule's exception for the page-1 caption.

### Task 3: Full-screen ads every 2nd restart

**Files:**
- Modify: `index.html` line 2833 (`INTER_EVERY=3` → `2`); CLAUDE.md's Ads paragraph ("every 3rd restart" → "every 2nd restart").
- Test: `$S/launch/t3.js` (new). Use `__mkAds` from `$S/iap/fakes.js`; prepend it to the test file, as `iap/t2.js` does.

- [ ] **Step 1: Write `$S/launch/t3.js`.** Set `ads=__mkAds()`, `interReady=true`, `lastFullAd=0` and `pickleGames='9'`. Before each `again()`, re-arm with `interReady=true; lastFullAd=0`. Check:
  - `ok('ad on 2nd Again', window.__inter===1)` after two `again()` calls (each followed by `flap(); die()`).
  - `ok('next on 4th', window.__inter===2)` after two more.
  - With `pickleGames='2'`: `ok('none in first 3 games', __inter unchanged)`.
  - With `lastFullAd=Date.now()`: `ok('90 s gap kept', unchanged)`.
- [ ] **Step 2: Run.** Expected: FAIL on "ad on 2nd Again".
- [ ] **Step 3: Change `INTER_EVERY` to 2.**
- [ ] **Step 4: Run** `t3` and `iap/t1`. Expected: PASS.
- [ ] **Step 5: Commit**: "Ads: full-screen ad every 2nd restart".

### Task 4: The Superstar suit comes with Remove ads

**Files:**
- Modify: `index.html`:
  - `SHOP.outfit`: add `{id:'superstar',n:'Superstar suit',sup:true}`.
  - `drawOutfitMore`: add the `superstar` case.
  - `loadWard`, `setNoAds`, `buy`, `wardOrder`, `renderWard`, `wardTap`, `buyNoAds`, `restoreNoAds`, `updIap`.
- Test: `$S/launch/t4.js` (new). Update `$S/iap/t2.js` for the new copy, plus the `ward/t3` and `looks/t1` outfit-order lists.

**Interfaces:**
- Produces: `syncSup()`.
  - When `noAds` is true, it adds `superstar` to `W8.owned`.
  - When `noAds` is false, it removes it, and if `W8.wear.outfit==='superstar'` it deletes that key so the default outfit shows.
  - It saves with `saveWard()`, and is called from `setNoAds()` and at the end of `loadWard()`.
- The `sup:true` item:
  - `buy()` returns `'locked'` for it.
  - `wardOrder` ranks it like a goal item (3) and leaves it out when `!IAP`.
  - When not owned, `renderWard` shows the `lock` class with the line "Comes with Remove ads".
  - `wardTap` on it, when not owned, previews it and calls `buyNoAds()`.
- On success, `buyNoAds` and `restoreNoAds` also put on `superstar` (`wear('outfit','superstar')`) and use the copy in the Global Constraints.
- Look: a gold sequin jumpsuit with a pink star on the chest and twinkling sparkles. It must be visibly different from `goldsuit`.

- [ ] **Step 1: Write `$S/launch/t4.js`.** Use `__mkIap` and the `fresh()` helper copied from `iap/t2.js`. Check:
  - `ok('web: no superstar tile', !document.querySelector('#wardGrid [data-id=superstar]'))`, after `fresh(null)` and `renderWard('outfit')`.
  - With the store: `ok('tile locked with the line', tile has class lock && /Comes with Remove ads/.test(tile.textContent))`
  - `ok('cannot buy with pickles', ev("W8.bank=9999;buy('outfit','superstar')")==='locked')`
  - Tap the tile: `ok('tap buys Remove ads', ev('noAds')===true && W8.owned.has('superstar') && wear.outfit==='superstar')`, and `ok('message', txt('iapMsg')==='Thanks! Ads removed. Superstar suit unlocked!')`
  - `ok('refund takes it off', after iapCheck with owned:false → !owned && wearing('outfit')!=='superstar')`
  - Set `localStorage.pickleOwned` to include `superstar` with no `pickleNoAds`, then `loadWard()`: `ok('old save without purchase not owned', !W8.owned.has('superstar'))`
  - `ok('restore unlocks', … txt('iapMsg')==='Ads removed. Superstar suit unlocked!')`
  - `ok('labels', txt('iapLbl')==='Remove ads + Superstar suit' && txt('ovNoAds')==='Remove ads + Superstar suit · £2.99')`
  - `ok('suit draws, unlike goldsuit', pixel diff ≥ 25% between drawOutfit('superstar') and drawOutfit('goldsuit') on a 120 px canvas)`
- [ ] **Step 2: Run.** Expected: FAIL on the first store check.
- [ ] **Step 3: Implement it** as in the Interfaces block.
- [ ] **Step 4: Update `iap/t2.js`** (`'Remove ads · £2.99'` → the new copy; `'Thanks! Ads removed'` → the new copy) and the wardrobe order lists. Run `t4`, `iap/t1–t3`, `ward/*` and the full suite. Expected: all PASS.
- [ ] **Step 5: Commit**: "Remove ads comes with the Superstar suit". Also update CLAUDE.md's Remove ads paragraph.

### Task 5: The splash screen

**Files:**
- Create: `scripts/make-splash.sh`. It renders the splash from `index.html` in headless Chrome, using the same inject-and-dump-dom method as `$S/ward/run.sh`, and writes `assets/splash.png` and `assets/splash-dark.png` (identical, 2732 × 2732).
- Then run `npx @capacitor/assets generate --iconBackgroundColor '#b8deff' --splashBackgroundColor '#b8deff' --splashBackgroundColorDark '#b8deff'`, which updates the native splash resources in `android/` and `ios/`.

**Interfaces:**
- Produces: `drawSplash(k)`, added to `index.html` next to `shareCard`. It draws on a 2732 × 2732 context:
  - A plain `#b8deff` fill.
  - "Pickle's Dash" in `'Lilita One'` at about 300 px: white fill, `#22381a` stroke, line width about 48, centred at y≈1180.
  - `drawPickleSit` centred at x=1366, with its bottom at y≈1700, about 700 px tall, overlapping the lower part of the title.
  - Everything kept within the central 1100 px width, so it survives a phone's portrait crop (2732 × 9 / 19.5 ≈ 1260 px wide).
- The script waits for `document.fonts.load("300px 'Lilita One'")` before drawing.

- [ ] **Step 1: Write `$S/launch/t5.js`.** Draw `drawSplash` to a 2732 canvas and check:
  - `ok('plain sky edges', the four corner 50 px blocks are all #b8deff ±2)`
  - `ok('content in the safe width', no non-sky pixel in columns <800 or >1932)`
  - `ok('pug in the middle', non-sky pixels exist around (1366,1500))`
- [ ] **Step 2: Run.** Expected: FAIL ("drawSplash is not defined").
- [ ] **Step 3: Implement `drawSplash` and `scripts/make-splash.sh`, run the script, then run `@capacitor/assets generate`.**
- [ ] **Step 4: Run `t5`, then look at `assets/splash.png`** and a 1290 × 2796 centre crop. The title must be readable and Pickle in front. Check `git status`: the only changes should be in `assets/`, the splash and icon resources, and `scripts/`. Nothing in the untracked swiftpm folder.
- [ ] **Step 5: Commit**: "New splash: Pickle sitting in front of the title".

### Task 6: Finish

- [ ] Run the full suite, `$S/feel/t1…t9`, `$S/launch/t1–t5` and `names.sh`. Expected: everything passes.
- [ ] `git push origin main`, then check the live site serves `function firstOpen` and `function cPier`.
