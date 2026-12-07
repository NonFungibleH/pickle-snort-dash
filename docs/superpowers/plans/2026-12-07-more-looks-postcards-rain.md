# More looks, postcards, pickle rain and fixes: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (owner chose inline building last batch). Steps use checkbox (`- [ ]`) syntax.

**Goal:** Ship the second round of tester feedback in `index.html` (plus `lib/leaderboard.js`), then rebuild both phone apps.

**Architecture:** single-file canvas game. New items extend `SHOP` and the per-slot drawers. Postcards come back as a Scrapbook overlay that stores place ids in `pickleCards`. Pickle rain is one roll per run, made with `cRand`. Each fix sits in the code it touches.

**Tech Stack:** vanilla JS canvas, Capacitor 6, Vercel serverless + Redis.

**Spec:** `docs/superpowers/specs/2026-12-07-more-looks-postcards-rain-design.md`

## Global Constraints
- **No names:** the cat, the family and the home coast are never named. Landmark names appear only in `CARDS` and the Scrapbook / postcard pop-ups. `route/names.sh` must still pass; teach it the allowed postcard names.
- **Gameplay:** no change to physics, hitbox or difficulty. Ads never during play.
- **Saves and ids:** old saves survive. Item ids and place ids are fixed forever.
- **Daily Dash:** identical for everyone, so every new gameplay roll uses `cRand`/`gRand`.
- **Wording:** a player never sees the word "jar".
- **Commits:** author `3UILD`. Every message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Tests:** scratchpad `S=/private/tmp/claude-501/s/979959429055/scratchpad`, run with `ward/run.sh`. New files go in `$S/fb2/`. Each new test file is added to `looks/suite.sh`.

## Review Focus
1. **An old save with `pickleCards`** holding home and trip ids from the first postcard version: trip cards are kept and home ids are ignored. Pinned in Task 6.
2. **Leaving a run with ✕ during a Continue, or in Daily Dash:** no score is sent, the bank is updated once, and the Daily go stays used. Pinned in Task 3.
3. **Pickle rain over a place change or treat power:** the rain pickles still fall through open air and nothing else changes. Pinned in Task 5.
4. **The leaderboard at 100 entries** on a 375×667 screen: the list scrolls and the card's buttons stay reachable. Pinned in Task 4.
5. **A second run after dying:** the first scenery frame matches the first run's. Pinned in Task 1.

---

### Task 1: Small fixes (same start, wording, settings, home layout)
**Files:** `index.html`. **Test:** `$S/fb2/t1.js`.
- [ ] Write the tests:
  - `'same start'`: `reset()` sets `scrollX===0`, and `zAt` is reset to the run's start. Two runs in a row give the same `bgZ` pixels in the first frame.
  - `'no jar wording'`: the visible text of all overlays, plus `COMICS`, the cat lines, the share text and the tips, contains no `/\bjars?\b/i`. The page `<meta name=description>` also contains no "jar".
  - `'not a single pickle'`: the cat line at score 0 is `'Not a single pickle.'`.
  - `'no reset button'`: `#resetBest` and `#resetMsg` are gone.
  - `'story buttons'`: `#settStory` reads `'▶ Watch'`, and at 375 px its rect doesn't overlap its label's rect.
  - `'home layout steady'`: the bounding rects of `#start`, `#dailyBtn` and `#wardBtn` are the same after switching Easy ↔ Standard, with a best score in one mode only.
- [ ] Run: FAIL. Implement. Run: PASS. Commit "Same start every run, no jar wording, tidier settings and home screen".

### Task 2: Story captions and the Daily Dash card
**Files:** `index.html`. **Test:** `$S/fb2/t2.js`.
- [ ] Write the tests:
  - `'intro captions'` and `'ending captions'`: they equal the spec's six strings exactly.
  - `'caption fits'`: at 320×568 each caption's box has no overflow (`scrollHeight<=clientHeight+1`).
  - `'daily card first time'`: on a fresh save, tapping `#dailyBtn` shows `#dailyInfo` with the spec text and a Play button. Play starts a daily run, and `pickleDailySeen='1'` is set.
  - `'daily card when spent'`: with 0 goes left, tapping the button shows the card without Play.
  - `'spent label'`: the sub-label is `'New course tomorrow'`.
- [ ] Run: FAIL. Implement. Run: PASS. Commit "Fuller story captions; Daily Dash explains itself".

### Task 3: Exit and pause during play
**Files:** `index.html`. **Test:** `$S/fb2/t3.js`.
- [ ] Write the tests:
  - `'exit shown in play'`: `#exitBtn` is visible in state `play`/`ready` and hidden on the menu.
  - `'exit does not flap'`: a pointerdown on `#exitBtn` leaves `P.vy` unchanged.
  - `'pause freezes'`: after tapping ✕, `state==='pause'`, and 30 `update` frames leave `P.y` and `scrollX` unchanged.
  - `'resume'`: Resume returns to `play`.
  - `'menu banks once'`: with `pickles=7` and bank 10, Menu gives bank 17 and `pickleGames` +1. No score is submitted (spy on `submitScore`), and the menu is shown.
  - `'daily go stays used'`: in a daily run, Menu leaves `goesLeft` as it was after the start.
- [ ] Run: FAIL. Implement. Run: PASS. Commit "Pause and exit button during play".

### Task 4: Every score on the leaderboards
**Files:** `lib/leaderboard.js` (`top` returns 100), `index.html`. **Test:** `$S/fb2/t4.js` and the server test `node $S/daily/server.mjs` (update its expectations to 100).
- [ ] Write the tests:
  - `'shows all'`: given a fake board of 60 entries, the board list renders 60 rows.
  - `'scrolls'`: at 375×667 the list is a scroll container, and the card's Again button is in view.
  - `'own entry highlighted'`: the row matching the last submitted initials and score has class `me`.
  - `'title board'`: the title's mini board keeps its height and scrolls.
- [ ] Run: FAIL. Implement. Run: PASS, and the server test passes. Commit "Leaderboards show every score".

### Task 5: Pickle rain
**Files:** `index.html`. **Test:** `$S/fb2/t5.js`.
**Produces:** `rain` state `{at, t, left}`, `RAIN_N=25`, `RAIN_S=6`, `RAIN_P=.2`.
- [ ] Write the tests:
  - `'about one in five'`: over 2000 `reset()`s with `cRand` seeded from 2000 different days, rain is set in 17–23%, at points 15–60.
  - `'shower'`: forcing rain at the next point spawns `RAIN_N` falling pickles over `RAIN_S` s. Each is collected for +1 🥒, and `"It's raining pickles! 🥒"` shows.
  - `'once a run'`: there's never a second shower.
  - `'harmless'`: a rain pickle overlapping a jar never causes a hit, and physics constants are unchanged (`GRAV`, flap, `JW`, `SPACING`).
  - `'daily same rain'`: two daily runs on the same day rain at the same point.
  - `'first rain tip'`: `tipOnce('rain', …)` fires once.
- [ ] Run: FAIL. Implement. Run: PASS. Commit "Pickle rain: a rare shower of bonus pickles".

### Task 6: Postcards and the Scrapbook
**Files:** `index.html`, `$S/route/names.sh` (allow the ten names inside `CARDS` only). **Test:** `$S/fb2/t6.js`.
**Produces:** `CARDS=[{z:'stones',n:'Stonehenge'},…]` (ten entries, spec order), `loadCards()`, `saveCards()`, `winCard(zid)`, `openScrap()`, `renderScrap()`, and a goal kind `cards`.
- [ ] Write the tests:
  - `'ten cards'`: `CARDS` matches the spec's ids and names.
  - `'collect on reach'`: entering `stones` in a run adds `'stones'` to `pickleCards`, shows `'📮 Postcard: Stonehenge!'`, and lists it on the game-over card. A second visit adds nothing new.
  - `'home gives none'`: reaching `beach`, `harbour`, `wide` or `downs` adds nothing.
  - `'old save'`: `pickleCards=['beach','stones','arch']` loads as `stones,arch`.
  - `'scrapbook'`: `#scrapBtn` on the title opens `#scrap` with 10 tiles. Collected tiles show "Greetings from <name>" and a scene canvas, missing ones show "?", and the count reads "2 / 10".
  - `'knight goal'`: collecting all ten unlocks `knight`.
  - `'names stay in cards'`: `route/names.sh` passes.
- [ ] Run: FAIL. Implement. Run: PASS. Commit "Postcards from famous landmarks, kept in a Scrapbook".

### Task 7: 18 new looks
**Files:** `index.html`. **Test:** `$S/fb2/t7.js`, and update the order expectations in `ward/t3`, `looks/t1`, `looks/t4` and `fb/t4`.
- [ ] Write the tests:
  - `'all new items'`: every id, price and goal in the spec table exists in its tab, and all ids are unique.
  - `'drawn'`: the same pixel check as fb/t9 for each new item. For the jet pack, the pack and flame particles both draw.
  - `'hood only without hat'`: the frog eyes and cat ears draw with no hat, and no extra pixels appear above the head when a hat is worn.
  - `'knight is a goal'`: `buy('outfit','knight')==='locked'`.
- [ ] Run: FAIL. Implement each drawing. Run: PASS. Look at an icon sheet. Commit "18 new looks: fairy, hot dog, marshmallow, frog, ginger cat, jet pack and more".

### Task 8: Preview picture, Pickle centre stage
**Files:** `share-pug.png`. **Test:** look at it.
- [ ] Render the picture with `$S/pwa/og.sh` and a new `$S/fb2/og3.js`, following spec §6.
- [ ] Read the PNG and check that she's centred and about 85% of the height, and that the title reads behind her. Commit "Preview picture: Pickle centre stage".

### Task 9: Wrap-up and rebuild
- [ ] Run the full suite, `node $S/daily/server.mjs`, `route/names.sh` and `npm run build`. All must pass.
- [ ] Update the `CLAUDE.md` bullets: wardrobe, postcards/Scrapbook, rain, pause, leaderboard, Daily Dash card, and settings. Commit "Notes for the second feedback batch".
- [ ] Final whole-branch review, then one fix pass.
- [ ] Ask the owner to OK the merge and push. After the push, run `npx cap sync`, `cd android && ./gradlew assembleDebug`, and an `xcodebuild` simulator build of `ios/App/App.xcworkspace`. Report the results.
