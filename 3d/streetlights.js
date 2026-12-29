/* Street lights on Stirling Highway and Canning Highway. Where each pole stands, what kind it is and which way its arm points come from LIGHTS (lights.js, built by tools/lights/build-lights.py); this file only draws them.
   Shapes follow street-level photographs: lamps on timber power poles through North Fremantle, galvanised poles with two raised arms in the median, one raised arm on the verges, two heads on one side along Stirling Bridge,
   blue swan necks on Canning Highway (plain grey west of East Street) and tall masts with four floodlights at the Tydeman Road lights. Heights: 13.7 m to the lamp is the usual Main Roads figure; the rest are estimates. */
export function makeStreetLights({THREE,K,GY,add,lamp,pool,small}){
  const {Kit,inst,M,vc,lampMat}=K,GV='#a9b0b4',WD='#8b7a62',BL='#2348a6',HD='#8d9498',head=lampMat('#ffe2b0',5),flood=lampMat('#eaf2ff',5);
  const y0=l=>l[2]==='bridge'?GY+rtDeckAt(l[0],l[1]).z:GY+.1;
  // every pole is built with its arm along +x; b is the pole, h the glowing faces, L where the light sits
  const cobra=(k,h,x,y,e=1)=>{k.box(x+e*.28,y-.06,0,.78,.16,.32,HD);h.box(x+e*.34,y-.1,0,.5,.05,.24,'#fff');};
  const mast=(k,H,r0,r1,c)=>k.cyl(0,0,0,r0,H,c,r1,8).box(0,0,0,.42,.06,.42,c);
  const neck=c=>{const k=new Kit(),h=new Kit(),H=9.2,R=1.7;mast(k,H,.13,.075,c);let p=[0,H,0];for(let i=1;i<=6;i++){const a=i/6*Math.PI/2,q=[R-R*Math.cos(a),H+R*Math.sin(a),0];k.beam(p,q,.13,c);p=q;}k.beam(p,[2.9,p[1]+.04,0],.11,c);cobra(k,h,2.9,p[1]+.04);return{b:k,h,L:[[3.2,p[1]]]};};
  const arm=(k,h,H,e,r,up)=>{k.beam([0,H,0],[e*r,H+up,0],.12,GV);k.beam([e*r,H+up,0],[e*(r+.35),H+up+.03,0],.1,GV);cobra(k,h,e*(r+.35),H+up+.04,e);return[e*(r+.7),H+up];};
  const KIND={
    twin(){const k=new Kit(),h=new Kit(),H=12.6;mast(k,H,.13,.075,GV);return{b:k,h,L:[arm(k,h,H,1,3,1.1),arm(k,h,H,-1,3,1.1)]};},
    one(){const k=new Kit(),h=new Kit(),H=12.6;mast(k,H,.13,.075,GV);return{b:k,h,L:[arm(k,h,H,1,2.6,1.1)]};},
    bridge(){const k=new Kit(),h=new Kit(),H=13;mast(k,H,.13,.075,GV);for(const s of[-1,1]){k.beam([0,H-.05+s*.12,0],[1.1,H+.12+s*.12,s*.45],.09,GV);k.box(1.45,H+.06+s*.12,s*.45,.78,.16,.32,HD);h.box(1.5,H+.02+s*.12,s*.45,.5,.05,.24,'#fff');}return{b:k,h,L:[[1.8,H]]};},
    timber(){const k=new Kit(),h=new Kit();k.cyl(0,0,0,.2,12.2,WD,.13,9).box(0,11.35,0,.12,.14,2.3,'#7b6b55').box(0,9.6,0,.12,.12,1.5,'#7b6b55');for(const z of[-1.05,0,1.05])k.cyl(0,11.49,z,.06,.24,'#6d3d2a',.04,6);for(const z of[-.65,.65])k.cyl(0,9.72,z,.05,.16,'#d9d6cc',.04,6);
      k.beam([.1,8.3,0],[.9,9.2,0],.07,GV).beam([.9,9.2,0],[2.3,9.55,0],.07,GV);cobra(k,h,2.3,9.55);return{b:k,h,L:[[2.6,9.5]]};},
    blue:()=>neck(BL),grey:()=>neck(GV),
    mast(){const k=new Kit(),h=new Kit(),H=20;mast(k,H,.24,.11,'#dfe3e4');k.cyl(0,H-.1,0,.3,.12,GV,.3,8);for(let i=0;i<4;i++){const a=(i+.5)*Math.PI/2,c=Math.cos(a),s=Math.sin(a);k.beam([0,H,0],[c*.75,H+.12,s*.75],.1,GV).box(c*.95,H-.05,s*.95,.62,.3,.62,'#5d656a',-a);h.box(c*.98,H-.1,s*.98,.48,.05,.48,'#fff',-a);}return{b:k,h,L:[[0,H]]};}
  };
  const P=[],by={};LIGHTS.forEach(l=>(by[l[2]]=by[l[2]]||[]).push(l));
  for(const t in by){const g=KIND[t](),at=by[t].map(l=>({x:l[0],y:y0(l),z:l[1],a:-l[3]}));
    add(inst(g.b.geo(),vc,at),inst(g.h.geo(),t==='mast'?flood:head,at,false));
    by[t].forEach(l=>{const c=Math.cos(l[3]),s=Math.sin(l[3]),y=y0(l);g.L.forEach(q=>{const x=l[0]+c*q[0],z=l[1]+s*q[0],m=t==='mast';lamp(x,y+q[1],z,m?14:7,m?'white':'warm',.9);if(t==='bridge'){P.push({x:l[0]+c*9.15,y:y+.35,z:l[1]+s*9.15,a:-l[3],sx:19,sz:40});return;} // kept to the deck, so none falls on the river
      const w=m?64:t==='timber'?30:36;P.push({x,y:GY+.46,z,sx:w,sz:w});});});}
  // light on the road
  {const m=inst(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),pool,P,false);m.receiveShadow=false;m.renderOrder=12;add(m);}
  // kerbed grass islands under the median poles where the two carriageways are drawn touching
  {const L=LIGHTS.filter(l=>l[4]);if(L.length){const k=new Kit();for(const[r,y,h,c]of[[1.2,.1,.24,'#c4bfb1'],[.98,.12,.25,'#8d9663']]){k.box(0,y,0,r*2,h,6.4,c);for(const e of[-1,1])k.cyl(0,y,e*3.2,r,h,c,r,16);}add(inst(k.geo(),vc,L.map(l=>({x:l[0],y:GY,z:l[1],a:-l[3]}))));}}
  // power lines from one timber pole to the next, with a little sag
  {const k=new Kit(),T=(by.timber||[]).slice().sort((a,b)=>a[1]-b[1]),n=small?4:8;for(let i=0;i<T.length-1;i++){const A=T[i],B=T[i+1],d=Math.hypot(B[0]-A[0],B[1]-A[1]);if(d>75)continue;
    for(const[y,Z]of[[11.72,[-1.05,0,1.05]],[9.88,[-.65,.65]]])for(const z of Z){const e=l=>[l[0]-Math.sin(l[3])*z,GY+.1+y,l[1]+Math.cos(l[3])*z],a=e(A),b=e(B);let p=a;for(let j=1;j<=n;j++){const u=j/n,q=[a[0]+(b[0]-a[0])*u,a[1]-d*.02*4*u*(1-u),a[2]+(b[2]-a[2])*u];k.beam(p,q,.035,'#33383b');p=q;}}}
   if(!k.empty){const m=k.mesh();m.castShadow=false;add(m);}}
}
