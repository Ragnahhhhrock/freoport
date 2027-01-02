/* Nothing solid may appear or vanish while anybody can see it (Malcolm, 2 Jan 2027). Runs the simulation with the camera over a list of places and lists everything on the road, in the cycling lanes or on foot
   that is added, removed or shrunk while it is on screen and big enough to make out (3 pixels; 6 for people).
   node tools/audit/vanish.js [page=/] [seconds at each place=240] [hour=16.5] [place,place...]
   "gone" and "popped" must be empty. Left out: the first seconds after the page opens, people stepping through a doorway or a bus or car door, and the edge of the model, where roads end ("edge" counts those). */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const root=path.join(__dirname,'../..');
const PLACES={strip:[-40,1000,160],station:[170,620,170],parry:[590,640,160],norfolk:[-120,1130,170],ord:[900,1000,260],quay:[300,420,300],northfreo:[1500,-250,300],portbeach:[2050,-770,200],riverside:[1900,760,260],marmion:[1750,1560,220],south:[-400,1700,220],hampton:[330,1600,220],rous:[-200,-450,350],gate:[330,-480,260],town:[300,900,900],xing:[-60,560,220],centre:[250,800,420]};
(async()=>{const[pg,secs,hour,only]=[process.argv[2]||'/',+(process.argv[3]||240),+(process.argv[4]||16.5),process.argv[5]];
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
  r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(0);
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1300,height:760}});p.on('pageerror',e=>console.log('PAGEERR',e.message));await p.route(u=>!u.href.startsWith('http://localhost'),r=>r.abort());
await p.goto('http://localhost:'+srv.address().port+pg+(pg==='/'?'?detail=high':''));while(!await p.evaluate(()=>location.pathname!=='/'||!!window.R3D&&!document.getElementById('load3d')&&!!window.DIRECTOR))await p.waitForTimeout(1000);
await p.evaluate(()=>{window.requestAnimationFrame=()=>0;if(window.R3D){DIRECTOR.stop(false);R3D.renderer.render=()=>{};}window.fly=null;wxMode='clear';});
const sum={};
for(const[name,at]of Object.entries(PLACES)){if(only&&!only.split(',').includes(name))continue;const t0=Date.now();
 const r=await p.evaluate(({at,secs,hour})=>{timeMode='manual';manualHour=hour;simSpeed=1;rtRush=3;
  // metres to pixels at a point, and whether it is on screen: worked out here from two projected points, not with the page's own test
  cam.x=at[0];cam.y=at[1];cam.yaw=.5;cam.pitch=Math.PI/4;cam.fov=0;cam.z=760/at[2]/1.1;updView();
  const seen=(x,y,L,min)=>{const a=P(x,y,0);if(a[0]<0||a[0]>1300||a[1]<0||a[1]>760)return false;const u=P(x+1,y,0),w=P(x,y+1,0);return Math.max(Math.hypot(u[0]-a[0],u[1]-a[1]),Math.hypot(w[0]-a[0],w[1]-a[1]))*L>min;};
  const edge=v=>{const q=v.q&&v.q[v.q.length-1];return!!(q&&q.e.exit||v.path&&(v.s>v.path.L-v.L-3)||v.o&&v.o.line&&v.s>v.end-3);},out={gone:{},popped:{},edge:0,n:{}},add=(k,t,x,y,w)=>{const o=out[k][t]||(out[k][t]={n:0,at:[]});o.n++;if(o.at.length<7)o.at.push([Math.round(x),Math.round(y),w].filter(q=>q!==undefined).join(' '));};
  const list=()=>{const M=new Map();RTV.forEach(v=>{if(v.px!==undefined)M.set(v,[v.t==='truck'||v.pc?'truck':v.t,v.px,v.py,v.L,1]);});BUSV.forEach(v=>M.set(v,['bus',v.px,v.py,12,1]));CYC.V.forEach(v=>M.set(v,['cyclist',v.px,v.py,1.85,v.g]));PARKING.still.forEach(v=>M.set(v,['parked',v.px,v.py,4.5,1]));
   PEOPLE.L.forEach(g=>g.mem.forEach(m=>{if(m.q&&m.q.on)M.set(m,['person',m.q.x,m.q.y,1.7,m.q.s*Math.min(1,g.g)]);}));PARKING.S.forEach(s=>s.grp.forEach(m=>{if(m.q&&m.q.on)M.set(m,['person',m.q.x,m.q.y,1.7,m.q.s,m.io?'door':'']);}));
   BUSPAX.L.forEach(m=>{if(m.q&&m.q.on)M.set(m,['passenger',m.q.x,m.q.y,1.7,m.q.s*Math.min(1,m.g),m.st==='step'||m.st==='off'?'door':'']);});return M;};
  for(let t=0;t<20;t+=.1)update(.1);let A=list();
  for(let t=0;t<secs;t+=.1){update(.1);const B=list();
   A.forEach((o,v)=>{const n=B.get(v);if(n){if(n[4]<.98&&n[4]<o[4]-.01&&!v.shrunk&&n[5]!=='door'&&seen(n[1],n[2],n[3],n[0]==='person'||n[0]==='passenger'?6:3)){v.shrunk=1;add('gone',n[0],n[1],n[2],'shrinks');}return;}
    if(v.shrunk||o[5]==='door'||PARKING.still.includes(v))return;const pp=o[0]==='person'||o[0]==='passenger';if(!seen(o[1],o[2],o[3],pp?6:3))return;if(edge(v)){out.edge++;return;}add('gone',o[0],o[1],o[2],pp?'':'wait '+Math.round(v.wait||0)+(v.done?' end':''));});
   B.forEach((n,v)=>{if(A.has(v)||v.was)return;const pp=n[0]==='person'||n[0]==='passenger';if(n[5]!=='door'&&seen(n[1],n[2],n[3],pp?6:3)){if(!pp&&(v.q&&v.q[0].e.entry&&v.s<v.L||v.path&&v.s<v.L&&!inStn(v.px,v.py)||v.o&&v.o.line&&v.s<3)){out.edge++;return;}add('popped',n[0],n[1],n[2],'');}});
   B.forEach((n,v)=>{v.was=1;if(n[4]>=.98)v.shrunk=0;});A=B;}
  const c={};A.forEach(o=>{c[o[0]]=(c[o[0]]||0)+1;if(seen(o[1],o[2],o[3],3))c[o[0]+'Seen']=(c[o[0]+'Seen']||0)+1;});out.n=c;out.wait=[...RTV,...CYC.V].filter(v=>v.wait>60).length;out.px=P(at[0]+1,at[1],0)[0]-P(at[0],at[1],0)[0];return out;},{at,secs,hour});
 console.log(name,((Date.now()-t0)/1e3).toFixed(0)+'s',JSON.stringify(r));for(const k of['gone','popped'])for(const t in r[k]){sum[k+' '+t]=(sum[k+' '+t]||0)+r[k][t].n;}}
console.log('TOTAL',JSON.stringify(sum));await b.close();srv.close();})();
