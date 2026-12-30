/* The one o'clock gun at the Round House, on its deck at the seaward side of Arthur Head, with the time ball on the signal mast.
   Fires at 13:00 Perth time, as the real one does, and on every tenth minute from 10:30 to 15:30 so that visitors get to see it (the extra shots are invented).
   It also fires a few seconds after the camera arrives (the "Round House cannon" view, or the tour), whatever the hour. No scheduled shots in heavy rain.
   Everything follows q, the seconds since the shot (negative before it), so the picture depends only on the clock: ball up, ball down with the shot, smoke away on the live wind, visitors in and out.
   The Round House guides say the gun has no recoil (City of Fremantle), so the carriage stays still. Sizes, deck layout and crowd are estimates. To test: CANNON.call() in the console; the sound is in sound.js. */
export const DECK={x:-453.4,z:553,a:Math.PI+.25},MAST={x:-453.6,z:539.8};   // plan position on the clear turf of the bluff; a is the way the gun points, out to sea
const AXIS=1.13,GX=2.2,EL=.12,FWD=1.18,UP=9.3,DOWN=1.05,BALL=-2.1;     // height of the barrel, place of the trunnions, elevation, trunnions to muzzle; time ball raised and lowered

/* fixed parts, called from landmarks.js with its own building tools */
export function makeGunDeck({THREE,root,put,GY,blTop}){
  const J='#7d3b27',JD='#5f2b1d',I='#1c1e20',L='#d3c397',LT='#e6dcc0',b=root(DECK.x,DECK.z,DECK.a,GY+blTop);
  b.bx(-4.5,4.5,-.6,.18,-3.5,3.5,'#8a7c69','board').bx(-4.62,4.62,-.6,.12,-3.62,3.62,L,'lime');
  // low limestone wall round the seaward end, with a gap for the muzzle; posts and rope at the back
  for(const[x0,x1,z0,z1]of[[4.2,4.6,-3.6,-.75],[4.2,4.6,.75,3.6],[-.6,4.6,-3.6,-3.2],[-.6,4.6,3.2,3.6]])b.bx(x0,x1,0,1,z0,z1,L,'lime').bx(x0-.06,x1+.06,1,1.1,z0-.06,z1+.06,LT);
  const P=[[-.8,-3.35],[-1.4,-1.7],[-1.4,0],[-1.4,1.7],[-.8,3.35]];P.forEach(([x,z],i)=>{b.cyl(x,.18,z,.05,.95,'#3a3d40',.05,8).ball(x,1.16,z,.075,'#c9a227',1,8);const n=P[i+1];if(n&&i!==1){const m=[(x+n[0])/2,.82,(z+n[1])/2];b.rod([x,1.05,z],m,.022,'#d9cfb0',5).rod(m,[n[0],1.05,n[1]],.022,'#d9cfb0',5);}});
  // jarrah carriage: two stepped cheeks, transoms, axles and four wooden trucks
  const c=b.sub(GX,.18,0),ch=[[.62,.2],[.62,.86],[.12,.92],[-.12,.92],[-.2,.78],[-.45,.78],[-.45,.64],[-.7,.64],[-.7,.5],[-.95,.5],[-.95,.2]];
  for(const s of[-1,1]){c.ext(ch,s*.27-.05,.1,J,'board');c.bx(-.13,.13,.9,.97,s*.27-.07,s*.27+.07,I,'metal');}
  c.bx(.3,.44,.3,.72,-.22,.22,JD).bx(-.9,-.55,.3,.42,-.22,.22,JD).ext([[-.8,.42],[-.25,.42],[-.8,.66]],-.12,.24,JD); // the wedge under the breech sets the elevation
  for(const[x,r]of[[.42,.2],[-.68,.17]]){c.bx(x-.07,x+.07,r-.07,r+.07,-.52,.52,JD);for(const s of[-1,1])c.put(new THREE.CylinderGeometry(r,r,.11,18).rotateX(Math.PI/2).translate(x,r,s*.42),J).put(new THREE.CylinderGeometry(.045,.045,.05,8).rotateX(Math.PI/2).translate(x,r,s*.5),I,'metal');}
  // iron barrel, turned from its outline: [radius, distance forward of the trunnions]
  const out=[[0,-1.02],[.05,-1],[.065,-.95],[.035,-.9],[.05,-.87],[.17,-.84],[.2,-.8],[.2,-.74],[.18,-.72],[.175,-.36],[.19,-.34],[.19,-.29],[.165,-.27],[.155,.12],[.168,.14],[.168,.18],[.145,.2],[.118,.92],[.13,.94],[.13,.97],[.118,.99],[.155,1.13],[.15,1.18],[.075,1.18],[.07,.9],[0,.9]];
  c.put(new THREE.LatheGeometry(out.map(p=>new THREE.Vector2(p[0],p[1])),24).rotateZ(-Math.PI/2).rotateZ(EL).translate(0,AXIS-.18,0),I,'metal').put(new THREE.CylinderGeometry(.06,.06,.66,12).rotateX(Math.PI/2).translate(0,AXIS-.18,0),I,'metal');
  // powder box beside the gun
  b.bx(-.2,.4,.18,.5,-2.7,-2.2,JD,'board').bx(-.23,.43,.5,.56,-2.73,-2.17,J);
  put(b,'Gun deck');
}

export function makeCannon({THREE,K,GY,scene,small,crowd,blTop}){
  const V3=THREE.Vector3,Y=GY+blTop,ca=Math.cos(DECK.a),sa=Math.sin(DECK.a),plan=(x,z)=>[DECK.x+x*ca-z*sa,DECK.z+x*sa+z*ca],cl=(v,a,b)=>Math.max(a,Math.min(b,v)),sm=t=>t*t*(3-2*t);
  const root=new THREE.Group();scene.add(root);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.72,20,14),K.M('#17191b',{roughness:.7}));ball.castShadow=true;ball.position.set(MAST.x+BALL,Y+DOWN,MAST.z);root.add(ball);

  /* ---------- smoke and flash: soft round puffs, each following its own fixed path from the muzzle ---------- */
  const N=small?70:150,F=5,n=N+F,pos=new Float32Array(n*3),look=new Float32Array(n*4),size=new Float32Array(n),rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(1831),puff=[];
  for(let i=0;i<N;i++){const vent=i>=N-6;puff.push({vent,b:vent?0:rnd()*rnd()*.3,v:vent?1.2+rnd():3+Math.pow(rnd(),.8)*36,k:2.6+rnd()*1.4,y:(rnd()-.5)*.34,z:(rnd()-.5)*.34,r:vent?.2+rnd()*.25:.3+rnd()*.62,up:.2+rnd()*.45,life:vent?2.5:6+rnd()*7,w:.65+rnd()*.5,s:.72+rnd()*.28,t:rnd()*6.28});}
  const geo=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(pos,3)).setAttribute('look',new THREE.BufferAttribute(look,4)).setAttribute('size',new THREE.BufferAttribute(size,1)).setAttribute('seed',new THREE.BufferAttribute(new Float32Array(n).map((_,i)=>i<N?i*3.71%97:-1),1));
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{h:{value:800}},vertexShader:'attribute vec4 look;attribute float size,seed;varying vec4 c;varying float sd;uniform float h;void main(){c=look;sd=seed;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=min(size*h/-p.z,700.);}',
    fragmentShader:`varying vec4 c;varying float sd;
    float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
    void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.;if(r>1.)discard;float m=sd<0.?1.:ns(q*4.+sd)*.6+ns(q*9.+sd*1.7)*.4,a=sd<0.?1.-r:smoothstep(.95,.1,r+(m-.5)*.95);
      a*=c.a;if(a<.004)discard;gl_FragColor=vec4(c.rgb*(sd<0.?1.:(1.-.5*(q.y+.12))*(.74+.42*m)),a);
      #include <colorspace_fragment>
    }`});
  const smoke=new THREE.Points(geo,mat);smoke.frustumCulled=false;smoke.visible=false;smoke.renderOrder=6;root.add(smoke);
  const mz=plan(GX+Math.cos(EL)*FWD,0),my=Y+AXIS+Math.sin(EL)*FWD,ve=plan(GX-.62,0);
  function fumes(q){smoke.visible=q>=0&&q<14;if(!smoke.visible)return;
    const wd=env.windDir*Math.PI/180,sp=Math.min(11,env.wind/3.6*.55),e=-Math.sin(wd)*sp,s=Math.cos(wd)*sp,wx=e*FRC-s*FRS,wz=e*FRS+s*FRC,lit=.2+.72*env.day; // the wind, turned to the model's own north
    puff.forEach((p,i)=>{const t=q-p.b,o=i*4;if(t<=0||t>p.life){look[o+3]=0;size[i]=0;pos.set([mz[0],my,mz[1]],i*3);return;}
      const j=p.v/p.k*(1-Math.exp(-p.k*t)),d=t-(1-Math.exp(-1.1*t))/1.1,u=p.vent?0:j*Math.cos(EL),sw=Math.sin(p.t+t*.9)*.12*t,x0=p.vent?ve:mz; // blown out hard, slowed by the air, then taken by the wind
      pos[i*3]=x0[0]+ca*u-sa*(p.z*j+sw)+wx*d*p.w;pos[i*3+1]=my+(p.vent?j:j*(Math.sin(EL)+p.y))+p.up*t;pos[i*3+2]=x0[1]+sa*u+ca*(p.z*j+sw)+wz*d*p.w;
      size[i]=2*p.r*(.45+1.25*Math.sqrt(t))*(p.vent?.6:1);const hot=Math.exp(-t*16),g=lit*p.s;look[o]=g+hot*.8;look[o+1]=g+hot*.35;look[o+2]=g*1.02;look[o+3]=Math.min(1,t*30)*Math.pow(1-t/p.life,1.7)*.5;});
    for(let i=0;i<F;i++){const k=N+i,o=k*4,a=q<.16?1-q/.16:0,u=.2+i*.42;pos.set([mz[0]+ca*u,my+u*EL,mz[1]+sa*u],k*3);size[k]=a?1.7-i*.25:0;look.set([1,.82-.09*i,.42-.07*i,a],o);}
    for(const k of['position','look','size'])geo.attributes[k].needsUpdate=true;mat.uniforms.h.value=lens;}
  let lens=800;

  /* ---------- a guide, the honorary gunner and up to eleven visitors, who walk over from the Round House and back ---------- */
  const WAY=[[-428,545],[-433,551],[-440,555]],VN=small?7:11,who=[],R=Math.random;Math.random=rnd;
  try{const spot=[[.35,1.15,-.35],[.3,-1.35,.3]];for(let i=0;i<VN;i++)spot.push([-2.3-(i%2)*.95-rnd()*.2,-2.9+(i>>1)*1.12+(i%2)*.5,0]);
    spot.forEach(([x,z,t],i)=>{const p=PEOPLE.look(false);if(i<2){p.sh=i?'#e9ecee':'#1f2c4a';p.pt='#23262b';p.tr=null;}const e=plan(x,z),off=(rnd()-.5)*1.3,L=[...WAY.map(w=>[w[0],w[1]+off]),e],s=[0];for(let j=1;j<L.length;j++)s.push(s[j-1]+Math.hypot(L[j][0]-L[j-1][0],L[j][1]-L[j-1][1]));
      who.push({p,L,s,a:DECK.a+t,x,on:x>-4.5,arr:(i<2?-34:-14)-i*1.35,dep:(i<2?34:17)+i*1.35,cheer:i>1&&rnd()<.45,g:0});});}finally{Math.random=R;}
  const cr=crowd(who.length);who.forEach((w,i)=>cr.look(i,w.p));cr.dirty(true);cr.m.count=0;
  const V=1.25,DK=5.2; // walking speed; how far from the end of the path the deck begins
  function people(q,dt){const out=env.day<.2||env.rain>.25;let any=false;who.forEach((w,i)=>{const T=w.s[w.s.length-1],far=T/V,here=q>w.arr-far&&q<w.dep+far&&(i<2||!out);w.g=cl(w.g+(here?dt:-dt)/.6,0,1);if(!w.g){cr.pose(i,0,-50,0,0,.001,0,0);return;}any=true;
      const back=q>w.dep,go=back?Math.max(0,T-(q-w.dep)*V):Math.min(T,T-(w.arr-q)*V),d=cl(go,0,T),mv=d>0&&d<T-.01;let j=1;while(j<w.s.length-1&&w.s[j]<d)j++;const A=w.L[j-1],B=w.L[j],u=(d-w.s[j-1])/(w.s[j]-w.s[j-1]),x=A[0]+(B[0]-A[0])*u,z=A[1]+(B[1]-A[1])*u;
      const dx=(x-DECK.x)*ca+(z-DECK.z)*sa,dz=-(x-DECK.x)*sa+(z-DECK.z)*ca,up=.19*cl((Math.min(dx+4.8,3.8-Math.abs(dz)))/.3,0,1),a=mv?Math.atan2(B[1]-A[1],B[0]-A[0])+(back?Math.PI:0):w.a;
      const arm=i===0?q>-3&&q<.12:w.cheer&&q>.7&&q<4.2;const s=SPACE.want(w,x,z,a,w.p.k,0,.5);cr.pose(i,s.x,Y+up+.01,s.y,s.a,s.on?w.p.k*w.g*(2-w.g)*s.s:.001,s.ph,Math.max(.04,Math.min(.85,s.mv*.36)),arm&&s.mv<.1?-1:0);}); // the guide signals with raised arms, then drops them for the shot
    cr.m.count=any?who.length:0;cr.dirty(false);}

  /* ---------- when it fires ---------- */
  let called=null,fired=null,view=null,seen=false;
  const C=window.CANNON={shots:0,x:mz[0],y:mz[1],h:AXIS+blTop,q:-1e9,
    call(lead=6){const now=busNow();if(C.q>-20&&C.q<9)return;called=now+lead*1e3;}};
  function when(now){if(called!==null){const q=(now-called)/1e3;if(q>-140&&q<64)return called;called=null;}
    const day=Math.floor(now/864e5)*864e5,T=Math.round((now-day)/6e5)*6e5;return T>=378e5&&T<=558e5&&env.rain<.5?day+T:null;}
  return{root,meshes:[root,cr.m],
    draw(dt,cam,shot,h){const now=busNow();lens=h;
      if(shot!==view){view=shot;if(shot&&/cannon/i.test(shot.name||''))C.call(shot.spin!==undefined?7:6);}
      let T=when(now);if(T===null&&view&&/cannon/i.test(view.name||'')){called=T=now+6e3;}if(view&&view.spin!==undefined&&/cannon/i.test(view.name)&&called!==null&&(now-called)/1e3>63.5)called=T=called+126e3; // on its own view it goes on, about every two minutes
      const q=C.q=T===null?-1e9:(now-T)/1e3;if(q>=0&&q<1&&fired!==T){fired=T;C.shots++;}
      const near=Math.hypot(cam.position.x-DECK.x,cam.position.y,cam.position.z-DECK.z)<1600;if(near!==seen)root.visible=cr.m.visible=seen=near;if(!near)return;
      ball.position.y=Y+(q<0?DOWN+(UP-DOWN)*sm(cl((q+(T===called?5.5:40))/(T===called?4:30),0,1)):DOWN+(UP-DOWN)*Math.max(0,1-(q/1.15)**2)); // hoisted beforehand, dropped with the shot
      fumes(q);people(q,dt);}};
}
