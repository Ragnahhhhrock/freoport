/* Checks that everything stands on the hills: node tools/audit/terrain.js [simulated seconds=240]
   Drops a ray from above each moving road user, tree, pole, sign and bus stop to the ground or road surface drawn there, and lists any gap. "bad" must be empty.
   Needs playwright; set CHROME to a Chrome binary if it has none. */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'../..');
(async()=>{const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
  r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(0);
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:640,height:360}});p.on('pageerror',e=>console.log('PAGEERR',e.message));
 await p.route(u=>!u.href.startsWith('http://localhost'),r=>r.abort());await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;});await p.goto('http://localhost:'+srv.address().port+'/?detail=high');await p.waitForFunction(()=>window.R3D&&window.DIRECTOR,null,{timeout:180000,polling:500});await p.waitForTimeout(2000);
 console.log(JSON.stringify(await p.evaluate(secs=>{const GY=2.2,scene=R3D.scene;timeMode='manual';manualHour=16.5;
  // the ground as drawn: every upward-facing triangle of the ground sheets, in 15 m bins
  const sheets=scene.children.filter(m=>m.isMesh&&!m.isInstancedMesh&&m.receiveShadow&&m.geometry.attributes.uv&&m.matrixAutoUpdate&&m.renderOrder<=7&&(m.renderOrder>0||Array.isArray(m.material))),bins=new Map();let tris=0;
  sheets.forEach(m=>{const g=m.geometry,q=g.attributes.position.array,ix=g.index&&g.index.array,n=ix?ix.length:q.length/3;for(let t=0;t<n;t+=3){const v=[0,1,2].map(k=>{const i=(ix?ix[t+k]:t+k)*3;return[q[i],q[i+1],q[i+2]];}),A=(v[1][0]-v[0][0])*(v[2][2]-v[0][2])-(v[2][0]-v[0][0])*(v[1][2]-v[0][2]);if(Math.abs(A)<1e-3)continue;v.A=A;v.o=m.renderOrder;tris++;const x=v.map(a=>a[0]),z=v.map(a=>a[2]);if(Math.max(...x)-Math.min(...x)>400||Math.max(...z)-Math.min(...z)>400){(bins.big=bins.big||[]).push(v);continue;}
    for(let a=Math.floor(Math.min(...x)/15);a<=Math.floor(Math.max(...x)/15);a++)for(let b=Math.floor(Math.min(...z)/15);b<=Math.floor(Math.max(...z)/15);b++){const k=a*1000+b;let l=bins.get(k);if(!l)bins.set(k,l=[]);l.push(v);}}});
  const ground=(x,z)=>{let h=null;for(const v of(bins.get(Math.floor(x/15)*1000+Math.floor(z/15))||[]).concat(bins.big||[])){const[a,b,c]=v,u=((x-a[0])*(c[2]-a[2])-(c[0]-a[0])*(z-a[2]))/v.A,w=((b[0]-a[0])*(z-a[2])-(x-a[0])*(b[2]-a[2]))/v.A;if(u<-1e-3||w<-1e-3||u+w>1.001)continue;const y=a[1]+u*(b[1]-a[1])+w*(c[1]-a[1]);if(h===null||y>h)h=y;}return h;};
  const bad=[],seen={},worst={};const test=(t,x,y,z,lo,hi)=>{const g=ground(x,z);if(g===null)return;const d=y-g;seen[t]=(seen[t]||0)+1;worst[t]=[Math.min(worst[t]?worst[t][0]:9,+d.toFixed(2)),Math.max(worst[t]?worst[t][1]:-9,+d.toFixed(2))];if((d<lo||d>hi)&&bad.length<40)bad.push([t,Math.round(x),Math.round(z),+d.toFixed(2)]);};
  let up=0;const bridge=(x,z)=>!!rtDeckAt(x,z);
  for(let t=0;t<secs;t+=.05){update(.05);if(Math.round(t/.05)%200)continue;
    RTV.forEach(v=>{if(v.px===undefined||v.pc)return;const r=R3D_ROADPOS(v);if(!r)return;if(r.z>1)up++;if(!bridge(r.x,r.y))test('road vehicle',r.x,GY+r.z+.24,r.y,-.1,.5);});BUSV.forEach(v=>{const r=R3D_ROADPOS(v);if(r&&!bridge(r.x,r.y))test('bus',r.x,GY+r.z+.22,r.y,-.1,.5);});}
  // a bridge must be met by the road: height just off each end against the deck
  const ends=BRG.filter(b=>b.g===STIR).flatMap(b=>[-1,b.L+1].map(u=>{const x=b.g.S[0]+b.ex*u,z=b.g.S[1]+b.ey*u;return +(GY+b.top(Math.max(0,Math.min(b.L,u)),b.L)-ground(x,z)).toFixed(2);}));
  // fixed copies: trees, poles, signs, stops
  scene.children.forEach(m=>{if(!m.isInstancedMesh||m.name!=='busstops')return;const a=m.instanceMatrix.array;for(let i=0;i<m.count;i++)test('bus stop',a[i*16+12],a[i*16+13],a[i*16+14],-.3,.4);});
  R3D.trees.list.flat().forEach((t,i)=>{if(i%6===0&&t.h>3)test('tree',t.x,t.y-(t.up>3?t.up:0),t.z,-.45,.45);});
  LIGHTS.forEach(l=>{if(l[2]==='bridge')return;test('street light',l[0],GY+LIFT(l[0],l[1])+.1,l[1],-.3,.4);});
  return{bad,seen,worst,vehiclesUphill:up,stirlingEnds:ends,groundTriangles:tris,sheets:sheets.length};},+(process.argv[2]||240))));await b.close();srv.close();})().catch(e=>{console.error(e);process.exit(1);});
