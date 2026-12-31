/* Draws the people from people.js: walkers, café tables and who is at them, the crowd outside the pubs, and Fremantle Oval with its markings, posts, players and spectators.
   Everyone shares one small body. The legs and arms swing in the vertex shader, so a walking person costs no more than a parked one. */
import {lift} from './terrain.js?v=5';
import {inCar} from './parking.js?v=1';
export function makePeople({THREE,K,GY,scene,small}){
  const {vc,inst,M}=K,V=PEOPLE,Y=GY+.17,CAP=small?900:2600,STILL=small?1100:2700,O=V.O;V.cap=small?.55:1;
  /* ---------- body: facing +x, 1.72 m tall. part: 0 shirt, 1 trousers, 2 skin, 3 hair, 4 stripe. limb: +-1 leg, +-2 arm ---------- */
  const parts=[],add=(g,part,limb=0)=>{g=K.strip(g);const n=g.attributes.position.count;g.setAttribute('part',new THREE.BufferAttribute(new Float32Array(n).fill(part),1));g.setAttribute('limb',new THREE.BufferAttribute(new Float32Array(n).fill(limb),1));parts.push(g);};
  const box=(x,y,z,w,h,d)=>new THREE.BoxGeometry(w,h,d).translate(x,y+h/2,z);
  add(new THREE.CylinderGeometry(.215,.165,.58,7).scale(.68,1,1).translate(0,1.16,0),0);add(new THREE.CylinderGeometry(.24,.24,.3,7,1,true).scale(.66,1,.42).translate(0,1.2,0),4);
  add(new THREE.SphereGeometry(.112,7,5).scale(1,1.2,.95).translate(.01,1.585,0),2);add(new THREE.SphereGeometry(.125,7,3,0,Math.PI*2,0,1.35).scale(1.04,1.15,1).translate(-.015,1.6,0),3);
  for(const s of[-1,1]){add(box(0,.46,s*.088,.15,.44,.145),1,s);add(box(0,0,s*.088,.115,.46,.11),1,s);add(box(.05,0,s*.088,.23,.07,.1),3,s);add(box(0,1.14,s*.235,.1,.29,.095),0,s*2);add(box(0,.84,s*.235,.075,.31,.075),2,s*2);}
  const body=K.merge(parts),mat=M('#fff',{roughness:.85});
  mat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
    attribute float part,limb;attribute vec3 cP,cS,cH,cT;attribute vec3 an;varying vec3 vB;
    vec2 rt(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}`).replace('#include <begin_vertex>',`vec3 transformed=position;
    vB=part<.5?vec3(-1.):part<1.5?cP:part<2.5?cS:part<3.5?cH:cT;float L=abs(limb),sd=sign(limb);
    if(L>.5&&L<1.5){vec2 q=transformed.xy;if(an.z>.5){if(q.y<.459)q=vec2(.44+q.x,q.y+.42);else q=vec2(0.,.88)+vec2(.88-q.y,q.x);}
      else if(an.z>.01){float b=an.z*3.14159;/* sitting down, or getting up: thighs swing forward, shins stay upright, feet on the ground */if(q.y<.459)q=vec2(.44*sin(b),.9-.44*cos(b))+vec2(q.x,q.y-.46);else q=vec2(0.,.9)+rt(q-vec2(0.,.9),b);}
      else{float w=an.x+(sd>0.?0.:3.14159);if(q.y<.459)q=vec2(0.,.46)+rt(q-vec2(0.,.46),-an.y*1.3*max(0.,cos(w)));q=vec2(0.,.9)+rt(q-vec2(0.,.9),sin(w)*an.y);}transformed.xy=q;}
    else if(L>1.5){float w=an.x+(sd>0.?3.14159:0.);vec2 q=transformed.xy-vec2(0.,1.4);float a=an.z>.5?.75+max(0.,sd)*an.y:an.z<-1.5?(sd>0.?2.55+.35*sin(an.x):.08):an.z<-.5?2.7:an.z<-.2?1.45:an.z<-.1?1.22+.42*sin(w):sin(w)*an.y*.85;transformed.xy=vec2(0.,1.4)+rt(q,a);}
    if(an.z>.5)transformed.y-=.42;else if(an.z>.01)transformed.y-=.44*(1.-cos(an.z*3.14159));`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vB;').replace('#include <color_fragment>','#include <color_fragment>\nif(vB.x>-.5)diffuseColor.rgb=vB;');};
  const col=new THREE.Color(),OB=new THREE.Object3D(),Z=new THREE.Matrix4().makeScale(0,0,0);
  /* Diners: the same person with something in the right hand. Seated, the elbows bend; an.y says what is held (0 nothing, 1 cup, 2 glass, 3 fork, 4 food) and the hand goes up to the mouth now and then. */
  const uT={value:0};let dinerBody=null,dinerMat=null;
  function diners(){const p=parts.filter(g=>g.attributes.part.getX(0)!==4),n0=parts.length;add(new THREE.CylinderGeometry(.036,.027,.075,8).translate(0,.02,0),4,3);p.push(parts.pop());if(parts.length!==n0)throw 0;dinerBody=K.merge(p);
    dinerMat=M('#fff',{roughness:.8});dinerMat.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
    attribute float part,limb;attribute vec3 cP,cS,cH,cT;attribute vec3 an;varying vec3 vB;uniform float uT;
    vec2 rt(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
    vec2 fwd(float a,float l){return vec2(sin(a),-cos(a))*l;}`).replace('#include <begin_vertex>',`vec3 transformed=position;
    vB=part<.5?vec3(-1.):part<1.5?cP:part<2.5?cS:part<3.5?cH:cT;float L=abs(limb),sd=sign(limb);
    float per=an.y>2.5?4.2:7.5,cy=fract(uT/per+an.x),up=an.y<.5?0.:smoothstep(.04,.16,cy)*(1.-smoothstep(an.y>2.5?.26:.34,an.y>2.5?.4:.48,cy));
    float talk=sin(uT*.9+an.x*40.)*.5+sin(uT*2.3+an.x*17.)*.25;
    float r=L>2.5||sd>0.?up:max(0.,talk-.45)*.9,s1=mix(.45,.75,r),s2=s1+mix(1.12,2.36,r);vec2 el=vec2(0.,1.4)+fwd(s1,.27),hd=el+fwd(s2,.31);
    if(L>.5&&L<1.5){vec2 q=transformed.xy;if(q.y<.459)q=vec2(.44+q.x,q.y+.42);else q=vec2(0.,.88)+vec2(.88-q.y,q.x);transformed.xy=q;}
    else if(L>1.5&&L<2.5){vec2 q=transformed.xy;if(q.y>1.145)q=vec2(0.,1.4)+rt(q-vec2(0.,1.4),s1);else{float t=clamp((1.15-q.y)/.31,0.,1.);transformed.z*=mix(1.,mix(.8,.3,r),t);q=el+rt(q-vec2(0.,1.15),s2);}transformed.xy=q;}
    else if(L>2.5){if(an.y<.5)transformed=vec3(0.,1.2,0.);else{vec3 q=transformed*(an.y<1.5?vec3(1.):an.y<2.5?vec3(.95,1.9,.95):an.y<3.5?vec3(.16,2.1,.16):vec3(1.25,.35,1.25));q.xy=rt(q.xy,up*(an.y<2.5?.95:.3));transformed=vec3(hd.x+.03,hd.y+.02,.235*mix(.8,.3,up))+q;}}
    if(L<.5||L>1.5){float k=max(0.,transformed.y-.95);transformed.x+=k*(talk*.05+up*.06);transformed.z+=k*sin(uT*.5+an.x*30.)*.05;}
    transformed.y-=.42;`);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vB;').replace('#include <color_fragment>','#include <color_fragment>\nif(vB.x>-.5)diffuseColor.rgb=vB;');};}
  const all=window.R3D_CROWDS=[]; // every mesh of people, for tools/audit/people.js
  function crowd(n,bd=body,mt=mat){const g=bd.clone(),A={};for(const k of['cP','cS','cH','cT','an']){A[k]=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3);g.setAttribute(k,A[k]);}
    const m=new THREE.InstancedMesh(g,mt,n);m.frustumCulled=false;m.castShadow=!small;m.receiveShadow=true;m.count=0;for(let i=0;i<n;i++){m.setMatrixAt(i,Z);m.setColorAt(i,col.set('#fff'));}scene.add(m);all.push(m);
    const put=(a,i,c)=>{col.set(c);a.setXYZ(i,col.r,col.g,col.b);};
    return{m,A,look(i,p){m.setColorAt(i,col.set(p.sh));put(A.cP,i,p.pt);put(A.cS,i,p.sk);put(A.cH,i,p.hr);put(A.cT,i,p.tr||p.sh);},pose(i,x,y,z,a,k,ph,sw,sit=0){OB.position.set(x,y+lift(x,z),z);OB.rotation.set(0,-a,0);OB.scale.setScalar(k);OB.updateMatrix();m.setMatrixAt(i,OB.matrix);A.an.setXYZ(i,ph,sw,sit);},
      dirty(c){m.instanceMatrix.needsUpdate=A.an.needsUpdate=true;if(c)m.instanceColor.needsUpdate=A.cP.needsUpdate=A.cS.needsUpdate=A.cH.needsUpdate=A.cT.needsUpdate=true;}};}

  /* ---------- people on the move ---------- */
  const go=crowd(CAP),slots=[];for(let i=CAP-1;i>=0;i--)slots.push(i);let top=0,fresh=false;
  V.free=p=>{go.m.setMatrixAt(p.slot,Z);slots.push(p.slot);p.slot=-1;};
  const slot=p=>{if(p.slot<0){if(!slots.length)return false;p.slot=slots.pop();go.look(p.slot,p);top=Math.max(top,p.slot+1);fresh=true;}return true;};

  /* ---------- train passengers: positions come from riders.js ---------- */
  const RC=small?90:260,tr=crowd(RC),on=[];let trOn=true;
  function riders(ms,cam){const near=RIDERS_AT.some(q=>Math.hypot(cam.position.x-q[0],cam.position.y,cam.position.z-q[1])<1100);if(near!==trOn)trOn=tr.m.visible=near;if(!near)return;
    let n=0,c=false;for(const o of RIDERS.at(ms)){if(small&&o.p.kk>1.0)continue;if(n>=RC)break;if(on[n]!==o.p){on[n]=o.p;tr.look(n,o.p);c=true;}const q=o.q;if(!q||!q.on)tr.m.setMatrixAt(n++,Z);else tr.pose(n++,q.x,GY+o.z,q.y,q.a,o.p.kk*o.s*q.s,q.ph,Math.max(.05,Math.min(.85,q.mv*.36)));}tr.m.count=n;tr.dirty(c);}
  const RIDERS_AT=[[290,515],[2459,-605]];

  /* ---------- café tables, two or three chairs each, some with an umbrella. The Cappuccino Strip's are in dining.js ---------- */
  const seats=[],tb=[],ch=[],um=[],h=i=>((i*2654435761)>>>0)/4294967296;
  WALKS.t.forEach(([x,z,a,k],i)=>{if(k===0)return;const c=Math.cos(a),s=Math.sin(a),n=h(i)<.35?3:2;tb.push({x,y:Y,z,c:['#5b4636','#d9d4c8','#33383c'][i%3]});
    [[-.72,0,0],[.72,0,Math.PI],[0,-.6,Math.PI/2]].slice(0,n).forEach(([u,v,f],j)=>{const X=x+u*c-v*s,Q=z+u*s+v*c;ch.push({x:X,y:Y,z:Q,a:-(a+f),c:i%2?'#2f3336':'#a8683c'});seats.push([X,Q,a+f,h(i*7+j*13+5)]);});
    if((k===0?h(i+90)<.3:h(i+90)<.5))um.push({x,y:Y,z,a:h(i)*3,c:['#f3efe4','#f3efe4','#8d2f2b','#2f5b49','#e8dcc0'][Math.floor(h(i+40)*5)]});});
  {const k=new K.Kit();k.cyl(0,.7,0,.36,.04,'#ffffff',.36,12).cyl(0,0,0,.03,.7,'#8a8f92',.03,5).cyl(0,0,0,.2,.03,'#8a8f92',.2,8);scene.add(inst(k.geo(),vc,tb));
   const q=new K.Kit();q.box(0,.42,0,.4,.04,.4,'#ffffff').box(-.19,.42,0,.03,.42,.38,'#ffffff');for(const x of[-.17,.17])for(const z of[-.17,.17])q.box(x,0,z,.03,.42,.03,'#9aa0a3');scene.add(inst(q.geo(),vc,ch));
   const u=new K.Kit();u.add(new THREE.CylinderGeometry(.06,1.3,.42,8,1).translate(0,2.5,0),'#ffffff').cyl(0,0,0,.025,2.6,'#c9ccc8',.025,5);if(um.length)scene.add(inst(u.geo(),vc,um));}

  /* ---------- Fremantle Oval: boundary, 50 m arcs, centre square and circles, goal squares, posts and a low white fence ---------- */
  const F=V.field,L=O.L,W=O.W;
  {const g=new K.Kit(),yy=GY+.13,strip=(p,w)=>{const a=[],b=[];p.forEach((q,i)=>{const r=p[Math.max(0,i-1)],t=p[Math.min(p.length-1,i+1)],d=Math.hypot(t[0]-r[0],t[1]-r[1])||1,nx=-(t[1]-r[1])/d*w/2,ny=(t[0]-r[0])/d*w/2;a.push([q[0]+nx,yy,q[1]+ny]);b.push([q[0]-nx,yy,q[1]-ny]);});g.skin(a,b,'#f4f5ee');};
   const arc=(cx,cy,R,a,b,n=40,e=R)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return F(cx+Math.cos(t)*R,cy+Math.sin(t)*e);});
   strip(arc(0,0,L,0,Math.PI*2,120,W),.3);strip(arc(0,0,5,0,Math.PI*2),.2);strip(arc(0,0,1.5,0,Math.PI*2,20),.2);strip([[-25,-25],[25,-25],[25,25],[-25,25],[-25,-25],[25,-25]].map(q=>F(...q)).slice(0,5),.2);
   for(const e of[-1,1]){let m=1.5;while(m>.2&&Math.hypot((L-50*Math.cos(m))/L,50*Math.sin(m)/W)>1)m-=.02;const p=[];for(let i=0;i<=40;i++){const t=-m+2*m*i/40;p.push(F(e*(L-50*Math.cos(t)),50*Math.sin(t)));}strip(p,.25);strip([[e*L,-3.2],[e*(L-9),-3.2]].map(q=>F(...q)),.2);strip([[e*(L-9),-3.2],[e*(L-9),3.2]].map(q=>F(...q)),.2);strip([[e*(L-9),3.2],[e*L,3.2]].map(q=>F(...q)),.2);strip([[e*L,-9.6],[e*L,9.6]].map(q=>F(...q)),.2);}
   const lm=g.mesh(M('#fff',{vertexColors:true,polygonOffset:true,polygonOffsetFactor:-12,polygonOffsetUnits:-36}));lm.castShadow=false;lm.renderOrder=10;scene.add(lm);
   const k=new K.Kit();for(const e of[-1,1])for(const[v,hh]of[[-3.2,12],[3.2,12],[-9.6,8],[9.6,8]]){const p=F(e*L,v);k.cyl(p[0],GY,p[1],.09,hh,'#f6f7f4',.07,8).cyl(p[0],GY,p[1],.24,2.2,'#c8202c',.24,10);}
   const N=150,q=[];for(let i=0;i<N;i++){const t=i/N*Math.PI*2;q.push(F(Math.cos(t)*(L+O.f),Math.sin(t)*(W+O.f)));}
   q.forEach((p,i)=>{const r=q[(i+1)%N];k.cyl(p[0],GY,p[1],.05,1.05,'#eef0ec',.05,5).beam([p[0],GY+1,p[1]],[r[0],GY+1,r[1]],.07,'#f4f5f1').beam([p[0],GY+.55,p[1]],[r[0],GY+.55,r[1]],.05,'#f4f5f1');});scene.add(k.mesh());}
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8).scale(1.5,1,1),M('#b5321f',{roughness:.6}));ball.castShadow=true;ball.visible=false;scene.add(ball);

  /* ---------- people who stay put: at the tables, outside the pubs, round the oval ---------- */
  const st=crowd(STILL),CR=WALKS.c.length/2,SP=WALKS.s.length/3,ov=F(0,0);let skey='',was=0;
  function still(){const S=V.S,ns=S.seat,nb=Math.round(SP*S.stand),nc=Math.min(CR,Math.round(S.crowd*(small?.5:1))),key=[Math.round(ns*40),nb,Math.round(nc/20),V.M.key].join();if(key===skey)return;skey=key;let n=0;const S_=[],wantS=(p,...q)=>S_.push([p,q]);const fan=V.M.on?V.matchAt(V.now()).live:null,ac=fan&&V.KIT[fan.f.away][0];
    let s=6160;const R=Math.random;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647;}; // the same person in the same seat every time
    try{for(const q of seats){const p=V.look(false);if(q[3]<ns)wantS(p,q[0],Y,q[1],q[2],p.k,0,0,1);}
      for(let i=0;i<SP;i++){const p=V.look(true);if(i*7%SP<nb)wantS(p,WALKS.s[i*3]/10,Y,WALKS.s[i*3+1]/10,WALKS.s[i*3+2]/10,p.k,0,.06);}
      for(let i=0;i<nc;i++){const x=WALKS.c[i*2]/10,z=WALKS.c[i*2+1]/10,p=V.look(false);if(Math.random()<.42)p.sh=Math.random()<.7?(Math.random()<.6?'#d6202a':'#ffffff'):ac;wantS(p,x,GY+.08,z,Math.atan2(ov[1]-z,ov[0]-x)+(Math.random()-.5)*.5,p.k,0,.05,0);}}
    finally{Math.random=R;}
    const ok=SPACE.fix('still',S_.map(([p,q])=>[q[0],q[2],q[4]]));S_.forEach(([p,q],i)=>{if(ok[i]&&n<STILL){st.look(n,p);st.pose(n++,...q);}});if(ok.wait)skey='';
    st.m.count=n;st.dirty(true);}
  /* ---------- the Cappuccino Strip: the same share of seats is taken as elsewhere, and only taken places are laid. Waiters walk the aisles. ---------- */
  const CS=CAFES.S,CW=CAFES.W;diners();const cf=crowd(CS.length,dinerBody,dinerMat),wt=crowd(CW.length);let ckey=-1,wOn=0;
  {let s=1978;const R=Math.random;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647;};try{CS.forEach((q,i)=>{const p=V.look(false),hd=K.cafe.hold[i];p.tr=hd[1];cf.look(i,p);q.k=.97+(p.k-1)*.4;});CW.forEach((q,i)=>{const p=V.look(false);p.sh=i%2?'#f4f4f0':'#1d2024';p.pt='#1d2024';wt.look(i,p);q.k=p.k;});}finally{Math.random=R;}
   cf.dirty(true);wt.dirty(true);cf.m.count=CS.length;}
  function cafes(){const ns=Math.min(.94,V.S.seat*1.4),key=Math.round(ns*60);if(key===ckey)return;ckey=key;const sat=CS.filter(q=>q.r<ns),ok=SPACE.fix('cafes',sat.map(q=>[q.x,q.y,q.k])),here=CS.map(q=>q.r<ns&&ok[sat.indexOf(q)]);if(ok.wait)ckey=-1;CS.forEach((q,i)=>{if(here[i])cf.pose(i,q.x,Y+q.h,q.y,q.a,q.k,q.r*7.31%1,K.cafe.hold[i][0],1);else cf.m.setMatrixAt(i,Z);});cf.dirty(true);K.cafe.serve(here);wOn=ns>.08?CW.length:0;wt.m.count=wOn;}
  function waiters(){if(!wOn)return;CW.forEach((w,i)=>{const dx=w.q[0]-w.p[0],dy=w.q[1]-w.p[1],l=Math.hypot(dx,dy),go=l/.85,st=5,C=2*(go+st),t=(uT.value+i*9.7)%C,back=t>=C/2,u=t%(C/2),mv=u<go,f=Math.min(1,u/go),e=back?1-f:f,a=Math.atan2(dy,dx)+(back?Math.PI:0)+(mv?0:Math.PI*Math.min(1,Math.max(0,u-go-st+1)));const q=SPACE.want(w,w.p[0]+dx*e,w.p[1]+dy*e,a,w.k,0,.5);if(q.on)wt.pose(i,q.x,Y+w.h,q.y,q.a,w.k*q.s,q.ph,Math.max(.03,Math.min(.85,q.mv*.36)));else wt.m.setMatrixAt(i,Z);});wt.dirty(false);}
  let shown=true;
  return{crowd,meshes:[go.m,st.m,tr.m,cf.m,wt.m,ball],height:Y,riders,
    draw(dt,cam,far){const vis=far<1700;if(vis!==shown){shown=vis;go.m.visible=st.m.visible=cf.m.visible=wt.m.visible=vis;}if(!vis){ball.visible=false;return;}
      const put=(p,y,k,sit=0)=>{if(!slot(p))return;const q=p.q;if(!q||!q.on){go.m.setMatrixAt(p.slot,Z);return;}go.pose(p.slot,q.x,y,q.y,q.a,p.k*k*q.s,q.ph,Math.min(.85,q.mv*.36),sit&&q.lag<.15?1:0);}; // where they are comes from personal-space.js
      for(const g of V.L){const k=g.g*(2-g.g);for(const p of g.mem)put(p,Y+(g.L&&g.L.i===1&&g.L.l.road?.06:0),k);}
      for(const p of BUSPAX.L)put(p,Y+(p.st==='on'||p.st==='off'||p.st==='step'?.03+.4*(p.up||0):0),p.g*(2-p.g),p.sit);
      // to and from parked cars, and getting in and out of them (parking.js)
      for(const s of PARKING.S)for(const p of s.grp){if(!p.io||p.gone){if(p.gone){if(p.slot>=0)go.m.setMatrixAt(p.slot,Z);}else put(p,Y,1);continue;}if(!slot(p))continue;const e=inCar(s,p);go.pose(p.slot,e[0],Y+e[2],e[1],e[3],p.k,0,0,e[4]);}
      for(const p of V.M.pl)put(p,GY+.1,p.off?0:1);
      ball.visible=!!V.M.ball;if(V.M.ball){ball.position.set(V.M.ball[0],GY+.1+V.M.ball[2]+lift(V.M.ball[0],V.M.ball[1]),V.M.ball[1]);ball.rotation.z+=dt*9;}
      go.m.count=top;go.dirty(fresh);fresh=false;uT.value=(uT.value+dt)%5040;waiters();if((was+=dt)>.5){was=0;still();cafes();}},
    refresh(){still();cafes();}};
}
