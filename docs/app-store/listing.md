# App Store and Google Play listing: Pickle's Dash

Everything to type into App Store Connect and the Google Play Console. Character limits are in brackets. Lines marked **Decide** or **Fix first** need you before submitting.

---

## Shared details

- **App name** [30]: Pickle's Dash
- **Developer / seller:** 3UILD
- **Copyright:** © 2026 3UILD
- **Bundle / package ID:** com.gymmaps.picklesdash
- **Primary category:** Games › Arcade. **Secondary:** Games › Casual.
- **Price:** Free, with one in-app purchase.
- **Privacy policy URL:** https://pickles-snort-dash.vercel.app/privacy-policy.html (**Fix first**: see "Before you submit").
- **Support URL:** https://pickles-snort-dash.vercel.app (or a simple support page). **Support email:** hello@3uild.io
- **Marketing URL (optional):** https://pickles-snort-dash.vercel.app

## Apple App Store

**Subtitle** [30]
> Tiny legs. Mighty snorts.

**Promotional text** [170] (you can change this any time without a new review, so use it for the Daily worlds)
> A new Daily world every day! This week: pyramids, neon Japanese streets, jellyfish reefs, Day of the Dead fiestas, the northern lights and Greek islands.

**Description** [4000]
> A seagull stole her favourite toy. Now Pickle is flying after it.
>
> Pickle the pug was having a lovely walk on Brighton Pier with her squeaky pickle when a cheeky seagull swooped down and pinched it. One mighty snort later, she's airborne. Help her chase that seagull from the seaside across Britain, past castles, mountains, cliffs and bridges, and bring her squeaky pickle home.
>
> ONE TAP TO SNORT
> Tap to snort and fly. Weave between giant gherkins, dodge the birds, and see how far those tiny legs can take you.
>
> A NEW WORLD EVERY DAY
> The Daily Dash is a fresh course every day, the same for everyone. Fly past pyramids, through neon city streets, under the sea with jellyfish, and across the Arctic under the northern lights. Then see where you land on today's board.
>
> COLLECT PICKLES, DRESS HER UP
> Every pickle you grab goes in the bank. Spend them on more than a hundred hats, specs, collars, outfits and trails, from a bobble hat to a full bee costume.
>
> LITTLE SURPRISES
> Pickle rain, a ginger cat who drops by with treats, and hidden surprises in every world.
>
> • Simple one-tap controls, easy to learn
> • Easy and Standard modes
> • A new Daily course every day
> • Leaderboards: beat your best and climb the board
> • Plays offline
> • No account needed
>
> Pickle's Dash is free to play with ads between runs. A one-off purchase removes the ads and unlocks the exclusive Superstar suit.

**Keywords** [100, commas, no spaces needed]
> pug,dog,puppy,cute,arcade,one tap,casual,flying,tap,daily,pickle,endless,offline,dress up,seagull

(Don't use other games' names, like "flappy", as keywords. Apple rejects them.)

**What's New** (first version)
> Pickle's first flight! Chase the seagull across Britain and try a new Daily world every day.

**In-app purchase** (App Store Connect › In-App Purchases)
- Type: Non-Consumable
- Reference name: Remove ads
- Product ID: `remove_ads` (must match exactly; the game looks for this ID)
- Display name [30]: Remove ads + Superstar suit
- Description [45]: No ads between runs, plus an exclusive outfit
- Price: £2.99
- Review screenshot: Settings showing the Remove ads row.

**App Review notes**
> No login is needed. The Remove ads purchase is in Settings (the gear, top left) and on the game-over card after a few games. Restore purchases is also in Settings. Ads are served by Google AdMob, and the consent form appears on first launch. Daily courses are new levels for the same game, downloaded from our server.

**Age rating:** answer "None" to everything. Crashing into a giant gherkin is a cartoon bonk with no harm shown, so you can answer None, or "Infrequent/Mild" cartoon violence if you'd rather be cautious. Say Yes to "contains ads" where it's asked. The expected result is 4+.

**App Privacy** (privacy labels). Answer based on what the game and AdMob collect:
- **Identifiers › Device ID:** collected by AdMob, used for third-party advertising, and used to track (only when the player allows tracking at the iOS prompt).
- **Identifiers › User ID:** a random player ID the game creates, used for the leaderboard and Daily goes. Used for app functionality, not linked to identity.
- **Usage data › Advertising data:** collected by AdMob for third-party advertising.
- **User content › Other user content:** the initials a player chooses for the leaderboard. Used for app functionality.
- **Gameplay content:** scores. Used for app functionality.
- **Diagnostics:** only tick this if you turn on crash reporting.

## Google Play

**Short description** [80]
> Tiny legs. Mighty snorts. Help Pickle the pug chase down a toy-stealing seagull!

**Full description** [4000]: the same as the Apple description above.

- **Category:** Arcade. **Tags:** Casual, Arcade, Cute, Offline, Single player.
- **Contains ads:** Yes.
- **In-app products:** Managed product `remove_ads`, title "Remove ads + Superstar suit", £2.99.
- **Content rating:** fill in the IARC questionnaire. There's no violence beyond a cartoon bonk, no chat, no sharing of location, and players can't talk to each other. Expected result: PEGI 3 / Everyone.
- **Data safety:** declare the same items as Apple's App Privacy list. Data is encrypted in transit (HTTPS), and nothing is sold. For the deletion question: the player ID and scores aren't linked to a person, and deleting the app removes the local data.

## Before you submit

1. **Fix first: the privacy policy is out of date.** It only mentions rewarded ads. It also says scores aren't linked to any identifier, which is no longer true. It needs updating to cover:
   - banner and full-screen ads (not just rewarded)
   - the random player ID used for the leaderboard and Daily goes
   - the Remove ads purchase
   - Daily courses downloaded from our server
   - the ad consent and tracking prompts

   I can draft this.
2. **Decide: who the game is for.** It's a cute pug game, so Google may decide it appeals to children even if you don't target them. If the target audience includes under-13s, Google's Families rules apply: AdMob has to be set to child-directed, which means less personalised ads and lower ad income, and Apple's Kids category has extra ad rules too. The simplest route is a target audience of 13+ and not choosing the Kids category. That matches the current privacy policy ("not directed at children under 13").
3. **Swap in the real AdMob ad unit IDs** and switch off test ads in the game. I'll do this once you have the IDs.
4. **Create the `remove_ads` product** in both stores, with the details above.
5. **Graphics:** see the graphics brief ([graphics-brief.md](graphics-brief.md)).
