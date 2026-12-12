window.SG={
 stage(W0,H0,V,fn,o={}){const c=document.createElement('canvas');c.width=W0;c.height=H0;const k=c.getContext('2d',{alpha:false});const keep=[ctx,LW,TOP,K,dpr,W,H,scrollX,t,score,skyS,state,daily,W8,egg,zBlend];
  ctx=k;const sc=H0/V;LW=W0/sc;TOP=V-600;K=sc;dpr=1;W=W0;H=H0;daily=false;skyS=0;score=0;state='play';zBlend=1;jars=[];pks=[];gulls=[];parts=[];texts=[];rain=null;cat=null;thief=null;toy=null;pill=null;power=0;hurtT=0;shake=0;flash=0;hasToy=false;
  t=o.t??33;scrollX=20000+(o.sx??1400);k.setTransform(sc,0,0,sc,0,sc*TOP);k.lineCap='butt';
  try{fn({sc,T:-TOP,B:600})}finally{[ctx,LW,TOP,K,dpr,W,H,scrollX,t,score,skyS,state,daily,W8,egg,zBlend]=keep}return c},
 scene(id,o={}){const z=zoneIndex(id);zone=prevZone=z;zAt[z]=scrollX-(o.sx??1400);const on=o.eggs||[];egg=i=>on.includes(i);ctx.save();bgZ(z);ctx.restore();ctx.save();groundZ(z);ctx.restore();ctx.globalAlpha=1;ctx.lineCap='butt'},
 wear(w){const a={...WEAR0,...w};W8={bank:0,owned:new Set(Object.values(a).filter(Boolean)),wear:a}},
 pug(x,y,s,rot,o={}){this.wear(o.wear||{});ctx.save();ctx.translate(x,y);ctx.scale(s,s);drawPickle(0,0,rot,o.up?.05:.3,!!o.tongue,false);ctx.restore()}
};
