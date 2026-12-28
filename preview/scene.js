// Full 3D preview of Fremantle Inner Harbour. Units are metres. x = along the harbour (upriver is +), z = across it (south is +), y = up.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const QN=-74, QS=350, LANE=138, GY=3, V=THREE.Vector3;
let seed=98; const R=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const pick=a=>a[Math.floor(R()*a.length)], lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ease=t=>t*t*(3-2*t);
const BOX=['#b4532f','#9a4a32','#2d5f86','#233f8f','#4f9fd6','#e3b21d','#d9dfe2','#c4cacd','#2f8f43','#e8620c','#b8262d','#7b2d33','#6f7d8a','#5d7a62','#c43a72','#2f3d5a'];

export async function start(stage, onProgress){
  /* ---------- data ---------- */
  const res=await fetch('harbour.json'); if(!res.ok) throw new Error('Harbour data did not load');
  const rec=await res.json(), of=k=>rec.filter(r=>r.k===k), one=k=>of(k)[0];
  onProgress('Building the harbour');
  await new Promise(r=>setTimeout(r,30));

  /* ---------- renderer ---------- */
  const small=Math.min(innerWidth,innerHeight)<600;
  const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.5:2));
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.toneMapping=THREE.NeutralToneMapping;
  stage.appendChild(renderer.domElement);
  const canvas=renderer.domElement; canvas.setAttribute('aria-label','Interactive 3D model of Fremantle Inner Harbour'); canvas.tabIndex=0;
  const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(32,1,4,9000);
  const ctl=new OrbitControls(camera,canvas); ctl.enableDamping=true; ctl.maxPolarAngle=1.5; ctl.minDistance=45; ctl.maxDistance=3200; ctl.zoomToCursor=true;

  const sun=new THREE.DirectionalLight('#fff',3); sun.castShadow=true; sun.shadow.mapSize.setScalar(small?2048:4096); sun.shadow.bias=-.0004; sun.shadow.normalBias=.35;
  const hemi=new THREE.HemisphereLight('#fff','#666',1); scene.add(sun,sun.target,hemi);

  /* ---------- textures ---------- */
  const tex=(w,h,fn,rx=1,ry=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t;};
  const ribs=(n,door)=>tex(256,64,(g,w,h)=>{g.fillStyle='#e8e8e8';g.fillRect(0,0,w,h);
    if(door){g.fillStyle='#777';g.fillRect(w/2-3,3,6,h-6);for(const x of[.18,.36,.64,.82]){g.fillStyle='#fafafa';g.fillRect(w*x-3,4,6,h-8);g.fillStyle='#888';g.fillRect(w*x+3,4,3,h-8);}}
    else for(let i=0;i<n;i++){const x=i*w/n;g.fillStyle='#b9b9b9';g.fillRect(x,4,w/n*.42,h-8);g.fillStyle='#fff';g.fillRect(x+w/n*.42,4,w/n*.14,h-8);}
    g.strokeStyle='#8a8a8a';g.lineWidth=5;g.strokeRect(0,0,w,h);});
  const side=ribs(26),door=ribs(0,true),roof=ribs(18);
  const facade=lit=>tex(128,128,(g,w,h)=>{g.fillStyle=lit?'#000':'#fff';g.fillRect(0,0,w,h);for(let i=0;i<2;i++)for(let j=0;j<2;j++){const x=i*64+18,y=j*64+16;if(!lit){g.fillStyle='#d9d5cc';g.fillRect(x-3,y-3,34,39);g.fillStyle='#46586a';g.fillRect(x,y,28,33);g.fillStyle='#7f93a5';g.fillRect(x,y,28,9);}else if((i+j)%2){g.fillStyle='#ffcf8a';g.fillRect(x,y,28,33);}}},1/8,1/7);
  const noise=(a,b)=>tex(256,256,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);for(let i=0;i<5000;i++){g.fillStyle=b;g.globalAlpha=R()*.22;const s=1+R()*4;g.fillRect(R()*w,R()*h,s,s);}},1/60,1/60);
  const M=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.8,...o});
  const vc=M('#ffffff',{vertexColors:true,roughness:.62}), glow=[];
  const lampMat=(c,i)=>{const m=M(c,{emissive:c,emissiveIntensity:0});glow.push([m,i]);return m;};

  /* ---------- geometry helpers ---------- */
  const tint=(g,c)=>{const k=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;};
  const strip=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g;};
  class Kit{ // collects coloured primitives into one mesh
    constructor(){this.g=[];}
    add(g,c){this.g.push(strip(tint(g,c)));return this;}
    box(x,y,z,w,h,d,c,ry=0){const g=new THREE.BoxGeometry(w,h,d);if(ry)g.rotateY(ry);return this.add(g.translate(x,y+h/2,z),c);}
    beam(a,b,w,c,d=w){const A=new V(...a),B=new V(...b),l=A.distanceTo(B),g=new THREE.BoxGeometry(w,d,l),m=new THREE.Matrix4().lookAt(A,B,Math.abs(B.x-A.x)+Math.abs(B.z-A.z)<.01?new V(0,0,1):new V(0,1,0));g.applyMatrix4(m);const c0=A.add(B).multiplyScalar(.5);return this.add(g.translate(c0.x,c0.y,c0.z),c);}
    cyl(x,y,z,r,h,c,r2=r,n=14){return this.add(new THREE.CylinderGeometry(r2,r,h,n).translate(x,y+h/2,z),c);}
    mesh(mat=vc){const m=new THREE.Mesh(mergeGeometries(this.g),mat);m.castShadow=m.receiveShadow=true;return m;}
  }
  const shapeOf=r=>{const mk=(f,C)=>{const s=new C();for(let i=0;i<f.length;i+=2)i?s.lineTo(f[i],-f[i+1]):s.moveTo(f[i],-f[i+1]);return s;};const s=mk(r[0],THREE.Shape);s.holes=r.slice(1).map(h=>mk(h,THREE.Path));return s;};
  const flat=(k,y,mat)=>{const g=new THREE.ShapeGeometry(of(k).map(o=>shapeOf(o.r)));g.rotateX(-Math.PI/2);g.translate(0,y,0);const m=new THREE.Mesh(g,mat);m.receiveShadow=true;scene.add(m);return m;};

  /* ---------- sea, land, surfaces ---------- */
  const seaMat=M('#1f5f73',{roughness:.42,metalness:.05,envMapIntensity:.55}); // one flat colour: no waves, animation or distortion
  const sea=new THREE.Mesh(new THREE.CircleGeometry(9000,48).rotateX(-Math.PI/2),seaMat); sea.receiveShadow=true; scene.add(sea);
  {const g=new THREE.ExtrudeGeometry(of('land').map(o=>shapeOf(o.r)),{depth:GY+4,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,-4,0);
   const m=new THREE.Mesh(g,[M('#fff',{map:noise('#aaa28a','#978f77'),roughness:1}),M('#8d8778',{roughness:.95})]);m.receiveShadow=true;scene.add(m);}
  flat('pier',1.6,M('#8a7a66',{roughness:1}));
  flat('ind',GY+.12,M('#fff',{map:noise('#8f8d86','#7f7d77'),roughness:.95}));
  flat('sand',GY+.16,M('#d9c79a',{roughness:1}));
  flat('park',GY+.24,M('#fff',{map:noise('#6f8a4c','#46602f'),roughness:1}));
  flat('lot',GY+.32,M('#63666a',{roughness:.95}));
  flat('ballast',GY+.36,M('#857a6c',{roughness:1}));
  flat('road',GY+.44,M('#43474c',{roughness:.92}));
  flat('rail',GY+.54,M('#5d5249',{roughness:.7,metalness:.3}));

  /* ---------- quay edge: capping, fenders, bollards, crane rails ---------- */
  {const k=new Kit();
   k.box(715,GY,QN-1.2,1270,.35,1.6,'#c9c3b2');k.box(620,GY,QS+1.6,1080,.35,1.6,'#c9c3b2');
   for(let x=90;x<1345;x+=14){k.box(x,.4,QN+.5,1.6,2.6,1,'#23262a');k.cyl(x+7,GY+.3,QN-1.4,.45,.9,'#d8a21c',.6,8);}
   for(let x=90;x<1155;x+=14){k.box(x,.4,QS-.1,1.6,2.6,1,'#23262a');k.cyl(x+7,GY+.3,QS+2,.45,.9,'#d8a21c',.6,8);}
   for(const z of[QN-4,QN-30])k.box(715,GY,z,1270,.3,.5,'#5b4a3e');
   for(const z of[QN-36,QN-39.5,QN-43])for(let x=95;x<1340;x+=12)k.box(x,GY+.1,z,6,.1,.25,'#e9e3c8');
   scene.add(k.mesh());}

  /* ---------- buildings: 3,500 real footprints, small ones get pitched roofs ---------- */
  {const walls=[],roofs=[];
   const quad=(P,N,U,a,b,c,d,uv)=>{const n=new V().subVectors(b,a).cross(new V().subVectors(c,a)).normalize();for(const[q,u]of[[a,uv[0]],[b,uv[1]],[c,uv[2]],[a,uv[0]],[c,uv[2]],[d,uv[3]]]){P.push(q.x,q.y,q.z);N.push(n.x,n.y,n.z);U.push(...u);}};
   const wp=[],wn=[],wu=[],wc=[],rp=[],rn=[],ru=[],rc=[],K=new THREE.Color();
   for(const b of of('bld')){const pit=!!b.o;let f=pit?b.o:b.r[0].slice();const n=f.length/2;let A=0;for(let i=0;i<n;i++){const j=(i+1)%n;A+=f[2*i]*f[2*j+1]-f[2*j]*f[2*i+1];}
     if(A>0){const q=[];for(let i=n-1;i>=0;i--)q.push(f[2*i],f[2*i+1]);f=q;} // wind so that walls face outwards
     const wd=pit?Math.min(Math.hypot(f[2]-f[0],f[3]-f[1]),Math.hypot(f[4]-f[2],f[5]-f[3])):0,rh=pit?Math.min(wd*.3,4.5):0,h=GY+Math.max(3,b.h-rh*.6);
     let u=0;const v0=wp.length;for(let i=0;i<n;i++){const j=(i+1)%n,x0=f[2*i],z0=f[2*i+1],x1=f[2*j],z1=f[2*j+1],l=Math.hypot(x1-x0,z1-z0);
       quad(wp,wn,wu,new V(x0,GY-.5,z0),new V(x1,GY-.5,z1),new V(x1,h,z1),new V(x0,h,z0),[[u,0],[u+l,0],[u+l,h-GY],[u,h-GY]]);u+=l;}
     K.set(b.w);for(let i=v0;i<wp.length;i+=3)wc.push(K.r,K.g,K.b);
     K.set(pit?pick(['#a4573d','#8f4a38','#7d8488','#9aa1a3','#6e6a64','#b06a4a']):b.t);if(pit&&b.h>=11)K.set('#a9afb1');const r0=rp.length;
     if(pit){const p=[0,1,2,3].map(i=>new V(f[2*i],h,f[2*i+1])),along=p[0].distanceTo(p[1])>p[1].distanceTo(p[2]);const q=along?p:[p[1],p[2],p[3],p[0]];
       const hip=b.h<9?.32:.02,m1=q[3].clone().lerp(q[0],.5),m2=q[1].clone().lerp(q[2],.5),L=m1.distanceTo(m2),t=Math.min(.45,hip*wd/L),r1=m1.clone().lerp(m2,t),r2=m2.clone().lerp(m1,t);r1.y=r2.y=h+rh;const z=[[0,0],[0,0],[0,0],[0,0]];
       quad(rp,rn,ru,q[0],q[1],r2,r1,z);quad(rp,rn,ru,q[2],q[3],r1,r2,z);
       for(const[a,bb,c]of[[q[1],q[2],r2],[q[3],q[0],r1]]){const nn=new V().subVectors(bb,a).cross(new V().subVectors(c,a)).normalize();for(const s of[a,bb,c]){rp.push(s.x,s.y,s.z);rn.push(nn.x,nn.y,nn.z);}}}
     else{const pts=[];for(let i=0;i<n;i++)pts.push(new THREE.Vector2(f[2*i],-f[2*i+1]));for(const t of THREE.ShapeUtils.triangulateShape(pts.slice().reverse(),[])){const Q=pts.slice().reverse();for(const i of t){rp.push(Q[i].x,h,-Q[i].y);rn.push(0,1,0);}}}
     for(let i=r0;i<rp.length;i+=3)rc.push(K.r,K.g,K.b);}
   const mk=(p,n,c,u,mat)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));if(u)g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;scene.add(m);};
   const wm=M('#fff',{vertexColors:true,map:facade(),emissiveMap:facade(true),emissive:'#ffcf8a',emissiveIntensity:0,side:THREE.DoubleSide});glow.push([wm,1.1]);
   mk(wp,wn,wc,wu,wm);mk(rp,rn,rc,null,M('#fff',{vertexColors:true,roughness:.85,side:THREE.DoubleSide}));}

  /* ---------- instancing ---------- */
  const D=new THREE.Object3D(),col=new THREE.Color();
  const inst=(geo,mat,list,shadow=true)=>{const m=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((o,i)=>{D.position.set(o.x,o.y,o.z);D.rotation.set(0,o.a||0,0);D.scale.set(o.sx||1,o.sy||1,o.sz||1);D.updateMatrix();m.setMatrixAt(i,D.matrix);m.setColorAt(i,col.set(o.c||'#fff'));});m.castShadow=shadow;m.receiveShadow=true;m.frustumCulled=false;return m;};
  const boxMat=[door,door,roof,roof,side,side].map(t=>M('#fff',{map:t,roughness:.6,metalness:.08}));
  const unitBox=new THREE.BoxGeometry(1,1,1);
  const boxCol=()=>{col.set(pick(BOX));col.offsetHSL((R()-.5)*.02,-R()*.18,(R()-.5)*.08);return '#'+col.getHexString();};
  {const L=[];for(const[x,y,w,h,t]of one('blocks').v){const n=8,bw=h/n;for(let r=0;r<n;r++)for(let c=0;c<3;c++){const k=clamp(t+Math.round(R()*1.8-.9),1,5);for(let q=0;q<k;q++)L.push({x:x+(c+.5)*w/3,y:GY+.15+q*2.75+1.35,z:y+(r+.5)*bw,sx:12.2,sy:2.68,sz:2.5,c:boxCol()});}}
   scene.add(inst(unitBox,boxMat,L));}
  {const v=one('trees').v,g=new THREE.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const q=new V().fromBufferAttribute(p,i),s=.86+.24*Math.abs(Math.sin(q.x*7+q.y*5+q.z*9));p.setXYZ(i,q.x*s,q.y*s,q.z*s);}g.computeVertexNormals();
   scene.add(inst(g,M('#fff',{roughness:1,flatShading:true}),v.map(([x,z,r,h])=>({x,y:GY+h*.75+r*.35,z,sx:r,sy:r*.85,sz:r,a:R()*6,c:pick(['#5f7d43','#4e6e3a','#728c50','#3f5f35'])}))),inst(new THREE.CylinderGeometry(.25,.4,1,6),M('#6a5442'),v.map(([x,z,r,h])=>({x,y:GY+h*.4,z,sy:h*.9})),false));}
  const carGeo=(()=>{const k=new Kit();k.box(0,.35,0,4.4,.75,1.8,'#ffffff').box(-.2,1.1,0,2.3,.6,1.6,'#39444e');for(const x of[-1.4,1.4])for(const z of[-.85,.85])k.add(new THREE.CylinderGeometry(.34,.34,.25,10).rotateX(Math.PI/2).translate(x,.34,z),'#16181a');return mergeGeometries(k.g);})();
  const CAR=['#e8ebed','#c9ced2','#2d3338','#8b1f22','#28497a','#dfe2e4','#7d8488','#d9d3c4'];
  scene.add(inst(carGeo,vc,one('cars').v.map(([x,z])=>({x,y:GY+.4,z,c:pick(CAR)}))));
  {const L=one('fish').v.map(([x,z,a,l])=>({x,y:0,z,a:-a,sx:l/11,sy:l/11,sz:l/11}));const k=new Kit();k.box(0,.1,0,9,1.5,3.2,'#eef1f2').box(-.6,1.6,0,3.6,1.7,2.3,'#f7f8f8').box(-.6,2.3,0,3.65,.6,2.35,'#2c3a46').cyl(-1,3.3,0,.08,4,'#d0d5d8');scene.add(inst(mergeGeometries(k.g),vc,L));}
  {const k=new Kit();for(const[x,z,r,h]of one('tanks').v)k.cyl(x,GY,z,r,h,'#e6eaec',r,28).cyl(x,GY+h,z,r,1.2,'#cdd3d6',r*.2,28);scene.add(k.mesh());}
  // light poles with pools of light at night
  const poolMat=new THREE.MeshBasicMaterial({color:'#ffc27a',transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,map:tex(128,128,(g,w)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.4,'#666');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,w,w);})});
  {const v=one('poles').v,k=new Kit(),heads=new Kit(),g=[];for(const[x,z,h]of v){const Q=h>30?36:h;k.cyl(x,GY,z,.32,Q,'#aab1b5',.18,8);heads.box(x,GY+Q,z,h>30?5:2.6,.5,h>30?2:.9,'#fff');g.push({x,y:GY+.75,z,sx:h>30?120:62,sz:h>30?120:62});}
   scene.add(k.mesh(),heads.mesh(lampMat('#ffe2b0',6)));const pools=inst(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),poolMat,g,false);pools.receiveShadow=false;pools.renderOrder=3;scene.add(pools);}

  /* ---------- bridges ---------- */
  {const k=new Kit(),br=one('br');
   const run=(b,y,w,piers,c,fn)=>{const dx=b.N[0]-b.S[0],dz=b.N[1]-b.S[1],L=Math.hypot(dx,dz),a=-Math.atan2(dz,dx),at=(s,o=0)=>[b.S[0]+dx*s/L-dz/L*o,b.S[1]+dz*s/L+dx/L*o];const m=at(L/2);k.box(m[0],y,m[1],L,2.6,w,c,a);for(const o of[-w/2,w/2]){const e=at(L/2,o);k.box(e[0],y+2.6,e[1],L,1,.3,'#dfe3e4',a);}k.box(m[0],y+2.6,m[1],L,.12,w-3,'#4a4e53',a);
     for(const s of piers)for(const o of[-w*.28,w*.28]){const q=at(s,o);k.box(q[0],-3,q[1],3,y+3,4,'#cbc6ba',a);}fn&&fn(at,L);};
   run(br.waly,9,26,br.waly.piers,'#d9d6cd',(at)=>{for(const s of br.waly.piers){const q=at(s);k.box(q[0],9,q[1],3.4,27,2,'#efece4',-Math.atan2(br.waly.N[1]-br.waly.S[1],br.waly.N[0]-br.waly.S[0]));for(let i=1;i<=4;i++)for(const d of[-1,1]){const e=at(s+d*(12+i*9));k.beam([q[0],24+i*2.6,q[1]],[e[0],11.6,e[1]],.35,'#f3f3ee');}}});
   const rs=[];let acc=0;br.rail.spans.slice(0,-1).forEach(s=>rs.push(acc+=s));run(br.rail,8,11,rs,'#a9aca9');run(br.stir,13,19.5,br.stir.piers,'#cfc9bb');scene.add(k.mesh());}

  /* ---------- ship-to-shore cranes ---------- */
  const cranes=[];
  function makeCrane(x,white,raised){
    const c=white?'#e4e8ea':'#cf5228',c2=white?'#b9c1c6':'#a8431f',W='#eceff0',k=new Kit(),z0=QN-4,z1=QN-30,H=GY+42,T=GY+72;
    for(const s of[-9,9]){for(const z of[z0,z1]){k.beam([s,GY+4,z],[s,H,z],1.7,c);k.box(s,GY+2.2,z,8,1.8,1.6,c2);for(const o of[-3,-1.1,1.1,3])k.add(new THREE.CylinderGeometry(.6,.6,.8,12).rotateX(Math.PI/2).translate(s+o,GY+1,z),'#1d2023');}
      k.beam([s,GY+14,z1],[s,GY+14,z0],1.5,c);k.beam([s,H-1,z1-1],[s,H-1,z0+1],1.7,c,2.2);k.beam([s,GY+15,z1],[s,H-2,z0],.8,c2);}
    for(const z of[z0,z1]){k.beam([-9,H-1,z],[9,H-1,z],1.7,c,2.2);k.beam([-9,GY+5,z],[9,GY+5,z],1.2,c2);}
    // stairs up the landside leg
    for(let i=0;i<9;i++){const y=GY+4+i*4.1,f=i%2;k.beam([11.2,y,z1+(f?4:0)],[11.2,y+4.1,z1+(f?0:4)],1,'#c3cace',.25);k.box(11.2,y+4,z1+(f?-.6:4.6),1.4,.15,1.4,'#c3cace');}
    const truss=(K,a,b,y)=>{for(const s of[-3,3]){K.beam([s,y,a],[s,y,b],1.1,W,1.8);K.beam([s,y+3.4,a],[s,y+3.4,b],.35,W);const n=Math.round(Math.abs(b-a)/5);for(let i=0;i<n;i++){const p=lerp(a,b,i/n),m=lerp(a,b,(i+.5)/n),q=lerp(a,b,(i+1)/n);K.beam([s,y+.8,p],[s,y+3.4,m],.22,W);K.beam([s,y+3.4,m],[s,y+.8,q],.22,W);}}for(let z=a;(b-z)*Math.sign(b-a)>=0;z+=Math.sign(b-a)*10)K.beam([-3,y,z],[3,y,z],.7,W);};
    truss(k,QN-52,QN-1,H);
    k.box(0,H+1,QN-41,9,6.5,14,white?'#eef1f2':'#d65a30').box(0,H+7.5,QN-41,9.6,.4,14.6,c2).box(0,H+3.2,QN-41,9.06,1.3,11,'#33414d').box(0,H-1.4,QN-50.5,6,3.4,3,'#6b7379');
    for(const s of[-1,1]){k.beam([s*7,H,z0],[s*2,T,z0-2],1,c);k.beam([s*7,H,z1],[s*2,T,z0-2],.6,c2);k.beam([s*2,T,z0-2],[s*2.6,H+3,QN-46],.28,'#d3d9dc');}
    k.beam([-2.4,T,z0-2],[2.4,T,z0-2],1.1,c);
    const g=new THREE.Group();g.position.x=x;g.add(k.mesh());
    const bm=new Kit();truss(bm,0,60,0);for(const s of[-1,1])for(const r of[30,56])bm.beam([s*2.7,3.4,r],[s*2,raised?18:T-H,raised?-1:z0-2-QN+1],.24,'#d3d9dc');
    const boom=new THREE.Group();boom.add(bm.mesh());boom.position.set(0,H,QN-1);if(raised)boom.rotation.x=-1.22;g.add(boom);
    const tr=new Kit().box(0,-2.2,0,7.4,1.6,5.4,'#454c52').box(5,-5.6,0,2.4,3,3,'#f1f3f4').box(5,-5,0,2.46,1.6,3.06,'#2d3b47').mesh();tr.position.set(0,H,QN+16);if(!raised)g.add(tr);
    const lamps=new Kit();for(const s of[-9,9])lamps.box(s,H-3,z0+1,1.4,.7,.5,'#fff');for(const r of[8,24])lamps.box(3.6,H-1.2,QN+(raised?-r:r),.8,.4,.8,'#fff');g.add(lamps.mesh(lampMat('#fff1d6',7)));
    const red=new Kit().box(0,T+.6,z0-2,.9,.9,.9,'#f00').mesh(lampMat('#ff3322',6));g.add(red);
    if(!raised){const sp=new Kit().box(0,3.1,0,12.2,.5,2.4,'#eeb027').box(0,3.6,0,3.4,.9,2,'#3b4248').mesh();const bx=new THREE.Mesh(unitBox,boxMat.map(m=>{const q=m.clone();q.color.set(pick(BOX));return q;}));bx.scale.set(12.2,2.68,2.5);bx.position.y=1.7;bx.castShadow=true;sp.add(bx);
      const ropes=new THREE.Mesh(mergeGeometries([[-2.6,-1],[2.6,-1],[-2.6,1],[2.6,1]].map(p=>new THREE.BoxGeometry(.14,1,.14).translate(p[0],.5,p[1]))),M('#22262a'));g.add(sp,ropes);cranes.push({tr,sp,bx,ropes,H,q:R(),T:16+R()*4});}
    scene.add(g);
  }
  [[215,0,1],[515,0,0],[815,1,1],[1115,1,0]].forEach(([x,w,r])=>[-60,0,60].forEach(o=>makeCrane(x+o,w,r)));

  /* ---------- ships ---------- */
  const hb=(s,t)=>{let w=1;if(s<.2){const q=1-s/.2;w=1-(.5-.38*t)*q*q;}if(s>.74){const q=(s-.74)/.26;w*=1-Math.pow(q,1.5+1.6*t);}return Math.max(w,.004);};
  function hullGeo(L,W,H,k,colr,boot='#8c2f27',deck='#7d3f36'){
    const S=[];for(let i=0;i<=46;i++){const q=i/46;S.push(q<.7?q/.7*.74:.74+(q-.7)/.3*.26);}
    const T=[-.3,0,.12,.121,.35,.6,.82,1],sheer=u=>u>.8?2.6*((u-.8)/.2)**2:0;
    const pt=(u,t,sd)=>{const b=L/2-(1-Math.max(t,0))*(H*.75);return new V(-L/2+u*(b+L/2),H*t+(t>0?sheer(u)*t:0),sd*W/2*hb(u,Math.max(t,0)));};
    const mk=(rows,c)=>{const p=[],ix=[];for(const sd of[-1,1]){const o=p.length/3;for(const t of rows)for(const u of S){const q=pt(u,t,sd);p.push(q.x,q.y,q.z);}const n=S.length;for(let r=0;r<rows.length-1;r++)for(let i=0;i<n-1;i++){const a=o+r*n+i,b=a+1,d=a+n,e=d+1;sd>0?ix.push(a,b,e,a,e,d):ix.push(a,e,b,a,d,e);}}
      const o=p.length/3;for(const t of rows)for(const sd of[-1,1]){const q=pt(0,t,sd);p.push(q.x,q.y,q.z);}for(let r=0;r<rows.length-1;r++){const a=o+r*2;ix.push(a,a+1,a+3,a,a+3,a+2);}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();k.add(g,c);};
    mk(T.slice(0,3),boot);mk(T.slice(3),colr);mk([.985,1.06],'#eef0f1');
    const top=S.map(u=>pt(u,1,1)),p=[],ix=[];top.forEach(q=>p.push(q.x,q.y-.15,q.z,q.x,q.y-.15,-q.z));for(let i=0;i<top.length-1;i++){const a=2*i;ix.push(a,a+2,a+1,a+1,a+2,a+3);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getY(4)<0){for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];g.setIndex(ix);g.computeVertexNormals();}k.add(g,deck);
    k.add(new THREE.SphereGeometry(1,18,12).scale(H*.55,H*.2,W*.1).translate(L/2-H*.62,-.2,0),boot);
  }
  const winMat=M('#2b3a47',{roughness:.2,metalness:.4,emissive:'#ffd08a',emissiveIntensity:0});glow.push([winMat,1.6]);
  function house(k,w,x,z0,wd,len,dk,n){ // accommodation decks with window strips
    for(let i=0;i<n;i++){k.box(x,z0+i*3,0,len,2.75,wd,'#f2f4f4');k.box(x,z0+i*3+2.75,0,len+.5,.25,wd+.5,'#c4cbcf');for(let q=-wd/2+1.6;q<wd/2-1;q+=2.7)for(const s of[-1,1])w.box(x+s*(len/2+.02),z0+i*3+1.2,q,.12,.95,1.1,'#fff');for(let q=-len/2+1.5;q<len/2-1;q+=2.6)for(const s of[-1,1])w.box(x+q,z0+i*3+1.2,s*(wd/2+.02),1.1,.95,.12,'#fff');}
    const y=z0+n*3;k.box(x+1,y,0,len-1,3.4,dk-6,'#f6f7f7');w.box(x+1,y+1.3,0,len-.9,1.3,dk-5.9,'#fff');k.box(x+.5,y+3.4,0,len+1,.4,dk-5,'#dfe4e6');k.box(x,y-.1,0,len*.7,.4,dk,'#e3e7e9');for(const s of[-1,1]){k.box(x,y+.3,s*(dk/2-.1),len*.7,1,.15,'#f2f4f4');}
    k.beam([x,y+3.8,0],[x,y+14,0],.7,'#f0f2f2');k.beam([x,y+10,-4],[x,y+10,4],.4,'#f0f2f2');k.box(x,y+12.6,0,.5,.6,4.6,'#fff');for(const s of[-5,5])k.add(new THREE.SphereGeometry(1.2,12,8).translate(x-1,y+5,s),'#ffffff');return y;}
  function containerShip(L,W,hc,fc,fill){
    const g=new THREE.Group(),k=new Kit(),w=new Kit(),H=13;hullGeo(L,W,H,k,hc);const L0=-L/2;
    house(k,w,L0+30,H,W-7,12,W+.6,7);
    k.box(L0+17,H,0,11,8,15,'#eceff0').box(L0+17,H+8,0,8,13,9,fc).box(L0+17,H+21,0,8.1,2.4,9.1,'#23282c').box(L0+17,H+14,0,8.06,2.4,9.06,'#f3f4f4').cyl(L0+16,H+23,-2,.7,2.4,'#2b3034').cyl(L0+18,H+23,2,.6,2,'#2b3034');
    for(const s of[-1,1]){k.add(new THREE.CapsuleGeometry(1.5,5.5,6,12).rotateZ(Math.PI/2).translate(L0+30,H+9,s*(W/2-1.6)),'#ee6a1f');for(const o of[-3,3])k.beam([L0+30+o,H+6,s*(W/2-4)],[L0+30+o,H+12,s*(W/2-1.4)],.4,'#e9edee');}
    const boxes=[],rows=Math.floor((W-1)/2.56),x0=L0+43,n=Math.floor((L/2-30-x0)/14.2);
    for(let i=0;i<n;i++){const x=x0+i*14.2+6.1,u=(x+7-L0)/L,lim=W/2*hb(Math.min(u,1),1)-.6;k.box(x,H-.1,0,12.6,1.9,lim*2,'#8b4a3f');
      for(let r=0;r<rows;r++){const z=(r-(rows-1)/2)*2.56;if(Math.abs(z)+1.3>lim)continue;const wave=.5+.5*Math.sin(i*1.7+r*.25),t=clamp(Math.round(fill*(3.4+2.6*wave)-R()*1.1),0,6);for(let q=0;q<t;q++)boxes.push({x,y:H+1.85+q*2.72+1.34,z,sx:12.2,sy:2.68,sz:2.48,c:boxCol()});}
      const lx=x+7.1;for(let z=-lim+1;z<=lim-1+.01;z+=(2*lim-2)/5)k.box(lx,H,z,.5,9.5,.5,'#aeb6ba');k.box(lx,H+4.6,0,.9,.25,lim*2-1.4,'#b9c0c4').box(lx,H+9.3,0,.9,.25,lim*2-1.4,'#b9c0c4');}
    const bx=L/2-19;k.box(bx-3,H,0,.6,4.6,17,'#e3e7e9');for(const s of[-3.4,3.4])k.add(new THREE.CylinderGeometry(1.2,1.2,2.6,14).rotateX(Math.PI/2).translate(bx+3,H+2,s),'#4e6f5c');k.beam([bx+8,H,0],[bx+8,H+14,0],.8,'#eef0f0');k.beam([bx+8,H+11,-2],[bx+8,H+11,2],.4,'#eef0f0');
    for(const s of[-7,0,7])k.box(L0+4,H,s,2.6,1.8,2.2,'#4e6f5c');
    for(let x=L0+2;x<L/2-22;x+=4.5)for(const s of[-1,1]){const e=W/2*hb((x-L0)/L,1)-.3;k.box(x,H,s*e,.12,1.2,.12,'#eef0f0');}
    g.add(k.mesh(),w.mesh(winMat));if(boxes.length)g.add(inst(unitBox,boxMat,boxes));return g;}
  function carCarrier(L,W,hc,stripe){
    const g=new THREE.Group(),k=new Kit(),w=new Kit(),H=15,L0=-L/2;hullGeo(L,W,H,k,hc,'#8c2f27','#c5ccd0');
    const len=L-26,cx=-7,s=new THREE.Shape();s.moveTo(-len/2,-W/2+.2);s.lineTo(len/2-10,-W/2+.2);s.quadraticCurveTo(len/2,-W/2+2,len/2+2,0);s.quadraticCurveTo(len/2,W/2-2,len/2-10,W/2-.2);s.lineTo(-len/2,W/2-.2);
    k.add(new THREE.ExtrudeGeometry(s,{depth:16,bevelEnabled:false}).rotateX(-Math.PI/2).translate(cx,H-.2,0),'#eef1f2');
    for(const q of[-1,1]){k.box(cx-5,H+8,q*(W/2-.1),len-22,2.6,.3,stripe);for(let x=-len/2+8;x<len/2-14;x+=8)k.box(cx+x,H+2.4,q*(W/2-.12),3.6,1.3,.25,'#5e6a73');}
    const y=H+15.8;k.box(L/2-38,y,0,14,3.4,W-3,'#f8f9f9');w.box(L/2-37.9,y+1.3,0,14.1,1.2,W-2.9,'#fff');k.box(L/2-38,y+3.4,0,15,.4,W+1,'#dde2e4');k.beam([L/2-40,y+3.8,0],[L/2-40,y+14,0],.7,'#f0f2f2');k.box(L0+24,y,0,10,9,8,stripe).box(L0+24,y+9,0,10.1,1.6,8.1,'#23282c');
    for(let x=-len/2+20;x<len/2-40;x+=11)for(const q of[-8,8])k.cyl(cx+x,y,q,.9,1.6,'#cfd5d8',1.1,10);
    for(const q of[-1,1])k.add(new THREE.CapsuleGeometry(1.4,5,6,12).rotateZ(Math.PI/2).translate(L/2-54,y+1.6,q*(W/2-2.4)),'#ee6a1f');
    k.box(cx-len/2-.5,H,-7,.9,15.5,9,'#b9c2c7').box(cx-len/2-1,H+1,-7,.3,13,7.6,'#8f9aa1');for(const q of[-10.6,-3.4])k.beam([cx-len/2-1,H+15.6,q],[cx-len/2-1,H+3,q],.3,'#5e6a73');g.add(k.mesh(),w.mesh(winMat));return g;}
  function tug(){const k=new Kit(),w=new Kit(),g=new THREE.Group();hullGeo(29,11,3.2,k,'#1f2a33','#7a241d','#a8442f');k.box(-1,3.2,0,11,2.8,7,'#f3f4f4').box(1,6,0,6,3.2,5.4,'#f3f4f4').box(1,9.2,0,6.8,.4,6.2,'#c23d2a');w.box(1,7,0,6.1,1.5,5.5,'#fff');for(const s of[-2,2])k.cyl(-5,5.4,s,.8,4.4,'#c23d2a',.7,12);k.beam([0,9.6,0],[0,15,0],.35,'#eef0f0');k.box(-10,3.2,0,3,1.6,3,'#40484e');for(let i=0;i<7;i++)k.add(new THREE.TorusGeometry(.8,.35,6,12).translate(-10+i*3,1.8,5.4),'#15181a');for(let i=0;i<7;i++)k.add(new THREE.TorusGeometry(.8,.35,6,12).translate(-10+i*3,1.8,-5.4),'#15181a');g.add(k.mesh(),w.mesh(winMat));scene.add(g);return g;}
  const place=(o,x,z,a)=>{o.position.set(x,0,z);o.rotation.y=-a;scene.add(o);return o;};
  place(carCarrier(180,30,'#e9edef','#2f6fa8'),215,QN+17,Math.PI);
  place(containerShip(240,32,'#24483a','#e3e7e8',.85),515,QN+18,Math.PI);
  place(containerShip(221,32,'#1f3a5a','#d9a21b',.7),1115,QN+18,Math.PI);
  place(carCarrier(200,32,'#dfe5e8','#c8402f'),700,QS-18,Math.PI);
  const mover=containerShip(261,32,'#8c2f2a','#e8e8e8',.95);scene.add(mover);
  const tugs=[tug(),tug()];const idle=tug();place(idle,330,QN+8,Math.PI);place(tug(),365,QN+8,Math.PI);

  /* ---------- yard and road traffic ---------- */
  const truckGeo=(()=>{const k=new Kit();k.box(4.8,.7,0,2.8,3,2.5,'#ffffff').box(6.1,2.1,0,.3,1.1,2.2,'#26333d').box(-2,.9,0,12.6,.4,2.4,'#3f464b');for(const x of[4.8,2.6,-5,-6.6])for(const z of[-1.05,1.05])k.add(new THREE.CylinderGeometry(.52,.52,.4,10).rotateX(Math.PI/2).translate(x,.52,z),'#15181a');return mergeGeometries(k.g);})();
  const NT=9,trk=new THREE.InstancedMesh(truckGeo,vc,NT),tbx=new THREE.InstancedMesh(unitBox,boxMat,NT);trk.castShadow=tbx.castShadow=true;trk.frustumCulled=tbx.frustumCulled=false;for(let i=0;i<NT;i++){trk.setColorAt(i,col.set(pick(['#f2f4f4','#c23d2a','#2b5d94','#e5b32a'])));tbx.setColorAt(i,col.set(boxCol()));}scene.add(trk,tbx);
  {const k=new Kit();for(const[x,z]of[[300,QN-60],[455,QN-20],[600,QN-60],[760,QN-60],[1070,QN-20],[1180,QN-60]]){const c='#e3a421';for(const a of[-3.6,3.6])for(const b of[-2.3,2.3]){k.box(x+a,GY+.4,z+b,.7,11,.7,c);k.box(x+a,GY,z+b,1.8,1.5,.7,'#1b1e20');}for(const b of[-2.3,2.3])k.box(x,GY+11,z+b,8.6,.9,.9,c);for(const a of[-3.6,3.6])k.box(x+a,GY+11,z,.8,.8,5.2,c);k.box(x+4.6,GY+9,z,2,2.2,2,'#f4f5f5').box(x,GY+5.6,z,12.2,2.6,2.45,pick(BOX));}scene.add(k.mesh());}
  const ways=of('way').map(o=>{const p=[];for(let i=0;i<o.f.length;i+=2)p.push([o.f[i],o.f[i+1]]);const c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{p,c,L:c[c.length-1],w:o.c};});
  const NC=small?90:170,rc=new THREE.InstancedMesh(carGeo,vc,NC),cs=[];rc.castShadow=true;rc.frustumCulled=false;for(let i=0;i<NC;i++){rc.setColorAt(i,col.set(pick(CAR)));const w=pick(ways);cs.push({w,s:R()*w.L,d:R()<.5?1:-1,v:9+R()*6});}scene.add(rc);

  /* ---------- time of day ---------- */
  const envCv=document.createElement('canvas');envCv.width=1024;envCv.height=512;const pm=new THREE.PMREMGenerator(renderer);let envRT=null;
  const TIMES={day:{sun:'#fff3dd',si:2.7,dir:[.62,.72,.55],sky:['#4f8fc9','#bcd8ea','#8d9a92'],hi:1.0,exp:.95,sea:'#2a6476',fog:'#b9d2e0',lamp:0,env:.55},
    dusk:{sun:'#ffae70',si:2.8,dir:[-.86,.23,.35],sky:['#46598f','#f0ac84','#6b7390'],hc:'#9fb0e0',hi:1.5,exp:.95,sea:'#4a7393',fog:'#dba892',lamp:.55,env:.55},
    night:{sun:'#8fb0e8',si:.9,dir:[-.4,.75,.5],sky:['#0b1428','#2b4166','#141c28'],hi:1.1,exp:1.15,sea:'#17394c',fog:'#16243a',lamp:1,env:.9}};
  let lightDir=new V(.6,.7,.5);
  function setTime(k){const t=TIMES[k],g=envCv.getContext('2d'),q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,t.sky[0]);q.addColorStop(.5,t.sky[1]);q.addColorStop(.53,t.sky[2]);q.addColorStop(1,t.sky[2]);g.fillStyle=q;g.fillRect(0,0,1024,512);
    const e=new THREE.CanvasTexture(envCv);e.mapping=THREE.EquirectangularReflectionMapping;e.colorSpace=THREE.SRGBColorSpace;envRT&&envRT.dispose();envRT=pm.fromEquirectangular(e);scene.environment=envRT.texture;scene.background=envRT.texture;scene.backgroundBlurriness=.05;scene.environmentIntensity=t.env;e.dispose();
    scene.fog=new THREE.Fog(t.fog,1700,5200);sun.color.set(t.sun);sun.intensity=t.si;lightDir.set(...t.dir).normalize();hemi.color.set(t.hc||t.sky[1]);hemi.groundColor.set(t.sky[2]);hemi.intensity=t.hi;renderer.toneMappingExposure=t.exp;seaMat.color.set(t.sea);glow.forEach(([m,i])=>m.emissiveIntensity=i*t.lamp);poolMat.opacity=.5*t.lamp;}

  /* ---------- camera ---------- */
  const VIEWS={same:{t:[535,8,-50],p:[722,196,146]},harbour:{t:[560,0,110],p:[1330,560,1020]},quay:{t:[500,14,-70],p:[760,34,28]},cab:{t:[470,8,-30],p:[590,64,-24]},water:{t:[640,24,-60],p:[190,26,235]}};
  let fly=null;const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  function view(k,now){const v=VIEWS[k],asp=clamp(1.5/camera.aspect,1,2.1),t=new V(...v.t),p=new V(...v.p).sub(t).multiplyScalar(k==='quay'||k==='cab'?1:asp).add(t);if(now||reduce){camera.position.copy(p);ctl.target.copy(t);ctl.update();fly=null;}else fly={a:camera.position.clone(),b:p,c:ctl.target.clone(),d:t,q:0};}
  canvas.addEventListener('pointerdown',()=>fly=null);canvas.addEventListener('wheel',()=>fly=null,{passive:true});

  /* ---------- animation ---------- */
  let T=reduce?46:38,moving=!reduce;
  function moverPose(t){ // comes up the channel, swings off berth 3, slides in, works, leaves
    t%=190;const X=815,B=QN+18,PI=Math.PI;
    if(t<34){const q=1-(1-t/34)**2;return[lerp(-140,X,q),LANE,0,0];}
    if(t<56)return[X,LANE,PI*ease((t-34)/22),1];
    if(t<78)return[X,lerp(LANE,B,ease((t-56)/22)),PI,1];
    if(t<140)return[X,B,PI,0];
    if(t<158)return[X,lerp(B,LANE,ease((t-140)/18)),PI,1];
    const q=((t-158)/32)**2;return[lerp(X,-140,q),LANE,PI,0];}
  function animate(dt){T+=dt;
    const[x,z,a,near]=moverPose(T);mover.position.set(x,0,z);mover.rotation.y=-a;
    tugs.forEach((g,i)=>{const al=i?-92:88,off=near?24:34,c=Math.cos(a),s=Math.sin(a),sg=c>=0?1:-1;g.position.set(x+c*al-s*off*sg,0,z+s*al+c*off*sg);g.rotation.y=-(near?a-sg*Math.PI/2:a);});
    for(const c of cranes){c.q=(c.q+dt/c.T)%1;const p=c.q,sh=26,qy=-17,hs=GY+30,hd=GY+3,up=c.H-12;let tz,y,on=false;
      if(p<.12){tz=sh;y=lerp(up,hs,ease(p/.12));}else if(p<.24){tz=sh;y=lerp(hs,up,ease((p-.12)/.12));on=true;}else if(p<.48){tz=lerp(sh,qy,ease((p-.24)/.24));y=up;on=true;}else if(p<.62){tz=qy;y=lerp(up,hd,ease((p-.48)/.14));on=true;}else if(p<.76){tz=qy;y=lerp(hd,up,ease((p-.62)/.14));}else{tz=lerp(qy,sh,ease((p-.76)/.24));y=up;}
      c.tr.position.z=QN+tz;c.sp.position.set(0,y,QN+tz);c.bx.visible=on;c.ropes.position.set(0,y+4,QN+tz);c.ropes.scale.y=Math.max(.1,c.H-2-y-4);}
    for(let i=0;i<NT;i++){const s=((i*151+T*8)%1220),dir=i%2?1:-1,x=dir>0?100+s:1320-s;D.position.set(x,GY+.2,QN-(dir>0?38:41.5));D.rotation.set(0,dir>0?0:Math.PI,0);D.scale.setScalar(1);D.updateMatrix();trk.setMatrixAt(i,D.matrix);D.position.set(x-2*dir,GY+2.7,QN-(dir>0?38:41.5));D.scale.set(12.1,2.6,2.4);if(i%4===3)D.scale.setScalar(.001);D.updateMatrix();tbx.setMatrixAt(i,D.matrix);}
    trk.instanceMatrix.needsUpdate=tbx.instanceMatrix.needsUpdate=true;
    for(let i=0;i<NC;i++){const c=cs[i],w=c.w;c.s+=c.v*c.d*dt;if(c.s<0)c.s+=w.L;if(c.s>=w.L)c.s-=w.L;let j=1;while(j<w.c.length-1&&w.c[j]<c.s)j++;const a=w.p[j-1],b=w.p[j],l=(w.c[j]-w.c[j-1])||1,t=(c.s-w.c[j-1])/l,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,o=(w.w>=4?3.4:2.4)*c.d;D.position.set(lerp(a[0],b[0],t)+dz*o,GY+.45,lerp(a[1],b[1],t)-dx*o);D.rotation.set(0,-Math.atan2(dz*c.d,dx*c.d),0);D.scale.setScalar(1);D.updateMatrix();rc.setMatrixAt(i,D.matrix);}
    rc.instanceMatrix.needsUpdate=true;}

  function fitShadow(){const d=camera.position.distanceTo(ctl.target),e=clamp(d*.75,130,1300),c=sun.shadow.camera,st=e*2/sun.shadow.mapSize.x;if(Math.abs((c.right||0)-e)>e*.06){c.left=c.bottom=-e;c.right=c.top=e;c.near=50;c.far=5000;c.updateProjectionMatrix();sun.shadow.normalBias=Math.max(.12,st*1.1);}
    sun.target.position.set(Math.round(ctl.target.x/8)*8,0,Math.round(ctl.target.z/8)*8);sun.position.copy(sun.target.position).addScaledVector(lightDir,2400);sun.target.updateMatrixWorld();}
  function size(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
  new ResizeObserver(size).observe(stage);size();
  let last=performance.now(),active=true;
  function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(active){
      if(fly){fly.q=Math.min(1,fly.q+dt/1.8);const e=ease(fly.q);camera.position.lerpVectors(fly.a,fly.b,e);ctl.target.lerpVectors(fly.c,fly.d,e);if(fly.q>=1)fly=null;}
      ctl.target.y=clamp(ctl.target.y,0,70);ctl.update();if(camera.position.y<5)camera.position.y=5;
      if(moving)animate(dt);fitShadow();renderer.render(scene,camera);}
    requestAnimationFrame(frame);}
  setTime('day');view('same',true);animate(0);fitShadow();renderer.render(scene,camera);requestAnimationFrame(frame);
  return{setTime,view,setActive:v=>active=v,setMoving:v=>moving=v,isMoving:()=>moving,seek:t=>{T=t;animate(0);},info:renderer.info};
}
