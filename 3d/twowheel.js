/* Cyclists, motorcyclists and the painted cycling lanes. Positions come from cyclists.js and the road traffic in the page; this file only draws them.
   +x is forward, y is up, metres. White parts take the colour given to each rider. Drawn 12% over, like the cars around them. No brands are shown. */
import {lift} from './terrain.js?v=5';
export function makeTwoWheel({THREE,K,scene,GY,pool,rollOf,steerOf}){
  const {Kit,tex,M}=K,E=1.12,BK='#17191c',DK='#2a2e33',CH='#c3c8cc',GL='#26323d',TY='#141618',W='#ffffff',HM='#f1f2ef',LT='#f6f3e2',RD='#b3211c';
  const torus=(k,x,y,r,t,c,z=0)=>k.add(new THREE.TorusGeometry(r,t,6,20).translate(x,y,z),c),ball=(k,x,y,z,r,c,sx=1,sy=1,sz=1)=>k.add(new THREE.SphereGeometry(r,10,7).scale(sx,sy,sz).translate(x,y,z),c);
  const done=k=>k.geo(E),hub=(k,x,y,z,r,w,c,n=14)=>k.add(new THREE.CylinderGeometry(r,r,w,n).rotateX(Math.PI/2).translate(x,y,z),c);
  /* ---------- heads: riders look where they are about to go, right before and through a right turn, left for a left one ----------
     The head is built inside Kit.steer() on the second angle, so it turns at the neck (x) in the same mesh. look() reads the path the rider is really on, a second or so ahead: right is positive. */
  const head=(k,x,fn)=>k.steer(x-.02,0,0,1,fn);
  const look=v=>{const o=v.lk||(v.lk={a:0,t:simT-9}),dt=simT-o.t;o.t=simT;if(dt<=0||!v.C||v.C.length<2)return o.a;
    const i=v.ai,to=m=>{const p=LV.at(v,v.s+m),d=Math.atan2(p[1]-v.py,p[0]-v.px)-v.ang;return Math.atan2(Math.sin(d),Math.cos(d));},near=to(5),far=to(Math.max(6,Math.min(18,3.5+v.v*1.3)));v.ai=i; // LV.at() leaves its place in v.ai, which belongs to the driving code
    const b=near*far<0&&Math.abs(near)>.06?near*1.5:far,want=Math.sign(b)*Math.min(1.05,Math.max(0,Math.abs(b)-.04)*1.7); // in an S-bend the turn being made comes before the next one. Small kinks in the road are ignored; 60 degrees at most
    return o.a+=(want-o.a)*(1-Math.exp(-dt/.24));};
  /* ---------- leaning: bike and rider tip into a bend together, as far as their speed and the curve call for: tan(lean) = speed squared / (radius x g). Right is positive ----------
     lean() reads the curve of the real path a quarter of a second ahead, so the bike tips as the bend begins and is upright again as the road straightens. Standing still, there is none.
     The roads are short straight pieces, so the stretch read (w each way) grows with speed: any shorter and a bike rocks over and back at every joint. */
  const MAXL={cyclist:.44,moto:.56,ricky:.66};
  const lean=v=>{const o=v.tip||(v.tip={a:0,t:simT}),dt=simT-o.t;o.t=simT;if(dt<=0||!v.C||v.C.length<3)return o.a;
    const i=v.ai,w=1.3+v.v*.25+v.v*v.v*.045,c=v.s+v.v*.25,p=LV.at(v,c-w),q=LV.at(v,c),r=LV.at(v,c+w),d=Math.atan2(r[1]-q[1],r[0]-q[0])-Math.atan2(q[1]-p[1],q[0]-p[0]);v.ai=i;
    const m=MAXL[v.ricky?'ricky':v.cyclist?'cyclist':'moto'],to=Math.max(-m,Math.min(m,Math.atan(v.v*v.v*Math.atan2(Math.sin(d),Math.cos(d))/w/9.8)));
    return o.a+=(to-o.a)*(1-Math.exp(-dt/.2));};
  /* ---------- bicycle and rider, without the legs ---------- */
  const HIP=[-.2,.98],BB=[-.06,.29],CR=.17,TH=.45;
  function bike(o){const k=new Kit(),F=o.frame,t=.036,sh=o.sh,hd=o.hand;
    for(const x of[-.5,.52])k.roll(x,.34,()=>{torus(k,x,.34,.32,.02,TY);torus(k,x,.34,.295,.012,CH);hub(k,x,.34,0,.03,.1,CH,8);for(let i=0;i<4;i++){const a=i*Math.PI/4,c=Math.cos(a)*.3,s=Math.sin(a)*.3;k.beam([x-c,.34-s,0],[x+c,.34+s,0],.007,CH);}k.box(x+.265,.33,0,.05,.02,.012,RD);});/* a reflector on the spokes */
    const st=[-.2,.86],hb=[.36,.62],ht=[.32,.86];k.beam([...BB,0],[...st,0],t,F).beam([...BB,0],[...hb,0],t+.012,F).beam([-.18,.76,0],[.34,.8,0],t,F).beam([...hb,0],[...ht,0],t+.008,F);
    for(const s of[-1,1])k.beam([...BB,s*.03],[-.5,.34,s*.05],.02,F).beam([-.18,.76,s*.02],[-.5,.34,s*.05],.018,F).beam([hb[0],hb[1],s*.03],[.52,.34,s*.05],.024,F);
    hub(k,BB[0],BB[1],.05,.095,.012,DK,14);k.beam([st[0],st[1],0],[-.22,.92,0],.028,DK).box(-.23,.91,0,.27,.05,.13,BK).beam([ht[0],ht[1],0],[hd[0]-.06,hd[1]-.02,0],.03,DK).beam([hd[0]-.05,hd[1],-.21],[hd[0]-.05,hd[1],.21],.028,DK);
    if(o.drop)for(const s of[-1,1])k.beam([hd[0]-.05,hd[1],s*.21],[hd[0]+.07,hd[1]-.03,s*.21],.03,BK).beam([hd[0]+.07,hd[1]-.03,s*.21],[hd[0]+.02,hd[1]-.14,s*.21],.03,BK);
    k.box(.42,.84,0,.05,.05,.05,LT).box(-.26,.78,0,.04,.06,.05,RD);
    if(o.rack){k.box(-.5,.72,0,.42,.025,.14,DK);for(const s of[-1,1])k.box(-.52,.42,s*.13,.32,.32,.12,o.rack);k.box(.56,.78,0,.26,.22,.32,'#8a6a45');for(const s of[-1,1])k.box(-.5,.67,0,.55,.02,.06,BK);}
    // rider: hips, back, shoulders, arms, neck, head and helmet
    k.beam([HIP[0]-.03,HIP[1]-.01,0],[sh[0]-.03,sh[1],0],.2,W,.34);k.box(HIP[0],HIP[1]-.07,0,.24,.17,.31,BK);ball(k,sh[0],sh[1]-.01,0,.15,W,.8,.75,1.35);
    const el=[(sh[0]+hd[0])/2-.02,(sh[1]+hd[1])/2-.09];for(const s of[-1,1])k.beam([sh[0],sh[1],s*.2],[el[0],el[1],s*.25],.085,W).beam([el[0],el[1],s*.25],[hd[0],hd[1]+.02,s*.21],.062,o.skin);
    const h=[sh[0]+o.lean,sh[1]+.24];k.beam([sh[0]+.01,sh[1]+.05,0],[h[0]-.01,h[1]-.06,0],.09,o.skin);head(k,h[0],()=>{ball(k,h[0],h[1],0,.1,o.skin,1,1.15,.92);ball(k,h[0]-.02,h[1]+.055,0,.13,o.helm,1.12,.72,.92);k.box(h[0]+.085,h[1]-.005,0,.03,.035,.15,BK);});
    if(o.pack)k.beam([HIP[0]-.14,HIP[1]+.1,0],[sh[0]-.19,sh[1]-.02,0],.17,o.pack,.29);
    return done(k);}
  const G={race:bike({frame:'#1b1d20',sh:[.17,1.36],hand:[.45,.98],lean:.13,skin:'#d9a27c',helm:HM,drop:1}),town:bike({frame:'#2f6f78',sh:[-.06,1.5],hand:[.33,1.06],lean:.04,skin:'#e3b591',helm:'#2b3138',rack:'#3a4b3f'}),pack:bike({frame:'#8c2f2a',sh:[.03,1.45],hand:[.39,1.02],lean:.08,skin:'#a87048',helm:'#dfe6ea',pack:'#2c3540'})};
  // legs: thigh and shin are single pieces laid from joint to joint as the pedals turn
  const limb=(w0,w1,c=W)=>new Kit().add(new THREE.CylinderGeometry(w1,w0,1,7).rotateZ(-Math.PI/2).translate(.5,0,0),c).geo();
  const crank=new Kit().box(0,-.012,0,.17,.024,.02,CH).geo().translate(.085,0,0),shoe=new Kit().box(.03,-.03,0,.25,.075,.09,BK).geo();
  const P={};for(const k in G)P[k]=pool(G[k],K.paint,50);const pTh=pool(limb(.078,.058),K.paint,150),pSn=pool(limb(.054,.04),K.paint,150),pCk=pool(crank,K.vc,150),pSh=pool(shoe,K.vc,150);
  /* ---------- motorcycles: a sports bike, a cruiser and a scooter ---------- */
  const wheel=(k,x,r,w)=>k.roll(x,r,()=>{hub(k,x,r,0,r,w,TY,18);for(const s of[-1,1]){hub(k,x,r,s*(w/2+.004),r*.7,.008,'#8d9499',16);k.holes(x,r,s*(w/2+.0095),s,r*.47,r*.16,5,'#1b1e21',.2).box(x+r*.76,r-.01,s*(w/2+.004),r*.1,.02,.008,'#59616a');hub(k,x,r,s*(w/2+.02),r*.24,.02,CH,12);}});
  const ends=(k,f,r,y,yr)=>{k.box(f,y,0,.07,.15,.2,LT).box(r,yr,0,.05,.08,.2,RD).box(r-.05,yr-.22,0,.02,.16,.2,'#e6ecf2');};
  const rider=(o)=>{const k=new Kit(),{hip,sh,hd,kn,ft}=o;k.beam([hip[0],hip[1],0],[sh[0]-.02,sh[1],0],.25,W,.4);ball(k,sh[0],sh[1],0,.17,W,.85,.8,1.4);k.box(hip[0],hip[1]-.12,0,.3,.2,.36,'#22262b');
    for(const s of[-1,1]){const e=[(sh[0]+hd[0])/2-.03,(sh[1]+hd[1])/2-.07];k.beam([sh[0],sh[1],s*.24],[e[0],e[1],s*.33],.115,W).beam([e[0],e[1],s*.33],[hd[0],hd[1]+.02,s*.32],.095,W).box(hd[0],hd[1]-.03,s*.32,.11,.09,.11,BK);
      k.beam([hip[0]+.05,hip[1]-.05,s*.13],[kn[0],kn[1],s*.24],.16,'#22262b').beam([kn[0],kn[1],s*.24],[ft[0],ft[1]+.06,s*.23],.125,'#22262b').box(ft[0]+.05,ft[1]-.03,s*.23,.28,.11,.11,BK);}
    const h=[sh[0]+o.lean,sh[1]+.27];head(k,h[0],()=>{ball(k,h[0],h[1],0,.155,o.helm,1.1,1.1,.95);k.box(h[0]+.12,h[1]-.05,0,.07,.1,.2,'#10151a');});return done(k);};
  const B={},J={};
  {const k=new Kit();wheel(k,-.68,.31,.18);wheel(k,.7,.3,.13);k.box(-.02,.3,0,.62,.36,.3,DK).beam([-.68,.31,.12],[-.1,.45,.12],.06,CH).beam([-.68,.31,-.12],[-.1,.45,-.12],.06,CH);for(const s of[-1,1])k.beam([.7,.3,s*.1],[.45,.92,s*.1],.05,CH).box(.18,.42,s*.17,.66,.4,.05,W).beam([.44,.95,s*.12],[.4,.96,s*.34],.035,BK).beam([.5,1.02,s*.12],[.46,1.13,s*.3],.02,BK).box(.45,1.1,s*.32,.03,.07,.13,BK);
    k.beam([.02,.84,0],[.36,.92,0],.2,W,.3).beam([.4,.82,0],[.72,.74,0],.24,W,.32).beam([.44,.98,0],[.62,.88,0],.03,GL,.26).beam([-.05,.82,0],[-.5,.88,0],.09,BK,.24).beam([-.42,.84,0],[-.85,.98,0],.1,W,.17).beam([-.15,.35,-.17],[-.75,.5,-.17],.11,CH).box(.7,.6,0,.3,.03,.14,W);ends(k,.82,-.88,.68,.9);B.mSport=done(k);J.mSport=rider({hip:[-.32,.98],sh:[.05,1.36],hd:[.4,.97],kn:[.08,.78],ft:[-.2,.36],lean:.15,helm:W});}
  {const k=new Kit();wheel(k,-.72,.32,.2);wheel(k,.86,.33,.13);k.box(.02,.24,0,.6,.42,.28,CH).box(.02,.34,0,.5,.22,.36,'#8d9499');for(const s of[-1,1])k.beam([.86,.33,s*.1],[.5,1,s*.1],.055,CH).beam([.46,1.04,s*.06],[.3,1.14,s*.38],.032,CH).box(.42,1.2,s*.36,.03,.08,.13,CH).beam([.1,.3,s*.19],[-.95,.33,s*.19],.085,CH);
    k.beam([.0,.76,0],[.42,.88,0],.2,W,.28).beam([-.02,.72,0],[-.48,.74,0],.12,BK,.3).beam([-.45,.7,0],[-1.02,.62,0],.09,W,.22).beam([.62,.7,0],[1.06,.66,0],.05,W,.17);for(const s of[-1,1])k.box(-.62,.38,s*.2,.42,.28,.13,'#3b2a20');ends(k,.64,-1.02,.86,.6);B.mCruise=done(k);J.mCruise=rider({hip:[-.28,.86],sh:[-.2,1.42],hd:[.3,1.13],kn:[.2,.72],ft:[.42,.34],lean:.03,helm:'#1b1e22'});}
  {const k=new Kit();wheel(k,-.55,.24,.13);wheel(k,.62,.24,.12);k.beam([.6,.3,0],[.42,1.02,0],.09,W,.34).beam([.46,.34,0],[-.02,.3,0],.07,DK,.36).beam([-.05,.36,0],[-.3,.62,0],.2,W,.34).beam([-.2,.62,0],[-.82,.64,0],.3,W,.32).beam([-.12,.8,0],[-.76,.82,0],.1,BK,.28).box(.62,.44,0,.36,.05,.17,W).box(.4,1,0,.14,.12,.26,W);
    for(const s of[-1,1])k.beam([.4,1.06,s*.08],[.34,1.08,s*.32],.03,BK).beam([.42,1.1,s*.14],[.38,1.24,s*.27],.018,CH).box(.37,1.21,s*.29,.03,.08,.12,BK);k.box(-.84,.84,0,.32,.28,.36,'#2b3036');ends(k,.52,-.86,.8,.62);B.mScoot=done(k);J.mScoot=rider({hip:[-.35,.92],sh:[-.28,1.46],hd:[.3,1.09],kn:[.12,.84],ft:[.2,.4],lean:.03,helm:'#dfe3e5'});}
  /* ---------- Ricky's bike: a lime green 500 sports bike with black wheels, seat and side panels and a big can on the right, and Ricky in a white full-face helmet and black and lime race leathers. From photographs of the real bike (30 Dec 2026). No badges, no number on the plate. There is only one, so it can have more detail than the rest of the traffic. ---------- */
  {const k=new Kit(),B1='#121417',ST='#8b9196';
    // a smooth body laid along x: rows of [x, bottom, top, half width]
    const pod=(R,c,n=16,q=.72)=>{const p=[],ix=[],pw=v=>Math.sign(v)*Math.abs(v)**q;for(const[x,a,b,w]of R)for(let i=0;i<n;i++){const t=i/n*Math.PI*2;p.push(x,(a+b)/2+pw(Math.sin(t))*(b-a)/2,pw(Math.cos(t))*w);}
      for(let r=0;r<R.length-1;r++)for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n;ix.push(a,b,a+n,b,b+n,a+n);}for(const[r,f]of[[0,1],[R.length-1,0]])for(let i=1;i<n-1;i++){const a=r*n;f?ix.push(a,a+i+1,a+i):ix.push(a,a+i,a+i+1);}
      if(R[0][0]<R[R.length-1][0])for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();k.add(g,c);};
    // a flat panel cut to an outline [x, y], on both sides of the bike; it leans in towards the bottom and tapers towards the front (toe)
    const panel=(P,z,c,t=.03,lean=.12,toe=.17,px=.2)=>{for(const s of[-1,1]){const S=new THREE.Shape();P.forEach((q,i)=>i?S.lineTo(...q):S.moveTo(...q));const g=new THREE.ExtrudeGeometry(S,{depth:t,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1,steps:1}).translate(0,-.6,-t/2);g.rotateX(s*lean);g.translate(-px,0,0).rotateY(s*toe);k.add(g.translate(px,.6,s*z),c);}};
    const tube=(a,b,r0,r1,c,n=12,z=1)=>{const A=new THREE.Vector3(...a),V=new THREE.Vector3(...b),d=V.clone().sub(A),l=d.length(),g=new THREE.CylinderGeometry(r1,r0,l,n).scale(1,1,z);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));A.add(V).multiplyScalar(.5);k.add(g.translate(A.x,A.y,A.z),c);};
    const wh=(x,r,w,discs)=>k.roll(x,r,()=>{const t=w/2;k.add(new THREE.TorusGeometry(r-t*.62,t*.62,10,30).scale(1,1,1.6).translate(x,r,0),TY);k.add(new THREE.TorusGeometry(r*.7,.016,6,28).scale(1,1,3).translate(x,r,0),B1);hub(k,x,r,0,.045,w*.9,ST,12);
      for(let i=0;i<5;i++)k.blur(i?5:1,.08,()=>{const a=i/5*Math.PI*2;for(const o of[-.12,.12])k.beam([x+Math.cos(a)*.04,r+Math.sin(a)*.04,0],[x+Math.cos(a+o)*r*.7,r+Math.sin(a+o)*r*.7,0],.022,'#24272b',.045);});
      for(const s of discs){k.add(new THREE.TorusGeometry(r*.4,.022,4,26).scale(1,1,.22).translate(x,r,s*(t*.72+.012)),'#a9afb3');for(let i=0;i<5;i++)k.blur(i?5:1,.5,()=>{const a=i/5*Math.PI*2+.3;k.beam([x+Math.cos(a)*.05,r+Math.sin(a)*.05,s*t*.72],[x+Math.cos(a)*r*.38,r+Math.sin(a)*r*.38,s*t*.72],.012,DK);});}});
    wh(-.68,.31,.15,[1]);
    k.steer(.62,0,1,0,()=>{wh(.7,.3,.11,[-1,1]);for(const s of[-1,1]){tube([.7,.3,s*.095],[.62,.56,s*.095],.027,.027,B1);tube([.62,.56,s*.095],[.47,.97,s*.095],.021,.021,ST);k.box(.63,.33,s*.088,.05,.1,.04,'#1d2024');}
      k.add(new THREE.TorusGeometry(.325,.05,6,16,2).rotateZ(.75).scale(1,1,1.5).translate(.7,.3,0),W);});
    // engine, frame, swingarm, chain and radiator
    pod([[-.27,.3,.62,.13],[-.1,.24,.68,.15],[.12,.22,.62,.15],[.26,.28,.56,.12]],'#1c1f23');for(const s of[-1,1]){hub(k,.06,.38,s*.165,.095,.05,'#202327',18);hub(k,.06,.38,s*.192,.07,.01,'#30343a',18);hub(k,-.12,.42,s*.16,.05,.04,'#2b2f34',14);k.beam([-.68,.31,s*.11],[-.22,.46,s*.1],.05,B1,.035).beam([-.22,.42,s*.13],[.4,.8,s*.12],.045,B1,.03);
      k.beam([-.24,.4,s*.17],[-.4,.58,s*.15],.03,ST,.015).box(-.21,.34,s*.2,.07,.02,.1,ST);}
    k.box(.36,.42,0,.05,.26,.28,'#2a2d31').beam([-.68,.36,-.1],[-.2,.5,-.1],.014,'#77736a').beam([-.68,.26,-.1],[-.2,.38,-.1],.014,'#77736a').beam([-.5,.42,0],[-.3,.74,0],.05,'#d8dcdf');
    // exhaust, on the right
    tube([.28,.3,.03],[-.1,.2,.1],.024,.024,ST);tube([-.1,.2,.1],[-.36,.3,.17],.028,.05,'#b9bec1');tube([-.36,.3,.17],[-.44,.34,.185],.05,.075,'#c6cacd',14);tube([-.44,.34,.185],[-.76,.52,.215],.075,.07,B1,16);tube([-.76,.52,.215],[-.82,.553,.22],.072,.052,'#c6cacd',14);tube([-.819,.553,.22],[-.835,.562,.221],.03,.03,'#0c0d0e');
    // body: tank, nose, screen, tail and seats
    pod([[.3,.72,.93,.09],[.2,.7,1.0,.145],[.06,.7,1.03,.16],[-.08,.7,.98,.145],[-.2,.7,.84,.09]],W);hub(k,.12,1.02,0,.001,.001,DK,3);k.cyl(.12,1.02,0,.035,.012,'#25282c');
    pod([[.32,.76,.97,.14],[.48,.72,.99,.19],[.62,.7,.95,.18],[.74,.7,.87,.14],[.83,.72,.79,.075]],W);pod([[.36,.62,.76,.13],[.56,.6,.72,.13],[.74,.66,.72,.08]],B1);
    pod([[.3,.95,1.12,.115],[.42,.95,1.11,.13],[.56,.93,1.04,.12],[.68,.88,.94,.075]],'#2a3138');
    for(const s of[-1,1]){k.beam([.838,.757,s*.02],[.775,.79,s*.118],.05,LT,.032).beam([.84,.785,s*.015],[.77,.825,s*.128],.052,B1,.016);}
    pod([[-.42,.76,.87,.12],[-.6,.8,.93,.115],[-.78,.87,.97,.085],[-.94,.94,.985,.045]],W);pod([[-.14,.74,.83,.1],[-.28,.73,.82,.135],[-.42,.74,.85,.13]],BK);pod([[-.46,.86,.93,.09],[-.6,.91,.96,.095],[-.78,.955,.99,.07]],BK);k.box(-.945,.935,0,.02,.045,.09,'#8f1512');
    // side panels: lime lower fairing, black above it, and the lime sweep back to the tail
    panel([[.66,.8],[.34,.8],[.12,.66],[.04,.56],[.12,.4],[.06,.27],[.3,.25],[.42,.42],[.5,.6]],.185,W);panel([[.52,.9],[.3,.88],[.04,.8],[-.2,.67],[.0,.68],[.14,.7],[.36,.8]],.185,B1);panel([[.14,.69],[-.02,.62],[-.3,.66],[-.5,.79],[-.86,.94],[-.62,.92],[-.4,.83],[-.2,.72]],.135,W,.03,.05,-.13,-.3);
    panel([[.3,.55],[.2,.42],[.32,.4],[.38,.52]],.204,B1,.012);
    // clip-ons, levers, mirrors
    for(const s of[-1,1]){k.beam([.44,.97,s*.09],[.38,.955,s*.35],.03,BK).beam([.45,.96,s*.17],[.44,.94,s*.33],.012,ST).beam([.52,1.02,s*.12],[.47,1.13,s*.27],.016,BK);k.add(new THREE.SphereGeometry(.07,12,8).scale(.35,.55,1).translate(.47,1.14,s*.31),B1);k.box(.445,1.115,s*.31,.004,.05,.1,'#aebbc4');}
    // plate arm with a blank plate, indicators and round reflectors
    k.beam([-.72,.84,0],[-1.0,.72,0],.05,B1,.07).beam([-.99,.74,0],[-1.05,.56,0],.02,B1,.16).beam([-1.012,.72,0],[-1.066,.58,0],.012,'#e6ebf0',.18);for(const s of[-1,1]){k.beam([-.96,.75,0],[-.97,.75,s*.13],.022,B1).box(-.97,.73,s*.15,.05,.045,.05,'#d98a2a');hub(k,-.93,.66,s*.05,.035,.012,RD,14);}
    B.mNinja=done(k);}
  {const k=new Kit(),L='#15171a',L2='#262a2f';const tube=(a,b,r0,r1,c,z=1,n=12)=>{const A=new THREE.Vector3(...a),V=new THREE.Vector3(...b),d=V.clone().sub(A),l=d.length(),g=new THREE.CylinderGeometry(r1,r0,l,n);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));A.add(V).multiplyScalar(.5);k.add(g.scale(1,1,z).translate(A.x,A.y,A.z),c);};
    const mid=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),hip=[-.32,.93,0],wst=[-.23,1.1,0],sh=[.03,1.36,0];
    // back and hump, with a lime panel across the shoulders
    ball(k,...hip,.16,L,1.05,.85,1.15);tube(hip,wst,.15,.135,L,1.25);tube(wst,sh,.135,.15,L,1.3);ball(k,...sh,.15,L,.95,.85,1.42);ball(k,...wst,.136,L,1,1,1.25);tube(mid(wst,sh,.55),mid(wst,sh,.8),.149,.154,W,1.3);ball(k,-.08,1.42,0,.095,L2,1.5,.62,.85);
    for(const s of[-1,1]){const S=[.05,1.35,s*.2],E1=[.17,1.09,s*.35],H1=[.37,.985,s*.29],Hp=[-.28,.9,s*.1],Kn=[.1,.79,s*.235],F=[-.2,.42,s*.19];
      ball(k,...S,.09,W,1,1,1);tube(S,E1,.075,.06,L);tube(mid(S,E1,.3),mid(S,E1,.55),.074,.069,W);ball(k,...E1,.062,L2);tube(E1,H1,.058,.043,L);tube(mid(E1,H1,.35),mid(E1,H1,.55),.055,.052,W);ball(k,H1[0]+.015,H1[1]-.005,H1[2],.05,BK,1.1,.9,1);
      tube(Hp,Kn,.1,.074,L);tube(mid(Hp,Kn,.5),mid(Hp,Kn,.68),.089,.084,W);ball(k,...Kn,.077,L2);k.box(.11,.755,s*.305,.07,.07,.018,'#d9dcd9');tube(Kn,F,.072,.052,L);tube(mid(Kn,F,.45),F,.066,.058,BK);tube(mid(Kn,F,.52),mid(Kn,F,.62),.068,.066,W);k.box(-.13,.355,s*.19,.26,.075,.085,BK).box(-.03,.365,s*.234,.09,.03,.006,'#d9dcd9');}
    // white full-face helmet, dark visor right round the front
    const h=[.15,1.6,0];tube([.06,1.42,0],[.12,1.52,0],.065,.07,L);const g=(r,p0,pl,t0,tl,c,sx,sy,sz)=>k.add(new THREE.SphereGeometry(r,20,12,p0,pl,t0,tl).scale(sx,sy,sz).rotateZ(-.12).translate(...h),c);
    head(k,h[0],()=>{g(.145,0,Math.PI*2,0,Math.PI,HM,1.12,1.06,.92);g(.149,Math.PI-1.15,2.3,1.16,.62,'#0d1116',1.12,1.06,.92);ball(k,h[0]+.075,h[1]-.088,0,.082,HM,1.18,.72,1.12);k.box(h[0]+.166,h[1]-.1,0,.012,.018,.06,BK);for(const s of[-1,1])hub(k,h[0]+.03,h[1]+.01,s*.134,.022,.012,BK,12);});
    J.mNinja=done(k);}
  const PB={},PJ={};for(const k in B){const n=k==='mNinja'?1:50;PB[k]=pool(B[k],K.paint,n);PJ[k]=pool(J[k],K.paint,n);}
  // motorcycle tyres are too narrow for the sun's shadow to reach right up to them, so a soft dark patch on the road closes the gap
  const AX={mSport:[-.68,.7],mCruise:[-.72,.86],mScoot:[-.55,.62],mNinja:[-.68,.7]},TS=tex(64,64,(g,w)=>{g.clearRect(0,0,w,w);const r=g.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);r.addColorStop(0,'rgba(10,13,22,.85)');r.addColorStop(.5,'rgba(10,13,22,.6)');r.addColorStop(1,'rgba(10,13,22,0)');g.fillStyle=r;g.fillRect(0,0,w,w);});
  const pTouch=pool(new THREE.PlaneGeometry(.95,.66).rotateX(-Math.PI/2),M('#ffffff',{map:TS,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-12,polygonOffsetUnits:-48}),102);pTouch.m.castShadow=false;pTouch.m.renderOrder=11;
  const touch=(v,q,y,a,tilt)=>{const c=Math.cos(a),n=Math.sin(a);for(const u of AX[v.m])pTouch.put(q.x+c*u*E,y+.012+Math.sin(tilt)*u*E,q.y+n*u*E,a,null,1,1,1,tilt);};
  const pools=[...Object.values(P),pTh,pSn,pCk,pSh,...Object.values(PB),...Object.values(PJ),pTouch];
  /* ---------- lane paint: edge line and bicycle symbol ---------- */
  const paint=o=>M('#e9e9e2',{roughness:.7,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-36,...o});
  {const pos=[],idx=[],w=.08;for(const l of CYC.lines){if(l.length<2)continue;const b=pos.length/3;l.forEach((p,i)=>{const a=l[Math.max(0,i-1)],c=l[Math.min(l.length-1,i+1)],d=Math.hypot(c[0]-a[0],c[1]-a[1])||1,nx=-(c[1]-a[1])/d*w,ny=(c[0]-a[0])/d*w;pos.push(p[0]+nx,GY+.236,p[1]+ny,p[0]-nx,GY+.236,p[1]-ny);if(i){const q=b+i*2;idx.push(q-2,q,q-1,q-1,q,q+1);}});}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(pos.map((_,i)=>i%3===1?1:0)),3));g.setIndex(idx);const m=new THREE.Mesh(g,paint({side:THREE.DoubleSide}));m.receiveShadow=true;m.renderOrder=9;scene.add(m);}
  if(CYC.marks.length){const T=tex(128,224,g=>{g.clearRect(0,0,128,224);g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=11;g.lineCap=g.lineJoin='round';const C=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.stroke();};g.save();g.translate(0,64);g.scale(1,1.45);C(30,70,22);C(98,70,22);g.beginPath();g.moveTo(30,70);g.lineTo(48,32);g.lineTo(84,32);g.lineTo(62,70);g.lineTo(30,70);g.moveTo(62,70);g.lineTo(44,22);g.moveTo(34,20);g.lineTo(54,20);g.moveTo(98,70);g.lineTo(80,16);g.lineTo(94,14);g.stroke();g.restore();});
   const m=K.inst(new THREE.PlaneGeometry(1,1.75).rotateX(-Math.PI/2).rotateY(-Math.PI/2),paint({map:T,transparent:true,depthWrite:false}),CYC.marks.map(p=>({x:p.x,y:GY+.237,z:p.y,a:-p.a})),false);m.renderOrder=10;scene.add(m);}
  /* ---------- draw ---------- */
  // legs, cranks and shoes are placed in the bike's own frame (B0), so they lean with it: u forward, w up, side to the right, t the angle in the plane of the wheels
  const B0=new THREE.Object3D(),PT=new THREE.Object3D(),MX=new THREE.Matrix4();B0.rotation.order='YXZ';
  const part=(p,u,w,side,t,c,l=1)=>{PT.position.set(u,w,side);PT.rotation.set(0,0,t);PT.scale.set(l,1,1);PT.updateMatrix();p.mat(MX.multiplyMatrices(B0.matrix,PT.matrix),c);};
  const seg=(p,u0,w0,u1,w1,side,c)=>part(p,u0,w0,side,Math.atan2(w1-w0,u1-u0),c,Math.hypot(u1-u0,w1-w0));
  return{pools,rolling:{...P,...PB},
    cyclists(night,dyn,far){for(const v of CYC.V){const g=v.g*(2-v.g);if(g<.02)continue;const x=v.px,z=v.py,y=GY+.24+lift(x,z),a=v.ang,cs=Math.cos(a),sn=Math.sin(a),k=E*g,l=lean(v),sl=Math.sin(l);const rl=rollOf(v,x,z,a,0,g);P[v.m].put(x,y,z,a,v.col,g,g,g,0,0,look(v),{d:rl.d*g,v:rl.v*g},l);
      const d=Math.hypot(x-cam.x,z-cam.y);if(d<Math.max(500,far*.4)){B0.position.set(x,y,z);B0.rotation.set(l,-a,0);B0.scale.setScalar(k);B0.updateMatrix();for(const s of[-1,1]){const t=-(v.ph+(s>0?Math.PI:0)),fx=BB[0]+Math.cos(t)*CR,fy=BB[1]+Math.sin(t)*CR+.04,hx=HIP[0],hy=HIP[1]-.03,dx=fx-hx,dy=fy-hy,D=Math.min(TH*1.998,Math.hypot(dx,dy)),h=Math.sqrt(TH*TH-D*D/4),nx=-dy/D,ny=dx/D,kx=(hx+fx)/2+nx*h,ky=(hy+fy)/2+ny*h; // the knee bends forward
        seg(pTh,hx,hy,kx,ky,s*.09,v.pt);seg(pSn,kx,ky,fx,fy,s*.1,v.m==='race'?v.sk:v.pt);
        part(pCk,BB[0],BB[1],s*.07,t);part(pSh,fx,fy-.02,s*.11,0);}}
      if(night&&d<far){dyn(x+cs*.7-sn*sl,y+1,z+sn*.7+cs*sl,1.5,'white',.7*g);dyn(x-cs*.4-sn*sl*.9,y+.9,z-sn*.4+cs*sl*.9,1,'red',.7*g);}}},
    // tilt: the slope of the road. A leaning bike stands on the edge of its tyre, so it is raised by what that edge would sink
    moto(v,q,y,a,tilt=0){touch(v,q,y,a,tilt);const l=lean(v),h=y+Math.abs(Math.sin(l))*(v.ricky?.03:.08);if(v.ricky){const s=steerOf(v,q.x,q.y,a,1.55);PB.mNinja.put(q.x,h,q.y,a,v.col,1,1,1,tilt,s,0,rollOf(v,q.x,q.y,a),l);PJ.mNinja.put(q.x,h,q.y,a,v.col,1,1,1,tilt,0,look(v),null,l);return;}
      PB[v.m].put(q.x,h,q.y,a,v.col,1,1,1,0,0,0,rollOf(v,q.x,q.y,a),l);PJ[v.m].put(q.x,h,q.y,a,v.jk,1,1,1,0,0,look(v),null,l);}};
}
