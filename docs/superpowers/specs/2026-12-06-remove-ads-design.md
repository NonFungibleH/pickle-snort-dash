# Remove ads: design

Approved by the owner on 2026-12-06.

## Why
A second source of income alongside ads: a one-off purchase for players who'd rather not see them. It must not change the game itself.

## Goals
- A one-off £2.99 "Remove ads" purchase in the iOS and Android apps.
- Once bought, no banners and no full-screen ads, ever, including offline.
- A "Restore purchases" option (an Apple requirement).

## Non-goals and anti-goals
- **No gameplay changes.** The purchase removes ads and nothing else.
- **No nagging.** No pop-ups or interruptions to sell it. It's offered only in Settings, and through a small link on the game-over card for players who already see ads.
- No server, no accounts, no third-party dashboards.
- Nothing on the website, which shows no ads and sells nothing.

## Approaches
1. **@capgo/native-purchases 9.x (chosen).** Free (MPL-2.0), built for Capacitor 9, updated December 2026. It uses StoreKit 2 and Google Play Billing directly, which check purchases on the phone. No server needed.
2. RevenueCat. Very good for subscriptions and analytics, but it needs another account, keys and a dashboard for one £2.99 item. Rejected as overkill.
3. cordova-plugin-purchase. It works, but is Cordova-first with more setup. Rejected.

## Design
- **Product:** non-consumable, ID `remove_ads`, at the £2.99 price tier in App Store Connect and the Google Play Console. The owner creates it in both.
- **Price label:** taken from the store (`priceString`, in the player's own currency). It shows "£2.99" if the store can't be reached.
- **Entitlement:**
  - The phone remembers the purchase in localStorage (`pickleNoAds` = `'1'`), so ads stay off offline and before the store answers.
  - On each launch the app quietly asks the store (`getPurchases`, in-app, iOS current entitlements only). If the answer comes back and has no valid `remove_ads`, the flag is cleared: a refund brings ads back. On Android a purchase only counts when `purchaseState === "1"`. If the store can't be reached, the flag is left as it is.
- **What it removes:** the adaptive banner and the interstitial on Again. The rewarded "watch an ad to continue" stays offered: it's opt-in and useful to paying players.
- **Where to buy:**
  - Settings has a row "Remove ads" with a price button, plus a "Restore purchases" button. Once owned, the row reads "Ads removed ✓" and the buy button goes.
  - The game-over card has a small text link "Remove ads · £2.99", shown only in the native app, when not owned, and after the player's first 3 games (the same point the full-screen ads begin).
  - Both rows are hidden on the web, or when the purchases plugin is missing or billing isn't supported.
- **Outcomes the player sees:**
  - Bought: the banner goes straight away, with "Thanks! Ads removed 🐾".
  - Cancelled: nothing happens.
  - Still pending (Android slow payment): "Payment pending, ads go once it clears".
  - Failed: "Couldn't complete the purchase, try again".
  - Restore: "Ads removed 🐾" or "No purchase found".

## Left to the builder
- Exact placement and styling within the existing Settings rows and card styles.
- Function names and how the plugin calls are wrapped.
- The store setup steps for the owner (App Store Connect, Play Console, test accounts), written up when the work is handed over.
