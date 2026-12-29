/* The lie of the land: Monument Hill, Cantonment Hill, the prison ridge, East Fremantle and the slopes between.
   Everything in the port is built on flat ground at height GY. This file holds how far the real ground stands above that (terrain-data.js, from surveyed contours) and lifts what is built onto it:
   - lift(x, z): metres to add at a place. It is flat inside each triangle of the 15 m grid, exactly as the ground is drawn, so nothing floats or sinks.
   - settle(scene, moving): run once when everything fixed has been built. Ground, roads and paint are cut along the grid and bent over it; objects are raised, and flat ones tilted.
   - anything with userData.fixed, and anything on a bridge deck, keeps the height it was built at. Moving things ask lift() for themselves (roadPos in r3d.js, crowd in people.js).
   Port, railway, shore and water have a lift of 0. */
import {GRID as g} from './terrain-data.js?v=2';
const C=g.c,NX=g.nx,NY=g.ny,H=new Float32Array(NX*NY),GX=new Float32Array(NX*NY),GZ=new Float32Array(NX*NY);
{const s=atob(g.d);for(let j=0;j<NY;j++){let v=0;for(let i=0;i<NX;i++){v+=s.charCodeAt(j*NX+i)<<24>>24;H[j*NX+i]=v/10;}}
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i,a=Math.max(0,i-1),b=Math.min(NX-1,i+1),c=Math.max(0,j-1),d=Math.min(NY-1,j+1);GX[k]=(H[j*NX+b]-H[j*NX+a])/((b-a)*C);GZ[k]=(H[d*NX+i]-H[c*NX+i])/((d-c)*C);}}
export function lift(x,z){const u=(x-g.x0)/C,v=(z-g.y0)/C;if(!(u>=0&&v>=0&&u<NX-1&&v<NY-1))return 0;const i=u|0,j=v|0,k=j*NX+i,p=u-i,q=v-j,b=H[k+1],c=H[k+NX];
  if(p+q<=1){const a=H[k];return a+(b-a)*p+(c-a)*q;}const d=H[k+NX+1];return d+(c-d)*(1-p)+(b-d)*(1-q);}
const smooth=(A,x,z)=>{const u=Math.min(NX-1.001,Math.max(0,(x-g.x0)/C)),v=Math.min(NY-1.001,Math.max(0,(z-g.y0)/C)),i=u|0,j=v|0,k=j*NX+i,p=u-i,q=v-j;return(A[k]*(1-p)+A[k+1]*p)*(1-q)+(A[k+NX]*(1-p)+A[k+NX+1]*p)*q;};
window.LIFT=lift; // for the shared scripts (transport.js), which also run without the 3D view
export const slope=(x,z)=>[smooth(GX,x,z),smooth(GZ,x,z)];

export function makeTerrain({THREE,GY}){
  const LOW=.5; // anything built below this height (m above the water) is under water or a foundation, and stays
  // is the lift one single value over a block of cells? Returns it, or null
  const even=(i0,j0,i1,j1)=>{const h=H[j0*NX+i0];for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(H[j*NX+i]!==h)return null;return h;};
  /* cut a polygon (vertices are arrays that start x, y, z) by a line in plan: keeps the side where f <= 0 or f >= 0 */
  const cut=(P,f,s)=>{const o=[],n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],da=f(a)*s,db=f(b)*s;if(da<=1e-7)o.push(a);if(da<-1e-7&&db>1e-7||da>1e-7&&db<-1e-7){const t=da/(da-db),q=new Array(a.length);for(let k=0;k<a.length;k++)q[k]=a[k]+(b[k]-a[k])*t;o.push(q);}}return o;};
  // hand each piece of polygon P that lies within one flat triangle of the ground to out()
  function split(P,i0,j0,i1,j1,out){
    if(P.length<3)return;const h=even(i0,j0,i1,j1);if(h!==null)return out(P,h);
    if(i1-i0===1&&j1-j0===1){const D=g.x0+g.y0+(i0+j0+1)*C,f=p=>p[0]+p[2]-D;const a=cut(P,f,1),b=cut(P,f,-1);if(a.length>2)out(a,null);if(b.length>2)out(b,null);return;}
    if(i1-i0>=j1-j0){const m=(i0+i1)>>1,X=g.x0+m*C,f=p=>p[0]-X;split(cut(P,f,1),i0,j0,m,j1,out);split(cut(P,f,-1),m,j0,i1,j1,out);}
    else{const m=(j0+j1)>>1,Z=g.y0+m*C,f=p=>p[2]-Z;split(cut(P,f,1),i0,j0,i1,m,out);split(cut(P,f,-1),i0,m,i1,j1,out);}}
  const raise=(x,y,z)=>y<LOW?0:lift(x,z);
  /* bend a mesh whose vertices are plan positions */
  function bend(m){let G=m.geometry;const p=G.attributes.position.array,ix=G.index&&G.index.array,n=ix?ix.length:p.length/3;
    let any=false;for(let i=0;i<p.length;i+=3)if(p[i+1]>=LOW&&lift(p[i],p[i+2])){any=true;break;}
    if(!any){G.computeBoundingBox();const b=G.boundingBox;if(b.max.y<LOW||(b.max.x-b.min.x)<C&&(b.max.z-b.min.z)<C)return;} // a big triangle can cross a hill with its corners on the flat
    // most meshes are made of small pieces, or lie on level ground, and need no cutting: raise a copy of those where it stands, which is much quicker
    {const lim=(v,N)=>Math.min(N-1,Math.max(0,v));let whole=true;for(let t=0;t+2<n&&whole;t+=3){const a=(ix?ix[t]:t)*3,b=(ix?ix[t+1]:t+1)*3,c=(ix?ix[t+2]:t+2)*3;if(p[a+1]<LOW&&p[b+1]<LOW&&p[c+1]<LOW)continue;
        const x0=Math.min(p[a],p[b],p[c]),x1=Math.max(p[a],p[b],p[c]),z0=Math.min(p[a+2],p[b+2],p[c+2]),z1=Math.max(p[a+2],p[b+2],p[c+2]);if(x1-x0<4&&z1-z0<4)continue;
        const i0=lim(Math.floor((x0-g.x0)/C),NX),i1=Math.max(i0+1,lim(Math.ceil((x1-g.x0)/C),NX)),j0=lim(Math.floor((z0-g.y0)/C),NY),j1=Math.max(j0+1,lim(Math.ceil((z1-g.y0)/C),NY));whole=i1>NX-1||j1>NY-1||even(i0,j0,i1,j1)!==null;}
      if(whole&&!G.attributes.position.isInterleavedBufferAttribute){const N=G.clone(),q=N.attributes.position.array,r=N.attributes.normal&&N.attributes.normal.array;
        for(let i=0;i<q.length;i+=3){const x=q[i],y=q[i+1],z=q[i+2];if(y<LOW)continue;q[i+1]=y+lift(x,z);if(r&&r[i+1]>.5){const[a,b]=slope(x,z),k=r[i+1],nx=r[i]-a*k,nz=r[i+2]-b*k,l=Math.hypot(nx,k,nz);r[i]=nx/l;r[i+1]=k/l;r[i+2]=nz/l;}}
        N.boundingBox=N.boundingSphere=null;m.geometry=N;return;}}
    const names=Object.keys(G.attributes),A=names.map(k=>G.attributes[k]),S=A.map(a=>a.itemSize),iP=names.indexOf('position'),iN=names.indexOf('normal'),order=[iP,...names.map((_,i)=>i).filter(i=>i!==iP)],out=names.map(()=>[]);
    const off=[];{let o=0;for(const k of order){off[k]=o;o+=S[k];}}
    const vert=i=>{const v=[];for(const k of order)for(let c=0;c<S[k];c++)v.push(A[k].getComponent(i,c));return v;};
    const emit=(v,h)=>{const x=v[0],y=v[1],z=v[2],up=y<LOW?0:h===null?0:h,on=iN>=0?off[iN]:-1;
      names.forEach((_,k)=>{for(let c=0;c<S[k];c++)out[k].push(v[off[k]+c]);});const e=out[iP];e[e.length-2]=y+up;
      if(on>=0&&y>=LOW&&v[on+1]>.5){const[a,b]=slope(x,z),q=v[on+1],nx=v[on]-a*q,nz=v[on+2]-b*q,l=Math.hypot(nx,q,nz),o=out[iN],w=o.length;o[w-3]=nx/l;o[w-2]=q/l;o[w-1]=nz/l;}};
    const groups=G.groups.length?G.groups.map(q=>({...q})):[{start:0,count:n,materialIndex:0}],ng=[];
    for(const q of groups){const st=out[iP].length/3,e=Math.min(n,q.start+q.count);
      for(let t=q.start;t+2<e;t+=3){const a=ix?ix[t]:t,b=ix?ix[t+1]:t+1,c=ix?ix[t+2]:t+2,V=[a,b,c].map(vert),xs=V.map(v=>v[0]),zs=V.map(v=>v[2]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
        if(x1-x0<4&&z1-z0<4||Math.max(V[0][1],V[1][1],V[2][1])<LOW){for(const v of V)emit(v,lift(v[0],v[2]));continue;}
        const K=(v,o,N)=>Math.min(N-1,Math.max(0,v)),i0=K(Math.floor((x0-g.x0)/C),0,NX),i1=Math.max(i0+1,K(Math.ceil((x1-g.x0)/C),0,NX)),j0=K(Math.floor((z0-g.y0)/C),0,NY),j1=Math.max(j0+1,K(Math.ceil((z1-g.y0)/C),0,NY));
        if(i1>NX-1||j1>NY-1){for(const v of V)emit(v,lift(v[0],v[2]));continue;}
        split(V,i0,j0,i1,j1,(P,h)=>{for(let k=1;k<P.length-1;k++)for(const v of[P[0],P[k],P[k+1]])emit(v,h===null?lift(v[0],v[2]):h);});}
      ng.push([st,out[iP].length/3-st,q.materialIndex]);}
    const N=new THREE.BufferGeometry();names.forEach((k,i)=>N.setAttribute(k,new THREE.BufferAttribute(new Float32Array(out[i]),S[i],false)));
    if(G.groups.length)ng.forEach(q=>N.addGroup(...q));m.geometry=N;}
  /* copies of one object: each stands at the height of its own spot, and leans with the ground so flat ones lie on it */
  function stand(m){const a=m.instanceMatrix.array;let ch=false;for(let i=0;i<m.count;i++){const o=i*16,x=a[o+12],y=a[o+13],z=a[o+14];if(y<LOW||y>GY+3&&rtDeckAt(x,z))continue;const h=lift(x,z);if(!h)continue;const e=.5,gx=(lift(x+e,z)-lift(x-e,z))/(2*e),gz=(lift(x,z+e)-lift(x,z-e))/(2*e);
      for(let c=0;c<3;c++)a[o+c*4+1]+=gx*a[o+c*4]+gz*a[o+c*4+2];a[o+13]=y+h;ch=true;}
    if(ch){m.instanceMatrix.needsUpdate=true;m.boundingSphere=null;if(m.frustumCulled)m.computeBoundingSphere();}}
  function settle(scene,moving){const skip=new Set(moving);
    const visit=o=>{if(skip.has(o)||o.userData.fixed||o.isLight||o.isPoints||o.isLine)return;
      if(o.isInstancedMesh)return stand(o);
      if(!o.matrixAutoUpdate){const e=o.matrix.elements;e[13]+=raise(e[12],e[13],e[14]);o.matrixWorldNeedsUpdate=true;return;}
      const p=o.position;if(p.x||p.z){p.y+=raise(p.x,p.y+GY,p.z);return;} // an object placed as a whole
      if(o.isMesh&&o.geometry.attributes.position)bend(o);for(const c of[...o.children])visit(c);};
    for(const o of[...scene.children])visit(o);}
  /* beyond the south and east edges, where the model stops, the hills run on a little way and slope down out of sight */
  function skirt(mat){const pos=[],nor=[],uv=[],ix=[],id=new Map(),v=(i,j)=>{const k=j*NX+i;let q=id.get(k);if(q===undefined){q=pos.length/3;id.set(k,q);const x=g.x0+i*C,z=g.y0+j*C,l=Math.hypot(GX[k],1,GZ[k]);pos.push(x,GY+H[k],z);nor.push(-GX[k]/l,1/l,-GZ[k]/l);uv.push(x,-z);}return q;};
    for(let j=0;j<NY-1;j++)for(let i=0;i<NX-1;i++){if(g.x0+i*C<g.ex&&g.y0+j*C<g.ey)continue;if(Math.max(H[j*NX+i],H[j*NX+i+1],H[(j+1)*NX+i],H[(j+1)*NX+i+1])<-GY-.6)continue;const a=v(i,j),b=v(i+1,j),c=v(i,j+1),d=v(i+1,j+1);ix.push(a,c,b,b,c,d);}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setIndex(ix);const m=new THREE.Mesh(G,mat);m.receiveShadow=true;m.userData.fixed=true;return m;}
  return{lift,slope,settle,skirt};
}
