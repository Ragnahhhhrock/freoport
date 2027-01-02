/* The Swan River front, both banks, from the road bridges to the edge of the model.
   North bank: Rivershores Place and the Queen Victoria Building, The Brighton, the two York Apartments, Belgravia Terraces, the Bruce Street houses behind Sorrell Park and the cottages and sheds at Apace.
   South bank: 117 Beach Street, the Beach Street toilets and cafe, the Jetty Bar, Sunnys and Sunny Side Apartments, 2 Riverside Road, the house and studio at 3, Glanville's Buildings, the townhouses to 13, the stone store in W H Kitson Park, the Dôme and the
   flats on the bank above it. The Left Bank is in eastfreo.js.
   Plots are the surveyed OSM footprints; 117 Beach Street is missing from the map and is measured off the aerial picture. Storeys, roofs, colours and balconies follow Google's 3D and aerial pictures (viewed 2 Jan 2027) and Street View: Beach Street and
   Riverside Road April 2026, the Dôme November 2024 and October 2020 and a public picture of its east side from October 2026, the Jetty Bar November 2021, Sorrell Park June 2016, the beach at Rivershores May 2019. Heights are estimates. The scaffolding on Sunnys in April 2026 is left out.
   The Dôme stands mostly over the river on piles, as it does in life: Malcolm's one exception (2 Jan 2027) to the rule that no building may stand in the water. Its deck follows the OSM outline (way 27751933 and the terrace, way 1537692916).
   Everything is fixed: y is metres above GY, and walls on a slope run down until the hill meets them. Signs and lamps are raised by the terrain, so tx() and lt() take that off again.
   F(left, right) is a wall as seen from outside. walls(P) gives one for each side of a plot. off(line, d) moves a line d metres out from its wall.
   RIVER_REPLACED lists the plain footprints these stand in for (kept out of REPLACED's literal list, because terrain plots are made from that). After any change run node tools/audit/riverfront.js for low, medium and high; "bad" must be empty. */
import {lift} from './terrain.js?v=5';
export const RIVER_REPLACED=[[1800,343],[1790,300],[1815,270],[1770,320],[1875,377],[1887,400],[1922,405],[1930,435],[1998,430],[2012,434],[2026,430],[2040,434],[2050,440],[2061,438],[2067,439],[2200,335],[2227,354],[2232,380],[2248,377],[2263,355],[2414,348],
  [1701,619],[1717,625],[1759,599],[1787,614],[1828,712],[1831,719],[1838,726],[1843,733],[1848,742],[1852,750],[1810,740],[1801,744],[1868,762],[1880,781],[1888,768],[1887,797],[1906,782],[1906,794],[1920,805],[1930,813],[1941,822],[1981,834],[2377,694],[2361.5,698],[2512,740],[2480,739],[2468,742],[2456,742]];
export function makeRiverfront({small,low,THREE,K,root,put,at,light,text,offset}){
  const GL='#2f3e49',GR='#9db4bd',WH='#efeeea',CR='#e6dcc4',SAND='#d8c7a0',DK='#2a2e33',LS='#cdbb93',BK='#9a4f3b',ZN='#c9ced0',TC='#c8643c',SL='#7f878a',NAVY='#33404f';
  let b=root(0,0);const F=(p,q)=>b.wall(p,q),done=n=>{put(b,'River '+n).userData.fixed=true;b=root(0,0);};
  const tx=(f,s,x,y,z,w,h,c,o)=>{const p=at(f,x,y,z);text(f,s,x,y-lift(p.x,p.z),z,w,h,c,o);},lt=(f,x,y,z,r,t='warm',k=1)=>{const p=at(f,x,y,z);light(f,x,y-lift(p.x,p.z),z,r,t,k);};
  const rnd=i=>{const s=Math.sin(i*91.7+7.3)*43758.5453;return s-Math.floor(s);};
  // a flat face that always shows its upper side to the sky, so that it is not darkened by its own shadow
  const up=(f,p,c,m)=>{const[a,q,r]=p,n=(q[2]-a[2])*(r[0]-a[0])-(q[0]-a[0])*(r[2]-a[2]);return f.face(n<0?p.slice().reverse():p,c,m);};
  /* ---------- lines and plots ---------- */
  const nrm=(p,q)=>{const x=q[0]-p[0],z=q[1]-p[1],l=Math.hypot(x,z)||1;return[-z/l,x/l];};
  const off=(P,d)=>P.map((p,i)=>{const m=i?nrm(P[i-1],p):nrm(p,P[1]),n=i<P.length-1?nrm(p,P[i+1]):m,k=Math.max(.5,1+m[0]*n[0]+m[1]*n[1]);return[p[0]+(m[0]+n[0])*d/k,p[1]+(m[1]+n[1])*d/k];});
  const area=P=>P.reduce((s,p,i)=>{const q=P[(i+1)%P.length];return s+p[0]*q[1]-q[0]*p[1];},0),norm=P=>area(P)>0?P.slice().reverse():P;
  const pts=a=>{const o=[];for(let i=0;i<a.length;i+=2)o.push([a[i],a[i+1]]);return norm(o);};
  const walls=P=>P.map((p,i)=>F(p,P[(i+1)%P.length])),mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  const ribbon=(L,a,c,y0,y1,col,m)=>b.prism([...off(L,c),...off(L,a).reverse()],y0,y1,col,m);
  // points every s metres along a line, each with the way it faces
  const along=(L,s,fn)=>{let n=0;for(let i=0;i<L.length-1;i++){const f=F(L[i],L[i+1]),k=Math.max(1,Math.round(f.L/s));for(let j=0;j<k;j++)fn(f,f.L*(j+.5)/k,f.L/k,n++);}};
  /* ---------- parts ---------- */
  const win=(f,x,y,w,h,o={})=>{const c=o.c||DK,z=o.z||0;f.bx(x-w/2,x+w/2,y,y+h,z-.02,z+.04,o.g||GL,'glass');if(o.sill!==0)f.bx(x-w/2-.08,x+w/2+.08,y-.1,y,z,z+.13,o.s||WH);if(small)return;for(const e of[-w/2,w/2-.06])f.bx(x+e,x+e+.06,y,y+h,z+.02,z+.08,c);f.bx(x-w/2,x+w/2,y+h-.06,y+h,z+.02,z+.08,c);for(let i=1;i<(o.n||1);i++)f.bx(x-w/2+w*i/o.n-.03,x-w/2+w*i/o.n+.03,y,y+h,z+.02,z+.08,c);for(let i=1;i<(o.m||1);i++)f.bx(x-w/2,x+w/2,y+h*i/o.m-.025,y+h*i/o.m+.025,z+.02,z+.08,c);};
  const row=(f,y,s,w,h,o={})=>{const a=o.x0===undefined?.9:o.x0,e=o.x1===undefined?f.L-.9:o.x1;if(e-a<w)return;const n=Math.max(1,Math.round((e-a)/s));for(let i=0;i<n;i++)win(f,a+(e-a)*(i+.5)/n,y,w,h,o);};
  // glass balustrade with a rail along the top, or steel balusters
  const rail=(f,x0,x1,y,z,o={})=>{const c=o.c||'#70787c';f.bx(x0,x1,y+.96,y+1.02,z-.03,z+.03,c);if(o.k==='bars'){const n=Math.round((x1-x0)/(small?.5:.16));for(let i=0;i<=n;i++)f.bx(x0+(x1-x0)*i/n-.01,x0+(x1-x0)*i/n+.01,y+.06,y+.96,z-.01,z+.01,c);}else f.bx(x0,x1,y+.06,y+.93,z-.015,z+.015,o.g||GR,'metal');if(!small)for(let x=x0;x<=x1+.01;x+=Math.max(1,(x1-x0)/Math.max(1,Math.round((x1-x0)/1.6))))f.bx(x-.025,x+.025,y,y+1,z-.03,z+.03,c);};
  const doors=(f,x,y,w,h=2.3,o={})=>win(f,x,y,w,h,{n:Math.max(2,Math.round(w/1.1)),sill:0,...o});
  /* a balcony cut into or hung off a wall: slab, balustrade and doors behind. d is how far it comes out */
  const balc=(f,x0,x1,y,d,o={})=>{f.bx(x0,x1,y-.28,y,0,d,o.w||WH);rail(f,x0+.04,x1-.04,y,d-.05,o);if(d>.7)for(const[x,s]of[[x0+.04,1],[x1-.04,-1]])f.bx(x-.02,x+.02,y+.06,y+1,.05,d-.05,o.k==='bars'?(o.c||DK):(o.g||GR),'metal');if(o.door!==0)doors(f,(x0+x1)/2,y+.02,(x1-x0)*.78,2.25,{c:o.dc});};
  const posts=(f,xs,y0,y1,z,c,r=.07)=>{for(const x of xs)f.bx(x-r,x+r,y0,y1,z-r,z+r,c);};
  /* roof over any four-cornered plot. hip: how far the ridge ends are set in (0 makes gables). Returns the ridge */
  const roof=(P,y,rise,c,o={})=>{const ov=o.ov===undefined?.4:o.ov;let q=ov?offset(P,ov):P.slice();const L=(a,e)=>Math.hypot(a[0]-e[0],a[1]-e[1]);let al=L(q[0],q[1])+L(q[2],q[3])>=L(q[1],q[2])+L(q[3],q[0]);if(o.turn)al=!al;if(!al)q=[q[1],q[2],q[3],q[0]];const m1=mix(q[3],q[0],.5),m2=mix(q[1],q[2],.5),w=(L(q[1],q[2])+L(q[3],q[0]))/2,t=Math.min(.48,(o.hip===undefined?.5:o.hip)*w/(L(m1,m2)||1)),r1=mix(m1,m2,t),r2=mix(m2,m1,t),v=(p,h)=>[p[0],h,p[1]],m=o.m||'corr',T=.16;
    up(b,[v(q[0],y),v(q[1],y),v(r2,y+rise),v(r1,y+rise)],c,m).face([v(q[2],y),v(q[3],y),v(r1,y+rise),v(r2,y+rise)],c,m);
    for(const[a,e,r]of[[q[1],q[2],r2],[q[3],q[0],r1]])up(b,[v(a,y),v(e,y),v(r,y+rise)],t>.02?c:(o.w||WH),t>.02?m:'plain');
    b.prism(q,y-T,y+.01,o.f||WH);if(t<=.02)for(const[a,e,r]of[[q[1],q[2],r2],[q[3],q[0],r1]]){b.beam(v(a,y),v(r,y+rise),.1,o.f||WH,.22);b.beam(v(e,y),v(r,y+rise),.1,o.f||WH,.22);}
    if(!small){b.beam(v(r1,y+rise),v(r2,y+rise),.18,o.rc||c,.12);if(t>.02)for(const[a,r]of[[q[0],r1],[q[3],r1],[q[1],r2],[q[2],r2]])b.beam(v(a,y),v(r,y+rise),.16,o.rc||c,.1);}return[r1,r2];};
  /* roof sheet from a front edge (f0 to f1) to a back edge (k0 to k1) following [share of the depth, height] points */
  const sheet=(f0,f1,k0,k1,pr,c,o={})=>{const rows=pr.map(([t,y])=>[mix(f0,k0,t),mix(f1,k1,t)].map(p=>[p[0],y,p[1]]));const[h0,h1]=[rows[0],rows[1]],dn=(h1[0][2]-h0[0][2])*(h0[1][0]-h0[0][0])-(h1[0][0]-h0[0][0])*(h0[1][2]-h0[0][2])<0;b.mesh(dn?rows.map(r=>[r[1],r[0]]):rows,c,o.m||'corr');b.mesh((dn?rows:rows.map(r=>[r[1],r[0]])).map(r=>r.map(p=>[p[0],p[1]-.24,p[2]])),o.u||WH);for(let i=0;i<rows.length-1;i++)for(const s of[0,1]){const a=rows[i][s],e=rows[i+1][s];up(b,[a,e,[e[0],e[1]-.24,e[2]],[a[0],a[1]-.24,a[2]]],o.e||c);}for(const r of[rows[0],rows[rows.length-1]])up(b,[r[0],r[1],[r[1][0],r[1][1]-.24,r[1][2]],[r[0][0],r[0][1]-.24,r[0][2]]],o.e||c);};
  const flat=(P,y,c=ZN,p=.45,w=WH)=>{b.prism(offset(P,-.1),y-.02,y+.06,c,'corr');if(p)for(const f of walls(P))f.bx(0,f.L,y-.05,y+p,-.16,.02,w);};
  const solar=(P,y,n,k)=>{if(low)return;const[a,e,c,d]=P;for(let i=0;i<n;i++)for(let j=0;j<k;j++){const q=(s,t)=>mix(mix(a,e,s),mix(d,c,s),t),p=[[i/n,j/k],[(i+.9)/n,j/k],[(i+.9)/n,(j+.82)/k],[i/n,(j+.82)/k]].map(([s,t])=>q(s,t));b.prism(p,y,y+.06,'#1c2740','metal');}};
  const hedge=(f,x0,x1,z,h=.8,w=.7)=>{if(low)return;f.bx(x0,x1,0,h,z-w/2,z+w/2,'#4d6b3c','dark');for(let x=x0+.4;x<x1;x+=small?1.6:.7)f.ball(x,h-.06,z,.42,['#56753f','#486636','#5f7f47'][Math.floor(rnd(x*7)*3)],.6,6);};

  /* ================= North bank ================= */
  /* Rivershores Place, 2 Doepel Street: five white floors of balconies bent round the river, with a glass bay at the bend */
  {const P=pts([1822,327,1824,326,1828.4,328,1832,332.9,1832.3,335.7,1824,344,1811,350,1796,360,1785,361,1757,354,1744,347,1754,333,1782,335,1793,334,1820,323]),A=[[1745,347],[1757,354],[1770,357.2],[1784,360.6]],B=[[1797,359.4],[1811,350],[1824,343.6],[1831.6,336]],Z=[[1745,347],[1757,354],[1785,361],[1796,360],[1811,350],[1824,344],[1832,336]],FH=3.15,Y0=1.3,T=Y0+5*FH;
   const core=norm([...off(Z,-2.3),[1828,328.6],[1823.5,326.6],[1820,323.6],[1793,334.4],[1782,335.4],[1754.6,333.6]]);
   b.prism(core,0,T,WH,'conc').prism(offset(Z.length?P:P,-.15),0,Y0,LS,'lime');flat(core,T,'#e3e6e6',.5);
   for(const L of[A,B]){for(let k=0;k<5;k++){const y=Y0+k*FH;ribbon(L,-2.4,k===4?-.5:0,y-.34,y+.02,WH);ribbon(L,-.14,-.08,y+.1,y+1,GR,'metal');ribbon(L,-.16,-.06,y+1,y+1.06,'#8a9396');ribbon(L,-2.36,-2.22,y+.1,y+2.75,GL,'glass');if(!small)along(off(L,-2.2),1.5,(f,x)=>f.bx(x-.04,x+.04,y,y+2.8,-.04,.06,'#d6dadb'));}
     ribbon(L,-3.2,.25,T-.05,T+.28,WH);along(L,9,(f,x,w)=>{f.bx(x-w/2-.16,x-w/2+.16,Y0,T,-2.4,-.25,WH);if(w>6)f.bx(x-.5,x+.5,Y0,T,-2.3,-1.9,'#5b5f63');});}
   {const f=F([1783.8,361.2],[1797.2,360]),L=f.L;f.bx(0,L,0,T+1.9,-3,-.2,'#aab6bc','conc');for(const[x0,x1]of[[.3,L/2-.35],[L/2+.35,L-.3]]){f.bx(x0,x1,Y0,T+1.5,-.22,.5,'#b9c5ca','metal');for(let k=0;k<5;k++){const y=Y0+k*FH;f.bx(x0+.35,x1-.35,y+.75,y+2.55,.48,.56,'#5d7685','glass').bx(x0,x1,y-.06,y,.5,.56,'#8d999f');if(!small)for(const t of[.33,.67])f.bx(x0+(x1-x0)*t-.03,x0+(x1-x0)*t+.03,y+.7,y+2.6,.54,.6,'#8d999f');}}f.bx(L/2-.35,L/2+.35,Y0,T+1.7,-.2,.1,'#7d8c94');}
   // town side: white walls, tall windows and two stair towers
   for(const[p,q]of[[[1820,323.5],[1793,334.3]],[[1793,334.3],[1782,335.3]],[[1782,335.3],[1754.4,333.5]]]){const f=F(p,q);for(let k=0;k<5;k++)row(f,Y0+k*FH+.5,3.4,2,2,{n:2});f.bx(f.L*.5-1.6,f.L*.5+1.6,0,T+1.4,-2,.35,'#dfe2e2','conc');}
   if(!low){const c=mix([1770,345],[1808,339],.5);solar([[1762,341],[1786,347],[1785,343],[1763,338]],T+.35,small?6:12,2);solar([[1797,346],[1818,335],[1815,331],[1795,341]],T+.35,small?5:10,2);b.bx(c[0]-3,c[0]+3,T,T+1.6,c[1]-1.6,c[1]+1.4,'#d5d8d8','corr');}
   // garden wall and deck facing the beach
   ribbon([[1747,350.2],[1757,356.4],[1785,363.4],[1797,362.2],[1812,352.3]],-.15,.15,0,1.5,WH);ribbon([[1747,350.2],[1757,356.4],[1785,363.4],[1797,362.2],[1812,352.3]],-.03,.03,1.5,2.4,GR,'metal');
   for(const L of[A,B])along(L,12,(f,x)=>{lt(f,x,Y0+2.5,-1,7);lt(f,x,Y0+2.5+2*FH,-1,6);});done('Rivershores Place');}

  /* The Queen Victoria Building and the darker block at its Swan Street end: offices with white floor lines over dark glass */
  {const P=pts([1803,268,1821,282,1799,309,1793,317.4,1789,314.8,1784.6,311,1774.4,307]),H=17,f1=[...P];b.prism(P,0,H,'#4b555d','conc');flat(P,H,'#dfe2e1',.5,'#e6e8e7');
   for(const f of walls(P))for(let k=0;k<5;k++){const y=.4+k*3.35;f.bx(0,f.L,y+.5,y+2.85,-.02,.06,'#37454f','glass').bx(-.05,f.L+.05,y+2.95,y+3.3,-.02,.5,'#e3e5e4');const n=Math.round(f.L/(small?3:1.5));for(let i=0;i<=n;i++)f.bx(f.L*i/n-.04,f.L*i/n+.04,y+.4,y+2.95,.03,.14,'#a7b0b4');}
   // terracotta terrace on the river end, plant deck behind a screen
   b.prism([[1776,307.4],[1785.6,300.6],[1797.4,309],[1793,316.4],[1789,314],[1785,310.2]],H+.04,H+.14,TC);const s=F([1789,296],[1806,275]);s.bx(0,s.L,H,H+1.7,-7,0,'#c8cdce','corr').bx(1,s.L-1,H+1.7,H+1.75,-6,-1,'#454c50');
   const Q=pts([1821,281,1829,271,1811,257,1803,268]);b.prism(Q,0,14.6,'#3c4650','conc');flat(Q,14.6,'#56636f',.5,'#dfe2e1');for(const f of walls(Q))for(let k=0;k<4;k++)row(f,.9+k*3.4,2.6,1.9,1.8,{n:2,s:'#56636f'});
   // the low curved shop in front, flat terracotta roof
   const C=pts([1758,327,1771,311,1775,311,1780,314,1765,331]);b.prism(C,0,5.2,'#d9dcdb','conc').prism(C,5.2,5.6,WH,'plain',.15).prism(C,5.6,5.66,TC,'plain',-.1);for(const f of walls(C))row(f,.3,2.2,1.9,2.9,{n:2,sill:0,x0:.3,x1:f.L-.3});done('Queen Victoria Building');}

  /* The Brighton, 6 Doepel Street: five floors over a limestone terrace, pale awnings along the arcade, a white mansard with dormers, and a low wing on the street behind */
  {const A=[1823,377],Z=[1860,404],C=[1871.4,388.6],D=[1843,367],E=[1834,362.5],Y=1.4,FH=3.05,T=Y+4*FH,P=norm([A,Z,C,D,E]),W=pts([1848,348,1881.4,374.6,1875.7,382.6,1847,361.8,1843,366.6,1834,362.4,1844,349]);
   b.prism(P,0,Y,LS,'lime').prism(offset(P,-.6),Y,T,'#d9cdae','conc');b.prism(W,0,9.4,CR,'conc');
   const f=F(A,Z),L=f.L;
   // river front: tan frames with paired openings; ends stand forward with arched loggias
   for(const[x0,x1,c]of[[0,7.4,SAND],[L-7.4,L,SAND]]){f.bx(x0,x1,Y,T,-.8,-.5,c,'conc');for(let k=0;k<4;k++){const y=Y+k*FH;for(const x of[x0,(x0+x1)/2-.3,x1-.6])f.bx(x,x+.6,y,y+FH,-.6,0,'#b9a475','conc');f.bx(x0,x1,y-.25,y+.12,-.6,.05,'#b9a475','conc');doors(f,x0+2.1,y+.14,2.5,2.2,{z:-.5});doors(f,x1-2.1,y+.14,2.5,2.2,{z:-.5});rail(f,x0+.6,x1-.6,y+.12,-.08,{k:'bars',c:DK});}f.bx(x0,x1,T-.2,T+.15,-.7,.1,'#b9a475','conc');}
   const m0=7.4,m1=L-7.4,n=8,w=(m1-m0)/n;for(let i=0;i<n;i++){const x=m0+(i+.5)*w;for(let k=1;k<4;k++){const y=Y+k*FH;if(k===1){balc(f,x-w/2+.25,x+w/2-.25,y+.1,.05,{k:'bars',c:DK,w:CR});f.open(x,y+.1,w*.66,1.5,'seg',{s:CR,sw:.16,bars:[2,0],z:-.55});}else for(const e of[-w*.22,w*.22])win(f,x+e,y+.7,1,1.65,{z:-.58,s:CR});}
     f.bx(x-w/2-.16,x-w/2+.16,Y,T,-.6,-.3,'#c9bb94','conc');doors(f,x,Y+.05,w*.72,2.3,{z:-.58});
     // curved canvas awnings over the terrace
     const pr=[[0,2.95],[.55,2.9],[1.1,2.72],[1.55,2.4]];b=b.sub(0,0,0);for(let k=0;k<3;k++)up(f,[[x-w/2+.2,Y+pr[k][1],pr[k][0]-.5],[x+w/2-.2,Y+pr[k][1],pr[k][0]-.5],[x+w/2-.2,Y+pr[k+1][1],pr[k+1][0]-.5],[x-w/2+.2,Y+pr[k+1][1],pr[k+1][0]-.5]],'#eef0ee');}
   for(const y of[Y+FH,T-.1])f.bx(m0,m1,y-.16,y+.1,-.6,-.35,CR);
   // mansard, terrace rail and dormers
   {const S=[[0,T+.1],[.14,T+.15],[.34,T+2.6],[.62,T+3],[1,T+.1]];sheet(off([A,Z],-.9)[0],off([A,Z],-.9)[1],E,C,S.slice(1),'#e4e7e7',{u:CR});for(let i=0;i<(low?0:7);i++){const x=3+i*(L-6)/6;f.bx(x-.9,x+.9,T+1.1,T+2.55,-6,-3.1,WH).bx(x-.7,x+.7,T+1.3,T+2.4,-3.12,-3.05,GL,'glass').bx(x-1.05,x+1.05,T+2.55,T+2.68,-6.2,-2.9,'#dfe3e3');}f.bx(0,L,T,T+.12,-2.6,0,CR);rail(f,.2,L-.2,T+.1,-.2,{k:'bars',c:'#4a5055'});if(!low)for(const[x,k]of[[6,5],[18,5],[28,7]])for(let i=0;i<k;i++)f.bx(x+i*1.05,x+i*1.05+.95,T+1.05,T+1.12,-2.9,-1.5,'#1c2740','metal');}
   for(const q of[F(Z,C),F(C,D)])for(let k=0;k<4;k++)row(q,Y+k*FH+.7,3.2,1.2,1.5,{s:CR,z:-.55});
   for(const q of walls(W)){for(const y of[.9,4.1,6.9])row(q,y,2.6,1.2,1.6,{s:WH,n:2});q.bx(0,q.L,3.5,3.7,0,.08,WH).bx(0,q.L,9.2,9.5,-.1,.14,WH);}
   roof([[1844.2,348.9],[1848,348.2],[1881.4,374.6],[1875.7,382.6]],9.5,1.5,'#dfe3e3',{hip:.3,ov:.3});roof(norm([[1844,349.4],[1848,361.4],[1843,366.6],[1834,362.4]]),9.5,1.5,'#dfe3e3',{ov:.1});
   // limestone terrace wall with steps down to the path, and a hedge at its foot
   f.bx(0,L/2-1.6,0,Y+.5,1.9,2.2,LS,'lime').bx(L/2+1.6,L,0,Y+.5,1.9,2.2,LS,'lime').bx(0,L,0,Y,-.6,1.9,'#c9bda0','conc');for(let i=0;i<7;i++)f.bx(L/2-1.5,L/2+1.5,0,Y-i*.2,1.9+i*.28,2.2+i*.28,'#b98a6a','brick');hedge(f,.4,L/2-2,2.7);hedge(f,L/2+2,L-.4,2.7);for(let x=5;x<L;x+=7){lt(f,x,Y+2.4,.3,6);}done('The Brighton');}

  /* York Apartments, 8 and 10 Doepel Street: a pair of cream blocks with great arched windows to the river and orange tiled roofs */
  {const OR='#c96b45',C2='#e9e0cc',Y=1.5,FH=3,one=(fr,bk,mid,o={})=>{ // fr: front left and right; bk: back left and right; mid: share of the depth taken by the tall half
     const[a,z]=fr,[bl,br]=bk,ml=mix(a,bl,mid),mr=mix(z,br,mid),T=Y+4*FH,P=norm([a,z,mr,ml]),R=norm([ml,mr,br,bl]);b.prism(P,0,T,C2,'conc').prism(R,0,T-2.6,CR,'conc');const f=F(a,z),L=f.L,s=L*.24;
     // ends: loggias with a wide arch on the first floor; middle: two arched windows two floors high under pairs of small ones
     for(const[x0,x1]of[[0,s],[L-s,L]]){const x=(x0+x1)/2,w=s-1;f.bx(x0,x1,0,T-.9,0,.55,C2,'conc').bx(x0-.1,x1+.1,T-.9,T-.65,0,.7,WH);doors(f,x,Y+.05,w*.9,2.3,{z:.56});f.open(x,Y+FH+.1,w*.86,1.75,'seg',{s:WH,sw:.14,z:.55,g:'#3b3a38'});balc(f,x0+.2,x1-.2,Y+FH,1.25,{k:'bars',c:DK,door:0,w:C2});win(f,x,Y+2*FH+.55,w*.86,1.7,{z:.56,n:4});rail(f,x0+.1,x1-.1,T-.66,.5,{k:'bars',c:NAVY});doors(f,x,T-FH+.9,w*.6,1.9);}
     for(const e of[-1,1]){const x=L/2+e*(L/2-s)*.5;f.open(x,Y+.35,2.9,3.9,'seg',{s:WH,sw:.16,bars:[3,5],f:NAVY,bw:.08});for(const k of[2,3])for(const d of[-.75,.75])win(f,x+d,Y+k*FH+.55,.95,1.35,{c:NAVY});}
     f.bx(0,L,Y+2*FH-.05,Y+2*FH+.12,0,.12,WH).bx(L/2-.06,L/2+.06,Y,T,0,.14,'#dcd3bd');
     for(const q of walls(P).concat(walls(R))){const c=at(q,q.L/2,0,.1),cf=at(f,L/2,0,0);if(Math.hypot(c.x-cf.x,c.z-cf.z)<1)continue;for(let k=0;k<4;k++)row(q,Y+k*FH+.6,3.2,1.1,1.4,{s:WH,x0:1.2,x1:q.L-1.2});}
     roof(P,T,2.7,OR,{m:'tile',ov:.35,f:NAVY,rc:'#a9532f',turn:o.turn});roof(R,T-2.6,2.5,OR,{m:'tile',ov:.35,f:WH,rc:'#a9532f'});
     {const c=mix(mix(a,z,.5),mix(bl,br,.5),mid*.8);b.bx(c[0]-1.4,c[0]+1.4,T+1,T+3.4,c[1]-1.2,c[1]+1.2,C2).bx(c[0]-1.6,c[0]+1.6,T+3.4,T+3.6,c[1]-1.4,c[1]+1.4,OR);}
     // cream garden walls, steps and hedges in front
     f.bx(0,L/2-1.2,0,Y+.55,2,2.2,C2).bx(L/2+1.2,L,0,Y+.55,2,2.2,C2).bx(0,L,0,Y,.5,2,'#cbbf9f','conc');for(let i=0;i<7;i++)f.bx(L/2-1.1,L/2+1.1,0,Y-i*.21,2+i*.28,2.3+i*.28,'#a8624a','brick');hedge(f,.3,L/2-1.6,2.7,.9);hedge(f,L/2+1.6,L-.3,2.7,.9);lt(f,s/2,Y+2.4,1.4,6);lt(f,L-s/2,Y+2.4,1.4,6);};
   one([[1867.4,408],[1884,420.4]],[[1889,379.4],[1905.6,392]],.58);one([[1896.6,429.8],[1916,437.6]],[[1913,397.6],[1932,405.2]],.55);done('York Apartments');}

  /* Belgravia Terraces, 12 Doepel Street: three floors of arched verandahs with awnings, brick and render, steep grey roofs and a turret at each corner */
  {const A=[1920,441],Z=[1955.4,456],Y=.5,FH=3.1,T=Y+3*FH,RF='#8f989d',P=norm([A,Z,[1961.2,441.8],[1955,439],[1937,431.2],[1926,426.4]]),W=norm([[1955,439.2],[1965.6,449.6],[1976.6,423.2],[1962.6,414.8]]),G=norm([[1941.4,408.6],[1950,412.4],[1948.6,419],[1959,423.6],[1957,427],[1938,417.4]]);
   b.prism(P,0,T,WH,'conc');const w2=norm([[1957,450],[1965.8,450],[1976.4,423.4],[1962.4,415]]);b.prism(w2,0,T,WH,'conc');b.prism(G,0,3.6,BK,'brick');flat(G,3.6,'#b9bfc1',.5,BK);
   const f=F(A,Z),L=f.L,n=8,w=(L-8)/n,x0=4;
   for(let i=0;i<n;i++){const x=x0+(i+.5)*w,gb=i===3||i===4||i===1;
     // ground floor: arches on piers; first floor: balcony under a striped awning; top: paired sashes in a steep roof
     f.bx(x-w/2-.28,x-w/2+.28,0,Y+FH,0,1.9,WH,'conc').bx(x-w/2,x+w/2,Y+FH-.5,Y+FH,1.45,1.9,WH,'conc').bx(x-w/2,x+w/2,Y+FH-.15,Y+FH,0,1.9,WH);f.ext([[x-w/2+.2,Y+FH-1.1],[x-w/2+.9,Y+FH-.5],[x-w/2+.2,Y+FH-.5]],1.5,.35,WH).ext([[x+w/2-.2,Y+FH-1.1],[x+w/2-.2,Y+FH-.5],[x+w/2-.9,Y+FH-.5]],1.5,.35,WH);
     f.bx(x-w/2+.2,x+w/2-.2,Y,Y+FH-.2,.01,.03,i%2?BK:WH,i%2?'brick':'plain');doors(f,x,Y+.05,w*.62,2.35,{z:.03});doors(f,x,Y+FH+.05,w*.62,2.3);rail(f,x-w/2+.1,x+w/2-.1,Y+FH,1.8,{k:'bars',c:DK});
     up(f,[[x-w/2+.1,Y+2*FH-.15,.05],[x+w/2-.1,Y+2*FH-.15,.05],[x+w/2-.1,Y+2*FH-.75,1.75],[x-w/2+.1,Y+2*FH-.75,1.75]],RF,'corr').bx(x-w/2+.1,x+w/2-.1,Y+2*FH-.98,Y+2*FH-.74,1.72,1.77,'#aeb6b9');posts(f,[x-w/2+.08],Y+FH,Y+2*FH-.75,1.75,WH,.05);
     for(const d of[-.7,.7])win(f,x+d,Y+2*FH+.55,.95,1.6,{m:2,c:'#4b2f28'});
     if(gb){f.ext([[x-w/2,T-.1],[x+w/2,T-.1],[x,T+1.9]],-1.2,1.35,i===1?BK:WH,i===1?'brick':'plain');for(const s of[-1,1])up(f,[[x+s*(w/2+.3),T-.35,.35],[x,T+2.1,.35],[x,T+2.1,-4],[x+s*(w/2+.3),T-.35,-4]],RF,'corr');f.ball(x,T+.75,.16,.24,DK,1,8);}}
   for(const q of[F(Z,[1961.2,441.8]),F([1965.6,449.6],[1976.4,423.2]),F([1937,431.2],[1926,426.4]),F([1976.4,423.2],[1962.6,414.8]),F([1926,426.4],A),F([1961.2,441.8],[1955,439]),F([1955,439],[1937,431.2]),F([1957,450],[1965.8,450]),F([1962.4,415],[1957,450])])for(let k=0;k<3;k++){row(q,Y+k*FH+.6,2.6,1,1.6,{m:2,c:'#4b2f28'});q.bx(0,q.L,Y+(k+1)*FH-.12,Y+(k+1)*FH+.06,0,.1,BK);}
   {const e=F([1965.7,449.8],[1976.4,423.4]);for(let i=0;i<4;i++){const x=4+i*6.4;e.bx(x-1.6,x+1.6,0,T,0,.14,BK,'brick');win(e,x,Y+.8,1.8,1.7,{z:.14,n:2});win(e,x,Y+FH+.6,1.8,1.7,{z:.14,n:2});balc(e,x-1.5,x+1.5,Y+FH,1.2,{k:'bars',c:DK,door:0});}}
   roof([A,Z,[1961,441.6],[1926,426.4]].reduce((o,p)=>(o.push(p),o),[]),T,3.1,RF,{hip:.45,ov:.3});roof(w2,T,3.1,RF,{hip:.45,ov:.25});
   const turret=(x,z,r=2.6)=>{b.ngon(x,0,z,r,T+.9,WH,r,8,'conc');for(const k of[0,1,2])for(let i=0;i<8;i++){const a=i*Math.PI/4,q=b.sub(x+Math.sin(a)*r*.924,0,z+Math.cos(a)*r*.924,a);if(k)win(q,0,Y+k*FH+.5,1,1.7,{m:2,c:'#4b2f28'});if(!small)q.bx(-r*.38,r*.38,Y+k*FH+2.6,Y+k*FH+2.95,-.02,.07,BK,'brick');}b.ngon(x,T+.85,z,r+.4,.2,'#dfe2e2').ngon(x,T+1.05,z,r+.35,3.4,RF,.05,8,'corr').cyl(x,T+4.3,z,.05,.9,DK,.02,6);};
   turret(1923.6,437.2);turret(1963.2,448.2);turret(1973.6,425.8);
   // piers and bars between the gardens and the park
   for(let i=0;i<=(small?8:16);i++){const x=.4+i*(L-.8)/(small?8:16);f.bx(x-.24,x+.24,0,1.35,3.5,3.98,WH,'conc').bx(x-.3,x+.3,1.35,1.45,3.44,4.04,'#d8d3c6');}rail(f,.5,L-.5,.1,3.74,{k:'bars',c:DK});for(let i=0;i<n;i++)hedge(f,x0+i*w+.6,x0+(i+1)*w-.9,3,.7,.6);
   for(let i=0;i<n;i+=2)lt(f,x0+(i+.5)*w,Y+2.5,1,6);done('Belgravia Terraces');}

  /* Bruce Street, numbers 35B to 25: houses looking over Sorrell Park, each with its own roof and balconies */
  {const hs=(fr,bk,o)=>{const[a,z]=fr,[bl,br]=bk,y0=o.y||.3,T=y0+o.h,P=norm([a,z,br,bl]),f=F(a,z),L=f.L,fl=Math.round(o.h/3);b.prism(P,-.5,T,o.w||WH,o.m||'conc');
     for(const q of walls(P)){if(Math.abs(q.L-L)<.05&&at(q,q.L/2,0,0).distanceTo(at(f,L/2,0,0))<.1)continue;for(let k=0;k<fl;k++)row(q,y0+k*3+.9,4,1.3,1.3,{x0:1,x1:q.L-1});}
     for(let k=0;k<fl;k++){const y=y0+k*3;doors(f,L/2,y+.05,L*.74,2.3);if(k&&o.d){balc(f,.1,L-.1,y,o.d,{door:0,k:o.k,c:o.rc||'#70787c',w:o.w||WH});posts(f,[.25,L/2,L-.25],y0-.4,o.top?T-.1:y,o.d-.15,o.w||WH,.12);}}
     if(o.hip!==undefined){const fe=o.top?off([a,z],o.d):[a,z];roof(norm([...fe,br,bl]),T,o.r,o.c,{hip:o.hip,ov:.35,m:o.rm,w:o.w,turn:o.turn});}else flat(P,T,ZN,.4,o.w||WH);return f;};
   {const f=hs([[1992,441.6],[2003.8,443.4]],[[1995.4,416.2],[2002.6,416]],{h:3.4,w:CR,c:SL,r:2.4,hip:.5});up(f,[[.2,3.5,0],[f.L-.2,3.5,0],[f.L-.2,2.8,2.6],[.2,2.8,2.6]],SL,'corr');posts(f,[.4,f.L/2-1.5,f.L/2+1.5,f.L-.4],0,2.8,2.5,WH);for(let i=0;i<=4;i++)f.bx(i*f.L/4-.25,i*f.L/4+.25,0,1.6,3.4,3.9,LS,'lime');rail(f,0,f.L,.3,3.65,{k:'bars',c:'#d9dcdc'});}
   {const f=hs([[2006.6,444.8],[2018.6,446.6]],[[2011.6,420],[2021,424.2]],{h:6,w:'#d9cfbd',d:2.4,top:0});solar([[2011,432],[2018.6,433],[2019.4,427],[2011.6,426]],6.5,6,3);f.bx(.2,f.L-.2,5.6,5.75,0,3,'#cfc6b6');}
   hs([[2020.6,446],[2031,447.6]],[[2024.6,419.4],[2032.4,419.6]],{h:6.2,w:'#d6c8ac',c:'#eceeee',r:3,hip:.5,d:2.2,top:1});
   hs([[2033.4,449.6],[2043,450.6]],[[2037,426],[2045.4,427.4]],{h:6.2,w:WH,c:'#e6e9ea',r:3,hip:0,d:1.8,top:1,k:'bars'});
   hs([[2045.4,449.8],[2053,450.8]],[[2048.4,425.6],[2056.8,431]],{h:6.2,w:'#cfd0cb',c:SL,r:2.9,hip:0,d:1.8,top:1});solar([[2047.6,440],[2049.6,440.4],[2051.4,429],[2049,428.6]],8.4,2,5);
   hs([[2057.4,448.6],[2061.8,449.6]],[[2060.2,426.4],[2064.8,427.4]],{y:.9,h:6.1,w:CR,c:TC,r:1.9,hip:0,rm:'tile',d:1.4,top:1});
   hs([[2062.4,449.8],[2067.8,449.6]],[[2065.4,427.4],[2070.6,428.2]],{y:1.6,h:6.4,w:WH,c:'#eceeee',r:2.1,hip:0,d:1.6,top:1});done('Bruce Street houses');}

  /* Apace, the community nursery at the end of Johannah Street: weatherboard cottages and tin sheds among the trees; and the small white block beside Gilbert Fraser Reserve */
  {const cot=(a,h,w,c,r,o={})=>{const P=pts(a);b.prism(P,0,h,w,o.m||'board');for(const f of walls(P))row(f,1,3,1.1,1.4,{m:2});roof(P,h,r,c,{hip:o.hip===undefined?.5:o.hip,ov:.5,f:WH,w});return P;};
   const wh=cot([2270,351,2257,350,2257,359,2269,360],3.1,'#dcdcd2','#b9b7b0',2.3);{const f=F([2257,359],[2269,360]);up(f,[[0,2.95,0],[f.L,2.95,0],[f.L,2.4,1.8],[0,2.4,1.8]],'#b9b7b0','corr');posts(f,[.2,4,8,f.L-.2],0,2.4,1.7,WH);b.bx(2262.6,2263.5,3,6,353.4,354.2,BK,'brick');}
   cot([2219,356,2235,362,2238,352,2223,347],3.1,'#c9c8bd','#9aa7a8',2.5);cot([2204,342,2205,327,2196,327,2195,342],3.3,'#d8d2c2','#a9aeae',2.2,{hip:0});
   const S=cot([2238,387,2240,374,2225,372,2223,385],3.2,'#e3dcc8','#e8e4d4',1.3,{m:'corr',hip:0});solar([[2227,378],[2235,379.2],[2235.6,375.2],[2227.6,374]],4.1,6,2);cot([2245,372,2244,380,2252,381,2253,373],2.8,'#c3c6c2','#dfe1de',.9,{m:'corr',hip:0});
   // shade tunnels
   for(const[x,z,l]of[[2210,374,14],[2210,385,16]])for(let i=0;i<(small?6:10);i++){const a0=Math.PI*i/(small?6:10),a1=Math.PI*(i+1)/(small?6:10);up(b,[[x-l/2,Math.sin(a0)*2.4,z+Math.cos(a0)*3],[x+l/2,Math.sin(a0)*2.4,z+Math.cos(a0)*3],[x+l/2,Math.sin(a1)*2.4,z+Math.cos(a1)*3],[x-l/2,Math.sin(a1)*2.4,z+Math.cos(a1)*3]],'#dfe3e0');}
   const H=pts([2418.6,349,2410,351.6,2409.4,347.2,2416.8,344.4]);b.prism(H,0,2.9,'#dfe6ea','conc').prism(H,2.9,3.05,'#c9d6de','corr',.3);for(const f of walls(H))row(f,1.9,2.2,.9,.5);done('Apace');}

  /* the lawn along the river in front of the apartments, with the pale path that joins Sorrell Park to the beach */
  {const LW=[[1808.6,388.8],[1822.6,399],[1821,403.6],[1893,449],[1893.6,446.6],[1862.4,409.2],[1856,405.6],[1821,380]],PA=[[1821,380.2],[1858.2,407.6],[1865.4,411.6],[1883,425],[1895.8,433.2],[1917,441.8]];b.prism(norm(LW),.02,.07,'#6f8c46','dark');for(let i=0;i<PA.length-1;i++){const p=PA[i],q=PA[i+1],n=nrm(p,q);b.prism(norm([[p[0]+n[0]*4,p[1]+n[1]*4],[q[0]+n[0]*4,q[1]+n[1]*4],[q[0]+n[0]*6.6,q[1]+n[1]*6.6],[p[0]+n[0]*6.6,p[1]+n[1]*6.6]]),.03,.1,'#cfc8ba','conc');}done('lawn');}

  /* ================= South bank: Beach Street ================= */
  /* 117 Beach Street: two transportable halls under one big white roof, with a covered deck to the street. In use, no name shown */
  {const C=[1665.4,608.6],u=[.894,.447],v=[.447,-.894],q=(a,d)=>[C[0]+u[0]*a+v[0]*d,C[1]+u[1]*a+v[1]*d],Y=4;
   b.prism(norm([q(10.5,-6),q(-10.5,-6),q(-10.5,.6),q(10.5,.6)]),0,Y+3.1,'#e6e6df','board');for(const[a,c]of[[10.5,7.4],[-7.4,-10.5]])b.prism(norm([q(a,.6),q(c,.6),q(c,6),q(a,6)]),0,Y+3,'#e6e6df','board');b.prism(norm([q(7.4,.6),q(-7.4,.6),q(-7.4,6),q(7.4,6)]),0,Y+.35,'#a9a49a','conc');
   const g=F(q(7.4,.6),q(-7.4,.6));for(const x of[2,5,8.2,11.6])doors(g,x,Y+.4,1.7,2.1,{c:WH});const f=F(q(10.5,6),q(-10.5,6)),L=f.L;posts(f,[3.2,7,11,14.4,L-3.2],Y,Y+3.1,-.1,'#8c9498',.06);for(const[a,c]of[[3.3,6.9],[14.5,L-3.3]])f.bx(a,c,Y+1.2,Y+2.9,-.16,-.1,'#2b2f33').bx(a,c,Y+.9,Y+1,-.16,-.06,'#9ba2a5');
   sheet(off([q(8.6,6),q(-8.6,6)],.5)[0],off([q(8.6,6),q(-8.6,6)],.5)[1],q(8.6,-6.2),q(-8.6,-6.2),[[0,Y+3.35],[.45,Y+4],[1,Y+3.4]],'#e9ecec');for(const s of[-1,1])b.prism(norm([q(s*8.5,6.1),q(s*10.7,6.1),q(s*10.7,-6.2),q(s*8.5,-6.2)]),Y+3.05,Y+3.2,'#dfe2e1','corr');
   f.bx(L-2.4,L-1.5,Y+.6,Y+1.3,.02,.3,'#dfe1de');lt(f,L/2,Y+2.8,-2,7);b.prism(norm([q(7,-9.6),q(-4,-9.6),q(-4,-7.2),q(7,-7.2)]),0,Y+3,'#e9e9e3','board');b.prism(norm([q(7.2,-9.8),q(-4.2,-9.8),q(-4.2,-7),q(7.2,-7)]),Y+3,Y+3.12,'#dfe2e1','corr');
   K.replant=K.replant||[];K.replant.push((k,x,z)=>{const a=(x-C[0])*u[0]+(z-C[1])*u[1],d=(x-C[0])*v[0]+(z-C[1])*v[1];return Math.abs(a)<12&&d>-11&&d<7.6?null:k;});done('117 Beach Street');}
  /* Beach Street toilets and the cafe next door */
  {const Y=3.9,P=pts([1699,613,1706,617,1702,625,1695,621]),f=F([1706,617],[1699,613]),L=f.L;b.prism(P,0,Y+2.6,'#dfd3a8','brick');roof(P,Y+2.7,1.3,'#dcd8c6',{ov:.9,f:'#4a5257'});for(const[x,c]of[[1.5,'#2f4468'],[3.6,'#2f4468'],[6.2,'#3a4046']])f.bx(x-.5,x+.5,Y,Y+2.1,0,.05,c);posts(f,[.1,2.6,5.2,L-.1],Y,Y+2.6,.8,'#3a4247',.08);f.bx(0,3,Y-.3,Y+.5,1.3,1.6,'#d9d0b4','lime');lt(f,L/2,Y+2.3,.6,5);done('Beach Street toilets');
   const C=pts([1706,625,1709,618,1712,619,1714,615,1728,622,1723,633,1719,632,1718,634,1708,629,1709,627]),g=F([1728,622],[1714,615]),G=g.L,y=4.2;b.prism(C,0,y+3,'#d7cdbb','lime');flat(C,y+3,'#e4e6e4',.5,WH);
   // ribbed white parapet, the name on a timber board and two banks of white-framed windows
   g.bx(-.1,G+.1,y+2.35,y+4,-.2,.22,'#e6e9e6');for(let x=0;x<=G;x+=small?1:.45)g.bx(x-.03,x+.03,y+2.35,y+4,.2,.28,'#cfd4d1');const S=F([1723.2,632.6],[1728,622]);S.bx(0,S.L,y+2.35,y+4,-.2,.16,'#e6e9e6');
   for(const[a,c,n]of[[.5,8.3,7],[10.3,15.2,5]]){g.bx(a,c,y+.95,y+2.3,-.02,.05,GL,'glass');for(let i=0;i<=n;i++)g.bx(a+(c-a)*i/n-.07,a+(c-a)*i/n+.07,y+.9,y+2.35,.03,.12,WH);g.bx(a,c,y+.85,y+.95,0,.16,WH);}g.bx(8.7,9.9,y,y+2.3,0,.06,DK).bx(8.85,9.75,y+.2,y+2.15,.06,.08,GL,'glass');
   g.bx(.3,4.5,y+2.75,y+3.65,.24,.34,'#6a5140','board');tx(g,'BEACH ST co.',2.4,y+3.2,.37,3.8,.6,'#f2efe6',{lit:.6});lt(g,4,y+2.5,1,5);lt(g,12,y+2.5,1,5);solar([[1716,621],[1724,625],[1722,629],[1714,625]],y+3.15,5,3);
   b.bx(1712,1714.4,y+3,y+3.9,621.5,623.5,'#c2c8ca','corr');done('Beach Street cafe');}
  /* Jetty Bar & Eats on East Street Jetty: a long galvanised shed, taller on the river side, with a dark iron verandah looking over the water */
  {const A=[1780,610],Z=[1742.2,582.2],C=[1738,588],D=[1775.5,616.4],f=F(A,Z),L=f.L,GV='#b3bdc1',H=4.9;b.prism(norm([A,Z,C,D]),0,3.9,GV,'corr');
   for(const[p,q]of[[A,D],[Z,C]])up(b,[[p[0],3.8,p[1]],[q[0],3.8,q[1]],[q[0],3.95,q[1]],[p[0],H,p[1]]],GV,'corr');f.bx(0,L,3.8,H,-.06,0,GV,'corr');sheet(off([A,Z],.25)[0],off([A,Z],.25)[1],off([Z,A].reverse(),-7.6)[0],off([A,Z],-7.6)[1],[[0,H+.28],[1,4.15]],'#a9bccb');
   const k=F(C,D);for(let x=6;x<L;x+=9.3)k.bx(x-.06,x+.06,0,3.8,0,.08,'#858f94');
   const x0=12,x1=36,d=4.2;f.bx(x0,x1,0,.12,0,d,'#8d7a62','board');up(f,[[x0,3.5,0],[x1,3.5,0],[x1,2.75,d],[x0,2.75,d]],'#5b5456','corr').bx(x0,x1,2.6,2.78,d-.08,d,'#3b3a3c');const n=6;for(let i=0;i<=n;i++)posts(f,[x0+.08+(x1-x0-.16)*i/n],0,2.65,d-.1,'#3b3a3c');for(let i=0;i<n;i++)if(i!==2)rail(f,x0+(x1-x0)*i/n+.1,x0+(x1-x0)*(i+1)/n-.1,.12,d-.1,{c:'#3b3a3c'});for(let i=0;i<5;i++)doors(f,x0+2.4+i*4.8,.14,3.6,2.3);
   if(!low)for(let i=0;i<7;i++){const q=f.sub(x0+2+i*3.3,.12,2.2);q.bx(-.8,.8,.68,.74,-.35,.35,'#a77a4c','board').bx(-.06,.06,0,.68,-.06,.06,DK);for(const s of[-.62,.62])q.bx(-.8,.8,.4,.45,s-.13,s+.13,'#a77a4c','board').bx(-.65,-.58,0,.4,s-.1,s+.1,DK).bx(.58,.65,0,.4,s-.1,s+.1,DK);}
   tx(f,'JETTY BAR & EATS',5.8,3.3,.06,7,.8,'#33414b');for(const x of[16,22,28,33])lt(f,x,2.5,2.2,6);doors(f,8,.05,2.2,2.3);
   const S=pts([1785.6,610.4,1790.6,614,1788.8,616.6,1784,613.2]);for(const p of S)b.cyl(p[0],0,p[1],.06,2.4,'#5c6a63',.06,6);b.prism(S,2.35,2.5,'#7fa08c','corr');b.prism(offset(S,-.9),2.5,2.9,'#7fa08c','corr');done('Jetty Bar');}

  /* ================= South bank: East Street to Stirling Bridge ================= */
  /* Sunnys Apartments, 1 Riverside Road: three pairs of curved balconies stacked over the garages, dark blue columns, cream walls and white roofs that rise to the river */
  const DB='#3a4756',CM='#dfcfa6';
  {const Y=.25,G=2.9,FH=3,T=Y+G+4*FH,ends=[[[1838.4,707.6],[1831.6,700.2],[1817.2,722],[1819.6,727]],[[1843.6,713.6],[1838.9,708.2],[1818.6,727.2],[1826.2,729]],[[1849.6,721.2],[1844.2,715.2],[1828,729.2],[1830.4,738.6]],[[1856.2,728.6],[1850.2,722.2],[1830.6,742.2],[1838,743.6]],[[1858.4,735.6],[1855.2,731.2],[1838,746],[1840.2,752.6]],[[1865.6,743.8],[1859.8,737.2],[1840.4,754.2],[1849,757.6]]].map(([l,r,br,bl])=>[mix(l,bl,3/Math.hypot(bl[0]-l[0],bl[1]-l[1])),mix(r,br,3/Math.hypot(br[0]-r[0],br[1]-r[1])),br,bl]); // 3 m back from the plot: the model's forecourt drive runs along it
   ends.forEach(([l,r,br,bl],i)=>{const f=F(l,r),L=f.L,bay=i%3!==1||i===1&&0,d=2.6,t=T-(i===0?0:i===5?.4:0),P=norm([...off([l,r],-d),br,bl]);b.prism(P,0,t,i%2?CM:'#d9c89e','conc');f.bx(0,L,0,Y+G,-d-.1,-.2,CM,'conc');
     f.bx(.7,L-.7,Y+.15,Y+2.4,-.2,-.14,i%2?'#f0efe9':'#d7cdb0','corr').bx(0,L,Y+G-.3,Y+G+.95,-.25,-.02,CM,'conc');
     for(let k=0;k<4;k++){const y=Y+G+k*FH,cv=[];for(let j=0;j<=6;j++){const u=j/6;cv.push([u*L,-.9+Math.sin(u*Math.PI)*.95]);}
       if(k){const sh=(a,y0,y1,c,m)=>{const o=[...cv.map(p=>[p[0],p[1]-a]),[L,-d],[0,-d]].map(p=>{const q=at(f,p[0],0,p[1]);return[q.x,q.z];});b.prism(o,y0,y1,c,m);};sh(0,y-.55,y,CM,'conc');}
       for(let j=0;j<6&&k;j++){const p=cv[j],q=cv[j+1];up(f,[[p[0],y+.08,p[1]],[q[0],y+.08,q[1]],[q[0],y+.95,q[1]],[p[0],y+.95,p[1]]],'#6f8087','metal').beam([p[0],y+1,p[1]],[q[0],y+1,q[1]],.07,'#454d52');}
       f.bx(.3,L-.3,y+.05,y+2.45,-d-.02,-d+.06,GL,'glass');if(!small)for(let x=.3;x<L;x+=1.4)f.bx(x-.04,x+.04,y,y+2.5,-d,-d+.1,'#4a5359');}
     f.cyl(L/2,Y+G,-.25,.16,T-Y-G+.6,DB,.16,8);
     const pr=i%3===1?[[0,t+1.05],[.3,t+.75],[.65,t+.3],[1,t+.15]]:[[0,t+1.5],[.25,t+1.15],[.6,t+.45],[1,t+.15]],fe=off([l,r],.5);sheet(fe[0],fe[1],bl,br,pr,'#e9ebea',{u:'#cfc6ad',e:DB});f.bx(0,L,t-.4,t+.5,-d-.05,-d+.05,DB);});
   // blue walls and a curved cream fin between the pairs
   for(const[p,h]of[[[1844.2,714.6],0],[[1856,730],0]]){const f=F([p[0]+.9,p[1]+1],[p[0]-.9,p[1]-1]);f.bx(0,f.L,0,T+.4,-3,-1.2,DB);f.bx(f.L/2-.14,f.L/2+.14,0,T-2,-1.3,-.3,CM).ext([[f.L/2-.14,0],[f.L/2+.14,0],[f.L/2+.14,5],[f.L/2-.14,T-1]],-.35,.5,CM);}
   // East Street end: cream with one tall blue panel, balconies at the town corner
   {const e=F(ends[0][1],[1817.2,722]);e.bx(e.L*.3,e.L*.48,0,T-.6,0,.16,DB);for(let k=0;k<4;k++){win(e,e.L*.64,Y+G+k*FH+.7,1.3,1.4,{z:0,s:CM});balc(e,e.L-4.6,e.L-.3,Y+G+k*FH,1,{w:CM});win(e,e.L*.18,Y+G+k*FH+.7,1.2,1.4,{s:CM});}}
   {const e=F([1849,757.4],ends[5][0]);for(let k=0;k<4;k++)row(e,Y+G+k*FH+.8,4,1.2,1.3,{s:CM});}
   for(const[l,r]of[[[1849,757.6],[1840.4,754]],[[1838,743.6],[1830.6,742.2]],[[1826.2,729],[1818.6,727.2]]]){const f=F(r,l);for(let k=1;k<4;k++)row(f,Y+G+k*FH+.6,3,1.4,1.6,{s:CM});}
   for(const[,,br,bl]of ends){const f=F(br,bl);for(let k=0;k<4;k++)row(f,Y+G+k*FH+.7,2.8,1.3,1.4,{s:CM});}for(const[l,r]of ends)lt(F(l,r),3,Y+G+2.4,-.6,6);done('Sunnys Apartments');}
  /* Sunny Side Apartments on the Canning Highway corner: two white blocks fanned apart, four floors, curved roofs */
  {const Y=2.6,FH=3;for(const[l,r,bl,br]of[[[1807.6,727.8],[1801.4,730.8],[1817.6,748.8],[1811.4,751.6]],[[1799.8,731.4],[1793.4,735.2],[1809.6,753],[1802.2,755.8]]]){const d=1.9,P=norm([...off([l,r],-d),br,bl]),T=Y+4*FH,f=F(l,r),L=f.L;b.prism(P,0,T,'#eceae4','conc');f.bx(0,L,0,Y+1,-d,-.1,WH,'conc');for(let k=0;k<4;k++){const y=Y+k*FH;f.bx(0,L,y-.3,y,-d,0,CM,'conc');rail(f,.05,L-.05,y,-.06,{g:'#6f8087',c:'#454d52'});f.bx(.3,L-.3,y+.05,y+2.45,-d-.02,-d+.06,GL,'glass');}
     f.bx(-.12,.12,0,T+.6,-d,.1,WH).bx(L-.12,L+.12,0,T+.3,-d,.1,WH);const fe=off([l,r],.5);sheet(fe[0],fe[1],bl,br,[[0,T+1.2],[.3,T+.8],[.65,T+.3],[1,T+.15]],'#e9ebea',{u:'#cfc6ad',e:DB});for(const e of[F(bl,l),F(r,br),F(br,bl)])for(let k=0;k<4;k++)row(e,Y+k*FH+.8,5,1.2,1.3);}done('Sunny Side Apartments');}
  /* 2 Riverside Road: white floors cut into a tall wedge, glass balustrades and a brown timber roof that climbs away from the river */
  {const A=[1879.8,763.8],Z=[1873,747.4],C=[1855.2,762.2],D=[1858,766],E=[1863.2,777.6],Y=1,G=3,FH=3.05,T=Y+G+4*FH,f=F(A,Z),L=f.L,d=2.3,TM='#6b3f2c';b.prism(norm([...off([A,Z],-d),C,D,E]),0,T,'#ecebe6','conc').prism(norm([...off([A,Z],-.9),C,D,E]),0,Y+G-.3,'#cdbfa8','lime');
   f.bx(1,4,Y,Y+2.2,-.9,-.84,'#8f9a9c','corr').bx(6.4,13,Y,Y+2.4,-.9,-.84,'#8f9a9c','corr');posts(f,[.3,L-.5],0,Y+G,-.4,WH,.16);
   for(let k=0;k<4;k++){const y=Y+G+k*FH,x0=k*.55;f.bx(x0,L+.1,y-.75,y+.05,-d,k?-.25:.25,WH).bx(x0+.1,L,y+.1,y+.95,(k?-.25:.25)-.06,(k?-.25:.25)-.02,GR,'metal').bx(x0+.1,L,y+.95,y+1.02,(k?-.25:.25)-.07,(k?-.25:.25)-.01,'#8a9396').bx(x0+.3,L-.4,y+.05,y+2.3,-d-.02,-d+.06,GL,'glass').bx(L*.42,L*.42+.1,y,y+2.4,-.9,-.8,'#8a9396');if(!small)for(let x=x0+.3;x<L-.4;x+=1.9)f.bx(x-.04,x+.04,y,y+2.3,-d,-d+.1,DK);}
   f.bx(L-.1,L+.25,0,T+1.2,-d,-.2,'#ecebe6','conc');{const fa=off([A,Z],.9),hi=T+2.9,lo=T+.3;const v=(p,y)=>[p[0],y,p[1]],R=[v(fa[0],lo),v(fa[1],hi),v(mix(C,Z,-.03),hi-.5),v(mix(E,A,-.03),lo)];up(b,R,'#dfe2e2','corr').face(R.map(p=>[p[0],p[1]-.3,p[2]]),TM,'board');for(let i=0;i<4;i++){const p=R[i],q=R[(i+1)%4];up(b,[p,q,[q[0],q[1]-.3,q[2]],[p[0],p[1]-.3,p[2]]],TM);}
     // wall heads under the slope
     up(b,[v(off([A,Z],-d)[0],T-.05),v(off([A,Z],-d)[1],T-.05),v(off([A,Z],-d)[1],hi-.4),v(off([A,Z],-d)[0],lo-.25)],'#3a4046').face([v(Z,T-.05),v(C,T-.05),v(C,hi-.85),v(Z,hi-.35)],'#ecebe6');}
   const s=F(Z,C);for(let k=0;k<5;k++)for(const x of[5,9.6,15])win(s,x,Y+1+k*FH,.8,1.2);for(const q of[F(C,D),F(D,E),F(E,A)])for(let k=0;k<5;k++)row(q,Y+1+k*FH,5.5,.9,1.3);for(const x of[4,9,14])lt(f,x,Y+G+2.3,-1,6);done('2 Riverside Road');}

  /* 3 Riverside Road: a brick and limestone villa with a red iron roof and a wide verandah, up behind terraced walls, and the stone studio on the street */
  {const RD='#a8403a',Y=4.3,P=norm([[1890.6,784],[1878,771.2],[1868.4,783.2],[1879,794.6]]),f=F([1890.6,784],[1878,771.2]),L=f.L;b.prism(P,0,Y+3.4,LS,'lime');
   const d=1.9,V=off([[1890.6,784],[1878,771.2]],d);b.prism(norm([...V,[1878,771.2],[1890.6,784]]),0,Y,'#c6b185','lime');
   up(f,[[-.2,Y+3.3,0],[L+.2,Y+3.3,0],[L+.2,Y+2.65,d],[-.2,Y+2.65,d]],RD,'corr').bx(-.2,L+.2,Y+2.5,Y+2.68,d-.08,d,WH);posts(f,[.1,L*.25,L*.5,L*.75,L-.1],Y,Y+2.6,d-.1,WH);rail(f,.1,L-.1,Y,d-.1);for(const x of[3,9,14.6])win(f,x,Y+.6,1.3,1.8,{m:2,s:BK});f.bx(5.6,6.7,Y,Y+2.3,0,.06,'#4b5a46');for(let i=0;i<5;i++)f.bx(i*L/4-.2,i*L/4+.2,Y,Y+3.3,0,.08,BK,'brick');
   roof(P,Y+3.4,2.9,RD,{hip:.42,ov:.35,f:WH});for(const[x,z]of[[1876.4,780],[1882.4,786]]){b.bx(x-.4,x+.4,Y+4.6,Y+7.4,z-.4,z+.4,BK,'brick').bx(x-.5,x+.5,Y+7.1,Y+7.4,z-.5,z+.5,'#7d3c2e');}
   lt(f,L/2,Y+2.3,1,6);
   const S=norm([[1893.6,769],[1887,761.2],[1881.4,766],[1887.9,773.6]]),g=F([1893.6,769],[1887,761.2]);b.prism(S,0,4.2,LS,'lime');flat(S,4.2,'#a9a69d',.35,'#b9b0a0');for(const e of[0,g.L])g.bx(e-.25,e+.25,0,4.5,-.1,.12,BK,'brick');g.bx(g.L/2-2.6,g.L/2+2.6,.9,3.5,0,.06,'#2d3033','board').bx(g.L/2-2.9,g.L/2+2.9,3.5,3.75,0,.14,BK,'brick');
   // limestone wall and black pickets to the garage next door
   const w=F([1898.6,779],[1893.8,770.6]);w.bx(0,w.L,0,2,-.3,0,'#c9ab6c','lime');w.bx(0,w.L,2,2.06,-.17,-.13,DK);for(let x=0;x<=w.L;x+=small?.5:.18)w.bx(x-.012,x+.012,2,3.1,-.16,-.14,DK);w.bx(0,w.L,3,3.05,-.17,-.13,DK);done('3 Riverside Road');}
  /* Glanville's Buildings: three floors on Canning Highway, white-painted brick with chimneys, red brick and iron verandahs on the river side */
  {const A=[1895.8,796.8],Z=[1888,789.2],C=[1876.6,798.8],D=[1887.4,804.5],Y=4.4,FH=3.4,T=Y+3*FH,f=F(A,Z),L=f.L,d=2.3,GN='#6f9c86';b.prism(norm([...off([A,Z],-d),C,D]),0,T,'#e6e4dc','conc');const g=f.sub(0,0,-d);g.bx(0,L,Y,T-.2,0,.1,BK,'brick').bx(0,L,0,Y,-.1,d,LS,'lime');
   for(let k=0;k<3;k++){const y=Y+k*FH;f.bx(0,L,y-.2,y,-d,0,'#7d6a55','board');rail(f,0,L,y,-.08,{k:'bars',c:'#3c4a44'});posts(f,[.08,L/3,L*2/3,L-.08],y,y+FH-.2,-.08,'#3c4a44',.06);for(const x of[2,L/2,L-2])win(g,x,y+.3,1.1,2.1,{z:.1,m:2,s:CR});}
   up(f,[[-.1,T+.9,-d],[L+.1,T+.9,-d],[L+.1,T-.1,.2],[-.1,T-.1,.2]],GN,'corr').bx(-.1,L+.1,T-.3,T-.08,.1,.2,'#3c4a44');flat(norm([...off([A,Z],-d),C,D]),T,'#e9eae8',.9,'#e6e4dc');
   for(const[x,z]of[[1881.4,797],[1885.6,793.6],[1888.6,800.4]])b.bx(x-.55,x+.55,T,T+2,z-.4,z+.4,BK,'brick').bx(x-.65,x+.65,T+1.8,T+2.05,z-.5,z+.5,'#c4694f');for(const e of[F(Z,C),F(C,D),F(D,A)])for(let k=0;k<3;k++)row(e,Y+k*FH+.8,4.4,1,1.7,{m:2,s:CR});lt(f,L/2,Y+2.6,-1,6);done("Glanville's Buildings");}
  /* 5 Riverside Road: limestone double garage under red iron, and behind it a cream house that climbs the bank in three steps under blue roofs */
  {const P=norm([[1911.4,783],[1905,775.6],[1899.6,780],[1905.8,787.2]]),f=F([1911.4,783],[1905,775.6]),L=f.L;b.prism(P,0,3.6,LS,'lime');roof(P,3.6,1.2,'#b04a40',{hip:.5,ov:.3,f:WH});for(const x of[2.5,7.2])f.bx(x-1.9,x+1.9,.9,3.2,0,.05,'#2c4a3c','board');for(const x of[.1,4.85,L-.1])f.bx(x-.25,x+.25,.5,3.5,0,.1,BK,'brick');
   const BLU='#8fa3b1',C5='#e2d3b0',n=3,l=[1917,792],r=[1911,785.2],bl=[1901,804.8],br=[1896.4,799.2];for(let i=0;i<n;i++){const y=[1.6,4.4,5.6][i],h=[3.1,5.9,7.4][i],P5=norm([mix(l,bl,i/n),mix(r,br,i/n),mix(r,br,(i+1)/n),mix(l,bl,(i+1)/n)]),g=F(mix(l,bl,i/n),mix(r,br,i/n)),T=y+h;b.prism(P5,0,T,C5,'conc');doors(g,g.L/2,T-2.7,g.L*.66,2.2);if(i){f.L;rail(g,.1,g.L-.1,[0,4.9,10.4][i],1.4,{k:'bars',c:'#9c6a48'});}
     if(i===0)flat(P5,T,'#cfc3a4',.1,C5);else roof(P5,T,1.9,BLU,{hip:0,ov:.45,w:C5,f:WH,turn:1});}
   for(const g of[F(r,br),F(bl,l)])for(const[x,y]of[[9,6.4],[14,8.2],[9,9]])win(g,Math.min(g.L-1.5,x),y,1.3,1.3);done('5 Riverside Road');}
  /* 7 to 13 Riverside Road: 1970s townhouses stepping along the curve, white and cream in turn, low iron roofs and green rails */
  {const TH=[[[1926.6,805],[1917,797.4],[1921.6,811.6],[1912.4,804.2],3.3],[[1936.6,813],[1927.2,805.2],[1931.8,819.6],[1922.6,812.2],4.3],[[1943,818.6],[1937.2,813.4],[1938.2,825.4],[1932.4,820.4],5.2],[[1949.6,824],[1943.4,818.8],[1944.8,830.6],[1938.6,825.6],6]];
   TH.forEach(([l,r,bl,br,y],i)=>{const f=F(l,r),L=f.L,w=i%2?'#e6dbbd':WH,P=norm([l,r,br,bl]),T=y+(i===1||i===3?5.6:8);b.prism(P,-.5,T,w,'conc');for(const x of[0,L])f.bx(x-.12,x+.12,0,T+.2,-.2,.9,w,'conc');
     f.bx(.5,L*.48,y+.05,y+2.3,0,.06,'#8a4f30','board');doors(f,L*.74,y+.05,L*.34,2.2);for(let k=1;k<(T-y>7?3:2);k++){const q=y+k*2.75;win(f,L*.28,q+.7,L*.36,1.3,{n:3,c:WH});balc(f,L*.53,L-.15,q,1,{w,k:'bars',c:'#4f8a78'});}
     sheet(off([l,r],.9)[0],off([l,r],.9)[1],bl,br,[[0,T+.35],[.55,T+.9],[1,T+.3]],i%2?'#d2b268':'#e6e7e4',{u:w});for(const g of[F(r,br),F(bl,l),F(br,bl)])row(g,T-2.2,4,1.1,1.1);if(!low&&i%2===0){const q=off([l,r],-2);solar([mix(...q,.2),mix(...q,.8),mix(mix(l,bl,.45),mix(r,br,.45),.8),mix(mix(l,bl,.45),mix(r,br,.45),.2)],T+.78,4,1);}f.cyl(L*.8,T,-3,.03,3,'#8f9698',.03,5).beam([L*.8-.8,T+2.9,-3],[L*.8+.8,T+2.9,-3],.04,'#8f9698');});
   done('Riverside Road townhouses');
   // the stone store cut into the bank in W H Kitson Park
   const S=pts([1986,834,1981,839,1976,833,1981,829]),g=F([1986,834],[1981,829]);b.prism(S,0,9.2,'#c9ab6c','lime').prism(S,9.2,9.45,'#d8d2c6','conc',.15);g.bx(g.L/2-1,g.L/2+1,6,8.4,0,.05,'#3a3f42').bx(g.L/2-1.3,g.L/2+1.3,8.4,8.7,0,.12,'#b99b5e','lime');done('Kitson Park store');}

  /* ================= The Dôme, 26 Riverside Road: two white boarded pavilions on the shore, and the dining hall behind them on timber piles over the river =================
     The one building allowed over the water (Malcolm, 2 Jan 2027). q(u, v) is a place in the hall: u metres from its east corner along the river end, v metres in from the river. The water is at y -2.2. */
  {const A=[2363.2,701],Z=[2388.6,692.6],C=[2387,687.6],D=[2362.8,696.6],f=F(A,Z),L=f.L,H=6.2,W='#e9e7dc',R='#8e979c',m=.47;
   for(const[t0,t1]of[[0,m],[m+.02,1]]){const P=norm([mix(A,Z,t0),mix(A,Z,t1),mix(D,C,t1),mix(D,C,t0)]);b.prism(P,0,H,W,'board');roof(P,H,2,'#dad7ca',{hip:.5,ov:.35,f:WH});}
   f.bx(0,L,3,3.12,0,.06,'#e0cf9a');for(const x of[4.4,8.2,15.2,21.6])win(f,x,3.9,1.5,1.2,{s:W});f.bx(5,8.6,.25,2.7,0,.05,DK).bx(5.15,8.45,.4,2.55,.05,.08,GL,'glass').bx(L-5.4,L-1.2,.25,2.7,0,.05,DK).bx(L-5.25,L-1.35,.4,2.55,.05,.08,GL,'glass');f.bx(9,17,0,.6,.2,.7,'#4b4f52').bx(18,L,0,.16,0,1,'#55595c');
   win(F(D,A),2.3,3.9,1.9,1.3,{n:2,s:W});win(F(Z,C),2.6,3.9,1.6,1.3,{n:2,s:W});
   for(const x of[6.8,L-3.3])lt(f,x,2.6,.8,6);
   /* -- the hall -- */
   const O=[2378.4,663.5],eu=[-.955,.297],ev=[.306,.952],q=(u,v)=>[O[0]+eu[0]*u+ev[0]*v,O[1]+eu[1]*u+ev[1]*v],V=(u,v,y)=>{const p=q(u,v);return[p[0],y,p[1]];},Y=.45,E=3.35,RG=6.3,BL='#3f5f86',B1=25.8,DECK=[q(0,0),q(27.8,0),q(27.8,B1),q(0,B1)];
   // piles in rows under bearers, braced along the outside; the floor and its double white edge beam
   const PU=[.45,5,9.6,14.2,18.8,23.2,27.35],PV=[.45,4.4,8.3,12.2,16.1,20,23.2],T1='#4b4036',T2='#5d5044';for(const v of PV){b.beam(V(0,v,-.33),V(27.8,v,-.33),.28,T2,.34);for(const u of PU){const p=q(u,v);b.cyl(p[0],-4.6,p[1],.24,4.2,T1,.2,small?7:10);if(!small)b.cyl(p[0],-2.5,p[1],.265,.75,'#39413a',.26,10);}}
   for(const v of[PV[0]])for(let i=0;i<PU.length-1;i+=2)b.beam(V(PU[i],v,-1.9),V(PU[i+1],v,-.5),.1,T2,.2);for(const u of[PU[0],PU[6]])for(let i=0;i<PV.length-1;i+=2)b.beam(V(u,PV[i],-1.9),V(u,PV[i+1],-.5),.1,T2,.2);
   b.prism(norm(DECK),-.16,Y,'#8b8172','board');
   const edge=(u0,v0,u1,v1)=>{const g=F(q(u0,v0),q(u1,v1));g.bx(0,g.L,-.2,.08,0,.14,WH).bx(0,g.L,.18,Y+.04,0,.18,WH);return g;};
   const river=edge(0,0,20.2,0),west=edge(27.8,7.5,27.8,B1),east=edge(0,B1,0,0);edge(20.2,0,27.8,0);edge(27.8,0,27.8,7.5);
   const in1=F(q(20.2,0),q(20.2,7.5)),in2=F(q(20.2,7.5),q(27.8,7.5));
   b.prism(norm([q(.25,.25),q(19.95,.25),q(19.95,7.75),q(27.55,7.75),q(27.55,B1),q(.25,B1)]),Y,E,'#3a424a','plain');
   // walls of tall panes in blue frames
   const glaze=(g,x0,x1)=>{g.bx(x0,x1,Y,Y+.28,-.2,.03,BL).bx(x0,x1,Y+.28,Y+2.55,-.2,-.02,GL,'glass').bx(x0,x1,Y+2.45,Y+2.6,-.2,.05,BL).bx(x0,x1,Y+2.6,E+.05,-.2,.04,W,'board');const n=Math.max(1,Math.round((x1-x0)/1.3));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,w=i%2?.05:.11;g.bx(Math.max(x0,x-w),Math.min(x1,x+w),Y,Y+2.6,-.04,.06,BL);}};
   for(const g of[river,west,east,in1,in2])glaze(g,0,g.L);
   // five gables down the east side, each with a white truss
   {const n=5,w=B1/n,rs=1.35;for(let i=0;i<n;i++){const v0=i*w,v1=v0+w,vm=v0+w/2;up(b,[V(-.45,v0,E),V(7.6,v0,E),V(7.6,vm,E+rs),V(-.45,vm,E+rs)],R,'corr');up(b,[V(-.45,v1,E),V(7.6,v1,E),V(7.6,vm,E+rs),V(-.45,vm,E+rs)],R,'corr');b.face([V(-.02,v0,E),V(-.02,v1,E),V(-.02,vm,E+rs)],W,'board');
     for(const e of[v0,v1])b.beam(V(-.45,e,E-.02),V(-.45,vm,E+rs-.02),.1,WH,.2);b.beam(V(-.4,vm-1.5,E+.5),V(-.4,vm+1.5,E+.5),.08,WH,.1).beam(V(-.4,vm,E+.3),V(-.4,vm,E+rs),.09,WH,.09);for(const e of[-1,1])b.beam(V(-.4,vm,E+.5),V(-.4,vm+e*.75,E+rs*.7),.07,WH,.08);}
    b.face([V(7.6,0,E),V(0,0,E),V(0,w/2,E+rs),V(7.6,w/2,E+rs)],R,'corr');}
   // the pale main roof: three slopes, with a corner cut out for the terrace
   {const RC='#e3dfd0',hx=u=>RG-(RG-E)*(u-14)/13.95,k=20.5,vk=(hx(k)-E)/(RG-E)*9.3-.3;
    up(b,[V(5,-.35,E),V(k,-.35,E),V(k,vk,hx(k)),V(14,9,RG),V(5,1.6,3.95)],RC,'corr');up(b,[V(k,7.2,hx(k)),V(27.95,7.2,E),V(27.95,B1,E),V(14,B1,RG),V(14,9,RG),V(k,vk,hx(k))],RC,'corr');up(b,[V(14,9,RG),V(14,B1,RG),V(5,B1,3.95),V(5,1.6,3.95)],RC,'corr');
    b.face([V(k-.3,0,E),V(k-.3,vk,hx(k)),V(k-.3,7.5,hx(k)),V(k-.3,7.5,E)],W,'board').face([V(k,7.5,E),V(k,7.5,hx(k)),V(27.8,7.5,E)],W,'board');b.beam(V(14,9,RG),V(14,B1,RG),.2,RC,.12).beam(V(14,9,RG),V(k,vk,hx(k)),.18,RC,.1);
    for(const[p,r]of[[[5,-.35],[k,-.35]],[[k,7.2],[27.95,7.2]],[[27.95,7.2],[27.95,B1]]])b.beam(V(...p,E-.08),V(...r,E-.08),.1,WH,.18);
    // the name in standing letters over the river and over the west side, and plant on the roof
    const s1=F(q(8.5,3.6),q(19,3.6)),s2=F(q(23.6,12),q(23.6,24));for(const[g,y]of[[s1,4.6],[s2,4.35]]){for(let i=0;i<4;i++)g.bx(g.L/2-1.9+i*1.25,g.L/2-1.82+i*1.25,y-.35,y+.15,-.12,-.04,DK);tx(g,'DÔME',g.L/2,y+.62,0,4.6,1.25,'#d8552f',{lit:1.1});}
    const p=q(10,21);b.bx(p[0]-1,p[0]+1,4.8,6.5,p[1]-.8,p[1]+.8,'#b9bfc1','corr');}
   /* -- the terrace on the river corner: posts and rail, cream sails on masts, tables -- */
   for(const[g,x0,x1]of[[F(q(20.2,0),q(27.8,0)),0,7.6],[F(q(27.8,0),q(27.8,7.5)),0,7.5]]){rail(g,x0+.1,x1-.1,Y,-.12,{c:'#6b6258'});for(let x=x0+.1;x<=x1;x+=1.84)g.bx(x-.1,x+.1,-.6,Y+1.25,-.22,-.02,'#8d8477','board');}
   for(const[u,v]of[[22.2,2],[25.9,2],[22.2,5.6],[25.9,5.6]]){const p=q(u,v);b.cyl(p[0],Y,p[1],.05,2.9,DK,.05,6);b.pyr(p[0],Y+2.1,p[1],3.5,1.35,'#efe9d6','plain',.08);if(!low){b.cyl(p[0],Y+.7,p[1],.62,.05,'#a77a4c',.62,10).cyl(p[0],Y,p[1],.25,.05,DK,.25,8);for(let i=0;i<4;i++){const a=i*Math.PI/2+.5,x=p[0]+Math.cos(a)*.95,z=p[1]+Math.sin(a)*.95;b.bx(x-.2,x+.2,Y+.42,Y+.47,z-.2,z+.2,'#39434c').bx(x-.17,x+.17,Y,Y+.42,z-.17,z+.17,'#4a555e');}}}
   /* -- the way in, at the west corner: a curved dark canopy over black steps, and a white drum with the name -- */
   {const o0=[2359.5,697.5],o1=[2361.2,702.2],i0=[2362.9,696.5],i1=[2364,700.6];b.prism(norm([o0,o1,i1,i0]),0,.42,'#2f3235','conc');sheet(o0,o1,i0,i1,[[0,3.5],[.3,4.15],[.65,4.6],[1,4.75]],'#4a4f53',{u:'#6b2f28',e:'#33373a'});const g=F(o0,o1);posts(g,[.5,g.L-.4],.4,3.6,-.5,'#3c4650',.06);const c=[2360.8,698.3];b.cyl(c[0],0,c[1],.95,2.5,'#efefec',.95,18,'board');const d=F([c[0]-.7,c[1]+.35],[c[0]+.1,c[1]+1.15]);tx(d,'DÔME',d.L/2,1.35,.5,1.25,.42,'#d8552f',{lit:.9});lt(g,2.6,3,-1.2,6);}
   for(const[g,n]of[[west,4],[east,5],[river,3]])for(let i=0;i<n;i++)lt(g,g.L*(i+.5)/n,2.5,-.8,7);done('Dôme');}
  /* ================= on the bank above it: three cream villas with tiled roofs, and a white block of flats with long balconies ================= */
  {const C2='#e0cda6',OR='#c9683f';
   for(const[l,r,bl,br,y]of[[[2474.8,723.4],[2466.2,730],[2490.4,742],[2482,747.4],12.6],[[2462.8,726.2],[2454.2,733.8],[2478,746],[2468.4,749.8],12.6],[[2450.8,730.4],[2442.4,737],[2465.8,750.6],[2457.2,754.6],12]]){const f=F(l,r),L=f.L,T=y+5.8,d=2.2,P=norm([...off([l,r],-d),br,bl]);b.prism(P,2,T,C2,'conc');for(const k of[0,1]){const q=y+k*2.9;f.bx(0,L,q-.25,q,-d,0,C2,'conc');rail(f,.1,L-.1,q,-.08);doors(f,L/2,q+.05,L*.8,2.2,{z:-d});}posts(f,[.2,L/2,L-.2],y-2,T,-.2,C2,.2);
     roof(norm([l,r,mix(r,br,.55),mix(l,bl,.55)]),T,2.3,OR,{m:'tile',ov:.4,f:WH});roof(norm([mix(l,bl,.5),mix(r,br,.5),br,bl]),T,2,OR,{m:'tile',ov:.4,f:WH});for(const g of[F(r,br),F(bl,l)])for(const k of[0,1])row(g,y+k*2.9+.8,5,1.2,1.2);}
   const l=[2521.6,726.6],r=[2499.4,745],bl=[2537.6,753],br=[2516,765],ml=mix(l,bl,.34),mr=mix(r,br,.5),f=F(l,r),L=f.L,y=14,T=y+8.7,d=1.7;b.prism(norm([...off([l,r],-d),mr,ml]),4,T,WH,'conc');for(let k=0;k<3;k++){const q=y+k*2.9;f.bx(0,L,q-.25,q,-d,0,WH);rail(f,.1,L-.1,q,-.06,{g:'#9fb0b6'});for(let i=0;i<4;i++){doors(f,L*(i+.5)/4,q+.05,L/4-1.4,2.1,{z:-d});}}for(let i=0;i<=4;i++)f.bx(Math.min(L-.24,i*L/4),Math.min(L,i*L/4+.24),y-3,T,-d,0,WH);f.bx(0,L,y-3,y-.2,-d,-.1,WH);
   roof(norm([l,r,mr,ml]),T,2.1,'#b5483c',{m:'tile',hip:0,ov:.5,f:WH,w:WH});for(const g of[F(r,mr),F(ml,l),F(mr,ml)])for(let k=0;k<3;k++)row(g,y+k*2.9+.8,5,1.2,1.2);done('Preston Point flats');}
}
