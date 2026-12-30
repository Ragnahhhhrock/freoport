/* Watches every container in the port and checks that it obeys gravity: a box is always held by a crane or a straddle carrier, or standing on the ground, a trailer, the ship or another box.
   node tools/audit/boxes.js [page=/] [simulated seconds=1800] [hour of day]   e.g. node tools/audit/boxes.js / 1800 16.5
   Needs playwright; set CHROME to a Chrome binary if it has none. "bad" must come back empty:
     jump     a box moved faster than the machine holding it can
     dropped  a carrier let go of a box, or took hold of one, that was not exactly under its spreader and at its height
     passed   a carried box or a spreader went through a stack, a carrier's legs did, or a carrier went through a light mast
     lost     a box appeared or disappeared in the yard
     moved    a truck moved while a carrier was over it */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'../..');
(async()=>{const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
  r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(0);
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();p.on('pageerror',e=>console.log('PAGEERR',e.message));
await p.route(u=>!u.href.startsWith('http://localhost'),r=>r.abort());await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
const[pg,secs,hour]=[process.argv[2]||'/',+(process.argv[3]||1800),process.argv[4]];await p.goto('http://localhost:'+srv.address().port+pg+(pg==='/'?'?detail=high':''));await p.waitForTimeout(1500);
console.log(JSON.stringify(await p.evaluate(({secs,hour})=>{
  if(hour){timeMode='manual';manualHour=+hour;}simSpeed=1;const bad={},note=(k,t,...a)=>{const o=bad[k]||(bad[k]={n:0,first:[+t.toFixed(1),...a]});o.n++;};
  const dt=.05,was=new Map(),mv=new Map(),done={yardPut:0,yardTake:0,wharf:0,truckOn:0,truckOff:0},sum={wait:0,n:0,max:0},stood=new Map();update(dt);
  // where every box is: [holder, x, y, height of its underside]
  const all=()=>{const M=new Map();blocks.forEach(bl=>bl.S.forEach((r,i)=>r.forEach((k,s)=>k.b.forEach((o,t)=>{if(!o.length)M.set(o,['stack',rowX(bl,i),placeY(bl,s),lev(t),k]);}))));
    trucks.forEach(t=>{if(t.loaded){const q=bedOf(t);M.set(t.bx,['truck',q.x,q.y,BED,t]);}});cranes.forEach(c=>{if(c.pad)M.set(c.pad,['wharf',c.cx,PADY,lev(0),c]);if(c.box)M.set(c.box,['crane',0,0,0,c]);});movers.forEach(m=>{if(m.box)M.set(m.box,['carrier',m.x,m.y,m.h,m]);});
    RAIL.cols.forEach(q=>q.st.forEach((o,t)=>M.set(o,['siding',q.x,q.y,.12+t*2.6,q])));RAIL.cars.forEach((o,i)=>{if(o)M.set(o,['wagon',FREIGHT.SL[i].x,FREIGHT.SL[i].wy,1.44,i]);});RAIL.S.forEach(s=>{if(s.u)M.set(s.u,['stacker',s.x+Math.cos(s.a)*s.reach,s.y+Math.sin(s.a)*s.reach,s.h+.12,s]);});return M;};
  const lifts=q=>q==='carrier'||q==='stacker'; // the machines that may take hold of a box or let it go
  const cols=new Map();blocks.forEach(bl=>bl.S.forEach((r,i)=>r.forEach((k,s)=>{const x=rowX(bl,i),key=Math.floor(x/10);if(!cols.has(key))cols.set(key,[]);cols.get(key).push([x,placeY(bl,s),k]);})));
  const masts=poles.filter(q=>q.x>0&&q.x<1400&&q.y>TL&&q.y<QN);for(const q of masts)blocks.forEach(bl=>bl.S.forEach((r,i)=>r.forEach((k,s)=>{if(Math.abs(q.x-rowX(bl,i))<1.4&&Math.abs(q.y-placeY(bl,s))<6.3)note('passed',0,'mast in stack',q.x,q.y);})));
  // two flat boxes, the second one square to the map
  const hit=(x,y,a,hl,hw,X,Y,HL,HW)=>{const c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),dx=X-x,dy=Y-y,u=dx*Math.cos(a)+dy*Math.sin(a),v=dy*Math.cos(a)-dx*Math.sin(a);return Math.abs(dx)<HL+hl*c+hw*s&&Math.abs(dy)<HW+hl*s+hw*c&&Math.abs(u)<hl+HL*c+HW*s&&Math.abs(v)<hw+HL*s+HW*c;};
  let old=all();const n0=[...old.values()].length;let lifts0=cranes.map(c=>c.q);
  for(let t=0;t<secs;t+=dt){update(dt);const now=all();
    for(const[o,q]of now){const w=old.get(o);if(!w){if(q[0]!=='crane'&&!(q[0]==='wagon'&&RAIL.cars.filter(b=>b&&b.arr).length>30))note('lost',t,'new in '+q[0]);continue;}
      if(q[0]==='crane'||w[0]==='crane'){if(q[0]!==w[0]&&q[0]!=='wharf'&&w[0]!=='wharf')note('dropped',t,w[0]+' to '+q[0]);continue;}
      const d=Math.hypot(q[1]-w[1],q[2]-w[2]),h=Math.abs(q[3]-w[3]);
      if(q[4]!==w[4]){if(!lifts(q[0])&&!lifts(w[0]))note('jump',t,w[0]+' to '+q[0]);else if(d>.35||h>.12)note('dropped',t,w[0]+' to '+q[0],+d.toFixed(2),+h.toFixed(2));
        if(q[0]==='stack'){done.yardPut++;if(q[4].b.length>3)note('dropped',t,'four high');}else if(q[0]==='truck')done.truckOn++;else if(w[0]==='stack')done.yardTake++;else if(w[0]==='truck')done.truckOff++;else if(q[0]==='siding')done.siding=(done.siding||0)+1;else if(q[0]==='wagon'||w[0]==='wagon')done.wagon=(done.wagon||0)+1;else done.wharf++;}
      else if(d>15*dt||h>2*dt)note('jump',t,q[0],+d.toFixed(2),+h.toFixed(2));}
    for(const[o,w]of old)if(!now.has(o)&&w[0]!=='crane'&&w[0]!=='wagon')note('lost',t,'gone from '+w[0]);
    old=now;
    movers.forEach(m=>{const near=[];for(let k=Math.floor((m.x-14)/10);k<=Math.floor((m.x+14)/10);k++)(cols.get(k)||[]).forEach(q=>{if(q[2].b.length&&Math.abs(q[1]-m.y)<14)near.push(q);});
      for(const[x,y,k]of near){const top=lev(k.b.length)-.03,low=m.box?m.h:m.h+2.59;if(low<top-.02&&hit(m.x,m.y,m.a,6.1,1.22,x,y,1.22,6.1))note('passed',t,m.box?'box':'spreader',Math.round(m.x),Math.round(m.y),+(top-low).toFixed(2));
        for(const s of[-2.35,2.35])if(hit(m.x-Math.sin(m.a)*s,m.y+Math.cos(m.a)*s,m.a,4.4,.375,x,y,1.22,6.1))note('passed',t,'legs',Math.round(m.x),Math.round(m.y),+m.a.toFixed(2));}
      for(const q of masts)if(Math.abs(q.x-m.x)<9&&Math.abs(q.y-m.y)<9&&hit(m.x,m.y,m.a,m.box?6.1:4.4,2.75,q.x,q.y,.35,.35))note('passed',t,'light mast',Math.round(q.x),Math.round(q.y));
      if(m.over){const q=bedOf(m.over),off=Math.abs((m.x-q.x)*Math.sin(q.a)-(m.y-q.y)*Math.cos(q.a));if(Math.abs(Math.sin(m.a-q.a))<.2&&Math.hypot(m.x-q.x,m.y-q.y)<14&&off>.5&&off<4.2)note('passed',t,'legs through truck',+off.toFixed(2));if(m.y<QN-50&&m.over.state==='stop'){const l=mv.get(m.over);if(l&&l[2]===m&&Math.hypot(l[0]-m.over.x,l[1]-m.over.y)>.001)note('moved',t);mv.set(m.over,[m.over.x,m.over.y,m]);}else if(m.y<QN-50)note('moved',t,m.over.state);}else mv.forEach((l,k)=>{if(l[2]===m)mv.delete(k);});});
    trucks.forEach(k=>{if(k.state==='stop')stood.set(k,(stood.get(k)||0)+dt);else if(stood.get(k)){const w=stood.get(k);sum.n++;sum.wait+=w;sum.max=Math.max(sum.max,w);stood.set(k,0);}});}
  return{bad,done,truckStops:sum.n,meanStop:Math.round(sum.wait/(sum.n||1)),longestStop:Math.round(Math.max(sum.max,...stood.values())),cranes:cranes.map((c,i)=>[c.b.id,Math.round((c.q-lifts0[i])*10)/10]),ships:ships.map(s=>[s.berth.id,s.state,s.mode,+s.load.toFixed(2)]),stuck:movers.filter(m=>m.wait>60).map(m=>[m.c?'q':'t',m.at,Math.round(m.wait),m.why,Math.round(m.x),Math.round(m.y),m.by&&m.by.at||m.by&&m.by.state,m.by&&Math.round(m.by.x||0),m.by&&Math.round(m.by.y||0),m.by&&Math.round(m.by.wait||0)]),trucks:trucks.map(m=>[m.state,Math.round(m.wait),m.why,Math.round(m.x),Math.round(m.y),m.done,!!m.sv,m.by&&[m.by.at||m.by.state,Math.round(m.by.x||0),Math.round(m.by.y||0)]].join(' ')),carriers:movers.map(m=>(m.c?'q':'t')+':'+m.at+(m.box?'+box':'')),boxes:[n0,old.size]};
},{secs,hour})));await b.close();srv.close();})();
