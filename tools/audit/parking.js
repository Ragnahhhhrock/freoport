/* Checks cars and trucks parking, and the people getting in and out of them (parking.js).
   node tools/audit/parking.js [page=/map/] [simulated seconds=1800] [hour=11]
   hits: a parked, arriving or leaving vehicle touching another one, a building or a person. popped: a vehicle or a person that appeared, vanished or jumped. door: a vehicle moving with a door open or somebody still getting in or out.
   stuck: a bay that has been busy for over 5 minutes (a car may take 10 to get there through the traffic, and a truck 15 to drive in from the edge of the model). All four must be empty. done counts what happened: every kind should be well above 0. */
const open=require('../wildlife/open');
(async()=>{const o=await open(process.argv[2]||'/map/',undefined,true),p=o.p;p.setDefaultTimeout(0);await p.waitForTimeout(1500);
const r=await p.evaluate(({S,h})=>{timeMode='manual';manualHour=h;simSpeed=1;const P=PARKING,hits={},popped=[],door=new Set(),stuck={},done={},was=new Map(),pos=new Map(),fp=new Map(),dt=.05;let T=0,n=0;
 const hull=(v,k=1)=>({x:v.px,y:v.py,a:v.ang,c:Math.cos(v.ang),s:Math.sin(v.ang),l:(v.t==='truck'?4.5:2.55)*k,w:(v.t==='truck'?1.3:1.02)*k});
 const meet=(A,B)=>{const dx=B.x-A.x,dy=B.y-A.y;if(dx*dx+dy*dy>(A.l+A.w+B.l+B.w)**2)return false;for(const Q of[A,B])for(const e of[0,1]){const ux=e?-Q.s:Q.c,uy=e?Q.c:Q.s,r=O=>O.l*Math.abs(O.c*ux+O.s*uy)+O.w*Math.abs(-O.s*ux+O.c*uy);if(Math.abs(dx*ux+dy*uy)>r(A)+r(B))return false;}return true;};
 for(;T<S;T+=dt,n++){update(dt);
  for(const s of P.S){const l=was.get(s);if(l&&l!==s.st)done[l+' > '+s.st]=(done[l+' > '+s.st]||0)+1;was.set(s,s.st);const same=l===s.st,busy=!['empty','parked','call'].includes(s.st);if(busy&&s.t>(s.kind==='truck'&&s.st==='coming'?1500:s.st==='coming'?600:300))stuck[s.kind+' '+s.i]=s.st+' '+Math.round(s.t);
   if(s.v&&s.st!=='coming'&&s.st!=='go'){const v=s.v,q=pos.get(v);if(q&&q[2]===n-1&&Math.hypot(v.px-q[0],v.py-q[1])>.6)popped.push([v.t,Math.round(v.px),Math.round(v.py),s.st]);if(q&&same&&Math.hypot(v.px-q[0],v.py-q[1])>.002&&(s.dr.some(d=>d>0)||s.grp.length))door.add(s.i+' '+s.st);}
   if(s.v&&s.v.px!==undefined)pos.set(s.v,[s.v.px,s.v.py,n]);
   for(const p of s.grp)if(p.q&&p.q.on){const q=fp.get(p);if(q&&q[2]===n-1&&Math.hypot(p.q.x-q[0],p.q.y-q[1])>.4)popped.push(['person',Math.round(p.q.x),Math.round(p.q.y),s.st]);fp.set(p,[p.q.x,p.q.y,n]);}}
  if(n%4)continue;const L=[...P.still.map(v=>[v,hull(v,.92)]),...RTV.filter(v=>P.inLot(v)).map(v=>[v,hull(v)])],R=[...RTV,...BUSV].filter(v=>v.px!==undefined&&!P.inLot(v)).map(v=>[v,{...hull(v),l:v.L*.41,w:v.t==='bus'?1.4:v.W*.44}]),note=(k,v)=>{hits[k]=hits[k]||[0,Math.round(v.px),Math.round(v.py),+T.toFixed(1)];hits[k][0]++;};
  const X=xSlots.filter(s=>s.car).map(s=>({x:s.x+4,y:s.y+2,c:Math.cos(s.a),s:Math.sin(s.a),l:2.3,w:.92}));
  L.forEach(([v,A],i)=>{for(let j=i+1;j<L.length;j++)if(meet(A,L[j][1]))note(v.t+' and parked '+L[j][0].t,v);for(const[w,B]of R)if(meet(A,B))note(v.t+' and '+w.t+' on the road',v);
   if(v.v>0){for(const B of X)if(Math.abs(B.x-A.x)<9&&Math.abs(B.y-A.y)<9&&meet(A,B))note(v.t+' and a car in the next bay',v);for(const e of[-1,1])for(const f of[-1,1])if(inBld(A.x+A.c*A.l*e-A.s*A.w*f,A.y+A.s*A.l*e+A.c*A.w*f))note(v.t+' and a building',v);}
   for(const q of SPACE.list)if(q.on&&!q.l){const x=q.x-A.x,y=q.y-A.y,a=Math.abs(x*A.c+y*A.s),b=Math.abs(-x*A.s+y*A.c);if(a<A.l+.12&&b<A.w+.12){const g=PEOPLE.L.find(g=>g.mem.some(m=>m.q===q));note(v.t+' and a person'+(v.v>0?', moving':'')+(g?' on the footpath':''),v);}}});}
 return{hits,popped:popped.slice(0,12),door:[...door],stuck,done,bays:P.S.length,parkedNow:P.S.filter(s=>s.v&&s.st!=='coming'&&s.st!=='go').length};},{S:+(process.argv[3]||1800),h:+(process.argv[4]||11)});
console.log(JSON.stringify(r,null,1));await o.close();process.exit(Object.keys(r.hits).length||r.popped.length||r.door.length||Object.keys(r.stuck).length?1:0);})();
