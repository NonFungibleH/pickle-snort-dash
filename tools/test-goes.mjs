// Daily goes and AdMob's "this ad was watched" messages against a pretend database: node tools/test-goes.mjs
import crypto from 'crypto';
import { makeHandler, makeSsvHandler } from '../lib/leaderboard.js';
const R=[];const ok=(n,c,i)=>R.push((c?'PASS ':'FAIL ')+n+(c?'':'  ['+i+']'));
function fakeRedis(){const Z=new Map(),S=new Map(),ex=[];const z=k=>{if(!Z.has(k))Z.set(k,[]);return Z.get(k)};const h=k=>{if(!S.has(k))S.set(k,new Map());return S.get(k)};
 return{Z,S,ex,
  zrange:async(k,a,b,o={})=>{const s=[...z(k)].sort((x,y)=>o.rev?y.score-x.score:x.score-y.score).slice(a,b+1);return o.withScores?s.flatMap(e=>[e.member,e.score]):s.map(e=>e.member)},
  zadd:async(k,{score,member},o={})=>{const e=z(k).find(x=>x.member===member);if(e){if(!o.gt||score>e.score)e.score=score;return 0}z(k).push({score,member});return 1},
  hget:async(k,f)=>{const m=S.get(k);return m&&m.has(f)?m.get(f):null},
  hmget:async(k,...f)=>{const m=S.get(k)||new Map();return f.map(x=>m.has(x)?m.get(x):null)},
  hset:async(k,o)=>{for(const f in o)h(k).set(f,String(o[f]));return 1},
  hsetnx:async(k,f,v)=>{if(h(k).has(f))return 0;h(k).set(f,v);return 1},
  hdel:async(k,f)=>{const m=S.get(k);return m&&m.delete(f)?1:0},
  hincrby:async(k,f,n)=>{const v=(+(h(k).get(f)||0))+n;h(k).set(f,String(v));return v},
  zremrangebyrank:async()=>0,zrevrank:async()=>null,
  set:async(k,v,o={})=>{if(o.nx&&S.has(k))return null;S.set(k,v);return'OK'},
  incr:async(k)=>{const v=(+(S.get(k)||0))+1;S.set(k,v);return v},
  expire:async(k,s)=>{ex.push([k,s]);return 1}}}
const NOW=()=>Date.UTC(2026,11,9,12),DAY='2026-12-09';let ipn=0;
const resObj=()=>({code:0,j:null,h:{},setHeader(a,b){this.h[a]=b},status(c){this.code=c;return this},json(j){this.j=j;return this},send(b){this.body=b;return this},end(){return this}});
async function call(r,method,url,body,opts={}){const res=resObj();await makeHandler(r,{now:NOW,...opts})({method,url,body,headers:{'x-forwarded-for':'1.2.'+(ipn++)}},res);return res}
const go=(r,pid,o)=>call(r,'POST','/api/scores',{action:'dailyGo',pid,day:DAY},o);
const status=(r,pid,o)=>call(r,'GET',`/api/scores?action=daily&pid=${pid}&day=${DAY}`,undefined,o);
const P='goesplayer01';
{const r=fakeRedis();const a=await go(r,P),b=await go(r,P),c=await go(r,P),d=await go(r,P);
 ok('three goes a day, then no more',a.code===200&&a.j.left===2&&b.j.left===1&&c.j.left===0&&d.code===403&&d.j.left===0&&d.j.used===3,[a.code,a.j&&a.j.left,b.j.left,c.j.left,d.code,JSON.stringify(d.j)].join(' '));
 const s=await status(r,P);ok('status reports the goes',s.code===200&&s.j.used===3&&s.j.extra===false&&s.j.left===0,JSON.stringify(s.j));
 ok('goes are kept 3 days',r.ex.some(([k,t])=>k==='pickle:dgo:'+DAY&&t===259200),JSON.stringify(r.ex));
 const o=await status(r,'otherplayer2');ok('each player has their own goes',o.j.used===0&&o.j.left===3,JSON.stringify(o.j))}
{const r=fakeRedis();const a=await call(r,'POST','/api/scores',{action:'dailyGo',pid:P,day:'2026-12-01'}),b=await call(r,'POST','/api/scores',{action:'dailyGo',pid:'bad id',day:DAY});
 ok('old days and bad ids refused',a.code===400&&b.code===400,[a.code,b.code])}
{const r=fakeRedis();for(let i=0;i<3;i++)await go(r,P);
 const e=await call(r,'POST','/api/scores',{action:'dailyExtra',pid:P,day:DAY}),g=await go(r,P),g2=await go(r,P),e2=await call(r,'POST','/api/scores',{action:'dailyExtra',pid:P,day:DAY}),g3=await go(r,P);
 ok('without SSV the ad claim gives one more go',e.code===200&&e.j.extra===true&&g.code===200&&g.j.left===0&&g2.code===403,[e.code,JSON.stringify(e.j),g.code,g2.code].join(' '));
 ok('only one extra go a day',g3.code===403,g3.code)}
{const r=fakeRedis();for(let i=0;i<3;i++)await go(r,P);const o={ssvRequired:true};
 const e=await call(r,'POST','/api/scores',{action:'dailyExtra',pid:P,day:DAY},o),g=await go(r,P,o);
 ok('with SSV on, a claim alone gives nothing',e.code===200&&e.j.extra===false&&g.code===403,[e.code,JSON.stringify(e.j),g.code].join(' '))}
// daily scores need a go started on the server that day
{const r=fakeRedis();const post=b=>call(r,'POST','/api/scores',{pid:P,name:'GOES',score:12,duration:30,mode:'daily',day:DAY,...b});
 const a=await post({});await go(r,P);const b=await post({});
 ok('a Daily score needs a go started that day',a.code===400&&b.code===200,[a.code,a.j&&a.j.error,b.code].join(' '))}
// AdMob server-side verification
{const {publicKey,privateKey}=crypto.generateKeyPairSync('ec',{namedCurve:'prime256v1'});const pem=publicKey.export({type:'spki',format:'pem'});
 const keys=async()=>[{keyId:4242,pem}];
 const sign=q=>{const sig=crypto.sign('sha256',Buffer.from(q),{key:privateKey,dsaEncoding:'der'}).toString('base64url');return `/api/ssv?${q}&signature=${sig}&key_id=4242`};
 const ssv=async(r,url)=>{const res=resObj();await makeSsvHandler(r,{now:NOW,keys})({method:'GET',url,headers:{}},res);return res};
 const q=tx=>`ad_network=5450213213286189855&ad_unit=1234&custom_data=${DAY}&reward_amount=1&reward_item=go&timestamp=${NOW()}&transaction_id=${tx}&user_id=${P}`;
 const r=fakeRedis();for(let i=0;i<3;i++)await go(r,P);const o={ssvRequired:true};
 const g0=await go(r,P,o),a=await ssv(r,sign(q('tx1'))),g1=await go(r,P,o),c=await call(r,'POST','/api/scores',{action:'dailyExtra',pid:P,day:DAY},o),g=await go(r,P,o),c2=await call(r,'POST','/api/scores',{action:'dailyExtra',pid:P,day:DAY},o);
 ok('a confirmed ad, then the Daily claim, gives the extra go',g0.code===403&&a.code===200&&g1.code===403&&c.j.extra===true&&g.code===200&&g.j.extra===true,[g0.code,a.code,g1.code,JSON.stringify(c.j),g.code].join(' '));
 ok('one confirmed ad buys one extra go',(await r.hget('pickle:dads:'+DAY,P))==='0',await r.hget('pickle:dads:'+DAY,P));
 const r2=fakeRedis();const bad=sign(q('tx2')).replace('user_id='+P,'user_id=someoneelse1');const b=await ssv(r2,bad);
 ok('a tampered callback is refused',b.code===403&&!(await r2.hget('pickle:dads:'+DAY,'someoneelse1')),b.code);
 const r3=fakeRedis();const u=sign(q('tx3'));await ssv(r3,u);const c3=await ssv(r3,u);
 ok('the same ad is counted once',c3.code===200&&(await r3.hget('pickle:dads:'+DAY,P))==='1',c3.code+' '+(await r3.hget('pickle:dads:'+DAY,P)));
 const r4=fakeRedis();const d=await ssv(r4,'/api/ssv?ad_network=1&ad_unit=2');ok('AdMob\'s check without a signature gets a plain 200',d.code===200,d.code)}
console.log(R.join('\n'));const f=R.filter(x=>!x.startsWith('PASS')).length;console.log((f?'FAIL ':'PASS ')+(R.length-f)+' / '+R.length);process.exit(f?1:0);
