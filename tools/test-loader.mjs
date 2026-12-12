// Plays the course loader through good and bad days in the Chrome on this Mac: node tools/test-loader.mjs
import {spawn} from 'node:child_process';import http from 'node:http';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',A='requestAnimationFrame(frame);\n}\n</script>';
const html=fs.readFileSync(root+'/index.html','utf8');if(html.split(A).length!==2)throw Error('anchor');
let S={up:true,slow:0,sched:null,packs:{},hits:[]};
const srv=http.createServer(async(q,r)=>{const u=q.url.split('?')[0];if(u==='/'){r.setHeader('content-type','text/html');return r.end(html.replace(A,()=>'requestAnimationFrame(frame);window.__ev=s=>eval(s);\n}\n</script>'))}
 if(u.startsWith('/packs/')){S.hits.push(u);if(!S.up)return r.destroy();if(S.slow)await new Promise(x=>setTimeout(x,S.slow));const f=u.slice(7);if(f==='schedule.json')return S.sched?r.end(JSON.stringify(S.sched)):(r.statusCode=404,r.end());const s=S.packs[f.slice(0,-3)];return s?r.end(s):(r.statusCode=404,r.end())}
 r.statusCode=404;r.end()});await new Promise(r=>srv.listen(0,r));const base=`http://localhost:${srv.address().port}/`,port=9400+Math.floor(Math.random()*5000);
const p=spawn(CH,['--headless=new','--mute-audio','--no-first-run','--remote-debugging-port='+port,'--user-data-dir='+fs.mkdtempSync(path.join(os.tmpdir(),'pd-load-')),'about:blank'],{stdio:'ignore'});
let tg;for(let i=0;i<80&&!tg;i++){await new Promise(r=>setTimeout(r,200));try{tg=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page')}catch{}}
const ws=new WebSocket(tg.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0,errs=[];const wait=new Map();ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description||'?');const f=wait.get(d.id);if(f){wait.delete(d.id);f(d)}};
const send=(method,params={})=>new Promise(r=>{const n=++id;wait.set(n,r);ws.send(JSON.stringify({id:n,method,params}))}),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ev=async s=>{const r=(await send('Runtime.evaluate',{expression:'Promise.resolve(__ev('+JSON.stringify(s)+')).then(JSON.stringify)',awaitPromise:true,returnByValue:true})).result;if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description);return r.result.value===undefined?undefined:JSON.parse(r.result.value)};
await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});let scr;
/* open the game on a given day; clear: as a brand new phone; keep: what's already in its storage */
async function open(day,{clear=true,save={},ms=700}={}){if(scr)await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:scr});
 scr=(await send('Page.addScriptToEvaluateOnNewDocument',{source:`{const D=Date,off=D.parse('${day}T12:00:00Z')-D.now();Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+off)}static now(){return D.now()+off}};if(${clear})localStorage.clear();localStorage.setItem('pickleIntro','1');localStorage.setItem('pickleCoinDay','9999-12-31');const s=${JSON.stringify(save)};for(const k in s)localStorage.setItem(k,typeof s[k]==='string'?s[k]:JSON.stringify(s[k]))}`})).result.identifier;
 await send('Page.navigate',{url:base});await sleep(ms)}
let fails=0;const ok=(n,c,i='')=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+n+(c?'':'  '+JSON.stringify(i)))};
const pack=(c,x='',n=2,zs)=>`/* t */\nconst bg=z=>{usSky([[0,'#f0f'],[1,'#0ff']]);${x}},gr=()=>{ctx.fillStyle='#ff0';ctx.fillRect(0,GROUND,LW,60)};\ncourse({c:'${c}',flag:'x',treat:{n:'Test bun',d(p){circ(p.x,p.y,9,'#fff')}},bird:{d(w){circ(0,0,9,'#000')},say:'Boo!',tip:'boos'},zones:[${zs||Array.from({length:n},(_,i)=>`{id:'${c}_${i}',bg,gr}`)}]});\n/* the end */\n`;
const sched=(days,courses)=>({v:1,days,courses:Object.fromEntries(Object.entries(courses).map(([c,k])=>[c,{n:'Course '+c,v:1,kit:1,from:'2026-12-30',...k}]))}),D='2026-12-30';
try{
S.sched=sched({[D]:'aaa','2026-12-31':'fr','2027-01-01':'bbb'},{aaa:{},bbb:{from:'2027-01-01'}});S.packs={aaa:pack('aaa'),bbb:pack('bbb')};
await open('2026-12-12');ok('before the calendar starts, the built-in course runs',await ev('DAILY.c')==='sea',await ev('DAILY.c'));
ok('sneak preview lists what is coming',JSON.stringify((await ev('peekCourses().map(k=>k.c)')).slice(-2))==='["aaa","bbb"]',await ev('peekCourses()'));
await ev("openPeek();[...document.querySelectorAll('#peekList .go')].find(b=>b.dataset.c==='bbb').click()");await sleep(400);ok('a coming course can be practised',await ev("state==='ready'&&peek&&DAILY.c==='bbb'"),await ev('[state,peek,DAILY.c]'));
await open(D);ok("today's downloaded course is today's Daily",await ev("DAILY.c==='aaa'&&DAILY.zones.length===2&&DAILY.zones.every(z=>ZONES[z].id.startsWith('aaa_'))"),await ev('[DAILY.c,DAILY.zones]'));
ok('the next days are kept on the phone',await ev("!!localStorage.getItem('picklePack:aaa')&&!!localStorage.getItem('picklePack:bbb')"));
await ev("setMode('daily');startDaily()");await ev("flap();for(let i=0;i<90;i++){update(1/60);if(P.y>300)flap()}draw();1");ok('it plays, with its own creature and treat',await ev("ZONES[zone].bird==='pack_aaa'&&BIRD_SAY.pack_aaa==='Boo!'&&catSays({kind:'carrot'})==='Catch the test bun!'&&runDay==='2026-12-30'"),await ev('[zone,runDay]'));
await ev("winDaily('aaa')");ok('finishing it wins its postcard',await ev("loadDailyCards().has('aaa')&&runCards.includes('Course aaa')"));
S.up=false;await open(D,{clear:false});ok('no signal: the kept course still runs',await ev("DAILY.c==='aaa'"),await ev('DAILY.c'));
await open('2027-01-01',{clear:false});ok("no signal: tomorrow's is there too",await ev("DAILY.c==='bbb'"),await ev('DAILY.c'));
await open(D);ok('a new phone with no signal gets a built-in course',await ev("DCOURSES.some(k=>k.c===DAILY.c)"),await ev('DAILY.c'));
const rot=await ev("Array.from({length:60},(_,i)=>courseFor(addDays('2026-12-30',i)).c)");ok('with no calendar at all, no course returns within 21 days',rot.every((c,i)=>!rot.slice(i+1,i+21).includes(c)),rot);
S.up=true;await open('2027-02-20',{clear:false,save:{pickleSched:S.sched,'picklePack:aaa':{v:1,s:S.packs.aaa},pickleDailyCards:['fr','aaa','zzz']}});ok('old course files are cleared away, postcards are not',await ev("!localStorage.getItem('picklePack:aaa')&&loadDailyCards().size===3"));
await ev("winDaily('eg')");ok('winning another keeps cards this version does not know',JSON.stringify(await ev("jget('pickleDailyCards').sort()"))==='["aaa","eg","fr","zzz"]',await ev("jget('pickleDailyCards')"));
await ev("scrapTab='daily';openScrap()");await sleep(500);ok('its postcard picture is fetched again',await ev("[...document.querySelectorAll('#scrapGrid .stile')].some(d=>/Course aaa/.test(d.textContent)&&d.querySelector('canvas'))"),await ev("$('scrapGrid').textContent"));
for(const [n,src] of [['draws with an error',pack('aaa','nope();')],['is cut off',pack('aaa').slice(0,-20)],['has a typing mistake',pack('aaa').replace('course({','course({{')],['is for another code',pack('ccc')],['is missing',null]]){S.packs.aaa=src;await open(D);ok('a file that '+n+' is skipped',await ev("DCOURSES.some(k=>k.c===DAILY.c)&&!ZONES.some(z=>z.pack)"),await ev('[DAILY.c,ZONES.filter(z=>z.pack).length]'))}
S.packs.aaa=pack('aaa','if(t>50)nope();');await open(D);await ev("setMode('daily');startDaily();t=60;draw();draw();1");ok('a scene that breaks later becomes plain sky, and the game carries on',await ev("DAILY.c==='aaa'&&state==='ready'"));
S.packs.aaa=pack('aaa');S.sched.courses.aaa.kit=2;await open(D);ok('a course for a newer app is skipped',await ev("DAILY.c!=='aaa'"));S.sched.courses.aaa.kit=1;
await open(D);S.sched.courses.aaa.v=2;S.packs.aaa=pack('aaa','',3);await open(D,{clear:false});await open(D,{clear:false});ok('a changed course is fetched again',await ev('DAILY.zones.length')===3,await ev('DAILY.zones.length'));
S.sched=sched({[D]:'fr'},{fr:{n:'France'}});S.packs={fr:pack('fr','',0,`'fr_tower',{id:'fr_new',bg,gr},'fr_harbour'`)};await open(D);ok('an old course can be made longer',await ev("DAILY.c==='fr'&&DAILY.zones.map(z=>ZONES[z].id).join()==='fr_tower,fr_new,fr_harbour'"),await ev('DAILY.zones.map(z=>ZONES[z].id)'));
S.sched=sched({[D]:'aaa'},{aaa:{}});S.packs={aaa:pack('aaa')};S.slow=900;await open(D,{ms:500});await ev("setMode('daily');startDaily();1");ok('Play waits for the very first download',await ev("state==='menu'&&loadDaily().used===0"),await ev('state'));await sleep(2200);ok('then starts the right course, using one go',await ev("state==='ready'&&DAILY.c==='aaa'&&loadDaily().used===1"),await ev('[state,DAILY.c,loadDaily()]'));
S.slow=60000;await open(D,{ms:500});await ev("setMode('daily');startDaily();1");await sleep(4600);ok('if it takes too long, a built-in course starts',await ev("state==='ready'&&DAILY.c!=='aaa'"),await ev('[state,DAILY.c]'));S.slow=0;
S.sched={v:1,days:{[D]:5,x:'y'},courses:{'../x':{n:1},aaa:null}};await open(D);ok('a nonsense calendar does no harm',await ev("DCOURSES.some(k=>k.c===DAILY.c)"));
ok('no page errors',!errs.length,errs.slice(0,3));
}catch(e){fails++;console.log('STOPPED',e)}finally{ws.close();p.kill();srv.close();srv.closeAllConnections?.()}
console.log(fails?fails+' failed':'All passed');process.exit(fails?1:0);
