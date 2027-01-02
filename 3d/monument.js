/* Monument Hill Memorial Reserve: the Fallen Sailors' and Soldiers' Memorial (1928), the US submariners' torpedo (1967), the periscope of HMS Tabard (1972)
   and the smaller memorials, gates, paths and planting round them. Notes and sources: tools/refs/SOURCES.md, "Monument Hill".
   Plan: OpenStreetMap, checked against Esri aerial imagery. Sizes: the Heritage Council's register entry (pillar about 14 m on a podium about 1.2 m above the drive; Donnybrook sandstone).
   Everything else is scaled off photographs. The torpedo is drawn at the published size of a US Mark 14, 6.25 m by 533 mm; the type is not stated on the memorial.
   The model's drive is a little narrower and closer in than the real one, so the podium sits 0.9 m, and the small memorials beside the drive 2 to 3.5 m, from their surveyed places to stay off it.
   Faces are named as on the memorial. In model coordinates west (towards the harbour) is -z, north +x, east +z, south -x. */
export const MON={x:811.2,z:1402.7},TORP={x:837.6,z:1374.2,a:-Math.PI*3/4},PERI={x:872.7,z:1321.8};
// the reserve, from OSM. Its trees are in trees-data.js (3d/trees.js)
const PARK=[805,1524,736,1461,691,1414,687,1410,688,1397,691,1386,730,1365,818,1316,861,1291,867,1289,885,1300,938,1329,975,1353,1007,1375,1010,1378,1009,1382,932,1437];
// Canary Island palms, each one surveyed in OSM; Norfolk Island pines from aerial imagery: x, z, height
const PALMS=[953,1367,952,1356,942,1356,942,1369,931,1367,932,1355,936,1346,929,1342,925,1354,940,1335,919,1364,913,1350,908,1361,901,1346,898,1358,892,1342,887,1353,875,1337,821,1326,822,1343,776,1354,755,1363,736,1374,716,1385,702,1402,727,1422,692,1420,701,1429,709,1437,717,1445,727,1455,749,1443,762,1434,785,1472,780,1468,793,1491,805,1500,740,1468,752,1481,763,1493,776,1505,819,1521,831,1513,843,1504,854,1496,867,1487,879,1479,890,1471,903,1462,914,1454,926,1446,938,1438,949,1430,961,1421,974,1413,985,1405,997,1396,985,1395,963,1410,928,1383,953,1388,958,1394];
const PINES=[889,1322,22,947,1344,19,979,1357,17,972,1382,20,947,1391,18,995,1375,16,924,1307,17];

export function makeMonument({small,THREE,K,GY,scene,root,put,light,text,mats}){
  const TAU=Math.PI*2,STONE='#ffffff',PEACH='#dba67f',PEACHL='#e6b792',PEACHD='#c98f69',CONC='#cfc3ac',BRONZE='#4a3a33',COPPER='#4c4a40',ROCK='#a8a08c';
  /* Donnybrook sandstone: smooth blocks from cream to gold, with the veins that show in the real stone. It is floodlit after dark, so it carries a faint light of its own */
  const TONE=['#e2c58c','#dab873','#e8d3a6','#cfa962','#e4ca92','#ead9b3','#d5af6b','#dec07f'];
  const sand=K.tex(1024,1024,(g,w)=>{const R=16,rh=w/R;for(let r=0;r<R;r++){let x=-(r%2)*70;while(x<w){const l=120+K.rnd()*150;for(const d of[0,w]){if(x+l+d>0&&x+d<w*2){}}g.fillStyle=TONE[Math.floor(K.rnd()*TONE.length)];g.fillRect(x,r*rh,l,rh);
      g.save();g.beginPath();g.rect(x,r*rh,l,rh);g.clip();for(let i=0;i<3;i++){g.strokeStyle=`rgba(${K.rnd()<.5?'160,105,35':'250,235,200'},${.08+K.rnd()*.14})`;g.lineWidth=2+K.rnd()*7;const y=r*rh+K.rnd()*rh,q=(K.rnd()-.5)*50;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l/2,y+q,x+l,y+q*.4);g.stroke();}g.restore();
      g.fillStyle='rgba(95,66,25,.34)';g.fillRect(x,r*rh,2.5,rh);x+=l;}g.fillStyle='rgba(95,66,25,.34)';g.fillRect(0,r*rh,w,2.5);}},1/7.2,1/7.2);
  mats.sand=K.M('#fff',{vertexColors:true,side:THREE.DoubleSide,roughness:.9,map:sand,emissive:'#ffcf96',emissiveMap:sand,emissiveIntensity:0});K.glow.push([mats.sand,.27]);
  const plan=(b,x,z)=>{const p=new THREE.Vector3(x,0,z).applyMatrix4(b.m);return[p.x,p.z];};
  const paveOn=(rings,c,order=4)=>K.flat(rings.map(r=>({r:[r.flat()]})),GY+.1+order*.004,K.M(c,{roughness:1}),order);
  // a bronze plate with lines of raised lettering
  const plate=(b,lines,x,y,z,w,h,o={})=>{b.bx(x-w/2-.04,x+w/2+.04,y-.04,y+h+.04,z,z+.03,o.edge||'#3c2c28','metal');const W=512,H=Math.round(512*h/w),t=K.tex(W,H,g=>{g.fillStyle=o.bg||'#6d4a44';g.fillRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle';const s=H/(lines.length+.6);lines.forEach((l,i)=>{let f=s*(l.length<5?.55:.78);g.font='700 '+f+'px Arial,sans-serif';const m=g.measureText(l).width;if(m>W*.88)f*=W*.88/m;g.font='700 '+f+'px Arial,sans-serif';g.fillStyle='rgba(0,0,0,.45)';g.fillText(l,W/2+2,s*(i+.8)+3);g.fillStyle=o.fg||'#b98d80';g.fillText(l,W/2,s*(i+.8));});});
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),K.M('#fff',{map:t,roughness:.6,metalness:.25,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.applyMatrix4(b.m.clone().multiply(new THREE.Matrix4().makeTranslation(x,y+h/2,z+.036)));m.receiveShadow=true;scene.add(m);};
  /* eight-sided copper lantern on its foot, wider at the top, with a lattice under the glass */
  const lantern=(b,x,y,z,k=1)=>{const q=b.sub(x,y,z);const n=(y0,r,h,c,r2=r,m)=>q.ngon(0,y0*k,0,r*k,h*k,c,r2*k,8,m);
    n(0,.2,.06,COPPER);n(.06,.09,.12,COPPER,.12);n(.18,.14,.17,COPPER,.33);n(.35,.36,.05,COPPER,.37);n(.4,.3,.42,'#f0dfb4',.4,'glass');for(let i=0;i<8;i++){const a=(i+.5)*TAU/8+Math.PI/8,c=Math.cos(a),s=Math.sin(a);q.beam([c*.31*k,.4*k,s*.31*k],[c*.415*k,.82*k,s*.415*k],.035*k,COPPER);}
    n(.82,.43,.06,COPPER,.52);n(.88,.52,.1,'#3d3b33',.2);n(.98,.05,.07,COPPER,.02);light(q,0,.62*k,0,5);};

  /* ---------- the memorial ---------- */
  const b=root(MON.x,MON.z),E=14.25,PY=1.2,FACES=[Math.PI,Math.PI/2,0,-Math.PI/2]; // west, north, east, south
  b.bx(-E,E,0,PY,-E,E,PEACH).bx(-E,E,PY-.02,PY+.004,-E,E,CONC,'conc');
  for(let i=-5;i<=5;i++){b.bx(i*2.4-.014,i*2.4+.014,PY,PY+.009,-E,E,'#9d937f').bx(-E,E,PY,PY+.009,i*2.4-.014,i*2.4+.014,'#9d937f');}
  // rail on low arches between square posts, from p to q ([x, z]) in whole bays
  const rail=(b,p,q,y,bays)=>{const w=b.wall(p,q,y),n=bays||Math.max(1,Math.round(w.L/1.85)),l=w.L/n;for(let i=0;i<n;i++){const x=i*l,s=new THREE.Shape(),P=.17;s.moveTo(x,0);s.lineTo(x+P,0);s.lineTo(x+P,.43);s.quadraticCurveTo(x+l/2,.86,x+l-P,.43);s.lineTo(x+l-P,0);s.lineTo(x+l,0);s.lineTo(x+l,.74);s.lineTo(x,.74);s.lineTo(x,0);w.ext(s,-.15,.3,PEACH,'plain',8);w.bx(x-.2,x+.2,0,.74,-.19,.19,PEACHL);}
    w.bx(-.12,w.L+.12,.74,.93,-.25,.25,PEACHL).bx(-.1,w.L+.1,0,.05,-.24,.24,PEACHD);};
  // round bastions at the corners: rock-faced limestone under the same rail
  const R=4.1,C0=13.4;
  for(const[sx,sz]of[[1,1],[-1,1],[-1,-1],[1,-1]]){const c=b.sub(sx*C0,0,sz*C0);c.cyl(0,0,0,R,PY-.12,ROCK,R-.04,40,'lime').cyl(0,PY-.12,0,R+.1,.12,CONC,R+.1,40,'conc');
    const a0=Math.atan2(E-C0,-4.0),a1=Math.atan2(-4.0,E-C0)+0,N=10,span=((a0-a1)%TAU+TAU)%TAU,pt=k=>{const a=a0-span*k/N;return[sx*Math.cos(a)*(R-.22),sz*Math.sin(a)*(R-.22)];};for(let k=0;k<N;k++)rail(c,pt(k),pt(k+1),PY,1);}
  for(const ry of FACES){const f=b.sub(0,0,0,ry),L='#c4bba6';
    // seven risers up from the drive between swept side walls
    for(let i=0;i<6;i++)f.bx(-2.75,2.75,0,PY*(1-(i+1)/7),E+i*.38,E+(i+1)*.38,i%2?'#bdb49f':L,'conc');
    for(const s of[-1,1]){const w=f.sub(s*3.02,0,0,-Math.PI/2),pr=[],T=[];for(let i=0;i<=10;i++){const u=i/10;T.push([E-.2+u*2.7,2.13-1.13*Math.sin(u*Math.PI/2)**1.5]);}T.push([E+3.35,.98]);pr.push([E-.2,0],...T,[E+3.35,0]);w.ext(pr,-.25,.5,PEACH);for(let i=0;i<T.length-1;i++)w.beam([T[i][0],T[i][1]+.05,0],[T[i+1][0]+.02,T[i+1][1]+.05,0],.64,PEACHL,.15);w.bx(E+2.75,E+3.42,0,.95,-.31,.31,PEACHL);
      rail(f,[s*3.05,E-.02],[s*9.3,E-.02],PY,4);
      // clipped hedge in its curved bed between the steps and the bastion
      const h=[],k=[];for(let i=0;i<=12;i++){const u=i/12,o=1.95*Math.sin(Math.PI*u)**.55;h.push([s*(3.55+u*5.2),E+.12+o*.86]);k.push([s*(3.35+u*5.6),E+.1+o+.12]);}
      f.prism([[s*3.55,E+.05],...h,[s*8.75,E+.05]],.05,.98,'#3f5a2b','dark').prism([[s*3.35,E],...k,[s*8.95,E]],0,.24,PEACHD);
      for(let i=0;i<(small?14:34);i++){const u=K.rnd(),o=1.95*Math.sin(Math.PI*u)**.55*.84*K.rnd();f.ball(s*(3.6+u*5.1),.93,E+.15+o,.2+K.rnd()*.13,['#47652f','#3b5528','#527036'][i%3],.5,6,'dark');}}
    // upper tier and the plinth of the pillar: three steps each
    for(let i=0;i<3;i++){const r=7.2+i*.36;if(ry===0||ry===Math.PI)f.bx(-r,r,PY,1.65-i*.15,0,r,i%2?'#beb5a1':L,'conc');}
    for(let i=0;i<3;i++){const r=4.1+i*.36;if(ry===0||ry===Math.PI)f.bx(-r,r,1.6,2.1-i*.15,0,r,i%2?'#c9c0ab':'#beb5a1','conc');}}
  // lantern piers at the corners of the upper tier
  for(const[sx,sz]of[[1,1],[-1,1],[-1,-1],[1,-1]]){const q=b.sub(sx*7.35,PY,sz*7.35);q.bx(-.56,.56,0,.22,-.56,.56,PEACHD).pyr(0,.22,0,1.02,1.83,PEACH,'plain',.92);
    q.bx(-.52,.52,2.05,2.16,-.52,.52,PEACHL).bx(-.61,.61,2.16,2.25,-.61,.61,PEACHL).bx(-.7,.7,2.25,2.36,-.7,.7,PEACHL).bx(-.5,.5,2.36,2.44,-.5,.5,PEACH);
    for(const ry of FACES){const g=q.sub(0,0,0,ry);g.bx(-.27,.27,.42,1.5,.46,.505,'#3f3f3a','metal').bx(-.33,.33,.36,.42,.45,.53,PEACHD).bx(-.33,.33,1.5,1.56,.45,.53,PEACHL);for(const s of[-1,1])g.bx(s*.2-.06,s*.2+.06,1.68,1.95,.44,.5,PEACHL);}
    lantern(q,0,2.44,0,1.12);}

  /* the pillar: a base with four swept corner buttresses, a tapering shaft, and a cornice that lifts over a long keystone on each face */
  const p=b.sub(0,2.1,0),S0=3.95,SH=8.6,W0=2.75,W1=2.5;
  p.bx(-1.65,1.65,0,3.7,-1.65,1.65,STONE,'sand');
  for(let k=0;k<4;k++){const q=p.sub(0,0,0,Math.PI/4+k*Math.PI/2),P=[[.8,-.45],[5.2,-.45],[5.2,1.02],[4.5,1.02]];for(let i=0;i<=14;i++){const t=(1-i/14)*Math.PI/2;P.push([4.5-2.4*Math.cos(t),2.75-1.78*Math.sin(t)]);}P.push([2.1,3.7],[.8,3.7]);q.ext(P,-.45,.9,STONE,'sand');q.bx(4.62,5.28,-.45,1.08,-.51,.51,STONE,'sand');
    q.bx(.9,2.27,3.6,3.72,-.56,.56,STONE,'sand').bx(.9,2.4,3.72,3.98,-.68,.68,STONE,'sand');}
  p.bx(-1.76,1.76,3.58,3.7,-1.76,1.76,STONE,'sand').bx(-1.9,1.9,3.7,S0,-1.9,1.9,STONE,'sand').pyr(0,S0,0,3.3,.42,STONE,'sand',W0+.02).pyr(0,S0,0,W0,SH,STONE,'sand',W1);
  const rise=x=>Math.abs(x)<.86?.25*(1+Math.cos(Math.PI*x/.86)):0,wave=(w,y0,y1)=>{const a=[],c=[];for(let i=0;i<=28;i++){const x=-w+2*w*i/28;a.push([x,y0+rise(x)]);c.push([x,y1+rise(x)]);}return a.concat(c.reverse());};
  for(const ry of[0,Math.PI/2]){const q=p.sub(0,S0+SH,0,ry);const under=[[-1.23,-.4],[1.23,-.4]];for(let i=0;i<=28;i++){const x=1.23-2.46*i/28;under.push([x,.06+rise(x)]);}
    q.ext(under,-1.23,2.46,STONE,'sand');for(const g of[q,q.sub(0,0,0,Math.PI)])g.ext(wave(1.4,-.02,.12),1.15,.25,STONE,'sand').ext(wave(1.52,.1,.2),1.15,.37,STONE,'sand').ext(wave(1.68,.2,.42),1.15,.53,STONE,'sand');} // moulded in three steps
  p.bx(-1.2,1.2,S0+SH,S0+SH+.3,-1.2,1.2,STONE,'sand');
  p.bx(-1.02,1.02,S0+SH+.3,14-.12,-1.02,1.02,'#f7e3d2','sand').bx(-1.06,1.06,13.86,14,-1.06,1.06,'#f7e3d2','sand');
  const NAMES=['','FLANDERS','PALESTINE','GALLIPOLI'];
  FACES.forEach((ry,i)=>{const f=p.sub(0,0,0,ry),e=f.sub(0,0,1.65);
    // stepped panel in the base
    for(const s of[-1,1])e.bx(Math.min(s*.98,s*1.16),Math.max(s*.98,s*1.16),0,2.95,0,.07,STONE,'sand').bx(Math.min(s*.5,s*1.16),Math.max(s*.5,s*1.16),2.95,3.6,0,.07,STONE,'sand');e.bx(-.5,.5,2.8,3.6,0,.13,STONE,'sand');
    const q=f.sub(0,S0,W0/2);q.m.multiply(new THREE.Matrix4().makeRotationX(-Math.atan((W0-W1)/2/SH)));const hw=y=>W0/2-(W0-W1)/2*y/SH;
    // corner strips and stepped head of the long panel up the shaft, and the keystone hanging through it
    for(const s of[-1,1]){q.ext([[s*hw(0),0],[s*(hw(0)-.2),0],[s*(hw(7.55)-.2),7.55],[s*hw(7.55),7.55]],-.05,.11,STONE,'sand').ext([[s*hw(7.5),7.5],[s*.28,7.72],[s*.28,8.5],[s*hw(8.5),8.5]],-.05,.11,STONE,'sand').bx(Math.min(s*.7,s*hw(7.5)),Math.max(s*.7,s*hw(7.5)),7.36,7.6,-.05,.06,STONE,'sand');}
    q.bx(-.26,.26,6.45,8.98,-.05,.24,STONE,'sand');
    if(i%2){ // north and south: the campaign carved in the base, plates below, a copper wreath on the keystone
      text(e,NAMES[i],0,2.3,.02,1.75,.3,'#9a7432',{});const W=e;for(let k=0;k<4;k++)plate(W,['•','•','•'],-.735+k*.49,.42,.0,.44,.62,{bg:'#4d3232',fg:'#5c3f3c'});
      const w=q.sub(0,6.05,.12);for(let k=0;k<26;k++){const a=Math.PI/2+.32+k*(TAU-.64)/25,x=Math.cos(a)*.56,y=Math.sin(a)*.56;w.put(new THREE.IcosahedronGeometry(.105,0).scale(1.25,.8,.8).rotateZ(a+Math.PI/2+(k%2?.5:-.5)).translate(x,y,k%2?.05:0),k%3?'#3e342c':'#5a4433','metal');}
      for(const s of[-1,1]){let P0=[0,-.56,.05];for(let k=1;k<=7;k++){const Q=[s*(.05+.05*Math.sin(k*1.4)),-.56-k*.25,.06+.03*(k%2)];w.beam(P0,Q,.1,k%2?'#3e342c':'#4d3c30',.04,'metal');P0=Q;}}
      text(w,i===1?'1914':'1919',0,.02,-.09,.6,.26,'#2e2823');}
    else{ // west and east: grille, flagstaff on its bracket
      q.bx(-.24,.2,5.35,5.92,-.02,.05,'#2f2a24','metal');for(let k=0;k<5;k++)q.bx(-.21+k*.09,-.185+k*.09,5.38,5.89,.05,.07,'#8f8778');for(let k=0;k<5;k++)q.bx(-.22,.18,5.42+k*.105,5.44+k*.105,.05,.065,'#8f8778');
      q.bx(-.2,.2,1.62,1.74,0,.34,'#2c2a27','metal').bx(-.1,.1,1.74,1.95,0,.3,'#2c2a27','metal').bx(-.2,.2,1.95,2.05,0,.34,'#2c2a27','metal').rod([0,1.8,.2],[.09,5.5,.42],.035,'#e8e3d6',8).ball(.09,5.55,.42,.06,'#c9a227');
      if(i===0){plate(e,['FALLEN','SAILORS','AND','SOLDIERS','MEMORIAL'],0,1.62,.0,1.12,1.02);plate(e,['•  •  •','• • • •','• • • •','•  •  •'],0,.58,0,.74,.62,{bg:'#4a3f3c',fg:'#6b5b56'});
        // the Australian flag, hanging in folds
        const col=(u,v)=>v<.42?(u%3===0?'#c8102e':u%3===1?'#f2f2f2':'#1c2a5e'):'#1c2a5e';for(let u=0;u<7;u++)for(let v=0;v<6;v++){const X=(u,v)=>[.11+u*.052*(1+v*.09),5.38-v*.27-u*.045-(v===6?u*.03:0),.42+(u%2?.075:-.02)*(1-.05*v)];q.face([X(u,v),X(u+1,v),X(u+1,v+1),X(u,v+1)],col(u+Math.floor(v/2),v/6),'plain');}
        for(const[u,v]of[[3,3.6],[5,4.4],[2,4.9]])q.ball(.11+u*.055,5.38-v*.27-u*.045,.5,.035,'#f4f4f4',1,5);}
      else for(let k=0;k<4;k++)plate(e,['•','•','•'],-.735+k*.49,.42,.0,.44,.62,{bg:'#4d3232',fg:'#5c3f3c'});
      if(i===2)text(e,NAMES[i],0,2.3,.02,1.75,.3,'#9a7432',{});}});
  // floodlight on the pillar from the piers
  for(const[x,z]of[[3.4,3.4],[-3.4,3.4],[-3.4,-3.4],[3.4,-3.4]])light(p,x,1,z,4);
  put(b,'Fremantle War Memorial');

  /* the forecourt: bitumen from the drive up to the podium, with the white kerb on its south side */
  // painted ground is drawn a little in front of its true depth, so the part under the podium is left out or it would show through from far away
  const under=[[-14,-2],[-14,2],[-13.4,9.6],[-16.6,13.4],[-13.4,16.6],[-9.6,13.4],[-2,14],[2,14],[9.6,13.4],[13.4,16.6],[16.6,13.4],[13.4,9.6],[14,2],[14,-2],[13.4,-9.6],[16.6,-13.4],[13.4,-16.6],[9.6,-13.4],[2,-14],[-2,-14],[-9.6,-13.4],[-13.4,-16.6],[-16.6,-13.4],[-13.4,-9.6]].flatMap(q=>plan(b,...q));
  K.flat([{r:[[788,1419,789,1391,790,1385,797,1375,809,1383,829,1385,831,1388,829,1422,815,1431,801,1430,784,1426],under]}],GY+.19,K.M('#6f7072',{roughness:.95}),6);
  const m=root(0,0),kerb=[[790.9,1388],[790.4,1396],[790.4,1412],[791,1419],[793.8,1424],[799,1427.4]];for(let i=0;i<kerb.length-1;i++)m.beam([kerb[i][0],.28,kerb[i][1]],[kerb[i+1][0],.28,kerb[i+1][1]],.26,'#eceae2',.2);
  for(const z of[1398.9,1400.6,1403.2,1404.9])m.sub(839,0,z).cyl(0,0,0,.13,.85,PEACH,.1,10).cyl(0,.85,0,.17,.1,PEACHL,.17,10).ball(0,.95,0,.13,PEACH,.6,10);put(m,'Forecourt');

  /* four pillars of the eternal flame on the lines of the paths */
  for(const[x,z]of[[775.8,1402],[843.3,1401.9],[813,1441],[809.2,1364.9]]){const q=root(x,z);q.bx(-.62,.62,0,.55,-.62,.62,'#cf9f63').bx(-.56,.56,.55,.68,-.56,.56,'#dcb27c').pyr(0,.68,0,.98,1.95,'#d9ae74','plain',.8).bx(-.46,.46,2.6,2.72,-.46,.46,'#e2bd8a').bx(-.56,.56,2.72,2.9,-.56,.56,'#e2bd8a').bx(-.4,.4,2.9,2.98,-.4,.4,'#d9ae74');
    for(const ry of FACES){const g=q.sub(0,0,0,ry);g.bx(-.22,.22,1.75,2.45,.4,.44,'#c4955c').bx(-.17,.17,1.82,2.38,.44,.45,'#e8d9ae','glass');}
    q.ngon(0,2.98,0,.3,.08,'#5b7a68',.34,8,'metal');for(let i=0;i<6;i++){const a=i*TAU/6;q.put(new THREE.ConeGeometry(.09,.34+.1*(i%2),6).rotateZ(.25).rotateY(a).translate(Math.cos(a)*.12,3.2,-Math.sin(a)*.12),i%2?'#6f9180':'#5b7a68','metal');}q.put(new THREE.ConeGeometry(.1,.55,6).translate(0,3.3,0),'#7ba08c','metal');light(q,0,2.1,0,4);put(q,'Eternal flame');}

  /* ---------- the torpedo, for the US submariners lost in the Second World War. Local x runs from tail to nose, z towards the lawn; 0 is the middle ---------- */
  {const t=root(TORP.x,TORP.z,TORP.a),L=6.25,O=-L/2,G='#959c8c',GD='#7f8778',GL='#a7ad9d',WAR='#4b2f22',Y=1.36,r=.2667,BR='#83694f',BRL='#947a5d';
   // paving: pale inside the arc, brick on the side open to the drive
   const arc=(a0,a1,r,n=26)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return[Math.cos(a)*r,Math.sin(a)*r];});
   paveOn([arc(-.18,Math.PI+.18,5.5).map(q=>plan(t,...q))],'#c6b496');paveOn([[[-5.4,-.9],[5.4,-.9],[3.6,-4.4],[-3.6,-4.4]].map(q=>plan(t,...q))],'#ab8664');
   // low curved parapet of long brown bricks round the lawn side, stepping down at its ends
   const N=30,A0=.1,A1=Math.PI-.1,rw=5.45;for(let i=0;i<N;i++){const a=A0+(A1-A0)*(i+.5)/N,l=rw*(A1-A0)/N,h=.62-.1*Math.max(0,3-Math.min(i,N-1-i));const q=t.sub(Math.cos(a)*rw,0,Math.sin(a)*rw,-a+Math.PI/2);q.bx(-l/2-.03,l/2+.03,0,h,-.17,.17,BR,'brick').bx(-l/2-.035,l/2+.035,h,h+.07,-.21,.21,BRL,'brick');}
   // plinth under the middle of the body, two posts with straps, and the box between them
   const X=s=>O+s;t.bx(X(2.02),X(4.21),0,.8,-.42,.42,BR,'brick').bx(X(1.96),X(4.27),.8,.94,-.48,.48,BRL,'brick');
   for(const s of[2.28,3.9]){t.cyl(X(s),.94,0,.062,.2,GL,.062,14,'metal').cyl(X(s),.94,0,.11,.025,GL,.11,14,'metal');t.put(new THREE.CylinderGeometry(r+.014,r+.014,.09,36,1,true).rotateZ(Math.PI/2).translate(X(s),Y,0),GL,'metal');for(const x of[-.045,.045])t.put(new THREE.TorusGeometry(r+.012,.008,6,36).rotateY(Math.PI/2).translate(X(s)+x,Y,0),'#5c6258','metal');for(const q of[-1,1]){t.bx(X(s)-.06,X(s)+.06,Y-.17,Y-.1,q*(r-.02)-.05,q*(r-.02)+.05,GL,'metal').ball(X(s)-.05,Y-.15,q*(r+.04),.013,'#c8cbbf',1,6);}}
   t.bx(X(3.02),X(3.36),.94,1.1,-.13,.13,GD,'metal');plate(t.sub(X(3.12),0,.48),['•  •  •  •  •  •','•  •  •  •'],0,.4,.0,1.1,.32,{bg:'#8a6a35',fg:'#e0c88c',edge:'#5b4522'});plate(t.sub(X(3.12),0,-.48,Math.PI),['•  •  •  •  •  •','•  •  •  •'],0,.4,.0,1.1,.32,{bg:'#8a6a35',fg:'#e0c88c',edge:'#5b4522'});
   // body, turned from its outline: [radius, metres from the tail]
   const turn=(o,c,m='plain')=>t.put(new THREE.LatheGeometry(o.map(q=>new THREE.Vector2(q[0],q[1])),40).rotateZ(-Math.PI/2).translate(O,Y,0),c,m);
   turn([[0,.1],[.05,.12],[.055,.26],[.075,.34],[.1,.5],[.135,.7],[.17,.9],[.205,1.1],[.235,1.32],[.256,1.55],[.2655,1.78],[r,1.95],[r,5.17]],G);
   turn([[r+.001,5.165],[r+.001,5.5],[.262,5.68],[.248,5.85],[.222,6],[.178,6.12],[.12,6.2],[.06,6.24],[0,6.25]],WAR,'metal');
   for(const s of[1.79,5.13])for(let i=0;i<32;i++){const a=i*TAU/32;t.ball(X(s),Y+Math.sin(a)*r,Math.cos(a)*r,.0095,s<2?'#3f423a':'#6b5a3c',1,5);}
   for(const[s,w]of[[1.8,.004],[2.62,.003],[4.75,.003],[5.17,.006]])t.put(new THREE.TorusGeometry(r+.0005,w,5,40).rotateY(Math.PI/2).translate(X(s),Y,0),'#5c6258','metal');
   for(const q of[-1,1])t.put(new THREE.SphereGeometry(.085,14,8).scale(1.15,.8,.12).translate(X(1.13),Y+.03,q*.206),'#2b1f18');t.bx(X(1.2),X(1.42),Y+.225,Y+.262,-.02,.02,GD,'metal');
   // four fins with rudders, and a pair of four-bladed screws that turned opposite ways
   for(let k=0;k<4;k++){const g=new THREE.Shape();[[.27,.03],[.6,.09],[.6,.17],[.55,.258],[.3,.258],[.27,.2]].forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));t.put(new THREE.ExtrudeGeometry(g,{depth:.014,bevelEnabled:false}).translate(0,0,-.007).rotateX(k*Math.PI/2).translate(O,Y,0),G);}
   for(const[s,d,R0,ph]of[[.19,1,.235,.4],[.06,-1,.215,0]]){t.put(new THREE.CylinderGeometry(.055,.055,.1,16).rotateZ(Math.PI/2).translate(X(s),Y,0),GL,'metal');for(let k=0;k<4;k++){const rows=[];for(let i=0;i<=6;i++){const u=i/6,rr=.045+u*(R0-.045),w=.055+.085*Math.sin(Math.PI*Math.min(1,u*.86+.1)),tw=(.95-.45*u)*d,row=[];for(let j=0;j<=4;j++){const v=(j/4-.5)*w*(u>.95?.55:1)+.02*u*u*d;row.push([X(s)+v*Math.cos(tw)*.75,rr,v*Math.sin(tw)*1.35]);}rows.push(row);}const a=k*Math.PI/2+ph;t.mesh(rows.map(w=>w.map(([x,y,z])=>[x,Y+y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a)])),k%2?'#b9b7a5':'#a9aa9a','metal');}}
   t.put(new THREE.ConeGeometry(.052,.1,16).rotateZ(Math.PI/2).translate(X(.0)+.01,Y,0),GL,'metal');
   // the green tablet at the nose end of the parapet
   t.bx(3.95,4.25,0,1.15,3.0,3.08,'#3f5b4f','metal');put(t,'US Submariners Memorial');}

  /* ---------- periscope of HMS Tabard, on stone paving under a curved wall of granite rubble ---------- */
  {const w=root(0,0),O=[[862.6,1317.2],[866.5,1315.9],[871,1316.2],[875.2,1318.6],[878,1322.4],[879.6,1327],[880.3,1331.6],[880.4,1335]],I=[[876,1334.4],[870.8,1328],[866.4,1321.6]];
   K.flat([{r:[[...O,...I].flat()]}],GY+.12,K.M('#d8ccb4',{roughness:1}),4);
   for(let i=0;i<O.length-1;i++){const h=1.5-.1*Math.abs(i-2.5),q=w.wall(O[i],O[i+1]);q.ext([[-.1,0],[q.L+.1,0],[q.L+.1,h-.06*(i%2)],[-.1,h]],-.28,.56,['#b5a892','#ac9d8a','#bcae99'][i%3],'lime');}
   const s=w.sub(PERI.x,0,PERI.z);s.cyl(0,0,0,.95,.16,'#7d7a76',.9,28).cyl(0,.16,0,.62,.42,'#5c5a58',.56,28).cyl(0,.58,0,.2,.1,'#8f959a',.2,20,'metal').cyl(0,.6,0,.125,2.7,'#b9c0c4',.125,20,'metal').cyl(0,3.3,0,.15,.12,'#99a1a6',.12,20,'metal').cyl(0,3.4,0,.095,2.6,'#c3c9cc',.09,18,'metal').cyl(0,6,0,.065,1.7,'#c3c9cc',.045,16,'metal').cyl(0,7.7,0,.05,.32,'#aab1b5',.04,14,'metal').bx(-.05,.02,7.78,7.92,-.03,.03,'#1d2a33','glass').bx(-.16,.16,1.35,1.75,-.17,.17,'#8d9499','metal');
   for(const z of[-1,1])s.rod([0,1.45,z*.12],[0,1.45,z*.42],.022,'#3a3d40',8);s.cyl(0,1.5,-.2,.06,.12,'#22262a',.05,12);put(w,'Submarine Periscope Memorial');}

  /* ---------- the smaller memorials beside the drive ---------- */
  const o=root(0,0);
  {const q=o.sub(820.5,0,1368.2);K.flat([{r:[Array.from({length:30},(_,i)=>[820.5+Math.cos(i*TAU/30)*2.8,1368.2+Math.sin(i*TAU/30)*2.8]).flat()]}],GY+.12,K.M('#a5634a',{roughness:1}),4); // Royal Australian Navy corvettes: sandstone desk, curved bench, low paired blocks
   const F=q.sub(0,0,0,Math.PI);F.ext([[-.62,0],[.62,0],[.5,1.02],[-.5,1.02]],-.35,.7,'#cf8f55').put(new THREE.BoxGeometry(1.05,.05,.72).rotateX(.3).translate(0,1.06,0),'#5a4133','metal');for(let i=0;i<12;i++){const a=Math.PI*1.12+i*Math.PI*.76/11,c=F.sub(Math.cos(a)*1.15,0,Math.sin(a)*1.15,-a+Math.PI/2);c.bx(-.17,.17,0,.45,-.22,.22,i%2?'#c98a52':'#d39a62');}
   for(let i=0;i<8;i++){const a=.35+i*(TAU*.42)/7;for(const r of[1.95,2.4])F.cyl(Math.cos(a)*r,0,Math.sin(a)*r,.17,.4,'#c78850',.17,10);}}
  /* the three desk-like memorials beside the drive, each in its own low-walled bay. Which is which: the heritage register lists them clockwise from the west (corvettes, US submariners, Royal Navy, Merchant Mariners, Royal Marines, Netherlands) */
  const s=1.75,bay=(x,z,ry,wall,cope,pave,bench)=>{const q=o.sub(x,0,z,ry);paveOn([[[-s,-s],[s,-s],[s,s],[-s,s]].map(p=>plan(q,...p))],pave);
    // a wall on three sides, its back corners cut off, with a ledge to sit on inside
    const P=[[-s,.95],[-s,-.85],[-.85,-s],[.85,-s],[s,-.85],[s,.95]],I=[[-s+.62,.75],[-s+.62,-.6],[-.6,-s+.62],[.6,-s+.62],[s-.62,-.6],[s-.62,.75]],T=[[-s+.26,.95],[-s+.26,-.74],[-.74,-s+.26],[.74,-s+.26],[s-.26,-.74],[s-.26,.95]];
    q.prism([...P,...[...T].reverse()],0,.72,wall,'lime').prism([...P,...[...T].reverse()],.72,.8,cope,'conc',.03).prism([...T,...[...I].reverse()],0,.36,wall,'lime').prism([...T,...[...I].reverse()],.36,.43,bench,'brick');return q;};
  // an anchor in the x-y plane, its ring at the top, about 1 m tall at k=1
  const anchor=(b,k,c,stock='z')=>{b.rod([0,.06*k,0],[0,.92*k,0],.032*k,c,8).put(new THREE.TorusGeometry(.07*k,.016*k,6,14).translate(0,.99*k,0),c,'metal');b.rod(stock==='z'?[0,.8*k,-.3*k]:[-.3*k,.8*k,0],stock==='z'?[0,.8*k,.3*k]:[.3*k,.8*k,0],.022*k,c,7);
    for(const s of[-1,1]){let A=[0,.05*k,0];for(let i=1;i<=5;i++){const a=i/5*1.15,B=[s*Math.sin(a)*.42*k,(.05+.42*(1-Math.cos(a)))*k,0];b.beam(A,B,.055*k,c,.045*k,'metal');A=B;}b.put(new THREE.ConeGeometry(.085*k,.2*k,4).scale(1,1,.45).rotateZ(-s*.35).translate(A[0]+s*.01*k,A[1]+.05*k,0),c,'metal');}};
  const cable=(b,P,r,c)=>{for(let i=0;i<P.length-1;i++){const[a,d]=[P[i],P[i+1]],n=Math.max(1,Math.round(Math.hypot(a[0]-d[0],a[1]-d[1],a[2]-d[2])/(r*2.6)));for(let k=0;k<n;k++){const u=(k+.5)/n;b.put(new THREE.TorusGeometry(r,r*.34,4,8).scale(1,1.35,1).rotateY(k%2?Math.PI/2:0).translate(a[0]+(d[0]-a[0])*u,a[1]+(d[1]-a[1])*u,a[2]+(d[2]-a[2])*u),c,'metal');}}};
  {const q=bay(841.2,1390.6,-Math.PI/2,'#dccfae','#e2d6b8','#c3bcae','#b98d74'),W='#f0ede6'; // Royal Navy, 1994: white rendered block, dark granite tablet lettered in gold, blue anchor on top with its chain
   q.pyr(0,0,0,.98,1.12,W,'conc',.76);for(const s of[-1,1])q.prism([[s*.4,.25],[s*.95,.02],[s*.95,-.42],[s*.36,-.42]],0,.36,W,'conc').prism([[s*.4,.29],[s*.99,.05],[s*.99,-.45],[s*.36,-.45]],.36,.43,'#b98d74','brick');
   const f=q.sub(0,.56,.443);f.m.multiply(new THREE.Matrix4().makeRotationX(-.098));plate(f,['IN','MEMORY','OF THOSE WHO SERVED','IN THE','ROYAL NAVY','FOR THE','DEFENCE OF AUSTRALIA','DURING','W.W. II','LEST WE FORGET'],0,-.42,-.01,.6,.72,{bg:'#2a1c20',fg:'#d9b55a',edge:'#c9a24c'});plate(f,['•  •  •  •','•  •  •'],0,.38,-.01,.3,.09,{bg:'#4f7f8c',fg:'#c9dde0',edge:'#3f6a76'});
   const t=q.sub(0,1.1,0);anchor(t,.95,'#1f3560');cable(t,[[0,1,0],[.1,.72,.06],[-.08,.45,.07],[.12,.2,.06],[.22,.02,.12]],.028,'#eef0ee');}
  {const q=bay(841.4,1409,-Math.PI/2,'#d9c184','#cdbb8c','#94504a','#cdbb8c'),L='#dccba2'; // Merchant Mariners, 1995: limestone block with a world map on its sloping top, three plates, a black anchor lying at its foot on red brick
   // the block is drawn side-on, so its slope faces the drive
   const g=q.sub(0,0,0,-Math.PI/2);g.ext([[-.31,0],[.31,0],[.31,.98],[-.31,1.24]],-.3,.6,L,'conc');
   const map=q.sub(0,1.115,.02);map.m.multiply(new THREE.Matrix4().makeRotationX(-Math.PI/2+.397));map.bx(-.27,.27,-.25,.25,.005,.03,'#17191b','metal');{const t=K.tex(256,236,c=>{c.fillStyle='#17191b';c.fillRect(0,0,256,236);c.fillStyle='#8f9294';for(const P of[[[20,62],[66,48],[88,70],[70,92],[58,112],[42,96]],[[66,118],[84,122],[88,146],[74,186],[66,150]],[[118,58],[140,52],[142,78],[122,84]],[[116,92],[146,90],[156,118],[140,164],[126,132],[114,112]],[[144,50],[214,46],[232,66],[212,92],[196,112],[178,96],[164,108],[150,84]],[[196,138],[222,134],[230,154],[212,168],[196,158]]]){c.beginPath();P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.fill();}c.font='700 15px Arial';c.textAlign='center';c.fillText('ALLIED MERCHANT SEAMEN',128,214);}),m=new THREE.Mesh(new THREE.PlaneGeometry(.5,.46),K.M('#fff',{map:t,roughness:.5,metalness:.3,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.applyMatrix4(map.m.clone().multiply(new THREE.Matrix4().makeTranslation(0,0,.032)));scene.add(m);}
   plate(q,['THIS MEMORIAL HAS BEEN ERECTED','TO HONOUR AND REMEMBER','OUR FELLOW MERCHANT MARINERS'],0,.66,.305,.42,.24,{bg:'#5a4630',fg:'#c9a86a',edge:'#46351f'});plate(q,['•  •  •  •','•  •  •  •  •','•  •  •'],0,.38,.305,.38,.2,{bg:'#7a2323',fg:'#d6b06e',edge:'#5b1a1a'});plate(q,['•  •  •','•  •'],0,.2,.305,.22,.12,{bg:'#7a2323',fg:'#d6b06e',edge:'#5b1a1a'});
   const a=q.sub(-.62,.07,.62);a.m.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-Math.PI/2,0,-Math.PI/2)));anchor(a,1.25,'#1b1c1e','x');cable(q,[[-.6,.05,.6],[-.62,.05,.3],[-.5,.05,.02]],.034,'#26282a');}
  {const q=bay(805.4,1441.2,Math.PI,'#d9c690','#d8bd98','#d3b795','#d8bd98'),S='#c9a68e'; // Royal Netherlands Navy, 1991: veined sandstone block under an overhanging slab of black granite, lettered in gold
   const g=q.sub(0,0,0,-Math.PI/2);g.ext([[-.33,0],[.33,0],[.33,.92],[-.33,1.12]],-.5,1,S,'conc');for(let i=0;i<9;i++)q.bx(-.49+i*.115,-.46+i*.115,.02,.9,.331,.334,i%2?'#b98f78':'#dcc0a8');
   const t=q.sub(0,1.06,0);t.m.multiply(new THREE.Matrix4().makeRotationX(.294));t.bx(-.62,.62,0,.13,-.45,.47,'#15171a','glass');{const f=t.sub(0,.13,0);f.m.multiply(new THREE.Matrix4().makeRotationX(-Math.PI/2));plate(f,['KONINKLIJKE  ⚓  MARINE','TO COMMEMORATE THE CLOSE TIES FORGED BETWEEN','THE PEOPLE OF WESTERN AUSTRALIA AND','THE ROYAL NETHERLANDS NAVY DURING WORLD WAR II'],0,-.16,-.026,.86,.34,{bg:'#15171a',fg:'#dcb860',edge:'#c9a24c'});for(const x of[-.53,.53])for(const y of[-.36,.34]){const k=f.sub(x,y-.05,.004);anchor(k,.1,'#dcb860','x');}}
   plate(q,['LEST WE FORGET','✝','•  •  •','•  •  •  •','•  •  •'],0,.36,.335,.34,.48,{bg:'#33291c',fg:'#d9b55a',edge:'#a8854a'});plate(q,['⚓','•  •'],0,.09,.335,.22,.2,{bg:'#33291c',fg:'#d9b55a',edge:'#a8854a'});}
  {const q=o.sub(837.6,0,1429.2);paveOn([[[836.4,1428],[838.8,1428],[838.8,1430.4],[836.4,1430.4]]],'#b98e84');const rk=new THREE.IcosahedronGeometry(.68,1),rp=rk.attributes.position;for(let i=0;i<rp.count;i++){const x=rp.getX(i),y=rp.getY(i),z=rp.getZ(i),k=1+.13*Math.sin(x*9+y*5)*Math.cos(z*8-y*4);rp.setXYZ(i,x*k,y*k*.92,Math.max(-.56,z*k*.95));} // rough-cut, with a flat face for the plate
   q.bx(-.85,.85,0,.16,-.85,.85,'#b88980').bx(-.66,.66,.16,.34,-.66,.66,'#a97a72').put(rk.translate(0,.86,0),'#b5857b').bx(-.24,.24,.68,.98,-.6,-.5,'#7d6236','metal');} // Royal Marines: pink granite boulder

  /* gates: granite piers at the three entrances, the one on Swanbourne Street with its arch and lantern */
  const pier=(x,z,h=2.5,w=.8)=>{if(nearRoad(x,z,w/2+.25))return;const q=o.sub(x,0,z,-.62);q.bx(-w/2-.08,w/2+.08,0,.3,-w/2-.08,w/2+.08,'#9b9890','ash').pyr(0,.3,0,w,h-.6,'#aaa79e','ash',w*.88).bx(-w*.36,w*.36,h-.3,h,-w*.36,w*.36,'#a19e95','ash').bx(-w*.4,w*.4,h,h+.06,-w*.4,w*.4,'#5b7a68','metal').bx(-.2,.2,1.1,1.6,w*.43,w*.5,'#6b5233','metal');};
  pier(926,1427.2);pier(929.6,1426.8);{const q=o.sub(927.8,0,1427,.1);let A=null;for(let i=0;i<=12;i++){const a=Math.PI*i/12,B=[-Math.cos(a)*1.55,2.55+Math.sin(a)*.75,0];if(A)q.beam(A,B,.05,'#23272a').beam([A[0],A[1]-.18,0],[B[0],B[1]-.18,0],.04,'#23272a');A=B;}lantern(q,0,2.35,0,.55);}
  pier(744.6,1461.8);pier(737.4,1452.2);pier(966.6,1352.4);pier(967.6,1364.6);

  /* paths, the round flower bed on the south side, and the low rendered wall along the streets */
  const way=(P,w=2.2)=>{const L=[],Rr=[];P.forEach((c,i)=>{const a=P[Math.max(0,i-1)],d=P[Math.min(P.length-1,i+1)],l=Math.hypot(d[0]-a[0],d[1]-a[1]),nx=-(d[1]-a[1])/l*w/2,nz=(d[0]-a[0])/l*w/2;L.push([c[0]+nx,c[1]+nz]);Rr.unshift([c[0]-nx,c[1]-nz]);});return L.concat(Rr);};
  const ring=Array.from({length:24},(_,i)=>[739+Math.cos(i*TAU/24)*6.6,1404+Math.sin(i*TAU/24)*6.6]);
  paveOn([way([[838.4,1401.9],[859,1401]],4),way([[859,1401],[871,1405],[892,1409],[912,1417],[925.8,1425]]),way([[859,1401],[869,1397],[887,1392],[901,1385],[914,1375],[923,1368]]),way([[923,1369],[927,1425.4]]),way([[927.8,1425.5],[930.6,1431.5],[934.5,1437]],3),way([[780,1402.6],[745,1404]]),way([[733,1405],[702,1408],[690,1413]]),way([[740,1410],[744,1429],[746.4,1445]]),way([[813.4,1439],[814.6,1452],[814,1474],[809,1501],[802,1522]]),way([[751,1457],[775,1464],[787,1466],[790,1477],[798,1493],[805.6,1510]]),way([[815,1343],[837,1317],[874,1295]],2)],'#8d8980',4);
  K.flat([{r:[ring.flat(),ring.map(q=>[739+(q[0]-739)*.6,1404+(q[1]-1404)*.6]).flat()]}],GY+.12,K.M('#8d8980',{roughness:1}),4);
  {const q=o.sub(739,0,1404);q.cyl(0,0,0,4.3,.22,'#c9b48f',4.3,28).cyl(0,.22,0,4,.12,'#5b4a34',3.8,28,'dark');for(let i=0;i<(small?40:110);i++){const a=K.rnd()*TAU,r=Math.sqrt(K.rnd())*3.7;q.ball(Math.cos(a)*r,.42,Math.sin(a)*r,.18+K.rnd()*.14,['#4f7038','#c9433f','#5b7a40','#e7a4ac','#46652f','#f0e4d2'][i%6],.8,5,'dark');}}
  for(let i=0;i<PARK.length;i+=2){const a=[PARK[i],PARK[i+1]],j=(i+2)%PARK.length,c=[PARK[j],PARK[j+1]],l=Math.hypot(c[0]-a[0],c[1]-a[1]),n=Math.ceil(l/3);for(let k=0;k<n;k++){const P=[a[0]+(c[0]-a[0])*k/n,a[1]+(c[1]-a[1])*k/n],Q=[a[0]+(c[0]-a[0])*(k+1)/n,a[1]+(c[1]-a[1])*(k+1)/n],M=[(P[0]+Q[0])/2,(P[1]+Q[1])/2];
    if([P,Q,M].some(v=>nearRoad(v[0],v[1],2.6)||inBld(v[0],v[1])||Math.hypot(v[0]-932,v[1]-1436)<4||Math.hypot(v[0]-803,v[1]-1523)<4||Math.hypot(v[0]-689,v[1]-1412)<2||Math.hypot(v[0]-875,v[1]-1294)<2))continue;const w=o.wall(P,Q);w.bx(-.03,w.L+.03,0,.42,-.16,.16,'#d8a878').bx(-.03,w.L+.03,.42,.5,-.21,.21,'#e2b98d');}}
  put(o,'Monument Hill grounds');

  /* planting. The heritage listing gives palms, Norfolk Island pines and peppermints for the reserve, so the crowns that trees-data.js could only guess at become peppermints, and the surveyed palms and pines take the place of whatever it has on the same spot */
  const own=[];for(let i=0;i<PALMS.length;i+=2){const x=PALMS[i],z=PALMS[i+1],k=.9+K.rnd()*.3;if(nearRoad(x,z,.7)||inBld(x,z))continue;own.push([x,z]);K.plant('palm',x,z,3.3*k,Math.max(10.1,9.2*k));}
  for(let i=0;i<PINES.length;i+=3){const[x,z,h]=PINES.slice(i,i+3);if(nearRoad(x,z,1)||inBld(x,z))continue;own.push([x,z]);K.plant('norfolk',x,z,nearRoad(x,z,h/4.2)?2:h/5.4,h);}
  (K.replant=K.replant||[]).push((k,x,z)=>!inPoly(x,z,PARK)?k:own.some(q=>Math.hypot(q[0]-x,q[1]-z)<(k==='palm'?5:3.4))?null:k==='shrub'||k==='palm'||k==='norfolk'||nearRoad(x,z,6)?k:'peppermint');
}
