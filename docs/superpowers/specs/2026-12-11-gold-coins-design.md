# Daily gold pickle coins — short design (approved 2026-12-11)

**Why:** a classic mobile "come back every day to claim" hook. Opening the game on a new day earns one gold pickle coin; coins buy wardrobe looks that pickles can't.

**Approaches considered:** coin looks mixed into the existing tabs (picked: keeps the wardrobe at two rows of three tabs) vs one Gold tab in place of Xmas (no room for it until Christmas is over). Coins were chosen over a daily bonus of ordinary pickles, so the reward stays exclusive.

## What gets built
- **One coin per day, on the phone's own calendar day** (local midnight, not the Daily Dash's UTC day). Saved as `pickleCoins` (balance) and `pickleCoinDay` (last day claimed, `YYYY-MM-DD`). A coin is waiting only when today is *later* than the last day claimed, so turning the clock back after claiming earns nothing that day. A saved day more than one day ahead is treated as a wrong clock (a coin is waiting), so a phone that once had a bad date isn't locked out for weeks; the cost is that someone changing their clock by hand can farm coins, which only affects their own wardrobe. No online check: it's an offline game and only affects the player's own wardrobe. No streak: missing a day just means no coin that day.
- **Claim card** ("Daily gold coin", a spinning coin, a Claim button) pops up when the home screen shows with a coin waiting: on start-up, after the first-open story, coming back to the app, and on returning to the home screen. Never during a run or over another screen. Claiming plays a coin sound and gives a buzz, then updates the count.
- **Coin badge** at the top left of the home screen, next to the gear (the sound buttons are top right): the coin icon and the count, glowing while a coin is waiting. Tapping it opens the card: Claim if waiting, otherwise the count, "Next coin in Xh Ym", and a Wardrobe button.
- **Six coin looks, one per tab**, shown first in their tab with a gold border, priced in coins (`gc`):
  Star topper (Xmas, hat slot) 3 · Jewelled tiara (Hats) 5 · Diamond shades (Specs) 7 · Coin medallion (Collars) 10 · Dragon costume (Outfits) 14 · Gold coin trail (Trails) 30.
  Buying asks "Buy for (coin) N?" and, if short, "You need N more gold coins. One comes each day you open the game." The wardrobe header shows coins next to pickles; the Wardrobe badge lights up when a coin look is affordable.

## Constraints kept
No emoji on screen. Unbranded looks. Old saves load unchanged (no coins, nothing claimed yet means a coin is waiting). Ads untouched. Tabs stay two rows of three. The leaderboard server already accepts any look id.

## Left to the builder
Exact art for the six looks and the coin icon; the coin sound.
