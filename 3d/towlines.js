/* The lines between the tugs and the ships: heaving line, messenger, towline, winch drum and the crew who handle them.
   The page decides the stage (t.ln, see "towlines" in map/index.html); this file moves the rope. Where a line goes aboard comes from tugPoints() in vessels.js.
   Rope: the span between the ship's chock and the tug's staple is a chain of points with weight, stepped with Verlet integration. It cannot stretch, it can go slack, it lies against the hull, rests on the tug's deck and floats. One rope is made of three: arc length from the chock says which part is where,
   so as the winch hauls, the join slides up and the heavy towline sags below the light messenger by itself.
   Sizes: towline 88 mm (MAIB report 15/2022, Svitzer Mercurius), messenger 24 mm, heaving line 10 mm. Weights per metre are estimates. */
import {makeWalkers} from './walkers.js?v=2';
export function makeTowlines({THREE,K,scene,small,crowd,hb,tugM}){
  const N=small?20:30,RS=6,MAXP=2*N+8,G=9.81,V3=THREE.Vector3,{Kit,tex}=K,PI=Math.PI,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k,sm=k=>{k=cl(k,0,1);return k*k*(3-2*k);};
  const HEAVE={r:.005,m:.3,px:.00036,c:new THREE.Color('#ef7d2c')},MESS={r:.012,m:.7,px:.00046,c:new THREE.Color('#8ccdf0')},TOW={r:.044,m:2,px:.0007,c:new THREE.Color('#ddd3b4')};
  const DRUM=[9.2,4.75,.62],STAPLE=[12.2,5.32,0],deckY=x=>{const u=(x+14.5)/29;return 3.5+(u>.78?1.8*((u-.78)/.22)**2:0);};
  const braid=tex(32,64,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.strokeStyle='rgba(70,60,40,.5)';g.lineWidth=5;for(let i=-3;i<6;i++){g.beginPath();g.moveTo(-4,i*22);g.lineTo(w+4,i*22+w);g.stroke();g.beginPath();g.moveTo(-4,i*22+w);g.lineTo(w+4,i*22);g.stroke();}});
  const ropeM=new THREE.MeshStandardMaterial({color:'#fff',vertexColors:true,map:braid,roughness:.9}),eyeM=new THREE.MeshStandardMaterial({color:TOW.c,roughness:.9}),fistM=new THREE.MeshStandardMaterial({color:'#ef7d2c',roughness:.8});
  /* winch drum with its turns of rope */
  const drumG=(()=>{const k=new Kit(),p=[];for(let i=0;i<=44;i++){const z=-1.12+i*2.24/44;p.push(new THREE.Vector2(DRUM[2]-.05+.05*Math.abs(Math.sin(i*PI/2)),z));}k.add(new THREE.LatheGeometry(p,20).rotateX(PI/2),'#ddd3b4');
    for(const s of[-1.16,1.16]){k.add(new THREE.CylinderGeometry(.92,.92,.09,20).rotateX(PI/2).translate(0,0,s),'#4b565d');for(let i=0;i<4;i++)k.box(Math.cos(i*PI/2)*.74,Math.sin(i*PI/2)*.74-.06,s+Math.sign(s)*.06,.12,.12,.05,'#d9b33a');}
    for(let i=-9;i<=9;i++)k.add(new THREE.TorusGeometry(DRUM[2],.046,5,20).translate(0,0,i*.118),i%2?'#d2c7a6':'#e2d9bd');return k.geo();})();
  const drums=tugM.map(g=>{const m=new THREE.Mesh(drumG,K.vc);m.position.set(DRUM[0],DRUM[1],0);m.castShadow=true;g.add(m);return m;});
  const eyeG=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length:14},(_,i)=>{const a=i/14*2*PI;return new V3(Math.cos(a)*.78,0,Math.sin(a)*.27*(1-.35*Math.cos(a)));}),true),30,.044,6,true);
  const lines=tugM.map(()=>{const g=new THREE.BufferGeometry(),A={};for(const[k,n]of[['position',3],['normal',3],['color',3],['uv',2]]){A[k]=new THREE.BufferAttribute(new Float32Array(MAXP*(RS+1)*n),n);A[k].setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,A[k]);}
    const ix=[];for(let i=0;i<MAXP-1;i++)for(let j=0;j<RS;j++){const a=i*(RS+1)+j,b=a+RS+1;ix.push(a,b,a+1,a+1,b,b+1);}g.setIndex(ix);
    const m=new THREE.Mesh(g,ropeM),eye=new THREE.Mesh(eyeG,eyeM),fist=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),fistM);for(const q of[m,eye,fist]){q.frustumCulled=false;q.visible=false;q.castShadow=true;scene.add(q);}
    return{m,A,eye,fist,p:new Float32Array(N*3),q:new Float32Array(N*3),L:0,out:0,on:false,T:new V3(),B:new V3(),T0:new V3(),B0:new V3(),free:false};});
  const meshes=lines.flatMap(l=>[l.m,l.eye,l.fist]);

  /* ---------- the crew: two linesmen on the ship, one deckhand on the tug ---------- */
  const {LOOK}=makeWalkers(),CREW=small?9:18,C=crowd(CREW),who=tugM.map(()=>null),mk=k=>({p:null,look:LOOK[k](),d:0,mv:0,a:0});let cn=0;const shown=new Array(CREW).fill(null);let dirty=false;
  const inv=new THREE.Matrix4(),invT=new THREE.Matrix4(),v=new V3(),w=new V3(),tan=new V3(),sd=new V3(),up=new V3(),e1=new V3(),mat=new THREE.Matrix4();
  // stand: walk to a place in the hull's own frame, then face a way with the arms as given (0 down, -.3 held forward, -1 up)
  function stand(o,ship,x,y,z,face,arm,dt,root,a,haul=0){if(!o.p)o.p=[x,z];const dx=x-o.p[0],dz=z-o.p[1],d=Math.hypot(dx,dz),m=Math.min(d,1.7*dt);o.mv=d>.06;if(o.mv){o.p[0]+=dx/d*m;o.p[1]+=dz/d*m;o.d+=m;}
    const want=o.mv?Math.atan2(dz,dx):face,q=Math.atan2(Math.sin(want-o.a),Math.cos(want-o.a));o.a+=q*Math.min(1,dt*7);if(cn>=CREW)return;
    const h=typeof y==='function'?y(o.p[0]):y,s=SPACE.want(o,o.p[0],o.p[1],o.a,o.look.k,h,.45,ship);if(!s.on)return;const go=s.mv>.1,lean=go?0:haul;v.set(s.x-Math.cos(s.a)*lean,h,s.y-Math.sin(s.a)*lean).applyMatrix4(root.matrix);if(shown[cn]!==o){shown[cn]=o;C.look(cn,o.look);dirty=true;}C.pose(cn++,v.x,v.y,v.z,a+s.a,o.look.k*s.s,s.ph,go?Math.min(.85,s.mv*.36):.04,go?0:arm);}
  function people(i,t,s,pt,sr,dt){const l=t.ln,st=l?l.st:'',k=l?l.k:0,o=who[i]||(who[i]={a:mk('deck'),b:mk('deck'),c:mk('port')}),e=pt.e,R=tugM[i];
    const pull=Math.sin(simT*5.2)*.09;
    if(!pt.shut){const z=e*(pt.hw-.62),gone=t.ph==='back'||!l&&(t.ph==='shift'||t.ph==='push'||t.ph==='slip'),far=gone||st==='fast'||st==='ease';
      const busy=st==='heave'||st==='haul'||st==='lower',arm=st==='throw'?(k<.3?-.3:k<.5?-1:-.3):busy||st==='bend'?-.3:0;
      if(pt.aft){stand(o.a,s,pt.x+(far?2.4:.8),pt.y,e*.85,PI,arm,dt,sr,s.a||0,st==='heave'?pull:0);stand(o.b,s,pt.bx,pt.y,e*(pt.bz+(st==='eye'||st==='lift'?.75:1.3)),-e*PI/2,st==='eye'||st==='lift'||busy?-.3:0,dt,sr,s.a||0,busy?-pull:0);}
      else{stand(o.a,s,pt.x+(gone?5.5+9*(pt.g<0):far?5.5:.95),pt.y,z,e*PI/2,arm,dt,sr,s.a||0,st==='heave'?pull:0);
      stand(o.b,s,gone?pt.x-15:far?pt.x-6.5:pt.bx-(st==='eye'||st==='lift'?.75:1.3),pt.y,z,st==='eye'||st==='lift'?0:e*PI/2,st==='eye'||st==='lift'||busy?-.3:0,dt,sr,s.a||0,busy?-pull:0);}}
    const fwd=st==='bend'||st==='heave'&&k<.35||st==='tail';
    stand(o.c,t,fwd?11.35:7.3,deckY,fwd?1.5:2.5,fwd?(st==='bend'?-1.9:-.35):-.25,fwd?-.3:st==='lower'||st==='haul'?-.3:0,dt,R,t.a,st==='tail'?pull:0);}

  /* ---------- rope ---------- */
  const at=(o,x,y,z,m)=>o.set(x,y,z).applyMatrix4(m);
  function lay(l,sag){for(let i=0;i<N;i++){const f=i/(N-1),j=i*3;l.p[j]=l.q[j]=mix(l.T.x,l.B.x,f);l.p[j+1]=l.q[j+1]=mix(l.T.y,l.B.y,f)-sag*4*f*(1-f);l.p[j+2]=l.q[j+2]=mix(l.T.z,l.B.z,f);}}
  const kindAt=(l,s)=>s<l.a1?HEAVE:s<l.a2?MESS:TOW;
  function step(l,h,pt,sr,tr,wave,wind){const p=l.p,q=l.q,n=N-1,rest=l.L/n;
    for(let i=0;i<N;i++){if(i===0&&!l.free||i===n)continue;const j=i*3,kd=kindAt(l,i*rest),d=kd===TOW?.992:.984,wa=kd===HEAVE?.5:kd===MESS?.2:.03;
      for(let c=0;c<3;c++){const x=p[j+c],a=c===1?-G:c===0?wind[0]*wa:wind[1]*wa;p[j+c]=x+(x-q[j+c])*d+a*h*h;q[j+c]=x;}}
    const pin=()=>{if(!l.free){p[0]=l.T.x;p[1]=l.T.y;p[2]=l.T.z;}const j=n*3;p[j]=l.B.x;p[j+1]=l.B.y;p[j+2]=l.B.z;};pin();
    for(let it=0;it<(small?22:36);it++){for(let u=0;u<n;u++){const i=it%2?n-1-u:u,a=i*3,b=a+3,dx=p[b]-p[a],dy=p[b+1]-p[a+1],dz=p[b+2]-p[a+2],d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,f=d>rest?1:.12;
        let wa=i===0&&!l.free?0:1/kindAt(l,i*rest).m,wb=i+1===n?0:1/kindAt(l,(i+1)*rest).m;const s=wa+wb;if(!s)continue;const c=(d-rest)/d*f/s;wa*=c;wb*=c;p[a]+=dx*wa;p[a+1]+=dy*wa;p[a+2]+=dz*wa;p[b]-=dx*wb;p[b+1]-=dy*wb;p[b+2]-=dz*wb;}}
    // no point can be further from an end than the length of rope between them: keeps a loaded line straight
    for(let i=1;i<n;i++)for(const g of l.free?[n]:[0,n]){const j=i*3,m=g*3,R=Math.abs(i-g)*rest,dx=p[j]-p[m],dy=p[j+1]-p[m+1],dz=p[j+2]-p[m+2],d=Math.hypot(dx,dy,dz);if(d>R){const c=R/d;p[j]=p[m]+dx*c;p[j+1]=p[m+1]+dy*c;p[j+2]=p[m+2]+dz*c;}}
    // against the ship's side, on the tug's deck, and on the water
    for(let i=1;i<n;i++){const j=i*3;v.set(p[j],p[j+1],p[j+2]);w.copy(v).applyMatrix4(inv);let hit=false;
      if(pt.aft){if(w.y<pt.y+(pt.shut?20:.25)&&w.x>-pt.L/2-.07&&w.x<0&&Math.abs(w.z)<pt.W*.44){w.x=-pt.L/2-.07;v.copy(w).applyMatrix4(sr.matrix);hit=true;}}
      else if(w.y<pt.y+(pt.shut?20:.25)){const hw=pt.W/2*hb(w.x/pt.L+.5,cl(w.y/pt.H,0,1),pt.F)+.07;if(pt.e*w.z<hw){w.z=pt.e*hw;v.copy(w).applyMatrix4(sr.matrix);hit=true;}}
      w.copy(v).applyMatrix4(invT);if(w.x>-14&&w.x<14.6&&Math.abs(w.z)<4.6){const y=deckY(w.x)+.12;if(w.y<y&&w.y>y-2.5){w.y=y;v.copy(w).applyMatrix4(tr.matrix);hit=true;}}
      const sea=wave(v.x,v.z)+.03;if(v.y<sea){v.y=sea;hit=true;}
      if(hit){p[j]=v.x;p[j+1]=v.y;p[j+2]=v.z;for(let c=0;c<3;c++)q[j+c]=mix(q[j+c],p[j+c],.35);}}}

  function draw(l,pts,cam){const P=l.A.position.array,NN=l.A.normal.array,CC=l.A.color.array,U=l.A.uv.array,n=pts.length;
    for(let i=0;i<MAXP;i++){const o=pts[Math.min(i,n-1)],a=pts[Math.max(0,Math.min(i,n-1)-1)],b=pts[Math.min(n-1,i+1)];tan.set(b.x-a.x,b.y-a.y,b.z-a.z);if(tan.lengthSq()<1e-9)tan.set(0,1,0);tan.normalize();
      sd.set(-tan.z,0,tan.x);if(sd.lengthSq()<1e-4)sd.set(1,0,0);sd.normalize();up.crossVectors(sd,tan);const D=Math.hypot(o.x-cam.x,o.y-cam.y,o.z-cam.z)*(cam.k||1),r=i>=n?0:Math.max(o.k.r,Math.min(.14,D*o.k.px));
      for(let j=0;j<=RS;j++){const g=j/RS*2*PI,c=Math.cos(g),s=Math.sin(g),q=(i*(RS+1)+j)*3,x=sd.x*c+up.x*s,y=sd.y*c+up.y*s,z=sd.z*c+up.z*s;P[q]=o.x+x*r;P[q+1]=o.y+y*r;P[q+2]=o.z+z*r;NN[q]=x;NN[q+1]=y;NN[q+2]=z;CC[q]=o.k.c.r;CC[q+1]=o.k.c.g;CC[q+2]=o.k.c.b;const f=(i*(RS+1)+j)*2;U[f]=j/RS*2;U[f+1]=o.s/(o.k.r*9);}}
    for(const k in l.A)l.A[k].needsUpdate=true;l.m.visible=true;}
  // place the eye: middle at o, long axis along d, flat side up
  function putEye(l,o,d,flat){e1.copy(d).normalize();sd.set(-e1.z,0,e1.x);if(sd.lengthSq()<1e-4)sd.set(0,0,1);sd.normalize();up.crossVectors(sd,e1);if(flat)mat.makeBasis(e1,up,sd);else mat.makeBasis(e1,sd,up.negate());l.eye.quaternion.setFromRotationMatrix(mat);l.eye.position.copy(o);l.eye.visible=true;}

  function rope(i,t,s,pt,sr,dt,cam,wave){const l=lines[i],ln=t.ln,tr=tugM[i],k=ln.k,st=ln.st,e=pt.e;
    inv.copy(sr.matrix).invert();invT.copy(tr.matrix).invert();
    const chock=pt.aft?at(new V3(),pt.x-(pt.shut?.62:.05),pt.y+.5,pt.z0,sr.matrix):at(new V3(),pt.x,pt.y+.5,e*(pt.hw+(pt.shut?.06:-.12)),sr.matrix),hand=pt.aft?at(new V3(),pt.x,pt.y+1.45,pt.z0+e*.8,sr.matrix):at(new V3(),pt.x+.95,pt.y+1.45,e*(pt.hw+(pt.shut?.1:-.05)),sr.matrix),stp=at(new V3(),...STAPLE,tr.matrix),grip=at(new V3(),11.6,deckY(11.6)+1.2,.95,tr.matrix),land=at(new V3(),11.3,deckY(11.3)+.12,.5,tr.matrix);
    l.T0.copy(l.T);l.B0.copy(l.B);l.free=false;let L,fist=false;const hv=pt.shut?chock:hand;
    if(st==='throw'){ // he swings the coil, throws, and the fist flies free under gravity to the tug's foredeck
      l.T.copy(hv);const f=cl((k-.32)/.5,0,1),T=.5*ln.L[0][1];fist=true;
      if(f<=0){const a=k/.32*2*PI*1.5;l.B.copy(hv);l.B.y-=.75*Math.cos(Math.sin(a)*.9);l.B.x+=Math.sin(Math.sin(a)*.9)*.7*Math.cos(s.a||0);l.B.z+=Math.sin(Math.sin(a)*.9)*.7*Math.sin(s.a||0);}
      else{const g=f*T,y0=hv.y,vy=(land.y-y0+G*T*T/2)/T;l.B.set(mix(hv.x,land.x,f),y0+vy*g-G*g*g/2,mix(hv.z,land.z,f));}
      l.a1=l.a2=1e9;L=l.T.distanceTo(l.B)*(1.04+.06*f)+.15+.4*f;}
    else if(st==='bend'){l.T.lerpVectors(hv,chock,sm(k*2.2));l.B.lerpVectors(land,grip,sm((k-.38)*4));fist=k<.5;l.a1=l.a2=1e9;L=l.T.distanceTo(l.B)*1.1+.55;}
    else if(st==='heave'){l.T.copy(chock);l.B.lerpVectors(grip,stp,sm((k-.05)*4));L=l.T.distanceTo(l.B)*1.06+.3;const c=6,u=cl(k-Math.sin(k*2*PI*c)/(2*PI*c)*.8,0,1);l.a1=L*(1-u);l.a2=1e9;} // hand over hand
    else if(st==='haul'){l.T.copy(chock);l.B.copy(stp);L=l.T.distanceTo(l.B)*1.07+.45;l.a1=0;l.a2=L*(1-sm(k)*.4-k*.6);}
    else if(st==='lower'){l.T.copy(chock);l.B.copy(stp);L=l.T.distanceTo(l.B)*1.08+.6;l.a1=0;l.a2=L*(sm(k)*.4+k*.6);}
    else if(st==='tail'){l.B.copy(stp);l.free=k>.04;l.T.copy(chock);l.a1=0;l.a2=1e9;const L0=chock.distanceTo(stp)*1.08+.6;L=Math.max(.25,L0*(1-sm(k/.94)));}
    else{l.T.copy(chock);l.B.copy(stp);l.a1=l.a2=-1;const c=l.T.distanceTo(l.B);l.sl=mix(l.sl===undefined?1.6:l.sl,ln.pull?0:st==='ease'||st==='lift'?1.5:1,1-Math.exp(-dt*(ln.pull?1.6:1.1)));L=c*1.0015+l.sl;}
    if(st!=='fast'&&st!=='ease'&&st!=='lift')l.sl=1.6;
    const c=l.free?0:l.T.distanceTo(l.B)*1.0015;l.L=st==='throw'||!l.on||l.free?L:Math.max(c,l.L+cl(L-l.L,-7*dt,9*dt));
    // carry the rope along with the two hulls, so that only its own motion is left to work out
    const jump=!l.on||l.T.distanceTo(l.T0)>12||l.B.distanceTo(l.B0)>12;
    if(jump){l.L=Math.max(L,c);const x=Math.max(0,l.L-c);lay(l,Math.sqrt(x*Math.max(c,.1)*.375));l.on=true;}
    else for(let a=0;a<N;a++){const f=st==='throw'?0:a/(N-1),g=l.free?1:f,j=a*3,dx=mix(l.T.x-l.T0.x,l.B.x-l.B0.x,g),dy=mix(l.T.y-l.T0.y,l.B.y-l.B0.y,g),dz=mix(l.T.z-l.T0.z,l.B.z-l.B0.z,g);l.p[j]+=dx;l.q[j]+=dx;l.p[j+1]+=dy;l.q[j+1]+=dy;l.p[j+2]+=dz;l.q[j+2]+=dz;}
    const far=Math.hypot(l.T.x-cam.x,l.T.y-cam.y,l.T.z-cam.z);if(dt>0){const S=cl(Math.ceil(dt/.0111),1,far>500?3:8),h=Math.min(.022,dt/S),wd=toward(env.windDir),wk=Math.min(9,(env.windE||env.wind||0)*.12);for(let a=0;a<S;a++)step(l,h,pt,sr,tr,wave,[wd[0]*wk,wd[1]*wk]);}
    // the drum turns as line goes out and comes in
    const out=l.a2>1e8?0:Math.max(0,l.L-Math.max(0,l.a2));if(!jump||out===0)drums[i].rotation.z-=cl(out-l.out,-2,2)/DRUM[2];l.out=out;
    // points to draw: inboard run, span (smoothed), and the run from the staple back to the drum
    const pts=[],p=l.p,add=(x,y,z,s0)=>pts.push({x,y,z,s:s0,k:kindAt(l,s0)});l.eye.visible=false;
    if(!pt.shut&&(st==='eye'||st==='fast'||st==='ease'||st==='lift')){ // the eye comes in through the chock, is walked to the bitts and dropped over the post
      const g=st==='eye'?k:st==='lift'?1-k:1,go=sm(g/.62),dr=sm((g-.62)/.38),lift=Math.sin(Math.min(1,g/.8)*PI)*.35+(1-dr)*.55*go,O=at(new V3(),pt.aft?mix(pt.x-.5,pt.bx-.2,go):mix(pt.x+.25,pt.bx+.36+.6,go),pt.y+.5+lift*(1-dr*.6)-.02*dr,e*(pt.aft?pt.bz*go*.86:mix(pt.hw+.5,pt.bz,go)),sr.matrix),D=O.clone().sub(chock).negate();if(D.lengthSq()<.01)D.set(0,0,1);putEye(l,O,D,true);
      const E=O.clone().addScaledVector(D.normalize(),Math.min(.78,O.distanceTo(chock)));add(E.x,E.y,E.z,-.6);}
    const cr=(a,b,c,d,f)=>.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f),rs=l.L/(N-1),I=q=>cl(q,0,N-1)*3;
    for(let a=0;a<N;a++){add(p[a*3],p[a*3+1],p[a*3+2],a*rs);if(a<N-1){const A=I(a-1),B=I(a),C0=I(a+1),D=I(a+2);add(cr(p[A],p[B],p[C0],p[D],.5),cr(p[A+1],p[B+1],p[C0+1],p[D+1],.5),cr(p[A+2],p[B+2],p[C0+2],p[D+2],.5),(a+.5)*rs);}}
    if(st!=='throw'&&st!=='bend'){const d=at(new V3(),DRUM[0],DRUM[1]+DRUM[2],cl(l.out*.03-.6,-1,1),tr.matrix);if(st==='heave'&&k<.3)d.lerpVectors(grip,d,sm(k/.3));add(d.x,d.y,d.z,l.L+3);}
    draw(l,pts,cam);
    if((st==='haul'||st==='lower')&&l.a2>.3&&l.a2<l.L-.2){const f=l.a2/rs,a=Math.min(N-2,Math.floor(f)),u=f-a,A=a*3,B=A+3;v.set(mix(p[A],p[B],u),mix(p[A+1],p[B+1],u),mix(p[A+2],p[B+2],u));tan.set(p[B]-p[A],p[B+1]-p[A+1],p[B+2]-p[A+2]);const dd=tan.clone();putEye(l,v.clone(),dd,false);}
    l.fist.visible=fist;if(fist){l.fist.position.copy(l.B);l.fist.scale.setScalar(cl(far*.0011,.075,.2));}}

  return{meshes:[...meshes,C.m],lines,
    draw(dt,camera,live,sea){dt=Math.min(.25,dt)*simSpeed;cn=0;dirty=false;const cam=camera.position;cam.k=Math.tan(camera.fov*PI/360)/.28675;
      tugs.forEach((t,i)=>{const l=lines[i],s=t.s,g=s&&live.get(s),root=g&&g.root,off=()=>{if(l.on){l.on=false;l.m.visible=l.eye.visible=l.fist.visible=false;l.out=0;}};
        const pt=g&&g.tug&&t.role!=='quarter'&&g.tug.find(p=>t.side?p.g===1&&p.e===t.side:p.g===0&&p.e===(s.berth.side==='N'?1:-1)),D=Math.hypot(t.x-cam.x,cam.y,t.y-cam.z);
        const hands=pt&&(t.ln||t.ph==='tow'||t.ph==='draw'||t.ph==='go'&&s.call||t.ph==='wait'&&s.clear||who[i]&&t.ph!=='home');
        if(!hands)who[i]=null;if(!pt||!hands){off();return;}root.updateMatrix();tugM[i].updateMatrix();const y=tugM[i].position.y;
        if(D<460)people(i,t,s,pt,root,dt);
        if(t.ln&&D<2600)rope(i,t,s,pt,root,dt,cam,sea||(()=>y));else off();});
      for(let i=cn;i<CREW&&shown[i];i++)shown[i]=null;C.m.count=cn;C.dirty(dirty);}};
}
