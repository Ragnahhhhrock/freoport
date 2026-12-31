/* Runs the live simulation in headless Chrome and lists every pair of moving things that ever overlaps, plus any vessel found on land.
   node tools/audit/collisions.js [page=/] [simulated seconds=600] [hour of day] [speed]   e.g. node tools/audit/collisions.js / 1800 16.5
   Needs playwright; set CHROME to a Chrome binary if it has none. "res" and "land" must come back empty. A straddle carrier standing over the truck it is serving is left out here and checked by boxes.js. */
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
 await p.goto('http://localhost:'+port+pg+(pg==='/'?'?detail=high':''));return{p,close:async()=>{await b.close();srv.close();}};}};
(async()=>{const[pg,secs,hour,speed]=[process.argv[2]||'/',+(process.argv[3]||600),process.argv[4],+(process.argv[5]||1)];const{p,close}=await L.open(pg,{noraf:true});await p.waitForTimeout(1500);
const r=await p.evaluate(({secs,hour,speed})=>{
 if(hour){timeMode='manual';manualHour=+hour;}simSpeed=speed;
 const D={car:[5.04,2.05],sedan:[5.47,2.06],sedanB:[5.54,2.13],hatch:[4.89,2.00],suv:[5.15,2.07],estate:[5.40,2.06],cruiser:[5.59,2.22],prado:[5.52,2.12],uteR:[6.05,2.08],uteF:[6.12,2.08],uteH:[5.69,2.13],uteT:[5.99,2.11],uteS:[6.20,2.21],ev3:[5.29,2.07],evY:[5.36,2.15],evSL:[5.41,2.16],evAt:[4.99,2.10],evSe:[5.38,2.10],evDo:[4.80,1.98],van:[5.85,2.14],bus:[13.4,2.8],truck:[9,2.6],moto:[2.4,.85],cyclist:[1.95,.7]};
 const art=(t,v,z)=>v.pc.forEach(([k,x,y,a,x0,x1])=>{const m=(x0+x1)/2,px=x+Math.cos(a)*m,py=y+Math.sin(a)*m;V.push(mk(t,px,py,a,x1-x0,2.5,v,z?(rp({px,py,ang:a})||{z:0}).z:0));});let V=[];
 const c=(x,y,a)=>[x,y,Math.cos(a),Math.sin(a)];
 const hit=(A,B)=>{const dx=B.x-A.x,dy=B.y-A.y;if(dx*dx+dy*dy>(A.L+B.L+A.W+B.W)**2/4)return 0;let m=1e9;for(const Q of[A,B])for(const k of[0,1]){const ux=k?-Q.s:Q.c,uy=k?Q.c:Q.s;const d=Math.abs(dx*ux+dy*uy),r=O=>O.L/2*Math.abs(O.c*ux+O.s*uy)+O.W/2*Math.abs(-O.s*ux+O.c*uy);const pen=r(A)+r(B)-d;if(pen<=0)return 0;m=Math.min(m,pen);}return m;};
 const mk=(t,x,y,a,L,W,o,z=0)=>({t,x,y,c:Math.cos(a),s:Math.sin(a),L,W,o,z});
 // where the 3D view puts a road vehicle
 const rp=v=>{let x=v.px,y=v.py;for(const b of BRG){const dx=x-b.g.S[0],dy=y-b.g.S[1],u=dx*b.ex+dy*b.ey;let s=-dx*b.ey+dy*b.ex;const al=Math.abs(Math.cos(v.ang)*b.ex+Math.sin(v.ang)*b.ey)>.75;if(u<b.u0||u>b.u1||!al||Math.abs(s)>b.hw+11)continue;const m=b.hw-(b.g===WALY?6.6:2.6);if(Math.abs(s)>b.hw){if(!onWater(x,y))continue;const k=Math.sign(s)*m;x+=-b.ey*(k-s);y+=b.ex*(k-s);}return{x,y,z:Math.max(0,b.top(u,b.L))};}return onWater(x,y)?null:{x,y,z:0};};
 const three=!!document.getElementById('ov');
 const along=s=>{if(!three||typeof berthY!=='undefined')return 0;const b=s.berth;if(!b||b.sched)return 0;const want=b.side==='N'?QN+s.wid/2+1.6:QS-s.wid/2-1.6;return(want-b.y)*(1-Math.min(1,Math.abs(s.y-b.y)/70))*(Math.abs(s.x-b.x)<40?1:0);};
 const res={},ev={},land={};let steps=0;const active=new Set();let maxShips=0,arr=0,moves={};const jumps={};const lastP=new Map();
 const dt=.05;let fleet='';const team=[],was=new Map();
 for(let t=0;t<secs;t+=dt*speed){update(dt);steps++;
  // the port's own carriers and trucks are permanent: the same ones throughout, never jumping
  if(!team.length)team.push(...movers,...trucks);if(movers.length+trucks.length!==team.length||team.some(m=>!movers.includes(m)&&!trucks.includes(m)))fleet='changed at '+t.toFixed(1);
  team.forEach(m=>{const l=was.get(m);if(l&&Math.hypot(m.x-l[0],m.y-l[1])>dt*speed*42+.3)fleet='jump at '+t.toFixed(1)+' '+[l,m.x,m.y].join();was.set(m,[m.x,m.y]);});
  if(steps%2)continue;
  const W=[];V=[];
  ships.forEach(s=>{W.push(mk(s.d.kind==='sail'?'leeuwin':'ship',s.x,s.y+along(s),s.a||0,s.len,s.wid,s));moves[s.state]=(moves[s.state]||0)+1;});
  anchored.forEach(s=>W.push(mk('anchored',s.x,s.y,s.a,s.len,s.wid,s)));
  tugs.forEach(k=>W.push(mk('tug',k.x,k.y,k.a,29,11.4,k)));if(typeof ferries!=='undefined')ferries.forEach(f=>{if(f.vis)W.push(mk('ferry',f.x,f.y,f.a,f.len,f.wid,f));});boats.forEach(b=>W.push(mk('boat',b.x,b.y,b.a!==undefined?b.a:(b.dx>0?0:Math.PI),b.len,b.len/13*4.2,b)));
  fishBoats.forEach(b=>W.push(mk('moored',b.x,b.y,b.a,b.len,4,b)));
  if(typeof CRAFT!=='undefined')CRAFT.forEach(c=>{if(!(c.delay>0))W.push(mk(c.kind,c.x,c.y,c.a,(c.len+(c.kind==='rwc'?3:0))*1.25,c.wid*1.25,c));});
  if(typeof PLEASURE!=='undefined')PLEASURE.L.forEach(b=>W.push(mk('private',b.x,b.y,b.a,b.len,b.wid,b)));
  W.forEach(q=>{if(q.t==='private'||q.t==='irb'||q.t==='rwc'||q.t==='pwc'||q.t==='tug'||q.t==='boat'||q.t==='ferry'||q.t==='ship'||q.t==='leeuwin'){if(!onWater(q.x,q.y)){land[q.t]=(land[q.t]||0)+1;(land.at=land.at||{})[q.t]=[Math.round(q.x),Math.round(q.y)];}const l=lastP.get(q.o);if(l){const d=Math.hypot(q.x-l[0],q.y-l[1])/(dt*2*speed),da=Math.abs(Math.atan2(Math.sin(Math.atan2(q.s,q.c)-l[2]),Math.cos(Math.atan2(q.s,q.c)-l[2])))/(dt*2*speed);const J=jumps[q.t]||(jumps[q.t]=[0,0]);J[0]=Math.max(J[0],d);J[1]=Math.max(J[1],da);}lastP.set(q.o,[q.x,q.y,Math.atan2(q.s,q.c)]);}});
  RTV.forEach(v=>{if(v.px===undefined)return;if(v.pc)return art(v.dog?'train27':'semi',v,1);const q=rp(v);if(q){const k=PARKING.size(v);V.push(mk(v.t,q.x,q.y,v.ang,...(D[v.m]||D[v.t]).map(n=>v.t==='truck'?n:n*(.9+.1*k)),v,q.z));}});
  if(typeof CYC!=='undefined')CYC.V.forEach(v=>{if(v.g<.5)return;if(onWater(v.px,v.py))land.cyclist=(land.cyclist||0)+1;V.push(mk('cyclist',v.px,v.py,v.ang,...D.cyclist,v,v.z||0));});
  trucks.forEach(k=>art('ytruck',k));
  // a straddle carrier is two rows of wheels with an open middle. Only the truck it is serving may stand in the middle, and never touch the wheels
  movers.forEach(m=>{const c=Math.cos(m.a),s=Math.sin(m.a);for(const e of[-2.35,2.35])V.push(mk('straddle',m.x-s*e,m.y+c*e,m.a,9,.75,m));const q=mk('straddle',m.x,m.y,m.a,9,4,m);q.over=[m.over,m.oldT];V.push(q);});
  utes.forEach(u=>V.push(mk('ute',u.x,u.y,u.a||0,5.27,1.85,u)));cars.forEach(k=>V.push(mk('qcar',k.x,k.y,k.a||0,5.15,2,k)));
  lotSlots.forEach(s=>{if(s.car)V.push(mk('parked',s.x+4,s.y+2,0,5.15,2,s));});
  PARKING.still.forEach(v=>V.push(mk(v.t,v.px,v.py,v.ang,...(D[v.m]||D[v.t]).map(q=>q*(v.t==='truck'?1:.9)),v)));PARKING.S.forEach(s=>s.grp.forEach(p=>{if(p.q&&p.q.on&&!p.io)V.push(mk('person',p.q.x,p.q.y,p.q.a,.3,.5,PEOPLE));}));
  frNow.cars.forEach(c=>V.push(mk('freight',c.x,c.y,c.a,c.k==='loco'?19.6:12.6,2.9,FREIGHT,c.h)));frNow.stackers.forEach(s=>V.push(mk('stacker',s.x,s.y,s.a,8.2,3.9,s)));
  if(typeof pTrains==='function')pTrains().forEach(q=>q.cars.forEach(c=>V.push(mk('train',c.x,c.y,c.a,24,2.9,q,c.h))));
  if(typeof BUSV!=='undefined')BUSV.forEach(v=>{const z=(rp(v)||{z:0}).z,st=inStn(v.px,v.py)?'stnbus':'bus';if(v.ty==='art'){const f=(x,y,a,u)=>[x+Math.cos(a)*u,y+Math.sin(a)*u];V.push(mk(st,...f(v.jx,v.jy,v.ang,5.8),v.ang,12,2.6,v,z),mk(st,...f(v.jx,v.jy,v.ang2,-4.2),v.ang2,7.6,2.6,v,z));}else V.push(mk(st,v.px,v.py,v.ang,14,2.6,v,z));});
  if(typeof PEOPLE!=='undefined')PEOPLE.L.forEach(g=>g.mem.forEach((m,i)=>{if(!m.q||!m.q.on)return;const q=[m.q.x,m.q.y,m.q.a];if(onWater(q[0],q[1])){land.people=(land.people||0)+1;(land.at=land.at||{}).people=[Math.round(q[0]),Math.round(q[1])];}V.push(mk('person',q[0],q[1],q[2],.3,.5,PEOPLE));}));
  if(typeof BUSPAX!=='undefined')BUSPAX.L.forEach(p=>{if(onWater(p.x,p.y))land.people=(land.people||0)+1;if(p.st==='step'||p.st==='off'&&!p.k0)return;if(p.q&&p.q.on)V.push(mk('passenger',p.q.x,p.q.y,p.q.a,.3,.5,PEOPLE));});
  if(typeof RIDERS!=='undefined')RIDERS.at(trMs).forEach(o=>{if(o.in)return;if(o.q&&onWater(o.q.x,o.q.y))land.riders=(land.riders||0)+1;if(o.q&&o.q.on)V.push(mk('rider',o.q.x,o.q.y,o.q.a,.3,.5,RIDERS));}); // train passengers, except while stepping through a door
  const scan=(L,cell)=>{const g=new Map();L.forEach((o,i)=>{const R=(o.L+o.W)/2,x0=Math.floor((o.x-R)/cell),x1=Math.floor((o.x+R)/cell),y0=Math.floor((o.y-R)/cell),y1=Math.floor((o.y+R)/cell);for(let a=x0;a<=x1;a++)for(let b=y0;b<=y1;b++){const k=a*100000+b;let l=g.get(k);if(!l)g.set(k,l=[]);l.push(i);}});const seen=new Set();
   g.forEach(l=>{for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const A=L[l[i]],B=L[l[j]];if(A.o===B.o||A.over&&A.over.includes(B.o)||B.over&&B.over.includes(A.o)||Math.abs(A.z-B.z)>3.5)continue;const kk=Math.min(l[i],l[j])*20000+Math.max(l[i],l[j]);if(seen.has(kk))continue;seen.add(kk);const m=hit(A,B);if(m>.05){const n=[A.t,B.t].sort().join('|'),R=res[n]||(res[n]={frames:0,max:0});R.frames++;if(m>R.max){R.max=+m.toFixed(2);R.at=[Math.round(A.x),Math.round(A.y),+t.toFixed(1),A.o.mode||A.o.state||'',B.o.mode||B.o.state||''];}
     let s=ev[n]||(ev[n]=new WeakMap());let q=s.get(A.o);if(!q)s.set(A.o,q=new WeakMap());if(!q.has(B.o)){q.set(B.o,1);R.pairs=(R.pairs||0)+1;}}}});};
  scan(W,120);scan(V,24);
 }
 return{waiting:typeof BUSPAX!=='undefined'?BUSPAX.waiting:0,people:typeof PEOPLE!=='undefined'?PEOPLE.heads:0,strip:RTV.filter(v=>v.px>-60&&v.px<20&&v.py>860&&v.py<1170).length,res,land,jumps,moves,rtv:RTV.length,motos:RTV.filter(v=>v.t==='moto').length,cyclists:typeof CYC!=='undefined'?[CYC.V.length,CYC.want(),CYC.V.filter(v=>v.wait>5).length]:0,want:rtWant(),steps,removed:LV.gaveUp,clearedForTrain:LV.cleared||0,boxes:RTV.filter(v=>v.plan).length,wantBoxes:rtWantBox(),trains:RTV.filter(v=>v.dog).length,stops:RTV.filter(v=>v.wait>5).length,tph:tugs.map(t=>t.ph).join(),straddles:movers.length,trucksStuck:trucks.filter(m=>m.wait>240).length,fleet,straddleWait:Math.round(Math.max(...movers.map(m=>m.then?m.wait:0))),lifts:cranes.map(c=>Math.round(c.q)),trucks:trucks.length,count,buses:typeof BUSV!=='undefined'?BUSV.length:0,busLate:typeof BUSV!=='undefined'?BUSV.filter(v=>v.wait>10).length:0,lag:typeof ferries!=='undefined'?ferries.map(f=>Math.round((f.lag||0)/1e3)):0,done:window.__n};},{secs,hour,speed});
console.log(JSON.stringify(r,null,1).replace(/\n\s{3,}/g,' '));await close();})();
