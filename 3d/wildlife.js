/* Bodies for the sea birds and marine life in the 3D view. wildlife.js moves them. Everything is built nose along +x at real size, then enlarged a little so it reads from the ground (E, and the scales below).
   The sea is a solid flat surface, so what is under it is shown as a dark shape on the surface that fades with depth. Splashes and blows are short-lived and tied to an animal: there are no wakes. */
export function makeWildlife({THREE,K,GY,scene,small,lift}){
  const {Kit,vc}=K,root=new THREE.Group();root.name='wildlife';scene.add(root);const C=c=>new THREE.Color(c),TAU=Math.PI*2;
  const mat=(o={})=>new THREE.MeshStandardMaterial({color:'#fff',vertexColors:true,roughness:.75,...o});
  /* smooth body through elliptical sections [x, half width, bottom, top]; paint(u along 0..1, s height -1..1) gives the colour */
  function loft(S,paint,n=14,sub=4){const P=[],Q=[],I=[],R=[];for(let i=0;i<S.length-1;i++)for(let k=0;k<sub;k++){const t=k/sub,a=S[Math.max(0,i-1)],b=S[i],c=S[i+1],d=S[Math.min(S.length-1,i+2)];R.push(b.map((_,j)=>j?.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t):b[0]+(c[0]-b[0])*t));}R.push(S[S.length-1]);
    R.forEach((r,i)=>{for(let k=0;k<n;k++){const a=k/n*TAU,s=Math.sin(a);P.push(r[0],(r[2]+r[3])/2+s*(r[3]-r[2])/2,Math.cos(a)*Math.max(.001,r[1]));C(paint((r[0]-S[0][0])/(S[S.length-1][0]-S[0][0]),s)).toArray(Q,Q.length);}});
    for(let i=0;i<R.length-1;i++)for(let k=0;k<n;k++){const a=i*n+k,b=i*n+(k+1)%n,c=a+n,d=b+n;I.push(a,b,c,b,d,c);}
    for(const e of[0,R.length-1])for(let k=1;k<n-1;k++)e?I.push(e*n,e*n+k,e*n+k+1):I.push(0,k+1,k);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Q,3));g.setIndex(I);g.computeVertexNormals();return g.toNonIndexed();}
  const join=(k,...g)=>{k.g.push(...g);return k.geo();};
  // thin fin: outline points in 3D, a little thickness from the two shaded faces
  const fin=(k,p,c)=>k.face(p,c);

  /* ---------- birds: one drawing call a species for those in the air, one for those at rest ---------- */
  const E={gull:2.1,tern:1.7,fairy:2.1,corm:1.4,pel:1.25},N=k=>Math.max(1,WILD.birds.length?WILD.birds.filter(b=>b.sp===k).length:40);
  const SPEC={gull:{L:.42,S:.95,c:.16,w:'#aeb6bc',tip:'#17191b',bill:'#c4321f',leg:'#c4321f',head:'#ffffff',tail:'#ffffff',b:.065},tern:{L:.46,S:1.12,c:.125,w:'#a4adb5',tip:'#6b757d',bill:'#e8bf2c',leg:'#17191b',cap:'#17191b',tail:'#b4bcc3',fork:1,b:.055},fairy:{L:.25,S:.52,c:.08,w:'#c0c8ce',tip:'#8a949c',bill:'#ee9a22',leg:'#ee9a22',cap:'#17191b',tail:'#eef1f2',fork:1,b:.032},
    corm:{L:.75,S:1.2,c:.2,w:'#1d2225',tip:'#15181a',bill:'#c9c2a4',leg:'#17191b',back:'#1d2225',tail:'#15181a',long:1,b:.075},pel:{L:1.5,S:2.4,c:.4,w:'#f6f5f0',tip:'#1a1d1f',bill:'#e7b3a4',leg:'#6c7780',tail:'#1a1d1f',big:1,b:.16}};
  function flying(s){const k=new Kit(),L=s.L,b=s.b,h=L/2,paint=(u,y)=>s.back?(y>-.15||u>.93?s.back:'#f4f5f2'):s.cap&&u<.2&&y>.15?s.cap:'#ffffff';
    const nose=s.long?h*1.05:h*.86,body=loft(s.long?[[nose,b*.32,-.01,b*.62],[nose*.86,b*.45,-.03,b*.7],[nose*.6,b*.34,-.04,b*.4],[h*.35,b*.85,-b*.8,b*.75],[-h*.1,b,-b,b*.85],[-h*.7,b*.4,-b*.3,b*.5]]:[[nose,b*.3,0,b*.55],[nose*.86,b*.62,-b*.35,b*.85],[h*.5,b*.72,-b*.6,b*.8],[h*.1,b,-b,b*.85],[-h*.45,b*.7,-b*.6,b*.65],[-h*.8,b*.2,b*.05,b*.35]],paint,10,3);
    if(s.big){k.beam([nose,b*.3,0],[nose+.42,-.05,0],.07,s.bill,.06).beam([nose,b*.05,0],[nose+.36,-.1,0],.05,'#efc7a8',.09);}else k.beam([nose*.97,b*.3,0],[nose+L*(s.cap?.17:.11),b*.12,0],b*.2,s.bill,b*.26);
    const y=b*.55,T=-h*.7;if(s.fork)for(const e of[-1,1])fin(k,[[T+.03*L,y*.6,0],[T-L*.12,y*.6,0],[T-L*.4,y*.6,e*L*.13],[T,y*.6,e*b*.7]],s.tail);else fin(k,[[T+.05*L,y*.5,-b*.5],[T-L*.2,y*.5,-b*(s.long?.8:1.05)],[T-L*.2,y*.5,b*(s.long?.8:1.05)],[T+.05*L,y*.5,b*.5]],s.tail);
    const W=s.S/2,c=s.c,q=s.big?.9:1;for(const e of[-1,1]){const z=v=>e*v*W;fin(k,[[c*.62,y,0],[c*.95,y,z(.4)],[c*.78,y,z(.5)],[-c*.38*q,y,z(.5)],[-c*.5,y,z(.25)],[-c*.52,y,0]],s.big?'#f6f5f0':s.w);fin(k,[[c*.78,y,z(.5)],[c*.1,y,z(.8)],[-c*.52,y,z(.8)],[-c*.38*q,y,z(.5)]],s.big?s.tip:s.w);fin(k,[[c*.1,y,z(.8)],[-c*.75,y,z(1)],[-c*.95,y,z(.97)],[-c*.52,y,z(.8)]],s.tip);
      if(s.big)fin(k,[[-c*.38,y+.004,z(.12)],[-c*.38,y+.004,z(.5)],[-c*.52,y+.004,z(.5)],[-c*.56,y+.004,z(.12)]],s.tip);}
    return join(k,K.strip(body));}
  function resting(s){const k=new Kit(),L=s.L,b=s.b*1.12,h=L/2,g=s.big?.12:s.long?.05:L*.26,paint=(u,y)=>s.back?(y>-.2||u<.5?s.back:'#f4f5f2'):'#ffffff',up=s.long||s.big; // feet at y = 0
    const body=loft(up&&s.long?[[h*.3,b*.8,g+b*1.6,g+b*3.4],[0,b,g+b*.4,g+b*2.9],[-h*.5,b*.6,g+b*.1,g+b*1.5],[-h*.95,b*.2,g,g+b*.3]]:[[h*.62,b*.5,g+b*.7,g+b*1.7],[h*.35,b*.95,g,g+b*2.1],[-h*.15,b,g,g+b*2],[-h*.7,b*.4,g+b*.7,g+b*1.6]],paint,10,3);
    const H=s.long?[h*.55,g+b*5.4]:s.big?[h*.6,g+b*4.6]:[h*.72,g+b*2.55],r=b*(up?.5:.62);k.beam([h*(s.long?.25:.45),g+b*(s.long?3:1.4),0],[H[0],H[1],0],b*(up?.6:1),s.back||'#ffffff',b*(up?.6:1));k.ball(H[0],H[1],0,r,s.back||'#ffffff',1,8);if(s.cap)k.ball(H[0]-r*.12,H[1]+r*.3,0,r*.96,s.cap,.85,8);
    if(s.big)k.beam([H[0]+r*.6,H[1],0],[H[0]+.36,H[1]-.3,0],.08,s.bill,.08);else k.beam([H[0]+r*.7,H[1],0],[H[0]+r+L*(s.cap?.16:.1),H[1]-r*.35,0],b*.2,s.bill,b*.26);
    if(s.long)for(const e of[-1,1]){fin(k,[[h*.2,g+b*2.9,e*b*.6],[h*.35,g+b*3.1,e*.3],[-h*.05,g+b*2.5,e*.52],[-h*.1,g+b*1.1,e*.46],[-h*.1,g+b*.9,e*.2],[0,g+b*1.4,e*b*.6]],s.w);} // wings hung out to dry
    else for(const e of[-1,1])fin(k,[[h*.3,g+b*1.5,e*b*1.02],[0,g+b*2,e*b*.7],[-h*1.05,g+b*1.5,e*b*.12],[-h*.9,g+b*1.05,e*b*.3],[-h*.1,g+b*.6,e*b*1.06]],s.big?s.tip:s.w);
    if(!s.big)for(const e of[-1,1])k.beam([0,0,e*b*.45],[-.01,g+b*.3,e*b*.45],L*.03,s.leg);return join(k,K.strip(body));}
  // wings beat in the vertex shader: aF is how far up they are, bent more towards the tip
  const wing=s=>{const m=mat({side:THREE.DoubleSide});m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aF;').replace('#include <begin_vertex>','#include <begin_vertex>\n{float w=max(0.,abs(transformed.z)-'+(s.b*.9).toFixed(3)+'),q=w/'+(s.S/2).toFixed(3)+';transformed.y+=w*(aF.x+aF.y*q);transformed.z*=1.-.16*abs(aF.x+aF.y)*q;}');};m.customProgramCacheKey=()=>'wing'+s.S;return m;};
  const O=new THREE.Object3D(),flock={};O.rotation.order='YZX';
  function birdMeshes(){for(const k in SPEC){const n=N(k),s=SPEC[k],g=flying(s),f=new THREE.InstancedBufferAttribute(new Float32Array(n*2),2);g.setAttribute('aF',f);const a=new THREE.InstancedMesh(g,wing(s),n),r=new THREE.InstancedMesh(resting(s),mat({side:THREE.DoubleSide}),n);a.frustumCulled=r.frustumCulled=false;r.castShadow=!small;a.count=r.count=0;root.add(a,r);flock[k]={a,r,f};}}

  /* ---------- marine life ---------- */
  const count=(dark,mid,pale)=>(u,s)=>s>.1?dark:s>-.35?mid:pale;
  function dolphin(){const k=new Kit(),c=count('#5d6a73','#87949c','#d9dedd');const g=loft([[1.3,.035,-.05,.02],[1.12,.06,-.09,.05],[.99,.14,-.15,.17],[.7,.21,-.23,.24],[.2,.255,-.27,.28],[-.35,.19,-.2,.22],[-.85,.08,-.09,.12],[-1.15,.035,-.03,.05]],c);
    fin(k,[[.16,.24,0],[-.02,.44,0],[-.24,.53,0],[-.17,.38,0],[-.18,.22,0]],'#535f68');for(const e of[-1,1]){fin(k,[[.62,-.12,e*.17],[.42,-.24,e*.42],[.24,-.28,e*.5],[.36,-.14,e*.18]],'#57646c');fin(k,[[-1.06,.01,0],[-1.25,.01,e*.18],[-1.42,.01,e*.36],[-1.27,.01,e*.06],[-1.22,.01,0]],'#57646c');}return join(k,K.strip(g));}
  function shark(){const k=new Kit(),c=count('#5f6a70','#7d888d','#eceeec');const g=loft([[2.25,.05,-.02,.1],[2,.22,-.16,.24],[1.4,.4,-.38,.42],[.6,.48,-.48,.52],[-.4,.38,-.36,.42],[-1.4,.17,-.12,.2],[-1.95,.07,-.01,.12]],c);
    fin(k,[[.55,.46,0],[.12,.98,0],[-.12,1.16,0],[-.1,.8,0],[-.22,.4,0]],'#566168');fin(k,[[-1.8,.08,0],[-2.2,.62,0],[-2.52,1.02,0],[-2.3,.4,0],[-2.25,.06,0],[-2.42,-.5,0],[-2.1,-.24,0]],'#5b666c');for(const e of[-1,1])fin(k,[[1.05,-.2,e*.38],[.55,-.4,e*1.05],[.2,-.46,e*1.35],[.4,-.24,e*.42]],'#5f6a70');return join(k,K.strip(g));}
  function whale(){const k=new Kit(),D='#2f3940',c=(u,s)=>s>-.3||u>.62?D:u<.5?'#c9cfcf':'#7b868b';const g=loft([[6.6,.35,-.5,.15],[6.1,.85,-1,.42],[4.6,1.25,-1.45,.78],[2.6,1.55,-1.65,1.25],[.4,1.6,-1.5,1.4],[-2,1.15,-.95,1.1],[-4.4,.5,-.4,.62],[-6.2,.2,-.14,.24]],c,20,5);
    fin(k,[[-1.3,1.12,0],[-1.8,1.5,0],[-2.35,1.62,0],[-2.35,1.3,0],[-2.8,.85,0]],D);for(let i=0;i<4;i++)k.ball(-3.3-i*.5,.86-i*.12,0,.1,D,1,6);for(const[x,z]of[[6,.35],[5.6,.55],[5.2,.3],[4.8,.6]])for(const e of[-1,1])k.ball(x,.42+(6-x)*.17,e*z,.09,'#55616a',1,6);
    for(const e of[-1,1]){// long flippers, white below, and the scalloped flukes
      const F=[[3.3,-.75,e*1.35],[3.35,-1.05,e*2.4],[2.7,-1.3,e*3.8],[1.7,-1.45,e*4.9],[1.6,-1.4,e*4.6],[1.9,-1.15,e*3],[2.2,-.8,e*1.5]];fin(k,F,'#e2e6e5');fin(k,F.map(q=>[q[0],q[1]+.06,q[2]]),'#58646b');
      const T=[[-6,.05,0],[-6.3,.05,e*.55],[-6.9,.1,e*1.5],[-7.65,.16,e*2.35],[-7.55,.12,e*1.5],[-7.35,.08,e*.75],[-7.1,.05,0]];fin(k,T,'#dfe4e3');fin(k,T.map(q=>[q[0],q[1]+.05,q[2]]),D);}
    return join(k,K.strip(g));}
  function sealion(){const k=new Kit(),B='#8b6a48',P='#c9ad84',c=(u,s)=>u<.22&&s>-.2?P:s<-.45?'#a98660':B;const g=loft([[1.16,.05,.74,.84],[1.02,.13,.68,.96],[.84,.16,.6,1],[.6,.24,.3,.92],[.25,.34,.04,.74],[-.3,.3,.02,.52],[-.85,.14,.02,.26],[-1.1,.06,.02,.12]],c);
    for(const e of[-1,1]){k.ball(1.05,.88,e*.105,.022,'#101214',1,6);fin(k,[[.5,.3,e*.26],[.42,.03,e*.62],[.16,.02,e*.68],[.2,.16,e*.3]],'#4d3a28');fin(k,[[-.95,.08,e*.06],[-1.3,.03,e*.28],[-1.42,.03,e*.12],[-1.1,.05,0]],'#4d3a28');}k.ball(1.18,.8,0,.035,'#17191b',1,6);return join(k,K.strip(g));}
  const geo={dolphin:dolphin(),shark:shark(),whale:whale(),sealion:sealion()},SC={dolphin:1.4,shark:1.35,whale:1.2,sealion:1.25,ray:1.4},skin=mat({roughness:.38,side:THREE.DoubleSide});
  const shapeGeo={};for(const k in WSHAPE){const s=new THREE.Shape(WSHAPE[k].map(q=>new THREE.Vector2(q[0],-q[1])));shapeGeo[k]=new THREE.ShapeGeometry(s).rotateX(-Math.PI/2);}
  const live=new Map(),shade=()=>new THREE.MeshBasicMaterial({color:'#071a24',transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-12});
  function body(a){const g={};if(geo[a.k]){g.m=new THREE.Mesh(geo[a.k],skin);g.m.castShadow=true;g.m.rotation.order='YZX';root.add(g.m);}if(!a.land){g.s=new THREE.Mesh(shapeGeo[a.k],shade());g.s.renderOrder=2;root.add(g.s);}return g;}

  /* ---------- splashes and blows ---------- */
  // soft round points, bright by day and dim at night, each with its own size and strength
  const NP=small?170:320,pp=new Float32Array(NP*3),pq=new Float32Array(NP*2),pg=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(pp,3)).setAttribute('q',new THREE.BufferAttribute(pq,2));
  const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:800},c:{value:new THREE.Color('#fff')}},vertexShader:'attribute vec2 q;varying float a;uniform float h;void main(){a=q.y;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(q.x*h/-p.z,1.,220.);}',fragmentShader:'varying float a;uniform vec3 c;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c,a*smoothstep(1.,.15,r));\n#include <colorspace_fragment>\n}'});
  const drops=new THREE.Points(pg,pm);drops.frustumCulled=false;drops.renderOrder=4;root.add(drops);
  const h1=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v);};
  let made=false;
  return{root,sync(t,cam,h){
    if(!made){if(!WILD.birds.length)return;made=true;birdMeshes();}
    // birds further than about a kilometre and a half are under a pixel
    for(const k in flock){flock[k].na=flock[k].nr=0;}
    for(const b of WILD.birds){if(b.z<-2.35||WILD.gone(b))continue;const q=flock[b.sp];const D=Math.hypot(b.x-cam.position.x,b.y-cam.position.z,b.z-cam.position.y);if(D>1900)continue;const e=E[b.sp]*Math.max(1,Math.min(b.st==='sit'?1.5:2.3,D/90)); // far-off birds are drawn larger, or they would be lost
      if(b.st==='sit'){O.position.set(b.x,GY+LIFT(b.x,b.y)+b.z-(b.seat[3]?SPEC[b.sp].b*(b.sp==='pel'?1.1:1.9)*e:0),b.y);O.rotation.set(0,-b.a,0);O.scale.setScalar(e);O.updateMatrix();q.r.setMatrixAt(q.nr++,O.matrix);}
      else{const s=Math.sin(b.ph),amp=b.beat*(b.sp==='pel'?.42:.62);O.position.set(b.x,GY+LIFT(b.x,b.y)+b.z-s*.05*b.beat*e,b.y);O.rotation.set(b.bank,-b.a,b.pitch);O.scale.setScalar(e);O.updateMatrix();q.a.setMatrixAt(q.na,O.matrix);const dive=b.st==='dive';q.f.setXY(q.na++,dive?.9:.1+s*amp,dive?.5:-.14+.45*Math.sin(b.ph-.9)*amp);}}
    for(const k in flock){const q=flock[k];q.a.count=q.na;q.r.count=q.nr;q.a.instanceMatrix.needsUpdate=q.r.instanceMatrix.needsUpdate=q.f.needsUpdate=true;}
    for(const a of WILD.animals){let g=live.get(a);if(!g)live.set(a,g=body(a));const e=SC[a.k]*a.sc,deep={whale:8*a.sc,ray:3}[a.k]||3.4;
      if(g.m){g.m.visible=a.land||a.z>-(a.k==='whale'?8:1.6)*a.sc;g.m.position.set(a.x,(a.land?GY:lift?lift(a.x,a.y):0)+a.z,a.y);g.m.rotation.set(a.r,-a.a+(a.land?.12*Math.sin(t*.23+a.ph):0),a.p+(a.land?.03*Math.sin(t*.9+a.ph):0));g.m.scale.setScalar(e);}
      if(g.s){const o=a.z>deep*.3?0:.5*Math.max(0,1+Math.min(0,a.z)/deep);g.s.visible=o>.01;g.s.material.opacity=o;const p=Math.cos(a.p);g.s.position.set(a.x,lift?lift(a.x,a.y)+.15:.05,a.y);g.s.rotation.y=-a.a;g.s.scale.set(e*Math.max(.25,p),1,e*(a.k==='ray'?1+.1*Math.sin(t*2.6+a.sc*9):1));}}
    live.forEach((g,a)=>{if(!WILD.animals.includes(a)){for(const m of[g.m,g.s])if(m)root.remove(m);if(g.s)g.s.material.dispose();live.delete(a);}});
    let n=0;const put=(x,y,z,r,o)=>{if(n>=NP||r<.01||o<.01)return;pp[n*3]=x;pp[n*3+1]=y;pp[n*3+2]=z;pq[n*2]=r*2;pq[n*2+1]=o;n++;};
    for(const s of WILD.splashes){const m=Math.round(12+s.s*(small?8:16)),u=s.t/1.5;for(let i=0;i<m;i++){const a=i*2.4+s.k*6,v=(.3+h1(i+s.k*99))*(.9+s.s*.8),up=1.6+Math.sqrt(s.s)*4*Math.pow(h1(i*3+s.k*7),.7),y=up*s.t-5*s.t*s.t;put(s.x+Math.cos(a)*v*s.t,Math.max(.1,y),s.y+Math.sin(a)*v*s.t,(.12+.34*Math.sqrt(s.s)*h1(i*7+1))*(1+u*(y<.1?1.6:.6)),.8*(1-u)*(y<.1?.55:1));}}
    for(const s of WILD.puffs){const u=s.t/3.2;for(let i=0;i<26;i++){const q=(i+1)/26,y=5.2*s.s*q*Math.min(1,s.t*2.6),w=(.1+.75*q*(.35+u))*s.s;put(s.x+(h1(i)-.5)*w*1.7+u*1.8,.8+y*(1-.2*u),s.y+(h1(i+40)-.5)*w*1.7,w*(1.1+u*.6),.42*(1-u)*Math.min(1,s.t*6));}}
    pg.setDrawRange(0,n);if(n)pg.attributes.position.needsUpdate=pg.attributes.q.needsUpdate=true;pm.uniforms.h.value=h;pm.uniforms.c.value.set('#f3f9fb').multiplyScalar(.3+.7*env.day);}};
}
