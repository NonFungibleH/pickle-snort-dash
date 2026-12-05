# Pickle's Snort Dash

A one-tap flappy-style game starring Pickle the pug, set by the sea. Plain HTML game plus one small serverless function for the leaderboard.

```
index.html          the whole game
api/scores.js       GET top 10, POST a new score
lib/leaderboard.js  leaderboard rules (validation, rate limit, top 100 kept)
package.json        one dependency: @upstash/redis
```

## Deploy to Vercel (about 5 minutes)

1. **Put the project on Vercel**, either way:
   - **GitHub:** push this folder to a new repo, then in Vercel choose *Add New → Project*, import the repo and press *Deploy* (framework preset: *Other*, no build command needed).
   - **CLI:** in this folder run `npx vercel` and follow the prompts, then `npx vercel --prod`.
2. **Add the database:** in the Vercel project open *Storage → Create Database* (or *Marketplace*), pick **Upstash for Redis**, choose the free plan, and connect it to this project. Vercel adds the connection details as environment variables automatically.
3. **Redeploy** once (Deployments → ⋯ → Redeploy) so the function picks up the new variables.
4. Open your `*.vercel.app` link on your phone. The menu shows **Top pups** once the database is connected.

Optional: add a custom domain under *Settings → Domains*.

## How the leaderboard works

- After a run with at least 1 point, players can type 1 to 3 letters and save.
- Easy and Standard have separate boards. Scores live in Redis sorted sets; only the best 100 are kept, the top 10 are shown (top 5 on screen).
- Light protection: rude initials are blocked, runs that finish impossibly fast are rejected, and each player can submit once every 5 seconds.
- The game itself runs in the browser, so a determined person could still fake a score. For a friends-and-family board that's fine; if it ever needs to be tamper-proof, the next step is validating a replay on the server.

## Clearing the boards

In the Upstash console for the database, delete `pickle:lb` (Standard) and/or `pickle:lb:easy` (Easy).
