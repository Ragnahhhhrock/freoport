import {lift} from './terrain.js?v=4';
/* Painted lines on roads, car parks, yards and the wharves. The bays, edge lines and arrows come from /markings.js (built by tools/markings/build-markings.py); the paint between the terminals' own stacks is worked out here from the blocks, aisles and lanes the simulation uses, so the two always agree.
   Every stripe is a flat quad in one mesh for each part of the port. Far away a 10 cm line is much thinner than a pixel and would break up into dots, so the shader widens it to about a pixel and fades it by the same amount. */
const COL={w:'#e9e7dc',y:'#e3bb3c'};
// block letters on a grid 4 wide and 6 high, drawn as strokes, like stencilled paint
const GLYPH={0:[[0,0,4,0,4,6,0,6,0,0]],1:[[1,1,2,0,2,6]],2:[[0,0,4,0,4,3,0,3,0,6,4,6]],3:[[0,0,4,0,4,6,0,6],[1,3,4,3]],4:[[0,0,0,3,4,3],[4,0,4,6]],5:[[4,0,0,0,0,3,4,3,4,6,0,6]],6:[[4,0,0,0,0,6,4,6,4,3,0,3]],7:[[0,0,4,0,4,6]],8:[[0,0,4,0,4,6,0,6,0,0],[0,3,4,3]],9:[[4,3,0,3,0,0,4,0,4,6,0,6]],
  A:[[0,6,0,0,4,0,4,6],[0,3,4,3]],B:[[0,0,3,0,3,3,0,3,0,0],[0,3,4,3,4,6,0,6,0,3]],C:[[4,0,0,0,0,6,4,6]],D:[[0,0,3,0,4,1,4,5,3,6,0,6,0,0]],E:[[4,0,0,0,0,6,4,6],[0,3,3,3]],F:[[4,0,0,0,0,6],[0,3,3,3]],K:[[0,0,0,6],[4,0,0,3,4,6]],L:[[0,0,0,6,4,6]],P:[[0,6,0,0,4,0,4,3,0,3]],R:[[0,6,0,0,4,0,4,3,0,3],[1,3,4,6]]};
/* what is painted inside the container terminals: a box for every ground slot, block names, one-way aisles, the truck lane and the wharf */
export function terminalStripes(){
  const o=[],bar=(x0,y0,x1,y1,w=.15,c='w')=>{if(!nearRoad((x0+x1)/2,(y0+y1)/2,2.2)&&!inBld((x0+x1)/2,(y0+y1)/2))o.push([x0,y0,x1,y1,w,c]);};
  const long=(x0,y0,x1,y1,w,c,on=6,gap=0)=>{const L=Math.hypot(x1-x0,y1-y0);for(let s=0;s<L;s+=on+gap){const a=s/L,b=Math.min(1,(s+on)/L);bar(x0+(x1-x0)*a,y0+(y1-y0)*a,x0+(x1-x0)*b,y0+(y1-y0)*b,w,c);}}; // in short pieces, so a line stops at a road and goes on after it
  const text=(t,x,y,h,a=0,c='w',w=.16)=>{const k=h/6,W=[...t].length*5.6-1.6,cs=Math.cos(a),sn=Math.sin(a);[...t].forEach((ch,i)=>(GLYPH[ch]||[]).forEach(p=>{for(let j=0;j+3<p.length;j+=2){const P=(u,v)=>[x+u*cs-v*sn,y+u*sn+v*cs],q=n=>P((p[n]+i*5.6-W/2)*k*.8,(p[n+1]-3)*k),A=q(j),B=q(j+2);bar(...A,...B,w,c);}}));};
  for(const q of PORT.cols){const X=1.5,Y=6.35;bar(q.x-X,q.y-Y,q.x+X,q.y-Y,.1);bar(q.x-X,q.y+Y,q.x+X,q.y+Y,.1);bar(q.x-X,q.y-Y,q.x-X,q.y+Y,.1);bar(q.x+X,q.y-Y,q.x+X,q.y+Y,.1);}
  for(const b of blocks){const y=b.y+b.h+2.6;if(b.r%2===1||b.r===3)text(b.n,b.x+b.w/2,y,2.4,0,'y',.2);else text(b.n,b.x+b.w/2,b.y-2.6,2.4,0,'y',.2);
    long(b.x-1.2,b.y-.9,b.x-1.2,b.y+b.h+.9,.15,'y');long(b.x+b.w+1.2,b.y-.9,b.x+b.w+1.2,b.y+b.h+.9,.15,'y');}
  for(const l of LOOPS)for(const x of[l.down,l.up]){long(x-3.1,TL+14,x-3.1,XL-7,.15,'w');long(x+3.1,TL+14,x+3.1,XL-7,.15,'w');}
  // the truck lane behind the stacks, in one way and out the other
  for(const y of[TL-7.4,TL+7.4])long(178,y,1290,y,.15,'w');long(178,TL,1290,TL,.12,'y',3,3);
  for(const[a,b,c,d]of[[17,-17,71,-17],[17,17,71,17],[17,-17,17,17]])long(a,TL+b,c,TL+d,.15,'y'); // the pad where the yard trucks turn round
  // the wharf: truck lanes under the cranes, landing places, a walkway line and distances along the quay
  for(const z of[QN-7,QN-13,QN-19,QN-24.6])long(68,z,1346,z,.15,z===QN-7||z===QN-24.6?'y':'w',z===QN-13||z===QN-19?3:6,z===QN-13||z===QN-19?3:0);
  long(68,QN-46.5,1346,QN-46.5,.15,'y');
  for(let x=80;x<1340;x+=20){bar(x,QN-1.9,x,QN-3,.15,'y');if((x-80)%60===0)text(String(x-80),x+3.4,QN-5.2,1.5,0,'w',.14);}
  for(const c of cranes)for(let i=0;i<9;i++)bar(c.cx-9+i*2,QN-28.6,c.cx-7.6+i*2,QN-30,.2,'y');
  return o;}
export function makeMarkings({THREE,K,GY,scene,low}){
  const all=[],layer=(L,y)=>{for(const s of L)all.push([...s,y]);};
  if(!low)K.flat(PAVEMARKS.pave.map(r=>({r})),GY+.165,K.portLit(K.M('#6a6d70',{roughness:.95})),5.5); // kerbs between a car park's bays and its aisles
  layer(PAVEMARKS.stripes(),.236);layer(terminalStripes(),.13);
  // a stripe is lifted over the hills with the ground, so long ones are cut up
  const by=new Map(),c0={w:new THREE.Color(COL.w),y:new THREE.Color(COL.y)};
  for(const[x0,y0,x1,y1,w,c,h]of all){const L=Math.hypot(x1-x0,y1-y0);if(L<.05)continue;const hilly=[[x0,y0],[x1,y1],[(x0+x1)/2,(y0+y1)/2]].some(p=>lift(p[0],p[1])!==0),n=hilly?Math.ceil(L/6):Math.ceil(L/60),k=Math.floor(x0/350)+','+Math.floor(y0/350);let q=by.get(k);if(!q)by.set(k,q={p:[],n:[],c:[],s:[],i:[]});
    const nx=-(y1-y0)/L*w/2,ny=(x1-x0)/L*w/2;for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t,b=q.p.length/3;for(const e of[1,-1]){q.p.push(x+nx*e,GY+h,y+ny*e);q.n.push(0,1,0);q.c.push(c0[c].r,c0[c].g,c0[c].b);q.s.push(nx*e*2/w,ny*e*2/w,w/2);}if(i)q.i.push(b-2,b,b-1,b-1,b,b+1);}}
  const mat=K.M('#fff',{vertexColors:true,roughness:.8,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-7.6,polygonOffsetUnits:-26}),px={value:.001};
  mat.onBeforeCompile=s=>{s.uniforms.uPx=px;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 stripe;uniform float uPx;varying float vThin;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\n{float d=-(modelViewMatrix*vec4(position,1.)).z,need=max(d,1.)*uPx*.55,half_=stripe.z;vThin=clamp(half_/need,0.,1.);transformed.xz+=stripe.xy*max(0.,need-half_);}');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vThin;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.a*=.86*pow(vThin,.8);');};
  K.portLit(mat);
  for(const q of by.values()){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(q.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(q.c,3));g.setAttribute('stripe',new THREE.Float32BufferAttribute(q.s,3));g.setIndex(q.i);
    const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.renderOrder=10;m.name='Markings';m.onBeforeRender=(r,_,cam)=>{px.value=2*Math.tan((cam.fov||1)*Math.PI/360)/r.domElement.height;};scene.add(m);}
  return{count:all.length};
}
