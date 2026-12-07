# Pickle's Snort Dash: handoff for Claude Code

A one-tap, Flappy Bird style mobile web game starring Pickle the pug. Plain HTML/JS game (`index.html`, everything inline, canvas rendering) plus one Vercel serverless function for a leaderboard backed by Upstash Redis.

## Goal for this session

Get the game live on a public Vercel URL with a working leaderboard, then give the user the link.

1. **Git + GitHub**
   - `git init`, commit everything (respect `.gitignore`). Commit author name: `3UILD`.
   - Create the repo and push: `gh repo create pickles-snort-dash --public --source=. --push` (ask the user public vs private first if unsure; Vercel works with either).
2. **Vercel**
   - `npx vercel link` (create a new project called `pickles-snort-dash`, framework preset "Other", no build command, output is the repo root).
   - Connect the GitHub repo to the project so pushes auto-deploy (`npx vercel git connect`, or the dashboard).
3. **Leaderboard database (Upstash Redis, free plan)**
   - Try `npx vercel integration add upstash` from the CLI. If the CLI can't do it, walk the user through the dashboard: Project → Storage → Upstash for Redis → free plan → Connect to project.
   - Confirm env vars exist with `npx vercel env ls`. The API reads `KV_REST_API_URL`/`KV_REST_API_TOKEN` (Marketplace names) or `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN`.
4. **Deploy and verify**
   - `npx vercel --prod`
   - `curl https://<deployment>/api/scores` (and `?mode=easy`) should return `{"top":[]}` (or a list). A 500 means the database env vars are missing: fix and redeploy.
   - Open the URL in a mobile viewport: title screen → How to play → game; "Top pups" appears on the title screen once the API responds.
5. **Report back** with the live URL (and the GitHub repo URL).

## Project layout

```
index.html          the whole game (canvas, sprites drawn in code, Web Audio sounds)
api/scores.js       Vercel function: GET top 10, POST {initials, score, duration}
lib/leaderboard.js  validation, rude-initials block, 5s per-IP rate limit, keeps top 100
manifest.webmanifest + app-icons/  make the web build installable (Add to Home Screen / Install app) for web testers; icons are PNGs from assets/icon-only.png (icons/ is git-ignored). The link preview picture is `share-pug.png` (1200×630) and the app icon is the front-facing sitting pug `drawPickleSit(x,y,s)`, which both come from that function
package.json        dependency: @upstash/redis (ESM, "type": "module")
```

Local dev with the API: `npx vercel dev` (needs env vars pulled: `npx vercel env pull .env.local`).
The game also runs as a static file with no API; the leaderboard just hides itself.

## Creative rules (keep these when editing)

- **Pickle is the star.** Apricot fawn pug, black mask, dark velvet ears that flap like wings when snorting, pink collar with gold tag.
- **The ginger tabby cat** is an occasional cameo only: pops up big in the bottom-right corner every 12–17 points (first at 10–17; every other visit is a treat, so treats come about as often as when every visit was one) and bats something into the open gap ahead: her visits alternate (`catN`) a bone-shaped dog treat, then a **carrot** worth 5 pickles (`CARROT_PK`, `p.carrot`, drawn by `drawCarrotPk`/`drawCarrot`; the first one ever shows the `tipOnce('carrot')` line), then a treat, and so on. Her timing comes from `cRand`, so a Daily Dash gets the same carrots for everyone; licks a paw on the game-over card with a dry one-liner if the score is under 10 and it isn't a new best. Never blocks or kills Pickle.
- **New best:** the game-over card shows Pickle celebrating ("New best! Pickle is unstoppable!") in the cat's place.
- **No names anywhere:** don't name the cat, the family, or any real places, in the UI or in code comments (scenery functions have generic names like `bgStones`, `bgClockTower`, `bgCliffs`). The scenery is a journey that players should recognise without being told. `ZONES` (14 places, 15 points each, 210 points per loop) is in seven regions of two places, set by each place's `rg`:
  - **0, the home coast:** `beach`, `harbour`;
  - **1–5, the trip round the country:**
    - 1: `stones`, `arch`;
    - 2: `dragon`, `mountain`;
    - 3: `rockcastle`, `bridge`;
    - 4: `columns`, `angel`;
    - 5: `spires`, `clocktower`;
  - **6, home again:** `wide`, `downs`.

  After the downs it goes back to the morning beach. The trip starts at 30, home is at 180, and the full loop is 210. Each place lasts 15 jars (about 25-30 seconds). The other scenery functions (`bgAir`, `bgHuts`, `bgCrescent`, …) are still in the file but no longer on the route.

  Places cross-fade over 5 seconds, eased in and out (`layer()`). A landmark should still be at least half in view near the end of its place: start it further right (a larger `lm()` f) or give it a slower parallax.

  Ids are fixed and saves will use them, so never rename one; find a place with `zoneIndex(id)`, not by its position.

  Each place has its own sky (`SKY`, one entry per place), ground and ambience. `lm()` brings a landmark in from the right when its place starts.

  Small British props for the foreground: `phoneBox`, `postBox`, `cab`, `chippy`, `bunting`. Use them in new scenes wherever they fit.

  After adding a scene, search `index.html` for the real name of the place to check it's in neither the code nor its comments.
- **Lives and modes:** **Standard** is one-hit, like Flappy Bird: any bump (jar, bird, ground) ends the run. **Easy** has 5 lives shown as pink paw prints top-left, a gap 28 wider, a difficulty ramp at 60% speed, and a bump costs a life with a short flashing shield. Hearts float in gaps from score 15 in Easy only. Mode is picked on the title screen and remembered; each mode has its own best score (`pickleBest1Hit`, `pickleFlapBestEasy`) and leaderboard (`pickle:lb:1hit` for Standard, `pickle:lb:easy` for Easy; the old 3-life board `pickle:lb` is left as it was). The API takes `?mode=easy` on GET and `mode` in the POST body, and `mode=daily&day=YYYY-MM-DD` (GET query, or `mode`+`day` in the POST body) for the Daily Dash boards `pickle:lb:daily:YYYY-MM-DD`: kept 3 days, and only today or yesterday (UTC) take scores ("That day's board is closed"). `lib/leaderboard.js` takes `makeHandler(redis, {now})` so it can be tested with a fake clock.
- **Screens:** title (logo, strapline, Easy/Standard switch, Play, Top pups) → How to play → game → (optional Continue card) → game-over card (score, medal, Again, share, initials entry, top 5). The first Play ever opens the opening comic, then (once, `pickleHow`) the three-line How to play card whose Let's go starts the run (`howFirst`); existing players never see either. `tipOnce(id,text)` shows one-time in-game lines (ids in `pickleTips`; 'bird' fires when the first gull exists, 'treat' on the first treat). At most one tip is on screen: a tip due while another shows is still marked seen, waits in `tipQ`, and appears during play once the live one has gone. The first trip home shows the ending comic before the game-over card. Settings has "▶ Watch the story" (`#settStory`) and, once the toy is won, "▶ Watch the ending" (`#settEnd`); each replays its comic and returns to Settings.
- **Remove ads (£2.99, native only):** a non-consumable `remove_ads` product bought through `@capgo/native-purchases` (StoreKit 2 / Play Billing, no server). Owning it switches off the banner and the full-screen ad on Again; the opt-in rewarded Continue stays. The phone remembers it in `pickleNoAds` so ads stay off offline. On launch `iapCheck()` asks the store and clears the flag after a refund, but leaves it alone if the store can't be reached. Android counts only `purchaseState === "1"`. Buy and Restore are in Settings; a small "Remove ads · £2.99" link sits on the game-over card after the first 3 games. No pop-ups, and hidden on the web. The price label comes from the store.
- **Wardrobe (looks only, never gameplay):** pickles collected in a run are saved to a running total (`pickleBank`) at the final game-over, once per run (a Continue doesn't bank twice). Pickles are money: the game-over card says `+N 🥒 · TOTAL to spend`, and the title shows `🥒 TOTAL to spend`. `wardOrder(tab)` lists tiles buy-now (cheapest first), then owned (worn first), then too expensive, then goals; price tiles read `Buy · 🥒 N`. `canBuyNew()` drives a coral `.badge` dot on the Wardrobe buttons and the `#ovBuy` line "You can buy something new!". The 🎩 Wardrobe button (title screen and game-over card) opens a screen with six tabs: 🎄 Xmas / Hats / Specs / Outfits / Collars / Trails (the bar scrolls sideways on very narrow screens). The catalogue is `SHOP` in `index.html`. Items with `p:0` (party hat, baseball cap, round specs, nerdy glasses, striped jumper, blue, green and pink collars, daisy chain, bubbles) are free: `FREE_IDS` are owned from the start (`loadWard` adds them, so old saves get them too) and their tiles say `Free`. Every save gets a one-off gift of 100 🥒 (`giveGift()`, `GIFT`, flag `pickleGift`), run after `loadStats` so it never counts as pickles collected; the title shows `#giftMsg` until the Wardrobe is first opened (`pickleGiftSeen`). The Christmas tab (`SHOP.xmas`, all year) holds items worn in other slots: each says its slot with `s`, `slotOf(tab,id)` gives where it is worn and `itemFor(slot,id)` checks a worn id, so antlers replace a Bobble hat. Antlers also give Pickle a red nose. Items either have a price in pickles (`p`) or are earned through a `goal`. Goal kinds:
  - `score`: the highest score ever, `ST.top`;
  - `games`: `pickleGames`;
  - `earned`: lifetime pickles;
  - `runPk`: most pickles in one run;
  - `runTreat`: most treats in one run.

  Journey goals (explorer hat "Head off on the trip", superhero cape "Make it back home") use `R(at,label)`. The royal robe is "Play 50 games" (`G('games',50,…)`). The Gold medal collar is "Score 40" and the Astronaut suit "Score 100". New trail shapes go in `partShape` (`leaf`, `pk` uses `drawPkIcon(x,y,s,rot)`, the gherkin every pickle pickup is drawn with, `burst`); a two-colour trail gives `TRAIL[id][0]` as an array. Their score comes from the route via `reachAt('trip'|'home'|'loop')`, which looks for the `leg:'trip'` and `leg:'home'` flags in `ZONES`, so keep those flags on the first trip place and the first home-again place when the route changes.

  Locked tiles show `🔒 goal · have/n`. Lifetime stats are in `pickleStats` (`top`, `earned`, `runPk`, `runTreat`). Unlocks are checked by `goalUnlocks()` at every game-over and announced on the game-over card only.

  Drawing order in `drawPickle`: cape or robe behind the body, then the body, outfit, head, collar or neck item, specs, and the hat last.

  Tap to buy and wear; tap a worn item to take it off (collars always keep one on). Owned items are in `pickleOwned`, the look in `pickleWear`; "Reset best scores" leaves the bank, owned items, look and `pickleStats` alone. `drawPickle` draws the look everywhere, including the share picture. Items must never change physics, hitbox, difficulty or score.
- **Story:** a seagull steals Pickle's squeaky pickle toy at the beach, and Pickle flies the route to get it back. The thief seagull (`startThief`) crosses high above the flight path at the start of each run and at each new region until Pickle has the toy; on the first home-again place it drops the toy, which homes onto Pickle's mouth (`catchToy()`, at `reachAt('home')`). Pickle then carries it in every later run. Save keys: `pickleHome` (toy won), `pickleIntro` (opening comic seen).  The old `pickleCards` key is left in storage, unused. Comics (`COMICS`, `openComic`) never play during a run, hide the banner while open, and take taps and keys until closed; Skip goes to the ready screen.
- **Daily Dash:** the gold 📅 Daily Dash button under Play starts one run a day that is the same for everyone. `daily`/`runDay` mark it; `dayKey()` is today in UTC. Gameplay rolls (gap heights, pickles/treats/hearts and their height, gulls and their side, the cat's timing) go through `gRand()`/`grnd()`: in a Daily Dash `newJar()` reseeds it for each jar from the day and the jar's number (`jn`) and rolls that jar as if at score `jn`, so wide or short windows that make jars earlier still get the same run; the cat's timing has its own seeded stream (`cRand`). Normal runs use `Math.random`, and looks and sounds always do. **Any new gameplay roll must use `gRand`/`grnd`** or the daily run stops being the same for everyone. Each day starts at the first place of region `dailyRegion(day)` (the 7 regions take turns) via the points offset `zOff` (`zoneFor(score+zOff)`); difficulty still starts at score 0. Rules: Standard whatever the mode (`runMode()`), no Continue, no thief/toy/ending. It counts for pickles and games played, not for the best score, medals, `ST.top` (so not the journey looks) or the main boards. Goes are in `pickleDaily` (`{day,used,extra,best}`): 3 a day, plus one from an optional rewarded ad in the app (`moreGo()`, offered on the title button and the daily game-over card as "🎬 One more go"); a go is used when the run starts. A normal game-over card shows a "📅 Daily Dash · N goes left" link while goes remain (the title only comes back on relaunch). On screens 700 px tall or less the title shows 3 board rows. The daily card says "Daily Dash", "Today's best N", "Go again / N left", and shows "Today's board" with the usual initials entry. Sharing says `Daily Dash 🐾 27 jars · 🏰` (`REGION_EMOJI` by the region reached, never a name) and the picture says "Daily Dash · 7 Dec".
- **Share picture:** the share button sends a 1080x1350 PNG (`shareCard()`): the scene where Pickle crashed, a big Pickle in their look, the score, medal and link. On the phone it goes through the Filesystem + Share plugins; on the web through `navigator.share` with files, else text.
- **Fonts** are bundled in `fonts/` (Lilita One, Nunito 700/800, OFL) so the app works offline; `npm run build` copies them into `www/`.
- **Dog treats** (batted up by the cat on every other visit, alternating with carrots, and occasionally floating in gaps) give 5 seconds (`POWER_S`) of **treat power**: Pickle can't be hurt. She sits in a shimmering gold-white shield bubble (`drawShield()`, drawn behind her so her face and clothes stay clear; it flickers in the last second) and a gold countdown bar on a dark track runs under the score (`drawPowerBar()`, game y 95–105, `LW*.6` wide). The first treat ever shows the tip "Treat! Nothing can hurt Pickle for 5 seconds" (`tipOnce('treat',…)`). Floating text too wide for the screen splits into two lines and shrinks to fit (`outlinedFit`).
- **Difficulty** (`diff()`) tightens one lever at a time, then plateaus at score 50 so it stays fair forever: gap swing 80→150 (0–20), gap 180→160 (20–30), speed 165→190 (30–40), spacing 250→232 and gap −16 more (40–50). Birds appear from score 20, only between two gaps whose heights are close, on the side away from the path (pigeons in the inland areas). `newJar()` pre-rolls the next gap height so every gap is reachable. Check changes with a simulation before shipping.
- **Ads (AdMob, native only; the web build shows none):** never during play. (1) **Rewarded Continue:** once per run, offered on death if score ≥ 3 with a 5s countdown; Pickle comes back with a shield and the nearby jars and birds cleared. (2) **Interstitial:** only when tapping Again, every 3rd restart, at least 90s after the last full-screen ad, never in a player's first 3 games. (3) **Adaptive banner:** title screen and game-over card only, with `--ad-h` padding so it never covers buttons. (4) **Double pickles:** a gold "🎬 Double pickles +N" button under Again on the game-over card when the run won 5+ pickles and a rewarded ad is loaded (`updDbl()`, `doubleUp()`). Once per run (`dblUsed`); watching it banks the run's pickles again, and they count toward lifetime pickles but not "most in a run". Closing the ad early gives nothing and says "No pickles this time". Remove ads owners keep it, and it counts as a full-screen ad for the 90s gap. Consent: Google UMP form first, then iOS ATT; Settings has a "Privacy choices" row when the form requires it. Content rating ParentalGuidance; game audio is suspended while an ad shows. `ADS.test=true` uses Google's test unit IDs: swap in real IDs and set it to false before release.
- **Obstacles are giant gherkins** (`pickleCol`/`drawJar`): ridged, warty green columns with a rounded tip and stalk nub at the gap end. The hitbox (`hitJar`) is a rectangle plus a circle at each tip so it matches the rounded shape.
- **Feel:** must stay Flappy-simple. One tap control, forgiving hitbox (radius 14), birds away from the flight path, no mechanic that punishes tapping. Mobile portrait only.
