/* Esplanade Hotel, Marine Terrace: the 1890s corner wing with its curved verandah and domed turret, the 1985 wings along Marine Terrace and Essex Street, the gabled porch over the driveway,
   the lookout, the atrium skylight, the pool courtyards, the Collie Street front and the plain white block at the far end of Essex Street.
   Plan: the surveyed OSM outline, which is the outer edge of the verandahs, with the roofs lined up over satellite pictures. Fronts are modelled by eye from the photos and Street View dates
   listed in tools/refs/SOURCES.md, "Esplanade Hotel". Heights are estimates scaled off a parked car and people. Colours are the all-white scheme seen since 2021.
   Fronts are lines of [x, z] points running left to right as seen from the street; d is metres out from the wall line, so everything between two lines follows the corners by itself.
   Nothing may reach outside the outline. After any change run node tools/audit/esplanade.js. */
export const PLOT=[[-271,928],[-268,999],[-259,1009],[-179,1023],[-179,1021],[-122,1031],[-121,1022],[-123,1021],[-118,990],[-134,988],[-138,1011],[-177,1004],[-177,1007],[-182,1006],[-178,985],[-192,983],[-196,1005],[-222,999],[-218,974],[-232,971],[-230,958],[-207,961],[-203,935],[-250,926],[-256,927],[-256,924],[-267,925]];
export function makeEsplanade({small,THREE,K,root,put,light,text}){
  const W='#f3f2ed',W2='#e7e6e0',TR='#fbfaf6',RF='#d9ccb4',RF2='#cdbfa6',GL='#1f272c',DK='#2b3036',GR='#8f989c',BG='#cfc8b8',b=root(0,0),gl={g:GL,gm:'glass'};
  const Y1=3.75,EV=6.95,Y2=8,Y3=10.2,EA=12.8,RG=15.5,D=3.45; // first floor, verandah eave, second floor, third floor, main eave, ridge, verandah depth
  /* ---------- lines and strips ---------- */
  const nrm=(p,q)=>{const x=q[0]-p[0],z=q[1]-p[1],l=Math.hypot(x,z);return[-z/l,x/l];};
  const off=(P,d)=>P.map((p,i)=>{const m=i?nrm(P[i-1],p):nrm(p,P[1]),n=i<P.length-1?nrm(p,P[i+1]):m,k=1+m[0]*n[0]+m[1]*n[1];return[p[0]+(m[0]+n[0])*d/k,p[1]+(m[1]+n[1])*d/k];});
  const ring=(P,d0,d1)=>[...off(P,d0),...off(P,d1).reverse()];
  const strip=(P,d0,y0,d1,y1,c,m)=>{const A=off(P,d0),B=off(P,d1);for(let i=0;i<P.length-1;i++)b.face([[A[i][0],y0,A[i][1]],[A[i+1][0],y0,A[i+1][1]],[B[i+1][0],y1,B[i+1][1]],[B[i][0],y1,B[i][1]]],c,m);};
  const each=(P,d,fn)=>{const A=off(P,d);for(let i=0;i<A.length-1;i++)fn(b.wall(A[i],A[i+1]),i);};
  /* points along a line, at every corner and about s metres apart between them */
  const steps=(P,s)=>{const o=[];for(let i=0;i<P.length-1;i++){const l=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]),n=Math.max(1,Math.round(l/s));for(let k=0;k<n;k++)o.push([P[i][0]+(P[i+1][0]-P[i][0])*k/n,P[i][1]+(P[i+1][1]-P[i][1])*k/n]);}o.push(P[P.length-1]);return o;};
  /* the same, evenly spaced round a curve */
  const even=(P,s)=>{const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const T=L[L.length-1],n=Math.round(T/s),o=[];for(let k=0,i=0;k<=n;k++){const t=T*k/n;while(i<P.length-2&&L[i+1]<t)i++;const u=(t-L[i])/(L[i+1]-L[i]);o.push([P[i][0]+(P[i+1][0]-P[i][0])*u,P[i][1]+(P[i+1][1]-P[i][1])*u]);}return o;};
  /* ---------- verandah parts ---------- */
  const N=small?6:9,post=(p,y,h,k=1)=>{const q=b.sub(p[0],y,p[1]);q.box(0,0,0,.25*k,h*.2,.25*k,TR).lathe(0,h*.2,0,[[.13*k,0],[.08*k,.1],[.085*k,h*.16],[.07*k,h*.3],[.105*k,h*.34],[.105*k,h*.37],[.07*k,h*.41],[.095*k,h*.45],[.095*k,h*.48]],TR,N).box(0,h*.68,0,.18*k,h*.32,.18*k,TR);};
  const arch=(f,L,top,dp=.5,t=.09,c=TR)=>{const p=[[0,top],[L,top]];for(let i=0;i<=10;i++){const u=1-i/5;p.push([L*(.5+u/2),top-.16-dp*Math.pow(Math.abs(u),2.1)]);}f.ext(p,-t/2,t,c);if(!small)for(const x of[.34,L-.34])f.sub(x,top-.3,0).put(new THREE.CylinderGeometry(.065,.065,t+.03,8).rotateX(Math.PI/2),GR);};
  const rail=(f,L,y,o={})=>{f.bx(0,L,y+.98,y+1.05,-.05,.05,TR).bx(0,L,y+.84,y+.89,-.03,.03,TR).bx(0,L,y+.1,y+.15,-.03,.03,TR);const n=Math.max(1,Math.round(L/(small?.32:.2)));for(let i=1;i<n;i++)f.bx(i*L/n-.024,i*L/n+.024,y+.15,y+.84,-.02,.02,TR);};
  const lattice=(f,x0,x1,y0,y1,z)=>{f.bx(x0,x1,y0,y0+.07,z-.04,z+.04,TR).bx(x0,x1,y1-.07,y1,z-.05,z+.05,TR);const s=small?.36:.22,h=y1-y0;for(let x=x0-h+s;x<x1;x+=s)for(const k of[0,1]){const a=Math.max(x,x0),e=Math.min(x+h,x1);if(e-a<.05)continue;const u=(a-x)/h,v=(e-x)/h,ya=k?y1-u*h:y0+u*h,ye=k?y1-v*h:y0+v*h;f.beam([a,ya,z],[e,ye,z],.035,TR,.03);}};
  const lantern=(f,x,y)=>{f.bx(x-.03,x+.03,y,y+.4,0,.2,DK).bx(x-.1,x+.1,y-.05,y+.3,.14,.34,DK).bx(x-.07,x+.07,y,y+.24,.12,.36,'#f3dca8','glass');};
  const bays=(pts,lo,hi,o={})=>{pts.forEach((p,i)=>{if(!(o.skip&&o.skip(p,i)))post(p,o.base||0,lo-(o.base||0));post(p,lo,hi-lo,.85);});for(let i=0;i<pts.length-1;i++){const f=b.wall(pts[i],pts[i+1]),L=f.L;f.bx(0,L,lo-.28,lo+.02,-.09,.09,TR);if(!(o.skip&&(o.skip(pts[i],i)||o.skip(pts[i+1],i+1)))){if(o.awn&&o.awn(pts[i]))f.bx(0,L,lo-.8,lo-.28,-.05,.05,'#1d2430').face([[0,lo-.75,0],[L,lo-.75,0],[L,lo-.4,-1.6],[0,lo-.4,-1.6]],'#1d2430');else arch(f,L,lo-.28);}arch(f,L,hi-.02);rail(f,L,lo);if(i%3===1)light(f,L/2,2.9,-D*.6,4.5);}};
  /* turned-baluster parapet with panelled piers, and a cast urn on each pier if asked for */
  const balus=(pts,y,o={})=>{const h=o.h||1.05;for(let i=0;i<pts.length-1;i++){const f=b.wall(pts[i],pts[i+1]),L=f.L;f.bx(0,L,y,y+.18,-.16,.16,W).bx(0,L,y+h-.16,y+h,-.17,.17,TR);const n=Math.max(1,Math.round((L-.6)/(small?.55:.36)));if(o.solid&&o.solid(i))f.bx(.3,L-.3,y+.18,y+h-.16,-.1,.08,W);else for(let k=0;k<n;k++){const x=.3+(k+.5)*(L-.6)/n;f.cyl(x,y+.18,0,.055,.12,TR,.09,6).cyl(x,y+.3,0,.1,(h-.46)*.5,TR,.045,6).cyl(x,y+.3+(h-.46)*.5,0,.045,(h-.46)*.5,TR,.085,6);}}
    pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],c=pts[Math.min(pts.length-1,i+1)],f=b.sub(p[0],y,p[1],-Math.atan2(c[1]-a[1],c[0]-a[0]));f.bx(-.32,.32,-.02,h+.08,-.24,.24,W).bx(-.38,.38,h+.08,h+.18,-.3,.3,TR);if(o.urn&&o.urn(i))f.lathe(0,h+.18,0,[[.2,0],[.2,.08],[.08,.16],[.07,.28],[.3,.42],[.34,.52],[.16,.58],[.1,.68],[.14,.76],[0,.9]],TR,10);});};
  const gablet=(f,x,w,y,rise,z0,z1,c=RF,o={})=>f.sub(x,0,(z0+z1)/2,Math.PI/2).gable(-(z1-z0)/2,(z1-z0)/2,-w/2,w/2,y,rise,c,{ov:.35,end:.2,fascia:TR,wall:o.wall||W,...o});

  /* ---------- 1985 wings: four storeys, the top two stepped back behind balconies ---------- */
  const M=[[-266.35,955],[-264.95,990],[-249.5,1007.1],[-180,1019.3]],IN=-12.6; // wall line
  const [w0,w1,w2,w3]=M,T=(()=>{const l=Math.hypot(w2[0]-w1[0],w2[1]-w1[1]);return[(w2[0]-w1[0])/l,(w2[1]-w1[1])/l];})(),NN=nrm(w1,w2),go=(p,t,n)=>[p[0]+T[0]*t+NN[0]*n,p[1]+T[1]*t+NN[1]*n];
  const inner=off(M,IN).reverse();
  // ground floor, cut back behind the driveway under the porch
  const G0=[w0,go(w1,.6,0),go(w1,.6,-5.5),go(w2,-.6,-5.5),go(w2,-.6,0),w3];b.prism([...G0,...inner],0,Y1-.25,W);
  b.prism(ring(M,0,IN),Y1-.25,Y2,W).prism(ring(M,-1.7,IN),Y2,Y3-.2,W).prism(ring(M,.05,IN),Y3-.35,Y3,W2).prism(ring(M,-3.3,IN),Y3,EA,W);
  // deck: the verandahs, widened to the outline at the corner to carry the porch
  const V=off(M,D),F1=[-267.85,998.8],F2=[-259.15,1008.65],m0=off(M,0);
  b.prism([V[0],F1,F2,V[3],...m0.slice().reverse()],Y1-.26,Y1,'#d8d6cd');
  // verandah: turned posts, arched valances and rails, with square concrete columns where the driveway passes under
  const vp=[...steps([V[0],V[1]],3.65),...steps([V[1],V[2]],3.6).slice(1,-1),...steps([V[2],V[3]],3.65)],nA=steps([V[0],V[1]],3.65).length,nB=vp.length-steps([V[2],V[3]],3.65).length;
  const corner=(p,i)=>i>=nA-1&&i<=nB;
  {const A=vp.slice(0,nA),C=vp.slice(nA-1,nB+1),E=vp.slice(nB);bays(A,Y1,EV,{awn:()=>true});bays(E,Y1,EV);
   C.slice(1,-1).forEach(p=>post(p,Y1,EV-Y1,.85));for(let i=0;i<C.length-1;i++){const f=b.wall(C[i],C[i+1]);arch(f,f.L,EV-.02);}}
  strip(M,D+.25,EV-.02,-.05,Y2+.05,RF,'corr');strip(M,D+.27,EV-.2,D+.27,EV,TR);strip(M,D+.24,EV-.08,0,Y2-.1,W2);
  // ends of the verandah
  for(const[p,q]of[[m0[3],V[3]]]){const f=b.wall(q,p),L=f.L;rail(f,L,Y1);arch(f,L,EV-.02,.6);arch(f,L,Y1-.28,.6);f.bx(0,L,Y1-.28,Y1+.02,-.08,.08,TR);}
  // windows, floor by floor
  each(M,0,(f,i)=>{const L=f.L,n=Math.round(L/1.83);for(let k=0;k<n;k++){const x=(k+.5)*L/n;if(k%3===1)f.open(x,Y1+.05,1,2.15,'rect',{...gl,sw:.07,s:DK,sill:0,bars:[1,0],f:DK});else f.open(x,Y1+.75,1,1.45,'rect',{...gl,sw:.07,s:DK,sc:TR,bars:[1,0],f:DK});if(k%6===2)lantern(f,x+L/n/2,Y1+1.7);}});
  each([w0,w1],0,f=>{const n=Math.round(f.L/3.65);for(let k=0;k<n;k++){const x=(k+.5)*f.L/n;f.bx(x-1.45,x+1.45,0,2.75,.01,.07,DK).bx(x-1.35,x+1.35,.12,2.65,.07,.1,GL,'glass');for(const j of[-.7,0,.7])f.bx(x+j-.04,x+j+.04,.1,2.65,.09,.14,DK);f.bx(x-1.4,x+1.4,.85,.92,.09,.13,DK);if(k%2)lantern(f,x+f.L/n/2,1.9);}});
  each([w2,w3],0,f=>{const L=f.L,n=Math.round(L/2.05);for(let k=0;k<n;k++){const x=(k+.5)*L/n,s=k<5;if(k===5||k===22){f.open(x,.05,1,2.2,'rect',{g:DK,sw:.06,s:W2,sill:0});lantern(f,x+.85,2);continue;}
     f.open(x,1,1.08,s?1.95:1.5,s?'seg':'round',{...gl,sw:.13,sd:.1,s:TR,bars:[0,1],f:DK});}
    // garden bed under the verandah: dark kerb, mulch and a low hedge
    const g0=14.2;for(const[a,e]of[[g0,43.6],[46.2,L-1.5]]){f.bx(a,e,0,.26,.15,D+.02,'#23262a').bx(a+.1,e-.1,.2,.3,.2,D-.1,'#5d4030');for(let x=a+.5,j=0;x<e-.3;x+=.95,j++){const p=new THREE.Vector3(x,0,1.75+(j%3-1)*.35).applyMatrix4(f.m);K.plant('shrub',p.x,p.z,.55,.95+(j%4)*.08);}}});
  // second floor: windows behind a row of piers and white fins between the balconies; third floor: the long balustrade
  const pr=[...steps([w0,w1],5.9),...steps([w1,w2],5.75).slice(1),...steps([w2,w3],5.9).slice(1)];
  balus(pr,Y3,{h:1.08});
  each(M,0,(f,i)=>{const L=f.L,n=Math.round(L/(i===1?5.75:5.9)),w=L/n;for(let k=0;k<=n;k++){const x=k*w;f.bx(Math.max(0,x-.32),Math.min(L,x+.32),Y2-.1,Y3,-.2,.12,W);if(k&&k<n)f.bx(x-.07,x+.07,Y2-.05,Y3-.3,-1.7,-.2,W);}
    for(let k=0;k<n;k++){const x=k*w;f.bx(x+.3,x+w-.3,Y2+.55,Y2+.6,-.03,.03,TR);for(const t of[.27,.73])f.open(x+w*t,Y2+.35,1.25,1.3,'rect',{...gl,z:-1.7,sw:.06,s:DK,sill:0,bars:[1,0],f:DK});lantern(f.sub(0,0,-1.7),x+w/2-.5,Y2+1);
      for(const t of[.25,.75])f.open(x+w*t,Y3+.05,1.35,2.05,'rect',{...gl,z:-3.3,sw:.06,s:DK,sill:0,bars:[1,0],f:DK});lantern(f.sub(0,0,-3.3),x+w/2,Y3+1.5);
      // fins between the top balconies fall towards the street
      if(k)f.sub(x,0,0,-Math.PI/2).ext([[-.2,Y3],[-3.3,Y3],[-3.3,Y3+2.1],[-2.4,Y3+2.1],[-.5,Y3+1.15],[-.2,Y3+1.15]],-.06,.12,W);}});
  // main roof
  const RD=-7.9;strip(M,-2.75,EA,RD,RG,RF,'corr');strip(M,RD,RG,IN-.35,EA-.05,RF2,'corr');strip(M,-2.75,EA-.2,-2.75,EA+.02,TR);strip(M,-2.75,EA-.1,-3.4,EA-.1,W2);strip(M,RD+.14,RG+.03,RD-.14,RG+.03,TR);
  for(const[p,q]of[[off(M,-3.3)[0],off(M,IN)[0]],[off(M,IN)[3],off(M,-3.3)[3]]]){const r=off(M,RD)[p[1]<990?0:3];b.face([[p[0],EA,p[1]],[q[0],EA,q[1]],[r[0],RG-.03,r[1]]],W);}
  // dormers with louvred fronts, and the small roof vents on the courtyard side
  {const dm=(f,x)=>{f.bx(x-1.75,x+1.75,Y3,13.3,-3.6,-.75,W).open(x,11.7,1.5,1.4,'rect',{z:-.75,g:'#b9beba',sw:.1,s:TR,sill:0});for(let y=11.8;y<13.05;y+=.2)f.bx(x-.72,x+.72,y,y+.05,-.7,-.62,TR);for(let k=-2;k<3;k++)f.bx(x+k*.3-.02,x+k*.3+.02,11.7,13.1,-.7,-.6,TR);gablet(f,x,3.5,13.3,1.35,-7.6,-.75);};
   const a=b.wall(w0,w1),e=b.wall(w2,w3);dm(a,8.2);dm(e,51.5);for(const x of[15,31,47.5,66.5])gablet(e,x,1.3,14.3,.75,-11.4,-9.4,RF2);}
  /* the gabled lookout on the ridge over the corner */
  {const f=b.wall(w1,w2),x=f.L/2,y=14.15,h=2.65,z0=-15.6,z1=-9.4,z2=-7.1;f.bx(x-2.4,x+2.4,12.8,y+h,z0,z1,W).bx(x-2.4,x+2.4,y-.6,y,z1,z2,W);gablet(f,x,4.8,y+h,1.75,z0,z2,RF,{ov:.45,end:.35});
   lattice(f,x-2.3,x+2.3,y+.05,y+1,z2);for(const s of[-1,1]){const q=f.sub(x+s*2.33,0,0,Math.PI/2);lattice(q,-z1,-z2,y+.05,y+1,0);}
   for(const s of[-2.3,0,2.3])f.bx(x+s-.07,x+s+.07,y,y+h,z2-.07,z2+.07,TR);for(const s of[-1,1])arch(f.sub(x+(s<0?-2.3:0),0,z2),2.3,y+h,.4,.07);for(const s of[-1.1,1.1])f.open(x+s,y+.1,1.15,1.9,'rect',{...gl,z:z1,sw:.06,s:DK,sill:0});
   for(let k=-4;k<5;k++)f.bx(x+k*.5-.03,x+k*.5+.03,y+h,y+h+1.62*(1-Math.abs(k)*.5/2.4)-.05,z2+.0,z2+.05,TR);light(f,x,y+1.8,z2+.4,5);}
  /* the porch: a gable on four square columns over the driveway, reaching the outline at the corner */
  {const f=b.wall(F1,F2),L=f.L,x=L/2,hw=3.05,y=EV+.15;for(const s of[-1,1])f.bx(x+s*hw-.28,x+s*hw+.28,0,y,-.62,-.06,W).bx(x+s*hw-.25,x+s*hw+.25,0,Y1,-5.7,-5.2,W);for(const X of[.3,L-.3])f.bx(X-.25,X+.25,0,Y1-.2,-.55,-.05,W);
   for(const p of[V[1],V[2]])b.bx(p[0]-.25,p[0]+.25,0,Y1-.2,p[1]-.25,p[1]+.25,W);
   f.bx(0,L,Y1-.45,Y1,-.34,-.06,TR);gablet(f,x,6.6,y,2.05,-9,-.12,RF,{ov:.3,end:.0});f.bx(x-3.35,x+3.35,y-.28,y,-.55,-.05,TR);
   for(let k=-6;k<7;k++)f.bx(x+k*.5-.02,x+k*.5+.02,y,y+2*(1-Math.abs(k)*.5/3.3),-.1,-.075,W2);
   lattice(f,x-hw+.28,x+hw-.28,Y1+.05,Y1+1.1,-.34);for(let k=0;k<3;k++){const w=(2*hw-.56)/3,X=x-hw+.28+k*w;arch(f.sub(X,0,-.34),w,y-.26,.5,.08);if(k)f.bx(X-.06,X+.06,Y1-.75,y-.26,-.41,-.27,TR).lathe(X,Y1-.95,-.34,[[0,0],[.09,.1],[.06,.2]],TR,6);}
   for(const s of[-1,1]){const q=f.sub(x+s*hw,0,0,Math.PI/2);lattice(q,.62,4.6,Y1+.05,Y1+2.1,0);} // screens down the sides
   // rails round the open deck either side
   for(const[a,e]of[[.06,x-hw-.28],[x+hw+.28,L-.06]])rail(f.sub(a,0,-.2),e-a,Y1);
   for(const[p,q]of[[V[1],F1],[F2,V[2]]]){const g=b.wall(p,q);rail(g.sub(0,0,-.12),g.L,Y1);g.bx(0,g.L,Y1-.45,Y1+.02,-.2,-.04,TR);}
   text(f,'ESPLANADE HOTEL',x,y+.72,-.04,3.3,.46,'#22344f');text(f,'FREMANTLE',x,y+.33,-.04,1.5,.24,'#22344f');f.ext([[x-.2,y+1.32],[x,y+1.08],[x+.2,y+1.32],[x,y+1.56]],-.1,.04,'#27457c');
   // entrance: glass doors at the back of the drive, wall lettering, planted bed with a white kerb
   const e=b.wall(go(w1,.6,-5.5),go(w2,-.6,-5.5)),l=e.L;e.bx(3.6,l-3.6,0,2.9,.01,.08,'#4a4f52').bx(3.75,l-3.75,.05,2.8,.08,.11,GL,'glass');for(let X=3.75;X<=l-3.7;X+=(l-7.5)/10)e.bx(X-.035,X+.035,0,2.85,.1,.16,'#c9cdcc');e.bx(l/2-2,l/2+2,2.9,3.2,0,.35,'#5b5f61');for(const X of[1.8,l-1.8]){text(e,'ESPLANADE HOTEL',X,2,.03,2.3,.3,'#3d3f42');text(e,'FREMANTLE',X,1.65,.03,1.3,.2,'#3d3f42');}
   light(e,l*.3,3.1,1.2,7);light(e,l*.7,3.1,1.2,7);light(f,x,5.9,-2.5,6);
   f.bx(x-2.6,x+2.6,0,.16,-2.4,-.7,TR).bx(x-2.45,x+2.45,.16,.2,-2.25,-.85,'#5d4030');for(let k=0;k<8;k++){const p=new THREE.Vector3(x-2.2+k*.63,0,-1.5+(k%2)*.35).applyMatrix4(f.m);K.plant('shrub',p.x,p.z,.42,.7+(k%3)*.2);}}

  /* ---------- the old corner wing ---------- */
  const OD=2.5,cx=-263.5,cz=931.05,R=3.75,arc=[];{const a0=-Math.PI/2-.07,a1=-Math.PI-.03,n=small?6:9;for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;arc.push([cx+R*Math.cos(a),cz+R*Math.sin(a)]);}}
  const O=[[-256.35,927.65],...arc,[-266.75,954.9]],OB=[[-255.4,954.4],[-255.4,927.65]],od=off(O,OD),FZ=8.05,CO=9.05;
  b.prism([...O,...OB],0,CO,W).prism([...O,...OB],0,1.1,'#3a4046','plain',.03).prism([...O,...OB],.0,.32,'#4a4f53','plain',.12);
  b.prism([...od,...O.slice().reverse()],0,.2,'#53585b');b.prism([...off(O,OD-.16),...O.slice().reverse()],Y1-.24,Y1,'#8d8a80');
  for(const[y,h,d]of[[2.25,.12,.06],[2.42,.05,.1],[Y1+1.9,.12,.06],[Y1+2.07,.05,.1],[CO-.12,.14,.14],[CO+.16,.18,.42],[CO+.34,.1,.5]])b.prism(ring(O,d,-.4),y,y+h,TR);b.prism(ring(O,.1,-.4),CO,CO+.45,W);
  if(!small)even(off(O,.24),.46).forEach((p,i,a)=>{const q=a[i+1]||a[i-1];b.sub(p[0],CO+.02,p[1],-Math.atan2(q[1]-p[1],q[0]-p[0])).box(0,0,0,.18,.15,.24,TR);}); // brackets under the cornice
  {const pts=[...steps(od.slice(0,2),2.7).slice(0,-1),...even(od.slice(1,-1),2.45).slice(0,-1),...steps(od.slice(-2),2.72)];bays(pts,Y1,EV,{base:.2});
   strip(O,OD+.2,EV-.02,-.05,FZ,GR,'corr');strip(O,OD+.22,EV-.16,OD+.22,EV,TR);strip(O,OD+.18,EV-.08,0,FZ-.14,W2);
   const f=b.wall(O[0],od[0]);/* the end of the verandah beside the yard */const g=b.wall([od[0][0],od[0][1]],[O[0][0],O[0][1]]);rail(g,g.L,Y1);arch(g,g.L,EV-.02,.5);}
  // arched openings: Collie Street, the corner door and Marine Terrace
  {const aw=(f,x,y,door,k=1)=>{const w=1.12*k;f.open(x,door?y+.05:y+.85,w,door?2.15:1.35,'round',{...gl,sw:.16,sd:.13,s:TR,sill:door?0:1,bars:[1,1],f:DK,key:!small});};
   const c=b.wall(O[0],O[1]),s=b.wall(O[O.length-2],O[O.length-1]);for(const x of[1.6,4.05,6.35]){aw(c,x,0,false);aw(c,x,Y1,true);}
   const n=8,w=(s.L-1)/n;for(let k=0;k<n;k++){aw(s,.7+(k+.5)*w,0,k%3===1);aw(s,.7+(k+.5)*w,Y1,k%2===0);if(k%2)lantern(s,.7+k*w,2.1);}
   const i=Math.floor(arc.length/2),d=b.wall(arc[i-1],arc[i+1]).sub(0,0,.12);aw(d,d.L||Math.hypot(arc[i+1][0]-arc[i-1][0],arc[i+1][1]-arc[i-1][1])/2,.15,true,1.05);const q=b.wall(arc[i-1],arc[i+1]);aw(q.sub(0,0,.12),q.L/2,Y1,true);
   text(c,'ESPLANADE HOTEL',3.9,FZ+.48,.08,6.4,.62,'#3b4046');text(s,'ESPLANADE',5.6,FZ+.48,.08,5,.62,'#3b4046');text(s,'HOTEL',17.2,FZ+.48,.08,2.9,.62,'#3b4046');
   // Collie Street stair to the upper verandah, with the lumpers' red benches beside it
   const v=b.wall(od[0],od[1]),st=11,run=3.9,x0=.35;for(let k=0;k<st;k++)v.bx(x0+k*run/st,x0+(k+1)*run/st+.06,.2+(k+.75)*(Y1-.2)/st,.2+(k+1)*(Y1-.2)/st,-1.35,-.35,TR);
   for(const z of[-1.35,-.35]){v.beam([x0,.25,z],[x0+run,Y1-.1,z],.07,TR,.28);v.beam([x0,1.2,z],[x0+run,Y1+.85,z],.07,TR,.08);for(let k=1;k<(small?8:15);k++){const u=k/(small?8:15);v.bx(x0+u*run-.02,x0+u*run+.02,.35+u*(Y1-.35),1.2+u*(Y1-.35),z-.02,z+.02,TR);}v.bx(x0-.07,x0+.07,.2,1.35,z-.07,z+.07,TR);}
   for(const x of[4.7,6.5]){c.bx(x-.8,x+.8,.58,.64,.35,.8,'#7c2028','board').bx(x-.8,x+.8,.85,1.15,.3,.36,'#7c2028','board');for(const e of[-.72,0,.72])c.bx(x+e-.04,x+e+.04,.2,.95,.32,.78,'#7c2028');}
   for(let k=0;k<5;k++){const p=[3+k*3.1,0];s.cyl(p[0],1.18,1.5,.36,.05,'#a4572f',.36,10).cyl(p[0],.2,1.5,.04,1,DK,.04,6);for(const e of[-.55,.55])s.cyl(p[0]+e,.85,1.5,.17,.05,'#a4572f',.17,8).cyl(p[0]+e,.2,1.5,.12,.65,DK,.03,6);} // bar tables
  }
  // parapet: solid beside the turret, balusters elsewhere, urns on the piers, and the pediment towards the far end of Marine Terrace
  {const y=CO+.45,A=off(O,-.05),mz=A[A.length-2],me=A[A.length-1],L=Math.hypot(me[0]-mz[0],me[1]-mz[1]),on=t=>[mz[0]+(me[0]-mz[0])*t/L,mz[1]+(me[1]-mz[1])*t/L],P1=[A[0],[(A[0][0]*2+A[1][0])/3,(A[0][1]*2+A[1][1])/3],[(A[0][0]+A[1][0]*2)/3,(A[0][1]+A[1][1]*2)/3],A[1]];
   balus(P1,y,{h:1.12,urn:i=>i<3,solid:i=>i===2});b.prism(ring(O.slice(1,-1),.1,-.3),y,y+1.12,W).prism(ring(O.slice(1,-1),.16,-.36),y+1,y+1.14,TR);
   const pc=16.9;balus([on(0),on(3.4),on(6.8),on(10.3),on(pc-2.6)],y,{h:1.12,urn:i=>i>0,solid:i=>!i});balus([on(pc+2.6),on(L)],y,{h:1.12,urn:()=>true});
   const f=b.wall(mz,me);f.bx(pc-2.6,pc+2.6,y,y+.55,-.25,.12,W).ext([[pc-2.5,y+.55],[pc+2.5,y+.55],[pc,y+1.95]],-.2,.3,W2).beam([pc-2.75,y+.55,.02],[pc,y+2.1,.02],.5,TR,.16).beam([pc+2.75,y+.55,.02],[pc,y+2.1,.02],.5,TR,.16).bx(pc-2.75,pc+2.75,y+.42,y+.58,-.25,.27,TR).lathe(pc,y+2.05,0,[[.2,0],[.09,.12],[.28,.34],[.3,.44],[.1,.56],[0,.8]],TR,10);
   for(const[X,r]of[[0,.34],[-.75,.2],[.75,.2]])f.sub(pc+X,y+1.02,.1).put(new THREE.CylinderGeometry(r,r,.06,10).rotateX(Math.PI/2),TR);
   // gablets in the verandah roof
   const s=b.wall(O[O.length-2],O[O.length-1]);for(const[X,w]of[[pc+.3,3.5]]){gablet(s,X,w,EV+.02,1.05,-.1,OD+.16,GR,{ov:.25,end:.12});}
   const g=b.wall(w0,w1);gablet(g,2.9,5.3,EV+.02,1.35,-.1,D+.02,RF,{ov:.25,end:.12});}
  // turret
  {const t=b.sub(-264.35,CO+.45,929.95,.72),r=1.95;t.ngon(0,0,0,r,1.5,W,r,8).ngon(0,1.5,0,r+.12,.16,TR,r+.12,8).ngon(0,1.66,0,r-.12,2.6,W,r-.12,8).ngon(0,4.05,0,r+.02,.16,TR,r+.02,8).ngon(0,4.2,0,r+.02,.2,W,r+.3,8).ngon(0,4.4,0,r+.34,.2,TR,r+.34,8);
   const ap=(r-.12)*Math.cos(Math.PI/8);for(let i=0;i<8;i++){const a=t.sub(0,0,0,i*Math.PI/4),q=a.sub(0,0,ap);q.open(0,1.9,.52,.95,'round',{g:'#6d7679',sw:.13,sd:.1,s:TR,key:1});if(!small)for(let y=2;y<2.95;y+=.16)q.bx(-.25,.25,y,y+.05,.05,.11,TR);q.bx(-.5,.5,3.6,3.9,0,.05,W2);a.sub(0,0,0,Math.PI/8).box(0,1.66,r-.16,.3,2.5,.26,TR).box(0,0,r-.05,.36,1.5,.2,TR);
     const e=a.sub(0,4.6,(r+.3)*Math.cos(Math.PI/8));e.lathe(0,0,-.12,[[.26,0],[.2,.14],[.1,.24],[0,.28]],TR,8);}
   t.cyl(0,4.55,0,1.72,.22,TR,1.72,24).dome(0,4.75,0,1.66,1.75,'#77838a',24,'slate').lathe(0,6.4,0,[[.36,0],[.16,.3],[.1,.75],[.2,.82],[.2,.9],[.09,1],[.14,1.12],[0,1.2]],GR,10,'metal').cyl(0,7.5,0,.05,5.2,TR,.025,6);}
  // rusted hips over the old rooms, and the plant deck behind them
  {const c=['#b4735a','#a9644c','#bb8063'];for(let i=0;i<3;i++)b.hip(-264.2,-256.2,930+i*8.1+(i?0:.6),938+i*8.1,CO+.35,2.5,c[i],{ov:0,rc:'#c9c4bb'});b.bx(-262.3,-260.6,CO+1.6,CO+1.75,941,943.2,'#aeb9bf','glass');
   b.bx(-255.6,-247.2,0,7.9,928,954.4,'#e4e2db');for(const[x,z,w,d,h]of[[-253.5,931,2.4,4,1.3],[-250,937.5,3,2.4,1.5],[-253.8,943.5,2,3,1.1],[-249.5,948.5,2.6,2.6,1.4],[-253,950.6,2,1.8,1]]){b.box(x,7.9,z,w,h,d,'#d5d6d2');b.cyl(x,7.9+h,z,.5,.08,'#5e6568',.5,12);}}

  /* ---------- Collie Street front: function rooms behind beige panels, white bases and two brick entrances ---------- */
  {const C=[[-247,926.8],[-203.3,935.2],[-206.9,960.3],[-230.2,957.4],[-230.2,955],[-247,955]],H=7.4;b.prism([[-256.3,927.35],[-250,926.2],[-247,926.8],[-247,953],[-256.3,953]],0,H,W);b.prism(C,0,H,BG);
   const f=b.wall([-203.3,935.2],[-250,926.2]),L=f.L,U=[[0,7,'end'],[7,24,'shop'],[24,29.5,'brick'],[29.5,36.5,'panel'],[36.5,40,'brick'],[40,L,'last']];
   for(const[a,e,k]of U){const w=e-a;if(k==='brick'){f.bx(a,e,0,H+.65,-.8,.04,'#8e4535','brick').bx(a-.05,e+.05,H+.65,H+.85,-.85,.08,BG).bx(a+.6,e-.6,0,2.7,.03,.09,'#17191b');for(let j=0;j<4;j++)for(const y of[.25,1.4])f.bx(a+.75+j*(w-1.5)/4,a+.6+(j+1)*(w-1.5)/4,y,y+1,.09,.12,'#24282b');f.bx(a+.2,e-.2,3.5,3.62,0,1,'#7b8387','corr');light(f,(a+e)/2,3,.7,5);continue;}
     f.bx(a,e,0,3.1,-.05,.03,W);if(k==='end')f.bx(a,e,H,10.2,-6,-.3,BG).bx(a,e,10.1,10.35,-6.1,-.2,W2).bx(a+.6,a+1.5,0,2.1,.02,.08,'#e9e8e2').bx(a+2,a+2.9,0,2.1,.02,.08,'#e9e8e2');
     else if(k==='shop')for(let j=0;j<3;j++){const x=a+(j+.5)*w/3;f.bx(x-2.1,x+2.1,.95,2.85,.03,.09,DK).bx(x-2,x+2,1.05,2.75,.09,.11,GL,'glass').bx(x-.04,x+.04,1,2.8,.1,.15,DK).bx(x-2,x+2,2.2,2.26,.1,.15,DK);}
     else if(k==='panel')for(const t of[.3,.7])f.bx(a+w*t-.75,a+w*t+.75,1.15,2.75,.03,.09,DK).bx(a+w*t-.65,a+w*t+.65,1.25,2.65,.09,.11,GL,'glass');else f.bx(a+1.4,a+2.4,1.5,2.5,.03,.08,DK).bx(a+.8,e-1.2,4.4,6.9,.02,.08,'#3f6f8e').bx(a+.7,e-1.1,4.3,4.4,.02,.1,W2).bx(a+.7,e-1.1,6.9,7,.02,.1,W2);
     f.bx(a,e,3.45,3.55,0,.95,'#7b8387','corr');for(let x=a+1;x<e;x+=2.6)f.rod([x,4.5,.03],[x,3.55,.85],.02,'#8b9296',5);if(k!=='last')for(let x=a+2.3;x<e-.5;x+=2.3)f.bx(x-.02,x+.02,4.2,H-.1,.0,.02,'#a9a292');f.bx(a,e,5.75,5.8,0,.02,'#a9a292').bx(a,e,H,H+.22,-.35,.06,W2);f.bx(a,a+.4,0,H,-.02,.1,W2);}
   // service doors and vents between the function rooms and the old wing
   {const q=b.wall([-250,926.2],[-256.3,927.35]);q.bx(2.6,5.4,0,2.35,.01,.09,'#2f3943');for(let y=.15;y<2.25;y+=.14)for(const X of[2.7,4.05])q.bx(X,X+1.25,y,y+.06,.08,.12,'#4a5661');q.bx(2.4,5.6,2.4,2.55,0,.16,TR).bx(1,2,2.9,3.6,.01,.06,W2).bx(0,6,7.3,7.5,-.3,.08,W2);}
   // low iron roof
   const a=-Math.atan2(9,46.7)*-1,r=b.sub(-224.8,H,945,-a);r.gable(-17.5,17.5,-9.6,9.6,.15,1.35,'#d2c7b4',{ov:.1,end:.1,wall:BG});r.bx(-17.6,17.6,.95,1.25,-4.2,-3.6,W2);}

  /* ---------- behind the fronts: plant deck, atrium with its glass pyramid, pool wings ---------- */
  b.prism([[-254,955],[-230.4,955],[-230.4,958.3],[-232.3,971],[-231.6,972],[-252.5,969]],0,8.6,'#cbbfa9');b.prism([[-253.6,968.5],[-231.5,971.6],[-234.8,995.5],[-244.5,993.6],[-252.4,987]],0,11,'#f0f0ec');
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)b.cyl(-240+i*1.25,8.6,959+j*1.25,.5,.9,'#dcdedb',.5,10).cyl(-240+i*1.25,9.5,959+j*1.25,.42,.05,'#33393c',.42,10);b.box(-237.5,8.6,965.5,3.5,1.4,2,'#c5c8c5');
  {const p=b.sub(-240.9,11,982.4,-.17),w=7.6;p.bx(-w,w,0,.25,-w,w,W);for(let i=0;i<4;i++){const q=p.sub(0,0,0,i*Math.PI/2);q.bx(-w+.2,w-.2,.25,1.2,w-.25,w-.2,'#6f98ab','glass');for(let k=-5;k<=5;k++)q.bx(k*1.45-.05,k*1.45+.05,.25,1.2,w-.25,w-.12,TR);q.face([[-w-.2,1.2,w+.2],[w+.2,1.2,w+.2],[0,5.3,0]],'#dfe8ea');for(let k=-4;k<=4;k++){const x=k*1.65,u=Math.abs(x)/(w+.2);q.beam([x,1.24,w+.2],[x,1.24+4.1*(1-u),(w+.2)*u],.06,GR,.06);}q.beam([-w-.2,1.24,w+.2],[0,5.34,0],.12,TR);}p.ball(0,5.35,0,.16,TR);}
  const wing=(P,y,rise,o={})=>{const[A,B2,C2,E2]=P,L=Math.hypot(B2[0]-A[0],B2[1]-A[1]),w=Math.hypot(E2[0]-A[0],E2[1]-A[1]);b.prism(P,0,y,o.c||W);const f=b.wall(B2,A);f.gable(0,L,-w,0,y,rise,o.r||RF,{ov:.25,end:.15,wall:W});return f;};
  {const f=wing([[-218.2,974.2],[-222,998.6],[-234.6,996.6],[-231,972.3]],12.4,2.6),L=f.L; // west of the pool; its front looks on to the water
   for(let k=0;k<5;k++)for(const y of[.3,3.5,6.6,9.6]){const x=(k+.5)*L/5;f.open(x,y,2,2.1,'rect',{...gl,sw:.06,s:DK,sill:0,bars:[1,0],f:DK});if(y>1)f.bx(x-1.5,x+1.5,y-.2,y,0,.85,'#e6d9b8').bx(x-1.5,x+1.5,y+.92,y+.98,.78,.84,DK).bx(x-1.5,x+1.5,y+.45,y+.49,.78,.84,DK);}
   const g=wing([[-195.8,1004.6],[-192.2,983.3],[-178.4,985.3],[-182.4,1005.8]],9.6,2.7,{r:'#dcd5c8'}),l=g.L;for(let k=0;k<4;k++)for(const y of[.3,3.4,6.5])g.open((k+.5)*l/4,y,2.1,2.1,'rect',{...gl,sw:.06,s:DK,sill:0,bars:[1,0],f:DK});for(let k=0;k<5;k++)g.sub(2+k*4.2,10.4,-10.6,0).bx(-.7,.7,0,.06,-1.1,1.1,'#7e97a3','glass');
   const I=off(M,IN),e=b.wall(I[3],I[2]);// the courtyard side of the Essex Street wing
   for(let k=0;k<7;k++)for(const y of[.3,3.8,7,10])e.open(18+k*3.6,y,1.8,2,'rect',{...gl,sw:.06,s:DK,sill:0,bars:[1,0],f:DK});}
  // the main pool, with rocks, sun lounges and palms
  const pool=(P,c=[0,0])=>{const s=new THREE.Shape();P.forEach((p,i)=>i?0:s.moveTo(p[0],-p[1]));s.splineThru([...P.slice(1),P[0]].map(p=>new THREE.Vector2(p[0],-p[1])));const g=(d,y,h,col,m)=>{const k=new THREE.Shape(s.getSpacedPoints(small?24:44).map(p=>{const x=p.x-c[0],z=p.y+c[1],l=Math.hypot(x,z);return new THREE.Vector2(c[0]+x*(l+d)/l,-c[1]+z*(l+d)/l);}));b.put(new THREE.ExtrudeGeometry(k,{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2).translate(0,y,0),col,m);};g(.45,.04,.12,'#d8c8ac');g(0,.05,.14,'#2fb3bd');};
  b.prism([[-217.6,974.6],[-200,977.6],[-193.6,983.6],[-196.6,1003.8],[-221.3,998.2]],.02,.06,'#c9a58c');pool([[-212.2,979.6],[-208.8,979.2],[-206.8,982.5],[-206.6,987],[-204.5,991],[-207.5,993],[-211,991],[-213,986]],[-209,986]);
  for(let i=0;i<9;i++){const a=i*.7;b.ball(-213.4+Math.cos(a)*1.1*(i%2?.6:1),.12,981+i*.9,.42+(i%3)*.12,'#a58f74',.6,7);}
  for(const[x,z]of[[-214.6,977.2],[-203.6,983.5],[-201.4,988.4],[-200.4,993.4],[-215.8,991.5],[-211,995.4]])K.plant('palm',x,z,1.9,6.4);
  for(let i=0;i<6;i++){const q=b.sub(-203+(i%2)*.4,.06,995.4+i*0,.3).sub(-i*1.5,0,1.6+i*.0);q.bx(-.32,.32,.28,.36,-.95,.55,'#2d62b0').face([[-.32,.36,.55],[.32,.36,.55],[.32,.85,1],[-.32,.85,1]],'#2d62b0').bx(-.28,.28,0,.28,-.8,.5,TR);}

  /* ---------- the far end of Essex Street: a stair tower, then three storeys of balconies between square piers ---------- */
  {const H=9.6,F=[[-178.8,1021.1],[-122.4,1030.8]],P=[[-177,1018.3],[-122.2,1027.7],[-121.6,1022],[-123.2,1021],[-118.3,990.2],[-134,988.3],[-138,1010.7],[-176.8,1004.2]];b.prism(P,0,H,W);b.prism([[-178.7,1005.5],[-172.6,1006.5],[-174.3,1018.9],[-180.2,1017.9]],0,13.4,W).prism([[-178.4,1005.8],[-172.9,1006.8],[-173.9,1014],[-179.2,1013]],13.4,14.6,W);
   const f=b.wall(...F),L=f.L,D3=2.9,n=12,w=(L-6)/n;f.bx(0,L,6.05,6.35,-D3,-.05,W);f.bx(6,L,0,.42,-.3,-.08,TR).bx(6,L,.1,.36,-1.35,-.3,'#9c5a41','brick');
   for(let k=0;k<=n;k++){const x=6+k*w-(k===n?.4:0);f.bx(x-.4,x+.4,0,6.05,-1,-.06,W);}for(const x of[1.2,3.6])f.bx(x-.35,x+.35,0,6.05,-1,-.06,W);
   const bar=(x0,x1,y,z)=>{f.bx(x0,x1,y+.95,y+1.01,z-.03,z+.03,DK).bx(x0,x1,y+.1,y+.14,z-.02,z+.02,DK);const m=Math.round((x1-x0)/(small?.4:.2));for(let i=0;i<=m;i++)f.bx(x0+(x1-x0)*i/m-.012,x0+(x1-x0)*i/m+.012,y+.1,y+.95,z-.012,z+.012,DK);};
   for(let k=0;k<n;k++){const x=6+k*w;f.bx(x+.4,x+w-.4,3,3.2,-D3,-.75,W);for(const y of[.5,3.2,6.35]){for(const t of[.3,.7])f.open(x+w*t,y+.02,1.25,2.1,'rect',{...gl,z:-D3,sw:.06,s:DK,sill:0,bars:[1,0],f:DK});bar(x+.42,x+w-.42,y,y===.5?-1.5:y===3.2?-.8:-.25);}f.bx(x+.5,x+w-.5,.3,.5,-D3,-1.4,W);if(k%2)light(f,x+w/2,2.6,-1.6,4.5);
     const p=new THREE.Vector3(x+w*.5,0,-.5).applyMatrix4(f.m);K.plant('plane',p.x,p.z,1.9,6.2+(k%3)*.4);}
   const r=b.sub(-150.2,H,1016.1,-Math.atan2(9.4,54.8));r.gable(-22.4,28,-6.6,6.6,.02,1.25,'#d9dcda',{ov:.15,end:.1,wall:W,rc:TR});b.prism([[-122.8,1020],[-118.6,991],[-133.6,989],[-137.2,1009.5]],H,H+.3,'#dfe0dc');
   const g=b.wall([-138,1010.7],[-176.8,1004.2]);for(let k=0;k<9;k++)for(const y of[.2,3.2,6.3]){const x=(k+.5)*g.L/9;g.open(x,y,1.9,2.1,'rect',{...gl,sw:.06,s:DK,sill:0,bars:[1,0],f:DK});}}
  // garden pool behind that block
  b.prism([[-173,994.6],[-141.5,995.3],[-139.8,1005.5],[-174.2,1000.2]],.02,.05,'#b9795a');pool([[-162,993.8],[-154,992.4],[-150.5,995.2],[-152.5,998.4],[-159,998]],[-156.2,995.6]);for(const[x,z]of[[-164.5,996.6],[-148.4,997.2],[-146,1000.8]])K.plant('palm',x,z,1.8,6);
  for(const x of[-169,-165.5,-159]){const q=b.sub(x,0,1000.4);q.cyl(0,0,0,.04,2.3,GR,.04,6).pyr(0,2.1,0,2.2,.6,'#2b4c98','plain');}
  // street trees: Essex Street has broad-crowned pines, not weeping peppermints, and nothing grows on the Collie Street footpath
  (K.replant=K.replant||[]).push((k,x,z)=>x>-262&&x<-203&&z>917&&z<936?null:x>-252&&x<-118&&z>1008&&z<1042&&k==='peppermint'?'gum':k);
  return put(b,'Esplanade Hotel');
}
