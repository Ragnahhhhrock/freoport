/* Opens the permalink of every view, and a copied camera position, and checks the right picture comes up.
   node tools/audit/links.js   `bad` must be empty. Needs playwright; set CHROME to a Chrome binary if it has none. */
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),root=path.join(__dirname,'../..');
(async()=>{const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
  r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(0);
 const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),base='http://localhost:'+srv.address().port,bad=[];
 const ctx=await b.newContext({viewport:{width:1000,height:640}});await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:base});
 const open=async(hash,c=ctx)=>{const p=await c.newPage();p.on('pageerror',e=>bad.push({hash,error:e.message}));await p.route(u=>!u.href.startsWith('http://localhost'),r=>r.abort());await p.goto(base+'/?detail=low'+hash,{timeout:300000,waitUntil:'commit'});await p.waitForFunction(()=>window.R3D&&window.DIRECTOR&&!document.getElementById('load3d')&&DIRECTOR.top(640,-150)>0,null,{timeout:400000,polling:500});return p;};
 const now=p=>p.evaluate(()=>({held:DIRECTOR.held,on:DIRECTOR.on,hash:location.hash,title:document.title,eye:R3D.camera.position.toArray(),dir:R3D.camera.getWorldDirection(R3D.camera.position.clone()).toArray()}));
 const copy=async p=>{await p.evaluate(()=>navigator.clipboard.writeText(''));await p.evaluate(()=>document.querySelector('#camPlay .ln').click());await p.waitForFunction(()=>document.querySelector('#camSay').textContent);return p.evaluate(()=>navigator.clipboard.readText());};
 const same=(a,c,what)=>{const m=Math.hypot(...a.eye.map((v,i)=>v-c.eye[i])),t=Math.acos(Math.min(1,a.dir.reduce((s,v,i)=>s+v*c.dir[i],0)))*57.3;console.log(what,'moved',m.toFixed(2)+' m, turned',t.toFixed(2)+' degrees');if(!/moving/.test(what)&&(m>3||t>1)||m>40||t>12)bad.push({what,m,t});};
 // a plain visit: the tour runs and the address stays plain
 let p=await open('');let n=await now(p);if(n.hash||!n.on)bad.push({plain:n});
 // every menu button, its address and title, then the same address opened from outside
 const ids=await p.evaluate(async()=>(await import(performance.getEntriesByType('resource').find(e=>e.name.includes('/3d/director.js')).name)).PRESETS.map(v=>[v[0],v[1],DIRECTOR.slugOf(v[0])]));
 const seen={};for(const[id,label,slug]of ids){if(seen[slug]||!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)||slug==='hunt')bad.push({slug,id});seen[slug]=1;
  const r=await p.evaluate(({id,label,slug})=>{DIRECTOR.stop(false);const gone=location.hash;[...document.querySelectorAll('#camMenu button')].find(b=>b.textContent===label).click();const a=[DIRECTOR.held,location.hash,document.title];DIRECTOR.stop(false);return{gone,a,ok:!gone&&a[0]===id&&a[1]==='#'+slug&&a[2]===label+' | Freoport'};},{id,label,slug});if(!r.ok)bad.push({id,...r});
  await p.evaluate(s=>{location.hash=s;},slug);await p.waitForFunction(id=>DIRECTOR.held===id,id,{timeout:20000}).catch(()=>bad.push({id,link:'did not open'}));}
 const text=await copy(p);if(text!==base+'/#'+ids[ids.length-1][2])bad.push({copied:text});
 // a camera position: where the visitor left the camera
 await p.evaluate(()=>{DIRECTOR.stop(false);Object.assign(cam,{x:-300,y:600,z:H/(2*Math.tan(16*Math.PI/180)*1.2247*220),yaw:.7,pitch:.4,hk:0});});await p.waitForTimeout(2500);const free=await now(p),at=await copy(p);console.log(at);if(!/#at=/.test(at)||(await now(p)).hash!==new URL(at).hash)bad.push({at});await p.close();
 p=await open(new URL(at).hash);await p.waitForTimeout(1500);same(free,await now(p),'free camera');
 await p.evaluate(()=>{const c=document.getElementById('c'),f=(t,x)=>c.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:300,buttons:1,button:0,pointerId:1,bubbles:true}));f('pointerdown',500);f('pointermove',540);f('pointerup',540);});n=await now(p);if(n.hash)bad.push({stale:n.hash});
 // the tour's own view, copied as it passes
 await p.evaluate(()=>DIRECTOR.pose(DIRECTOR.make.orbit('Port Beach',{x:1545,y:-722,h:1},110,18),.5));await p.waitForFunction(()=>!DIRECTOR.flight);const tour=await copy(p);const t0=await now(p);await p.close();
 p=await open(new URL(tour).hash);await p.waitForTimeout(1500);same(t0,await now(p),'tour view (it was still moving)');await p.close();
 // straight in from outside, and links that are not ours
 for(const h of['#round-house','#townhall','#oconnor','#whalers-tunnel-walk','#captains-view']){p=await open(h);n=await now(p);console.log(h,n.held,n.hash);if(!n.held||n.on)bad.push({cold:h,n});if(process.env.SHOT){await p.waitForTimeout(3000);await p.screenshot({path:process.env.SHOT+h.slice(1)+'.png'});}await p.close();}
 for(const h of['#nonsense','#at=1,2','#constructor']){p=await open(h);n=await now(p);if(!n.on||n.held)bad.push({odd:h,n});await p.close();}
 const calm=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true,isMobile:true});p=await open('#fremantle-markets',calm);n=await now(p);if(n.held!=='markets')bad.push({calm:n});await p.evaluate(()=>document.getElementById('tidyBtn').click());if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'phone.png'});
 console.log(JSON.stringify({views:ids.length,bad},null,1));await b.close();srv.close();})();
