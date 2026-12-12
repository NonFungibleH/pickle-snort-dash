// Turns tools/calendar.json into packs/schedule.json (what the game reads) and docs/calendar.md (for people). Run through: node tools/courses.mjs
// New courses and dated returns are fixed in calendar.json; every other day gets an older course, picked so that nothing comes back within three weeks
// and neighbours aren't alike. A day whose new course isn't written yet gets an older one until it is.
import fs from 'node:fs';
export function schedule({info,builtIn,rd,root}){
const C=JSON.parse(rd('tools/calendar.json')),START='2026-12-30',GAP=21,html=rd('index.html');
const add=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10),gap=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
const oldName=Object.fromEntries([...html.matchAll(/\{c:'([a-z0-9]+)',n:(?:'([^']*)'|"([^"]*)")\}/g)].map(m=>[m[1],m[2]||m[3]])),oldFrom=Object.fromEntries([...html.matchAll(/\{c:'([a-z0-9]+)',from:'([\d-]+)'/g)].map(m=>[m[1],m[2]]));
const name=c=>C.courses[c]?.n||oldName[c]||c,tag=c=>C.courses[c]?.tag||C.tags[c]||c,rnd=s=>{let h=2166136261;for(const x of s){h^=x.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0)/4294967296};
const err=[];for(const c in C.courses)if(oldName[c]&&!/same/.test(C.courses[c].kind))err.push('code already used: '+c);
function plan(ready,keep={},strict=false){const days={},fixed={};for(const c in C.courses)if(ready(c)){const d=C.courses[c].day;if(fixed[d])err.push('two courses on '+d);fixed[d]=c}for(const d in C.back)if(!fixed[d])fixed[d]=C.back[d][0];
 const last={...oldFrom},plays={};for(const c of builtIn)plays[c]=1;last.fr='2026-11-01';
 for(let d=START;d<=C.until;d=add(d,1)){let c=keep[d]||fixed[d];
  if(!c){const free=G=>Object.keys(last).filter(k=>gap(last[k],d)>=G&&!Object.entries(fixed).some(([f,x])=>x===k&&f>d&&gap(d,f)<G));let pool=free(GAP);if(!pool.length&&!strict)pool=free(8);const near=[-2,-1,1,2].map(n=>[Math.abs(n),days[add(d,n)]||fixed[add(d,n)]]).filter(x=>x[1]);
   const score=k=>gap(last[k],d)-plays[k]*9+rnd(d+k)*10-near.reduce((s,[n,x])=>s+(tag(x)===tag(k)?n===1?200:60:0),0);c=pool.sort((a,b)=>score(b)-score(a))[0];if(!c){err.push('nothing free on '+d);break}}
  days[d]=c;last[c]=d;plays[c]=(plays[c]||0)+1}
 return days}
const isPack=c=>!!info[c],ideal=plan(()=>true,{},true);let before={};try{before=JSON.parse(rd('packs/schedule.json')).days}catch{}
const today=new Date().toISOString().slice(0,10),keep=Object.fromEntries(Object.entries(before).filter(([d,c])=>d<=add(today,1)&&(isPack(c)||builtIn.includes(c)))),live=plan(isPack,keep);
for(const D of [ideal,live]){const seen={};for(const d in D){const c=D[d];if(seen[c]&&gap(seen[c],d)<(D===ideal?GAP:8))err.push(`${c} twice within three weeks: ${seen[c]} and ${d}`);seen[c]=d;if(D[add(d,1)]===c)err.push('same course two days running '+d)}if(Object.keys(D).length!==gap(START,C.until)+1)err.push('days missing')}
for(const c in info)if(!C.courses[c]&&!builtIn.includes(c))err.push('not in calendar.json: '+c);
for(const d in live)if(!builtIn.includes(live[d])&&!info[live[d]])err.push('not written: '+live[d]);
if(err.length){console.log([...new Set(err)].join('\n'));process.exitCode=1}else{
 const courses={};for(const c in info)courses[c]={n:name(c),v:info[c].v,kit:1,from:C.courses[c]?.day||oldFrom[c]};
 fs.writeFileSync(new URL('packs/schedule.json',root),JSON.stringify({v:1,days:live,courses})+'\n');
 const W=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],M=['January','February','March','April','May','June','July','August','September','October','November','December'];
 const N=Object.keys(C.courses).length,made=Object.keys(info).filter(c=>C.courses[c]).length,long=['us','ro','th'].length+Object.keys(info).filter(c=>builtIn.includes(c)).length;let o=`# The Daily calendar\n\nMade by \`node tools/courses.mjs\` from \`tools/calendar.json\`: change that file, not this one.\n\n- **${START} to ${C.until}:** ${Object.keys(ideal).length} days, with ${N} new courses mixed in with the ${builtIn.length} that came first.\n- **Built so far:** ${made} of the ${N} new ones. ${long} of the ${builtIn.length} older ones have all eight scenes; one with four goes round twice.\n- **New** is a first showing. **Back** is an older course with a new layout.\n- Nothing comes back within three weeks, and similar places are kept apart.\n- If a new course isn't ready on its day, an older one takes its place automatically.\n`,m='';
 const seen=new Set();for(const d in ideal){const c=ideal[d],D=new Date(d),k=D.getUTCFullYear()+M[D.getUTCMonth()];if(k!==m){m=k;o+=`\n## ${M[D.getUTCMonth()]} ${D.getUTCFullYear()}\n\n| Day | Course | | Why that day |\n|---|---|---|---|\n`}
  const nw=C.courses[c]&&!seen.has(c);seen.add(c);o+=`| ${W[D.getUTCDay()]} ${D.getUTCDate()} | ${nw?`**${name(c)}**`:name(c)} | ${nw?'New'+(info[c]?', built':''):'Back'} | ${nw?C.courses[c].why||'':C.back[d]?.[1]||''} |\n`}
 fs.writeFileSync(new URL('docs/calendar.md',root),o);console.log(`Calendar: ${Object.keys(live).length} days to ${C.until}; ${made} of ${N} new courses built`)}
}
