/* Lights on everything that drives on a road: headlights with a pool of light on the road ahead and tail lights after dark, brake lights and indicators day and night.
   The page decides when a vehicle is braking (LV.go sets v.brake) and which way it signals (v.ind, set by rtWink, busWink and winkYard). Lamp positions match the lenses modelled in roadvehicles.js, twowheel.js and vessels.js: +x is forward, y is the underside of the lens. */
export function makeVehicleLights({THREE,K,scene,small,dyn,cars,gm}){
  // f: headlights, r: tail and brake lights, each [x, y, half spacing, height, width]; b: the high middle brake light [x, y, width]; s: how much larger than life the body is drawn. Indicators sit at the outer end of each lamp, unless i gives them a place: front and rear, each [x, y, half spacing]
  const rig={s:1.12,f:[3.97,.8,.8,.2,.34],r:[-3.75,.7,.85,.14,.3]},tr=x=>({s:1,r:[x-.09,.82,.98,.15,.36]});
  const T={...cars, // cars and utes: worked out in cars.js
    van:{s:1.12,f:[2.62,.72,.71,.13,.36],r:[-2.66,.95,.75,.17,.32],b:[-2.64,1.93,.4]},mSport:{s:1.12,i:[[.66,.78,.2],[-.86,.8,.17]],f:[.86,.68,0,.15,.2],r:[-.91,.9,0,.09,.2]},mNinja:{s:1.12,i:[[.6,.8,.24],[-.99,.73,.15]],f:[.83,.74,.085,.05,.09],r:[-.93,.93,0,.05,.13]},mCruise:{s:1.12,i:[[.62,.8,.24],[-.98,.7,.2]],f:[.68,.86,0,.15,.2],r:[-1.05,.6,0,.09,.2]},mScoot:{s:1.12,i:[[.5,.74,.22],[-.86,.66,.17]],f:[.56,.8,0,.15,.2],r:[-.89,.62,0,.09,.2]},rCurtain:rig,rTipper:rig,rBin:rig,rCrane:rig,
    euro:{s:1,f:[5.4,.72,.93,.24,.42]},euroBar:{s:1,f:[5.4,.72,.93,.24,.42]},cabover:{s:1,f:[5.33,1.5,.86,.22,.44]},bonnet:{s:1,f:[6.31,.9,.98,.26,.4]},skel:tr(-11.34),flat:tr(-11.34),side:tr(-11.94),sideUp:tr(-11.94),dog:tr(-3.62),curtain:tr(-12.36),tipSemi:tr(-10.05),
    busOpt:{s:1.12,f:[6.33,.84,.89,.2,.42],r:[-6.36,.95,1.09,.62,.18],b:[-6.36,2.68,.6]},busGas:{s:1.12,f:[6.22,.84,.89,.2,.42],r:[-6.31,.95,1.09,.62,.18],b:[-6.31,2.68,.6]},busArtF:{s:1.12,f:[10.83,.84,.89,.2,.42]},busArtR:{s:1.12,r:[-7.21,.95,1.09,.62,.18],b:[-7.21,2.68,.6]}};
  const N=small?1600:3600,NB=small?260:600,O=new THREE.Object3D(),M=new THREE.Matrix4(),p=new THREE.Vector3(),p2=new THREE.Vector3(),C={head:new THREE.Color('#fffbe9'),tail:new THREE.Color('#8e100b'),brake:new THREE.Color('#ff1d10'),ind:new THREE.Color('#ff9a0c')};
  const lens=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({toneMapped:false}),N);lens.setColorAt(0,C.head);
  // dipped beams: brightest a few metres ahead, wider and fainter further out
  const tx=K.tex(256,128,(g,w,h)=>{const im=g.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=i/w,v=(j+.5)/h*2-1,sp=.2+.62*u;let a=0;for(const c of[-.2,.2]){const d=(v-c*(1-.5*u))/sp;a+=Math.exp(-d*d*2.6);}a*=Math.min(1,u*9)*Math.pow(1-u,1.5)*.75*Math.min(1,(1-Math.abs(v))*5);const k=(j*w+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=Math.min(255,a*255);im.data[k+3]=255;}g.putImageData(im,0,0);});
  const bm=new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-10,polygonOffsetUnits:-40});
  const beam=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2).translate(.5,0,0),bm,NB);beam.renderOrder=4;
  for(const m of[lens,beam]){m.frustumCulled=false;m.castShadow=m.receiveShadow=false;m.count=0;scene.add(m);}
  // the halo round an indicator: like the other glows (gm, r3d.js), but it shows by day as well
  const NH=small?160:400,hp=new Float32Array(NH*3),hm=gm.clone(),hg=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(hp,3)).setAttribute('gcol',new THREE.BufferAttribute(new Float32Array(NH*3).map((_,i)=>[1,.42,.04][i%3]),3)).setAttribute('sz',new THREE.BufferAttribute(new Float32Array(NH).fill(1.5),1)),halo=new THREE.Points(hg,hm);hm.uniforms.h=gm.uniforms.h;halo.frustumCulled=false;halo.renderOrder=6;scene.add(halo);let nh=0;
  let n=0,nb=0,k=0,night=false,cam=null,now=0,seq=0;const phase=new WeakMap(); // each vehicle flashes at its own moment, 87 times a minute by the clock on the wall, however fast the port is running
  const lamp=(W,x,y,z,h,w,c)=>{if(n>=N)return;O.position.set(x,y+h/2,z);O.rotation.set(0,0,0);O.scale.set(.07,h,w);O.updateMatrix();M.multiplyMatrices(W,O.matrix);lens.setMatrixAt(n,M);lens.setColorAt(n++,c);};
  const glow=(W,x,y,z,r,t,a)=>{p.set(x,y,z).applyMatrix4(W);dyn(p.x,p.y,p.z,r,t,a);};
  return{meshes:[lens,beam,halo],
    begin(lights,camera,t=0){now=t;n=nb=nh=0;k=lights;night=lights>.12;cam=camera.position;},
    // which indicators are lit at this moment: -1 left, 1 right, 0 none
    blink(v){if(!v.ind)return 0;let f=phase.get(v);if(f===undefined)phase.set(v,f=(seq++*.618)%1);return(now*1.45+f)%1<.55?v.ind:0;},
    /* W: where the body stands (its instance matrix). brake: brake lights on. drop: how far the road falls or climbs over the next 20 m. ind: from blink() */
    put(kind,W,brake,drop=0,ind=0){const t=T[kind];if(!t||(!night&&!brake&&!ind))return;const e=W.elements,d=Math.hypot(e[12]-cam.x,e[13]-cam.y,e[14]-cam.z),s=t.s,near=d<(small?260:480);
      if(night&&t.f){const[x,y,z,h,w]=t.f;for(const q of z?[-z,z]:[0]){if(d<900)lamp(W,x*s,y*s,q*s,h*s,w*s,C.head);if(near)glow(W,x*s+.12,(y+h/2)*s,q*s,2.3,'white',.75);}if(!near)glow(W,x*s,(y+h/2)*s,0,3.4,'white',.8);
        if(nb<NB&&d<1100){p.set(x*s,0,0).applyMatrix4(W);const l=Math.hypot(e[0],e[2])||1;O.position.set(p.x,e[13]+.03,p.z);O.rotation.set(0,Math.atan2(-e[2]/l,e[0]/l),drop,'YZX');O.scale.set(z?21:18,1,z?9:5);O.updateMatrix();beam.setMatrixAt(nb++,O.matrix);}}
      if(t.r&&(night||brake)){const[x,y,z,h,w]=t.r,c=brake?C.brake:C.tail,g=brake?1.25:1;for(const q of z?[-z,z]:[0]){if(d<900)lamp(W,x*s,(y-h*(g-1)/2)*s,q*s,h*s*g,w*s*g,c);if(night&&near)glow(W,x*s-.12,(y+h/2)*s,q*s,brake?2.5:1.1,'red',brake?1:.55);}
        if(night&&!near)glow(W,x*s,(y+h/2)*s,0,brake?3.2:1.7,'red',brake?1:.6);if(brake&&t.b&&d<900)lamp(W,t.b[0]*s-.03,t.b[1]*s,0,.07*s,t.b[2]*s,C.brake);}
      if(ind&&d<900)for(const e of[1,-1]){const q=e>0?t.f:t.r;if(!q)continue;const p=t.i&&t.i[e>0?0:1],x=(p?p[0]:q[0])*s+e*.035,h=p?.06:Math.max(.13,Math.min(.2,q[3])),w=p?.06:Math.max(.12,q[4]*.42),y=p?p[1]:q[1]+(q[3]-h)/2,z=ind*(p?p[2]:q[2]+q[4]/2-w/2-(cars[kind]?.05:0));lamp(W,x,y*s,z*s,h*s,w*s,C.ind);if(nh<NH){p2.set(x+e*.12,(y+h/2)*s,z*s).applyMatrix4(W);hp[nh*3]=p2.x;hp[nh*3+1]=p2.y;hp[nh*3+2]=p2.z;nh++;}}},
    end(){hg.setDrawRange(0,nh);hg.attributes.position.needsUpdate=true;hm.uniforms.k.value=night?.95:.6;lens.count=n;beam.count=nb;lens.instanceMatrix.needsUpdate=true;lens.instanceColor.needsUpdate=true;beam.instanceMatrix.needsUpdate=true;beam.visible=night;bm.color.set('#ffedc4').multiplyScalar(.62*Math.min(1,k*1.15));}};
}
