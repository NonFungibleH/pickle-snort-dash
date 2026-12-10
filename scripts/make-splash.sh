#!/bin/bash
# Renders the phone apps' splash picture from the game's own drawing (drawSplash in index.html)
# into assets/splash.png and assets/splash-dark.png (2732x2732), using headless Chrome.
# Then turn them into the Android and iOS splash resources with:
#   npx @capacitor/assets generate --splashBackgroundColor '#b8deff' --splashBackgroundColorDark '#b8deff'
set -e
ROOT=$(cd "$(dirname "$0")/.." && pwd); T=$(mktemp -d)
cp -R "$ROOT/fonts" "$T/"
python3 - "$ROOT/index.html" "$T/index.html" <<'PY'
import sys
h=open(sys.argv[1]).read()
a="$('shareBtn').addEventListener('click',shareScore);"
assert h.count(a)==1
h=h.replace(a,a+"window.__splash=async()=>{await document.fonts.load(\"320px 'Lilita One'\");const c=document.createElement('canvas');c.width=c.height=2732;drawSplash(c.getContext('2d'));document.title='SPLASH:'+c.toDataURL('image/png')};",1)
h=h.replace('<head>','<head><script>try{localStorage.setItem("pickleIntro","1")}catch(e){}</script>',1)
h=h.replace('</body>','<script>setTimeout(()=>window.__splash(),300)</script></body>',1)
open(sys.argv[2],'w').write(h)
PY
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --mute-audio --virtual-time-budget=10000 --dump-dom "file://$T/index.html" 2>/dev/null > "$T/dom.html"
python3 - "$T/dom.html" "$ROOT/assets/splash.png" "$ROOT/assets/splash-dark.png" <<'PY'
import sys,re,base64,html
m=re.search(r'<title>SPLASH:data:image/png;base64,([^<]+)</title>',open(sys.argv[1]).read())
assert m,'no splash picture came back from Chrome'
png=base64.b64decode(html.unescape(m.group(1)))
assert png[:8]==b'\x89PNG\r\n\x1a\n'
for p in sys.argv[2:]:open(p,'wb').write(png)
print('wrote',len(png),'bytes to',', '.join(sys.argv[2:]))
PY
rm -rf "$T"
