/* Draws the beachgoers from beach.js, their towels and umbrellas, and the slope of sand that runs down into the water at Port Beach (to Leighton) and Bathers Beach. */
// at: height of the moving sea at a point, on the /sea-preview/ page only
export function makeBeach({THREE,K,GY,scene,small}){
  const{inst,M}=K,B=BEACH,V3=THREE.Vector3,Y=GY+.08,FRAC=small?.6:1;

  /* ---------- sand slope: dry sand, then a darker wet band at the water's edge; narrows to nothing at each end ---------- */
  {const pos=[],colr=[],top=[],ix=[],c=new THREE.Color(),D=[0,1.5,3.5,4.6,5.5,7,9,13,18,24],C=['#dccb9f','#dccb9f','#d9c799','#d2be8f','#bda77a','#a8946b','#a08d66','#a08d66','#a08d66','#a08d66'];
   for(const k in B.SHORE){const S=B.SHORE[k],end=k==='port'?40:16,n=Math.ceil(S.len/4),base=pos.length/3;
     for(let i=0;i<=n;i++){const s=S.len*i/n,t=Math.min(1,s/end,(S.len-s)/end),w=t*t*(3-2*t);D.forEach((d,j)=>{const p=S.at(s,j?d*w-.3*(1-w):-.6-2.4*w);pos.push(p[0],B.slope(d)+(j?0:.02),p[1]);c.set(C[j]);colr.push(c.r,c.g,c.b);});}
     const m=D.length;for(let i=0;i<n;i++)for(let j=0;j<m-1;j++){const a=base+i*m+j,b=a+m;(j<3?top:ix).push(a,a+1,b,b,a+1,b+1);}}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colr,3));g.setIndex([...top,...ix]);g.computeVertexNormals();g.addGroup(0,top.length,0);g.addGroup(top.length,ix.length,1);
   const mt=o=>M('#fff',{vertexColors:true,roughness:1,side:THREE.DoubleSide,...o}),m=new THREE.Mesh(g,[mt({polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-9}),mt({})]); // the dry part covers the edge of the land; the wet part must not show through the water
   m.receiveShadow=true;m.renderOrder=3;m.name='Beach slope';scene.add(m);}

  /* ---------- bodies, facing +x (towards the sea). part: 0 skin, 1 swimwear, 2 top, 3 hair. arm: +-1 for a swimmer's arms, turned in the shader ---------- */
  const Q=new THREE.Quaternion(),UP=new V3(0,1,0),SH=[.36,.02,.19];
  const make=f=>{const parts=[],put=(g,part,arm=0)=>{g=K.strip(g);const n=g.attributes.position.count;g.setAttribute('part',new THREE.BufferAttribute(new Float32Array(n).fill(part),1));g.setAttribute('arm',new THREE.BufferAttribute(new Float32Array(n).fill(arm),1));parts.push(g);};
    const rod=(a,b,r,r2,part,arm=0,flat=1)=>{const A=new V3(...a),D=new V3(...b).sub(A),l=D.length();const g=new THREE.CylinderGeometry(r2,r,l,7).translate(0,l/2,0).scale(1,1,1);if(flat!==1)g.scale(flat,1,1);g.applyQuaternion(Q.setFromUnitVectors(UP,D.normalize())).translate(...a);put(g,part,arm);};
    const ball=(p,r,part,sx=1,sy=1,sz=1,arm=0)=>put(new THREE.SphereGeometry(r,8,6).scale(sx,sy,sz).translate(...p),part,arm);
    // trunk from hips to shoulders, broad across z
    const trunk=(h,s,up)=>{const H=new V3(...h),D=new V3(...s).sub(H),l=D.length(),X=D.clone().normalize(),N=new V3(...up),Zv=new V3().crossVectors(N,X).normalize();N.crossVectors(X,Zv);const m=new THREE.Matrix4().makeBasis(N,X,Zv).setPosition(H);
      put(new THREE.CylinderGeometry(.2,.155,l*.72,8).scale(.58,1,1).translate(0,l*.64,0).applyMatrix4(m),2);put(new THREE.CylinderGeometry(.155,.175,l*.34,8).scale(.68,1,1).translate(0,l*.12,0).applyMatrix4(m),1);ball(h,.17,1,.75,.75,1);ball(s,.17,2,.6,.6,1.1);};
    const head=(p,hx,hy)=>{ball(p,.112,0,1,1.12,.95);ball([p[0]+hx,p[1]+hy,p[2]],.12,3,1,1,1);};
    f({rod,ball,trunk,head});return K.merge(parts);};
  const leg=(o,s,hip,knee,foot)=>{const z=s*.095;o.rod([hip[0],hip[1],z],[knee[0],knee[1],z*1.15],.082,.06,0);o.rod([knee[0],knee[1],z*1.15],[foot[0],foot[1],z*1.2],.058,.04,0);o.rod([foot[0],foot[1],z*1.2],[foot[0]+(foot[2]||0),foot[1]+(foot[3]||0),z*1.3],.042,.035,0);};
  const arm=(o,s,sh,el,ha,ez=.26,hz=.24)=>{o.rod([sh[0],sh[1],s*.19],[el[0],el[1],s*ez],.05,.042,0);o.rod([el[0],el[1],s*ez],[ha[0],ha[1],s*hz],.04,.034,0);};
  const GEO={
    back:make(o=>{o.trunk([0,.12,0],[-.5,.13,0],[0,1,0]);o.head([-.76,.15,0],-.05,-.02);o.rod([-.5,.13,0],[-.68,.14,0],.055,.05,0);leg(o,1,[.03,.12],[.45,.1],[.86,.07,.05,.14]);leg(o,-1,[.03,.12],[.4,.42],[.66,.05,.16,0]);arm(o,1,[-.48,.12],[-.22,.07],[.05,.06],.32,.33);arm(o,-1,[-.48,.12],[-.74,.1],[-.86,.12],.4,.12);}),
    prone:make(o=>{o.trunk([0,.13,0],[-.5,.14,0],[0,1,0]);o.head([-.74,.17,0],-.01,.045);o.rod([-.5,.14,0],[-.68,.15,0],.055,.05,0);leg(o,1,[.03,.12],[.45,.09],[.88,.07,.13,-.02]);leg(o,-1,[.03,.12],[.45,.09],[.6,.46,-.05,.12]);for(const s of[1,-1])arm(o,s,[-.5,.12],[-.76,.06],[-.86,.07],.38,.06);}),
    sit:make(o=>{o.trunk([-.2,.13,0],[-.44,.6,0],[1,.4,0]);o.head([-.45,.86,0],-.025,.035);o.rod([-.44,.6,0],[-.45,.78,0],.055,.05,0);leg(o,1,[-.16,.13],[.24,.26],[.62,.06,.05,.13]);leg(o,-1,[-.16,.13],[.18,.44],[.42,.05,.17,0]);for(const s of[1,-1])arm(o,s,[-.45,.6],[-.64,.34],[-.74,.05],.27,.28);}),
    hug:make(o=>{o.trunk([-.2,.14,0],[-.2,.64,0],[1,0,0]);o.head([-.15,.9,0],-.03,.03);o.rod([-.2,.64,0],[-.16,.82,0],.055,.05,0);for(const s of[1,-1]){leg(o,s,[-.16,.13],[.2,.46],[.38,.05,.17,0]);arm(o,s,[-.18,.63],[.06,.42],[.3,.36],.27,.05);}}),
    stand:make(o=>{o.trunk([0,.9,0],[0,1.4,0],[1,0,0]);o.head([.02,1.63,0],-.025,.03);o.rod([0,1.4,0],[.01,1.55,0],.055,.05,0);leg(o,1,[0,.88],[.05,.47],[-.02,.05,.17,0]);leg(o,-1,[0,.88],[.02,.47],[-.04,.05,.17,0]);arm(o,1,[0,1.38],[.02,1.1],[.16,.88],.29,.3);arm(o,-1,[0,1.38],[-.04,1.1],[.1,.9],.33,.22);}),
    tread:make(o=>{o.trunk([0,.9,0],[0,1.4,0],[1,0,0]);o.head([.02,1.65,0],-.025,.03);o.rod([0,1.4,0],[.01,1.56,0],.055,.05,0);for(const s of[1,-1])arm(o,s,[0,1.37],[.2,1.35],[.42,1.36],.36,.5);}),
    swim:make(o=>{o.trunk([-.18,-.05,0],[SH[0],0,0],[0,1,0]);o.head([.62,.04,0],.01,.045);leg(o,1,[-.2,-.05],[-.62,-.08],[-1,-.03,-.13,0]);leg(o,-1,[-.2,-.05],[-.62,-.05],[-1,-.09,-.13,0]);
      for(const s of[1,-1]){o.rod([SH[0],SH[1],s*SH[2]],[SH[0]+.3,SH[1]+.05,s*.23],.052,.044,0,s);o.rod([SH[0]+.3,SH[1]+.05,s*.23],[SH[0]+.6,SH[1],s*.2],.042,.036,0,s);}})};
  const mat=M('#fff',{roughness:.75});mat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
    attribute float part,arm,stroke;attribute vec3 cS,cP,cU,cH;varying vec3 vB;`).replace('#include <begin_vertex>',`vec3 transformed=position;vB=part<.5?cS:part<1.5?cP:part<2.5?cU:cH;
    if(abs(arm)>.5){float a=-stroke+(arm>0.?0.:3.14159),c=cos(a),n=sin(a);vec2 q=position.xy-vec2(${SH[0].toFixed(3)},${SH[1].toFixed(3)});transformed.xy=vec2(${SH[0].toFixed(3)},${SH[1].toFixed(3)})+vec2(q.x*c-q.y*n,q.x*n+q.y*c);}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vB;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=vB;');};

  const O=new THREE.Object3D(),col=new THREE.Color(),Z=new THREE.Matrix4().makeScale(0,0,0),group=new THREE.Group();group.name='Beachgoers';scene.add(group);
  B.update(0);const by={};for(const o of B.L){const k=o.kind==='wade'?'stand':o.kind;(by[k]=by[k]||[]).push(o);}
  const sets=Object.entries(by).map(([k,list])=>{const g=GEO[k],n=list.length,A={};for(const a of['cS','cP','cU','cH'])g.setAttribute(a,A[a]=new THREE.InstancedBufferAttribute(new Float32Array(n*3),3));g.setAttribute('stroke',A.st=new THREE.InstancedBufferAttribute(new Float32Array(n),1));
    list.forEach((o,i)=>{for(const[a,c]of[['cS',o.sk],['cP',o.sw],['cU',o.top],['cH',o.hr]]){col.set(c);A[a].setXYZ(i,col.r,col.g,col.b);}});
    const m=new THREE.InstancedMesh(g,mat,n);m.frustumCulled=false;m.castShadow=!small;m.receiveShadow=true;group.add(m);return{k,list,m,A,live:k==='swim'||k==='tread'||k==='stand'};});
  const lift={back:.05,prone:.05,sit:.04,hug:.04,stand:0};
  function place(S,at){S.list.forEach((o,i)=>{if(!B.on(o,FRAC)){S.m.setMatrixAt(i,Z);return;}const t=B.t+o.ph,wet=o.kind==='swim'||o.kind==='tread';
      const f=at&&o.out?22:0,x=o.x+(f&&o.out[0]*f),z=o.y+(f&&o.out[1]*f); // the moving sea has its own, wider beach: its water starts further out
      O.position.set(x,wet?o.z+(at?at(x,z):.05*Math.sin(t*1.7)):o.kind==='wade'?(at?-.45:o.z):Y+lift[o.kind],z);O.rotation.set(o.kind==='swim'?.22*Math.sin(t*2.6):0,-o.a,0,'YXZ');O.scale.setScalar(o.k);O.updateMatrix();S.m.setMatrixAt(i,O.matrix);if(o.kind==='swim')S.A.st.setX(i,(t*2.6)%6.28318);});
    S.m.instanceMatrix.needsUpdate=true;if(S.k==='swim')S.A.st.needsUpdate=true;}

  /* ---------- towels and umbrellas: there while their owners are, including anyone off having a swim ---------- */
  const T=B.L.filter(o=>o.towel&&o.kind!=='stand'),U=B.groups.filter(g=>g.um);
  const tw=inst(new THREE.BoxGeometry(1.85,.03,.86),M('#fff',{roughness:1,polygonOffset:true,polygonOffsetFactor:-7,polygonOffsetUnits:-21}),T.map(o=>({x:o.x,y:Y,z:o.y,c:o.towel})),false);
  const k=new K.Kit();k.cyl(0,0,0,.03,2,'#f4f1e8',.025,5).cyl(0,1.62,0,1.15,.42,'#ffffff',.05,8);const um=inst(k.geo(),K.vc,U.map(g=>({x:g.x,y:Y,z:g.y,c:g.um})));
  tw.frustumCulled=um.frustumCulled=false;group.add(tw,um);
  const things=()=>{T.forEach((o,i)=>{if(o.r<B.S.level*FRAC){O.position.set(o.x-.05*Math.cos(o.a),Y+.015,o.y-.05*Math.sin(o.a));O.rotation.set(0,-o.a,0);O.scale.setScalar(1);O.updateMatrix();tw.setMatrixAt(i,O.matrix);}else tw.setMatrixAt(i,Z);});
    U.forEach((g,i)=>{if(g.r<B.S.level*FRAC){O.position.set(g.x,Y,g.y);O.rotation.set(0,-g.tilt,-.12,'YXZ');O.scale.setScalar(1);O.updateMatrix();um.setMatrixAt(i,O.matrix);}else um.setMatrixAt(i,Z);});tw.instanceMatrix.needsUpdate=um.instanceMatrix.needsUpdate=true;};

  let key='';const MID=[[1600,-745],[-600,665]];
  return{meshes:[group],draw(cam,at=null){const p=cam.position,vis=B.S.level>0&&MID.some(c=>Math.hypot(p.x-c[0],p.y,p.z-c[1])<1500);group.visible=vis;if(!vis)return;
    const k=B.S.key+!!at,ch=key!==k;if(ch){key=k;things();}for(const S of sets)if(ch||S.live)place(S,at);}};
}
