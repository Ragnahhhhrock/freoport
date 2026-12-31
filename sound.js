/* Freoport sound effects, shared by the 3D port and the map view. Everything is synthesised in the browser (sound-synth.js, in a worker): there are no recordings to load.
   This file only listens to the simulation (ships, cranes, trucks, trains ...); it never changes it.
   - The ear sits part-way between the camera and what it looks at, so a sound is heard when the view is close to the thing making it.
   - KIND sets how loud each looping sound is, the distance at which it is at full level (ref) and where it has faded to nothing (max), in metres.
   - Each tick lists every engine in range and the loudest few get a voice. One-off sounds (clunks, horns) fire when the simulation changes state.
   Off until the visitor presses the button, because browsers block sound before that; the choice is remembered.
   - Phones: a tall narrow screen shows the port from much further off, so the ear goes by the width there, and the level is raised for small speakers. On iPhone the page asks for a 'playback' audio session, or the silent switch would mute it. */
(function(){
'use strict';
const btn=document.getElementById('sfxBtn'),AC=window.AudioContext||window.webkitAudioContext;if(!btn)return;if(!AC){btn.hidden=true;return;}
const SR=24000,R=Math.random,three=!!document.getElementById('ov'),coarse=matchMedia('(pointer:coarse)').matches,VOICES=coarse?14:26;
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));

const KIND={shipIdle:[.55,60,520],shipRun:[.95,70,750],tug:[.7,40,420],ferry:[.7,45,480],launch:[.5,25,260],diesel:[.62,24,280],bus:[.6,24,280],straddle:[.5,26,280],petrol:[.2,12,110],tyre:[.42,16,200],loco:[.85,45,520],emu:[.5,32,380],wheels:[.8,36,430],crane:[.32,40,330],beep:[.05,22,200],bell:[.3,30,300],yard:[.75,190,1500],siren:[.07,45,520],prop:[.6,110,1700],heli:[.85,120,1900],drone:[.3,14,260]};
const CAP={yard:3,siren:1,tyre:4,petrol:2,diesel:4,bus:3,straddle:3,crane:3,shipIdle:3,beep:1,tug:3,ferry:2};
const HIT={bang:[1.7,75,1100],rods:[.45,40,420],cannon:[2.4,190,2600],gull:[.3,60,500],door:[.6,12,130],start:[.6,14,150],toot:[.6,45,560],clunk:[1.6,60,800],clank:[.55,42,420],hornBig:[1.5,170,2200],hornMid:[1.4,150,1900],hornFerry:[1.1,110,1300],hornTrain:[1.1,90,1000],hornFreight:[1.2,100,1200]};

/* ---------- playing them ---------- */
let ac=null,out=null,on=false,timer=0,last=0;const bufs={},voices=new Map(),seen=new Map(),ids=new WeakMap(),lastHit={};let idn=0,shots=null;
const toBuf=x=>{const b=ac.createBuffer(1,x.length,SR);b.getChannelData(0).set(x);return b;};
const MANY={clunk:7,clank:5,bang:4,rods:4,gull:4,toot:2};
const pick=k=>bufs[k]&&bufs[k][Math.floor(R()*bufs[k].length)]; // undefined until the worker has made it
function makeAll(){let w;try{w=new Worker('/sound-synth.js?v=5');}catch(e){return;}const Q=['yard','clunk','clank','shipIdle','diesel','straddle','crane','tyre','bus','bang'];for(const k of[...Object.keys(KIND),...Object.keys(HIT)])if(!Q.includes(k))Q.push(k);for(const k in MANY)for(let i=1;i<MANY[k];i++)Q.push(k);
  let left=Q.length;w.onmessage=e=>{(bufs[e.data[0]]=bufs[e.data[0]]||[]).push(toBuf(e.data[1]));if(!--left){w.terminate();FP.ready=true;}};Q.forEach(k=>w.postMessage([k]));}
const ear={x:0,y:0,h:0},rush={};
function placeEar(){const zoom=cam.z*VW.S*Math.tan(16*Math.PI/180)*2,dist=Math.min(innerHeight,innerWidth*.625)/zoom,k=dist*(three?.5:.25),cp=Math.cos(cam.pitch);ear.x=cam.x+VW.s*cp*k;ear.y=cam.y+VW.c*cp*k;ear.h=(three&&cam.hk?6+(cam.h-6)*cam.hk:6)+VW.sp*k;}
function hear(x,y,h,ref,max){const dx=x-ear.x,dy=y-ear.y,d=Math.hypot(dx,dy,h-ear.h);if(d>=max)return null;const f=1-(d/max)**2;return{g:Math.min(1,ref/d)*f*f,pan:cl((dx*VW.c-dy*VW.s)/Math.max(d,30),-1,1)*.8,lp:500+13000*Math.exp(-d/260)};}
function chain(buf,loop){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),p=ac.createStereoPanner?ac.createStereoPanner():null;s.buffer=buf;s.loop=loop;f.type='lowpass';f.Q.value=.5;s.connect(f);f.connect(g);if(p){g.connect(p);p.connect(out);}else g.connect(out);s.onended=()=>{(p||g).disconnect();};return{s,f,g,p};}
function hit(k,x,y,h,rate=1,gain=1){const now=ac.currentTime,horn=k[0]==='h',c=HIT[k],q=hear(x,y,h,c[1],c[2]),buf=pick(k);if(!q||!buf||q.g<.004||now-(lastHit[k]||-9)<(horn?1.5:.07))return;lastHit[k]=now;const v=chain(buf,false);v.s.playbackRate.value=rate;v.f.frequency.value=q.lp;v.g.gain.value=q.g*c[0]*gain;if(v.p)v.p.pan.value=q.pan;v.s.start();FP.log.push(k);if(FP.log.length>200)FP.log.shift();}
const idOf=o=>{let i=ids.get(o);if(!i)ids.set(o,i=++idn);return i;};

function tick(){
  if(!on||ac.state!=='running')return;const now=ac.currentTime,dt=Math.max(.02,now-last);last=now;placeEar();const C=[],speed=simSpeed||1,stamp=now;
  // how fast something is really moving in the model, whatever the time speed; fresh is true the first time it is seen or after a jump
  const track=(key,x,y)=>{let s=seen.get(key);if(!s){s={x,y,v:0,fresh:true,t:stamp};seen.set(key,s);return s;}const d=Math.hypot(x-s.x,y-s.y);s.fresh=d>60+dt*speed*60||stamp-s.t>1.5;if(!s.fresh)s.v+=(d/dt/speed-s.v)*Math.min(1,dt*5);else s.v=0;s.x=x;s.y=y;s.t=stamp;return s;};
  const put=(key,k,x,y,h,lv,rate)=>{if(lv<.02)return;const c=KIND[k],q=hear(x,y,h,c[1],c[2]);if(q&&q.g*lv*c[0]>.0015){q.g*=lv*c[0];q.id=key+k;q.k=k;q.rate=rate;C.push(q);}};
  const alongHull=o=>{const c=Math.cos(o.a||0),n=Math.sin(o.a||0),u=cl((ear.x-o.x)*c+(ear.y-o.y)*n,-o.len*.45,o.len*.3);return[o.x+c*u,o.y+n*u];}; // nearest part of the hull

  ships.forEach(s=>{const id='s'+idOf(s),t=track(id,s.x,s.y),[x,y]=alongHull(s),sail=s.d.kind==='sail',sz=sail?.35:1,run=cl(t.v/14,0,1),h=sail?3:9;
    if(sail){if(s.state!=='work')put(id,'launch',x,y,h,.7*(1-(s.sails||0)),.8);}
    else{put(id,'shipIdle',x,y,h,1-.6*run,s.len>200?.92:1.06);put(id,'shipRun',x,y,h,s.state==='work'?0:.25+.75*run,cl(.8+t.v/90,.8,1.25)*(s.len>200?.95:1.08));}
    const w=sail?'hornMid':s.len>200?'hornBig':'hornMid',in_=s.x>-1350;
    if(!t.fresh&&((t.st==='work'&&s.state==='depart')||(s.state==='arrive'&&t.st==='arrive'&&in_&&!t.in)))hit(w,s.x,s.y,24,sail?1.5:1,sz===1?1:.5); // one long blast on leaving the berth, and one coming up to the entrance
    t.st=s.state;t.in=in_;});
  anchored.forEach((s,i)=>{const[x,y]=alongHull(s);put('a'+i,'shipIdle',x,y,9,.8,.95);});
  ferries.forEach((f,i)=>{if(!f.vis){seen.delete('f'+i);return;}const t=track('f'+i,f.x,f.y),r=cl(t.v/14,0,1);put('f'+i,'ferry',f.x,f.y,3,.22+.78*r,.72+.45*r);if(!t.fresh&&t.st==='berthed'&&f.state==='under way')hit('hornFerry',f.x,f.y,9,f.len>34?1:1.12);t.st=f.state;});
  tugs.forEach((k,i)=>{const t=track('t'+i,k.x,k.y),r=cl(t.v/22,0,1),work=k.ph==='swing'||k.ph==='push'||k.ph==='draw'||k.ph==='tow';put('t'+i,'tug',k.x,k.y,4,k.ph==='home'?.16:Math.max(.45+.55*r,work?.9:0),work?1.12:.75+.45*r);});
  boats.forEach((b,i)=>{const t=track('b'+i,b.x,b.y),r=cl(t.v/30,0,1);put('b'+i,'launch',b.x,b.y,2,.3+.7*r,.75+.6*r);});
  PLEASURE.L.forEach(b=>{b.sid=b.sid||'p'+Math.random();const s=b.sail?b.set:0;if(s<.9)put(b.sid,'launch',b.x,b.y,1.5,(b.v<.2?.1:.2+.5*cl(b.v/11,0,1))*(1-s),(b.sail?.7:b.len>9?.8:1.1)+.6*cl(b.v/12,0,1));}); // private boats: engine off once a yacht is under sail
  CRAFT.forEach(c=>{if(c.delay>0)return;c.sid=c.sid||'w'+Math.random();const r=cl(c.v/15,0,1);put(c.sid,'launch',c.x,c.y,1,c.v<.2?.12:.3+.6*r,(c.kind==='irb'?1.15:1.35)+.75*r);}); // small two-stroke outboard, and the higher note of a jet ski

  AIR.forEach((a,i)=>{const p=a.spool===undefined?1:a.spool;if(a.heli)put('h'+a.id,'heli',a.x,a.y,a.z+3,p*(a.state==='pad'?.55:a.type==='rescue'?1:.75),(a.type==='rescue'?1:.76)*(.45+.55*p));else put('h'+a.id,'prop',a.x,a.y,a.z+2,1,a.type==='low'?1.08:1);});

  {const o=DRONE.o;if(o.here&&o.spin>.05)put('drone','drone',o.x,o.y,o.z+1,o.spin,.55+.4*o.spin+.012*o.v+.05*Math.max(-1,Math.min(1,o.vz/3)));} // four small propellers: higher as it climbs or speeds up

  // quay cranes: motors while the trolley and hoist move, twistlocks as a box is picked up, a clunk as it lands
  cranes.forEach((c,i)=>{const id='c'+i,y=QN+c.tr;let t=seen.get(id);if(!t)seen.set(id,t={q:c.q,tr:c.tr,h:c.h,m:0});t.t=stamp;const mv=(Math.abs(c.tr-t.tr)+Math.abs(c.h-t.h))/dt/speed;t.m+=(cl(mv/26,0,1)-t.m)*Math.min(1,dt*6);
    put(id,'crane',c.cx,QN-10,42,t.m,.75+.55*t.m);const past=k=>c.q-t.q<1.5&&Math.floor(c.q-k)>Math.floor(t.q-k);
    if(past(.12))hit('clank',c.cx,y,c.h*.5,1);if(past(.62))hit('clunk',c.cx,y,c.mode==='load'?16:3,.9+R()*.2);t.q=c.q;t.tr=c.tr;t.h=c.h;});
  // straddle carriers: a clank as they lift a box, a clunk as they set it on the stack
  movers.forEach(m=>{const id='m'+idOf(m),t=track(id,m.x,m.y),r=cl(t.v/30,0,1);if(t.box!==!!m.box){if(FP.ticks&&t.box!==undefined)hit(m.box?'clank':'clunk',m.x,m.y,6,.9);t.box=!!m.box;}put(id,'straddle',m.x,m.y,7,.5+.5*r,.8+.5*r);});
  trucks.forEach(k=>{const id='k'+idOf(k),t=track(id,k.x,k.y),r=cl(t.v/32,0,1);put(id,'diesel',k.x,k.y,2,.55+.45*r,.85+.75*r);if(k.state==='back')put(id,'beep',k.x,k.y,2,1,1);if(t.st==='in'&&k.state==='stop')hit('clunk',k.x,k.y,3,1.05+R()*.15,.8);t.st=k.state;});
  const road=(id,x,y,ty)=>{const t=track(id,x,y),r=cl(t.v/18,0,1);
    if(ty==='bus')put(id,'bus',x,y,2,.6+.4*r,.82+.8*r);else if(ty==='truck'||ty==='semi')put(id,'diesel',x,y,2,(ty==='semi'?.6:.45)+.4*r,(ty==='semi'?.85:1.05)+.75*r);else put(id,'petrol',x,y,1,ty==='van'?1:ty==='moto'?1.15:.8,ty==='moto'?1.05+1.9*r:.7+1.3*r);
    put(id,'tyre',x,y,1,r*(ty==='car'?.8:ty==='moto'?.4:1),.75+.4*r);};
  const nearby=(x,y)=>Math.abs(x-ear.x)<300&&Math.abs(y-ear.y)<300;
  // parked cars (parking.js): doors shutting, the engine starting, and running while the lights are on
  PARKING.S.forEach((s,i)=>{const v=s.v;if(!v||s.st==='coming'||s.st==='go'||!nearby(s.x,s.y))return;const id='P'+i,o=seen.get(id)||{};if(o.dr)for(let k=0;k<4;k++)if(o.dr[k]>.02&&s.dr[k]<=.02)hit('door',s.x,s.y,1,(v.t==='truck'?.75:.95)+R()*.1);if(o.st==='in'&&s.st==='start')hit('start',s.x,s.y,1,(v.t==='truck'?.65:.95)+R()*.12);if(o.st&&s.st==='rev'||s.st==='start'&&s.t>1.4)put(id,v.t==='truck'?'diesel':'petrol',v.px,v.py,1,.8,.75);seen.set(id,{x:s.x,y:s.y,t:stamp,st:s.st,dr:[...s.dr]});});
  RTV.forEach(v=>{if(v.px!==undefined&&nearby(v.px,v.py))road('r'+idOf(v),v.px,v.py,v.t);});BUSV.forEach(v=>{if(nearby(v.px,v.py))road('r'+idOf(v),v.px,v.py,'bus');});
  utes.forEach(v=>{if(v.x!==undefined)road('r'+idOf(v),v.x,v.y,'van');});cars.forEach(v=>road('r'+idOf(v),v.x,v.y,'car'));

  // trains: whine and wheel chatter from the nearest car, louder where the line crosses a road
  const near=L=>L.reduce((a,b)=>Math.hypot(b.x-ear.x,b.y-ear.y)<Math.hypot(a.x-ear.x,a.y-ear.y)?b:a),shut=TRAINS.crossing(trMs),X=TRAINS.XC;
  pTrains().forEach(q=>{if(!q.cars.length)return;const id='p'+q.d+'|'+q.m.arr+'|'+q.m.dep,lead=q.cars[q.dir==='out'?0:q.cars.length-1],mid=q.cars[q.cars.length>>1],c=near(q.cars),t=track(id,mid.x,mid.y),r=cl(t.v/18,0,1),h=(c.h||0)+1.5,atX=q.cars.some(k=>Math.hypot(k.x-X.x,k.y-X.y)<16);
    put(id,'emu',c.x,c.y,h,.14+.86*r,.45+.75*r);put(id,'wheels',c.x,c.y,h,cl(t.v/5,0,1)*(atX?1.35:.55+.35*r),cl(.35+r*.95,.4,1.3));
    const d=Math.hypot(lead.x-X.x,lead.y-X.y),toward=q.dir==='out'?lead.x<X.x:lead.x>X.x;if(!t.fresh&&((t.d>190&&d<=190&&toward)||(t.stop&&!q.stop)))hit('hornTrain',lead.x,lead.y,(lead.h||0)+3); // for the crossing, and on leaving Fremantle
    t.d=d;t.stop=q.stop;});
  put('x','bell',X.x,X.y,3,shut?1:0,1);
  // the container train: engine, wheels, a horn before each group of crossings, and bells while a crossing is shut
  FREIGHT.XG.forEach((g,i)=>{if(g.shut)put('fx'+i,'bell',g.x,g.y,3,1,1);});
  {const o=frNow;if(o&&o.cars.length){const id='g'+o.v.id+o.phase,lo=o.cars[0].k==='loco'?o.cars[0]:null,r=cl(o.speed/11,0,1);let t=seen.get(id);if(!t)seen.set(id,t={s:null});t.t=stamp;
    if(lo){const run=o.moving||o.shunt;put(id,'loco',lo.x,lo.y,lo.h+3,run?.75+.25*r:.45,run?.95+.25*r:.8);}
    if(o.moving){const c=near(o.cars);put(id,'wheels',c.x,c.y,c.h+1.5,FREIGHT.XG.some(g=>g.on&&Math.hypot(g.x-c.x,g.y-c.y)<30)?1.4:.5+.6*r,.5+.55*r);
      const s=o.dir>0?o.hi:o.lo;if(lo&&t.s!==null&&Math.abs(s-t.s)<60&&HORN.some(k=>{const m=k-o.dir*170;return(t.s-m)*(s-m)<=0&&t.s!==s;}))hit('hornFreight',lo.x,lo.y,lo.h+4);t.s=s;}}
   if(o)o.stackers.forEach((s,i)=>{if(!s.busy)return;put('rs'+i,'straddle',s.x,s.y,2,.8,1);const t=seen.get('q'+i)||{};if(t.box&&!s.box)hit('clunk',s.x,s.y,3,.95+R()*.2,.8);seen.set('q'+i,{box:!!s.box,t:stamp});});}

  // a straddle carrier that has gone has just put its box down
  seen.forEach((s,k)=>{if(s.t===stamp)return;if(k[0]==='m'&&stamp-s.t<1)hit('clunk',s.x,s.y,5,.95+R()*.2,.8);if(k[0]==='m'||stamp-s.t>6)seen.delete(k);});

  /* The working port. Every berth with a ship alongside has a bed of noise, and work comes in rushes: for a while a terminal is all bangs, sounders and toots, then it eases off.
     The more of its cranes are working, the louder and busier it is. */
  berths.forEach((b,i)=>{const s=b.ship;if(!s||s.state!=='work'||s.d.kind==='sail')return;const box=s.d.kind==='cont'&&!s.call,busy=box?cranes.filter(c=>c.b===b&&c.raise<.12).length/3:.35,N=b.side==='N',r=rush[i]||(rush[i]={v:.6,to:1,t:now+15+R()*15});
    if(now>r.t){r.to=r.to>.6?.15+R()*.3:.75+R()*.25;r.t=now+(r.to>.6?22+R()*35:9+R()*16);}r.v+=(r.to-r.v)*Math.min(1,dt*.35);const lv=busy*r.v;
    put('y'+i,'yard',cl(ear.x,b.x-s.len/2,b.x+s.len/2),N?cl(ear.y,QN-150,QN):QS,6,.3+.35*busy+.5*lv,.94+.03*i);
    if(speed>3)return;const at=()=>[b.x+(R()-.5)*s.len*.8,N?QN+(R()<.55?R()*s.wid:-R()*150):QS-R()*s.wid],go=(rate,f)=>{if(R()<rate*lv*dt)f(...at());};
    go(.16,(x,y)=>hit('bang',x,y,8,.85+R()*.35,.5+R()*.5));go(.7,(x,y)=>hit('clunk',x,y,8,.8+R()*.5,.3+R()*.5));go(.5,(x,y)=>hit('rods',x,y,14,.85+R()*.4,.5+R()*.5));if(N)go(.12,(x,y)=>hit('toot',x,QN-30-R()*110,3,.85+R()*.4));
    if(box){if(now>(r.st||0)&&R()<.06*lv*dt){r.st=now+5+R()*6;r.sx=b.x+(R()-.5)*120;}if(now<r.st&&r.sx!==undefined&&lv>.1)put('w'+i,'siren',r.sx,QN-12,5,1,1);}});
  cranes.forEach((c,i)=>{if(c.raise>.13&&c.raise<.95&&c.b.ship)put('u'+i,'siren',c.cx,QN-12,20,1,.94);}); // booms going up or down
  if(env.day>.3&&R()<.16*dt){const G=WILD.birds.filter(b=>b.sp==='gull'&&b.st!=='sit'&&Math.hypot(b.x-ear.x,b.y-ear.y,b.z-ear.h)<420);if(G.length){const b=G[Math.floor(R()*G.length)];hit('gull',b.x,b.y,b.z,.9+R()*.25);}} // the gulls on screen do the crying

  // the Round House gun (3d/cannon.js): the boom arrives later the further away it is heard
  if(window.CANNON&&CANNON.shots!==shots){if(shots!==null){const{x,y,h}=CANNON;setTimeout(()=>{if(on&&ac.state==='running')hit('cannon',x,y,h,.96+R()*.08);},Math.min(4000,Math.hypot(x-ear.x,y-ear.y)/343*1000));}shots=CANNON.shots;}

  // the loudest get the voices
  C.sort((a,b)=>b.g-a.g);const n={},keep=new Set();for(const q of C){if(keep.size>=VOICES)break;n[q.k]=(n[q.k]||0)+1;if(CAP[q.k]&&n[q.k]>CAP[q.k])continue;let v=voices.get(q.id);
    if(!v){const buf=pick(q.k);if(!buf)continue;v=chain(buf,true);v.g.gain.value=0;v.f.frequency.value=q.lp;v.s.playbackRate.value=q.rate;if(v.p)v.p.pan.value=q.pan;v.s.start(0,q.k==='bell'||q.k==='beep'||q.k==='siren'?0:R()*v.s.buffer.duration);voices.set(q.id,v);}
    v.level=q.g;v.g.gain.setTargetAtTime(q.g,now,.12);v.f.frequency.setTargetAtTime(q.lp,now,.15);v.s.playbackRate.setTargetAtTime(q.rate,now,.25);if(v.p)v.p.pan.setTargetAtTime(q.pan,now,.12);keep.add(q.id);}
  voices.forEach((v,k)=>{if(keep.has(k))return;v.g.gain.setTargetAtTime(0,now,.12);v.s.stop(now+.8);voices.delete(k);});
  FP.ticks++;
}
const HORN=[FREIGHT.XG[0],FREIGHT.XG[2],FREIGHT.XG[4],FREIGHT.XG[6],FREIGHT.XG[7]].map(g=>g.s); // where the freight train sounds its horn: Tydeman Road, Peter Hughes Drive, the West End, the fishing boat harbour and Marine Terrace

/* ---------- the button ---------- */
const FP=window.FPSFX={voices,log:[],ticks:0,bufs,ear,get rush(){return rush;},get on(){return on;},get ac(){return ac;},get out(){return out;}};
function ui(){btn.setAttribute('aria-pressed',on);btn.setAttribute('aria-label','Turn port sounds '+(on?'off':'on'));btn.title='Port sounds '+(on?'on':'off')+' (N)';}
const LEVEL=coarse?1.5:.9;
function session(t){try{if(navigator.audioSession)navigator.audioSession.type=t;}catch(e){}}
const stuck=()=>on&&ac&&ac.state!=='running'; // the browser refused, or a call or the lock screen interrupted it
function wake(){if(ac.state!=='running')ac.resume().then(()=>{last=ac.currentTime;}).catch(()=>{});}
function start(){session('playback');if(!ac){ac=new AC();out=ac.createGain();const c=ac.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;out.connect(c);c.connect(ac.destination);makeAll();}
  out.gain.cancelScheduledValues(ac.currentTime);out.gain.setTargetAtTime(LEVEL,ac.currentTime,.25);wake();last=ac.currentTime;seen.clear();FP.ticks=0;clearInterval(timer);timer=setInterval(tick,90);}
function set(v,save){on=v;if(v)start();else{clearInterval(timer);if(ac){out.gain.setTargetAtTime(0,ac.currentTime,.06);voices.forEach(q=>q.s.stop(ac.currentTime+.4));voices.clear();setTimeout(()=>{if(!on){ac.suspend();session('auto');}},450);}}ui();if(save)try{localStorage.setItem('fpSfx',v?'1':'0');}catch(e){}}
btn.addEventListener('click',()=>{if(stuck())wake();else set(!on,true);});
for(const k of['pointerup','touchend','click','keyup'])addEventListener(k,e=>{if(stuck()&&!document.hidden&&!btn.contains(e.target))wake();},true); // a drag does not count as permission on a phone, so keep trying until a tap does
addEventListener('keydown',e=>{if((e.key!=='n'&&e.key!=='N')||e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;const t=e.target;if(t&&(/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)||t.isContentEditable))return;set(!on,true);});
document.addEventListener('visibilitychange',()=>{if(!ac||!on)return;if(document.hidden)ac.suspend();else wake();});
// someone who left the sounds on gets them back at their first tap, click or key, which is as early as a browser allows
let was=false;try{was=localStorage.getItem('fpSfx')==='1';}catch(e){}
if(was){const ev=['pointerup','keyup'],go=e=>{ev.forEach(k=>removeEventListener(k,go,true));if(on||btn.contains(e.target)||(e.key||'').toLowerCase()==='n')return;set(true);};ev.forEach(k=>addEventListener(k,go,true));}
ui();
})();
