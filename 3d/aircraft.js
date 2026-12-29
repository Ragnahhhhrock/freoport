/* Aircraft bodies for the 3D view, and the pad at Rous Head heliport. aircraft.js flies them. Built nose along +x at real size, then enlarged a quarter so they read from the ground.
   high = four-seat high-wing trainer (Cessna 172 size), low = low-wing trainer with a T-tail (Diamond DA40 size), light = small piston helicopter (Robinson R44 size), rescue = single-turbine helicopter in surf lifesaving red and yellow. */
export function makeAircraft({THREE,K,GY,scene}){
  const {Kit,glass,vc,sign}=K,E=1.25,root=new THREE.Group();scene.add(root);
  const disc=new THREE.MeshBasicMaterial({color:'#20262b',transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide});
  // body from rounded sections: [x, half width, bottom, top]
  const ring=q=>{const o=[];for(let i=0;i<=14;i++){const a=i/14*Math.PI*2,c=Math.cos(a),s=Math.sin(a),f=v=>Math.sign(v)*Math.pow(Math.abs(v),.78);o.push([q[0],(q[2]+q[3])/2+f(s)*(q[3]-q[2])/2,f(c)*q[1]]);}return o;};
  const loft=(k,S,col)=>{for(let i=0;i<S.length-1;i++)k.skin(ring(S[i]),ring(S[i+1]),typeof col==='function'?col(i):col);k.face(ring(S[0]).slice(0,-1),typeof col==='function'?col(0):col);k.face(ring(S[S.length-1]).slice(0,-1),typeof col==='function'?col(S.length-2):col);return k;};
  const slab=(k,p,t,c)=>{const u=p.map(q=>[q[0],q[1]+t,q[2]]);k.face(p,c).face(u,c);for(let i=0;i<p.length;i++){const j=(i+1)%p.length;k.face([p[i],p[j],u[j],u[i]],c);}return k;}; // flat surface with thickness
  const wheelAt=(k,x,y,z,r)=>k.add(new THREE.CylinderGeometry(r,r,.16,12).rotateX(Math.PI/2).translate(x,y,z),'#16191b');
  const WHT='#f5f7f7';
  function rotor(r,n,w,y){const g=new THREE.Group(),k=new Kit();for(let i=0;i<n;i++){const a=i/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a);k.beam([c*.2,0,s*.2],[c*r,0,s*r],w,'#2a2f33',.05);}k.cyl(0,-.12,0,.2,.28,'#4a5157');const m=k.mesh();m.receiveShadow=false;const d=new THREE.Mesh(new THREE.CircleGeometry(r,36).rotateX(-Math.PI/2),disc);g.add(m,d);g.position.y=y;g.d=d;return g;}
  function prop(x,y,r){const g=new THREE.Group(),k=new Kit().beam([0,-r,0],[0,r,0],.14,'#23282c',.05),d=new THREE.Mesh(new THREE.CircleGeometry(r,28).rotateY(Math.PI/2),disc);g.add(k.mesh(),d);g.position.set(x,y,0);return g;}
  const build={
    high(col){const g=new THREE.Group(),k=new Kit(),w=new Kit();loft(k,[[2.35,.28,1.02,1.62],[2.15,.46,.86,1.74],[1.25,.56,.72,1.86],[.75,.57,.68,2.3],[-.9,.55,.68,2.36],[-2.1,.4,.86,2.02],[-4.6,.13,1.32,1.72]],WHT);
      k.box(-.7,1.28,.555,4.6,.17,.04,col).box(-.7,1.28,-.555,3.2,.17,.04,col);k.ball(2.42,1.33,0,.22,col);
      for(const e of[-1,1]){slab(k,[[1.12,2.32,0],[1.12,2.42,e*2.6],[.92,2.5,e*5.5],[-.18,2.5,e*5.5],[-.48,2.42,e*2.6],[-.48,2.32,0]],.13,WHT);slab(k,[[.95,2.49,e*4.7],[.92,2.51,e*5.52],[-.18,2.51,e*5.52],[-.24,2.49,e*4.7]],.15,col);k.beam([.35,.86,e*.52],[.45,2.44,e*2.5],.09,WHT,.05);k.beam([-.15,.8,e*.45],[-.2,.32,e*1.25],.1,'#c9ced1',.05);wheelAt(k,-.2,.24,e*1.3,.24);slab(k,[[-3.75,1.62,e*.1],[-3.95,1.62,e*1.7],[-4.7,1.62,e*1.7],[-4.7,1.62,e*.1]],.07,WHT);}
      slab(k,[[-3.3,1.75,-.04],[-4.35,2.95,-.04],[-4.95,2.95,-.04],[-4.65,1.62,-.04]],.001,col);k.box(-4.45,1.72,0,.75,1.2,.08,col);k.beam([1.75,.9,0],[1.8,.3,0],.09,'#c9ced1');wheelAt(k,1.82,.21,0,.21);
      loft(w,[[1.3,.5,1.78,1.88],[.78,.585,1.55,2.29],[-.85,.565,1.55,2.33],[-1.75,.47,1.62,2.08]],'#fff');g.add(k.mesh(),w.mesh(glass));const p=prop(2.6,1.33,.96);g.add(p);return{g,prop:p};},
    low(col){const g=new THREE.Group(),k=new Kit(),w=new Kit();loft(k,[[2.55,.26,.88,1.34],[2.2,.48,.66,1.5],[1.2,.58,.52,1.66],[0,.6,.5,1.72],[-1.3,.5,.62,1.72],[-2.6,.24,.96,1.5],[-4.7,.12,1.14,1.42]],WHT);
      for(const e of[-1,1]){slab(k,[[.75,.62,e*.4],[.42,1.14,e*5.7],[-.3,1.16,e*5.95],[-.62,.64,e*.4]],.1,WHT);slab(k,[[.45,1.08,e*5],[.38,1.16,e*5.85],[-.32,1.18,e*5.98],[-.38,1.1,e*5]],.12,col);k.beam([-.1,.62,e*1],[-.25,.3,e*1.5],.09,'#c9ced1');wheelAt(k,-.25,.22,e*1.52,.22);slab(k,[[-4.35,2.42,0],[-4.55,2.42,e*1.6],[-5.05,2.42,e*1.6],[-5.1,2.42,0]],.07,WHT);k.box(-1.2,1.08,e*.5,4.2,.14,.12,col);}
      k.box(-4.55,1.35,0,.85,1.1,.09,col);k.ball(2.62,1.1,0,.2,col);k.beam([1.9,.7,0],[2,.3,0],.09,'#c9ced1');wheelAt(k,2,.21,0,.21);loft(w,[[1.25,.4,1.5,1.6],[.6,.54,1.5,2.08],[-.6,.55,1.5,2.16],[-1.7,.34,1.5,1.78]],'#fff');g.add(k.mesh(),w.mesh(glass));const p=prop(2.8,1.1,.95);g.add(p);return{g,prop:p};},
    light(col){const g=new THREE.Group(),k=new Kit(),w=new Kit();loft(k,[[1.75,.2,.78,1.15],[1.4,.52,.6,1.62],[.6,.66,.55,2.05],[-.6,.64,.6,2.05],[-1.5,.36,.95,1.75],[-2.2,.12,1.45,1.72]],col);loft(k,[[-1.9,.13,1.46,1.72],[-6.2,.07,1.72,1.88]],col);
      k.box(-.45,1.95,0,1,1.05,.26,col).box(-6.1,1.35,0,.5,1.1,.05,col).box(-5.6,1.75,.3,.35,.05,.7,col);k.beam([-6.2,1.05,-.12],[-6.2,2.5,-.12],.1,'#2a2f33',.04);
      for(const e of[-1,1]){k.beam([1.5,.12,e*.95],[-1.4,.12,e*.95],.08,'#3a4147');for(const x of[.7,-.7])k.beam([x,.7,e*.4],[x,.14,e*.95],.07,'#3a4147');}loft(w,[[1.6,.42,.95,1.5],[1.15,.62,.95,1.88],[.55,.69,1.05,2.0],[-.5,.67,1.05,1.95]],'#fff');g.add(k.mesh(),w.mesh(glass));const r=rotor(5,2,.24,3.2);g.add(r);return{g,rotor:r};},
    rescue(){const g=new THREE.Group(),k=new Kit(),w=new Kit(),R='#d3261f',Y='#f7c81e';loft(k,[[4.1,.22,.72,1.12],[3.5,.6,.5,1.5],[2.4,.82,.4,2.1],[1.4,.86,.38,2.42],[-1.2,.86,.4,2.42],[-2.4,.6,.75,2.3],[-3.3,.3,1.3,2.1],[-7.2,.14,1.75,2.08]],i=>i>5?Y:R);
      loft(k,[[1.3,.34,2.3,2.5],[.6,.56,2.3,2.95],[-1.2,.52,2.3,2.98],[-2.6,.24,2.1,2.5]],Y);k.add(new THREE.CylinderGeometry(.16,.2,.7,10).rotateZ(Math.PI/2).translate(-2.3,2.72,0),'#33393e');k.cyl(0,2.9,0,.12,.45,'#4a5157');
      slab(k,[[-6.4,2,-.04],[-7.5,3.15,-.04],[-7.95,3.15,-.04],[-7.3,1.9,-.04]],.001,R);k.box(-7.35,2,0,.7,1.05,.08,R).box(-7.2,1.05,0,.6,.75,.07,R).box(-6,1.88,0,.55,.06,2.5,Y);k.beam([-7.45,1.5,-.2],[-7.45,3.3,-.2],.14,'#2a2f33',.04);
      for(const e of[-1,1]){k.box(.2,.95,e*.85,3.2,.24,.05,Y);k.beam([2.2,.02,e*1.15],[-1.9,.02,e*1.15],.09,'#33393e').beam([2.2,.02,e*1.15],[2.6,.22,e*1.15],.09,'#33393e');for(const x of[1.3,-1.2])k.beam([x,.5,e*.5],[x,.05,e*1.15],.09,'#33393e');}
      k.box(.9,2.5,1.05,.7,.22,.22,'#c9ced1').beam([.4,2.6,.4],[.9,2.62,1.05],.1,'#c9ced1');k.ball(3.1,.4,0,.24,'#23282c');
      loft(w,[[3.62,.5,1.1,1.44],[2.6,.79,1.2,2.06],[2.1,.86,1.25,2.24]],'#fff');for(const e of[-1,1])for(const x of[1.25,.1,-1])w.box(x,1.42,e*.855,.92,.68,.05,'#fff');g.add(k.mesh(),w.mesh(glass));
      for(const e of[-1,1]){const m=sign('LIFESAVER',2.9,.42,R,{bg:Y});m.position.set(-5,1.93,e*.27);m.rotation.y=e>0?0:Math.PI;m.scale.set(.9,.7,1);g.add(m);}
      const r=rotor(5.4,4,.3,3.4);g.add(r);return{g,rotor:r};}};
  // the pad
  {const k=new Kit(),{x,y}=HELIPAD;k.cyl(x,GY+.02,y,9,.12,'#6f777b',9,40).cyl(x,GY+.1,y,7.8,.06,'#8b9397',7.8,40);for(const e of[-2.6,2.6])k.box(x+e,GY+.15,y,.9,.03,6.8,'#f2f3ee');k.box(x,GY+.15,y,5.2,.03,.9,'#f2f3ee');for(let i=0;i<12;i++)k.box(x+8.5*Math.cos(i*Math.PI/6),GY+.12,y+8.5*Math.sin(i*Math.PI/6),.3,.16,.3,'#f7c81e');k.beam([x+12.5,GY,y-7],[x+12.5,GY+6,y-7],.12,'#dfe3e4');k.box(x+13.3,GY+5.5,y-7,1.5,.35,.35,'#ee6a1f');scene.add(k.mesh());}
  const live=new Map();
  return{root,sync(t,dt,dyn){
    AIR.forEach(a=>{let m=live.get(a);if(!m){m=build[a.type](a.col);m.g.rotation.order='YZX';m.g.scale.setScalar(E);m.g.traverse(o=>{if(o.isMesh&&o.material!==disc)o.castShadow=true;});root.add(m.g);live.set(a,m);}
      m.g.position.set(a.x,GY+a.z+.18,a.y);m.g.rotation.set(a.bank,-a.a,a.pitch);
      if(m.prop)m.prop.rotation.x+=dt*47;if(m.rotor){const p=a.spool===undefined?1:a.spool;m.rotor.rotation.y+=dt*(a.type==='light'?31:27)*p;m.rotor.d.visible=p>.4;}
      if(env.lights>.04){dyn(a.x,GY+a.z+3,a.y,5,'red',t%1.2<.2?1:.25);dyn(a.x+Math.cos(a.a)*3,GY+a.z+1,a.y+Math.sin(a.a)*3,6,'white',.8);}});
    live.forEach((m,a)=>{if(!AIR.includes(a)){root.remove(m.g);m.g.traverse(o=>{if(o.geometry)o.geometry.dispose();});live.delete(a);}});}};
}
