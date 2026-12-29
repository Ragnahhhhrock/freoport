/* Checks that everything that drives or rides keeps to the road rules.
   node tools/audit/roadrules.js [page=/map/] [simulated seconds=900] [hour=16.5]
   speeding, red, noStop (rolled through a stop sign) and onCrossing must be 0. onCrossing: a vehicle on a painted crossing while someone is walking on it. barged: drove past someone waiting with room to stop (must be 0). stoodOnCrossing: stopped on top of a crossing for over 2 seconds. longWait: the longest anyone waited at a painted crossing, in seconds.
   idleAtGreen: first at a green light and not moving after 5 seconds with nothing in the way (must be 0). blockedAtGreen counts those rightly held back because the junction ahead has not cleared. */
const open=require('../wildlife/open');
(async()=>{const o=await open(process.argv[2]||'/map/',undefined,true),p=o.p;await p.waitForTimeout(1500);
const r=await p.evaluate(({S,h})=>{timeMode='manual';manualHour=h;simSpeed=1;const r={speeding:0,red:0,noStop:0,onCrossing:0,barged:0,stoodOnCrossing:0,idleAtGreen:0,blockedAtGreen:0,stopped:0,longWait:0,yielded:0,walked:0,lines:0,top:{},at:{}},last=new Map(),slow=new Map(),since=new Map(),gr=new Map(),was=new Map(),seen=new Set(),m0=new Set();const dt=.05,note=(k,v,x)=>{r[k]++;(r.at[k]=r.at[k]||[]).length<6&&r.at[k].push([v.t,Math.round(v.x),Math.round(v.y),...x]);};
 const lim=v=>{let m=0;RT.laneAt(v.x,v.y,6,(q,d)=>{if(q.e.dx*v.hx+q.e.dy*v.hy>.6)m=Math.max(m,q.e.lim);});return m||50;};
 let T=0;for(;T<S;T+=dt){update(dt);const W=[...RTV,...BUSV,...CYC.V];
  SIG.zebs.forEach(z=>{const b=SIG.state(z,0)!==2;if(b&&!since.has(z))since.set(z,T);if(!b)since.delete(z);z.L.forEach(l=>{if(l.held&&!was.get(l))r.walked++;was.set(l,!!l.held);});});
  for(const v of W){const k=v.t,q=v.v*3.6;if(q>(r.top[k]||0))r.top[k]=+q.toFixed(1);
   if(v.v>8&&q>lim(v)+1)note('speeding',v,[+q.toFixed(1),lim(v)]);
   const f=v.s+v.L/2,l=last.get(v);last.set(v,f);let m=slow.get(v);if(!m)slow.set(v,m={});
   if(l!==undefined)for(const g of v.sg||[]){if(g[1]==='stop'){if(!g[2]&&g[0]-f>-.2&&g[0]-f<4&&v.v<.2)m[g[0]]=1;if(!g[2]&&g[0]>=l&&g[0]<f){r.lines++;if(!m[g[0]])note('noStop',v,[]);}continue;}
     if(g[0]>=l&&g[0]<f){const s=SIG.state(g[1],g[2]);if(g[1].zeb){if(s!==2){const w=T-since.get(g[1]);if(w>v.v/(v.B||12)+2.5)note('barged',v,[+w.toFixed(1),+v.v.toFixed(1)]);}}else if(s===0)note('red',v,[]);}
     if(g[1].zeb&&v.v<.2&&g[0]-f>0&&g[0]-f<4&&SIG.state(g[1],0)!==2&&!m['y'+g[0]]){m['y'+g[0]]=1;r.yielded++;}
     if(!g[1].zeb&&g[0]-f>0&&g[0]-f<4&&v.v<.2&&SIG.state(g[1],g[2])===0&&!m['r'+g[0]]){m['r'+g[0]]=1;r.stopped++;}
     if(!g[1].zeb&&g[0]-f>0&&g[0]-f<4&&SIG.state(g[1],g[2])===2&&v.v<.2){const c=(gr.get(v)||0)+dt,b=v.why!=='L'&&v.by;gr.set(v,c);if(b){m.b=T;if(c>5&&!m.w){m.w=1;r.blockedAtGreen++;}}else if(c>5&&T-(m.b||0)>1.5&&!m.i){m.i=1;note('idleAtGreen',v,[v.why]);}}else if(g[0]-f>0&&g[0]-f<4)gr.delete(v);}}
  if(Math.round(T/dt)%10===0)for(const v of[...RTV,...BUSV])if(v.v<.2)for(const z of SIG.zebs)if(!m0.has(v)&&v.wait>2&&v.sg.some(g=>g[1]===z)&&Math.abs((z.x-v.x)*v.hx+(z.y-v.y)*v.hy)<v.L/2+1&&Math.abs((z.x-v.x)*v.hy-(z.y-v.y)*v.hx)<z.h+2){m0.add(v);note('stoodOnCrossing',v,[v.why,v.by&&(v.by.ped?'person':v.by.t),+v.wait.toFixed(1),(z.L.length?'walked':''),'crossing '+((z.x-v.x)*v.hx+(z.y-v.y)*v.hy).toFixed(1)+' m ahead',v.sg.filter(g=>g[1]===z).map(g=>+(g[0]-v.s-v.L/2).toFixed(1)).join()]);}
  for(const g of PEOPLE.L)if(g.L&&g.L.l.zeb&&!g.L.l.sig&&g.L.wait>r.longWait){r.longWait=+g.L.wait.toFixed(1);const z=g.L.l.zeb;r.at.longWait=[Math.round(z.x),Math.round(z.y),W.filter(v=>Math.hypot(v.x-z.x,v.y-z.y)<z.h+8).map(v=>[v.t,((z.x-v.x)*v.hx+(z.y-v.y)*v.hy).toFixed(1),(-(z.x-v.x)*v.hy+(z.y-v.y)*v.hx).toFixed(1),v.why,v.v.toFixed(1)].join(' '))];}
  for(const l of PEOPLE.L)if(l.L&&l.L.on&&l.L.i===1&&l.L.l.zeb){const x=l.x,y=l.y;for(const v of W){const a=(x-v.x)*v.hx+(y-v.y)*v.hy,b=-(x-v.x)*v.hy+(y-v.y)*v.hx;if(Math.abs(a)<v.L/2+.2&&Math.abs(b)<v.W/2){const k=l.x+'';if(!seen.has(v)){seen.add(v);note('onCrossing',v,[]);}}}}
  const yard=(k,v,L)=>{const q=v*3.6;if(q>(r.top[k]||0))r.top[k]=+q.toFixed(1);if(q>L+1)r.speeding++;};movers.forEach(m=>yard('straddle',m.v,30));trucks.forEach(m=>yard('yardTruck',m.v,40));utes.forEach(m=>yard('ute',m.v,40));cars.forEach(m=>yard('quayCar',m.v,30));}
 return{...r,vehicles:RTV.length,want:rtWant(),waiting:RTV.filter(v=>v.wait>5).length,removed:LV.gaveUp,crossings:SIG.zebs.length,walkedOn:SIG.zebs.filter(z=>z.L.length).length,buses:BUSV.length,count};},{S:+(process.argv[3]||900),h:+(process.argv[4]||16.5)});
console.log(JSON.stringify(r));await o.close();})();
