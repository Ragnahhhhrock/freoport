/* Building kit for the photo-based landmarks: textured masonry, brick, timber and iron, with openings, cornices, columns, domes and roofs.
   Every part goes through a local frame: x along a wall, y up, z outwards. Colours are baked per vertex and multiplied by a pale surface texture. */
export function makeBuilder(THREE,K,small){
  const {M,tex,glow,merge,rnd}=K,V3=THREE.Vector3,DS=THREE.DoubleSide,TAU=Math.PI*2;
  const n=(g,a)=>{g.fillStyle='rgba(0,0,0,'+a+')';};
  /* blocks(w,h in metres): coursed masonry; each stone gets its own tone */
  const blocks=(px,W,H,ch,lo,hi,jt,ja,tone)=>tex(px,Math.round(px*H/W),(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);const rows=Math.round(H/ch),rh=h/rows;
    for(let r=0;r<rows;r++){let x=0;const st=[];while(x<w-2){let l=(lo+rnd()*(hi-lo))/W*w;if(w-x-l<lo/W*w*.6)l=w-x;st.push([x,l]);x+=l;}const off=lo===hi?(r%2)*st[0][1]/2:0;
      for(const[a,l]of st)for(const d of off?[off,off-w]:[0]){const t=rnd();n(g,t*tone);g.fillRect(a+d,r*rh,l,rh);n(g,ja);g.fillRect(a+d,r*rh,Math.max(1,jt*w/W),rh);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(a+d+jt*w/W,r*rh+jt*w/W,l,1);}
      n(g,ja);g.fillRect(0,r*rh,w,Math.max(1,jt*w/W));}},1/W,1/H);
  const lines=(px,W,k,a,b)=>tex(px,px,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);for(let i=0;i<k;i++){n(g,a);g.fillRect(i*w/k,0,w/k*.34,w);n(g,b);g.fillRect(i*w/k,0,w/k*.1,w);}},1/W,1/W);
  const rowsT=(px,W,k,a,b)=>tex(px,px,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);for(let i=0;i<k;i++){n(g,a);g.fillRect(0,i*w/k,w,w/k*.2);for(let j=0;j<k*1.4;j++){n(g,rnd()*b);g.fillRect(j*w/(k*1.4)+(i%2)*6,i*w/k,w/(k*1.4),w/k);}}},1/W,1/W);
  const mk=(map,o={})=>M('#fff',{vertexColors:true,side:DS,roughness:.88,...(map?{map}:{}),...o});
  const mats={plain:mk(null,{roughness:.75}),
    lime:mk(blocks(512,6,6,.34,.35,1,.028,.17,.17)),       // coursed limestone rubble
    ash:mk(blocks(512,7.2,7.2,.6,1.2,1.2,.03,.22,.07)),    // dressed ashlar
    brick:mk(blocks(512,3,3,.1,.25,.25,.012,.16,.2)),
    conc:mk(tex(256,256,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);for(let i=0;i<1400;i++){n(g,rnd()*.022);const s=2+rnd()*22;g.fillRect(rnd()*w,rnd()*w,s,s*.6);}},1/9,1/9)),
    board:mk(rowsT(256,3.2,16,.2,.03)),slate:mk(rowsT(256,3,12,.22,.16),{roughness:.6}),tile:mk(rowsT(256,3.6,12,.26,.14)),
    corr:mk(lines(256,4,10,.12,.1),{roughness:.45,metalness:.25}),metal:mk(null,{roughness:.35,metalness:.55}),
    glass:mk(null,{roughness:.1,metalness:.35,emissive:'#ffd08a',emissiveIntensity:0}),dark:mk(null,{roughness:1})};
  glow.push([mats.glass,1.1]);
  const Yup=new V3(0,1,0),a=new V3(),b=new V3(),nn=new V3(),t=new V3(),s=new V3(),col=new THREE.Color();
  // planar uv in metres along each face, so stone courses run level round corners and up slopes
  const project=g=>{const p=g.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);nn.fromBufferAttribute(p,i+1).sub(a);b.fromBufferAttribute(p,i+2).sub(a);nn.cross(b).normalize();if(nn.y<0&&nn.y>-.3||nn.y>=0){}t.crossVectors(Yup,nn);if(t.lengthSq()<.01)t.set(1,0,0);t.normalize();if(t.x<0||(t.x===0&&t.z<0))t.negate();s.crossVectors(nn,t);if(s.y<0)s.negate();
      for(let k=0;k<3;k++){a.fromBufferAttribute(p,i+k);uv[(i+k)*2]=a.dot(t);uv[(i+k)*2+1]=a.dot(s);}}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));};
  class B{
    constructor(store,m){this.s=store||{};this.m=m||new THREE.Matrix4();}
    sub(x,y,z,ry=0){return new B(this.s,this.m.clone().multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x,y,z)));}
    /* a frame on the wall from p to q ([x,z] plan points): x runs p to q, z points to the right-hand side seen from above when flip is set, otherwise left */
    wall(p,q,y=0,flip=false){if(flip)[p,q]=[q,p];const w=this.sub(p[0],y,p[1],-Math.atan2(q[1]-p[1],q[0]-p[0]));w.L=Math.hypot(q[0]-p[0],q[1]-p[1]);return w;}
    put(g,c,mat='plain'){g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k);g.applyMatrix4(this.m);col.set(c);const N=g.attributes.position.count,q=new Float32Array(N*3);for(let i=0;i<N;i++)col.toArray(q,i*3);g.setAttribute('color',new THREE.BufferAttribute(q,3));if(mats[mat].map)project(g);(this.s[mat]=this.s[mat]||[]).push(g);return this;}
    box(x,y,z,w,h,d,c,mat){return this.put(new THREE.BoxGeometry(w,h,d).translate(x,y+h/2,z),c,mat);}
    bx(x0,x1,y0,y1,z0,z1,c,mat){return this.box((x0+x1)/2,y0,(z0+z1)/2,x1-x0,y1-y0,z1-z0,c,mat);}
    cyl(x,y,z,r,h,c,r2=r,N=16,mat){return this.put(new THREE.CylinderGeometry(r2,r,h,N).translate(x,y+h/2,z),c,mat);}
    ball(x,y,z,r,c,sy=1,N=14,mat){return this.put(new THREE.SphereGeometry(r,N,Math.ceil(N*.7)).scale(1,sy,1).translate(x,y,z),c,mat);}
    dome(x,y,z,r,h,c,N=20,mat){return this.put(new THREE.SphereGeometry(r,N,8,0,TAU,0,Math.PI/2).scale(1,h/r,1).translate(x,y,z),c,mat);}
    lathe(x,y,z,pts,c,N=16,mat){return this.put(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),N).translate(x,y,z),c,mat);}
    /* prism with N sides, a flat side facing +z */
    ngon(x,y,z,r,h,c,r2=r,N=8,mat){return this.put(new THREE.CylinderGeometry(r2,r,h,N,1).rotateY(Math.PI/N).translate(x,y+h/2,z),c,mat);}
    beam(p,q,w,c,d=w,mat){const A=new V3(...p),C=new V3(...q),l=A.distanceTo(C);if(l<.01)return this;const m=new THREE.Matrix4().lookAt(A,C,Math.abs(C.x-A.x)+Math.abs(C.z-A.z)<.01?new V3(1,0,0):Yup),g=new THREE.BoxGeometry(w,d,l).applyMatrix4(m);A.add(C).multiplyScalar(.5);return this.put(g.translate(A.x,A.y,A.z),c,mat);}
    rod(p,q,r,c,N=8,mat){const A=new V3(...p),C=new V3(...q),l=A.distanceTo(C),g=new THREE.CylinderGeometry(r,r,l,N,1,true);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Yup,new V3().subVectors(C,A).normalize()));A.add(C).multiplyScalar(.5);return this.put(g.translate(A.x,A.y,A.z),c,mat);}
    face(pts,c,mat){const p=[];for(let i=1;i<pts.length-1;i++)p.push(...pts[0],...pts[i],...pts[i+1]);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return this.put(g,c,mat);}
    skin(r1,r2,c,mat){const p=[],ix=[];r1.forEach((q,i)=>p.push(...q,...r2[i]));for(let i=0;i<r1.length-1;i++){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return this.put(g,c,mat);}
    /* smooth surface over a grid of points */
    mesh(rows,c,mat){const p=[],ix=[],w=rows[0].length;rows.forEach(r=>r.forEach(q=>p.push(...q)));for(let i=0;i<rows.length-1;i++)for(let j=0;j<w-1;j++){const k=i*w+j;ix.push(k,k+w,k+1,k+1,k+w,k+w+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return this.put(g,c,mat);}
    /* extrude a drawing in the x-y plane from z0 to z0+d */
    ext(sh,z0,d,c,mat,seg=10){if(Array.isArray(sh)){const q=new THREE.Shape();sh.forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));sh=q;}return this.put(new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:seg}).translate(0,0,z0),c,mat);}
    /* plan polygon ([x,z] points) as a solid from y0 to y1, grown outwards by off */
    prism(poly,y0,y1,c,mat,off=0){const q=off?offset(poly,off):poly,sh=new THREE.Shape();q.forEach((p,i)=>i?sh.lineTo(p[0],-p[1]):sh.moveTo(p[0],-p[1]));return this.put(new THREE.ExtrudeGeometry(sh,{depth:y1-y0,bevelEnabled:false}).rotateX(-Math.PI/2).translate(0,y0,0),c,mat);}
    /* opening on a wall: dark glass with a raised surround, sill and glazing bars. kind: rect, round, seg, goth */
    open(x,y,w,h,kind='rect',o={}){const c=this.sub(x,y,0),sh=shape(w,h,kind),f=o.f||'#e9e4d6',z=o.z||0;c.ext(sh,z+.02,.05,o.g||'#2f3f4b',o.gm||(o.g?'plain':'glass'),7);
      const T=top(w,h,kind),sw=o.sw===undefined?.22:o.sw;if(sw){const q=shape(w+2*sw,h,kind,sw),ho=new THREE.Path(sh.getPoints(8));q.holes.push(ho);c.ext(q,z,o.sd||.14,o.s||'#e6d9b4',o.sm,7);}
      if(o.sill!==0)c.bx(-w/2-sw-.1,w/2+sw+.1,-.2,0,z,z+.3,o.sc||o.s||'#e6d9b4');const[nx,ny]=o.bars||[0,0],bw=o.bw||.07;for(let i=1;i<=nx;i++)c.bx(-w/2+w*i/(nx+1)-bw/2,-w/2+w*i/(nx+1)+bw/2,0,T-(kind==='rect'?0:.12+Math.abs(i/(nx+1)-.5)*w*.5),z+.05,z+.1,f);for(let i=1;i<=ny;i++)c.bx(-w/2,w/2,h*i/(ny+1)-bw/2,h*i/(ny+1)+bw/2,z+.05,z+.1,f);
      if(o.key)c.ext([[-.16,T-.05],[.16,T-.05],[.24,T+.5],[-.24,T+.5]],z,.24,o.s||'#e6d9b4');
      if(o.hood){c.bx(-w/2-sw-.15,w/2+sw+.15,T+sw+.15,T+sw+.35,z,z+.4,o.s||'#e6d9b4');if(o.hood==='ped')c.ext([[-w/2-sw-.2,T+sw+.35],[w/2+sw+.2,T+sw+.35],[0,T+sw+.95]],z,.35,o.s||'#e6d9b4');}return this;}
    column(x,y,z,r,h,c){return this.box(x,y,z,r*2.7,r*.5,r*2.7,c).cyl(x,y+r*.5,z,r*1.15,r*.4,c).cyl(x,y+r*.9,z,r,h-r*2.1,c,r*.84,14).cyl(x,y+h-r*1.2,z,r*.85,r*.6,c,r*1.25,14).box(x,y+h-r*.6,z,r*2.7,r*.6,r*2.7,c);}
    gable(x0,x1,z0,z1,y,rise,c,o={}){const ov=o.ov===undefined?.4:o.ov,e=o.end===undefined?ov:o.end,zm=(z0+z1)/2,k=rise/((z1-z0)/2),mt=o.mat||'corr',T=o.t||.14;for(const q of[-1,1]){const zz=q<0?z0-ov:z1+ov,ye=y-ov*k;this.face([[x0-e,ye,zz],[x1+e,ye,zz],[x1+e,y+rise,zm],[x0-e,y+rise,zm]],c,mt).face([[x0-e,ye-T,zz],[x1+e,ye-T,zz],[x1+e,ye,zz],[x0-e,ye,zz]],o.fascia||c);
        for(const X of[x0-e,x1+e])this.face([[X,ye,zz],[X,ye-T*1.6,zz],[X,y+rise-T*1.6,zm],[X,y+rise,zm]],o.fascia||c);}if(o.wall)for(const X of[x0,x1])this.face([[X,y,z0],[X,y,z1],[X,y+rise,zm]],o.wall,o.wm);if(o.ridge!==0)this.bx(x0-e,x1+e,y+rise-.03,y+rise+.1,zm-.14,zm+.14,o.rc||c);return this;}
    hip(x0,x1,z0,z1,y,rise,c,o={}){const ov=o.ov===undefined?.4:o.ov;x0-=ov;x1+=ov;z0-=ov;z1+=ov;const W=x1-x0,D=z1-z0,al=W>=D,i=Math.min(W,D)/2*(o.k||1),zm=(z0+z1)/2,xm=(x0+x1)/2,a=al?[x0+i,y+rise,zm]:[xm,y+rise,z0+i],b=al?[x1-i,y+rise,zm]:[xm,y+rise,z1-i],mt=o.mat||'corr',P=[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]];
      if(al)this.face([P[0],P[1],b,a],c,mt).face([P[2],P[3],a,b],c,mt).face([P[1],P[2],b],c,mt).face([P[3],P[0],a],c,mt);else this.face([P[1],P[2],b,a],c,mt).face([P[3],P[0],a,b],c,mt).face([P[0],P[1],a],c,mt).face([P[2],P[3],b],c,mt);
      this.bx(x0,x1,y-.18,y+.01,z0,z1,o.fascia||c);for(const[p,q]of[[P[0],a],[P[1],al?b:a],[P[2],b],[P[3],al?a:b],[a,b]])if(Math.hypot(p[0]-q[0],p[2]-q[2])>.05)this.beam(p,q,.18,o.rc||c,.1);return this;}
    /* square or oblong spire/pyramid */
    pyr(x,y,z,w,h,c,mat='slate',top=0,N=4){return this.put(new THREE.CylinderGeometry(top*Math.SQRT1_2,w*Math.SQRT1_2,h,N,1).rotateY(Math.PI/4).translate(x,y+h/2,z),c,mat);}
    build(o={}){const g=new THREE.Group();for(const k in this.s){const m=new THREE.Mesh(merge(this.s[k]),mats[k]);m.castShadow=k!=='glass';m.receiveShadow=true;g.add(m);}return g;}
  }
  const shape=(w,h,kind,g=0)=>{const s=new THREE.Shape(),x=w/2,k=kind==='rect'&&g?g:0;s.moveTo(-x,0);s.lineTo(x,0);s.lineTo(x,h+k);if(kind==='round')s.absarc(0,h,x,0,Math.PI,false);else if(kind==='seg'){const r=w*.18+g*.6;s.quadraticCurveTo(0,h+r*2,-x,h);}else if(kind==='goth'){s.quadraticCurveTo(x*.85,h+w*.55,0,h+w*.85);s.quadraticCurveTo(-x*.85,h+w*.55,-x,h);}else s.lineTo(-x,h+k);s.lineTo(-x,0);return s;};
  const top=(w,h,k)=>k==='round'?h+w/2:k==='seg'?h+w*.18:k==='goth'?h+w*.85:h;
  const area=p=>{let A=0;p.forEach((q,i)=>{const r=p[(i+1)%p.length];A+=q[0]*r[1]-r[0]*q[1];});return A;};
  const offset=(p,d)=>{const s=area(p)>0?1:-1,N=p.length;return p.map((q,i)=>{const o=p[(i+N-1)%N],r=p[(i+1)%N],u=[q[0]-o[0],q[1]-o[1]],v=[r[0]-q[0],r[1]-q[1]],lu=Math.hypot(...u)||1,lv=Math.hypot(...v)||1,n1=[u[1]/lu*s,-u[0]/lu*s],n2=[v[1]/lv*s,-v[0]/lv*s],c=Math.max(.35,1+n1[0]*n2[0]+n1[1]*n2[1]);return[q[0]+(n1[0]+n2[0])*d/c,q[1]+(n1[1]+n2[1])*d/c];});};
  return{B,mats,shape,offset,area,TAU};
}
