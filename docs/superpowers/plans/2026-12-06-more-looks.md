# More looks (stage 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish the extra looks on the `more-looks` branch: journey goals worked out from the route, five Wardrobe tabs, goal progress on locked tiles, and a visual check of every item.

**Architecture:** Everything is in `index.html`. The catalogue (`SHOP`), lifetime stats (`ST`), `goalUnlocks()` and every drawing are already built and tested (commits 98cc0f0 and 9cac73b). This plan:
- makes the three journey goals read their score from `ZONES`, so stage 2's new route moves them automatically;
- adds the Specs and Outfits tabs to the existing Wardrobe overlay;
- adds progress text to locked tiles.

**Tech Stack:** Plain JS in one HTML file. Tests run in headless Chrome through `/private/tmp/claude-501/s/979959429055/scratchpad/ward/run.sh <test.js> [w h]`, which injects `window.__ev` (direct eval, so it reaches block-scoped consts) and prints PASS/FAIL lines.

**Spec:** `docs/superpowers/specs/2026-12-06-journey-story-design.md` (section "The extra looks"), building on `docs/superpowers/specs/2026-12-06-more-looks-design.md`.

## Global Constraints
- **Looks only:** no change to physics, hitbox, difficulty or score.
- **No real place names** in the UI or in code comments. Journey goal labels, exactly: `Head off on the trip`, `Make it back home`, `Go all the way round`.
- **Tab labels, exactly:** `Hats`, `Specs`, `Outfits`, `Collars`, `Trails`, with `data-c` values `hat`, `specs`, `outfit`, `collar`, `trail`.
- **Locked tile text, exactly:** `🔒 <goal label> · <have>/<n>`, for example `🔒 Play 100 games · 47/100`. `have` is capped at `n`.
- **No pop-ups.** Unlocks are still announced only on the game-over card.
- **Existing saves carry over:** `pickleBank`, `pickleOwned`, `pickleWear` and `pickleStats`.
- **Commits:** author `3UILD`, on branch `more-looks`. Merge into main only when the owner says so.
- **Ruling (planning):** the royal robe keeps `Go all the way round` in this stage. Its `Collect every postcard` goal moves to stage 3, where postcards are built. Shipping it now would show a goal nobody can work towards.

## Review Focus
1. **A 320px-wide phone:** all five tabs fit on one row, with nothing cut off or overflowing. *(Task 2 test)*
2. **Browsing the Wardrobe:** the preview of a tile must not stick. After `renderWard`, `wearPeek` is null, and the in-game Pickle wears only what was chosen. *(Task 2 test)*
3. **A brand-new player:** locked tiles read `0/n`, never `NaN` or `undefined`. *(Task 2 test)*
4. **Long goal labels** such as `Collect 1000 pickles · 0/1000` wrap inside the tile at 320px, without stretching the grid sideways. *(Task 2 screenshot)*
5. **New outfits** (the cape behind the body, the dino and gherkin onesies) on the menu, the game-over card and the 1080x1350 share picture: they're drawn the right way round and in the right place. *(Task 3 screenshots)*

---

### Task 1: Journey goals follow the route

**Files:**
- Modify: `index.html`:
  - the `ZONES` list (about line 375): add `leg:'trip'` to the `bgStones` entry and `leg:'home'` to the `bgWide` entry;
  - the explorer, cape and robe entries in `SHOP` (lines 179 and 182);
  - a new `reachAt` beside `zoneFor` (about line 399).
- Test: `/private/tmp/claude-501/s/979959429055/scratchpad/looks/t3.js`

**Interfaces:**
- Produces:
  - `reachAt(at:'trip'|'home'|'loop'):number`:
    - `'trip'` is the `ZSTART` of the first zone with `leg==='trip'`;
    - `'home'` is the same for `leg==='home'`;
    - `'loop'` is `ZLOOP`.
  - Journey goals stay `k:'score'` and gain `at`. Their `n` becomes a getter returning `reachAt(this.at)`, so `goalHave`, `goalProgress` and `goalUnlocks` don't change.
- Stage 2 relies on this: re-ordering or resizing `ZONES` moves the goals with it, as long as `leg` stays on the first trip zone and the first home-again zone.

- [ ] **Step 1: Write the failing test** in `looks/t3.js`:
  ```js
  ok('trip starts at 35', ev("reachAt('trip')")===35, ev("reachAt('trip')"));
  ok('home at 105', ev("reachAt('home')")===105, '');
  ok('loop at 140', ev("reachAt('loop')")===140, '');
  ok('explorer n from route', ev("shopItem('hat','explorer').goal.n")===ev("reachAt('trip')"), '');
  ok('cape n from route', ev("shopItem('outfit','cape').goal.n")===ev("reachAt('home')"), '');
  ok('robe n from route', ev("shopItem('outfit','robe').goal.n")===ev("reachAt('loop')"), '');
  ok('labels', ev("[shopItem('hat','explorer'),shopItem('outfit','cape'),shopItem('outfit','robe')].map(i=>i.goal.d).join('|')")==='Head off on the trip|Make it back home|Go all the way round', '');
  ```
- [ ] **Step 2: Run it and check it fails.** Run `bash .../ward/run.sh .../looks/t3.js`. Expected: `ERROR ReferenceError: reachAt is not defined`.
- [ ] **Step 3: Implement** `reachAt`, the two `leg` flags, and the getter-based goals.
  - Check that the startup call to `goalUnlocks()` runs after `ZSTART`/`ZLOOP` are set. If not, move only that call later.
- [ ] **Step 4: Run t3, then the existing suites,** and check they pass:
  - `looks/t1.js` and `looks/t2.js`;
  - `ward/t1.js`, `t2.js`, `t3.js`, `t5.js` and `flow.js`;
  - `iap/t1.js`, `t2.js` and `t3.js`.

  Expected: every line PASS. `looks/t1.js` still expects the cape at 105 and the robe at 140, which is right for today's route.
- [ ] **Step 5: Commit:** `More looks: journey goals read their score from the route`.

### Task 2: Five tabs, and progress on locked tiles

**Files:**
- Modify: `index.html`:
  - the `#wardTabs` markup (line 154);
  - the tab and tile CSS (lines 118-122);
  - the locked-tile text in `renderWard` (about line 1101).
- Test: `/private/tmp/claude-501/s/979959429055/scratchpad/looks/t4.js`

**Interfaces:**
- Consumes: `goalProgress(it):{have,n}` (already built); `reachAt` from Task 1, through the `n` getter.
- Produces: no new functions. `renderWard(tab)` accepts all five slot keys.

- [ ] **Step 1: Write the failing test** in `looks/t4.js`:
  ```js
  // tabs
  ok('five tabs', [...document.querySelectorAll('#wardTabs button')].map(b=>b.dataset.c+':'+b.textContent).join()==='hat:Hats,specs:Specs,outfit:Outfits,collar:Collars,trail:Trails', '');
  ev('openWard()'); document.querySelector('#wardTabs [data-c="outfit"]').click();
  ok('outfit tiles', document.querySelectorAll('#wardGrid .wtile').length===9, '');
  // progress text
  localStorage.clear(); localStorage.setItem('pickleGames','47'); ev('loadWard();loadStats();renderWard("outfit")');
  const dino=document.querySelector('.wtile[data-id="dino"] .wp').textContent;
  ok('dino progress', dino==='🔒 Play 100 games · 47/100', dino);
  ok('aria has progress', document.querySelector('.wtile[data-id="dino"]').getAttribute('aria-label')==='Dino onesie, 🔒 Play 100 games · 47/100', '');
  localStorage.clear(); ev('loadWard();loadStats();renderWard("outfit")');
  ok('new player 0/n', document.querySelector('.wtile[data-id="cape"] .wp').textContent==='🔒 Make it back home · 0/105', '');
  ok('no NaN anywhere', !/NaN|undefined/.test(document.getElementById('wardGrid').textContent), '');
  // capped progress shows full
  localStorage.setItem('pickleGames','150'); ev('loadStats();W8.owned.delete("dino");renderWard("outfit")');
  ok('capped', document.querySelector('.wtile[data-id="dino"] .wp').textContent.endsWith('100/100'), '');
  // preview doesn't stick
  ok('peek cleared', ev('wearPeek')===null, '');
  // wearing from the new tabs
  ev('W8.owned.add("monocle")'); ev('renderWard("specs")'); document.querySelector('.wtile[data-id="monocle"]').click();
  ok('wear specs', ev("wearing('specs')")==='monocle', '');
  // fits at 320 wide (run this file at 320x568 too)
  const r=document.getElementById('wardTabs').getBoundingClientRect(), last=document.querySelector('#wardTabs [data-c="trail"]').getBoundingClientRect();
  ok('tabs on one row in card', last.top-r.top<8 && last.right<=r.right+1 && document.getElementById('ward').scrollWidth<=innerWidth, last.right+'/'+r.right);
  ```
- [ ] **Step 2: Run it at 500x812 and 320x568, and check it fails.** Expected: `FAIL five tabs`.
- [ ] **Step 3: Implement.**
  - Add the Specs and Outfits buttons, in the order given in Global Constraints.
  - Shrink the tab font and padding only as much as the 320px row needs.
  - Locked text: `'🔒 '+it.goal.d+' · '+have+'/'+n` from `goalProgress(it)`.
  - Let `.wtile .wp` wrap (`text-align:center; overflow-wrap:anywhere`) without changing the grid columns.
- [ ] **Step 4: Run t4 at both sizes, then all suites from Task 1.** Expected: all PASS.
- [ ] **Step 5: Take screenshots.**
  - At 320x568 and 375x667: the Wardrobe on the Specs tab and on the Outfits tab, using `ward/shot.js` with `renderWard('specs')` and `renderWard('outfit')`.
  - Look at each one: tiles must be readable, long goal text must wrap inside its tile, and nothing must overflow.
- [ ] **Step 6: Commit:** `More looks: Specs and Outfits tabs, goal progress on locked tiles`.

### Task 3: Visual check, notes, review, build

**Files:**
- Modify: `CLAUDE.md` (the Wardrobe section); `index.html`, only to fix drawing problems the check finds.
- Test: `ward/sheet.js` (contact sheet) and `ward/card.js` (share picture).

- [ ] **Step 1: Contact sheet.** Render every item in every slot on Pickle at Wardrobe-icon size and at in-game size.
  - Then render four combined looks: wizard hat + monocle + robe + tartan; viking + aviators + dino + bandana; crown + heart shades + cape + gold; beanie + 3D specs + gherkin + spotty.
  - Look at each one. Every item must sit in the right place on Pickle and be drawn in the right layer: the cape and robe behind the body, specs over the eyes, the hat on top.
  - Fix any problem with a test first, where the problem can be tested: a pixel check like `looks/t2.js` covers "not drawn" and "drawn in the wrong place".
- [ ] **Step 2: Share picture and game-over card.** Take screenshots of the 1080x1350 share picture and the game-over card at 375x667, with the robe, viking helmet and aviators worn. Look at each.
- [ ] **Step 3: Update CLAUDE.md.** Cover:
  - the five slots and the drawing order;
  - the goal kinds, including journey goals worked out from the route through `reachAt` and the `leg` flags;
  - `pickleStats`;
  - a note that the robe's goal moves to postcards in stage 3.
- [ ] **Step 4: Build and sync.** Run `npm run build && npx cap sync`. Expected: it finishes with no errors.
- [ ] **Step 5: Final review.** Have a fresh reviewer on the most capable model check the whole branch against main (`git merge-base main HEAD`) and both specs. Then do one fix pass, each fix test-first, and re-run the full suite.
- [ ] **Step 6: Commit:** `More looks: notes, visual fixes and review fixes`. Then ask the owner whether to merge into main.
