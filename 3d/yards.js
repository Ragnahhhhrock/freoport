import {COLOURS,STACKS,GROUND,SLOTS,SHEDS} from './yards-data.js?v=1';
/* North Quay and the container yards: the lights, the light they throw, the stacks, and the painted ground. Everything is placed by tools/port/build-port.py from readings off an aerial photograph; this file only draws it.
   Lights (PORTLIGHTS in /port-lights.js) follow street-level photographs from Rudderham Drive and Port Beach Road:
   tee = steel pole with crossed arms of floodlights, on the wharf at DP World; crate = lattice mast with a railed platform; crown = lattice mast with a round basket; post = steel pole with a small head and a second pair of arms half way up; low = yard pole with one arm of four lamps. */
export const LIGHTBOX=[-760,-960,2420,1020]; // x, z, width, depth of the ground the light map covers
/* How bright the ground is under all the lights together: each one falls away with distance by its height, as a floodlight aimed outwards does. Read by the shader in kit.js. */
export function portLightMap(THREE){
  const[x0,z0,w,d]=LIGHTBOX,c=4,nx=Math.round(w/c),nz=Math.round(d/c),a=new Uint8Array(nx*nz*4),S=new Float32Array(nx*nz);
  for(const[x,z,h,k]of PORTLIGHTS){const R=h*1.05,A=(k==='low'?.5:k==='post'?.5:h<30?.55:.8),m=R*4.2;
    for(let j=Math.max(0,Math.floor((z-m-z0)/c));j<Math.min(nz,(z+m-z0)/c);j++)for(let i=Math.max(0,Math.floor((x-m-x0)/c));i<Math.min(nx,(x+m-x0)/c);i++){const e=Math.hypot(x0+(i+.5)*c-x,z0+(j+.5)*c-z)/R;S[j*nx+i]+=A*Math.max(0,Math.pow(1+e*e,-1.5)-.012);}}
  for(let i=0;i<S.length;i++){const v=255*(1-Math.exp(-S[i]*1.35));a[i*4]=v*.95;a[i*4+1]=v*.98;a[i*4+2]=v;a[i*4+3]=255;}
  const t=new THREE.DataTexture(a,nx,nz);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t;
}
export function makeYards({THREE,K,GY,add,lamp,small}){
  const {Kit,inst,M,vc,lampMat,flat,boxes,boxStyle}=K,GV='#a7afb3',DK='#4c545a',CT='#cbc6b8',lens=lampMat('#eef4ff',6);
  /* ---------- ground: concrete and bitumen as seen from above, and the corner marks of the box slots ---------- */
  {const by={};for(const[c,r]of GROUND)(by[c]=by[c]||[]).push({r});let o=0;for(const c in by)flat(by[c],GY+.06+o++*.002,K.portLit(M(c,{roughness:.95})),2);
   const L=[];for(let i=0;i<SLOTS.length;i+=2)L.push({x:SLOTS[i],y:GY+.1,z:SLOTS[i+1]});const g=new Kit().box(0,0,0,1.3,.02,.14,'#ece8da').box(0,0,0,.14,.02,1.3,'#ece8da').geo();if(L.length){const m=inst(g,vc,L,false);add(m);}}
  /* ---------- stacks: the top box has the colour seen from the air, the ones under it colours from the same corner of the yard ---------- */
  {const n=STACKS.reduce((a,s)=>a+s[4].length,0),m=boxes(n),D=new THREE.Object3D();let i=0;
   for(const[x,z,a,long,cs]of STACKS)cs.forEach((c,t)=>{D.position.set(x,GY+.12+t*2.6+1.3,z);D.rotation.set(0,-a+(i%2?Math.PI:0),0);D.scale.set(long?12.19:6.06,2.59,2.44);D.updateMatrix();m.setMatrixAt(i,D.matrix);boxStyle(m,i++,null,COLOURS[c]);});
   m.computeBoundingSphere();m.frustumCulled=true;add(m);}
  /* ---------- buildings missing from the map data ---------- */
  for(const[x,z,w,d,t,h,k]of SHEDS){const q=new Kit(),g=new Kit(),G=new THREE.Group();
    if(k==='office'){ // DP World's office: two storeys, cream bands, a brown stair core
      q.box(0,0,0,w,h,d,'#e9e3d3').box(-w*.18,0,0,w*.2,h+1.1,d+.5,'#a58a68').box(0,h,0,w+.8,.35,d+.8,'#d8d2c2');for(const y of[1,4.5])for(const e of[-1,1]){g.box(w*.2,y,e*(d/2+.04),w*.55,1.7,.1,'#fff');g.box(-w*.39,y,e*(d/2+.04),w*.18,1.7,.1,'#fff');}for(const y of[1,4.5])g.box(w/2+.04,y,0,.1,1.7,d*.7,'#fff');G.add(g.mesh(K.glass));}
    else{q.box(0,h-.4,0,w,.4,d,'#eef0ee');for(const a of[-1,1])for(const b of[-1,0,1])q.box(a*(w/2-.3),0,b*(d/2-.3),.25,h-.4,.25,GV);}
    G.add(q.mesh());G.position.set(x,GY+.05,z);G.rotation.y=-t*Math.PI/180;add(G);}
  /* ---------- lights ---------- */
  const flood=(k,l,x,y,z,a)=>{const c=Math.cos(a),s=Math.sin(a);k.beam([x-c*.12,y+.2,z-s*.12],[x+c*.2,y-.05,z+s*.2],.62,DK,.5);l.beam([x+c*.17,y-.04,z+s*.17],[x+c*.25,y-.1,z+s*.25],.5,'#fff',.38);};
  const lattice=()=>{const k=new Kit(),H=40,b=.62,n=small?14:26,P=[[-b,-b],[b,-b],[b,b],[-b,b]];for(const[x,z]of P)k.box(x,0,z,.13,H,.13,GV);
    for(let i=0;i<n;i++){const y0=i*H/n,y1=(i+1)*H/n;for(let f=0;f<4;f++){const A=P[f],B=P[(f+1)%4],u=(i+f)%2;k.beam([A[0],u?y0:y1,A[1]],[B[0],u?y1:y0,B[1]],.06,GV);if(i%2===0)k.beam([A[0],y0,A[1]],[B[0],y0,B[1]],.06,GV);}}return k;}; // 40 m, scaled to each mast
  const rail=(k,pts,y)=>{pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];k.box(p[0],y,p[1],.07,1.15,.07,GV);for(const h of[.6,1.15])k.beam([p[0],y+h,p[1]],[q[0],y+h,q[1]],.06,GV);});};
  const tube=(r0,r1)=>new Kit().cyl(0,0,0,r0,40,GV,r1,10);
  const HEAD={
    crate(k,l){const w=2.5,d=1.25;k.box(0,-.1,0,w*2,.14,d*2,'#8f989c');const c=[[-w,-d],[0,-d],[w,-d],[w,d],[0,d],[-w,d]];rail(k,c,0);for(const e of[-1,1]){for(let i=0;i<4;i++)flood(k,l,-1.9+i*1.27,.45,e*(d+.15),e*Math.PI/2);flood(k,l,e*(w+.15),.45,0,e>0?0:Math.PI);}},
    crown(k,l){const n=12,R=2.1,c=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;c.push([Math.cos(a)*R,Math.sin(a)*R]);k.beam([0,-1.1,0],[Math.cos(a)*R,0,Math.sin(a)*R],.07,GV);flood(k,l,Math.cos(a)*(R+.15),.25,Math.sin(a)*(R+.15),a);}k.cyl(0,-.06,0,R,.1,'#8f989c',R,16);rail(k,c,0);k.cyl(0,.1,0,.05,3,GV,.03,6);},
    tee(k,l){for(const z of[-.5,.5])k.box(0,-.12,z,5,.14,.14,GV);for(const x of[-2.2,0,2.2])k.box(x,-.12,0,.12,.14,1.1,GV);for(const e of[-1,1])for(const x of[-2.2,-1.1,1.1,2.2])flood(k,l,x,-.1,e*.7,e*Math.PI/2);},
    post(k,l){k.box(0,-.08,0,1.5,.14,1.5,'#8f989c');for(let i=0;i<4;i++){const a=i*Math.PI/2;flood(k,l,Math.cos(a)*.8,0,Math.sin(a)*.8,a);}},
    low(k,l){for(const e of[-1,1]){k.beam([0,-.35,0],[e*2.1,.1,0],.11,GV);for(const x of[1,1.95]){k.box(e*x,x*.21-.3,0,.7,.13,.42,DK);l.box(e*x,x*.21-.34,0,.6,.05,.34,'#fff');}}}
  };
  const COL={crate:[lattice(),.0],crown:[lattice(),0],tee:[tube(.42,.2),0],post:[tube(.3,.15),0],low:[tube(.2,.11),0]};
  const by={};PORTLIGHTS.forEach(p=>(by[p[3]]=by[p[3]]||[]).push(p));
  for(const t in by){const L=by[t],k=new Kit(),l=new Kit(),turn=p=>t==='low'?Math.round((p[0]*7+p[1]*3)%2)*Math.PI/2:0;HEAD[t](k,l);
    add(inst(COL[t][0].geo(),vc,L.map(([x,z,h])=>({x,y:GY+.1,z,sy:h/40,a:0}))),inst(k.geo(),vc,L.map(p=>({x:p[0],y:GY+.1+p[2],z:p[1],a:turn(p)}))),inst(l.geo(),lens,L.map(p=>({x:p[0],y:GY+.1+p[2],z:p[1],a:turn(p)})),false));
    // footing: an eight-sided concrete island under the lattice masts, a block under the wharf poles, a small plinth under the rest
    const f=new Kit();if(t==='crate'||t==='crown')f.cyl(0,0,0,2,.55,CT,1.9,8).cyl(0,.5,0,1.1,.25,'#b7b2a5',1.1,4);else if(t==='tee')f.box(0,0,0,2.1,.9,2.1,CT);else f.cyl(0,0,0,.6,.35,CT,.55,10);
    add(inst(f.geo(),vc,L.map(([x,z])=>({x,y:GY+.05,z}))));
    if(t==='post'){const q=new Kit(),e=new Kit();for(const s of[-1,1]){q.beam([0,0,0],[s*1.7,.1,0],.12,GV);for(const x of[.9,1.7])flood(q,e,s*x,0,0,s>0?0:Math.PI);}const at=L.map(p=>({x:p[0],y:GY+p[2]*.55,z:p[1]}));add(inst(q.geo(),vc,at),inst(e.geo(),lens,at,false));}
    L.forEach(([x,z,h])=>lamp(x,GY+h,z,h>35?19:h>25?13:10,'white',h>35?1:.85));}
}
