# Daily Dash Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One run a day that is the same for everyone, with 3 goes (plus one from an optional ad), a board for that day, and a result to share.

**Architecture:**
- **Server:** `lib/leaderboard.js` gets a third kind of board, one Redis key per UTC day, which expires after 3 days.
- **Game:** gameplay rolls go through a swappable `gRand()`. It is seeded from the date in a Daily Dash, and is `Math.random` otherwise.
- **Route:** a `zOff` points offset starts the route in the day's region.
- **Daily state:** a `daily` flag switches the rules (Standard, no Continue, no thief, nothing counted toward best or journey).
- **Goes:** saved per day in `pickleDaily`.

**Tech Stack:** single-file HTML/JS game (`index.html`), Vercel serverless function (`api/scores.js`) over Redis, headless-Chrome tests and a Node test in the session scratchpad.

**Spec:** `docs/superpowers/specs/2026-12-06-journey-story-design.md` ("Daily Dash", "Rewarded ads" item 3, "Non-goals")

## Global Constraints

- "A **Daily Dash** button on the title screen starts today's run. It's the same run for everyone that day, with the same jar gaps, pickles and seagulls. The game's random rolls use a seed made from the date in UTC. Sounds and effects can stay random."
- "Each day starts in a different region, chosen by the date … The difficulty still starts from score 0."
- "It uses the Standard rules (one hit), whatever mode is chosen for normal play."
- "3 goes a day, and the best one counts; an optional rewarded ad gives one extra go each day (app only; the website gets 3); the button shows how many goes are left and today's best."
- "A top-10 board for the day, using the existing leaderboard server with a new key for each date (kept for 3 days), and the same initials entry and checks as now. The server only accepts today's date or yesterday's (UTC)."
- "The result shares as text with the link, for example `Daily Dash 🐾 27 jars · 🏰` (an emoji for the region reached), plus the existing share picture with "Daily Dash" and the date on it."
- **Counts for:** pickles, postcards, games played (`pickleGames`). **Doesn't count for:** best score, medals, the main leaderboards, `ST.top`, the journey goals, the toy catch and the ending.
- "No Continue in a Daily Dash." The extra-go ad takes the Continue's place.
- Non-goals: nothing pauses a run, one tap from the title screen to flying, no new full-screen ads, no change to the interstitial limits, physics/hitbox/difficulty curve unchanged, **no names anywhere**, seagulls stay out of the flight path.
- Old app versions keep working against the new server (`mode` absent, `easy` or `1hit` behave exactly as today).
- Commits: author `3UILD`, ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Work on branch `daily`. Merging and pushing need the owner's OK; a push to main deploys the server too.

## Review Focus

1. **Midnight UTC.**
   - A run that starts before midnight and ends after it posts to the day it started (the server accepts yesterday). Its best is kept with that day.
   - The title button shows the new day's 3 goes the next time the title screen appears, or when the app comes back to the front.
   - *(Task 3 test "new day, new goes"; Task 4 test "run that crosses midnight posts to its own day")*
2. **A phone clock set wrong.** The game still plays. The server refuses a day that isn't today or yesterday with "That day's board is closed", and the card shows that line. *(Task 1 test "old or future day refused"; Task 4 test "refused day shows the server's message")*
3. **A damaged `pickleDaily` save** (not JSON, wrong types, a negative or huge count). It's treated as a fresh day with 3 goes, and never gives more than 4. *(Task 3 test "odd saves")*
4. **Easy selected on the title screen.**
   - The Daily Dash is still one hit with Standard gaps and speed.
   - The next normal Play is Easy again, with Easy's best and board untouched.
   - *(Task 2 test "Standard rules whatever the mode")*
5. **Small phones.** The new title button keeps Play, the Daily Dash button and the three small buttons above a 60 px banner at 375×667. *(Task 3 test "title fits")*

---

### Task 1: The server keeps a board for each day

**Files:**
- Modify: `lib/leaderboard.js`, `api/scores.js` (the adapter gains `expire`).
- Test: `/private/tmp/claude-501/s/979959429055/scratchpad/daily/server.mjs`. It's a plain Node script: it imports `lib/leaderboard.js` by absolute path, uses an in-memory fake Redis (sorted sets in a `Map`, plus `set` with `nx` and `expire` recorded), and prints `PASS`/`FAIL` lines and `PASS n / n`.

**Interfaces:**
- Produces: `makeHandler(redis, { now = () => Date.now() } = {})`.
  - `GET ?mode=daily&day=YYYY-MM-DD` returns `{top}` from key `pickle:lb:daily:YYYY-MM-DD`.
  - `POST {mode:'daily', day, initials, score, duration}` runs every check that exists today. The day must be today or yesterday by `now()` in UTC, otherwise 400 "That day's board is closed".
  - Daily keys get `expire(key, 259200)` after each add. The adapter in `api/scores.js` gains `expire: async (key, s) => (await rc()).expire(key, s)`.
- Consumes: nothing.

- [ ] **Step 1: Write the failing test.** Fix `now` to `Date.UTC(2026,11,7,12)`. A fake `res` records the status and JSON. Checks:
  - `daily GET reads that day`: seed two days' keys → GET returns only that day's entries.
  - `today accepted`: POST for `2026-12-07` → 200, the member is in `pickle:lb:daily:2026-12-07`, and `expire` was called with 259200.
  - `yesterday accepted`: POST for `2026-12-06` → 200.
  - `old or future day refused`: POST for `2026-12-05` and for `2026-12-08` → each 400 with error `That day's board is closed`.
  - `bad or missing day refused`: POST with `day:'7/12'` or no day → 400, same message. GET with a bad day → 400.
  - `daily boards stay apart`: a daily post leaves `pickle:lb:1hit` empty.
  - `old boards unchanged`: POST with no mode goes to `pickle:lb:1hit`, and with `easy` to `pickle:lb:easy`, with no `expire` call. GET with no mode still reads `1hit`.
  - `same checks as now`: a daily post with blocked initials, score 0, or a duration too short → the same 400 messages as today.
- [ ] **Step 2: Run it and watch it fail.** Command: `node <scratchpad>/daily/server.mjs`. Expected: `FAIL daily GET reads that day` (it reads `1hit`).
- [ ] **Step 3: Implement it.**
  - `keyFor(mode, day)`;
  - `validDay(day, now)` compares `day` with `new Date(now()).toISOString().slice(0,10)` and with the same for `now()-864e5`;
  - an `expire` call for daily keys only.

  Keep the existing comments' style, and update the header comment to name the third board.
- [ ] **Step 4: Run it again.** Expected: all PASS.
- [ ] **Step 5: Commit** `lib/leaderboard.js` and `api/scores.js` with the message `Daily Dash: a leaderboard for each day`.

### Task 2: A seeded run with the daily rules

**Files:**
- Modify: `index.html`: `rnd`/`rollGy`/`newJar`, `diff()`, `reset()`, `flap()` (ready→play), the zone change in `update()`, `die()`, `endRun()`, and the 6 `MODES[mode]` reads.
- Test: `<scratchpad>/daily/t1.js` (add `daily/t1` to `looks/suite.sh`).

**Interfaces:**
- Produces:
  - `let daily=false, runDay=''`;
  - `dayKey()` → today's `YYYY-MM-DD` in UTC;
  - `mulberry32(seed)` → `() => number in [0,1)`;
  - `hashDay(day)` → uint32 (FNV-1a over the string);
  - `let gRand=Math.random`, and `grnd(a,b)`;
  - `runMode()` → `daily?'std':mode`;
  - `dailyRegion(day)` → `Math.floor(Date.parse(day+'T00:00:00Z')/864e5)%7`;
  - `let zOff=0`, the route offset in points.

  `reset()` sets `gRand`, `zOff`, `zone`, `prevZone` and `zAt[zone]` from `daily` and `runDay`.
- Consumes: `zoneFor`, `ZSTART`, `ZONES[].rg`, `winCard`, `startThief`, `bankRun`, `ST`.

- [ ] **Step 1: Write the failing test.** A helper `fly(n)` keeps Pickle alive the same way `route/play.js` does. It records, for each new jar, `gy`, whether it has a pickle and its `y`, and whether a gull spawned and its `y`. It also records when the cat appears. Checks:
  - `same day, same run`: `daily=true;runDay='2026-12-07';reset();state='play'` then `fly(40)`, twice → identical records.
  - `another day, another run`: `runDay='2026-12-08'` → different records.
  - `normal runs stay random`: `daily=false` twice → different records.
  - `the region comes from the date`: for 7 days in a row, the first zone's `rg` equals `dailyRegion(day)`, and each of 0–6 appears once. Score starts at 0, and `diff()` at score 0 equals a normal run's.
  - `route moves on from there`: after `ZONES[zone].len` points the zone is the next place.
  - `Standard rules whatever the mode`: `mode='easy'`, daily → `hp===1`, `diff().gap` equals Standard's, and `drawHearts` draws nothing. After that, `daily=false;reset()` → `hp===5`, and `localStorage` `pickleFlapBestEasy` is unchanged.
  - `no Continue`: with ads stubbed and `rewardReady=true`, a daily die at score 5 → `#cont` stays hidden and `#over` shows.
  - `what it counts for`: a daily run with 6 pickles, score 12, the best at 3, and `ST.top` 3 ends with:
    - the bank up by 6 and `pickleGames` up by 1;
    - the first place's postcard won;
    - `best`, `ST.top` and the stored best unchanged;
    - `#ovM` (medal) hidden.
  - `no thief or toy`: daily, through a region change and through a home place → `thief===null`, `toy===null`, and `endingDue===false`.
- [ ] **Step 2: Run it and watch it fail.** Expected: FAIL `same day, same run`.
- [ ] **Step 3: Implement it.**
  - **The gameplay rolls** become `gRand`/`grnd`, and nothing else does:
    - `rollGy`;
    - the pickle, treat and heart rolls and the pickle's y in `newJar`;
    - the gull roll, its side and its `ph`;
    - `catCd` in `reset()` and on each point.
  - **`reset()`:** `gRand = daily ? mulberry32(hashDay(runDay)) : Math.random`; `zOff = daily ? ZSTART[ZONES.findIndex(z=>z.rg===dailyRegion(runDay))] : 0`.
  - **Route position:** the zone change uses `zoneFor(score+zOff)`, and the first snort wins `ZONES[zone].id`.
  - **Daily rules:**
    - `MODES[mode]` becomes `MODES[runMode()]` at all 6 reads;
    - `die()` offers Continue only `!daily`;
    - `startThief` is called only `!daily`;
    - in `endRun()`, `nb` is false and `ST.top`, the best key, the review prompt and the medal are skipped when `daily`.
- [ ] **Step 4: Run it again.** Then run `route/play.js`, `route/pace.js` and `story/s1.js`. Expected: all PASS, since normal runs are unchanged.
- [ ] **Step 5: Commit** `index.html` with the message `Daily Dash: one seeded run a day, Standard rules`.

### Task 3: The title button, goes, and the extra-go ad

**Files:**
- Modify: `index.html`: title markup (under `#start`), CSS, the game-over card (`#ovT`, `#ovB`, `#again` label, a new `#ovMore` button), `again()`, `playFromMenu()`, the menu-show paths, `visibilitychange`, and the ads block.
- Test: `<scratchpad>/daily/t2.js` (add it to the suite). Run it at the default size and at `375 667`.

**Interfaces:**
- Produces:
  - `loadDaily()` → `{day, used, extra, best}` for today (fresh if the save is missing, damaged or from another day);
  - `saveDaily(d)`;
  - `goesLeft(d)` → `max(0, 3+(extra?1:0)-used)`, never above 4;
  - `updDailyBtn()`;
  - `startDaily()`: uses a go and starts a run;
  - `async moreGo()`: the extra-go ad;
  - `#dailyBtn`, `#dailySub`, `#ovMore`.
- Consumes: Task 2's `daily`, `runDay`, `dayKey()`; and `fullAd`, `rewardReady`, `rewardEarned`, `loadReward`, `adBusy`, `play()`, `again()`.

- [ ] **Step 1: Write the failing test.** Checks:
  - `button shows goes and best`: a fresh save → `#dailyBtn` visible, and `#dailySub` reads `3 goes left`. After a daily run scoring 9 → `2 goes left · best 9`.
  - `one tap to flying`: clicking `#dailyBtn` puts the game in `ready` with `daily===true` and `runDay===dayKey()` → one tap flies.
  - `three goes`: after 3 daily runs, `#dailySub` reads `Back tomorrow`. Clicking does nothing (state stays `menu`) when there's no ad.
  - `Again uses a go`: on a daily card with goes left, `#again` reads `Go again · 1 left` and starts a daily run. With none left it reads `Again` and starts a normal run (`daily===false`).
  - `best of the day`: scores 9, 4, 12 → `best` 12, and the card's `#ovB` reads `Today's best 12`. `#ovT` reads `Daily Dash` on every daily card.
  - `extra go from an ad`: stub ads (as in `dbl/t1.js`) with 0 goes → `#ovMore` visible. Click it → reward → a daily run starts, then `loadDaily().extra===true`. After that run → `#ovMore` hidden and `Back tomorrow` shows. The title button also offers it: with 0 goes and an ad, `#dailySub` reads `🎬 Watch an ad for 1 more go`, and clicking shows the ad and starts the run.
  - `no extra go on the web`: `ads=null` with 0 goes → `#ovMore` hidden, and the title shows `Back tomorrow`.
  - `ad closed early, no go`: a stub with no reward → no run starts, `extra` stays false, and the offer stays (it's once a day, but only once earned).
  - `new day, new goes`: a save from yesterday with `used:3` → `3 goes left`. Firing `visibilitychange` with the menu up refreshes it.
  - `odd saves`: a save that is `'x'`, `{used:-5}`, `{used:'a'}` or `{used:2,extra:'yes'}` → `goesLeft` is between 0 and 4, and 3 for the junk.
  - `normal Play untouched`: `#start` still starts a normal run in one tap. Space on the title still plays normally.
  - `title fits` (at `375 667`, with `--ad-h:60px`): the bottoms of `#start`, `#dailyBtn`, `#howBtn` and `#albBtn` are all `<= innerHeight-60`, and the three small buttons share one row.
- [ ] **Step 2: Run it and watch it fail.** Expected: FAIL `button shows goes and best` (no `#dailyBtn`).
- [ ] **Step 3: Implement it.**
  - **The title button:** `#dailyBtn` is a gold `go sm` button right under Play, reading "📅 Daily Dash", with `#dailySub` in small text inside it. On screens 700 px tall or less, the menu leaderboard shows 3 rows instead of 5 if the fit test needs it.
  - **`startDaily()`:**
    - with goes left: `used++`, save, `daily=true`, `runDay=dayKey()`, `play()`;
    - with no goes and an extra go possible (`ads&&rewardReady&&!extra&&!adBusy`): `moreGo()`;
    - otherwise it does nothing.
  - **`moreGo()`:** it follows `doubleUp()`'s shape. On reward it sets `extra=true`, saves, and calls `startDaily()`. Otherwise it changes nothing.
  - **`playFromMenu()`** sets `daily=false` first.
  - **`again()`:** when `daily` and goes are left, it calls `startDaily()` (after the usual interstitial check); otherwise it sets `daily=false` and plays.
  - **`endRun()`, when daily:**
    - updates today's best, but only while `loadDaily().day===runDay`;
    - writes `#ovT` and `#ovB`;
    - sets the `#again` label;
    - shows `#ovMore` when there are 0 goes, `ads`, `rewardReady` and `!extra`.

    `loadReward` also refreshes `#ovMore` and the title button.
  - **`updDailyBtn()`** runs at startup, whenever the menu is shown, and on `visibilitychange` when visible.
- [ ] **Step 4: Run it again** at both sizes. Expected: all PASS.
- [ ] **Step 5: Screenshot** the title and a daily game-over card at 375×667 (`<scratchpad>/story/shot.sh`) and check them by eye.
- [ ] **Step 6: Commit** `index.html` with the message `Daily Dash: title button, three goes and an extra-go ad`.

### Task 4: Today's board and sharing

**Files:**
- Modify: `index.html`: `lbFetch`, `lbAfterRun`, `lbSave`, `lbRender`, `shareScore`, `shareCard`.
- Test: `<scratchpad>/daily/t3.js` (add it to the suite). Stub `fetch` to record requests and reply.

**Interfaces:**
- Produces: `lbFetch(opts, q)` where `q` defaults to `'mode='+mode`. Daily calls pass `'mode=daily&day='+runDay`. Also `let lbDayTop=[]`, `REGION_EMOJI` (7 entries, one per `rg`), and `dayLabel(day)` → e.g. `7 Dec`.
- Consumes: Task 2's `daily`, `runDay`, `zone`; Task 1's API.

- [ ] **Step 1: Write the failing test.** Checks:
  - `daily card loads today's board`: after a daily run, a GET was made with `mode=daily&day=<runDay>`. `#lbOver` lists its entries, and its heading reads `Today's board`.
  - `title board untouched`: `#lbMenu` still shows the Standard/Easy board, and `lbTop` is unchanged.
  - `initials post to the day`: saving posts `{mode:'daily', day:runDay, initials, score, duration}`, and a returned rank shows `You're number N!`.
  - `run that crosses midnight posts to its own day`: `runDay` is yesterday and `dayKey()` is today → the POST carries yesterday.
  - `refused day shows the server's message`: the stub replies 400 `{error:"That day's board is closed"}` → `#lbMsg` shows it.
  - `normal runs unchanged`: a normal run still GETs and POSTs `mode=std|easy` with no day.
  - `share text`: the daily share text equals ``Daily Dash 🐾 ${score} jars · ${REGION_EMOJI[ZONES[zone].rg]}``, and the link is appended by the existing code path. A normal run's text is unchanged.
  - `share picture`: `shareCard()` on a daily run draws the text `Daily Dash · <dayLabel(runDay)>` (spy on `fillText`).
  - `no names`: `REGION_EMOJI` holds 7 single emoji, and no share string contains a place name.
- [ ] **Step 2: Run it and watch it fail.** Expected: FAIL `daily card loads today's board`.
- [ ] **Step 3: Implement it.** `REGION_EMOJI=['🏖️','🗿','🐉','🏰','🏗️','🎡','🏡']`. `dayLabel` uses `toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'})`. The card shows the top 5 of the day's 10, the same as the normal card.
- [ ] **Step 4: Run it again.** Expected: all PASS.
- [ ] **Step 5: Commit** `index.html` with the message `Daily Dash: today's board and sharing`.

### Task 5: Notes, full check and build

**Files:**
- Modify: `CLAUDE.md`.

- [ ] **Step 1: Update `CLAUDE.md`.** Add a **Daily Dash** bullet covering:
  - `daily`, `runDay` and `dayKey()` (UTC), and the seed (`mulberry32(hashDay(day))`);
  - which rolls are seeded and that cosmetic rolls stay `Math.random`, with the rule "new gameplay rolls must use `gRand`/`grnd`";
  - `dailyRegion` and `zOff`;
  - the rules (Standard, no Continue, no thief/toy/ending);
  - what it counts for;
  - `pickleDaily` (3 goes plus one ad go, app only);
  - the board key `pickle:lb:daily:YYYY-MM-DD` (3 days, today or yesterday only), and the share text.

  Update the leaderboard sentence: the API also takes `mode=daily&day=`.
- [ ] **Step 2: Run the full suite and the name check.** Commands: `bash <scratchpad>/looks/suite.sh`, `node <scratchpad>/daily/server.mjs` and `bash <scratchpad>/route/names.sh`. Expected: all PASS and `PASS NAMES CLEAN`.
- [ ] **Step 3: Build.** Command: `npm run build && npx cap sync`. Expected: exit code 0.
- [ ] **Step 4: Commit** `CLAUDE.md` with the message `Daily Dash: notes`.

## Builder's calls in this plan (owner to confirm at review)

- **The button:** a gold "📅 Daily Dash" button right under Play, with "3 goes left · best 12" in small text inside it. When the goes run out, it reads "Back tomorrow", or "🎬 Watch an ad for 1 more go" in the app when an ad is ready.
- **A go is used when the Daily Dash button (or "Go again") is tapped,** not when Pickle first snorts. There's no way back from the ready screen, so nothing is lost.
- **The opening comic** waits for the first normal Play. A Daily Dash has no thief, so it needs no story.
- **The regions:** the 7 regions take turns day by day, so the home coast comes round every 7th day.
- **Screen sizes:** everyone gets the same rolls in the same order. The gap heights are fitted to each screen's height the same way as now, so tall and short phones see the same pattern scaled to their screen.
- **The daily game-over card:**
  - its title is "Daily Dash";
  - "Today's best N" replaces "Best";
  - there's no medal and no "New best" celebration;
  - the Double pickles offer still appears.
- **After the last go,** "Again" starts a normal run.
- **Region emoji for sharing:** 🏖️ home coast, 🗿 the first trip region, 🐉, 🏰, 🏗️, 🎡, then 🏡 home again. They are emoji only, with no names.
- **The card's board** shows the top 5 of the day, like the normal card. The server keeps the best 100 and returns the top 10.
