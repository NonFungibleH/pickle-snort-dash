/* a day in the big desert city, from morning to night, calm to fly through and one big sight at a time:
   the road in past the famous welcome sign and a little wedding chapel, the great dam in its red gorge, the sandstone canyon with its arch and tortoises,
   the grand boulevard of hotels with the dancing fountains at sunset, the yard where old signs go to rest, the old downtown under its glowing roof,
   and the lights from the top of the tall tower. No gaming tables or machines anywhere: this is the city's sights, not its games.
   Anything standing on the ground scrolls with it (par 1); far-off things drift past slower. */
const G=GROUND,S=Math.sin,Co=Math.cos,PI=Math.PI;
const B=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
const P=(c,...p)=>{ctx.fillStyle=c;ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.closePath();ctx.fill()};
const L=(c,w,...p)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.stroke();ctx.lineCap='butt'};
const sky2=(a,b)=>usSky([[0,a],[1,b]]);
/* a pick from a list that looks random but is the same every frame, so rows of things don't repeat in a pattern */
const pick=(i,a)=>a[Math.floor(hash(i)*a.length)];
/* a landmark that starts in view when its scene begins, scrolls past at its own depth and comes round again, so it never sticks to the screen */
const starts={};
const at=(z,par,gap)=>{const d=-lm(z,1,0);if(d<1080)starts[z]=scrollX-d;const st=z in starts?starts[z]:scrollX-d,sp=gap||LW+320,x=LW*.75-mod((scrollX-st)*par,sp);return[x,x+sp]};
const pass=(z,par,fn,gap)=>{for(const x of at(z,par,gap))fn(x)};
/* true when x is too close to a landmark for a row of things to stand there too */
const near=(m,x,a,b)=>m.some(q=>x>q-a&&x<q+b);
const stars=n=>{for(let k=0;k<n;k++)circ(mod(k*71-scrollX*.01,LW),-TOP+hash(k)*(TOP+240),1.1,`rgba(255,255,255,${.45+.3*S(t*2+k)})`)};
const heart=(x,y,r,c)=>{circ(x-r*.5,y,r*.55,c);circ(x+r*.5,y,r*.55,c);P(c,x-r*1.02,y+r*.15,x+r*1.02,y+r*.15,x,y+r*1.15)};
/* a palm tree, its trunk bending a little, fronds swaying */
const palm=(x,g,h,k)=>{const sw=S(t*1.1+k)*2,tx=x+8+sw,ty=g-h;ctx.strokeStyle='#8a6a48';ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x,g);ctx.quadraticCurveTo(x+2,g-h*.6,tx,ty);ctx.stroke();ctx.lineCap='butt';
 for(let q=1;q<6;q++)B('rgba(70,50,30,.3)',x-3+q*(tx-x)/7,g-q*h/6,7,2);
 for(const a of[3.4,4.0,4.7,5.4,6.0,.5,2.65])ell(tx+Co(a)*18,ty+S(a)*9+4,22,5,a<3?'#3a8a44':'#4aa254',a);circ(tx-3,ty+5,3,'#7a5a30');circ(tx+3,ty+6,3,'#7a5a30')};
/* far-off towers of all shapes */
const towers=(par,sp,base,lo,hi,cols)=>rep(par,sp,(x,i)=>{if(hash(i*3+2)<.2)return;const w=26+hash(i*5)*(sp-32),h=lo+hash(i)*(hi-lo),c=pick(i*7,cols),y=base-h;B(c,x,y,w,h+60);B(hexMix(c,'#ffffff',.25),x,y,w*.3,h+60);
 for(let r=0;r<h/16;r++)B('rgba(90,110,140,.18)',x+3,y+6+r*16,w-6,3);const tp=hash(i*13);if(tp<.3)B(c,x+w/2-2,y-18,4,18);else if(tp<.55)P(hexMix(c,'#000000',.08),x,y,x+w,y,x+w/2,y-16)});
/* a car with its top down, facing right */
const car=(x,g,c,k)=>{ctx.save();ctx.translate(x,g);ctx.fillStyle=c;rr(-46,-28,92,20,8);ctx.fill();B(hexMix(c,'#ffffff',.5),-40,-22,80,3);L('#bfe4f2',3,2,-28,8,-40);
 circ(-14,-38,6,usSkin[1+k%3]);circ(14,-38,6,usSkin[3-k%3]);B(k%2?'#ffd23f':'#2a2020',-20,-45,12,4);circ(44,-22,2.5,'#fff6c0');for(const w of[-28,28]){circ(w,-8,8,'#22222a');circ(w,-8,3.5,'#cfcfd4')}ctx.restore()};

/* ---- 1: the road into town in the morning: the famous diamond-shaped welcome sign with its star on top, people taking photos, a little white wedding chapel ---- */
const welcome=(x,g)=>{B('#d8d8dc',x-44,g-96,8,96);B('#d8d8dc',x+36,g-96,8,96);
 P('#e0302a',x-104,g-128,x-62,g-172,x+62,g-172,x+104,g-128,x+62,g-86,x-62,g-86);P('#fbf6e8',x-96,g-128,x-58,g-165,x+58,g-165,x+96,g-128,x+58,g-92,x-58,g-92);
 for(let k=0;k<11;k++){const bx=x-60+k*12,on=S(t*3+k)>-.3?'#ffe27a':'#d8c080';circ(bx,g-168,2.2,on);circ(bx,g-89,2.2,on)}
 for(let k=0;k<7;k++){const cx=x-54+k*18;circ(cx,g-143,9.5,'#d0d0d8');circ(cx,g-143,8.5,'#fff');usWord('WELCOME'[k],cx,g-138,13,'#e0302a')}
 L('#e0302a',2.5,x-40,g-121,x-28,g-126,x-14,g-117,x,g-124,x+14,g-117,x+28,g-124,x+40,g-119);B('#2f6ab0',x-46,g-110,92,8);B('#e0302a',x-30,g-100,60,4);
 B('#d8d8dc',x+62,g-178,4,10);usStar(x+64,g-188,18,'#e0302a');usStar(x+64,g-188,10,'#ffd23f')};
const chapel=(c,g)=>{B('#fbf7f2',c-60,g-80,120,80);B('#e8e0d8',c-60,g-80,120,4);P('#f0a8c0',c-72,g-78,c+72,g-78,c,g-120);B('#fbf7f2',c-14,g-150,28,62);P('#f0a8c0',c-20,g-150,c+20,g-150,c,g-176);
 heart(c,g-132,7,'#e0456a');ctx.fillStyle='#8a5a3a';ctx.beginPath();ctx.moveTo(c-14,g);ctx.lineTo(c-14,g-34);ctx.arc(c,g-34,14,PI,0);ctx.lineTo(c+14,g);ctx.fill();
 for(const q of[-44,30]){B('#a8d8f0',q+c,g-62,14,22);B('#fff',q+c+6,g-62,2,22)}for(const q of[-52,40]){P('#c0603a',c+q-6,g-14,c+q+6,g-14,c+q+4,g,c+q-4,g);circ(c+q,g-20,7,'#ff8ab0')}};
function bgRoad(z){sky2('#58b4f0','#ffeccc');sun(LW*.8,96,26,'#fff3b0','rgba(255,240,170,.4)');clouds('rgba(255,255,255,.85)',.01);
 hills('#c8a8c8',.02,G-160,30,14);
 /* the city far off down the road, its towers small in the haze */
 towers(.04,44,G-118,50,170,['#f0e4cc','#e8d29a','#c8dcec','#f4d8c8','#d8ccb8']);
 hills('#dcb48a',.06,G-110,12,8);B('#ecd4a8',0,G-92,LW,92);
 /* desert scrub and spiky trees out on the flat */
 rep(.3,60,(x,i)=>{if(hash(i*3)<.3)return;ell(x+hash(i)*30,G-74+hash(i+1)*16,8+hash(i+2)*8,5,pick(i*5,['#9aa86a','#8a9a5a','#a8b07a']))});
 rep(.45,170,(x,i)=>{if(hash(i*7)<.4)return;const jx=x+hash(i)*80,b=G-44,s=.6+hash(i*3)*.4;L('#7a6a4a',5*s,jx,b,jx,b-40*s);L('#7a6a4a',4*s,jx,b-30*s,jx-14*s,b-46*s);L('#7a6a4a',4*s,jx,b-36*s,jx+12*s,b-52*s);for(const[a,c]of[[0,-40],[-14,-46],[12,-52]])circ(jx+a*s,b+c*s-4,7*s,'#6a8a4a')});
 /* wooden poles and wires along the road */
 rep(1,300,(x)=>{B('#8a6a4a',x,G-170,6,170);B('#8a6a4a',x-14,G-160,34,4);ctx.strokeStyle='rgba(50,40,40,.5)';ctx.lineWidth=1;ctx.beginPath();for(let k=0;k<2;k++){ctx.moveTo(x-12+k*30,G-160);ctx.quadraticCurveTo(x+138+k*30,G-128,x+288+k*30,G-160)}ctx.stroke()});
 pass(z,1,x=>{const g=G;welcome(x,g);
  usFolk(x-150,g,.95,'#ff8a5a','#3a5a8a',usSkin[1],'#2a2020',0,1,0);B('#2a2a34',x-156,g-74,10,7);
  usFolk(x+124,g,.9,'#3ab0ff','#2a2a40',usSkin[3],'#d8b060',1,1,0);usFolk(x+150,g,.95,'#ffd23f','#3a3a5a',usSkin[2],'#1a1010',2,1,0);
  /* the little wedding chapel: a bride and groom on the steps, confetti falling */
  const c=x+330;chapel(c,g);usFolk(c+86,g,.9,'#fff','#fff',usSkin[2],'#c08a40',1,1,0);ell(c+86,g-70,9,5,'rgba(255,255,255,.8)');usFolk(c+110,g,.95,'#2a2a3a','#2a2a3a',usSkin[3],'#1a1010',2,1,0);
  for(let k=0;k<12;k++)B(['#ff8ab0','#ffd23f','#7ad0ff','#fff'][k%4],c+60+hash(k)*80+S(t*2+k)*4,g-120+mod(t*28+k*17,110),3,3)},LW+760);
 {const cx=mod(LW*.3-scrollX+t*120,LW*2+700)-300;car(cx,G,'#2dd4bf',0)}
 if(egg(1)){const lx=usCross(110);ctx.fillStyle='#f6f6f8';rr(lx-96,G-30,192,22,8);ctx.fill();for(let k=0;k<6;k++)B('#3a4a5a',lx-80+k*26,G-28,18,8);for(const w of[-64,64]){circ(lx+w,G-8,8,'#22222a');circ(lx+w,G-8,3.5,'#cfcfd4')}
  for(let k=0;k<3;k++){L('rgba(80,80,90,.6)',1,lx-96,G-14,lx-112-k*10,G-6+k*2);B('#c8ccd4',lx-118-k*10,G-10+k*2,7,7)}}}
function grRoad(){B('#e4cc9e',0,G,LW,GH-G);B('#5a5a62',0,G+8,LW,34);B('#f4f0e4',0,G+8,LW,2);rep(1,60,(x)=>B('#ffd23f',x+10,G+24,30,3));rep(1,50,(x,i)=>circ(x+hash(i)*40,G+54+hash(i+1)*14,2,'rgba(140,110,70,.4)'))}

/* ---- 2: the great dam: a pale curved wall of concrete across a deep red gorge, little towers along its top, the river below; wild sheep on the rim ---- */
const sheep=(x,g,d,k)=>{const b=S(t*2+k)>.6?2:0;ctx.save();ctx.translate(x,g);ctx.scale(d,1);for(const q of[-12,-6,8,14])L('#7a5e44',3,q,-16,q+(q>0?1:-1),0);
 ell(0,-22,20,10,'#b0865a');ell(-15,-22,6,8,'#f2e8d8');L('#b0865a',7,14,-26,20,-36-b);ell(23,-38-b,7,5,'#b0865a');ctx.strokeStyle='#8a6a48';ctx.lineWidth=3.5;ctx.beginPath();ctx.arc(18,-40-b,6,PI*.9,PI*2.3);ctx.stroke();circ(25,-39-b,1.2,'#111');ctx.restore()};
function bgDam(z){sky2('#46acf0','#e8f6ff');sun(LW*.2,92,26,'#fff3b0','rgba(255,240,170,.4)');clouds('rgba(255,255,255,.88)',.01);
 hills('#b88a6a',.02,G-276,26,12);hills('#9a5a3e',.06,G-244,16,8);
 const top=G-224,bot=G-118;
 pass(z,.08,x=>{
  /* rock walls close in on each side of the wall */
  P('#3a9ac8',x-170,top-38,x+170,top-38,x+150,top,x-150,top);B('rgba(255,255,255,.35)',x-90,top-24,60,2);B('rgba(255,255,255,.35)',x+30,top-14,50,2);
  P('#8a4a34',x-320,top-46,x-170,top-40,x-150,top-6,x-92,bot,x-320,bot);P('#8a4a34',x+320,top-50,x+170,top-40,x+150,top-6,x+92,bot,x+320,bot);
  P('rgba(255,200,160,.16)',x-320,top-46,x-170,top-40,x-160,top+20,x-320,top);
  /* the lake just showing behind, the curved face of the wall, the road on top and its little towers */
  P('#e8e2d6',x-150,top,x+150,top,x+92,bot,x-92,bot);P('#d8d0c2',x,top,x+150,top,x+92,bot,x,bot);
  for(let k=1;k<6;k++){const y=top+k*(bot-top)/6,w=150-k*9.7;B('rgba(140,130,110,.22)',x-w,y,w*2,2)}
  B('#cfc8ba',x-158,top-6,316,7);for(const q of[-120,-60,60,120]){B('#f0eade',x+q-7,top-28,14,22);P('#d8d0c0',x+q-9,top-28,x+q+9,top-28,x+q,top-36);B('#9aa4b0',x+q-2,top-22,4,8)}
  B('#e0d8c8',x-96,bot-22,192,22);for(let k=0;k<8;k++)B('#8aa0b4',x-86+k*23,bot-16,12,8)},LW+640);
 /* the river below, and the near slope */
 B('#3aa8b8',0,bot,LW,20);rep(.1,70,(x,i)=>B('rgba(255,255,255,.4)',x+hash(i)*40+S(t+i)*3,bot+4+hash(i+1)*12,14,2));
 if(egg(3)){const kx=mod(-t*30,LW+80)-40;P('#ffb020',kx-14,bot+10,kx+14,bot+10,kx+10,bot+14,kx-10,bot+14);circ(kx,bot+6,3.5,usSkin[2]);L('#3a3a44',1.5,kx-10,bot+2,kx+10,bot+12)}
 hills('#c07850',.2,G-96,10,6);hills('#cf8a60',.4,G-46,8,5);
 rep(.4,70,(x,i)=>{if(hash(i*3)<.4)return;ell(x+hash(i)*30,G-30+hash(i+1)*20,7+hash(i+2)*6,4,pick(i*5,['#a8a070','#98905a','#b0a878']))});
 rep(1,110,(x,i)=>{if(hash(i*9)<.6)return;const bx=x+hash(i)*60,r=6+hash(i*5)*8;ell(bx,G-r*.6,r*1.3,r*.7,'#a8603e');ell(bx-r*.3,G-r*.9,r*.6,r*.3,'#c07a54')});
 /* sightseers and wild sheep on the rim, a coin telescope at the edge */
 rep(1,420,(x,i)=>{if(hash(i*3)<.4)return;const tx=x+80;L('#6a6a74',4,tx,G,tx,G-40);ctx.fillStyle='#3a6ab0';rr(tx-14,G-56,28,16,6);ctx.fill();B('#2a2a34',tx+12,G-52,6,8)});
 rep(1,230,(x,i)=>{if(hash(i*5)<.45)return;sheep(x+60,G,hash(i*7)<.5?1:-1,i)});
 for(let k=0;k<2;k++){const px=mod(LW*.6-scrollX-t*(14+k*5)+k*260,LW+320)-160;usFolk(px,G,.9,['#ff6b5e','#3ab0ff'][k],'#3a4a5a',usSkin[2+k],k?'#d8b060':'#2a2020',k,0,1);B('#7a8a4a',px+5,G-34,9,16)}
 if(egg(2)){const hx=usCross(60),hy=130+S(t)*6;ctx.fillStyle='#e0302a';rr(hx-24,hy-12,40,22,10);ctx.fill();B('#bfe4f2',hx-22,hy-8,14,10);B('#e0302a',hx+12,hy-4,34,5);B('#3a3a44',hx-16,hy+12,30,3);L('#3a3a44',2,hx-30+S(t*40)*30,hy-16,hx+26-S(t*40)*30,hy-16)}}
function grRim(){B('#c47e56',0,G,LW,GH-G);B('#d8946a',0,G,LW,5);rep(1,46,(x,i)=>ell(x+hash(i)*30,G+18+hash(i+1)*34,6+hash(i+2)*6,3,'rgba(120,60,30,.25)'))}

/* ---- 3: the sandstone canyon at midday: red and cream rock in layers, round red domes, a great stone arch, spiky trees, a tortoise plodding by ---- */
const jtree=(x,g,s,k)=>{L('#7a6a4a',6*s,x,g,x,g-50*s);const arms=[[-1,30,22],[1,38,26],[-1,46,16]];for(let q=0;q<(k%3)+1;q++){const[d,y,w]=arms[q];L('#7a6a4a',4.5*s,x,g-y*s,x+d*w*.6*s,g-(y+8)*s,x+d*w*s,g-(y+22)*s);ell(x+d*w*s,g-(y+28)*s,5*s,8*s,'#6a8a4a')}ell(x,g-58*s,6*s,9*s,'#6a8a4a')};
const tortoise=(x,g)=>{const w=S(t*4);for(const q of[-10,10])L('#8a7a5a',4,x+q,g-6,x+q+w*2,g);ell(x,g-10,18,12,'#7a6040');ell(x,g-12,14,8,'#9a7a50');usMany('#6a5030',[[x-6,g-14,3],[x+5,g-14,3],[x,g-8,3]]);ell(x-20,g-8,6,4,'#8a7a5a');circ(x-23,g-9,1,'#111')};
function bgCanyon(z){sky2('#3ca6ee','#fff1da');sun(LW*.75,86,26,'#fff3b0','rgba(255,240,170,.4)');clouds('rgba(255,255,255,.85)',.01);
 hills('#ead0b0',.02,G-232,40,18);hills('#d4704a',.05,G-186,34,16);hills('#e8a678',.08,G-142,20,10);
 /* round red domes of rock, not two alike */
 rep(.15,150,(x,i)=>{if(hash(i)<.3)return;const w=44+hash(i*3)*40,h=28+hash(i*5)*34,cx=x+75,c=pick(i*7,['#c8583a','#d86a44','#b84e34']);ell(cx,G-96,w,h,c);ell(cx-w*.2,G-96-h*.45,w*.5,h*.35,hexMix(c,'#ffffff',.15));B('rgba(90,30,20,.2)',cx-w*.7,G-102,w*1.4,2)});
 B('#ecc49a',0,G-96,LW,96);
 rep(.35,64,(x,i)=>{if(hash(i*3)<.35)return;ell(x+hash(i)*30,G-70+hash(i+1)*24,7+hash(i+2)*7,4.5,pick(i*5,['#9aa86a','#8a9a5a','#b0a070']))});
 const AR=at(z,1,LW+760);
 rep(1,190,(x,i)=>{const k=hash(i*7),bx=x+hash(i)*90;if(k<.4||near(AR,bx,260,260))return;if(k<.75)jtree(bx,G,.8+hash(i*3)*.5,i);else{ell(bx,G-10,10,11,'#5a9a5a');for(let q=0;q<4;q++)circ(bx-6+q*4,G-21,1.6,'#ff6a8a')}});
 /* the stone arch standing on the canyon floor; people stop under it */
 pass(z,1,x=>{const g=G;ctx.fillStyle='#c85a3a';ctx.beginPath();ctx.moveTo(x-150,g);ctx.lineTo(x-142,g-90);ctx.quadraticCurveTo(x-128,g-190,x,g-198);ctx.quadraticCurveTo(x+132,g-190,x+150,g-84);ctx.lineTo(x+158,g);ctx.closePath();
  ctx.moveTo(x+88,g);ctx.ellipse(x+4,g,84,118,0,0,PI,true);ctx.closePath();ctx.fill('evenodd');
  ctx.fillStyle='rgba(255,210,170,.25)';ctx.beginPath();ctx.moveTo(x-128,g-130);ctx.quadraticCurveTo(x-100,g-188,x,g-196);ctx.quadraticCurveTo(x-60,g-176,x-112,g-120);ctx.fill();
  for(let k=0;k<3;k++)B('rgba(90,30,20,.18)',x-146+k*2,g-56-k*34,60-k*14,2);
  usFolk(x-20,g,.9,'#3ab0ff','#3a3a5a',usSkin[2],'#2a2020',0,1,0);usFolk(x+20,g,.85,'#ffd23f','#3a5a3a',usSkin[1],'#1a1010',2,0,0);B('#e0603a',x+14,g-50,9,14);
  jtree(x-210,g,1.2,0);tortoise(x+210+mod(-t*4,60),g)},LW+760);
  if(Math.floor(t/9)%2){const rx=usCross(30),st=S(t*18);L('#5a4a3a',2,rx,G-14,rx-4+st*5,G);L('#5a4a3a',2,rx,G-14,rx+4-st*5,G);ell(rx,G-20,12,6,'#7a6a5a',-.2);P('#5a4a3a',rx+8,G-22,rx+28,G-30,rx+26,G-24);circ(rx-10,G-28,5,'#7a6a5a');P('#5a4a3a',rx-12,G-34,rx-8,G-40,rx-6,G-32);P('#3a3a3a',rx-15,G-28,rx-24,G-27,rx-15,G-25)}
 if(egg(4)){const bx=usCross(40),by=150+S(t*.8)*8;P('#ff6b5e',bx-17,by+8,bx+17,by+8,bx+8,by+26,bx-8,by+26);ell(bx,by,22,26,'#ff6b5e');ell(bx,by,14,26,'#ffd23f');ell(bx,by,6,26,'#2dd4bf');L('rgba(80,60,40,.7)',1,bx-18,by+20,bx-8,by+42);L('rgba(80,60,40,.7)',1,bx+18,by+20,bx+8,by+42);B('#8a6a48',bx-9,by+42,18,12)}}
function grCanyon(){B('#d89a6a',0,G,LW,GH-G);B('#e8ae7e',0,G,LW,5);rep(1,40,(x,i)=>ell(x+hash(i)*30,G+16+hash(i+1)*36,4+hash(i+2)*5,2.5,'rgba(140,70,40,.3)'))}

/* ---- 4: the grand boulevard at sunset: tall hotels of glass and gold, the big wheel turning far off, palm trees, and the fountains dancing in the lake ---- */
function bgBlvd(z){usSky([[0,'#4a6ad0'],[.55,'#e88aa0'],[1,'#ffd49a']]);glowAt(LW*.3,G-220,90,60,'255,200,140',.45);circ(LW*.3,G-220,24,'#fff0c8');
 /* the big wheel, far off, turning slowly */
 pass(z,.04,x=>{const cx=x,cy=G-300,r=96,a=t*.05;L('#e8e0f0',4,cx-50,G-120,cx,cy,cx+50,G-120);ctx.strokeStyle='#f4eef8';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,r,0,PI*2);ctx.stroke();
  ctx.lineWidth=1;ctx.beginPath();for(let k=0;k<14;k++){ctx.moveTo(cx,cy);ctx.lineTo(cx+Co(a+k*PI/7)*r,cy+S(a+k*PI/7)*r)}ctx.stroke();for(let k=0;k<14;k++)ell(cx+Co(a+k*PI/7)*r,cy+S(a+k*PI/7)*r,7,5,'#e8f4ff');circ(cx,cy,6,'#f4eef8')},LW+700);
 /* the hotels: each a different shape, colour and height */
 rep(.12,120,(x,i)=>{if(hash(i*3)<.12)return;const v=Math.floor(hash(i*5)*4),h=200+hash(i)*170,w=60+hash(i*7)*40,y=G-90-h,c=pick(i*11,['#f2e6d0','#e8c070','#a8c8e0','#c89a70','#f0d8d0']);
  if(v===0){B(c,x,y,w,h+90);for(let k=0;k<w/8;k++)B(hexMix(c,'#000000',.12),x+4+k*8,y+8,3,h+80)}
  else if(v===1){B(c,x+w*.3,y,w*.4,h+90);B(hexMix(c,'#000000',.1),x,y+40,w*.32,h+50);B(hexMix(c,'#000000',.1),x+w*.68,y+60,w*.32,h+30);for(let r=0;r<h/14;r++)B('rgba(255,240,210,.3)',x+w*.3+4,y+8+r*14,w*.4-8,3)}
  else if(v===2){ctx.fillStyle=usGrad(y,G-90,[[0,hexMix(c,'#ffffff',.3)],[1,c]]);ctx.fillRect(x,y,w,h+90);for(let r=0;r<h/18;r++)B('rgba(255,255,255,.25)',x,y+10+r*18,w,2);B(hexMix(c,'#000000',.15),x+w/2-1,y,2,h+90)}
  else{ctx.fillStyle=c;rr(x,y,w,h+90,w/2);ctx.fill();for(let r=0;r<h/16;r++)B('rgba(80,90,120,.15)',x+6,y+20+r*16,w-12,4)}
  if(hash(i*13)<.5)B(pick(i*17,['#ffd23f','#ff9ad0','#9af0ff']),x,y,w,3)});
 /* the lake and its fountains, behind a stone rail along the pavement */
 ctx.fillStyle=usGrad(G-96,G-30,[[0,'#3a6ab0'],[1,'#6a9ad0']]);ctx.fillRect(0,G-96,LW,66);B('#e8dccc',0,G-98,LW,4);rep(1,80,(x,i)=>B('rgba(255,220,200,.35)',x+hash(i)*50+S(t+i)*3,G-86+hash(i+1)*44,16,2));
 pass(z,1,x=>{for(let k=0;k<13;k++){const fx=x-216+k*36,h=30+120*Math.max(0,S(t*1.3-k*.45)),y=G-44;P('rgba(255,255,255,.75)',fx-4,y,fx+4,y,fx+1,y-h,fx-1,y-h);ell(fx,y-h,8,5,'rgba(255,255,255,.55)');ell(fx,y,10,3,'rgba(255,255,255,.6)')}},LW+520);
 B('#efe4d2',0,G-34,LW,6);rep(1,22,(x)=>{B('#e2d6c2',x+5,G-28,7,22);ell(x+8.5,G-18,4.5,3,'#e2d6c2')});B('#e8dcc8',0,G-6,LW,6);
 rep(1,190,(x,i)=>{if(hash(i*5)<.3)return;palm(x+60,G,150+hash(i)*50,i)});
 rep(1,380,(x)=>{const lx=x+170;B('#3a3a48',lx-2,G-130,5,130);B('#3a3a48',lx-14,G-128,29,3);for(const q of[-14,14]){circ(lx+q,G-122,5,'#fff2c0');glowAt(lx+q,G-122,14,14,'255,230,170',.3)}});
 for(let k=0;k<3;k++){const px=mod(-t*(16+k*5)-scrollX*.85+k*170,LW+140)-70;usFolk(px,G,.9,['#ff6b5e','#2dd4bf','#ffd23f'][k],'#3a3a5a',usSkin[k+1],'#2a2020',k,0,1)}
 if(egg(5)){const jx=usCross(40);usFolk(jx,G,.95,'#b05ad0','#2a2a40',usSkin[2],'#1a1010',1,1,0);for(let k=0;k<3;k++){const a=t*4+k*2.1;circ(jx+Co(a)*16,G-96+S(a)*10-Math.abs(Co(a))*10,4,['#ff5a5a','#ffd23f','#3ab0ff'][k])}}}
function grBlvd(){B('#d8c8c0',0,G,LW,GH-G);B('#efe0d6',0,G,LW,4);rep(1,48,(x,i)=>{B('rgba(160,130,120,.25)',x,G+4,2,GH-G);B('rgba(160,130,120,.18)',x,G+28+(i%2)*20,48,2)})}

/* ---- 5: the yard where old signs go to rest, in the late gold light: giant letters, arrows, stars and shells, their paint faded and their bulbs dark ---- */
const FADE=['#e06a5a','#4aa0c8','#e8b440','#7ab86a','#d07ab0','#f0e0c0','#e08a40'];
const bulbs=(pts,on)=>{for(let k=0;k<pts.length;k++){const[x,y]=pts[k];circ(x,y,2.4,on&&mod(k-Math.floor(t*8),4)===0?'#fff6b0':on?'#ffd86a':'#e8dcc0')}};
const arrow=(x,y,w,c,d,on)=>{ctx.save();ctx.translate(x,y);ctx.scale(d,1);P(c,-w/2,-10,w/2-24,-10,w/2-24,-24,w/2,0,w/2-24,24,w/2-24,10,-w/2,10);B('rgba(0,0,0,.12)',-w/2,4,w-24,6);const pts=[];for(let k=0;k<w/10-2;k++)pts.push([-w/2+6+k*10,-4]);bulbs(pts,on);ctx.restore()};
function bgYard(z){usSky([[0,'#6a9ae0'],[.6,'#f6c0a0'],[1,'#ffd9a0']]);sun(LW*.8,G-170,30,'#fff0c0','rgba(255,220,150,.45)');
 hills('#a888b0',.02,G-150,30,12);towers(.04,40,G-120,30,130,['#c8a8b8','#b8a0c0','#d8b8b0']);hills('#c8a090',.06,G-118,8,5);
 /* the chain-link fence at the back of the yard */
 B('#d8c09a',0,G-110,LW,110);ctx.strokeStyle='rgba(120,110,100,.35)';ctx.lineWidth=1;ctx.beginPath();for(let q=-mod(scrollX,14)-140;q<LW+140;q+=14){ctx.moveTo(q,G-170);ctx.lineTo(q+60,G-110);ctx.moveTo(q,G-110);ctx.lineTo(q+60,G-170)}ctx.stroke();rep(1,120,(x)=>B('#9a9088',x,G-176,4,66));B('#9a9088',0,G-176,LW,3);
 /* the old signs, every one different, leaving room round the big one */
 const MO=at(z,1,LW+700);
 rep(1,125,(x,i)=>{const k=hash(i*7),cx=x+62;if(k<.1||near(MO,cx,140,270))return;const c=hexMix(pick(i*3,FADE),'#b8a890',.35);
  if(k<.38){const ch=pick(i*11,['B','D','E','G','H','K','M','N','R','W']),a=(hash(i*13)-.5)*.14;ctx.save();ctx.translate(cx,G);ctx.rotate(a);B('#7a6a5a',-30,-8,60,8);usWord(ch,0,-8,104,c,hexMix(c,'#3a2a20',.5),7);ctx.restore()}
  else if(k<.58){B('#7a6a5a',cx-3,G-90,6,90);arrow(cx,G-100,100+hash(i*5)*30,c,hash(i*17)<.5?1:-1,false)}
  else if(k<.74){B('#7a6a5a',cx-3,G-80,6,80);usStar(cx,G-110,38,c);usStar(cx,G-110,24,hexMix(c,'#ffffff',.25));const pts=[];for(let q=0;q<10;q++){const an=-PI/2+q*PI/5,r=q%2?17:31;pts.push([cx+Co(an)*r,G-110+S(an)*r])}bulbs(pts,false)}
  else if(k<.88){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(cx,G-6);ctx.arc(cx,G-6,58,PI*1.08,PI*1.92);ctx.closePath();ctx.fill();for(let q=0;q<6;q++){const an=PI*1.12+q*PI*.15;L(hexMix(c,'#000000',.18),2.5,cx,G-6,cx+Co(an)*56,G-6+S(an)*56)}B('#7a6a5a',cx-14,G-8,28,8)}
  else{B('#7a6a5a',cx-30,G-12,60,12);circ(cx,G-58,40,hexMix(c,'#000000',.15));circ(cx,G-58,32,c);const pts=[];for(let q=0;q<14;q++)pts.push([cx+Co(q*PI/7)*36,G-58+S(q*PI/7)*36]);bulbs(pts,false)}});
 /* the big old motel sign, tall on its post, with an arrow of bulbs; on surprise days the bulbs come back on */
 pass(z,1,x=>{const g=G,on=egg(6);B('#6a5a52',x-5,g-210,10,210);ctx.fillStyle='#4aa0c8';rr(x-34,g-250,68,150,10);ctx.fill();ctx.strokeStyle='#f0e0c0';ctx.lineWidth=4;ctx.stroke();
  for(let k=0;k<5;k++)usWord('MOTEL'[k],x,g-222+k*26,24,on?'#ff6b8a':'#e8a0a8');arrow(x+20,g-80,120,'#e8b440',-1,on);
  if(on)glowAt(x,g-180,60,90,'255,120,160',.3);
  usFolk(x+110,g,.95,'#2dd4bf','#3a3a5a',usSkin[2],'#1a1010',0,1,0);usFolk(x+140,g,.85,'#ff8a5a','#3a4a5a',usSkin[3],'#d8b060',2,0,0);usFolk(x+170,g,.9,'#ffd23f','#2a2a40',usSkin[1],'#2a2020',3,0,0)},LW+700)}
function grYard(){B('#cdb08a',0,G,LW,GH-G);B('#dcc29e',0,G,LW,4);rep(1,24,(x,i)=>circ(x+hash(i)*20,G+10+hash(i+1)*44,1.5+hash(i+2)*2,'rgba(110,90,70,.35)'))}

/* ---- 6: the old downtown at night: a street roofed over by a great glowing canopy, old hotels edged with bulbs, a chrome diner with a giant milkshake beside it, someone zipping by on a wire ---- */
const DT=[['#ff4fa3','255,79,163'],['#3af0ff','58,240,255'],['#ffd23f','255,210,63'],['#7aff6a','122,255,106']];
function bgOld(z){usSky([[0,'#141a40'],[.6,'#2a2a6a'],[1,'#4a3a7a']]);stars(8);
 /* the canopy overhead: a long curved screen of lights, the colours drifting slowly */
 const cy=-TOP,ch=TOP+70;ctx.fillStyle=usGrad(cy,cy+ch,[[0,'#2a2a6a'],[.5,'#5a3a9a'],[1,'#3a6ab0']]);ctx.fillRect(0,cy,LW,ch);
 for(let k=0;k<3;k++)glowAt(mod(k*170+t*12-scrollX*.2,LW+200)-100,cy+ch*.6,90,ch*.5,['255,120,200','120,220,255','255,210,120'][k],.35,1);
 rep(1,12,(x)=>B('rgba(10,10,30,.35)',x,cy,1,ch));for(let y=cy+6;y<cy+ch;y+=10)B('rgba(10,10,30,.25)',0,y,LW,1);
 B('#1e1e34',0,cy+ch,LW,10);rep(1,180,(x)=>B('#1e1e34',x,cy+ch,8,40));rep(1,20,(x,i)=>circ(x+10,cy+ch+5,1.6,'rgba(255,240,200,.8)'));
 /* the zip wire, with a rider flying flat out every other turn */
 const wy=x=>cy+ch+60+x*.08;L('rgba(200,200,220,.5)',1.2,0,wy(0),LW,wy(LW));
 if(Math.floor(t/9)%2){const rx=usCross(40),ry=wy(rx);B('#8a8a94',rx-6,ry-2,12,5);L('#3a3a44',1.5,rx,ry+3,rx,ry+12);ell(rx+2,ry+16,16,5,'#ff6b5e');circ(rx-16,ry+14,5,usSkin[2]);L(usSkin[2],3,rx-18,ry+16,rx-28,ry+12);L('#2a2a40',3,rx+16,ry+16,rx+28,ry+14)}
 /* the old hotels and shops along the street, each with its own lights */
 rep(1,96,(x,i)=>{const h=150+hash(i*3)*110,c=pick(i*5,['#3a3460','#463a5a','#2e3a5a','#4a3a4a']),y=G-h;B(c,x,y,96,h);B(hexMix(c,'#000000',.25),x+94,y,2,h);
  for(let r=0;r<Math.floor((h-90)/30);r++)for(let k=0;k<3;k++)B(hash(i*7+r*3+k)<.5?'#ffd98a':'#2a2440',x+12+k*28,y+14+r*30,14,14);
  const[nc,ng]=pick(i*9,DT),v=Math.floor(hash(i*11)*3);
  if(v===0){const w=pick(i*13,['HOTEL','OPEN','CAFE','GIFTS','SHOES']);B('#1a1626',x+6,G-86,84,26);glowAt(x+48,G-73,44,16,ng,.3);usWord(w,x+48,G-66,18,nc)}
  else if(v===1){B('#1a1626',x+66,y+10,22,70);glowAt(x+77,y+45,18,40,ng,.3);ctx.strokeStyle=nc;ctx.lineWidth=2.5;ctx.strokeRect(x+68,y+12,18,66);usStar(x+77,y+45,7,nc)}
  else{usStar(x+48,G-80,13,nc);glowAt(x+48,G-80,22,22,ng,.3)}
  const pts=[];for(let k=0;k<9;k++)pts.push([x+6+k*10.5,G-54]);for(const[px,py]of pts)circ(px,py,2,mod(Math.floor(t*3)+px/10,2)<1?'#fff2b0':'#d8b860');B('#1a1626',x+8,G-48,80,48);B('#ffd98a',x+14,G-42,30,38)});
 pass(z,1,x=>{const g=G;
  /* the diner: shiny steel, a teal stripe, a giant milkshake on a pole beside it */
  ctx.fillStyle='#c8ccd8';rr(x-110,g-92,220,92,14);ctx.fill();B('#e8ecf4',x-110,g-84,220,4);B('#2dd4bf',x-110,g-28,220,8);B('#ff6b8a',x-110,g-18,220,3);
  B('#fff2c8',x-96,g-74,192,40);glowAt(x,g-56,110,30,'255,230,170',.35);for(let k=0;k<4;k++){B('#e0405a',x-90+k*48,g-50,30,16);usFolk(x-74+k*48,g-34,.55,['#3ab0ff','#ffd23f','#ff8ad0','#7aff6a'][k],'#3a3a5a',usSkin[k%5],'#2a2020',k,0,0)}
  B('#2a2a3a',x+60,g-34,24,34);B('#6a6a74',x-50,g-98,4,8);B('#6a6a74',x+46,g-98,4,8);B('#1a1626',x-70,g-124,140,28);glowAt(x,g-110,70,18,'255,79,163',.35);usWord('DINER',x,g-102,22,'#ff4fa3');
  const m=x+120;P('rgba(220,240,255,.85)',m-22,g-180,m+22,g-180,m+12,g-96,m-12,g-96);P('#ffa0c0',m-19,g-170,m+19,g-170,m+11,g-104,m-11,g-104);for(const q of[-12,0,12])circ(m+q,g-182,11,'#fff8f0');circ(m,g-198,9,'#fff8f0');circ(m+2,g-210,6,'#e0203a');L('#e0203a',4,m+8,g-188,m+20,g-232);
  B('#6a6a74',m-14,g-96,28,4);B('#5a5a64',m-3,g-92,6,92)});
 for(let k=0;k<3;k++){const px=mod(-t*(15+k*4)-scrollX*.85+k*160,LW+140)-70;usFolk(px,G,.9,['#ff8ad0','#3af0ff','#ffd23f'][k],'#2a2a40',usSkin[k+2],'#2a2020',k,0,1)}
 if(egg(1)){const bx=usCross(60);for(let k=0;k<3;k++)usFolk(bx-30+k*30,G,.9,['#e0302a','#fff','#2a5ad0'][k],'#2a2a30',usSkin[k+1],'#1a1010',k*2,1,0);L('#ffd23f',3,bx-24,G-70,bx-12,G-58);usNote(bx-6,G-120-Math.abs(S(t*3))*8,.8,'#ffd23f');usNote(bx+26,G-130,.7,'#3af0ff')}}
function grOld(){B('#2e2a3a',0,G,LW,GH-G);B('#4a4458',0,G,LW,4);rep(1,40,(x,i)=>B(pick(i,['rgba(255,79,163,.14)','rgba(58,240,255,.12)','rgba(255,210,63,.14)']),x+hash(i)*20,G+14+hash(i+1)*36,20,2))}

/* ---- 7: the top of the tall tower at night: the whole valley twinkling below, the hotels lit up, the big wheel glowing, mountains dark at the edge ---- */
function bgTower(z){usSky([[0,'#0c1236'],[.5,'#25307a'],[1,'#5a3a80']]);stars(30);const my=Math.max(70,-TOP+110);glowAt(LW*.78,my,60,60,'255,246,216',.3);circ(LW*.78,my,18,'#fff6d8');
 const HZ=G-232;hills('#1a1c44',.01,HZ,14,8);
 /* street lights in rows, closer together the further off they are */
 for(let r=0;r<9;r++){const y=HZ+10+r*r*1.6+r*6,sp=14+r*5;rep(.02+r*.012,sp,(x,i)=>{if(hash(i*7+r*31)<.3)return;B(hash(i+r)<.15?'#ffffff':'#ffc878',x+hash(i*3)*sp*.5,y,2+r*.2,1.5+r*.15)})}
 /* the boulevard of hotels, small and bright in the middle distance */
 rep(.06,40,(x,i)=>{if(hash(i*3)<.25)return;const h=26+hash(i)*70,w=16+hash(i*5)*16,y=HZ+70-h,c=pick(i*7,['#ffd98a','#f4f0ff','#ff9ad0','#9af0ff']);B('#2a2a5a',x,y,w,h);for(let r=0;r<h/7;r++)B(hexMix(c,'#2a2a5a',.35),x+2,y+3+r*7,w-4,2);B(c,x,y,w,2)});
 pass(z,.06,x=>{const cx=x,cy=HZ+18,r=26;ctx.strokeStyle='#ff9ad0';ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy,r,0,PI*2);ctx.stroke();for(let k=0;k<12;k++)circ(cx+Co(t*.1+k*PI/6)*r,cy+S(t*.1+k*PI/6)*r,2,'#9af0ff');L('#ff9ad0',1.5,cx-12,cy+40,cx,cy,cx+12,cy+40)},LW+500);
 /* nearer towers, dark with lit windows */
 rep(.14,62,(x,i)=>{if(hash(i*5)<.2)return;const h=hash(i)*70;B('#262a5a',x,G-96-h,52,h+50);for(let r=0;r<h/16;r++)for(let k=0;k<3;k++)if(hash(i*7+r*3+k)<.45)B('#ffe2a0',x+7+k*15,G-88-h+r*16,7,6)});
 if(egg(2))for(let k=0;k<3;k++){const a=mod(t*.5+k*.33,1),fx=LW*(.25+k*.25),fy=HZ-110-k*26,c=['255,90,140','255,220,90','90,220,255'][k];ctx.strokeStyle=`rgba(${c},${1-a})`;ctx.lineWidth=2;ctx.beginPath();for(let q=0;q<10;q++){const an=q*PI/5;ctx.moveTo(fx+Co(an)*a*14,fy+S(an)*a*14);ctx.lineTo(fx+Co(an)*a*38,fy+S(an)*a*38)}ctx.stroke()}
 /* the viewing deck: a glass wall with a steel rail, telescopes, people looking out */
 B('rgba(150,200,255,.12)',0,G-70,LW,70);B('#8a9ab0',0,G-72,LW,4);rep(1,72,(x)=>B('rgba(180,210,240,.35)',x,G-68,2,68));B('#3a4060',0,G-36,LW,4);
 rep(1,300,(x,i)=>{if(hash(i*3)<.35)return;const tx=x+150;L('#6a7088',4,tx,G,tx,G-44);ctx.fillStyle='#4a5a7a';rr(tx-16,G-60,32,16,6);ctx.fill();B('#2a2a34',tx-20,G-56,6,8)});
 pass(z,1,x=>{const g=G;usFolk(x-40,g,1,'#ff6b5e','#2a2a40',usSkin[2],'#1a1010',0,1,0);B('#e8ecf4',x-46,g-82,10,7);usFolk(x-10,g,.75,'#ffd23f','#2a2a40',usSkin[3],'#c08a40',2,1,0);usFolk(x+30,g,1,'#2dd4bf','#2a2a40',usSkin[1],'#2a2020',1,0,0)},LW+600)}
function grTower(){B('#1e1e34',0,G,LW,GH-G);B('#3a3a5a',0,G,LW,4);rep(1,64,(x,i)=>B('rgba(255,210,140,.12)',x,G+18+hash(i)*24,32,3))}

/* the treat the cat throws: a tall strawberry milkshake with whipped cream, a cherry and a striped straw */
function shake(p){const y=p.y+(p.rise?0:S(t*4+p.x*.05)*4),x=p.x;circ(x,y,24,'rgba(255,220,235,.45)');
 ctx.save();ctx.translate(x,y);ctx.rotate(S(t*2+p.x*.03)*.12);P('rgba(225,240,255,.9)',-12,-10,12,-10,8,18,-8,18);P('#ff9ac0',-10,-6,10,-6,7,15,-7,15);B('rgba(255,255,255,.5)',-7,-4,3,16);
 for(const q of[-7,0,7])circ(q,-12,6,'#fffaf4');circ(0,-19,5,'#fffaf4');circ(2,-25,3.5,'#e0203a');L('#e0203a',2.5,4,-14,10,-32);for(let k=0;k<3;k++)L('#fff',2.6,5.2+k*1.9,-17-k*5.6,6+k*1.9,-19.5-k*5.6);ell(0,19,9,2.5,'#d8e4f0');ctx.restore()}
/* what to dodge: the grackle, the glossy black bird with a long tail and a pale eye that rules the city's palm trees */
function grackle(w){ctx.lineCap='round';const wing=(c,lw,dy)=>{ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(-17,-15*w-2+dy);ctx.quadraticCurveTo(-7,-7*w-6,0,-2);ctx.quadraticCurveTo(7,-7*w-6,17,-15*w-2+dy);ctx.stroke()};wing('#16142a',8,0);wing('#3a2a6a',4,1);
 circ(-15,-15*w,2,'#5a4a9a');circ(15,-15*w,2,'#5a4a9a');P('#16142a',10,-3,30,-9,32,6,10,3);P('#3a2a6a',12,-1,28,-5,29,2);ell(1,0,12,6,'#1e1a36');circ(-10,-3,6.2,'#1e1a36');circ(-11.5,-4,1.8,'#f4e890');circ(-11.7,-4.1,.8,'#111');P('#2a2a30',-15,-5,-24,-2,-15,0);ctx.lineCap='butt'}

course({c:'lv',flag:'🇺🇸',treat:{n:'Milkshake',d:shake},bird:{d:grackle,say:'Clack-wheee!',tip:'grackles'},zones:[
 {id:'lv_road',bg:bgRoad,gr:grRoad,a:[1600,.22,0],br:3800,song:1},
 {id:'lv_dam',bg:bgDam,gr:grRim,a:[1100,.26,1],br:3600},
 {id:'lv_canyon',bg:bgCanyon,gr:grCanyon,a:[1500,.2,0],br:4200,song:1},
 {id:'lv_blvd',bg:bgBlvd,gr:grBlvd,a:[1300,.26,1],br:4000},
 {id:'lv_yard',bg:bgYard,gr:grYard,a:[1200,.22,0],br:3800},
 {id:'lv_old',bg:bgOld,gr:grOld,a:[900,.28,0],br:3400},
 {id:'lv_tower',bg:bgTower,gr:grTower,a:[500,.18,0],br:3000}]});
/* the end */
