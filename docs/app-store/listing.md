# App Store and Google Play listing: Pickle's Dash

Everything to type into App Store Connect and the Google Play Console. Character limits are in brackets. What is left to do is at the end.

---

## Shared details

- **App name** [30]: Pickle's Dash
- **Developer / seller:** 3UILD
- **Copyright:** © 2026 3UILD
- **Bundle / package ID:** com.gymmaps.picklesdash
- **Primary category:** Games › Arcade. **Secondary:** Games › Casual.
- **Price:** Free, with one in-app purchase.
- **Privacy policy URL:** https://pickles-snort-dash.vercel.app/privacy-policy.html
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
> No login is needed. The Remove ads purchase is in Settings (the gear, top left) and on the game-over card after a few games. Restore purchases is also in Settings. Ads are served by Google AdMob. Every player is treated as a child: ads are non-personalised, rated for general audiences, and the app does not track or use the advertising identifier, so there is no tracking prompt. There are no accounts; players who saved a score can remove their name and scores in Settings > Delete my name and scores. Daily courses are new levels for the same game, downloaded from our server.

**Age rating:** answer "None" to everything. Crashing into a giant gherkin is a cartoon bonk with no harm shown, so you can answer None, or "Infrequent/Mild" cartoon violence if you'd rather be cautious. Say Yes to "contains ads" where it's asked. The expected result is 4+.

**Kids Category:** no. It isn't made for children in particular; don't write "for kids" or "for children" in any listing text (Apple keeps those words for the Kids Category).

**App Privacy** (privacy labels). "Is it used to track you?" is **No** for every line.

| Data | Where it comes from | Purpose | Linked to the player? |
|---|---|---|---|
| Identifiers › User ID | the random player ID | App functionality | Yes |
| User content › Gameplay content | scores | App functionality | Yes |
| User content › Other user content | the board name and outfit | App functionality | Yes |
| Location › Coarse location | AdMob, from the IP address | Third-party advertising, Analytics | Yes |
| Identifiers › Device ID | AdMob | Third-party advertising, Analytics | Yes |
| Usage data › Product interaction | AdMob | Third-party advertising, Analytics | Yes |
| Usage data › Advertising data | AdMob | Third-party advertising, Analytics | Yes |
| Diagnostics › Crash data | AdMob | Third-party advertising, Analytics | No |
| Diagnostics › Performance data | AdMob | Third-party advertising, Analytics | Yes |

(The AdMob lines follow [Google's own list](https://developers.google.com/admob/ios/privacy/data-disclosure). Check it again on the day you submit.)

## Google Play

**Short description** [80]
> Tiny legs. Mighty snorts. Help Pickle the pug chase down a toy-stealing seagull!

**Full description** [4000]: the same as the Apple description above.

- **Category:** Arcade. **Tags:** Casual, Arcade, Cute, Offline, Single player.
- **Contains ads:** Yes.
- **In-app products:** Managed product `remove_ads`, title "Remove ads + Superstar suit", £2.99.
- **Content rating:** fill in the IARC questionnaire. There's no violence beyond a cartoon bonk, no chat, no sharing of location, and players can't talk to each other. Expected result: PEGI 3 / Everyone.
- **Target audience:** tick **13-15, 16-17 and 18 and over** only (decided 13 Dec 2026, so the app doesn't have to ask anyone's age). Nothing in the listing may say it is for kids, children, families or all ages. Adverts stay child-safe for everyone anyway.
  - **The risk:** Google checks this against the store pictures and may reject the app if they look made for children ("youthful animation or young characters"). If that happens, either change the pictures, or declare children too and put the age question in: it is built and tested in git commit `26935f0` (`git revert` its revert).
- **Advertising ID:** "Does your app use an advertising ID?" **No** (the app has that permission removed).
- **Data safety:** collects data: yes. Encrypted in transit: yes. Can people ask for deletion: yes, link https://pickles-snort-dash.vercel.app/privacy-policy.html#delete. Does the app let people create an account: no (if Google disagrees, the same link and the button in Settings answer it).
  - *Personal info › User IDs* (the random player ID), *App activity › Other user-generated content* (board name) and *App activity › Other actions* (scores): collected, not shared, for app functionality. Saving a score is optional.
  - *Location › Approximate location* (from the IP address), *App activity › App interactions*, *App info and performance › Crash logs* and *Diagnostics*, *Device or other IDs*: collected and shared by AdMob, for advertising, analytics and fraud prevention. (Follows [Google's own list](https://developers.google.com/admob/android/privacy/play-data-disclosure).)
  - *Financial info › Purchase history*: no. Google takes the payment and we don't store it.

## Before you submit

**You, in AdMob** (admob.google.com, with your own Google account)
1. Create the account and fill in payment details.
2. Add two apps, iPhone and Android, named Pickle's Dash. Each gets an app ID (it has a ~ in it).
3. In each app create three ad units: **Rewarded**, **Interstitial**, **Banner**. Each gets an ID (it has a / in it).
4. On each Rewarded unit, turn on server-side verification with the address https://pickles-snort-dash.vercel.app/api/ssv
5. Copy the app-ads.txt line AdMob gives you (it has your publisher ID in it). It goes on the website, so AdMob can check the game is yours.
6. Send Claude that line, the 2 app IDs and 6 ad unit IDs. They are not secret.

**You, in App Store Connect:** accept the Paid Apps agreement and fill in bank and tax details (the purchase won't work without it), create the app with the bundle ID above, add the `remove_ads` product.

**You, in Play Console:** create the app, fill in the payments profile, add the `remove_ads` product. If it is a personal account made after 13 November 2023, Google wants a closed test with at least 12 testers for 14 days in a row before the game can go public, so start that early.

**Then Claude:** puts the real AdMob IDs in, switches test ads off, and makes the two store builds for you to sign and upload.
