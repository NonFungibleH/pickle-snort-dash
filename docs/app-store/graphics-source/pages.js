Object.assign(SG,{
 INKC:'#22381a',
 /* expressions drawn over Pickle's face in her own coordinates */
 face(kind){const D='#231913';
  if(kind==='roar'||kind==='happy'||kind==='gasp'){ell(22,12,11,6,D);const w=kind==='gasp'?5:9.5,h=kind==='roar'?8.2:kind==='gasp'?6.5:6.6,mx=22.5,my=kind==='gasp'?13.5:9.5;ctx.save();ctx.translate(mx,my);ctx.rotate(-.12);const mp=()=>{ctx.beginPath();
   if(kind==='gasp')ctx.ellipse(0,0,w,h,0,0,7);else{ctx.moveTo(-w,0);ctx.quadraticCurveTo(0,2.4,w,-1);ctx.quadraticCurveTo(w*.9,h+1.5,0,h+2);ctx.quadraticCurveTo(-w*.95,h+1,-w,0);}};mp();
   ctx.fillStyle='#8a1f35';ctx.fill();ctx.save();ctx.clip();ell(0,h*1.02,w*.72,h*.55,'#ff7f9a');if(kind!=='gasp'){ctx.fillStyle='#fff8ea';rr(-6,-2,11.6,4,1.8);ctx.fill()}ctx.restore();mp();ctx.strokeStyle='#4a2a2a';ctx.lineWidth=1.2;ctx.stroke();ctx.restore();
   for(const [bx,by] of[[8,9]])ell(bx,by,3.6,2.2,'rgba(255,120,150,.5)')}
  if(kind==='gasp'){for(const [ex,ey,r] of[[4,-6,7.6],[21,-7,6.6]]){circ(ex,ey,r,'#fff');circ(ex+.6,ey,r*.62,'#2c1b12');circ(ex+.8,ey,r*.45,'#0b0705');circ(ex+2.2,ey-2.4,r*.26,'#fff')}}
  if(kind==='joy'){for(const [ex,ey,r] of[[4,-6,6.6],[21,-7,5.8]]){circ(ex,ey,r,D);ctx.strokeStyle='#fff8ea';ctx.lineWidth=2.1;ctx.lineCap='round';ctx.beginPath();ctx.arc(ex,ey+2,r*.62,Math.PI*1.1,Math.PI*1.9);ctx.stroke()}}
  if(kind==='roar'){ctx.strokeStyle='#a9743f';ctx.lineWidth=2.1;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-3,-17);ctx.quadraticCurveTo(3,-17.5,7,-14.6);ctx.moveTo(17,-15.4);ctx.quadraticCurveTo(21,-18,25,-17);ctx.stroke()}},
 hero(x,y,s,rot,o={}){this.wear(o.wear||{});ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  const body=()=>{drawPickle(0,0,rot,o.up===false?.3:.05,false,false)};
  if(o.edge!==0)this.edge(body,o.edgeC||'#fff8ea',o.edge??2.6);else body();
  ctx.rotate(rot);ctx.scale(1.15,1.15);if(o.face)for(const f of[].concat(o.face))this.face(f);ctx.restore()},
 /* a cream sticker edge all round a drawing */
 edge(fn,c,e){const m=ctx.getTransform(),cw=ctx.canvas.width,ch=ctx.canvas.height;const a=document.createElement('canvas');a.width=cw;a.height=ch;const k=a.getContext('2d'),o=ctx;k.setTransform(m);ctx=k;fn();ctx=o;
  const s=document.createElement('canvas');s.width=cw;s.height=ch;const q=s.getContext('2d');q.drawImage(a,0,0);q.globalCompositeOperation='source-in';q.fillStyle=c;q.fillRect(0,0,cw,ch);
  const r=e*Math.hypot(m.a,m.b);ctx.save();ctx.setTransform(1,0,0,1,0,0);const d=document.createElement('canvas');d.width=cw;d.height=ch;const dk=d.getContext('2d');for(let i=0;i<40;i++){const A=i/40*Math.PI*2;dk.drawImage(s,Math.cos(A)*r,Math.sin(A)*r)}
  ctx.globalAlpha=.22;ctx.drawImage(this.tint(d,'#12061e'),0,r*1.7);ctx.globalAlpha=1;ctx.drawImage(d,0,0);ctx.drawImage(a,0,0);ctx.restore()},
 tint(c,col){const s=document.createElement('canvas');s.width=c.width;s.height=c.height;const q=s.getContext('2d');q.drawImage(c,0,0);q.globalCompositeOperation='source-in';q.fillStyle=col;q.fillRect(0,0,s.width,s.height);return s},
 /* chunky lettering: every letter tilts a little, a thick dark green edge, a drop, a warm gradient and a shine */
 word(s,x,y,sz,o={}){ctx.save();ctx.translate(x,y);if(o.rot)ctx.rotate(o.rot);ctx.font=`${sz}px "Lilita One",sans-serif`;ctx.textAlign='center';ctx.lineJoin='round';ctx.textBaseline='alphabetic';const ls=sz*.012,ch=[...s],w=ch.map(c=>ctx.measureText(c).width+ls),tot=w.reduce((a,b)=>a+b,0);let px=-tot/2;
  const L=ch.map((c,i)=>{const X=px+w[i]/2;px+=w[i];const u=tot?X/(tot/2):0;return{c,X,Y:(o.arc||0)*u*u*sz+(o.hop||0)*(i%2?1:-1)*sz,r:(o.arc||0)*u*.9+(o.tilt||0)*(i%2?1:-1)}});
  const each=f=>{for(const l of L){if(l.c===' ')continue;ctx.save();ctx.translate(l.X,l.Y);ctx.rotate(l.r);f(l.c);ctx.restore()}};
  const E=sz*(o.e??.2);ctx.strokeStyle='rgba(10,16,30,.28)';ctx.lineWidth=E*1.15;each(c=>ctx.strokeText(c,0,sz*.13));ctx.strokeStyle=o.ink||this.INKC;ctx.lineWidth=E*1.08;each(c=>ctx.strokeText(c,0,sz*.055));ctx.lineWidth=E;each(c=>ctx.strokeText(c,0,0));
  const g=ctx.createLinearGradient(0,-sz*.74,0,sz*.06),C=o.c||['#ffffff','#fff3cf'];C.forEach((c,i)=>g.addColorStop(i/(C.length-1),c));each(c=>{ctx.fillStyle=g;ctx.fillText(c,0,0)});ctx.restore();return tot},
 fit(s,max,sz){ctx.font=`${sz}px "Lilita One",sans-serif`;const w=ctx.measureText(s).width*1.02;return w>max?sz*max/w:sz},
 head(lines,o={}){const mw=Math.min(LW-34,o.mw||430),sz=Math.min(...lines.map(l=>this.fit(l,mw,o.sz||56)));let y=-TOP+(o.y??66)+sz*.74;lines.forEach((l,i)=>{this.word(l,LW/2,y,sz,{tilt:.018,hop:.008,...o,c:o.cs?o.cs[i]:o.c});y+=sz*1.06});return y-sz},
 pill(s,x,y,sz,o={}){ctx.save();ctx.translate(x,y);ctx.rotate(o.rot??-.035);ctx.font=`800 ${sz}px Nunito,sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(s).width+sz*1.7,h=sz*2;ctx.fillStyle='rgba(10,16,30,.28)';rr(-w/2,-h/2+4,w,h,h/2);ctx.fill();ctx.fillStyle=o.bg||'#ff4f7d';rr(-w/2,-h/2,w,h,h/2);ctx.fill();ctx.strokeStyle='#fff8ea';ctx.lineWidth=2.4;ctx.stroke();ctx.fillStyle=o.fg||'#fff';ctx.fillText(s,0,sz*.06);ctx.restore()},
 /* snort clouds: a fat tail of puffs behind her and speed lines */
 puffs(x,y,dx,dy,n,r,seed=1){const P0=[];for(let i=n-1;i>=0;i--){const u=i/(n-1),a=x+dx*u+(hash(i+seed)-.5)*r*1.1*u,b=y+dy*u+(hash(i+seed+40)-.5)*r*1.1*u,R=r*(1-.62*u)*(.8+hash(i+seed+9)*.4);P0.push([a,b,R])}
  for(const [a,b,R] of P0)circ(a,b+R*.16,R*1.03,'rgba(120,150,220,.55)');for(const [a,b,R] of P0)circ(a,b,R,'#fff');for(const [a,b,R] of P0)circ(a-R*.1,b+R*.28,R*.68,'rgba(205,224,255,.55)');for(const [a,b,R] of P0)circ(a-R*.22,b-R*.2,R*.56,'#fff')},
 lines(x,y,rot,n,len,gap,c='rgba(255,255,255,.85)'){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.lineCap='round';ctx.strokeStyle=c;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*gap,l=len*(.55+hash(i+3)*.5);ctx.lineWidth=2+hash(i)*2.4;ctx.beginPath();ctx.moveTo(-hash(i+7)*18,o);ctx.lineTo(-l,o);ctx.stroke()}ctx.restore()},
 pk(x,y,s,rot=.5){ctx.save();ctx.translate(x,y);ctx.scale(s,s);halo(0,0);drawPkIcon(0,0,1,rot);ctx.restore()},
 rawpk(x,y,s,rot=.5){const c0=circ;circ=(a,b,r,c)=>{if(r!==20)c0(a,b,r,c)};drawPkIcon(x,y,s,rot);circ=c0},
 rnd(i,k=0){const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)},
 col(x,y1,y2,tip,s,seed=3){ctx.save();ctx.translate(x,0);ctx.scale(s,s);pickleCol(-JW/2,y1/s,y2/s,tip,seed);ctx.restore()},
 gull(x,y,s,tt,toy=true,flip=false){ctx.save();ctx.translate(x,y);const k=t;t=tt;this.edge(()=>{ctx.save();ctx.scale(flip?s:-s,s);drawGull({x:0,y:0,ph:-3*tt,pg:false});ctx.restore();if(toy)drawToy((flip?-1:1)*30*s,5*s,1.05*s,(flip?-1:1)*.3)},'#fff8ea',2);t=k;ctx.restore()},
 rays(x,y,n,c,R=1400,a0=0){ctx.fillStyle=c;for(let i=0;i<n;i++){const a=a0+i/n*Math.PI*2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*R,y+Math.sin(a)*R);ctx.lineTo(x+Math.cos(a+Math.PI/n)*R,y+Math.sin(a+Math.PI/n)*R);ctx.fill()}},
 conf(n,y0,y1,seed=0,C=['#ff5a7a','#ffd23f','#35d8ff','#7dff8a','#c78cff','#fff']){for(let i=0;i<n;i++){const x=hash(i+seed)*LW,y=y0+hash(i+seed+500)*(y1-y0),s=3+hash(i+seed+90)*4;ctx.save();ctx.translate(x,y);ctx.rotate(hash(i+seed+33)*6);ctx.fillStyle=C[i%C.length];if(i%3)ctx.fillRect(-s,-s*.45,s*2,s*.9);else circ(0,0,s*.7,C[i%C.length]);ctx.restore()}},
 star(x,y,r,c='#fff'){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x,y-r);ctx.quadraticCurveTo(x,y,x+r,y);ctx.quadraticCurveTo(x,y,x,y+r);ctx.quadraticCurveTo(x,y,x-r,y);ctx.quadraticCurveTo(x,y,x,y-r);ctx.fill()},
 bow(cx,cy,R,w){['#ff4f5e','#ff9a3a','#ffe04a','#5fdc6a','#3fb8ff','#a878ff'].forEach((c,i)=>{ctx.strokeStyle=c;ctx.lineWidth=w+.6;ctx.beginPath();ctx.arc(cx,cy,R-i*w,Math.PI,0);ctx.stroke()})},
 cloud(x,y,s){for(const [a,b,r] of[[0,0,20],[24,-12,26],[52,-3,21],[26,5,20]])circ(x+a*s,y+b*s,r*s,'#fff');ctx.fillStyle='#fff';rr(x-20*s,y,93*s,20*s,10*s);ctx.fill()},
 /* the pier, drawn big: sky colours are given, the deck is at y=G */
 pier(G,sky,o={}){let g=ctx.createLinearGradient(0,-TOP,0,G-70);sky.forEach((c,i)=>g.addColorStop(i/(sky.length-1),c));ctx.fillStyle=g;ctx.fillRect(0,-TOP,LW,G+TOP);const sx=o.sunx??LW*.5,sy=o.suny??170;this.rays(sx,sy,18,o.ray||'rgba(255,255,255,.13)',1500,.1);circ(sx,sy,o.sunr?o.sunr*1.5:74,o.glow||'rgba(255,248,190,.4)');circ(sx,sy,o.sunr||50,o.sun||'#fff6b8');
  if(o.bow)this.bow(LW*.5,G-70,Math.max(LW*.62,250),11);
  for(const [x,y,s] of o.clouds||[])this.cloud(LW*x,y,s);
  g=ctx.createLinearGradient(0,G-92,0,G);(o.sea||['#19b4f0','#0f74d6']).forEach((c,i)=>g.addColorStop(i,c));ctx.fillStyle=g;ctx.fillRect(0,G-92,LW,92);ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=2;ctx.lineCap='round';for(let k=0;k<LW/14;k++){const x=hash(k)*LW,y=G-84+hash(k+7)*60;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+8+hash(k+3)*12,y);ctx.stroke()}
  /* helter-skelter */
  const hx=LW*(o.hx??.2),q=o.hs||1.5;ctx.save();ctx.translate(hx,G);ctx.scale(q,q);for(let k=0;k<10;k++){const y0=-k*13,w0=30-k*2.3;ctx.fillStyle=k%2?'#fff':'#ff3f4f';ctx.beginPath();ctx.moveTo(-w0,y0);ctx.lineTo(w0,y0);ctx.lineTo(w0-2.3,y0-13);ctx.lineTo(-w0+2.3,y0-13);ctx.fill();ctx.fillStyle='rgba(80,10,60,.12)';ctx.beginPath();ctx.moveTo(w0*.35,y0);ctx.lineTo(w0,y0);ctx.lineTo(w0-2.3,y0-13);ctx.lineTo(w0*.35,y0-13);ctx.fill()}
  ctx.strokeStyle='#ffc933';ctx.lineWidth=4;for(let k=0;k<4;k++){const y=-16-k*28,w0=30-(k*28+16)/13*2.3;ctx.beginPath();ctx.moveTo(-w0-3,y-6);ctx.quadraticCurveTo(0,y+10,w0+3,y-2);ctx.stroke()}ctx.fillStyle='#7a2050';rr(-7,-18,14,18,7);ctx.fill();ctx.fillStyle='#ffc933';ctx.beginPath();ctx.moveTo(-12,-130);ctx.lineTo(0,-156);ctx.lineTo(12,-130);ctx.fill();ctx.strokeStyle='#ff3f4f';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,-154);ctx.lineTo(0,-170);ctx.stroke();ctx.fillStyle='#35c8ff';ctx.beginPath();ctx.moveTo(0,-170);ctx.lineTo(16,-165);ctx.lineTo(0,-160);ctx.fill();ctx.restore();
  /* domed hall */
  const dx=LW*(o.dx??.8),d=o.ds||1.35;ctx.save();ctx.translate(dx,G);ctx.scale(d,d);ctx.fillStyle='#fff3da';ctx.fillRect(-72,-66,144,66);ctx.fillStyle='#ffb3c8';ctx.fillRect(-76,-70,152,6);ctx.fillRect(-76,-5,152,5);for(let r=0;r<2;r++)for(let k=0;k<8;k++){ctx.fillStyle=(k+r)%3?'#2fb8d8':'#ffd85a';rr(-66+k*17,-60+r*27,11,18,5.5);ctx.fill()}for(const [x,r,hh,c] of[[0,24,46,'#ff7fa8'],[-54,11,24,'#4fd0e8'],[54,11,24,'#4fd0e8']]){onion(x,-69,r,hh,c);ctx.fillStyle='rgba(255,255,255,.35)';ell(x-r*.35,-69-hh*.45,r*.18,hh*.2,'rgba(255,255,255,.5)');circ(x,-69-hh-12,3,'#ffc933')}ctx.restore();
  /* railing, then deck */
  ctx.fillStyle='#fff';for(let x=3;x<LW;x+=14)ctx.fillRect(x,G-34,3,34);ctx.fillStyle='#12a0a8';ctx.fillRect(0,G-40,LW,8);ctx.fillRect(0,G-7,LW,5);
  g=ctx.createLinearGradient(0,G-2,0,600);g.addColorStop(0,'#e8a862');g.addColorStop(1,'#b06a30');ctx.fillStyle=g;ctx.fillRect(0,G-2,LW,604-G);ctx.strokeStyle='rgba(100,50,20,.4)';ctx.lineWidth=1.5;let y=G-2,h=12,r=0;while(y<600){ctx.beginPath();ctx.moveTo(0,y+h);ctx.lineTo(LW,y+h);ctx.stroke();for(let x=mod(r*37,h*5)-h*5;x<LW;x+=h*5){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y+h);ctx.stroke()}y+=h;h*=1.28;r++}},
 bunt(y,sag,n,C=['#ff5a7a','#ffd23f','#35d8ff','#7dff8a','#c78cff']){ctx.strokeStyle='#fff8ea';ctx.lineWidth=2;ctx.beginPath();const f=x=>y+Math.sin(x/LW*Math.PI)*sag;for(let x=-10;x<=LW+10;x+=10)ctx.lineTo(x,f(x));ctx.stroke();for(let i=0;i<n;i++){const x=(i+.5)/n*LW,w=LW/n*.36;ctx.fillStyle=C[i%C.length];ctx.beginPath();ctx.moveTo(x-w,f(x-w));ctx.lineTo(x+w,f(x+w));ctx.lineTo(x,f(x)+w*1.9);ctx.fill()}}
});
SG.TITLE=['#fff3a0','#ffd92e','#ffac1f'];
SG.P={
 intro(){const w=LW>500;SG.pier(500,['#1463f0','#1fa4ff','#6fe0ff','#fff2b0'],{sunx:LW*.5,suny:200,sunr:96,glow:'rgba(255,248,170,.35)',sun:'#fff3a8',ray:'rgba(255,255,255,.17)',bow:1,hx:w?.14:.13,hs:1.45,dx:w?.86:.9,ds:1.25,clouds:[[-.06,70,1],[.82,20,.9],[.7,330,.7]]});
  SG.conf(26,-40,420,3);
  for(const [x,y,s,r] of[[.1,140,1.25,.4],[.06,350,.95,.2],[.95,372,1.15,.6]])SG.pk(LW*x,y,s,r);
  SG.col(LW*(w?.03:-.0),470,620,'top',1.25,5);SG.col(LW*(w?.985:1.02),440,620,'top',1.25,9);
  const hx=LW*.5-8,hy=300;SG.puffs(hx-70,hy+92,-150,210,15,40,4);SG.lines(hx-105,hy+40,-.6,6,90,21);
  SG.gull(LW*.5+(w?175:84),96,1.9,33.2,true);
  SG.hero(hx,hy,3.5,-.34,{face:'roar',edge:2.1});
  SG.word("Pickle's",LW/2,-TOP+132,Math.min(102,LW*.262),{c:SG.TITLE,arc:.07,tilt:.02,e:.24});SG.word('Dash',LW/2,-TOP+222,Math.min(112,LW*.29),{c:SG.TITLE,arc:.05,tilt:.02,e:.24});
  SG.pill('She snorts so hard she flies!',LW/2,514,Math.min(20,LW*.051))},
 hud(n){ctx.font='19px "Lilita One",sans-serif';const bw=42+ctx.measureText(n).width,x=LW-12-bw,y=22;ctx.fillStyle='rgba(34,56,26,.75)';rr(x,y,bw,30,15);ctx.fill();drawPkIcon(x+17,y+15,.56,.5);ctx.font='19px "Lilita One",sans-serif';ctx.fillStyle='#fff';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(n,x+30,y+16);ctx.textBaseline='alphabetic'},
 tap(){const w=LW>500;const cow=usCowboy;if(!w)usCowboy=()=>{};/* he only fits whole on iPad */SG.scene('us_neon',{sx:w?2500:-14800});usCowboy=cow;
  const px=LW*.5-(w?60:40),py=250;
  SG.col(px+10,-200,70,'bottom',1.7,7);SG.col(px+10,420,640,'top',1.7,4);
  if(w){SG.col(LW-40,-200,10,'bottom',1.7,2);SG.col(LW-40,352,640,'top',1.7,8)}
  for(const [x,y] of[[112,-66],[150,-18],[168,40],[160,100]])if(px+x<LW-(w?100:6))SG.pk(px+x,py+y,1.2,.5);
  SG.puffs(px-40,py+66,-130,110,12,27,8);SG.lines(px-84,py+18,-.3,6,74,17);
  SG.hero(px,py,2.55,-.28,{face:'roar',edge:2.2});
  SG.word('+1',px+96,py+96,42,{c:['#f4ffd8','#a8f04a'],rot:.12,e:.26});
  SG.P.hud('38');SG.head(['One tap. One','mighty snort!'],{y:60,sz:66,cs:[['#fff','#fff3cf'],SG.TITLE]})},
 worlds(){const w=LW>500,T=-TOP,V=782,sl=w?-74:-62,cut=[T+V*.455,T+V*.735],wy=(y,x)=>y-sl*(x/LW-.5);
  /* each slice shows a whole world, shrunk so its best bits sit inside the slice: scene y at the slice's bottom edge, and the scale */
  const A=[['us_canyon',1400,540,w?.84:.78],['th_elephants',1400,590,w?.72:.66],['th_mirror',1400,566,w?.52:.5]];
  for(let i=0;i<3;i++){const y0=i?cut[i-1]:T-100,y1=i<2?cut[i]:T+V+100,S=A[i][3],bot=(i<2?cut[i]-sl*.5:T+V);ctx.save();ctx.beginPath();ctx.moveTo(0,i?wy(y0,0):y0);ctx.lineTo(LW,i?wy(y0,LW):y0);ctx.lineTo(LW,i<2?wy(y1,LW):y1);ctx.lineTo(0,i<2?wy(y1,0):y1);ctx.clip();
   const L=LW,T0=TOP;ctx.translate(0,bot-A[i][2]*S);ctx.scale(S,S);LW=L/S;TOP=Math.max(T0,(bot-T)/S);SG.scene(A[i][0],{sx:A[i][1]});LW=L;TOP=T0;ctx.restore()}
  for(const c of cut){ctx.strokeStyle='rgba(20,10,40,.25)';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(-9,wy(c,-9)+5);ctx.lineTo(LW+9,wy(c,LW+9)+5);ctx.stroke();ctx.strokeStyle='#fff8ea';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(-9,wy(c,-9));ctx.lineTo(LW+9,wy(c,LW+9));ctx.stroke()}
  const px=LW*(w?.34:.35),py=T+V*.485;SG.puffs(px-50,py+64,-170,96,13,24,5);SG.hero(px,py,w?2.6:2.2,-.26,{face:'happy',wear:{hat:'explorer',specs:'goggles'},edge:2.2});
  SG.head(['A new world','every day!'],{y:60,sz:66,cs:[['#fff','#fff3cf'],SG.TITLE]})},
 story(){const w=LW>500;SG.pier(486,['#ff4f7a','#ff8a4a','#ffc24a','#fff0a8'],{sunx:LW*.5,suny:210,sunr:92,glow:'rgba(255,250,190,.4)',sun:'#fffbd0',ray:'rgba(255,255,255,.18)',sea:['#2fb8e8','#1b6fd0'],hx:w?.16:.12,hs:1.5,dx:w?.85:.88,ds:1.2,clouds:[[.02,60,.8],[.8,290,.7]]});
  const gx=LW*.5-(w?0:14),gy=138;SG.lines(gx-104,gy+10,.28,6,90,20,'rgba(255,255,255,.9)');
  SG.gull(gx,gy,w?5.2:4,33.22,true);
  for(const [x,y,r] of[[-150,60,.5],[-96,96,-.6],[-20,104,1],[-128,-40,.2]]){ctx.save();ctx.translate(gx+x,gy+y);ctx.rotate(r);ell(0,0,11,4,'#fff');ell(2,0,7,1.3,'#cfd8e4');ctx.restore()}
  const px=LW*.5-(w?110:62),py=412;ell(px+6,530,96,12,'rgba(80,40,15,.35)');SG.hero(px,py,2.75,-.2,{face:'gasp',edge:2.2,up:true});
  SG.word('!!',px+112,py-66,64,{c:['#fff','#ffd23f','#ff8a1f'],rot:.22,tilt:.1,e:.24});
  SG.word('SQUAWK!',gx+(w?160:70),gy+98,w?46:38,{c:['#fff','#ffe36a'],rot:-.1,tilt:.05,hop:.03,e:.26});
  SG.head(['A seagull stole','her toy!'],{y:60,sz:62,cs:[['#fff','#fff3cf'],SG.TITLE]})},
 dress(){const w=LW>500;SG.scene('us_jazz',{sx:1400});
  const go=(x,y,s,wr,f,r=-.1)=>{SG.puffs(x-26*s/1.5,y+24*s/1.5,-34*s/1.5,24*s/1.5,6,8*s/1.5,x|0);SG.hero(x,y,s,r,{wear:wr,face:f,edge:2.1})};
  const L=[[.24,66,1.45,{outfit:'bee',hat:'flowers'},'happy'],[.76,84,1.45,{outfit:'astronaut',trail:'jetpack'},0],[.23,186,1.5,{outfit:'shark'},'happy'],[.77,212,1.5,{hat:'wizard',outfit:'robe',specs:'starshades'},'happy'],[.23,312,1.5,{hat:'pirate',outfit:'buccaneer'},'happy'],[.78,338,1.5,{hat:'unicorn',outfit:'tutu'},['happy','joy']]];
  if(w)L.push([.5,52,1.45,{hat:'sombrero',collar:'marigold'},'happy'],[.5,186,1.5,{outfit:'dragon'},'happy']);
  for(const a of L)go(LW*a[0],a[1]+(w?30:0),a[2]*(w?1.2:1),a[3],a[4]);
  go(LW*.5-4,w?422:462,w?2.6:2.15,{hat:'crown',outfit:'cape',specs:'aviators',collar:'gold'},'happy',-.08);
  SG.head(['Collect pickles.','Dress her up!'],{y:60,sz:62,cs:[['#fff','#fff3cf'],SG.TITLE]})},
 rain(){const w=LW>500;SG.scene('us_fair',{sx:1400});const bx=LW*.5-10,by=310,P0=[];
  const put=(n,s0,s1,gap,k0,clear)=>{for(let i=0,g=0;g<n&&i<n*40;i++){const x=SG.rnd(i,k0)*(LW+20)-10,y=10+SG.rnd(i,k0+1)*545,s=s0+SG.rnd(i,k0+2)*(s1-s0);if(Math.hypot((x-bx-6)*.92,y-by)<clear||P0.some(q=>Math.hypot(q[0]-x,q[1]-y)<gap*Math.max(s,q[2])))continue;P0.push([x,y,s,SG.rnd(i,k0+3)*1.8-.4,k0]);g++}};
  put(w?34:20,1.5,2.1,22,11,118);put(w?70:44,.75,1.05,17,51,70);P0.sort((a,b)=>a[2]-b[2]);
  for(const [x,y,s] of P0){ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=2.6*s;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x+5*s,y-21*s);ctx.lineTo(x+11*s,y-44*s);ctx.stroke()}for(const [x,y,s,r] of P0)SG.rawpk(x,y,s,r);
  SG.puffs(bx-60,by+74,-120,96,11,26,3);SG.hero(bx,by,2.75,-.3,{face:['happy','joy'],edge:2.2});
  for(const [x,y,s] of[[bx+112,by-88,42],[bx+118,by+96,34],[bx-112,by-82,32]])SG.word('+1',x,y,s,{c:['#fff','#ffe36a'],rot:(x%3-1)*.12,e:.26});
  SG.head(["It's raining",'pickles!'],{y:60,sz:68,cs:[['#fff','#fff3cf'],['#f2ffb8','#b6f04a','#6fce2e']]})},
 hunt(){const w=LW>500,sc=()=>SG.scene('ro_steam',{sx:1400,eggs:[1,5]});sc();
  /* a magnifying glass over the cucumber-eyes pug: the same scene drawn again, bigger, inside the lens */
  const ex=LW*.5-(w?4:20)+SG.mx[w?1:0],ey=SG.my,lx=LW*.5-(w?50:26),ly=388,R=w?112:104,Z=2.5;
  const hd=()=>{ctx.lineCap='round';ctx.beginPath();ctx.moveTo(lx+R*.76,ly+R*.76);ctx.lineTo(lx+R*1.42,ly+R*1.42)};
  ctx.strokeStyle='rgba(10,20,40,.28)';ctx.lineWidth=34;ctx.save();ctx.translate(0,9);hd();ctx.stroke();ctx.restore();ctx.strokeStyle='#22381a';ctx.lineWidth=34;hd();ctx.stroke();ctx.strokeStyle='#ff4f7d';ctx.lineWidth=24;hd();ctx.stroke();ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=5;ctx.save();ctx.translate(5,-6);hd();ctx.stroke();ctx.restore();
  circ(lx,ly+8,R+13,'rgba(10,20,40,.28)');circ(lx,ly,R+13,'#22381a');circ(lx,ly,R+9,'#ffd23f');circ(lx,ly,R+1,'#22381a');
  ctx.save();ctx.beginPath();ctx.arc(lx,ly,R-2,0,7);ctx.clip();ctx.translate(lx,ly);ctx.scale(Z,Z);ctx.translate(-ex,-ey);sc();ctx.restore();
  ctx.strokeStyle='rgba(255,255,255,.75)';ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();ctx.arc(lx,ly,R-14,Math.PI*1.08,Math.PI*1.38);ctx.stroke();ctx.beginPath();ctx.arc(lx,ly,R-14,Math.PI*1.44,Math.PI*1.49);ctx.stroke();
  for(const [x,y,r] of[[lx-R-6,ly-R*.5,15],[lx+R*.9,ly-R*.86,18],[lx-R*.7,ly+R*1.02,12]]){SG.star(x,y,r+3,'#22381a');SG.star(x,y,r,'#fff6b0')}
  const px=LW*.5+(w?40:26),py=132;SG.puffs(px-44,py+50,-130,56,11,20,6);SG.hero(px,py,w?2.4:2.15,-.06,{face:'happy',wear:{hat:'explorer'},edge:2.2,up:true});
  SG.head(['Hunt for hidden','surprises!'],{y:60,sz:62,cs:[['#fff','#fff3cf'],SG.TITLE]})},
 top(){const w=LW>500;SG.scene('ro_arena',{sx:1400});const cx=LW/2,g=ctx.createRadialGradient(cx,230,20,cx,230,420);g.addColorStop(0,'rgba(255,236,120,.5)');g.addColorStop(1,'rgba(255,120,30,0)');ctx.fillStyle=g;ctx.fillRect(0,-TOP,LW,782);SG.rays(cx,230,16,'rgba(255,255,220,.16)',900,.1);
  for(const [x,y,r,c] of[[.13,40,40,'#ffe36a'],[.88,20,46,'#7de8ff'],[.9,190,34,'#ff9ad0'],[.08,200,30,'#b8ff8a']]){for(let k=0;k<14;k++){const a=k/14*Math.PI*2;ctx.strokeStyle=c;ctx.lineWidth=3.4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(LW*x+Math.cos(a)*r*.42,y+Math.sin(a)*r*.42);ctx.lineTo(LW*x+Math.cos(a)*r,y+Math.sin(a)*r);ctx.stroke();circ(LW*x+Math.cos(a)*r*1.18,y+Math.sin(a)*r*1.18,2.2,'#fff')}}
  SG.conf(w?150:100,-60,560,40);
  const bw=Math.min(116,(LW-16)/3),D=[[-1,356,'#7fd4ff','#3a9fe8','2','WAFFLE','104',{hat:'sombrero'},2.0],[1,382,'#ffb07a','#f0743a','3','NOODLE','97',{hat:'flowers'},2.0],[0,290,'#ffe36a','#ffb01f','1','PICKLE','128',{hat:'crown'},2.5]];
  for(const [o,y,c1,c2,n,nm,pt,wr,s] of D){const x=cx+o*(bw-2),q=ctx.createLinearGradient(0,y,0,600);q.addColorStop(0,c1);q.addColorStop(1,c2);ctx.fillStyle='rgba(60,10,20,.25)';ctx.fillRect(x-bw/2-4,y+10,bw+14,300);ctx.fillStyle='#22381a';rr(x-bw/2-4,y-4,bw+8,320,16);ctx.fill();ctx.fillStyle=q;rr(x-bw/2,y,bw,312,12);ctx.fill();ctx.fillStyle='rgba(255,255,255,.55)';rr(x-bw/2+5,y+5,bw-10,9,4.5);ctx.fill();
   SG.word(n,x,y+78,66,{c:['#fff','#fff6da'],e:.2});SG.word(nm,x,y+114,SG.fit(nm,bw-22,25),{c:['#fff','#fff'],e:.26,tilt:0});SG.word(pt,x,y+146,28,{c:SG.TITLE,e:.26});
   SG.edge(()=>{SG.wear(wr);drawPickleSit(x,y+3,s,true)},'#fff8ea',2.4)}
  SG.head(['Be top pup!'],{y:62,sz:76,c:SG.TITLE})},
 icon(){/* 1024 square: her face, close up, mid-cheer */const C=300,g=ctx.createLinearGradient(0,0,0,600);g.addColorStop(0,'#1a8cff');g.addColorStop(1,'#7fe6ff');ctx.fillStyle=g;ctx.fillRect(0,0,600,600);SG.rays(C,330,16,'rgba(255,255,255,.2)',700,.1);
  const s=10.4,X=C,Y=300+49*s;SG.wear({});SG.edge(()=>{ctx.save();drawPickleSit(X,Y,s);ctx.restore()},'#fff8ea',9);
  ctx.save();ctx.translate(X,Y);ctx.scale(s,s);const D='#231913';ell(0,-39.6,9.5,5.2,D);const mp=()=>{ctx.beginPath();ctx.moveTo(-8.6,-41.6);ctx.quadraticCurveTo(0,-38.6,8.6,-41.6);ctx.quadraticCurveTo(8,-32.4,0,-32.2);ctx.quadraticCurveTo(-8,-32.4,-8.6,-41.6)};mp();ctx.fillStyle='#8a1f35';ctx.fill();ctx.save();ctx.clip();ell(0,-32.6,5.8,4.2,'#ff7f9a');ctx.restore();mp();ctx.strokeStyle='#4a2a2a';ctx.lineWidth=.9;ctx.stroke();
  for(const d of[-1,1]){ell(d*13.4,-45,2.6,1.7,'rgba(255,110,145,.6)');circ(d*9,-54,6.1,'#3a2417');circ(d*9,-54,4.8,'#0b0705');circ(d*9+1.9,-56.3,2.3,'#fff');circ(d*9-1.9,-51.8,1,'rgba(255,255,255,.9)')}ctx.restore()},
 feature(){/* 1024x500 banner */SG.pier(492,['#1463f0','#1fa4ff','#6fe0ff','#fff2b0'],{sunx:860,suny:270,sunr:150,glow:'rgba(255,248,170,.35)',sun:'#fff3a8',ray:'rgba(255,255,255,.17)',hx:.585,hs:1.7,dx:.9,ds:1.9,clouds:[[.03,60,1.2],[.5,60,1],[.9,150,1]]});ctx.save();ctx.translate(250,0);SG.bow(610,470,420,20);ctx.restore();
  ctx.fillStyle='#fff';for(let x=3;x<LW;x+=14)ctx.fillRect(x,458,3,34);ctx.fillStyle='#12a0a8';ctx.fillRect(0,452,LW,8);SG.conf(40,10,430,3);
  SG.col(1196,-60,90,'bottom',1.9,3);SG.col(1196,470,640,'top',1.9,9);SG.col(20,500,640,'top',1.9,5);
  for(const [x,y,s,r] of[[1085,150,1.7,.4],[1112,270,1.5,-.2],[690,100,1.4,.5]])SG.pk(x,y,s,r);
  const hx=860,hy=300;SG.puffs(hx-95,hy+120,-250,190,16,48,4);SG.lines(hx-150,hy+46,-.5,6,120,27);SG.gull(1010,78,2.8,33.2,true);SG.hero(hx,hy,4.4,-.3,{face:'roar',edge:2});
  SG.word("Pickle's",330,232,166,{c:SG.TITLE,arc:.05,tilt:.02,e:.24});SG.word('Dash',330,384,184,{c:SG.TITLE,arc:.04,tilt:.02,e:.24});SG.pill('Tiny legs. Mighty snorts.',330,476,32)}
};
SG.V={icon:600,feature:600};
SG.mx=[0,0];SG.my=476;
SG.O={story:{t:33},hunt:{t:40.4}};
