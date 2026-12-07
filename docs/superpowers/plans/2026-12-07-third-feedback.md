# Third feedback batch: implementation plan

**Spec:** docs/superpowers/specs/2026-12-07-third-feedback-design.md
**Branch:** `wardrobe-tabs` (already holds the tab layout and the Android build fix).
Tests live in the scratchpad as `fb3/tN.js` (page tests, run with `ward/run.sh`) and `daily/server.mjs` (API).

## Global constraints
No physics/hitbox/difficulty change; ads never in play; Daily Dash identical for everyone (`cRand`/`gRand`);
old saves survive; item ids fixed; no names for the cat, family or home coast; never "jars" to players.

## Tasks
1. **Menus and names.** `#ovMenu` button on the game-over card → title (same clean-up as quitting). How to play
   shows `#howBack` when opened from the menu. "Scrapbook" → "Postcards" everywhere. `gingercat` named
   "Orange cat suit". Tests: menu from game over lands on a clean title; back from How to play; no "Scrapbook" text.
2. **Home-screen flicker.** Reproduce the flashing outfit on the title pug, fix the cause. Test: the title pug's
   picture is stable frame to frame apart from the flap.
3. **Wardrobe buying.** Tap unowned → preview on `#wardPug` and `#buyAsk` ("Buy for N?", Buy, Cancel). Labels
   Wearing / Wear / Buy · N / lock line; no "Free". Tests: one tap never spends; Buy spends; Cancel restores look.
4. **Catchable rain + weather cat.** Warning cat 3 points before (`rain.warn`), "Pickle storm ahead!". Rain spawns
   120–420 px ahead of Pickle, falls 90–120 px/s, still only in gaps. Tests: warning shows before the first pickle;
   a pug that hovers at mid height under the shower can catch most of them.
5. **Server: players and names.** `lib/leaderboard.js`: POST takes `pid` + `name`; names unique (`pickle:names`,
   `pickle:pname`); `ZADD GT` on member `p:<pid>`; GET maps members to names and de-dupes by name; old POSTs
   without pid still work. Tests in `daily/server.mjs`.
6. **Client auto-save.** `picklePid`, `pickleName`; first time: name box, save on Save or on leaving the card
   (blank → PUP###); later: automatic on a new best; taken name message; Settings name row with Change.
7. **Drawn icons.** SVG sprite + `ic(name)`; replace every on-screen emoji; canvas pop-ups draw the gherkin.
   Test: no emoji characters in visible DOM text or canvas pop-up strings.
8. **Wrap-up.** Full suite, server tests, names check, build, CLAUDE.md notes, final review + one fix pass,
   merge, push, live check, Android and iOS builds.
