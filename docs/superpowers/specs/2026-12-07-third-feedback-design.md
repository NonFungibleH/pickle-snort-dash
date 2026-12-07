# Third feedback batch: design

Owner's tester notes, 7 Dec 2026, with the owner's answers. The 50-postcard idea is parked for later.
Also ships the wardrobe tab layout and the Android build fix already on branch `wardrobe-tabs`.

## Why
Testers lost a high score by not tapping Save, couldn't get back to the menu from game over or How to play,
couldn't catch pickle rain, were confused by Free / Wear / On and by buying with one tap, saw the same player
many times on the board, and found the home-screen pug flickering. The owner wants drawn icons instead of emojis.

## What changes

1. **Game over → Menu.** A Menu button sits next to Again on the game-over card and returns to the title.
2. **"Postcards" not "Scrapbook".** The button, heading and labels say Postcards. Still the ten landmarks.
3. **Pickle rain you can catch.**
   - About 3 points before the shower, the cat pops up in the bottom-right dressed as a weather presenter
     (hat, tie, pointer) and says "Pickle storm ahead!".
   - The pickles fall in front of Pickle and slower, starting from points on screen ahead of her, so the
     player sees them coming and can line up under them. Still 25 over about 6 s, still only in open air.
4. **"Orange cat suit"** is the new name of the `gingercat` outfit (the id stays).
5. **Scores save themselves.**
   - Each phone or browser gets a hidden player id (`picklePid`).
   - The first time a score makes the board, the name box shows ("Your name for the board"). The score is
     saved when they tap Save, or when they leave the card (Again, Menu, Wardrobe) even without tapping Save.
     A blank box saves as PUP plus 3 digits.
   - After that the name is remembered (`pickleName`) and every new best saves on its own, with no box.
   - Settings has "Board name: NAME · Change".
6. **One entry per player, and names are unique.**
   - The server keeps one entry per player id on each board: their best (`ZADD GT`).
   - Names belong to one player id (`pickle:names`, lower-case name → pid; `pickle:pname`, pid → name).
     A name owned by someone else gets "That name's taken, try another". Changing name frees the old one.
   - Old entries (from before player ids) are shown under their initials; the board shows each name once,
     at its best score.
7. **Drawn icons instead of emojis** everywhere on screen: pickle, postcard, wardrobe hat, daily calendar,
   ad/film, settings gear, gift, share, Christmas tree, lock, tick, close. One inline SVG sprite, drawn in the
   game's flat style. Canvas pop-ups draw the gherkin instead of 🥒. Emojis stay only in text shared to other
   apps and in page meta tags.
8. **How to play has a Back button** when opened from the menu (the first-ever How to play still ends with
   "Let's go" into the game).
9. **Home-screen pug stops flickering.** Find and fix the cause of the outfit flashing while she flies on the
   title screen.
10. **Buying asks first; clearer labels.** Tapping an item you don't own puts it on the wardrobe pug as a
    preview and shows "Buy for N?" with Buy and Cancel. Labels are only: Wearing, Wear, Buy · N, and the
    lock line for goals. "Free" goes (free items are just owned).

## Constraints
No change to physics, hitbox or difficulty. Ads never during play. Daily Dash identical for everyone.
Old saves survive (old `pickleInitials` becomes the first name claimed). Item ids fixed. The cat, family and
home coast are never named, so the cat says "Pickle storm ahead!" with no name. Never say "jars" to players.

## Calls made by the builder
- Rain warning comes 3 points before the shower; rain pickles fall at 90–120 px/s from the top over the
  stretch 120–420 px ahead of Pickle.
- Auto-saving only sends a score that beats the player's own best for that board, to stay under the rate limit.
- Old board entries are de-duplicated by name at read time; nothing is deleted from storage.
