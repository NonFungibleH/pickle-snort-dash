import {build,open} from './chrome.mjs';import fs from 'node:fs';import os from 'node:os';
export const HERE=import.meta.dirname;
export async function start(port=9841){const D=fs.mkdtempSync(os.tmpdir()+'/pickle-art-');build(D);const b=await open(D,390,844,port);await b.load();
 await b.js("window.__hold=true;Promise.all(['60px \"Lilita One\"','800 20px Nunito','700 20px Nunito'].map(f=>document.fonts.load(f))).then(()=>1)");
 for(const f of ['engine.js','pages.js'])if(fs.existsSync(HERE+'/'+f))await b.ev('(0,window.__ev)?0:0;'+`window.SGsrc=${JSON.stringify(fs.readFileSync(HERE+'/'+f,'utf8'))};`).then(()=>b.ev('eval(window.SGsrc)'));
 b.render=async(expr,file,jpg)=>{const r=await b.ev(`(()=>{const c=${expr};return c.toDataURL('image/${jpg?'jpeg':'png'}',.95)})()`);fs.writeFileSync(file,Buffer.from(r.split(',')[1],'base64'))};return b}
