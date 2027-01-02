/* Checks and plays Freo Hunt in headless Chrome.   node tools/audit/hunt.js [desktop|phone|sideways] [ids, comma separated, or "places" for step 1 only, or "arrows" for step 4 only; "arrows,kerr" checks the arrows for one target and plays it]
   1. Places: every citizen must stand on dry, level ground with nothing fixed or moving within reach. "bad" must be empty.
   2. Play: starting from the whole port, each target is found with real drags, zooms, turns and a tap. "failed" must be empty.
   3. Time: hands take about 1.1 s for a drag, 0.9 s for a zoom, 1 s for a turn and 1 s for a tap. The time allowed (t in 3d/hunt.js) must let someone who has no idea until the last clue (at 60% of the time)
      read it, travel there, sweep the ground that clue leaves open (NEAR, metres each way), make one wrong tap and still have 5 seconds left. "tight" must be empty. These are estimates of a person's pace, not a trial with people.
   4. Guide arrows: for every target, with the clock low, from the whole port, from three places it is off screen and from close up. They must be hidden before the clock is low, then on screen, clear of the clue panel and
      pointing at the target (off screen: moving the view that way must bring it nearer), and gone once it is large enough to spot. "arrows" must be empty.
   Needs playwright; set CHROME to a Chrome binary if it has none. */
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');const root=path.join(__dirname,'../..');
const NEAR={wheel:30,roundhouse:30,southmole:20,ovens:30,rainbow:40,townhall:30,gatehouse:40,sauna:40,orangebox:40,giraffes:35,oconnor:40,bonscott:25,fishermen:40,kerr:40,longley:100,winton:60,curtin:35,lee:60,parker:35,butler:50,elton:40,joe:60};
(async()=>{const side=process.argv[2]==='sideways',phone=side||process.argv[2]==='phone',only=process.argv[3]&&process.argv[3].split(',');
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
 r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(0);
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const cx=await b.newContext(phone?{viewport:side?{width:844,height:390}:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1000,height:680}}),p=await cx.newPage();p.setDefaultTimeout(240000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.route(u=>!u.href.startsWith('http://localhost'),r=>r.abort());await p.goto('http://localhost:'+srv.address().port+'/?detail=high');await p.waitForFunction(()=>window.HUNT&&!document.getElementById('load3d'));await p.waitForTimeout(2500);
await p.evaluate(()=>{R3D.renderer.setPixelRatio(.3);R3D.renderer.setSize(W,H,false);R3D.renderer.shadowMap.autoUpdate=false;}); // a coarse picture is enough here, and much quicker
const cdp=phone?await cx.newCDPSession(p):null,frame=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))});
const out={bad:[],failed:[],tight:[],arrows:[],plays:[],errors};
/* ---------- places ---------- */
if(!only||only[0]==='places')out.bad=await p.evaluate(()=>{DIRECTOR.stop(false);const bad=[],Q=HUNT.TARGETS.filter(t=>t.kind==='person'),m=Q.map(()=>1e9);
 Q.forEach(t=>{for(let i=0;i<12;i++){const x=t.x+Math.cos(i*.524)*2.2,y=t.y+Math.sin(i*.524)*2.2;if(onWater(x,y)){bad.push(t.id+' on water');break;}if(DIRECTOR.top(x,y)>3.4+LIFT(x,y)){bad.push(t.id+' in something '+DIRECTOR.top(x,y)+' m high');break;}}});
 const see=(x,y)=>Q.forEach((t,i)=>{const d=Math.hypot(x-t.x,y-t.y);if(d<m[i])m[i]=d;}),keep=[timeMode,manualHour,simSpeed];
 for(const h of[9,12.5,16]){timeMode='manual';manualHour=h;simSpeed=4;for(let i=0;i<3000;i++){update(.05);if(i%5)continue;PEOPLE.L.forEach(g=>g.mem.forEach((_,j)=>{const q=PEOPLE.member(g,j);see(q[0],q[1]);}));BUSPAX.L.forEach(q=>see(q.x,q.y));RIDERS.at(trMs).forEach(q=>see(q.x,q.y));for(const L of[RTV,BUSV,CYC.V])L.forEach(v=>v.px!==undefined&&see(v.px,v.py));if(DRONE.o.here)see(DRONE.o.pilot.x,DRONE.o.pilot.y);}}
 [timeMode,manualHour,simSpeed]=keep;Q.forEach((t,i)=>{if(m[i]<2.5)bad.push(t.id+' passed at '+m[i].toFixed(1)+' m');});return bad;});
/* ---------- guide arrows ---------- */
if(!only||only[0]==='arrows'){await p.evaluate(()=>{window.DRAW=R3D.renderer.render;R3D.renderer.render=()=>{};}); // nothing needs drawing for this
for(const id of only&&only.length>1?only.slice(1):await p.evaluate(()=>HUNT.TARGETS.map(t=>t.id))){await p.evaluate(id=>HUNT.begin([id]),id);await p.waitForFunction(()=>HUNT.phase==='play');
 out.arrows.push(...await p.evaluate(async id=>{const bad=[],t=HUNT.target,el=document.getElementById('hArrow'),hud=document.getElementById('hHud'),wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r)))),say=(w,m)=>bad.push(id+' '+w+': '+m);
  HUNT.left=HUNT.limit*.5;await wait();if(!el.hidden)say('whole port','shown too early');
  const over=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  const look=async w=>{HUNT.left=HUNT.limit*.2;HUNT.tick(0,.3);await wait();const on=HUNT.plain(t)&&!HUNT.hidden(t),q=P(t.x,t.y,t.top*.5),h=hud.getBoundingClientRect(),inside=q[0]>40&&q[0]<W-40&&q[1]>40&&q[1]<H-40&&!over({left:q[0]-50,right:q[0]+50,top:q[1]-50,bottom:q[1]+50},h);
   if(el.hidden){if(!(on&&q[0]>0&&q[0]<W&&q[1]>0&&q[1]<H))say(w,'no arrow');return;}if(on&&inside)say(w,'still shown when close enough');
   const r=el.firstChild.getBoundingClientRect();if(r.left<0||r.top<0||r.right>W||r.bottom>H)say(w,'off the screen '+[r.left,r.top,r.right,r.bottom].map(Math.round));if(over(r,h))say(w,'over the panel');
   const m=new DOMMatrix(getComputedStyle(el).transform),tx=W/2+m.e,ty=H/2+m.f,dx=m.c*-1,dy=m.d*-1; // the tip, and the way it points
   if(inside){const ex=q[0]-tx,ey=q[1]-ty,l=Math.hypot(ex,ey);if(l>60+Math.abs(P(t.x,t.y,t.top*3)[1]-P(t.x,t.y,0)[1])||(l>8&&(ex*dx+ey*dy)/l<.7))say(w,'misses by '+Math.round(l)+' px');}
   else{const A=unP(W/2,H*.6),B=unP(W/2+dx*40,H*.6+dy*40),gx=B[0]-A[0],gy=B[1]-A[1],ex=t.x-cam.x,ey=t.y-cam.y,c=(gx*ex+gy*ey)/Math.hypot(gx,gy)/Math.hypot(ex,ey);if(!inside&&q[0]<-9000?c<.5:c<.5)say(w,'points the wrong way '+c.toFixed(2));}};
  await look('whole port');const z=cam.z;for(const[k,[ox,oy]]of[[300,0],[-200,260],[120,-320]].entries()){Object.assign(cam,{x:t.x+ox,y:t.y+oy,z:z*6,yaw:k*1.9});await look('off screen '+(k+1));}
  HUNT.closeUp(t);for(let i=0;i<900&&(window.fly||i<5);i++)await wait();await look('close up');return bad;},id));await p.evaluate(()=>HUNT.leave());console.error(id+' arrows');}
await p.evaluate(()=>{R3D.renderer.render=DRAW;});}
/* ---------- play ---------- */
const ids=only?only.filter(k=>k!=='places'&&k!=='arrows'):await p.evaluate(()=>HUNT.TARGETS.map(t=>t.id));
const look=()=>p.evaluate(()=>{const t=HUNT.target,o=HUNT.figures.all[t.id],k=o?HUNT.figures.size(o,R3D.camera):1,q=P(t.x,t.y,t.top*k*.55),c=R3D.camera.position,d=Math.hypot(c.x-t.x,c.y-2-LIFT(t.x,t.y),c.z-t.y),ppm=H/(2*Math.tan(16*Math.PI/180)*d),r=document.getElementById('hHud').getBoundingClientRect();
 const g=(X,Y)=>unP(X,Y),a=g(0,H*.8),b2=g(W,H*.8),u=g(W/2,H*.35),v=g(W/2,H*.95);return{x:q[0],y:q[1],px:Math.max(t.top*k,t.r*2)*ppm,hid:HUNT.hidden(t),phase:HUNT.phase,W,H,top:r.height<H*.6&&r.width>W*.5?r.bottom:0,wide:Math.hypot(a[0]-b2[0],a[1]-b2[1]),deep:Math.hypot(u[0]-v[0],u[1]-v[1])};});
for(const id of ids){await p.evaluate(id=>HUNT.begin([id]),id);await p.waitForFunction(()=>HUNT.phase==='play');const n={drag:0,zoom:0,turn:0,tap:0};let s,ok=false;
 for(let k=0;k<30&&!ok;k++){s=await look();if(s.phase!=='play')break;const mx=s.W/2,my=Math.max(s.H/2,(s.top+s.H)/2);
  if(s.x<s.W*.2||s.x>s.W*.8||s.y<s.top+50||s.y>s.H*.85){ // bring it towards the middle; when it is behind or far off, head that way
   let dx=mx-s.x,dy=my-s.y;if(s.x<-9000){dx=0;dy=-s.H*.4;}const q=Math.min(1,s.W*.42/Math.abs(dx||1),(s.H-s.top)*.38/Math.abs(dy||1));dx*=q;dy*=q;const x0=mx-dx/2,y0=my-dy/2;
   if(phone){await touch('touchStart',[[x0,y0]]);for(let i=1;i<=4;i++){await touch('touchMove',[[x0+dx*i/4,y0+dy*i/4]]);await frame();}await touch('touchEnd',[]);}else{await p.mouse.move(x0,y0);await p.mouse.down();await p.mouse.move(x0+dx,y0+dy,{steps:4});await p.mouse.up();}n.drag++;
  }else if(s.px<44){if(phone){const g=90;await touch('touchStart',[[s.x-30,s.y],[s.x+30,s.y]]);for(let i=1;i<=4;i++){const e=30+(g-30)*i/4;await touch('touchMove',[[s.x-e,s.y],[s.x+e,s.y]]);}await touch('touchEnd',[]);}else{await p.mouse.move(s.x,s.y);for(let i=0;i<3;i++)await p.mouse.wheel(0,-250);}n.zoom++;
  }else if(s.hid&&n.turn<6){if(phone)await p.evaluate(()=>{rotate(.8);});else{await p.mouse.move(mx,my);await p.mouse.down({button:'right'});await p.mouse.move(mx+130,my-30,{steps:4});await p.mouse.up({button:'right'});}n.turn++;
  }else{if(phone)await p.touchscreen.tap(s.x,s.y);else await p.mouse.click(s.x,s.y);n.tap++;await frame();ok=await p.evaluate(()=>HUNT.phase==='show'&&HUNT.results[0]&&HUNT.results[0].pts>0);if(!ok&&n.tap>3)break;}
  await p.waitForTimeout(120);await frame();}
 const travel=n.drag*1.1+n.zoom*.9+n.turn+n.tap,far=2*(NEAR[id]||50),span=v=>Math.max(8,v*s.px/24*.8),sweep=Math.max(1,Math.ceil(far/span(s.wide))*Math.ceil(far/span(s.deep)))*1.6; // screens to look over, zoomed so that the target would be 24 pixels tall, 1.6 s each
 const t=await p.evaluate(id=>HUNT.TARGETS.find(q=>q.id===id).t*(matchMedia('(pointer:coarse)').matches?1.2:1),id),late=3+travel+sweep+3+5,need=Math.ceil(late/.4/5)*5;
 console.error(id+(ok?' found':' NOT FOUND'));out.plays.push(id+': '+(ok?'found':'NOT FOUND')+', '+JSON.stringify(n).replace(/["{}]/g,'')+', knows it '+(3+travel).toFixed(0)+' s, last clue only '+late.toFixed(0)+' s, needs '+need+', allowed '+t);
 if(!ok){out.failed.push(id+' '+JSON.stringify(s));}if(t<need)out.tight.push(id+' needs '+need+', has '+t);await p.evaluate(()=>HUNT.leave());}
console.log(JSON.stringify(out,null,1));await b.close();srv.close();})();
