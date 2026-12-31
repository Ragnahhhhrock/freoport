/* Road vehicles, shaped from photographs taken on Port Beach Road and Canning Highway (listed in tools/refs/SOURCES.md). No operator names or logos are drawn.
   +x is forward, y is up, metres. White parts take the colour given to each vehicle. Tractors and semi-trailers are built around the kingpin (x = 0) so they bend there; the dog trailer is built around the middle of its container.
   Trucks are true size. Cars and rigid trucks are drawn 12% over, like the buses, so they read from above. */
import {makeCars} from './cars.js?v=4';
export function makeRoadVehicles({THREE,Kit,lite=false}){
  const V={},E=1.12,W='#ffffff',CH='#c9ced2',DK='#23282c',TY='#15181a',GL='#1f2a33',RD='#b3211c',AM='#ff9d1e',LT='#f6f3e2';
  const scaled=(k,s=E)=>k.geo(s);
  const cylZ=(k,x,y,z,r,w,c,n=12)=>k.add(new THREE.CylinderGeometry(r,r,w,n).rotateX(Math.PI/2).translate(x,y,z),c);
  const cylX=(k,x,y,z,r,w,c,n=10)=>k.add(new THREE.CylinderGeometry(r,r,w,n).rotateZ(Math.PI/2).translate(x,y,z),c);
  // solid with a side profile [[x,y]..] and width w; wt narrows it towards the top
  const prism=(k,p,w,c,wt=w,cs=null)=>{const y0=Math.min(...p.map(q=>q[1])),y1=Math.max(...p.map(q=>q[1])),h=y=>(w+(wt-w)*(y-y0)/((y1-y0)||1))/2;
    for(const s of[-1,1])k.face(p.map(q=>[q[0],q[1],s*h(q[1])]),cs||c);
    p.forEach((a,i)=>{const b=p[(i+1)%p.length];k.face([[a[0],a[1],-h(a[1])],[a[0],a[1],h(a[1])],[b[0],b[1],h(b[1])],[b[0],b[1],-h(b[1])]],c);});return k;};

  /* ---------- heavy vehicle parts ---------- */
  const wheel=(k,x,z,r=.5,w=.3,hub='#aeb4b9')=>{const s=Math.sign(z);k.roll(x,r,()=>{cylZ(k,x,r,z,r,w,TY,lite?14:18);cylZ(k,x,r,z+s*(w/2),r*.58,.05,hub,14);k.holes(x,r,z+s*(w/2+.028),s,r*.42,r*.085,lite?6:10,'#14171a',.3).box(x+r*.7,r-.025,z+s*w/2,r*.16,.05,.03,'#59616a');cylZ(k,x,r,z+s*(w/2+.03),r*.2,.06,'#6d747a',8);});}; // hand holes and a tyre valve show that it rolls
  const steer=(k,x)=>{for(const z of[-1.06,1.06])k.steer(x,z,1,0,()=>wheel(k,x,z,.5,.3));k.box(x,.4,0,.14,.16,1.9,DK);};
  const duals=(k,x)=>{for(const z of[-.93,.93])wheel(k,x,z,.5,.6,'#8d9499');k.box(x,.42,0,.16,.18,1.5,DK);};
  const plate=(k,x,y)=>k.box(x,y,0,.03,.13,.42,'#dfe8f2');
  const tank=(k,x,z,l)=>{cylX(k,x,.78,z,.31,l,CH,14);for(const d of[-l*.3,l*.3])cylX(k,x+d,.78,z,.325,.06,'#7b8389',14);};
  const chassis=(k,x0,x1)=>{for(const z of[-.42,.42])k.box((x0+x1)/2,.74,z,x1-x0,.26,.1,DK);for(let x=x0+.4;x<x1;x+=1.1)k.box(x,.78,0,.12,.16,.8,DK);};
  const rearEnd=k=>{duals(k,.68);duals(k,-.68);k.box(0,1,0,.95,.14,.95,'#3b4146').box(0,1.12,0,.7,.05,.8,'#5a6167');for(const z of[-.93,.93])for(const x of[-.68,.68])k.box(x,1.06,z,1.12,.04,.62,DK);k.box(-1.62,.62,0,.06,.4,2.3,DK);for(const z of[-.95,.95])k.box(-1.67,.72,z,.05,.14,.34,RD);};
  const bar=(k,x,h=1.75,w=2.3)=>{const n=[-w/2+.12,-.42,.42,w/2-.12];for(const z of n)k.beam([x,.42,z],[x-.05,h,z],.08,CH);for(const y of[.62,1,1.38,h])k.beam([x,y,-w/2],[x,y,w/2],.075,CH);k.box(x-.06,.38,0,.16,.34,w+.1,CH);for(const z of[-.62,.62])cylX(k,x+.05,1.2,z,.12,.08,LT);for(const z of[-w/2,w/2])k.beam([x,.6,z],[x-.45,.6,z],.07,CH).beam([x,1.38,z],[x-.45,1.38,z],.07,CH);};
  const mirror=(k,x,y,z)=>{for(const s of[-1,1])k.box(x,y,s*(z+.16),.12,.62,.2,DK).beam([x-.12,y+.55,s*(z-.02)],[x,y+.55,s*(z+.16)],.04,DK);};
  const beacon=(k,x,y)=>k.box(x,y,0,.16,.12,.85,AM);

  /* European and Japanese cab-over (Volvo FH, Scania, Mercedes-Benz, MAN, DAF, UD): 51 of the 62 single semis photographed */
  const euro=(k,barred)=>{chassis(k,-1.6,4.9);rearEnd(k);steer(k,3.95);
    prism(k,[[3.12,1],[5.2,1],[5.32,1.35],[5.32,2.02],[5.08,3.08],[4.86,3.24],[3.12,3.24]],2.46,W,2.4);
    k.face([[5.345,2.06,-1.13],[5.345,2.06,1.13],[5.11,3.02,1.08],[5.11,3.02,-1.08]],GL);k.box(5.2,2.98,0,.2,.16,2.36,DK);              // windscreen and visor
    for(const s of[-1,1]){k.box(4.62,2.06,s*1.215,.92,.78,.04,GL).box(4.1,1.05,s*1.232,.025,1.9,.02,'#8d959b').box(5.1,1.05,s*1.232,.025,.95,.02,'#8d959b').box(4.25,1.92,s*1.235,.16,.05,.03,DK);k.box(4.35,.45,s*1.08,.75,.1,.3,'#596066').box(4.35,.75,s*1.12,.75,.08,.24,'#596066');}
    k.box(5.33,1.12,0,.05,.78,1.72,'#2c3237');for(const y of[1.18,1.36,1.54,1.72])k.box(5.36,y,0,.03,.06,1.62,'#8f979d');                    // grille
    k.box(5.22,.4,0,.3,.6,2.46,W).box(5.3,.42,0,.18,.22,1.5,DK);for(const s of[-1,1])k.box(5.36,.72,s*.93,.05,.24,.42,LT).box(5.355,.72,s*1.17,.05,.2,.08,AM);plate(k,5.4,.5);
    prism(k,[[3.14,3.22],[4.86,3.22],[4.62,3.55],[4,3.98],[3.14,4.02]],2.26,W,2.02);                                                          // roof air deflector

    beacon(k,4.72,3.3);mirror(k,5.02,2.2,1.24);tank(k,2.2,1.02,1.25);k.box(2.25,.5,-1.02,1.1,.56,.48,'#8d959b').box(2.6,.95,0,.5,1.5,.5,'#30373c');cylZ(k,3.95,1.06,0,.62,2.44,DK,14);
    if(barred)bar(k,5.62,1.72);};
  // cab side fairings
  const fair=k=>{for(const s of[-1,1])k.face([[2.62,1.1,s*1.2],[3.14,1.1,s*1.2],[3.14,3.95,s*1.08],[2.86,3.95,s*1.08]],W);};
  {const k=new Kit();euro(k,false);fair(k);V.euro=k.geo();}
  {const k=new Kit();euro(k,true);fair(k);V.euroBar=k.geo();}
  /* Flat-faced American cab-over (Kenworth K104 and K200, Freightliner Argosy): tall sleeper, chrome grille, bullbar and stacks */
  {const k=new Kit();chassis(k,-1.6,4.9);rearEnd(k);steer(k,4.05);
    prism(k,[[2.7,1.05],[5.22,1.05],[5.26,2.2],[5.16,3.05],[4.7,3.3],[4.15,3.95],[2.7,3.98]],2.44,W,2.24);
    for(const s of[-1,1])k.face([[5.29,2.16,s*.05],[5.29,2.16,s*1.1],[5.2,2.98,s*1.08],[5.2,2.98,s*.05]],GL),k.box(4.62,2.12,s*1.18,.8,.74,.06,GL).box(3.3,2.3,s*1.17,.5,.4,.06,GL).box(4.4,.45,s*1.1,.9,.1,.28,CH).box(4.4,.8,s*1.12,.9,.1,.24,CH);
    k.box(5.26,1.1,0,.06,.95,1.15,CH);for(let i=-4;i<=4;i++)k.box(5.3,1.14,i*.12,.02,.86,.04,'#4b5257');for(const s of[-1,1])k.box(5.28,1.5,s*.86,.05,.22,.44,LT);
    k.box(5.24,.4,0,.26,.5,2.46,CH);plate(k,5.4,.5);for(const z of[-.8,-.4,0,.4,.8])k.box(5.02,3.12,z,.1,.09,.16,AM);beacon(k,3.6,3.98);mirror(k,5,2.2,1.22);
    for(const s of[-1,1])k.cyl(2.5,1,s*1.02,.1,3.1,CH,.1,10).cyl(2.5,1.6,s*1.02,.16,1.4,'#9da5ab',.16,10);tank(k,1.95,1.02,1.15);tank(k,1.95,-1.02,1.15);cylZ(k,4.05,1.1,0,.62,2.42,DK,14);bar(k,5.62,1.95);V.cabover=k.geo();}
  /* Bonneted (Kenworth T409, Mack Trident, Freightliner Coronado, Iveco Powerstar) */
  {const k=new Kit();chassis(k,-1.6,6.2);rearEnd(k);steer(k,5.2);
    prism(k,[[2.42,1.02],[4.3,1.02],[4.3,2.08],[3.98,3.02],[3.72,3.2],[2.42,3.24]],2.3,W,2.12);
    k.face([[4.33,2.1,-1.04],[4.33,2.1,1.04],[4.02,2.98,1],[4.02,2.98,-1]],GL).box(4.1,2.96,0,.3,.07,2.1,CH);
    for(const s of[-1,1])k.box(3.5,2.08,s*1.1,.85,.72,.07,GL).box(3.55,.45,s*1.02,1,.1,.32,CH).box(3.55,.8,s*1.06,1,.1,.26,CH);
    prism(k,[[4.28,1],[6.32,1],[6.36,1.72],[6.15,1.92],[4.28,2.12]],1.62,W,1.42);                                                             // bonnet
    for(const s of[-1,1]){k.face([[4.45,1.02,s*1.2],[4.75,1.32,s*1.2],[5.65,1.32,s*1.2],[6.2,.95,s*1.2]],W);k.face([[4.45,1.02,s*.75],[4.75,1.32,s*.75],[4.75,1.32,s*1.2],[4.45,1.02,s*1.2]],W);k.face([[4.75,1.32,s*.75],[5.65,1.32,s*.75],[5.65,1.32,s*1.2],[4.75,1.32,s*1.2]],W);k.face([[5.65,1.32,s*.75],[6.2,.95,s*.75],[6.2,.95,s*1.2],[5.65,1.32,s*1.2]],W);
      k.box(6.24,.9,s*.98,.1,.26,.4,LT).box(6.2,.9,s*1.2,.1,.2,.06,AM);k.cyl(2.3,1,s*1,.1,3,CH,.1,10).cyl(2.3,1.5,s*1,.17,1.4,'#a9b0b6',.17,10);cylX(k,4.05,1.55,s*1.08,.2,.55,CH,10);}
    k.box(6.37,.86,0,.06,.92,1.02,CH);for(let i=-4;i<=4;i++)k.box(6.41,.9,i*.105,.02,.82,.035,'#5a6268');k.box(6.42,.4,0,.28,.42,2.4,CH);plate(k,6.58,.5);
    for(const z of[-.8,-.4,0,.4,.8])k.box(3.86,3.2,z,.1,.08,.16,AM);prism(k,[[2.44,3.2],[3.6,3.2],[2.95,3.86],[2.44,3.9]],2,W,1.8);mirror(k,4.32,2.05,1.14);tank(k,1.75,1.02,1.2);tank(k,1.75,-1.02,1.2);V.bonnet=k.geo();}

  /* ---------- trailers: tri-axle, frame colour from the instance ---------- */
  const tri=(k,xs)=>{for(const x of xs)duals(k,x);const a=Math.min(...xs)-.62,b=Math.max(...xs)+.62;for(const z of[-.93,.93])k.box((a+b)/2,1.03,z,b-a,.05,.64,W).box(a+.02,.5,z,.05,.56,.62,DK);k.box((a+b)/2,.62,0,b-a-.3,.18,1,DK);};
  const tail=(k,x)=>{k.box(x,.78,0,.1,.24,2.4,W);for(const z of[-.98,.98])k.box(x-.06,.82,z,.04,.15,.36,RD).box(x-.06,.82,z*.72,.04,.15,.1,AM);plate(k,x-.07,.8);k.box(x+.05,.42,0,.1,.12,2.2,DK);};
  const rails=(k,x0,x1,bol)=>{for(const z of[-.48,.48])k.box((x0+x1)/2,1.14,z,x1-x0,.28,.16,W);for(const x of bol){k.box(x,1.2,0,.24,.2,2.44,W);for(const z of[-1.12,1.12])k.box(x,1.4,z,.14,.05,.12,'#8f979d');}for(let x=x0+1.6;x<x1-.6;x+=1.35)k.box(x,1.18,0,.1,.18,.9,W);for(const z of[-1.2,1.2])for(const x of[x0+.35*(x1-x0),x0+.62*(x1-x0)])k.box(x,1.2,z,.12,.08,.04,AM);};
  const legs=(k,x)=>{for(const z of[-.8,.8])k.box(x,.3,z,.14,.9,.14,'#8f979d').box(x,.24,z,.34,.06,.3,'#8f979d');k.box(x,.8,0,.08,.08,1.6,'#8f979d');};
  {const k=new Kit();rails(k,-11.3,.95,[.8,-4.9,-5.5,-11.15]);legs(k,-2.4);tri(k,[-7.75,-9,-10.25]);tail(k,-11.34);V.skel=k.geo();}
  {const k=new Kit();rails(k,-11.3,.95,[.8,-5.2,-11.15]);k.box(-5.17,1.35,0,12.25,.06,2.44,'#8b7a63');for(const z of[-1.22,1.22])k.box(-5.17,1.22,z,12.25,.17,.05,W);legs(k,-2.4);tri(k,[-7.75,-9,-10.25]);tail(k,-11.34);V.flat=k.geo();}
  /* Side loader: a crane at each end that swings a container to the ground. Arms stand up beside a load and fold over the deck when empty. */
  for(const load of[1,0]){const k=new Kit();rails(k,-11.9,1.7,[.8,-5.2,-11.15]);legs(k,-2.4);tri(k,[-7.75,-9,-10.25]);tail(k,-11.94);
    for(const[x,d]of[[1.32,-1],[-11.62,1]]){k.box(x,1.36,0,.5,.34,2.4,W).box(x,1.5,.75,.46,.8,.5,W);
      if(load)k.beam([x,2.1,.8],[x,3.75,.25],.3,W).beam([x,3.7,.25],[x,2.5,-.8],.24,W).beam([x,1.8,.4],[x,3.1,.42],.13,CH).box(x,2.3,-.85,.3,.3,.3,DK);
      else k.beam([x,2.1,.8],[x+d*.5,2.7,-.7],.3,W).beam([x+d*.5,2.7,-.7],[x+d*2.9,1.95,.55],.24,W).beam([x,1.75,.4],[x+d*.4,2.45,-.4],.13,CH).beam([x+d*2.9,1.95,.55],[x+d*3.4,1.6,-.5],.18,W);}
    k.box(-3.6,.55,1.02,1.2,.5,.4,DK);V[load?'side':'sideUp']=k.geo();}
  /* Five-axle dog trailer: the second trailer of a 27.5 m road train, carrying one 20 ft container */
  {const k=new Kit();rails(k,-3.25,3.2,[2.92,-2.92]);k.steer(1.88,0,1,0,()=>{for(const x of[2.5,1.25])duals(k,x);for(const z of[-.93,.93])k.box(1.88,1.03,z,2.4,.05,.64,W);k.beam([3.1,.72,-.45],[4.75,.72,0],.12,W).beam([3.1,.72,.45],[4.75,.72,0],.12,W);});cylZ(k,1.88,1.06,0,.45,1,DK,12);tri(k,[-.75,-1.95,-3.05]);tail(k,-3.62);V.dog=k.geo();}
  /* Curtain-sided semi: tinted curtains, white bulkhead and roof edge */
  {const k=new Kit();k.box(-5.6,1.15,0,13.5,.16,2.5,'#6d747a').box(-5.6,1.5,0,13.3,2.6,2.48,W).box(1.12,1.31,0,.1,2.95,2.5,'#f1f3f3').box(-12.32,1.31,0,.1,2.95,2.5,'#dfe3e5').box(-5.6,4.1,0,13.5,.18,2.5,'#eceff0').box(-5.6,1.31,0,13.4,.2,2.49,'#3a4147');
    for(let x=-12;x<1;x+=.72)for(const z of[-1.25,1.25])k.box(x,1.24,z,.05,.62,.03,'#c5cacd');k.box(-12.39,1.35,0,.03,2.85,.05,DK);legs(k,-2.4);tri(k,[-8.2,-9.45,-10.7]);tail(k,-12.36);V.curtain=k.geo();}
  /* Bulk tipper semi */
  {const k=new Kit();prism(k,[[-9.6,1.35],[.7,1.35],[1,3.15],[-10,3.15]],1.9,W,2.46);k.box(-4.5,3.12,0,11.1,.1,2.5,'#59616a');for(let x=-9;x<.8;x+=1.1)for(const s of[-1,1])k.beam([x,1.4,s*.97],[x,3.12,s*1.25],.09,W);for(const z of[-.45,.45])k.box(-4.5,1.05,z,11,.28,.14,DK);k.cyl(.75,1.3,0,.16,1.5,CH,.16,10);legs(k,-2);tri(k,[-6.5,-7.75,-9]);tail(k,-10.05);V.tipSemi=k.geo();}

  /* ---------- rigid trucks: 8 m, cab in white, body colour from the instance ---------- */
  const rig=(k,six)=>{const C='#f3f5f5';k.box(-.4,.66,0,7,.2,.8,DK);
    prism(k,[[2.2,.72],[3.82,.72],[3.92,1.05],[3.9,1.62],[3.62,2.5],[3.4,2.62],[2.2,2.62]],2.12,C,2.02);k.face([[3.93,1.66,-.98],[3.93,1.66,.98],[3.66,2.44,.94],[3.66,2.44,-.94]],GL);
    for(const s of[-1,1])k.box(3.2,1.62,s*1.02,.78,.66,.05,GL).box(3.94,.8,s*.8,.05,.2,.34,LT).box(3.9,1.75,s*1.2,.1,.5,.16,DK);
    k.box(3.93,1.08,0,.04,.34,1.4,'#2c3237').box(3.82,.36,0,.26,.36,2.14,'#e6e9ea');plate(k,3.97,.45);
    for(const z of[-.93,.93])k.steer(3,z,1,0,()=>wheel(k,3,z,.44,.26));for(const x of six?[-1.7,-2.75]:[-2.1])for(const z of[-.82,.82])wheel(k,x,z,.44,.5,'#8d9499');for(const z of[-.85,.85])k.box(-3.72,.7,z,.05,.14,.3,RD);cylX(k,1.2,.62,.85,.25,.8,CH);return k;};
  {const k=rig(new Kit(),false);k.box(-.95,.92,0,5.9,.12,2.24,'#5a6167').box(-.95,1.22,0,5.8,1.88,2.22,W).box(-.95,3.08,0,5.92,.14,2.24,'#eef1f1').box(1.98,1.04,0,.08,2.1,2.24,'#f3f5f5').box(-3.9,1.04,0,.08,2.1,2.24,'#dfe3e5').box(-.95,1.04,0,5.84,.18,2.23,'#3a4147');for(let x=-3.6;x<2;x+=.6)for(const z of[-1.12,1.12])k.box(x,.98,z,.05,.45,.03,'#c5cacd');V.rCurtain=scaled(k);}
  {const k=rig(new Kit(),true);prism(k,[[-3.75,1],[1.75,1],[1.75,2.3],[-3.9,2.05]],2.2,W);k.box(1.9,2.7,0,.95,.08,2.1,W).box(1.72,2.2,0,.08,.55,2.1,W);k.box(-1.2,2.02,0,5,.08,1.9,'#8a7a66');for(let x=-3.2;x<1.6;x+=.95)for(const z of[-1.1,1.1])k.box(x,1,z,.1,1.05,.1,W);V.rTipper=scaled(k);}
  {const k=rig(new Kit(),true);k.box(-1,.95,0,5.8,.14,1,'#3a4147').box(-1,1.12,0,5.6,1.75,2.2,W).box(-1,2.8,0,5.7,.14,2.26,W).box(-1,2.86,0,5.4,.03,2,'#4b4238');for(let x=-3.5;x<1.8;x+=.55)for(const z of[-1.12,1.12])k.box(x,1.15,z,.12,1.65,.1,W);k.beam([1.95,1.05,0],[1.95,2.3,0],.18,DK);V.rBin=scaled(k);}
  {const k=rig(new Kit(),true);k.box(-1.35,.95,0,5.1,.16,2.26,'#9b8a70').box(-1.35,.9,0,5.2,.1,2.3,'#7b8389').box(1.2,1.1,0,.08,1,2.2,'#7b8389').box(1.65,.8,0,.45,1.1,.9,'#c22a22').beam([1.65,1.9,0],[1.65,2.85,0],.32,'#c22a22').beam([1.65,2.85,.1],[-1.6,2.6,.1],.26,'#c22a22').box(-1.4,1.11,0,2.6,.75,1.7,W).box(-3.2,1.11,.2,.8,.5,1.2,'#b08d58');V.rCrane=scaled(k);}

  /* ---------- cars and utes (cars.js), vans ---------- */
  const cw=(k,x,z,r=.33)=>{const s=Math.sign(z);k.steer(x,z,x>0?1:0,0,()=>k.roll(x,r,()=>{cylZ(k,x,r,z,r,.22,TY,14);cylZ(k,x,r,z+s*.1,r*.64,.05,'#b9bfc4',12);k.holes(x,r,z+s*.128,s,r*.4,r*.13,lite?5:6,'#1b1e21',.33).box(x+r*.74,r-.014,z+s*.108,r*.12,.028,.012,'#59616a');}));}; // front wheels steer
  const lights=(k,xf,xr,y,w,yr=y)=>{for(const s of[-1,1])k.box(xf,y,s*(w/2-.24),.07,.13,.36,LT).box(xr,yr,s*(w/2-.2),.06,.17,.32,RD);k.box(xf+.02,y-.24,0,.05,.2,.9,'#262c31').box(xf+.045,y-.3,0,.02,.1,.36,'#e6ecf2').box(xr-.03,yr-.18,0,.02,.1,.36,'#e6ecf2');};
  const sills=(k,L,w)=>{k.box(0,.2,0,L-.5,.16,w-.06,DK);};
  const wing=(k,x,y,w)=>{for(const s of[-1,1])k.box(x,y,s*(w/2+.06),.16,.12,.14,W);};
  {const c=makeCars({THREE,Kit,lite});Object.assign(V,c.V);V.carLamps=c.lamps;V.carDoors=c.doors;V.carsFar=lite?null:makeCars({THREE,Kit,lite:true}).V;} // sedans, hatches, wagons, four-wheel drives and utes: cars.js
  {const k=new Kit();prism(k,[[-2.6,.36],[2.55,.36],[2.62,.72],[2.42,1.12],[1.72,1.98],[1.5,2.04],[-2.6,2.04]],1.9,W,1.74);sills(k,5.2,1.9);k.face([[2.44,1.14,-.82],[2.44,1.14,.82],[1.78,1.94,.76],[1.78,1.94,-.76]],GL).box(-2.6,1.2,0,.04,.62,1.4,GL);
    for(const s of[-1,1]){k.face([[1.05,1.16,s*.935],[2.2,1.16,s*.935],[1.62,1.86,s*.895],[1.05,1.86,s*.895]],GL);k.box(-.2,1.12,s*.93,2,.03,.03,'#b7bdc1');for(const x of[1.72,-1.55]){cylZ(k,x,.37,s*.84,.41,.2,'#101315',10);cw(k,x,s*.86,.34);}}lights(k,2.58,-2.62,.72,1.9,.95);wing(k,1.95,1.2,1.86);V.van=scaled(k);}
  return V;
}
