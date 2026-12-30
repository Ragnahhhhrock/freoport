/* Private boats passing through the harbour between the Swan River and the ocean: flybridge cruisers, sports cruisers, motor yachts, trailer boats and sailing yachts. Shared by the 3D port and the map view.
   Published (Fremantle Ports, advice to recreational boat users): 8 knots at most in the Inner Harbour, keep to the right of the main channel, keep 50 m off ships, give way to them, and do not stop to look.
   Also known: river yachts lower their masts to get under the Fremantle bridges, and raise them again in the harbour.
   Assumed: how many boats are out and when, their tracks, where they wait, where the masts go up and down, sizes, speeds outside the moles, colours. Nothing here is live.

   How they keep clear. Outbound boats have a lane on the north side of the channel, inbound boats one on the south side.
   - A boat only enters the swing basin when no ship is on the move: outbound boats wait above the last berth, inbound boats in the lee of the South Mole (gate). Ships in turn wait for the basin to empty (clear()).
   - Boats going the same way keep their distance from the one ahead (lead()).
   - Each looks 24 seconds ahead at the ferries' timetable and at where the tugs, the pilot boat and ships are heading, and slows or stops short of anything it would meet (choose()). */
const PLEASURE=(function(){
  const L=[],KN=.5144,IN=8*KN;
  const TYPES={ // n label, len and wid in metres, cruise speed outside the moles in m/s, share of the boats out
    fly:{n:'Flybridge cruiser',len:12.6,wid:4.4,sp:9.5,share:26,cols:3},sport:{n:'Sports cruiser',len:10.2,wid:3.4,sp:11,share:16,cols:3},motor:{n:'Motor yacht',len:18.6,wid:5.2,sp:9,share:9,cols:2},
    cuddy:{n:'Half-cabin fishing boat',len:6.6,wid:2.45,sp:11.5,share:14,cols:3},open:{n:'Centre console fishing boat',len:5.9,wid:2.3,sp:12.5,share:13,cols:3},
    sloop:{n:'Yacht',len:9.6,wid:3.1,sp:3.1,share:14,cols:3,sail:1},sloopL:{n:'Yacht',len:11.8,wid:3.7,sp:3.5,share:8,cols:3,sail:1}};
  let W=null,timer=9,start=true,tick=0,F=[],held=false;
  function build(){
    // the river: either side of the line the Perth ferries take. At the railway bridge the ferries have the middle span and boats the ones next to it
    const side=x=>x>1830?11.5:x>1700?lerp(24.5,11.5,(x-1700)/130):24.5,riv=mkRoute(F_RIV,3).p,off=(p,o)=>p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;k=o*side(q[0]);return[q[0]-(b[1]-a[1])/l*k,q[1]+(b[0]-a[0])/l*k];}).filter((q,i)=>i%3===0||i===p.length-1);
    const down=off(riv,1).filter(q=>q[0]>1490),up=off(riv,-1).filter(q=>q[0]>1490).reverse(); // F_RIV runs downstream, so the right-hand side going down is the north bank
    const near=(r,x,y)=>{let k=0,d=1e9;for(let i=0;i<r.p.length;i++){const e=Math.hypot(r.p[i][0]-x,r.p[i][1]-y);if(e<d){d=e;k=i;}}return r.cum[k];};
    const OB=[[1190,60],[900,60],[600,60],[300,60],[60,57],[0,49],[-100,37],[-200,27],[-300,14],[-350,5],[-388,0],[-412,-9],[-445,-36],[-500,-68],[-600,-129],[-700,-206],[-800,-291],[-900,-377],[-1000,-452]];
    const IB=[[-1000,-188],[-945,-172],[-880,-120],[-800,-55],[-700,15],[-600,88],[-500,146],[-400,180],[-300,193],[-200,198],[-60,203],[200,206],[600,206],[900,206],[1190,206]];
    const outSea=[[-1100,-530],[-1250,-592],[-1500,-668],[-1800,-712],[-2200,-752],[-2800,-880],[-3800,-1110]],outSail=[[-1100,-534],[-1230,-628],[-1400,-712],[-1700,-880],[-2150,-1140],[-2700,-1420],[-3600,-1900]];
    const inSea=[[-3800,-500],[-2800,-400],[-2250,-405],[-1850,-392],[-1600,-352],[-1400,-300],[-1200,-246]],inSail=[[-3600,300],[-2700,90],[-2150,10],[-1850,-20],[-1600,-60],[-1400,-120],[-1200,-206]];
    const mk=(p,m)=>{const r=mkRoute(p,3);r.m=[0,...m.map(q=>near(r,q[0],q[1])),r.len];return r;};
    const upA=[[1455,199],[1408,133],[1350,86],[1290,66]],upB=[[1455,199],[1412,136],[1378,72],[1346,34],[1310,22],[1262,42]],dnA=[[1280,216],[1370,240],[1440,268]],dnB=[[1262,240],[1296,290],[1338,309],[1384,300],[1440,274]];
    const MO=[[1455,199],[1190,60],[-1000,-452]],MI=[[-1000,-188],[1190,206],[1505,332]];
    W={out:{lane:mk([...down,...upA,...OB,...outSea],MO),sail:mk([...down,...upB,...OB,...outSail],MO)},in:{lane:mk([...inSea,...IB,...dnA,...up],MI),sail:mk([...inSail,...IB,...dnB,...up],MI)}};
    for(const k of['lane','sail']){const o=W.out[k],i=W.in[k];o.gate=near(o,1296,k==='sail'?24:67);o.free=near(o,30,54);i.gate=near(i,-478,156);i.free=near(i,1262,k==='sail'?240:213);}
    W.out.sail.spot=near(W.out.sail,1346,36);W.in.sail.spot=near(W.in.sail,1338,308);
  }
  // how far along the way, on a scale shared by both routes in one direction
  const prog=(b,s)=>{const m=b.r.m,M=W[b.dir].lane.m;let i=0;while(i<m.length-2&&s>m[i+1])i++;return M[i]+(M[i+1]-M[i])*clamp((s-m[i])/((m[i+1]-m[i])||1),0,1);};
  const unprog=(r,dir,p)=>{const m=r.m,M=W[dir].lane.m;let i=0;while(i<M.length-2&&p>M[i+1])i++;return m[i]+(m[i+1]-m[i])*clamp((p-M[i])/((M[i+1]-M[i])||1),0,1);};
  const place=b=>{const q=routeXY(b.r,b.s),e=b.len*.5,f=routeXY(b.r,b.s+e),g=routeXY(b.r,b.s-e);b.x=q[0];b.y=q[1];b.a=Math.atan2(f[1]-g[1],f[0]-g[0]);};
  const poseAt=(b,s)=>{const q=routeXY(b.r,s),f=routeXY(b.r,s+6),g=routeXY(b.r,s-6);return{x:q[0],y:q[1],a:Math.atan2(f[1]-g[1],f[0]-g[0]),len:b.len,wid:b.wid};};
  const inside=b=>b.s>b.r.gate+1&&b.s<b.r.free;         // in, or committed to, the water where ships swing
  const clear=(T=0)=>!L.some(b=>inside(b)&&(b.r.free-b.s)/3.5>T); // T: seconds the last of them may still need to get out
  // open for boats: no ship moving or about to, and the tugs finished with their job
  const open=()=>!held&&!ships.some(s=>s.call||s.state==='arrive'||(s.state==='depart'&&s.x>-620))&&!tugs.some(t=>t.ph!=='home'&&t.ph!=='back');
  const limit=(b,x)=>x>-1080?Math.min(IN,b.in):lerp(Math.min(IN,b.in),b.sp,clamp((-1080-x)/(b.sail?120:320),0,1));
  // the boat ahead in the same lane, and lanes about to join: how much room is left
  function lead(b){let room=1e9;const p=prog(b,b.s);for(const o of L){if(o===b||o.dir!==b.dir)continue;const q=prog(o,o.s);if(q<p||(q===p&&L.indexOf(o)>L.indexOf(b))||q-p>170)continue;
      const same=[0,40,80].some(k=>{const u=routeXY(b.r,unprog(b.r,b.dir,q+k)),v=routeXY(o.r,unprog(o.r,o.dir,q+k));return Math.hypot(u[0]-v[0],u[1]-v[1])<11;});if(same)room=Math.min(room,q-p-(b.len+o.len)/2-9-(b.sail||o.sail?5:0));}return room;}
  // where everything with right of way will be over the next 24 seconds
  function look(){F=[];const t0=ferryNow();for(let u=0;u<=24;u+=2){const A=[];ferries.forEach(f=>{if(!f.b)return;const q=ferryAt(f.b,t0+u*1e3-(f.lag||0));if(q)A.push({x:q.x,y:q.y,a:q.a,len:f.len,wid:f.wid,m:3});});
      tugs.concat(pilotCraft).forEach(t=>A.push({x:t.x+(t.vx||0)*u,y:t.y+(t.vy||0)*u,a:t.a,len:t.len,wid:t.wid,m:5}));
      ships.forEach(s=>{const v=s.pv||[0,0];A.push({x:s.x+v[0]*u,y:s.y+v[1]*u,a:s.a||0,len:s.len,wid:s.wid,m:12});});anchored.forEach(s=>A.push({...s,m:20}));F.push(A);}}
  function meets(b,v){for(let i=0;i<F.length;i++){const q=poseAt(b,b.s+v*i*2);for(const w of F[i])if(hullsMeet(q,w,w.m))return i*2;}return 99;}
  function choose(b,v){let best=0,bt=-1;for(const k of[1,.55,0]){const t=meets(b,v*k);if(t===99)return k;if(t>bt){bt=t;best=k;}}return best;}
  const day=()=>env.sunEl>-1&&env.fog<.3&&env.rain<.4&&env.wind<42&&env.gust<65;
  function add(dir,s,type){let k=type;if(!k){let u=Math.random()*100;for(const t in TYPES){k=t;if((u-=TYPES[t].share)<0)break;}}
    const T=TYPES[k],r=W[dir][T.sail?'sail':'lane'],b={kind:k,name:T.n,len:T.len,wid:T.wid,sail:!!T.sail,sp:T.sp*rnd(.92,1.08),in:rnd(3.7,4.1),dir,r,s,col:Math.floor(Math.random()*T.cols),v:0,ph:Math.random()*6,k:1,mast:1,set:0,boom:0,heel:0,hold:0};
    if(T.sail)b.mast=dir==='out'?(s>r.spot?1:0):(s<r.spot?1:0);b.v=limit(b,routeXY(r,s)[0]);place(b);if(hullAt(b,b,24))return null;L.push(b);return b;}
  function seed(){L.length=0;if(!day())return;const n=cap()*.7,quiet=open();for(let i=0;i<n*3&&L.length<n;i++){const dir=Math.random()<share()?'out':'in',r=W[dir].lane,s=r.len*rnd(.03,.8);const b=add(dir,s);if(!b)continue;
      if((!quiet&&b.s>b.r.gate-60&&b.s<b.r.free)||lead(b)<25||L.some(o=>o!==b&&lead(o)<25))L.splice(L.indexOf(b),1);}}
  const cap=()=>window.innerWidth<700?7:isWeekend()?14:9;
  const share=()=>{const h=new Date(simDate().getTime()+8*36e5).getUTCHours();return h<11?.72:h<14?.5:.28;}; // out in the morning, home in the afternoon
  /* sails: the wind in the model's frame, and how a yacht on heading a would set her sails to it. on is false when it is too light or too far ahead */
  function trim(a){const w=env.windDir*rad,e=-Math.sin(w),z=Math.cos(w),x=e*FRC-z*FRS,y=e*FRS+z*FRC,rel=Math.atan2(Math.sin(Math.atan2(-y,-x)-a),Math.cos(Math.atan2(-y,-x)-a)),k=Math.abs(rel);
    return{on:env.wind>7&&k>.68,boom:Math.sign(rel)*clamp((k-.45)*.55,.1,1.3),heel:-Math.sign(rel)*Math.min(.3,env.wind/38*.26)*Math.sin(Math.min(k,Math.PI/2)+.1)};}
  function update(dt){if(!W)build();
    ships.forEach(s=>{if(s.px!==undefined&&dt>0){const v=[(s.x-s.px)/dt,(s.y-s.py)/dt];s.pv=Math.hypot(v[0],v[1])<80?v:[0,0];}s.px=s.x;s.py=s.y;});
    if(start||me.stale){start=me.stale=false;seed();}
    timer-=dt;if(timer<=0){timer=rnd(.55,1.45)*(isWeekend()?52:95);if(day()&&L.length<cap()){const dir=Math.random()<share()?'out':'in';if(L.filter(b=>b.dir===dir&&b.wait>8).length<4){const b=add(dir,1);if(b&&lead(b)<20)L.pop();}}}
    const go=open();tick-=dt;const think=tick<=0;if(think){tick=.5;if(L.length)look();}
    for(let i=L.length-1;i>=0;i--){const b=L[i],r=b.r,x=b.x;let v=limit(b,x);
      if(b.hold>0){b.hold-=dt;b.v=0;b.mast=b.dir==='out'?1-clamp((b.hold-3)/22,0,1):clamp((b.hold-3)/22,0,1);continue;} // the crew are working on the mast
      if(b.sail&&!b.done){const d=r.spot-b.s;if(d<.4&&d>-3){b.done=true;b.hold=28;b.v=0;continue;}if(d<=-3)b.done=true;else v=Math.min(v,Math.max(.35,d*.16));}
      const g=r.gate-b.s;if(!go&&g>-1&&g<200)v=Math.min(v,Math.max(0,g-1)*.2);
      const m=lead(b);if(m<120)v=Math.min(v,Math.max(0,m)*.22);
      if(think)b.k=v>.05||b.v>.05?choose(b,Math.max(v,1.5)):choose(b,2);
      v*=b.k;b.v+=clamp(v-b.v,-1.6*dt,.7*dt);if(b.v<.02)b.v=0;
      const s=b.s+b.v*dt,q=poseAt(b,s);const w=b.v>0&&hullAt(b,q,1);if(w&&Math.hypot(w.x-q.x,w.y-q.y)<Math.hypot(w.x-b.x,w.y-b.y))b.v=0;else b.s=s; // never into anything
      b.wait=b.v<.3?(b.wait||0)+dt:0;if(b.s>=r.len-2){if(selected===b)selected=null;L.splice(i,1);continue;}place(b);
      if(b.sail){const w=trim(b.a),want=w.on&&(b.dir==='out'?b.x<-1230:b.x<-1420)?1:0;b.set+=clamp(want-b.set,-dt/14,dt/14);b.boom+=((b.set>.02?w.boom:0)-b.boom)*Math.min(1,dt*.6);b.heel+=((b.set*w.heel)-b.heel)*Math.min(1,dt*.5);}}
  }
  const me={stale:false,L,TYPES,update,clear,inside,open,trim,get W(){return W;},wants(v){held=v;},reset(){if(W)seed();},add(dir,s,type){if(!W)build();return add(dir,s,type);}};return me;
})();
/* ---------- the map view's drawing ---------- */
function drawPleasure(b){const k=Math.max(1.15,.8/cam.z),n=Math.cos(b.a),s=Math.sin(b.a),at=(u,v)=>[b.x+(u*n-v*s)*k,b.y+(u*s+v*n)*k],h=b.len/2,w=b.wid/2,p=(q,z,c)=>poly(q.map(o=>at(...o)),z,shade(c,env.kS)),hullC=b.kind==='sport'&&b.col===1||b.sail&&b.col===1?'#23395a':'#f3f5f5';
  p([[-h,-w*.9],[-h,w*.9],[h*.3,w],[h*.75,w*.6],[h,0],[h*.75,-w*.6],[h*.3,-w]],1,hullC);
  if(b.sail){p([[-h*.55,-w*.5],[-h*.55,w*.5],[h*.4,w*.4],[h*.4,-w*.4]],1.6,'#dfe4e4');const H=b.len*1.12*(b.mast),m=P(...at(h*.1,0),1.6),t=P(...at(h*.1-(1-b.mast)*b.len,0),2.6+H);ctx.strokeStyle='#c9ced0';ctx.lineWidth=Math.max(1,.2*cam.z);ctx.beginPath();ctx.moveTo(...m);ctx.lineTo(...t);ctx.stroke();
    if(b.set>.05){const c=P(...at(h*.1-Math.cos(b.boom)*b.len*.4,-Math.sin(b.boom)*b.len*.4),2.8),f=P(...at(h*.95,0),2),u=P(...at(h*.1,0),2.6+H*b.set*.97);ctx.fillStyle='rgba(248,248,244,.94)';for(const q of[c,f]){ctx.beginPath();ctx.moveTo(...m);ctx.lineTo(...q);ctx.lineTo(...u);ctx.fill();}}}
  else{p([[-h*.45,-w*.7],[-h*.45,w*.7],[h*.42,w*.55],[h*.42,-w*.55]],b.len>9?3:1.9,'#2b3740');p([[-h*.5,-w*.66],[-h*.5,w*.66],[h*.2,w*.55],[h*.2,-w*.55]],b.len>9?4.2:2.5,'#ffffff');}
  if(env.lights>.04)lamp(b.x,b.y,b.len*.4,9,'white',.7);}
