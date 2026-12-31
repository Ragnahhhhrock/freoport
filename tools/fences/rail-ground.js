/* What a fence beside the railway has to allow for, read from the running model: the tracks and their heights, embankments, crossings, the ground vehicles and bicycles cover, and everywhere people walk.
   node tools/fences/rail-ground.js rail.json     needs playwright; set CHROME to a Chrome binary if it has none. */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const root=path.join(__dirname,'../..');
(async()=>{const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(0);
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();await p.route(u=>!u.href.startsWith('http://localhost'),r=>r.abort());await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;});p.on('pageerror',e=>console.error(e.message));
await p.goto('http://localhost:'+srv.address().port+'/?detail=high');await p.waitForFunction(()=>window.R3D&&window.DIRECTOR,null,{timeout:240000,polling:500});
const g=await p.evaluate(()=>{update(.05);const T=TRAINS,F=FREIGHT,r=v=>Math.round(v*100)/100,path=R=>R.p.map((q,i)=>[r(q[0]),r(q[1]),r(R.h?R.h[i]||0:0)]);
 const tracks={up:path(T.up),down:path(T.down),freight:path(F.R)},cells=new Set(),sweep=[];
 for(const P of Object.values(tracks))for(const[x,y]of P)for(let a=-13;a<=13;a+=.5)for(let c=-13;c<=13;c+=.5){const u=Math.round((x+a)*2),v=Math.round((y+c)*2),k=u+','+v;if(cells.has(k))continue;cells.add(k);if(SWEEP(u/2,v/2))sweep.push([u/2,v/2]);}
 return{tracks,sweep,ramps:[...T.ramps(),...F.ramps()].map(S=>S.map(s=>[...s.L,...s.R,r(s.h),s.open?1:0].map(r))),xg:F.XG.map(q=>[q.n,q.x,q.y,q.w]),
  nfx:[1.75,8].map(v=>RIDERS.nf(RIDERS.NX.d,RIDERS.NX.w0+v).map(r)),walks:PEOPLE.W.map(w=>w.p.map(q=>q.slice(0,4).map(r))),links:PEOPLE.LK.filter(l=>[...PEOPLE.W[l.a].at.values()].some(M=>M.includes(l))).map(l=>[PEOPLE.mid(l.a,l.k),PEOPLE.mid(l.b,l.m)]),
  parked:xSlots.concat(lotSlots).map(q=>[r(q.x),r(q.y)])};});
fs.writeFileSync(process.argv[2]||'rail.json',JSON.stringify(g));console.log(Object.entries(g).map(([k,v])=>k+':'+(v&&v.length||0)).join(' '));await b.close();srv.close();})();
