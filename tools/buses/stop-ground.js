/* Reads back, for every bus stop in buses.js, what stands on the ground around it and where buses pull up, from the running 3D page. Input for build-stops.py.
   node tools/buses/stop-ground.js > ground.json   (needs playwright; set CHROME to a Chrome binary if it has none) */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const root=path.join(__dirname,'../..');
(async()=>{const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(0);
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:400,height:300}});p.setDefaultTimeout(300000);p.on('pageerror',e=>console.error('PAGEERR',e.message));
await p.route(u=>!u.href.startsWith('http://localhost'),r=>r.abort());await p.goto('http://localhost:'+srv.address().port+'/?detail=high');await p.waitForFunction(()=>window.R3D&&!document.getElementById('load3d'));
const r=await p.evaluate(async()=>{DIRECTOR.stop(false);const THREE=await import('three');const{scene,renderer:R}=R3D;await new Promise(r=>setTimeout(r,1500));
  const N=320,c=.25,GY=2.2,rt=new THREE.WebGLRenderTarget(N,N),px=new Uint8Array(N*N*4),S=BUS.B.stops,serve=S.map(()=>new Map());
  // every route past each stop: path, distance along it, and its line for 30 m either side of the real stop [x, y, heading]
  BUS.B.runs.forEach(q=>q[3].forEach((s,i)=>{const o=BUS.path(q[0]),k=q[0]+'|'+q[1][i];if(serve[s].has(k))return;const m=BUS.near(o,S[s][1],S[s][2],q[1][i]),t=[];for(let a=-30;a<=30;a++){const d=m+a;if(d<0||d>o.L){t.push(null);continue;}const u=BUS.at(o,d-3),v=BUS.at(o,d+3),l=Math.hypot(v[0]-u[0],v[1]-u[1]),c=BUS.at(o,d);t.push([c[0],c[1],(v[0]-u[0])/l,(v[1]-u[1])/l].map(n=>+n.toFixed(3)));}serve[s].set(k,[q[0],+m.toFixed(1),t]);}));
  // hide everything that moves, and the stops themselves
  scene.traverse(m=>{if((m.isInstancedMesh&&m.frustumCulled===false)||m.isPoints||m.isLineSegments||m.renderOrder===-10||m.name==='busstops')m.visible=false;});
  scene.overrideMaterial=new THREE.MeshBasicMaterial({color:'#fff',fog:false,side:THREE.DoubleSide});R.setClearColor(0,1);const cam3=new THREE.OrthographicCamera(-N*c/2,N*c/2,N*c/2,-N*c/2,0,2);cam3.up.set(0,0,-1);
  const out=[];for(let i=0;i<S.length;i++){const x=S[i][1],y=S[i][2];cam3.position.set(x,GY+2.35,y);cam3.lookAt(x,0,y);cam3.updateMatrixWorld();R.setRenderTarget(rt);R.clear();R.render(scene,cam3);R.readRenderTargetPixels(rt,0,0,N,N,px);
    let s='';for(let j=0;j<N;j++)for(let k=0;k<N;k+=8){let q=0;for(let b=0;b<8;b++)if(px[((N-1-j)*N+k+b)*4]>40)q|=1<<b;s+=String.fromCharCode(q);}
    // ground swept by every bus route nearby
    const bus=[],seen=new Set();BUS.B.paths.forEach((_,z)=>{const o=BUS.path(z);for(let d=4;d<o.L-4;d+=2){const m=BUS.at(o,d);if(Math.abs(m[0]-x)>48||Math.abs(m[1]-y)>48)continue;const f=BUS.at(o,d+3.6),r=BUS.at(o,d-3.6),q=[(f[0]+r[0])/2,(f[1]+r[1])/2,Math.atan2(f[1]-r[1],f[0]-r[0])].map(v=>+v.toFixed(2)),k=q.map((v,i)=>Math.round(v*(i<2?2:12))).join();if(!seen.has(k)){seen.add(k);bus.push(q);}}});
    out.push({n:S[i][0],x,y,at:[...serve[i].values()],m:btoa(s),bus});}
  return out;});
process.stdout.write(JSON.stringify(r));await b.close();srv.close();})();
