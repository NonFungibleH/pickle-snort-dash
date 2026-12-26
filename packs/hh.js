/* a calm royal seaside town, in the style of the first courses: lots of sky, one landmark low down, little moving.
   The old wooden railway station, the long beach with its horses and tall hotel, seafood houses on stilts, the golden teak palace on stilts by the sea,
   the hill by the sea with its monkeys, and the night market. Surprises are small and rare. */
const G=GROUND,S=Math.sin,PI=Math.PI;
const B=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
const P=(c,...p)=>{ctx.fillStyle=c;ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.closePath();ctx.fill()};
const L=(c,w,...p)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.stroke();ctx.lineCap='butt'};
const sky2=(a,b)=>usSky([[0,a],[1,b]]);
/* the sea from y down to the ground, with a few slow glints */
const sea=(y,a,b)=>{ctx.fillStyle=usGrad(y,G,[[0,a],[1,b]]);ctx.fillRect(0,y,LW,G-y);rep(.3,110,(x,i)=>B('rgba(255,255,255,.45)',x+hash(i)*50+S(t+i)*3,y+8+hash(i+1)*(G-y-24),16+hash(i+2)*10,2))};
/* a palm tree */
const palm=(x,g,h,k)=>{const q=S(t*1.2+k)*3;L('#8a6a48',6,x,g,x+8,g-h*.5,x+4+q*.3,g-h);for(let a=0;a<6;a++){const d=a<3?-1:1,r=a%3;L(r?'#3f9a4a':'#2f8040',4,x+4+q*.3,g-h,x+4+d*(26-r*6)+q,g-h+6+r*8-(r?0:4),x+4+d*(36-r*8)+q,g-h+18+r*8)}circ(x+4+q*.3,g-h+4,4,'#7a5a30')};
/* the little curled horns at the ends of a temple-style roof */
const horn=(x,y,d)=>L('#f2c85a',3,x,y,x+d*4,y-8,x+d*9,y-11);
/* a tiered roof: wide at the eaves, narrow at the ridge */
const roof=(x,y,w,h,c,e)=>{P(c,x-w/2,y,x+w/2,y,x+w*.32,y-h*.55,x-w*.32,y-h*.55);P(hexMix(c,'#000',.12),x-w*.32,y-h*.55,x+w*.32,y-h*.55,x,y-h);L(e,2,x-w/2,y,x-w*.32,y-h*.55,x,y-h,x+w*.32,y-h*.55,x+w/2,y);horn(x,y-h,1);horn(x-w/2,y,-1);horn(x+w/2,y,1)};

/* ---- 1: the old wooden railway station: a red and cream pavilion with a tiered roof on the platform, palms behind ---- */
function bgStation(z){sky2('#7cc0ea','#fff0d0');sun(LW*.8,100,28,'#fff1b0','rgba(255,240,170,.4)');clouds('rgba(255,255,255,.9)',0);
 hills('#b7d2bf',.04,G-100,10,6);rep(.18,70,(x,i)=>{circ(x+20,G-86,18+hash(i)*8,'#8fbf8a')});rep(.3,150,(x,i)=>palm(x+40,G-50,90+hash(i)*30,i));
 /* the long station building behind the platform */
 rep(.42,96,(x,i)=>{B('#efe2c6',x,G-82,96,34);for(let k=0;k<4;k++)B('#b8473a',x+8+k*22,G-76,12,20);B('#b8473a',x,G-88,96,6)});
 const x=lm(z,.08,.62),g=G-44;B('#e3d6bd',x-78,g,156,8);
 for(let k=0;k<6;k++)B('#b83a2e',x-62+k*24,g-58,5,58);B('#f3e8d0',x-64,g-30,128,4);for(let k=0;k<12;k++)B('#f3e8d0',x-60+k*11,g-28,2,26);
 roof(x,g-58,168,40,'#c0412f','#f3e8d0');roof(x,g-90,104,44,'#b23a2b','#f3e8d0');
 L('#5a5a64',3,x+110,g+8,x+110,g-70);circ(x+110,g-74,6,'#fff6d0');
 if(egg(1)){const tx=usCross(110),ty=G-24;B('#2f5d9a',tx-110,ty-30,70,30);B('#f3e8d0',tx-104,ty-24,58,10);B('#2f5d9a',tx-36,ty-26,70,26);B('#f3e8d0',tx-30,ty-20,58,8);B('#b83a2e',tx+38,ty-32,72,32);B('#f3e8d0',tx+44,ty-26,26,10);B('#3a3a44',tx+96,ty-44,8,14);for(const k of[-100,-60,-26,6,46,90])circ(tx+k,ty,5,'#33333b');circ(tx+100,ty-52,6+S(t*8)*1.5,'rgba(255,255,255,.8)')}
 thFlock('rgba(70,80,100,.55)',130,5)}
function grStation(){B('#d9d0c0',0,G,LW,GH-G);B('#f2c94c',0,G+4,LW,4);B('#9a8f80',0,G+30,LW,30);rep(1,22,(x)=>B('#6a5a48',x,G+34,12,22));B('#5a5a64',0,G+38,LW,3);B('#5a5a64',0,G+50,LW,3)}

/* ---- 2: the long beach: deckchairs under umbrellas, horses walking at the water's edge, the tall white hotel far off, a kite surfer's kite ---- */
const horse=(x,g,s,k,c)=>{const q=S(t*5+k);ctx.save();ctx.translate(x,g);ctx.scale(s,s);
 for(const [lx,ph] of[[-12,0],[-6,PI],[10,PI],[16,0]])L(hexMix(c,'#000',.2),3.5,lx,-22,lx+S(t*5+k+ph)*4,0);
 ell(2,-28,20,9,c);P(c,-14,-30,-24,-48,-18,-52,-8,-34);ell(-24,-48,8,4.5,c,-.5);L(hexMix(c,'#000',.3),3,18,-30,26,-18+q*2);
 B('#e0505a',-4,-46,10,12);circ(1,-52,5,'#c98a5a');B('#2f3a6a',-4,-38,10,6);ctx.restore()};
function bgBeach(z){sky2('#62bdf0','#e6f7ff');sun(LW*.2,92,30,'#fff3b0','rgba(255,240,170,.4)');clouds('rgba(255,255,255,.9)',.02);
 const HZ=G-150;hills('#a9c3d6',.02,HZ+4,8,4);sea(HZ,'#1fa2c8','#6fdcd4');
 const hx=lm(z,.05,.82);B('#f4f2ec',hx-22,HZ-150,44,154);B('#dcd8ce',hx+10,HZ-150,12,154);for(let r=0;r<14;r++)for(let k=0;k<3;k++)B('#7aa6c6',hx-17+k*12,HZ-142+r*10,7,5);B('#e9e5da',hx-26,HZ-156,52,8);
 const kx=LW*.55+S(t*.5)*40,ky=150+S(t*.8)*12;L('rgba(60,60,70,.5)',1,kx-30,ky+8,kx+10,HZ+40);L('rgba(60,60,70,.5)',1,kx+30,ky+8,kx+10,HZ+40);ctx.fillStyle='#ff6b4a';ctx.beginPath();ctx.ellipse(kx,ky+14,34,16,0,PI,0);ctx.fill();
 if(egg(2)){const sx=usCross(20),j=Math.max(0,S(t*1.4))*36;L('#333',2,sx,HZ+30-j,kx,ky+14);B('#ffd23f',sx-8,HZ+38-j,16,3);circ(sx,HZ+22-j,4,'#c98a5a');B('#2f6ab0',sx-3,HZ+26-j,6,10)}else{B('#ffd23f',kx+2,HZ+38,16,3);circ(kx+10,HZ+22,4,'#c98a5a');B('#2f6ab0',kx+7,HZ+26,6,10)}
 B('#f0dcac',0,G-56,LW,56);P('rgba(255,255,255,.6)',0,G-56,LW,G-56,LW,G-52,0,G-52);
 rep(.6,120,(x,i)=>{const c=['#2f7ad0','#f4f2ec','#3aa6a0'][i%3];L('#8a7a62',2,x+30,G-14,x+30,G-46);P(c,x+6,G-44,x+54,G-44,x+30,G-58);B('#2f7ad0',x+12,G-14,22,4);L('#8a7a62',2,x+14,G-10,x+20,G-20)});
 for(let k=0;k<2;k++){const x=mod(-t*16-scrollX*.6+k*260,LW+200)-100;horse(x,G-40+k*6,.9,k*2,k?'#f1e4cc':'#8a5a3a')}}
function grBeach(){B('#f1dfb0',0,G,LW,GH-G);rep(1,60,(x,i)=>{ell(x+hash(i)*40,G+14+hash(i+1)*36,3,1.6,'#e0c890');if(hash(i+3)<.3)ell(x+hash(i+4)*50,G+30,4,3,'#fff6ea')})}

/* ---- 3: the seafood houses on stilts over the water at the end of the old fishing pier, painted boats bobbing ---- */
const boat=(x,y,c,k)=>{const b=S(t*1.6+k)*2;ctx.save();ctx.translate(x,y+b);ctx.rotate(S(t*1.2+k)*.03);P(c,-40,-6,40,-6,30,6,-34,6);P('#f3e8d0',-40,-6,40,-6,38,-9,-38,-9);P(c,30,-6,46,-20,40,-6);L('#e05a8a',3,44,-18,46,-24);B('#6a5038',-6,-14,20,8);ctx.restore()};
function bgPier(z){sky2('#6cc4ef','#e3f6ff');sun(LW*.85,96,28,'#fff1b0','rgba(255,240,170,.4)');clouds('rgba(255,255,255,.88)',0);
 const HZ=G-140;sea(HZ,'#1b98bd','#5fd0cf');
 rep(.22,150,(x,i)=>{const y=HZ+46,h=30+hash(i)*10;for(let k=0;k<6;k++)L('#6a5038',3,x+6+k*24,y,x+6+k*24,y+40);B('#d7b48a',x,y-h,140,h);B('#b98e62',x,y-6,140,6);for(let k=0;k<4;k++)B('#5a7f9a',x+12+k*32,y-h+8,14,12);P(i%2?'#c86a4a':'#8aa0b0',x-6,y-h,x+146,y-h,x+124,y-h-18,x+16,y-h-18)});
 const x=lm(z,.08,.6),y=G-70;B('#b98e62',x-180,y,360,7);for(let k=0;k<10;k++)L('#6a5038',4,x-170+k*38,y+7,x-170+k*38,G);
 B('#e8cfa0',x-60,y-48,120,48);B('#c69a6a',x-60,y-48,120,5);for(let k=0;k<3;k++)B('#5a7f9a',x-46+k*36,y-38,18,16);P('#b94a3a',x-70,y-48,x+70,y-48,x+46,y-74,x-46,y-74);
 boat(lm(z,.3,.3),G-22,'#2f7ad0',1);boat(lm(z,.4,.95),G-14,'#e0a020',2);
 if(egg(3)){const bx=usCross(46);boat(bx,G-40,'#3aa66a',3);circ(bx-8,G-58,4,'#c98a5a');B('#f2c94c',bx-12,G-62,8,2)}
 thFlock('rgba(80,90,110,.5)',150,4)}
function grPier(){B('#c9a47a',0,G,LW,GH-G);rep(1,40,(x)=>{B('#a8835a',x,G,2,GH-G)});B('#b08a60',0,G,LW,4)}

/* ---- 4: the golden teak palace on tall stilts by the sea, long covered walkways between its halls, frangipani in the garden ---- */
const hall=(x,g,w,h)=>{for(let k=0;k<=w;k+=18)B('#f4ecd8',x-w/2+k-2,g-30,4,30);B('#e9c25c',x-w/2,g-30-h,w,h);B('#c9a040',x-w/2,g-34,w,4);for(let k=10;k<w-10;k+=20)B('#f8f2e2',x-w/2+k,g-26-h,9,h-12);
 P('#c2523a',x-w/2-10,g-30-h,x+w/2+10,g-30-h,x+w/2-14,g-50-h,x-w/2+14,g-50-h);L('#f4ecd8',2,x-w/2-10,g-30-h,x+w/2+10,g-30-h)};
const frangi=(x,g,k)=>{L('#8a7258',4,x,g,x-6,g-26,x-14,g-40);L('#8a7258',4,x-6,g-26,x+10,g-42);for(const [a,b] of[[-14,-44],[10,-46],[-2,-50]]){circ(x+a,g+b,12,'#5f9a4a');for(let q=0;q<3;q++)circ(x+a-5+q*5,g+b-4+(q%2)*5,2.4,'#fff8e4')}};
function bgPalace(z){sky2('#78c2ec','#f4f6e0');sun(LW*.18,100,26,'#fff3b8','rgba(255,240,170,.4)');clouds('rgba(255,255,255,.88)',0);
 const HZ=G-130;sea(HZ,'#2aa6c8','#7ad8d0');hills('#8fc07a',.12,G-56,6,4);
 const x=lm(z,.08,.62),g=G-56;B('#f4ecd8',x-170,g-36,340,4);for(let k=0;k<=340;k+=20)B('#f4ecd8',x-170+k-1,g-36,3,36);P('#c2523a',x-176,g-36,x+176,g-36,x+166,g-46,x-166,g-46);
 hall(x-110,g,90,34);hall(x+110,g,90,34);hall(x,g,120,44);
 rep(.5,90,(x,i)=>{if(hash(i)<.45)frangi(x+40,G-34,i);else ell(x+40,G-40,18,10,'#4f8a3e')});
 thPetals(5,['#fff8e4','#ffe6a8']);
 if(egg(4)){const bx=usCross(10),by=200+S(t*3)*20,f=Math.abs(S(t*14));for(const s of[-1,1])ell(bx+s*6*f,by,7*f+1,5,'#ffb03a',s*.4);circ(bx,by,2,'#333')}}
function grPalace(){B('#e6d6aa',0,G,LW,GH-G);B('#6fae52',0,G,LW,6);rep(1,34,(x,i)=>ell(x+hash(i)*20,G+20+hash(i+1)*30,3,1.5,'#cdbb88'))}

/* ---- 5: the hill by the sea with its temple on top and a tall golden figure on the slope, monkeys sitting on the sea wall ---- */
const monkey=(x,g,k)=>{const b=Math.abs(S(t*2+k))*1.5;L('#7a6a52',3,x+8,g-6,x+16,g+8,x+12,g+16);ell(x,g-10-b,9,10,'#8a7a62');circ(x,g-24-b,7,'#8a7a62');ell(x,g-23-b,4.5,4,'#e6cfae');circ(x-2,g-25-b,1,'#222');circ(x+2,g-25-b,1,'#222')};
function bgMonkey(z){sky2('#72c0ec','#fff2d8');sun(LW*.2,96,28,'#fff1b0','rgba(255,240,170,.4)');clouds('rgba(255,255,255,.88)',0);
 const HZ=G-136;sea(HZ,'#1e9cc2','#66d6d0');
 const x=lm(z,.06,.66),T=G-214;P('#6f9a5a',x-200,G-40,x-110,T+70,x-40,T+10,x+30,T,x+100,T+40,x+180,G-40);P('#5d8a4c',x-60,G-40,x-10,T+60,x+40,T+30,x+120,T+80,x+180,G-40);
 for(let k=0;k<7;k++)ell(x-130+k*44,G-60-hash(k)*30,12,6,'#8a8f7a');
 B('#f4f0e6',x+18,T-26,16,26);P('#f4f0e6',x+14,T-26,x+38,T-26,x+26,T-56);B('#e8c45a',x+25,T-64,2,10);B('#f4f0e6',x-28,T-6,28,22);B('#c0412f',x-24,T+2,6,14);B('#c0412f',x-12,T+2,6,14);roof(x-14,T-6,44,24,'#c0412f','#f3e8d0');
 const fx=x-70,fy=T+64;P('#e8b440',fx-7,fy,fx+7,fy,fx+9,fy+40,fx-9,fy+40);circ(fx,fy-5,6,'#e8b440');P('#d9a030',fx-2,fy-12,fx+2,fy-12,fx,fy-18);B('#c49a6a',fx-12,fy+40,24,6);
 B('#c9bfa8',0,G-30,LW,8);B('#b3a990',0,G-22,LW,4);
 rep(.6,170,(x,i)=>{monkey(x+40,G-30,i);if(hash(i)<.5)monkey(x+110,G-30,i+3)});
 if(egg(5)){const mx=usCross(14),j=Math.abs(S(t*6))*14;monkey(mx,G-30-j,9)}
 thFlock('rgba(70,80,100,.5)',140,4)}
function grMonkey(){B('#ead6a6',0,G,LW,GH-G);rep(1,70,(x,i)=>{ell(x+hash(i)*30,G+24+hash(i+1)*24,9+hash(i)*6,5,'#b8ad94')})}

/* ---- 6: the night market at dusk: striped stall roofs, strings of warm lights, a few people strolling ---- */
function bgMarket(z){usSky([[0,'#3f3a78'],[.55,'#9a5a8a'],[1,'#ffb07a']]);for(let k=0;k<16;k++)circ(mod(k*71-scrollX*.01,LW),-TOP+hash(k)*(TOP+200),1.1,'rgba(255,255,255,.7)');sun(LW*.78,G-170,24,'#ffd8a0','rgba(255,200,150,.35)');
 rep(.08,80,(x,i)=>{const h=40+hash(i)*50;B('#5a4a72',x,G-110-h,70,h+60)});rep(.16,60,(x,i)=>{const h=20+hash(i)*30;B('#6e5684',x,G-90-h,56,h+50);for(let k=0;k<2;k++)if(hash(i+k)<.6)B('#ffd98a',x+12+k*20,G-80-h,8,8)});
 const x=lm(z,.08,.6);B('#7a3a3a',x-90,G-150,8,110);B('#7a3a3a',x+82,G-150,8,110);B('#c0412f',x-100,G-170,200,26);B('#f2c85a',x-100,G-148,200,3);usWord('NIGHT MARKET',x,G-150,18,'#fff4d8');
 for(let k=0;k<2;k++){ctx.strokeStyle='rgba(60,40,50,.6)';ctx.lineWidth=1;ctx.beginPath();for(let q=0;q<=LW;q+=12)ctx.lineTo(q,G-120+k*18+S((q+scrollX*.5)/60)*8);ctx.stroke();rep(.5,40,(q,i)=>{const a=.6+.4*S(t*2+i);circ(q,G-118+k*18+S((q+scrollX*.5)/60)*8,2.6,'rgba(255,220,140,'+a+')')})}
 rep(.5,110,(x,i)=>{const c=['#d9473c','#2f7ad0','#3aa66a'][i%3];B('#4a3a3a',x+6,G-60,4,60);B('#4a3a3a',x+96,G-60,4,60);for(let k=0;k<6;k++)B(k%2?'#fff4e4':c,x+k*17,G-70,17,12);B('#f4e2c0',x+8,G-40,90,10);glowAt(x+52,G-50,50,22,'255,210,130',.35);for(let k=0;k<4;k++)circ(x+20+k*22,G-44,5,['#ffb03a','#e05a3a','#f2e6c0','#7ac04a'][(i+k)%4])});
 for(let k=0;k<3;k++){const px=mod(-t*(18+k*4)-scrollX*.6+k*180,LW+120)-60;usFolk(px,G-6,.9,['#e0505a','#f2c94c','#5aa0d0'][k],'#3a3a5a',usSkin[k+1],'#2a2020',k,0,1)}
 if(egg(6))for(let k=0;k<3;k++){const a=mod(t*.11+k*.3,1),lx=LW*(.25+k*.25)+S(t+k)*8,ly=G-120-a*360;glowAt(lx,ly,14,14,'255,190,110',.6*(1-a));B('#ffcf7a',lx-4,ly-6,8,10)}}
function grMarket(){B('#4a3f52',0,G,LW,GH-G);B('#6a5a6e',0,G,LW,4);rep(1,50,(x,i)=>B('rgba(255,210,140,.18)',x+hash(i)*20,G+14+hash(i+1)*30,14,2))}

/* the treat: a fresh green coconut with a straw */
function coco(p){const y=p.y+(p.rise?0:S(t*4+p.x*.05)*4),x=p.x;circ(x,y,22,'rgba(255,240,170,.45)');circ(x,y+2,15,'#5fa83a');ell(x,y-9,10,4,'#f8f4e4');ell(x-6,y-1,3,6,'rgba(255,255,255,.3)',.3);L('#ff7fa8',3,x+2,y-10,x+8,y-24,x+12,y-25)}
/* what to dodge: the red-brown sea kite with its white head, the bird that hunts along this coast */
function seakite(w){ctx.lineCap='round';const wing=(c,lw,dy)=>{ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(-17,-15*w-2+dy);ctx.quadraticCurveTo(-7,-7*w-6,0,-2);ctx.quadraticCurveTo(7,-7*w-6,17,-15*w-2+dy);ctx.stroke()};wing('#4a2210',8,0);wing('#b8582a',4.5,1);
 P('#b8582a',10,-3,22,-6,23,4,10,3);ell(1,0,12,6.5,'#b8582a');ell(-2,1,7,4.5,'#fbf6ec');circ(-10,-3,6,'#fbf6ec');circ(-11,-4.2,1.3,'#222');P('#f2c94c',-15,-5,-21,-2,-15,-1);ctx.lineCap='butt'}

course({c:'hh',flag:'🇹🇭',treat:{n:'Coconut',d:coco},bird:{d:seakite,say:'Kee-ow!',tip:'sea kites'},zones:[
 {id:'hh_station',bg:bgStation,gr:grStation,a:[1500,.2,0],br:4600,song:1},
 {id:'hh_beach',bg:bgBeach,gr:grBeach,a:[1000,.28,1],br:4800},
 {id:'hh_pier',bg:bgPier,gr:grPier,a:[1000,.28,1],br:4600},
 {id:'hh_palace',bg:bgPalace,gr:grPalace,a:[1300,.22,1],br:5000,song:1},
 {id:'hh_monkey',bg:bgMonkey,gr:grMonkey,a:[1100,.26,1],br:4400},
 {id:'hh_market',bg:bgMarket,gr:grMarket,a:[600,.2,0],br:3000}]});
/* the end */
