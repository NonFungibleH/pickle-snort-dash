/* Offline helper for the web version (the phone apps carry their own copy and don't use this).
   Network first: when there's signal the game always loads the newest version and the saved copy is refreshed;
   with no signal, or after a few seconds of a hanging network, it opens the last saved copy.
   The leaderboard API, POSTs and other sites are left alone. */
const CACHE='pickle-v1';
const SHELL=['/','/manifest.webmanifest','/fonts/lilita-one.woff2','/fonts/nunito-700.woff2','/fonts/nunito-800.woff2','/app-icons/icon-180.png','/app-icons/icon-192.png','/app-icons/icon-512.png'];
const WAIT=3500;

self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});

self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});

/* the game is saved under '/', whatever query string it was opened with; other pages under their own path */
const keyFor=req=>{const u=new URL(req.url);return u.pathname==='/'||u.pathname==='/index.html'?u.origin+'/':u.origin+u.pathname};

async function fromNetwork(req,key){const res=await fetch(req);if(res.ok){const c=await caches.open(CACHE);await c.put(key,res.clone())}return res}

async function respond(req){
 const key=keyFor(req),saved=()=>caches.match(key);
 const net=fromNetwork(req,key);net.catch(()=>{});
 const slow=new Promise(r=>setTimeout(()=>r('slow'),WAIT));
 try{
  const first=await Promise.race([net,slow]);
  if(first!=='slow'){if(first.ok)return first;const s=await saved();return s||first}
  const s=await saved();if(s)return s;return await net;
 }catch(e){const s=await saved();if(s)return s;throw e}
}

self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
 if(u.origin!==self.location.origin||u.pathname.startsWith('/api/'))return;e.respondWith(respond(req))});
