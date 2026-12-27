/* a big, bright, friendly city in one day, from morning to night: busy to look at but calm to fly through, one big sight at a time.
   A leafy old-town lane of guesthouses and fruit carts, a little street restaurant, the river with the tall temple of dawn across it,
   the big park where monitor lizards stroll on the grass, the boxing stadium, the old Chinese quarter at dusk with its neon,
   the night market's sea of coloured tents, and the city lights from a rooftop bar at the very end.
   Anything standing on the ground scrolls with it (pass at par 1); far-off things drift past slower. */
const G=GROUND,S=Math.sin,Co=Math.cos,PI=Math.PI;
const B=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
const P=(c,...p)=>{ctx.fillStyle=c;ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.closePath();ctx.fill()};
const L=(c,w,...p)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();for(let i=0;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.stroke();ctx.lineCap='butt'};
const sky2=(a,b)=>usSky([[0,a],[1,b]]);
/* a pick from a list that looks random but is the same every frame, so rows of houses don't repeat in a pattern */
const pick=(i,a)=>a[Math.floor(hash(i)*a.length)];
/* far-off towers of all shapes: different widths, tops and windows */
const towers=(par,sp,base,lo,hi,cols)=>rep(par,sp,(x,i)=>{if(hash(i*3+2)<.15)return;const w=36+hash(i*5)*(sp-44),h=lo+hash(i)*(hi-lo),c=pick(i*7,cols),y=base-h;B(c,x,y,w,h+60);B(hexMix(c,'#fff',.22),x,y,w*.28,h+60);
 if(hash(i*11)<.5)for(let r=0;r<h/22;r++)B('rgba(255,255,255,.35)',x+4,y+8+r*22,w-8,3);else for(let r=0;r<h/18;r++)for(let q=0;q<3;q++)B('rgba(70,100,140,.22)',x+5+q*(w-10)/3,y+8+r*18,(w-10)/3-4,8);
 const tp=hash(i*13);if(tp<.3)B(c,x+w/2-2,y-26,4,26);else if(tp<.55)B(hexMix(c,'#000',.1),x+6,y-14,w-12,14);else if(tp<.7)P(hexMix(c,'#000',.08),x,y,x+w,y,x+w/2,y-22)});
/* a landmark that starts in view when its scene begins, scrolls past at its own depth and comes round again, so it never sticks to the screen */
const starts={};
const pass=(z,par,fn,gap)=>{const d=-lm(z,1,0);if(d<1080)starts[z]=scrollX-d;const st=z in starts?starts[z]:scrollX-d,sp=gap||LW+320,x=LW*.75-mod((scrollX-st)*par,sp);fn(x);fn(x+sp)};
/* a string of warm bulbs that sags between poles */
const lamps=(y,par,c)=>{ctx.strokeStyle='rgba(60,40,50,.55)';ctx.lineWidth=1;ctx.beginPath();for(let q=0;q<=LW;q+=12)ctx.lineTo(q,y+S((q+scrollX*par)/60)*8);ctx.stroke();rep(par,40,(q,i)=>circ(q,y+2+S((q+scrollX*par)/60)*8,2.6,`rgba(${c||'255,220,140'},${.6+.4*S(t*2+i)})`))};
const stars=n=>{for(let k=0;k<n;k++)circ(mod(k*71-scrollX*.01,LW),-TOP+hash(k)*(TOP+260),1.1,`rgba(255,255,255,${.45+.3*S(t*2+k)})`)};
const heart=(x,y,r,c)=>{circ(x-r*.5,y,r*.55,c);circ(x+r*.5,y,r*.55,c);P(c,x-r*1.02,y+r*.15,x+r*1.02,y+r*.15,x,y+r*1.15)};
const steam=(x,y,k)=>{for(let q=0;q<3;q++){const a=mod(t*.6+q/3+k,1);circ(x+S(t*2+q+k)*4,y-a*36,4+a*6,`rgba(255,255,255,${.5*(1-a)})`)}};
/* a tuk-tuk: three wheels, a bright canopy; d=1 faces left, -1 faces right */
const tuk=(x,g,c,d,k)=>{const b=Math.abs(S(t*9+k))*1.2;ctx.save();ctx.translate(x,g-b);ctx.scale(d,1);
 L('#3a3a44',2.5,-22,-52,-24,-30);L('#3a3a44',2.5,26,-52,26,-28);ctx.fillStyle=c;rr(-34,-62,68,11,5);ctx.fill();B('#ffd23f',-34,-52,68,3);
 B('#2a2a34',6,-44,20,14);circ(14,-46,5.5,usSkin[3]);B('#ff8ad0',9,-40,10,8);
 circ(-20,-42,6,usSkin[1]);L('#3ab0ff',6,-19,-36,-18,-27);
 P(c,-40,-22,-30,-31,30,-31,30,-12,-30,-12);B('#f3e8d0',-30,-24,60,3);circ(-38,-20,2.5,'#fff6c0');
 for(const w of[-28,22]){circ(w,-10,8,'#22222a');circ(w,-10,3.5,'#cfcfd4')}ctx.restore()};
/* a city taxi: two-tone, facing right */
const taxi=(x,g,c,c2)=>{ctx.save();ctx.translate(x,g);ctx.fillStyle=c2;rr(-24,-40,46,16,6);ctx.fill();ctx.fillStyle=c;rr(-40,-27,80,17,6);ctx.fill();
 B('#bfe4f2',-20,-37,18,10);B('#bfe4f2',2,-37,16,10);B('#fff',-8,-45,16,5);circ(38,-21,2.5,'#fff6c0');for(const w of[-24,24]){circ(w,-9,7,'#22222a');circ(w,-9,3,'#cfcfd4')}ctx.restore()};

/* ---- 1: the old-town lane: a temple with stacked orange roofs and a tall white chedi behind its white wall, golden spires over the trees,
   guesthouses and little shops with flowery balconies, a tangle of cables, a fruit cart and a noodle stall, tuk-tuks puttering by ---- */
/* one tier of a temple roof: a long sloping band with a green edge and gold horns curling up at both ends */
const tier=(x,y,w,c,e)=>{P(c,x-w/2,y,x+w/2,y,x+w/2-16,y-20,x-w/2+16,y-20);B(e,x-w/2,y-3,w,3);L('#e8b830',3,x-w/2+16,y-20,x-w/2+9,y-29,x-w/2+3,y-31);L('#e8b830',3,x+w/2-16,y-20,x+w/2-9,y-29,x+w/2-3,y-31)};
/* a temple hall: white walls, red doors with gold tops, three tiers of roof */
const hall=(x,g,w,h)=>{B('#f7f2e8',x-w/2,g-h,w,h);B('#e4d6bc',x-w/2,g-h,w,5);for(let k=0;k<5;k++){const wx=x-w/2+20+k*(w-40)/4;B('#8a2a20',wx-6,g-h+22,12,h-32);P('#e8b830',wx-9,g-h+22,wx+9,g-h+22,wx,g-h+11)}
 tier(x,g-h,w+40,'#d8452a','#2a8a5a');tier(x,g-h-16,w-4,'#ec6a2c','#2a8a5a');tier(x,g-h-32,w-48,'#d8452a','#e8b830');B('#e8b830',x-2,g-h-62,4,12)};
/* a bell-shaped chedi on its steps, with a tall ringed spire */
const chedi=(x,g,s,c,d)=>{ctx.save();ctx.translate(x,g);ctx.scale(s,s);B(d,-34,-8,68,8);B(c,-28,-16,56,8);B(d,-22,-22,44,6);ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(0,-22,22,30,0,PI,0);ctx.fill();
 B(d,-10,-56,20,5);B(c,-7,-62,14,6);P(c,-7,-62,7,-62,0,-122);for(let k=0;k<4;k++)B(d,-5+k,-74-k*10,10-k*2,2);ctx.restore()};
const GOLD='#f2c94c',GOLD2='#c8962a',WHITE='#f8f4ec',WHITE2='#d8ccb4';
function bgLane(z){sky2('#58baf2','#fff2d2');sun(LW*.8,96,26,'#fff3b0','rgba(255,240,170,.4)');clouds('rgba(255,255,255,.9)',.01);
 /* far off: the golden chedi on its hill */
 pass(z,.04,x=>{ell(x,G-150,130,52,'#8cbc7a');chedi(x,G-196,.8,GOLD,GOLD2)},LW+760);
 /* the old town behind: temple roofs, golden and white spires, low roofs, in no fixed order */
 rep(.1,62,(x,i)=>{const k=hash(i*11+3),y=G-150;
  if(k<.3){B('#f4ece0',x+8,y-18,52,30);tier(x+34,y-18,70,'#d0553a','#3a8a5a');tier(x+34,y-34,40,'#e06a3a','#e8b830')}
  else if(k<.5)chedi(x+30,y+12,.5,GOLD,GOLD2);else if(k<.68)chedi(x+30,y+12,.42,WHITE,WHITE2);
  else{const h=14+hash(i*5)*26;B(pick(i*7,['#efe2cc','#e2d4e8','#f2e4b8']),x+4,y-h,56,h+30);P('#c0644a',x,y-h,x+64,y-h,x+52,y-h-12,x+12,y-h-12)}});
 /* big old trees, not all alike */
 rep(.22,96,(x,i)=>{if(hash(i*5+1)<.25)return;const s=.7+hash(i*3)*.6,tx=x+48;L('#7a5a3e',8*s,tx,G-60,tx-2,G-60-130*s);for(let k=0;k<5;k++)circ(tx-40*s+k*20*s,G-70-130*s-hash(i+k)*24*s,(26+hash(i+k+3)*10)*s,pick(i*9+k,['#3f9a4a','#4fb25a','#5ab862','#378a40']))});
 /* the street: shops and guesthouses side by side, every one a little different; they stand on the pavement and scroll with it */
 rep(1,132,(x,i)=>{const k=hash(i*3+7);
  if(k<.14){L('#8a6a4a',6,x+66,G,x+62,G-74);for(let q=0;q<5;q++){circ(x+40+q*12,G-86-hash(i+q)*18,16,q%2?'#4fa85a':'#3f9a4a');circ(x+42+q*12,G-94-hash(i+q+4)*18,3,'#fff4f0')}for(const q of[20,108]){P('#c0603a',x+q-8,G-16,x+q+8,G-16,x+q+5,G,x+q-5,G);circ(x+q,G-22,8,'#3fae4a')}return}
  const c=pick(i*5+1,['#fff1d6','#ffd9c8','#d8f0e0','#fde8a8','#e0e4ff','#ffe4f0','#d4ecff']),fl=hash(i*7+2)<.45?3:2,h=fl*44+20,y=G-h,sh=pick(i*13,['#2f8a6a','#7a4e30','#2f6ab0','#b0503a']);
  B(c,x,y,130,h);B(hexMix(c,'#000',.18),x,y-6,130,8);B(hexMix(c,'#000',.08),x+128,y,2,h);
  for(let r=0;r<fl-1;r++){const yy=y+12+r*44;for(const q of[12,88]){B(sh,x+q,yy,30,28);B('#a8d8ec',x+q+4,yy+4,22,20)}
   if(hash(i*17+r)<.6){B('#5a3a24',x+6,yy+30,118,4);for(let q=0;q<5;q++)circ(x+16+q*24,yy+27,5,pick(i*19+r*5+q,['#ff5a8a','#3fae4a','#ffb03a','#ff8ad0']))}}
  const v=Math.floor(hash(i*23)*3),aw=pick(i*29,['#e0505a','#2f8ae0','#3aa66a','#ff9a2a','#b05ad0']);
  if(v===0){for(let q=0;q<6;q++)B(q%2?'#fff':aw,x+5+q*20,G-60,20,12);B('#3a2a20',x+10,G-48,110,48);B('#f4e2c0',x+16,G-28,44,4);for(const q of[22,48,84,104]){const sc=pick(i+q,['#ff4a4a','#3a7ad0']);B(sc,x+q-6,G-14,12,4);B(sc,x+q-5,G-10,2,10);B(sc,x+q+3,G-10,2,10)}}
  else if(v===1){B('#3a2a20',x+49,G-48,32,48);B(aw,x+31,G-62,68,12);B('#fff',x+45,G-58,40,3);for(const q of[22,108]){P('#c0603a',x+q-7,G-14,x+q+7,G-14,x+q+5,G,x+q-5,G);circ(x+q,G-20,7,'#3fae4a')}}
  else{B('#bfe8f6',x+10,G-52,110,52);for(let q=0;q<5;q++)B(pick(i*31+q,['#ffd23f','#ff5a5a','#3ab0ff','#4fd17a','#ff8ad0']),x+18+q*20,G-42,14,12);B('#f4f0e4',x+10,G-26,110,3);B(aw,x+6,G-60,118,8)}});
 /* poles with their tangle of cables */
 rep(1,264,(x)=>{B('#a8a8a2',x,G-206,6,206);B('#8a8a84',x-10,G-194,26,4);ctx.strokeStyle='rgba(40,40,48,.7)';ctx.lineWidth=1.3;ctx.beginPath();for(let k=0;k<6;k++){ctx.moveTo(x+3,G-200+k*4);ctx.quadraticCurveTo(x+135,G-168+k*6,x+267,G-200+k*4)}ctx.stroke()});
 pass(z,1,x=>{const g=G;
  /* the temple beside the lane: the hall with its stacked orange roofs and gold horns, a tall white chedi, a frangipani tree, a white wall with a gate */
  hall(x-30,g,210,116);chedi(x+150,g,1.35,GOLD,GOLD2);
  L('#8a6a4a',7,x-170,g-28,x-168,g-110);for(let q=0;q<5;q++){circ(x-196+q*14,g-118-hash(q)*16,17,q%2?'#4fa85a':'#3f9a4a');circ(x-194+q*14,g-126-hash(q+4)*16,3.5,'#fff6f0')}
  B('#fbf7ee',x-210,g-28,430,28);B('#d8452a',x-212,g-33,434,5);for(let q=0;q<8;q++)B('#e8dcc4',x-200+q*54,g-28,3,28);
  B('#fbf7ee',x-62,g-86,72,86);ctx.fillStyle='#6a2a1a';ctx.beginPath();ctx.moveTo(x-46,g);ctx.lineTo(x-46,g-50);ctx.arc(x-26,g-50,20,PI,0);ctx.lineTo(x-6,g);ctx.fill();tier(x-26,g-86,96,'#d8452a','#2a8a5a');tier(x-26,g-102,56,'#ec6a2c','#e8b830');
  /* the fruit cart: a glass case of cut mango, watermelon, pineapple and pink guava under a striped parasol */
  const f=x+310;L('#8a8a90',2,f,g-62,f,g-136);P('#ff5a5a',f-52,g-132,f+52,g-132,f,g-160);P('#fff',f-32,g-132,f-12,g-132,f,g-160);P('#fff',f+12,g-132,f+32,g-132,f,g-160);
  ctx.fillStyle='rgba(215,240,255,.8)';ctx.fillRect(f-42,g-100,84,36);B('#f4f4f0',f-44,g-102,88,3);
  for(let k=0;k<5;k++){const fx=f-36+k*16;P('#ff4a5a',fx,g-68,fx+12,g-68,fx+6,g-82);B('#3aa64a',fx,g-69,12,3);ell(fx+6,g-90,6,4,'#ffc21a');B('#ffe05a',fx+2,g-98,8,4)}
  B('#3a7ad0',f-44,g-64,88,42);B('#fff',f-44,g-50,88,4);for(const w of[-28,28]){circ(f+w,g-10,10,'#2a2a30');circ(f+w,g-10,4,'#cfcfd4')}
  usFolk(f+66,g,.95,'#ffd23f','#3a3a5a',usSkin[2],'#1a1010',1,0,0);
  /* the noodle stall: a big steaming pot, red and blue stools, someone eating */
  const n=x-330;B('#c8ccd4',n-40,g-50,80,50);B('#e0505a',n-40,g-56,80,6);ell(n-14,g-60,16,5,'#8a8a94');B('#a8a8b0',n-30,g-60,32,8);steam(n-14,g-68,0);
  usFolk(n+60,g,.8,'#3ab0ff','#2a2a40',usSkin[3],'#c08a40',3,0,0);
  for(const[k,c]of[[-70,'#ff4a4a'],[60,'#3a7ad0'],[88,'#ff4a4a']]){B(c,n+k-8,g-16,16,4);B(c,n+k-7,g-12,2,12);B(c,n+k+5,g-12,2,12)}},LW+720);
 {const tx=mod(LW*.2-scrollX+t*110,LW*2+700)-300;tuk(tx,G+2,'#2f8ae0',-1,0)}
 for(let k=0;k<2;k++){const px=mod(LW*.5-scrollX-t*(16+k*5)+k*300,LW+400)-200;B(k?'#e05a3a':'#3a7a5a',px+5,G-34,9,17);usFolk(px,G,.9,['#fff','#ffb03a'][k],'#3a5a8a',usSkin[3-k],k?'#d8b060':'#3a2a20',k,0,1)}
 if(egg(1))taxi(usCross(50),G+2,'#ff6fa8','#ff6fa8')}
function grLane(){B('#b8b0a4',0,G,LW,GH-G);B('#e4dccc',0,G,LW,8);rep(1,70,(x,i)=>ell(x+hash(i)*40,G+30+hash(i+1)*18,18,4,'rgba(60,90,50,.12)'));rep(1,120,(x)=>B('#f4f0e4',x+30,G+36,46,4))}

/* ---- 2: a little street restaurant, open to the pavement: a big red heart on the sign, a cook at her wok, and out front a bowl of curry noodle soup, pad thai and mango with sticky rice ---- */
function bgFood(z){sky2('#4db4f4','#eaf8ff');sun(LW*.2,92,26,'#fff3b0','rgba(255,240,170,.4)');clouds('rgba(255,255,255,.9)',.01);
 towers(.06,74,G-120,110,300,['#9ec4e0','#b6d6ea','#c8d0e8','#a8d8d0','#e4dccc','#c4b8e0']);
 /* the sky train on its tall concrete track */
 rep(.3,220,x=>B('#c8c4bc',x,G-196,18,140));B('#d4d0c8',0,G-212,LW,16);B('#b8b4ac',0,G-196,LW,5);
 if(Math.floor(t/9)%2===0){const tx=usCross(180),ty=G-212;for(let k=0;k<3;k++){const cx=tx-170+k*114;ctx.fillStyle='#f4f6f8';rr(cx,ty-30,110,28,6);ctx.fill();B('#2f9a5a',cx,ty-12,110,5);for(let w=0;w<5;w++)B('#3a5a7a',cx+8+w*20,ty-26,14,10)}}
 /* the shophouses along the street, standing on the pavement and scrolling with it: each with its own height, windows and shop sign */
 rep(1,80,(x,i)=>{const h=96+Math.floor(hash(i*3)*3)*22,c=pick(i*5,['#ffcf5a','#7ed8c4','#ff9d8a','#a6c8ff','#f4f0e4','#c8a6f0','#ffd0e0']),y=G-h;B(c,x,y,80,h);B(hexMix(c,'#000',.15),x,y-4,80,5);B(hexMix(c,'#000',.1),x+78,y,2,h);
  const v=hash(i*7);for(let r=0;r<Math.floor((h-62)/38);r++){const yy=y+10+r*38;if(v<.4){B('#5a86a6',x+10,yy,24,22);B('#5a86a6',x+46,yy,24,22)}else if(v<.7){B(hexMix(c,'#000',.25),x+8,yy,64,24);for(let q=0;q<6;q++)B(hexMix(c,'#fff',.3),x+10+q*10,yy+2,6,20)}else{B('#5a86a6',x+20,yy,40,22);B('#5a3a24',x+14,yy+22,52,3);circ(x+24,yy+20,4,'#3fae4a');circ(x+56,yy+20,4,'#ff5a8a')}}
  const sc=pick(i*9,['#e0302a','#2f8ae0','#ffd23f','#3aa66a','#ffffff']);B(sc,x+4,G-62,72,14);B(sc==='#ffffff'?'#e0302a':'#fff',x+12,G-57,26+hash(i*15)*28,3);
  if(hash(i*17)<.5){B('#9a9aa4',x+6,G-46,68,46);for(let q=0;q<7;q++)B('#86868f',x+6,G-44+q*6,68,2)}else{B('#4a3a3a',x+6,G-46,68,46);B('#f4e2c0',x+10,G-22,28,3)}});
 pass(z,1,x=>{const g=G,w=250,h=118,l=x-w/2;
  B('#fff6e6',l,g-h,w,h);B('#ffe2a8',l+10,g-h+40,w-20,h-40);B('#e8d8c0',l+10,g-12,w-20,12);
  /* the sign: a big red heart and the words */
  B('#fff',l-6,g-h-36,w+12,38);B('#e0302a',l-6,g-h-2,w+12,4);heart(l+24,g-h-22,13,'#e0302a');usWord('THAI FOOD',x+14,g-h-8,23,'#e0302a');
  /* inside: dish pictures on the wall, a ceiling fan, steel tables and red and blue stools, people eating */
  for(let k=0;k<5;k++){B('#fff',l+22+k*40,g-h+46,32,24);B(['#ffb03a','#ff8a5a','#7ac04a','#ffd23f','#e05a3a'][k],l+25+k*40,g-h+49,26,18)}
  L('#6a6a70',2,x-20,g-h,x-20,g-h+30);const fa=Co(t*9)*20;ell(x-20,g-h+32,Math.abs(fa)+2,2.5,'#6a6a70');
  for(let k=0;k<2;k++){const tx=l+46+k*84;usFolk(tx-10,g-11,.72,['#3ab0ff','#ff8ad0'][k],'#3a3a5a',usSkin[k+2],'#2a2020',k,0,0);B('#c8ccd4',tx-24,g-40,48,4);L('#9a9aa4',2,tx-20,g-36,tx-20,g-12);L('#9a9aa4',2,tx+20,g-36,tx+20,g-12);ell(tx+6,g-42,7,2.5,'#fff');B(k?'#3a7ad0':'#ff4a4a',tx+16,g-26,14,4)}
  /* the cook at her wok, flames licking up */
  const wx=l+w-42,f=S(t*18)*3;B('#6a6a74',wx-22,g-34,44,34);ell(wx,g-38,18,6,'#2a2a30');P('#ff8a1e',wx-11,g-40,wx+11,g-40,wx+f,g-58);P('#ffd23f',wx-5,g-40,wx+5,g-40,wx+f*.5,g-50);steam(wx,g-58,.5);
  usFolk(wx+24,g,.95,'#fff','#3a3a5a',usSkin[2],'#1a1010',2,0,0);B('#e0302a',wx+19,g-30,10,3);
  /* out front, on a little table: curry noodle soup with crispy noodles on top, pad thai with prawns and lime, mango with sticky rice */
  const dx=l-96;ctx.save();ctx.translate(dx,g);ctx.scale(1.5,1.5);ctx.translate(-dx,-g);B('#e8e0d0',dx-52,g-36,104,5);L('#9a9aa4',2.5,dx-46,g-31,dx-46,g);L('#9a9aa4',2.5,dx+46,g-31,dx+46,g);
  P('#fff',dx-46,g-52,dx-16,g-52,dx-20,g-37,dx-42,g-37);ell(dx-31,g-52,15,4,'#f0a030');for(let k=0;k<4;k++)L('#f8d880',2,dx-40+k*5,g-54,dx-36+k*5,g-60,dx-32+k*5,g-55);
  ell(dx,g-40,16,4,'#fff');ell(dx,g-43,12,4.5,'#f2b660');for(let k=0;k<3;k++)L('#ff7a5a',3,dx-7+k*6,g-46,dx-5+k*6,g-49);P('#7ac040',dx+9,g-45,dx+16,g-45,dx+12,g-50);
  ell(dx+32,g-40,16,4,'#fff');ell(dx+26,g-44,7,4.5,'#fffaf0');for(let k=0;k<3;k++)ell(dx+34+k*4,g-44,3,6,'#ffc21a',.5);ctx.restore()});
if(egg(2)){const sx=usCross(40);circ(sx-14,G-7,7,'#22222a');circ(sx+16,G-7,7,'#22222a');B('#ff6b5e',sx-14,G-19,30,8);circ(sx,G-37,6,usSkin[1]);B('#2dd4bf',sx-4,G-31,9,12);B('#2dd4bf',sx+6,G-41,16,16)}}
function grStreet(){B('#6a6a72',0,G,LW,GH-G);B('#d8d0c4',0,G,LW,10);rep(1,40,(x,i)=>B(mod(i,2)?'#fff':'#ffcf2a',x,G+10,40,5));rep(1,90,(x)=>B('#f4f0e4',x+20,G+40,40,4))}

/* ---- 3: the river in the afternoon: across the water the tall temple of dawn, covered in bits of coloured china; long-tail boats and the river bus ---- */
const prang=(x,g,s)=>{ctx.save();ctx.translate(x,g);ctx.scale(s,s);
 B('#e8e0d2',-70,-24,140,24);B('#d0c6b4',-70,-24,140,3);B('#ece6da',-52,-48,104,24);B('#d0c6b4',-52,-48,104,3);B('#f0eae0',-38,-70,76,22);
 const D=[[],[],[],[]];for(let k=0;k<7;k++){const w=32-k*3.6,y=-70-k*22;ctx.fillStyle=k%2?'#f6f2ea':'#e8e0d0';rr(-w,y-22,w*2,24,7);ctx.fill();for(let q=-w+6,n=0;q<w-4;q+=8,n++)D[(n+k)%4].push([q,y-10,2.4])}
 ['#e0505a','#3ab0ff','#ffc21a','#3fbf6a'].forEach((c,i)=>usMany(c,D[i]));P('#f0eae0',-7,-224,7,-224,1,-262);ctx.restore()};
const longtail=(x,y,c,k)=>{const b=S(t*2+k)*2;ctx.save();ctx.translate(x,y+b);
 for(let q=0;q<4;q++)circ(-64-q*8,8+S(t*9+q)*2,3+q,'rgba(255,255,255,.55)');L('#3a3a44',2,-46,-6,-66,8);B('#5a5a64',-54,-14,12,9);
 P(c,-50,-6,40,-6,56,-18,46,2,-44,2);B('#f3e8d0',-46,-8,88,3);for(let q=0;q<4;q++)circ(48+q*2,-15+q*3,2.6,['#ff5a8a','#ffd23f','#3ab0ff','#4fd17a'][q]);
 circ(-38,-18,5,usSkin[1]);B('#e0505a',-42,-14,8,8);circ(-6,-16,5,usSkin[3]);B('#ffd23f',-10,-12,8,7);circ(10,-16,5,usSkin[2]);B('#3ab0ff',6,-12,8,7);ctx.restore()};
function bgRiver(z){sky2('#46aef0','#ffe8c4');sun(LW*.74,110,30,'#fff1b0','rgba(255,240,170,.45)');clouds('rgba(255,255,255,.88)',0);
 const HZ=G-150;rep(.1,52,(x,i)=>{const k=hash(i*7);if(k<.3){B(pick(i*3,['#efe2cc','#f2d8c8','#e2e8d0']),x+6,HZ-22,40,22);P('#c0644a',x+2,HZ-22,x+50,HZ-22,x+26,HZ-34)}else circ(x+26,HZ-6,14+hash(i)*14,pick(i*5,['#5aa05a','#4a9050','#62aa5e']))});
 pass(z,.12,x=>{prang(x-128,HZ+2,.3);prang(x+128,HZ+2,.3);prang(x-74,HZ+2,.44);prang(x+74,HZ+2,.44);prang(x,HZ+2,1)},LW+780);
 B('#e2d4b4',0,HZ-2,LW,8);
 ctx.fillStyle=usGrad(HZ+6,G,[[0,'#2f9ab0'],[1,'#7fd2c0']]);ctx.fillRect(0,HZ+6,LW,G-HZ-6);rep(.3,110,(x,i)=>B('rgba(255,255,255,.45)',x+hash(i)*50+S(t+i)*3,HZ+16+hash(i+1)*(G-HZ-40),16+hash(i+2)*10,2));
 if(Math.floor(t/9)%3===1){const bx=usCross(90),by=HZ+40;P('#f4f2ec',bx-90,by-10,bx+80,by-10,bx+92,by-22,bx+88,by+4,bx-86,by+4);B('#ff8a1e',bx-86,by-6,174,4);B('#e8e4da',bx-60,by-28,120,18);for(let w=0;w<6;w++)B('#3a5a7a',bx-54+w*19,by-24,12,9);L('#6a6a70',2,bx+60,by-28,bx+60,by-44);P('#ff8a1e',bx+60,by-44,bx+74,by-40,bx+60,by-36)}
 for(let k=0;k<2;k++){const bx=mod(LW*(.3+k*.6)-scrollX*(.45+k*.2)+t*(34+k*10),LW+320)-160;longtail(bx,HZ+64+k*34,['#2f7ad0','#e0456a'][k],k)}
 if(egg(3)){const bx=usCross(130),by=G-56;for(let k=0;k<2;k++){P('#8a5a3a',bx-30+k*130,by-14,bx+90+k*130,by-14,bx+84+k*130,by+4,bx-26+k*130,by+4);B('#6a4a30',bx-10+k*130,by-26,70,12)}P('#2f6ab0',bx-110,by-10,bx-46,by-10,bx-50,by+4,bx-106,by+4);B('#f4f2ec',bx-96,by-26,30,16);L('#3a3a44',1.5,bx-46,by-8,bx-30,by-8)}
 B('#a8835a',0,G-24,LW,24);B('#c89c6a',0,G-24,LW,4);rep(1,30,(x)=>B('rgba(70,50,30,.25)',x,G-20,2,20));rep(1,260,(x)=>{B('#5a4a3a',x+40,G-44,12,22);B('#7a6a5a',x+37,G-46,18,4)});
 thFlock('rgba(80,90,110,.5)',150,4)}
function grPier(){B('#c9a47a',0,G,LW,GH-G);rep(1,40,(x)=>B('#a8835a',x,G,2,GH-G));B('#b08a60',0,G,LW,4)}

/* ---- 4: the big park in the middle of the city: towers all round, a lake with swan pedal boats, and monitor lizards strolling on the grass ---- */
const swan=(x,y,k)=>{const b=S(t*1.6+k)*2;ctx.save();ctx.translate(x,y+b);ell(0,0,20,9,'#fff');P('#fff',-20,-4,-30,-14,-14,-6);L('#fff',6,12,-4,18,-20,12,-30);circ(10,-30,5,'#fff');P('#ff9a2a',6,-31,0,-28,6,-27);circ(11,-31,1.2,'#222');B('#e8eef4',-16,4,34,4);ctx.restore()};
const lizard=(x,g,k)=>{const w=S(t*5+k);ctx.save();ctx.translate(x,g);ctx.scale(1.5,1.5);ctx.strokeStyle='#4f5e3c';ctx.lineCap='round';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(16,-7);ctx.quadraticCurveTo(40,-6+w*4,62,-3-w*6);ctx.stroke();ctx.lineWidth=3.5;ctx.beginPath();ctx.moveTo(58,-3-w*5);ctx.lineTo(74,-w*9);ctx.stroke();ctx.lineCap='butt';
 L('#4f5e3c',4.5,-12,-6,-18+w*5,1);L('#4f5e3c',4.5,10,-6,15-w*5,1);ell(0,-9,22,8.5,'#5c6c46');ell(-24,-12,9,5.5,'#5c6c46');ell(-32,-12,7,4,'#5c6c46');
 usMany('#e8d870',[[-8,-12,2],[2,-10,2],[11,-12,1.8],[-15,-9,1.6],[6,-6,1.5],[-2,-15,1.4]]);circ(-33,-14,1.5,'#111');
 if(S(t*2.3+k*2)>.7)L('#ff5a8a',1.4,-38,-11,-47,-11,-50,-14);ctx.restore()};
function bgPark(z){sky2('#50b6f2','#effaff');sun(LW*.8,94,26,'#fff3b0','rgba(255,240,170,.4)');clouds('rgba(255,255,255,.9)',.01);
 towers(.05,66,G-130,130,330,['#a8c8e4','#c6d4ec','#9cd4d0','#e4dccc','#b4bce0','#d8c4e4']);
 rep(.18,90,(x,i)=>{if(hash(i*5+2)<.2)return;const s=.75+hash(i*3)*.5,tx=x+45;L('#6a4e36',7*s,tx,G-118,tx,G-118-34*s);for(let k=0;k<4;k++)ell(tx-38*s+k*25*s,G-124-34*s-hash(i+k)*16*s,30*s,18*s,pick(i*9+k,['#3f9a4a','#56b25a','#4aa652','#62b860']))});
 B('#3aa8c0',0,G-122,LW,74);B('#5ec4d4',0,G-122,LW,4);rep(.35,120,(x,i)=>B('rgba(255,255,255,.4)',x+hash(i)*40+S(t+i)*3,G-110+hash(i+1)*50,14,2));
 rep(.35,190,(x,i)=>swan(x+60,G-98+(i%2)*16,i));
 {const sx=mod(LW*.3-scrollX*.35-t*10,LW+200)-100,y=G-70;L('rgba(255,255,255,.6)',1.5,sx+10,y+1,sx+40,y-2);L('rgba(255,255,255,.6)',1.5,sx+10,y+4,sx+40,y+8);ell(sx+4,y,10,4,'#4f5e3c');ell(sx-8,y-1,6,3.5,'#5c6c46');circ(sx-9,y-3,1.2,'#111')}
 B('#7cc65a',0,G-48,LW,48);B('#94d870',0,G-48,LW,4);B('#e8dcc0',0,G-42,LW,10);
 for(let k=0;k<2;k++){const jx=mod(-t*40-scrollX*.8+k*240,LW+160)-80;usFolk(jx,G-32,.8,['#ff6b5e','#2dd4bf'][k],'#2a2a40',usSkin[k+1],'#2a2020',k,0,1)}
 for(let k=0;k<2;k++){const lx=mod(LW*(.45+k*.9)-scrollX-t*(7+k*3),LW*1.8+200)-100;lizard(lx,G-4-k*16,k)}
 if(egg(4)){const ax=usCross(80);for(let k=0;k<3;k++)usFolk(ax-36+k*36,G-30,.8,['#ff8ad0','#ffd23f','#3ab0ff'][k],'#2a2a40',usSkin[k+1],'#2a2020',k*2,1,0);usNote(ax-10,G-110-Math.abs(S(t*3))*8,.8,'#e0456a');usNote(ax+30,G-124,.7,'#2f7ad0')}}
function grPark(){B('#6ab84c',0,G,LW,GH-G);rep(1,30,(x,i)=>{if(hash(i)<.5)L('#8ad46a',2,x+hash(i+1)*20,G+14+hash(i+2)*30,x+hash(i+1)*20+3,G+6+hash(i+2)*30)})}

/* ---- 5: the boxing stadium on fight night: the crowd in tiers, a ring with red and blue corners, two fighters bouncing on their toes, the band at the ringside ---- */
const fighter=(x,g,c,d,ph,kick)=>{const b=Math.abs(S(t*5+ph))*4,sk=usSkin[d>0?2:1];ctx.save();ctx.translate(x,g-b);ctx.scale(d*1.3,1.3);
 L(sk,6,-4,-30,-10,0);if(kick)L(sk,6,4,-30,32,-52);else L(sk,6,4,-30,10,0);B(c,-10,-42,20,13);B('#fff',-10,-42,20,2);
 L(sk,12,0,-44,2,-62);L(sk,5,2,-58,12,-60);L(sk,5,0,-56,8,-68);circ(14,-62,6,c);circ(9,-70,6,c);circ(1,-74,8,sk);B('#fff',-7,-80,16,3);L('#fff',2,-7,-79,-13,-74);
 B(c,-5,-58,3,3);ctx.restore()};
function bgStadium(z){usSky([[0,'#1e1838'],[.6,'#3a2250'],[1,'#6a2c48']]);
 rep(.05,150,(x)=>{glowAt(x+75,-TOP+70,44,44,'255,240,200',.45);circ(x+75,-TOP+70,8,'#fff6d8')});
 rep(.1,120,(x,i)=>{P(pick(i*3,['#e0302a','#2a5ad0','#ffd23f']),x+20,-TOP+110,x+46,-TOP+110,x+46,-TOP+180,x+33,-TOP+168,x+20,-TOP+180);B('#ffd23f',x+20,-TOP+110,26,4)});
 for(let r=0;r<7&&G-126-r*46>-TOP+170;r++){const y=G-126-r*46,dim=r*.1;B(r%2?'#2c2440':'#362c4e',0,y,LW,46);rep(.22,17,(x,i)=>{const b=Math.abs(S(t*3+i*1.7+r))*2;if(hash(i*7+r*31)<.07)return;B(hexMix(pick(i*3+r*17,['#e0505a','#3a6ad0','#ffd23f','#f4f0e8','#2dd4bf']),'#2c2440',.25+dim),x+2,y+24-b,12,16);circ(x+8,y+18-b,6,pick(i*5+r*13,usSkin))})}
 B('#c0302a',0,G-80,LW,18);B('#ffd23f',0,G-64,LW,3);B('#241c30',0,G-61,LW,61);
 pass(z,1,x=>{const g=G-2,w=270,l=x-w/2,m=g-44;
  /* the band: a drum and a pipe, notes floating up */
  const bx=l-70;usFolk(bx-38,g,.8,'#e0302a','#2a2a30',usSkin[1],'#1a1010',1,0,0);B('#8a5a3a',bx-30,g-26,26,26);ell(bx-17,g-26,13,4,'#e8d8b0');usFolk(bx+20,g,.85,'#2a5ad0','#2a2a30',usSkin[2],'#1a1010',3,0,0);L('#8a6a48',3,bx+24,g-34,bx+38,g-28);
  usNote(bx-4,g-90-mod(t*20,40),.8,'rgba(255,230,160,.8)');
  B('#1e3a8a',l-10,m,w+20,44);B('#ffd23f',l-10,m,w+20,4);B('#e8ecf4',l,m-4,w,6);
  B('#e0302a',l-4,m-100,8,100);B('#2a5ad0',l+w-4,m-100,8,100);B('#fff',l+w/2-3,m-6,6,4);
  fighter(x-56,m-2,'#e0302a',1,0,egg(5));fighter(x+56,m-2,'#2a5ad0',-1,PI,false);usFolk(x,m-2,1.1,'#fff','#2a2a30',usSkin[3],'#1a1010',4,0,0);B('#1a1a20',x-4,m-30,8,3);
  for(let k=0;k<3;k++)L(['#e0302a','#fff','#2a5ad0'][k],3,l,m-28-k*24,l+w,m-28-k*24)})}
function grStadium(){B('#3a2030',0,G,LW,GH-G);B('#c0302a',0,G+6,LW,4);rep(1,80,(x)=>B('rgba(255,210,160,.08)',x,G+20,40,30))}

/* ---- 6: the old Chinese quarter at dusk: tall narrow shophouses, glowing signs hanging out over the road, red lanterns, the big red gate, steaming food stalls ---- */
const NEON=[['#ff4fa3','255,79,163'],['#3af0ff','58,240,255'],['#ffd23f','255,210,63'],['#7aff6a','122,255,106'],['#ff7a3a','255,122,58']];
function bgChina(z){usSky([[0,'#26357a'],[.6,'#7a56a0'],[1,'#ffa07a']]);stars(10);
 rep(.05,70,(x,i)=>{if(hash(i*3)<.2)return;const h=140+hash(i)*140,w=34+hash(i*5)*26;B(pick(i*7,['#3a3a7a','#44407e','#363a6e']),x,G-160-h,w,h+40);for(let r=0;r<h/20;r++)if(hash(i*9+r)<.4)B('#ffd98a',x+6+(r%2)*(w-18),G-152-h+r*20,6,5)});
 /* tall narrow shophouses on the street, each with its own colour, height and lit rooms; some carry a glowing sign */
 rep(1,58,(x,i)=>{const h=150+hash(i*3)*100,c=pick(i*5,['#d8b890','#c89a8a','#b8c0a0','#e0c8a0','#a8a0c0','#d0a8a0']),y=G-h;B(c,x,y,58,h);B(hexMix(c,'#000',.2),x,y,58,5);B(hexMix(c,'#000',.12),x+56,y,2,h);
  for(let r=0;r<Math.floor((h-70)/32);r++)for(let k=0;k<2;k++)B(hash(i*7+r*2+k)<.55?'#ffd98a':'#4a4060',x+10+k*24,y+16+r*32,12,16);
  B(hexMix(c,'#000',.35),x+4,G-50,50,50);B(pick(i*11,['#c0302a','#3a7a5a','#c08a2a']),x+2,G-56,54,6)});
 rep(1,58,(x,i)=>{if(hash(i*13)>.6)return;const[c,g]=pick(i*17,NEON),h=60+hash(i*19)*60,y=G-110-h-hash(i*23)*60,sx=x+40;glowAt(sx+14,y+h/2,30,h*.7,g,.3,1);B('#6a6a70',sx+2,y+8,22,3);ctx.fillStyle='rgba(40,20,40,.9)';rr(sx,y+12,28,h,4);ctx.fill();ctx.strokeStyle=c;ctx.lineWidth=3;ctx.stroke();
  for(let q=0;q<3;q++){const yy=y+20+q*(h-14)/3,v=Math.floor(hash(i*29+q)*3);if(v===0){B(c,sx+5,yy,18,3);B(c,sx+8,yy+3,3,10);B(c,sx+17,yy+3,3,10)}else if(v===1){ctx.strokeStyle=c;ctx.lineWidth=2.5;ctx.strokeRect(sx+6,yy+1,16,11)}else{B(c,sx+5,yy+1,18,3);B(c,sx+7,yy+6,14,3);B(c,sx+5,yy+11,18,3)}}});
 for(let k=0;k<2;k++){const cx=mod(LW*(.2+k*.7)-scrollX+t*(90+k*20),LW*2+500)-250;k?taxi(cx,G+2,'#7ad04a','#ffd23f'):taxi(cx,G+2,'#ff6fa8','#ff6fa8')}
 /* strings of red lanterns across the street */
 ctx.strokeStyle='rgba(60,30,30,.5)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,G-212);ctx.lineTo(LW,G-212);ctx.stroke();
 rep(1,52,(x,i)=>{const s=S(t*1.5+i)*2,y=G-196+hash(i*3)*8;L('rgba(60,30,30,.5)',1,x+24,G-212,x+24+s,y-8);ell(x+24+s,y+4,10,12,'#e0302a');B('#ffd23f',x+19+s,y-9,10,3);B('#ffd23f',x+19+s,y+14,10,3);glowAt(x+24+s,y+4,20,20,'255,90,60',.25)});
 pass(z,1,x=>{const g=G;
  /* the big red gate with its green tiled roof and golden panel */
  B('#c0302a',x-80,g-150,14,150);B('#c0302a',x+66,g-150,14,150);B('#ffd23f',x-84,g-18,22,18);B('#ffd23f',x+62,g-18,22,18);
  B('#c0302a',x-98,g-166,196,18);B('#ffd23f',x-98,g-150,196,3);B('#ffd23f',x-42,g-198,84,32);B('#c0302a',x-36,g-192,72,20);
  P('#2a9a6a',x-122,g-196,x+122,g-196,x+98,g-216,x-98,g-216);P('#2a9a6a',x-122,g-196,x-138,g-212,x-110,g-202);P('#2a9a6a',x+122,g-196,x+138,g-212,x+110,g-202);
  for(let k=-5;k<=5;k++)L('#1e7a52',1.5,x+k*20,g-197,x+k*17,g-215);B('#ffd23f',x-122,g-198,244,3);
  P('#2a9a6a',x-58,g-216,x+58,g-216,x+42,g-236,x-42,g-236);P('#2a9a6a',x-58,g-216,x-70,g-228,x-48,g-220);P('#2a9a6a',x+58,g-216,x+70,g-228,x+48,g-220);circ(x,g-240,5,'#ffd23f');
  /* food stalls at the kerb: a steaming pot, a grill of skewers */
  for(const d of[-1,1]){const s=x+d*210;B('#c8ccd4',s-34,g-42,68,42);B(d>0?'#e0302a':'#ffd23f',s-38,g-56,76,8);glowAt(s,g-60,40,24,'255,210,130',.35);
   if(d>0){ell(s,g-58,16,5,'#8a8a94');B('#a8a8b0',s-16,g-58,32,8);steam(s,g-66,.3)}else{B('#3a3a40',s-26,g-60,52,6);for(let k=0;k<6;k++)L('#c0603a',3,s-22+k*9,g-60,s-20+k*9,g-74);steam(s-6,g-70,.7)}
   usFolk(s+d*46,g,.9,['#3ab0ff','#fff'][(d+1)/2],'#3a3a5a',usSkin[(d+3)%5],'#1a1010',d+2,0,0)}});
 if(egg(6)){const cx=usCross(60);B('#c8ccd4',cx-30,G-44,60,34);B('#3a3a44',cx-30,G-48,60,4);for(let k=0;k<4;k++)ell(cx-20+k*13,G-32,5,7,'#c0602a');circ(cx-22,G-7,7,'#22222a');circ(cx+22,G-7,7,'#22222a');usFolk(cx+46,G,.9,'#ffd23f','#3a3a5a',usSkin[2],'#1a1010',3,0,1)}}
function grChina(){B('#3a3448',0,G,LW,GH-G);B('#8a8094',0,G,LW,6);rep(1,60,(x,i)=>{const[c]=NEON[mod(i,5)];B(c,x+hash(i)*20,G+16+hash(i+1)*30,18,2)})}

/* ---- 7: the night market: a sea of coloured tent roofs, row behind row, strings of lights, a little old camper van turned into a drinks bar ---- */
function bgTents(z){usSky([[0,'#1a2060'],[.6,'#4a3a8a'],[1,'#d0608a']]);stars(16);
 rep(.04,60,(x,i)=>{if(hash(i*3)<.15)return;const h=120+hash(i)*160;B(pick(i*7,['#2a2a5a','#30306a','#262650']),x,G-150-h,30+hash(i*5)*26,h+30);for(let r=0;r<h/20;r++)if(hash(i*9+r)<.5)B('#ffd98a',x+8+(r%2)*20,G-144-h+r*20,10,6)});
 for(let r=0;r<3;r++){const w=40+r*12,y=G-160+r*34,par=.14+r*.12;B('rgba(255,215,150,.28)',0,y-2,LW,34);rep(par,w,(x,i)=>{const c=pick(i*7+r*101,['#ff4f8a','#ffd23f','#3ad0ff','#5ae07a','#ff8a3a','#b07aff','#ffffff']),pk=w*(.32+hash(i*11+r)*.16);P(c,x,y,x+w,y,x+w*.5,y-pk);P('rgba(255,255,255,.25)',x+w*.5,y-pk,x+w,y,x+w*.62,y);B('rgba(255,235,180,.7)',x,y,w,2)})}
 lamps(G-112,1);
 /* the stalls along the walkway, standing on the ground and scrolling with it */
 rep(1,120,(x,i)=>{const c=pick(i*3,['#d9473c','#2f7ad0','#3aa66a','#ff9a2a','#b05ad0']);B('#4a3a3a',x+6,G-62,4,62);B('#4a3a3a',x+106,G-62,4,62);for(let k=0;k<6;k++)B(k%2?'#fff4e4':c,x+k*19,G-72,19,12);B('#f4e2c0',x+8,G-40,100,10);glowAt(x+58,G-50,54,22,'255,210,130',.35);for(let k=0;k<5;k++)circ(x+18+k*20,G-44,5,pick(i*13+k,['#ffb03a','#e05a3a','#f2e6c0','#7ac04a','#ff8ad0']));B('#4a3a3a',x+8,G-30,100,30)});
 pass(z,1,x=>{const g=G-8;
  /* the old camper van bar: two-tone, roof popped up, lights round the hatch, coloured drinks on the counter */
  ctx.fillStyle='#ff7a8a';rr(x-80,g-78,160,46,16);ctx.fill();ctx.fillStyle='#fff4e4';rr(x-80,g-50,160,30,10);ctx.fill();B('#f2e6c0',x-70,g-100,120,22);
  B('#3a2a3a',x-50,g-72,90,22);glowAt(x-5,g-62,50,16,'255,210,130',.5);for(let k=0;k<5;k++){B(['#ff5a8a','#ffd23f','#3af0d0','#b05aff','#ff8a3a'][k],x-44+k*18,g-62,9,12);B('#fff',x-42+k*18,g-66,5,3)}
  for(let k=0;k<9;k++)circ(x-52+k*11,g-76,2.2,`rgba(255,220,140,${.6+.4*S(t*3+k)})`);circ(x-50,g-3,11,'#2a2a30');circ(x+50,g-3,11,'#2a2a30');circ(x-50,g-3,4,'#cfcfd4');circ(x+50,g-3,4,'#cfcfd4');
  usFolk(x+108,G,.9,'#2dd4bf','#3a3a5a',usSkin[2],'#1a1010',4,0,0)});
 for(let k=0;k<3;k++){const px=mod(-t*(18+k*4)-scrollX*.8+k*180,LW+120)-60;usFolk(px,G,.9,['#e0505a','#f2c94c','#5aa0d0'][k],'#3a3a5a',usSkin[k+1],'#2a2020',k,0,1)}
 if(egg(4)){const bx=usCross(30);for(let k=0;k<5;k++){const a=-1+k*.5;L('rgba(255,255,255,.6)',1,bx,G-40,bx+a*16,G-92+Math.abs(a)*8);circ(bx+a*16,G-100+Math.abs(a)*8,9,['#ff4f8a','#ffd23f','#3ad0ff','#5ae07a','#b07aff'][k])}usFolk(bx,G,.9,'#fff','#3a3a5a',usSkin[1],'#1a1010',2,0,1)}}
function grTents(){B('#4a3f52',0,G,LW,GH-G);B('#6a5a6e',0,G,LW,4);rep(1,50,(x,i)=>B('rgba(255,210,140,.18)',x+hash(i)*20,G+14+hash(i+1)*30,14,2))}

/* ---- 8: the rooftop bar at the top of the tallest tower: the whole city lit up below, the river shining, bright drinks with paper umbrellas on the bar ---- */
const drink=(x,y,k)=>{const c=['#ff5a8a','#ffb020','#3af0d0','#b05aff','#ff7a3a'][k%5];
 if(k%2){ctx.fillStyle='rgba(220,240,255,.35)';ctx.fillRect(x-6,y-26,12,26);B(c,x-5,y-20,10,19);L('#fff',1.5,x+2,y-20,x+7,y-34);circ(x-4,y-22,3.5,'#ffd23f')}
 else{P('rgba(220,240,255,.45)',x-11,y-26,x+11,y-26,x,y-12);P(c,x-9,y-24,x+9,y-24,x,y-15);L('rgba(220,240,255,.75)',1.5,x,y-12,x,y-2);B('rgba(220,240,255,.75)',x-5,y-2,10,2);circ(x-8,y-25,3,'#ff7a3a')}
 P(['#ffd23f','#ff5a8a','#3ab0ff'][k%3],x+1,y-32,x+17,y-32,x+9,y-39);L('#8a6a48',1,x+9,y-37,x+4,y-22)};
function bgRoof(z){usSky([[0,'#0e1238'],[.5,'#2e2a78'],[1,'#c0608a']]);stars(30);const my=Math.max(70,-TOP+110);glowAt(LW*.24,my,60,60,'255,246,216',.3);circ(LW*.24,my,20,'#fff6d8');
 const HZ=G-236;
 rep(.03,40,(x,i)=>{const h=24+hash(i)*50;B('#26285a',x,HZ-h,38,h+10);if(hash(i+5)<.6)B('#ffd98a',x+14,HZ-h+8,6,4)});
 ctx.fillStyle='#1c2a5e';ctx.beginPath();ctx.moveTo(0,HZ+18);for(let q=0;q<=LW;q+=20)ctx.lineTo(q,HZ+14+S((q+scrollX*.05)/90)*8);ctx.lineTo(LW,HZ+40);ctx.lineTo(0,HZ+40);ctx.fill();rep(.05,30,(x,i)=>B('rgba(255,210,120,.7)',x+hash(i)*14,HZ+22+hash(i+1)*12,10,2));
 pass(z,.08,x=>{const h=170;B('#3a3e70',x-22,HZ-h,44,h+20);for(let k=0;k<9;k++){const y=HZ-h+20+k*32,o=(k%3)*10;B('#22244a',x-22+o,y,14,14)}B('#8ad8ff',x-22,HZ-h,44,3);L('#c8d0ff',2,x,HZ-h,x,HZ-h-30);circ(x,HZ-h-32,3,`rgba(255,80,80,${.5+.5*S(t*3)})`);
  for(let r=0;r<10;r++)B('rgba(255,230,160,.55)',x-14+(r%3)*12,HZ-h+12+r*15,5,3)},LW+900);
 rep(.08,52,(x,i)=>{const h=10+hash(i)*60;B('#30326a',x,HZ+90-h,46,h+60);B(pick(i*3,['#4a4e8a','#ff6fa8','#7ff0ff','#4a4e8a']),x,HZ+90-h,46,3);for(let r=0;r<h/16;r++)for(let k=0;k<3;k++)if(hash(i*13+r*3+k)<.45)B('#ffd98a',x+6+k*14,HZ+98-h+r*16,6,5)});
 rep(.15,70,(x,i)=>{const h=hash(i)*50;B('#3a3c78',x,G-90-h,62,h+40);B(pick(i*5,['#7ff0ff','#ffd23f','#ff6fa8']),x,G-90-h,62,3);for(let r=0;r<h/18;r++)for(let k=0;k<4;k++)if(hash(i*7+r*4+k)<.5)B('#ffe2a0',x+6+k*14,G-82-h+r*18,7,6)});
 if(egg(2))for(let k=0;k<3;k++){const a=mod(t*.5+k*.33,1),fx=LW*(.25+k*.25),fy=HZ-120-k*30,c=['255,90,140','255,220,90','90,220,255'][k];ctx.strokeStyle=`rgba(${c},${1-a})`;ctx.lineWidth=2;ctx.beginPath();for(let q=0;q<10;q++){const an=q*PI/5;ctx.moveTo(fx+Co(an)*a*14,fy+S(an)*a*14);ctx.lineTo(fx+Co(an)*a*38,fy+S(an)*a*38)}ctx.stroke()}
 /* the roof: a glass rail glowing along its edge, the round bar lit gold */
 B('rgba(150,220,255,.16)',0,G-62,LW,62);B('#7ff0ff',0,G-64,LW,3);rep(1,90,(x)=>B('rgba(200,240,255,.5)',x,G-62,2,62));
 pass(z,1,x=>{const g=G;
  const sh=Math.abs(S(t*7))*8;usFolk(x+40,g,1.55,'#1a1a24','#1a1a24',usSkin[2],'#1a1010',2,0,0);B('#fff',x+36,g-60,8,10);L(usSkin[2],5,x+48,g-56,x+56,g-72-sh);B('#d8dce4',x+52,g-88-sh,8,16);
  B('#2a2236',x-110,g-44,220,44);glowAt(x,g-18,120,30,'255,200,110',.35);B('#ffcf5a',x-112,g-48,224,5);B('#3a2e4a',x-110,g-10,220,10);
  ctx.save();ctx.translate(x,g-48);ctx.scale(1.4,1.4);for(let k=0;k<5;k++)drink(-62+k*22,0,k);ctx.restore();
  /* a high table with two drinks, two friends by the rail */
  const ht=x-200;B('#3a2e4a',ht-3,g-56,6,56);ell(ht,g-58,22,5,'#ffcf5a');drink(ht-8,g-60,1);drink(ht+10,g-60,4);
  usFolk(ht-38,g,.9,'#ff5a8a','#2a2a40',usSkin[3],'#d8b060',1,0,0);usFolk(ht+38,g,.9,'#3af0d0','#2a2a40',usSkin[1],'#1a1010',3,0,0)})}
function grRoof(){B('#1e1a2e',0,G,LW,GH-G);B('#3a3456',0,G,LW,4);rep(1,70,(x,i)=>B(i%2?'rgba(127,240,255,.12)':'rgba(255,207,90,.12)',x,G+18+hash(i)*24,30,3))}

/* the treat the cat throws: a durian, green and spiky, split open on one side to show the yellow inside */
function durian(p){const y=p.y+(p.rise?0:S(t*4+p.x*.05)*4),x=p.x;circ(x,y,24,'rgba(255,240,170,.45)');
 ctx.save();ctx.translate(x,y);ctx.rotate(S(t*2+p.x*.03)*.15);ctx.fillStyle='#6f7a1e';ctx.beginPath();for(let k=0;k<14;k++){const a=k*PI/7;ctx.moveTo(Co(a-.2)*13,S(a-.2)*14);ctx.lineTo(Co(a)*20,S(a)*21);ctx.lineTo(Co(a+.2)*13,S(a+.2)*14)}ctx.fill();
 ell(0,1,15,16,'#9aa834');ctx.fillStyle='#7a8626';ctx.beginPath();for(const[a,b]of[[-7,-8],[1,-10],[8,-5],[-9,2],[-2,0],[-6,10],[2,9]]){ctx.moveTo(a-2.5,b+2);ctx.lineTo(a,b-3);ctx.lineTo(a+2.5,b+2)}ctx.fill();
 P('#f4f0c0',6,-6,16,-2,15,10,5,8);ell(10,2,4,5,'#ffd23f');B('#6a4a2a',-1.5,-22,3,8);ctx.restore()}
/* what to dodge: the myna, the cheeky brown bird with a yellow eye patch seen on every street */
function myna(w){ctx.lineCap='round';const wing=(c,lw,dy)=>{ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.beginPath();ctx.moveTo(-17,-15*w-2+dy);ctx.quadraticCurveTo(-7,-7*w-6,0,-2);ctx.quadraticCurveTo(7,-7*w-6,17,-15*w-2+dy);ctx.stroke()};wing('#2e2420',8,0);wing('#6a4a36',4.5,1);
 circ(-15,-15*w,2.2,'#fff');circ(15,-15*w,2.2,'#fff');P('#2e2420',10,-3,22,-5,22,4,10,3);ell(1,0,12,6.5,'#6a4a36');circ(-10,-3,6.5,'#1e1a1a');ell(-11,-4,2.8,2.3,'#ffd23f');circ(-11.5,-4.2,1.1,'#111');P('#ffc020',-15,-5,-22,-2,-15,-1);ctx.lineCap='butt'}

course({c:'bk',flag:'🇹🇭',treat:{n:'Durian',d:durian},bird:{d:myna,say:'Chak-chak!',tip:'mynas'},zones:[
 {id:'bk_lane',bg:bgLane,gr:grLane,a:[1300,.24,0],br:4400,song:1},
 {id:'bk_food',bg:bgFood,gr:grStreet,a:[1200,.26,0],br:4400},
 {id:'bk_river',bg:bgRiver,gr:grPier,a:[1000,.28,1],br:4600},
 {id:'bk_park',bg:bgPark,gr:grPark,a:[1400,.22,0],br:4800,song:1},
 {id:'bk_stadium',bg:bgStadium,gr:grStadium,a:[800,.3,0],br:3600},
 {id:'bk_china',bg:bgChina,gr:grChina,a:[1000,.26,0],br:4000},
 {id:'bk_tents',bg:bgTents,gr:grTents,a:[700,.24,0],br:3400},
 {id:'bk_roof',bg:bgRoof,gr:grRoof,a:[500,.18,0],br:3000}]});
/* the end */
