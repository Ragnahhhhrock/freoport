/* Cyclists, motorcyclists and the painted cycling lanes. Positions come from cyclists.js and the road traffic in the page; this file only draws them.
   +x is forward, y is up, metres. White parts take the colour given to each rider. Drawn 12% over, like the cars around them. No brands are shown. */
import {lift} from './terrain.js?v=5';
export function makeTwoWheel({THREE,K,scene,GY,pool,rollOf}){
  const {Kit,tex,M}=K,E=1.12,BK='#17191c',DK='#2a2e33',CH='#c3c8cc',GL='#26323d',TY='#141618',W='#ffffff',HM='#f1f2ef',LT='#f6f3e2',RD='#b3211c';
  const torus=(k,x,y,r,t,c,z=0)=>k.add(new THREE.TorusGeometry(r,t,6,20).translate(x,y,z),c),ball=(k,x,y,z,r,c,sx=1,sy=1,sz=1)=>k.add(new THREE.SphereGeometry(r,10,7).scale(sx,sy,sz).translate(x,y,z),c);
  const done=k=>k.geo(E),hub=(k,x,y,z,r,w,c,n=14)=>k.add(new THREE.CylinderGeometry(r,r,w,n).rotateX(Math.PI/2).translate(x,y,z),c);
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
    const h=[sh[0]+o.lean,sh[1]+.24];k.beam([sh[0]+.01,sh[1]+.05,0],[h[0]-.01,h[1]-.06,0],.09,o.skin);ball(k,h[0],h[1],0,.1,o.skin,1,1.15,.92);ball(k,h[0]-.02,h[1]+.055,0,.13,o.helm,1.12,.72,.92);k.box(h[0]+.085,h[1]-.005,0,.03,.035,.15,BK);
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
    const h=[sh[0]+o.lean,sh[1]+.27];ball(k,h[0],h[1],0,.155,o.helm,1.1,1.1,.95);k.box(h[0]+.12,h[1]-.05,0,.07,.1,.2,'#10151a');return done(k);};
  const B={},J={};
  {const k=new Kit();wheel(k,-.68,.31,.18);wheel(k,.7,.3,.13);k.box(-.02,.3,0,.62,.36,.3,DK).beam([-.68,.31,.12],[-.1,.45,.12],.06,CH).beam([-.68,.31,-.12],[-.1,.45,-.12],.06,CH);for(const s of[-1,1])k.beam([.7,.3,s*.1],[.45,.92,s*.1],.05,CH).box(.18,.42,s*.17,.66,.4,.05,W).beam([.44,.95,s*.12],[.4,.96,s*.34],.035,BK).beam([.5,1.02,s*.12],[.46,1.13,s*.3],.02,BK).box(.45,1.1,s*.32,.03,.07,.13,BK);
    k.beam([.02,.84,0],[.36,.92,0],.2,W,.3).beam([.4,.82,0],[.72,.74,0],.24,W,.32).beam([.44,.98,0],[.62,.88,0],.03,GL,.26).beam([-.05,.82,0],[-.5,.88,0],.09,BK,.24).beam([-.42,.84,0],[-.85,.98,0],.1,W,.17).beam([-.15,.35,-.17],[-.75,.5,-.17],.11,CH).box(.7,.6,0,.3,.03,.14,W);ends(k,.82,-.88,.68,.9);B.mSport=done(k);J.mSport=rider({hip:[-.32,.98],sh:[.05,1.36],hd:[.4,.97],kn:[.08,.78],ft:[-.2,.36],lean:.15,helm:W});}
  {const k=new Kit();wheel(k,-.72,.32,.2);wheel(k,.86,.33,.13);k.box(.02,.24,0,.6,.42,.28,CH).box(.02,.34,0,.5,.22,.36,'#8d9499');for(const s of[-1,1])k.beam([.86,.33,s*.1],[.5,1,s*.1],.055,CH).beam([.46,1.04,s*.06],[.3,1.14,s*.38],.032,CH).box(.42,1.2,s*.36,.03,.08,.13,CH).beam([.1,.3,s*.19],[-.95,.33,s*.19],.085,CH);
    k.beam([.0,.76,0],[.42,.88,0],.2,W,.28).beam([-.02,.72,0],[-.48,.74,0],.12,BK,.3).beam([-.45,.7,0],[-1.02,.62,0],.09,W,.22).beam([.62,.7,0],[1.06,.66,0],.05,W,.17);for(const s of[-1,1])k.box(-.62,.38,s*.2,.42,.28,.13,'#3b2a20');ends(k,.64,-1.02,.86,.6);B.mCruise=done(k);J.mCruise=rider({hip:[-.28,.86],sh:[-.2,1.42],hd:[.3,1.13],kn:[.2,.72],ft:[.42,.34],lean:.03,helm:'#1b1e22'});}
  {const k=new Kit();wheel(k,-.55,.24,.13);wheel(k,.62,.24,.12);k.beam([.6,.3,0],[.42,1.02,0],.09,W,.34).beam([.46,.34,0],[-.02,.3,0],.07,DK,.36).beam([-.05,.36,0],[-.3,.62,0],.2,W,.34).beam([-.2,.62,0],[-.82,.64,0],.3,W,.32).beam([-.12,.8,0],[-.76,.82,0],.1,BK,.28).box(.62,.44,0,.36,.05,.17,W).box(.4,1,0,.14,.12,.26,W);
    for(const s of[-1,1])k.beam([.4,1.06,s*.08],[.34,1.08,s*.32],.03,BK).beam([.42,1.1,s*.14],[.38,1.24,s*.27],.018,CH).box(.37,1.21,s*.29,.03,.08,.12,BK);k.box(-.84,.84,0,.32,.28,.36,'#2b3036');ends(k,.52,-.86,.8,.62);B.mScoot=done(k);J.mScoot=rider({hip:[-.35,.92],sh:[-.28,1.46],hd:[.3,1.09],kn:[.12,.84],ft:[.2,.4],lean:.03,helm:'#dfe3e5'});}
  const PB={},PJ={};for(const k in B){PB[k]=pool(B[k],K.paint,50);PJ[k]=pool(J[k],K.paint,50);}
  const pools=[...Object.values(P),pTh,pSn,pCk,pSh,...Object.values(PB),...Object.values(PJ)];
  /* ---------- lane paint: edge line and bicycle symbol ---------- */
  const paint=o=>M('#e9e9e2',{roughness:.7,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-36,...o});
  {const pos=[],idx=[],w=.08;for(const l of CYC.lines){if(l.length<2)continue;const b=pos.length/3;l.forEach((p,i)=>{const a=l[Math.max(0,i-1)],c=l[Math.min(l.length-1,i+1)],d=Math.hypot(c[0]-a[0],c[1]-a[1])||1,nx=-(c[1]-a[1])/d*w,ny=(c[0]-a[0])/d*w;pos.push(p[0]+nx,GY+.236,p[1]+ny,p[0]-nx,GY+.236,p[1]-ny);if(i){const q=b+i*2;idx.push(q-2,q,q-1,q-1,q,q+1);}});}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(pos.map((_,i)=>i%3===1?1:0)),3));g.setIndex(idx);const m=new THREE.Mesh(g,paint({side:THREE.DoubleSide}));m.receiveShadow=true;m.renderOrder=9;scene.add(m);}
  if(CYC.marks.length){const T=tex(128,224,g=>{g.clearRect(0,0,128,224);g.strokeStyle='#fff';g.fillStyle='#fff';g.lineWidth=11;g.lineCap=g.lineJoin='round';const C=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.stroke();};g.save();g.translate(0,64);g.scale(1,1.45);C(30,70,22);C(98,70,22);g.beginPath();g.moveTo(30,70);g.lineTo(48,32);g.lineTo(84,32);g.lineTo(62,70);g.lineTo(30,70);g.moveTo(62,70);g.lineTo(44,22);g.moveTo(34,20);g.lineTo(54,20);g.moveTo(98,70);g.lineTo(80,16);g.lineTo(94,14);g.stroke();g.restore();});
   const m=K.inst(new THREE.PlaneGeometry(1,1.75).rotateX(-Math.PI/2).rotateY(-Math.PI/2),paint({map:T,transparent:true,depthWrite:false}),CYC.marks.map(p=>({x:p.x,y:GY+.237,z:p.y,a:-p.a})),false);m.renderOrder=10;scene.add(m);}
  /* ---------- draw ---------- */
  const seg=(p,x,y,z,a,u0,w0,u1,w1,side,c,k)=>{const cs=Math.cos(a),sn=Math.sin(a),L=Math.hypot(u1-u0,w1-w0);p.put(x+(cs*u0-sn*side)*k,y+w0*k,z+(sn*u0+cs*side)*k,a,c,L*k,k,k,Math.atan2(w1-w0,u1-u0));};
  return{pools,rolling:{...P,...PB},
    cyclists(night,dyn,far){for(const v of CYC.V){const g=v.g*(2-v.g);if(g<.02)continue;const x=v.px,z=v.py,y=GY+.24+lift(x,z),a=v.ang,cs=Math.cos(a),sn=Math.sin(a),k=E*g;const rl=rollOf(v,x,z,a,0,g);P[v.m].put(x,y,z,a,v.col,g,g,g,0,0,0,{d:rl.d*g,v:rl.v*g});
      const d=Math.hypot(x-cam.x,z-cam.y);if(d<Math.max(500,far*.4))for(const s of[-1,1]){const t=-(v.ph+(s>0?Math.PI:0)),fx=BB[0]+Math.cos(t)*CR,fy=BB[1]+Math.sin(t)*CR+.04,hx=HIP[0],hy=HIP[1]-.03,dx=fx-hx,dy=fy-hy,D=Math.min(TH*1.998,Math.hypot(dx,dy)),h=Math.sqrt(TH*TH-D*D/4),nx=-dy/D,ny=dx/D,kx=(hx+fx)/2+nx*h,ky=(hy+fy)/2+ny*h; // the knee bends forward
        seg(pTh,x,y,z,a,hx,hy,kx,ky,s*.09,v.pt,k);seg(pSn,x,y,z,a,kx,ky,fx,fy,s*.1,v.m==='race'?v.sk:v.pt,k);
        pCk.put(x+(cs*BB[0]-sn*s*.07)*k,y+BB[1]*k,z+(sn*BB[0]+cs*s*.07)*k,a,null,k,k,k,t);pSh.put(x+(cs*fx-sn*s*.11)*k,y+(fy-.02)*k,z+(sn*fx+cs*s*.11)*k,a,null,k,k,k);}
      if(night&&d<far){dyn(x+cs*.7,y+1,z+sn*.7,1.5,'white',.7*g);dyn(x-cs*.4,y+.9,z-sn*.4,1,'red',.7*g);}}},
    moto(v,q,y,a){PB[v.m].put(q.x,y,q.y,a,v.col,1,1,1,0,0,0,rollOf(v,q.x,q.y,a));PJ[v.m].put(q.x,y,q.y,a,v.jk);}};
}
