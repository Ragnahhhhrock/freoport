/* Bodies for the small craft off Port Beach and Leighton; watercraft.js moves them. Built bow along +x, water at y=0, at published sizes, then enlarged a quarter (as the aircraft are) so they read from the shore.
   touring = three-seat jet ski, light = small two-seat jet ski, rwc = rescue jet ski with a sled behind, irb = inflatable rescue boat with a driver on the port tube and a crew member in the bow. */
export function makeWatercraft({THREE,K,scene}){
  const {Kit}=K,E=1.25,V3=THREE.Vector3,DK='#1d2225',RED='#d3261f',YEL='#f7c81e',root=new THREE.Group();scene.add(root);
  const limb=(k,a,b,r,c)=>{const A=new V3(...a),B=new V3(...b),d=B.clone().sub(A),g=new THREE.CapsuleGeometry(r,d.length(),3,8);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize()));A.add(B).multiplyScalar(.5);k.add(g.translate(A.x,A.y,A.z),c);};
  // cross-sections [x, half width at the chine, chine height, half width at the gunwale, gunwale height, keel height] joined into a V hull with a closed deck
  const hull=(k,S,col,under,deck)=>{const R=S.map(([x,c,ch,g,gh,ke])=>[[x,gh,-g],[x,ch,-c],[x,ke,0],[x,ch,c],[x,gh,g]]);for(let i=0;i<R.length-1;i++){const a=R[i],b=R[i+1];k.skin([a[0],a[1]],[b[0],b[1]],col).skin([a[3],a[4]],[b[3],b[4]],col).skin([a[1],a[2],a[3]],[b[1],b[2],b[3]],under).face([a[0],a[4],b[4],b[0]],deck);}k.face(R[0],col).face(R[R.length-1],col);};
  // a seated rider, hips at (x,y), hands forward to (hx,hy)
  function rider(k,x,y,hx,hy,vest,skin,o={}){const sh=[x+.2,y+.52,0];limb(k,[x+.02,y+.1,0],[x+.16,y+.42,0],.17,vest);k.ball(sh[0]+.07,sh[1]+.26,0,.125,skin,1.15,10);
    if(o.helmet)k.ball(sh[0]+.05,sh[1]+.31,0,.15,o.helmet,.95,10);else k.ball(sh[0]+.03,sh[1]+.33,0,.128,o.hair||'#3a2a1e',.8,10);
    for(const e of[-1,1]){limb(k,[sh[0],sh[1],e*.2],[(sh[0]+hx)/2,sh[1]-.24,e*.36],.055,o.sleeve||skin);limb(k,[(sh[0]+hx)/2,sh[1]-.24,e*.36],[hx,hy,e*.3],.05,skin);limb(k,[x,y+.04,e*.12],[x+.42,y-.02,e*.3],.085,o.legs||'#23303c');limb(k,[x+.42,y-.02,e*.3],[x+.28,y-.42,e*.36],.065,o.legs?o.legs:skin);}}
  function ski(L,W,col,trim,crew,light,rescue){const k=new Kit(),h=L/2,w=W/2;
    hull(k,[[-h,w*.86,.1,w*.9,.36,-.12],[-h*.3,w*.92,.1,w,.4,-.16],[h*.35,w*.8,.14,w*.94,.46,-.14],[h*.72,w*.42,.24,w*.62,.54,0],[h,w*.05,.44,w*.1,.6,.36]],col,'#e9ecec',DK);
    // bonnet and handlebar pod rising to the bars, then the saddle down the middle with footwells either side
    const B=[[h*.93,.12,.6,.62],[h*.62,w*.5,.56,.78],[h*.28,w*.46,.48,light?.88:.98],[h*.12,w*.3,.45,light?.95:1.04]],ring=([x,c,lo,hi])=>[[x,lo,-c],[x,(lo+hi)/2+.05,-c*.92],[x,hi,-c*.45],[x,hi,c*.45],[x,(lo+hi)/2+.05,c*.92],[x,lo,c]];
    for(let i=0;i<3;i++)k.skin(ring(B[i]),ring(B[i+1]),i===1?trim:col);k.face(ring(B[3]),DK).face(ring(B[0]),col);
    const T=[[h*.14,.15,.42,.8],[-h*.2,.19,.4,.78],[-h*.55,.22,.4,light?.74:.86],[-h*.78,.2,.4,light?.7:.8]];for(let i=0;i<3;i++)k.skin(ring(T[i]),ring(T[i+1]),i?DK:'#2c3337');k.face(ring(T[3]),trim);
    for(const e of[-1,1]){k.box(-h*.25,.41,e*w*.93,L*.52,.12,.07,trim).box(-h*.8,.38,e*w*.55,L*.17,.05,w*.7,'#33393d');k.beam([h*.16,1.0,0],[h*.06,1.1,e*.36],.05,DK).box(h*.05,1.08,e*.38,.06,.06,.14,'#0f1214');if(!light)k.box(h*.3,.9,e*w*.44,.12,.15,.2,DK);}
    k.box(h*.24,light?.9:.99,0,.14,.12,w*.55,'#11171b').cyl(-h-.02,.02,0,.1,.12,'#11171b');
    if(rescue){for(const e of[-1,1])k.box(-h*.3,.2,e*(w+.005),L*.56,.13,.04,YEL);
      // rescue sled lashed to the stern, with grab handles
      const x=-h-.78;k.add(new THREE.CapsuleGeometry(.5,.75,4,12).rotateZ(Math.PI/2).scale(1,.16,1).translate(x,.2,0),YEL).box(x-.1,.27,0,1,.03,.55,RED);for(const e of[-1,1])k.box(x-.1,.3,e*.42,.9,.07,.05,DK);k.beam([-h,.35,-.25],[x+.6,.24,-.25],.03,DK).beam([-h,.35,.25],[x+.6,.24,.25],.03,DK);}
    const hx=h*.06,hy=1.1;if(rescue)rider(k,-h*.33,.86,hx,hy,RED,'#d9a27c',{helmet:YEL,sleeve:YEL,legs:RED});
    else crew.forEach(([v,s],i)=>rider(k,-h*.3-i*.5,.86,i?-h*.28+.08:hx,i?1.08:hy,v,s,{hair:i?'#6b4a2a':'#33251b',legs:i?'#3b4a3f':undefined}));
    return k.mesh();}
  function boat(){const k=new Kit(),h=1.9,w=.835,r=.215,tube=(p,c)=>k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p.map(q=>new V3(...q))),36,r,10,false),c);
    tube([[-h,.3,-w+r],[-.6,.3,-w+r],[.7,.34,-w+r],[1.35,.44,-.42],[h-r,.52,0],[1.35,.44,.42],[.7,.34,w-r],[-.6,.3,w-r],[-h,.3,w-r]],'#cf2b22');
    for(const e of[-1,1]){k.add(new THREE.ConeGeometry(r,.3,10).rotateZ(Math.PI/2).translate(-h-.14,.3,e*(w-r)),'#23282b');for(const x of[-1.1,.35])k.add(new THREE.CylinderGeometry(r+.012,r+.012,.3,12).rotateZ(Math.PI/2).translate(x,x>0?.325:.3,e*(w-r)),YEL);}
    k.box(-.35,.14,0,2.7,.06,.85,'#cfd3d2').add(new THREE.CapsuleGeometry(.15,2.6,3,8).rotateZ(Math.PI/2).translate(-.2,.07,0),'#a8231c').box(-1.62,.12,0,.08,.46,.86,'#aab1b4').box(1.02,.18,0,.55,.16,.45,'#8e1d18');
    // 25 hp outboard: cowl, leg, tiller
    k.box(-1.86,.62,0,.42,.36,.28,'#1c2023').box(-1.86,.96,0,.36,.05,.24,'#c9ced1').box(-1.88,-.2,0,.15,.84,.1,'#33393d');k.beam([-1.68,.74,0],[-1.15,.8,-.22],.05,'#23282b');
    // driver on the port tube, hand on the tiller; crew kneeling forward to starboard, holding the bow rope
    const man=(x,y,z,e,to)=>{limb(k,[x,y+.08,z],[x+.1,y+.42,z*.92],.165,RED);k.ball(x+.16,y+.72,z*.9,.12,'#d9a27c',1.15,10).ball(x+.14,y+.79,z*.9,.142,YEL,.9,10);for(const s of[-1,1]){const b=to[s<0?0:1];limb(k,[x+.1,y+.48,z*.92+s*.19],[(x+b[0])/2+.06,(y+.48+b[1])/2-.08,(z*.92+b[2])/2+s*.1],.055,YEL);limb(k,[(x+b[0])/2+.06,(y+.48+b[1])/2-.08,(z*.92+b[2])/2+s*.1],b,.048,'#d9a27c');limb(k,[x,y+.02,z+s*.1],[x+.4,y,z+s*.14-e*.14],.08,RED);limb(k,[x+.4,y,z+s*.14-e*.14],[x+(e?.3:.02),y-.3,z+s*.14-e*.22],.062,RED);}};
    man(-1.02,.52,-w+r,-1,[[-.55,.62,-.5],[-1.15,.82,-.22]]);man(.35,.46,.24,0,[[1.2,.56,.05],[1.1,.6,.42]]);return k.mesh();}
  const M=new Map(),lib=new Map();
  // the rescue craft share one body each; private jet skis are built as they come out
  function body(c){let m;if(c.kind==='irb'||c.kind==='rwc'){m=lib.get(c.kind);if(!m)lib.set(c.kind,m=c.kind==='irb'?boat():ski(c.len,c.wid,RED,YEL,[],false,true));m=m.clone();}else{m=ski(c.len,c.wid,c.col,c.trim2,c.crew,c.shape==='light');m.own=true;}m.scale.setScalar(E);m.rotation.order='YZX';root.add(m);return m;}
  function sync(t,dyn,ocean){CRAFT.forEach(c=>{let m=M.get(c);if(!m)M.set(c,m=body(c));m.visible=!(c.delay>0);if(!m.visible)return;const q=ocean?ocean.ride(c.x,c.y,c.a,c.len*E,c.wid*E):null,lift=q?q.y+.06:craftLift(c,t);m.position.set(c.x,lift,c.y);m.rotation.set((c.bank||0)+(q?q.r:0),-c.a,(c.trim||0)+(q?q.p:0)+(c.v>3?.012*Math.sin(t*3.1+c.ph+1):0));
      if(c.kind==='irb'||c.kind==='rwc'){if(env.lights>.04)dyn(c.x,lift+1.9,c.y,2.4,'white',.7);}});
    M.forEach((m,c)=>{if(!CRAFT.includes(c)){root.remove(m);if(m.own)m.geometry.dispose();M.delete(c);}});}
  return{root,sync};
}
