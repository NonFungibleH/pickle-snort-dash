// The database connection through drops, stalls and long naps, with a pretend database: node tools/test-redis.mjs
import { EventEmitter } from 'node:events';import net from 'node:net';import { createClient } from 'redis';import { makeRedis } from '../lib/redis.js';
let fails=0;const ok=(n,c,i='')=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+n+(c?'':'  '+JSON.stringify(i)))};const log=console.error;console.error=()=>{};
let made=[];const fake=()=>{const c=new EventEmitter();c.dead=false;c.shut=false;c.connect=async()=>{await new Promise(r=>setTimeout(r,20))};c.ping=()=>c.dead?new Promise(()=>{}):Promise.resolve('PONG');c.hGet=async(k,f)=>{if(c.dead)return new Promise(()=>{});return k==='none'?undefined:'v'+f};c.disconnect=async()=>{c.shut=true};made.push(c);return c};
{const r=makeRedis(fake);const a=await Promise.all(Array.from({length:50},(_,i)=>r.hget('k',i)));ok('fifty players at once share one connection',made.length===1&&a[49]==='v49',made.length);
 ok('something missing reads as nothing',(await r.hget('none',1))===null);
 made[0].emit('error',Error('Socket closed unexpectedly'));ok('a dropped line is replaced, and the server lives',(await r.hget('k',1))==='v1'&&made.length===2&&made[0].shut,made.length);
 made[1].dead=true;const t=Date.now();let e=null;try{await r.hget('k',1)}catch(x){e=x}const took=Date.now()-t;ok('a stalled database gives up before the game does',e&&took<4500,took);ok('and the next player gets a fresh line',(await r.hget('k',2))==='v2'&&made.length===3,made.length);
 const N=Date.now;Date.now=()=>N()+60000;made[2].dead=true;const t2=N();const v=await r.hget('k',3);Date.now=N;ok('a line that died during a nap is noticed and replaced, with no error for the player',v==='v3'&&N()-t2<1500,[v,N()-t2])}
{const s=net.createServer(c=>{c.on('error',()=>{});setTimeout(()=>c.destroy(),30)});await new Promise(r=>s.listen(0,r));const url='redis://localhost:'+s.address().port,r=makeRedis(()=>createClient({url,socket:{connectTimeout:1000,reconnectStrategy:false}}));
 let e=null;try{await r.hget('k','f')}catch(x){e=x}await new Promise(r=>setTimeout(r,300));ok('with the real database part: a line cut off at once is an error, not a crash',!!e);s.close()}
console.error=log;console.log(fails?fails+' failed':'All passed');process.exit(fails?1:0);
