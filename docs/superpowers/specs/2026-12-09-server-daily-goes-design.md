# Daily goes counted on the server

Approved in chat on 2026-12-09 ("Yes, build it").

## Why
The 3 Daily goes a day are counted only on the phone, so a reinstall or a private tab gives fresh goes. For the store
version the server should count them per player, with the 4th go only after a rewarded ad that Google confirms was watched.

## Goals
- The server keeps each player's goes for the day (per player id, per UTC day). 3 goes, plus 1 after a rewarded ad.
- A Daily score only goes on today's board if that player started a Daily that day on the server.
- The 4th go is confirmed by AdMob server-side verification (SSV): Google calls our server with a signed message when the
  ad has really been watched.

## Non-goals / limits
- Not proof against a determined cheat: a reinstall makes a new player id (their old scores stay under the old one).
- No accounts or logins.

## Approaches considered
1. **Server counts goes; AdMob confirms the ad (chosen).** Small, uses what we have (player id, Redis, the AdMob plugin's
   `ssv` option).
2. Phone counts goes, server only checks scores (posts per day). Easier, but extra goes are free again.
3. Sign-in accounts. Strongest, but far too much for a casual game.

## Design
- Redis: `pickle:dgo:<day>` (player id -> goes used) and `pickle:dext:<day>` (player id -> 1 once the ad is confirmed),
  kept 3 days. `pickle:ssvtx:<transaction>` stops one ad being counted twice.
- `POST /api/scores {action:'dailyGo', pid, day}` uses a go if one is left (200 `{used, extra, left}`), else 403
  `{error, used, extra, left:0}`. Day must be today or yesterday (UTC), as for scores.
- `GET /api/scores?action=daily&pid=&day=` returns `{used, extra, left}` so a phone shows the right goes after a reinstall.
- `GET /api/ssv` is the AdMob SSV callback: checks Google's signature (keys from
  `https://www.gstatic.com/admob/reward/verifier-keys.json`), then marks the extra go for `user_id` (player id) on
  `custom_data` (the day).
- `POST {action:'dailyExtra', pid, day}`: until SSV is switched on in AdMob, the server trusts the phone's word that an
  ad was watched (one extra a day, as now). With the Vercel env var `DAILY_SSV=1` it only reports what Google confirmed.
- A Daily score post needs at least one go used on the server that day.
- The game asks the server before each Daily go. If the server can't be reached (offline), it falls back to the count on
  the phone, so a bad connection never blocks the Daily (such runs can't post scores anyway).
- After a rewarded ad the game asks the server for up to about 6 seconds whether the extra go is confirmed.

## Left to the owner
- In the AdMob console, set the SSV callback URL for the rewarded ad unit to
  `https://pickles-snort-dash.vercel.app/api/ssv`, then set `DAILY_SSV=1` in Vercel.
