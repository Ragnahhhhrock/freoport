/* The port's container trains: route, timetable, the train itself and the work at North Quay Rail Terminal. Shared by the 3D page and the map view; needs geo.js and trains.js.
   Everything depends only on the Perth time shown, so the train follows the time slider.
   Published: the route (OpenStreetMap); five return services a day, three to Forrestfield and two to Kenwick (Intermodal Group); first train out about 05:10, last one in about 00:50 (Fremantle Shipping News, 2022);
   no freight on the passenger line on weekdays 06:15-09:30 and 15:15-18:30 (Main Roads WA); up to 100 TEU behind one locomotive (Fremantle Ports); 50 wagons (Watco); G class locomotive 19.82 m long.
   Estimated: every other time, four services at weekends, speeds, gradients, what is on each wagon, and how the terminal works a train. */
const FREIGHT=(function(){
  const T=TRAINS,STEP=2,rail=n=>{const f=GEO.rail[Math.abs(n)][1],q=[];for(let i=0;i<f.length;i+=2)q.push([f[i],f[i+1]]);return n<0?q.reverse():q;};
  const clamp=(v,a,b)=>v<a?a:v>b?b:v,ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t);},mix=(a,b,t)=>a+(b-a)*t;
  const smooth=(p,n)=>{for(let k=0;k<n;k++){const r=[p[0]];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];r.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]);}r.push(p[p.length-1]);p=r;}return p;};
  const path=p=>{const r=[];let c=0,n=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);while(n<=c+L){const t=(n-c)/(L||1);r.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);n+=STEP;}c+=L;}return{p:r,len:(r.length-1)*STEP};};
  const at=(R,s)=>{const k=clamp(s/STEP,0,R.p.length-1.001),i=Math.floor(k),t=k-i,a=R.p[i],b=R.p[i+1];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];};

  /* ---------- the line, from the south edge of the model to the end of the terminal: down the coast, past the Round House and Victoria Quay, over the river on the Perth-bound passenger track,
     over Tydeman Road on a bridge, round behind it and back across it on the level, into North Quay ---------- */
  const U=T.up,ua=T.near(U,1296,497),ub=T.near(U,1804,-8),chain=L=>L.reduce((p,q)=>p.concat(p.length?q.slice(1):q),[]);
  const south=smooth(chain([rail(-3),rail(-23),rail(-9),rail(-22),[[1142,480],[1197,484],[1262,491.5]]]),2),north=smooth([[1811,-26],...rail(-7).slice(1),...rail(-6).slice(1),...rail(4).slice(1)],2);
  const R=path([...south,...U.p.slice(ua/STEP+2,ub/STEP+1),...north]),near=(x,y)=>T.near(R,x,y);
  const sA=near(1296,497),sB=near(1804,-8),sX=near(1122,478),sT=near(1820,-62),SPLIT=U.h[ub/STEP];
  R.h=R.p.map((q,i)=>{const s=i*STEP;if(s<sX||s>sT+306)return 0;if(s<=sB)return U.h[T.near(U,q[0],q[1])/STEP]||0;return s<sT+12?mix(SPLIT,7,(s-sB)/(sT+12-sB)):mix(7,0,(s-sT-12)/292);});
  for(let k=0;k<30;k++)R.h=R.h.map((h,i,a)=>i&&i<a.length-1&&(i*STEP>sB-8||i*STEP<sA)?(a[i-1]+h*2+a[i+1])/4:h);
  const pose=(s,P=R,d=6)=>{const q=at(P,s),a=at(P,s-d),b=at(P,s+d),H=P.h&&(u=>{const k=clamp(u/STEP,0,P.h.length-1.001),i=Math.floor(k);return P.h[i]+(P.h[i+1]-P.h[i])*(k-i);});return{x:q[0],y:q[1],a:Math.atan2(b[1]-a[1],b[0]-a[0]),h:H?H(s):0,p:H?Math.atan2(H(s+6)-H(s-6),12):0,s};};
  const dist=(x,y)=>{const q=at(R,near(x,y));return Math.hypot(q[0]-x,q[1]-y);};
  // its own embankments either side of the shared track, in the same form as TRAINS.ramps(), with the opening over Tydeman Road
  let _r=null;const ramps=()=>{if(_r)return _r;_r=[];const apart=s=>{const q=at(R,s),w=T.at(U,T.near(U,q[0],q[1]));return Math.hypot(w[0]-q[0],w[1]-q[1]);};
    let a0=sA,b0=sB-40;while(apart(a0)<.8)a0-=2;while(apart(b0)<.8)b0+=2;
    for(const[a,b]of[[sX+30,a0],[b0,sT+332]]){const S=[];for(let s=a;;s=Math.min(b,s+4)){const q=at(R,s),n0=at(R,s-4),n1=at(R,s+4),l=Math.hypot(n1[0]-n0[0],n1[1]-n0[1])||1,nx=-(n1[1]-n0[1])/l,ny=(n1[0]-n0[0])/l,h=R.h[Math.round(s/STEP)]||0,g=T.roadGap(q[0],q[1]);
      S.push({u:s,q,w:q,one:true,L:[q[0]-nx*2.7,q[1]-ny*2.7],R:[q[0]+nx*2.7,q[1]+ny*2.7],h,open:h>4&&g<5,gap:g});if(s>=b)break;}_r.push(S);}return _r;};

  /* ---------- the train ---------- */
  const N=50,PW=12.95,LL=20.1,RAKE=N*PW,W0=near(478,-434.6),E0=W0-RAKE,LEN=RAKE+LL; // W0: west end of the wagons when stopped; E0: east end
  const LIM=[[0,11],[1080,8],[1900,11],[sT+250,7],[E0-60,5]],lim=s=>{let v=11;for(const l of LIM)if(s>=l[0])v=l[1];return v;};
  // running times by distance, from the speed limits and gentle starting and braking. Index: 5 m steps of the leading end
  const DS=5,prof=(s0,s1,stop0,stop1)=>{const d=Math.sign(s1-s0),n=Math.ceil(Math.abs(s1-s0)/DS),v=[];for(let i=0;i<=n;i++)v.push(lim(clamp(s0+d*i*DS,0,1e9)));if(stop0)v[0]=.35;if(stop1)v[n]=.35;for(let i=1;i<=n;i++)v[i]=Math.min(v[i],Math.sqrt(v[i-1]**2+2*.075*DS));for(let i=n-1;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*.13*DS));
    const t=[0];for(let i=1;i<=n;i++)t.push(t[i-1]+2*DS/(v[i]+v[i-1]));const total=t[n];return{total,at(q){if(q<=0)return s0;if(q>=total)return s1;let lo=0,hi=n;while(hi-lo>1){const m=(lo+hi)>>1;if(t[m]<=q)lo=m;else hi=m;}return s0+d*DS*(lo+(q-t[lo])/(t[hi]-t[lo]))*Math.abs(s1-s0)/(n*DS);}};};
  const IN=prof(0,W0+LL,false,true),OUT=prof(E0-LL,-LEN-10,true,false);

  /* ---------- timetable: minutes after midnight, stopped at the terminal and leaving it. Moved by up to a few minutes to find a gap between passenger trains on the shared track ---------- */
  const TT=[[50,310,'Forrestfield'],[595,665,'Kenwick'],[740,815,'Forrestfield'],[885,1125,'Kenwick'],[1205,1290,'Forrestfield']],DAY=T.DAY,PT=T.PT;
  const busy=ms=>T.trains(ms).some(q=>q.dir==='out'&&q.cars.some(c=>c.x>1120&&c.x<1960)||q.dir==='out'&&q.stop&&q.m.dep*60-(ms+PT-q.d*DAY)/1000<20);
  // is the shared track free of passenger trains, with half a minute to spare, for the whole time the freight train is on it?
  const clear=(ms0,f)=>{const t=[];for(let q=f.a-30;q<=f.b+30;q+=8)t.push(q);return!t.some(q=>busy(ms0+q*1000));};
  const span=(P,out)=>{let a=null,b=null;for(let q=0;q<=P.total;q+=4){const s=P.at(q),lo=out?s:s-LEN,hi=out?s+LEN:s;if(hi>sA-75&&lo<sB+45){if(a===null)a=q;b=q;}}return{a,b};};
  const fitsIn=span(IN,false),fitsOut=span(OUT,true);
  const cache=new Map();
  function day(d){let r=cache.get(d);if(r)return r;const k=T.kind(d),we=k==='sat'||k==='sun',ms=d*DAY-PT;
    const slot=(m,fn)=>{for(let j=0;j<60;j++){const s=m*60+(j%2?1:-1)*Math.ceil(j/2)*30;if(fn(s))return s;}return m*60;};
    r=TT.filter((_,i)=>!(we&&i===2)).map(([a,b,to],i)=>{const A=slot(a,s=>clear(ms+(s-IN.total)*1000,fitsIn)),D=slot(b,s=>clear(ms+s*1000,fitsOut)),w=D-A,len=Math.min(35*60,(w-17*60)*.46);return{id:d*10+i,d,A,D,to,p1:A+540,p2:D-480-len,len,CY:len/25};});
    if(cache.size>5)cache.clear();cache.set(d,r);return r;}
  const dayOf=T.dayOf,tod=ms=>(ms+PT-dayOf(ms)*DAY)/1000;
  // the visit in progress or on its way in or out, if any
  const visit=ms=>{const t=tod(ms);return day(dayOf(ms)).find(v=>t>v.A-IN.total&&t<v.D+OUT.total)||null;};

  /* ---------- what is on each wagon: one 40 ft box, two 20 ft boxes or nothing. The same for everyone watching ---------- */
  const loads=new Map(),load=(id,out)=>{const k=id*2+(out?1:0);let L=loads.get(k);if(L)return L;let s=(k*7919)|0;const rn=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
    const col=()=>{let r=rn()*LIVW,i=0;while(i<LIV.length-1&&(r-=LIV[i].w)>0)i++;return LIV[i].c;};L=[];for(let i=0;i<N;i++){const r=rn();L.push(r<.06?null:r<.7?[[0,12.19,col()]]:[[-3.07,6.06,col()],[3.07,6.06,col()]]);}if(loads.size>12)loads.clear();loads.set(k,L);return L;};

  /* ---------- the terminal: the locomotive runs round its train on the loop, and two reach stackers empty and refill the wagons over a row of boxes beside the track ---------- */
  const LOOP=path(smooth([[380,-439.6],[441,-439],[493,-440],[1238,-436],[1259,-437],[1302,-442],[1330,-441.8]],2)),lx=x=>T.near(LOOP,x,at(LOOP,x-380)[1]);
  const pW=pose(W0+LL/2),pE=pose(E0-LL/2),RUN=(()=>{const a=pW.x,b=pE.x,h=lx(418),e=lx(1284);return[{t0:180,d:26,f:u=>pose(near(mix(a,418,ease(u)),-438))},{t0:226,d:175,f:u=>pose(mix(h,e,ease(u)),LOOP)},{t0:421,d:62,f:u=>pose(near(mix(1284,b,ease(u)),-437))}];})();
  const locoAt=q=>{let p=pW;for(const r of RUN){if(q<r.t0)break;p=r.f(clamp((q-r.t0)/r.d,0,1));}return p;};
  const laneY=x=>-424+(x-374)*3/780,SL=[];for(let i=0;i<N;i++){const w=pose(W0-(i+.5)*PW);SL.push({x:w.x,wy:w.y,wa:w.a,gy:laneY(w.x)-3.9,sy:laneY(w.x)+2.2});}
  const WH=1.02,LIFT=4.6; // wagon deck above the rail, and how high a box is carried
  function stackers(v,t){const r=[];for(let j=0;j<2;j++){const base=j*25,first=SL[base],o={x:first.x,y:first.sy,a:-Math.PI/2,reach:7.2,h:LIFT,box:null,busy:false};r.push(o);if(!v)continue;
    const home=(q)=>{const u=clamp(q/150,0,1),a=SL[base+24],b=first,m=ease((u-.08)/.84);o.x=mix(a.x,b.x,m);o.y=mix(a.sy,b.sy,m);const turn=u<.08?u/.08:u>.92?(1-u)/.08:1;o.a=-Math.PI/2+ease(turn)*(b.x>a.x?1:-1)*Math.PI/2;o.busy=u>0&&u<1;};
    const pass=t<v.p1?0:t<v.p1+v.len?1:t<v.p2?2:t<v.p2+v.len?3:4;if(pass===0)continue;if(pass===2){home(t-v.p1-v.len);continue;}if(pass===4){home(t-v.p2-v.len);continue;}
    const u=(t-(pass===1?v.p1:v.p2))/v.CY,k=Math.min(24,Math.floor(u)),f=u-k,i=base+k,s=SL[i],q=SL[Math.max(base,i-1)],box=load(v.id,pass===3)[i];o.busy=true;
    const m=ease((f-.08)/.14);o.x=mix(q.x,s.x,m);o.y=mix(q.sy,s.sy,m);if(k&&f<.3)o.a=-Math.PI/2+(f<.08?ease(f/.08):f<.22?1:1-ease((f-.22)/.08))*(s.x>q.x?1:-1)*Math.PI/2;
    if(!box||f<.3)continue;const W=[s.sy-s.wy,WH+.3],G=[s.sy-s.gy,.12],[from,to]=pass===1?[W,G]:[G,W];
    const seg=(a,b)=>ease((f-a)/(b-a));
    if(f<.4){o.reach=mix(7.2,from[0],seg(.3,.4));}else if(f<.55){o.reach=from[0];o.h=f<.47?mix(LIFT,from[1],seg(.4,.47)):mix(from[1],LIFT,seg(.47,.55));}else if(f<.7){o.reach=mix(from[0],to[0],seg(.55,.7));}
    else if(f<.88){o.reach=to[0];o.h=f<.79?mix(LIFT,to[1],seg(.7,.79)):mix(to[1],LIFT,seg(.79,.88));}else o.reach=mix(to[0],7.2,seg(.88,1));
    if(f>=.47&&f<.79)o.box=box;}return r;}
  // has slot i been dealt with yet in a pass? 0 not yet, 1 in the air, 2 done; and how many turns ago
  const done=(p,v,i,t)=>{const u=(t-p)/v.CY-(i%25);return u<.47?0:u<.79?1:2;};
  function ground(v,t){const r=[];if(!v||t<v.A||t>v.D)return r;for(let i=0;i<N;i++){const s=SL[i],a=done(v.p1,v,i,t),b=done(v.p2,v,i,t),ago=(t-v.p1)/v.CY-(i%25);let L=null;if(b===0){if(a===2&&ago<7)L=load(v.id,false)[i];else if(a===2&&ago>10)L=load(v.id,true)[i];}if(L)r.push({x:s.x,y:s.gy,a:0,box:L});}return r;}

  /* ---------- the train at a given moment. cars[0] is the locomotive; lo and hi are the ends of the train along the line ---------- */
  function state(ms){const t=tod(ms),v=visit(ms),o={v,t,cars:[],dir:0,moving:false,speed:0,stackers:stackers(v,t),ground:ground(v,t),phase:'away'};
    if(!v)return o;let w1;
    const put=(k,p,i,box)=>{if(p.s<1||p.s>R.len-1)return;p.k=k;p.i=i;p.box=box;o.cars.push(p);};
    if(t<v.A){const q=t-v.A+IN.total,h=IN.at(q);o.dir=1;o.moving=true;o.speed=IN.at(q+.5)-IN.at(q-.5);o.phase='in';o.hi=h;o.lo=h-LEN;w1=h-LL;put('loco',pose(h-LL/2,R,7),0,null);}
    else if(t>v.D){const q=t-v.D,h=OUT.at(q);o.dir=-1;o.moving=true;o.speed=OUT.at(q-.5)-OUT.at(q+.5);o.phase='out';o.lo=h;o.hi=h+LEN;w1=o.hi;put('loco',pose(h+LL/2,R,7),0,null);}
    else{o.phase='terminal';w1=W0;o.lo=E0;o.hi=W0;const q=t-v.A,p=locoAt(q);o.shunt=RUN.some(r=>q>r.t0&&q<r.t0+r.d);o.locoEast=q>RUN[1].t0+100;p.s=W0;put('loco',p,0,null);}
    for(let i=0;i<N;i++){let L=null;if(o.phase==='in')L=load(v.id,false)[i];else if(o.phase==='out')L=load(v.id,true)[i];else if(done(v.p1,v,i,t)===0)L=load(v.id,false)[i];else if(done(v.p2,v,i,t)===2)L=load(v.id,true)[i];put('wagon',pose(w1-(i+.5)*PW),i,L);}
    return o;}

  /* ---------- level crossings: every road in the model that meets the line on the level ---------- */
  const XG=[{n:'Tydeman Road',x:1687,y:-333,w:15},{n:'Tydeman Road',x:1672,y:-342,w:15},{n:'Peter Hughes Drive',x:1122,y:478,w:7,shared:true},{n:'West End',x:-263,y:460,w:7},{n:'West End',x:-285,y:464,w:11},{n:'West End',x:-331,y:479,w:11},{n:'Fishing Boat Harbour',x:-500,y:812,w:7},{n:'Marine Terrace',x:-366,y:1288,w:23}];
  XG.forEach(g=>{g.s=near(g.x,g.y);g.a=pose(g.s).a;g.shut=false;g.on=false;});
  const ends=ms=>{const t=tod(ms),v=visit(ms);if(!v||t>=v.A&&t<=v.D)return null;if(t<v.A){const h=IN.at(t-v.A+IN.total);return[h-LEN,h];}const h=OUT.at(t-v.D);return[h,h+LEN];};
  // shut from about 40 seconds before the train until it is clear; near: the train is 12 seconds away or less; on: it is on the road itself
  function crossings(ms){const a=ends(ms),b=ends(ms+40e3)||a,c=ends(ms+12e3)||a;for(const g of XG){const m=g.w/2+4;g.on=!!a&&a[0]<g.s+m&&a[1]>g.s-m;g.near=g.on||!!a&&(c[1]>a[1]?a[0]<g.s+m&&c[1]>g.s-m:a[1]>g.s-m&&c[0]<g.s+m);g.shut=g.on||!!a&&Math.min(a[0],b[0])<g.s+m&&Math.max(a[1],b[1])>g.s-m&&(b[1]>a[1]?a[0]<g.s+m:a[1]>g.s-m);}return XG;}
  // does any part of a vehicle stand on the line at crossing g? B: its bodies {x, y, c, s, hl, hw}
  const fouls=(g,B)=>B.some(b=>{const c=Math.cos(g.a),n=Math.sin(g.a),dx=b.x-g.x,dy=b.y-g.y,p=Math.abs(b.c*c+b.s*n),q=Math.abs(b.c*n-b.s*c);return Math.abs(dy*c-dx*n)<2.6+b.hl*q+b.hw*p&&Math.abs(dx*c+dy*n)<g.w/2+7+b.hl*p+b.hw*q;});
  const nearXing=(x,y,r)=>XG.some(g=>Math.hypot(g.x-x,g.y-y)<r+Math.max(0,g.w/2-3.5));

  const hm=s=>T.hm(Math.floor(((s/60)%1440+1440)%1440));
  // upcoming arrivals and departures: [seconds from now, 'arr' or 'dep', visit]
  function next(ms,n=3){const o={arr:[],dep:[]},d0=dayOf(ms),t=tod(ms);for(let k=0;k<2;k++)for(const v of day(d0+k)){if(v.A+k*86400>t&&o.arr.length<n)o.arr.push({t:hm(v.A),in:v.A+k*86400-t,v});if(v.D+k*86400>t&&o.dep.length<n)o.dep.push({t:hm(v.D),in:v.D+k*86400-t,v});}return o;}
  return{R,at:s=>at(R,s),near,pose,dist,ramps,state,day,visit,next,crossings,fouls,XG,nearXing,hm,tod,IN,OUT,N,PW,LL,LEN,W0,E0,sA,sB,sX,sT,SL,len:R.len,TT,fitsIn,fitsOut};
})();
if(typeof module!=='undefined')module.exports=FREIGHT;
