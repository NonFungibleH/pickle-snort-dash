# Launch prep: Brighton Pier story, first-open story, splash, ads and the supporter outfit

Status: draft for approval (10 Dec 2026)

## Why

Before the app store versions go out, new players need to know who Pickle is and why she's flying: she was walking on Brighton Pier when a seagull stole her favourite toy. The splash screen has to look finished. The ads and the £2.99 Remove ads purchase need to earn money without driving players away.

This is batch A of three. Batch B is the Daily packs: courses downloaded from our server, so new courses don't need an app store update. Batch C is the on-brand pass on the Daily courses, including the cat in local outfits. Each gets its own design.

## Goals

1. **The story starts on Brighton Pier.**
   - Page 1 is new: Pickle walking on the pier with her squeaky pickle. It shows the wooden deck and railings, lamp posts, the helter-skelter and the domed pier building, with the sea and a sunny sky.
     Text: "A sunny walk on Brighton Pier with her favourite toy, the squeaky pickle."
   - Page 2: the seagull steals it on the pier. Same text as now: "SQUAWK! A cheeky seagull swoops down and steals it!"
   - Pages 3–4 (the snort, "After that seagull!") and the two ending pages stay as they are.
   - Settings > The story shows the whole new story.
2. **New players see the story when the app first opens.**
   - On a first open the opening plays straight after the splash (all four start pages). The player then lands on the home screen.
   - Skip works on every page.
   - Play no longer shows the story: it starts a run in the same way it does for a returning player. The in-run tips still teach new players.
   - Players who have already seen the opening (`pickleIntro`) never get it forced on them.
3. **A new splash screen.**
   - Pickle sitting front and centre with the Pickle's Dash title behind her, in the same style as the share picture and logo.
   - A plain background in one colour that matches the first story page. The current boxed panel, whose sky and grass don't line up, is removed.
   - Built for the app versions only.
4. **Full-screen ads every 2nd restart.**
   - `INTER_EVERY` goes from 3 to 2.
   - Unchanged: no full-screen ads in the first 3 games, at least 90 s between full-screen ads, only ever when tapping Again, never during play.
5. **Extra Daily go: already built, no change.** When the 3 Daily goes are used, a rewarded ad gives one more go, once a day, checked by the server.
6. **The supporter outfit: the Golden pickle suit.**
   - An exclusive outfit that comes with Remove ads (£2.99): Pickle dressed as a shiny golden gherkin. It's looks only, like everything else in the wardrobe.
   - In the Outfit tab it shows as "Golden pickle suit · Comes with Remove ads". Tapping it opens the Remove ads purchase.
   - Buying or restoring Remove ads unlocks it, puts it on, and shows "Golden pickle suit unlocked!".
   - Ownership follows Remove ads: a refund takes it away, and Pickle goes back to her default outfit if she was wearing it.
   - Hidden on the web build, where there's nothing to buy.
   - The Remove ads link on the game-over card and the Buy row in Settings say it includes the outfit: "Remove ads + Golden pickle suit · £2.99".

## Non-goals

- Daily packs (batch B) and the brand pass on the Daily courses (batch C).
- Changing the run itself. The run still starts on the beach beside the pier, and the thief seagull is unchanged.
- Any lives or energy system, or ads that stop a player from playing.
- Real ad IDs and setting up the store product. Those are done in your own AdMob, App Store Connect and Play Console accounts.

## Anti-goals

- Ads during play, or any ad pop-up the player didn't tap for.
- Existing players losing their saves, their costumes, or Remove ads.
- The story getting longer or slower to skip.

## Constraints

- Naming:
  - "Brighton Pier" is a deliberate exception to the rule that real place names only appear on postcards. It may appear in the story text only. `names.sh` and CLAUDE.md are updated to allow it there.
  - The cat and the family stay unnamed.
  - No emoji on screen.
  - Obstacles are never called jars.
- Prices: the price label still comes from the store. "£2.99" in the copy above is the fallback.
- Old saves keep working. The new outfit's id is saved like any other but only counts as owned while Remove ads is owned.
- Pushed live for PWA testing as usual. The story and ad timing can be tested on the web. The splash, ads and outfit purchase are app-only and get tested at app store prep.

## Approaches

- **Story on first open:** the opening plays straight after the splash (picked), rather than on first Play as now. This gives new players the context before they see the home screen, which is what you asked for.
- **Ad model:** soft (picked by you): an ad between runs, more often, plus opt-in rewarded ads. This was chosen over a lives system, which suits slow puzzle games but would put an ad in front of every other retry in a 30-second game.
- **Supporter outfit tied to the purchase (picked):** the outfit's ownership comes from the Remove ads flag, rather than being saved as a normal bought item. This way a refund also removes it, and Restore brings it back on a new phone.

## Left to the builder

- Exactly how the pier, Pickle and the gull are drawn. It should match the comic style and colours of the other pages.
- Exactly how the golden suit is drawn.
- How the splash image is produced, for example rendered from the game's own drawing code, and regenerating the Android and iOS splash resources. No app rebuild is needed now.

## Calls I made (check these)

- The supporter outfit is a Golden pickle suit.
- Page 1's wording.
- The first open plays all four start pages, not just two.
- Play then skips the story entirely.
