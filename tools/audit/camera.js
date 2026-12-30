/* Flies the 3D camera between views and lists every solid thing it passes through on the way.
   node tools/audit/camera.js [flights=60] [hour of day=11] [speed=1]   "through" must come back empty.
   PAIR="Fremantle Ports building|Anglers on the North Mole" flies back and forth between two views instead.
   Needs playwright; set CHROME to a Chrome binary if it has none. */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const root=path.join(__dirname,'../..');
const [N,hour,speed]=[+(process.argv[2]||60),+(process.argv[3]||11),+(process.argv[4]||1)];
(async()=>{const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
  r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(0);
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:900,height:560}});p.on('pageerror',e=>console.log('PAGEERR',e.message));await p.route(u=>!u.href.startsWith('http://localhost'),r=>r.abort());
 await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;window.NOW=performance.now();performance.now=()=>window.NOW;});
 await p.goto('http://localhost:'+srv.address().port+'/?detail=high');await p.waitForFunction(()=>window.R3D&&window.DIRECTOR,null,{timeout:180000,polling:500});
 await p.evaluate(async({hour,speed})=>{timeMode='manual';manualHour=hour;simSpeed=speed;const src=(await(await fetch('/3d/r3d.js')).text()).match(/from\s*'([^']*three[^']*)'/)[1];window.T3=await import(src.startsWith('.')?new URL(src,location.origin+'/3d/').href:src);
  window.STEP=(dt,draw)=>{window.NOW+=dt*1000;update(dt);const r=R3D.renderer.render;if(!draw)R3D.renderer.render=s=>s.updateMatrixWorld();R3D.frame(NOW/1000,dt);R3D.renderer.render=r;};
  STEP(.03,true);STEP(.03,true);STEP(.03,true);for(let i=0;i<60;i++)STEP(.05);
  const rc=new T3.Raycaster();window.HIT=(a,c)=>{const o=new T3.Vector3(...a),e=new T3.Vector3(...c),d=e.clone().sub(o),l=d.length();if(l<.02)return null;const M=[];R3D.scene.traverseVisible(m=>{if(m.isMesh&&!m.isPoints&&!(m.material&&m.material.transparent&&m.material.depthWrite===false)&&!(m.geometry.type==='SphereGeometry'&&!m.parent.parent)){if(m.isInstancedMesh){m.boundingSphere=null;}M.push(m);}});
   // hits are checked again in the frame of the thing hit: a boat that has moved on or turned since the last step was not flown through
   const cast=(s,q,L)=>{const v=q.clone().sub(s),n=v.length();if(n<.02)return[];rc.set(s,v.multiplyScalar(1/n));rc.near=0;rc.far=n;return rc.intersectObjects(L,false);},rootOf=m=>{while(m.parent&&m.parent!==R3D.scene)m=m.parent;return m;};
   let found=null;for(const back of[0,1])for(const h of back?cast(e,o,M):cast(o,e,M)){if(found)break;const r=rootOf(h.object),w=WAS.get(r),k=w?o.clone().applyMatrix4(w.clone().invert()).applyMatrix4(r.matrixWorld):o;if(!w||k.distanceTo(o)<.001||(back?cast(e,k,[h.object]):cast(k,e,[h.object])).length)found={at:h.point.toArray().map(Math.round),mesh:M.indexOf(h.object)};}
   return found;};window.WAS=new Map();window.MARK=()=>R3D.scene.children.forEach(r=>WAS.set(r,r.matrixWorld.clone()));},{hour,speed});
 const ids=await p.evaluate(()=>[...document.querySelectorAll('#camMenu button:not(.ln)')].map(b=>b.textContent));const through=[],times=[];let top=0;
 for(let i=0;i<N;i++){const r=await p.evaluate(({i,n,pair})=>{const row=document.querySelectorAll('#camMenu button:not(.ln)'),D=DIRECTOR,mode=pair?'pair':i%(n*3)<n?'next':i%(n*3)<2*n?'jump':'tour',from=D.shot&&(D.held||D.shot.name);
    if(pair)[...row].find(b=>b.textContent===pair[i%2]).click();else if(mode==='next'){if(!D.held)row[0].click();document.querySelector('#camPlay .nx').click();}else if(mode==='jump')row[Math.floor(Math.random()*n)].click();else{if(!D.on)D.start();STEP(.05);STEP(.05);document.querySelector('#camPlay '+(i%4===3?'.pv':'.nx')).click();}
    const out=[],eye=()=>R3D.camera.position.toArray();MARK();let a=eye(),t=0,hi=0,steep=0,dark=D.fade>.9;STEP(.05);let f=D.flight;if(D.fade>.6){a=eye();MARK();}
    for(let k=0;k<160&&D.flight;k++){STEP(.05);t+=.05;const e=eye();hi=Math.max(hi,e[1]);if(k%2||!D.flight){if(D.fade<.6||D.flight){const h=HIT(a,e);if(h&&!(D.fade>.85))out.push({t:+t.toFixed(2),...h});}a=e;MARK();}}
    const to=D.held||D.shot&&D.shot.name;for(let k=0;k<20;k++)STEP(.05);return{mode,from,to,t:+t.toFixed(1),hi:Math.round(hi),out};},{i,n:ids.length,pair:process.env.PAIR?process.env.PAIR.split('|'):null});
  times.push(r.t);top=Math.max(top,r.hi);if(process.env.V)console.log(JSON.stringify(r));if(r.out.length)through.push(r);}
 console.log(JSON.stringify({flights:N,longest:Math.max(...times),highest:top,through},null,1));await b.close();srv.close();})();
