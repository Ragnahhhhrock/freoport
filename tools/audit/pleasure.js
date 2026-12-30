/* Runs the private boats (pleasure.js) with the ships, tugs and ferries, and checks that they keep the rules.
   node tools/audit/pleasure.js [simulated seconds=10800] [hour of day=11] [days from today=0]
   "hits" (hulls that overlap), "land", "piers" (closer than 1 m to a bridge pier or fender), "fast" (over 8 knots inside the moles), "ships" (in the basin while a ship moves there) and "stuck" (no progress for 15 minutes, or 45 while waiting for ships) must be empty. */
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'../..');
(async()=>{const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(0);
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']}),p=await b.newPage();p.on('pageerror',e=>console.log('PAGEERR',e.message));await p.route(u=>!u.href.startsWith('http://localhost'),r=>r.abort());
await p.addInitScript(d=>{window.requestAnimationFrame=()=>0;const R=Date,o=d*864e5;window.Date=class extends R{constructor(...a){a.length?super(...a):super(R.now()+o);}static now(){return R.now()+o;}};},+(process.argv[4]||0));
await p.goto('http://localhost:'+srv.address().port+'/map/');await p.waitForTimeout(1500);
console.log(JSON.stringify(await p.evaluate(({secs,hour})=>{timeMode='manual';manualHour=hour;simSpeed=1;const hits={},land={},piers={},fast={},shipsIn={},stuck=[],kinds={},done={out:0,in:0},dt=.05,PL=PLEASURE.L;let n=0,most=0,sum=0,basin=0,calls=0,masts=0;
  const P=[],pier=(g,L,u,v,l,w)=>{const ex=(g.N[0]-g.S[0])/Math.hypot(g.N[0]-g.S[0],g.N[1]-g.S[1]),ey=(g.N[1]-g.S[1])/Math.hypot(g.N[0]-g.S[0],g.N[1]-g.S[1]);P.push({x:g.S[0]+ex*u-ey*v,y:g.S[1]+ey*u+ex*v,a:Math.atan2(ey,ex),len:l,wid:w});};
  for(const u of WALY.piers)pier(WALY,0,u,0,11,WALY.W+6);for(const u of STIR.piers)pier(STIR,0,u,0,4.2,16);
  {const g=RAILB,L=Math.hypot(g.N[0]-g.S[0],g.N[1]-g.S[1]),k=g.spans.length,sp=(L-2*g.A)/k;for(let i=1;i<k;i++){pier(g,0,g.A+sp*i,0,4.6,g.W+1.2);if(i===3||i===4)for(const e of[-1,1])pier(g,0,g.A+sp*i,e*(g.W/2+8),9.2,3.6);}}

  const last=new Map(),was=new Map();
  for(let t=0;t<secs;t+=dt){simT+=dt;berths.forEach(b=>{if(b.sched)return;if(!b.ship){b.timer-=dt;if(b.timer<=0&&(chanBusy()||pilotCraft.ph!=='home'||yachtDue()||!spawnShip(b,false)))b.timer=chanBusy()?1:6;}});
    berths.filter(b=>b.sched).forEach(b=>{if(!b.ship&&leeuwinAt(vNow()).here&&!chanBusy()&&pilotCraft.ph==='home'&&!tugsOut()&&ferriesClear(55,120,yachtTrack))spawnLeeuwin(b,false);});
    ships.forEach(s=>{if(s.state==='work'&&s.d.kind!=='sail'){s.stay=(s.stay||0)+dt;if(s.stay>600){s.mode='load';s.load=1;if(s.plan)s.plan.off=s.plan.nd;}}});PORT.done=()=>true;
    updateShips(dt);updateTugs(dt);updateBoats(dt);updateFerries(dt);if(++n%4)continue;most=Math.max(most,PL.length);sum+=PL.length;if(!PLEASURE.clear())basin++;
    ships.forEach(s=>{if(s.was!==s.state){s.was=s.state;if(s.state==='depart')calls++;}});
    const O=[...ships.map(s=>['ship',s]),...tugs.map(s=>['tug',s]),['pilot',pilotCraft],...ferries.filter(f=>f.vis).map(s=>['ferry',s]),...anchored.map(s=>['anchored',s]),...CRAFT.map(s=>[s.kind,s])];
    PL.forEach((b,i)=>{const at=[b.kind,b.dir,Math.round(b.x),Math.round(b.y),Math.round(t)];kinds[b.kind+' '+b.dir]=kinds[b.kind+' '+b.dir]||0;if(!last.has(b)){last.set(b,[b.s,t]);kinds[b.kind+' '+b.dir]++;}
      if(b.s>b.r.len-6&&!b.out){b.out=1;done[b.dir]++;}if(b.hold>0&&!b.mk){b.mk=1;masts++;}
      const l=last.get(b);if(b.s-l[0]>3){l[0]=b.s;l[1]=t;}else if(t-l[1]>(b.s>b.r.gate-160&&b.s<=b.r.gate+8?2700:900)){stuck.push([...at,b.k,+b.v.toFixed(2)]);l[1]=t;}
      const hit=(k,w)=>{const h=hits[k]||(hits[k]={n:0});h.n++;h.at=at.concat(w.ph||w.state||w.dir||'',Math.round(w.x),Math.round(w.y));};
      for(const[k,w]of O)if(hullsMeet(b,w,-.1))hit(k,w);for(let j=i+1;j<PL.length;j++)if(hullsMeet(b,PL[j],-.1))hit('each other',PL[j]);
      const c=Math.cos(b.a),s=Math.sin(b.a);for(const[u,v]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])if(!onWater(b.x+c*u*b.len/2-s*v*(b.wid/2+1),b.y+s*u*b.len/2+c*v*(b.wid/2+1)))land[at[2]+','+at[3]]=b.dir;
      for(const q of P)if(hullsMeet(b,q,1))piers[Math.round(q.x)+','+Math.round(q.y)]=at;if(b.x>-1070&&b.v>8*.5145)fast[at.join()]=b.v;
      if(PLEASURE.inside(b))for(const w of ships)if(w.state!=='work'&&w.d.kind!=='sail'&&w.x>-250&&w.x<1330&&b.x>-200){const h=shipsIn[w.d.name]||(shipsIn[w.d.name]={n:0});h.n++;h.at=at.concat(w.state,Math.round(w.x));}});}
  return{hits,land:Object.fromEntries(Object.entries(land).slice(0,12)),piers,fast:Object.entries(fast).slice(0,4),ships:shipsIn,stuck:stuck.slice(0,5),kinds,done,masts,most,average:+(sum/(n/4)).toFixed(1),basinInUse:+(basin/(n/4)).toFixed(2),departures:calls,lag:ferries.map(f=>Math.round((f.lag||0)/1e3))};},{secs:+(process.argv[2]||10800),hour:+(process.argv[3]||11)})).replace(/("(?:hits|land|piers|fast|ships|stuck|kinds|done|masts)")/g,'\n$1'));await b.close();srv.close();})();
