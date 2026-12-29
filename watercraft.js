/* Small craft off Port Beach and Leighton, shared by the 3D port and the map view: the surf club's inflatable rescue boat (IRB) and rescue jet ski, and people out on their own jet skis.
   Known: the club's craft, its patrol area (Sand Tracks to Mosman, about 4 km) and season (early October to the start of April, weekends and public holidays); WA's 8 knot limit within 50 m of the shore or people;
   jet ski sizes (Sea-Doo's published figures) and the IRB's 3.8 m by 1.67 m. Sources are in README.md.
   Assumed: patrol hours, midweek training runs, tracks, speeds, how many jet skis are out, colours. Nothing here is live.
   Every craft or group has a lane of its own, at least 24 m from the next, and all lanes lie clear of the sand and the ship channel, so no two can meet. Keep to that when adding one. */
const CRAFT=[];
const WCR=(function(){
  const line=(p,n=3)=>{for(let k=0;k<n;k++){const q=[p[0]];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]);}q.push(p[p.length-1]);p=q;}return p;};
  const measure=p=>{const cum=[0];for(let i=1;i<p.length;i++)cum.push(cum[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{p,cum,len:cum[cum.length-1]};};
  const at=(r,s)=>{s=Math.max(0,Math.min(r.len,s));let lo=0,hi=r.cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(r.cum[m]<=s)lo=m;else hi=m;}const t=(s-r.cum[lo])/((r.cum[hi]-r.cum[lo])||1),a=r.p[lo],b=r.p[hi];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];};
  // the same line moved o metres out to sea (all lines here run south to north, so out to sea is on the left)
  const shift=(p,o)=>p.map((q,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[q[0]+(b[1]-a[1])/l*o,q[1]-(b[0]-a[0])/l*o];});
  // half circle from the end of one lane to the start of the next, bulging the way the first was heading
  const cap=(a,b,d)=>{const cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2,rx=a[0]-cx,ry=a[1]-cy,r=Math.hypot(rx,ry),o=[];for(let i=1;i<12;i++){const k=i/12*Math.PI;o.push([cx+rx*Math.cos(k)+d[0]*r*Math.sin(k),cy+ry*Math.cos(k)+d[1]*r*Math.sin(k)]);}return o;};
  const dir=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l];};
  // up the coast on the outside, back on the inside, starting and ending at the north end
  const lap=(c,o,w,round)=>{const out=shift(c,o+w),inn=shift(c,o-w),n=c.length-1,back=out.slice().reverse();return measure([...back,...cap(out[0],inn[0],dir(c[1],c[0])),...inn,...(round?[...cap(inn[n],out[n],dir(c[n-1],c[n])),out[n]]:[])]);};
  // 110 m off the sand, Sand Tracks to Mosman
  const BEACH=line([[1150,-712],[1400,-775],[1590,-840],[1840,-960],[2010,-1020],[2140,-1056],[2340,-1080],[2580,-1118],[2700,-1168],[2810,-1212],[2980,-1325],[3540,-1735],[4200,-2250],[4500,-2490]]);
  // 240 m off, and on past Rous Head to the North Mole
  const OPEN=line([[-250,-1125],[57,-1170],[386,-1220],[700,-1190],[1050,-1060],[1360,-915],[1545,-968],[1790,-1083],[1970,-1146],[2110,-1180],[2310,-1204],[2540,-1242],[2650,-1290],[2750,-1328],[2905,-1435],[3460,-1840],[4120,-2355],[4620,-2760],[5000,-3090]]);
  // the IRB: off the sand at the surf club, north, back south past Port Beach, and home to the same spot
  const near=BEACH.filter(q=>q[0]<2990),i0=near.findIndex(q=>q[0]>2330),IN=shift(near,-14),OUT=shift(near,14),S=[2292,-978],n=near.length-1;
  const irb=measure(line([S,[2292,-1004],[2312,-1040],...IN.slice(i0+2),...cap(IN[n],OUT[n],dir(near[n-1],near[n])),...OUT.slice().reverse(),...cap(OUT[0],IN[0],dir(near[1],near[0])),...IN.slice(0,i0-5).filter(q=>q[0]<2235),[2262,-1034],[2288,-1008],S],1));
  return{at,irb,ski:lap(BEACH,58,14,true),lanes:[lap(OPEN,0,16),lap(OPEN,72,16),lap(OPEN,146,16)],shore:S};
})();
const skiDay=()=>env.sunEl>3&&env.fog<.25&&env.rain<.25&&env.wind<50&&env.gust<75; // jet skis go out in daylight, and stay in once the wind is near a gale
// what the surf club is doing at the time shown: patrol, training or nothing
function clubOn(){const ms=simDate().getTime(),d=new Date(ms+8*36e5),h=d.getUTCHours()+d.getUTCMinutes()/60,m=d.getUTCMonth(),k=TRAINS.kind(TRAINS.dayOf(ms)),off=k==='sat'||k==='sun';
  const season=m>8||m<3||(m===3&&d.getUTCDate()<8);if(!season||env.fog>.35||env.gust>80||env.sunEl<2)return'';return off?(h>=8&&h<17?'patrol':''):(h>=6&&h<8)||(h>=16.5&&h<18.75)?'training':'';}
const isWeekend=()=>{const k=TRAINS.kind(TRAINS.dayOf(simDate().getTime()));return k==='sat'||k==='sun';};
const SKIS=[ // shape, length, width, body, trim
  ['touring',3.45,1.255,'#f2f4f4','#1f9fa8'],['touring',3.32,1.25,'#1c2226','#d6e03a'],['touring',3.73,1.26,'#2b3b4d','#e8862c'],['touring',3.32,1.25,'#f2f4f4','#2f62b8'],['light',2.83,1.17,'#e2452f','#f4f5f3'],['light',3.05,1.17,'#2aa7c9','#e9f04a'],['touring',3.45,1.255,'#7d1f2a','#d9dcdd']];
const VESTS=['#e2552f','#2b6fb3','#23282c','#c9d63a','#c23a5a','#2c8f7a'],SKINS=['#e0ac86','#c98f68','#8d5a3b','#f0c6a4'];
const one=a=>a[Math.floor(Math.random()*a.length)];
function craftPose(c,dt){const q=WCR.at(c.r,c.s),b=WCR.at(c.r,Math.max(0,c.s-5)),f=WCR.at(c.r,Math.min(c.r.len,c.s+5)),h=Math.atan2(f[1]-b[1],f[0]-b[0]);
  const d=c.a===undefined?0:Math.atan2(Math.sin(h-c.a),Math.cos(h-c.a)),w=dt>0?d/dt:0,k=dt>0?Math.min(1,dt*3):1;c.bank=(c.bank||0)+(clamp(Math.atan(w*c.v/9.8),-.42,.42)-(c.bank||0))*k;c.trim=(c.trim||0)+(clamp(c.v/14,0,1)*.075-(c.trim||0))*k;c.a=h;c.x=q[0];c.y=q[1];}
function addCraft(o,s){const c={v:0,wid:1.7,ph:Math.random()*6,...o,s};craftPose(c,0);CRAFT.push(c);return c;}
function rideOut(lane,part){const r=WCR.lanes[lane],n=Math.random()<.45?2:Math.random()<.25?3:1,sp=rnd(14,18.5),top=r.len*part;
  for(let i=0;i<n;i++){const k=one(SKIS);addCraft({kind:'pwc',lane,name:'Jet ski',r,sp,shape:k[0],len:k[1],wid:k[2],col:k[3],trim2:k[4],crew:Array.from({length:Math.random()<.3?2:1},()=>[one(VESTS),one(SKINS)])},Math.max(0,top-i*48));const c=CRAFT[CRAFT.length-1];c.delay=top?0:i*48/sp;c.vis=!(c.delay>0);}} // vis is false until a rider has set off
let skiTimer=5,craftStart=true;
function updateCraft(dt){
  const club=clubOn(),day=skiDay();let irb=CRAFT.find(c=>c.kind==='irb'),ski=CRAFT.find(c=>c.kind==='rwc');
  if(craftStart){craftStart=false;if(day){rideOut(1,rnd(.32,.4));if(isWeekend())rideOut(0,rnd(.6,.7));}if(club){irb=addCraft({kind:'irb',name:'Surf rescue boat',r:WCR.irb,sp:10.5,len:3.8,wid:1.67,hold:0},WCR.irb.len*.62);ski=addCraft({kind:'rwc',name:'Surf rescue jet ski',r:WCR.ski,sp:13,len:3.45,wid:1.255},WCR.ski.len*.72);}}
  // the club's craft come out for each patrol or training run, and go home at the end of it
  if(club&&!irb)addCraft({kind:'irb',name:'Surf rescue boat',r:WCR.irb,sp:10.5,len:3.8,wid:1.67,hold:12},0);
  if(club&&!ski)addCraft({kind:'rwc',name:'Surf rescue jet ski',r:WCR.ski,sp:13,len:3.45,wid:1.255},0);
  skiTimer-=dt;if(skiTimer<=0){const wk=isWeekend();skiTimer=wk?rnd(35,90):rnd(80,200);const free=[0,1,2].filter(l=>!CRAFT.some(c=>c.lane===l));if(day&&free.length>(wk?0:1))rideOut(one(free),0);}
  for(let i=CRAFT.length-1;i>=0;i--){const c=CRAFT[i];
    if(env.sunEl<-3||(!club&&c.kind==='irb'&&c.s<1)){CRAFT.splice(i,1);continue;} // dark, or packed up for the day
    if(c.delay>0){c.delay-=dt;c.vis=c.delay<=0;continue;}
    if(c.hold>0){c.hold-=dt;c.v=0;if(c.turn!==undefined){c.a+=clamp(Math.atan2(Math.sin(c.turn-c.a),Math.cos(c.turn-c.a)),-.5*dt,.5*dt);}continue;} // held in the shallows, swung round to face out
    delete c.turn;let want=c.sp;const left=c.r.len-c.s;
    if(c.kind==='irb'){if(c.s<70||left<70)want=4;if(left<16)want=1.6;} // under 8 knots within 50 m of the beach
    let go=true;for(let k=2;k<=c.v*c.v/8+8&&go;k+=5){const q=WCR.at(c.r,c.s+k);if(hullAt(c,{x:q[0],y:q[1],a:c.a,len:c.len,wid:c.wid},10))go=false;}
    c.v+=clamp((go?want:0)-c.v,-5*dt,3*dt);c.s+=c.v*dt;
    if(c.s>=c.r.len-.3){if(c.kind!=='irb'){if(c.kind==='rwc'&&club){c.s=0;craftPose(c,dt);}else CRAFT.splice(i,1);continue;}
      c.s=0;c.v=0;c.bank=c.trim=0;c.hold=rnd(35,60);const q=WCR.at(c.r,5);c.turn=Math.atan2(q[1]-c.y,q[0]-c.x);continue;}
    craftPose(c,dt);}
}
// how high a craft sits: small craft ride over the swell, so the lift is gentle and never puts them under
const craftLift=(c,t)=>.04+.05*Math.abs(seaHeave(c.x,c.y,t,1,true))+Math.min(1,c.v/12)*(.1+.05*Math.sin(t*3.1+c.ph));
/* ---------- the map view's drawing ---------- */
function drawCraft(c){if(c.delay>0)return;const k=Math.max(1.25,.9/cam.z),n=Math.cos(c.a),s=Math.sin(c.a),at=(u,v)=>[c.x+(u*n-v*s)*k,c.y+(u*s+v*n)*k],L=c.len/2,W=c.wid/2,p=(q,z,col)=>poly(q.map(o=>at(...o)),z,shade(col,env.kS));
  const hull=[[-L,-W],[-L,W],[L*.35,W],[L,W*.15],[L,-W*.15],[L*.35,-W]];
  if(c.kind==='irb'){p(hull,.5,'#c8302a');p([[-L*.8,-W*.5],[-L*.8,W*.5],[L*.4,W*.45],[L*.4,-W*.45]],.6,'#d7d9d6');p([[-1.3,-.95],[-1.3,-.4],[-.7,-.4],[-.7,-.95]],1.3,'#f4c81e');p([[.3,.2],[.3,.75],[.9,.75],[.9,.2]],1.3,'#f4c81e');}
  else{const r=c.kind==='rwc';if(r)p([[-L-1.5,-.55],[-L-1.5,.55],[-L,.55],[-L,-.55]],.35,'#f4c81e');p(hull,.5,r?'#d3261f':c.col);p([[-L*.75,-.25],[-L*.75,.25],[L*.35,.25],[L*.35,-.25]],.9,r?'#f4c81e':c.trim2);p([[-.5,-.3],[-.5,.3],[.1,.3],[.1,-.3]],1.7,r?'#f4c81e':c.crew[0][0]);}}
function labelCraft(c){if(c.kind==='pwc'||cam.z<1.3)return;const p=P(c.x,c.y,4);ctx.font='bold 10px system-ui,sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(11,18,24,.8)';const s=c.name.toUpperCase();ctx.strokeText(s,p[0],p[1]);ctx.fillStyle='#fff';ctx.fillText(s,p[0],p[1]);}
