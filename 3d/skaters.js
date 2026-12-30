/* The Woolstores ledge ("Woolies") on Cantonment Street, and the skateboarders who use it. Drawn as part of the Elders Wool Stores (woolstores.js calls makeLedge()); makeSkaters() runs the session.
   Everything is measured in the ledge's own frame, as seen from the street: u metres along the wall from Goldsbrough Street, y up from the footpath, v out from the wall.
   From sources (project doc skate-ledge-reference.md): about 100 m of concrete with a steel edge, about 30 cm high, in four sections; where the three breaks and the benches are; seven skaters on a Saturday evening, one on weekday daytimes;
   an older, darker, smoother floor under the canopy; shade from lunchtime. Estimated: width of the ledge, numbers at all other times, speeds, how often a trick is missed, and who they are. Nobody here is a real skater.
   A session works as it does there: everybody waits at one end, sitting on the ledge, and sets off in turn; each links two or three tricks in a line, stops at the far end, and when all are across they come back.
   To test: SKATE.force=7 in the console. Check: node tools/audit/skaters.js */
import {lift} from './terrain.js?v=5';
const A=[420.5,658.3],B=[522.2,640.5],LEN=Math.hypot(B[0]-A[0],B[1]-A[1]),UX=(B[0]-A[0])/LEN,UZ=(B[1]-A[1])/LEN,TH=Math.atan2(UZ,UX),FLOOR=.17;
export const BREAKS=[[48.6,50.6],[76.7,79.9],[90.4,93.8]],TOP=.32,EDGE=.58; // doorways that cut the ledge into its four sections; height above the footpath; how far it stands out from the wall
export const BENCHES=[4.5,21,31,72,83,95];
const X=(u,v)=>A[0]+UX*u-UZ*v,Z=(u,v)=>A[1]+UZ*u+UX*v,hyp=Math.hypot,PI=Math.PI,TAU=PI*2,cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,sm=t=>{t=cl(t);return t*t*(3-2*t);},wrap=a=>a-TAU*Math.round(a/TAU);
const kerbAt=u=>{let v=3;while(v<9&&!nearRoad(X(u,v),Z(u,v),0))v+=.05;return v;},benchV=u=>kerbAt(u)-.62;

/* ---------- the ledge, the floor, the doors in the breaks and the benches. f is the Cantonment Street wall frame of woolstores.js, whose y starts FLOOR below the footpath ---------- */
export function makeLedge(f,small){
  const Y=FLOOR,parts=[];let a=0;for(const[p,q]of[...BREAKS,[f.L,f.L]]){parts.push([a,p]);a=q;}
  // the old floor under the canopy, in long pours, and the paler footpath beyond it
  for(let u=0,i=0;u<f.L;u+=4.3,i++){const e=Math.min(f.L,u+4.3),k=['#8b867c','#87827a','#8f897e'][i%3],h=Y+.006;f.face([[u,h,2.75],[e,h,2.75],[e,h,0],[u,h,0]],k);f.bx(u-.012,u+.012,h,h+.004,0,2.75,'#5f5b54');
    const g=u=>Math.max(2.8,kerbAt(u)-.14),c=['#bdb6a5','#b8b1a1','#c1baa9'][(i*2)%3];f.face([[u,h,g(u)],[e,h,g(e)],[e,h,2.75],[u,h,2.75]],c);f.bx(u-.01,u+.01,h,h+.004,2.75,Math.min(g(u),g(e)),'#8e8878');}
  f.bx(0,f.L,Y+.006,Y+.011,2.73,2.77,'#6e695f');
  for(const[p,q]of parts){f.bx(p,q,0,Y+TOP-.012,0,EDGE-.01,'#8d897f').bx(p,q,Y+TOP-.012,Y+TOP,0,EDGE-.08,'#827e75');
    f.bx(p,q,Y+TOP-.075,Y+TOP+.002,EDGE-.08,EDGE,'#5d6164'); // the steel edge
    for(let u=p+1.3;u<q-1;u+=2.9)f.bx(u-.11,u+.11,Y+.13,Y+.19,EDGE-.012,EDGE-.004,'#23221f'); // the slots along the face
    if(!small)for(let u=p+.8,i=0;u<q-2.4;i++){const w=1.2+(i*7%5)*.45;if(i%3!==1)f.bx(u,Math.min(q,u+w),Y+.05,Y+.24,EDGE-.011,EDGE-.006,['#b9b6ae','#5b6f86','#3a3a3c','#8d5b57','#6f7f72'][i*3%5]);u+=w+.5;}} // paint on the face: blocks of colour, nobody's tag
  // where the grinding is done the steel is polished and the concrete black with wax
  for(const[p,q]of[[21,46.5],[52,75],[80.6,88]])f.bx(p,q,Y+TOP+.001,Y+TOP+.004,EDGE-.03,EDGE+.001,'#b4b9bc').bx(p,q,Y+TOP-.0115,Y+TOP+.001,EDGE-.17,EDGE-.078,'#3b3936');
  /* the foot of the wall is painted over from end to end: layer on layer of shapes made up here. None of it copies a real piece */
  {let s=71;const r=()=>(s=(s*16807)%2147483647)/2147483647,INK=['#2c9c94','#d95f8a','#d9a63a','#3d5fa8','#7f4f9e','#c94f3d','#7fb04a','#d9d6cc','#2a2c31','#e0803c','#5fa9cf'],of=()=>INK[Math.floor(r()*INK.length)],busy=[[7.1,10.8],[25,28.6],[36.7,40.7],...BREAKS.map(([p,q])=>[p-.4,q+.4])];
    for(let u=.6;u<f.L-2;){const w=1.5+r()*1.7,hit=busy.find(q=>u<q[1]&&u+w>q[0]);if(hit&&u>=hit[0]-.7){u=hit[1]+.05;continue;}const e=hit?hit[0]-.05:Math.min(f.L-.6,u+w),W=e-u,y0=.53,h=1.05+r()*.95,a=of(),b=of(),n=small?3:5;
      if(r()<.86&&W>1.05){f.bx(u,e,y0,y0+h,.105,.112,a);for(let i=0;i<n;i++){const t=(i+.5)/n,x=u+W*t,k=.2+r()*.14,m=y0+h*(.42+r()*.16);f.ext(Array.from({length:9},(_,j)=>{const g=j/9*TAU+r()*.3,q=1+(j%2?.32:-.12);return[cl(x+Math.cos(g)*k*q,u+.03,e-.03),cl(m+Math.sin(g)*h*.36*q,y0+.03,y0+h-.03)];}),.112+i*.001,.006,i%2?b:'#23252a');if(!small)f.beam([cl(x-k*.6,u+.05,e-.05),m-h*.16,.124+i*.001],[cl(x+k*.5,u+.05,e-.05),m+h*.2,.124+i*.001],.012,'#ece9df',.06);}}
      u=e+.06+r()*.25;}}
  BREAKS.forEach(([p,q],i)=>{const c=(p+q)/2,w=(q-p)/2-.12;f.bx(c-w-.14,c+w+.14,0,3.25,0,.07,'#3a2f2c').bx(c-w,c+w,Y,3.1,.07,.1,['#5c6266','#4a4f55','#6a5a50'][i],'corr').bx(c-w-.3,c+w+.3,3.25,3.52,0,.2,'#d8cfb8');});
  // slatted steel benches along the kerb, facing the ledge
  for(const u of BENCHES){const v=benchV(u),C='#d9cfa9';for(const s of[-.85,.85])f.bx(u+s-.03,u+s+.03,Y,Y+.62,v-.24,v+.24,C).bx(u+s-.03,u+s+.03,Y+.62,Y+.66,v-.26,v+.24,C);
    if(small)f.bx(u-.85,u+.85,Y+.4,Y+.44,v-.24,v+.18,C).bx(u-.85,u+.85,Y+.44,Y+.86,v+.18,v+.22,C);else for(let i=0;i<15;i++){const x=u-.8+i*.114;f.bx(x-.032,x+.032,Y+.4,Y+.44,v-.24,v+.2,C).bx(x-.032,x+.032,Y+.42,Y+.88,v+.18,v+.215,C);}f.bx(u-.86,u+.86,Y+.86,Y+.9,v+.17,v+.23,C);}
}

/* ---------- where people wait: on the ledge, clear of the brick piers and downpipes. The far end fills first, so nobody rides past a pair of legs ---------- */
const WAIT=[[2,3.6,7.6,9.2,13.4,15,16.5],[101.3,99.6,98,95.2,89.4,87.8,86.2]];
const LANE=1,GR=9.8,RIDE=.1; // the line skated beside the ledge; gravity; height of the deck with its wheels on the ground
// tricks on the ledge: [name, how the deck lies: yaw to the line of travel (1 = nose to the wall), pitch (nose up), metres from the edge, height above the ledge, lean]
const GRINDS=[['50-50',0,0,0,.075,.1],['5-0',0,.24,0,.115,.06],['nosegrind',0,-.24,0,.115,.06],['crooked grind',.32,-.19,.03,.105,.05],['noseslide',PI/2,0,.27,.012,0],['tailslide',-PI/2,0,.27,.012,0]];

export function makeSkaters({THREE,GY,K,small,low,scene}){
  const CAP=low?3:small?4:7,EXTRA=small?2:5,ALL=CAP+EXTRA,H=GY+FLOOR,R=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(1987),of=a=>a[Math.floor(R()*a.length)];
  /* ---------- a jointed figure. Every limb is one shape stretched between two joints, so knees and elbows bend ---------- */
  const uF={value:0},soft=m=>{m.onBeforeCompile=s=>{s.uniforms.uF=uF;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float uF;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uF;');};m.customProgramCacheKey=()=>'skaters';return m;},skin=soft(K.M('#ffffff',{roughness:.85})); // the light the pale footpath throws up under the canopy by day
  const inst=(g,n,m)=>{const q=new THREE.InstancedMesh(g,m||skin,n);q.frustumCulled=false;q.castShadow=!low;q.receiveShadow=true;const c=new THREE.Color('#fff');for(let i=0;i<n;i++)q.setColorAt(i,c);scene.add(q);return q;};
  const S=small?7:10,lathe=p=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),S);
  const limbG=lathe([[0,-.12],[.62,-.09],[.95,-.03],[1,.06],[.86,.95],[.7,1.04],[0,1.1]]),torsoG=lathe([[0,-.08],[.86,-.08],[.84,.12],[.84,.4],[.96,.72],[1,.84],[.82,.95],[.34,1.02],[0,1.03]]),ballG=new THREE.SphereGeometry(1,S,Math.ceil(S*.8)),capG=new THREE.SphereGeometry(1,S,5,0,TAU,0,PI*.56),boxG=new THREE.BoxGeometry(1,1,1);
  const shoeG=(()=>{const k=new K.Kit();k.box(.045,0,0,.27,.03,.098,'#efeee8').add(new THREE.CylinderGeometry(.036,.05,.06,8).scale(2.6,1,.95).translate(.045,.055,0),'#ffffff').add(new THREE.CylinderGeometry(.042,.046,.06,8).translate(-.03,.1,0),'#ffffff');return k.geo();})();
  // the board: 80 cm of deck with a kicked nose and tail, dark grip on top, trucks and four wheels. The underside takes the colour
  const bodyMat=soft(K.M('#ffffff',{vertexColors:true,roughness:.7})),boardG=(()=>{const k=new K.Kit(),N=12,top=[],bot=[];const row=(y,o)=>Array.from({length:N+1},(_,i)=>{const x=-.4+.8*i/N,e=Math.max(0,Math.abs(x)-.235),w=.104*Math.sqrt(Math.max(.02,1-Math.pow(Math.max(0,Math.abs(x)-.29)/.112,2)));return[x,y+e*.42,o*w];});
    k.skin(row(.006,-1),row(.006,1),'#25262a',false).skin(row(-.006,1),row(-.006,-1),'#ffffff',false).skin(row(-.006,-1),row(.006,-1),'#d9b98a').skin(row(-.006,1),row(.006,1),'#d9b98a');
    for(const s of[-1,1]){k.box(s*.18,-.03,0,.05,.025,.06,'#9ba0a4').box(s*.18,-.058,0,.03,.03,.14,'#b9bec2');for(const z of[-.085,.085])k.add(new THREE.CylinderGeometry(.027,.027,.034,10).rotateX(PI/2).translate(s*.18,-.073,z),'#ece7d6');}return k.geo();})();
  const M={limb:inst(limbG,ALL*13),torso:inst(torsoG,ALL),ball:inst(ballG,ALL*5),cap:inst(capG,ALL),box:inst(boxG,ALL),shoe:inst(shoeG,ALL*2,bodyMat),board:inst(boardG,CAP,bodyMat)},n={};for(const k in M)M[k].count=0;
  const m4=new THREE.Matrix4(),vx=new THREE.Vector3(),vy=new THREE.Vector3(),vz=new THREE.Vector3(),col=new THREE.Color(),C=Math.cos(TH),Sn=Math.sin(TH);
  let ox=0,oz=0,oy=0,sc=1,bx=0,bz=0; // the figure being drawn: shift from personal-space.js, height of the ground, scale, and the point it is scaled about
  const P3=(p,o)=>{const u=bx+(p[0]-bx)*sc,v=bz+(p[2]-bz)*sc;return o.set(X(u,v)+ox,oy+p[1]*sc,Z(u,v)+oz);},D3=(d,o)=>o.set(d[0]*C-d[2]*Sn,d[1],d[0]*Sn+d[2]*C);
  const add=(k,c)=>{const i=n[k]++;M[k].setMatrixAt(i,m4);M[k].setColorAt(i,col.set(c));};
  const pt=new THREE.Vector3(),q0=new THREE.Vector3(),q1=new THREE.Vector3();
  function limb(a,b,r,c,flat=1){P3(a,q0);P3(b,q1);vy.subVectors(q1,q0);const l=vy.length()||.01;vx.set(vy.y,-vy.x,.001*l+(Math.abs(vy.x)+Math.abs(vy.y)<1e-4?l:0)).normalize();vz.crossVectors(vx,vy).normalize();vx.crossVectors(vy,vz).normalize();m4.makeBasis(vx.multiplyScalar(r*sc),vy,vz.multiplyScalar(r*sc*flat)).setPosition(q0);add('limb',c);}
  // three axes given in the ledge's frame, with a size along each
  function solid(k,p,ax,ay,az,sx,sy,sz,c){D3(ax,vx).multiplyScalar(sx*sc);D3(ay,vy).multiplyScalar(sy*sc);D3(az,vz).multiplyScalar(sz*sc);m4.makeBasis(vx,vy,vz).setPosition(P3(p,pt));add(k,c);}
  const add3=(p,a,s)=>[p[0]+a[0]*s,p[1]+a[1]*s,p[2]+a[2]*s],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=hyp(...a)||1;return a.map(v=>v/l);},dir=a=>[Math.cos(a),0,Math.sin(a)],UP=[0,1,0];
  // a knee or an elbow: the joint between a and b for bones l1 and l2, bent towards pole; b comes back within reach
  function joint(a,b,l1,l2,pole){let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hyp(...d)||.01;const mx=(l1+l2)*.995;if(l>mx){b=add3(a,d,mx/l);l=mx;}d=norm(d);const k=(l*l+l1*l1-l2*l2)/(2*l),h=Math.sqrt(Math.max(0,l1*l1-k*k)),dp=pole[0]*d[0]+pole[1]*d[1]+pole[2]*d[2],o=norm(add3(pole,d,-dp));return[add3(add3(a,d,k),o,h),b];}

  /* ---------- poses. g: the way the chest faces; c: 1 left foot forward, -1 right foot forward (goofy). Points marked 1 belong to the leading side ---------- */
  const lead=(g,c)=>dir(g-c*PI/2);
  function onBoard(b,c,q,arms,o={}){ // b: {u,y,v,yaw,pitch,phi}; q: how low they crouch, 0 to 1
    const dev=wrap(b.yaw-b.phi),g=b.phi+dev*.72+c*PI/2+c*(o.open||0)*-1,ch=dir(g),l=lead(g,c),cp=Math.cos(b.pitch),x=[Math.cos(b.yaw)*cp,Math.sin(b.pitch),Math.sin(b.yaw)*cp],f=(s)=>[b.u+x[0]*s,b.y+x[1]*s+.1+(o.lift||0),b.v+x[2]*s],f1=f(.2),f2=f(-.27);
    const low=mix(.8,.42,q),pel=[(f1[0]+f2[0])/2-ch[0]*.13*q+l[0]*(o.fwd||0),(f1[1]+f2[1])/2+low,(f1[2]+f2[2])/2-ch[2]*.13*q+l[2]*(o.fwd||0)],t=.1+.62*q,w=o.side||0,tor=norm([ch[0]*Math.sin(t)+l[0]*w,Math.cos(t),ch[2]*Math.sin(t)+l[2]*w]),nk=add3(pel,tor,.5);
    const hand=s=>{const h=s>0?mix(-.34,.06,arms):mix(-.36,.16,arms),r=mix(.24,.5,arms);return[nk[0]+l[0]*s*(.19+r)+ch[0]*.1,nk[1]-.05+h,nk[2]+l[2]*s*(.19+r)+ch[2]*.1];};
    return{pel,tor,g,c,f1,f2,s1:b.yaw+c*(PI/2-.45),s2:b.yaw+c*PI/2,sp:b.pitch,h1:hand(1),h2:hand(-1),look:b.phi,kn:.3,nod:.12+q*.1};}
  function pushing(b,c,p){const t=dir(b.phi),r=dir(b.phi+PI/2),g=b.phi+c*.42,on=p<.52,k=on?p/.52:(p-.52)/.48,s=on?mix(.34,-.6,k):mix(-.6,.34,sm(k)),up=on?0:Math.sin(k*PI)*.2,sw=Math.sin(p*TAU),pel=[b.u+t[0]*(.08+.03*sw)+r[0]*c*.06,b.y+.1+.7+(on?-.05*Math.sin(k*PI):.02),b.v+t[2]*.08+r[2]*c*.06],tor=norm([t[0]*.42,.9,t[2]*.42]),nk=add3(pel,tor,.5),l=lead(g,c);
    return{pel,tor,g,c,f1:[b.u+t[0]*.16,b.y+.1,b.v+t[2]*.16],f2:[b.u+t[0]*s+r[0]*c*.2,.1+up,b.v+t[2]*s+r[2]*c*.2],s1:b.phi+c*.25,s2:b.phi+c*.1,sp:0,h1:[nk[0]+l[0]*.3-t[0]*.3*sw,nk[1]-.42,nk[2]+l[2]*.3-t[2]*.3*sw],h2:[nk[0]-l[0]*.32+t[0]*.34*sw,nk[1]-.4,nk[2]-l[2]*.32+t[2]*.34*sw],look:b.phi,kn:.1,nod:.15};}
  function running(u,v,phi,c,p,sp){const t=dir(phi),r=dir(phi+PI/2),a=cl(sp/3.4)*.42,g=phi,l=lead(g,c),s1=Math.sin(p),s2=-s1,pel=[u,.86-.05*cl(sp/3),v],tor=norm([t[0]*(.1+a*.5),1,t[2]*(.1+a*.5)]),nk=add3(pel,tor,.5),ft=(s,q,k)=>[u+t[0]*a*s+l[0]*k*.09,.1+Math.max(0,Math.cos(q))*a*.5,v+t[2]*a*s+l[2]*k*.09];
    return{pel,tor,g,c,f1:ft(s1,p,1),f2:ft(s2,p+PI,-1),s1:phi,s2:phi,sp:0,h1:[nk[0]+l[0]*.3+t[0]*(a*s2+.1),nk[1]-.38+a*.5,nk[2]+l[2]*.3+t[2]*(a*s2+.1)],h2:[nk[0]-l[0]*.3+t[0]*(a*s1+.1),nk[1]-.38+a*.5,nk[2]-l[2]*.3+t[2]*(a*s1+.1)],look:phi,kn:.05,nod:.25};}
  // sitting on something y high at v, facing g, feet at fy, w metres in front
  function sitting(u,y,v,g,c,fy,w,k=0){const ch=dir(g),l=lead(g,c),pel=[u,y+.1,v],lean=[.3,.06,.42][k%3],tor=norm([ch[0]*lean,1,ch[2]*lean]),nk=add3(pel,tor,.5),f=s=>[u+l[0]*.14*s+ch[0]*w,fy+.1,v+l[2]*.14*s+ch[2]*w],hd=s=>k%3===1?[u+l[0]*.3*s-ch[0]*.06,y+.06,v+l[2]*.3*s-ch[2]*.06]:[u+l[0]*.17*s+ch[0]*(w-.1),y+.27,v+l[2]*.17*s+ch[2]*(w-.1)];
    return{pel,tor,g,c,f1:f(1),f2:f(-1),s1:g-c*.2,s2:g+c*.2,sp:0,h1:hd(1),h2:hd(-1),look:g,kn:.12,nod:0,up:1};}
  const loc=(p,o,g)=>{const x=p[0]-o[0],z=p[2]-o[2],c=Math.cos(g),s=Math.sin(g);return[x*c+z*s,p[1],z*c-x*s];};
  function blend(a,b,t){if(t<=0)return a;if(t>=1)return b;const o={...b},an=k=>a[k]+wrap(b[k]-a[k])*t,L=(p,q)=>p.map((v,i)=>mix(v,q[i],t));o.pel=L(a.pel,b.pel);o.g=an('g');for(const k of['s1','s2','look'])o[k]=an(k);for(const k of['kn','nod','sp'])o[k]=mix(a[k],b[k],t);
    const c=Math.cos(o.g),s=Math.sin(o.g);for(const k of['f1','f2','h1','h2']){const q=L(loc(a[k],a.pel,a.g),loc(b[k],b.pel,b.g));o[k]=[o.pel[0]+q[0]*c-q[2]*s,q[1],o.pel[2]+q[0]*s+q[2]*c];}
    const ta=loc(a.tor,[0,0,0],a.g),tb=loc(b.tor,[0,0,0],b.g),q=norm(L(ta,tb));o.tor=[q[0]*c-q[2]*s,q[1],q[0]*s+q[2]*c];return o;}
  function figure(p,w,sees){const L=lead(p.g,p.c),ch=dir(p.g),T=p.tor,nk=add3(p.pel,T,.5),dp=norm(cross(L,T)),fw=dp[0]*ch[0]+dp[2]*ch[2]<0?dp.map(v=>-v):dp,ax=norm(cross(T,fw));
    solid('torso',add3(p.pel,T,.02),ax,T,fw,.2*w.w,.49,.122*w.w,w.sh);solid('ball',p.pel,ax,T,fw,.168*w.w,.13,.135*w.w,w.pt);
    for(const s of[1,-1]){const hip=add3(p.pel,L,.092*s),f=s>0?p.f1:p.f2,[k,b]=joint(hip,f,.43,.42,[ch[0]+L[0]*s*p.kn,.25+(p.up||0)*.9,ch[2]+L[2]*s*p.kn]);limb(hip,k,.088*w.w*w.bag,w.pt);if(w.shorts)limb(k,b,.05,w.sk);else limb(k,b,.07*w.bag,w.pt);
      const y=s>0?p.s1:p.s2,a=dir(y),q=p.sp*Math.cos(wrap(y-(p.look))),x=norm([a[0],Math.sin(q),a[2]]),z=[-a[2],0,a[0]];solid('shoe',add3(b,UP,-.1),x,cross(z,x),z,1,1,1,w.shoe);
      const sh=add3(add3(nk,T,-.075),L,.185*s*w.w),hd=s>0?p.h1:p.h2,[e,h]=joint(sh,hd,.27,.25,[-ch[0]*.7+L[0]*s*.35,-.75,-ch[2]*.7+L[2]*s*.35]);limb(sh,e,.052*w.bag,w.sh);limb(e,h,w.long?.043:.036,w.long?w.sh:w.sk);solid('ball',h,[1,0,0],UP,[0,0,1],.042,.05,.04,w.sk);}
    // the head: up from the shoulders, turned the way they look, as far as a neck goes
    let hy=sees===undefined?p.look:sees;hy=p.g+cl(wrap(hy-p.g),-1.45,1.45);const nd=p.nod,F=norm([Math.cos(hy),-nd,Math.sin(hy)]),Sd=[-Math.sin(hy),0,Math.cos(hy)],U=cross(Sd,F),base=add3(add3(nk,T,.03),UP,.02),hc=add3(add3(base,UP,.125),F,.02);
    limb(add3(nk,T,-.03),add3(hc,UP,-.05),.05,w.sk);solid('ball',hc,F,U,Sd,.105,.128,.09,w.sk);
    solid('cap',add3(add3(hc,F,-.012),U,.018),F,U,Sd,.115,.125,.102,w.hat||w.hr);if(w.hair)solid('ball',add3(add3(hc,F,-.045),U,-.05-.06*(w.hair-1)),F,U,Sd,.085,.11+.05*(w.hair-1),.1,w.hr);
    if(w.brim)solid('box',add3(add3(hc,F,.135*w.brim),U,.035),F,U,Sd,.11,.014,.15,w.hat);
    if(w.cam)solid('box',add3(p.h1,F,.05),F,U,Sd,.17,.1,.08,'#202225');}

  /* Afternoon shade under the canopy is open shade, bright enough to skate in, but the model's shadows are near black. These clear sheets, just off the wall, the ledge and the floor, lift what is behind them while the sun is off the wall. */
  const lift1=new THREE.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false,fog:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.DstColorFactor,blendDst:THREE.OneFactor}),veil=(()=>{const g=new THREE.BufferGeometry(),p=[],q=(a,b,c,d)=>{for(const[u,y,v]of[a,b,c,a,c,d])p.push(X(u,v),H+y,Z(u,v));};
    q([0,TOP+.004,.3],[LEN,TOP+.004,.3],[LEN,5.05,.3],[0,5.05,.3]);let a=0;for(const[s,e]of[...BREAKS,[LEN,LEN]]){q([a,TOP+.012,.3],[s,TOP+.012,.3],[s,TOP+.012,EDGE+.01],[a,TOP+.012,EDGE+.01]);q([a,.012,EDGE+.01],[s,.012,EDGE+.01],[s,TOP+.012,EDGE+.01],[a,TOP+.012,EDGE+.01]);if(e>s)q([s,.03,.3],[e,.03,.3],[e,.03,EDGE+.01],[s,.03,EDGE+.01]);a=e;}
    for(let u=0;u<LEN;u+=4.3){const e=Math.min(LEN,u+4.3);q([u,.03,EDGE+.01],[e,.03,EDGE+.01],[e,.03,kerbAt(e)-.14],[u,.03,kerbAt(u)-.14]);}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const m=new THREE.Mesh(g,lift1);m.renderOrder=30;m.userData.fixed=true;scene.add(m);return m;})();

  /* ---------- the people. Ages, builds and clothes are invented ---------- */
  const TEE=['#f1eee6','#1f2225','#e9e4d4','#5b6b57','#2d3d57','#8c3b33','#c9a24a','#6d7f8d','#ffffff','#30343a'],PNT=['#6f7a66','#23272d','#8a7a5f','#3b4a63','#5b5348','#9aa3a6','#c2b594'],SK=['#f0c9a8','#e6b58f','#d79f78','#c08457','#9a6440','#6f452c'],HR=['#2a1d14','#4a3322','#7a5636','#c9a86a','#8f4a2b'],SHOE=['#26272a','#2f3e56','#8b8f92','#7a2f2b','#d9d4c6'],HAT=['#22252a','#2d3b52','#6a2f2b','#d8d3c2','#50604b'];
  let tees=[];const tee=()=>{if(!tees.length)tees=TEE.slice();return tees.splice(Math.floor(R()*tees.length),1)[0];};
  const look=(kid)=>{const h=R(),o={sh:tee(),pt:of(PNT),sk:of(SK),hr:of(HR),shoe:of(SHOE),bag:1+R()*.28,w:.92+R()*.14,k:kid?.8+R()*.08:.95+R()*.09,long:R()<.25,shorts:R()<.2,hair:0};if(h<.38){o.hat=of(HAT);o.brim=R()<.8?1:-1;}else if(h<.52)o.hat=of(HAT);if(R()<.34)o.hair=1+Math.round(R());return o;};
  const crew=Array.from({length:CAP},(_,i)=>({i,w:look(i===3||i===6),c:R()<.56?1:-1,deck:of(['#d0473a','#3f7fb5','#e0b63c','#f1ede2','#3c8f74','#d77fa0','#7a4fa0']),st:'off',u:0,v:LANE,vel:0,side:0,spot:0,t:0,p:0,gp:0,plan:[],now:null,k:1,skill:.55+R()*.4,seat:i,key:{}}));crew.forEach((s,i)=>{if(i===3||i===6)s.skill=.45;});
  // the one with the camera, crouched in the first doorway, and friends on the benches
  const others=[{at:[49.6,.25],cam:1,min:3},{at:[31.35,0],bench:31,min:4},{at:[30.65,0],bench:31,min:6},{at:[72.3,0],bench:72,min:5},{at:[21.1,0],bench:21,min:7}].slice(0,EXTRA).map((o,i)=>{const w=look(false);if(o.cam){w.cam=1;w.shorts=false;}if(o.bench)o.at[1]=benchV(o.bench)-.03;return{...o,w,c:i%2?1:-1,key:{},k:i,on:false};});
  SPACE.posts([...BENCHES.map(u=>[X(u,benchV(u)),Z(u,benchV(u)),.62]),...BENCHES.flatMap(u=>[-.6,.6].map(d=>[X(u+d,benchV(u)),Z(u+d,benchV(u)),.5])),...Array.from({length:Math.floor((LEN-2)/.7)},(_,i)=>[X(1+i*.7,.82),Z(1+i*.7,.82),.5])]); // people walking past leave the benches and the skaters' line alone

  /* ---------- how many, by the clock. Seven on a Saturday evening and one on weekday daytimes were counted there in 2024; the rest is a guess ---------- */
  const WE=[[5,0],[8,0],[9.5,1],[11,2],[13,3],[15,5],[17.5,7],[19.5,7],[21,3],[23.5,1],[25,0],[29,0]],WK=[[5,0],[8.5,0],[10,1],[14.75,1],[16,3],[17.5,5],[19,4],[21,2],[22.5,1],[24,0],[29,0]];
  const curve=(p,h)=>{for(let i=1;i<p.length;i++)if(h<=p[i][0]){const a=p[i-1],b=p[i];return a[1]+(b[1]-a[1])*cl((h-a[0])/(b[0]-a[0]));}return 0;};
  function wanted(){if(SKATE.force!==undefined)return Math.min(CAP,SKATE.force);const ms=PEOPLE.now(),k=PEOPLE.dayKind(ms),h=PEOPLE.hourOf(ms),D=new Date(ms),mo=D.getUTCMonth(),hol=k==='week'&&(mo===0||mo===11&&D.getUTCDate()>18)&&h>11&&h<20?1:0;
    return Math.min(CAP,Math.round((curve(k==='sat'||k==='sun'?WE:WK,h)+hol)*(1-.35*cl(env.rain))));} // the canopy keeps the rain off, so some still come

  /* ---------- the session ---------- */
  let side=0,rest=2,since=9,focus=null,cx=null,cv=0;const on=s=>s.st!=='off';
  const sec=[[21.5,45.4],[53.2,75.6]]; // the two long sections, where the tricks are done
  function lineOf(s){ // two or three tricks to link on the way across, in the order they come
    const d=side?-1:1,L=[],S=d>0?sec:[...sec].reverse();S.forEach((q,j)=>{let a=d>0?q[0]:-q[1],b=d>0?q[1]:-q[0];a+=1.5+R()*3;
      if(j===1&&R()<.22){L.push({flat:1,at:a+1,flip:R()<s.skill*.7,spin:R()<.4});return;}
      const many=b-a>22&&R()<.45,len=many?2.4+R()*2.4:3.5+R()*Math.min(8,b-a-9);const one=(at,len)=>{const g=GRINDS[Math.floor(R()*(s.skill>.6?6:3.4))];L.push({g,at,len,bail:R()>s.skill*.3+.68,half:g[1]===0&&R()<.16,flip:s.skill>.8&&R()<.14});};one(a,len);if(many){const n=a+len+9.5;if(n+4.5<b)one(n,2.4+R()*(b-n-4.4));}});return L;}
  const inWay=s=>{const d=side?-1:1;for(const q of SPACE.list){if(!q.on||q.sk||q.l)continue;const x=q.x-A[0],z=q.y-A[1],u=x*UX+z*UZ,v=z*UX-x*UZ,a=(u-s.u)*d;if(v>.6&&v<1.5&&a>-.3&&a<5.5)return a;}return 99;};
  function start(s){s.st='up';s.t=0;s.plan=lineOf(s);s.now=null;s.vel=0;}
  function step(dt){
    const want=wanted(),here=crew.filter(on),idle=here.filter(s=>s.st==='sit');since+=dt;
    if(here.length&&here.length===idle.length&&since>1){ // everybody is across
      if(rest<=0){since=9;side=1-side?1:0;side=here[0].side;const go=here.slice().sort((a,b)=>b.spot-a.spot);go.forEach((s,i)=>s.turn=i);rest=here.length>1?5+R()*8:9+R()*14;here.forEach(s=>s.go=true);}else rest-=dt;}
    // people come and go only while waiting
    if(since>1){if(here.length<want&&here.every(s=>!s.go&&s.st==='sit')||!here.length&&want){const s=crew.find(q=>!on(q));if(s){const sd=here.length?here[0].side:0,used=new Set(here.map(q=>q.spot));let k=0;while(used.has(k))k++;Object.assign(s,{st:'sit',side:sd,spot:k,u:WAIT[sd][k],v:LANE,vel:0,go:false,t:0,yaw:0,y:RIDE,pitch:0,roll:0,now:null,off:0});since=0;}}
      else if(here.length>want){const s=here.find(q=>q.st==='sit'&&!q.go&&here.every(o=>!o.go));if(s){s.st='off';s.go=false;since=0;}}}
    const d=side?-1:1,go=here.filter(s=>s.go&&s.st==='sit').sort((a,b)=>b.spot-a.spot)[0];
    if(go&&since>4.2&&here.every(s=>s===go||s.st==='sit'||(s.u-go.u)*d>13)&&inWay(go)>5){start(go);since=0;}
    for(const s of here)ride(s,dt,d,here);}
  function ride(s,dt,d,here){s.t+=dt;const phi=side?PI:0;
    if(s.st==='sit')return;
    if(s.st==='up'){s.phi=phi;if(s.t>1.15){s.st='roll';s.t=0;s.p=.0;s.push=2;}return;}
    if(s.st==='down'){if(s.t>1.2){s.st='sit';s.t=0;}return;}
    // rolling. The spots at the far end fill from the deepest
    if(s.to===undefined){const used=new Set(here.filter(o=>o!==s&&o.to!==undefined).map(o=>o.to).concat(here.filter(o=>o!==s&&!o.go&&o.side!==s.side).map(o=>o.spot)));let k=0;while(used.has(k))k++;s.to=k;}
    const goal=WAIT[1-s.side][s.to],left=(goal-s.u)*d,T=s.now;let ahead=inWay(s);for(const o of here)if(o!==s&&o.st!=='sit'){const a=((o.body===undefined?o.u:o.body)-s.u)*d;if(a>0)ahead=Math.min(ahead,a-1.5);}
    s.yaw=0;s.pitch=0;s.roll=0;s.y=RIDE;s.lift=0;s.arms=.25;let v=LANE,q=.22+.03*Math.sin(s.t*1.7+s.i);
    if(!T){while(s.plan.length&&s.plan[0].at-s.u*d<0)s.plan.shift();const nx=s.plan[0],gap=nx?nx.at-s.u*d:99,stop=Math.min(left,ahead<99?ahead-.9:99),vm=Math.sqrt(2*1.5*Math.max(0,stop));
      if(s.push>0){s.p+=dt/.95;if(s.p%1<.52)s.vel+=2.5*dt;if(s.p>=1){s.p-=1;s.push--;}}
      else if(s.vel<3.7&&gap>s.vel*2.1+1&&left>12&&ahead>8){s.push=s.vel<2.4?2:1;s.p=0;}
      s.vel=Math.min(4.5,Math.max(0,s.vel-.13*dt));if(s.vel>vm){s.vel=Math.max(vm,s.vel-5*dt);if(s.push&&vm<2)s.push=0;}
      if(left<.05){s.vel=0;s.st='down';s.t=0;s.side=1-s.side;s.spot=s.to;s.to=undefined;s.go=false;s.u=goal;s.gq=.22;return;}
      if(left<9&&s.vel<.3&&ahead>left)s.vel=.3;
      // drop into a crouch a moment before the pop
      if(nx&&!s.push){const tp=gap/Math.max(.5,s.vel);if(tp<.42){const e=sm(1-tp/.42);q=mix(q,.82,e);s.arms=mix(.25,.05,e);}if(gap<=s.vel*dt+.01){s.plan.shift();if(s.vel>2.7&&ahead>7)s.now={...nx,ph:'in',t:0};}}}
    else{T.t+=dt;const w=d>0?-1:1; // w: which way a turn takes the nose to the wall
      if(T.flat){const D=.56,t=T.t/D;if(T.ph==='in'){const y=GR*D/2*T.t-GR/2*T.t*T.t;s.y=RIDE+Math.max(0,y);s.pitch=.5*Math.sin(PI*cl(t*1.7))*(1-t);s.lift=T.flip?.13*Math.sin(PI*cl(t)):0;s.roll=T.flip?-s.c*TAU*sm((t-.12)/.62):0;s.yaw=T.spin&&!T.flip?s.c*PI*sm(t*1.05):0;q=mix(.75,.6,t)+.2*Math.sin(PI*t);s.arms=.35+.5*Math.sin(PI*cl(t));if(t>=1){if(T.spin&&!T.flip)s.c=-s.c;s.yaw=0;s.y=RIDE;s.roll=0;s.pitch=0;T.ph='land';T.t=0;}}else{q=mix(.72,.22,sm(T.t/.5));s.arms=mix(.4,.25,T.t/.5);if(T.t>.5)s.now=null;}}
      else{const g=T.g,Yk=TOP+g[4],lv=EDGE+g[3],yw=g[1]*w,lean=g[5]*-w;
        if(T.ph==='in'){const D=.44,t=T.t/D,V0=(Yk-RIDE+GR/2*D*D)/D;s.y=RIDE+V0*T.t-GR/2*T.t*T.t;v=mix(LANE,lv,sm(t));s.yaw=yw*sm((t-.25)/.7);s.pitch=.5*Math.sin(PI*cl(t*1.5))*(1-t)+g[2]*sm((t-.5)/.5);s.roll=(T.flip?-s.c*TAU*sm((t-.08)/.66):0)+lean*t;s.lift=T.flip?.12*Math.sin(PI*cl(t)):0;q=.72+.12*Math.sin(PI*cl(t));s.arms=.2+.75*sm(t);
          if(t>=1){T.ph='on';T.t=0;T.d=0;s.y=Yk;v=lv;s.yaw=yw;s.pitch=g[2];s.roll=lean;s.done=(s.done||0)+1;SKATE.last=g[0];}}
        else if(T.ph==='on'){T.d+=s.vel*dt;s.vel=Math.max(1.9,s.vel-.32*dt);v=lv;const wb=Math.sin(T.t*6.3+s.i)*.035;s.y=Yk;s.yaw=yw+wb*.6;s.pitch=g[2]+wb*(g[2]?.5:0);s.roll=lean+wb*.3;q=.52+.06*Math.sin(T.t*4+s.i);s.arms=.85+.12*Math.sin(T.t*5);if(T.d>=T.len){T.ph=T.bail?'fall':'out';T.t=0;T.u0=s.u;T.v0=s.vel;}}
        else if(T.ph==='out'){const V0=1.15,D=(V0+Math.sqrt(V0*V0+2*GR*(Yk-RIDE)))/GR,t=T.t/D;s.y=Math.max(RIDE,Yk+V0*T.t-GR/2*T.t*T.t);v=mix(lv,LANE,sm(t));s.yaw=T.half?s.c*PI*sm(t*1.05):yw*(1-sm(t*1.15));s.pitch=g[2]*(1-sm(t*1.3));s.roll=lean*(1-t);q=mix(.5,.62,t);s.arms=mix(.9,.6,t);if(t>=1){if(T.half)s.c=-s.c;s.yaw=0;s.pitch=0;s.roll=0;s.y=RIDE;T.ph='land';T.t=0;}}
        else if(T.ph==='land'){q=mix(.8,.22,sm(T.t/.55));s.arms=mix(.6,.25,sm(T.t/.55));if(T.t>.55)s.now=null;}
        else{ // it slides out from under them: they land on their feet and run it off, and the board rolls on and waits
          const D=.36,t=cl(T.t/D),far=3.1,e=1-Math.pow(1-cl(T.t/1.5),2.4);s.y=mix(Yk,RIDE,t*t);v=mix(lv,LANE+.12,sm(t));s.yaw=yw*(1-t)+.12*Math.sin(cl(T.t/1.5)*PI);s.pitch=g[2]*(1-t);s.roll=lean*(1-t)+Math.sin(t*PI)*.35*w;s.u=T.u0+d*far*e;s.vel=0;
          const eb=cl(T.t/2),b=1-Math.pow(1-eb,1.9);s.body=T.u0+d*far*b;s.bs=far*1.9*Math.pow(1-eb,.9)/2;s.bp=(s.bp||0)+s.bs*dt*4.6;q=.3;if(T.t>2.75){s.now=null;s.push=2;s.p=0;s.body=undefined;}}}}
    s.u+=s.vel*d*dt;s.v=v;s.q=q;if(!T||T.ph!=='fall')s.body=undefined;}

  const bOf=s=>({u:s.u,y:s.y,v:s.v,yaw:s.phi+s.yaw*1,pitch:s.pitch,phi:s.phi}),seated=s=>sitting(WAIT[s.side][s.spot],TOP,.31,PI/2,s.c,RIDE,.5,s.i);
  const HOME=.86; // the board of somebody waiting lies here, under their feet
  function poseOf(s){if(s.st==='sit')return seated(s);
    if(s.st==='up'||s.st==='down'){const b={u:WAIT[s.side][s.spot],y:RIDE,v:LANE,yaw:s.phi,pitch:0,phi:s.phi},t=s.st==='up'?s.t/1.1:1-s.t/1.15;return blend(seated(s),onBoard(b,s.c,.22+.3*Math.sin(PI*cl(t)),.25),sm(t));}
    const b=bOf(s);if(s.body!==undefined){const T=s.now.t,r=running(s.body,LANE+.1,s.phi,s.c,s.bp,s.bs);return T<.36?blend(onBoard({...b,u:s.body,y:Math.max(RIDE,mix(TOP+.1,RIDE,T/.36))},s.c,.5,1),r,sm(T/.36)):T>2.2?blend(r,onBoard(b,s.c,.25,.25),sm((T-2.2)/.5)):r;}
    let p=onBoard(b,s.c,s.q,s.arms,{lift:s.lift,side:s.now&&s.now.ph==='on'?-.06:0});s.pw=(s.pw||0)+cl((s.push>0?1:0)-(s.pw||0),-.12,.12);if(s.pw>0)p=blend(p,pushing(b,s.c,s.p%1),sm(s.pw));return p;}

  /* ---------- drawn ---------- */
  const far=[],proxy={visible:true,count:ALL,instanceMatrix:{array:new Float32Array(ALL*16)}};(window.R3D_CROWDS=window.R3D_CROWDS||[]).push(proxy); // where each body is, for tools/audit/people.js
  let shown=true;const SK8=window.SKATE={force:undefined,last:'',crew,others,U:X,V:Z,get n(){return crew.filter(on).length;},get side(){return side;},
    // the point the camera follows (3d/director.js): whoever is on the ledge, or on the way there; between runs, the people waiting
    look(){return cx===null?{x:X(40,1),y:Z(40,1),h:1.1}:{x:X(cx,1),y:Z(cx,1),h:1.1};}};
  return{meshes:[...Object.values(M),veil],
    draw(dt,cam){const c=cam.position,vis=hyp(c.x-X(50,2),c.y,c.z-Z(50,2))<420;if(vis!==shown){shown=vis;for(const k in M)M[k].visible=vis;veil.visible=vis;proxy.visible=vis;}
      const D=Math.min(.12,dt*(typeof simSpeed==='number'?simSpeed:1));if(!vis)return;for(let t=D;t>1e-5;t-=1/40)step(Math.min(t,1/40));
      const here=crew.filter(on),run=here.filter(s=>s.st==='roll');if(!run.includes(focus)||(focus.u-(side?22:76))*(side?-1:1)>0)focus=run.sort((a,b)=>(a.u-b.u)*(side?-1:1)).find(s=>(s.u-(side?24:74))*(side?-1:1)<0)||(run.includes(focus)?focus:null);
      const aim=focus?cl(focus.u+(side?-1:1)*focus.vel*.35,9,90):here.length?cl(WAIT[here[0].side][2],13,88):44;if(cx===null)cx=aim;if(D>0){const k=2.6,a=k*k*(aim-cx)-2*k*cv;cv+=a*D;cx+=cv*D;} // a sprung point, on the same clock as the skaters
      const face=env.sv[0]*-Sn+env.sv[1]*C,sh=env.day*(1-sm(face*5));uF.value=.1*env.day+.26*sh;veil.visible=sh>.02;lift1.color.setScalar(.75*sh).convertSRGBToLinear();for(const k in M)n[k]=0;const E=proxy.instanceMatrix.array;E.fill(0);let i=0;
      const place=(key,p,w,g,off)=>{const x=X(p[0],p[2]),z=Z(p[0],p[2]),q=SPACE.want(key,x,z,g+TH,w.k,H,off,null,8);q.sk=true;key.q=q;if(!q.on)return null;ox=q.x-x;oz=q.y-z;if(hyp(ox,oz)<.02)ox=oz=0;oy=H+lift(q.x,q.y);E[i*16+5]=w.k;E[i*16+12]=q.x;E[i*16+13]=H;E[i*16+14]=q.y;i++;return q;};
      for(const s of here){if(s.phi===undefined)s.phi=side?PI:0;const p=poseOf(s),q=place(s.key,p.pel,s.w,p.g,.05);if(!q)continue;sc=s.w.k*q.s;bx=s.u;bz=s.v;
        // heads follow whoever is skating
        let see;if(s.st==='sit'&&focus){see=Math.atan2(focus.v+.3-p.pel[2],focus.u-p.pel[0]);}
        const st=s.st,k=st==='sit'?0:st==='up'?sm(s.t/1.1):st==='down'?1-sm(s.t/1.15):1;
        // scaled about the board, so feet stay on it whatever their height
        if(st==='sit'){bx=p.pel[0];bz=HOME;}figureY(s,p,see);
        const b=st==='roll'?bOf(s):{u:WAIT[s.side][s.spot],y:RIDE,v:mix(HOME,LANE,k),yaw:s.phi,pitch:0},cp=Math.cos(b.pitch),x=[Math.cos(b.yaw)*cp,Math.sin(b.pitch),Math.sin(b.yaw)*cp],z=[-Math.sin(b.yaw),0,Math.cos(b.yaw)],y=cross(z,x),r=st==='roll'?s.roll:0,Yb=norm([0,1,2].map(j=>y[j]*Math.cos(r)+z[j]*Math.sin(r))),Zb=norm(cross(x,Yb));
        sc=q.s;bx=b.u;bz=b.v;solid('board',[b.u,b.y+.004,b.v],x,Yb,Zb,1,1,1,s.deck);}
      for(const o of others){if(here.length<o.min&&!(o.on&&here.length>=o.min-1)){o.on=false;continue;}o.on=true;const p=o.cam?crouched(o):sitting(o.at[0],.44,o.at[1],-PI/2,o.c,0,.46,o.k),q=place(o.key,p.pel,o.w,p.g,.05);if(!q)continue;sc=o.w.k*q.s;bx=o.at[0];bz=o.at[1];const f=focus,see=f?Math.atan2(f.v-p.pel[2],f.u-p.pel[0]):undefined;figure(p,o.w,see);}
      for(const k in M){M[k].count=n[k];M[k].instanceMatrix.needsUpdate=true;M[k].instanceColor.needsUpdate=true;}}};
  // a small person's figure shrinks towards the ground it stands on: lift it by what the scale takes off the height of the deck or the ledge
  function figureY(s,p,see){const base=s.st==='sit'?TOP:s.st==='roll'&&s.body===undefined?s.y:s.st==='roll'?0:RIDE;oy+=base*(1-s.w.k);figure(p,s.w,see);oy-=base*(1-s.w.k);}
  // on one knee with the camera up, turning to follow whoever comes past
  function crouched(o){const f=focus,aim=f?Math.atan2(Math.max(.5,f.v-o.at[1]),f.u-o.at[0]):PI/2;o.a=o.a===undefined?aim:o.a+wrap(aim-o.a)*.12;const g=cl(o.a,.35,PI-.35),ch=dir(g),l=lead(g,o.c),pel=[o.at[0]-ch[0]*.05,.4,o.at[1]-ch[2]*.02],tor=norm([ch[0]*.25,1,ch[2]*.25]),nk=add3(pel,tor,.5),q=(s,d,y)=>[pel[0]+l[0]*s+ch[0]*d,y,pel[2]+l[2]*s+ch[2]*d];
    return{pel,tor,g,c:o.c,f1:q(.13,.26,.1),f2:q(-.13,-.02,.12),s1:g,s2:g,sp:0,h1:[nk[0]+ch[0]*.34+l[0]*.03,nk[1]+.1,nk[2]+ch[2]*.34+l[2]*.03],h2:[nk[0]+ch[0]*.3-l[0]*.08,nk[1]+.04,nk[2]+ch[2]*.3-l[2]*.08],look:g,kn:.35,nod:.05,up:.6};}
}
