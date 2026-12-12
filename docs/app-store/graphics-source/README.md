# Store graphics source

Draws every App Store and Google Play picture using the game's own drawing code, so the art always matches the game.

1. `node export.mjs` draws all the pictures into `../graphics-v3/` (add page names, such as `node export.mjs tap,dress`, to redraw only those).
2. `python3 finish.py ../graphics-v3` makes them upload-ready and rebuilds `contact-sheet.png`. Run it after every export.

- `pages.js`: the eight pages, the icon and the Google Play banner. Headlines and layouts are here.
- `engine.js`: shared pieces (Pickle's expressions, headline lettering, snort clouds, giant gherkins, the pier).
- Needs Google Chrome, Node and Python with Pillow.
