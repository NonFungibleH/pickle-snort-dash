// Checks every course file in packs/ and writes packs/schedule.json and docs/calendar.md from tools/calendar.json.
// Run it after changing a course or the calendar: node tools/courses.mjs   (--check: only check, write nothing)
import fs from 'node:fs';import {createHash} from 'node:crypto';
const root=new URL('../',import.meta.url),rd=f=>fs.readFileSync(new URL(f,root),'utf8'),only=process.argv.slice(2).filter(a=>!a.startsWith('-'));
const KIT1='ctx t LW GH GROUND TOP scrollX hash mod clamp hexMix ell circ rr rep lm egg ink sun clouds hills glowAt usMany usGrad usSky usStar usCross usStand usPug usFolk usSkin usWord usNote thRays thGlint thPetals thFlock'.split(' ');
const html=rd('index.html'),game=new Set([...html.matchAll(/^(?:async )?(?:function\*?|const|let) +([A-Za-z_$][\w$]*)/gm)].map(m=>m[1]));
const builtIn=[...html.matchAll(/\{c:'([a-z0-9]+)',from:'/g)].map(m=>m[1]);
const bad=[],say=(c,m)=>bad.push(c+': '+m);
for(const k of KIT1)if(!['ctx','t','scrollX','LW','GH','GROUND','TOP'].includes(k)&&!new RegExp(`\\b(function ${k}\\(|const ${k}=|${k}=)`).test(html))say('index.html','helper missing: '+k);
const packs=fs.readdirSync(new URL('packs/',root)).filter(f=>f.endsWith('.js')).map(f=>f.slice(0,-3)),info={};
for(const c of packs){if(only.length&&!only.includes(c))continue;const s=rd('packs/'+c+'.js');
 if(!/^[a-z0-9]{2,8}$/.test(c))say(c,'bad code');
 if(!s.trimEnd().endsWith('/* the end */'))say(c,'must end with /* the end */');
 if(s.length>95000)say(c,`too big: ${s.length} characters, keep it under 95000`);
 const bare=s.replace(/\/\*[\s\S]*?\*\//g,' ').replace(/(^|[^:])\/\/.*$/gm,'$1 ').replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"/g,'""');
 for(const w of ['document','window','localStorage','fetch','eval','Function','import','setTimeout','setInterval','Image','XMLHttpRequest','shadowBlur','shadowColor','navigator','location','globalThis','top','self','Date','getImageData','putImageData'])if(new RegExp(`(^|[^\\w$.])${w}\\b(?!\\s*:)`).test(bare)&&!new RegExp(`\\b(const|let|function|,)\\s*${w}\\b`).test(bare)||/shadow|filter|random/.test(w)&&bare.includes(w))say(c,'not allowed: '+w);
 for(const w of ['.filter=','.shadow','Math.random','requestAnimationFrame'])if(bare.replace(/\s/g,'').includes(w))say(c,'not allowed: '+w);
 if(/\bjars?\b/i.test(s.replace(/\/\*[\s\S]*?\*\//g,'')))say(c,'never say jar');
 const own=new Set([...bare.matchAll(/(?:function|const|let|,)\s*([A-Za-z_$][\w$]*)/g)].map(m=>m[1]));
 for(const m of bare.matchAll(/(^|[^\w$.])([A-Za-z_$][\w$]*)/g)){const w=m[2];if(game.has(w)&&w.length>2&&!KIT1.includes(w)&&!own.has(w))say(c,'uses something outside the kit: '+w)}
 const emo=s.replace(/flag:'[^']*'/,'').match(/\p{Extended_Pictographic}/u);if(emo)say(c,'emoji outside flag: '+emo[0]);
 let k=null;try{k=new Function('course','with0',`'use strict';let ctx,t=0,LW=400,TOP=0,scrollX=0;const GH=600,GROUND=540,hash=i=>{const v=Math.sin(i*12.9898+78.233)*43758.5453;return v-Math.floor(v)},mod=(a,n)=>((a%n)+n)%n,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));const usSkin=['#5a3420','#8a5636','#c98a5a','#f1c9a0','#e0a878'];\n{${s}\n}`);let made;k(o=>made=o);k=made}catch(e){say(c,'does not load: '+e.message);continue}
 if(!k){say(c,'never calls course()');continue}
 if(k.c!==c)say(c,'c must be '+c);if(!(k.zones?.length>=4&&k.zones.length<=8))say(c,'needs four to eight scenes, has '+k.zones?.length);
 for(const z of k.zones||[])if(typeof z!=='string'&&!(z.id||'').startsWith(c+'_'))say(c,'scene ids start with '+c+'_ : '+z.id);
 const old=html.match(new RegExp(`\\{c:'${c}',from:'[^']*',flag:'[^']*',zones:\\[([^\\]]*)`));if(old){for(const z of old[1].match(/\w+/g))if(!k.zones.some(q=>q===z||q.id===z+'2'))say(c,'left out its old scene '+z);for(const z of k.zones)if(typeof z==='string'&&!old[1].includes(z))say(c,'no such scene: '+z)}
 else if(!k.treat?.n||!k.treat.d||!k.bird?.d||!k.bird.say||!k.bird.tip||!k.flag)say(c,'treat, bird (d, say, tip) and flag are all needed');
 if(!/egg\(1\)/.test(s))say(c,'no surprises');
 info[c]={v:parseInt(createHash('sha1').update(s).digest('hex').slice(0,8),16)||1,kb:Math.round(s.length/1024)}}
const uniq=[...new Set(bad)];if(uniq.length){console.log(uniq.join('\n'));process.exitCode=1}
else console.log('All good: '+(Object.entries(info).map(([c,i])=>c+' '+i.kb+' KB').join(', ')||'no course files yet'));
if(!uniq.length&&!only.length&&!process.argv.includes('--check')&&fs.existsSync(new URL('tools/calendar.json',root)))(await import('./schedule.mjs')).schedule({info,builtIn,rd,root});
