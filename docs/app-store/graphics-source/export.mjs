import {start,HERE} from './lib.mjs';import fs from 'node:fs';const O=HERE+'/../graphics-v3';fs.mkdirSync(O,{recursive:true});const b=await start(9845);
const N=['intro','tap','worlds','story','dress','rain','hunt','top'],F=['01-title','02-one-tap','03-new-worlds','04-seagull','05-dress-up','06-raining-pickles','07-surprises','08-top-pup'];
const only=process.argv[2]?.split(',');
for(const [p,w,h] of [['ios',1320,2868],['ipad',2064,2752],['play',1080,1920]])for(const [i,n] of N.entries()){if(only&&!only.includes(n))continue;await b.render(`SG.stage(${w},${h},782,SG.P['${n}'],SG.O['${n}']||{})`,`${O}/${p}-${F[i]}.png`)}
if(!only){await b.render(`SG.stage(1024,1024,600,SG.P.icon)`,O+'/icon-1024.png');await b.render(`SG.stage(1024,500,600,SG.P.feature)`,O+'/play-feature.png')}b.close();
