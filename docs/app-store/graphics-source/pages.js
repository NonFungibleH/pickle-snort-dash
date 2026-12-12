/* The original store pages, redrawn live from the game. Everything is placed in a 1320 x 2868 design space. */
const CR='#fff8ea',GD='#22381a',YL='#ffe27a',PK='#ff6f8e';
let P,TAU=Math.PI*2;
SG.page=(W,H,fn,o={})=>SG.stage(W,H,782,()=>{const c=Math.min(W/1320,H/2868),k=W/(1320*c);P={W,H,c,wide:k>1.1,sp:Math.min(k,1.42),ws:Math.min(k,1.3),L:660-W/2/c,R:660+W/2/c};ctx.setTransform(c,0,0,c,W/2-660*c,0);fn()},o);
const sx=x=>660+(x-660)*P.sp, FW=()=>P.R-P.L;
Object.assign(SG,{
 bgd(top,bot,seed,o={}){const g=ctx.createLinearGradient(0,0,0,2868);g.addColorStop(0,top);g.addColorStop(o.at||1,bot);ctx.fillStyle=g;ctx.fillRect(P.L,0,FW(),2868);
  const r=ctx.createRadialGradient(660,420,0,660,420,1000);r.addColorStop(0,'rgba(255,255,255,.28)');r.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=r;ctx.fillRect(P.L,0,FW(),1500);
  if(o.rays){ctx.save();ctx.beginPath();ctx.rect(P.L,0,FW(),2868);ctx.clip();const [x,y,R,a]=o.rays;for(let i=0;i<20;i++){const g2=ctx.createRadialGradient(x,y,R*.15,x,y,R);g2.addColorStop(0,`rgba(255,255,255,${a})`);g2.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g2;const A=i/20*TAU+.08;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(A)*R,y+Math.sin(A)*R);ctx.lineTo(x+Math.cos(A+.157)*R,y+Math.sin(A+.157)*R);ctx.fill()}ctx.restore()}
  if(o.stars)for(let i=0;i<90;i++){circ(P.L+SG.rnd(i,1)*FW(),SG.rnd(i,2)*2700,2.5+SG.rnd(i,3)*4.5,`rgba(255,255,255,${.35+SG.rnd(i,4)*.6})`)}
  else if(!o.plain)for(let i=0;i<10;i++)circ(P.L+SG.rnd(i,seed)*FW(),SG.rnd(i,seed+7)*2700,60+SG.rnd(i,seed+3)*130,`rgba(255,255,255,${.06+SG.rnd(i,seed+5)*.08})`)},
 txt(s,x,y,sz,o={}){SG.word(s,x,y,sz,{c:o.c||[CR,CR],e:o.e??.21,rot:o.rot||0})},
 hd(lines,o={}){let y=o.y||412;const sz=o.sz||172;for(const l of lines){SG.txt(l,660,y,sz,o);y+=sz*1.03}},
 puff(x,y,r,a=1){circ(x,y+r*.1,r,`rgba(150,185,235,${.5*a})`);circ(x,y,r,`rgba(255,255,255,${a})`)},
 trail(L){for(const [x,y,r,a] of L)SG.puff(x,y,r,a)},
 pug(x,y,s,rot,o={}){SG.wear(o.wear||{});const d=()=>{ctx.save();ctx.translate(x,y);ctx.scale(s,s);drawPickle(0,0,rot,o.f??.05,false,false);ctx.restore()};SG.shadow(d,o.sh??s*1.5)},
 sit(x,y,s,w,rot=0){SG.wear(w);SG.shadow(()=>{ctx.save();ctx.translate(x,y);ctx.rotate(rot);drawPickleSit(0,0,s,true);ctx.restore()},s*1.2)},
 /* the soft drop shadow under cut-outs in the original set */
 shadow(fn,d){const m=ctx.getTransform(),a=document.createElement('canvas');a.width=P.W;a.height=P.H;const o=ctx;ctx=a.getContext('2d');ctx.setTransform(m);fn();ctx=o;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=.2;ctx.drawImage(SG.tint(a,GD),0,d*P.c);ctx.globalAlpha=1;ctx.drawImage(a,0,0);ctx.restore()},
 gul(x,y,s,o={}){SG.shadow(()=>{const k=t;t=o.t??33.2;ctx.save();ctx.translate(x,y);ctx.rotate(o.rot??-.1);ctx.save();ctx.scale(-s,s);drawGull({x:0,y:0,ph:-3*t,pg:false});ctx.restore();if(o.toy!==false)drawToy(25*s,5*s,.8*s,.35);ctx.restore();t=k},s*2.2)},
 pkl(x,y,s,rot=.5){ctx.save();ctx.translate(x,y);ctx.scale(s,s);circ(0,0,19,'rgba(255,255,210,.35)');SG.rawpk(0,0,1.12,rot);ctx.restore()},
 spark(x,y,s,c=CR){ctx.save();ctx.translate(x,y);ctx.scale(s/20,s/20);ctx.translate(-10,-10);ctx.fillStyle=c;ctx.fill(new Path2D('M10 0C10.8 6 14 9.2 20 10C14 10.8 10.8 14 10 20C9.2 14 6 10.8 0 10C6 9.2 9.2 6 10 0Z'));ctx.restore()},
 /* a game scene filling w x h from (0,0): k design px per game unit, b = the game height at the bottom edge */
 view(id,w,h,k,b,o={}){const a=[LW,TOP];ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();ctx.translate(0,h-b*k);ctx.scale(k,k);LW=w/k;TOP=Math.max(0,h/k-b)+2;const tt=t;if(o.t)t=o.t;if(id==='pier'){ctx.save();cPierWide();ctx.restore()}else if(id)SG.scene(id,{sx:o.sx,eggs:o.eggs||[]});
  for(const [x,y1,y2,tip,sd] of o.jars||[]){pickleCol(x*LW-JW/2,y1,y2,tip,sd||4)}for(const [x,y] of o.pks||[]){drawPk?SG.pk(x*LW,y,1,.5):0}
  if(o.puffs){const [x,y]=o.puffs;for(const [dx,dy,r,a2] of[[-30,22,7.4,.95],[-44,31,5.8,.85],[-56,38,4.3,.7],[-66,43,3,.55]])circ(x*LW+dx,y+dy,r,`rgba(255,255,255,${a2})`)}
  if(o.pug){const [x,y,r,w2]=o.pug;SG.wear(w2||{});ctx.save();ctx.translate(x*LW,y);ctx.scale(1.3,1.3);drawPickle(0,0,r??-.18,.05,false,false);ctx.restore()}
  if(o.fn)o.fn();t=tt;[LW,TOP]=a;ctx.restore()},
 photo(id,cx,cy,w,h,rot,k,b,o={}){ctx.save();ctx.translate(cx,cy);ctx.rotate(rot*Math.PI/180);const B=22,r=40;ctx.fillStyle='rgba(20,30,60,.13)';rr(-w/2-8,-h/2+20,w+16,h+26,r+8);ctx.fill();ctx.fillStyle='rgba(34,56,26,.2)';rr(-w/2,-h/2+22,w,h,r);ctx.fill();ctx.fillStyle=CR;rr(-w/2,-h/2,w,h,r);ctx.fill();
  ctx.save();rr(-w/2+B,-h/2+B,w-2*B,h-2*B,r-13);ctx.clip();ctx.translate(-w/2+B,-h/2+B);if(o.vivid){const m=ctx.getTransform(),a=document.createElement('canvas');a.width=P.W;a.height=P.H;const q=ctx;ctx=a.getContext('2d');ctx.setTransform(m);SG.view(id,w-2*B,h-2*B,k,b,o);ctx=q;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.filter='saturate(1.45) brightness(1.06)';ctx.drawImage(a,0,0);ctx.restore()}else SG.view(id,w-2*B,h-2*B,k,b,o);ctx.restore();if(o.over)o.over();ctx.restore()},
 round(id,cx,cy,R,k,b,fx,o={}){circ(cx,cy+18,R+6,'rgba(34,16,60,.28)');circ(cx,cy,R+6,GD);circ(cx,cy,R,'#fff');const q=R*.895;ctx.save();ctx.beginPath();ctx.arc(cx,cy,q,0,7);ctx.clip();const w=o.w||3*q;ctx.translate(cx-w*fx,cy-q);SG.view(id,w,2*q,k,b,o);ctx.restore()},
 /* the pickles that sit across the join between one page and the next */
 base(n){if(n>0)SG.pkl(P.L+6,2600,5.6,.35);if(n<7)SG.pkl(P.R-6,2600,5.6,.35)},
 img(nm,x,y,w,h,rot=0,r=56){const I=SG.I[nm];ctx.save();ctx.translate(x,y);ctx.rotate(rot*Math.PI/180);ctx.fillStyle='rgba(40,20,90,.12)';rr(-w/2-10,-h/2+24,w+20,h+34,r+8);ctx.fill();ctx.fillStyle='rgba(34,56,26,.2)';rr(-w/2,-h/2+24,w,h,r);ctx.fill();rr(-w/2,-h/2,w,h,r);ctx.clip();ctx.fillStyle=CR;ctx.fillRect(-w/2,-h/2,w,h);ctx.imageSmoothingQuality='high';ctx.drawImage(I,-w/2,-h/2,w,w*I.height/I.width);ctx.restore()},
 cloudlet(x,y,s,a=.95){for(const [dx,dy,r] of[[0,0,34],[38,-18,44],[86,-2,34],[44,10,34]])circ(x+dx*s,y+dy*s,r*s,`rgba(255,255,255,${a})`);ctx.fillStyle=`rgba(255,255,255,${a})`;rr(x-30*s,y+4*s,148*s,32*s,16*s);ctx.fill()}
});
/* the comic's pier is drawn 320 wide; stretch to the card */
function cPierWide(){const s=LW/320;ctx.scale(s,s);ctx.translate(0,(600/s)-240);const g=ctx.createLinearGradient(0,-200,0,0);g.addColorStop(0,'#4fb4f7');g.addColorStop(1,'#6cc6ff');ctx.fillStyle=g;ctx.fillRect(0,-400,320,401);cPier()}
SG.P={
 intro(){SG.bgd('#4fb6f2','#cfeaff',2,{at:.62,plain:1,rays:[660,560,1500,.2]});
  const bh=980;ctx.save();ctx.translate(P.L,2868-bh);{const a=document.createElement('canvas');a.width=P.W;a.height=P.H;const m=ctx.getTransform(),o=ctx;ctx=a.getContext('2d');ctx.setTransform(m);SG.view('beach',FW(),bh,2.35,600,{sx:1400,fn:SG.kitty});ctx.globalCompositeOperation='destination-in';const g=ctx.createLinearGradient(0,0,0,380);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');ctx.fillStyle=g;ctx.fillRect(0,0,FW(),bh);ctx=o;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(a,0,0);ctx.restore()}ctx.restore();
  for(const [x,y,s] of[[-60,1080,1.5],[1120,1330,1.15],[150,1800,1]])SG.cloudlet(sx(x),y,s,.8);
  SG.col(sx(104)-(P.wide?30:0),1881,3000,'top',3.2,4);SG.col(sx(1226)+(P.wide?30:0),2120,3000,'top',3.2,9);
  for(const [x,y,s,r] of[[200,1260,4.6,.3],[1156,1640,4,.45],[300,2405,3.6,.6]])SG.pkl(sx(x),y,s,r);
  SG.trail([[300,2050,58,.96],[222,2124,47,.9],[154,2184,36,.8],[98,2232,27,.65],[52,2268,18,.5]].map(a=>[a[0]+60,a[1],a[2],a[3]]));
  SG.gul(sx(1075),1206,5.4);SG.pug(610,1690,10.9,-.34,{f:.05});
  SG.txt("Pickle's",660,505,310,{c:[YL,YL],e:.187});SG.txt('Dash',660,784,310,{c:[YL,YL],e:.187});
  SG.pill2('She snorts so hard she flies!',660,985,74);SG.base(0)},
 story(){SG.bgd('#2f86d6','#7cc4f5',12);SG.hd(['A seagull','stole her','favourite toy!']);
  const w=1000*P.ws;SG.photo('pier',sx(545),1214,w,730,-3.5,w/320*.957,600,{t:1.1,sc:1,fn(){const s=LW/320;ctx.save();ctx.scale(s,s);ctx.translate(0,600/s-240);cpug(150,192,1,.04,true);ctx.restore()}});
  SG.photo('pier',sx(735),1905,w*1.01,770,2.5,w*1.01/320*.957,600,{t:2.2,fn(){const s=LW/320;ctx.save();ctx.scale(s,s);ctx.translate(0,600/s-240);cpug(78,202,.85,-.35,false);ctx.restore()}});
  /* she bursts out of the picture frame with it */
  SG.lines(sx(735)-100,1640,.1,4,130,44,'rgba(255,255,255,.9)');SG.gul(sx(735)+120,1640,10,{t:33.22,rot:-.06});for(const [x,y,r] of[[-30,1790,.5],[150,1850,-.5],[420,1830,.9]]){ctx.save();ctx.translate(sx(735)+x,y);ctx.rotate(r);ell(0,0,24,8,'#fff');ell(5,0,14,2.6,'#cfd8e4');ctx.restore()}
  SG.txt('So she chases it',660,2400,100,{c:[YL,YL],rot:-.03});SG.txt('across Britain!',664,2500,100,{c:[YL,YL],rot:-.03});
  for(const [x,y,s] of[[1130,1010,60],[110,1660,50],[150,2440,60],[1210,2400,44]])SG.spark(sx(x),y,s);SG.base(1)},
 snort(){SG.bgd('#ff6a4a','#ffb05a',5,{at:.4});const k=3.9,top=640;ctx.save();ctx.translate(P.L,top);const g=(407-P.L)/k/(FW()/k);
  SG.view('ke_savanna',FW(),2868-top,3.05,600,{sx:1400,eggs:[],t:33});SG.view(null,FW(),2868-top,k,630,{fn(){const X=d=>(d-P.L)/k,Y=d=>630-(2868-d)/k;for(const x of P.wide?[858,1500,60]:[858,-40]){const u=x===858?[981,1659]:x===1500?[900,1500]:[1180,1900];pickleCol(X(sx(x))-JW/2,-TOP,Y(u[0]),'bottom',5);pickleCol(X(sx(x))-JW/2,Y(u[1]),660,'top',8)}}});ctx.restore();
  const E=(dy,c,sd)=>{let i=0;for(let x=P.L-40;x<P.R+90;i++){const r=70+SG.rnd(i,sd)*56;circ(x,650+dy-r*.1,r,c);x+=r*1.15}ctx.fillStyle=c;ctx.fillRect(P.L,480+dy,FW(),170)};E(16,'rgba(120,20,20,.14)',31);E(0,'#ffb066',31);const g2=ctx.createLinearGradient(0,180,0,482);g2.addColorStop(0,'rgba(255,176,102,0)');g2.addColorStop(1,'#ffb066');ctx.fillStyle=g2;ctx.fillRect(P.L,180,FW(),302);
  SG.hd(['One tap. One','mighty snort.']);for(const [x,y,s] of[[150,690,60],[1180,745,46]])SG.spark(sx(x),y,s);
  const px=sx(390),py=1345;SG.trail([[px-120,py+100,42,.95],[px-182,py+140,34,.88],[px-236,py+174,26,.75],[px-282,py+200,18,.6]]);
  for(const [x,y] of[[660,1280],[858,1240],[1050,1300]])SG.pkd(sx(x),y,4.1);SG.pug(px,py,4.6,-.22);SG.base(2)},
 britain(){SG.bgd('#6cc24a','#b4e58f',22);SG.hd(['Adventure','across Britain!']);const w=900*P.ws,h=690,k=1.4;
  SG.photo('skyline',sx(497),1030,w,h,-4,k,572,{vivid:1,sx:1400,jars:[[.13,430,620,'top',3],[.86,-200,250,'bottom',6]],pug:[.3,215],puffs:[.3,215]});
  SG.photo('loch',sx(836),1500,w,h,3.5,k,572,{vivid:1,sx:1500,jars:[[.08,-200,250,'bottom',3]],pug:[.3,250],puffs:[.3,250],pks:[[.52,232]]});
  SG.photo('redtower',sx(487),1974,w,h,-3,k,572,{vivid:1,sx:1400,jars:[[.95,400,620,'top',3]],pug:[.24,265],puffs:[.24,265]});
  SG.photo('bridge',sx(836),2430,w,h,4,k,572,{vivid:1,sx:1500,jars:[[.12,-200,270,'bottom',3],[.9,-200,235,'bottom',8]],pug:[.36,250],puffs:[.36,250],pks:[[.58,235]]});
  SG.gul(sx(1105),1048,5.2);for(const [x,y,s] of[[110,1480,50],[1250,1960,44],[120,2420,56]])SG.spark(sx(x),y,s);SG.base(3)},
 ward(){SG.bgd('#a77ef0','#d6c2ff',33);SG.hd(['Collect pickles.','Dress her up.']);SG.img('ward',sx(800)-(P.wide?40:0),1840,900,1500,3);
  const B=(x,y,w)=>{circ(x,y+16,168,'rgba(34,56,26,.18)');circ(x,y,168,'#fff');circ(x,y,155,CR);ctx.save();ctx.beginPath();ctx.rect(x-250,y-420,500,420+60);ctx.arc(x,y,155,0,Math.PI);ctx.clip();SG.wear(w);drawPickleSit(x,y+132,3.9,true);ctx.restore()};
  B(sx(188),1600,{hat:'crown',collar:'gold'});B(sx(206),1985,{hat:'pirate',collar:'bandana'});B(sx(188),2370,{hat:'sombrero'});
  SG.pug(sx(350),985,7.2,-.12,{wear:{hat:'flowers',outfit:'bee'}});
  ctx.strokeStyle=CR;ctx.lineCap='round';ctx.lineWidth=10;ctx.setLineDash([1,30]);ctx.beginPath();ctx.moveTo(sx(60)-40,1240);ctx.bezierCurveTo(sx(60)-90,1120,sx(60)+90,1110,sx(60)+20,1200);ctx.stroke();ctx.setLineDash([]);
  for(const [x,y,s,r] of[[1190,830,4,.4],[960,900,3.3,.7]])SG.pkl(sx(x),y,s,r);for(const [x,y,s] of[[820,800,60],[1250,1000,46],[300,1370,46]])SG.spark(sx(x),y,s);SG.base(4)},
 worlds(){SG.bgd('#2a2468','#4a3f9a',44,{stars:1});SG.hd(['A new world','every day.']);const w=620*P.ws,h=660,k=1.36;
  const C=[['sp_moon',{sx:1400,jars:[[.8,-200,165,'bottom',3]],pug:[.36,235]}],['th_night',{sx:1400,jars:[[.82,-200,250,'bottom',6]],pug:[.4,250]}],
   ['arc_aurora',{sx:1400,jars:[[.86,400,620,'top',3]],pug:[.3,300]}],['mx_fiesta',{sx:1400,jars:[[.12,380,620,'top',5]],pug:[.52,225]}],
   ['ax_fence',{sx:1400,jars:[[.9,430,620,'top',3]],pug:[.28,215]}],['bt_portal',{sx:1400,eggs:[],jars:[[.1,-200,220,'bottom',5]],pug:[.5,190]}]],rt=[-4,3,3.5,-3,-2.5,4];
  C.forEach(([z,o],i)=>{const c=i%2,r=i>>1;SG.photo(z,sx(c?975:352)+(r%2?10:0),1006+r*690,w,h,rt[i],k,585,{...o,puffs:[o.pug[0],o.pug[1]]})});
  for(const [x,y,s] of[[660,690,64],[1270,1360,48],[40,1700,50],[664,2060,56]])SG.spark(sx(x),y,s,YL);SG.base(5)},
 secrets(){SG.bgd('#7a34f2','#ff6cc8',55);SG.hd(['Spot the','secret pugs!']);
  const cx=600,cy=1111;ctx.lineCap='round';for(const [c,q,d] of[['rgba(34,16,60,.28)',124,18],[GD,124,0],['#b5763c',100,0],['rgba(255,220,170,.5)',22,0]]){ctx.strokeStyle=c;ctx.lineWidth=q;ctx.beginPath();const o=q===22?24:0;ctx.moveTo(cx+300+o,cy+330-o+d);ctx.lineTo(cx+520+o,cy+575-o+d);ctx.stroke()}
  SG.round('bz_carnival',cx,cy,450,2.5,520,.3,{sx:1400,eggs:[0,1,2,3,4,5,6],w:1500});
  ctx.strokeStyle='rgba(255,255,255,.7)';ctx.lineWidth=20;ctx.beginPath();ctx.arc(cx,cy,366,Math.PI*1.08,Math.PI*1.3);ctx.stroke();ctx.beginPath();ctx.arc(cx,cy,366,Math.PI*1.35,Math.PI*1.38);ctx.stroke();
  SG.round('cn_festival',sx(263),1757,236,2.5,556,.27,{sx:1400,eggs:[0,1,2,3,4,5,6],w:1200});
  SG.round('jp_neon',sx(1067),1690,236,3.1,358,.145,{sx:900,eggs:[1,2,3,4,5,6],w:1745});
  SG.round('ke_lake',sx(378),2300,262,2.4,556,.4,{sx:1400,eggs:[0,1,2,3,4,5,6],w:1150});
  SG.round('us_hills',sx(969),2262,284,2.2,310,.44,{sx:1400,eggs:[0,1,2,3,4,5,6],w:1150});
  for(const [x,y,s] of[[100,680,60],[1180,690,76],[650,1890,62],[1240,2060,50],[60,2060,44]])SG.spark(sx(x),y,s,YL);SG.base(6)},
 board(){SG.bgd('#ffbe2e','#ffe08a',66,{rays:[660,1150,1500,.34]});SG.hd(['Top pups.'],{y:480});
  SG.sit(sx(236),1120,4.6,{hat:'sombrero'},-.14);SG.sit(sx(1076),1120,4.6,{hat:'flowers'},.14);SG.sit(660,1090,5.1,{hat:'crown',collar:'gold'});
  SG.img('board',660,1752,980,1463);
  const C=['#ff6f8e','#4fb6f2','#6cc24a','#fff8ea','#a77ef0'];for(let i=0;i<26;i++){const x=P.L+SG.rnd(i,3)*FW(),y=250+SG.rnd(i,4)*520;ctx.save();ctx.translate(x,y);ctx.rotate(SG.rnd(i,5)*6);ctx.fillStyle=C[i%5];rr(-11,-6,22,12,3);if(y>300&&!(x>330&&x<990))ctx.fill();ctx.restore()}
  for(const [x,y,s,r] of[[90,1500,4,.3],[1238,1740,3.8,.6],[84,2280,3.6,.6],[1240,2360,4,.35]])SG.pkl(sx(x),y,s,r);SG.base(7)}
,
 icon(){/* 1024 square, same picture as the original */const g=ctx.createRadialGradient(512,390,0,512,390,760);g.addColorStop(0,'#e3f3ff');g.addColorStop(.38,'#a8d9ff');g.addColorStop(1,'#4fb0ee');ctx.fillStyle=g;ctx.fillRect(0,0,1024,1024);SG.rayz(512,480,900,.2);
  const h=ctx.createLinearGradient(0,800,0,1024);h.addColorStop(0,'#8be070');h.addColorStop(1,'#3f9a35');ctx.fillStyle=h;ctx.beginPath();ctx.ellipse(512,1160,772,350,0,0,7);ctx.fill();SG.wear({});SG.shadow(()=>drawPickleSit(494,1112,14.6),14)},
 feature(){const g=ctx.createLinearGradient(0,0,0,330);g.addColorStop(0,'#5cbcf5');g.addColorStop(1,'#d3edff');ctx.fillStyle=g;ctx.fillRect(0,0,1024,500);
  SG.rayz(735,200,640,.26);SG.fade(()=>SG.view('beach',1024,500,1.5,596,{sx:1150,fn:SG.kitty}),150,235);for(const [x,y,q] of[[30,44,.62],[540,40,.5],[905,150,.42]])SG.cloudlet(x,y,q,.85);
  SG.col(985,272,560,'top',1.5,9);SG.trail([[628,318,21,.95],[596,342,17,.88],[568,362,13,.76],[546,376,9,.6]]);
  for(const [x,y,q,r] of[[625,70,1.6,.35],[925,208,1.45,.55]])SG.pkl(x,y,q,r);SG.gul(868,72,2.35);SG.pug(738,232,3.95,-.3);
  SG.txt("Pickle's",300,178,148,{c:[YL,YL],e:.2});SG.txt('Dash',214,312,148,{c:[YL,YL],e:.2});SG.pill2('Tiny legs. Mighty snorts.',268,388,30)}
};
SG.rayz=(x,y,R,a)=>{for(let i=0;i<20;i++){const g=ctx.createRadialGradient(x,y,R*.12,x,y,R);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;const A=i/20*TAU+.08;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(A)*R,y+Math.sin(A)*R);ctx.lineTo(x+Math.cos(A+.157)*R,y+Math.sin(A+.157)*R);ctx.fill()}};
/* draw something that fades in from the top, between y0 and y1 */
SG.fade=(fn,y0,y1)=>{const m=ctx.getTransform(),a=document.createElement('canvas');a.width=P.W;a.height=P.H;const o=ctx;ctx=a.getContext('2d');ctx.setTransform(m);fn();ctx.globalCompositeOperation='destination-in';const g=ctx.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'#000');ctx.fillStyle=g;ctx.fillRect(-5000,-5000,10000,10000);ctx=o;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(a,0,0);ctx.restore()};
SG.flat=(W,H,fn)=>SG.stage(W,H,782,()=>{P={W,H,c:1,wide:0,sp:1,ws:1,L:0,R:W};ctx.setTransform(1,0,0,1,0,0);fn()},{t:33});
SG.pkd=(x,y,s)=>{ctx.save();ctx.translate(x,y);ctx.scale(s,s);halo(0,0);drawPkIcon(0,0,1,.5);ctx.restore()};
SG.pill2=(s,x,y,z)=>{ctx.save();ctx.translate(x,y);ctx.rotate(-.035);ctx.font=`800 ${z}px Nunito,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(s).width+z*1.4,h=z*2.02;ctx.fillStyle='rgba(34,56,26,.25)';rr(-w/2,-h/2+z*.16,w,h,h/2);ctx.fill();ctx.fillStyle=PK;rr(-w/2,-h/2,w,h,h/2);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(s,0,z*.05);ctx.restore()};
SG.N=['intro','story','snort','britain','ward','worlds','secrets','board'];
/* the cat, asleep on the beach fence as in the game */
SG.kitty=()=>{if(SG.kit)drawCat(SG.kit[0]*LW,SG.kit[1],SG.kit[2],SG.kit[3])};
SG.kit=[.66,582,.75,'loaf'];
