window.SG={
 stage(W0,H0,V,fn,o={}){const c=document.createElement('canvas');c.width=W0;c.height=H0;const k=c.getContext('2d',{alpha:false});const keep=[ctx,LW,TOP,K,dpr,W,H,scrollX,t,score,skyS,state,daily,W8,egg,zBlend];
  ctx=k;const sc=H0/V;LW=W0/sc;TOP=V-600;K=sc;dpr=1;W=W0;H=H0;daily=false;skyS=0;score=0;state='play';zBlend=1;jars=[];pks=[];gulls=[];parts=[];texts=[];rain=null;cat=null;thief=null;toy=null;pill=null;power=0;hurtT=0;shake=0;flash=0;hasToy=false;
  t=o.t??33;scrollX=20000+(o.sx??1400);k.setTransform(sc,0,0,sc,0,sc*TOP);k.lineCap='butt';
  try{fn({sc,T:-TOP,B:600})}finally{[ctx,LW,TOP,K,dpr,W,H,scrollX,t,score,skyS,state,daily,W8,egg,zBlend]=keep}return c},
 scene(id,o={}){const z=zoneIndex(id);zone=prevZone=z;zAt[z]=scrollX-(o.sx??1400);const on=o.eggs||[];egg=i=>on.includes(i);ctx.save();bgZ(z);ctx.restore();ctx.save();groundZ(z);ctx.restore();ctx.globalAlpha=1;ctx.lineCap='butt'},
 wear(w){const a={...WEAR0,...w};W8={bank:0,owned:new Set(Object.values(a).filter(Boolean)),wear:a}},
 pug(x,y,s,rot,o={}){this.wear(o.wear||{});ctx.save();ctx.translate(x,y);ctx.scale(s,s);drawPickle(0,0,rot,o.up?.05:.3,!!o.tongue,false);ctx.restore()}
};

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
