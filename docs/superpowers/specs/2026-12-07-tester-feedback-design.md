# Tester feedback batch — design

Date: 2026-12-07. Game: Pickle's Dash (`index.html`, single file, Capacitor apps + web build).

## Why

First people to play the web build found it confusing in places and too quick to move past its best bits. The places fly by before you can enjoy them. Pickles look like beans and nobody knows they buy clothes. The instructions don't explain the game. The treat power-up isn't obvious. Postcards add nothing. The owner wants the game clearer and more rewarding: more to collect and wear, a Christmas range, carrots back, and a share picture and icon that show off the pug.

Success: a new player understands the game from the first screen, notices places as they pass, knows what pickles are for, and finds something to spend them on.

## Goals

1. **Drop postcards** completely.
2. **Places last longer**: about three times as long, with fewer places on the route.
3. **Pickles are clearly money for the wardrobe**.
4. **Short first-time instructions that make sense**.
5. **Clearer treat power-up**: a shield bubble, a countdown bar at the top, and a one-time explainer.
6. **Christmas section** in the wardrobe.
7. **Items you can afford come first** in each wardrobe tab.
8. **Share picture and app icon**: the pug sitting as the main focus, with the title behind her.
9. **Pickles look like pickles** (gherkins), not edamame beans.
10. **More outfits and accessories**.
11. **Carrots are back**: the cat throws them, and each is worth more than a pickle.

## Non-goals

- No change to physics, hitbox, jar gaps or the difficulty curve.
- No new ads, no change to ad limits; ads never during play.
- No new currency. Carrots add to the same pickle bank.
- The intro story comic stays (it is story, not instructions).
- No server changes.

## Anti-goals (a failure even if it works)

- Naming the cat, the family or any real place, in the UI or in code comments.
- Anything that blocks the pug or the flight path (the cat and seagulls stay out of the way).
- Instructions longer than what they replace.
- Breaking old saves: owned items, bank, wear, stats, best scores and Daily Dash must survive the update.

## Constraints

- Everything stays in `index.html`; sprites are drawn in code.
- **Daily Dash:** each day's run must stay the same for everyone. New gameplay randomness, such as the cat's visits and what she throws, must use a seeded stream in a Daily Dash, the way the cat uses `cRand`. Looks-only randomness can use `Math.random`.
- Saves use fixed ids; never reuse an id for a different item.
- The test suite in the scratchpad (`looks/suite.sh`) must stay green, with tests updated where behaviour is meant to change.

## Approaches

Building it: there is one sensible way, extending the existing single-file game in place in a few staged branches, the same as stages 1–5. A rewrite or separate files would break the single-file setup that the web build and Capacitor share.

Route length (owner chose **A**):
- **A. About 3x longer, fewer places.** Each place lasts 15 jars. Keep 2 places from each of the 7 parts of the route (14 places, 210 jars to get home, about the same as now). Some drawn places leave the route.
- B. 3x longer, keep all 37: home becomes about 600 jars away, so almost nobody sees the later places.
- C. 2x longer, keep all: home becomes about 400 jars away.

Treat look (owner chose **shield bubble**; a see-through ghost was the other option).

Christmas (owner chose **all year, own tab**; December-only was the other option).

Wardrobe order (owner chose **within each tab**; moving the Wardrobe button was the other option).

## The design

### 1. Postcards out
- Remove the Postcards button, the album, the "📮 New postcard!" pop-up, postcard counting and postcard sharing.
- The **Royal robe** goal "Collect every postcard" becomes **"Play 50 games"**. Anyone who already owns it keeps it.
- The saved postcard data (`pickleCards`) is left in storage, unused.
- The album also offered "watch the intro / ending again". That replay goes to Settings ("Watch the story"), with the ending listed only after the player has reached home.

### 2. Longer places
- Every place on the route lasts **15 jars**.
- The route keeps **2 places from each of the 7 regions** (`rg` 0–6), in route order, so the trip still goes out and comes home. The `trip` leg starts at the first rg1 place and the `home` leg at the first rg6 place, so those goals move with it.
- Which 2 per region: the builder picks the two strongest-looking, keeping the first place of each region so the region still opens the same way. The choice is listed in the plan for the owner to see.
- Dropped places stay in the code but come off the route. The intro comic still draws the harbour scene by its function, even if the harbour leaves the route.
- Daily Dash keeps starting at a region's first place (`dailyRegion`). The region emoji in shared results stays.
- Fade between places as now.

### 3. Pickles are money
- Wherever the bank shows, it reads **"🥒 N to spend"** instead of "N saved" or a bare number: the title, the game-over card and the wardrobe.
- Game-over card: "+N 🥒" for the run, then the total to spend. When the bank can buy at least one item the player doesn't own, the Wardrobe button gets a small badge and the line **"You can buy something new!"**
- Title screen: the Wardrobe button shows the same badge in the same case.
- The bank also counts carrots (section 11).

### 4. First-time instructions
- The **How to play** card is cut to three lines, each with its picture:
  1. **Tap** to snort up. Fly through the gaps.
  2. **Grab pickles 🥒**: spend them on clothes in the Wardrobe.
  3. **One bump and it's over** (Easy gives 5 lives).
- Birds, treats and carrots are explained in the game the first time each appears, with a short floating line held for about 2 seconds:
  - birds: "Dodge the birds!"
  - treat: section 5
  - carrot: "Carrot! Worth 5 🥒"
- Each first-time line shows once per device, stored in localStorage.
- First launch: Play, then the intro comic, then **the short How to play card once** ("Let's go!" starts the run), then the run. Stored once per device; players who already played don't see it again. The card stays reachable from the title ("How to play" button). *(Builder's call, from the review: otherwise a new player is never told to tap or what pickles are for.)*

### 5. Treat power-up
- While treat power is on, Pickle sits inside a **gold shimmering bubble**. The bubble flickers in the last second.
- A **countdown bar** runs across the top of the screen under the score, gold, shrinking left to right over the 5 seconds.
- The **first time** a player gets a treat, the game says **"Treat! Nothing can hurt Pickle for 5 seconds"** in big text for about 2 seconds. It is stored once per device.
- Behaviour stays the same: 5 seconds, can't be hurt, the same sources (the cat bats them, or they float in gaps).

### 6. Christmas tab
- A new wardrobe tab **"Christmas 🎄"**, available all year. Each item goes on an existing slot (hat, specs, outfit, collar or trail), so wearing one swaps out whatever is in that slot.
- Items, with prices in pickles:
  - Santa hat (hat, 60)
  - Santa suit (outfit, 200)
  - Elf hat (hat, 60)
  - Elf costume (outfit, 180)
  - Reindeer antlers with a red nose (hat, 120)
  - Christmas jumper (outfit, 150)
  - Snowman scarf (collar, 80)
  - Jingle bell collar (collar, 90)
  - Tinsel trail (trail, 160)
- Prices are the builder's to tune within those ranges.

### 7. Wardrobe order
Each tab lists items in this order:
1. **can buy now** (unowned, price ≤ bank), cheapest first, with the price shown as **"Buy · 🥒 N"**;
2. owned (wearing first);
3. too expensive, cheapest first;
4. locked goals.

The grid re-sorts after a purchase.

### 8. Share picture and app icon
- A new drawing of the pug **sitting** (front-facing, sitting on her haunches, tongue out, wearing the default pink collar), in the same style as `drawPickle`.
- **Share picture** (1200×630, `share-card.png`): the seaside scene, a big "Pickle's Dash" title behind the pug, and the pug sitting large in front, overlapping the title. A few pickles around her, and the tagline pill.
- **App icon** (`assets/icon-only.png`, `assets/icon-foreground.png`, and the web `app-icons/*`): the sitting pug on the sky and grass background, with "Pickle's Dash" behind her if it still reads at small sizes. If the title doesn't read at 48 px, show only the pug. The native icons are regenerated with `@capacitor/assets`; they reach phones with the next store build.
- The share picture gets a new filename again, so cached previews refresh.
- The picture players send from the in-game Share button (`shareCard()`, 1080×1350) already shows a big pug and stays as it is. *(Builder's call.)*

### 9. Pickles that look like pickles
- `drawPk` is redrawn as a **gherkin**: longer than wide, a slight curve, dark-to-mid green with lighter bumps (warts), a stalk nub at one end and a highlight streak. It keeps the soft glow behind it so it reads as something to collect.
- The same drawing is used everywhere a pickle appears: in the game, the How to play icon, the wardrobe and the share picture.
- The giant jar columns don't change. They are already big dark gherkins, so the collectible must not look like a small copy of what you crash into. It is **bright lime green with a white outline and a twinkling sparkle**, smaller and tilted, against the jars' dark ridged green. *(Builder's call, from the review.)*

### 10. More outfits and accessories
About 18 new items, priced among the existing ones. All drawn in code on the existing slots.
- **Hats:**
  - Baseball cap
  - Bucket hat
  - Hard hat
  - Bunny ears
  - Unicorn horn
  - Halo
- **Specs:**
  - Ski goggles
  - Nerdy glasses
  - Pixel shades
- **Outfits:**
  - Hoodie
  - Dungarees
  - Bee costume
  - Astronaut suit
  - Tuxedo
- **Collars:**
  - Daisy chain
  - Pearl necklace
  - Gold medal
- **Trails:**
  - Leaves
  - Fireworks
  - Mini pickles
- One or two can be goal unlocks instead of a price. Suggested: Astronaut suit "Score 100", Gold medal "Score 40". All the rest have a price.

### 11. Carrots
- **The cat throws them.** The cat already pops up at the bottom-right and bats a treat into the gap ahead. From now on, her visits **alternate: treat, carrot, treat, carrot…**, starting with a treat. A carrot flies the same way a treat does: batted up into the open gap ahead of the pug, where it floats until caught or scrolled away. The owner said the children are not in the game any more, so no children come back.
- **A carrot is worth 5 🥒.** "+5" pops up on catching it, and it counts toward the bank and the "most pickles in a run" goal.
- So treats don't get rarer, the cat visits a bit more often: every **12–17 jars** instead of 25–35 (every other visit is a treat, so a treat still comes about every 29 jars), with the first visit at jar 10–17. (Changed from 18–26 after the final review: 18–26 made treats about a third rarer.) *(Builder's call.)*
- A new carrot drawing: orange, tapered, with a green leafy top and the same soft glow as other pickups. The old `drawCarrot` in commit 48e6364 can be the starting point.
- **Daily Dash:** the cat's timing already comes from the seeded `cRand`, and the treat/carrot alternation is fixed, so every player gets the same carrots on the same day.
- The cat stays where she is now, at the bottom-right, never in the flight path. A carrot, like a treat, only goes into open air, never into a jar.
- The cat's "Meow!" stays. The first carrot shows "Carrot! Worth 5 🥒" (section 4).

### 12. Free looks and a starting wallet (added by the owner mid-build)
- **More free looks.** These are owned and wearable from the start, for every player, shown as "Free":
  - Party hat
  - Baseball cap
  - Round specs
  - Nerdy glasses
  - Striped jumper
  - Blue collar
  - Green collar
  - Daisy chain
  - Bubbles trail
  - The pink collar, as now.
- **Pickles to start with.** Every save gets **100 🥒 once**, existing players included. The title shows **"🎁 100 🥒 to start you off! Spend them in the Wardrobe"** until the player first opens the wardrobe. *(Builder's call: the amount and the message.)*

## Left to the builder

- Exact pixel layout of the countdown bar, badge and bubble.
- Final choice of the 14 route places (rule above), with the list shown in the plan.
- Exact prices within the ranges given.
- How each new item is drawn, in the existing style.
- Splitting the work into stages and branches; suggested order: 1+9, then 2, then 3+7+4+5, then 11, then 6+10, then 8.
