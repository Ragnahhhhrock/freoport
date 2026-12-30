/* Do people ever pass through each other? Runs the 3D page at the busiest places, reads back where every person is actually drawn, and lists any two whose bodies overlap.
   node tools/audit/people.js [simulated seconds at each place=240] [name of one place]   needs playwright; set CHROME to a Chrome binary if it has none.
   "hits" must be 0 everywhere and "stray" (somebody pushed off their path into a building, water or a road) must be 0. "lost" counts people boxed in so long that they had to fade out: it should stay close to 0.
   "raw" is how many pairs would have overlapped if everyone had simply stood where they wanted to be, for comparison. "ms" is the time personal-space.js takes for each tick. */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const root=path.join(__dirname,'../..');
// name, hour, day, camera x and y, 1 for a match-day preview
const PLACES=[['cappuccino strip',12.8,'2026-12-26',-31,981],['fremantle station',17.3,'2026-12-30',290,515],['north fremantle station',17.3,'2026-12-30',2459,-605],['rottnest ferries',9.2,'2026-12-29',-80,345],['northport ferries',9.2,'2026-12-29',-870,-560],['fishing boat harbour',12.8,'2026-12-26',-540,900],
 ['oval on match day',14.5,'2026-12-26',156,1259,1],['moles',17,'2026-12-29',-1100,-500],['whalers tunnel',11,'2026-12-29',-440,537],['cruise ship and crews',10,'2026-12-29',676,330],['friday night',22,'2027-01-01',-31,981],['woolstores ledge',17.5,'2027-01-09',470,665],['notre dame, west end',12.6,'2026-12-30',-270,650],['high street',12.8,'2026-12-26',-95,727]];
(async()=>{const secs=+(process.argv[2]||240),only=process.argv[3];const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
 r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(0);
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let bad=0;
for(const P of PLACES){if(only&&!P[0].includes(only))continue;const p=await b.newPage({viewport:{width:500,height:320}});p.setDefaultTimeout(900000);p.on('pageerror',e=>{bad++;console.error('PAGEERR',e.message);});
 await p.addInitScript(day=>{const RD=Date,off=RD.parse(day+'T10:00:00+08:00')-RD.now();window.Date=class extends RD{constructor(...a){a.length?super(...a):super(RD.now()+off);}static now(){return RD.now()+off;}};},P[2]);
 await p.route(u=>!u.href.startsWith('http://localhost'),r=>r.abort());await p.goto('http://localhost:'+srv.address().port+'/?detail=high');await p.waitForFunction(()=>window.R3D&&!document.getElementById('load3d'));
 const r=await p.evaluate(({P,secs})=>{const[,hour,,X,Y,match]=P;window.requestAnimationFrame=()=>0;R3D.renderer.render=()=>{};DIRECTOR.stop(false);wxMode='clear';if(match)PEOPLE.preview=PEOPLE.FIX.find(f=>f.comp==='WAFL');setTime(hour);window.fly=null;fly=null;cam.x=X;cam.y=Y;cam.z=6;cam.pitch=.7;
  const W=.285,dt=1/20,T={hits:0,raw:0,most:0,stray:0,at:{},checked:0,widest:0};let n=0,t=100,ms=0,calls=0;const step=SPACE.step;SPACE.step=d=>{const a=performance.now();step(d);if(n>200){ms+=performance.now()-a;calls++;}};
  for(let s=-20;s<secs;s+=dt){t+=dt;updateEnv(dt);update(dt);R3D.frame(t,dt);if(s<0)continue;n++;if(n%2)continue;
   const L=[];R3D_CROWDS.forEach((m,c)=>{if(!m.visible)return;const e=m.instanceMatrix.array;for(let i=0;i<m.count;i++){const k=Math.hypot(e[i*16+4],e[i*16+5],e[i*16+6]);if(k>.3&&e[i*16+13]>-5)L.push([e[i*16+12],e[i*16+14],e[i*16+13],W*k,c]);}});
   (window.R3D_MOLE?R3D_MOLE.folk:[]).forEach(f=>L.push([f.x,f.z,f.y,W,'angler']));T.most=Math.max(T.most,L.length);
   const pairs=(L,f)=>{const g=new Map();L.forEach((o,i)=>{const k=Math.floor(o[0])*1e5+Math.floor(o[1]);(g.get(k)||g.set(k,[]).get(k)).push(i);});L.forEach((o,i)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const c=g.get((Math.floor(o[0])+a)*1e5+Math.floor(o[1])+b);if(c)for(const j of c)if(j>i&&Math.abs(L[j][2]-o[2])<1.5){const v=o[3]+L[j][3]-Math.hypot(L[j][0]-o[0],L[j][1]-o[1]);if(v>.005)f(o,L[j],v);}}});};
   pairs(L,(a,b,v)=>{T.hits++;T.widest=Math.max(T.widest,+v.toFixed(2));const k=a[4]+'|'+b[4];T.at[k]=(T.at[k]||0)+1;T.where=[a[0].toFixed(1),a[1].toFixed(1),+s.toFixed(1)];});T.checked++;
   const A=SPACE.list.filter(q=>q.on);for(const l of new Set(A.map(q=>q.l)))pairs(A.filter(q=>q.l===l).map(q=>[q.tx,q.ty,q.z,q.r,0]),()=>T.raw++);
   for(const q of A)if(!q.l&&q.off<9&&q.lag>.05){const u=(x,y)=>SPACE.under(x,y)&3,b=u(q.x,q.y);if(b&&![-1,-.5,0,.5,1].some(i=>[-1,-.5,0,.5,1].some(j=>u(q.px+i,q.py+j)&b||u(q.tx+i,q.ty+j)&b))){T.stray++;T.off=[q.x.toFixed(1),q.y.toFixed(1),b];}}}
  const A=SPACE.list;T.lost=SPACE.lost;T.hidden=A.filter(q=>!q.on).length;T.agents=A.length;
  T.lag=['>.3','>1','>3'].map((k,i)=>A.filter(q=>q.on&&q.lag>[.3,1,3][i]).length);T.ms=+(ms/calls).toFixed(2);T.moving=A.filter(q=>q.mv>.2).length;return T;},{P,secs});
 console.log(P[0].padEnd(24),JSON.stringify(r));if(r.hits||r.stray)bad++;await p.close();}
await b.close();srv.close();process.exit(bad?1:0);})();
