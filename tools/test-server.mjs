// The leaderboard server against a pretend database: node tools/test-server.mjs
import { makeHandler } from '../lib/leaderboard.js';
import {createHash} from 'node:crypto';
const pub=p=>'b:'+createHash('sha256').update('pickle-board:'+p).digest('hex').slice(0,24);
const R=[];const ok=(n,c,i)=>R.push((c?'PASS ':'FAIL ')+n+(c?'':'  ['+i+']'));
function fakeRedis(){const Z=new Map(),S=new Map(),ex=[];const z=k=>{if(!Z.has(k))Z.set(k,[]);return Z.get(k)};
 return{Z,ex,
  zrange:async(k,a,b,o={})=>{const s=[...z(k)].sort((x,y)=>o.rev?y.score-x.score:x.score-y.score).slice(a,b<0?undefined:b+1);return o.withScores?s.flatMap(e=>[e.member,e.score]):s.map(e=>e.member)},
  zadd:async(k,{score,member},o={})=>{const e=z(k).find(x=>x.member===member);if(e){if(!o.gt||score>e.score)e.score=score;return 0}z(k).push({score,member});return 1},
  hget:async(k,f)=>{const h=S.get(k);return h&&h.has(f)?h.get(f):null},
  hmget:async(k,...f)=>{const h=S.get(k)||new Map();return f.map(x=>h.has(x)?h.get(x):null)},
  hset:async(k,o)=>{if(!S.has(k))S.set(k,new Map());for(const f in o)S.get(k).set(f,o[f]);return 1},
  hsetnx:async(k,f,v)=>{if(!S.has(k))S.set(k,new Map());const h=S.get(k);if(h.has(f))return 0;h.set(f,v);return 1},
  hdel:async(k,f)=>{const h=S.get(k);return h&&h.delete(f)?1:0},
  zremrangebyrank:async()=>0,
  zrevrank:async(k,m)=>{const s=[...z(k)].sort((x,y)=>y.score-x.score);const i=s.findIndex(e=>e.member===m);return i<0?null:i},
  set:async(k,v,o={})=>{if(o.nx&&S.has(k))return null;S.set(k,v);if(o.ex)ex.push([k,o.ex]);return'OK'},
  wait(){for(const k of[...S.keys()])if(/^pickle:rl/.test(k))S.delete(k)},
  zrem:async(k,...m)=>{let n=0;for(const x of m.flat())for(const e of [...z(k)])if(e.member===x){z(k).splice?z(k).splice(z(k).indexOf(e),1):z(k).delete(e);n++}return n},
  hincrby:async(k,f,n)=>{if(!S.has(k))S.set(k,new Map());const h=S.get(k),v=(+(h.get(f)||0))+n;h.set(f,String(v));return v},
  incr:async(k)=>{const v=(+(S.get(k)||0))+1;S.set(k,v);return v},
  expire:async(k,s)=>{ex.push([k,s]);return 1}}}
const NOW=()=>Date.UTC(2026,11,7,12);
let ipn=0;
async function call(redis,method,url,body){const res={code:0,j:null,h:{},setHeader(a,b){this.h[a]=b},status(c){this.code=c;return this},json(j){this.j=j;return this},end(){return this}};
 const h=makeHandler(redis,{now:NOW});await h({method,url,body,headers:{'x-forwarded-for':'1.2.3.'+(ipn++)}},res);return res}
// a Daily score needs a go started on the server that day: daily posts here come from a player with one go used
const post=async(r,b)=>{r.wait(); /* players save seconds apart: a moment passes between these */ if(b&&b.mode==='daily'&&!b.pid){const pid='dailytest001';if(typeof b.day==='string')await r.hset('pickle:dgo:'+b.day,{[pid]:'1'});return call(r,'POST','/api/scores',{name:b.initials||'ABC',pid,score:10,duration:20,...b})}return call(r,'POST','/api/scores',{initials:'ABC',score:10,duration:20,...b})};
const CLOSED="That day's board is closed";
{const r=fakeRedis();r.Z.set('pickle:lb:daily:2026-12-07',[{score:5,member:'AAA:1'}]);r.Z.set('pickle:lb:daily:2026-12-06',[{score:9,member:'BBB:1'}]);
 const g=await call(r,'GET','/api/scores?mode=daily&day=2026-12-07');ok('daily GET reads that day',g.code===200&&g.j.top.length===1&&g.j.top[0].initials==='AAA',JSON.stringify(g.j))}
{const r=fakeRedis();const p=await post(r,{mode:'daily',day:'2026-12-07'});ok('today accepted',p.code===200&&(r.Z.get('pickle:lb:daily:2026-12-07')||[]).length===1&&r.ex.some(([k,s])=>k==='pickle:lb:daily:2026-12-07'&&s===259200),p.code+' '+JSON.stringify(p.j)+' '+JSON.stringify(r.ex))}
{const r=fakeRedis();const p=await post(r,{mode:'daily',day:'2026-12-06'});ok('yesterday accepted',p.code===200,p.code+' '+JSON.stringify(p.j))}
{const r=fakeRedis();const a=await post(r,{mode:'daily',day:'2026-12-05'}),b=await post(r,{mode:'daily',day:'2026-12-08'});ok('old or future day refused',a.code===400&&b.code===400&&a.j.error===CLOSED&&b.j.error===CLOSED,[a.code,a.j&&a.j.error,b.code,b.j&&b.j.error])}
{const r=fakeRedis();const a=await post(r,{mode:'daily',day:'7/12'}),b=await post(r,{mode:'daily'}),g=await call(r,'GET','/api/scores?mode=daily&day=nope');ok('bad or missing day refused',a.code===400&&b.code===400&&a.j.error===CLOSED&&b.j.error===CLOSED&&g.code===400,[a.code,b.code,g.code])}
{const r=fakeRedis();await post(r,{mode:'daily',day:'2026-12-07'});ok('daily boards stay apart',!(r.Z.get('pickle:lb:1hit')||[]).length,JSON.stringify([...r.Z.keys()]))}
{const r=fakeRedis();const a=await post(r,{}),b=await post(r,{mode:'easy'});const g=await call(r,'GET','/api/scores');
 ok('old boards unchanged',a.code===200&&b.code===200&&r.Z.get('pickle:lb:1hit').length===1&&r.Z.get('pickle:lb:easy').length===1&&!r.ex.some(([k])=>/:lb:/.test(k))&&g.code===200&&g.j.top.length===1,[a.code,b.code,r.ex.length,JSON.stringify(g.j)])}
{const r=fakeRedis();const d={mode:'daily',day:'2026-12-07'};const a=await post(r,{...d,initials:'XFUKX'}),b=await post(r,{...d,score:0}),c=await post(r,{...d,score:100,duration:5});
 ok('same checks as now',a.j.error==='Try different initials'&&b.j.error==='That score looks off'&&c.j.error==='That run looks off',[a.j.error,b.j.error,c.j.error])}
{const r=fakeRedis();r.Z.set('pickle:lb:1hit',Array.from({length:120},(_,i)=>({score:500-i,member:'P'+i+':'+i})));const g=await call(r,'GET','/api/scores');
 ok('board returns 100',g.code===200&&g.j.top.length===100&&g.j.top[99].score===401,g.j&&g.j.top&&g.j.top.length)}
{const r=fakeRedis();const P='abcdefgh1234',Q='zzzzyyyy9876';
 const a=await post(r,{pid:P,name:'Dani',score:20,duration:30}),b=await post(r,{pid:P,name:'DANI',score:12,duration:30}),c=await post(r,{pid:P,name:'DANI',score:31,duration:40});
 const g=await call(r,'GET','/api/scores');ok('one entry per player, best kept',a.code===200&&b.code===200&&c.code===200&&g.j.top.length===1&&g.j.top[0].score===31&&g.j.top[0].initials==='DANI'&&g.j.top[0].id===pub(P),JSON.stringify(g.j))
 const d=await post(r,{pid:Q,name:'dani',score:50,duration:60});ok('names are unique',d.code===409&&d.j.error==="That name's taken, try another"&&d.j.taken===true,d.code+' '+JSON.stringify(d.j))
 const e=await post(r,{pid:Q,name:'DOG482',score:50,duration:60});ok('digits allowed in names',e.code===200&&e.j.rank===1,e.code+' '+JSON.stringify(e.j))
 const f=await call(r,'POST','/api/scores',{action:'name',pid:P,name:'PIKL'}),g2=await call(r,'GET','/api/scores'),h=await call(r,'POST','/api/scores',{action:'name',pid:Q,name:'DANI'});
 ok('change name keeps scores and frees the old name',f.code===200&&g2.j.top.some(x=>x.id===pub(P)&&x.initials==='PIKL'&&x.score===31)&&h.code===200,[f.code,JSON.stringify(g2.j),h.code].join(' '))
 const i=await call(r,'POST','/api/scores',{action:'name',pid:P,name:'DANI'});ok('cannot take a claimed name',i.code===409,i.code)
 const j=await call(r,'POST','/api/scores',{action:'name',pid:P,name:'XFUKX'});ok('rude names refused',j.code===400,j.code)}
{const r=fakeRedis();r.Z.set('pickle:lb:1hit',[{score:40,member:'ABC:1'},{score:30,member:'ABC:2'},{score:35,member:'XYZ:3'}]);const g=await call(r,'GET','/api/scores');
 ok('old entries tidied by name',g.j.top.map(x=>x.initials+x.score).join()==='ABC40,XYZ35',JSON.stringify(g.j))}
{const r=fakeRedis();const a=await post(r,{initials:'OLD',score:9,duration:20});ok('old app posts still work',a.code===200&&a.j.rank===1,a.code)}
async function callIp(redis,ip,body){const res={code:0,j:null,h:{},setHeader(a,b){this.h[a]=b},status(c){this.code=c;return this},json(j){this.j=j;return this},end(){return this}};await makeHandler(redis,{now:NOW})({method:'POST',url:'/api/scores',body,headers:{'x-forwarded-for':ip}},res);return res}
{const r=fakeRedis();const P='aaaabbbb1111',Q='ccccdddd2222';await post(r,{pid:P,name:'JOE',score:20,duration:30});
 const a=await callIp(r,'9.9.9.9',{pid:Q,name:'JOE',score:15,duration:20}),b=await callIp(r,'9.9.9.9',{pid:Q,name:'JOEY',score:15,duration:20});
 ok('a taken name does not use up the rate limit',a.code===409&&b.code===200,a.code+' '+b.code+' '+JSON.stringify(b.j))}
{const r=fakeRedis();const P='aaaabbbb1111';await post(r,{pid:P,name:'BOB',score:20,duration:30});
 const a=await post(r,{initials:'BOB',score:30,duration:40});ok('old-style post cannot use a claimed name',a.code===409,a.code+' '+JSON.stringify(a.j));
 r.Z.get('pickle:lb:1hit').push({score:45,member:'BOB:old'});const g=await call(r,'GET','/api/scores');const bob=g.j.top.filter(x=>x.initials==='BOB');
 ok("the name's owner keeps the row",bob.length===1&&bob[0].id===pub(P)&&bob[0].score===45,JSON.stringify(g.j.top))}
{const r=fakeRedis();const N='eeeeffff3333';const a=await call(r,'POST','/api/scores',{action:'name',pid:N,name:'SQUAT'});
 ok('renaming needs a name first',a.code===400&&/board/i.test(a.j.error),a.code+' '+JSON.stringify(a.j));
 const P='aaaabbbb1111';await post(r,{pid:P,name:'AMY',score:20,duration:30});const b=await callIp(r,'8.8.8.8',{action:'name',pid:P,name:'AMY2'}),c=await callIp(r,'8.8.8.8',{action:'name',pid:P,name:'AMY3'});
 ok('renames are slowed down',b.code===200&&c.code===429,b.code+' '+c.code)}
{const r=fakeRedis();const P='aaaabbbb1111',Q='ccccdddd2222';await post(r,{pid:P,name:'DANI',score:20,duration:30});await call(r,'POST','/api/scores',{action:'name',pid:P,name:'PIKL'});
 const a=await post(r,{pid:P,name:'DANI',score:25,duration:30});const g=await call(r,'GET','/api/scores');
 ok('a late save keeps the new name',a.code===200&&a.j.name==='PIKL'&&g.j.top[0].initials==='PIKL',JSON.stringify(a.j));
 const b=await post(r,{pid:Q,name:'DANI',score:5,duration:30});ok('the old name stays free',b.code===200,b.code)}
{const r=fakeRedis();const P='aaaabbbb1111';
 const a=await post(r,{pid:P,name:'WEAR',score:20,duration:30,wear:{hat:'crown',specs:null,outfit:'trex',collar:'gold',trail:'glitter'}});
 const g=await call(r,'GET','/api/scores');const w=g.j.top[0]&&g.j.top[0].wear;
 ok('outfit saved with the score and shown on the board',a.code===200&&w&&w.hat==='crown'&&w.outfit==='trex'&&w.collar==='gold'&&w.trail==='glitter'&&w.specs===null,JSON.stringify(g.j.top));
 r.wait();const b=await callIp(r,'7.7.7.7',{pid:P,name:'WEAR',score:21,duration:30,wear:{hat:'<script>',outfit:'x'.repeat(40),collar:'pink',junk:'y',trail:5}});const g2=await call(r,'GET','/api/scores');const w2=g2.j.top[0].wear;
 ok('bad outfit ids are dropped',b.code===200&&w2&&w2.hat===null&&w2.outfit===null&&w2.collar==='pink'&&w2.trail===null&&!('junk' in w2),JSON.stringify(w2));
 r.wait();const c=await callIp(r,'6.6.6.6',{pid:P,name:'WEAR',score:22,duration:30});const g3=await call(r,'GET','/api/scores');ok('a post without an outfit keeps the last one',c.code===200&&g3.j.top[0].wear&&g3.j.top[0].wear.collar==='pink',JSON.stringify(g3.j.top[0]));
 const d=await callIp(r,'5.5.5.5',{initials:'OLDIE',score:9,duration:20,wear:{hat:'crown'}});const g4=await call(r,'GET','/api/scores');const o=g4.j.top.find(x=>x.initials==='OLDIE');ok('old-style rows have no outfit',d.code===200&&o&&!o.wear,JSON.stringify(o))}
{const r=fakeRedis();const a=await post(r,{pid:'aaaabbbb1111',name:'LONG',score:2400,duration:2600});ok('endless scores accepted',a.code===200,a.code+' '+JSON.stringify(a.j));
 const b=await callIp(r,'4.4.4.4',{pid:'aaaabbbb1111',name:'LONG',score:10000,duration:20000});ok('silly scores refused',b.code===400,b.code)}
{const r=fakeRedis();const A='pupaaaa11111',C='realcccc3333';
 const a=await callIp(r,'7.0.0.1',{pid:A,name:'PUP',score:30,duration:40}),b=await callIp(r,'7.0.0.2',{pid:A,name:'pup',score:30,duration:40}),c=await callIp(r,'7.0.0.3',{pid:A,name:'PUPAB1',score:30,duration:40}),o=await callIp(r,'7.0.0.4',{initials:'PUP',score:5,duration:20});
 ok('PUP is not a name: a score needs a name of your own',[a,b,c,o].every(x=>x.code===400&&x.j.error==='Pick a name of your own')&&!(r.Z.get('pickle:lb:1hit')||[]).length,[a,b,c,o].map(x=>x.code+' '+(x.j&&x.j.error)).join());
 const k=await callIp(r,'7.0.0.5',{pid:C,name:'BOLT',score:9,duration:20}),m=await callIp(r,'7.0.0.6',{action:'name',pid:C,name:'PUP'});const g=await call(r,'GET','/api/scores');
 ok('nobody can rename to PUP',k.code===200&&m.code===400&&(g.j.top.find(x=>x.id===pub(C))||{}).initials==='BOLT'&&(await r.hget('pickle:names','bolt'))===C,[k.code,m.code,JSON.stringify(m.j)])}
{const r=fakeRedis();const A='oldpup111111',B='oldpup222222',C='realcccc3333';
 await r.hset('pickle:pname',{[A]:'PUP',[B]:'PUP6VV',[C]:'REAL'});await r.hset('pickle:names',{pup6vv:B,real:C});
 r.Z.set('pickle:lb:1hit',[{score:42,member:'p:'+A},{score:30,member:'p:'+B},{score:20,member:'PUP:old1'},{score:12,member:'p:'+C}]);
 r.Z.set('pickle:lb:daily:2026-12-07',[{score:9,member:'p:'+A},{score:8,member:'p:'+C}]);
 const g=await call(r,'GET','/api/scores'),d=await call(r,'GET','/api/scores?mode=daily&day=2026-12-07');
 ok('PUP rows are gone from the boards',g.j.top.map(x=>x.initials+x.score).join()==='REAL12'&&d.j.top.map(x=>x.initials).join()==='REAL',JSON.stringify([g.j.top,d.j.top]));
 const n=await callIp(r,'8.0.0.1',{pid:A,name:'PUP',score:50,duration:60});
 ok('a PUP saving again without a name is refused',n.code===400&&n.j.error==='Pick a name of your own',n.code+' '+JSON.stringify(n.j));
 const p=await callIp(r,'8.0.0.2',{pid:A,name:'ZIGGY',score:50,duration:60}),q=await callIp(r,'8.0.0.3',{pid:B,name:'ROCKY',score:35,duration:60});const g2=await call(r,'GET','/api/scores');
 ok('a PUP picks a real name and their row comes back under it',p.code===200&&p.j.name==='ZIGGY'&&q.code===200&&q.j.name==='ROCKY'&&g2.j.top.map(x=>x.initials+x.score).join()==='ZIGGY50,ROCKY35,REAL12'&&!(await r.hget('pickle:names','pup6vv'))&&(await r.hget('pickle:names','ziggy'))===A,[p.code,q.code,JSON.stringify(g2.j.top)].join(' '))}
{const r=fakeRedis();const A='wearaaaa1111';await callIp(r,'9.0.0.1',{pid:A,name:'DRESS',score:30,duration:40});
 const w=await callIp(r,'9.0.0.2',{action:'wear',pid:A,wear:{hat:'crown',outfit:'trex',collar:'<b>',x:'y'}});const g=await call(r,'GET','/api/scores');const row=g.j.top[0];
 ok('outfit updates without a new best',w.code===200&&row.wear&&row.wear.hat==='crown'&&row.wear.outfit==='trex'&&row.wear.collar===null&&!('x' in row.wear),w.code+' '+JSON.stringify(row));
 const u=await callIp(r,'9.0.0.3',{action:'wear',pid:'nobodyy99999',wear:{hat:'crown'}}),b=await callIp(r,'9.0.0.4',{action:'wear',pid:'bad id',wear:{hat:'crown'}});
 ok('only players on a board can send an outfit',u.code===400&&b.code===400&&!(await r.hget('pickle:pwear','nobodyy99999')),[u.code,b.code])}
// the Easy Daily board: its own key per day, same rules as the Daily board
{const r=fakeRedis();await r.hset('pickle:dgo:2026-12-07',{easytest0001:'1'});
 const p=await call(r,'POST','/api/scores',{mode:'dailyeasy',day:'2026-12-07',pid:'easytest0001',name:'EZE',score:30,duration:60});
 ok('an Easy Daily score goes on the Easy board',p.code===200&&(r.Z.get('pickle:lb:dailyeasy:2026-12-07')||[]).length===1&&!(r.Z.get('pickle:lb:daily:2026-12-07')||[]).length,p.code+' '+JSON.stringify(p.j)+' '+JSON.stringify([...r.Z.keys()]));
 ok('the Easy board is kept 3 days like the Daily',r.ex.some(([k,s])=>k==='pickle:lb:dailyeasy:2026-12-07'&&s===259200),JSON.stringify(r.ex));
 const g=await call(r,'GET','/api/scores?mode=dailyeasy&day=2026-12-07');ok('the Easy board can be read',g.code===200&&g.j.top.length===1&&g.j.top[0].score===30,JSON.stringify(g.j));
 const s2=await call(r,'GET','/api/scores?mode=daily&day=2026-12-07');ok('the Standard Daily board is apart',s2.code===200&&s2.j.top.length===0,JSON.stringify(s2.j))}
{const r=fakeRedis();const a=await call(r,'POST','/api/scores',{mode:'dailyeasy',day:'2026-12-07',pid:'easytest0002',name:'EZF',score:30,duration:60});ok('an Easy Daily score needs a go started that day',a.code===400,a.code+' '+JSON.stringify(a.j))}
{const r=fakeRedis();await r.hset('pickle:dgo:2026-12-05',{easytest0003:'1'});const a=await call(r,'POST','/api/scores',{mode:'dailyeasy',day:'2026-12-05',pid:'easytest0003',name:'EZG',score:30,duration:60}),g=await call(r,'GET','/api/scores?mode=dailyeasy&day=nope');ok('old days and bad days are refused on the Easy board',a.code===400&&a.j.error===CLOSED&&g.code===400,[a.code,g.code])}
// a player's hidden id is their password: it never leaves the server
{const r=fakeRedis();const A='secretaaaa1111',B='secretbbbb2222',D='2026-12-07';await r.hset('pickle:dgo:'+D,{[A]:'1',[B]:'1'});const all=[];
 let n=0;for(const b of [{},{mode:'easy'},{mode:'daily',day:D},{mode:'dailyeasy',day:D}])for(const [p,nm] of [[A,'ANN'],[B,'BEN']])all.push(await callIp(r,'3.0.0.'+(n++),{pid:p,name:nm,score:30,duration:60,wear:{hat:'crown'},...b}));
 for(const q of ['','?mode=easy','?mode=daily&day='+D,'?mode=dailyeasy&day='+D])all.push(await call(r,'GET','/api/scores'+q));
 all.push(await callIp(r,'3.0.1.1',{action:'name',pid:A,name:'BEN'}),await callIp(r,'3.0.1.2',{action:'name',pid:A,name:'ANNA'}),await call(r,'GET','/api/scores?action=daily&pid='+A+'&day='+D));
 const txt=JSON.stringify(all.map(x=>x.j));ok('no answer gives out a hidden id',all.length===15&&!txt.includes('secret'),txt.slice(0,300));
 ok('a save says which row is yours',all[0].j.id===pub(A)&&all[0].j.rank===1&&all[0].j.top.some(x=>x.id===pub(A))&&all[1].j.id===pub(B)&&all[1].j.rank===2,JSON.stringify(all[0].j));
 const seen=pub(B),c=[];for(const x of [seen,seen.slice(2)])c.push(await callIp(r,'3.0.2.'+(n++),{action:'name',pid:x,name:'STOLEN'}),await callIp(r,'3.0.2.'+(n++),{action:'wear',pid:x,wear:{hat:'tophat'}}));
 ok('the id on the board cannot be used as that player',c.every(x=>x.code===400)&&(await r.hget('pickle:pname',B))==='BEN',c.map(x=>x.code).join())}
// the apps run from their own address (capacitor://localhost on iPhone, https://localhost on Android), so the server has to let them in
{const r=fakeRedis();const o=await call(r,'OPTIONS','/api/scores'),g=await call(r,'GET','/api/scores'),p=await post(r,{}),e=await call(r,'GET','/api/scores?mode=daily&day=nope');
 ok('the apps may ask before they post',o.code===204&&o.h['Access-Control-Allow-Origin']==='*'&&/POST/.test(o.h['Access-Control-Allow-Methods'])&&/content-type/i.test(o.h['Access-Control-Allow-Headers']),o.code+' '+JSON.stringify(o.h));
 ok('and read every answer, refusals too',[g,p,e].every(x=>x.h['Access-Control-Allow-Origin']==='*'),JSON.stringify([g.h,p.h,e.h]))}
// lots of players at once: the board is read from a shared copy a few seconds old, anything personal never is
{const r=fakeRedis();const g=await call(r,'GET','/api/scores'),d=await call(r,'GET','/api/scores?mode=daily&day=2026-12-07'),me=await call(r,'GET','/api/scores?action=daily&pid=abcdefgh1234&day=2026-12-07'),p=await post(r,{}),bad=await call(r,'GET','/api/scores?mode=daily&day=nope');
 ok('boards can be shared for a few seconds',/s-maxage=\d+/.test(g.h['Cache-Control'])&&/s-maxage=\d+/.test(d.h['Cache-Control']),JSON.stringify([g.h,d.h]));
 ok('a player\'s own goes, saves and refusals are never shared',[me,p,bad].every(x=>x.h['Cache-Control']==='no-store'),JSON.stringify([me.h,p.h,bad.h]));
 const boom={...r,zrange:async()=>{throw Error('down')}};const log=console.error;console.error=()=>{};const f=await call(boom,'GET','/api/scores');console.error=log;ok('a fault is never shared',f.code===500&&f.h['Cache-Control']==='no-store',f.code+JSON.stringify(f.h))}
// phones on one mobile network or one school's wifi share an address
{const r=fakeRedis();const A='sharedaa0001',B='sharedbb0002';const a=await callIp(r,'7.7.7.7',{pid:A,name:'KIT',score:20,duration:30}),b=await callIp(r,'7.7.7.7',{pid:B,name:'LOLA',score:22,duration:30}),c=await callIp(r,'7.7.7.7',{pid:A,name:'KIT',score:25,duration:30});
 ok('two players at one address can save together',a.code===200&&b.code===200,[a.code,b.code]);ok('one player still has to wait between saves',c.code===429,c.code);
 const n=await callIp(r,'7.7.7.7',{action:'name',pid:A,name:'KITTY'}),m=await callIp(r,'7.7.7.7',{action:'name',pid:B,name:'LOLLY'}),k=await callIp(r,'7.7.7.7',{action:'name',pid:A,name:'KITS'});ok('the same goes for names',n.code===200&&m.code===200&&k.code===429,[n.code,m.code,k.code]);
 const w=await callIp(r,'7.7.7.7',{action:'wear',pid:A,wear:{hat:'crown'}}),v=await callIp(r,'7.7.7.7',{action:'wear',pid:B,wear:{hat:'crown'}});ok('and outfits',w.code===200&&v.code===200,[w.code,v.code])}
{const r=fakeRedis();let last,at=0;for(let i=0;i<400&&!at;i++){last=await callIp(r,'6.6.6.6',{action:'dailyGo',pid:'flood'+String(i).padStart(6,'0'),day:'2026-12-07'});if(last.code===429)at=i}
 ok('one address flooding the server is stopped',at>=100&&at<=300,at+' '+last.code);const o=await callIp(r,'6.6.6.7',{action:'dailyGo',pid:'innocent0001',day:'2026-12-07'});ok('and nobody else is',o.code===200,o.code);ok('the count starts again after a minute',r.ex.some(([k,s])=>/6\.6\.6\.6/.test(k)&&s===60),JSON.stringify(r.ex.slice(0,3)))}
{const r=fakeRedis();let at=0,c=0;for(let i=0;i<200&&!at;i++){const x=await callIp(r,'5.5.5.5',{pid:'hoard'+String(i).padStart(6,'0'),name:'H'+i.toString(36).toUpperCase(),score:5,duration:9});if(x.code===429)at=i;else c++}ok('one address can\'t grab names by the hundred',at>=30&&at<=80,at+' '+c)}
// names everyone sees, children included
{const r=fakeRedis();const bad=[],good=[];let n=0;for(const w of['CUNT','SHIT','SH1T','TWAT','WANKER','B1TCH','WHORE','SLUT','PENIS','P0RN','FUCKER','5HIT','HITLER','RAPE','RAPIST','N4ZI','A55','COCK','FAGGOT','D1CK','BOOBS','ARSE','PAKI','CHINK','SPIC','KKK1'])if((await callIp(r,'4.0.0.'+(n++),{pid:'names'+String(n).padStart(6,'0'),name:w,score:9,duration:20})).code!==400)bad.push(w);
 for(const w of['SPICE','GRAPE','BISCUI','PICKLE','DANI','PARSLY','R2D2','MAX10','ROSE1','TITAN2','SCRAPE','AXEL','HOWARD'])if((await callIp(r,'4.0.1.'+(n++),{pid:'names'+String(n).padStart(6,'0'),name:w,score:9,duration:20})).code!==200)good.push(w);
 ok('rude names are refused, numbers for letters too',!bad.length,bad.join());ok('ordinary names are not',good.filter(w=>w!=='TITAN2').length===0,good.join())}
// Settings > Delete my name and scores
{const r=fakeRedis(),A='deleter00001',B='bystander001',D='2026-12-07';const save=(pid,name,x={})=>{r.wait();return call(r,'POST','/api/scores',{pid,name,score:20,duration:30,wear:{hat:'crown'},...x})};
 for(const[p,n]of[[A,'ROCKY'],[B,'ZIGGY']]){await save(p,n);await save(p,n,{mode:'easy'});for(const m of['daily','dailyeasy'])for(const day of[D,'2026-12-06']){await call(r,'POST','/api/scores',{action:'dailyGo',pid:p,day});await save(p,n,{mode:m,day})}}
 await r.zadd('pickle:lb:1hit',{score:12,member:'ROCKY:old1'});
 const d=await callIp(r,'3.3.3.3',{action:'forget',pid:A});const left=[...r.Z].flatMap(([k,v])=>v.map(e=>k+' '+e.member)).filter(m=>/deleter|ROCKY/.test(m));
 ok('deleting takes a player off every board',d.code===200&&!left.length,d.code+' '+left.join());
 const keep=[...r.Z].filter(([,v])=>v.some(e=>e.member==='p:'+B)).length;ok('and nobody else',keep===6&&(await r.hget('pickle:pname',B))==='ZIGGY',keep);
 ok('their name and outfit are gone too',!(await r.hget('pickle:pname',A))&&!(await r.hget('pickle:pwear',A))&&!(await r.hget('pickle:names','rocky')));
 ok('someone else can then have the name',(await save('newcomer0001','ROCKY')).code===200);
 const g=await callIp(r,'3.3.3.3',{action:'dailyGo',pid:A,day:D});ok("deleting doesn't hand back Daily goes",g.j.used===3,JSON.stringify(g.j));
 ok('a made-up player is refused, a nameless one is fine',(await callIp(r,'3.3.3.3',{action:'forget',pid:'no'})).code===400&&(await callIp(r,'3.3.3.3',{action:'forget',pid:'neverplayed1'})).code===200);
 await save(B,'ZIGGY');await callIp(r,'3.3.3.3',{action:'forget',pid:A});ok("deleting twice can't touch the name's new owner",(await r.hget('pickle:names','rocky'))==='newcomer0001')}
console.log(R.join('\n'));const f=R.filter(x=>!x.startsWith('PASS')).length;console.log((f?'FAIL ':'PASS ')+(R.length-f)+' / '+R.length);process.exit(f?1:0);
