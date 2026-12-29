import {GANG} from './deckfolk.js?v=1';
import {makeLandmarks,REPLACED} from './landmarks.js?v=13';
import {inReserve,RESERVE_PINES,RESERVE_TREES} from './monument.js?v=1';
/* Everything that does not move: water, land, streets, 3,500 buildings, the photo-based landmarks, quays, bridges, lighthouses and trees. */
import {makeYards} from './yards.js?v=1';
import {lift} from './terrain.js?v=2';
import {makeStreetLights} from './streetlights.js?v=1';
import {notchLand,makeFerryPort} from './ferryport.js?v=2';
export function makeStructures({small,THREE,K,GY,rec,of,one,scene,V3,terrain}){
  const {M,tex,Kit,inst,flat,glow,vc,rnd,pick,lampMat,glass,shapeOf,sign}=K,lamps=[],wetMats=[],anim=[];
  const add=(...o)=>o.forEach(m=>scene.add(m)),lamp=(x,y,z,r,t='warm',a=1)=>lamps.push([x,y,z,r,t,a]),lp=(a,b,t)=>a+(b-a)*t;
  const BL=of('bluff'),blTop=BL.length?Math.max(...BL.map(b=>b.z)):0,gy=(x,z)=>BL.some(b=>b.z===blTop&&inPoly(x,z,b.r[0]))?GY+blTop:GY;
  const noise=(a,b,n=5000,sc=60)=>tex(512,512,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.fillStyle=b;g.globalAlpha=rnd()*.2;const s=1+rnd()*5;g.fillRect(rnd()*w,rnd()*h,s,s);}},1/sc,1/sc);
  const wet=(m,r)=>{wetMats.push([m,r]);return K.portLit(m);};
  /* water: one flat colour, no waves or animation */
  const seaMat=new THREE.MeshPhysicalMaterial({color:'#28667a',roughness:.46,metalness:0,specularIntensity:.4,envMapIntensity:.9});
  {const m=new THREE.Mesh(new THREE.CircleGeometry(16000,64).rotateX(-Math.PI/2),seaMat);m.receiveShadow=true;m.userData.fixed=true;add(m);}
  {const g=new THREE.ExtrudeGeometry(of('land').map(o=>shapeOf(notchLand(o.r))),{depth:GY+5,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,-5,0);const top=wet(M('#fff',{map:noise('#a9a189','#938b73')}),1),m=new THREE.Mesh(g,[top,M('#8f8879',{roughness:.95})]);m.receiveShadow=true;add(m,terrain.skirt(top));}
  {const g=new THREE.ExtrudeGeometry(of('pier').map(o=>shapeOf(o.r)),{depth:.5,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,1.1,0);const m=new THREE.Mesh(g,M('#93836d',{roughness:1}));m.castShadow=m.receiveShadow=true;add(m);}
  flat(of('ind').map(o=>({...o,r:notchLand(o.r)})),GY+.05,wet(M('#fff',{map:noise('#96948c','#84827b',7000)}),.95),1);
  flat(of('sand'),GY+.07,M('#dccb9f',{roughness:1}),2);
  flat(of('park'),GY+.09,M('#fff',{map:noise('#74904f','#5d7a3c',7000,40),roughness:1}),3);
  flat(of('lot'),GY+.11,wet(M('#6a6d70'),.95),4);
  flat(of('kerb'),GY+.16,wet(M('#b9b4a6'),.95),5);
  flat(of('ballast'),GY+.18,M('#8d8273',{roughness:1}),6);
  flat(of('road'),GY+.2,wet(M('#4a4d51'),.92),7);
  flat(of('sleep'),GY+.24,M('#6d6054',{roughness:1}),8);
  flat(of('rails'),GY+.3,M('#a59e94',{roughness:.35,metalness:.7}),9);
  {const L=one('dash').v,g=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),mt=M('#e9e6d8',{polygonOffset:true,polygonOffsetFactor:-12,polygonOffsetUnits:-36});const m=inst(g,mt,L.map(q=>({x:(q[0]+q[2])/2,y:GY+.24,z:(q[1]+q[3])/2,a:-Math.atan2(q[3]-q[1],q[2]-q[0]),sx:Math.hypot(q[2]-q[0],q[3]-q[1]),sz:.16})),false);m.renderOrder=10;add(m);}

  /* ---------- quays: concrete cope, timber fenders, bollards, crane rails, straddle lanes ---------- */
  {const k=new Kit(),inW=(x,z)=>onWater(x,z);
    const edge=(x0,x1,z,s)=>{for(let x=x0;x<x1;x+=6){if(!inW(x+3,z+s*3)||inW(x+3,z-s*3))continue;k.box(x+3,GY-.9,z-s*.5,6,1.05,1.2,'#c6c0ae');k.box(x+3,-.6,z+s*.25,.45,2.6,.5,'#4d4032');k.box(x+5.8,-.6,z+s*.25,.45,2.6,.5,'#4d4032');}
      for(let x=x0+7;x<x1;x+=21){if(!inW(x,z+s*3)||inW(x,z-s*3))continue;k.box(x,-.1,z+s*.9,2.2,2.1,1.1,'#1f2226');k.cyl(x+9,GY+.1,z-s*1.3,.32,.55,'#d2a024',.42,10).cyl(x+9,GY+.6,z-s*1.3,.5,.18,'#d2a024',.5,10);}};
    edge(64,1352,QN,1);edge(78,1163,QS,-1);
    for(const z of[QN-3.4,QN-27.4]){k.box(710,GY+.06,z,1270,.14,.9,'#77746c');k.box(710,GY+.16,z,1270,.1,.14,'#b9b2a6');}
    for(const z of[QN-33,QN-37,QN-41])for(let x=95;x<1335;x+=10)k.box(x,GY+.07,z,5,.04,.2,'#e8dfa8');
    // one-way arrows for the yard trucks (LOOPS in map/index.html)
    for(const[x,z,d]of yardArrows()){k.box(x,GY+.22,z-d*.6,.3,.04,4.2,'#e9e6da');for(const s of[-1,1])k.box(x+s*.5,GY+.22,z+d*1.75,.3,.04,1.7,'#e9e6da',-s*d*.64);}
    k.box(44,GY+.1,QN-258,56,.08,36,'#55585a'); // where the yard trucks turn round
    k.box(710,GY+.07,QN-1.9,1270,.05,.22,'#e6c23a');add(k.mesh());}

  /* ---------- general buildings ---------- */
  {const facade=lit=>tex(256,256,(g,w,h)=>{g.fillStyle=lit?'#000':'#fff';g.fillRect(0,0,w,h);if(!lit){for(let i=0;i<900;i++){g.fillStyle='rgba(120,110,95,'+rnd()*.07+')';g.fillRect(rnd()*w,rnd()*h,6,2);}}
      for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*64+18,y=j*64+15,t=(i*3+j*5)%4;if(!lit){g.fillStyle='rgba(0,0,0,.16)';g.fillRect(x-3,y-3,34,41);g.fillStyle='#ece7dc';g.fillRect(x-2,y-2,32,38);g.fillStyle=['#3d4d5b','#46586a','#384652','#50626f'][t];g.fillRect(x,y,28,33);g.fillStyle='rgba(190,212,226,.5)';g.fillRect(x,y,28,8);g.fillStyle='#ece7dc';g.fillRect(x+13,y,2,33);g.fillRect(x-3,y+35,34,3);}else if(t<2){g.fillStyle=t?'#ffcf8a':'#ffe0ae';g.fillRect(x,y,28,33);}}},1/14,1/13);
   const wp=[],wn=[],wu=[],wc=[],rp=[],rn=[],rc=[],Q=new THREE.Color(),a=new V3(),b=new V3(),n=new V3();
   const quad=(P,N,U,q,uv)=>{n.copy(a.subVectors(q[1],q[0])).cross(b.subVectors(q[2],q[0])).normalize();for(const i of q.length>3?[0,1,2,0,2,3]:[0,1,2]){P.push(q[i].x,q[i].y,q[i].z);N.push(n.x,n.y,n.z);if(U)U.push(...uv[i]);}};
   const ctr=r=>{let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<r.length;i+=2){x0=Math.min(x0,r[i]);x1=Math.max(x1,r[i]);y0=Math.min(y0,r[i+1]);y1=Math.max(y1,r[i+1]);}return[x0,x1,y0,y1];};
   for(const o of of('bld')){{const c=ctr(o.r[0]);if(REPLACED.some(q=>q[0]>c[0]&&q[0]<c[1]&&q[1]>c[2]&&q[1]<c[3]&&inPoly(q[0],q[1],o.r[0])))continue;}const pit=!!o.o;let f=pit?o.o:o.r[0].slice();const N=f.length/2;let A=0;for(let i=0;i<N;i++){const j=(i+1)%N;A+=f[2*i]*f[2*j+1]-f[2*j]*f[2*i+1];}
     if(A>0){const q=[];for(let i=N-1;i>=0;i--)q.push(f[2*i],f[2*i+1]);f=q;}
     const wd=pit?Math.min(Math.hypot(f[2]-f[0],f[3]-f[1]),Math.hypot(f[4]-f[2],f[5]-f[3])):0,rh=pit?Math.min(wd*.3,4.5):0,v0=wp.length;let u=0;
     // on a slope the floor is level, a little above the middle of its plot, and the walls run down to the lowest corner
     let lo=1e9,hi=-1e9,av=0;for(let i=0;i<N;i++){const q=lift(f[2*i],f[2*i+1]);lo=Math.min(lo,q);hi=Math.max(hi,q);av+=q/N;}const fl=GY+av+(hi-av)*.35,bs=Math.min(fl,GY+lo)-.4,h=fl+Math.max(3,o.h-rh*.6);
     for(let i=0;i<N;i++){const j=(i+1)%N,x0=f[2*i],z0=f[2*i+1],x1=f[2*j],z1=f[2*j+1],l=Math.hypot(x1-x0,z1-z0);quad(wp,wn,wu,[new V3(x0,bs,z0),new V3(x1,bs,z1),new V3(x1,h,z1),new V3(x0,h,z0)],[[u,Math.min(0,bs+.4-fl)],[u+l,Math.min(0,bs+.4-fl)],[u+l,h-fl],[u,h-fl]]);u+=l;}
     Q.set(o.w);for(let i=v0;i<wp.length;i+=3)wc.push(Q.r,Q.g,Q.b);const r0=rp.length;
     Q.set(pit?(o.h>=11?'#aeb4b6':pick(['#a4573d','#8f4a38','#7d8488','#9aa1a3','#75716a','#b06a4a','#8b9296'])):o.t);
     if(pit){const p=[0,1,2,3].map(i=>new V3(f[2*i],h,f[2*i+1])),al=p[0].distanceTo(p[1])>p[1].distanceTo(p[2]),q=al?p:[p[1],p[2],p[3],p[0]],hip=o.h<9?.34:.02,m1=q[3].clone().lerp(q[0],.5),m2=q[1].clone().lerp(q[2],.5),L=m1.distanceTo(m2)||1,t=Math.min(.45,hip*wd/L),r1=m1.clone().lerp(m2,t),r2=m2.clone().lerp(m1,t);r1.y=r2.y=h+rh;
       quad(rp,rn,null,[q[0],q[1],r2,r1]);quad(rp,rn,null,[q[2],q[3],r1,r2]);quad(rp,rn,null,[q[1],q[2],r2]);quad(rp,rn,null,[q[3],q[0],r1]);}
     else{const pts=[];for(let i=N-1;i>=0;i--)pts.push(new THREE.Vector2(f[2*i],-f[2*i+1]));if(THREE.ShapeUtils.isClockWise(pts))pts.reverse();for(const t of THREE.ShapeUtils.triangulateShape(pts,[]))quad(rp,rn,null,t.map(i=>new V3(pts[i].x,h,-pts[i].y)));
       // parapet line and a plant box on bigger flat roofs
       if(o.h>9&&Math.abs(A)>900){let cx=0,cz=0;for(let i=0;i<N;i++){cx+=f[2*i]/N;cz+=f[2*i+1]/N;}if(inPoly(cx,cz,f)){const s=3,y=h+2.4,c=[[-s,-s],[s,-s],[s,s],[-s,s]].map(e=>[cx+e[0],cz+e[1]]);for(let i=0;i<4;i++){const j=(i+1)%4;quad(rp,rn,null,[new V3(c[j][0],h,c[j][1]),new V3(c[i][0],h,c[i][1]),new V3(c[i][0],y,c[i][1]),new V3(c[j][0],y,c[j][1])]);}quad(rp,rn,null,[3,2,1,0].map(i=>new V3(c[i][0],y,c[i][1])));}}}
     for(let i=r0;i<rp.length;i+=3)rc.push(Q.r,Q.g,Q.b);}
   const mk=(p,nn,c,u,mat)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));if(u)g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));const m=new THREE.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.userData.fixed=true;add(m);};
   const wm=M('#fff',{vertexColors:true,map:facade(),emissiveMap:facade(true),emissive:'#ffcf8a',emissiveIntensity:0,side:THREE.DoubleSide,roughness:.85});glow.push([wm,.95]);
   mk(wp,wn,wc,wu,wm);mk(rp,rn,rc,null,M('#fff',{vertexColors:true,roughness:.8,side:THREE.DoubleSide}));}

  /* ---------- landmarks modelled from photos for the first version, baked to a mesh by tools/3d ---------- */
  {const v=landmarks.byteLength/20,pos=new Float32Array(landmarks,0,v*3),nr=new Int8Array(landmarks,v*12,v*4),cl=new Uint8Array(landmarks,v*16,v*4),lit=[[],[]];
   const P=[[],[]],N=[[],[]],C=[[],[]],q=new THREE.Color();
   for(let j=0;j<v;j++){const i=j%3===1?j+1:j%3===2?j-1:j,s=cl[i*4+3]?1:0;P[s].push(pos[i*3],pos[i*3+2]+GY,pos[i*3+1]);N[s].push(nr[i*4]/127,nr[i*4+2]/127,nr[i*4+1]/127);q.setRGB(cl[i*4]/255,cl[i*4+1]/255,cl[i*4+2]/255,THREE.SRGBColorSpace);C[s].push(q.r,q.g,q.b);}
   [0,1].forEach(s=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P[s],3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N[s],3));g.setAttribute('color',new THREE.Float32BufferAttribute(C[s],3));
     const mt=M('#fff',{vertexColors:true,side:THREE.DoubleSide,roughness:s?.2:.8,metalness:s?.2:0});if(s){mt.emissive.set('#ffd08a');mt.emissiveIntensity=0;glow.push([mt,1]);}const m=new THREE.Mesh(g,mt);m.castShadow=!s;m.receiveShadow=true;add(m);});
   for(const t of one('text').v){const q=t.q.map(p=>new V3(p[0],p[2]+GY,p[1])),w=q[0].distanceTo(q[1]),h=q[0].distanceTo(q[3]);
     // up runs along the quad, outwards is the stored normal, so the lettering always reads the right way round
     const ez=new V3(t.o[0],t.o[2],t.o[1]).normalize(),ey=new V3().subVectors(q[3],q[0]);if(ey.y<0)ey.negate();ey.addScaledVector(ez,-ey.dot(ez)).normalize();const ex=new V3().crossVectors(ey,ez),m=sign(t.s,w*.9,h*.8,t.c),c=q[0].clone().add(q[1]).add(q[2]).add(q[3]).multiplyScalar(.25);m.matrixAutoUpdate=false;m.matrix.makeBasis(ex,ey,ez).setPosition(c);add(m);}
   for(const l of one('lamps').v)lamp(l[0],l[2]+GY,l[1],Math.min(11,2.5+l[3]*.11),l[4],Math.min(1,l[5]));}

  /* ---------- helper: a building laid out on its own long axis (x = along, z = across, +z = the water side) ---------- */
  const frame=(o,fn)=>{const q=o.o,p=[0,1,2,3].map(i=>[q[2*i],q[2*i+1]]),d1=Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1]),d2=Math.hypot(p[2][0]-p[1][0],p[2][1]-p[1][1]),i=d1>=d2?0:1,e=p[i],f=p[i+1];let a=Math.atan2(f[1]-e[1],f[0]-e[0]);const w=Math.max(d1,d2),h=Math.min(d1,d2),cx=(p[0][0]+p[2][0])/2,cz=(p[0][1]+p[2][1])/2;
    let sa=0,sb=0;for(let d=6;d<70;d+=6){if(onWater(cx-Math.sin(a)*(h/2+d),cz+Math.cos(a)*(h/2+d)))sa++;if(onWater(cx+Math.sin(a)*(h/2+d),cz-Math.cos(a)*(h/2+d)))sb++;}if(sb>sa)a+=Math.PI;
    const g=new THREE.Group();g.position.set(cx,GY,cz);g.rotation.y=-a;const L=(x,y,z,r,t,k)=>{const c=Math.cos(a),s=Math.sin(a);lamp(cx+x*c-z*s,GY+y,cz+x*s+z*c,r,t,k);};fn(g,w,h,L);add(g);};
  const named=n=>of('spec').filter(b=>b.n===n);
  /* timber-framed transit sheds: parallel gables, ridge vents, translucent strips, big sliding doors */
  const shed=(o,s)=>frame(o,(g,w,h,L)=>{const k=new Kit(),gl=new Kit(),n=s.n||1,bw=h/n,E=s.e||6.2,rh=bw*.2,ov=.7;
    k.box(0,0,0,w,E,h,s.wall);k.box(0,0,0,w+.12,1.1,h+.12,s.base);
    for(let i=0;i<n;i++){const z0=-h/2+i*bw,z1=z0+bw,zm=(z0+z1)/2;
      for(const e of[-1,1]){k.face([[e*w/2,E,z0],[e*w/2,E,z1],[e*w/2,E+rh,zm]],s.gable||s.wall);if(s.letter&&i===0){const m=sign(s.letter,2.4,2.4,s.wall==='#a9bfa5'?'#2d3a33':'#f2f4ec');m.position.set(e*(w/2+.1),E-1+(s.raise?-1:.8),z0+bw*.2);m.rotation.y=e*Math.PI/2;g.add(m);}k.box(e*(w/2+.08),0,zm,.16,4.4,Math.min(6,bw*.4),s.door);k.box(e*(w/2+.06),E*.98,zm,.14,1.1,1.8,s.trim);}
      k.skin([[-w/2-ov,E-.1,z0-(i?0:ov)],[w/2+ov,E-.1,z0-(i?0:ov)]],[[-w/2-ov,E+rh,zm],[w/2+ov,E+rh,zm]],s.roof);k.skin([[-w/2-ov,E+rh,zm],[w/2+ov,E+rh,zm]],[[-w/2-ov,E-.1,z1+(i<n-1?0:ov)],[w/2+ov,E-.1,z1+(i<n-1?0:ov)]],s.roof);
      const dy=rh/(bw/2);for(let x=-w/2+5;x<w/2-3;x+=9)for(const e of[-1,1]){const za=zm+e*bw*.14,zb=zm+e*bw*.36,y=z=>E+rh-Math.abs(z-zm)*dy+.06;k.face([[x,y(za),za],[x+1.5,y(za),za],[x+1.5,y(zb),zb],[x,y(zb),zb]],s.sky||'#c3cdca');}
      k.box(0,E+rh-.15,zm,w*.86,.55,1.1,s.vent||s.roof);for(let x=-w/2+10;x<w/2-6;x+=22)k.cyl(x,E+rh+.3,zm,.42,.8,'#c5cbcd',.42,10).cyl(x,E+rh+1.1,zm,.6,.35,'#d8dcdd',.2,10);}
    const bay=s.bay||7.2,nb=Math.floor((w-3)/bay);for(let i=0;i<nb;i++){const x=(i-(nb-1)/2)*bay;for(const e of[-1,1]){const z=e*(h/2+.06);k.box(x,0,z,bay*.62,4.1,.14,s.trim);k.box(x,.1,z+e*.05,bay*.56,3.85,.14,i%3===1?s.door2||s.door:s.door);k.box(x-bay/2,0,z,.32,E,.2,s.post||s.trim);gl.box(x,4.5,z,bay*.6,1,.1,'#fff');}}
    // cross-gabled lofts that stand above the ridge
    if(s.raise)for(const x of[-w*.3,-w*.3+9,w*.33]){k.box(x,E,-bw*.5,7,rh+1.6,bw*.85,s.gable);for(const e of[-1,1])k.face([[x,E+rh+3.4,-bw*.5-bw*.45],[x,E+rh+3.4,-bw*.5+bw*.45],[x+e*4,E+rh+1.5,-bw*.5+bw*.45],[x+e*4,E+rh+1.5,-bw*.5-bw*.45]],s.roof);for(const z of[-bw*.925,-bw*.075])k.face([[x-3.5,E+rh+1.6,z],[x+3.5,E+rh+1.6,z],[x,E+rh+3.3,z]],s.gable);}
    if(s.deck){k.box(0,.05,h/2+s.deck/2,w,.35,s.deck,'#9d8a70');k.skin([[-w/2,4.6,h/2],[w/2,4.6,h/2]],[[-w/2,3.8,h/2+s.deck],[w/2,3.8,h/2+s.deck]],'#eef0ec');for(let x=-w/2;x<=w/2+.1;x+=w/Math.round(w/5))k.beam([x,.3,h/2+s.deck-.3],[x,3.8,h/2+s.deck-.3],.22,'#b58c5a');}
    g.add(k.mesh(),gl.mesh(glass));if(s.sign){const m=sign(s.sign,Math.min(w*.5,s.sign.length*1.5),2.2,s.ink||'#2c4a6b');m.position.set(0,E+rh*.55+.5,h/2-bw*.24);m.rotation.x=-Math.PI/2+Math.atan2(rh,bw/2);g.add(m);}
    for(let x=-w/2+8;x<w/2;x+=24)for(const e of[-1,1])L(x,4.6,e*(h/2+.6),5);});
  named('B Shed').forEach(o=>shed(o,{n:1,e:5.6,wall:'#c3cdb2',base:'#93a187',roof:'#e6eaea',trim:'#7f9273',door:'#aebb9d',door2:'#d8b54a',bay:6}));
  /* B Shed ends: two raised cross-gables at each end with slatted fronts and a yellow B panel, and the glazed bay with its row of sail fins facing the ferry landing */
  named('B Shed').forEach(o=>frame(o,(g,w,h,L)=>{const k=new Kit(),gl=new Kit(),z=h/2+.35;for(const s of[-1,1])for(const u of[8.5,16]){const x=s*(w/2-u),E=6.1,R=11.3,q=3.1;
      k.skin([[x-q,E,-z],[x,R,-z]],[[x-q,E,z],[x,R,z]],'#f3f5f4').skin([[x,R,-z],[x+q,E,-z]],[[x,R,z],[x+q,E,z]],'#8ba6bd');for(const e of[-1,1]){k.face([[x-q+.2,4.6,e*(z-.25)],[x+q-.2,4.6,e*(z-.25)],[x+q-.2,E,e*(z-.25)],[x,R-.3,e*(z-.25)],[x-q+.2,E,e*(z-.25)]],'#8d9a9c');for(let i=-2.4;i<=2.4;i+=.6)k.box(x+i,4.7,e*(z-.18),.14,5.9-Math.abs(i)*1.75,.08,'#6f7c7f');if(u===16){k.box(x,5,e*(z-.1),1.5,3.6,.1,'#e0ab22');const t=sign('B',1.2,1.4,'#23282a');t.position.set(x,6.9,e*(z-.02));if(e<0)t.rotation.y=Math.PI;g.add(t);}}}
    const x=-w/2-.1;gl.box(x,.5,0,.2,4,h-3,'#fff');for(let i=-h/2+1.5;i<h/2-1;i+=2.4)k.box(x-.1,0,i,.18,5,.18,'#22272a');k.box(x-.1,4.7,0,.3,.35,h-2.4,'#22272a');for(let i=0;i<4;i++){const a=-h/2+2.4+i*(h-4.8)/3;k.face([[x+4,5.8,a-2.4],[x-2,5,a-2.6],[x-1.6,7.3,a+1.6],[x+4,6.6,a+2.2]],'#f4f3ee');}g.add(k.mesh(),gl.mesh(glass));}));
  named('C Shed').forEach(o=>shed(o,{n:2,e:6,wall:'#e9e2cd',base:'#b2a88f',roof:'#cfd4d3',trim:'#9b6a4d',door:'#c7b994',door2:'#7f8f92'}));
  named('D Shed').forEach(o=>shed(o,{n:2,e:6,wall:'#e6dfca',base:'#aaa089',roof:'#c9cfce',trim:'#8c6b52',door:'#bfb18d',door2:'#87989a'}));
  named('E Shed Markets').forEach(o=>shed(o,{n:3,e:5.6,wall:'#c3d3bf',base:'#a9c2a8',roof:'#b9c0bb',trim:'#4f8262',door:'#e3e6da',door2:'#8fae92',gable:'#7ba086',letter:'E',sign:'E SHED MARKETS',ink:'#2f5a45'}));

  /* Fremantle Passenger Terminal (1960): tan cargo doors at wharf level, a full-length promenade deck, a glazed upper hall with a blue fascia and a taller central hall */
  named('Fremantle Passenger Terminal').forEach(o=>frame(o,(g,w,h,L)=>{const k=new Kit(),gl=new Kit(),n=Math.round(w/8),b=w/n,U=h-7;
    k.box(0,0,0,w,5.4,h,'#ddd3bd');k.box(0,5.4,0,w+1.2,.45,h+1.2,'#ece8dc');
    for(let i=0;i<n;i++){const x=(i-(n-1)/2)*b;for(const e of[-1,1]){k.box(x,.1,e*(h/2+.05),b*.8,4.3,.2,i%4===2?'#b8653a':'#b99355');k.box(x+b/2,0,e*(h/2+.1),.5,5.4,.4,'#e9e3d3');for(let q=1;q<4;q++)k.box(x-b*.4+q*b*.2,.1,e*(h/2+.17),.09,4.3,.1,'#8d6f3f');}}
    const z=-1.4;k.box(0,5.85,z,w-6,4.6,U,'#e6dcc6');for(const e of[-1,1]){gl.box(0,7.7,z+e*(U/2+.05),w-8,2.1,.12,'#fff');for(let i=0;i<=n*2;i++){const x=-w/2+4+i*(w-8)/(n*2);k.box(x,6,z+e*(U/2+.1),.16,4.3,.16,'#e9ecec');}k.box(0,5.9,z+e*(U/2+.08),w-8,1.6,.12,'#7fa3b8');}
    k.box(0,10.45,z,w-4,.7,U+2.4,'#2f74a8');k.box(0,11.15,z,w-4.6,.25,U+1.8,'#c9cfd1');
    k.box(0,5.85,z,46,8.6,U+1.2,'#e2d4b6');for(const e of[-1,1]){gl.box(0,8.2,z+e*(U/2+.7),36,5,.12,'#fff');for(let x=-18;x<=18;x+=2.4)k.box(x,8,z+e*(U/2+.8),.18,5.4,.2,'#cfd6d9');for(const q of[-21.4,21.4])k.box(q,5.85,z+e*(U/2+.75),2,8.6,.3,'#c67a45');}k.box(0,14.45,z,48,.6,U+3,'#2f74a8').box(0,15.05,z,47.2,.2,U+2.2,'#c9cfd1');
    // the rail along the promenade stops either side of the cruise gangway (deckfolk.js)
    const gx=(GANG.x-g.position.x)*Math.cos(g.rotation.y),ga=gx-1.6,gb=gx+1.6;for(let x=-w/2;x<=w/2;x+=2.4)for(const e of[-1,1])if(e<0||x<ga||x>gb)k.box(x,5.85,e*(h/2+.4),.08,1.1,.08,'#f2f3f1');k.box(0,6.9,-h/2-.4,w,.1,.1,'#f2f3f1').box((ga-w/2)/2,6.9,h/2+.4,ga+w/2,.1,.1,'#f2f3f1').box((gb+w/2)/2,6.9,h/2+.4,w/2-gb,.1,.1,'#f2f3f1');for(const x of[ga,gb])k.box(x,5.85,h/2+.4,.08,1.1,.08,'#f2f3f1');
    k.box(0,3.9,-h/2-1.9,22,.4,3.2,'#ece8dc').box(0,0,-h/2-.1,21,4.9,.5,'#d8d6cc');gl.box(0,.3,-h/2-.4,19.6,3.5,.2,'#fff');for(let x=-9.8;x<=9.8;x+=1.96)k.box(x,0,-h/2-.5,.14,4,.16,'#e9ecec');for(const x of[-10.6,-5.3,0,5.3,10.6])k.box(x,0,-h/2-3.2,.25,3.9,.25,'#4a5a66');for(let i=-3;i<=3;i++)k.cyl(i*6,11.4,z,.05,7,'#e8eaea',.05,6);
    g.add(k.mesh(),gl.mesh(glass));const s=sign('FREMANTLE PASSENGER TERMINAL',26,1.5,'#ffffff',{bg:'#2b5f96'});s.position.set(0,5.1,-h/2-3.6);s.rotation.y=Math.PI;g.add(s);const s2=sign('FREMANTLE',18,2,'#2b5f96');s2.position.set(0,12.9,z+U/2+1.5);g.add(s2);
    for(let x=-w/2+6;x<w/2;x+=16)for(const e of[-1,1])L(x,5,e*(h/2+.9),5.5);}));

  /* Round House (1831): twelve-sided limestone gaol around an open courtyard, on its bluff at Arthur Head, with the signal mast and time ball */
  {const B=of('bluff'),top=B.length?Math.max(...B.map(b=>b.z)):0;
   if(B.length){const c1=['#b9a67c','#ad9a70','#c2b088','#7f8d55'],lv=[...new Set(B.map(b=>b.z))].sort((a,b)=>a-b);lv.forEach((z,i)=>{const nx=lv[i+1]===undefined?null:lv[i+1];if(nx===null)return;const g=new THREE.ExtrudeGeometry(B.filter(b=>b.z===z).map(o=>shapeOf(o.r)),{depth:nx-z,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,GY+z,0);const m=new THREE.Mesh(g,[i===lv.length-2?M('#fff',{map:noise('#8f9468','#6f7a4c',6000,30),roughness:1}):M('#fff',{map:noise('#a39a7c','#77734f',6000,20),roughness:1}),M('#fff',{map:noise(['#b8ac90','#aea285','#bdb298'][i%3],'#6f654c',9000,14),roughness:1})]);m.castShadow=m.receiveShadow=true;add(m);});}
   }
  /* WA Maritime Museum (Cox Howlett + Bailey Woodland, 2002): a low upturned hull over the entrance runs into a 34 m sail of lapped white aluminium,
     with a zinc wall behind, standing over the harbour on raked concrete piers. Plan corners follow the surveyed footprint. */
  {const k=new Kit(),gl=new Kit(),W='#f1f3f2',W2='#e3e7e7',bi=(c,s,q)=>[lp(lp(c[0][0],c[1][0],q),lp(c[3][0],c[2][0],q),s),lp(lp(c[0][1],c[1][1],q),lp(c[3][1],c[2][1],q),s)];
   // corners: [south-west start, north-east start, north-east end, south-west end], s runs from the entrance to the sea
   const lo=[[-442,320],[-421,281],[-465,249],[-494,263]],hi=[[-496,263],[-466,247],[-491,216],[-515,208]];
   const lowY=(s,q)=>{const e=lp(8+9*s,7.4+2.2*s,q),r=9.6+16.5*(1-Math.pow(1-clamp(s,0,1),1.7));return GY+e+(r-e)*Math.pow(Math.sin(Math.PI*clamp(q*.96+.02,0,1)),.75);};
   const NS=22,NQ=16;for(let i=0;i<NS;i++){const s0=-.07+i/NS*1.1,s1=-.07+(i+1)/NS*1.1,a=[],b=[],c=[],d=[];for(let j=0;j<=NQ;j++){const q=-.05+j/NQ*1.1,p=bi(lo,s0,q),r=bi(lo,s1,q);a.push([p[0],lowY(s0,q),p[1]]);b.push([r[0],lowY(s1,q),r[1]]);c.push([p[0],lowY(s0,q)-.7,p[1]]);d.push([r[0],lowY(s1,q)-.7,r[1]]);}k.skin(a,b,W,false);k.skin(d,c,'#cfd4d3',false);if(!i)k.skin(c,a,W2);k.skin([a[0],b[0]],[c[0],d[0]],W2);k.skin([a[NQ],b[NQ]],[c[NQ],d[NQ]],W2);}
   // walls under the hull: concrete and glass at the entrance, ribbed panels along the sides
   const wall=(C,s0,q0,s1,q1,n,yt,fn)=>{for(let i=0;i<n;i++){const a=bi(C,lp(s0,s1,i/n),lp(q0,q1,i/n)),b=bi(C,lp(s0,s1,(i+1)/n),lp(q0,q1,(i+1)/n)),ya=yt(lp(s0,s1,i/n),lp(q0,q1,i/n)),yb=yt(lp(s0,s1,(i+1)/n),lp(q0,q1,(i+1)/n));fn(i,a,b,ya,yb);}};
   const under=(s,q)=>lowY(s,q)-.7;
   wall(lo,.05,.06,.05,.94,14,under,(i,a,b,ya,yb)=>{const gls=i>7&&i<12;(gls?gl:k).face([[a[0],GY,a[1]],[b[0],GY,b[1]],[b[0],yb,b[1]],[a[0],ya,a[1]]],i%2?'#b8b09c':'#c2baa6');if(i%2===0){const e=bi(lo,-.02,lp(.06,.94,i/14));k.beam([e[0],GY,e[1]],[e[0],under(-.02,lp(.06,.94,i/14)),e[1]],.34,'#7d3b34');}});
   wall(lo,.05,.94,.98,.94,16,under,(i,a,b,ya,yb)=>{(i%3===1?gl:k).face([[a[0],GY,a[1]],[b[0],GY,b[1]],[b[0],yb,b[1]],[a[0],ya,a[1]]],i%2?'#dfe3e2':'#e9ecea');});
   wall(lo,.05,.06,.98,.06,16,under,(i,a,b,ya,yb)=>k.face([[a[0],GY,a[1]],[b[0],GY,b[1]],[b[0],yb,b[1]],[a[0],ya,a[1]]],i%2?'#9ba4a8':'#a7b0b3'));
   {const e=bi(lo,-.03,-.02);k.beam([e[0],GY,e[1]],[e[0]-1.2,GY+7,e[1]+.6],1.5,'#dedbd0',2.6);}
   // the sail
   const E0=9.5,top=s=>GY+E0+24.6*Math.sqrt(Math.max(0,1-Math.pow((s-.3)/.735,2))),NR=26,NL=26;
   const sail=(s,t,lap)=>{const th=t*Math.PI/2,q=.13+(.9+lap)*Math.pow(Math.cos(th),.82),p=bi(hi,s,q);return[p[0],GY+E0-.4+(top(s)-GY-E0+.4)*Math.pow(Math.sin(th),.92),p[1]];};
   for(let r=0;r<NR;r++){const a=[],b=[],c=[];for(let i=0;i<=NL;i++){const s=i/NL;a.push(sail(s,r/NR,.02));b.push(sail(s,(r+1)/NR,0));c.push(sail(s,r/NR,0));}k.skin(b,a,W,true);k.skin(c,a,'#c6cccc',true);}
   for(const e of[0,1]){const pts=[];for(let r=0;r<=NR;r++)pts.push(sail(e,r/NR,0));const c=bi(hi,e,0);pts.push([c[0],GY+7.5,c[1]]);(e?gl:k).face(pts,'#d9dedd');if(e)for(let r=3;r<NR;r+=4){const p=sail(1,r/NR,.01);k.beam([c[0],p[1],c[1]],p,.25,'#6d767b');}}
   // soffit, glazed base and raked piers
   {const q=[bi(hi,0,0),bi(hi,0,1),bi(hi,1,1),bi(hi,1,0)];k.face(q.map((p,i)=>[p[0],GY+(i===0||i===3?7.6:9.2),p[1]]),'#b8bdbb');const i2=[bi(hi,0,.14),bi(hi,0,.84),bi(hi,.86,.8),bi(hi,.86,.2)];for(let i=0;i<4;i++){const a=i2[i],b=i2[(i+1)%4];gl.face([[a[0],GY+1,a[1]],[b[0],GY+1,b[1]],[b[0],GY+9,b[1]],[a[0],GY+9,a[1]]],'#fff');k.face([[a[0],-3,a[1]],[b[0],-3,b[1]],[b[0],GY+1,b[1]],[a[0],GY+1,a[1]]],'#a29a88');for(let j=1;j<9;j++){const x=lp(a[0],b[0],j/9),z=lp(a[1],b[1],j/9);k.beam([x,GY+1,z],[x,GY+9,z],.18,'#e6eaea');}}}
   for(const[q0,q1,n]of[[.94,1.07,6],[.05,-.07,6]])for(let i=0;i<n;i++){const s=.06+i*.9/(n-1),a=bi(hi,s,q0),b=bi(hi,s+.035,q1);k.beam([a[0],GY+8.8,a[1]],[b[0],-2.5,b[1]],1.15,'#d5cfba',2.2);k.beam([a[0],GY+9.3,a[1]],[lp(a[0],b[0],.16),GY+7.2,lp(a[1],b[1],.16)],1.5,'#3c4144',2.5);}
   {const a=bi(hi,.98,.2),b=bi(hi,.98,.8),dx=hi[3][0]-hi[0][0],dz=hi[3][1]-hi[0][1],l=Math.hypot(dx,dz),c=[(a[0]+b[0])/2+dx/l*14,(a[1]+b[1])/2+dz/l*14];k.face([[a[0],GY+9.4,a[1]],[b[0],GY+9.4,b[1]],[c[0],GY+11.6,c[1]]],'#33393d');k.beam([(a[0]+b[0])/2,GY+9.2,(a[1]+b[1])/2],[c[0],GY+11.4,c[1]],.5,'#2a2f33');}
   add(k.mesh(),gl.mesh(glass));const s=sign('Western Australian Maritime Museum',20,1.4,'#33414c');const p0=bi(lo,.02,.2),p1=bi(lo,.02,.75);s.position.set((p0[0]+p1[0])/2,GY+6.6,(p0[1]+p1[1])/2);s.rotation.y=-Math.atan2(p1[1]-p0[1],p1[0]-p0[0]);add(s);
   for(let i=0;i<5;i++){const e=bi(hi,.1+i*.2,1.02);lamp(e[0],GY+8.4,e[1],6,'warm',.9);const f=bi(lo,-.03,.1+i*.2);lamp(f[0],GY+6.4,f[1],5);}}

  /* two old level-luffing dock cranes by the slipways, as seen behind the museum */
  {const k=new Kit();let n=0;for(let z=262;z<345&&n<2;z+=4)for(let x=-560;x<-498&&n<2;x+=4){let ok=true;for(let a=-6;a<=6&&ok;a+=3)for(let b=-6;b<=6;b+=3)if(onWater(x+a,z+b)||inBld(x+a,z+b)||nearRoad(x+a,z+b,1)||Math.abs(x+a+530)<8.5){ok=false;break;}if(!ok||(n&&Math.hypot(x-k.lx,z-k.lz)<17))continue;k.lx=x;k.lz=z;n++;
     const c=n===1?'#4a4441':'#3f4346',ru=n===1?'#a5673a':'#5a4a40',leg=(a,b,y)=>[x+a*lp(3,1.7,y/13),GY+y,z+b*lp(3,1.7,y/13)];for(const a of[-1,1])for(const b of[-1,1]){k.beam(leg(a,b,0),leg(a,b,13),.5,c);k.box(x+a*3,GY,z+b*3,1.4,.7,.8,'#6a4a38');}
     for(let i=0;i<4;i++){const y0=3.6+i*2.35,y1=y0+2.35;for(const e of[-1,1]){k.beam(leg(-1,e,y0),leg(1,e,y1),.2,c).beam(leg(1,e,y0),leg(-1,e,y1),.2,c).beam(leg(e,-1,y0),leg(e,1,y1),.2,c).beam(leg(e,1,y0),leg(e,-1,y1),.2,c).beam(leg(-1,e,y0),leg(1,e,y0),.24,i?c:ru).beam(leg(e,-1,y0),leg(e,1,y0),.24,i?c:ru);}}
     k.box(x,GY+13,z,5.2,.35,5.2,c).cyl(x,GY+13.3,z,1.9,.7,'#3a3532',1.9,18).box(x+.6,GY+14,z,5.2,3,3.2,'#6b655f').box(x+.6,GY+17,z,5.6,.25,3.6,'#4a4643').box(x-1.6,GY+15.4,z+1.9,1.7,2,1.3,'#8a8680').box(x-1.6,GY+16,z+2.56,1.4,.9,.06,'#26313a');for(const e of[-1,1])for(let i=0;i<5;i++)k.box(x-1.4+i,GY+15.2,z+e*1.62,.6,.7,.06,'#2d3338');if(n===1)k.box(x+.6,GY+12,z+2.7,5.4,1,.1,'#dfe2dd');
     for(const s of[-.9,.9]){k.beam([x-2,GY+15.5,z+s],[x-13,GY+34,z+s*.3],.28,c);k.beam([x-2.2,GY+18,z+s],[x-13,GY+35,z+s*.3],.2,c);}for(let i=0;i<9;i++)for(const s of[-1,1]){const p=q=>[x-2-q*11/9,GY+15.5+q*18.5/9,z+s*(.9-q*.067)],r=q=>[x-2.2-q*10.8/9,GY+18+q*17/9,z+s*(.9-q*.067)];k.beam(p(i),r(i+1),.12,c).beam(p(i),r(i),.1,c);}
     k.beam([x+1,GY+17,z],[x+1,GY+24,z],.4,c);k.beam([x+1,GY+24,z],[x-13,GY+35,z],.1,c);k.beam([x-13,GY+34,z],[x-13,GY+22,z],.08,'#222');}
   if(n)add(k.mesh());}

  /* ---------- bridges ---------- */
  {const k=new Kit(),run=(g,fn)=>{const L=Math.hypot(g.N[0]-g.S[0],g.N[1]-g.S[1]),ex=(g.N[0]-g.S[0])/L,ez=(g.N[1]-g.S[1])/L;fn((u,v,y)=>[g.S[0]+ex*u-ez*v,y,g.S[1]+ez*u+ex*v],g.L||L,-Math.atan2(ez,ex));};
   const strip=(at,us,v0,v1,y,c)=>k.skin(us.map(u=>at(u,v0,y(u))),us.map(u=>at(u,v1,y(u))),c);
   // Walyalup Bridge (opened 1 November 2026): extradosed, four 36 m towers in pairs, eight stays each way from every tower into deep edge beams
   run(WALY,(at,L,ry)=>{const g=WALY,p=g.piers,top=u=>GY+(u<0?lp(g.hGnd,g.hEnd,(u+g.aS)/g.aS):u>L?lp(g.hEnd,g.hGnd,(u-L)/g.aN):u<p[0]?lp(g.hEnd,11.2,u/p[0]):u>p[1]?lp(11.2,g.hEnd,(u-p[1])/(L-p[1])):11.2),us=[];for(let u=-g.aS;u<L+g.aN;u+=u<0||u>L-2?2.75:4.6)us.push(u);us.push(L+g.aN);const W=g.W/2,low=u=>Math.max(GY-1,top(u)-(u>=0&&u<=L?2.6:9));
     strip(at,us,-W+2.2,W-2.2,u=>top(u)-1.1,'#b7b4aa');strip(at,us,-W+5.2,W-5.2,u=>top(u)+.05,'#43474b');
     for(const e of[-1,1]){const a=e*W,b=e*(W-2.3);strip(at,us,b,e*(W-5.2),u=>top(u)+.18,e<0?'#b9574f':'#d9c794');for(let i=0;i<us.length-1;i++){const f=at(us[i],e*(W-.25),top(us[i])+1.1),g2=at(us[i+1],e*(W-.25),top(us[i+1])+1.1),up=q=>[q[0],q[1]+1.15,q[2]];k.beam(up(f),up(g2),.08,'#6d777b');for(let j=0;j<4;j++){const m=f.map((c,z)=>c+(g2[z]-c)*j/4);k.beam(m,up(m),.045,'#6d777b');}}k.skin(us.map(u=>at(u,a,top(u)+1.1)),us.map(u=>at(u,a,low(u))),'#e2dfd5');k.skin(us.map(u=>at(u,b,top(u)+1.1)),us.map(u=>at(u,b,low(u))),'#cfcbc0');strip(at,us,a,b,u=>top(u)+1.1,'#ebe8de');strip(at,us,a,b,low,'#a9a59a');k.skin(us.map(u=>at(u,e*(W-5.2),top(u)+.95)),us.map(u=>at(u,e*(W-5.2),top(u))),'#d8d5ca');
       for(let i=0;i<us.length-1;i++){const q=at(us[i],a,0),r=at(us[i],a+e*.03,0);k.beam([r[0],top(us[i])+1,r[2]],[r[0],Math.max(low(us[i]),GY),r[2]],.1,'#b5b1a6');}
       for(const u of p){const q=at(u,e*(W-1.15),0);k.box(q[0],-4,q[2],11,5.2,8,'#b4b0a5',ry);k.box(q[0],1.2,q[2],5.2,top(u)-2.6-1.2,3.4,'#d8d4c8',ry);
         const ty=36,b0=top(u)+1,vv=e*(W-1.15);for(const[du,wd,y1]of[[-.95,.75,ty],[.95,.75,ty],[0,1.2,ty-2.2]]){const c=at(u+du,vv,0);k.box(c[0],b0-1.6,c[2],wd,y1-b0+1.6,du?1.5:1.05,du?'#dcd9ce':'#b3b0a5',ry);}k.box(q[0],b0-1.6,q[2],3.4,2.4,2.3,'#d3d0c4',ry);k.box(q[0],ty-2.9,q[2],2.7,.5,1.5,'#cfccc1',ry);lamp(q[0],ty+.5,q[2],4,'red',.9);
         for(let i=0;i<8;i++)for(const s of[-1,1]){const du=u+s*(11+i*5.1);if(du<3||du>L-3)continue;const f=at(u+s*.8,e*(W-1.15),18.5+i*2.1),t=at(du,e*(W-1.15),top(du)+1.1);k.beam(f,t,.2,'#f7f7f3');const a2=[t[0]+(f[0]-t[0])*.09,t[1]+(f[1]-t[1])*.09,t[2]+(f[2]-t[2])*.09];k.beam(t,a2,.62,'#eceeed');}}
       for(let u=10;u<L;u+=26){const q=at(u,e*(W-5),0);k.beam([q[0],top(u),q[2]],[q[0],top(u)+9,q[2]],.16,'#8a9298');lamp(q[0],top(u)+9,q[2],6);}}
     for(let u=4;u<L-4;u+=8){const a=at(u,0,top(u)+.08),b=at(u+3,0,top(u+3)+.08);k.beam(a,b,.16,'#ecead9',.04);}});
   // Stirling Bridge (1974): seven spans on paired columns, twin box beams that get shallower to the north
   run(STIR,(at,L,ry)=>{const sof=u=>GY+lp(12.5,7.5,u/L),dep=u=>lp(3.4,1.8,u/L),top=u=>sof(u)+dep(u),us=[];for(let u=0;u<L;u+=8)us.push(u);us.push(L);const W=STIR.W/2;
     strip(at,us,-W,W,top,'#4a4d51');for(const e of[-1,1]){k.skin(us.map(u=>at(u,e*W,top(u)+.9)),us.map(u=>at(u,e*W,top(u)-.45)),'#d6d2c5');strip(at,us,e*W,e*(W-.35),u=>top(u)+.9,'#e2dfd3');strip(at,us,e*W,e*(W-2.6),u=>top(u)-.45,'#a7a397');const c=e*4.8;for(const s of[-1,1])k.skin(us.map(u=>at(u,c+s*3,top(u)-.45)),us.map(u=>at(u,c+s*2.2,sof(u))),'#bfbbae');strip(at,us,c-2.2,c+2.2,sof,'#a39f93');
       for(const u of STIR.piers){const q=at(u,c,0);{const T=sof(u),B0=.8,c4=(y,a,d)=>[[-a,-d],[a,-d],[a,d],[-a,d]].map(z=>at(u+z[0],c+z[1],y)),lo=c4(B0,.85,.8),hi=c4(T,.95,2.1);for(let i=0;i<4;i++)k.face([lo[i],lo[(i+1)%4],hi[(i+1)%4],hi[i]],i%2?'#c9c5b8':'#b9b5a8');if(e>0){const m=at(u,0,0);k.box(m[0],-3,m[2],4.2,3.9,16,'#aeaa9d',ry);}}}}
     for(const u of[0,L]){const q=at(u,0,0);k.box(q[0],GY-1,q[2],3,top(u)-GY+.4,STIR.W,'#b9b4a5',ry);}});
   // Fremantle Railway Bridge (1964): blue steel plate girders on two-legged concrete piers with haunched heads, single masts either side, fender barges below
   run(RAILB,(at,L,ry)=>{const b=GY+8,t=GY+10.2,W=RAILB.W/2,us=[0,L],f=y=>()=>y,BL='#3b82ad',n=RAILB.spans.length,A=RAILB.A,sp=(L-2*A)/n;strip(at,us,-W,W,f(t),'#7f7768');
     for(const e of[-1,1]){const g=e*(W-1.3);k.skin(us.map(u=>at(u,g,t-.35)),us.map(u=>at(u,g,b)),BL);strip(at,us,g-.45,g+.45,f(b),'#2f6c93');k.beam(at(0,g+e*.3,b+.06),at(L,g+e*.3,b+.06),.5,BL,.14);k.beam(at(0,g+e*.3,t-.42),at(L,g+e*.3,t-.42),.5,'#5c9cc0',.14);for(let u=2;u<L;u+=2.6)k.beam(at(u,g+e*.12,t-.4),at(u,g+e*.12,b),.12,'#34769e');
       k.beam(at(0,e*(W-.1),t-.05),at(L,e*(W-.1),t-.05),.25,'#c3beb0',.4);for(let u=2.6;u<L;u+=5.2)k.beam(at(u,g,b+1.2),at(u,e*(W-.1),t-.2),.12,'#34769e');k.beam(at(0,e*W,t+1.2),at(L,e*W,t+1.2),.07,'#aab1b3');k.beam(at(0,e*W,t+.7),at(L,e*W,t+.7),.05,'#aab1b3');for(let u=0;u<L;u+=2.6)k.beam(at(u,e*W,t),at(u,e*W,t+1.2),.06,'#aab1b3');}
     strip(at,us,-W+1.3,W-1.3,f(b+.9),'#4b5a60');for(const v of[-2.4,2.4])for(const o of[-.72,.72])k.beam(at(0,v+o,t+.2),at(L,v+o,t+.2),.14,'#b9b1a5');for(let u=1;u<L;u+=1.4)for(const v of[-2.4,2.4])k.beam(at(u,v-1.25,t+.08),at(u,v+1.25,t+.08),.24,'#6b5d50',.12);
     for(let i=1;i<n;i++){const u=A+sp*i,q=at(u,0,0);for(const e of[-1,1]){const c=at(u,e*3.1,0);k.box(c[0],0,c[2],1.7,b-1.5,2,'#c9c5b6',ry);k.beam([c[0],b-3.4,c[2]],at(u,e*1.1,b-1.2),1.5,'#c1bdae',.9);k.beam([c[0],b-2.8,c[2]],at(u,e*(W-.4),b-.9),1.5,'#c1bdae',.8);}k.box(q[0],b-1.6,q[2],2.1,1.35,W*2-.6,'#d2cebf',ry);for(const e of[-1,1]){const c=at(u,e*(W-1.3),0);k.box(c[0],b-.25,c[2],1,.25,.9,'#6d7274',ry);}k.box(q[0],-3,q[2],4.4,4.1,W*2+1,'#b9a98a',ry);k.box(q[0],-3,q[2],4.6,3.3,W*2+1.2,'#5e5a50',ry);
       if(i===3||i===4)for(const e of[-1,1]){const d=at(u,e*(W+8),0);k.box(d[0],-1,d[2],9,2.2,3.4,'#8f959a',ry);k.box(d[0],1.2,d[2],9.2,.25,3.6,'#b9bdbd',ry);}
       const e=i%2?1:-1;for(const s of[e]){const m=at(u,s*(W+.35),0);k.beam([m[0],b-1,m[2]],[m[0],t+7.8,m[2]],.34,'#a7a89f');k.beam(at(u,s*(W-1.3),b-.2),[m[0],b-.2,m[2]],.3,'#a7a89f');k.beam([m[0],t+7.1,m[2]],at(u,-s*3.2,t+7.5),.13,'#8a9396');k.beam([m[0],t+7.8,m[2]],at(u,-s*1,t+7.35),.05,'#8a9396');for(const v of[-2.4,2.4])k.beam(at(u,v,t+7.3),at(u,v,t+6),.05,'#8a9396');}}
     for(const v of[-2.4,2.4]){k.beam(at(0,v,t+6),at(L,v,t+6),.05,'#2a2d30');k.beam(at(0,v,t+7),at(L,v,t+7),.045,'#2a2d30');}for(const u of[0,L]){const q=at(u,0,0);k.box(q[0],GY-1,q[2],3,t-GY+.6,W*2,'#a7a396',ry);}});
   {const m=k.mesh(M('#fff',{vertexColors:true,roughness:.8,side:THREE.DoubleSide}));m.userData.fixed=true;add(m);}}

  /* ---------- mole lighthouses: 1900s cast-iron towers, red to the north, green to the south ---------- */
  const lights=[];[[-1280,-845,'#b8322a','red'],[-972,-145,'#2f7d50','green']].forEach(([x,z,c,t])=>{const k=new Kit(),gl=new Kit(),w='#efede4';
    k.cyl(x,GY-.6,z,5.4,1.1,'#bdb8aa',5.2,24).cyl(x,GY+.5,z,2.75,1.3,w,2.65,28).cyl(x,GY+1.8,z,2.6,9.6,c,1.72,32);for(const y of[4.6,7.4,10])k.cyl(x,GY+y,z,2.63-y*.083,.16,w,2.62-y*.083,28);
    k.cyl(x,GY+11.4,z,1.75,.9,c,2.6,28).cyl(x,GY+12.3,z,2.75,.2,w,2.75,28);for(let i=0;i<16;i++){const a=i/16*6.283;k.beam([x+Math.cos(a)*2.65,GY+12.5,z+Math.sin(a)*2.65],[x+Math.cos(a)*2.65,GY+13.5,z+Math.sin(a)*2.65],.06,w);k.beam([x+Math.cos(a)*2.65,GY+13.5,z+Math.sin(a)*2.65],[x+Math.cos(a+.3927)*2.65,GY+13.5,z+Math.sin(a+.3927)*2.65],.07,w);}
    k.cyl(x,GY+12.5,z,1.5,1,w,1.5,24);gl.cyl(x,GY+13.5,z,1.38,1.9,'#fff',1.38,20);for(let i=0;i<10;i++){const a=i/10*6.283,b=a+.42;k.beam([x+Math.cos(a)*1.4,GY+13.5,z+Math.sin(a)*1.4],[x+Math.cos(b)*1.4,GY+15.4,z+Math.sin(b)*1.4],.06,w);}
    k.cyl(x,GY+15.4,z,1.75,.2,w,1.7,24).ball(x,GY+15.6,z,1.55,w,.62,20).cyl(x,GY+16.4,z,.28,.7,w,.28,10).ball(x,GY+17.2,z,.38,w).beam([x,GY+17.3,z],[x,GY+19,z],.06,'#cfd2d0');
    for(const y of[3.6,6.6,9.4])k.beam([x+2.72-.0917*(y-1.8),GY+y,z],[x+2.72-.0917*(y-.7),GY+y+1.1,z],.7,w,.12).beam([x+2.8-.0917*(y-1.65),GY+y+.15,z],[x+2.8-.0917*(y-.85),GY+y+.95,z],.44,'#33424d',.06);k.box(x+2.6,GY+.5,z,.6,2.3,1.2,w);
    for(let i=0;i<28;i++){const a=i/28*6.283;k.beam([x+Math.cos(a)*5,GY+.4,z+Math.sin(a)*5],[x+Math.cos(a)*5,GY+1.6,z+Math.sin(a)*5],.08,c);}
    k.cyl(x,GY+.5,z,2.78,1.35,t==='red'?w:c,2.68,28);for(let i=0;i<3;i++)k.box(x+3+i*.35,GY+.5,z,.4,.6-i*.2,1.5,'#9c4a34');k.box(x+2.72,GY+.6,z,.2,2.1,1.05,t==='red'?w:'#e9d9a6');for(let i=0;i<8;i++){const a=i/8*6.283;k.beam([x+Math.cos(a)*1.95,GY+10.8,z+Math.sin(a)*1.95],[x+Math.cos(a)*2.7,GY+12.2,z+Math.sin(a)*2.7],.12,c);}k.cyl(x,GY+17.6,z,.08,.9,w,.03,6).box(x+.25,GY+18.2,z,.7,.3,.05,t==='red'?'#c23b30':'#3aa06a');
    if(t==='green'){k.box(x+1.2,GY,z,6.4,2.3,5.4,'#e6d6a2').box(x+1.2,GY+2.3,z,6.7,.2,5.7,'#d3c28d').box(x+4.45,GY,z+.9,.1,1.9,1.4,'#2f8f55');}else{for(const q of[-2.6,0,2.6])k.box(x+1,GY+.3,z+5+q*.9+2.6,.16,4.2,.16,'#dfe2e2');k.box(x+1.1,GY+3,z+7.6,.12,2.6,6.4,'#e9ecec');k.box(x+1.2,GY+3.1,z+7.6,.06,2.4,6.2,'#f8f9f8');}
    add(k.mesh(),gl.mesh(glass));lights.push([lamps.length,t]);lamp(x,GY+14.4,z,34,t,1.2);});

  /* ---------- Ferris wheel on the Esplanade ---------- */
  {const w=one('WH'),k=new Kit(),r=new Kit(),N=16,g=new THREE.Group(),rot=new THREE.Group();g.position.set(w.x,GY,w.y);g.rotation.y=-w.a;rot.position.y=w.zc;
   for(const z of[-2.6,2.6]){for(const s of[-7.5,7.5])k.beam([s,0,z*1.7],[0,w.zc,z],.55,'#e3e7e9');k.beam([-5,5.8,z*1.55],[5,5.8,z*1.55],.3,'#e3e7e9');}k.box(0,0,0,17,.6,12,'#9aa1a5').add(new THREE.CylinderGeometry(1.1,1.1,7,18).rotateX(Math.PI/2).translate(0,w.zc,0),'#c23d2a');
   for(const z of[-1.7,1.7])for(let i=0;i<48;i++){const a=i/48*6.283,b=(i+1)/48*6.283;r.beam([Math.cos(a)*w.R,Math.sin(a)*w.R,z],[Math.cos(b)*w.R,Math.sin(b)*w.R,z],.22,'#eef1f2');if(i%3===0)r.beam([0,0,z],[Math.cos(a)*w.R,Math.sin(a)*w.R,z],.1,'#eef1f2');}
   for(let i=0;i<N;i++){const a=i/N*6.283;r.beam([Math.cos(a)*w.R,Math.sin(a)*w.R,-1.7],[Math.cos(a)*w.R,Math.sin(a)*w.R,1.7],.14,'#cfd5d8');}
   g.add(k.mesh(),rot);rot.add(r.mesh());const cab=new Kit();cab.box(0,-2.6,0,1.9,1,1.9,'#ffffff').box(0,-1.6,0,1.7,.9,1.7,'#54707f').box(0,-.7,0,2,.2,2,'#ffffff').beam([0,-.5,0],[0,0,0],.12,'#99a');const cg=cab.geo(),cs=[];for(let i=0;i<N;i++){const m=new THREE.Mesh(cg,vc.clone());m.material.color.set(['#e8503e','#f2b53a','#2f9d9a','#8a63b5'][i%4]);m.castShadow=true;g.add(m);cs.push(m);}add(g);
   for(let i=0;i<12;i++){const a=i/12*6.283;lamp(w.x+Math.cos(w.a)*Math.cos(a)*w.R,GY+w.zc+Math.sin(a)*w.R,w.y+Math.sin(w.a)*Math.cos(a)*w.R,3.4,['warm','red','white','green'][i%4],.9);}
   anim.push(t=>{const s=t*.05;rot.rotation.z=s;cs.forEach((m,i)=>{const a=s+i/N*6.283;m.position.set(Math.cos(a)*w.R,w.zc+Math.sin(a)*w.R,0);});});}

  makeLandmarks({small,THREE,K,GY,scene,lamp,sign,blTop,anim,rocks:one('rocks').v});

  /* coastal scrub on the ledges of Arthur Head, clear of the tunnel portal */
  {const L=[],B=of('bluff').sort((a,b)=>a.z-b.z);B.forEach((o,i)=>{if(!i)return;const f=o.r[0],n=f.length/2,y=GY+B[i-1].z;for(let j=0;j<n;j++){const k=(j+1)%n,x0=f[2*j],z0=f[2*j+1],dx=f[2*k]-x0,dz=f[2*k+1]-z0,l=Math.hypot(dx,dz);for(let u=0;u<l;u+=2.2){const x=x0+dx*u/l,z=z0+dz*u/l,a=(x+443)*.866+(z-528)*.5,c=-(x+443)*.5+(z-528)*.866;if(rnd()<.3||(a>18&&Math.abs(c)<10.5))continue;const r=.8+rnd()*.9;L.push({x,y:y+B[i].z*0+.5+(rnd()<.4?(B[i].z-B[i-1].z)*.8:0),z,sx:r,sy:r*.75,sz:r,a:rnd()*6,c:pick(['#5f7446','#6f8050','#80875a','#4f683f'])});}}});
   if(L.length)add(inst(new THREE.IcosahedronGeometry(1,1),M('#fff',{roughness:1,flatShading:true}),L));}

  /* ---------- planting, rocks, small craft, tanks, light poles ---------- */
  {const leaf=(()=>{const gs=[];for(const[x,y,z,r]of[[0,0,0,1],[.55,-.15,.3,.66],[-.5,-.1,.35,.7],[.05,-.2,-.6,.68],[-.1,.5,.05,.7]]){const g=new THREE.IcosahedronGeometry(r,small?0:1),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),s=.88+.22*Math.abs(Math.sin(a*8+b*5+c*9));p.setXYZ(i,a*s,b*s,c*s);}g.translate(x,y,z);gs.push(K.strip(g));}const g=K.merge(gs);g.computeVertexNormals();return g;})();
   const T=one('trees').v.filter(t=>!(t[0]>120&&t[0]<200&&t[1]>877&&t[1]<920)&&!inReserve(t[0],t[1])).concat(RESERVE_TREES).concat(one('pines').v.filter(p=>p[4]&&!(p[0]>120&&p[0]<200&&p[1]>877&&p[1]<920)).map(p=>[p[0],p[1],p[3],p[2]*.6])),lm=M('#fff',{roughness:1,flatShading:true}),bark=M('#6a5442',{roughness:1});
   add(inst(leaf,lm,T.map(([x,z,r,h])=>({x,y:gy(x,z)+h*.8+r*.3,z,sx:r*.86,sy:r*.74,sz:r*.86,a:rnd()*6,c:pick(['#6b8a4c','#587a42','#7c9558','#4a6b3a','#83935c'])}))),inst(new THREE.CylinderGeometry(.16,.32,1,7),bark,T.map(([x,z,r,h])=>({x,y:gy(x,z)+h*.42,z,sy:h*.95})),false));
   // Norfolk Island pines: whorls of drooping branches
   const pine=(()=>{const k=new Kit();for(let i=0;i<11;i++){const y=.16+i*.078,r=.25*(1-i/12);for(let j=0;j<7;j++){const a=j/7*6.283+i*.45;k.beam([0,y,0],[Math.cos(a)*r,y-.012+.02*(i>7),Math.sin(a)*r],.03*(1-i/16),i%2?'#3a6237':'#446f3e',.02);}k.add(new THREE.ConeGeometry(r*.55,.075,7).translate(0,y+.02,0),'#335a32');}k.cyl(0,0,0,.018,.98,'#6b5842',.004,7);return k.geo();})();
   const pn=one('pines').v.filter(p=>!p[4]).concat(RESERVE_PINES);if(pn.length)add(inst(pine,M('#fff',{vertexColors:true,roughness:1}),pn.map(([x,z,h])=>({x,y:GY,z,sx:h*1.05,sy:h,sz:h*1.05,a:rnd()*6}))));
   const onJetty=(x,z)=>{const a=x-NP.o[0],b=z-NP.o[1];return Math.abs(a*NP.e[0]+b*NP.e[1])<3.4&&Math.abs(a*NP.n[0]+b*NP.n[1])<4.2;}; // no rocks standing on the foot of the ferry jetty
   const rg=new THREE.DodecahedronGeometry(1,0);add(inst(rg,M('#fff',{roughness:1,flatShading:true}),one('rocks').v.filter((q,i)=>!small||i%2).map(([x,z,y,s])=>({x,y:onJetty(x,z)?-6:y,z,sx:s,sy:s*.72,sz:s*.9,a:rnd()*6,rx:rnd(),c:pick(['#b3ab98','#a39b88','#bfb7a3','#968f7e','#a8a294'])}))));
   const fb=new Kit();fb.box(-.5,.1,0,8,1.3,3.1,'#ffffff').box(-1.4,1.4,0,3.4,1.7,2.2,'#f6f7f7').box(-1.4,2.2,0,3.45,.6,2.25,'#2c3a46').box(-1.4,3.1,0,3.8,.15,2.6,'#e4e8ea').cyl(-2,3.2,0,.07,3.4,'#d0d5d8').face([[3.5,1.4,-1.5],[5.4,1.7,0],[3.5,1.4,1.5]],'#dfe3e4').face([[3.5,.1,-1.5],[5.4,1.7,0],[3.5,1.4,-1.5]],'#ffffff').face([[3.5,.1,1.5],[5.4,1.7,0],[3.5,1.4,1.5]],'#ffffff');
   add(inst(fb.geo(),vc,one('fish').v.map(([x,z,a,l])=>({x,y:0,z,a:-a,sx:l/10.5,sy:l/10.5,sz:l/10.5,c:pick(['#ffffff','#ffffff','#dfe9f2','#f3e6d8','#cfe0ea'])}))));
   const k=new Kit();for(const[x,z,r,h]of one('tanks').v){if(z>300&&z<320&&x<0)continue;k.cyl(x,GY,z,r,h,'#e6eaec',r,30).cyl(x,GY+h,z,r,1.1,'#cdd3d6',r*.2,30);for(let i=0;i<18;i++){const a=2.2+i*.13;k.box(x+Math.cos(a)*(r+.4),GY+i*h/18,z+Math.sin(a)*(r+.4),.8,.12,.8,'#aeb6ba',-a);}}
   const P=one('poles').v.filter(q=>q[1]>0),hd=new Kit(),g=[];for(const[x,z,h]of P){const hi=h>30,Q=hi?32:h>21?14:12;k.cyl(x,GY,z,hi?.45:.16,Q,'#a5adb1',hi?.2:.09,8);if(hi){hd.box(x,GY+Q,z,3.6,.5,1.6,'#fff');k.box(x,GY+Q+.5,z,4,.15,2,'#8b9498');}else{k.beam([x,GY+Q,z],[x,GY+Q+.3,z+(z>0?1.8:-1.8)],.12,'#a5adb1');hd.box(x,GY+Q+.1,z+(z>0?1.8:-1.8),.9,.18,.45,'#fff');}lamp(x,GY+Q,z,hi?16:7,hi?'white':'warm',.9);const s=hi?110:44;g.push({x,y:GY+.45,z,sx:s,sz:s});}
   add(k.mesh(),hd.mesh(lampMat('#ffe2b0',5)));
   const pool=new THREE.MeshBasicMaterial({color:'#ffc27a',polygonOffset:true,polygonOffsetFactor:-13,polygonOffsetUnits:-40,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,map:tex(128,128,(g,w)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.35,'#777');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,w,w);})});
   const m=inst(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),pool,g,false);m.receiveShadow=false;m.renderOrder=12;add(m);makePool=pool;}
  makeFerryPort({THREE,K,GY,scene,add,lamp,anim});
  makeStreetLights({THREE,K,GY,add,lamp,pool:makePool,small});
  makeYards({THREE,K,GY,add,lamp,small}); // North Quay's lights, stacks and paving
  return{seaMat,wetMats,lamps,pool:makePool,update(t,env){anim.forEach(f=>f(t));}};
}
let makePool=null,landmarks=null;
export const setLandmarks=b=>{landmarks=b;};
