# Writing a Daily course

A course is one file, `packs/<code>.js`. The game downloads it on the days before it runs, so a new course needs **no app store update**. `tools/calendar.json` says which day each course runs; `node tools/courses.mjs` checks every file and writes `packs/schedule.json`, which is what the game reads.

## Keep it calm

The look the user wants is the calm one of France (`fr`, the first course) and Hua Hin (`hh`): not Brazil, which the user found far too much on 26 Dec 2026, so several of the courses built on 11-12 Dec are busier than wanted too. That means a clear sky, one big landmark, one or two layers behind it, two or three things moving at most, plenty of empty space so Pickle stands out, and surprises that are small and rare. On 12 Dec 2026 every course was made twice as long and packed with crowds, pugs in every corner, striped skies and constant surprises. The user hated it ("far too many easter eggs and over the top") and it was all taken out on 13 Dec. Don't bring that style back. It can be looked up in git at `9b0cc59` (`packs/*.js`, and the USA, Rome and Thailand in `index.html`). New or longer courses: show the user one finished course first, then wait for a yes.

## Adding one

1. Write `packs/<code>.js` (shape below). The code is 2 to 8 small letters or digits, never reused or renamed: postcards are saved by it.
2. Add its name and day to `courses` in `tools/calendar.json` (`ideas` holds the ones we haven't agreed to make).
3. `node tools/courses.mjs`. It must say `All good`.
4. Look at every scene on a small and a tall phone, play it from Sneak preview, then push. Players get it the next time they open the game.

Changing a file that has already gone out is fine: its version number comes from its contents, so phones fetch it again.

A day whose course isn't written yet gets an older course automatically.

## The shape of a file

```js
/* what the course is, without naming a real place */
const C1=...;                                   // anything you define stays inside this file
function bgSky(z){...}  function grSky(){...}   // a scene: what's behind, and the ground
course({c:'code',flag:'🧊',                      // flag: one emoji, only used in share text
 treat:{n:'Cheese cube',d:drawTreat},           // n is in "Catch the cheese cube!"
 bird:{d:flyer,say:'Plop!',tip:'olives'},       // the creature to dodge. tip is in "Dodge the olives!"
 zones:[{id:'code_sky',bg:bgSky,gr:grSky,a:[1600,.22,0],br:4600}, ... four to eight of them, in flying order]});
/* the end */
```

- `a:[pitch,loudness,water]` is the background sound: pitch 400 (deep, cave) to 1900 (bright, airy), loudness .16 to .3, water 1 for waves or rivers, else 0. `br` is the bird chirp pitch, 2600 to 5000; `song:1` adds birdsong.
- **Making an older course longer:** give the file that course's code and list all four old scenes by id among the new ones: `zones:['jm_beach',{id:'jm_rafts',...},'jm_falls',...]`. Leave out `treat`, `bird` and `flag`: it keeps its own. To redraw an old scene instead of reusing it, give the new one the old id with a 2 on the end (`jm_falls2`).
- The last line must be exactly `/* the end */`. A phone ignores a file without it (a cut-off download).

## The drawing area

- `ctx` is a canvas 2D context. Units are game units: x from 0 to `LW` (about 277 on a tall thin phone, 400, up to 960 on a wide screen), y from `-TOP` (TOP is extra sky on tall phones, 0 to 250) down to `GROUND` (540), then the ground strip to `GH` (600). `bg` fills everything from `-TOP` to `GROUND`; `gr` fills `GROUND` to `GH`.
- `t` is seconds, `scrollX` how far she's flown. Never keep your own state between frames: everything is worked out from `t`, `scrollX` and `hash`.
- `lm(z,par,f)` gives the x of the scene's one big landmark: it comes in from the right and drifts left as the scene goes on. `par` .05 to .16, `f` .6 to .9. `z` is what `bg` is given.
- `rep(par,gap,(x,i)=>{...})` repeats something across the screen with parallax (0 far, 1 at the ground). `i` is its fixed number: use `hash(i)` for variety. `gr` uses `rep(1,...)`.
- `egg(n)` is true when surprise `n` (1 to 6) is showing: about 9 seconds in every minute, each at its own time. `usCross(halfWidth)` is the x of a surprise that crosses the screen right to left in those 9 seconds.

## Helpers (kit 1)

| | |
|---|---|
| `hash(i)` 0 to 1, `mod(a,b)`, `clamp(v,a,b)`, `hexMix(a,b,k)` | numbers and colours |
| `ell(x,y,rx,ry,colour,turn)`, `circ(x,y,r,colour)`, `rr(x,y,w,h,r)` (path only: fill it yourself) | shapes |
| `usMany(colour,[[x,y,rx,ry,turn],...])` | many dots in one go. Use it for crowds of small things |
| `usGrad(y0,y1,[[0,c],[1,c]])`, `usSky([[0,c],...,[1,c]])` | gradients; the whole sky |
| `sun(x,y,r,colour,glow)`, `clouds(colour,par)`, `hills(colour,par,baseY,a1,a2)`, `thRays(x,y,colour)`, `glowAt(x,y,rx,ry,'r,g,b',alpha)` | sky and light |
| `usStar(x,y,r,c)`, `thGlint(x,y,r,phase)`, `thPetals(n,[colours])`, `thFlock(colour,y,n)`, `usNote(x,y,s,c)` | sparkle and movement |
| `usStand(x,groundY,size,topColour,leftArm,rightArm)` | a whole pug standing, facing us. Size 1.3 to 1.9. Arms -1 down to 1 up. Head centre is 39*size above the ground |
| `usPug(x,y,size,fur,mask)` | a pug's face. Fur `'#e8c48a'`, mask `'#3a2a24'` |
| `usFolk(x,groundY,size,top,bottoms,skin,hair,phase,armsUp,walking)`, `usSkin` (five skin tones) | a person |
| `usWord(text,x,y,size,colour,edge,edgeWidth)` | lettering on a sign |
| `ink(()=>{...},edgeColour,width)` | runs a small drawing with a dark edge round it. No `clip` inside |

Plus `ctx t LW GH GROUND TOP scrollX egg lm rep usCross`. Use nothing else from the game: these are the only ones that are promised never to change.
