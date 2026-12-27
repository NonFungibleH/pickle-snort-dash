/* a bright, friendly royal seaside town: lots of sky and colour, one landmark at a time, nothing wild.
   The old wooden railway station, the long beach with its horses and tall hotel, a corner shop open all night, a street massage shop,
   seafood houses on stilts, a gym with a chest press, the hill by the sea with its monkeys, and the night market.
   Landmarks scroll past at their own depth (pass) so nothing near the ground stands still while Pickle flies. */
const G=GROUND,S=Math.sin,PI=Math.PI;
const B=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
const P=(c,...p)=>{ctx.fillStyle=c;ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.closePath();ctx.fill()};
const L=(c,w,...p)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.stroke();ctx.lineCap='butt'};
const sky2=(a,b)=>usSky([[0,a],[1,b]]);
/* buildings standing on the ground scroll with it (par 1), so they stay put in the town; far-off things scroll slower.
   a landmark that starts in view when its scene begins, scrolls past at its own depth and comes round again, so it never sticks to the screen */
const starts={};
const pass=(z,par,fn,gap)=>{const d=-lm(z,1,0);if(d<1080)starts[z]=scrollX-d;const st=z in starts?starts[z]:scrollX-d,sp=gap||LW+320,x=LW*.75-mod((scrollX-st)*par,sp);fn(x);fn(x+sp)};
/* little triangle flags on a string, the kind strung up for every fair */
const bunt=(y,par)=>{ctx.strokeStyle='rgba(80,60,60,.5)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(LW,y);ctx.stroke();rep(par,22,(x,i)=>P(['#ff5a5a','#ffd23f','#3ab0ff','#4fd17a','#ff8ad0'][mod(i,5)],x,y,x+14,y,x+7,y+12))};
/* a speech bubble */
const bubble=(x,y,s)=>{ctx.fillStyle='#fff';rr(x-74,y-20,148,34,14);ctx.fill();P('#fff',x-16,y+12,x-2,y+12,x-22,y+26);usWord(s,x,y+5,19,'#e0456a')};
/* the sea from y down to the ground, with a few slow glints */
const sea=(y,a,b)=>{ctx.fillStyle=usGrad(y,G,[[0,a],[1,b]]);ctx.fillRect(0,y,LW,G-y);rep(.3,110,(x,i)=>B('rgba(255,255,255,.45)',x+hash(i)*50+S(t+i)*3,y+8+hash(i+1)*(G-y-24),16+hash(i+2)*10,2))};
/* a palm tree */
const palm=(x,g,h,k)=>{const q=S(t*1.2+k)*3;L('#8a6a48',6,x,g,x+8,g-h*.5,x+4+q*.3,g-h);for(let a=0;a<6;a++){const d=a<3?-1:1,r=a%3;L(r?'#3f9a4a':'#2f8040',4,x+4+q*.3,g-h,x+4+d*(26-r*6)+q,g-h+6+r*8-(r?0:4),x+4+d*(36-r*8)+q,g-h+18+r*8)}circ(x+4+q*.3,g-h+4,4,'#7a5a30')};
/* the little curled horns at the ends of a temple-style roof */
const horn=(x,y,d)=>L('#f2c85a',3,x,y,x+d*4,y-8,x+d*9,y-11);
/* a tiered roof: wide at the eaves, narrow at the ridge */
const roof=(x,y,w,h,c,e)=>{P(c,x-w/2,y,x+w/2,y,x+w*.32,y-h*.55,x-w*.32,y-h*.55);P(hexMix(c,'#000',.12),x-w*.32,y-h*.55,x+w*.32,y-h*.55,x,y-h);L(e,2,x-w/2,y,x-w*.32,y-h*.55,x,y-h,x+w*.32,y-h*.55,x+w/2,y);horn(x,y-h,1);horn(x-w/2,y,-1);horn(x+w/2,y,1)};

/* ---- 1: the old wooden railway station: the red and cream royal waiting room on the platform, the old steam engine on show, a pedal rickshaw, palms behind ---- */
function bgStation(z){sky2('#4fb2f2','#fff0c8');sun(LW*.8,100,28,'#fff1b0','rgba(255,240,170,.4)');clouds('rgba(255,255,255,.9)',0);
 hills('#b7d2bf',.04,G-100,10,6);rep(.18,70,(x,i)=>{circ(x+20,G-86,18+hash(i)*8,'#8fbf8a')});rep(.3,150,(x,i)=>palm(x+40,G-50,90+hash(i)*30,i));
 /* the long station building behind the platform */
 rep(.42,96,(x,i)=>{B('#efe2c6',x,G-82,96,34);for(let k=0;k<4;k++)B('#b8473a',x+8+k*22,G-76,12,20);B('#b8473a',x,G-88,96,6)});
 bunt(G-104,.42);
 if(egg(1)){const tx=usCross(110),ty=G-44;B('#2f5d9a',tx-110,ty-30,70,30);B('#f3e8d0',tx-104,ty-24,58,10);B('#2f5d9a',tx-36,ty-26,70,26);B('#f3e8d0',tx-30,ty-20,58,8);B('#b83a2e',tx+38,ty-32,72,32);B('#f3e8d0',tx+44,ty-26,26,10);B('#3a3a44',tx+96,ty-44,8,14);circ(tx+100,ty-52,6+S(t*8)*1.5,'rgba(255,255,255,.8)')}
 /* the platform: it scrolls with the ground, and everything on it stays where it stands */
 B('#e6d9c0',0,G-44,LW,44);B('#cbbd9f',0,G-44,LW,4);rep(1,48,(x)=>B('rgba(90,70,50,.1)',x,G-40,2,40));
 pass(z,1,x=>{const g=G-44;
  /* the royal waiting room: a red and cream pavilion with a tiered roof */
  for(let k=0;k<6;k++)B('#b83a2e',x-62+k*24,g-58,5,58);B('#f3e8d0',x-64,g-30,128,4);for(let k=0;k<12;k++)B('#f3e8d0',x-60+k*11,g-28,2,26);
  roof(x,g-58,168,40,'#c0412f','#f3e8d0');roof(x,g-90,104,44,'#b23a2b','#f3e8d0');
  /* an old lamp, a red and cream bench, pots of pink flowers */
  L('#5a5a64',3,x+110,g+8,x+110,g-70);L('#5a5a64',3,x+110,g-66,x+120,g-70);circ(x+120,g-74,6,'#fff6d0');
  B('#b83a2e',x-170,g-18,52,6);B('#f3e8d0',x-170,g-30,52,8);B('#5a4a3a',x-166,g-12,4,12);B('#5a4a3a',x-126,g-12,4,12);
  for(const k of[-210,-100,96,150]){P('#c0603a',x+k-9,g-14,x+k+9,g-14,x+k+6,g,x+k-6,g);for(let q=0;q<5;q++)circ(x+k-8+q*4,g-18-(q%2)*5,4.5,q%2?'#ff4fa3':'#ff7fc0')}
  /* the old black steam engine kept on show beside the platform, behind a little white fence */
  const e=x+280;B('#6a5a48',e-80,g-4,170,4);B('#1e2228',e-64,g-46,100,26);B('#1e2228',e+30,g-62,46,42);B('#c0392b',e-64,g-24,140,4);B('#1e2228',e-58,g-66,12,20);B('#c9a040',e-60,g-68,16,4);ell(e-20,g-48,8,5,'#c9a040');
  B('#f3e8d0',e+36,g-56,14,12);B('#f3e8d0',e+54,g-56,14,12);P('#1e2228',e-64,g-26,e-80,g-10,e-64,g-10);
  for(const[k,rr2]of[[-46,9],[-20,9],[14,13],[48,13]]){circ(e+k,g-4-rr2,rr2,'#c0392b');circ(e+k,g-4-rr2,rr2*.45,'#1e2228')}L('#9a9aa4',3,e-46,g-13,e+48,g-17);
  for(let k=0;k<12;k++)B('#fbf6ec',e-90+k*16,g-14,3,14);B('#fbf6ec',e-90,g-12,180,3)},LW*2+560);
 /* a pedal rickshaw rides slowly along the platform road */
 {const sx=mod(LW*.4-scrollX+t*34,LW*2+600)-300,g=G-6,pd=t*6;ctx.save();ctx.translate(sx,g);
  circ(-30,-10,10,'#2a2a30');circ(-30,-10,5,'#cfcfd4');circ(22,-10,10,'#2a2a30');circ(22,-10,5,'#cfcfd4');
  B('#c0392b',-42,-34,30,14);B('#ffd23f',-46,-50,38,4);L('#5a5a64',2,-44,-48,-44,-30);L('#5a5a64',2,-10,-48,-10,-30);P('#c0392b',-48,-52,-6,-52,-10,-60,-44,-60);
  circ(-28,-42,6,usSkin[3]);B('#ff8ad0',-34,-36,12,8);L('#5a5a64',3,-12,-22,22,-10);L('#5a5a64',3,8,-24,16,-38);
  circ(12,-50,6,usSkin[1]);L('#3ab0ff',8,12,-44,10,-30);L('#2a2a40',4,10,-28,6+S(pd)*5,-14+Math.cos(pd)*4);L('#2a2a40',4,10,-28,6-S(pd)*5,-14-Math.cos(pd)*4);ctx.restore()}
 thFlock('rgba(70,80,100,.55)',130,5)}
function grStation(){B('#d9d0c0',0,G,LW,GH-G);B('#f2c94c',0,G+4,LW,4);B('#9a8f80',0,G+30,LW,30);rep(1,22,(x)=>B('#6a5a48',x,G+34,12,22));B('#5a5a64',0,G+38,LW,3);B('#5a5a64',0,G+50,LW,3)}

/* ---- 2: the long beach: deckchairs under umbrellas, horses walking at the water's edge, the tall white hotel far off, a kite surfer's kite ---- */
const horse=(x,g,s,k,c)=>{const q=S(t*5+k);ctx.save();ctx.translate(x,g);ctx.scale(s,s);
 for(const [lx,ph] of[[-12,0],[-6,PI],[10,PI],[16,0]])L(hexMix(c,'#000',.2),3.5,lx,-22,lx+S(t*5+k+ph)*4,0);
 ell(2,-28,20,9,c);P(c,-14,-30,-24,-48,-18,-52,-8,-34);ell(-24,-48,8,4.5,c,-.5);L(hexMix(c,'#000',.3),3,18,-30,26,-18+q*2);
 B('#e0505a',-4,-46,10,12);circ(1,-52,5,'#c98a5a');B('#2f3a6a',-4,-38,10,6);ctx.restore()};
function bgBeach(z){sky2('#3eb2f4','#e6f7ff');sun(LW*.2,92,30,'#fff3b0','rgba(255,240,170,.4)');clouds('rgba(255,255,255,.9)',.02);
 const HZ=G-150;hills('#a9c3d6',.02,HZ+4,8,4);sea(HZ,'#1fa2c8','#6fdcd4');
 const hx=lm(z,.05,.82);B('#f4f2ec',hx-22,HZ-150,44,154);B('#dcd8ce',hx+10,HZ-150,12,154);for(let r=0;r<14;r++)for(let k=0;k<3;k++)B('#7aa6c6',hx-17+k*12,HZ-142+r*10,7,5);B('#e9e5da',hx-26,HZ-156,52,8);
 const kx=mod(LW*.7-scrollX*.2,LW+260)-130,ky=150+S(t*.8)*12;L('rgba(60,60,70,.5)',1,kx-30,ky+8,kx+10,HZ+40);L('rgba(60,60,70,.5)',1,kx+30,ky+8,kx+10,HZ+40);ctx.fillStyle='#ff6b4a';ctx.beginPath();ctx.ellipse(kx,ky+14,34,16,0,PI,0);ctx.fill();
 if(egg(2)){const sx=kx+10,j=Math.max(0,S(t*1.4))*36;L('#333',2,sx,HZ+30-j,kx,ky+14);B('#ffd23f',sx-8,HZ+38-j,16,3);circ(sx,HZ+22-j,4,'#c98a5a');B('#2f6ab0',sx-3,HZ+26-j,6,10)}else{B('#ffd23f',kx+2,HZ+38,16,3);circ(kx+10,HZ+22,4,'#c98a5a');B('#2f6ab0',kx+7,HZ+26,6,10)}
 B('#f0dcac',0,G-56,LW,56);P('rgba(255,255,255,.6)',0,G-56,LW,G-56,LW,G-52,0,G-52);
 rep(.6,120,(x,i)=>{const c=['#ff5a4a','#ffd23f','#2f8ae0','#ff8ad0'][mod(i,4)];L('#8a7a62',2,x+30,G-14,x+30,G-46);P(c,x+6,G-44,x+54,G-44,x+30,G-58);B('#2f7ad0',x+12,G-14,22,4);L('#8a7a62',2,x+14,G-10,x+20,G-20)});
 for(let k=0;k<2;k++){const x=mod(-t*16-scrollX*.6+k*260,LW+200)-100;horse(x,G-40+k*6,.9,k*2,k?'#f1e4cc':'#8a5a3a')}}
function grBeach(){B('#f1dfb0',0,G,LW,GH-G);rep(1,60,(x,i)=>{ell(x+hash(i)*40,G+14+hash(i+1)*36,3,1.6,'#e0c890');if(hash(i+3)<.3)ell(x+hash(i+4)*50,G+30,4,3,'#fff6ea')})}

/* ---- 3: the seafood houses on stilts over the water at the end of the old fishing pier, painted boats bobbing ---- */
const boat=(x,y,c,k)=>{const b=S(t*1.6+k)*2;ctx.save();ctx.translate(x,y+b);ctx.rotate(S(t*1.2+k)*.03);P(c,-40,-6,40,-6,30,6,-34,6);P('#f3e8d0',-40,-6,40,-6,38,-9,-38,-9);P(c,30,-6,46,-20,40,-6);L('#e05a8a',3,44,-18,46,-24);B('#6a5038',-6,-14,20,8);ctx.restore()};
function bgPier(z){sky2('#46b6f2','#e3f6ff');sun(LW*.85,96,28,'#fff1b0','rgba(255,240,170,.4)');clouds('rgba(255,255,255,.88)',0);
 const HZ=G-140;sea(HZ,'#1b98bd','#5fd0cf');
 rep(.22,150,(x,i)=>{const y=HZ+46,h=30+hash(i)*10;for(let k=0;k<6;k++)L('#6a5038',3,x+6+k*24,y,x+6+k*24,y+40);B('#d7b48a',x,y-h,140,h);B('#b98e62',x,y-6,140,6);for(let k=0;k<4;k++)B('#5a7f9a',x+12+k*32,y-h+8,14,12);P(i%2?'#c86a4a':'#8aa0b0',x-6,y-h,x+146,y-h,x+124,y-h-18,x+16,y-h-18)});
 pass(z,.55,x=>{const y=G-70;B('#b98e62',x-180,y,360,7);for(let k=0;k<10;k++)L('#6a5038',4,x-170+k*38,y+7,x-170+k*38,G);
 B('#e8cfa0',x-60,y-48,120,48);B('#c69a6a',x-60,y-48,120,5);for(let k=0;k<3;k++)B('#5a7f9a',x-46+k*36,y-38,18,16);P('#b94a3a',x-70,y-48,x+70,y-48,x+46,y-74,x-46,y-74)});
 rep(.4,340,(x,i)=>boat(x+60,G-22+(i%2)*8,['#2f7ad0','#ffb020','#e0456a','#3ab07a'][mod(i,4)],i));
 if(egg(5)){const bx=usCross(46);boat(bx,G-40,'#9a5ae0',3);circ(bx-8,G-58,4,'#c98a5a');B('#f2c94c',bx-12,G-62,8,2)}
 thFlock('rgba(80,90,110,.5)',150,4)}
function grPier(){B('#c9a47a',0,G,LW,GH-G);rep(1,40,(x)=>{B('#a8835a',x,G,2,GH-G)});B('#b08a60',0,G,LW,4)}

/* ---- the town streets: bright shophouses, poles with a tangle of cables, a striped kerb ---- */
function town(){sky2('#44b0f4','#eaf8ff');sun(LW*.82,90,26,'#fff3b0','rgba(255,240,170,.4)');clouds('rgba(255,255,255,.9)',.01);
 rep(.15,66,(x,i)=>{const h=60+hash(i)*70,c=['#ffcf5a','#7ed8c4','#ff9d8a','#a6c8ff','#f4f0e4','#c8a6f0'][mod(i,6)];B(c,x,G-70-h,64,h+70);B(hexMix(c,'#000',.15),x,G-74-h,64,5);for(let r=0;r<2;r++)for(let k=0;k<2;k++)B('#5a86a6',x+12+k*26,G-60-h+r*28,14,14)});
 rep(.3,60,(x,i)=>{if(hash(i)<.4){L('#7a6a52',4,x+20,G-30,x+22,G-90);circ(x+22,G-96,16,'#3aa04a');circ(x+10,G-88,12,'#4cb85a')}});
 rep(.5,230,(x)=>{B('#a8a8a2',x,G-210,7,180);B('#8a8a84',x-12,G-196,31,4);for(let k=0;k<4;k++){ctx.strokeStyle='rgba(40,40,48,.7)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x+3,G-200+k*5);ctx.quadraticCurveTo(x+118,G-170+k*7,x+233,G-200+k*5);ctx.stroke()}})}
function grStreet(){B('#6a6a72',0,G,LW,GH-G);B('#d8d0c4',0,G,LW,10);rep(1,40,(x,i)=>B(mod(i,2)?'#fff':'#ffcf2a',x,G+10,40,5));rep(1,90,(x)=>B('#f4f0e4',x+20,G+40,40,4))}

/* ---- 3: the corner shop that never shuts: white front, three bright stripes, a sleepy dog on the step ---- */
function bgShop(z){town();
 pass(z,1,x=>{const g=G-8,w=200,h=104;B('#f7f7f2',x-w/2,g-h,w,h);B('#ff8a1e',x-w/2,g-h,w,9);B('#22a05a',x-w/2,g-h+9,w,9);B('#ee3030',x-w/2,g-h+18,w,9);
  B('#bfe8f6',x-w/2+10,g-h+36,w-20,h-36);for(let r=0;r<3;r++)for(let k=0;k<9;k++)B(['#ffd23f','#ff5a5a','#3ab0ff','#4fd17a','#ff8ad0','#ffffff'][mod(k+r*2,6)],x-w/2+18+k*19,g-h+44+r*18,13,10);
  B('#f7f7f2',x-3,g-h+36,6,h-36);B('#f7f7f2',x-w/2+10,g-h+90,w-20,3);
  B('#a8a8a2',x+w/2+28,g-150,5,150);B('#f7f7f2',x+w/2+8,g-176,46,40);B('#ff8a1e',x+w/2+8,g-176,46,7);B('#22a05a',x+w/2+8,g-169,46,7);B('#ee3030',x+w/2+8,g-162,46,7);usWord('24',x+w/2+31,g-140,19,'#ee3030');
  ell(x-56,g+2,17,7,'#e0b47a');circ(x-72,g-1,7.5,'#e0b47a');P('#c08a50',-76+x,g-6,-80+x,g-14,-71+x,g-8);L('#e0b47a',3,x-40,g+1,x-32,g-2);
  if(egg(3)){const q=(t%9)/9;if(q<.6){const fx=x+20-q*160;usFolk(fx,g,.85,'#3ab0ff','#3a3a5a',usSkin[2],'#2a2020',2,0,1);B('#fff',fx+8,g-30,9,12)}}});
 rep(1.6,900,(x)=>{B('#3a8a4a',x,G-2,14,2)})}

/* ---- 4: a street massage shop: reclining chairs out front, feet up, and the lady at the door who has a word for everyone ---- */
function bgMassage(z){town();
 pass(z,1,x=>{const g=G-8,w=230,h=96;B('#b06a3c',x-w/2,g-h,w,h);B('#f6dcb0',x-w/2+10,g-h+16,w-20,h-16);B('#8a4e2c',x-w/2,g-h,w,8);
  for(let k=0;k<4;k++){const cx=x-w/2+30+k*50;B('#d9473c',cx-14,g-h+16,28,40);B('#ffcf5a',cx-14,g-h+16,28,6)}
  B('#2e8a5a',x-w/2-8,g-h-32,w+16,30);B('#ffd23f',x-w/2-8,g-h-6,w+16,3);usWord('THAI MASSAGE',x,g-h-9,19,'#fff6dc');
  for(let k=0;k<3;k++){const cx=x-80+k*58;B('#4a6ad0',cx-24,g-16,48,8);P('#4a6ad0',cx+16,g-16,cx+26,g-16,cx+30,g-40,cx+22,g-40);L('#3a3a44',3,cx-20,g-8,cx-20,g);L('#3a3a44',3,cx+20,g-8,cx+20,g);
   circ(cx+22,g-46,7,usSkin[(k+1)%5]);L(['#ff8ad0','#ffd23f','#3ab0ff'][k],7,cx+18,g-36,cx-6,g-20);L(usSkin[(k+1)%5],4,cx-6,g-20,cx-26,g-26);ell(cx-29,g-28,4,3,'#fff')}
  for(const k of[-1,1])ell(x+k*(w/2+16),g-8,10,10,'#c0603a'),circ(x+k*(w/2+16),g-26,9,'#ff8ad0'),circ(x+k*(w/2+16)+6,g-30,5,'#fff');
  const mx=x+w/2-24;usFolk(mx,g,1,'#ee5a7a','#3a2a4a',usSkin[2],'#1a1010',3,egg(4)?1:0,0);
  if(mx>40&&mx<LW*.6)bubble(mx+40,g-132,"You're sexy!")})}

/* ---- 6: a bright corner gym with big windows: someone on the chest press inside, a rack of dumbbells ---- */
function bgGym(z){town();
 pass(z,1,x=>{const g=G-8,w=250,h=118;B('#2c3240',x-w/2,g-h,w,h);B('#d4f4f2',x-w/2+10,g-h+32,w-20,h-32);B('#b8e6e2',x-w/2+10,g-30,w-20,30);
  B('#2dd4bf',x-w/2,g-h,w,28);usWord('GYM',x,g-h+22,24,'#fff','#1a8a7c',4);
  const cx=x-40,p=(S(t*2.4)+1)/2;B('#3a3a44',cx+34,g-96,8,96);B('#3a3a44',cx+42,g-96,20,6);for(let k=0;k<7;k++)B(k%2?'#5a5a66':'#2a2a34',cx+44,g-86+k*8,16,7);L('#9a9aa4',2,cx+52,g-96,cx+52,g-86+(1-p)*6);
  B('#ff6b5e',cx-8,g-34,30,8);B('#3a3a44',cx+4,g-26,6,26);B('#ff6b5e',cx+22,g-78,9,44);
  L('#3a3a44',4,cx+30,g-64,cx+8-p*16,g-60);L('#3a3a44',4,cx+30,g-48,cx+8-p*16,g-52);
  circ(cx+18,g-86,8,usSkin[3]);L('#ffd23f',9,cx+18,g-76,cx+14,g-40);L(usSkin[3],5,cx+16,g-70,cx+6-p*16,g-60);L('#2a2a40',6,cx+12,g-38,cx-8,g-34,cx-10,g-14);
  for(let k=0;k<4;k++){const dx=x+46+k*18;B('#3a3a44',dx-2,g-44,4,44);B('#5a5a66',dx-7,g-56+k*2,14,8)}B('#ff6b5e',x+40,g-44,80,5);
  if(egg(6)){const rx=usCross(20);usFolk(rx,G-4,.9,'#ff6b5e','#2a2a40',usSkin[1],'#2a2020',5,0,1)}})}

/* ---- 5: the hill by the sea with its temple on top and a tall golden figure on the slope, monkeys sitting on the sea wall ---- */
const monkey=(x,g,k)=>{const b=Math.abs(S(t*2+k))*1.5;L('#7a6a52',3,x+8,g-6,x+16,g+8,x+12,g+16);ell(x,g-10-b,9,10,'#8a7a62');circ(x,g-24-b,7,'#8a7a62');ell(x,g-23-b,4.5,4,'#e6cfae');circ(x-2,g-25-b,1,'#222');circ(x+2,g-25-b,1,'#222')};
function bgMonkey(z){sky2('#48b4f0','#fff2d8');sun(LW*.2,96,28,'#fff1b0','rgba(255,240,170,.4)');clouds('rgba(255,255,255,.88)',0);
 const HZ=G-136;sea(HZ,'#1e9cc2','#66d6d0');
 const x=lm(z,.06,.66),T=G-214;P('#6f9a5a',x-200,G-40,x-110,T+70,x-40,T+10,x+30,T,x+100,T+40,x+180,G-40);P('#5d8a4c',x-60,G-40,x-10,T+60,x+40,T+30,x+120,T+80,x+180,G-40);
 for(let k=0;k<7;k++)ell(x-130+k*44,G-60-hash(k)*30,12,6,'#8a8f7a');
 B('#f4f0e6',x+18,T-26,16,26);P('#f4f0e6',x+14,T-26,x+38,T-26,x+26,T-56);B('#e8c45a',x+25,T-64,2,10);B('#f4f0e6',x-28,T-6,28,22);B('#c0412f',x-24,T+2,6,14);B('#c0412f',x-12,T+2,6,14);roof(x-14,T-6,44,24,'#c0412f','#f3e8d0');
 const fx=x-70,fy=T+64;P('#e8b440',fx-7,fy,fx+7,fy,fx+9,fy+40,fx-9,fy+40);circ(fx,fy-5,6,'#e8b440');P('#d9a030',fx-2,fy-12,fx+2,fy-12,fx,fy-18);B('#c49a6a',fx-12,fy+40,24,6);
 B('#c9bfa8',0,G-30,LW,8);B('#b3a990',0,G-22,LW,4);
 rep(.6,170,(x,i)=>{monkey(x+40,G-30,i);if(hash(i)<.5)monkey(x+110,G-30,i+3)});
 if(egg(7)){const mx=usCross(14),j=Math.abs(S(t*6))*14;monkey(mx,G-30-j,9)}
 thFlock('rgba(70,80,100,.5)',140,4)}
function grMonkey(){B('#ead6a6',0,G,LW,GH-G);rep(1,70,(x,i)=>{ell(x+hash(i)*30,G+24+hash(i+1)*24,9+hash(i)*6,5,'#b8ad94')})}

/* ---- 6: the night market at dusk: striped stall roofs, strings of warm lights, a few people strolling ---- */
function bgMarket(z){usSky([[0,'#3f3a78'],[.55,'#9a5a8a'],[1,'#ffb07a']]);for(let k=0;k<16;k++)circ(mod(k*71-scrollX*.01,LW),-TOP+hash(k)*(TOP+200),1.1,'rgba(255,255,255,.7)');sun(LW*.78,G-170,24,'#ffd8a0','rgba(255,200,150,.35)');
 rep(.08,80,(x,i)=>{const h=40+hash(i)*50;B('#5a4a72',x,G-110-h,70,h+60)});rep(.16,60,(x,i)=>{const h=20+hash(i)*30;B('#6e5684',x,G-90-h,56,h+50);for(let k=0;k<2;k++)if(hash(i+k)<.6)B('#ffd98a',x+12+k*20,G-80-h,8,8)});
 pass(z,.5,x=>{B('#7a3a3a',x-90,G-150,8,110);B('#7a3a3a',x+82,G-150,8,110);B('#c0412f',x-100,G-170,200,26);B('#f2c85a',x-100,G-148,200,3);usWord('NIGHT MARKET',x,G-150,18,'#fff4d8')});
 for(let k=0;k<2;k++){ctx.strokeStyle='rgba(60,40,50,.6)';ctx.lineWidth=1;ctx.beginPath();for(let q=0;q<=LW;q+=12)ctx.lineTo(q,G-120+k*18+S((q+scrollX*.5)/60)*8);ctx.stroke();rep(.5,40,(q,i)=>{const a=.6+.4*S(t*2+i);circ(q,G-118+k*18+S((q+scrollX*.5)/60)*8,2.6,'rgba(255,220,140,'+a+')')})}
 rep(.5,110,(x,i)=>{const c=['#d9473c','#2f7ad0','#3aa66a'][i%3];B('#4a3a3a',x+6,G-60,4,60);B('#4a3a3a',x+96,G-60,4,60);for(let k=0;k<6;k++)B(k%2?'#fff4e4':c,x+k*17,G-70,17,12);B('#f4e2c0',x+8,G-40,90,10);glowAt(x+52,G-50,50,22,'255,210,130',.35);for(let k=0;k<4;k++)circ(x+20+k*22,G-44,5,['#ffb03a','#e05a3a','#f2e6c0','#7ac04a'][(i+k)%4])});
 for(let k=0;k<3;k++){const px=mod(-t*(18+k*4)-scrollX*.6+k*180,LW+120)-60;usFolk(px,G-6,.9,['#e0505a','#f2c94c','#5aa0d0'][k],'#3a3a5a',usSkin[k+1],'#2a2020',k,0,1)}
 if(egg(6))for(let k=0;k<3;k++){const a=mod(t*.11+k*.3,1),lx=mod(LW*(.25+k*.25)-scrollX*.2,LW+40)-20+S(t+k)*8,ly=G-120-a*360;glowAt(lx,ly,14,14,'255,190,110',.6*(1-a));B('#ffcf7a',lx-4,ly-6,8,10)}}
function grMarket(){B('#4a3f52',0,G,LW,GH-G);B('#6a5a6e',0,G,LW,4);rep(1,50,(x,i)=>B('rgba(255,210,140,.18)',x+hash(i)*20,G+14+hash(i+1)*30,14,2))}

/* the treats the cat throws: a slice of banana cake in its clear pack, or a mini chocolate bar */
function snack(p){const y=p.y+(p.rise?0:S(t*4+p.x*.05)*4),x=p.x;circ(x,y,22,'rgba(255,240,170,.45)');
 if(Math.round(p.ty||0)%2){ctx.save();ctx.translate(x,y);ctx.rotate(-.25);B('#5a3018',-16,-7,32,14);P('#5a3018',-16,-7,-21,-9,-21,9,-16,7);P('#5a3018',16,-7,21,-9,21,9,16,7);B('#e0402a',-16,-2,32,4);B('#f4e6c8',-8,-5,16,2);ctx.restore()}
 else{B('#fbe7a0',x-15,y-8,30,18);B('#c07a30',x-15,y-11,30,5);for(let k=0;k<3;k++)circ(x-8+k*8,y+2,1.6,'#3a2a1a');ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=2;rr(x-18,y-14,36,26,4);ctx.stroke();B('#ffd23f',x-6,y-16,12,4)}}
/* what to dodge: the red-brown sea kite with its white head, the bird that hunts along this coast */
function seakite(w){ctx.lineCap='round';const wing=(c,lw,dy)=>{ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(-17,-15*w-2+dy);ctx.quadraticCurveTo(-7,-7*w-6,0,-2);ctx.quadraticCurveTo(7,-7*w-6,17,-15*w-2+dy);ctx.stroke()};wing('#4a2210',8,0);wing('#b8582a',4.5,1);
 P('#b8582a',10,-3,22,-6,23,4,10,3);ell(1,0,12,6.5,'#b8582a');ell(-2,1,7,4.5,'#fbf6ec');circ(-10,-3,6,'#fbf6ec');circ(-11,-4.2,1.3,'#222');P('#f2c94c',-15,-5,-21,-2,-15,-1);ctx.lineCap='butt'}

course({c:'hh',flag:'🇹🇭',treat:{n:'Snack',d:snack},bird:{d:seakite,say:'Kee-ow!',tip:'sea kites'},zones:[
 {id:'hh_station',bg:bgStation,gr:grStation,a:[1500,.2,0],br:4600,song:1},
 {id:'hh_beach',bg:bgBeach,gr:grBeach,a:[1000,.28,1],br:4800},
 {id:'hh_shop',bg:bgShop,gr:grStreet,a:[1200,.24,0],br:4400},
 {id:'hh_massage',bg:bgMassage,gr:grStreet,a:[1200,.24,0],br:4400,song:1},
 {id:'hh_pier',bg:bgPier,gr:grPier,a:[1000,.28,1],br:4600},
 {id:'hh_gym',bg:bgGym,gr:grStreet,a:[1200,.24,0],br:4600},
 {id:'hh_monkey',bg:bgMonkey,gr:grMonkey,a:[1100,.26,1],br:4400},
 {id:'hh_market',bg:bgMarket,gr:grMarket,a:[600,.2,0],br:3000}]});
/* the end */
