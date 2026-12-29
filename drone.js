/* A quadcopter flown for fun from the sand between Port Beach and Leighton, and the person flying it. Shared by the 3D port and the map view.
   Needs beach.js (the line of the shore), aircraft.js (to give way to helicopters) and, once running, the page's env (weather, sun) and cam.
   Known: CASA's rules for flying for fun: no higher than 120 m, 30 m from other people and never over them, in sight, in daylight, not in cloud or fog, and down again when a helicopter is about. Sources are in README.md.
   Assumed: that anyone flies here, the places, tracks, heights, speeds, how often, and the wind they pack up in. Nothing here is live.
   The pilot's places (SPOTS) are the empty sand between the last beachgoers at Port Beach and the first umbrellas at Leighton. The drone stays over the water's edge or beyond, and cruises above the gulls and far below every aircraft. Keep to that when changing it. */
const DRONE=(function(){
  const S=BEACH.SHORE.port,RANGE=[725,1400],SPOTS=[765,845,925,990],BACK=-9,MAT=4.2, // metres along the shore; the pilot's distance back from the edge of the sand; and the landing mat's distance in front of the pilot
    rr=(a,b)=>a+Math.random()*(b-a),lim=(v,a,b)=>Math.max(a,Math.min(b,v)),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
  // s along the shore, d out to sea, z above the sand. st: rest, spin, up, fly, home, down, stop
  const o={name:'Beach drone',here:false,st:'rest',t:0,s:0,d:0,z:0,vs:0,vd:0,vz:0,x:0,y:0,a:0,tilt:0,roll:0,spin:0,v:0,left:0,WP:[],i:0,hold:0,look:null,pilot:{x:0,y:0,a:0,up:0,s:0},mat:{x:0,y:0,s:0,d:BACK+MAT}};
  let spot=-1,start=true,wait=0,vx=0,vy=0;
  const fair=()=>env.sunEl>2&&env.rain<.08&&env.fog<.2&&env.wind<36&&env.gust<50&&!env.thunder;
  // a helicopter in the air within about 1.4 km
  const heli=()=>AIR.some(a=>a.heli&&a.state!=='pad'&&Math.hypot(a.x-o.x,a.y-o.y)<1400);
  const place=()=>{const p=S.at(o.s,o.d);o.x=p[0];o.y=p[1];};
  function arrive(){let k;do k=Math.floor(Math.random()*SPOTS.length);while(k===spot);spot=k;const s=SPOTS[k],p=S.at(s,BACK),m=S.at(s,o.mat.d),n=S.out(s);
    Object.assign(o.pilot,{x:p[0],y:p[1],s,a:Math.atan2(n[1],n[0]),up:0});Object.assign(o.mat,{x:m[0],y:m[1],s});Object.assign(o,{here:true,st:'rest',s,d:o.mat.d,z:0,vs:0,vd:0,vz:0,tilt:0,roll:0,spin:0,v:0,a:o.pilot.a,left:2+Math.floor(Math.random()*3)});vx=vy=0;place();}
  // out over the shallows, along the beach one way, back the other, with stops to film the shore, then home
  function plan(){const c=o.mat.s,e=Math.random()<.5?-1:1,far=k=>lim(c+k*rr(200,310),...RANGE),z=rr(33,38),a=far(e),b=far(-e);
    o.WP=[[c,rr(20,30),z,7,1.5],[a,rr(24,36),z+rr(0,5),11,rr(3,6),1],[(a+c)/2,rr(44,60),z+rr(4,10),9,rr(2,4),1],[b,rr(24,36),z+rr(0,5),11,rr(3,6),1],[c+rr(-30,30),rr(30,45),z+rr(2,8),9,rr(3,5),1]];o.i=0;o.hold=0;}
  const HOME=()=>[o.mat.s,o.mat.d,32,12];
  // steer towards a place, slowing in time to stop there; true once it has
  function go(w,dt){const ds=w[0]-o.s,dd=w[1]-o.d,dz=w[2]-o.z,l=Math.hypot(ds,dd),want=l<.05?0:Math.min(w[3],Math.sqrt(2*1.6*l)),ts=l?ds/l*want:0,td=l?dd/l*want:0,es=ts-o.vs,ed=td-o.vd,m=Math.hypot(es,ed),k=m>2.6*dt?2.6*dt/m:1;
    o.vs+=es*k;o.vd+=ed*k;o.vz+=lim(Math.sign(dz)*Math.min(3,Math.sqrt(2*Math.abs(dz)))-o.vz,-2.5*dt,2.5*dt);o.s+=o.vs*dt;o.d+=o.vd*dt;o.z+=o.vz*dt;return l<.6&&Math.abs(dz)<.6&&Math.hypot(o.vs,o.vd)<.6;}
  const still=()=>{o.vs=o.vd=o.vz=0;};
  function step(dt){o.t+=dt;const x0=o.x,y0=o.y,ok=fair();let face=null;
    if(o.st==='rest'){o.spin=0;wait-=dt;if(wait<=0){if(!ok||heli())wait=15;else if(o.left--<=0){wait=40;o.left=0;if(typeof cam==='undefined'||Math.hypot(cam.x-o.x,cam.y-o.y)>350){arrive();wait=rr(60,120);}else o.left=2;}else{plan();o.st='spin';o.t=0;}}}
    else if(o.st==='spin'){o.spin=Math.min(1,o.spin+dt/1.6);if(o.t>2.6){o.st='up';o.t=0;}}
    else if(o.st==='up'){ // lift to head height, steady there, then straight up
      const low=o.t<4;go([o.mat.s,o.mat.d,low?2:33,2],dt);if(!low&&o.z>32){o.st='fly';o.t=0;}if(heli())o.st='down';}
    else if(o.st==='fly'){const w=o.WP[o.i];if(!ok||heli())o.st='home';else if(o.hold>0){o.hold-=dt;go(w,dt);if(w[5])face='shore';if(o.hold<=0&&++o.i>=o.WP.length)o.st='home';}else if(go(w,dt))o.hold=w[4];}
    else if(o.st==='home'){if(go(HOME(),dt)){o.st='down';o.t=0;}}
    else if(o.st==='down'){const w=[o.mat.s,o.mat.d,0,2];go(w,dt);o.vz=Math.max(o.vz,o.z>8?-3:o.z>2?-1.6:-.6);face='sea';if(o.z<=.03){o.z=0;o.s=o.mat.s;o.d=o.mat.d;still();o.st='stop';o.t=0;}}
    else{o.spin=Math.max(0,o.spin-dt/1.3);if(!o.spin){o.st='rest';wait=ok?rr(150,330):20;}}
    place();const ux=(o.x-x0)/dt,uy=(o.y-y0)/dt,ax=(ux-vx)/dt,ay=(uy-vy)/dt,f=Math.min(1,dt*3);vx+=(ux-vx)*Math.min(1,dt*6);vy+=(uy-vy)*Math.min(1,dt*6);o.v=Math.hypot(vx,vy);
    const n=S.out(o.s),to=face==='shore'?Math.atan2(-n[1],-n[0]):face==='sea'?Math.atan2(n[1],n[0]):o.v>1.5?Math.atan2(vy,vx):o.a;if(o.z>1.5)o.a+=lim(turn(o.a,to),-1.1*dt,1.1*dt);
    // it leans the way it is pushing: against the air at speed, and into each change of speed
    const lx=vx*.018+lim(ax,-3,3)*.05,ly=vy*.018+lim(ay,-3,3)*.05,c=Math.cos(o.a),q=Math.sin(o.a),air=o.z>.3?1:0;o.tilt+=((lx*c+ly*q)*air-o.tilt)*f;o.roll+=((-lx*q+ly*c)*air-o.roll)*f;
    // the pilot turns and looks up to keep it in sight
    const p=o.pilot,D=Math.hypot(o.x-p.x,o.y-p.y);p.a+=lim(turn(p.a,Math.atan2(o.y-p.y,o.x-p.x)),-.9*dt,.9*dt);p.up+=(lim(Math.atan2(o.z-1.6,D),-.5,.9)-p.up)*f;}
  function update(dt){const ok=fair();
    if(start){start=false;if(ok){arrive();wait=rr(8,30);}}
    else if(!o.here){if(ok&&(wait-=dt)<=0){arrive();wait=rr(20,60);}return;}
    if(!o.here)return;
    if(env.sunEl<-1||(!ok&&o.st==='rest')){o.here=false;o.st='rest';o.z=0;o.v=0;wait=60;return;} // dark, or packed up with it safely down
    const n=Math.max(1,Math.ceil(dt/.05));for(let i=0;i<n&&dt>0;i++)step(dt/n);}
  // for testing: put the pilot out and send the drone up now
  const launch=()=>{if(!o.here)arrive();if(o.st==='rest'){o.left=Math.max(1,o.left);wait=0;}};
  return{o,update,launch,fair,heli,RANGE,SPOTS,get up(){return o.here&&o.z>4;}};
})();
/* ---------- the map view's drawing ---------- */
function drawDrone(){const o=DRONE.o;if(!o.here)return;const p=o.pilot,k=cam.z,q=P(p.x,p.y,0);
  if(k>.8){poly(Array.from({length:12},(_,i)=>[o.mat.x+.55*Math.cos(i*Math.PI/6),o.mat.y+.55*Math.sin(i*Math.PI/6)]),0,shade('#e8692a',env.kG));ctx.fillStyle=shade('#2f6f8f',env.kS);ctx.fillRect(q[0]-.36*k,q[1]-1.8*k,.72*k,1.8*k);ctx.fillStyle=shade('#d79f78',env.kT);ctx.beginPath();ctx.arc(q[0],q[1]-2.1*k,.31*k,0,7);ctx.fill();}
  const K=Math.max(1.6,Math.min(o.z>4?7:2,3/k)),c=Math.cos(o.a),n=Math.sin(o.a),at=(u,v)=>[o.x+(u*c-v*n)*K,o.y+(u*n+v*c)*K],A=[[.2,.2],[.2,-.2],[-.2,.2],[-.2,-.2]];
  if(env.dirS>.1&&o.z>1){ctx.globalAlpha=.2*env.dirS;const s=[o.x+o.z*env.shV[0],o.y+o.z*env.shV[1]];poly([[-.2,-.2],[.2,-.2],[.2,.2],[-.2,.2]].map(e=>[s[0]+e[0]*K,s[1]+e[1]*K]),0,'#0b1218');ctx.globalAlpha=1;}
  for(const e of A){const a=at(0,0),b=at(...e);line3(a[0],a[1],o.z,b[0],b[1],o.z,.05*K,shade('#3a4046',env.kS));const w=P(b[0],b[1],o.z);ctx.fillStyle='rgba(40,46,52,.45)';ctx.beginPath();ctx.arc(w[0],w[1],.13*K*k,0,7);ctx.fill();}
  poly([[.17,-.06],[.17,.06],[-.15,.06],[-.15,-.06]].map(e=>at(...e)),o.z,shade('#e4e7e8',env.kS));}
function labelDrone(){const o=DRONE.o;if(!DRONE.up||cam.z<1.1)return;const p=P(o.x,o.y,o.z+4);ctx.font='bold 10px system-ui,sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(11,18,24,.8)';ctx.strokeText('DRONE',p[0],p[1]);ctx.fillStyle='#fff';ctx.fillText('DRONE',p[0],p[1]);}
