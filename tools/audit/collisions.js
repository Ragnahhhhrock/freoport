/* Runs the live simulation in headless Chrome and lists every pair of moving things that ever overlaps, plus any vessel found on land.
   node tools/audit/collisions.js [page=/] [simulated seconds=600] [hour of day] [speed]   e.g. node tools/audit/collisions.js / 1800 16.5
   Needs playwright; set CHROME to a Chrome binary if it has none. "res" and "land" must come back empty. */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=path.join(__dirname,'../..');
const L={open:async(pg,opt={})=>{
 const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
  r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(0);
 const port=srv.address().port;
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:opt.vp||{width:1300,height:760}});p.on('pageerror',e=>console.log('PAGEERR',e.message));
 await p.route(u=>!u.href.startsWith('http://localhost'),r=>r.abort());
 if(opt.noraf)await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
 await p.goto('http://localhost:'+port+pg);return{p,close:async()=>{await b.close();srv.close();}};}};
(async()=>{const[pg,secs,hour,speed]=[process.argv[2]||'/',+(process.argv[3]||600),process.argv[4],+(process.argv[5]||1)];const{p,close}=await L.open(pg,{noraf:true});await p.waitForTimeout(1500);
const r=await p.evaluate(({secs,hour,speed})=>{
 if(hour){timeMode='manual';manualHour=+hour;}simSpeed=speed;
 const D={car:[5.04,2.05],uteR:[5.95,2.1],uteT:[5.95,2.1],van:[5.85,2.14],bus:[13.4,2.8],truck:[9,2.6]};
 const art=(t,v,z)=>v.pc.forEach(([k,x,y,a,x0,x1])=>{const m=(x0+x1)/2,px=x+Math.cos(a)*m,py=y+Math.sin(a)*m;V.push(mk(t,px,py,a,x1-x0,2.5,v,z?(rp({px,py,ang:a})||{z:0}).z:0));});let V=[];
 const c=(x,y,a)=>[x,y,Math.cos(a),Math.sin(a)];
 const hit=(A,B)=>{const dx=B.x-A.x,dy=B.y-A.y;if(dx*dx+dy*dy>(A.L+B.L+A.W+B.W)**2/4)return 0;let m=1e9;for(const Q of[A,B])for(const k of[0,1]){const ux=k?-Q.s:Q.c,uy=k?Q.c:Q.s;const d=Math.abs(dx*ux+dy*uy),r=O=>O.L/2*Math.abs(O.c*ux+O.s*uy)+O.W/2*Math.abs(-O.s*ux+O.c*uy);const pen=r(A)+r(B)-d;if(pen<=0)return 0;m=Math.min(m,pen);}return m;};
 const mk=(t,x,y,a,L,W,o,z=0)=>({t,x,y,c:Math.cos(a),s:Math.sin(a),L,W,o,z});
 // where the 3D view puts a road vehicle
 const rp=v=>{let x=v.px,y=v.py;for(const b of BRG){const dx=x-b.g.S[0],dy=y-b.g.S[1],u=dx*b.ex+dy*b.ey;let s=-dx*b.ey+dy*b.ex;const al=Math.abs(Math.cos(v.ang)*b.ex+Math.sin(v.ang)*b.ey)>.75;if(u<b.u0||u>b.u1||!al||Math.abs(s)>b.hw+11)continue;const m=b.hw-(b.g===WALY?6.6:2.6);if(Math.abs(s)>b.hw){if(!onWater(x,y))continue;const k=Math.sign(s)*m;x+=-b.ey*(k-s);y+=b.ex*(k-s);}return{x,y,z:Math.max(0,b.top(u,b.L))};}return onWater(x,y)?null:{x,y,z:0};};
 const three=!!document.getElementById('ov');
 const along=s=>{if(!three||typeof berthY!=='undefined')return 0;const b=s.berth;if(!b||b.sched)return 0;const want=b.side==='N'?QN+s.wid/2+1.6:QS-s.wid/2-1.6;return(want-b.y)*(1-Math.min(1,Math.abs(s.y-b.y)/70))*(Math.abs(s.x-b.x)<40?1:0);};
 const res={},ev={},land={};let steps=0;const active=new Set();let maxShips=0,arr=0,moves={};const jumps={};const lastP=new Map();
 const dt=.05,pv=new Map(),fleet={},edge=(x,y)=>Math.hypot(x-1465,y-1790)<90||Math.hypot(x-2513,y+672)<90;
 for(let t=0;t<secs;t+=dt*speed){update(dt);steps++;if(steps%2)continue;
  const W=[];V=[];
  ships.forEach(s=>{W.push(mk(s.d.kind==='sail'?'leeuwin':'ship',s.x,s.y+along(s),s.a||0,s.len,s.wid,s));moves[s.state]=(moves[s.state]||0)+1;});
  anchored.forEach(s=>W.push(mk('anchored',s.x,s.y,s.a,s.len,s.wid,s)));
  tugs.forEach(k=>W.push(mk('tug',k.x,k.y,k.a,29,11.4,k)));if(typeof ferries!=='undefined')ferries.forEach(f=>{if(f.vis)W.push(mk('ferry',f.x,f.y,f.a,f.len,f.wid,f));});boats.forEach(b=>W.push(mk('boat',b.x,b.y,b.a!==undefined?b.a:(b.dx>0?0:Math.PI),b.len,b.len/13*4.2,b)));
  fishBoats.forEach(b=>W.push(mk('moored',b.x,b.y,b.a,b.len,4,b)));
  if(typeof CRAFT!=='undefined')CRAFT.forEach(c=>{if(!(c.delay>0))W.push(mk(c.kind,c.x,c.y,c.a,(c.len+(c.kind==='rwc'?3:0))*1.25,c.wid*1.25,c));});
  W.forEach(q=>{if(q.t==='irb'||q.t==='rwc'||q.t==='pwc'||q.t==='tug'||q.t==='boat'||q.t==='ferry'||q.t==='ship'||q.t==='leeuwin'){if(!onWater(q.x,q.y)){land[q.t]=(land[q.t]||0)+1;(land.at=land.at||{})[q.t]=[Math.round(q.x),Math.round(q.y)];}const l=lastP.get(q.o);if(l){const d=Math.hypot(q.x-l[0],q.y-l[1])/(dt*2*speed),da=Math.abs(Math.atan2(Math.sin(Math.atan2(q.s,q.c)-l[2]),Math.cos(Math.atan2(q.s,q.c)-l[2])))/(dt*2*speed);const J=jumps[q.t]||(jumps[q.t]=[0,0]);J[0]=Math.max(J[0],d);J[1]=Math.max(J[1],da);}lastP.set(q.o,[q.x,q.y,Math.atan2(q.s,q.c)]);}});
  // port vehicles are permanent: the same ones all the time, moving without a jump, and container trucks come and go only at the edge of the model
  {const now=[...movers,...trucks,...RTV.filter(v=>v.plan)],K=new Set(now),r=dt*2*speed;now.forEach(o=>{const l=pv.get(o),k=o.plan?'boxtruck':o.A?'yardtruck':'straddle',x=o.px??o.x,y=o.py??o.y;if(l){const d=Math.hypot(x-l[0],y-l[1]);const f=fleet[k]||(fleet[k]={top:0,wait:0});f.top=Math.max(f.top,+(d/r).toFixed(1));f.wait=Math.max(f.wait,Math.round(o.leg===false||o.state==='park'?0:o.wait));}else if(t>1&&!edge(x,y)){(fleet.at=fleet.at||[]).push([k,'+',Math.round(x),Math.round(y),Math.round(t)]);}pv.set(o,[x,y,k]);});
   pv.forEach((l,o)=>{if(!K.has(o)){pv.delete(o);if(!edge(l[0],l[1]))(fleet.at=fleet.at||[]).push([l[2],'-',Math.round(l[0]),Math.round(l[1]),Math.round(t),Math.round(o.wait)]);}});}
  RTV.forEach(v=>{if(v.px===undefined)return;if(v.pc)return art(v.dog?'train27':'semi',v,1);const q=rp(v);if(q)V.push(mk(v.t,q.x,q.y,v.ang,...(D[v.m]||D[v.t]),v,q.z));});
  trucks.forEach(k=>art('ytruck',k));
  movers.forEach(m=>V.push(mk('straddle',m.x,m.y,m.a,9,5.4,m)));
  utes.forEach(u=>V.push(mk('ute',u.x,u.y,u.a||0,5.2,2.1,u)));cars.forEach(k=>V.push(mk('qcar',k.x,k.y,k.a||0,5.04,2.02,k)));
  lotSlots.forEach(s=>{if(s.car)V.push(mk('parked',s.x+4,s.y+2,0,5.04,2.02,s));});
  if(train&&FREIGHT)for(let i=0;i<train.n;i++){const s=train.x-i*19.5;if(s<0||s>FREIGHT.len)continue;const q=routeAt(FREIGHT,s);V.push(mk('freight',q.x,q.y,q.a,19,2.9,train));}
  if(typeof pTrains==='function')pTrains().forEach(q=>q.cars.forEach(c=>V.push(mk('train',c.x,c.y,c.a,24,2.9,q,c.h))));
  if(typeof BUSV!=='undefined')BUSV.forEach(v=>{const z=(rp(v)||{z:0}).z,st=inStn(v.px,v.py)?'stnbus':'bus';if(v.ty==='art'){const f=(x,y,a,u)=>[x+Math.cos(a)*u,y+Math.sin(a)*u];V.push(mk(st,...f(v.jx,v.jy,v.ang,5.8),v.ang,12,2.6,v,z),mk(st,...f(v.jx,v.jy,v.ang2,-4.2),v.ang2,7.6,2.6,v,z));}else V.push(mk(st,v.px,v.py,v.ang,14,2.6,v,z));});
  if(typeof PEOPLE!=='undefined')PEOPLE.L.forEach(g=>g.mem.forEach((m,i)=>{const q=PEOPLE.member(g,i);if(onWater(q[0],q[1])){land.people=(land.people||0)+1;(land.at=land.at||{}).people=[Math.round(q[0]),Math.round(q[1])];}V.push(mk('person',q[0],q[1],q[2],.3,.5,PEOPLE));}));
  if(typeof RIDERS!=='undefined')RIDERS.at(trMs).forEach(o=>{if(o.in)return;if(onWater(o.x,o.y))land.riders=(land.riders||0)+1;V.push(mk('rider',o.x,o.y,o.a,.3,.5,RIDERS));}); // train passengers, except while stepping through a door
  const scan=(L,cell)=>{const g=new Map();L.forEach((o,i)=>{const R=(o.L+o.W)/2,x0=Math.floor((o.x-R)/cell),x1=Math.floor((o.x+R)/cell),y0=Math.floor((o.y-R)/cell),y1=Math.floor((o.y+R)/cell);for(let a=x0;a<=x1;a++)for(let b=y0;b<=y1;b++){const k=a*100000+b;let l=g.get(k);if(!l)g.set(k,l=[]);l.push(i);}});const seen=new Set();
   g.forEach(l=>{for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const A=L[l[i]],B=L[l[j]];if(A.o===B.o||Math.abs(A.z-B.z)>3.5)continue;const kk=Math.min(l[i],l[j])*20000+Math.max(l[i],l[j]);if(seen.has(kk))continue;seen.add(kk);const m=hit(A,B);if(m>.05){const n=[A.t,B.t].sort().join('|'),R=res[n]||(res[n]={frames:0,max:0});R.frames++;if(m>R.max){R.max=+m.toFixed(2);R.at=[Math.round(A.x),Math.round(A.y),+t.toFixed(1),A.o.mode||A.o.state||'',B.o.mode||B.o.state||''];}
     let s=ev[n]||(ev[n]=new WeakMap());let q=s.get(A.o);if(!q)s.set(A.o,q=new WeakMap());if(!q.has(B.o)){q.set(B.o,1);R.pairs=(R.pairs||0)+1;}}}});};
  scan(W,120);scan(V,24);
 }
 return{fleet,people:typeof PEOPLE!=='undefined'?PEOPLE.heads:0,strip:RTV.filter(v=>v.px>-60&&v.px<20&&v.py>860&&v.py<1170).length,res,land,jumps,moves,rtv:RTV.length,want:rtWant(),steps,removed:LV.gaveUp,boxes:RTV.filter(v=>v.plan).length,wantBoxes:rtWantBox(),trains:RTV.filter(v=>v.dog).length,stops:RTV.filter(v=>v.wait>5).length,tph:tugs.map(t=>t.ph).join(),q:moverQ.length,trucks:trucks.length,count,buses:typeof BUSV!=='undefined'?BUSV.length:0,busLate:typeof BUSV!=='undefined'?BUSV.filter(v=>v.wait>10).length:0,lag:typeof ferries!=='undefined'?ferries.map(f=>Math.round((f.lag||0)/1e3)):0,done:window.__n};},{secs,hour,speed});
console.log(JSON.stringify(r,null,1).replace(/\n\s{3,}/g,' '));await close();})();
