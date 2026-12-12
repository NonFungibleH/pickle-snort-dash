import {build,open} from './chrome.mjs';import fs from 'node:fs';import os from 'node:os';
export const HERE=import.meta.dirname;
export async function start(port=9861){const D=fs.mkdtempSync(os.tmpdir()+'/pickle-art-');build(D);const b=await open(D,390,844,port);await b.load();
 await b.js("window.__hold=true;Promise.all(['60px \"Lilita One\"','800 20px Nunito','700 20px Nunito'].map(f=>document.fonts.load(f))).then(()=>1)");
 await b.js(`window.SGsrc=${JSON.stringify(fs.readFileSync(HERE+'/engine.js','utf8')+'\n'+fs.readFileSync(HERE+'/pages.js','utf8'))};1`);await b.ev('(0,eval)("1");eval(window.SGsrc);1');
 const im=n=>'data:image/png;base64,'+fs.readFileSync(HERE+'/img/'+n).toString('base64');
 await b.js(`Promise.all(${JSON.stringify({ward:im('ui_ward.png'),board:im('ui_board2.png')})}&&Object.entries(${JSON.stringify({ward:im('ui_ward.png'),board:im('ui_board2.png')})}).map(([k,v])=>new Promise(r=>{const i=new Image;i.onload=()=>{(SG.I=SG.I||{})[k]=i;r()};i.src=v}))).then(()=>1)`);
 b.render=async(expr,file)=>{const r=await b.ev(`(()=>{const c=${expr};return c.toDataURL('image/png')})()`);fs.writeFileSync(file,Buffer.from(r.split(',')[1],'base64'))};return b}
