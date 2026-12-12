// tiny Chrome driver: real phone viewport at 2x, network blocked except the local file
import {spawn} from 'node:child_process';import fs from 'node:fs';
const ROOT=new URL('../../../',import.meta.url).pathname;
const CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
export function build(dir,src=ROOT+'index.html'){fs.mkdirSync(dir,{recursive:true});fs.cpSync(ROOT+'fonts',dir+'/fonts',{recursive:true});
 let h=fs.readFileSync(src,'utf8');const R=(a,b)=>{if(h.split(a).length!==2)throw Error('anchor '+a);h=h.replace(a,()=>b)};
 h=h.replace('<head>',`<head><script>try{localStorage.clear();localStorage.setItem('pickleIntro','1');localStorage.setItem('pickleGames','12');const d=new Date();localStorage.setItem('pickleCoinDay',d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'))}catch(e){}</script>`);
 R("$('shareBtn').addEventListener('click',shareScore);","$('shareBtn').addEventListener('click',shareScore);window.__ev=s=>eval(s);");
 R("function frame(ts){","function frame(ts){if(window.__hold){requestAnimationFrame(frame);return}");
 fs.writeFileSync(dir+'/index.html',h)}
export async function open(dir,w=390,h=844,port=9333){fs.mkdirSync(dir+'/prof',{recursive:true});
 const p=spawn(CH,['--headless=new','--hide-scrollbars','--mute-audio','--no-first-run','--remote-debugging-port='+port,'--user-data-dir='+dir+'/prof','about:blank'],{stdio:'ignore'});
 let t;for(let i=0;i<60&&!t;i++){await new Promise(r=>setTimeout(r,200));try{t=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type==='page')}catch{}}
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const wait=new Map();ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id){const f=wait.get(d.id);wait.delete(d.id);f(d)}};
 const send=(method,params={})=>new Promise((r,j)=>{const n=++id;wait.set(n,d=>d.error?j(Error(d.error.message)):r(d.result));ws.send(JSON.stringify({id:n,method,params}))});
 await send('Page.enable');await send('Network.enable');await send('Network.setBlockedURLs',{urls:['http://*','https://*']});
 await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:2,mobile:true});
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const js=async e=>{const r=await send('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
 return{send,js,sleep,ev:s=>js('__ev('+JSON.stringify(s)+')'),load:async()=>{await send('Page.navigate',{url:'file://'+dir+'/index.html'});await sleep(900)},
  shot:async f=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(f,Buffer.from(r.data,'base64'))},close:()=>{ws.close();p.kill()}}}
