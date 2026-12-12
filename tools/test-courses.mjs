// Plays every Daily on the calendar from start to finish with the real course files, and times the drawing: node tools/test-courses.mjs [first day] [how many days]
// Uses packs/schedule.json, so run node tools/courses.mjs first. The player can't be hurt here: this checks the scenes, the postcard and the speed, not how hard it is.
import {spawn} from 'node:child_process';import http from 'node:http';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',A='requestAnimationFrame(frame);\n}\n</script>';
const html=fs.readFileSync(root+'/index.html','utf8');if(html.split(A).length!==2)throw Error('anchor');
let S={up:true,slow:0,sched:null,packs:{},hits:[]};
const srv=http.createServer(async(q,r)=>{const u=q.url.split('?')[0];if(u==='/'){r.setHeader('content-type','text/html');return r.end(html.replace(A,()=>'requestAnimationFrame(frame);window.__ev=s=>eval(s);\n}\n</script>'))}
 if(u.startsWith('/packs/')){S.hits.push(u);if(!S.up)return r.destroy();if(S.slow)await new Promise(x=>setTimeout(x,S.slow));const f=u.slice(7);return r.end(fs.readFileSync(root+'/packs/'+path.basename(f)))}
 r.statusCode=404;r.end()});await new Promise(r=>srv.listen(0,r));const base=`http://localhost:${srv.address().port}/`,port=9400+Math.floor(Math.random()*5000);
const p=spawn(CH,['--headless=new','--mute-audio','--disable-gpu-vsync','--disable-frame-rate-limit','--no-first-run','--remote-debugging-port='+port,'--user-data-dir='+fs.mkdtempSync(path.join(os.tmpdir(),'pd-load-')),'about:blank'],{stdio:'ignore'});
let tg;for(let i=0;i<80&&!tg;i++){await new Promise(r=>setTimeout(r,200));try{tg=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page')}catch{}}
const ws=new WebSocket(tg.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0,errs=[];const wait=new Map();ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description||'?');const f=wait.get(d.id);if(f){wait.delete(d.id);f(d)}};
const send=(method,params={})=>new Promise(r=>{const n=++id;wait.set(n,r);ws.send(JSON.stringify({id:n,method,params}))}),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ev=async s=>{const r=(await send('Runtime.evaluate',{expression:'Promise.resolve(__ev('+JSON.stringify(s)+')).then(JSON.stringify)',awaitPromise:true,returnByValue:true})).result;if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value===undefined?undefined:JSON.parse(r.result.value)};
await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:3,mobile:true});let scr;
/* open the game on a given day; clear: as a brand new phone; keep: what's already in its storage */
async function open(day,{clear=true,save={},ms=700}={}){if(scr)await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:scr});
 scr=(await send('Page.addScriptToEvaluateOnNewDocument',{source:`{const D=Date,off=D.parse('${day}T12:00:00Z')-D.now();Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+off)}static now(){return D.now()+off}};if(${clear})localStorage.clear();localStorage.setItem('pickleIntro','1');localStorage.setItem('pickleCoinDay','9999-12-31');const s=${JSON.stringify(save)};for(const k in s)localStorage.setItem(k,typeof s[k]==='string'?s[k]:JSON.stringify(s[k]))}`})).result.identifier;
 await send('Page.navigate',{url:base});await sleep(ms)}
const [first='2026-12-16',count='28']=process.argv.slice(2),SC=JSON.parse(fs.readFileSync(root+'/packs/schedule.json','utf8'));let fails=0;const all=[];
try{for(let i=0;i<+count;i++){const day=new Date(Date.parse(first)+i*864e5).toISOString().slice(0,10);errs=[];await send('Emulation.setCPUThrottlingRate',{rate:1});await open(day,{ms:900});
 const want=await ev(`codeFor('${day}')`);await ev("setMode('daily');startDaily();1");for(let k=0;k<60&&await ev('state')!=='ready';k++)await sleep(100);await ev("flap();1");await sleep(50);
 const r=await ev(`(()=>{const seen=[],bad=new Set();let n=0,won=-1;console.warn=(...a)=>bad.add(a.join(' '));while(score<DAILY.len+3&&n++<60000){power=9;update(1/60);step(1/60);t+=1/60;const j=jars.find(j=>j.x+JW>P.x-14);if(P.y>(j?j.gy:300)+25&&P.vy>-50)flap();const id=ZONES[zone].id;if(seen.at(-1)!==id)seen.push(id);if(n%20===0)draw();if(won<0&&loadDailyCards().has(DAILY.c))won=score}return{c:DAILY.c,seen,won,state,score,pack:DAILY.zones.filter(z=>ZONES[z].pack).length,broke:[...bad]}})()`);
 /* real frames of the whole game, as fast as they will go: timing one drawing on its own is misleading, as the browser puts work off */
 await ev("state='menu';1");const ms=[];for(const z of await ev('DAILY.zones'))ms.push(await ev(`new Promise(done=>{state='play';P.y=300;P.vy=0;hurtT=1e9;power=1e9;zone=prevZone=${z};zBlend=1;const real=update;let n=0,a=0;update=dt=>{scrollX+=200*dt;P.y=300};const go=()=>{if(++n===40)a=performance.now();if(n===200){update=real;done([ZONES[${z}].id,(performance.now()-a)/160])}else requestAnimationFrame(go)};requestAnimationFrame(go)})`));
 const places=r.seen.slice(0,8),ok=r.c===want&&new Set(places).size===8&&places.length===8&&r.won===120&&!errs.length&&!r.broke.length;if(!ok)fails++;const slow=ms.sort((a,b)=>b[1]-a[1])[0];
 for(const m of ms)all.push(m);
 console.log((ok?'PASS ':'FAIL ')+day+' '+r.c.padEnd(7)+` ${new Set(places).size} scenes, postcard at ${r.won}, slowest ${slow[0]} ${slow[1].toFixed(1)} ms a frame`+(ok?'':' '+JSON.stringify({want,...r,errs:errs.slice(0,2)})))}
}catch(e){fails++;console.log('STOPPED',e)}finally{ws.close();p.kill();srv.close();srv.closeAllConnections?.()}
/* the scenes that were live first set the pace: anything much slower than them needs slimming down */
const usual=all.filter(m=>/^(us|ro|th)_/.test(m[0])).map(m=>m[1]).sort((a,b)=>a-b);if(usual.length){const top=usual.at(-1);console.log(`Slowest of the first long courses: ${top.toFixed(1)} ms. Slower than that: `+(all.filter(m=>m[1]>top*1.25).sort((a,b)=>b[1]-a[1]).map(m=>m[0]+' '+(m[1]/top).toFixed(1)+'x').join(', ')||'none'))}
console.log(fails?fails+' failed':'All passed');process.exit(fails?1:0);
