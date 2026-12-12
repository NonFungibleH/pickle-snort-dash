import {start,HERE} from './lib.mjs';import fs from 'node:fs';const O=process.env.OUT||HERE+'/../graphics-v4';fs.mkdirSync(O,{recursive:true});const b=await start();
const F={intro:'01-intro',story:'02-story',snort:'03-snort',britain:'04-britain',ward:'05-wardrobe',worlds:'06-worlds',secrets:'07-secrets',board:'08-board'};const only=process.argv[2]?.split(',');
for(const [p,w,h] of [['ios',1320,2868],['ios65',1290,2796],['ipad',2064,2752],['play',1080,1920]])for(const n in F)if(!only||only.includes(n))await b.render(`SG.page(${w},${h},SG.P['${n}'],{t:33})`,`${O}/${p}-${F[n]}.png`);
if(!only){await b.render('SG.flat(1024,1024,SG.P.icon)',O+'/icon-1024.png');await b.render('SG.flat(1024,500,SG.P.feature)',O+'/play-feature.png')}b.close();
