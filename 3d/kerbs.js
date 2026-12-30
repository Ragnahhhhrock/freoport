/* Concrete kerbs along both sides of every road, round corners and round traffic islands. They follow the edge of the road surface, so a kerb is always where the road stops.
   GAPS (kerbs-data.js, built by tools/roads/build-edges.py) lists where there is none: bridge ends, yard gates, level crossings; and where it drops to the road at a pedestrian crossing.
   Real kerbs are about 150 mm high; the top is drawn 420 mm wide so it can be seen from the usual height. Everything is built flat, and terrain.js lays it over the hills. */
import {GAPS} from './kerbs-data.js?v=1';
const UP=.36,DOWN=.225,FOOT=.12,ROAD=.17,WIDE=.42;
export function makeKerbs({THREE,GY,add,rings,mat,low}){
  const C=16,grid=new Map(),key=(i,j)=>i*20000+j;GAPS.forEach(g=>{for(let i=Math.floor((g[0]-g[2])/C);i<=Math.floor((g[0]+g[2])/C);i++)for(let j=Math.floor((g[1]-g[2])/C);j<=Math.floor((g[1]+g[2])/C);j++){const k=key(i,j);let l=grid.get(k);if(!l)grid.set(k,l=[]);l.push(g);}});
  const pos=[],nor=[],col=[],TOP=[.7,.69,.64],SIDE=[.42,.41,.38],quad=(a,b,c,d,n)=>{const e=[0,1,2].map(i=>b[i]-a[i]),f=[0,1,2].map(i=>c[i]-a[i]);if((e[1]*f[2]-e[2]*f[1])*n[0]+(e[2]*f[0]-e[0]*f[2])*n[1]+(e[0]*f[1]-e[1]*f[0])*n[2]<0)[b,d]=[d,b];pos.push(...a,...b,...c,...a,...c,...d);const k=n[1]?TOP:SIDE;for(let i=0;i<6;i++){nor.push(...n);col.push(...k);}}; // always turned to face along n; pale top, darker face
  // the parts of the line from (x, y) that lie in a gap: [from, to, 0 none or 1 ramp]
  const cuts=(x,y,ux,uy,L)=>{const s=new Set(),r=[];for(let u=0;;u=Math.min(L,u+C/2)){const i=Math.floor((x+ux*u)/C),j=Math.floor((y+uy*u)/C);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const g of grid.get(key(i+a,j+b))||[])s.add(g);if(u>=L)break;}
    for(const g of s){const p=(g[0]-x)*ux+(g[1]-y)*uy,q=(g[0]-x)*uy-(g[1]-y)*ux,h=g[2]*g[2]-q*q;if(h<=0)continue;const w=Math.sqrt(h),a=Math.max(0,p-w),b=Math.min(L,p+w);if(b>a)r.push([a,b,g[3]]);}return r;};
  for(const[f0,hole]of rings){const P=[];for(let i=0;i<f0.length;i+=2){const q=P[P.length-1];if(!q||Math.hypot(f0[i]-q[0],f0[i+1]-q[1])>.05)P.push([f0[i],f0[i+1]]);}const n=P.length;if(n<3)continue;
    let A=0;for(let i=0,j=n-1;i<n;j=i++)A+=P[j][0]*P[i][1]-P[i][0]*P[j][1];const s=(A>0)!==hole?1:-1; // which side the ground beyond the road is on
    const D=P.map((p,i)=>{const q=P[(i+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[(q[0]-p[0])/l,(q[1]-p[1])/l,l];}),out=P.map((p,i)=>{const a=D[(i+n-1)%n],b=D[i],nx=(a[1]+b[1])*s,ny=-(a[0]+b[0])*s,k=Math.max(.5,1+a[0]*b[0]+a[1]*b[1]);return[nx/k*WIDE,ny/k*WIDE];});
    for(let i=0;i<n;i++){const[x,y]=P[i],[ux,uy,L]=D[i],o0=out[i],o1=out[(i+1)%n],G=cuts(x,y,ux,uy,L),T=[0,L];G.forEach(g=>T.push(g[0],g[1]));T.sort((a,b)=>a-b);
      const nx=uy*s,ny=-ux*s,at=t=>{const k=t/L;return[x+ux*t,y+uy*t,x+ux*t+o0[0]+(o1[0]-o0[0])*k,y+uy*t+o0[1]+(o1[1]-o0[1])*k];};let was=-1;
      for(let k=0;k<T.length-1;k++){const a=T[k],b=T[k+1];if(b-a<.02)continue;const m=(a+b)/2;let h=UP;for(const g of G)if(m>g[0]&&m<g[1]){if(!g[2]){h=0;break;}h=DOWN;}
        if(h){const p=at(a),q=at(b),Y=GY+h,R=GY+ROAD,F=GY+FOOT;
          quad([p[0],Y,p[1]],[p[2],Y,p[3]],[q[2],Y,q[3]],[q[0],Y,q[1]],[0,1,0]); // top
          quad([q[0],Y,q[1]],[q[0],R,q[1]],[p[0],R,p[1]],[p[0],Y,p[1]],[-nx,0,-ny]); // face to the road
          if(!low)quad([p[2],Y,p[3]],[p[2],F,p[3]],[q[2],F,q[3]],[q[2],Y,q[3]],[nx,0,ny]);}
        const end=(t,h,d)=>{const p=at(t),Y=GY+h,R=GY+FOOT;quad([p[0],Y,p[1]],[p[2],Y,p[3]],[p[2],R,p[3]],[p[0],R,p[1]],[ux*d,0,uy*d]);};
        if(was>=0&&h!==was&&!low)end(a,Math.max(h,was),h>was?-1:1);was=h;}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
  const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.renderOrder=8;mat.polygonOffset=true;mat.polygonOffsetFactor=-8;mat.polygonOffsetUnits=-24;mat.side=THREE.FrontSide;m.name='kerbs';add(m);return m;}
