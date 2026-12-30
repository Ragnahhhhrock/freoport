/* Shared materials, textures and geometry helpers for the 3D port. */
export function makeKit(THREE,merge,GY,scene,small){
  /* Light from the port's masts after dark (portLightMap in yards.js): a map of how bright the ground is, added to whatever stands there, so boxes, cranes, trucks and paving are lit alike. Tops get more of it than sides, and nothing above the masts gets any. */
  const portU={map:{value:null},box:{value:new THREE.Vector4(0,0,1,1)},k:{value:0}};
  const portLit=m=>{const was=m.onBeforeCompile,key='port|'+was.toString();m.onBeforeCompile=(s,r)=>{was.call(m,s,r);s.uniforms.portMap=portU.map;s.uniforms.portBox=portU.box;s.uniforms.portK=portU.k;
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vPort;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvPort=(modelMatrix*q).xyz;}');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vPort;uniform sampler2D portMap;uniform vec4 portBox;uniform float portK;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nif(portK>.01){vec2 q=(vPort.xz-portBox.xy)/portBox.zw;if(q.x>0.&&q.y>0.&&q.x<1.&&q.y<1.)totalEmissiveRadiance+=diffuseColor.rgb*texture2D(portMap,q).rgb*portK*(.42+.58*max(0.,dot(normal,(viewMatrix*vec4(0.,1.,0.,0.)).xyz)))*smoothstep(48.,28.,vPort.y);}');};
    m.customProgramCacheKey=()=>key;return m;};
  let seed=98;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const pick=a=>a[Math.floor(rnd()*a.length)],V3=THREE.Vector3,glow=[],drawn=[]; // drawn: canvas pictures not yet on the graphics chip (slim.js)
  // phones and lower detail draw the larger pictures at half size: a quarter of the memory
  const tex=(w,h,fn,rx=1,ry=1)=>{const c=document.createElement('canvas');const q=small&&w>=512?.5:1,x=c.getContext('2d');c.width=Math.round(w*q);c.height=Math.round(h*q);x.scale(c.width/w,c.height/h);fn(x,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;drawn.push(t);return t;};
  const M=(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.8,...o});
  const vc=M('#ffffff',{vertexColors:true,roughness:.62});
  /* Wheels that steer. Parts built inside Kit.steer() carry their pivot (x, z) and two gains; each instance has two angles (aSteer: front, rear), so the wheels turn inside one shared mesh. Right is positive, as in the model's headings. */
  /* Wheels that roll. Parts built inside Kit.roll() carry their axle (x, height = radius) in axl; aSteer also holds how far the vehicle has gone and how far it goes in one frame, both in metres. A wheel turns by distance / radius, so it never slips.
     Parts built inside Kit.blur() are one of a ring of n spokes or holes: as they pass too quickly for the screen to show, they fade to the average grey of the wheel, as they do to the eye. Without that a wheel seems to turn backwards at speed. */
  const steerVS=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 piv;attribute vec4 axl;attribute vec4 aSteer;vec2 rollBy(vec2 p){float a=axl.y>0.?aSteer.z*1000./axl.y:0.,c=cos(a),n=sin(a);return vec2(p.x*c+p.y*n,p.y*c-p.x*n);}vec2 steerBy(vec2 p){float a=dot(aSteer.xy,piv.zw),c=cos(a),n=sin(a);return vec2(p.x*c-p.y*n,p.x*n+p.y*c);}')
    .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal.xy=rollBy(objectNormal.xy);objectNormal.xz=steerBy(objectNormal.xz);').replace('#include <begin_vertex>','#include <begin_vertex>\nif(axl.y>0.){vec2 q=axl.xy*.001;transformed.xy=q+rollBy(transformed.xy-q);\n#ifdef USE_COLOR\nif(axl.w>0.)vColor.xyz=mix(vColor.xyz,vec3(axl.z*.001),.94*smoothstep(.16,.4,abs(aSteer.w)/q.y*axl.w/6.2832));\n#endif\n}\ntransformed.xz=piv.xy+steerBy(transformed.xz-piv.xy);');};
  const steerable=m=>{m.onBeforeCompile=s=>steerVS(s);return m;},vcS=steerable(M('#ffffff',{vertexColors:true,roughness:.62}));
  // road vehicles: the colour of each vehicle goes on its white panels only, so glass, wheels, lights and chrome keep their own
  const paint=M('#ffffff',{vertexColors:true,roughness:.5,shadowSide:THREE.FrontSide}); /* the shadow bias is over a metre deep here, so roofs must cast, not floors */paint.onBeforeCompile=s=>{steerVS(s);s.vertexShader=s.vertexShader.replace('#include <color_vertex>','vColor.xyz=color.xyz;\n#ifdef USE_INSTANCING_COLOR\nvColor.xyz*=mix(vec3(1.),instanceColor.xyz,step(.985,min(color.r,min(color.g,color.b))));\n#endif');};
  portLit(vc);portLit(vcS);portLit(paint);
  const lampMat=(c,i)=>{const m=M(c,{emissive:c,emissiveIntensity:0});glow.push([m,i]);return m;};
  const glass=M('#2b3b48',{roughness:.12,metalness:.35,emissive:'#ffd08a',emissiveIntensity:0});glow.push([glass,1.3]);
  const tint=(g,c)=>{const k=new THREE.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;};
  const strip=g=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g;};
  const Y=new V3(0,1,0),X=new V3(1,0,0);
  class Kit{
    constructor(){this.g=[];}
    add(g,c){this.g.push(strip(tint(g,c)));return this;}
    box(x,y,z,w,h,d,c,ry=0){const g=new THREE.BoxGeometry(w,h,d);if(ry)g.rotateY(ry);return this.add(g.translate(x,y+h/2,z),c);}
    beam(a,b,w,c,d=w){const A=new V3(...a),B=new V3(...b),l=A.distanceTo(B);if(l<.01)return this;const g=new THREE.BoxGeometry(w,d,l),m=new THREE.Matrix4().lookAt(A,B,Math.abs(B.x-A.x)+Math.abs(B.z-A.z)<.01?X:Y);g.applyMatrix4(m);A.add(B).multiplyScalar(.5);return this.add(g.translate(A.x,A.y,A.z),c);}
    cyl(x,y,z,r,h,c,r2=r,n=14){return this.add(new THREE.CylinderGeometry(r2,r,h,n).translate(x,y+h/2,z),c);}
    ball(x,y,z,r,c,sy=1,n=14){return this.add(new THREE.SphereGeometry(r,n,Math.ceil(n*.7)).scale(1,sy,1).translate(x,y,z),c);}
    // quad strip from two rows of points; both sides are shaded
    skin(a,b,c,both=true){const p=[],ix=[];a.forEach((q,i)=>p.push(...q,...b[i]));for(let i=0;i<a.length-1;i++){const k=i*2;ix.push(k,k+2,k+1,k+1,k+2,k+3);}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();this.add(g,c);
      if(both){const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const r=[];for(let i=0;i<ix.length;i+=3)r.push(ix[i],ix[i+2],ix[i+1]);h.setIndex(r);h.computeVertexNormals();this.add(h,c);}return this;}
    face(pts,c){const p=[];for(let i=1;i<pts.length-1;i++)p.push(...pts[0],...pts[i],...pts[i+1]);for(const rev of[0,1]){const q=[];for(let i=0;i<p.length;i+=9){q.push(...p.slice(i,i+3));q.push(...(rev?p.slice(i+6,i+9):p.slice(i+3,i+6)));q.push(...(rev?p.slice(i+3,i+6):p.slice(i+6,i+9)));}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(q,3));g.computeVertexNormals();this.add(g,c);}return this;}
    // parts added by fn turn about (x, z): by f times the instance's front angle plus r times its rear angle
    steer(x,z,f,r,fn){const n=this.g.length;fn();for(let i=n;i<this.g.length;i++)this.g[i].pv=[x,z,f,r];return this;}
    // parts added by fn roll with the vehicle about an axle at x, r above the ground
    roll(x,r,fn){const n=this.g.length;fn();for(let i=n;i<this.g.length;i++)this.g[i].ax=[x,r];return this;}
    // parts added by fn are a ring of n, which fades to the grey m (0 to 1) at speed
    blur(n,m,fn){const f=this.g.length;fn();for(let i=f;i<this.g.length;i++)this.g[i].sp=[m,n];return this;}
    // n holes of radius q in the face of a wheel, R from its middle; s is the side they face. One stays sharp at road speeds, so the wheel can still be seen to turn.
    holes(x,y,z,s,R,q,n,c,m,seg=6){for(let i=0;i<n;i++)this.blur(i?n:1,m,()=>{const a=i/n*Math.PI*2,g=new THREE.CircleGeometry(q,seg);if(s<0)g.rotateY(Math.PI);g.rotateZ(s<0?a:a+Math.PI);this.add(g.translate(x+Math.cos(a)*R,y+Math.sin(a)*R,z),c);});return this;}
    /* a train wheel standing on the rail (y = 0): bright steel tread, dark web with holes, hub. cap: how far out the end of the axle shows, with its three bolts, as on freight bogies */
    railWheel(x,z,r,w=.14,cap=0){const s=Math.sign(z),n=small?12:20,cy=(z0,q,d,c,m=n)=>this.add(new THREE.CylinderGeometry(q,q,d,m).rotateX(Math.PI/2).translate(x,r,z0),c);
      return this.roll(x,r,()=>{cy(z,r,w,'#b4b9bc');cy(z+s*.006,r*.84,w,'#7a7068');this.holes(x,r,z+s*(w/2+.009),s,r*.56,r*.15,small?4:6,'#121314',.13);cy(z+s*.02,r*.27,w,'#8d857d',10);
        if(cap){const c=s*cap;cy(c,r*.36,.06,'#a7adb1',14);for(let i=0;i<3;i++){const a=i/3*Math.PI*2;this.blur(i?3:1,.32,()=>this.add(new THREE.CylinderGeometry(r*.075,r*.075,.02,6).rotateX(Math.PI/2).translate(x+Math.cos(a)*r*.22,r+Math.sin(a)*r*.22,c+s*.035),'#1a1c1e'));}}});}
    geo(s=1){if(this.g.some(g=>g.pv||g.ax))for(const g of this.g){const n=g.attributes.position.count,a=new Float32Array(n*4),p=g.pv;if(p)for(let i=0;i<n;i++)a.set([p[0]*s,p[1]*s,p[2],p[3]],i*4);g.setAttribute('piv',new THREE.BufferAttribute(a,4));const e=new Int16Array(n*4),u=g.ax,v=g.sp||[0,0];if(u)for(let i=0;i<n;i++)e.set([Math.round(u[0]*s*1000),Math.round(u[1]*s*1000),Math.round(v[0]*1000),v[1]],i*4);g.setAttribute('axl',new THREE.BufferAttribute(e,4));}
      const g=merge(this.g);if(s!==1)g.scale(s,s,s);return g;}
    mesh(mat=vc){const m=new THREE.Mesh(this.geo(),mat);m.castShadow=m.receiveShadow=true;return m;}
    get empty(){return !this.g.length;}
  }
  const shapeOf=r=>{const mk=(f,C)=>{const s=new C();for(let i=0;i<f.length;i+=2)i?s.lineTo(f[i],-f[i+1]):s.moveTo(f[i],-f[i+1]);return s;};const s=mk(r[0],THREE.Shape);s.holes=r.slice(1).map(h=>mk(h,THREE.Path));return s;};
  const flat=(list,y,mat,order=0)=>{const g=new THREE.ShapeGeometry(list.map(o=>shapeOf(o.r)));g.rotateX(-Math.PI/2);g.translate(0,y,0);if(order){mat.polygonOffset=true;mat.polygonOffsetFactor=-order;mat.polygonOffsetUnits=-order*3;}const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.renderOrder=order;scene.add(m);return m;};
  const D=new THREE.Object3D(),col=new THREE.Color();
  const inst=(geo,mat,list,shadow=true)=>{const m=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((o,i)=>{D.position.set(o.x,o.y,o.z);D.rotation.set(o.rx||0,o.a||0,o.rz||0);D.scale.set(o.sx||1,o.sy||1,o.sz||1);D.updateMatrix();m.setMatrixAt(i,D.matrix);m.setColorAt(i,col.set(o.c||'#fff'));});m.castShadow=shadow;m.receiveShadow=true;m.computeBoundingSphere();return m;};

  /* ---------- containers: one atlas row per livery (side, doors, roof), drawn once and instanced ---------- */
  const rows=LIV.length,RH=128,cw=2048;
  const atlas=(()=>{const c=document.createElement('canvas');const s=small?.5:1;c.width=cw*s;c.height=RH*rows*s;const g=c.getContext('2d');g.scale(s,s);
    LIV.forEach((L,r)=>{const y=r*RH,sw=1408,dw=256,rw=cw-sw-dw;g.fillStyle=L.c;g.fillRect(0,y,cw,RH);
      for(let i=0;i<40;i++){const x=i*sw/40;g.fillStyle='rgba(0,0,0,.17)';g.fillRect(x,y+9,sw/40*.4,RH-18);g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x+sw/40*.42,y+9,sw/40*.16,RH-18);}
      if(L.band){g.fillStyle=L.band;g.fillRect(0,y+RH*.78,sw,RH*.13);}
      if(L.n){g.fillStyle=L.t;let fs=70;g.font='700 '+fs+'px Arial,Helvetica,sans-serif';const w=g.measureText(L.n).width;fs=Math.min(fs,fs*sw*.62/w);g.font='700 '+fs+'px Arial,Helvetica,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(L.n,sw/2,y+RH*(L.band?.42:.5));}
      const x=sw;g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+dw/2-3,y+8,6,RH-16);for(const u of[.14,.36,.64,.86]){g.fillStyle='rgba(235,235,235,.75)';g.fillRect(x+dw*u-4,y+7,7,RH-14);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+dw*u+3,y+7,3,RH-14);}
      const q=sw+dw;for(let i=0;i<18;i++){g.fillStyle='rgba(0,0,0,.1)';g.fillRect(q+i*rw/18,y+6,rw/18*.45,RH-12);}g.fillStyle='rgba(255,255,255,.1)';g.fillRect(q,y,rw,RH);
      g.fillStyle='rgba(0,0,0,.3)';for(const[a,b]of[[0,sw],[sw,dw],[q,rw]]){g.fillRect(a,y,b,6);g.fillRect(a,y+RH-6,b,6);g.fillRect(a,y,7,RH);g.fillRect(a+b-7,y,7,RH);}});
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.flipY=false;drawn.push(t);return t;})();
  const boxGeo=()=>{const g=new THREE.BoxGeometry(1,1,1),u=g.attributes.uv,sp=[[.6875,.125],[.6875,.125],[.8125,.1875],[.8125,.1875],[0,.6875],[0,.6875]];for(let f=0;f<6;f++)for(let i=0;i<4;i++){const k=f*4+i;u.setXY(k,sp[f][0]+u.getX(k)*sp[f][1],1-u.getY(k));}g.clearGroups();return g;};
  const boxMat=M('#fff',{map:atlas,roughness:.58,metalness:.1});
  boxMat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aRow;').replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2(uv.x,(aRow+clamp(uv.y,.02,.98))/'+rows.toFixed(1)+');');};
  portLit(boxMat);
  const wts=[];LIV.forEach((l,i)=>{for(let k=0;k<l.w;k++)wts.push(i);});
  const boxes=n=>{const g=boxGeo();g.setAttribute('aRow',new THREE.InstancedBufferAttribute(new Float32Array(n),1));const m=new THREE.InstancedMesh(g,boxMat,n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;for(let i=0;i<n;i++)m.setColorAt(i,col.set('#fff'));return m;};
  const nearest=new Map(),rgb=c=>{col.set(c);return[col.r,col.g,col.b];},LR=LIV.map(l=>rgb(l.c));
  function boxStyle(m,i,L,c,wear){ // livery row; a colour without a livery goes to the closest plain or painted one
    let r=L?LIV.indexOf(L):-1;if(r<0){r=nearest.get(c);if(r===undefined){const q=rgb(c);let b=1e9;LR.forEach((p,k)=>{const d=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(d<b){b=d;r=k;}});nearest.set(c,r);}}
    m.geometry.attributes.aRow.setX(i,r);const h=((i*2654435761)>>>0)/4294967296,w=wear||.72+.3*h;m.setColorAt(i,col.setRGB(w,w*(.97+.03*h),w*(.93+.06*h)));}
  // the box drawn at place i, so that it looks the same when it is moved: L livery, c colour, w weathering
  const boxOf=(m,i)=>{const L=LIV[m.geometry.attributes.aRow.getX(i)];m.getColorAt(i,col);return{L,c:L.c,w:col.r};};
  const cargo=list=>{const m=boxes(list.length);list.forEach((o,i)=>{D.position.set(o.x,o.y,o.z);D.rotation.set(0,i%2?Math.PI:0,0);D.scale.set(o.L||12.19,2.59,2.44);D.updateMatrix();m.setMatrixAt(i,D.matrix);boxStyle(m,i,LIV[pick(wts)]);});return m;};
  /* flat lettering */
  const sign=(txt,w,h,color,o={})=>{const f=Math.max(64,Math.min(1024,Math.round(w/h*128))),t=tex(f,128,(g)=>{if(o.bg){g.fillStyle=o.bg;g.fillRect(0,0,f,128);}g.fillStyle=color;let s=100;g.font=(o.font||'700 ')+s+'px Arial,Helvetica,sans-serif';const m=g.measureText(txt).width;s=Math.min(s,s*f*.94/m);g.font=(o.font||'700 ')+s+'px Arial,Helvetica,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,f/2,68);});
    // o.lit: an illuminated sign, which glows after dark
    const sm=M('#fff',{...(o.lit?{emissive:'#fff',emissiveMap:t,emissiveIntensity:0}:{}),map:t,transparent:!o.bg,alphaTest:o.bg?0:.35,roughness:.7,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,side:o.side||THREE.FrontSide});if(o.lit)glow.push([sm,o.lit]);
    return new THREE.Mesh(new THREE.PlaneGeometry(w,h),sm);};
  // planting asked for by other files, drawn by trees.js: kind, x, z, crown radius, height, ground height (left out: the ground there)
  const planted=[],plant=(...a)=>{planted.push(a);};
  // cars other files want parked for good, drawn in r3d.js: type (cars.js), x, z, turn about y, paint
  const parked=[],park=(k,x,z,a,c)=>{parked.push({k,x,z,a,c});};
  return{drawn,parked,park,portU,portLit,planted,plant,M,tex,Kit,inst,flat,glow,vc,paint,vcS,steerable,rnd,pick,lampMat,glass,shapeOf,boxes,boxStyle,boxOf,cargo,sign,tint,strip,merge};
}
