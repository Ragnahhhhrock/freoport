/* North Mole: people fishing off the rock armour, and their cars in the sealed car park at the elbow of the mole.
   The car park outline is traced from aerial imagery; the people, their gear and the cars are invented. Coordinates are model metres.
   Uses its own random numbers so nothing else in the port changes when this file does. */
export const LOT=[[-1077,-628],[-1080.5,-645],[-1113,-680],[-1137,-705],[-1131,-714],[-1106,-704],[-1091,-699.5],[-1059,-697.5],[-1030,-699],[-1030,-697],[-1046,-682],[-1061,-661],[-1069,-640]];
export function makeNorthMole({THREE,K,GY,scene,rocks,root,put,anim}){
  let sd=1906;const R=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},pick=a=>a[Math.floor(R()*a.length)],V3=THREE.Vector3;
  const inP=(x,z)=>{let c=false;for(let i=0,j=LOT.length-1;i<LOT.length;j=i++)if((LOT[i][1]>z)!==(LOT[j][1]>z)&&x<(LOT[j][0]-LOT[i][0])*(z-LOT[i][1])/(LOT[j][1]-LOT[i][1])+LOT[i][0])c=!c;return c;};

  /* ---------- car park ---------- */
  K.flat([{r:[LOT.flat()]}],GY+.11,K.M('#6a6d70',{roughness:.95}),4);
  const cars=[],b=root(0,0);
  {const PAINT=['#e9ebea','#e9ebea','#f3f4f2','#c9cdcf','#8f979b','#3a4046','#23282c','#8c2f2b','#2d5379','#6d7f86','#b9a98a','#4d6b4f'];
   const vehicle=(x,z,ry)=>{const c=b.sub(x,.12,z,ry),k=pick(PAINT),u=R(),wheels=(e,r)=>{for(const s of[-1,1])for(const w of e){const q=c.sub(s*.8,r,w);for(const[a,l,k,n]of[[r,.24,'#1b1d1f',14],[r*.55,.27,'#9aa1a5',10]])q.put(new THREE.CylinderGeometry(a,a,l,n).rotateZ(Math.PI/2),k);}},lights=(f,r,y)=>{for(const s of[-.68,.68])c.box(s,y,f,.36,.16,.05,'#f4f1df').box(s,y,-r,.26,.24,.05,'#b3261d');};
    if(u<.36){// dual-cab ute, some with rods and an esky in the tray
      c.box(0,.42,0,1.82,.55,5,k).box(0,.97,.35,1.64,.62,1.9,'#28323a').box(0,1.56,.3,1.5,.07,1.7,k).box(0,.97,-1.6,1.55,.02,1.6,'#2a2d2f');for(const s of[-.85,.85])c.box(s,.95,-1.62,.1,.32,1.75,k);c.box(0,.95,-2.45,1.8,.32,.1,k);wheels([-1.5,1.6],.37);lights(2.52,2.52,.72);
      if(R()<.7){c.box(-.35,.98,-1.9,.65,.4,.42,'#e9eef0').box(-.35,1.38,-1.9,.68,.06,.45,pick(['#2f6fb0','#c23a2c']));for(const s of[.25,.42])c.beam([s,1.05,-2.3],[s-.1,2.6,1.3],.035,'#23262a');}}
    else if(u<.72){// wagon or four-wheel drive, a few with the tailgate up
      const h=.62+R()*.16;c.box(0,.38,0,1.84,.62,4.6,k).box(0,1,-.45,1.66,h,3.2,'#28323a').box(0,1+h,-.5,1.54,.07,2.95,k);for(const s of[-.8,.8])for(const e of[-1.9,-.5,.85])c.box(s,1,e,.09,h,.1,k);wheels([-1.4,1.42],.36);lights(2.32,2.32,.7);
      if(R()<.4)c.beam([0,1.05+h,-2],[0,1.35+h,-2.95],1.5,k,.07);if(R()<.4)for(const s of[-.6,.6])c.box(s,1.09+h,-.5,.06,.1,2.4,'#30363a');}
    else{// hatch or sedan
      const r=R()<.5?-.55:-.2;c.box(0,.3,0,1.76,.55,4.2,k).box(0,.85,r,1.56,.52,2.3,'#28323a').box(0,1.37,r,1.4,.06,1.75,k);wheels([-1.3,1.32],.32);lights(2.12,2.12,.6);}};
   // nose to the rocks along the harbour and channel edges, never touching the road or each other
   const E=[[12,11],[11,10],[10,9],[0,1],[1,2],[2,3]];
   for(const[i,j]of E){const p=LOT[i],q=LOT[j],L=Math.hypot(q[0]-p[0],q[1]-p[1]),ux=(q[0]-p[0])/L,uz=(q[1]-p[1])/L;let nx=uz,nz=-ux;if(!inP((p[0]+q[0])/2+nx,(p[1]+q[1])/2+nz)){nx=-nx;nz=-nz;}
     for(let s=1.6;s<L-1.2;s+=2.95){const a=(R()-.5)*.09,d=3+R()*.5,x=p[0]+ux*s+nx*d,z=p[1]+uz*s+nz*d,ry=Math.atan2(-nx,-nz)+a,H={x,y:z,a:Math.atan2(-nz,-nx),len:5.3,wid:2.1},c=Math.sin(ry),n=Math.cos(ry);
       if(R()<.42||cars.some(o=>hullsMeet(H,o,.35)))continue;if(![[1,1],[1,-1],[-1,1],[-1,-1],[0,0]].every(o=>{const X=x+c*o[0]*2.6+n*o[1]*1,Z=z+n*o[0]*2.6-c*o[1]*1;return inP(X,Z)&&!nearRoad(X,Z,3.2);}))continue;
       cars.push(H);vehicle(x,z,ry);}}}

  /* ---------- people on the rocks ---------- */
  const folk=[];
  {const SH=['#e0553f','#2f7fc1','#e8b92e','#3a9a5b','#d9d6cc','#7a4fa3','#ef7d2b','#37474f','#5fb0b7'],HAT=['#2b3a4a','#c9b27a','#e8e4d8','#a33a2e','#5f6d4a'],SK=['#e2b48c','#c99168','#8d5b3c','#f0c9a4'],TR=['#3b4d63','#5a5346','#2c3034','#7b7a5e'];
   // way out over open water from a rock: the average of the wet directions round it
   const sea=(x,z)=>{let u=0,v=0;for(let i=0;i<24;i++){const a=i/24*6.283,c=Math.cos(a),s=Math.sin(a);if(onWater(x+c*9,z+s*9)){u+=c;v+=s;}}const l=Math.hypot(u,v);return l>3?[u/l,v/l]:null;};
   // even entries only: phones draw every second rock
   const top=q=>q[2]+q[3]*.72,C=rocks.filter((q,i)=>i%2===0&&q[0]<-1052&&q[1]<-606&&q[1]>-866&&q[2]>.4&&top(q)>2.1&&top(q)<3.6&&Math.hypot(q[0]+1280,q[1]+845)>15).map(q=>({q,k:R()})).sort((a,c)=>a.k-c.k).map(o=>o.q);
   for(const q of C){if(folk.length>=36)break;const[x,z]=q,d=sea(x,z);if(!d)continue;
     const far=Math.hypot(x+1100,z+680),gap=folk.length%4===3?2.6:far<75?5.5:9;if(folk.some(f=>Math.hypot(f.x-x,f.z-z)<gap))continue;
     const cast=8+R()*5;if(![4,7,cast+3].every(l=>onWater(x+d[0]*l,z+d[1]*l)))continue;
     folk.push({x,z,y:top(q)+.12,d,cast,sit:R()<.24,ph:R()*6.28});}
   for(const f of folk){const g=b.sub(f.x,f.y-GY,f.z,Math.atan2(f.d[0],f.d[1])),st=f.sit,sk=pick(SK),sh=pick(SH),tr=pick(TR),shorts=R()<.5,hy=st?.48:.86;
     // the flat-topped block they stand on
     g.put(new THREE.CylinderGeometry(.85,1.15,1,7).rotateY(R()*6).scale(1,1,.9).translate(0,-.5,0),pick(['#b3ab98','#a39b88','#bfb7a3']));
     if(st){g.box(0,.3,-.18,.5,.06,.45,'#2f6b8a').box(0,.36,-.4,.5,.5,.05,'#2f6b8a');for(const s of[-.22,.22])for(const e of[-.36,0])g.box(s,0,e,.035,.3,.035,'#8b9498');}
     for(const s of[-.11,.11]){if(st)g.box(s,.36,.1,.15,.15,.5,tr).box(s,0,.33,.12,.42,.13,shorts?sk:tr);else g.box(s,.42,s*.5,.16,.46,.18,tr).box(s*1.15,.06,s*.7,.13,.38,.14,shorts?sk:tr);g.box(s*1.1,0,(st?.38:.05)+s*.6,.13,.09,.28,'#2a2624');}
     g.put(new THREE.CylinderGeometry(.21,.17,.58,8).scale(1,1,.68).translate(0,hy+.29,-.02),sh).cyl(0,hy+.56,0,.06,.1,sk,.06,6).ball(0,hy+.75,.01,.125,sk,1.15,9).cyl(0,hy+.82,.02,.21,.03,f.hat=pick(HAT),.21,10).cyl(0,hy+.84,0,.13,.1,f.hat,.11,9);
     // both hands on the rod
     f.hand=[.06,hy+.22,.36];g.beam([-.23,hy+.5,0],[-.2,hy+.24,.16],.09,sh).beam([-.2,hy+.24,.16],[.05,hy+.36,.52],.075,sk).beam([.23,hy+.5,0],[.24,hy+.2,.1],.09,sh).beam([.24,hy+.2,.1],[.06,hy+.22,.33],.075,sk);
     const t=R(),s=R()<.5?-1:1;if(t<.4)g.cyl(s*.55,0,-.2,.15,.3,pick(['#3b82c4','#f0efe9','#d8a02a']),.18,10);else if(t<.62)g.box(s*.58,0,-.2,.42,.3,.3,'#eef1f2').box(s*.58,.3,-.2,.44,.05,.32,pick(['#c23a2c','#2f6fb0']));else if(t<.78)g.box(s*.55,0,-.15,.4,.2,.22,'#3c6b4c').box(s*.55,.2,-.15,.12,.05,.04,'#222');}
  }
  put(b,'North Mole anglers and car park');

  /* rods, lines and floats: one instance per person, lifting and dipping a little as they jig */
  {const G=[],LEN=3.9,tip=[0,LEN*Math.sin(.75),LEN*Math.cos(.75)],k=new K.Kit(),bend=[[0,-.35,-.33],[0,.95,1.05],[0,1.95,2.05],[0,tip[1],tip[2]]];
   for(let i=0;i<3;i++)k.beam(bend[i],bend[i+1],[.05,.036,.024][i],'#23262a');k.cyl(0,.12,.32,.075,.14,'#c9ced1',.075,8);
   const rod=new THREE.InstancedMesh(k.geo(),K.vc,folk.length),O=new THREE.Object3D(),fl=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,8,6),K.M('#e8452f'),folk.length),lp=new Float32Array(folk.length*6),lg=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(lp,3)),ln=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({color:'#eef2f2',transparent:true,opacity:.5}));
   for(const m of[rod,fl,ln]){m.frustumCulled=false;}rod.castShadow=true;O.rotation.order='YXZ';const T=new V3();
   folk.forEach((f,i)=>{f.a=Math.atan2(f.d[0],f.d[1]);O.position.set(f.x+f.d[0]*f.cast,.04,f.z+f.d[1]*f.cast);O.rotation.set(0,0,0);O.updateMatrix();fl.setMatrixAt(i,O.matrix);});
   const pose=t=>{folk.forEach((f,i)=>{const[c,s]=[Math.cos(f.a),Math.sin(f.a)],[hx,hy,hz]=f.hand;O.position.set(f.x+c*hx+s*hz,f.y+hy,f.z-s*hx+c*hz);O.rotation.set(-.05*Math.sin(t*.9+f.ph)-.07*Math.max(0,Math.sin(t*.23+f.ph*2))**8,f.a,0);O.updateMatrix();rod.setMatrixAt(i,O.matrix);
     T.set(...tip).applyMatrix4(O.matrix);lp.set([T.x,T.y,T.z,f.x+f.d[0]*f.cast,.08,f.z+f.d[1]*f.cast],i*6);});rod.instanceMatrix.needsUpdate=true;lg.attributes.position.needsUpdate=true;};
   pose(0);anim.push(pose);const g=new THREE.Group();g.name='North Mole rods';g.add(rod,fl,ln);scene.add(g);}
  SPACE.fix('anglers',folk.map(f=>[f.x,f.z,1]));window.R3D_MOLE={folk,cars};
}
