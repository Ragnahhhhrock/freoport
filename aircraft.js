/* Aircraft up and down the coast, shared by the 3D port and the map view: the surf lifesaving helicopter from Rous Head, light aircraft from Jandakot, and a small helicopter.
   Known: the heliport's position (YFTL, 32 02 44 S 115 43 57 E), the patrol season (September to April) and hours (06:30 to 17:00), the 1,500 ft ceiling here, the Jandakot tracks by way of Fremantle Golf Course
   to Rottnest or north, and the coastal lane with southbound aircraft over the water. Sources are in README.md.
   Assumed: exact tracks, heights below the ceiling, how often anything flies, types and colours. Nothing here is live.
   Every route has its own height, at least 25 m from any other, and only one aircraft flies a route at a time, so none can meet. All are far above the cranes and masts. */
const AIR=[],HELIPAD={x:-68,y:-852};
const AIRR=(function(){
  const F=50*Math.PI/180,C=Math.cos(F),S=Math.sin(F),ll=(la,lo)=>{const e=(lo-115.74)*94350,s=-(la+32.05)*110900;return[e*C-s*S,e*S+s*C];}; // latitude and longitude to model metres
  // smooth a path of [x, y, height, speed] points and measure it
  const route=(p,n=4)=>{for(let k=0;k<n;k++){const q=[p[0]];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];q.push(a.map((v,j)=>v*.75+b[j]*.25),a.map((v,j)=>v*.25+b[j]*.75));}q.push(p[p.length-1]);p=q;}
    const cum=[0];for(let i=1;i<p.length;i++)cum.push(cum[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{p,cum,len:cum[cum.length-1]};};
  const at=(r,s)=>{s=Math.max(0,Math.min(r.len,s));let lo=0,hi=r.cum.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(r.cum[m]<=s)lo=m;else hi=m;}const t=(s-r.cum[lo])/((r.cum[hi]-r.cum[lo])||1);return r.p[lo].map((v,j)=>v+(r.p[hi][j]-v)*t);};
  const circle=(x,y,r,a0,turns,z,v)=>{const o=[],n=Math.round(Math.abs(turns)*12);for(let i=0;i<=n;i++){const a=a0+i/12*Math.PI*2*Math.sign(turns);o.push([x+r*Math.cos(a),y+r*Math.sin(a),z,v]);}return o;};
  const L=(z,v,...pts)=>pts.map(q=>[...ll(...q),z,v]);
  const golf=[-32.0605,115.7755],far=[-32.095,115.83];
  const R=[
    {id:'rotto-out',name:'Light aircraft for Rottnest',k:'plane',r:route(L(455,54,far,golf,[-32.053,115.745],[-32.035,115.68],[-32.015,115.6]))},
    {id:'rotto-in',name:'Light aircraft from Rottnest',k:'plane',r:route(L(425,54,[-32.03,115.6],[-32.055,115.69],[-32.085,115.745],[-32.0875,115.757],[-32.095,115.83]))},
    {id:'north',name:'Training flight, northbound',k:'plane',r:route(L(395,51,far,golf,[-32.052,115.7525],[-32.035,115.7505],[-32.005,115.7535],[-31.96,115.757]))}, // northbound over the land side of the beach
    {id:'south',name:'Training flight, southbound',k:'plane',r:route(L(365,51,[-31.96,115.742],[-32.0,115.738],[-32.03,115.729],[-32.058,115.722],[-32.08,115.737],[-32.0875,115.757],[-32.095,115.83]))}, // southbound over the water
    {id:'turns',name:'Training flight, steep turns',k:'plane',r:route([...L(335,49,[-32.0875,115.757],[-32.078,115.732]),...circle(-1900,520,330,Math.PI/2,2.25,335,49),...L(335,49,[-32.03,115.715],[-32.0,115.728],[-31.96,115.74])],2)},
    {id:'scenic',name:'Scenic helicopter flight',k:'heli',r:route(L(240,42,[-32.10,115.755],[-32.075,115.746],[-32.057,115.738],[-32.045,115.727],[-32.03,115.739],[-32.0,115.744],[-31.965,115.748]))}
  ];
  // the lifesaver patrol: off the pad, along the beaches just outside the surf, a circle for a closer look off Port Beach, north, back past the harbour mouth, south and home
  const H=HELIPAD,z=115,v=43,patrol=route([[H.x,H.y,12,4],[H.x+25,H.y-60,20,12],[H.x+90,H.y-150,55,26],[420,-1010,z,v],[1050,-960,z,v],...circle(1500,-960,130,Math.PI*.75,1.25,z-20,26),[2250,-1075,z,v],[3300,-1750,z,v],[4700,-2950,z,v],[5200,-3500,z,v],[5150,-3800,z,v],[4800,-3650,z,v],[3100,-2050,z,v],[1700,-1330,z,v],[300,-1180,z,v],[-900,-1180,z,v],
    [-1650,-900,z,v],[-1750,-200,z,v],[-1350,600,z,v],[-1250,1300,z,v],[-1700,2100,z,v],[-2900,3200,z,v],[-3900,4000,z,v],[-4200,3900,z,v],[-4050,3600,z,v],[-3000,2600,z,v],[-2300,1300,z,v],[-2250,0,z,v],[-1950,-1000,z,v],[-900,-1330,z,v],[-350,-1180,70,28],[H.x-70,H.y-170,30,15],[H.x-14,H.y-60,18,8],[H.x,H.y,12,3]],2);
  return{R,patrol,at};
})();
const airDay=()=>env.sunEl>3&&env.fog<.35&&env.rain<.3&&env.gust<65; // light aircraft fly by eye: daylight and fair weather only
function patrolOn(){const d=new Date(simDate().getTime()+8*36e5),h=d.getUTCHours()+d.getUTCMinutes()/60,m=d.getUTCMonth();return(m>=8||m<=3)&&h>=6.5&&h<17&&env.fog<.35&&env.rain<.6&&env.gust<75;}
// place an aircraft at its distance along the route, banked for the turn it is in
function airPose(a,dt){const q=AIRR.at(a.r,a.s),b=AIRR.at(a.r,a.s-9),f=AIRR.at(a.r,a.s+9),h=Math.atan2(f[1]-b[1],f[0]-b[0]);let d=a.a===undefined?0:Math.atan2(Math.sin(h-a.a),Math.cos(h-a.a));
  const w=dt>0?d/dt:0,B=clamp(Math.atan(w*a.v/9.8),-.85,.85),k=dt>0?Math.min(1,dt*1.6):0;a.bank=(a.bank||0)+(B-(a.bank||0))*k;a.a=h;a.x=q[0];a.y=q[1];a.z=q[2];a.pitch=(a.pitch||0)+((a.heli?-Math.min(.12,a.v*.0022)+Math.atan2(f[2]-b[2],60)*.3:Math.atan2(f[2]-b[2],18)+.02)-(a.pitch||0))*k;}
let airTimer=2,airStart=true;const airCols=['#c8322a','#1f4f8a','#2f7d4f','#d98a1c','#5a3f86'];
function spawnAir(part){const free=AIRR.R.filter(r=>!AIR.some(a=>a.id===r.id));if(!free.length)return;const w=free[Math.floor(Math.random()*free.length)],heli=w.k==='heli';
  const a={id:w.id,name:w.name,r:w.r,s:part?w.r.len*part:0,heli,type:heli?'light':Math.random()<.6?'high':'low',col:airCols[Math.floor(Math.random()*5)],len:heli?9:8.3,vary:.94+Math.random()*.12};a.v=AIRR.at(a.r,a.s)[3]*a.vary;airPose(a,0);AIR.push(a);}
const rescue={id:'patrol',name:'Lifesaver helicopter',r:AIRR.patrol,s:0,v:0,heli:true,type:'rescue',col:'#d3261f',len:12,state:'pad',hold:20,spool:0,x:HELIPAD.x,y:HELIPAD.y,z:0,a:-1.2,bank:0,pitch:0};
function updateAir(dt){
  const day=airDay();
  if(airStart){airStart=false;if(day){spawnAir(.3+Math.random()*.2);spawnAir(.15+Math.random()*.3);}if(patrolOn()){rescue.state='fly';rescue.spool=1;rescue.s=rescue.r.len*(Math.random()<.5?.02:.12);rescue.v=26;}AIR.push(rescue);}
  airTimer-=dt;if(airTimer<=0){airTimer=rnd(28,70);if(day&&AIR.length<5)spawnAir(0);}
  for(let i=AIR.length-1;i>=0;i--){const a=AIR[i];if(a===rescue)continue;a.s+=a.v*dt;if(a.s>=a.r.len||env.sunEl<-4){AIR.splice(i,1);continue;}airPose(a,dt);}
  const h=rescue,on=patrolOn();
  if(!on&&env.sunEl<-4&&h.state!=='pad'){h.state='pad';h.x=HELIPAD.x;h.y=HELIPAD.y;h.hold=20;h.spool=0;} // the clock was moved to night: she is already home
  if(h.state==='pad'){h.z=0;h.v=0;h.bank=h.pitch=0;h.hold-=dt;h.spool=clamp(h.spool+(on&&h.hold<14?dt/12:-dt/10),0,1);if(on&&h.hold<=0&&h.spool>=1){h.state='up';}}
  else if(h.state==='up'){h.z=Math.min(12,h.z+2.4*dt);const b=AIRR.at(h.r,30),w=Math.atan2(b[1]-h.y,b[0]-h.x);h.a+=clamp(Math.atan2(Math.sin(w-h.a),Math.cos(w-h.a)),-.6*dt,.6*dt);if(h.z>=12&&Math.abs(Math.sin(w-h.a))<.03){h.state='fly';h.s=0;h.v=1;}}
  else if(h.state==='fly'){const want=AIRR.at(h.r,h.s)[3];h.v+=clamp(want-h.v,-5*dt,4*dt);h.s+=h.v*dt;if(h.s>=h.r.len-1){h.state='down';h.x=HELIPAD.x;h.y=HELIPAD.y;h.z=12;}else airPose(h,dt);}
  else{h.v=0;h.bank*=1-Math.min(1,dt*2);h.pitch*=1-Math.min(1,dt*2);h.z=Math.max(0,h.z-1.6*dt);if(h.z<=0){h.state='pad';h.hold=rnd(45,90);}}
}
/* ---------- the map view's drawing ---------- */
function drawPad(){const c=[];for(let i=0;i<24;i++)c.push([HELIPAD.x+9*Math.cos(i/12*Math.PI),HELIPAD.y+9*Math.sin(i/12*Math.PI)]);poly(c,0,shade('#6f777b',env.kG));poly(c.map(p=>[HELIPAD.x+(p[0]-HELIPAD.x)*.86,HELIPAD.y+(p[1]-HELIPAD.y)*.86]),0,shade('#8b9397',env.kG));
  const w=shade('#f2f3ee',env.kG);for(const[a,b,x,y]of[[-2.6,0,.45,3.4],[2.6,0,.45,3.4],[0,0,2.6,.45]])poly([[-x,-y],[x,-y],[x,y],[-x,y]].map(p=>[HELIPAD.x+a+p[0],HELIPAD.y+b+p[1]]),0,w);}
function drawAir(t){AIR.forEach(a=>{const k=Math.max(1.25,1.1/cam.z),c=Math.cos(a.a),n=Math.sin(a.a),W=a.heli?1:Math.cos(a.bank),at=(u,v)=>[a.x+(u*c-v*W*n)*k,a.y+(u*n+v*W*c)*k];
    const body=[[4,-.35],[4,.35],[1.5,.7],[-4.2,.2],[-4.2,-.2],[1.5,-.7]],parts=a.heli?[[body,a.col]]:[[[[1.4,-5.5],[1.4,5.5],[0,5.5],[0,-5.5]],'#f4f6f6'],[[[-3.4,-1.7],[-3.4,1.7],[-4.2,1.7],[-4.2,-1.7]],'#f4f6f6'],[body,a.col]];
    if(env.dirS>.1&&a.z<200){ctx.globalAlpha=.25*env.dirS;parts.forEach(p=>poly(p[0].map(q=>{const w=at(...q);return[w[0]+a.z*env.shV[0],w[1]+a.z*env.shV[1]];}),0,'#0b1218'));ctx.globalAlpha=1;}
    parts.forEach(p=>poly(p[0].map(q=>at(...q)),a.z+2,shade(p[1],env.kS)));
    if(a.heli){const g=a.spool===undefined?1:a.spool,ph=g>.3?t*23:.4,r=5.2;for(let i=0;i<2;i++){const e=ph+i*Math.PI/2,x=Math.cos(e)*r,y=Math.sin(e)*r,p=at(x,y),q=at(-x,-y);line3(p[0],p[1],a.z+4,q[0],q[1],a.z+4,.35,'rgba(30,36,40,.75)');}if(a.type==='rescue')poly([[-3,-.35],[-3,.35],[-4.2,.25],[-4.2,-.25]].map(q=>at(...q)),a.z+2.2,shade('#f5c518',env.kS));}
    lamp(a.x,a.y,a.z+2,9,(t%1.2)<.12?'white':'red',.9);});}
function labelAir(a){if(a!==rescue&&cam.z<.9)return;if(a===rescue&&(a.state==='pad'?cam.z<1.5:cam.z<.45))return;const p=P(a.x,a.y,a.z+9);ctx.font='bold 10px system-ui,sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(11,18,24,.8)';const s=a.name.toUpperCase();ctx.strokeText(s,p[0],p[1]);ctx.fillStyle='#fff';ctx.fillText(s,p[0],p[1]);}
