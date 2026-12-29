/* Moving sea for the 3D port (home page). The /map/ view keeps its flat colour.
   Swell and wind waves are sums of real wave trains at true scale (1 unit = 1 m) and true speed, driven by the Open-Meteo marine model for Gage Roads.
   - fields(): travel time of the swell across an estimated seabed (eikonal equation), so crests slow, bend and wrap round the moles; plus how much swell and wind each spot is exposed to.
   - the same sums run on the graphics card (surface) and in ride() (how vessels heave, pitch and roll).
   Estimated: seabed depths, sheltering, surf and foam. Measured or forecast: height, period, direction and wind. */
const G=9.81,TAU=Math.PI*2,D2=Math.PI/180;
const X0=-3300,Y0=-2300,CB=6,NBX=1150,NBY=750,C=12,NX=575,NY=375,DEEP=13;
const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},cl=(x,a,b)=>Math.min(b,Math.max(a,x));
// wave number for a frequency in a depth of water (dispersion relation)
const waveK=(w,h)=>{let k=w*w/G/Math.sqrt(Math.tanh(w*w*h/G));for(let i=0;i<4;i++){const t=Math.tanh(k*h),f=G*k*t-w*w;k-=f/(G*t+G*k*h*(1-t*t));}return k;};

export function makeOcean({THREE,scene,seaMat,of,small}){
  /* ---------- the shore: sea, harbour and sand on a 6 m grid, with distance from each ---------- */
  const n=NBX*NBY,cvs=()=>{const c=document.createElement('canvas');c.width=NBX;c.height=NBY;return c.getContext('2d',{willReadFrequently:true});};
  const poly=(g,f)=>{g.beginPath();for(let i=0;i<f.length;i+=2)g[i?'lineTo':'moveTo']((f[i]-X0)/CB,(f[i+1]-Y0)/CB);g.closePath();g.fill();};
  const g1=cvs(),g2=cvs(),g3=cvs();g1.fillStyle='#fff';g1.fillRect(0,0,NBX,NBY);g1.fillStyle='#000';poly(g1,LAND.f);g1.fillStyle='#fff';g2.fillStyle=g3.fillStyle='#fff';
  LAYERS.water.forEach(o=>{poly(g1,o.f);poly(g2,o.f);});of('sand').forEach(o=>poly(g3,o.r[0]));
  const a1=g1.getImageData(0,0,NBX,NBY).data,a2=g2.getImageData(0,0,NBX,NBY).data,a3=g3.getImageData(0,0,NBX,NBY).data;
  const dist=on=>{const d=new Float32Array(n),w=NBX,h=NBY,r=Math.SQRT2;for(let i=0;i<n;i++)d[i]=on(i)?0:1e4;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;let v=d[i];if(x)v=Math.min(v,d[i-1]+1);if(y){v=Math.min(v,d[i-w]+1);if(x)v=Math.min(v,d[i-w-1]+r);if(x<w-1)v=Math.min(v,d[i-w+1]+r);}d[i]=v;}
    for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;let v=d[i];if(x<w-1)v=Math.min(v,d[i+1]+1);if(y<h-1){v=Math.min(v,d[i+w]+1);if(x<w-1)v=Math.min(v,d[i+w+1]+r);if(x)v=Math.min(v,d[i+w-1]+r);}d[i]=v;}
    for(let i=0;i<n;i++)d[i]*=CB;return d;};
  const wet=i=>a1[i*4]>127,harb=i=>a2[i*4]>127,dl=dist(i=>!wet(i)),dw=dist(wet),ds=dist(i=>a3[i*4]>127&&dw[i]<40),bed=new Float32Array(n);
  // the Fishing Boat Harbour is walled: Bathers Beach is just over the road, but its sand must not run down into the basin
  for(let y=0;y<NBY;y++)for(let x=0;x<NBX;x++){const X=X0+(x+.5)*CB,Y=Y0+(y+.5)*CB;if(X>-700&&X<-500&&Y>794&&Y<1110)ds[y*NBX+x]=1e4;}
  // estimated seabed: beaches shelve gently, moles and quays drop straight into deep water
  for(let i=0;i<n;i++){if(!wet(i)){bed[i]=2.05;continue;}if(harb(i)){bed[i]=-Math.min(DEEP,4+dl[i]*.3);continue;}
    const s=Math.max(0,ds[i]-CB),b=s<30?1.9-.075*s:-.35-.02*(s-30),r=-(3+dl[i]*.12);bed[i]=Math.max(-DEEP,ds[i]<900?Math.max(b,r):r);}
  {const t=Float32Array.from(bed);for(let p=0;p<2;p++){for(let y=1;y<NBY-1;y++)for(let x=1;x<NBX-1;x++){const i=y*NBX+x;t[i]=(bed[i]*4+(bed[i-1]+bed[i+1]+bed[i-NBX]+bed[i+NBX])*2+bed[i-1-NBX]+bed[i+1-NBX]+bed[i-1+NBX]+bed[i+1+NBX])/16;}bed.set(t);}}
  /* beach: the sand slopes down through the waterline, so waves run up it */
  {const ok=i=>wet(i)&&!harb(i)&&ds[i]<66,pos=[],col=[],idx=[],id=new Map(),k=new THREE.Color(),dry=new THREE.Color('#dccb9f'),dmp=new THREE.Color('#a48f67');
    const v=(x,y)=>{const i=y*NBX+x;let q=id.get(i);if(q===undefined){q=pos.length/3;id.set(i,q);const h=wet(i)?bed[i]:2.0;pos.push(X0+(x+.5)*CB,h,Y0+(y+.5)*CB);k.copy(dmp).lerp(dry,smooth(.45,1.15,h));col.push(k.r,k.g,k.b);}return q;};
    for(let y=2;y<NBY-3;y++)for(let x=2;x<NBX-3;x++){const i=y*NBX+x;if(!(ok(i)||ok(i+1)||ok(i+NBX)||ok(i+NBX+1)))continue;const a=v(x,y),b=v(x+1,y),c=v(x,y+1),d=v(x+1,y+1);idx.push(a,c,b,b,c,d);}
    if(idx.length){const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pos,3)).setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
      var beach=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}));beach.receiveShadow=true;scene.add(beach);}}

  /* ---------- swell and wind fields on a 12 m grid ---------- */
  const m=NX*NY,sea=new Uint8Array(m),hC=new Float32Array(m),A=new Float32Array(m*4),B=new Uint16Array(n*4),half=THREE.DataUtils.toHalfFloat,wf=new Float32Array(m).fill(1);
  for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const q=(y*2)*NBX+x*2,j=y*NX+x;let s=0,b=0;for(const o of[0,1,NBX,NBX+1]){s+=wet(q+o)?1:0;b+=bed[q+o]/4;}sea[j]=s>1?1:0;hC[j]=Math.max(.7,-b);}
  const blur=(f,p)=>{const t=new Float32Array(m);while(p--){for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const i=y*NX+x;if(!sea[i]){t[i]=f[i];continue;}let s=f[i]*2,w=2;
    if(x&&sea[i-1]){s+=f[i-1];w++;}if(x<NX-1&&sea[i+1]){s+=f[i+1];w++;}if(y&&sea[i-NX]){s+=f[i-NX];w++;}if(y<NY-1&&sea[i+NX]){s+=f[i+NX];w++;}t[i]=s/w;}f.set(t);}};
  // share of open water seen looking back the way the waves came from, over a spread of directions
  function exposure(dx,dy,spread,reach,part){const out=new Float32Array(m),R=9,rays=[];let W=0;for(let r=0;r<R;r++){const o=(r/(R-1)*2-1)*spread,w=Math.cos(o/spread*1.35);W+=w;rays.push([-(dx*Math.cos(o)-dy*Math.sin(o)),-(dx*Math.sin(o)+dy*Math.cos(o)),w]);}
    const N=Math.ceil(reach/(C*1.5));for(let y=0;y<NY;y+=2)for(let x=0;x<NX;x+=2){let e=0;for(const[rx,ry,w]of rays){let s=1;for(;s<=N;s++){const X=Math.round(x+rx*s*1.5),Y=Math.round(y+ry*s*1.5);if(X<0||Y<0||X>=NX||Y>=NY){s=N+1;break;}if(!sea[Y*NX+X])break;}e+=w*(s>N?1:part?Math.sqrt(s/N):0);}
      e/=W;for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])if(x+a<NX&&y+b<NY)out[(y+b)*NX+x+a]=e;}
    blur(out,8);return out;}
  function fields(dx,dy,T){const w=TAU/T,lut=[];for(let i=0;i<=140;i++)lut.push(waveK(w,Math.max(.3,i*.1))/w);const slow=j=>lut[Math.min(140,Math.round(hC[j]*10))],s0=lut[Math.round(DEEP*10)];
    const tau=new Float32Array(m).fill(1e9),done=new Uint8Array(m),hv=[],hi=[];
    const push=(v,i)=>{let c=hv.length;hv.push(v);hi.push(i);while(c){const p=(c-1)>>1;if(hv[p]<=v)break;hv[c]=hv[p];hi[c]=hi[p];c=p;}hv[c]=v;hi[c]=i;};
    const pop=()=>{const r=hi[0],v=hv.pop(),i=hi.pop(),L=hv.length;if(L){let p=0;for(;;){let c=2*p+1;if(c>=L)break;if(c+1<L&&hv[c+1]<hv[c])c++;if(hv[c]>=v)break;hv[p]=hv[c];hi[p]=hi[c];p=c;}hv[p]=v;hi[p]=i;}return r;};
    const plan=(x,y)=>((X0+(x+.5)*C)*dx+(Y0+(y+.5)*C)*dy)*s0,seed=(x,y)=>{const i=y*NX+x;if(sea[i]&&!done[i]){tau[i]=plan(x,y);push(tau[i],i);}};
    for(let y=0;y<NY;y++)seed(dx>0?0:NX-1,y);for(let x=0;x<NX;x++)seed(x,dy>0?0:NY-1);
    while(hv.length){const i=pop();if(done[i])continue;done[i]=1;const x=i%NX,y=(i/NX)|0;
      for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+a,Y=y+b;if(X<0||Y<0||X>=NX||Y>=NY)continue;const j=Y*NX+X;if(done[j]||!sea[j])continue;
        const u=Math.min(X?tau[j-1]:1e9,X<NX-1?tau[j+1]:1e9),v=Math.min(Y?tau[j-NX]:1e9,Y<NY-1?tau[j+NX]:1e9),f=slow(j)*C,q=Math.abs(u-v),t=q>=f?Math.min(u,v)+f:(u+v+Math.sqrt(2*f*f-q*q))/2;if(t<tau[j]){tau[j]=t;push(t,j);}}}
    for(let i=0;i<m;i++)if(sea[i]&&tau[i]>1e8)tau[i]=plan(i%NX,(i/NX)|0);
    blur(tau,5);const E=exposure(dx,dy,32*D2,2600,false),gx=new Float32Array(m),gy=new Float32Array(m);
    for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const i=y*NX+x;if(!sea[i])continue;const l=x&&sea[i-1],r=x<NX-1&&sea[i+1],u=y&&sea[i-NX],d=y<NY-1&&sea[i+NX];
      gx[i]=l||r?((r?tau[i+1]:tau[i])-(l?tau[i-1]:tau[i]))/(C*((l?1:0)+(r?1:0))):0;gy[i]=u||d?((d?tau[i+NX]:tau[i])-(u?tau[i-NX]:tau[i]))/(C*((u?1:0)+(d?1:0))):0;
      const h=hC[i];E[i]=(.05+.95*E[i])*Math.min(1.45,Math.pow(DEEP/Math.max(h,1.5),.2));}
    // carry the values a few cells under the land, so nothing breaks at the shoreline
    const has=Uint8Array.from(sea);for(let p=0;p<3;p++){const add=[];for(let y=1;y<NY-1;y++)for(let x=1;x<NX-1;x++){const i=y*NX+x;if(has[i])continue;let c=0,t=0,a=0,b=0,e=0;for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const j=i+u+v*NX;if(!has[j])continue;c++;t+=tau[j]-(gx[j]*u+gy[j]*v)*C;a+=gx[j];b+=gy[j];e+=E[j];}if(c)add.push([i,t/c,a/c,b/c,e/c]);}add.forEach(([i,t,a,b,e])=>{has[i]=1;tau[i]=t;gx[i]=a;gy[i]=b;E[i]=e;});}
    for(let i=0;i<m;i++){A[i*4]=has[i]?tau[i]:plan(i%NX,(i/NX)|0);A[i*4+1]=gx[i];A[i*4+2]=gy[i];A[i*4+3]=has[i]?E[i]:0;}tA.needsUpdate=true;U.uS0.value.set(dx*s0,dy*s0);}
  function windField(dx,dy){wf.set(exposure(dx,dy,50*D2,1500,true));for(let y=0;y<NBY;y++)for(let x=0;x<NBX;x++){const i=y*NBX+x,j=Math.min(NY-1,y>>1)*NX+Math.min(NX-1,x>>1);B[i*4]=half(bed[i]);B[i*4+1]=half(sea[j]?wf[j]:.4);B[i*4+2]=half(harb(i)?1:0);B[i*4+3]=half(Math.min(400,dl[i]));}tB.needsUpdate=true;}
  const tA=new THREE.DataTexture(A,NX,NY,THREE.RGBAFormat,THREE.FloatType),tB=new THREE.DataTexture(B,NBX,NBY,THREE.RGBAFormat,THREE.HalfFloatType);tB.minFilter=tB.magFilter=THREE.LinearFilter;

  /* fine detail, tiled: ripple slopes (red, green), foam lace (blue), broad patches (alpha) */
  const S=256,px=new Uint8Array(S*S*4);{let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,rp=[],lo=[],pt=[];
    for(let i=0;i<44;i++){const k=3+22*Math.pow(rnd(),1.5),a=(rnd()-.5)*2.5;rp.push([Math.round(k*Math.cos(a)),Math.round(k*Math.sin(a)),1/Math.pow(k,1.05),rnd()*TAU]);}for(let i=0;i<16;i++)lo.push([Math.round((rnd()-.5)*10),Math.round((rnd()-.5)*10),rnd()*TAU]);for(let i=0;i<90;i++)pt.push([rnd()*S,rnd()*S]);
    for(let y=0;y<S;y++)for(let x=0;x<S;x++){let a=0,b=0,c=0;for(const[u,v,p,f]of rp){const q=Math.cos((u*x+v*y)/S*TAU+f)*p;a+=u*q;b+=v*q;}for(const[u,v,f]of lo)c+=Math.sin((u*x+v*y)/S*TAU+f);
      const wx=x+a*.7,wy=y+b*.7;let d1=1e9,d2=1e9;for(const[u,v]of pt){let e=Math.abs(wx-u)%S,f=Math.abs(wy-v)%S;e=Math.min(e,S-e);f=Math.min(f,S-f);const d=e*e+f*f;if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}
      const i=(y*S+x)*4;px[i]=cl(128+a*13,0,255);px[i+1]=cl(128+b*13,0,255);px[i+2]=255*(1-smooth(0,9,Math.sqrt(d2)-Math.sqrt(d1)));px[i+3]=cl(128+c*18,0,255);}}
  const tD=new THREE.DataTexture(px,S,S);tD.wrapS=tD.wrapT=THREE.RepeatWrapping;tD.generateMipmaps=true;tD.minFilter=THREE.LinearMipmapLinearFilter;tD.magFilter=THREE.LinearFilter;tD.anisotropy=8;tD.needsUpdate=true;

  /* ---------- wave trains ---------- */
  const NS=6,NP=11,SW=[[.9,.5,-9],[.95,.8,6],[1,1,0],[1.045,.9,-4],[1.1,.6,10],[1.18,.4,-7]].map(q=>[q[0],q[1],q[2]*D2]);
  const WW=[[.78,.45,8],[.92,.9,-14],[1,1,5],[1.12,.9,24],[1.27,.7,-30],[1.45,.55,14],[1.7,.42,-48],[2,.32,40]].map(q=>[q[0],q[1],q[2]*D2]);
  const norm=L=>{const s=Math.sqrt(L.reduce((a,q)=>a+q[1]*q[1]/2,0));L.forEach(q=>q[1]/=4*s);};norm(SW);norm(WW); // height 1 m = significant height 1 m
  const v4=()=>new THREE.Vector4(),U={tA:{value:tA},tB:{value:tB},tD:{value:tD},uS:{value:Array.from({length:NS},v4)},uP:{value:Array.from({length:NP},v4)},uF:{value:new Float32Array(NP)},uS0:{value:new THREE.Vector2()},uPerp:{value:new THREE.Vector2()},uH:{value:0},uC:{value:new THREE.Vector2()},
    uWind:{value:new THREE.Vector4(1,0,0,5)},uDeep:{value:new THREE.Color()},uDay:{value:1},uSun:{value:new THREE.Vector3(0,1,0)}};
  const phS=SW.map((q,i)=>i*2.4),phW=WW.map((q,i)=>i*1.9+.6),KP=[];
  let cur=null,want=null,amp=0,windD=null;
  function setTrains(s){const w0=TAU/s.T,d=toward(s.dir),k0=waveK(w0,DEEP);cur=s;fields(d[0],d[1],s.T);U.uPerp.value.set(-d[1],d[0]);cur.s=SW.map(([f,a,o])=>[w0*f,k0*f*Math.sin(o),a]);
    cur.p=[];const plane=(T,dir,L,ph)=>L.forEach(([f,a,o],i)=>{const w=TAU/T*f,k=waveK(w,DEEP),q=toward(dir+o/D2);cur.p.push([k*q[0],k*q[1],a,w,ph[i]]);});
    plane(s.wT,s.wDir,WW,phW);plane(s.T2||12,s.dir2||s.dir,[SW[1],SW[2],SW[4]],[.3,2.1,4.4]);
    const q=toward(s.wDir);if(!windD||Math.hypot(windD[0]-q[0],windD[1]-q[1])>.15){windD=q;windField(q[0],q[1]);}}
  const far=(a,b)=>Math.abs(((a-b)%360+540)%360-180),differs=(a,b)=>!a||Math.abs(a.T-b.T)>.35||far(a.dir,b.dir)>4||far(a.wDir,b.wDir)>14||Math.abs(a.wT-b.wT)>.5||Math.abs((a.T2||0)-(b.T2||0))>1||(b.H2>.15&&far(a.dir2||0,b.dir2||0)>10);

  /* ---------- surface: rings of points round the camera, fine near and coarse far ---------- */
  const NR=small?130:190,NA=small?200:300,vp=new Float32Array((NR+1)*NA*3),vi=[];for(let r=0;r<=NR;r++)for(let a=0;a<NA;a++){const q=r?1.2*Math.pow(16000/1.2,(r-1)/(NR-1)):0,t=a/NA*TAU,i=(r*NA+a)*3;vp[i]=Math.cos(t)*q;vp[i+2]=Math.sin(t)*q;if(r<NR){const b=(a+1)%NA,k=r*NA;vi.push(k+a,k+b,k+a+NA,k+b,k+b+NA,k+a+NA);}}
  const geo=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(vp,3)).setAttribute('normal',new THREE.BufferAttribute(new Float32Array(vp.length).map((v,i)=>i%3===1?1:0),3));geo.setIndex(vi);
  const COMMON=`
  uniform highp sampler2D tA;uniform sampler2D tB,tD;uniform vec4 uS[${NS}],uP[${NP}],uWind;uniform float uF[${NP}],uH,uDay;uniform vec2 uS0,uPerp,uC;uniform vec3 uDeep,uSun;
  vec4 seaA(vec2 p){vec2 q=(p-vec2(${X0}.,${Y0}.))/${C}.-.5,c=clamp(q,vec2(0.),vec2(${NX-1}.,${NY-1}.)-.001);ivec2 i=ivec2(floor(c));vec2 f=fract(c);
    vec4 v=mix(mix(texelFetch(tA,i,0),texelFetch(tA,i+ivec2(1,0),0),f.x),mix(texelFetch(tA,i+ivec2(0,1),0),texelFetch(tA,i+ivec2(1,1),0),f.x),f.y);
    vec2 e=min(q,vec2(${NX-1}.,${NY-1}.)-q);float o=smoothstep(45.,0.,min(e.x,e.y));v.xyz=mix(v.xyz,vec3(dot(p,uS0),uS0),o);return v;}
  vec4 seaB(vec2 p){return texture(tB,(p-vec2(${X0}.,${Y0}.))/vec2(${NBX*CB}.,${NBY*CB}.));}
  float cap(float h,float d){return min(1.,(.3*max(d,0.)+.3)/max(h*.5,.01));} // waves in shallow water cannot be taller than the water lets them
  `;
  const mat=seaMat.clone();mat.color.set('#fff');mat.roughness=.12;mat.ior=1.333;mat.specularIntensity=1;mat.envMapIntensity=2;
  mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vP;varying float vE;'+COMMON).replace('#include <begin_vertex>',`
      vec2 p0=position.xz+uC;float sp=max(.6,length(position.xz)*.05);vec4 a=seaA(p0),b=seaB(p0);vec3 D=vec3(0.);float sf=a.w*cap(uH*a.w,-b.x);vec2 sd=normalize(a.yz+1e-6);
      for(int i=0;i<${NS};i++){float ph=uS[i].x*a.x+uS[i].y*dot(p0,uPerp)-uS[i].w,k=uS[i].x*length(a.yz)+1e-5;float m=uS[i].z*sf*smoothstep(2.,4.,6.283/k/sp);D.y+=m*cos(ph);D.xz-=sd*m*.8*sin(ph);}
      for(int i=0;i<${NP};i++){float g=(i<8?b.y:a.w)*cap(i<8?.6:uH,-b.x);vec2 k=uP[i].xy;float l=length(k)+1e-5,ph=dot(k,p0)-uF[i],m=uP[i].z*g*smoothstep(2.,4.,6.283/l/sp);D.y+=m*cos(ph);D.xz-=k/l*m*.7*sin(ph);}
      vP=p0;vE=D.y;vec3 transformed=position+D*vec3(smoothstep(0.,14.,b.w),1.,smoothstep(0.,14.,b.w));`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vP;varying float vE;'+COMMON)
    .replace('#include <color_fragment>',`
      vec4 a=seaA(vP),b=seaB(vP);float fw=sqrt(length(dFdx(vP))*length(dFdy(vP)))*1.3+.001;
      vec2 sl=vec2(0.);float eta=0.,wEta=0.,lag=0.,rough=0.,depth=max(-b.x,0.),sf=a.w*cap(uH*a.w,depth),ks=length(a.yz);
      for(int i=0;i<${NS};i++){float ph=uS[i].x*a.x+uS[i].y*dot(vP,uPerp)-uS[i].w;vec2 k=uS[i].x*a.yz+uS[i].y*uPerp;float l=length(k)+1e-5,m=uS[i].z*sf,v=smoothstep(1.5,4.,6.283/l/fw);sl-=k*m*v*sin(ph);eta+=m*cos(ph);lag+=m*cos(ph+.75);rough+=l*l*m*m*.5*(1.-v*v);}
      for(int i=0;i<${NP};i++){float g=(i<8?b.y:a.w)*cap(i<8?.6:uH,depth);vec2 k=uP[i].xy;float l=length(k)+1e-5,ph=dot(k,vP)-uF[i],m=uP[i].z*g,v=smoothstep(1.5,4.,6.283/l/fw);sl-=k*m*v*sin(ph);if(i<8)wEta+=m*cos(ph);else eta+=m*cos(ph);rough+=l*l*m*m*.5*(1.-v*v);}
      // ripples: three drifting layers turned to run with the wind
      vec2 wd=uWind.xy,wq=vec2(dot(vP,wd),dot(vP,vec2(-wd.y,wd.x)));float gust=texture(tD,(wq-vec2(uWind.z*3.,0.))/vec2(1900.,1300.)).a;float U10=uWind.w*(.5+.5*b.y)*mix(.7,1.25,smoothstep(.3,.7,gust)),rs=(.012+.0085*U10);
      vec2 r1=texture(tD,wq/71.-vec2(uWind.z*.043,0.)).rg-.502,r2=texture(tD,(mat2(.92,.39,-.39,.92)*wq)/23.-vec2(uWind.z*.085,0.)).rg-.502,r3=texture(tD,(mat2(.88,-.47,.47,.88)*wq)/6.1-vec2(uWind.z*.19,0.)).rg-.502;
      vec2 rr=(r1*1.1+r2*1.+r3*.75)*rs*3.4;sl+=wd*rr.x+vec2(-wd.y,wd.x)*rr.y;rough+=rs*rs*.55*smoothstep(.05,2.5,fw)+.0012;
      // water colour: sand, turquoise shallows, deep blue, green harbour
      float dep=max(0.,depth+vE);vec3 body=mix(mix(vec3(.36,.30,.19),vec3(.06,.33,.33),1.-exp(-dep*1.1)),uDeep,1.-exp(-dep*.3));body=mix(body,uDeep*vec3(.95,1.25,1.)+vec3(.004,.016,.008),b.z);
      vec3 toCam=normalize(cameraPosition-vec3(vP.x,vE,vP.y));float hh=clamp((eta+wEta)/(uH*.6+.5),-1.,1.);float lit=pow(max(0.,dot(toCam.xz,-uSun.xz)),2.)*max(0.,hh);body*=1.+.22*hh;body+=vec3(.0,.075,.065)*lit*uDay;
      // foam: surf where the swell meets its breaking depth, wash along the shore, whitecaps in a strong wind
      float lace=texture(tD,wq/17.+vec2(0.,uWind.z*.004)).b*.65+texture(tD,vP.yx/6.7-vec2(uWind.z*.006,0.)).b*.6,pat=texture(tD,vP/210.+uWind.z*.0011).a,Hl=uH*a.w,open=1.-b.z;
      float br=smoothstep(.42,.85,Hl/max(depth,.35))*step(.12,Hl),q=lag/max(.5*Hl*cap(Hl,depth),.04);float surf=br*smoothstep(-.15,.75,q+(pat-.5)*1.3)*open*smoothstep(-.2,.35,depth+.35);
      float wash=smoothstep(11.,1.,b.w+(pat-.5)*12.-eta*6.)*clamp(Hl*1.1,0.,.8)*(1.-smoothstep(.0,.3,-depth+.02));wash=max(wash,open*smoothstep(.55,.02,dep)*step(depth,1.4)*.75);
      float wc=smoothstep(6.5,17.,U10),cw=smoothstep(1.02-.5*wc,1.4-.4*wc,wEta/max(uWind.w*.022,.12)*.55+pat*.95)*wc*step(3.,depth);
      float foam=clamp(surf*(.45+.8*lace)+wash*(.15+.95*lace)+cw*(.25+.8*lace),0.,1.);foam=mix(foam,foam*foam*(3.-2.*foam),.5);
      diffuseColor.rgb=mix(body,vec3(.86,.9,.91),foam);`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(clamp(sqrt(sqrt(rough*2.)+.004)*.9,.1,.6),.9,foam);')
    .replace('#include <normal_fragment_maps>',`sl*=1.-foam*.5;vec3 wn=normalize(vec3(-sl.x,1.,-sl.y));wn=normalize(wn+toCam*max(0.,.06-dot(wn,toCam)));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`);};
  const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;mesh.receiveShadow=true;scene.add(mesh);const flat=scene.children.find(o=>o.material===seaMat);
  let on=true;const show=v=>{on=v;mesh.visible=v;if(beach)beach.visible=v;flat.visible=!v;};show(true);

  /* ---------- the sea under a hull: height, pitch and roll from a plane through 15 points, so a long ship irons out short waves ---------- */
  const at=(x,y)=>{const u=cl((x-X0)/C-.5,0,NX-1.001),v=cl((y-Y0)/C-.5,0,NY-1.001),i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,q=(j*NX+i)*4,L=k=>(A[q+k]*(1-f)+A[q+4+k]*f)*(1-g)+(A[q+NX*4+k]*(1-f)+A[q+NX*4+4+k]*f)*g;const e=L(3),w=wf[Math.round(v)*NX+Math.round(u)];
    let h=0;for(let k=0;k<NS;k++){const c=U.uS.value[k];h+=c.z*e*Math.cos(c.x*L(0)+c.y*(x*U.uPerp.value.x+y*U.uPerp.value.y)-c.w);}for(let k=0;k<NP;k++){const c=U.uP.value[k];h+=c.z*(k<8?w:e)*Math.cos(c.x*x+c.y*y-U.uF.value[k]);}return h;};
  const ride=(x,y,a,len,wid)=>{if(!on||!cur)return{y:0,p:0,r:0};const c=Math.cos(a),s=Math.sin(a);let h=0,p=0,r=0,pp=0,rr=0;for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){const u=i*len*.22,v=j*wid*.42,z=at(x+u*c-v*s,y+u*s+v*c);h+=z;p+=z*u;r+=z*v;pp+=u*u;rr+=v*v;}return{y:h/15,p:Math.atan(p/pp),r:-Math.atan(r/rr)*.6};};

  const st={H:0,H2:0,wH:0,wind:15};let tt=0;
  return{show,ride,at,get on(){return on;},get state(){return cur;},mesh,
    set(s){want=s;},
    // t: seconds, real time
    frame(dt,camera,env,sunDir,deep){if(!want)return;const k=Math.min(1,dt*.8);tt+=dt;
      if(differs(cur,want)){amp=cur?Math.max(0,amp-dt*1.4):0;if(amp===0)setTrains({...want});}else amp=Math.min(1,amp+dt*.7);
      for(const q of['H','H2','wH','wind'])st[q]+=((want[q]||0)-st[q])*k;const e=smooth(0,1,amp);
      U.uH.value=Math.hypot(st.H,st.H2)*e;cur.s.forEach((q,i)=>{phS[i]=(phS[i]+q[0]*dt)%TAU;U.uS.value[i].set(q[0],q[1],q[2]*st.H*e,phS[i]);});
      cur.p.forEach((q,i)=>{q[4]=(q[4]+q[3]*dt)%TAU;U.uP.value[i].set(q[0],q[1],q[2]*(i<8?st.wH:st.H2)*e,q[3]);U.uF.value[i]=q[4];});
      const ms=st.wind/3.6;U.uWind.value.set(windD[0],windD[1],tt,ms);U.uC.value.set(camera.position.x,camera.position.z);mesh.position.set(camera.position.x,0,camera.position.z);
      U.uDeep.value.copy(deep).multiplyScalar(.55);U.uDay.value=env.day;U.uSun.value.copy(sunDir);}};
}
