/* Sea birds and marine life, shared by the 3D port and the map view. This file moves them; 3d/wildlife.js draws them in 3D and drawWild() below draws them on the map.
   Known: which species live round Fremantle, that bottlenose dolphins use the Inner Harbour and river all year, that humpbacks pass Perth from about June to November, and that fairy terns nest at Rous Head. Sources are in README.md.
   Assumed: numbers, exact places, timing and tracks. Nothing here is live. Whales and sharks turn up far more often than they really would, so that a visitor has a chance of seeing one.
   Rules: birds circle over fixed places that are clear of the ship, ferry and boat tracks, below the aircraft (115 m) and above the roofs. Anything that swims stays under while a hull is near. Check with: node tools/audit/wildlife.js
   Coordinates are model metres, heights are metres above the ground (birds) or the water (swimmers). */
const WILD=(function(){
  const TAU=Math.PI*2,R=Math.random,rr=(a,b)=>a+R()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v)),wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
  // resting places, baked from the 3D model by tools/wildlife/seats.js: [x, y, height above the ground, 1 if afloat]
  const SEATS=/*SEATS*/{"mole":[[-1144.5,-695.6,0.79,0],[-1211.3,-765,0.7,0],[-1099.3,-729.4,0.84,0],[-1168.4,-772.5,1.15,0],[-1135.6,-740.8,0.53,0],[-1194,-799.9,0.35,0],[-1174.3,-779.2,0.74,0],[-1119.5,-735.9,0.49,0],[-1152.9,-704.7,0.55,0],[-1137.7,-690.1,0.76,0],[-1207,-811.5,1.22,0],[-1212.4,-817.9,0.5,0],[-1194.7,-747,0.37,0],[-1110.3,-658.6,0.84,0]],"port":[[1558.67,-701.13,0.07,0],[1552.87,-697.98,0.07,0],[1553.27,-693.09,0.07,0],[1548.81,-702.95,0.07,0],[1533.25,-695.09,0.07,0],[1544.25,-702.22,0.07,0],[1556.06,-695.31,0.07,0],[1548.62,-690.42,0.07,0],[1516.71,-692.31,0.07,0],[1540.01,-697.05,0.07,0],[1551.46,-705.42,0.07,0],[1532.24,-690.28,0.07,0],[1555.91,-704.54,0.07,0],[1527.97,-693.62,0.07,0],[1535.05,-698.83,0.07,0],[1547.09,-693.91,0.07,0],[1524.84,-692.44,0.07,0],[1548.54,-697.04,0.07,0],[1529.72,-697.16,0.07,0],[1522.92,-695.04,0.07,0]],"leighton":[[2254.23,-915.56,0.07,0],[2289.85,-918.51,0.07,0],[2279.76,-903.84,0.07,0],[2208.29,-918.29,0.07,0],[2247.09,-927.83,0.07,0],[2205.52,-916.75,0.07,0],[2212.22,-915.04,0.07,0],[2226.62,-927.14,0.07,0],[2225.8,-907.85,0.07,0]],"bathers":[[-653.32,767.98,0.07,0],[-567.95,678,0.07,0],[-604.95,713.54,0.07,0],[-609.93,713.99,0.07,0],[-646.81,758.7,0.07,0],[-593.9,717.97,0.07,0],[-590.75,706.39,0.07,0],[-621.39,746.69,0.07,0],[-583.86,708.03,0.07,0]],"fishing":[[-597.78,1243.26,-2.2,1],[-628.63,1230.06,-2.2,1],[-671.65,1259.38,-2.2,1],[-686.27,1084.94,-2.2,1],[-621.07,1239.84,-2.2,1],[-588.48,1093.02,-2.2,1],[-604.63,1252.12,-2.2,1],[-672.05,1104.37,-2.2,1],[-621.93,1183.54,-2.2,1],[-644.9,1202.35,-2.2,1],[-620.43,1091.79,-2.2,1],[-684.6,1280.61,-2.2,1],[-636.35,1127.85,-2.2,1],[-668.08,1253.23,-2.2,1],[-672.14,1227.97,-2.2,1],[-585.79,1149.9,-2.2,1]],"sheds":[[10.87,373.05,6,0],[9.01,365.03,9.6,0],[-2.55,380.76,9.6,0],[3.67,380.91,9.6,0],[26.39,381.36,9.6,0],[15.47,381.12,9.6,0],[8.51,381.03,9.6,0],[27.36,365.34,9.6,0],[35.72,373.54,6,0],[22.75,365.34,9.6,0]],"terminal":[[691.86,373.85,15.25,0],[669.76,378.06,15.25,0],[690.7,380.23,15.25,0],[648.54,375.02,15.25,0],[650.64,369.17,15.25,0],[687.12,371.43,15.25,0],[672.28,374.57,15.25,0],[672.01,383.83,15.25,0],[657.55,376.34,15.25,0],[667.88,380.59,15.25,0]],"smole":[[-931.3,-70,0.75,0],[-909.3,-45.3,0.88,0],[-884.5,-16,0.79,0],[-920.4,-57.4,0.82,0],[-870.9,0,0.94,0],[-876.1,-6.7,1.05,0],[-882,-84,0.4,0]],"diveN":[[1330.61,-574.26,0.07,0],[1162.44,-546.76,0.07,0],[1374.5,-587.62,0.07,0],[1377.84,-587.33,0.07,0],[1350.05,-633.84,0.07,0],[1359.75,-608.23,0.07,0],[1262.93,-568.66,0.07,0],[1322.69,-584.08,0.07,0]],"diveS":[[-838.4,42.9,1.49,0],[-853.7,23.9,1.07,0],[-848.4,29.8,1.06,0],[-797.8,25.6,0.63,0],[-804.7,14.8,1.13,0],[-818.5,-5.7,0.43,0]],"fairy":[[-235.41,-644.9,0,0],[-246.45,-697.16,0,0],[-250.73,-690.65,0,0],[-248.14,-666.23,0,0],[-242.3,-700.71,0,0],[-240.55,-686.43,0,0],[-248.74,-680.39,0,0],[-246.23,-675.4,0,0],[-253.16,-701.69,0,0],[-246.87,-690.02,0,0],[-250.91,-692.97,0,0],[-242.86,-682.8,0,0]],"river":[[1891.15,678.61,-2.2,1],[1974.93,681.83,-2.2,1],[1895.52,696.54,-2.2,1],[1955.22,704.28,-2.2,1],[1912.18,700.82,-2.2,1]],"sealion":[[-992.2,-119,1.05,0],[-995.8,-127,0.5,0]]}/*END*/;
  // v cruising speed, flap beats a second, glide share of the time gliding, up share of the day in the air
  const SP={gull:{name:'Silver gull',v:9,flap:2.6,glide:.45,up:.62},tern:{name:'Crested tern',v:10,flap:2.8,glide:.25,up:.72,dive:true},fairy:{name:'Fairy tern',v:8,flap:4,glide:.1,up:.5,dive:true},corm:{name:'Pied cormorant',v:12,flap:3.6,glide:.08,up:.25},pel:{name:'Australian pelican',v:9.5,flap:1.2,glide:.8,up:.6}};
  // name, species, how many, centre, radius, lowest height, height step between birds so that no two share a level
  const FLOCKS=[['mole','gull',14,-1150,-805,42,9,1.3],['port','gull',20,1500,-778,31,6,.7],['leighton','gull',9,2240,-960,45,10,1.4],['bathers','gull',9,-668,630,36,10,1.4],['fishing','gull',16,-610,1170,50,19,1.3],['sheds','gull',10,-60,415,52,27,1.4],['terminal','gull',10,670,452,46,29,1.4],
    ['smole','corm',7,-985,45,48,3.5,1.6],['diveN','tern',8,1120,-960,85,12,1.5],['diveS','tern',6,-1150,250,75,14,1.5],['fairy','fairy',12,-352,-778,40,8,.9],['river','pel',5,1900,500,105,78,3]].map(f=>({id:f[0],sp:f[1],n:f[2],x:f[3],y:f[4],r:f[5],z:f[6],dz:f[7],flush:rr(20,120)}));
  const birds=[],animals=[],splashes=[],puffs=[];let T=0,ready=false;
  const month=()=>new Date(simDate().getTime()+8*36e5).getUTCMonth(),season=()=>{const m=month();return m>=5&&m<=10;},fairyIn=()=>{const m=month();return m>=9||m<=2;};
  const awake=()=>env.sunEl>-2&&env.gust<75&&env.rain<.75;

  /* ---------- birds ---------- */
  function hatch(){for(const f of FLOCKS){const S=SEATS[f.id]||[];for(let i=0;i<Math.min(f.n,S.length);i++){const q=S[i],s=SP[f.sp],b={f,sp:f.sp,s,i,seat:q,x:q[0],y:q[1],z:q[2],a:rr(0,TAU),bank:0,pitch:0,v:0,st:'sit',t:rr(4,70),dir:i%2?1:-1,rad:f.r*rr(.62,1),lvl:f.z+i*f.dz,ph:rr(0,TAU),beat:1,g:rr(0,9),wind:rr(0,TAU)};
      if(awake()&&R()<s.up){const a=rr(0,TAU);b.st='fly';b.x=f.x+Math.cos(a)*b.rad;b.y=f.y+Math.sin(a)*b.rad;b.z=b.lvl;b.a=a+b.dir*Math.PI/2;b.v=s.v;b.t=rr(25,140);}birds.push(b);}}}
  const gone=b=>b.sp==='fairy'&&!fairyIn(); // fairy terns are only here to breed, about October to March
  function bird(b,dt,up){const f=b.f,s=b.s;b.t-=dt;b.ph+=dt*TAU*s.flap*b.beat;
    if(b.st==='sit'){b.v=0;b.bank=b.pitch=0;if(up&&b.t<=0){b.st='fly';b.t=rr(40,150)*s.up/.6;b.a=Math.atan2(f.y-b.y,f.x-b.x);b.v=2;}else if(b.seat[3])b.a+=Math.sin(T*.21+b.g)*.05*dt;return;}
    const x0=b.a;let want,turn=1.1,vt=s.v,zt=b.lvl+Math.sin(T*.35+b.g)*.4,climb=s.v*(b.z<b.f.z?.62:.32);
    if(b.st==='dive'){ // straight down, under for a moment, and out again
      if(b.under>0){b.under-=dt;b.z=-3;if(b.under<=0){b.st='fly';b.z=-1.9;b.v=4;b.t=Math.max(b.t,12);}return;}
      b.fall+=9.8*dt;b.z-=b.fall*dt;b.v+=(2-b.v)*Math.min(1,dt*3);b.pitch+=(-1.35-b.pitch)*Math.min(1,dt*7);b.bank*=.9;b.beat=0;b.x+=Math.cos(b.a)*b.v*dt;b.y+=Math.sin(b.a)*b.v*dt;if(b.z<=-2.1){splash(b.x,b.y,b.sp==='tern'?1:.6);b.under=.7;}return;}
    if(b.st==='fly'){const dx=b.x-f.x,dy=b.y-f.y,d=Math.hypot(dx,dy)||1,o=cl((d-b.rad)/b.rad*1.7,-1.1,1.25);want=Math.atan2(dy,dx)+b.dir*(Math.PI/2+o)+Math.sin(T*.4+b.g)*.22;
      if(b.t<=0||!up){b.st='land';b.t=60;}
      else if(s.dive&&b.z>b.lvl-2&&d<f.r&&R()<dt/26){const k=b.v*.45;if([[0,0],[k,0],[k+12,0],[k-10,0],[k,12],[k,-12]].every(q=>onWater(b.x+Math.cos(b.a)*q[0]-Math.sin(b.a)*q[1],b.y+Math.sin(b.a)*q[0]+Math.cos(b.a)*q[1]))&&!hullAt(null,{x:b.x,y:b.y,a:0,len:10,wid:10},18)){b.st='dive';b.fall=1;b.under=0;return;}}}
    else{const dx=b.seat[0]-b.x,dy=b.seat[1]-b.y,d=Math.hypot(dx,dy),h=b.z-b.seat[2];want=Math.atan2(dy,dx);
      if(h>d*.95+1.5&&d<70){const a=Math.atan2(b.y-f.y,b.x-f.x),e=Math.hypot(b.x-f.x,b.y-f.y);if(h>14){want=a+b.dir*(Math.PI/2+cl((e-f.r*.6)/f.r*1.7,-1.1,1.25));}zt=b.z-6;climb=3.4;}else{zt=b.seat[2]+Math.max(0,d-1)*.9;zt=Math.min(b.z,zt);climb=5;}
      if(d<26&&h<18){vt=cl(d*.42,1.4,s.v);turn=3.4;}if((d<.9&&h<1.2)||b.t<-60){b.x=b.seat[0];b.y=b.seat[1];b.z=b.seat[2];b.st='sit';b.t=rr(25,90)*(1-s.up)/.4+6;b.a=rr(0,TAU);return;}}
    b.a+=cl(wrapA(want-b.a),-turn*dt,turn*dt);b.v+=cl(vt-b.v,-6*dt,5*dt);b.x+=Math.cos(b.a)*b.v*dt;b.y+=Math.sin(b.a)*b.v*dt;
    const dz=cl(zt-b.z,-climb*dt,climb*dt);b.z+=dz;const rise=dz/dt,m=Math.min(1,dt*3);
    b.bank+=(cl(wrapA(b.a-x0)/dt*b.v/9.8,-.9,.9)-b.bank)*m;b.pitch+=(Math.atan2(rise,Math.max(b.v,3))*.7-b.pitch)*m;
    const glide=rise<-.6||(rise<.6&&Math.sin(T*.55+b.g*3)>1-2*s.glide);b.beat+=((glide?0:rise>1?1.25:1)-b.beat)*m;}

  /* ---------- swimmers ---------- */
  const splash=(x,y,s)=>{if(splashes.length<14)splashes.push({x,y,s,t:0,k:R()});},blow=(x,y,s)=>puffs.push({x,y,s,t:0});
  // closed smooth track through a few points
  const loop=p=>{const q=[],n=p.length;for(let i=0;i<n;i++)for(let k=0;k<14;k++){const t=k/14,[a,b,c,d]=[-1,0,1,2].map(j=>p[(i+j+n)%n]);q.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)));}q.push(q[0]);
    const cum=[0];for(let i=1;i<q.length;i++)cum.push(cum[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const len=cum[cum.length-1];
    return{q,len,at(s){s=((s%len)+len)%len;let a=0,b=cum.length-1;while(b-a>1){const m=(a+b)>>1;if(cum[m]<=s)a=m;else b=m;}const t=(s-cum[a])/(cum[b]-cum[a]||1),u=q[a],v=q[b];return[u[0]+(v[0]-u[0])*t,u[1]+(v[1]-u[1])*t,Math.atan2(v[1]-u[1],v[0]-u[0])];}};};
  const PODS=[{id:'harbour',name:'Dolphins in the Inner Harbour',n:4,p:loop([[-380,105],[80,130],[560,150],[1000,150],[1215,190],[1130,245],[700,232],[200,226],[-200,205],[-420,165]]),v:3.6},{id:'beach',name:'Dolphins off Port Beach',n:5,p:loop([[-900,-1010],[-200,-1010],[430,-1015],[1150,-905],[1650,-870],[2050,-1010],[1700,-1090],[900,-1130],[0,-1130],[-800,-1120]]),v:4.4}];
  PODS.forEach(p=>{p.s=R()*p.p.len;for(let i=0;i<p.n;i++)animals.push({k:'dolphin',pod:p,o:-i*3.6-rr(0,2),w:(i%2?1:-1)*(1.6+i*1.15),sc:i===p.n-1?.68:rr(.92,1.06),T:rr(5,8),u:rr(0,6),up:false,leap:false,x:0,y:0,z:-3,a:0,p:0,r:0});});
  const RAYS=[loop([[-742,628],[-722,655],[-735,682],[-758,690],[-772,655]]),loop([[1330,-838],[1420,-832],[1480,-826],[1420,-846],[1340,-852]]),loop([[1290,-862],[1240,-872],[1170,-880],[1230,-892]])];
  RAYS.forEach((p,i)=>animals.push({k:'ray',path:p,s:R()*p.len,v:.8+i*.12,sc:1+i*.12,x:0,y:0,z:-1.1,a:0,p:0,r:0}));
  (SEATS.sealion||[]).forEach((q,i)=>animals.push({k:'sealion',x:q[0],y:q[1],z:q[2],a:2.5+i*.7,p:0,r:0,sc:i?.8:1.05,land:true,ph:i*9}));
  const near=(x,y,l,m)=>!!hullAt(null,{x,y,a:0,len:l,wid:l},m);
  function dolphin(d,dt){const q=d.pod.p.at(d.pod.s+d.o),L=1.55;d.x=q[0]-Math.sin(q[2])*d.w;d.y=q[1]+Math.cos(q[2])*d.w;d.a=q[2];d.u+=dt;
    if(!d.up){d.z=-2.4;d.p=0;if(d.u>=d.T){d.u=0;d.T=rr(4.5,8.5);if(!near(d.x+Math.cos(d.a)*4,d.y+Math.sin(d.a)*4,12,36)){d.up=true;d.leap=R()<.09;}}return;}
    const k=d.u/L;if(k>=1){d.up=false;d.u=0;d.z=-2.4;if(d.leap)splash(d.x,d.y,1.5);return;}const h=d.leap?4.3:1.75;d.z=-1.25+(d.leap?-.4:0)+h*Math.sin(Math.PI*k);d.p=Math.atan2(h*Math.PI/L*Math.cos(Math.PI*k),d.pod.v*1.5);}
  /* ---------- whales and sharks travel along the coast: always up it (north) or down it (south), never in circles ---------- */
  // open smooth line through a few points, each listed from south to north
  const way=p=>{const n=p.length,q=[];for(let i=0;i<n-1;i++)for(let k=0;k<12;k++){const t=k/12,[a,b,c,d]=[-1,0,1,2].map(j=>p[cl(i+j,0,n-1)]);q.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)));}q.push(p[n-1]);
    const cum=[0];for(let i=1;i<q.length;i++)cum.push(cum[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const len=cum[cum.length-1],on=s=>{s=cl(s,0,len);let a=0,b=cum.length-1;while(b-a>1){const m=(a+b)>>1;if(cum[m]<=s)a=m;else b=m;}const t=(s-cum[a])/(cum[b]-cum[a]||1);return[q[a][0]+(q[b][0]-q[a][0])*t,q[a][1]+(q[b][1]-q[a][1])*t];};
    return{q,len,at(s,dir){const c=on(s),a=on(s-6),b=on(s+6);return[c[0],c[1],Math.atan2((b[1]-a[1])*dir,(b[0]-a[0])*dir)];}};};
  // the first of each runs off Rous Head, Port Beach and Leighton, the second off the boat harbours, Bathers Beach and South Mole. Whales keep outside the jet ski lanes in watercraft.js; sharks use the gap between two of them, about 200 m off the sand
  const LANES={whale:[way([[250,-1425],[700,-1400],[1050,-1275],[1390,-1135],[1545,-1180],[1790,-1292],[2110,-1392],[2540,-1455],[2720,-1525],[2860,-1615]]),way([[-1450,1650],[-1395,1350],[-1310,1000],[-1300,700],[-1265,400],[-1215,120]])],
    shark:[way([[1180,-808],[1400,-870],[1590,-932],[1840,-1052],[2010,-1112],[2140,-1150],[2340,-1175],[2580,-1214],[2700,-1262],[2800,-1303]]),way([[-1335,940],[-1285,720],[-1190,570],[-1090,430],[-1045,290],[-1050,150],[-1095,20],[-1145,-70]])]};
  // the water's edge, from the land outline and the breakwaters in geo.js
  let EDGE=null;const edge=()=>{const o=[],add=(p,shut)=>{const n=p.length/2;for(let i=0;i<n-(shut?0:1);i++){const j=(i+1)%n,e=[p[i*2],p[i*2+1],p[j*2],p[j*2+1]];if(Math.min(e[0],e[2])<3300&&Math.max(e[0],e[2])>-2000)o.push(e);}};add(GEO.land,true);GEO.mole.forEach(m=>add(m[2],true));return o;};
  const place=(x,y)=>y<-500?(x<-1040?'the North Mole':x<870?'Rous Head':x<1950?'Port Beach':'Leighton Beach'):y<290?'South Mole':y<700&&x>-800?'Bathers Beach':y<1045&&x<-690?'Challenger Harbour':'Fishing Boat Harbour';
  // on a beach the 3D sand slopes on past the edge in geo.js and meets the sea about 28 m further out (see the seabed in 3d/ocean.js), so distances there are to that waterline
  function shoreOf(x,y){EDGE=EDGE||edge();let B=1e18,X=0,Y=0;for(const[a,b,c,d]of EDGE){const u=c-a,v=d-b,t=cl(((x-a)*u+(y-b)*v)/(u*u+v*v||1),0,1),p=a+u*t,q=b+v*t,e=(p-x)*(p-x)+(q-y)*(q-y);if(e<B){B=e;X=p;Y=q;}}const D=Math.sqrt(B),name=place(X,Y),w=/Beach/.test(name)?Math.min(28,D):0,k=window.R3D&&D?w/D:0;return{x:X+(x-X)*k,y:Y+(y-Y)*k,d:D-w,name};}
  // set an animal off along a lane, with room to keep going the same way for the whole visit
  function setOff(o,lane,dir){const run=o.v*o.end+10;o.lane=lane;o.dir=dir;o.s=rr(0,lane.len-run)+(dir<0?run:0);o.t=0;o.track=[];const q=lane.at(o.s,dir);o.x=q[0];o.y=q[1];o.a=q[2];o.shore=shoreOf(o.x,o.y);o.sx=o.shore.x;o.sy=o.shore.y;return o;}
  function travel(o,dt){o.t+=dt;o.s+=o.dir*o.v*dt;const q=o.lane.at(o.s,o.dir),k=1-Math.exp(-dt/1.5);o.x=q[0];o.y=q[1];o.a=q[2];o.shore=shoreOf(o.x,o.y);o.sx+=(o.shore.x-o.sx)*k;o.sy+=(o.shore.y-o.sy)*k;if(o.t>=o.track.length*6)o.track.push([o.x,o.y]);}
  const where=o=>Math.round(o.shore.d/10)*10+' m off '+o.shore.name+', heading '+(o.dir>0?'north':'south');
  const pickLane=(k,i)=>LANES[k][i===undefined?(R()<.75?0:1):i%2],eitherWay=()=>R()<.5?1:-1;

  // whales come past one at a time (a cow may have a calf with her): a few breaths, a dive with the tail up, and usually a breach
  let whaleIn=rr(70,200),sharkIn=rr(40,150),whale=null,shark=null,watch=null;
  // humpbacks go north past Perth from June to August and come back south from September to November
  const bound=()=>{const m=month();return m>=5&&m<=7?1:m>=8&&m<=10?-1:eitherWay();};
  function callWhale(i,dir){if(whale)animals.splice(0,animals.length,...animals.filter(a=>a.k!=='whale'));
    whale=setOff({name:'Humpback whale',v:2.4,end:180,E:[[2,'roll'],[12,'roll'],[22,'roll'],[31,'fluke'],[50,'breach'],[61,'breach'],[73,'roll'],[83,'roll'],[93,'fluke'],[112,'roll'],[122,'roll'],[132,'breach'],[145,'roll'],[155,'roll'],[165,'fluke']]},pickLane('whale',i),dir||bound());
    const mk=(sc,o,w,lag)=>({k:'whale',sc,o,w,lag,x:whale.x,y:whale.y,z:-7,a:whale.a,p:0,r:0,ev:null,n:0});whale.m=[mk(1,0,0,0)];if(R()<.4){whale.name='Humpback whale and calf';whale.m.push(mk(.45,-1,7.5,1.6));}animals.push(...whale.m);return whale;}
  const DUR={roll:6.4,fluke:9,breach:4.6};
  function whales(dt){if(!whale){whaleIn-=dt;if(whaleIn<=0)callWhale();return;}
    travel(whale,dt);const c=Math.cos(whale.a),n=Math.sin(whale.a);
    for(const m of whale.m){const t=whale.t-m.lag;m.x=whale.x+c*m.o-n*m.w;m.y=whale.y+n*m.o+c*m.w;m.a=whale.a;const s=m.sc;
      if(!m.ev&&whale.E[m.n]&&t>=whale.E[m.n][0]){const e=whale.E[m.n++];if(near(m.x,m.y,26,45))m.ev=null;else m.ev={k:e[1]==='breach'&&s<1&&R()<.5?'roll':e[1],t:0};}
      if(!m.ev){m.z+=(-6.5*s-m.z)*Math.min(1,dt*.8);m.p*=1-Math.min(1,dt*2);m.r=0;continue;}
      const e=m.ev,k=(e.t+=dt)/DUR[e.k],S=Math.sin(Math.PI*Math.min(1,k));if(k>=1){m.ev=null;m.r=0;continue;}
      if(e.k==='roll'){m.z=s*(-4.6+4*S);m.p=.2*Math.cos(Math.PI*k);if(!e.b&&k>.2){e.b=true;blow(m.x+c*4.6*s,m.y+n*4.6*s,s);}}
      else if(e.k==='fluke'){const u=k<.35?0:(k-.35)/.65,w=u*u*(3-2*u);m.z=s*(k<.35?-4.6+3.7*Math.sin(Math.PI*k/.7):-.9-3.1*w-5.5*Math.max(0,u-.55)/.45);m.p=k<.35?.18*(1-k/.35):-1.12*Math.min(1,w*1.7);if(!e.b&&k>.1){e.b=true;blow(m.x+c*4.6*s,m.y+n*4.6*s,s);}}
      else{m.z=s*(-9+13.2*Math.sin(Math.PI*Math.min(1,k*1.08)));m.p=k<.5?1.15-.5*k:.9-1.5*(k-.5);m.r=1.5*Math.max(0,k-.15);if(!e.b&&k>.17){e.b=true;splash(m.x,m.y,3*s);}if(!e.c&&k>.76){e.c=true;for(let i=0;i<3;i++)splash(m.x+c*(i-1)*5*s,m.y+n*(i-1)*5*s,4.2*s);}}}
    if(whale.t>whale.end){whale.m.forEach(m=>animals.splice(animals.indexOf(m),1));whale=null;whaleIn=season()?rr(150,300):rr(330,600);}}
  // a white shark cruising along the coast off the beach: its back fin and tail tip cut the surface most of the way
  function callShark(i,dir){if(shark)animals.splice(animals.indexOf(shark),1);shark=setOff({k:'shark',name:'White shark',v:2.1,end:170,sc:1,z:-3,p:0,r:0},pickLane('shark',i),dir||eitherWay());animals.push(shark);return shark;}
  function sharks(dt){if(!shark){sharkIn-=dt;if(sharkIn<=0)callShark();return;}const s=shark;travel(s,dt);const z=s.t>s.end-6||near(s.x,s.y,8,20)?-4:-.62+.12*Math.sin(s.t*.5);s.z+=cl(z-s.z,-.9*dt,.9*dt);if(s.t>s.end){animals.splice(animals.indexOf(s),1);shark=null;sharkIn=rr(170,360);}}

  function step(dt){T+=dt;const up=awake();
    for(const f of FLOCKS)if((f.flush-=dt)<=0){f.flush=rr(70,200);if(up)birds.forEach(b=>{if(b.f===f&&b.st==='sit')b.t=Math.min(b.t,rr(0,1.6));});} // now and then the whole flock goes up together
    for(const b of birds)if(!gone(b))bird(b,dt,up);
    for(let i=1;i<birds.length;i++){const b=birds[i];if(b.st==='fly'||b.st==='land')for(let j=i-1;j>=0&&birds[j].f===b.f;j--){const c=birds[j];if((c.st==='fly'||c.st==='land')&&Math.abs(b.x-c.x)<2.4&&Math.abs(b.y-c.y)<2.4&&Math.abs(b.z-c.z)<1.3){const u=b.z>=c.z?1:-1;b.z+=u*3*dt;c.z-=u*1*dt;}}} // two close together: one lifts over the other
    for(const p of PODS)p.s+=p.v*dt;for(const a of animals){if(a.k==='dolphin')dolphin(a,dt);else if(a.k==='ray'){a.s+=a.v*dt;const q=a.path.at(a.s);a.x=q[0];a.y=q[1];a.a=q[2];}}
    whales(dt);sharks(dt);
    for(const L of[splashes,puffs])for(let i=L.length-1;i>=0;i--)if((L[i].t+=dt)>(L===puffs?3.2:1.5))L.splice(i,1);}
  let night=false;
  function update(dt){if(!ready){ready=true;hatch();}const up=awake();if(up===false&&night===false&&env.sunEl<-6)birds.forEach(b=>{b.st='sit';b.x=b.seat[0];b.y=b.seat[1];b.z=b.seat[2];}); // the clock was moved to night: they are already settled
    night=!up;const n=Math.max(1,Math.ceil(dt/.1));for(let i=0;i<n;i++)step(dt/n);if(watch)look();}

  /* ---------- the menu buttons: go to an animal and stay with it until the visitor moves the camera ---------- */
  const podAt=p=>{const q=p.p.at(p.s-5);return{x:q[0],y:q[1],a:q[2]};};
  function find(k){if(k==='whale'){if(!whale||whale.t>whale.end-70)callWhale(0);return{o:whale,h:2};}if(k==='shark'){if(!shark||shark.t>shark.end-70)callShark(0);return{o:shark,h:1};}
    if(k==='dolphin')return{get o(){return podAt(PODS[0]);},h:1};if(k==='sealion')return{o:animals.find(a=>a.k==='sealion'),h:2,still:true};const f=FLOCKS.find(f=>f.id==='port');return{o:f,h:8,still:true};}
  function look(){const o=watch.o;if(!o||(o===whale&&!whale)){watch=null;return;}if((watch.i&&typeof fly!=='undefined'&&fly)||(window.DIRECTOR&&(DIRECTOR.on||DIRECTOR.held))){return;}const e=watch.e=Math.min(1,(watch.e||0)+.02);const q=aim(o,cam.yaw,cam.z);cam.x+=(q[0]-cam.x)*e*.2;cam.y+=(q[1]-cam.y)*e*.2;}
  // the 3D camera looks a little above the ground, so aim short of a swimmer to bring it to the middle of the view
  const aim=(o,yaw,z)=>{if(!window.R3D)return[o.x,o.y];const k=.27*H/(2*Math.tan(16*Math.PI/180)*VW.S*z),f=Math.PI/4+yaw;return[o.x+Math.sin(f)*k,o.y+Math.cos(f)*k];};
  function go(k){const w=find(k);if(!w.o)return;if((k==='whale'||k==='shark')&&window.DIRECTOR){watch=null;DIRECTOR.hold('sea',k);return;} // the chase camera also pulls back to show the coast
    if(k==='birds')birds.forEach(b=>{if(b.f===w.o&&awake())b.t=b.st==='sit'?rr(1,5):Math.max(b.t,60);});const o=w.o,size={whale:46,shark:22,dolphin:34,sealion:17,birds:36}[k],three=!!window.R3D,z=three?H/(2*Math.tan(16*Math.PI/180)*VW.S*size*1.75)*(H>W?.75:1):k==='whale'||k==='shark'?.6:Math.min(3.4,300/size),yaw={whale:-.5,birds:-.75,sealion:3.2,shark:2.2,dolphin:-.6}[k];
    const q=w.still?[o.x,o.y]:aim(o,yaw,z);three?flyTo(q[0],q[1],z,yaw,{birds:.17}[k]||.24):flyTo(o.x,o.y,z);watch=w.still?null:Object.assign(Object.create(null),{get o(){return k==='whale'?whale:k==='shark'?shark:w.o;},i:true,e:0});}
  const stop=()=>{watch=null;};addEventListener('pointerdown',e=>{if(e.target&&e.target.id==='c')stop();},true);addEventListener('wheel',stop,{capture:true,passive:true});addEventListener('keydown',stop,true);
  return{birds,animals,splashes,puffs,FLOCKS,PODS,RAYS,LANES,SP,SEATS,update,go,gone,podAt,callWhale,callShark,where,shoreOf,awake,season,step,get whale(){return whale;},get shark(){return shark;},get T(){return T;}};
})();
/* ---------- the map view's drawing ---------- */
const WSHAPE={dolphin:[[1.9,0],[1.2,.36],[0,.42],[-1.2,.15],[-1.75,.55],[-1.6,0],[-1.75,-.55],[-1.2,-.15],[0,-.42],[1.2,-.36]],whale:[[7.4,0],[5.6,1.35],[3.4,1.7],[1.4,5],[.6,4.8],[1.4,1.8],[-3,.9],[-5.8,.35],[-7.6,2.3],[-6.9,0],[-7.6,-2.3],[-5.8,-.35],[-3,-.9],[1.4,-1.8],[.6,-4.8],[1.4,-5],[3.4,-1.7],[5.6,-1.35]],
  shark:[[2.9,0],[1.8,.55],[.9,.62],[-.1,1.5],[-.3,.55],[-2.2,.14],[-3.1,.1],[-3.1,-.1],[-2.2,-.14],[-.3,-.55],[-.1,-1.5],[.9,-.62],[1.8,-.55]],ray:[[1,0],[.55,.7],[-.1,1.15],[-.6,.55],[-.8,.06],[-2.3,0],[-.8,-.06],[-.6,-.55],[-.1,-1.15],[.55,-.7]],sealion:[[1.2,0],[.8,.25],[.1,.42],[-.8,.22],[-1.2,.32],[-1.2,-.32],[-.8,-.22],[.1,-.42],[.8,-.25]]};
function drawWild(t){const V=VIS,inn=o=>o.x>V[0]&&o.x<V[2]&&o.y>V[1]&&o.y<V[3],put=(o,p,k,z,c)=>{const n=Math.cos(o.a),s=Math.sin(o.a);poly(p.map(q=>[o.x+(q[0]*n-q[1]*s)*k,o.y+(q[0]*s+q[1]*n)*k]),z,c);};
  if(cam.z>.3)WILD.animals.forEach(a=>{if(!inn(a))return;const k=a.sc*(a.k==='whale'?1.2:Math.max(1.3,1.2/cam.z)),out=a.land||a.z>-1.1*(a.k==='whale'?2.4*a.sc:1),op=a.k==='whale'?cl01(1+a.z/9):a.k==='ray'?.55:cl01(1+a.z/3.2);ctx.globalAlpha=out?1:.4*op;put(a,WSHAPE[a.k],k,a.land?a.z:Math.max(-2.2,a.z-2.2),out?shade(a.k==='sealion'?'#8a6a48':a.k==='ray'?'#3a4a50':a.k==='whale'?'#39444c':'#66757f',env.kS):'#0a1c26');ctx.globalAlpha=1;});
  if(cam.z>.3)[...WILD.splashes,...WILD.puffs].forEach(s=>{if(!inn(s))return;const q=P(s.x,s.y,-2+(s.t<1?s.t:1)*2*s.s);ctx.globalAlpha=Math.max(0,.7*(1-s.t/3.2));ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(q[0],q[1],(1+s.t*1.4)*s.s*cam.z,0,7);ctx.fill();ctx.globalAlpha=1;});}
const cl01=v=>Math.max(0,Math.min(1,v));
function drawBirds(t){if(cam.z<.5)return;const V=VIS,C={gull:['#fff','#aab2b8'],tern:['#fff','#9aa3ab'],fairy:['#fff','#c3cacf'],corm:['#22282c','#22282c'],pel:['#fff','#2a2f33']},W={gull:.95,tern:1.1,fairy:.65,corm:1.1,pel:2};
  WILD.birds.forEach(b=>{if(b.x<V[0]||b.x>V[2]||b.y<V[1]||b.y>V[3]||b.z<-2||WILD.gone(b))return;const k=Math.max(1,.9/cam.z)*W[b.sp],c=Math.cos(b.a),n=Math.sin(b.a),at=(u,v,z)=>[b.x+(u*c-v*n)*k,b.y+(u*n+v*c)*k,b.z+z*k],L=(p,q,w,col)=>line3(p[0],p[1],p[2],q[0],q[1],q[2],w*k,shade(col,env.kS));
    if(b.st==='sit'){L(at(.35,0,.3),at(-.35,0,.2),.34,C[b.sp][0]);return;}const f=Math.sin(b.ph)*.5*b.beat+.12;
    if(env.dirS>.1&&b.z<40){ctx.globalAlpha=.18*env.dirS;const q=[b.x+b.z*env.shV[0],b.y+b.z*env.shV[1]];line3(q[0]-n*k*.8,q[1]+c*k*.8,0,q[0]+n*k*.8,q[1]-c*k*.8,0,.22*k,'#0b1218');ctx.globalAlpha=1;}
    for(const e of[-1,1]){L(at(.05,0,.1),at(.12,e*.45,.1+f*.45),.24,C[b.sp][1]);L(at(.12,e*.45,.1+f*.45),at(-.12,e*.98,.1+f*.7),.15,C[b.sp][1]);}L(at(.42,0,.1),at(-.4,0,.1),.2,C[b.sp][0]);});}
/* The tracker: where a whale or shark has been, which way it is going, and a dashed line to the nearest shore with the distance on it. Drawn over both views whenever the animal and that bit of shore are both on the screen. */
function trackWild(o){const v=window.DIRECTOR&&(DIRECTOR.on||DIRECTOR.held)&&DIRECTOR.shot,A=v&&v.animal===o?Math.max(0,Math.min(1,(v.w-.35)*3)):1;if(!A)return 0; // it fades in as the chase camera pulls back
  const at=(x,y)=>P(x,y,-2.2),p=at(o.x,o.y),q=at(o.sx,o.sy),on=v=>v[0]>8&&v[0]<W-8&&v[1]>8&&v[1]<H-8;if(!on(p)||!on(q))return 0;const L=Math.hypot(q[0]-p[0],q[1]-p[1]);if(L<60)return 0;
  const cy='#5CF2B0',am='#FFB547',C=Math.cos(o.a),S=Math.sin(o.a);ctx.save();ctx.globalAlpha=A;ctx.lineCap='round';
  ctx.fillStyle=cy;o.track.forEach((v,i)=>{const e=at(v[0],v[1]);if(!on(e)||Math.hypot(e[0]-p[0],e[1]-p[1])<16)return;ctx.globalAlpha=A*(.35+.55*i/o.track.length);ctx.beginPath();ctx.arc(e[0],e[1],2.2,0,7);ctx.fill();});ctx.globalAlpha=A;
  const r=Math.max(12,Math.min(26,L*.07)),ux=(q[0]-p[0])/L,uy=(q[1]-p[1])/L,line=(c,n)=>{ctx.strokeStyle=c;ctx.lineWidth=n;ctx.beginPath();ctx.moveTo(p[0]+ux*r,p[1]+uy*r);ctx.lineTo(q[0],q[1]);ctx.stroke();};
  ctx.setLineDash([7,6]);line('rgba(11,18,24,.55)',4);line(am,2);ctx.setLineDash([]);ctx.fillStyle=am;ctx.beginPath();ctx.arc(q[0],q[1],4,0,7);ctx.fill();
  ctx.strokeStyle=cy;ctx.lineWidth=2;ctx.beginPath();ctx.arc(p[0],p[1],r,0,7);ctx.stroke();
  const f=at(o.x+C*20,o.y+S*20),h=Math.atan2(f[1]-p[1],f[0]-p[0]),hx=p[0]+Math.cos(h)*(r+13),hy=p[1]+Math.sin(h)*(r+13);ctx.fillStyle=cy;ctx.beginPath();ctx.moveTo(hx,hy);for(const e of[2.5,-2.5])ctx.lineTo(hx+Math.cos(h+e)*11,hy+Math.sin(h+e)*11);ctx.fill();
  const t=Math.round(o.shore.d/10)*10+' m to '+o.shore.name,mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2;ctx.font="500 13px 'JetBrains Mono',ui-monospace,monospace";const b=ctx.measureText(t).width/2+8;ctx.fillStyle='rgba(11,18,24,.88)';ctx.fillRect(mx-b,my-12,b*2,24);ctx.strokeStyle='#24323E';ctx.lineWidth=1;ctx.strokeRect(mx-b,my-12,b*2,24);ctx.textAlign='center';ctx.fillStyle='#fff';CanvasRenderingContext2D.prototype.fillText.call(ctx,t,mx,my+4.5);ctx.restore();return r;}
function labelWild(){const w=WILD.whale,s=WILD.shark,tag=(o,h,n,r)=>{const p=P(o.x,o.y,r?-2.2:h);if(r)p[1]-=r+20;ctx.font='bold 10px system-ui,sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(11,18,24,.8)';n=n.toUpperCase();ctx.strokeText(n,p[0],p[1]);ctx.fillStyle='#fff';ctx.fillText(n,p[0],p[1]);};
  for(const o of[w,s])if(o&&o.t<o.end-6&&cam.z>.45){const r=trackWild(o);if(r||o===w||cam.z>(window.R3D?.9:.45))tag(o,o===w?9:4,o.name,r);}}
