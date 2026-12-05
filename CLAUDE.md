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
package.json        dependency: @upstash/redis (ESM, "type": "module")
```

Local dev with the API: `npx vercel dev` (needs env vars pulled: `npx vercel env pull .env.local`).
The game also runs as a static file with no API; the leaderboard just hides itself.

## Creative rules (keep these when editing)

- **Pickle is the star.** Apricot fawn pug, black mask, dark velvet ears that flap like wings when snorting, pink collar with gold tag.
- **The ginger tabby cat** is an occasional cameo only: pops up big in the bottom-right corner roughly every 25–35 points to bat a bone-shaped dog treat into Pickle's path; rare loafing cameos in the scenery; licks a paw on the game-over card if the score is under 5 ("Not impressed."). Never blocks or kills Pickle.
- **The family** appear only around a new best score: mid-run when you pass your previous best (if it was 3+), and on the game-over card whenever the run is a new high score (they take the cat's place there). Four faceless figures recognisable by hair (curly-haired dad with beard and glasses, mum with long auburn hair, blonde girl holding a pink lead, curly-haired boy) wave from the bottom-left with a heart.
- **No names anywhere:** don't name the cat, the family, or any real places, in the UI or in code comments. The scenery is a nod to a real seaside town that locals will recognise; it changes every 8 points with a slow crossfade and then carries on into the neighbouring city along the coast before looping back to morning (home town first: beach with turbines and groynes → lagoon with swans → Victorian fort → river houseboats, wooden toll bridge and the port's two big wind turbines → flint cottages and a big Norman church tower → art deco airport terminal → chalk downs at sunset with a chapel; then the city: colourful beach huts on the lawns → the burnt-out old pier skeleton with starlings and the tall tower with its moving glass pod → pastel Regency terraces with turquoise seafront railings → the onion-domed palace in its gardens → the pier at night with lights and a helter-skelter). 12 areas, 8 points each.
- **The two kids** (blonde girl with the pink lead, curly-haired boy) pop up big from the bottom-left or bottom-right (sometimes just one of them) roughly every 25–35 points (first at 10–16), shout a random line from `KIDS_SAY` (never the same twice in a row) and toss a **carrot**: +1 life (or +3 pickles if lives are full).
- **Lives and modes:** shown as pink paw prints top-left. **Standard** = 3 lives, gap 175, speed 165→195. **Easy** = 5 lives, gap 205, speed 150→172. A bump (jar, seagull, ground) costs a life, bounces Pickle up and gives ~1.6s of flashing invulnerability; the run ends at 0 lives. Mode is picked on the title screen and remembered; each mode has its own best score and its own leaderboard (`pickle:lb` for Standard, `pickle:lb:easy` for Easy; the API takes `?mode=easy` on GET and `mode` in the POST body).
- **Screens:** title (logo, strapline, Easy/Standard switch, Play, Top pups) → How to play → game → game-over card (initials entry, top 5).
- **Dog treats** (batted up by the cat, and occasionally floating in gaps) give 5 seconds of **treat power**: gold glow, a countdown ring, and Pickle can't be hurt. Carrots (from the kids) give a life.
- **Difficulty ramps gently forever** via `diff()`: speed rises to the mode's cap by ~35 points then keeps creeping (hard cap 260), gaps narrow by up to 32, jar spacing tightens by up to 40, gaps swing more, seagulls get slightly commoner. Easy ramps at 60% of Standard.
- **Audio (all generated with Web Audio, no files):** three buses (music, ambience, sound effects). A cheerful 104 bpm seaside loop (C–Am–F–G, two alternating melodies) that gets mellower as the day goes on; ambience per area (waves, breeze, gulls, rigging clinks, birdsong). Two round buttons top-right toggle Music (music + ambience) and Sound (effects), remembered in localStorage. Audio unlocks on the first touch/click, and `navigator.audioSession.type='playback'` lets it play with the iPhone silent switch on. If the family send recordings (Pickle's snorts, the cat's meow, the kids' "Go Pickle!"), add them as small mp3 files and play them in place of the matching synthesized sounds.
- **Obstacles are giant gherkins** (`pickleCol`/`drawJar`): ridged, warty green columns with a rounded tip and stalk nub at the gap end. The hitbox (`hitJar`) is a rectangle plus a circle at each tip so it matches the rounded shape.
- **Feel:** must stay Flappy-simple. One tap control, fixed gap size (175), gentle speed ramp, forgiving hitbox (radius 14). Seagulls from score 20 sit away from the flight path. Mobile portrait only.
