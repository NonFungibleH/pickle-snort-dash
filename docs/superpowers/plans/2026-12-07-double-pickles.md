# Double Pickles Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An optional rewarded ad on the game-over card that banks the run's pickles a second time.

**Architecture:** One new button on `#over`, shown by a single `updDbl()` that every relevant moment calls (end of run, reward ad loaded, after the double). It reuses the Continue ad's path: `fullAd()`, `rewardReady`/`rewardEarned`, `loadReward()`, `adBusy`. All in `index.html`.

**Tech Stack:** Single-file HTML/JS game, `@capacitor-community/admob` (already wired), headless-Chrome tests under the session scratchpad.

**Spec:** `docs/superpowers/specs/2026-12-06-journey-story-design.md` ("Rewarded ads", item 2; "Non-goals"; build order stage 4)

## Global Constraints

- "Double pickles: a new button on the game-over card, shown when the run won at least 5 pickles and a rewarded ad is loaded. It's offered once per run, and watching the ad adds the run's pickles to the bank again."
- Rewarded ads are "all optional, app only". The web build shows none.
- "No new full-screen ads, and no change to the current limits (every 3rd Again, at least 90s apart, never in the first 3 games)."
- "The Remove ads purchase still removes only banners and full-screen ads, so buyers keep these optional ones."
- Never during play. Physics, hitbox and difficulty are unchanged.
- No names anywhere: UI, captions and code comments.
- Commits: author `3UILD`, ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Work on branch `double`. Merging needs the owner's OK.

## Review Focus

1. **Double tap or Again during the ad.** A second tap on the button, or Again/Space while the ad is open, does nothing: one ad, one bonus, no run started underneath. *(test "no second ad", "Again waits for the ad")*
2. **Ad closed early or failed to show.** No pickles are added, the button goes away (once per run), and a short line says so. *(test "no reward, no pickles")*
3. **Reward ad loads after the card is already showing.** The button appears then, as long as the card is still up and this run hasn't used it. *(test "appears when the ad loads late")*
4. **Lifetime goals.** Doubled pickles count toward lifetime pickles (`ST.earned`), and a look unlocked by them is announced on the card. Most-in-a-run (`ST.runPk`) is unchanged. *(test "doubled pickles count for looks")*
5. **The card on a small phone.** With the button, the Remove ads link and a banner of 60px, the card's buttons stay above the banner at 375×667. *(test "card fits")*

---

### Task 1: The Double pickles button

**Files:**
- Modify: `index.html`: the `#over` card markup (line ~149), CSS near `.go.sm`, `reset()`, `endRun()`, `loadReward()`, and the ads block (near `acceptCont`).
- Modify: `CLAUDE.md`: the **Ads** bullet.
- Test: `/private/tmp/claude-501/s/979959429055/scratchpad/dbl/t1.js` (add `dbl/t1` to `looks/suite.sh`).

**Interfaces:**
- Produces: `let dblUsed` (cleared in `reset()`), `updDbl()`, `async doubleUp()`, `#ovDbl` (the button), `#ovDblMsg` (a short line). Stage 5 (Daily Dash) will call `updDbl()` unchanged.
- Consumes: `fullAd(show,closeEvents)`, `rewardReady`, `rewardEarned`, `loadReward()`, `adBusy`, `bankRun(n)`, `ST`, `saveStats()`, `goalUnlocks()`, `pickles`, `state`.

- [ ] **Step 1: Write the failing test** `dbl/t1.js`. A helper `fakeAds(reward)` sets `ads` to a stub. Its `addListener(n,f)` stores handlers and returns `{remove(){}}`. Its `showRewardVideoAd()` resolves `{type:'coins'}` when `reward` is true (else `{}`), then fires `onRewardedVideoAdDismissed` after 10 ms. `prepareRewardVideoAd` resolves and counts calls in `__prep`. Its banner calls are no-ops. A helper `endWith(n)` runs `reset();state='play';pickles=n;score=12;die()`, then waits for `#over`. Use the `cont`-skipping path: set `rewardReady=false` before dying so no Continue is offered, then `rewardReady=true` and call `updDbl()`. Checks:
  - `hidden on the web`: `ads=null`, end with 7 → `#ovDbl` hidden.
  - `shown from 5 pickles`: stub, end with 5 → visible, and its text includes `+5`.
  - `not for 4 pickles`: end with 4 → hidden.
  - `ad gives the pickles again`: end with 6 and note the bank `b0`. Click, then wait 100 ms. Expect:
    - `W8.bank===b0+6`;
    - `#ovP` reads `+12 pickles · <bank> saved`;
    - `#ovDbl` hidden and `ST.earned` up by 6;
    - `ST.runPk` unchanged;
    - `__prep` up by 1;
    - `Date.now()-lastFullAd<1000`.
  - `no second ad`: click twice in a row → bank up by exactly 6, and `showRewardVideoAd` called once.
  - `no reward, no pickles`: `fakeAds(false)`, end with 6, click → bank unchanged, button hidden, `#ovDblMsg` reads `No pickles this time`.
  - `Again waits for the ad`: during the ad (before the 10 ms dismiss), click `#again` and press Space → `state==='dead'`.
  - `once per run, back next run`: after a double, `endWith(5)` again → visible.
  - `Remove ads owners keep it`: `noAds=true` → visible.
  - `appears when the ad loads late`: end with 6 with `rewardReady=false` → hidden. Then run `loadReward()` (the stub resolves) → visible.
  - `doubled pickles count for looks`: set `ST.earned=990` and make sure `W8.owned` lacks the 1000-pickle look. End with 6, so `ST.earned` is 996 and nothing unlocks. Then double → `#ovU` visible and naming that look.
  - `card fits` (run at `375 667`): set `--ad-h:60px` on `<html>`, end with 6, and show `#ovNoAds` → the bottom of `#again` and of `#ovDbl` are both `<= innerHeight-60`.
- [ ] **Step 2: Run it and watch it fail.** Commands: `bash <scratchpad>/ward/run.sh <scratchpad>/dbl/t1.js` and `… 375 667`. Expected: FAIL `shown from 5 pickles` (no `#ovDbl`).
- [ ] **Step 3: Implement.**
  - **Markup:** `<button class="go sm dbl hide" id="ovDbl">🎬 Double pickles +N</button><p class="small hide" id="ovDblMsg"></p>`, placed right after `.acts`. Style it gold (`#ffd23f`, dark text) at `.go.sm` size.
  - **`updDbl()`:** shows `#ovDbl` only when all of these hold:
    - `ads` is set;
    - `rewardReady`;
    - `!adBusy`;
    - `!dblUsed`;
    - `state==='dead'`;
    - `#over` is visible (so `endRun()` calls it right after showing the card, including inside the ending comic's `after` callback);
    - `pickles>=5`.

    The label is `🎬 Double pickles +${pickles}`.
  - **`doubleUp()`:** returns at once if `adBusy` or `dblUsed`. Otherwise:
    - set `dblUsed=true`, `adBusy=true`, `rewardReady=false`, `rewardEarned=false`, and hide the button;
    - show the ad with `fullAd(()=>ads.showRewardVideoAd().then(r=>{if(r&&r.type!=null)rewardEarned=true}),['onRewardedVideoAdDismissed','onRewardedVideoAdFailedToShow'])`;
    - set `adBusy=false` and call `loadReward()`.

    If the ad worked and `rewardEarned`:
    - `bankRun(pickles)`, then `ST.earned+=pickles` and `saveStats()`;
    - rewrite `#ovP` as `+${2*pickles} pickles · ${W8.bank} saved`;
    - `goalUnlocks()`, merged into `#ovU` the same way `endRun` words it;
    - `updBank()`, `sfx.cheer()`, `haptic(20)`.

    Otherwise, show `#ovDblMsg` "No pickles this time".
  - **Other edits:**
    - `reset()` sets `dblUsed=false` and hides `#ovDblMsg`;
    - `endRun()` calls `updDbl()` after the card is shown, on both branches;
    - `loadReward()` calls `updDbl()` after `rewardReady=true`;
    - wire the button's click to `doubleUp`.
- [ ] **Step 4: Run the test again.** Use both sizes. Expected: all PASS.
- [ ] **Step 5: Screenshot the card** at 375×667 with the button and the Remove ads link showing (`<scratchpad>/story/shot.sh`), and check it by eye: the gold button sits under Again, and nothing overlaps.
- [ ] **Step 6: Update `CLAUDE.md`.** In the Ads bullet, add (4) **Double pickles**: a gold button on the game-over card when the run won ≥5 pickles and a rewarded ad is loaded. It's offered once per run, banks the run's pickles again (they count toward lifetime pickles), and Remove ads owners keep it.
- [ ] **Step 7: Run the full suite and the name check.** Commands: `bash <scratchpad>/looks/suite.sh` and `bash <scratchpad>/route/names.sh`. Expected: `PASS n / n` and `PASS NAMES CLEAN`. Then build with `npm run build && npx cap sync` (exit 0).
- [ ] **Step 8: Commit** `index.html` and `CLAUDE.md` with the message `Double pickles: an optional ad on the game-over card`.

## Builder's calls in this plan (owner to confirm at review)

- **Button text:** "🎬 Double pickles +6", in gold, under Again.
- **When the ad ends early or fails,** no pickles are added and the offer is gone for that run. A small line says "No pickles this time". There's no second try, so it stays "once per run".
- **Doubled pickles count** toward lifetime pickles (the 1000-pickle look), but not toward "most pickles in a run".
- **A double counts as a full-screen ad** for the 90-second gap, the same as Continue does today. The next Again ad therefore waits as usual.
