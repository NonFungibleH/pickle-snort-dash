# Endless route, Daily France and amends: implementation plan

**Spec:** docs/superpowers/specs/2026-12-08-endless-and-france-design.md
**Execution:** inline (single-file game), with art drawn by helpers into scratch files and merged here. One whole-branch review at the end.

## Global constraints
- Physics and hitbox unchanged. 0–50 difficulty identical to today.
- Old saves load: bank, owned, postcards, best, name. Item ids are fixed forever.
- Daily rolls use seeded randoms only.
- No names for the cat, family or home in UI or comments; route/names.sh passes.
- No emoji on screen; no "jars" in player text; ads never during play.

## Tasks
1. **Difficulty curve.** `diff(at)` keeps 0–50 and adds a gentle slope to 2000, then steep. Test: values at 0, 50, 49 match today; the gap shrinks monotonically after 50; the bot passes 2000.
2. **Route.** 40 new zones after home with lengths 25→67, the 40 CARDS, and the night loop of 54 at 15 each. Test: zone starts; last card ≈2000; loop zone ids; names.sh.
3. **Sky cycle.** Tint by score phase. Test: the tint function at sample points; a render.
4. **Goals.** knight → 10 postcards; gold suit → 50. Test: goalHave.
5. **Daily France.** Course zones, fixed difficulty, finish → postcard + loop; berets; croissant; postcards tabs. Test: seeded determinism; the course loops; the card is awarded once.
6. **Mode chips.** Easy · Standard · Daily; the board follows. Test: the chip switches the run mode and the board.
7. **Wardrobe.** New items, glitter, prices ×2.5, gift 150, mint owned, buy box at the bottom. Test: prices; old owned intact; tile class; layout order.
8. **HUD and feel.** Pickle pill, birds, crash settle, mouth gherkin, presenter. Tests per item.
9. **Board pug.** Server wear store and validation; client card. Server tests.
10. **Wrap-up.** Suite, review, fixes, docs, merge, push, apps.
