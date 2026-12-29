/* The quadcopter and its pilot in the 3D view; drone.js flies it. The drone is built nose along +x at about real size (0.35 m between motors, corner to corner, as folding camera drones are), then drawn larger the further off it is, or it would vanish.
   The pilot stands on the sand facing +x, holding the controller, with the landing mat, the case and a backpack beside. */
export function makeDrone({THREE,K,GY,scene}){
  const{Kit,M}=K,V3=THREE.Vector3,root=new THREE.Group();root.name='Drone and pilot';scene.add(root);const Y=GY+.08;
  const limb=(k,a,b,r,c)=>{const A=new V3(...a),B=new V3(...b),d=B.clone().sub(A),g=new THREE.CapsuleGeometry(r,d.length(),3,8);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize()));A.add(B).multiplyScalar(.5);k.add(g.translate(A.x,A.y,A.z),c);};

  /* ---------- the drone ---------- */
  const body=new THREE.Group(),b=new Kit(),SH='#dfe3e5',DK='#33393e',ARM=[[.125,.15],[.125,-.15],[-.125,.14],[-.125,-.14]];
  b.add(new THREE.CapsuleGeometry(.05,.17,4,12).rotateZ(Math.PI/2).scale(1,.72,1).translate(0,.085,0),SH).box(-.03,.108,0,.13,.018,.06,'#b9c0c4').box(-.115,.066,0,.03,.04,.07,DK);
  b.ball(.128,.062,0,.024,DK,1,10).add(new THREE.CylinderGeometry(.013,.013,.016,10).rotateZ(Math.PI/2).translate(.152,.062,0),'#0b0e10'); // camera on its gimbal
  for(const[x,z]of ARM){const e=Math.sign(z),f=Math.sign(x);limb(b,[f*.055,.085,e*.035],[x,.095,z],.011,SH);b.cyl(x,.08,z,.019,.035,DK,.017,10);limb(b,[x,.075,z],[x+f*.006,.008,z],.007,DK);b.box(x+f*.014,.074,z,.012,.01,.018,f>0?'#ff4b3a':'#49e07a');}
  const bm=b.mesh();bm.receiveShadow=false;body.add(bm);
  const blade=M('#23282c',{roughness:.5}),disc=new THREE.MeshBasicMaterial({color:'#20262b',transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}),bg=new THREE.BoxGeometry(.2,.003,.017),dg=new THREE.CircleGeometry(.102,24).rotateX(-Math.PI/2);
  const rot=ARM.map(([x,z],i)=>{const g=new THREE.Group(),p=new THREE.Mesh(bg,blade),d=new THREE.Mesh(dg,disc);g.add(p,d);g.position.set(x,.118,z);g.rotation.y=i*.9;body.add(g);return{p,d,w:x*z>0?1:-1};});
  body.rotation.order='YZX';root.add(body);

  /* ---------- the pilot: legs, trunk and arms in one piece, the head on its own so it can look up ---------- */
  const man=new THREE.Group(),k=new Kit(),SK='#d79f78',SHIRT='#2f6f8f',SHORT='#c2ad86';
  for(const s of[-1,1]){limb(k,[0,.9,s*.09],[.02,.56,s*.115],.082,SHORT);limb(k,[.02,.52,s*.115],[-.01,.1,s*.125],.05,SK);k.add(new THREE.CapsuleGeometry(.042,.15,3,8).rotateZ(Math.PI/2).scale(1,.75,1).translate(.045,.035,s*.13),SK);
    limb(k,[-.01,1.4,s*.19],[-.03,1.2,s*.245],.057,SHIRT);limb(k,[-.03,1.2,s*.245],[-.02,1.13,s*.245],.043,SK);limb(k,[-.02,1.13,s*.245],[.25,1.17,s*.12],.037,SK);k.ball(.27,1.18,s*.1,.042,SK,1,8);}
  k.add(new THREE.CylinderGeometry(.205,.16,.5,12).scale(.62,1,1).translate(0,1.16,0),SHIRT).ball(0,1.4,0,.19,SHIRT,.42,12).cyl(0,.86,0,.16,.12,SHORT,.155,12).cyl(.005,1.42,0,.055,.12,SK,.052,10);
  k.box(.29,1.165,0,.1,.035,.18,'#3a4147').box(.345,1.19,0,.02,.09,.16,'#11171b');for(const s of[-1,1])k.cyl(.285,1.2,s*.055,.008,.025,'#11171b',.011,6); // controller with a phone in it
  const head=new THREE.Group(),h=new Kit();h.ball(.015,.1,0,.108,SK,1.16,14).ball(-.012,.125,0,.115,'#4a3322',1.05,14).add(new THREE.SphereGeometry(.12,14,8,0,Math.PI*2,0,Math.PI/2).translate(0,.145,0),'#f3efe4');
  h.add(new THREE.CylinderGeometry(.1,.1,.014,14,1,false,0,Math.PI).translate(.085,.15,0),'#f3efe4').box(.108,.105,0,.03,.035,.15,'#15191c').ball(.125,.08,0,.018,SK,1,8);
  head.add(h.mesh());head.position.set(.01,1.53,0);man.add(k.mesh(),head);root.add(man);

  /* ---------- on the sand: folding mat, the drone's case, a backpack ---------- */
  const kit=new THREE.Group(),mt=K.tex(256,256,c=>{c.fillStyle='#e8692a';c.fillRect(0,0,256,256);c.fillStyle='#20303c';c.beginPath();c.arc(128,128,102,0,7);c.fill();c.fillStyle='#f3efe4';c.fillRect(82,76,22,104);c.fillRect(152,76,22,104);c.fillRect(100,117,56,22);});
  const mat=new THREE.Mesh(new THREE.CircleGeometry(.55,28).rotateX(-Math.PI/2).rotateY(Math.PI/2),M('#fff',{map:mt,roughness:.9,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-27}));mat.position.y=.015;mat.receiveShadow=true;kit.add(mat);root.add(kit);
  const bag=new THREE.Group(),g=new Kit();g.box(-.2,0,1,.42,.2,.32,'#2b3136').box(-.2,.2,1,.42,.02,.32,'#444c52').box(-.2,.12,1.165,.12,.03,.02,'#c9ced1');g.add(new THREE.CapsuleGeometry(.16,.22,4,10).scale(.8,1,1).translate(-.35,.25,1.5),'#7a4a2c').box(-.21,.1,1.5,.08,.2,.22,'#8d5a38');bag.add(g.mesh());root.add(bag);

  // soft shade where they meet the sand; the sun's shadows are too coarse to reach the feet
  const sh=new THREE.MeshBasicMaterial({color:'#4a3c22',transparent:true,opacity:.26,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-24}),shade=(to,x,z,r,q)=>{const d=new THREE.Mesh(new THREE.CircleGeometry(1,20).rotateX(-Math.PI/2).scale(r,1,q),sh);d.position.set(x,.012,z);to.add(d);};
  shade(man,.03,0,.2,.27);shade(bag,-.2,1,.28,.24);shade(bag,-.33,1.5,.2,.22);

  return{root,sync(t,dt,cam){const o=DRONE.o,c=cam.position;root.visible=o.here&&Math.hypot(c.x-o.x,c.y-o.z,c.z-o.y)<2400;if(!root.visible)return;
    const D=Math.hypot(c.x-o.x,c.y-GY-o.z,c.z-o.y),air=Math.min(1,o.z/14),e=1.25*(1+air*(Math.max(1,Math.min(7,D/26))-1)); // life size and a quarter beside the pilot, larger with height and distance
    body.position.set(o.x,Y+.02+o.z+(o.z>1?.04*Math.sin(t*1.9):0),o.y);body.rotation.set(o.roll,-o.a,-o.tilt);body.scale.setScalar(e);
    for(const r of rot){r.p.rotation.y+=r.w*o.spin*dt*61;r.d.visible=o.spin>.35;}
    const p=o.pilot;man.position.set(p.x,Y,p.y);man.rotation.y=-p.a;head.rotation.z=p.up*.75;
    const n=BEACH.SHORE.port.out(p.s),a=-Math.atan2(n[1],n[0]);kit.position.set(o.mat.x,Y,o.mat.y);kit.rotation.y=bag.rotation.y=a;bag.position.set(p.x,Y,p.y);}};
}
