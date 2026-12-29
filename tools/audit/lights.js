/* Counts every vehicle that crosses the stop line of a traffic light, by the colour showing, and every one that drives onto a level crossing more than 4 seconds after its lights start flashing.
   node tools/audit/lights.js [page=/map/] [simulated seconds=900] [hour=16.5]   "red" and "rail" must come back 0. The container train arrives at 09:55 (try hour 9.8). */
const open=require('../wildlife/open');
(async()=>{const o=await open(process.argv[2]||'/map/',undefined,true),p=o.p;await p.waitForTimeout(1500);
const r=await p.evaluate(({S,h})=>{timeMode='manual';manualHour=h;simSpeed=1;const last=new Map(),on=new Map(),shut=new Map(),r={green:0,amber:0,red:0,rail:0,crossed:0,shut:0};const X=[{...TRAINS.XC,q:()=>TRAINS.crossing(trMs)},...FREIGHT.XG.filter(g=>!g.shared).map(g=>({x:g.x,y:g.y,q:()=>g.shut}))];
 for(let t=0;t<S;t+=.05){update(.05);X.forEach(g=>{const c=g.q();if(c&&!shut.has(g)){shut.set(g,t);r.shut++;}if(!c)shut.delete(g);});
  for(const v of[...RTV,...BUSV,...CYC.V]){const f=v.s+v.L/2,q=last.get(v);last.set(v,f);if(q!==undefined&&v.sg)for(const g of v.sg)if(g[1]!=='stop'&&g[0]>=q&&g[0]<f)r[['red','amber','green'][SIG.state(g[1],g[2])]]++;
   const x=v.x+Math.cos(v.a)*v.L/2,y=v.y+Math.sin(v.a)*v.L/2;let m=on.get(v);X.forEach((g,i)=>{const d=Math.abs(x-g.x)+Math.abs(y-g.y);if(d>60)return;const inn=Math.hypot(x-g.x,y-g.y)<5.5;if(!m)on.set(v,m={});if(inn&&!m[i]){r.crossed++;if(shut.has(g)&&t-shut.get(g)>4)r.rail++;}m[i]=inn;});}}return r;},{S:+(process.argv[3]||900),h:+(process.argv[4]||16.5)});
console.log(JSON.stringify(r));await o.close();})();
