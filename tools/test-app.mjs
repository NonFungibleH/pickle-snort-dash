// Plays the game as the iPhone and Android apps run it (pretend phone parts, pretend adverts) in the Chrome on this Mac: node tools/test-app.mjs
import {spawn} from 'node:child_process';import http from 'node:http';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',A='requestAnimationFrame(frame);\n}\n</script>',LIVE='https://pickles-snort-dash.vercel.app/';
const html=fs.readFileSync(root+'/index.html','utf8');if(html.split(A).length!==2)throw Error('anchor');
/* live: what the website serves; inApp: the copies the app was built with */
let S={up:true,live:{},inApp:{}};
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/'){r.setHeader('content-type','text/html');return r.end(html.replace(A,()=>'requestAnimationFrame(frame);window.__ev=s=>eval(s);\n}\n</script>'))}
 const m=u.match(/^\/(live|packs)\/(?:packs\/)?(.+)$/);if(m){const from=m[1]==='live'?S.live:S.inApp;if(m[1]==='live'&&!S.up)return r.destroy();if(from[m[2]]!=null)return r.end(typeof from[m[2]]==='string'?from[m[2]]:JSON.stringify(from[m[2]]))}
 r.statusCode=404;r.end('{}')});await new Promise(r=>srv.listen(0,r));const base=`http://localhost:${srv.address().port}/`,port=9400+Math.floor(Math.random()*5000);
const p=spawn(CH,['--headless=new','--mute-audio','--no-first-run','--remote-debugging-port='+port,'--user-data-dir='+fs.mkdtempSync(path.join(os.tmpdir(),'pd-app-')),'about:blank'],{stdio:'ignore'});
let tg;for(let i=0;i<80&&!tg;i++){await new Promise(r=>setTimeout(r,200));try{tg=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page')}catch{}}
const ws=new WebSocket(tg.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0,errs=[];const wait=new Map();ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text);if(d.id&&wait.has(d.id)){wait.get(d.id)(d.result||{});wait.delete(d.id)}};
const send=(method,params={})=>new Promise(r=>{const n=++id;wait.set(n,r);ws.send(JSON.stringify({id:n,method,params}))}),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const ev=async s=>{const r=await send('Runtime.evaluate',{expression:'Promise.resolve(__ev('+JSON.stringify(s)+')).then(JSON.stringify)',awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(s.slice(0,80)+': '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text));return r.result.value===undefined?undefined:JSON.parse(r.result.value)};
await send('Runtime.enable');await send('Page.enable');await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});let scr;
/* the pretend phone. AD.next says what the player does with the next video: 'earn', 'close' (too early) or 'fail' (it won't open); AD.stock false means no adverts to be had */
const phone=(ads,os='ios')=>`{const L={},say=(n,d)=>(L[n]||[]).slice().forEach(f=>f(d||{})),C=window.__calls=[],AD=window.__AD={next:'earn',stock:${ads}};
 const bad=(m,c)=>Object.assign(Error(m),{code:c});const M={addListener(n,f){(L[n]=L[n]||[]).push(f);return Promise.resolve({remove(){L[n]=L[n].filter(x=>x!==f)}})},
 async initialize(o){C.push(['initialize',o])},async requestConsentInfo(){C.push(['consent']);return{status:'REQUIRED',isConsentFormAvailable:true,canRequestAds:false}},async showConsentForm(){C.push(['form']);return{canRequestAds:true}},
 async trackingAuthorizationStatus(){C.push(['attStatus']);return{status:'notDetermined'}},async requestTrackingAuthorization(){C.push(['att'])},
 async prepareRewardVideoAd(o){C.push(['reward',o]);if(!AD.stock)throw bad('No fill','3')},async prepareInterstitial(o){C.push(['inter',o]);if(!AD.stock)throw bad('No fill','3')},
 async showRewardVideoAd(){C.push(['showReward']);await new Promise(r=>setTimeout(r,30));if(AD.next==='fail'){say('onRewardedVideoAdFailedToShow');throw bad('expired','1')}if(AD.next==='close'){setTimeout(()=>say('onRewardedVideoAdDismissed'),5);throw bad('Rewarded ad dismissed before earning a reward.','REWARDED_AD_CANCELLED')}say('onRewardedVideoAdReward',{type:'x',amount:1});setTimeout(()=>say('onRewardedVideoAdDismissed'),20);return{type:'x',amount:1}},
 async showInterstitial(){C.push(['showInter']);setTimeout(()=>say('interstitialAdDismissed'),20)},async showBanner(o){C.push(['banner',o]);say('bannerAdSizeChanged',{width:390,height:60})},async hideBanner(){C.push(['hideBanner'])},async resumeBanner(){C.push(['resumeBanner'])}};
 window.Capacitor={isNativePlatform:()=>true,getPlatform:()=>'${os}',Plugins:{AdMob:M,App:{addListener:M.addListener,async minimizeApp(){C.push(['leave'])}}}};window.__back=()=>say('backButton',{canGoBack:false});
 const F=window.fetch;window.fetch=(u,o)=>F(String(u).replace('${LIVE}','${base}live/'),o)}`;
async function open(day,{app=true,ads=true,clear=true,save={},ms=700,os='ios'}={}){if(scr)await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:scr});
 scr=(await send('Page.addScriptToEvaluateOnNewDocument',{source:`{const D=Date,off=D.parse('${day}T12:00:00Z')-D.now();window.__skip=0;Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+off+window.__skip)}static now(){return D.now()+off+window.__skip}};
 if(!sessionStorage.s${++open.n}){${clear?'localStorage.clear();':''}sessionStorage.s${open.n}=1;localStorage.pickleIntro='1';localStorage.pickleDailySeen='1';const v=${JSON.stringify(save)};for(const k in v)localStorage.setItem(k,typeof v[k]==='string'?v[k]:JSON.stringify(v[k]))}}${app?phone(ads,os):''}`})).identifier;
 await send('Page.navigate',{url:base});await sleep(ms)}open.n=0;
let fails=0;const ok=(n,c,i='')=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+n+(c?'':'  '+JSON.stringify(i)))};
const pack=c=>`course({c:'${c}',flag:'x',treat:{n:'Test bun',d(p){circ(p.x,p.y,9,'#fff')}},bird:{say:'Boo!',d(g){circ(g.x,g.y,9,'#f00')}},zones:[{id:'${c}_1',bg:z=>usSky([[0,'#f0f'],[1,'#0ff']]),gr:()=>{}},{id:'${c}_2',bg:z=>usSky([[0,'#f00'],[1,'#00f']]),gr:()=>{}}]});\n/* the end */`;
const sched=(days,...cs)=>({v:1,days,courses:Object.fromEntries(cs.map(c=>[c,{n:'Course '+c,v:1,kit:1,from:'2026-12-30'}]))});
const calls=n=>ev(`__calls.filter(c=>c[0]==='${n}')`),hid=i=>ev(`$('${i}').classList.contains('hide')`);
/* a run that ends on this score, up to the moment the card comes up */
const crash=async(sc,d=false)=>{await ev(`$('menu').classList.add('hide');$('over').classList.add('hide');daily=false;play();${d?'daily=true;':''}state='play';runStart=performance.now()-90000;score=${sc};die();dueOver();1`);await sleep(30)};
try{
S.live={'schedule.json':sched({'2026-12-30':'aaa','2026-12-31':'bbb'},'aaa','bbb'),'aaa.js':pack('aaa'),'bbb.js':pack('bbb')};
await open('2026-12-12',{app:false});ok('on the website Sneak preview is there',!(await hid('peekBtn')));
await open('2026-12-12');ok('in the app there is no Sneak preview',await hid('peekBtn')&&(await ev('peekCourses().length'))>0);
await ev("updPeekBtn();updDailyBtn();setMode('daily');1");ok('and it stays away',await hid('peekBtn'));

const ini=(await calls('initialize'))[0]?.[1]||{};ok('adverts are asked for as if every player were a child',ini.tagForChildDirectedTreatment===true&&ini.maxAdContentRating==='General'&&!ini.tagForUnderAgeOfConsent,ini);
ok('no tracking pop-up and no consent form',!(await calls('att')).length&&!(await calls('attStatus')).length&&!(await calls('form')).length,await ev('__calls'));
ok('every advert asked for is the non-personal kind',(await ev("__calls.filter(c=>['reward','inter','banner'].includes(c[0])).map(c=>c[1].npa)")).every(v=>v===true)&&(await calls('banner')).length===1,await ev('__calls'));

const adRoom=()=>ev("getComputedStyle(document.documentElement).getPropertyValue('--ad-h').trim()"),lastAd=()=>ev("__calls.filter(c=>/anner/.test(c[0])).pop()[0]");
ok('the menu makes room for the advert at the bottom',(await adRoom())==='60px',await adRoom());
await ev('openWard();1');ok('no advert over the Wardrobe',(await lastAd())==='hideBanner'&&(await adRoom())==='0px',await lastAd());await ev('closeWard();1');ok('and it comes back with the menu',(await lastAd())==='resumeBanner'&&(await adRoom())==='60px',await lastAd());
await ev('openScrap();1');ok('no advert over the Postcards',(await lastAd())==='hideBanner');await ev('closeScrap();1');
await ev("openSett();1");ok('a player with no board name has nothing to delete',await hid('delRow'));await ev("closeSett();1");
await ev("window.__sent=[];window.__srv={ok:true,status:200};lbFetch=async(o={},q)=>{if(o.body)__sent.push(JSON.parse(o.body));return{...__srv,j:{top:[]}}};localStorage.pickleName='ROCKY';localStorage.pickleLbBest='{}';openSett();$('delBtn').click();1");
ok('Delete asks first',!(await hid('delAsk'))&&!(await ev('__sent.length')));await ev("$('delNo').click();1");ok('and can be backed out of',await hid('delAsk')&&!(await ev('__sent.length'))&&(await ev("lbName()"))==='ROCKY');
await ev("__srv={ok:false,status:500};$('delBtn').click();$('delYes').click();1");await sleep(60);ok('if the server is down it says so and keeps the name',/try again/i.test(await ev("$('delMsg').textContent"))&&(await ev('lbName()'))==='ROCKY',await ev("$('delMsg').textContent"));
await ev("__srv={ok:true,status:200};$('delYes').click();1");await sleep(60);ok('then it is deleted, on the server and on the phone',(await ev("__sent.filter(b=>b.action==='forget'&&b.pid===lbPid).length"))===2&&(await ev('lbName()'))===''&&(await ev("localStorage.pickleLbBest===undefined")),await ev('__sent'));await ev("closeSett();1");
await crash(8);ok('after a crash the app offers to keep going',!(await hid('cont')));
await ev("__AD.next='earn';$('contYes').click();1");await sleep(150);ok('watching the video carries the run on, score kept',await ev("state==='resume'&&score===8&&continued"),await ev('[state,score]'));
await ev("state='play';die();dueOver();1");ok('only once a run',await hid('cont')&&!(await hid('over')));
await crash(8);await ev("__AD.next='close';$('contYes').click();1");await sleep(150);ok('closing the video early ends the run',await ev("state==='dead'")&&!(await hid('over')));
await crash(8);await ev("__AD.next='fail';$('contYes').click();1");await sleep(150);ok("a video that won't open still carries the run on",await ev("state==='resume'&&score===8"),await ev('state'));
await crash(8);await ev("$('contNo').click();1");ok('No thanks goes to the score',!(await hid('over'))&&(await calls('showReward')).length===3);
await crash(2);ok('not offered on a tiny score',await hid('cont')&&!(await hid('over')));
await crash(8,true);ok('not offered in the Daily, which is the same for everyone',await hid('cont')&&!(await hid('over')));

// the age question: Android app only, once, before anything else
{const ages="[...document.querySelectorAll('#ageGrid button')]";
for(const[o,n]of[[{app:false},'the website'],[{},'the iPhone app']]){await open('2026-12-12',{...o,save:{pickleIntro:''}});ok(n+' never asks an age',await hid('age')&&!(await hid('comic')))}
await open('2026-12-12',{os:'android',save:{pickleIntro:''}});ok('the Android app asks first, before the story',!(await hid('age'))&&await hid('comic')&&await hid('menu')&&await hid('coinCard'));
ok('every age is offered, none picked or hinted at',await ev(ages+".map(b=>b.textContent).join()")==='5 or under,6,7,8,9,10,11,12,13,14,15,16,17,18 or over'&&await ev(ages+".every(b=>b.className===("+ages+")[0].className&&b.type==='button')&&!document.querySelector('#ageGrid [aria-pressed],#ageGrid .on')&&!("+ages+").includes(document.activeElement)"));
ok('no banner behind it',!(await calls('banner')).length);
await ev("dispatchEvent(new KeyboardEvent('keydown',{code:'Space',key:' '}));1");ok('a key press does not slip past it',!(await hid('age'))&&await ev("state==='menu'"));
await ev('__back();1');ok('Back leaves the app, not the question',(await calls('leave')).length===1&&!(await hid('age')));
const before=await ev('JSON.stringify(Object.keys(localStorage).sort())');await ev("window.__sent=[];{const F=window.fetch;window.fetch=(u,o)=>{__sent.push(String(u)+(o?.body||''));return F(u,o)}}1");
await ev(ages+".find(b=>b.textContent==='9').click();1");await sleep(60);ok('one tap and the story starts',await hid('age')&&!(await hid('comic')));
ok('the age itself is not saved or sent',await ev("localStorage.getItem('pickleAge')==='asked'")&&!(await ev("__sent.some(x=>/age/i.test(x.replace(/message|manage|page|image/gi,'')))")),[before,await ev('__sent')]);
await open('2026-12-12',{os:'android',clear:false});ok('it never asks again',await hid('age')&&!(await hid('menu')));
await open('2026-12-12',{os:'android'});ok('someone who has seen the story is still asked',!(await hid('age')));await ev(ages+".at(-1).click();1");await sleep(60);ok('and then goes to the menu',!(await hid('menu'))&&await hid('comic'));await sleep(400);
const init=await calls('initialize');ok('a grown-up still gets child-safe adverts',init.length&&JSON.stringify(init).includes('General'),init);
await open('2026-12-12')}
// Android's Back button
await ev("$('over').classList.add('hide');$('menu').classList.remove('hide');state='menu';daily=false;for(const i of ['cont','pause'])$(i).classList.add('hide');1");
const back=async()=>{await ev('__back();1');await sleep(40)};const shut=[];for(const[o,i]of[["coinOpen()",'coinCard'],["openSett()",'settings'],["openWard()",'ward'],["openScrap()",'scrap'],["openDailyInfo(true)",'dailyInfo'],["showHow(false)",'howto'],["openComic('start',()=>{$('menu').classList.remove('hide')})",'comic']]){await ev(o+';1');const was=await hid(i);await back();if(i==='coinCard'){await back();for(let n=0;n<40&&!(await hid(i));n++)await sleep(100)} /* Back claims; a second while the coin spins does nothing; then the card shuts */if(was||!(await hid(i))||await hid('menu'))shut.push([i,was,await hid(i),await hid('menu')])}ok('Back closes whichever card is open',!shut.length,shut);
ok('and none of that left the app',!(await calls('leave')).length);await ev("$('menu').classList.add('hide');play();flap();1");await back();ok('Back pauses a run',await ev("state==='pause'"),await ev('state'));await back();ok('and again carries on',await ev("state==='resume'"));
await crash(8);await back();ok('Back says no to a video',!(await hid('over'))&&await hid('cont'));await ev("$('lbForm').classList.add('hide');1");await back();ok('Back from the score goes to the menu',await ev("state==='menu'")&&!(await hid('menu')));await back();ok('Back on the menu leaves the app',(await calls('leave')).length===1);

const n0=(await calls('reward')).length;await ev("__skip=56*60e3;state='menu';document.dispatchEvent(new Event('visibilitychange'));1");await sleep(60);ok('a video kept for nearly an hour is swapped for a fresh one',(await calls('reward')).length===n0+1,[n0,(await calls('reward')).length]);
await crash(8);ok('and keeping going still works after the swap',!(await hid('cont')));await ev('declineCont();1');

await open('2026-12-12',{ads:false});await crash(8);ok('with no adverts to show, the score comes straight up',await hid('cont')&&!(await hid('over')));
await open('2026-12-12',{save:{pickleGames:'0'}});for(let i=0;i<3;i++){await crash(8);await ev('declineCont();again();1');await sleep(60)}ok("no full-screen advert in a new player's first games",!(await calls('showInter')).length);
await open('2026-12-12',{save:{pickleGames:'20'}});await ev('__skip=200e3;1');for(let i=0;i<2;i++){await crash(8);await ev('declineCont();again();1');await sleep(80)}ok('then one on every second Again',(await calls('showInter')).length===1,await calls('showInter'));
await ev("state='menu';syncBanner();play();1");await sleep(30);ok('no banner while playing',await ev('!bannerUp'));
await open('2026-12-12',{save:{pickleGames:'20',pickleNoAds:'1'}});await ev('__skip=200e3;1');for(let i=0;i<2;i++){await crash(8);await ev('declineCont();again();1');await sleep(80)}ok('Remove ads: no banner, no full-screen adverts',!(await calls('showInter')).length&&!(await calls('banner')).length);
await crash(8);ok('Remove ads: keeping going is still offered',!(await hid('cont')));

const D='2026-12-30';S.inApp={'schedule.json':sched({[D]:'aaa','2026-12-31':'bbb'},'aaa','bbb'),'aaa.js':pack('aaa'),'bbb.js':pack('bbb')};
S.live={'schedule.json':sched({[D]:'bbb','2026-12-31':'ccc'},'bbb','ccc'),'bbb.js':pack('bbb'),'ccc.js':pack('ccc')};
await open(D);ok('a new order on the website reaches the app',await ev("DAILY.c==='bbb'"),await ev('DAILY.c'));
await open('2026-12-31',{clear:false});ok('so does a course the app was never built with',await ev("DAILY.c==='ccc'"),await ev('DAILY.c'));
S.live['schedule.json'].courses.ccc.v=2;S.live['ccc.js']=pack('ccc').replace("{id:'ccc_2'","{id:'ccc_3',bg:z=>usSky([[0,'#0f0'],[1,'#000']]),gr:()=>{}},{id:'ccc_2'");
await open('2026-12-31',{clear:false});await open('2026-12-31',{clear:false});ok('and a redrawn course',await ev('DAILY.zones.length')===3,await ev('DAILY.zones'));
S.up=false;await open(D);ok('a brand new app with no signal uses the courses it was built with',await ev("DAILY.c==='aaa'"),await ev('DAILY.c'));
ok('no page errors',!errs.length,errs.slice(0,3));
}catch(e){fails++;console.log('STOPPED',e)}finally{ws.close();p.kill();srv.close();srv.closeAllConnections?.()}
console.log(fails?fails+' failed':'All passed');process.exit(fails?1:0);
