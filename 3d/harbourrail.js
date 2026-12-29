/* The freight line past Fishing Boat Harbour, from the Round House to the south end of the model: raised ballast, sleepers, dual-gauge rails, the fences beside it, and its ten pedestrian crossings with people using them.
   Track, crossings and fences are at their OpenStreetMap positions (geo.js rail entry 3, way 177967478). Crossings marked there as having a chicane get a zigzag maze; the one marked with a gate gets gates.
   Estimated: maze and sign details, path surfaces, which rail the two gauges share, how many people cross. Two crossings are moved 2 m and 6 m along the track to stay clear of the model's wider Mews Road.
   Nothing here may stand on a road or in a building: every post is checked against the ground plan. */
const LINE=3,X0=-338.7;
// id, x, y, kind (maze, gate or open), shift along the track (m), footpath on the harbour side, footpath on the town side (both from the track outwards)
export const FOOT=[
  ['Round House',-402.4,535.7,'gate',0,[[-407.3,532.5]],[[-399.2,537.5],[-392.1,542.1]]],
  ['Bathers Beach',-462.4,626.4,'open',0,[[-467.9,622.6]],[[-456.2,630.5],[-449.8,634.7]]],
  ['Shipwrecks Museum',-506.9,733.4,'maze',0,[[-517,731.6]],[[-497.5,735.5],[-493.2,739.1]]],
  ['Mews Road north',-505.2,791.6,'maze',0,[[-514.5,792.8]],[[-496.5,789.6]]],
  ['Wardan Lane',-496.1,826.6,'maze',0,[[-505,829.6]],[[-487.5,823.8]]],
  ['Esplanade Reserve',-448.5,956.8,'maze',0,[[-460,961]],[[-438.6,953.5],[-433.5,952.4],[-428,956],[-411.1,983.2]]],
  ['Mews Road crossing, north side',-364.8,1273.3,'maze',-2,[[-371.6,1271.3]],[[-357.2,1271.2]]],
  ['Mews Road crossing, south side',-366.1,1298.3,'maze',6,[[-374,1304.8]],[[-358.6,1303.8]]],
  ['Success Harbour',-441.7,1527.9,'maze',0,[[-449.5,1532]],[[-434.5,1524.2]]],
  ['Marine Terrace south',-537,1700.1,'maze',0,[[-544.5,1695.1]],[[-529.5,1706.5]]]];
// fences, OpenStreetMap
const FENCE=['-455,952.9 -475.1,896.2 -492.5,848.8 -497.9,833.7','-371.1,1249.2 -371.4,1233 -372.6,1222.2 -374.4,1204.1 -376.8,1190.2 -379.4,1176.5 -384.8,1153.4 -391.2,1131.7 -396.9,1114.9 -403.4,1097.2 -412.9,1079.8 -421.1,1056.2 -440.7,1007.1 -452.3,972 -455.5,962.5',
  '-453,1533.7 -457.3,1544.7 -463.8,1559.8 -475.5,1581 -490.6,1609.1 -502.6,1631.4 -528.7,1678.2 -539.7,1695.1','-531.5,1702.7 -522.8,1686.1 -513.5,1671.3 -494.8,1636.9 -469.3,1590.5 -449.9,1555.3 -437,1531.9',
  '-544.5,1703.5 -563.5,1730.8 -578.6,1749.9 -609.1,1786.9 -634.3,1817.2 -650.8,1836.1 -680.6,1867 -737.2,1917','-729,1923 -699.4,1897.7 -672.4,1873.2 -660,1861 -628.5,1826.5 -601.4,1793.4 -573.1,1758.7 -550.6,1730 -532.6,1704.9'].map(s=>s.split(' ').map(q=>q.split(',').map(Number)));

export function makeHarbourRail({THREE,K,GY,scene,small,of,crowd,lampAt}){
  const {Kit,M,sign,inst}=K,TOP=GY+.3; // top of the rail, the same height as the rest of the railway
  /* ---------- ground plan ---------- */
  const box=r=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let i=0;i<r.length;i+=2){a=Math.min(a,r[i]);c=Math.max(c,r[i]);b=Math.min(b,r[i+1]);d=Math.max(d,r[i+1]);}return[a,b,c,d];};
  const plan=k=>of(k).filter(o=>Array.isArray(o.r)).map(o=>({r:o.r,b:box(o.r[0])})).filter(o=>o.b[0]<-300&&o.b[3]>470),roads=plan('road'),blds=plan('bld');
  const inside=(L,x,y)=>L.some(o=>x>o.b[0]&&x<o.b[2]&&y>o.b[1]&&y<o.b[3]&&inPoly(x,y,o.r[0])&&!o.r.slice(1).some(h=>inPoly(x,y,h)));
  const onRoad=(x,y)=>inside(roads,x,y),free=(x,y)=>!onRoad(x,y)&&!inside(blds,x,y)&&!onWater(x,y);

  /* ---------- centre line: the surveyed points, eased, then one point every half metre ---------- */
  const f=GEO.rail[LINE][1],S=.5;let P=[];for(let i=0;i<f.length;i+=2)P.push([f[i],f[i+1]]);
  for(let n=0;n<2;n++){const r=[P[0]];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];r.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]);}r.push(P[P.length-1]);P=r;}
  const C=[];{let c=0,n=0,on=false;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if(!on&&b[0]>X0)continue;on=true;const L=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-6;while(n<=c+L){const t=(n-c)/L;C.push({x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t});n+=S;}c+=L;}}
  C.forEach((q,i)=>{const a=C[Math.max(0,i-2)],b=C[Math.min(C.length-1,i+2)],l=Math.hypot(b.x-a.x,b.y-a.y);q.tx=(b.x-a.x)/l;q.ty=(b.y-a.y)/l;q.nx=q.ty;q.ny=-q.tx;q.road=onRoad(q.x,q.y);}); // n points to the town side
  const near=(x,y)=>{let b=0,d=1e9;C.forEach((q,i)=>{const e=(q.x-x)**2+(q.y-y)**2;if(e<d){d=e;b=i;}});return b;};
  const at=(q,u,h)=>[q.x+q.nx*u,h,q.y+q.ny*u];

  /* ---------- the crossings, each in its own frame: u metres from the track towards town, v metres along it ---------- */
  const X=FOOT.map(([name,x,y,kind,shift,sea,town])=>{const i=Math.max(4,Math.min(C.length-5,near(x,y)+Math.round(shift/S))),q=C[i];return{name,kind,q,i,sea,town,p:(u,v,h)=>[q.x+q.nx*u+q.tx*v,h,q.y+q.ny*u+q.ty*v]};});
  const HW=1.5,atX=i=>X.some(c=>Math.abs(c.i-i)*S<HW+.15);

  /* ---------- track ---------- */
  const g=new Kit(),lay=(m,o)=>{m.castShadow=false;m.receiveShadow=true;m.renderOrder=o;scene.add(m);},off=(n,o={})=>M('#fff',{vertexColors:true,roughness:.95,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-n,polygonOffsetUnits:-n*3,...o});
  const runs=ok=>{const r=[];let a=-1;for(let i=0;i<=C.length;i++){if(i<C.length&&ok(C[i],i)){if(a<0)a=i;}else if(a>=0){if(i-a>1)r.push(C.slice(a,i));a=-1;}}return r;},thin=(R,n)=>R.filter((_,i)=>i%n===0||i===R.length-1);
  const strip=(k,R,u0,h0,u1,h1,c)=>k.skin(R.map(q=>at(q,u0,h0)),R.map(q=>at(q,u1,h1)),c,false);
  // sandy ballast with sloping shoulders; at roads the track is set in the asphalt instead
  for(const r of runs(q=>!q.road)){const R=thin(r,6);strip(g,R,1.75,GY+.17,-1.75,GY+.17,'#a89a86');strip(g,R,2.75,GY+.1,1.75,GY+.17,'#b5a78f');strip(g,R,-1.75,GY+.17,-2.75,GY+.1,'#b5a78f');}
  lay(g.mesh(off(10)),7);
  {const d=new Kit();for(const r of runs(q=>q.road)){const R=thin(r,4);strip(d,R,1.5,GY+.25,-1.5,GY+.25,'#55585b');}if(!d.empty)lay(d.mesh(off(11)),8);}
  // sleepers
  {const L=[],st=small?2:1;for(let n=0;n*st*1.4<C.length-1;n++){const i=n*st*1.4,j=Math.floor(i),t=i-j,q=C[j],b=C[j+1];if(q.road||b.road||atX(i))continue;const h=((n*7919)%97)/97;L.push({x:q.x+(b.x-q.x)*t,y:GY+.17,z:q.y+(b.y-q.y)*t,a:Math.atan2(q.nx,q.ny),c:['#6f6257','#64584e','#786b5f','#5c5148'][Math.floor(h*4)]});}
    const m=inst(new THREE.BoxGeometry(.24,.1,2.5),M('#fff',{roughness:.95,polygonOffset:true,polygonOffsetFactor:-12,polygonOffsetUnits:-36}),L,false);m.renderOrder=9;scene.add(m);}
  // rails: the narrow gauge pair is centred, and a third rail on the harbour side makes the standard gauge
  {const k=new Kit();for(const r of runs(()=>true)){const R=thin(r,3);for(const u of[-.9,-.57,.57]){strip(k,R,u+.05,TOP,u-.05,TOP,'#a39487');strip(k,R,u+.05,TOP-.1,u+.05,TOP,'#7a4e37');strip(k,R,u-.05,TOP,u-.05,TOP-.1,'#7a4e37');}}
    const m=k.mesh(off(13,{roughness:.45,metalness:.35}));lay(m,10);}

  /* ---------- fences: posts, two rails and a mesh of thin uprights ---------- */
  const F=new Kit(),steel='#9aa3a5',clear=(x,y)=>{if(!free(x,y)||Math.hypot(C[near(x,y)].x-x,C[near(x,y)].y-y)<2.6)return false;for(const c of X){const dx=x-c.q.x,dy=y-c.q.y;if(Math.abs(dx*c.q.nx+dy*c.q.ny)<9&&Math.abs(dx*c.q.tx+dy*c.q.ty)<1.95)return false;}return true;};
  for(const L of FENCE)for(let i=1;i<L.length;i++){const a=L[i-1],b=L[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/2.6)),w=j=>[a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n];
    for(let j=0;j<n;j++){const p=w(j),q=w(j+1),m=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(![p,m,q].every(e=>clear(...e)))continue;for(const e of[p,q])F.box(e[0],GY,e[1],.07,1.5,.07,steel);
      for(const h of[1.47,.8,.14])F.beam([p[0],GY+h,p[1]],[q[0],GY+h,q[1]],.045,steel);if(!small)for(let t=1;t<8;t++){const x=p[0]+(q[0]-p[0])*t/8,z=p[1]+(q[1]-p[1])*t/8;F.beam([x,GY+.14,z],[x,GY+1.47,z],.018,steel);}}}

  /* ---------- crossings ---------- */
  const U0=2.55,U1=6.15,BA=3.65,BB=5.15; // the maze runs from U0 to U1 from the track, with a barrier part-way across at BA and BB
  const pathK=new Kit(),pad=new Kit(),yel='#e9bd2c',asph='#6d6c69';
  const ribbon=(k,pts,w,h,c)=>{const a=[],b=[];pts.forEach((q,i)=>{const r=pts[Math.max(0,i-1)],t=pts[Math.min(pts.length-1,i+1)],d=Math.hypot(t[0]-r[0],t[1]-r[1])||1,nx=-(t[1]-r[1])/d*w/2,ny=(t[0]-r[0])/d*w/2;a.push([q[0]+nx,h,q[1]+ny]);b.push([q[0]-nx,h,q[1]-ny]);});k.skin(b,a,c,false);};
  // railing with a kerb rail, like the ones at the real crossings
  const railing=(a,b,c=yel)=>{const l=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.round(l/1.3));for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,z=a[2]+(b[2]-a[2])*i/n;F.cyl(x,GY,z,.032,1.12,c,.032,7);}for(const h of[1.1,.62,.2])F.beam([a[0],GY+h,a[2]],[b[0],GY+h,b[2]],.055,c);};
  for(const c of X){const q=c.q,road=(u,v)=>{const w=c.p(u,v,0);return onRoad(w[0],w[2]);};
    // rubber panels flush with the rails, with a gap beside each rail for the wheels
    for(const[a,b]of[[-2,-.96],[-.84,-.63],[-.51,.51],[.63,2]])pad.skin([c.p(a,-HW,TOP-.01),c.p(a,HW,TOP-.01)],[c.p(b,-HW,TOP-.01),c.p(b,HW,TOP-.01)],'#3c3e40');
    for(const v of[-HW+.08,HW-.08])for(const[a,b]of[[-2,-.96],[-.51,.51],[.63,2]])pad.skin([c.p(a,v-.06,TOP),c.p(a,v+.06,TOP)],[c.p(b,v-.06,TOP),c.p(b,v+.06,TOP)],'#f0efe8');
    c.way={};for(const s of[-1,1]){const side=s>0?c.town:c.sea,p=(u,v,h)=>c.p(s*u,v,h),far=U1+.5;
      // ramp from the panels, the floor of the maze, then the footpath
      pathK.skin([p(2,-HW,TOP-.02),p(2,HW,TOP-.02)],[p(U0,-HW,GY+.21),p(U0,HW,GY+.21)],asph);pathK.skin([p(U0,-HW,GY+.21),p(U0,HW,GY+.21)],[p(far,-HW,GY+.21),p(far,HW,GY+.21)],asph);
      pathK.skin([p(U0-.02,-HW,GY+.225),p(U0-.02,HW,GY+.225)],[p(U0+.55,-HW,GY+.225),p(U0+.55,HW,GY+.225)],yel); // raised yellow strip where people wait
      const out=side.filter(e=>Math.abs((e[0]-q.x)*q.nx+(e[1]-q.y)*q.ny)>far+.6),e0=p(far,0,0),L=[[e0[0],e0[2]]];
      for(const e of out){const a=L[L.length-1],d=Math.hypot(e[0]-a[0],e[1]-a[1]),n=Math.ceil(d/.5);let stop=false;for(let i=1;i<=n;i++){const x=a[0]+(e[0]-a[0])*i/n,y=a[1]+(e[1]-a[1])*i/n;if(!free(x,y)){stop=true;break;}if(i===n||i%3===0)L.push([x,y]);}if(stop)break;}
      {const n=L.length,b=L[n-1],a=n>1?L[n-2]:[q.x,q.y],d=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/d,uy=(b[1]-a[1])/d,M2=[];let hit=false;for(let u=.5;u<=12;u+=.5){const x=b[0]+ux*u,y=b[1]+uy*u;if(!free(x,y)){hit=onRoad(x,y);break;}M2.push([x,y]);}if(hit)L.push(...M2);} // carry on to the kerb where a road is close
      if(L.length>1)ribbon(pathK,L,2.2,GY+.205,asph);
      // where people walk, from the far end of the path to the waiting line
      const w=L.slice(1).reverse();if(c.kind==='maze'){w.push(...[[6.6,-.85],[BA+.75,-.85],[BA+.75,.85],[U0+.75,.85],[U0+.3,.25]].map(([u,v])=>{const e=p(u,v,0);return[e[0],e[2]];}));}else w.push(...[[far,0],[U0+.3,0]].map(([u,v])=>{const e=p(u,v,0);return[e[0],e[2]];}));c.way[s]=w;
      if(c.kind==='maze'){for(const v of[-HW,HW])if(!road(s*U1,v))railing(p(U0,v,0),p(U1,v,0));else railing(p(U0,v,0),p(BB,v,0));railing(p(BA,-HW,0),p(BA,.2,0));railing(p(BB,-.2,0),p(BB,HW,0));}
      if(c.kind==='gate'){for(const v of[-HW,HW])railing(p(U0,v,0),p(U0+2.4,v,0),steel);railing(p(U0+1.2,-HW,0),p(U0+1.2+HW,-HW+.12,0),'#d9dcdb');} // the gate stands open against one side
      // sign post beside the path, facing people as they arrive
      const v=s*(HW+.35),b=p(U0+.35,v,0);if(free(b[0],b[2])){F.cyl(b[0],GY,b[2],.045,2.75,'#8f989a',.045,8);const face=Math.atan2(s*q.nx,s*q.ny);
        const put=(m,h)=>{m.position.set(b[0]+s*q.nx*.07,GY+h,b[2]+s*q.ny*.07);m.rotation.y=face;scene.add(m);};put(sign('LOOK FOR TRAINS',1.15,.3,'#15181a',{bg:'#f4c62a'}),1.95);F.add(new THREE.BoxGeometry(1.15,.3,.02).rotateY(face).translate(b[0]+s*q.nx*.05,GY+1.95,b[2]+s*q.ny*.05),'#8f989a');
        const cb=new Kit();for(const e of[-1,1])cb.add(new THREE.BoxGeometry(1.05,.15,.03).rotateZ(e*.62),'#f3f3ee').add(new THREE.BoxGeometry(1.09,.19,.02).rotateZ(e*.62).translate(0,0,-.012),'#c5272d').add(new THREE.BoxGeometry(1.09,.19,.01).rotateZ(e*.62).translate(0,0,-.03),'#8f989a');const cm=cb.mesh();put(cm,2.5);}
    }
    const lp=c.p(U0+1.8,-HW-.55,0);if(free(lp[0],lp[2])){F.cyl(lp[0],GY,lp[2],.06,4.4,'#6b7478',.045,8);const h=c.p(U0+1.1,-HW-.2,0);F.beam([lp[0],GY+4.35,lp[2]],[h[0],GY+4.42,h[2]],.1,'#6b7478');lampAt(h[0],GY+4.3,h[2],8);}
  }
  lay(pathK.mesh(off(9)),7);lay(pad.mesh(off(14)),11);scene.add(F.mesh(M('#fff',{vertexColors:true,roughness:.6,metalness:.2})));

  /* ---------- people. One group at a time uses each crossing: through the maze, stop at the yellow line, look both ways, then walk over. They never step out while a train is within 170 m. ---------- */
  const CAP=X.length*3,cr=crowd(CAP),rnd=(a,b)=>a+Math.random()*(b-a),busy=[.45,.5,.8,.9,1,1.6,.7,.6,.6,.4],GAP=.95;let shown=true;
  X.forEach((c,i)=>{for(const s of[-1,1]){const L=[...c.way[s],...c.way[-s].slice().reverse()].map(e=>[e[0],e[1]]),cum=[0];for(let j=1;j<L.length;j++)cum.push(cum[j-1]+Math.hypot(L[j][0]-L[j-1][0],L[j][1]-L[j-1][1]));c['r'+s]={L,cum,len:cum[cum.length-1],stop:cum[c.way[s].length-1],over:cum[c.way[s].length]};}
    c.busy=busy[i];c.k=i*3;c.grp=null;c.t=rnd(0,14);});
  const walk=(r,s)=>{const L=r.L,c=r.cum;s=Math.max(0,Math.min(r.len-.001,s));let j=1;while(c[j]<s)j++;const a=L[j-1],b=L[j],t=(s-c[j-1])/((c[j]-c[j-1])||1);return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[1]-a[1],b[0]-a[0])];};
  /* trains: [x, y] of every rail vehicle being drawn */
  const clearOf=(c,trains)=>!trains.some(t=>Math.hypot(t[0]-c.q.x,t[1]-c.q.y)<170);
  function people(dt,cam,trains){const vis=Math.hypot(cam.position.x+440,cam.position.y,cam.position.z-1050)<1500;if(vis!==shown)shown=cr.m.visible=vis;if(!vis)return;let look=false;
    const demand=Math.max(.03,Math.min(1,(PEOPLE.S.total||0)/900));
    for(const c of X){let G=c.grp;
      if(!G){c.t-=dt;if(c.t<=0){const n=Math.random()<.45?1:Math.random()<.75?2:3,mem=[];for(let i=0;i<n;i++){const p=PEOPLE.look(PEOPLE.S.night>PEOPLE.S.day);p.ph=Math.random()*6;p.a=null;mem.push(p);cr.look(c.k+i,p);}look=true;const r=c['r'+(Math.random()<.5?-1:1)];G=c.grp={r,s:0,n,mem,v:rnd(1.15,1.45),hold:0,ok:false};}}
      for(let i=0;i<3;i++){if(!G||i>=G.n){cr.pose(c.k+i,0,-50,0,0,.001,0,0);continue;}}
      if(!G)continue;
      let v=G.v;if(G.mem.some(p=>p.q&&p.q.on&&p.q.lag>.7)&&(G.jam=(G.jam||0)+dt)<12)v=0; // somebody is in their way
      if(!G.ok&&G.s>=G.r.stop){v=0;G.hold+=dt;if(G.hold>1.8&&clearOf(c,trains))G.ok=true;}
      else G.s=G.ok?G.s+v*dt:Math.min(G.r.stop,G.s+v*dt);
      if(G.ok&&G.s-(G.n-1)*GAP<G.r.over&&trains.some(t=>Math.hypot(t[0]-c.q.x,t[1]-c.q.y)<40))G.s=G.r.over+(G.n-1)*GAP; // the clock was moved and a train is suddenly here
      for(let i=0;i<G.n;i++){const p=G.mem[i],s=G.s-i*GAP,w=walk(G.r,s),on=s>0&&s<G.r.len,edge=Math.min(1,Math.max(0,s)/.8,Math.max(0,G.r.len-s)/.8);
        const turn=v===0&&!i?Math.sin(Math.min(1,G.hold/1.8)*Math.PI*2)*.95:0,want=w[2]+turn;if(p.a===null)p.a=want;const d=Math.atan2(Math.sin(want-p.a),Math.cos(want-p.a));p.a+=d*Math.min(1,dt*7);p.ph=(p.ph+(on?v:0)*dt*4.1/p.k)%6.28318;
        const u=Math.abs((w[0]-c.q.x)*c.q.nx+(w[1]-c.q.y)*c.q.ny),h=u<2?TOP:u<U0?TOP-(u-2)/(U0-2)*.09:GY+.21;const q=on?p.q=SPACE.want(p,w[0],w[1],p.a,p.k,0,.35):p.q=null,ok=q&&q.on;cr.pose(c.k+i,ok?q.x:w[0],ok?h:-50,ok?q.y:w[1],ok?q.a:p.a,ok?p.k*Math.max(.02,edge)*q.s:.001,ok?q.ph:0,ok?Math.min(.85,q.mv*.36):0);}
      if(G.s-(G.n-1)*GAP>=G.r.len){c.grp=null;c.t=rnd(4,20)/(c.busy*demand);}}
    cr.m.count=CAP;cr.dirty(look);}
  return{people,meshes:[cr.m],crossings:X,line:C};
}
