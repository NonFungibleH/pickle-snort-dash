# Store graphics source

Draws every App Store and Google Play picture using the game's own drawing code, so the art always matches the game.

1. `node export.mjs` draws all the pictures into `../graphics-v4/` (add page names, such as `node export.mjs intro,board`, to redraw only those).
2. `python3 finish.py ../graphics-v4` makes them upload-ready and rebuilds `contact-sheet.png`. Run it after every export.

- `pages.js`: the eight pages, the icon and the Google Play banner. Headlines and layouts are here, and they follow the design in `../graphics/`.
- `img/`: the Wardrobe and Top pups cards, captured from the game.
- `engine.js`: shared pieces (lettering, pickles, giant gherkins).
- Needs Google Chrome, Node and Python with Pillow.
