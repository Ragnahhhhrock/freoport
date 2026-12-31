/* Runs the port with trains, traffic and people going, and checks that nothing passes through the fences beside the railway and that nobody can walk on to the line away from a crossing.
   node tools/audit/railfence.js [seconds=600] [hour=9.6] [hour ...]
   "through" (anything that moves touching a fence), "joins" (walking links that cross a fence) and "onLine" (people on a track away from a crossing) must be empty. "seen" is how many were checked. */
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'../..');
(async()=>{const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(0);
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>console.log('PAGEERR',e.message));await p.route(u=>!u.href.startsWith('http://localhost'),r=>r.abort());await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;});
await p.goto('http://localhost:'+srv.address().port+'/?detail=high');await p.waitForFunction(()=>window.R3D&&window.DIRECTOR,null,{timeout:240000,polling:500});p.setDefaultTimeout(0);
for(const hour of process.argv.slice(3).length?process.argv.slice(3).map(Number):[9.6,16.5])console.log(hour,JSON.stringify(await p.evaluate(async({secs,hour})=>{
  const{RAILFENCES}=await import('/3d/railfence-data.js?v=1'),SQ=new Map(),out={through:[],joins:[],onLine:[],seen:{}},key=(x,y)=>Math.floor(x/8)+','+Math.floor(y/8);
  for(const[,f]of RAILFENCES)for(let i=0;i<f.length-2;i+=2){const s=f.slice(i,i+4),n=Math.ceil(Math.hypot(s[2]-s[0],s[3]-s[1])/2)+1,done=new Set();for(let j=0;j<=n;j++)for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){const k=key(s[0]+(s[2]-s[0])*j/n+a*8,s[1]+(s[3]-s[1])*j/n+c*8);if(done.has(k))continue;done.add(k);if(!SQ.has(k))SQ.set(k,[]);SQ.get(k).push(s);}}
  const seg=(x,y,[a,c,d,e])=>{const dx=d-a,dy=e-c,t=Math.max(0,Math.min(1,((x-a)*dx+(y-c)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(a+dx*t-x,c+dy*t-y);},gap=(x,y)=>{let m=99;for(const s of SQ.get(key(x,y))||[])m=Math.min(m,seg(x,y,s));return m;};
  const note=(L,q)=>{if(L.length<12)L.push(q);},had=new Set(),low=h=>!(h>1.2);
  // a body: middle, heading, half length and half width; points along it every 0.4 m
  const body=(n,x,y,a,hl,hw)=>{out.seen[n]=(out.seen[n]||0)+1;const c=Math.cos(a),s=Math.sin(a);for(let u=-hl;u<=hl+.01;u+=Math.min(.4,hl||1))if(gap(x+c*u,y+s*u)<hw){const k=n+Math.round(x/5)+','+Math.round(y/5);if(!had.has(k)){had.add(k);note(out.through,[n,+x.toFixed(1),+y.toFixed(1)]);}return;}};
  const cut=(p,q,s)=>{const o=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),A=[s[0],s[1]],B=[s[2],s[3]];return o(p,q,A)*o(p,q,B)<0&&o(A,B,p)*o(A,B,q)<0;};
  const crosses=(p,q)=>{const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/4)+1;for(let i=0;i<=n;i++)for(const s of SQ.get(key(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n))||[])if(cut(p,q,s))return true;return false;};
  update(.05); // the first step takes out the joins over the track
  PEOPLE.LK.forEach((l,i)=>{const live=[...PEOPLE.W[l.a].at.values()].some(M=>M.includes(l));if(live&&crosses(PEOPLE.mid(l.a,l.k),PEOPLE.mid(l.b,l.m)))note(out.joins,[i,...PEOPLE.mid(l.a,l.k).map(Math.round),...PEOPLE.mid(l.b,l.m).map(Math.round)]);});
  timeMode='manual';manualHour=hour;simSpeed=1;PEOPLE.S.boost=1;for(let i=0;i<secs*20;i++){update(.05);if(i%4)continue;
    RTV.forEach(v=>{if(v.px===undefined)return;if(v.pc)v.pc.forEach(([k,x,y,a,x0,x1])=>{const m=(x0+x1)/2;body('truck',x+Math.cos(a)*m,y+Math.sin(a)*m,a,(x1-x0)/2,1.25);});else body('road',v.px,v.py,v.ang,2.4,.95);});
    BUSV.forEach(v=>body('bus',v.px,v.py,v.ang,6.2,1.3));if(typeof CYC!=='undefined'&&CYC.V)CYC.V.forEach(v=>v.px!==undefined&&body('bicycle',v.px,v.py,v.ang||0,.9,.35));
    pTrains().forEach(q=>q.cars.forEach(c=>low(c.h)&&body('train',c.x,c.y,c.a,12,1.5)));if(frNow)frNow.cars.forEach(c=>low(c.h)&&body('freight',c.x,c.y,c.a,c.k==='loco'?9.9:6.4,1.5));
    PEOPLE.L.forEach(g=>g.mem.forEach(m=>{if(!m.q||!m.q.on)return;const x=m.q.x,y=m.q.y;body('people',x,y,0,0,.2);const q=FREIGHT.pose(FREIGHT.near(x,y));if(Math.hypot(q.x-x,q.y-y)<1.8&&!FREIGHT.nearXing(x,y,14))note(out.onLine,[+x.toFixed(1),+y.toFixed(1)]);}));
    RIDERS.at(liveNow()).forEach(o=>{if(o.q&&o.q.on)body('passengers',o.q.x,o.q.y,0,0,.2);});}
  return out;},{secs:+(process.argv[2]||600),hour})));await b.close();srv.close();})();
