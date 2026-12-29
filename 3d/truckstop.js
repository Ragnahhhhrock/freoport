/* Ampol Rous Head truck stop, Café Rous and the Truck Marshalling Area (TMA) beside it, between Port Beach Road, Mancora Close and North Mole Drive.
   Canopy and café plans are OpenStreetMap footprints. Paving, painted bays, red footpaths, tanks and garden beds are traced from the aerial views listed in tools/refs/SOURCES.md, fitted to the map to within about 3 m.
   Heights, planting and the number of trucks are estimates. Coordinates are model metres. Own random numbers, so nothing else in the port changes when this file does. */
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const inP=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c;};

// ground areas
const YARD=[[526,-918],[560,-890],[600,-847],[638,-809],[641,-762],[638.5,-738],[638.5,-697],[634,-686],[618,-682.5],[584,-682.5],[566,-688],[550,-700],[496,-749.5],[484,-748],[485,-770],[488,-868],[494,-880],[499,-888],[494,-899],[505,-905]];
const TRUCKSIDE=[[638.2,-809],[648,-797],[657,-782],[660,-768],[661.5,-752],[658.4,-738],[658.4,-698],[654.5,-690],[648,-684.5],[637,-684],[638.5,-697],[638.5,-738],[641,-762]];
const CARSIDE=[[660.2,-743],[667,-757],[671,-768],[680,-777],[686,-771],[676,-762],[673.5,-748],[680,-741.5],[701,-741.5],[701,-703.4],[684,-703.4],[684,-697.4],[697,-697.4],[697,-701],[701,-701],[701,-703.4],[660.2,-703.4]];
const TANKS=[[607.5,-713.5],[606.5,-718],[619,-736],[621,-740],[630.5,-740],[632,-737],[632,-716],[629.5,-713.4]];
const BEDS=[[[638.8,-803],[640.6,-802],[642.4,-764],[640.6,-763]],[[640.4,-757],[642.6,-757],[641.4,-750.5],[639.8,-751]],[[657.6,-789],[676,-784],[668,-770],[663.4,-757],[662.2,-764],[660,-776]],[[664.2,-754],[666,-754],[662,-744],[660.4,-744]],[[660.5,-701.5],[664,-695],[664,-680.5],[651,-680.5],[656,-690]],[[697.4,-699],[704,-703],[704,-684],[699,-681],[697.4,-681.5]]];
const SAND=[[674.5,-762],[680,-768],[688,-766],[699,-752],[706,-736],[706,-712],[702,-709],[701.4,-742],[680,-742],[674.6,-748]];
const SUMP=[[483,-738],[489,-748],[497,-746.5],[548,-699],[551,-684],[545,-679.5],[506,-680],[491,-690],[484,-703]];
const PATHS=[[[531,-873],[530,-735]],[[577.5,-840],[577.5,-700]],[[530,-834],[547,-833.4],[568,-813.5],[577.5,-805],[603,-805.4],[618.4,-795],[619.6,-741]],[[530,-753],[547,-751.4],[562,-739],[577.5,-725]],[[577.5,-711.8],[637.6,-710.6]],[[619.2,-760],[642,-760]]];
const HATCH=[[[497.5,-882],[506.5,-882],[506.5,-857],[497.5,-857]],[[579,-836],[584,-834],[600,-814],[600,-808.5],[579,-808.5]],[[579,-802],[590,-802],[579,-786]]];
const MEDIAN=[[[531,-902],[554,-877],[577,-853]],[[580,-850],[608,-831]],[[612,-826.5],[623,-815],[629,-804],[630.6,-797]],[[631,-794],[631.4,-762]],[[631.4,-758],[632.2,-741]]];
// blocks of truck bays: outline, and the way a truck faces
const BLOCKS=[{p:[[498,-857],[508,-857],[508,-882],[528,-872],[528,-741],[498,-768]],d:[.74,.672]},{p:[[545.5,-867],[575.6,-840],[575.6,-703],[545.5,-731]],d:[.747,.665]},{p:[[592,-784],[604,-801],[616.6,-793],[617.6,-742],[606,-725],[604,-714],[592,-714]],d:[-.482,.876]}];
const near=(x,z,L)=>{let m=1e9;for(let i=0;i<L.length-1;i++){const[a,b]=[L[i],L[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));m=Math.min(m,Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz));}return m;};
/* pieces of the line o + t d that lie inside polygon p */
const cuts=(o,d,p)=>{const T=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],ex=b[0]-a[0],ez=b[1]-a[1],k=d[0]*ez-d[1]*ex;if(Math.abs(k)<1e-9)continue;const s=((a[0]-o[0])*d[1]-(a[1]-o[1])*d[0])/k,t=((a[0]-o[0])*ez-(a[1]-o[1])*ex)/k;if(s>=0&&s<1)T.push(t);}T.sort((a,b)=>a-b);const r=[];for(let i=0;i+1<T.length;i+=2)r.push([T[i],T[i+1]]);return r;};
const BAY=4.4;
/* painted lines and parking places for one block; a bay crossed by a red footpath is left out */
function layout(){const lines=[],slots=[];BLOCKS.forEach((B,g)=>{const[dx,dz]=B.d,n=[-dz,dx],q=B.p.map(p=>p[0]*n[0]+p[1]*n[1]),lo=Math.min(...q),hi=Math.max(...q),cross=g===1?[PATHS[2],PATHS[3]]:[];
    const on=s=>[n[0]*s,n[1]*s],hitPath=(s,a,b,m=2.6)=>{for(let t=a+1;t<b-1;t+=2){const x=n[0]*s+dx*t,z=n[1]*s+dz*t;if(cross.some(L=>near(x,z,L)<m))return true;}return false;};
    for(let s=lo+.5;s<=hi;s+=BAY)for(const[a,b]of cuts(on(s),B.d,B.p))if(b-a>7&&!hitPath(s,a,b))lines.push([n[0]*s+dx*a,n[1]*s+dz*a,n[0]*s+dx*b,n[1]*s+dz*b]);
    for(let s=lo+.5+BAY/2;s<=hi;s+=BAY)for(const[a,b]of cuts(on(s),B.d,B.p)){const k=Math.floor((b-a)/19.6);if(!k||hitPath(s,a,b,3.5))continue;const gap=(b-a)/k;for(let i=0;i<k;i++){const t=a+gap*(i+.5)+3.1;slots.push({x:n[0]*s+dx*t,y:n[1]*s+dz*t,a:Math.atan2(dz,dx),g});}}});return{lines,slots};}

export function makeTruckStop({small,THREE,K,GY,root,put,at,light,text,scene}){
  const R=rng(3108),pick=a=>a[Math.floor(R()*a.length)],WH='#eef0ee',GN='#8fa432',RD='#c9232b',GY1='#8d9599',DK='#1d2224',GL='#26333b',CO='#c4bdb0';
  /* ---------- paving, paint and beds ---------- */
  const ring=p=>({r:[p.flat()]}),ribbon=(pts,w)=>{const out=[];for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],v=[-u[1]*w/2,u[0]*w/2],e=w*.3,A=[a[0]-u[0]*e*(i>0),a[1]-u[1]*e*(i>0)],C=[b[0]+u[0]*e*(i<pts.length-2),b[1]+u[1]*e*(i<pts.length-2)];out.push(ring([[A[0]+v[0],A[1]+v[1]],[C[0]+v[0],C[1]+v[1]],[C[0]-v[0],C[1]-v[1]],[A[0]-v[0],A[1]-v[1]]]));}return out;};
  const lay=(list,y,c,o,rough=.95)=>{const m=K.flat(list,GY+y,K.M(c,{roughness:rough}),o);m.name='Truck stop paving';return m;};
  lay([ring(SUMP)],.12,'#c9bc9c',4);lay([ring(SUMP.map(p=>[516+(p[0]-516)*.62,-711+(p[1]+711)*.62]))],.13,'#6d5647',4.5);
  lay([ring(SAND)],.12,'#cdb08a',4);lay(BEDS.map(ring),.205,'#99664d',7.6);
  lay([ring(YARD)],.21,'#5f6266',7.3);lay([ring(TRUCKSIDE),ring(CARSIDE.slice(0,10).concat([[660.2,-703.4]]))],.215,'#a29a93',7.4);
  lay([ring([[684,-703.4],[697.4,-703.4],[697.4,-697.2],[684,-697.2]]),ring([[658.6,-738],[660.2,-743],[660.2,-697],[658.6,-697]])],.225,CO,7.8);
  lay(PATHS.flatMap(p=>ribbon(p,2.1)),.225,'#9c6052',8);lay(MEDIAN.flatMap(p=>ribbon(p,1.3)),.235,'#d9cbb0',8.2);lay([ring(TANKS)],.23,'#d6c3a0',8.1);
  lay([ring([[481,-850],[485.4,-850],[486.4,-798],[481,-798]])],.13,'#cdb89c',4.6);
  const {lines}=layout(),paint=lines.slice(),bar=(a,b)=>paint.push([a[0],a[1],b[0],b[1]]);
  const quads=[];for(const[p,d]of[[HATCH[0],[1,-.12]],[HATCH[1],[.72,-.69]],[HATCH[2],[.72,-.69]]]){const l=Math.hypot(...d),u=[d[0]/l,d[1]/l],n=[-u[1],u[0]],q=p.map(e=>e[0]*n[0]+e[1]*n[1]);for(let s=Math.min(...q)+1;s<Math.max(...q);s+=3)for(const[a,b]of cuts([n[0]*s,n[1]*s],u,p))if(b-a>1)quads.push([n[0]*s+u[0]*a,n[1]*s+u[1]*a,n[0]*s+u[0]*b,n[1]*s+u[1]*b,.42]);}
  // zebra crossings: yard to café, yard to the car side
  for(const[x0,x1,z0,z1]of[[639,658,-710.6,-710],[643,659.4,-760,-758]])for(let x=x0;x<x1;x+=1.1){const t=(x-x0)/(x1-x0),z=z0+(z1-z0)*t;quads.push([x+.3,z-1.2,x+.3,z+1.2,.55]);}
  // yellow keep-clear hatching on the Port Beach Road verge
  const yel=[];for(let x=582;x<634;x+=2.4)yel.push([x,-678.3,x+1.6,-682,.3]);
  const CB=[];for(const[x0,n,z,f]of[[681,7,-708.2,1],[681,7,-714.6,-1],[681,7,-729.4,1],[681,7,-735,-1]])for(let i=0;i<=n;i++){quads.push([x0+i*2.7,z-2.4,x0+i*2.7,z+2.4,.11]);if(i<n)CB.push([x0+(i+.5)*2.7,z,f]);}
  const strip=(L,c,y,w)=>{const g=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),m=K.inst(g,K.M(c,{roughness:.9,polygonOffset:true,polygonOffsetFactor:-12,polygonOffsetUnits:-36}),L.map(q=>({x:(q[0]+q[2])/2,y:GY+y,z:(q[1]+q[3])/2,a:-Math.atan2(q[3]-q[1],q[2]-q[0]),sx:Math.hypot(q[2]-q[0],q[3]-q[1]),sz:q[4]||w})),false);m.renderOrder=10;m.name='Truck stop markings';scene.add(m);};
  strip([...paint,...quads],'#e2e3de',.25,.15);strip(yel,'#d8c25a',.25,.3);

  const b=root(0,0),lump=(x,y,z,r,sy,c)=>b.put(new THREE.IcosahedronGeometry(r,0).rotateY(R()*6).scale(1,sy,1).translate(x,y,z),c);
  const front=(z,f=b)=>f.sub(0,0,z,Math.PI),west=x=>b.sub(x,0,0,-Math.PI/2),east=x=>b.sub(x,0,0,Math.PI/2); // faces looking along -z, -x, +x
  /* ---------- canopies: red fascia, white roof, ribbed grey soffit ---------- */
  const canopy=(x0,x1,z0,z1,h,t,px,pz)=>{b.bx(x0+.15,x1-.15,h+.12,h+t-.08,z0+.15,z1-.15,'#8f979b').bx(x0+.3,x1-.3,h,h+.12,z0+.3,z1-.3,'#a7aeb0','corr').bx(x0+.2,x1-.2,h+t-.1,h+t,z0+.2,z1-.2,'#f1f2f0');
    b.bx(x0,x1,h,h+t+.08,z0,z0+.16,RD).bx(x0,x1,h,h+t+.08,z1-.16,z1,RD).bx(x0,x0+.16,h,h+t+.08,z0,z1,RD).bx(x1-.16,x1,h,h+t+.08,z0,z1,RD);
    for(const x of px)for(const z of pz){b.cyl(x,.2,z,.17,h-.2,'#c9cdcd',.17,10);b.bx(x-.22,x+.22,h-.35,h,z-.22,z+.22,'#aeb5b7');}
    for(let i=0;i<px.length-1;i++)for(const z of pz){const x=(px[i]+px[i+1])/2;b.bx(x-.4,x+.4,h-.06,h+.02,z-.3,z+.3,'#f6f4e6','glass');light(b,x,h-.4,z,6,'white',.8);}};
  const TX=[640.2,646.2,651.2,656.9],TZ=[-726.2,-720.8];
  canopy(639,657.5,-729,-718,5.6,1.25,TX,TZ);canopy(659,674.6,-728,-720,4.5,1,[662.3,668.6],[-725.8,-722.2]);
  text(b.sub(0,0,-718),'Diesel Stop',653.8,6.25,.04,4.6,.85,'#ffffff');text(front(-729),'Diesel Stop',-642.6,6.25,.04,4.6,.85,'#ffffff');text(west(639),'Diesel Stop',-723.5,6.25,.04,4.6,.85,'#ffffff');text(b.sub(0,0,-718),'Clearance 5.6m',647,5.95,.04,1.9,.24,'#ffffff');
  // pump islands: dispensers, white bollards, bins
  const pump=(x,z,w)=>{b.bx(x-.45,x+.45,.2,2.1,z-w/2,z+w/2,WH).bx(x-.47,x+.47,1.25,1.9,z-w/2+.12,z+w/2-.12,GL).bx(x-.47,x+.47,.55,1,z-w/2+.1,z+w/2-.1,RD).bx(x-.5,x+.5,2.1,2.25,z-w/2-.05,z+w/2+.05,'#d5d9d9');for(const s of[-1,1])b.bx(x+s*.49-.03,x+s*.49+.03,.7,1.5,z-w/2-.09,z-w/2+.02,'#17191a');};
  for(const x of[646.2,651.2]){b.bx(x-.6,x+.6,.18,.34,-727,-720,CO);pump(x,-724.6,1.1);pump(x,-722.5,1.1);}for(const x of[640.2,656.9])b.bx(x-.45,x+.45,.18,.34,-727,-720,CO),pump(x,-723.5,1);
  for(const x of[640.2,646.2,651.2,656.9])for(const z of[-727.6,-719.4])if(!nearRoad(x,z,.55))b.cyl(x,.2,z,.45,1.35,WH,.45,14).cyl(x,.2,z,.47,.22,GY1,.47,14);
  for(const x of[662.3,668.6]){b.bx(x-.6,x+.6,.18,.34,-727,-721,CO);pump(x,-724,1.4);b.bx(x-.3,x+.3,.34,1.4,-721.9,-721.3,'#e0a52a');}

  /* ---------- Café Rous: glazed shop front under a green fascia, white plant block and louvred yard at the back, lower east wing with a glasshouse bay ---------- */
  {const W='#e4e6e3',y1=3.05,y2=4.35;b.bx(671.2,683,0,y2-.05,-701.6,-682.6,W).bx(683,696.8,0,3.75,-696.2,-682.6,W).bx(664.2,671.2,0,3.9,-693.8,-683,W);
   // roofs
   b.bx(671.2,683,y2-.05,y2+.1,-702.6,-682.6,'#eef0ee').bx(683,696.8,3.75,3.88,-696.2,-682.6,'#eef0ee').bx(664.2,671.2,3.9,4,-693.8,-683,'#e6e9e7');
   b.bx(668.2,674,0,5.9,-699.8,-692,W).bx(668.1,674.1,5,5.95,-699.9,-691.9,GY1).bx(671.1,671.15,0,5,-699.95,-699.8,'#c9cdca');b.bx(675,684,4.3,5.5,-692,-685,'#9aa2a6').bx(675.4,683.6,5.4,5.56,-691.6,-685.4,'#565d61');b.cyl(672.4,5.9,-694,.55,.5,'#d8dcdc',.75,12).cyl(690,3.88,-688,.4,.7,'#c3c9ca',.4,10).bx(686.5,688,3.88,4.8,-692,-690.6,'#cfd4d5').bx(692,693.4,3.88,4.7,-691,-689.6,'#cfd4d5');
   // shop front, set back under the fascia
   const f=front(-701.6),X=x=>-x;f.bx(X(682.8),X(674.2),.12,y1,.02,.08,GL,'glass');for(let i=0;i<=5;i++)f.bx(X(674.2+i*1.72)-.05,X(674.2+i*1.72)+.05,.1,y1,.06,.14,DK);f.bx(X(682.8),X(674.2),2.1,2.2,.06,.14,DK).bx(X(682.8),X(674.2),0,.14,.02,.14,DK);
   f.bx(X(680.4),X(676),.1,y1,.8,.86,GL,'glass');for(const x of[676,677.5,678.9,680.4])f.bx(X(x)-.05,X(x)+.05,0,y1,.78,.92,DK);f.bx(X(680.4),X(676),2.1,2.2,.78,.92,DK).bx(X(680.4),X(680.34),.1,y1,0,.8,GL,'glass').bx(X(676.06),X(676),.1,y1,0,.8,GL,'glass');
   b.bx(674,683,y1,y2+.12,-703,-701.5,GN).bx(683,696.9,2.85,3.95,-697,-696.1,GN).bx(664.1,671,3,4.05,-694,-693.7,GN).bx(664,664.3,3,4.05,-694,-683,GN).bx(696.7,697,2.85,3.95,-697,-689,GN);
   const s=front(-703);s.bx(X(680.8),X(675.6),2.75,4.5,-.02,.06,'#f3f2ee').bx(X(680.9),X(675.5),2.68,2.76,-.02,.08,'#aab0b2').bx(X(680.9),X(675.5),4.5,4.57,-.02,.08,'#aab0b2');text(s,'Café',-679.25,3.8,.1,2,.95,'#4a3f63',{font:'400 '});text(s,'Rous',-677.35,3.8,.1,2.1,.95,'#96a832',{font:'400 '});text(s,'EAT  •  DRINK  •  RELAX',-678.2,3.04,.1,3.9,.34,'#4a4f55');
   for(const[t,x]of[['ICE',675.4]])text(f,t,X(x),2.6,.16,.9,.34,'#dfe6e8');text(f,'BAIT   ATM',X(682),2.6,.16,1.5,.34,'#dfe6e8');
   // east wing: glasshouse bay, windows, terrace with a glass fence, planters and tables
   const g=front(-696.2);g.bx(X(696.2),X(691.5),.9,2.7,.02,.08,GL,'glass').bx(X(685.4),X(683.4),.1,2.75,.02,.08,GL,'glass');b.face([[686,2.8,-696.2],[691,2.8,-696.2],[691,2,-697.8],[686,2,-697.8]],GL,'glass');b.bx(686,691,.1,2,-697.8,-697.74,GL,'glass');for(let i=0;i<=4;i++){const x=686+i*1.25;b.beam([x,2.84,-696.2],[x,2.04,-697.85],.08,DK).bx(x-.05,x+.05,0,2,-697.88,-697.76,DK);}b.bx(685.95,691.05,1.96,2.08,-697.88,-697.74,DK);
   b.bx(684.4,696.6,.25,1.25,-702.3,-702.26,'#a9c4c9').bx(696.56,696.6,.25,1.25,-702.3,-697.4,'#a9c4c9');for(let x=684.4;x<697;x+=2.03)b.bx(x-.04,x+.04,.2,1.32,-702.34,-702.22,'#22282a');
   for(const x of[686.6,690.2,693.8]){b.bx(x-.8,x+.8,.92,.99,-700.6,-699.8,'#5a4a3c').bx(x-.06,x+.06,.2,.92,-700.3,-700.1,DK);for(const z of[-701.2,-699.2])b.bx(x-.8,x+.8,.6,.66,z-.14,z+.14,'#5a4a3c').bx(x-.05,x+.05,.2,.6,z-.05,z+.05,DK);}
   for(const x of[685.2,692,695.8]){b.cyl(x,.2,-698.5,.26,.5,'#6a625a',.34,10);for(let i=0;i<4;i++)lump(x+(R()-.5)*.3,1+R()*.5,-698.5+(R()-.5)*.3,.34,1.1,pick(['#55703f','#6a8448']));}
   // east wall: grey band and a red panel; west yard: vertical louvre screens and two roller vents
   const e=east(696.8);e.bx(682.8,689,2.9,3.92,.01,.06,GY1).bx(684,686.6,.9,2.4,.02,.09,RD).bx(683.9,686.7,.82,.9,.02,.1,DK);
   const w=west(664.2);for(let z=-693.4;z<-683.4;z+=1.3){w.bx(z,z+1.18,.1,3,.02,.06,'#7e878b');for(let y=.25;y<2.95;y+=.2)w.bx(z+.04,z+1.14,y,y+.1,.05,.1,'#c5cacc');w.bx(z-.06,z+.04,0,3,.03,.13,'#e9ebea');}
   for(const[x,z,c]of[[663,-690.5,'#39543f'],[663,-688.6,'#b88a3a']])b.bx(x-.55,x+.55,0,1.25,z-.7,z+.7,c);
   // kerb, gas bottle cage, ice and drinks stands
   b.bx(664,684,.2,.34,-704.2,-704,'#d2a92f').bx(684.6,686.4,.2,1.6,-703.9,-703.2,'#c9cfd0').bx(684.7,685.5,.35,1.5,-703.95,-703.9,'#f0f0ee');for(const[x,c]of[[674.6,'#d8372c'],[675.3,'#2d7fb8'],[681.2,'#2d2a28'],[681.9,'#e2632f'],[682.5,'#c62f56']])b.bx(x-.2,x+.2,.2,1.45,-703.7,-703.35,c);
   for(const x of[673,679,685,691])light(b,x,2.8,x<683?-703.6:-698,6);light(b,663,3,-697,5);put(b,'Café Rous');}

  /* ---------- pay hut, tanks, fence, price sign and the green store on the verge ---------- */
  const y=root(0,0),lamp2=(q,x,h,z)=>{if(nearRoad(x,z,.3)||onWater(x,z))return;q.cyl(x,0,z,.11,h,'#23282a',.07,8).bx(x-.9,x+.9,h-.05,h+.05,z-.05,z+.05,'#23282a').bx(x-1.1,x-.5,h-.12,h+.02,z-.2,z+.2,'#23282a').bx(x+.5,x+1.1,h-.12,h+.02,z-.2,z+.2,'#23282a');for(const s of[-.8,.8])light(q,x+s,h-.2,z,7,'white',.8);};
  y.bx(656.2,659.8,.2,2.7,-701.4,-698.6,'#e3e6e4').bx(655.9,660.1,2.7,2.88,-701.7,-698.3,'#f0f1ee').cyl(657.2,2.88,-700,.22,.32,'#d6dada',.28,10).cyl(658.6,2.88,-700,.22,.32,'#d6dada',.28,10).bx(657.6,658.5,.25,2.3,-698.6,-698.55,'#b2a88a').bx(656.13,656.2,.4,.6,-701,-700.4,'#6d7579');
  {const T='#e9ecea',tank=(x,z,r,h)=>{y.cyl(x,.2,z,r,h,T,r,28,'metal').cyl(x,.2+h,z,r+.05,.7,'#f2f4f2',.3,28).cyl(x,h*.5,z,r+.03,.1,'#c5cbcc',r+.03,28).cyl(x,h*.95,z,r+.03,.1,'#c5cbcc',r+.03,28);y.beam([x-r-.1,.2,z],[x-r-.1,h+.6,z],.07,'#8d969a').beam([x-r-.1,.2,z+.45],[x-r-.1,h+.6,z+.45],.07,'#8d969a');for(let k=.6;k<h;k+=.5)y.beam([x-r-.1,k,z],[x-r-.1,k,z+.45],.04,'#8d969a');};
   tank(619.4,-728,2.6,5.2);tank(613.8,-719.8,2.8,5.2);const shed=(x0,x1,z0,z1,h)=>y.bx(x0,x1,.2,h,z0,z1,'#dfe3e1','corr').gable(x0,x1,z0,z1,h,.6,'#f1f3f1',{ov:.2,wall:'#dfe3e1'});shed(622.4,629.2,-719.6,-714.6,3.4);shed(620.8,627.6,-736.4,-731.8,3.2);
   y.rod([619.4,.7,-725.3],[626,.7,-719.7],.12,'#8d969a').rod([616.6,.7,-719],[622.4,.7,-717],.12,'#8d969a');y.bx(622.2,624,.23,1.5,-722.6,-721.2,'#9aa6a0');for(const[x,z]of[[608.8,-715],[631,-714.8],[631,-738.6],[621.6,-738.8],[607.6,-718.4]])y.cyl(x,.2,z,.12,1.1,'#e6b821',.12,8);}
  // chain-link fence round the back of the forecourt and café yard
  const fence=pts=>{for(let i=0;i<pts.length-1;i++){const[p,q]=[pts[i],pts[i+1]],L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(L/2.8));for(let k=0;k<n;k++){const a=[p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n],c=[p[0]+(q[0]-p[0])*(k+1)/n,p[1]+(q[1]-p[1])*(k+1)/n];if([a,c].some(v=>nearRoad(v[0],v[1],.35)))continue;y.cyl(a[0],0,a[1],.05,1.75,'#5d666a',.05,6).cyl(c[0],0,c[1],.05,1.75,'#5d666a',.05,6);for(const h of[.25,.75,1.25,1.72])y.beam([a[0],h,a[1]],[c[0],h,c[1]],.025,'#8b9498');}}};
  fence([[660.4,-697.6],[658,-691],[653.6,-684.6],[647,-681.4],[637,-680.4]]);fence([[660.5,-697.6],[664,-696]]);fence([[566,-684.6],[551,-683.6],[551,-692],[549.5,-697.5],[500,-744.5],[490,-747.5]]);fence([[659.4,-714],[659.4,-717.6]]);
  y.bx(550.6,562.4,0,3,-690.2,-685.8,'#a9cfc6','corr').gable(550.6,562.4,-690.2,-685.8,3,.45,'#c6e4dc',{ov:.2,wall:'#a9cfc6'}).bx(555,558,.1,2.6,-690.27,-690.2,'#8fb8ae','corr');
  /* price sign: white cap over a red column, both faces */
  {const p=y.sub(703.4,0,-706.4,Math.PI/2-.35);p.bx(-.95,.95,0,.4,-.35,.35,'#8d9296').bx(-.9,.9,.4,6.6,-.28,.28,'#b81f26').bx(-.95,.95,6.6,9.1,-.31,.31,'#f1f2f0');
   for(const q of[p.sub(0,0,0),p.sub(0,0,0,Math.PI)]){text(q,'AMPOL',0,7.5,.33,1.6,.5,'#b81f26',{font:'900 '});q.bx(-.75,.75,8.05,8.2,.31,.34,'#b81f26').bx(-.75,.75,8.3,8.45,.31,.34,'#24408e');text(q,'DIESEL STOP',0,6.2,.3,1.6,.3,'#ffffff');[['ULP','195.9'],['Amplify','188.9'],['Diesel','185.9']].forEach(([n,v],i)=>{text(q,n,-.42,5.5-i*.62,.3,.74,.24,'#ffffff');q.bx(.04,.84,5.27-i*.62,5.73-i*.62,.28,.3,'#2a0d0f');text(q,v,.44,5.5-i*.62,.32,.74,.4,'#ff4a38');});text(q,'24hr Card',0,2.6,.3,1.5,.32,'#ffffff');q.bx(-.88,.88,1.35,1.95,.28,.3,'#2b62ae');text(q,'AdBlue',0,1.65,.31,1.4,.42,'#ffffff');}
   light(y,703.4,8,-706.4,9,'white',.6);light(y,703.4,5,-706.4,5,'red',.5);}
  /* blue message boards over the yard exits */
  for(const[x,z,a]of[[631.15,-779,0],[481.7,-793,0]])if(!nearRoad(x,z,.35)){const q=y.sub(x,0,z,a);q.cyl(0,0,0,.16,5.4,'#9aa3a7',.13,8).bx(-1.3,1.3,4.4,5.8,-.12,.12,'#2d6cb0').bx(-1.2,1.2,4.52,5.68,.12,.15,'#101416').bx(-1.2,1.2,4.52,5.68,-.15,-.12,'#101416');for(const s of[0,Math.PI])text(q.sub(0,0,0,s),'TMA',0,5.1,.17,1.5,.7,'#ffb02e');}
  // lighting: tall floodlight masts in the yard, low twin lamps on the forecourt
  for(const[x,z]of[[530.6,-800],[530.6,-850],[577.5,-770],[577.5,-822],[577.5,-706],[619.4,-776]])if(!nearRoad(x,z,.4)){y.cyl(x,.2,z,.26,18,'#a9b1b4',.13,8).bx(x-1.7,x+1.7,18.1,18.25,z-.08,z+.08,'#8d969a');for(const s of[-1.5,-.5,.5,1.5]){y.bx(x+s-.28,x+s+.28,17.85,18.12,z-.35,z+.35,'#3c4448');}light(y,x,17.8,z,11,'white',1);}
  for(const[x,z]of[[641.6,-771],[660.6,-748],[705,-722],[661.6,-693],[681.5,-743.4],[703,-742]])lamp2(y,x,6,z);
  // planting: date palm by the lane, big peppermint tree at the corner, low coastal shrubs
  {const x=666,z=-769;y.cyl(x,.1,z,.42,4.6,'#7a6248',.34,10);for(let i=0;i<(small?14:26);i++){const a=i*2.4,e=.95-(i%4)*.42,l=2.6;let p=[x,4.7,z];for(let k=1;k<=3;k++){const q=[x+Math.cos(a)*l*k/3,4.7+Math.sin(e)*l*k/3-k*k*.2,z+Math.sin(a)*l*k/3];y.beam(p,q,.34-.07*k,pick(['#5f7a3e','#6d8746','#53703a']),.05);p=q;}}}
  {const x=700,z=-689.4;y.cyl(x,0,z,.42,2.6,'#6b5a48',.3,8).beam([x,2.4,z],[x+1.4,4.8,z+.6],.28,'#6b5a48').beam([x,2.4,z],[x-1.2,4.9,z-.9],.26,'#6b5a48');for(let i=0;i<(small?16:34);i++){const a=R()*6.28,r=Math.sqrt(R())*3,h=3.4+R()*4.6;y.put(new THREE.IcosahedronGeometry(.9+R()*.7,1).scale(1,.8,1).translate(x+Math.cos(a)*r*(h>6.6?.6:1),h,z+Math.sin(a)*r*(h>6.6?.6:1)),pick(['#56683f','#62754a','#4c5e3a','#6d7d52']));}}
  const shrub=(P,n,r0,cs)=>{const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);for(let i=0,k=0;i<n*30&&k<n*(small?.5:1);i++){const x=x0+R()*(x1-x0),z=z0+R()*(z1-z0),r=r0*(.6+R()*.8);if(!inP(x,z,P)||nearRoad(x,z,r+.2)||inBld(x,z))continue;y.put(new THREE.IcosahedronGeometry(r,0).rotateY(R()*6).scale(1,.62,1).translate(x,r*.3+.1,z),pick(cs));k++;}};
  const SAGE=['#9aa48e','#8b977d','#a7ae97','#7b8a62'],GR=['#6b7a4c','#7c8757','#5b6b42'];BEDS.forEach((p,i)=>shrub(p,[14,3,16,3,12,8][i],.5,i===5?SAGE:GR));shrub([[701.6,-744],[707,-738],[706.4,-712],[702.6,-710]],20,.75,SAGE);shrub(SUMP.map(p=>[516+(p[0]-516)*.97,-711+(p[1]+711)*.97]),46,.8,['#7d7a55','#8f8a63','#6c7348','#9a8f6c']);
  put(y,'Rous Head truck stop yard');
}

/* Trucks waiting in the marshalling bays, trucks and cars at the pumps, and cars outside the café. How many depends on the hour and the day; the curve is an estimate.
   They appear and leave in their bays; none of them drives, so none can meet the traffic. */
const WAIT=[[0,.05],[4,.08],[6,.2],[8,.27],[11,.3],[14,.27],[17,.16],[20,.1],[24,.05]],SHOP=[[0,.05],[4.5,.12],[6.5,.7],[9,.75],[12,.95],[14,.7],[17,.45],[19,.2],[24,.05]];
const curve=(C,h)=>{for(let i=1;i<C.length;i++)if(h<=C[i][0]){const[a,p]=C[i-1],[b,q]=C[i];return p+(q-p)*(h-a)/(b-a);}return C[0][1];};
export const inTruckArea=(x,z)=>x>484&&x<706&&z>-905&&z<-680;
export function makeTruckPark({THREE,K,GY,scene,vehicles,small}){
  const R=rng(7719),pick=a=>a[Math.floor(R()*a.length)],O=new THREE.Object3D(),col=new THREE.Color();
  const CAB=['#f2f3f1','#f2f3f1','#f2f3f1','#c9352c','#2b5b99','#e0a82e','#30383d','#3c7a55'],FR=['#2d3338','#8b2c22','#28497a','#b5bbbe','#a8542c'],items=[]; // items: {k mesh, x,y,a,c, set, r}
  const hull=(s,a,b,w=1.35)=>{const c=Math.cos(s.a),n=Math.sin(s.a);for(let t=a;t<=b;t+=1.4)for(const v of[-w,0,w])if(nearRoad(s.x+c*t-n*v,s.y+n*t+c*v,.15)||inBld(s.x+c*t-n*v,s.y+n*t+c*v)||inP(s.x+c*t-n*v,s.y+n*t+c*v,TANKS))return false;return true;};
  const slots=layout().slots.filter(s=>hull(s,-12,5.7));slots.forEach(s=>s.r=R());slots.sort((a,b)=>a.r-b.r);
  const boxes=[];
  const truck=(s,set,r,alone)=>{const trl=pick(['skel','skel','skel','flat','curtain','tipSemi']);items.push({k:trl,...s,c:trl==='curtain'?pick(['#2f5f8f','#8c2f2b','#3f4a52','#c9cdcf']):pick(FR),set,r});if(!alone)items.push({k:pick(['euro','euro','euroBar','cabover','bonnet']),...s,c:pick(CAB),set,r});
    if(trl==='skel'||trl==='flat'){if(R()<.62){if(R()<.7)boxes.push({s,t:-5.15,L:12.19,set,r});else boxes.push({s,t:R()<.5?-2.1:-8.3,L:6.06,set,r});}}};
  slots.forEach((s,i)=>truck(s,'wait',(i+.5)/slots.length,R()<.4));
  // two trucks filling up, cars at the pumps, cars in the café bays
  truck({x:643.2,y:-727.6,a:-Math.PI/2},'shop',.16,false);truck({x:654.05,y:-718.6,a:Math.PI/2},'shop',.42,false);
  const cars=[[665.4,-724,1],[671.3,-724.6,1]],zs=[[-708.2,1],[-714.6,-1],[-729.4,1],[-735,-1]];for(const[z,f]of zs)for(let i=0;i<7;i++)cars.push([681+(i+.5)*2.7,z,f]);
  cars.forEach(([x,z,f],i)=>items.push({k:pick(['sedan','hatch','suv','suv','uteR','uteT','van']),x,y:z+(R()-.5)*.3,a:f*Math.PI/2+(R()-.5)*.05,c:pick(['#e9ebea','#e9ebea','#f3f4f2','#c9cdcf','#8f979b','#3a4046','#23282c','#8c2f2b','#2d5379']),set:'shop',r:i<2?.1+i*.2:.05+R()*.95,s:.9}));
  const groups=[],add=(m,L,name)=>{m.count=0;m.castShadow=!small;m.receiveShadow=true;m.frustumCulled=false;m.name='Truck stop '+name;scene.add(m);groups.push({m,r:L.map(q=>q.r),set:L[0].set});};
  const by={};items.forEach(q=>(by[q.set+q.k]=by[q.set+q.k]||[]).push(q));
  for(const k in by){const L=by[k].sort((a,b)=>a.r-b.r),m=new THREE.InstancedMesh(vehicles[L[0].k],K.paint,L.length);L.forEach((q,i)=>{O.position.set(q.x,GY+.22,q.y);O.rotation.set(0,-q.a,0);O.scale.setScalar(q.s||1);O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,col.set(q.c));});add(m,L,L[0].k);}
  for(const set of['wait','shop']){const L=boxes.filter(q=>q.set===set).sort((a,b)=>a.r-b.r);if(!L.length)continue;const m=K.boxes(L.length);L.forEach((q,i)=>{O.position.set(q.s.x+Math.cos(q.s.a)*q.t,GY+.22+2.74,q.s.y+Math.sin(q.s.a)*q.t);O.rotation.set(0,-q.s.a,0);O.scale.set(q.L,2.59,2.44);O.updateMatrix();m.setMatrixAt(i,O.matrix);K.boxStyle(m,i,pick(LIV.flatMap(l=>Array(l.w||0).fill(l))));});add(m,L,'containers');}
  let was=-1,key='';
  const api={slots,items,meshes:groups.map(g=>g.m),now:{},update(now){if(Math.abs(now-was)<.25)return false;was=now;const d=simDate(),p=new Date(d.getTime()+288e5),h=p.getUTCHours()+p.getUTCMinutes()/60,k=TRAINS.kind(TRAINS.dayOf(d.getTime())),off=k==='sat'||k==='sun';
      const S={wait:curve(WAIT,h)*(off?.45:1),shop:curve(SHOP,h)*(off?.6:1)};api.now=S;let ch='';for(const g of groups){let c=0;while(c<g.r.length&&g.r[c]<=S[g.set])c++;g.m.count=c;ch+=c+',';}if(ch===key)return false;key=ch;return true;}};
  window.R3D_TMA=api;return api;
}
