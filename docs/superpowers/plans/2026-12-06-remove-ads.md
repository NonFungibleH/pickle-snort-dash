# Remove ads Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A one-off £2.99 `remove_ads` purchase in the native app that switches off banners and interstitials for good, with Restore and refund handling.

**Architecture:** One small block in the body script of `index.html`, next to the ads module. It wraps the `NativePurchases` Capacitor plugin (reached as `CAP('NativePurchases')`, overridable in tests through a variable) and owns one flag, `noAds`, cached in localStorage. The ads module checks `noAds` in `syncBanner()` and `again()`. The UI goes in the existing Settings rows and the game-over card.

**Tech Stack:** `@capgo/native-purchases@^9.0.0` (StoreKit 2 and Play Billing), Capacitor 9, plain JS. Tests use the headless-Chrome runner from the Wardrobe work (`.../scratchpad/ward/run.sh`, which injects `window.__ev` for block-scoped access) with a fake plugin object.

**Spec:** `docs/superpowers/specs/2026-12-06-remove-ads-design.md`

## Global Constraints
- Product ID `remove_ads`, non-consumable (`productType:'inapp'`). Fallback price label `£2.99`.
- localStorage key `pickleNoAds` = `'1'` when owned.
- Removes the banner and the interstitial only. The rewarded Continue stays.
- No pop-ups. The game-over link shows only when native, not owned, and `pickleGames >= 3`.
- Purchase UI is hidden on the web and when the plugin is missing or `isBillingSupported` is false.
- Android purchases count only with `purchaseState === "1"`. iOS uses `getPurchases({productType:'inapp',onlyCurrentEntitlements:true})`.
- Copy, exactly: `Remove ads`, `Restore purchases`, `Ads removed ✓`, `Thanks! Ads removed 🐾`, `Payment pending, ads go once it clears`, `Couldn't complete the purchase, try again`, `Ads removed 🐾`, `No purchase found`.
- Commit author `3UILD`. Work on local branch `remove-ads`, and merge only when the owner says so.

## Review Focus
1. Store unreachable at launch (`getPurchases` throws) → a cached owner stays ad-free. *(Task 1 test)*
2. Refund: the store answers with no `remove_ads` → the flag clears and the banner can come back. *(Task 1 test)*
3. The player buys while the game-over card and banner are showing → the banner hides straight away and `--ad-h` goes to 0, so the card reflows. *(Task 1 test)*
4. The purchase sheet is cancelled (plugin throws) → no message, no state change, and the buttons work again. *(Task 2 test)*
5. Double-tapping Buy → only one `purchaseProduct` call while one is in flight. *(Task 2 test)*

---

### Task 1: Owning the purchase, and gating the ads

**Files:**
- Modify: `index.html` (new block before `adsBoot`; `syncBanner()` `want`; `again()` interstitial condition)
- Test: `/private/tmp/claude-501/s/979959429055/scratchpad/iap/t1.js` (run with `.../ward/run.sh`)

**Interfaces:**
- Produces:
  - `let IAP` (plugin or null, defaults to `CAP('NativePurchases')`) and `let noAds:boolean`.
  - `setNoAds(v:boolean):void`: saves to localStorage, then calls `syncBanner()` and `updIap()`.
  - `ownsNoAds(purchases:Transaction[]):boolean`.
  - `iapCheck():Promise<void>`: asks the store and updates `noAds`; a throw leaves it alone.
  - `iapBoot():Promise<void>`: checks billing is supported, fetches the price into `iapPrice:string`, then calls `iapCheck()`.
  - `updIap():void`: a no-op stub in this task; Task 2 fills it in.

- [ ] **Step 1: Test.**
  - `ownsNoAds([{productIdentifier:'remove_ads',purchaseState:'1'}])` is true.
  - `ownsNoAds` with `purchaseState:'2'` is false.
  - `ownsNoAds` with an iOS-style entry (no `purchaseState`) is true.
  - `ownsNoAds([{productIdentifier:'other'}])` is false.
  - `localStorage.pickleNoAds='1'`, then a fake whose `getPurchases` throws, then `await iapCheck()`: `noAds` is still true.
  - A fake whose `getPurchases` returns `{purchases:[]}`, then `await iapCheck()`: `noAds` is false and `pickleNoAds` is removed.
  - With the fake AdMob from `flow.js`, end a run with the over card showing: `__banner==='show'`. Then `setNoAds(true)`: `__banner==='hide'` and `--ad-h` is `0px`.
  - With `noAds`, `pickleGames=5`, `interReady=true` and `lastFullAd=0`: three Again clicks give `__inter===0`.
  - The Continue is still offered with `noAds` (score 12, `rewardReady=true`).
- [ ] **Step 2: Run it and check it fails** (`ownsNoAds is not defined`).
- [ ] **Step 3: Implement.** Make `syncBanner`'s `want` false when `noAds`. Add `!noAds` to the interstitial condition in `again()`. Load `noAds` from storage at startup. Call `iapBoot()` after `adsBoot()`, and don't block on it.
- [ ] **Step 4: Run it and check it passes,** along with t1, t2, t3, t5 and flow from the Wardrobe suite.
- [ ] **Step 5: Commit.**

### Task 2: Buy and Restore buttons

**Files:**
- Modify: `index.html` (Settings rows after `#privRow`; a link in the `#over` card below `.acts`; handlers; `updIap()` body)
- Test: `.../scratchpad/iap/t2.js`

**Interfaces:**
- Consumes: `IAP`, `noAds`, `setNoAds`, `iapPrice`, `iapCheck` from Task 1.
- Produces:
  - `buyNoAds():Promise<'bought'|'cancelled'|'pending'|'failed'|'busy'>`.
  - `restoreNoAds():Promise<boolean>`.
  - `updIap():void`: shows or hides `#iapRow`, `#restRow` and `#ovNoAds`, and sets the price text.
- Elements: `#iapRow` (label `Remove ads`, button `#iapBuy` with the price text), `#restRow` (button `#iapRest`), `#iapMsg` (a small status line in Settings), and `#ovNoAds` (a link button on the over card, text `Remove ads · <price>`).

- [ ] **Step 1: Test** (each case uses a fresh fake).
  - **Not native** (`IAP=null`): `#iapRow`, `#restRow` and `#ovNoAds` are hidden.
  - **Fake with price `£2.99`, not owned:**
    - `#iapBuy` reads `£2.99`.
    - The over card after a run with `pickleGames=5` shows `#ovNoAds` as `Remove ads · £2.99`.
    - With `pickleGames=1`, `#ovNoAds` is hidden.
  - **`purchaseProduct` resolves** `{productIdentifier:'remove_ads',purchaseState:'1'}`:
    - Clicking `#iapBuy` makes `noAds` true and `#iapMsg` reads `Thanks! Ads removed 🐾`.
    - `#iapRow` label reads `Ads removed ✓` and `#iapBuy` is hidden.
    - `#ovNoAds` is hidden.
  - **`purchaseProduct` rejects** `{message:'User cancelled'}`: `noAds` stays false, `#iapMsg` is empty, and `#iapBuy` is enabled.
  - **It rejects** `{message:'network'}`: `#iapMsg` reads `Couldn't complete the purchase, try again`.
  - **It resolves** with `purchaseState:'2'`: `noAds` stays false and `#iapMsg` reads `Payment pending, ads go once it clears`.
  - **Double-click** `#iapBuy` with a slow fake: `purchaseProduct` is called once.
  - **Restore** with `getPurchases` returning remove_ads: `#iapMsg` reads `Ads removed 🐾` and `noAds` is true. With an empty result it reads `No purchase found`.
- [ ] **Step 2: Run it and check it fails.**
- [ ] **Step 3: Implement.**
  - Treat a rejection as a cancel when `/cancel/i` matches its message or code.
  - `#ovNoAds` opens the purchase directly. Its result message shows as a short toast using `txt()`, or in the card under the link.
  - Settings rows reuse the `.srow` and `.go.sm` styles of `#privRow`.
- [ ] **Step 4: Run it and check it passes,** with the full suite. Take screenshots: Settings at 375x667 with the row, and the over card at 375x667 with a 60px banner and the link.
- [ ] **Step 5: Commit.**

### Task 3: Plugin, notes, review, hand-over

**Files:**
- Modify: `package.json`/`package-lock.json` (`npm install @capgo/native-purchases@^9.0.0 --legacy-peer-deps`); the native projects (via `npx cap sync`); `CLAUDE.md` (an ads section line about Remove ads).

- [ ] **Step 1: Install the plugin and run `npm run build && npx cap sync`.** Expect `@capgo/native-purchases@9.0.0` in the sync's plugin list for both platforms.
- [ ] **Step 2: Check the Android build has the billing permission** (from the plugin's manifest merge) and that the iOS Package.swift lists the plugin.
- [ ] **Step 3: Update CLAUDE.md.**
- [ ] **Step 4: Have a fresh reviewer check the whole branch,** then do one fix pass with tests.
- [ ] **Step 5: Commit.** Hand over the store setup steps:
  - App Store Connect: in-app purchase, non-consumable, ID `remove_ads`, £2.99 tier, Paid Apps agreement, sandbox tester.
  - Play Console: one-time product `remove_ads`, £2.99, license testers, and an internal testing track (needed before purchases work).
