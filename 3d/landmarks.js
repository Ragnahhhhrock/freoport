/* Landmarks rebuilt from reference photographs (sources listed in /tools/refs/SOURCES.md). Sizes come from the surveyed OSM footprints and published figures;
   everything else is scaled off the photos. Each model sits in its own frame, in metres, on its real plot. */
import {makeBuilder} from './builder.js?v=1';
/* plain footprints that these models stand in for, by plan centre */
import {makePortBeach} from './portbeach.js?v=2';
import {makeNorthMole} from './northmole.js?v=1';
import {makeStrip,STRIP_PLOTS} from './strip.js?v=1';
import {makeTruckStop} from './truckstop.js?v=1';
export const REPLACED=[...STRIP_PLOTS,[104,855],[398,1260],[404,1356],[446,1237],[399,1455],[470,1283],[528,1317],[355,1274],[345,1278],[337,1292],[-456,690],[-106,565],[-198,1015],[60,660],[1634,-678],[1553,-655],[1526,-653],[680,-690],[648,-723.5],[667,-724]];
export function makeLandmarks({small,THREE,K,GY,scene,lamp,sign,blTop,anim,rocks}){
  const V3=THREE.Vector3,{B,mats,shape,offset,area,TAU}=makeBuilder(THREE,K,small),D2=Math.PI/180;
  /* root frame at a plan position; a is the direction of local +x measured in plan from +x towards +z */
  const root=(x,z,a=0,y=GY)=>new B({},new THREE.Matrix4().makeRotationY(-a).setPosition(x,y,z));
  const put=(b,name)=>{const g=b.build();g.name=name;scene.add(g);return g;};
  const at=(b,x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(b.m);
  const light=(b,x,y,z,r,t='warm',k=1)=>{const p=at(b,x,y,z);lamp(p.x,p.y,p.z,r,t,k);};
  const text=(b,s,x,y,z,w,h,c,o={})=>{const m=sign(s,w,h,c,o);m.applyMatrix4(b.m.clone().multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.rx||0,o.ry||0,o.rz||0)).setPosition(x,y,z)));m.castShadow=false;scene.add(m);};
  /* wall frame for the plan edge p-q with its outside facing away from the point c */
  const W=(b,p,q,c,y=0)=>{const w=b.wall(p,q,y),mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,L=Math.hypot(q[0]-p[0],q[1]-p[1]),nx=-(q[1]-p[1])/L,nz=(q[0]-p[0])/L;return(mx-c[0])*nx+(mz-c[1])*nz>=0?w:b.wall(q,p,y);};
  /* outward wall frame for edge i of a plan polygon, from its winding, so L and H shaped plans work */
  const edge=(b,p,i,y=0)=>{const q=p[i],r=p[(i+1)%p.length];return area(p)>0?b.wall(r,q,y):b.wall(q,r,y);};
  const mid=p=>[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length];
  /* how far a verandah can come out before it reaches a kerb or the water */
  const reach=(w,max,m=.5)=>{for(let d=max;d>.6;d-=.2){let ok=true;for(let i=0;i<=8&&ok;i++){const p=at(w,w.L*i/8,0,d);if(onWater(p.x,p.z)||nearRoad(p.x,p.z,m))ok=false;}if(ok)return d;}return 0;};
  const cross2=(q,x,y,z,c='#e7d8b4')=>q.bx(x-.08,x+.08,y,y+1.3,z-.08,z+.08,c).bx(x-.4,x+.4,y+.7,y+.86,z-.08,z+.08,c);
  const flag=(b,x,y,z,h,c='#eef0ee')=>b.cyl(x,y,z,.1,h,c,.05,8).ball(x,y+h,z,.14,'#c9a227');

  /* flat relief figures: the swan and lion of the markets, the spread swan on the Town Hall. k scales, f flips */
  const FIG={swan:[[-.5,.05],[-.2,-.12],[.25,-.1],[.42,.08],[.36,.3],[.5,.48],[.62,.46],[.52,.58],[.38,.56],[.24,.4],[.26,.2],[.05,.28],[-.3,.34],[-.55,.24]],lion:[[-.55,-.12],[-.42,-.12],[-.36,.08],[.05,.06],[.1,-.12],[.24,-.12],[.26,.12],[.42,.14],[.5,.3],[.42,.5],[.22,.54],[.1,.36],[-.4,.32],[-.62,.5],[-.66,.42],[-.52,.2]],spread:[[0,-.62],[.14,-.4],[.12,-.15],[.5,-.3],[.95,-.12],[1.12,.32],[.6,.3],[.22,.12],[.1,.3],[.2,.55],[.08,.72],[-.06,.6],[.02,.4],[-.1,.12],[-.22,.12],[-.6,.3],[-1.12,.32],[-.95,-.12],[-.5,-.3],[-.12,-.15],[-.14,-.4]]};
  const fig=(q,n,x,y,z,k,c,f=1)=>q.sub(x,y,z).ext(FIG[n].map(p=>[p[0]*k*f,p[1]*k]),0,.08,c);

  /* ---------- Round House, 1831 ---------- */
  {const b=root(-443,528,30*D2,GY+blTop),A=9,H=5.6,L='#d6caa8',Lt='#e6dcc0',Ld='#c8b88f';
   b.cyl(0,0,0,13,.9,'#9a9a72',10.2,36,'dark');const h=b.sub(0,.9,0);
   for(let k=0;k<12;k++){const r=k*30*D2+Math.PI/2,f=h.sub(Math.sin(r)*A,0,Math.cos(r)*A,r),w=2*A*Math.tan(15*D2)/2;
     f.bx(-w-.12,w+.12,-.8,4.75,-.9,0,L,'lime');f.bx(-w-.06,w+.06,4.75,5,-.9,.2,Lt);f.bx(-w,w,5,H,-.6,.03,L,'lime').bx(-w-.04,w+.04,H,H+.12,-.7,.12,Lt);
     // cells behind the wall: a lean-to roof falling to the courtyard, with a door to each cell
     const wi=3.9*Math.tan(15*D2)*1.38;f.face([[-w+.25,4.7,-.9],[w-.25,4.7,-.9],[wi,3.1,-3.6],[-wi,3.1,-3.6]],'#a59f90','corr').bx(-wi,wi,0,3.1,-3.8,-3.6,L,'lime');if(k%3)f.bx(-.5,.5,0,2.1,-3.86,-3.8,'#5b4433');}
   h.cyl(0,0,0,5.4,.1,'#d9cdb0',5.4,24).cyl(0,.1,0,1.5,.85,L,1.5,18,'lime').cyl(0,.95,0,1.6,.14,Lt,1.6,18).cyl(0,1,0,1.05,.12,'#2a2a28',1.05,18);
   // entry facet: raised parapet between two capped blocks, plaque, cream door and broad flight of steps
   const e=h.sub(A,0,0,Math.PI/2);for(const s of[-1,1])e.bx(s*2.25-.5,s*2.25+.5,5,H+1.15,-.9,.22,L,'lime').bx(s*2.25-.62,s*2.25+.62,H+1.15,H+1.4,-1,.34,Lt);
   e.ext([[-1.8,5],[1.8,5],[1.8,H+.85],[0,H+1.5],[-1.8,H+.85]],-.7,.8,L,'lime').beam([-1.85,H+.9,-.3],[0,H+1.55,-.3],1,Lt,.16).beam([1.85,H+.9,-.3],[0,H+1.55,-.3],1,Lt,.16);
   e.open(0,0,1.35,2.55,'rect',{g:'#d8cd9c',s:Lt,sw:.24,sill:0}).bx(-.03,.03,0,2.55,.06,.1,'#8f8660').bx(-.5,.5,3.15,3.6,.02,.08,'#24302f').cyl(-1.75,1.75,0,.18,.2,'#22262a',.18,10);
   for(let i=0;i<6;i++)e.bx(-2.1-i*.16,2.1+i*.16,-.9,-.15*i,0,.9+i*.55,'#d6cba9');
   for(const s of[-1,1]){const q=e.sub(s*2.35,0,.1,-Math.PI/2+s*.2);q.ext([[0,-.9],[4.3,-.9],[4.3,-.1],[.4,1.1],[0,1.1]],-.25,.5,Ld,'lime');}
   light(e,0,3,1.2,6);
   // Whalers Tunnel portal at the foot of the bluff, on the line of High Street, with a stair either side
   {const p=root(-443+Math.cos(30*D2)*32,528+Math.sin(30*D2)*32,30*D2-Math.PI/2),T=blTop;
    const s=new THREE.Shape();[[-3.6,0],[-3.6,4.7],[-2.2,5.6],[2.2,5.6],[3.6,4.7],[3.6,0],[1.75,0]].forEach((q,i)=>i?s.lineTo(q[0],q[1]):s.moveTo(q[0],q[1]));s.lineTo(1.75,1.9);s.absarc(0,1.9,1.75,0,Math.PI,false);s.lineTo(-1.75,0);s.lineTo(-3.6,0);
    p.ext(s,-1.4,2.4,L,'lime').bx(-1.75,1.75,0,3.6,-1.3,-1.1,'#1d1a17').beam([-3.7,4.8,-.2],[-2.2,5.75,-.2],2.6,Lt,.2).beam([3.7,4.8,-.2],[2.2,5.75,-.2],2.6,Lt,.2).bx(-2.3,2.3,5.65,5.85,-1.5,1.1,Lt);
    for(let i=-4;i<=4;i++)p.bx(i*.36-.03,i*.36+.03,0,1.9+Math.sqrt(Math.max(0,3.06-(i*.36)**2)),-.35,-.3,'#2a2b2c');
    for(const q of[-1,1]){p.ext(q>0?[[3.6,0],[9.6,0],[9.6,.7],[3.6,4.7]]:[[-3.6,0],[-3.6,4.7],[-9.6,.7],[-9.6,0]],-1,.55,L,'lime').beam([q*3.6,4.75,-.72],[q*9.7,.75,-.72],.75,Lt,.18);for(let i=0;i<9;i++)p.bx(Math.min(q*(3.6+i*.62),q*(4.22+i*.62)),Math.max(q*(3.6+i*.62),q*(4.22+i*.62)),0,4.1-i*.44,-2.6,-1,'#cbbd98');p.bx(q*9.9-.45,q*9.9+.45,0,1.5,-1.3,-.3,L,'lime').bx(q*9.9-.55,q*9.9+.55,1.5,1.7,-1.4,-.2,Lt);}
    light(p,0,2.6,.6,5);put(p,'Whalers Tunnel');}
   // signal station mast with its yard, gaff and black time ball, the gun deck and cannon
   {const m=root(-457,535,0,GY+blTop),w='#f3f4f2';m.cyl(0,0,0,.24,17,w,.1,10).beam([-4.6,10.8,0],[4.6,10.8,0],.15,w).beam([0,12.5,0],[-2.8,15.2,0],.09,w).ball(-2.1,9.3,0,.72,'#17191b').rod([-2.1,10,0],[-2.1,10.8,0],.03,'#333').cyl(0,10.3,0,.5,.12,'#26292b');
    for(const[x,z]of[[-6,-3.4],[-6,3.4],[4.4,-3.6],[4.4,3.8]])m.rod([x,.3,z],[0,12.4,0],.022,'#c9cdd0',4);for(const s of[-4.5,4.5])m.rod([s,10.8,0],[0,13.8,0],.02,'#c9cdd0',4);
    m.bx(-9.5,-3.4,0,.18,-2.4,2.4,'#8a7c69','board');for(const[a,c,d,f]of[[-9.9,-9.3,-2.8,2.8],[-9.9,-3.4,-2.8,-2.3],[-9.9,-3.4,2.3,2.8]])m.bx(a,c,0,1.15,d,f,'#d3c397','lime');
    m.bx(-7.6,-5.7,.45,.85,-.4,.4,'#7c2f22');for(const x of[-7.3,-6])for(const z of[-.5,.5])m.put(new THREE.CylinderGeometry(.24,.24,.14,12).rotateX(Math.PI/2).translate(x,.42,z),'#6d281d');m.rod([-8.7,1.35,0],[-6,1.05,0],.17,'#1e2022',12).rod([-6.6,1.1,0],[-5.8,1.02,0],.23,'#1e2022',12);put(m,'Signal mast');}
   put(b,'Round House');}

  /* ---------- Fremantle Town Hall, 1887 ---------- */
  {const S='#ded0ac',S2='#cdbb90',C='#eee4c8',SL='#5f6b7d',O={s:C,sw:.2};
   // wedge plan: William Street side runs south from the tower, Kings Square side runs south-east
   const wB=[102.4,860.6],eB=[110.2,854.9],P=[[102.4,860.6],[110.2,854.9],[138.4,870.4],[122.9,898.4],[108.4,900.2]],c0=mid(P),b=root(0,0);
   b.prism(P,0,.7,S2,'ash',.12).prism(P,.7,10.4,S,'ash');for(const[y,h,o]of[[5.2,.28,.22],[5.55,.14,.12],[9.7,.18,.15],[10.2,.35,.42],[10.55,.2,.6]])b.prism(P,y,y+h,C,'plain',o);
   const roofP=offset(P,-.5);b.prism(P,10.75,11.7,S,'ash').prism(P,11.7,11.9,C,'plain',.12).prism(roofP,11.7,11.95,'#8f9699');
   // side elevations: paired sash windows between pilasters, pedimented bay with a steep slate cap, then the hall with tall round windows and scrolled parapet
   const side=(p,q,sq)=>{const w=W(b,p,q,c0),L=w.L,x=u=>w.m.elements[0]*(q[0]-p[0])+w.m.elements[2]*(q[1]-p[1])>0?u:L-u; // u measured from the tower
     const bay=(u,n)=>{for(let i=0;i<2;i++){const e=u+(i?.75:-.75);w.open(x(e),1.1,1.05,2.7,'rect',{...O,bars:[0,1],f:'#4c3a33',sw:.16}).open(x(e),6.35,1.05,2.5,'rect',{...O,bars:[0,1],f:'#4c3a33',sw:.16});}w.ext([[x(u)-1.7,9.05],[x(u)+1.7,9.05],[x(u),9.6]],0,.3,C);};
     // corner bay beside the tower with its pyramid cap
     const v=x(5.6);w.bx(v-1.9,v+1.9,0,12.3,0,.35,S,'ash').bx(v-2.1,v+2.1,11.9,12.35,-3.6,.6,C).open(v,1.1,1.25,2.8,'rect',{...O,z:.35,bars:[0,1],f:'#4c3a33'}).open(v,6.3,1.25,2.5,'rect',{...O,z:.35,bars:[0,1],f:'#4c3a33',hood:'ped'});for(const i of[-1,0,1])w.put(new THREE.CylinderGeometry(.24,.24,.14,14).rotateX(Math.PI/2).translate(v+i*.95,11.1,.4),C);
     w.sub(v,12.35,-1.6).pyr(0,0,0,4.3,3.9,SL,'slate',.35);w.rod([v,16.2,-1.6],[v,18,-1.6],.05,'#2c2f33').beam([v-.35,17.2,-1.6],[v+.35,17.2,-1.6],.05,'#2c2f33');w.bx(v-2.3,v+2.3,5.2,5.6,0,.6,C).bx(v-2.05,v+2.05,10.2,10.75,0,.8,C);
     const hall=12.5,u1=L-hall;for(let u=9.7;u<u1-1.2;u+=3.6)bay(u);for(let u=7.9;u<u1+.2;u+=3.6)w.bx(x(u)-.22,x(u)+.22,.7,10.2,0,.2,C);
     const h0=Math.min(x(u1),x(L)),h1=Math.max(x(u1),x(L));w.bx(h0,h1,0,12,0,.3,S,'ash').bx(h0-.1,h1+.1,5.2,5.6,0,.55,C).bx(h0-.15,h1+.15,10.4,11,0,.8,C).bx(h0,h1,11,13,-.6,.3,S,'ash').bx(h0-.1,h1+.1,13,13.25,-.8,.45,C);
     for(let i=0;i<3;i++){const e=h0+2.3+i*(hall-4.6)/2;w.open(e,6.6,1.5,1.9,'round',{...O,z:.3,key:1,bars:[1,2],f:'#5a3a35',sw:.32});if(i!==1)w.open(e,1.1,1.3,2.6,'rect',{...O,z:.3,bars:[0,1],f:'#4c3a33'});}
     w.open((h0+h1)/2,.05,1.6,2.4,'round',{g:'#4a3026',s:C,z:.3,sw:.4,sill:0});w.ext([[h0+hall/2-2,4.3],[h0+hall/2+2,4.3],[h0+hall/2,5.2]],.3,.5,C);
     for(const e of[h0+1.6,(h0+h1)/2,h1-1.6]){const g=new THREE.Shape();g.absarc(0,0,1.1,0,Math.PI,false);w.sub(e,13.25,-.5).ext(g,0,.7,C);}for(let i=0;i<=3;i++)w.bx(h0+.1+i*(hall-.7)/3,h0+.6+i*(hall-.7)/3,.7,10.4,.3,.5,C);};
   side(wB,P[4],0);side(eB,P[2],1);
   // the chamfered front: flanking windows either side of the projecting tower
   const f=W(b,wB,eB,c0),mx=f.L/2;f.bx(-.3,f.L+.3,10.75,12.1,-1,.25,C);for(let i=0;i<9;i++){const e=.5+i*(f.L-1)/8;if(Math.abs(e-mx)>2.6)f.put(new THREE.TorusGeometry(.27,.08,5,12).translate(e,11.45,.3),C);}
   for(const s of[-1,1]){const e=mx+s*3.75;f.open(e,6.1,.95,2.5,'round',{...O,key:1,g:'#5d8390',gm:'glass',f:'#7a3b34'});f.bx(e+s*.85-.2,e+s*.85+.2,5.6,10.2,0,.25,C);}
   {const t=f.sub(mx,0,.2),w=5.3,h=w/2,box=(x0,x1,y0,y1,z,c,m)=>t.bx(-x0,x0,y0,y1,z-x0,z+x0,c,m);const zc=0;
    // entry stage
    t.bx(-h,h,0,5.2,-h,h,S,'ash').bx(-h-.15,h+.15,0,.8,-h,h+.15,S2,'ash').bx(-h-.2,h+.2,5.2,5.65,-h,h+.25,C).bx(-1.25,1.25,.1,3.75,h-.02,h+.06,'#1f1a17').bx(-.95,.95,.1,3.1,h+.05,h+.1,'#4b2f22');for(const s of[-1,1])t.column(s*1.5,.1,h+.28,.2,3.7,C);t.bx(-1.95,1.95,3.8,4.25,h,h+.6,C);for(let i=0;i<3;i++)t.bx(-1.9-i*.2,1.9+i*.2,0,.3-i*.1,h,h+.9+i*.35,'#cfc6b0');
    // first floor: tall arched window under a segmental pediment
    t.bx(-h,h,5.65,11.6,-h,h,S,'ash').sub(0,0,h).open(0,6.1,1.35,2.7,'round',{...O,key:1,sw:.42,sd:.22,g:'#5d8390',gm:'glass',f:'#7a3b34'});for(const s of[-1,1])t.bx(s*2.15-.28,s*2.15+.28,5.7,10.9,h,h+.22,C).bx(s*2.15-.38,s*2.15+.38,10.5,10.95,h,h+.32,S2);
    t.bx(-h-.35,h+.35,11.1,11.75,-h-.2,h+.45,C);{const g=new THREE.Shape();g.moveTo(-3,11.75);g.lineTo(3,11.75);g.quadraticCurveTo(0,13.9,-3,11.75);for(const r of[0,1,2,3])t.sub(0,0,0,r*Math.PI/2).ext(g,h-.05,.42,C);}
    // plain stage, eagle stage, clock stage, bell stage
    const sq=(r,y0,y1,c,m)=>t.bx(-r,r,y0,y1,-r,r,c,m),all=fn=>{for(let i=0;i<4;i++)fn(t.sub(0,0,0,i*Math.PI/2));};
    sq(2.55,11.75,14.1,S,'ash');sq(2.7,14.1,14.35,C);sq(2.45,14.35,17.3,S,'ash');sq(2.75,17.2,17.5,C);sq(2.95,17.5,17.8,C);
    all(q=>{for(const x of[-2.1,-1.5,1.5,2.1])q.bx(x-.2,x+.2,14.4,17.2,2.4,2.62,C);q.bx(-1.1,1.1,14.8,16.9,2.4,2.55,'#f3ecd8');fig(q,'spread',0,15.85,2.55,.95,S2);});
    sq(2.3,17.8,22.6,S,'ash');all(q=>{for(const s of[-1,1])q.bx(s*2-.28,s*2+.28,18,19.2,2.25,2.75,C).bx(s*2-.3,s*2+.3,19.2,19.5,2.25,2.85,C).bx(s*2-.24,s*2+.24,19.5,22.4,2.25,2.45,C);
      const c=q.sub(0,20.3,2.28);c.put(new THREE.TorusGeometry(1.32,.2,6,28,Math.PI),C).put(new THREE.TorusGeometry(.98,.13,8,28),C).put(new THREE.CylinderGeometry(.95,.95,.1,28).rotateX(Math.PI/2),'#26303a').put(new THREE.RingGeometry(.62,.9,28).translate(0,0,.07),'#dfe3e2').beam([0,0,.1],[0,.72,.1],.07,'#f5f5ee').beam([0,0,.1],[.42,.24,.1],.09,'#f5f5ee');c.bx(-.22,.22,1.2,1.75,-.05,.35,C);
      const g=new THREE.Shape();g.moveTo(-1.1,-1.15);g.quadraticCurveTo(0,-1.95,1.1,-1.15);g.lineTo(1.1,-1.35);g.quadraticCurveTo(0,-2.2,-1.1,-1.35);c.ext(g,0,.2,C);});
    sq(2.5,22.5,22.75,C);sq(2.62,22.75,23,C);for(const sx of[-1,1])for(const sz of[-1,1])t.lathe(sx*2.05,23,sz*2.05,[[.28,0],[.18,.15],[.34,.4],[.3,.65],[0,.85]],C,10);
    const R=2.05/Math.cos(Math.PI/8);t.ngon(0,23,0,R,4.1,S,R,8,'ash').ngon(0,23,0,R+.18,.35,C).ngon(0,26.6,0,R+.12,.25,C).ngon(0,26.85,0,R+.35,.45,C).ngon(0,27.3,0,R+.5,.15,C);
    for(let i=0;i<8;i++){const q=t.sub(0,0,0,i*Math.PI/4);if(i%2===0)q.sub(0,0,2.05).open(0,23.7,.8,1.5,'round',{s:C,sw:.18,g:'#2b2723',bars:[0,5],f:'#4a3f36'});else q.sub(0,0,2.05).open(0,23.7,.45,1.7,'round',{s:C,sw:.1,g:S2,sill:0});q.sub(0,0,0,Math.PI/8).cyl(0,23.35,R-.02,.14,3.2,C,.13,8);}
    t.ngon(0,27.45,0,2.5,4.4,SL,.85,8,'slate');for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;t.beam([Math.sin(a)*2.5,27.45,Math.cos(a)*2.5],[Math.sin(a)*.85,31.85,Math.cos(a)*.85],.13,'#cdd2d6',.08);}
    t.ngon(0,31.8,0,1.05,.2,'#39424c');for(let i=0;i<16;i++){const a=i*TAU/16;t.beam([Math.sin(a)*.95,32,Math.cos(a)*.95],[Math.sin(a)*.95,32.9,Math.cos(a)*.95],.05,'#2f3942');}t.put(new THREE.TorusGeometry(.95,.04,4,16).rotateX(Math.PI/2).translate(0,32.8,0),'#2f3942').put(new THREE.TorusGeometry(.95,.03,4,16).rotateX(Math.PI/2).translate(0,32.35,0),'#2f3942');
    flag(t,0,31.8,0,6.4);t.face([[0,37.9,0],[-1.7,38,.25],[-1.7,37,.3],[0,36.9,0]],'#23337a').face([[0,37.9,.01],[-.7,37.94,.12],[-.7,37.42,.12],[0,37.4,.01]],'#c33a3a');light(t,0,20.3,3,6);light(t,0,20.3,-3,6);light(t,0,3,4,6);}
   // low roofs behind the parapet
   {const q=offset(P,-2.2);const m=mid(q);for(let i=0;i<q.length;i++){const p=q[i],r=q[(i+1)%q.length];b.face([[p[0],11.9,p[1]],[r[0],11.9,r[1]],[m[0],14.6,m[1]]],'#8e989d','corr');}}
   put(b,'Town Hall');}

  /* ---------- Fremantle Ports administration building, 1964 ---------- */
  {const b=root(-281.9,403.5,.527),WH='#efeee6',BL='#2f7f9d',G='#2a3b49',X=14.9,Y0=5.2,FH=3.15,N=10,TOP=Y0+FH*N+.6;
   // podium: folded-plate canopy on fins, glazed to the forecourt and screened with pierced blocks elsewhere (long axis across the slab)
   const PX=15.4,PZ=28.6;b.bx(-PX+1.2,PX-1.2,0,4.3,-PZ+1.2,PZ-1.2,'#3a4a55','plain').bx(-PX+.6,PX-.6,4.3,4.7,-PZ+.6,PZ-.6,'#a9aaa4');
   for(const[r,L,d]of[[0,PX,PZ],[Math.PI,PX,PZ],[Math.PI/2,PZ,PX],[-Math.PI/2,PZ,PX]]){const s=b.sub(0,0,0,r),n=Math.round(L*2/2.3),w=L*2/n;for(let i=0;i<n;i++){const x=-L+i*w;s.face([[x,4.1,d],[x+w*.5,5.6,d],[x+w*.5,5.6,d-3],[x,4.1,d-3]],WH).face([[x+w*.5,5.6,d],[x+w,4.1,d],[x+w,4.1,d-3],[x+w*.5,5.6,d-3]],'#d9d8cf').face([[x,4.1,d-.9],[x+w,4.1,d-.9],[x+w*.5,5.5,d-.9]],'#8b8f8c');s.bx(x-.12,x+.12,0,4.15,d-1.25,d-.25,WH);
       if(r===Math.PI||r===-Math.PI/2)for(let j=0;j<9;j++)s.bx(x+.2,x+w-.2,.5+j*.4,.62+j*.4,d-1.2,d-1,'#e4e0d2');else s.bx(x+.2,x+w-.2,.2,3.9,d-1.2,d-1.1,G,'glass');}}
   // office slab: thirteen bays, dark sashes under teal spandrels, blank ends
   const Z=7;b.bx(-X,X,4.7,TOP,-Z+.35,Z-.35,'#d8d8d0').bx(-X-.4,-X,4.7,TOP,-Z,Z,WH).bx(X,X+.4,4.7,TOP,-Z,Z,WH);
   for(const r of[0,Math.PI]){const s=b.sub(0,0,0,r),n=13,w=X*2/n;for(let j=0;j<N;j++){const y=Y0+j*FH;s.bx(-X,X,y,y+.28,Z-.4,Z+.02,WH);for(let i=0;i<n;i++){const x=-X+i*w;s.bx(x+.12,x+w-.12,y+.28,y+2.05,Z-.36,Z-.22,G,'glass').bx(x+.12,x+w-.12,y+2.12,y+FH-.04,Z-.36,Z-.1,BL).bx(x+w/2-.07,x+w/2+.07,y+.28,y+FH,Z-.3,Z-.04,WH);if((i*7+j*3)%5===0)s.bx(x+.2,x+w-.2,y+1.1,y+2,Z-.24,Z-.18,'#b9bfbd');}s.bx(-X,X,y+2.03,y+2.14,Z-.4,Z-.04,WH);}
     for(let i=0;i<=n;i++)s.bx(-X+i*w-.1,-X+i*w+.1,4.7,TOP,Z-.4,Z+.1,WH);
     // recessed clerestory and the flared crown that carries the name
     s.bx(-X-.2,X+.2,TOP,TOP+1.2,Z-.9,Z-.75,G,'glass');s.ext([[Z-.6,TOP+1.2],[Z+.5,TOP+1.2],[Z+.85,TOP+3.1],[Z+.5,TOP+3.1],[Z-.6,TOP+1.6]].map(p=>p),0,0.001,WH);s.face([[-X-.8,TOP+1.2,Z+.45],[X+.8,TOP+1.2,Z+.45],[X+.8,TOP+3.1,Z+.9],[-X-.8,TOP+3.1,Z+.9]],WH).face([[-X-.8,TOP+1.2,Z+.45],[X+.8,TOP+1.2,Z+.45],[X+.8,TOP+1.2,Z-1],[-X-.8,TOP+1.2,Z-1]],'#cfcfc6');}
   for(const e of[-1,1]){b.bx(e>0?X-.5:-X+.3,e>0?X-.3:-X+.5,TOP,TOP+1.2,-Z+.8,Z-.8,G,'glass').face([[e*(X+.45),TOP+1.2,-Z-.4],[e*(X+.45),TOP+1.2,Z+.4],[e*(X+.9),TOP+3.1,Z+.9],[e*(X+.9),TOP+3.1,-Z-.9]],WH);}b.bx(-X-.7,X+.7,TOP+1.9,TOP+2.1,-Z-.7,Z+.7,'#b9bab3');
   text(b,'FREMANTLE PORTS',-1,TOP+2.15,-Z-.72,17,1.5,'#274a8c',{ry:Math.PI,rx:0});{const e=b.sub(X+.42,0,0,Math.PI/2);text(e,'FREMANTLE',2.6,8.9,.04,4.6,.6,'#4d4d49');text(e,'PORT AUTHORITY',2.6,8.1,.04,6,.6,'#4d4d49');}
   for(const y of[TOP-3,TOP-7])b.bx(-X-.46,-X-.4,y,y+.6,-4.6,-3.8,'#22303b');for(let i=0;i<7;i++)b.bx(X-1.6+.1,X-1.35,TOP+3.1,TOP+5,-6+i*1.9,-5.6+i*1.9,'#eceeee');
   // service tower on the town side: blank panel between dark slots, rounded flanks with a stack of slit windows
   {const x0=1.6,x1=13.4,T=TOP+7.4,zi=Z-.2,zo=Z+8.2,p=[[x0,zi],[x0,zo-1.6],[x0+.5,zo-.5],[x0+1.6,zo],[x1-1.6,zo],[x1-.5,zo-.5],[x1,zo-1.6],[x1,zi]];b.prism(p,4.7,T,WH).prism(p,T,T+.5,WH,'plain',.05);b.bx(x0,x1,TOP,T,-1.5,zi+.1,WH);
    for(const x of[x0+1.75,x1-1.75])b.bx(x-.14,x+.14,5,T-.6,zo-.05,zo+.03,'#33393d');b.bx(x0+1.95,x1-1.95,5,T+.9,zo-.1,zo+.22,WH);
    for(const[x,s]of[[x0,-1],[x1,1]])for(let i=0;i<38;i++)b.bx(x-.04,x+.04,6+i*1.03,6.42+i*1.03,zi+1.2,zi+2.1,'#2b353c');
    // round signal station, gallery, railing and lattice mast
    const cx=(x0+x1)/2,cz=2.6;b.cyl(cx,T,cz,4.6,2.1,WH,4.6,32).cyl(cx,T+2.1,cz,5.9,.35,WH,6.1,32).cyl(cx,T+2.45,cz,4.5,.7,WH,4.5,32).cyl(cx,T+3.15,cz,4.3,1.9,G,4.6,24,'glass').cyl(cx,T+5.05,cz,5.3,.45,WH,5.5,32).cyl(cx,T+5.5,cz,4.2,.25,'#d0d2cc',4.2,28);
    for(let i=0;i<24;i++){const a=i*TAU/24,q=[Math.cos(a),Math.sin(a)],r=(i+1)*TAU/24;if(i%2)b.beam([cx+q[0]*4.35,T+3.1,cz+q[1]*4.35],[cx+q[0]*4.65,T+5.1,cz+q[1]*4.65],.14,WH);for(const[R,y]of[[5.9,T+2.45],[5.2,T+5.5]]){b.rod([cx+q[0]*R,y,cz+q[1]*R],[cx+q[0]*R,y+1,cz+q[1]*R],.035,'#f3f4f2',5);b.rod([cx+q[0]*R,y+1,cz+q[1]*R],[cx+Math.cos(r)*R,y+1,cz+Math.sin(r)*R],.035,'#f3f4f2',5);}}
    const y=T+5.75,w='#f4f5f3';for(const[a,c]of[[-1,-1],[1,-1],[1,1],[-1,1]])b.beam([cx+a*.9,y,cz+c*.9],[cx+a*.18,y+10,cz+c*.18],.13,w);for(let i=0;i<8;i++){const q=.9-i*.09,r=q-.09,h=y+i*1.25;for(const s of[-1,1]){b.beam([cx-q*s,h,cz-q],[cx+r*s,h+1.25,cz-r],.07,w).beam([cx-q*s,h,cz+q],[cx+r*s,h+1.25,cz+r],.07,w).beam([cx-q,h,cz-q*s],[cx-r,h+1.25,cz+r*s],.07,w).beam([cx+q,h,cz-q*s],[cx+r,h+1.25,cz+r*s],.07,w);}}
    for(const[h,l]of[[4,3.2],[6.6,2.6],[9,1.9]]){b.bx(cx-l,cx+l,y+h,y+h+.12,cz-.6,cz+.6,w);for(const s of[-1,1])b.beam([cx-l,y+h+.8,cz+s*.6],[cx+l,y+h+.8,cz+s*.6],.05,w).beam([cx+s*l,y+h,cz],[cx+s*.3,y+h-1.3,cz],.08,w);}
    b.cyl(cx,y+10,cz,.12,6,w,.05,8);for(const[x,h]of[[1.3,5],[-1.2,7.4],[1,2.6]])b.put(new THREE.CylinderGeometry(.6,.6,.3,16).rotateX(Math.PI/2).translate(cx+x,y+h,cz+.8),w);b.ball(cx-1.5,y+3,cz-.6,.75,w).beam([cx-1.6,y+10.6,cz],[cx+1.6,y+10.6,cz],.22,w);
    light(b,cx,T+4,cz,16,'warm',.8);light(b,cx,y+16.2,cz,6,'red',1);}
   for(const x of[-9,0,9])light(b,x,3.4,PZ+.3,6);for(const z of[-16,0,16])light(b,PX+.3,3.4,z,6);
   put(b,'Fremantle Ports building');}
  /* ---------- Fremantle Railway Station, 1907: brick and Donnybrook stone street front, grand arched entry, long gabled platform roof ---------- */
  {const b=root(124,538.3),BR='#9c4f3d',ST='#d9c9a6',S2='#c3ae86',EN='#c2a680',E2='#ab8f68',GR='#39594e',IR='#8d979b',HH=6.5;
   // a run of street wall from x0 to x1 in the plane z: plinth, brick panels between channelled stone pilasters, entablature and parapet
   const run=(w,x0,x1,o={})=>{const L=x1-x0,n=Math.max(1,Math.round(L/(o.bay||4.4))),bw=L/n;w.bx(x0,x1,0,HH-.2,-.5,0,BR,'brick').bx(x0,x1,0,.95,-.5,.14,S2,'ash').bx(x0,x1,.95,1.12,-.5,.2,ST).bx(x0,x1,2.75,3,-.5,.05,ST).bx(x0,x1,4.35,5.05,-.5,.12,ST,'ash').bx(x0,x1,5.05,5.3,-.5,.34,ST).bx(x0,x1,5.3,5.42,-.5,.5,ST).bx(x0,x1,HH-.2,HH,-.55,.1,ST);w.bx(x0,x1,4.22,4.35,0,.09,GR);
     for(let i=0;i<=n;i++){const x=Math.min(x1-.4,Math.max(x0+.4,x0+i*bw));w.bx(x-.4,x+.4,0,4.4,-.1,.24,ST,'ash').bx(x-.45,x+.45,5.42,HH+.12,-.5,.16,ST).bx(x-.55,x+.55,HH+.12,HH+.26,-.6,.24,ST);}
     for(let i=0;i<n;i++){const x=x0+(i+.5)*bw;if(o.skip&&o.skip(x))continue;if(o.door&&i%3===1)w.open(x,0,1.3,2.5,'rect',{s:ST,g:'#7c2b27',sill:0}).open(x,2.75,1.3,.7,'rect',{s:ST,bars:[1,0]});else w.open(x,1.35,1.5,2.35,'rect',{s:ST,sw:.24,bars:[1,1],f:'#efe9d8'});}};
   const domed=(w,x,y,z,s=1,ST='#d9c9a6',S2='#c3ae86')=>{w.bx(x-.8*s,x+.8*s,y,y+1*s,z-.8*s,z+.8*s,ST,'ash').bx(x-.95*s,x+.95*s,y+1*s,y+1.2*s,z-.95*s,z+.95*s,ST).cyl(x,y+1.2*s,z,.72*s,.3*s,S2,.72*s,14).dome(x,y+1.5*s,z,.74*s,.95*s,S2,16).lathe(x,y+2.4*s,z,[[.16*s,0],[.08*s,.18*s],[.15*s,.32*s],[0,.55*s]],ST,8);};
   // semicircular parapet with a tympanum
   const arc=(w,x,y,z,r,t,fill)=>{const g=new THREE.Shape();g.absarc(0,0,r,0,Math.PI,false);g.lineTo(-r,0);w.sub(x,y,z).ext(g,-.4,.4,fill||ST,fill?'brick':'ash',16);const h=new THREE.Shape();h.absarc(0,0,r+.18,0,Math.PI,false);h.absarc(0,0,r-t,Math.PI,0,true);w.sub(x,y,z).ext(h,-.5,.75,ST,'plain',18);};
   run(b,0,6.2);run(b,20.8,47,{door:1});run(b,63,63.01);
   // main block body, side walls and roofs
   b.bx(0,63,0,6.1,-11.3,-.4,BR,'brick').bx(77,107,0,6.1,-11.3,-.4,BR,'brick').bx(63,77,0,5.2,-12.6,-11.9,BR,'brick');for(const[x0,x1]of[[0,63],[77,107]])b.hip(x0+.5,x1-.5,-11,-.9,6,2.2,IR,{ov:0});
   for(const[x,r]of[[0,-Math.PI/2],[63,Math.PI/2],[77,-Math.PI/2],[107,Math.PI/2]])run(b.sub(x,0,r>0?0:-11.3,r),0,11.3,{bay:3.8});
   // stone entry pavilion
   {const e=b.sub(13.5,0,.25);e.bx(-7.2,7.2,0,7.9,-3,0,EN,'ash').bx(-7.35,7.35,0,.9,-3,.16,E2,'ash').bx(-7.4,7.4,5.75,6.1,-3,.22,EN).bx(-7.6,7.6,6.1,6.4,-3,.42,EN).bx(-7.3,7.3,7.9,8.1,-3.1,.12,EN);
    for(const s of[-1,1]){for(const x of[6.5,3.35])e.bx(s*x-.72,s*x+.72,0,5.75,0,.2,EN,'ash').bx(s*x-.8,s*x+.8,0,1,0,.34,E2,'ash');e.bx(s*4.9-.55,s*4.9+.55,6.4,8.6,-2,.2,EN,'ash').bx(s*4.9-.65,s*4.9+.65,8.6,8.8,-2.1,.3,EN);domed(e,s*6.4,7.9,-.7,1,EN,E2);
      e.open(s*4.95,.1,1.35,2.9,'round',{s:EN,sw:.3,g:'#7e2723',sill:0});{const g=new THREE.Shape();g.absarc(0,0,.66,0,Math.PI,false);e.sub(s*4.95,3,.08).ext(g,0,.06,'#2d7f86');}e.beam([s*4.95-.7,4.95,.08],[s*4.95+.7,4.95,.08],.22,E2).ball(s*4.95,4.95,.1,.3,E2,1,8);
      const c=e.sub(s*3.35,3,.2);c.put(new THREE.TorusGeometry(.42,.12,6,18).scale(1,1.25,1),E2).ext([[-.6,.62],[.6,.62],[0,1]],0,.2,E2);e.column(s*2.2,.05,.34,.27,4.75,EN);}
    e.bx(-1.85,1.85,.02,4.55,-.02,.05,'#1b1815').bx(-2.75,2.75,5.8,6.4,0,.62,EN).bx(-2.6,2.6,4.8,5.55,0,.42,EN,'ash').bx(-2.75,2.75,5.55,5.8,0,.6,EN);for(let i=-5;i<=5;i++)e.ball(i*.38,5.15,.44,.15,E2,.8,6);
    // great arch with its fanlight, clock and lettering
    const y=6.4,A=e.sub(0,y,0),g=new THREE.Shape();g.absarc(0,0,4.15,0,Math.PI,false);g.lineTo(-4.15,0);A.ext(g,-2.6,2.72,EN,'ash',24);for(const[R,r,z]of[[4.35,4,.45],[2.75,2.25,.4]]){const h=new THREE.Shape();h.absarc(0,0,R,0,Math.PI,false);h.absarc(0,0,r,Math.PI,0,true);A.ext(h,0,z,'#cdb48f','plain',24);}
    {const h=new THREE.Shape();h.absarc(0,0,2.25,0,Math.PI,false);A.ext(h,.12,.05,'#33535d','glass',20);}for(let i=1;i<6;i++){const a=i*Math.PI/6;A.beam([0,0,.2],[Math.cos(a)*2.25,Math.sin(a)*2.25,.2],.07,'#2f8a90');}for(const r of[1.2,1.75])A.put(new THREE.TorusGeometry(r,.045,4,20,Math.PI).translate(0,0,.2),'#2f8a90');
    A.put(new THREE.CylinderGeometry(.68,.68,.14,24).rotateX(Math.PI/2).translate(0,.95,.28),'#2c5358').put(new THREE.CylinderGeometry(.56,.56,.05,24).rotateX(Math.PI/2).translate(0,.95,.37),'#f6f5ec').beam([0,.95,.42],[0,1.38,.42],.05,'#22262a').beam([0,.95,.42],[.28,1.1,.42],.06,'#22262a');
    const T='FREMANTLE RAILWAY STATION';[...T].forEach((c,i)=>{if(c===' ')return;const a=Math.PI*(.95-.9*i/(T.length-1));text(A,c,Math.cos(a)*3.38,Math.sin(a)*3.38,.2,.55,.62,'#fffdf4',{rz:a-Math.PI/2});});
    A.lathe(0,4.3,-.8,[[.55,0],[.5,.3],[.2,.5],[.34,.8],[.14,1.2],[.24,1.5],[.08,1.9],[.08,2.1]],EN,12);flag(A,0,6.2,-.8,5);e.skin([[-3.9,7.9,-2.8],[-2.7,9.2,-2.8],[0,9.9,-2.8],[2.7,9.2,-2.8],[3.9,7.9,-2.8]],[[-3.9,7.9,-9],[-2.7,9.2,-9],[0,9.9,-9],[2.7,9.2,-9],[3.9,7.9,-9]],IR,'corr');light(e,0,3.4,1.4,8);}
   // small arched parapet, the big blind arch with its pair of domes, and the arches on the east wing
   arc(b,26,HH,-.1,1.9,.4);b.bx(24,28,HH-.1,HH+.1,-.5,.25,ST);for(const x of[23.6,28.4])domed(b,x,HH,-.5,.5);
   {const c=b.sub(55,0,.2);run(c,-8,8,{bay:4,door:1});c.bx(-6,6,HH-.1,HH+.9,-.8,.05,ST,'ash').bx(-6.2,6.2,HH+.9,HH+1.1,-.9,.25,ST);arc(c,0,HH+.9,0,3.1,.55,'#a5654f');for(let i=1;i<6;i++){const a=i*Math.PI/6;c.beam([Math.cos(a)*1.1,HH+.9+Math.sin(a)*1.1,.06],[Math.cos(a)*2.6,HH+.9+Math.sin(a)*2.6,.06],.12,ST);}c.lathe(0,HH+4.2,-.3,[[.4,0],[.2,.25],[.3,.5],[0,.95]],ST,10);for(const s of[-4.9,4.9])domed(c,s,HH+1.1,-.6,.9);}
   run(b.sub(0,0,-11.9),63,77,{bay:4.6,skip:x=>Math.abs(x-70)<2});b.bx(68.4,71.6,.05,3.4,-11.95,-11.8,'#23211f').bx(68,72,3.4,3.8,-11.9,-11.6,ST);
   run(b,77,107,{bay:5,door:1});for(const x of[82.4,102.4]){arc(b,x,HH,-.1,2.1,.45);b.bx(x-2.5,x+2.5,HH-.1,HH+.12,-.5,.25,ST);}
   {const w=b.wall([80.5,0],[106,0]),d=reach(w,2.6);if(d)w.face([[0,4.1,.1],[w.L,4.1,.1],[w.L,3.35,d],[0,3.35,d]],'#a9b1b3','corr').bx(0,w.L,3.2,3.36,d-.12,d,GR);if(d)for(let i=0;i<=6;i++)w.rod([i*w.L/6,0,d-.1],[i*w.L/6,3.3,d-.1],.07,GR);}
   // platform side: gabled iron roof on timber posts over the platform
   {const z0=-21.1,z1=-11.6;b.bx(-3.5,106.5,0,1.36,z0,z1,'#9a7a6c','conc').gable(-3.5,106.5,z0+.4,z1,5.3,3,'#98a3a6',{ov:.3,end:.3,fascia:'#4b4038'});for(let x=-1;x<106;x+=7.6){for(const z of[z0+1.6,z1-.8])b.bx(x-.15,x+.15,1,5.4,z-.15,z+.15,'#5a3a2c').beam([x,4.4,z],[x+1.1,5.3,z],.12,'#5a3a2c').beam([x,4.4,z],[x-1.1,5.3,z],.12,'#5a3a2c');b.beam([x,5.35,z0+.5],[x,5.35,z1],.16,'#5a3a2c').beam([x,5.35,z0+1.6],[x,8,(z0+z1)/2],.12,'#5a3a2c').beam([x,5.35,z1-.8],[x,8,(z0+z1)/2],.12,'#5a3a2c');light(b,x,5,(z0+z1)/2,5);}for(const x of[-3.4,106.4])b.face([[x,5.4,z0+.6],[x,5.4,z1],[x,8.2,(z0+z1)/2]],'#aab2b4','corr');}
   put(b,'Railway Station');}

  /* ---------- Fremantle Markets, 1897 ---------- */
  {const BR='#94402f',C='#e9ddbd',GN='#2f5b45',P=[[9,1138],[4,1087],[7,1083],[33,1080],[36,1106],[89,1100],[91,1107],[126,1102],[128,1113],[126.1,1117],[118.8,1124.4],[110.6,1128.9],[108,1131.1],[101,1132],[101,1130]],b=root(0,0),c0=[30,1112],H=6;
   b.prism(P,0,H-.3,BR,'brick').prism(P,0,.8,C,'plain',.08).prism(P,4.75,5,C,'plain',.2).prism(P,5,5.15,C,'plain',.34).prism(P,H-.3,H,C,'plain',.14).prism(offset(P,-.45),H-.05,H+.02,'#a3a9a9');
   const L3=(x,z)=>[x,z],turret=(w,x,y0,y1,r)=>{let y=y0,i=0;while(y<y1-.05){const h=Math.min(.55,y1-y);w.ngon(x,y,.05,r,h,i%2?C:BR,r,8,i%2?'plain':'brick');y+=h;i++;}w.ngon(x,y1,.05,r+.16,.22,C).ngon(x,y1+.22,.05,r+.05,.4,C).ngon(x,y1+.62,.05,r+.05,.3,C,r*.35,8);};
   // stepped gable with banded turrets, the name board, 1897 panel with swan and lion, and a finial
   const gable=(w,x,name,o={})=>{const q=w.sub(x,0,0),W2=o.corner?2.5:3.4,g=o.corner?.74:1;q.bx(-W2,W2,0,8.6,-.6,.22,BR,'brick').bx(-W2-.3,W2+.3,6.1,6.35,-.6,.5,C).bx(-W2,W2,6.35,7.9,-.55,.3,C).bx(-W2,W2,7.9,8.1,-.6,.45,C).bx(-2.7*g,2.7*g,8.1,9.1,-.5,.3,'#f1eee2').bx(-2.8*g,2.8*g,9.1,9.28,-.55,.42,C);
     q.ext([[-2.9*g,9.2],[2.9*g,9.2],[0,9.2+2.5*g]],-.45,.65,BR,'brick').beam([-3.05*g,9.2,-.1],[0,9.2+2.75*g,-.1],.85,C,.22).beam([3.05*g,9.2,-.1],[0,9.2+2.75*g,-.1],.85,C,.22);text(q,name,0,7.12,.32,5.6*g,1.15*g,'#7c2e26');if(o.corner)for(const x of[-1.15,0,1.15])q.bx(x-.42,x+.42,8.3,8.95,.26,.34,'#6d6552');else{q.bx(-.7,.7,9.4,10,.18,.3,C);text(q,'1897',0,9.7,.33,1,.5,'#7c2e26');}
     for(const s of[-1,1]){turret(q,s*W2,5.1,9.6,.5);if(!o.corner)fig(q,s<0?'swan':'lion',s*1.15,8.45,.3,1,s<0?'#23262a':'#4a4640',s<0?1:-1);if(!o.corner)q.ext(s>0?[[3.4,6],[6.6,6],[6.6,6.6],[3.4,7.7]]:[[-3.4,6],[-3.4,7.7],[-6.6,6.6],[-6.6,6]],-.4,.5,C);if(!o.corner)for(let i=0;i<2;i++)q.bx(s*(4.2+i*1.1)-.35,s*(4.2+i*1.1)+.35,6.2,6.7,.1,.14,'#6d6552');}
     if(o.top)turret(q,0,11.4,12.9,.36);
     if(o.arch){q.open(0,.05,3.1,2.5,'goth',{s:C,sw:.55,sd:.45,g:'#231f1c',sill:0});for(let i=-3;i<=3;i++)q.bx(i*.42-.03,i*.42+.03,3.2,4.7-Math.abs(i)*.35,.12,.18,'#d8c58a');for(const s of[-1,1])q.open(s*2.75,.05,1,2.3,'goth',{s:C,sw:.25,sd:.3,g:'#2c2a27',sill:0});}};
   const front=(w,o)=>{const L=w.L,n=Math.round(L/4.5),bw=L/n;for(let i=0;i<=n;i++){const x=Math.min(L-.35,Math.max(.35,i*bw));for(let k=0;k<7;k++)w.bx(x-.45,x+.45,k*.62,k*.62+.62,0,.18,k%2?C:BR,k%2?'plain':'brick');w.bx(x-.3,x+.3,5.15,H+.05,0,.22,C).ext([[x-.55,H],[x+.55,H],[x+.35,H+.35],[x,H+.75],[x-.35,H+.35]],-.3,.55,C);w.bx(x-.2,x+.2,4.35,4.75,0,.3,C);}
     for(let i=0;i<n;i++){const x=(i+.5)*bw;if(o.arch&&Math.abs(x-o.arch)<3.6)continue;if(i%3===1)w.open(x,.05,1.5,2.7,'seg',{s:C,sw:.25,g:'#4b2a22',sill:0}).bx(x-.03,x+.03,.05,2.7,.07,.1,'#d9c48c');else w.open(x,.75,2.5,2.2,'seg',{s:C,sw:.22,bars:[2,1],f:'#3c4a42'});}
     // street verandah: green iron posts and lace, cream signboards, bullnosed red and cream striped iron
     const d=reach(w,3.2);if(d<1)return;const st=Math.round(L/1.25),e=o.gap,V=(u,y)=>u;for(let i=0;i<st;i++){const x0=i*L/st,x1=(i+1)*L/st;if(e&&x1>e-3.3&&x0<e+3.3)continue;const cc=i%2?'#e6d3bf':'#b0615a';w.face([[x0,4.62,.15],[x1,4.62,.15],[x1,4.05,d*.62],[x0,4.05,d*.62]],cc,'corr').face([[x0,4.05,d*.62],[x1,4.05,d*.62],[x1,3.72,d*.9],[x0,3.72,d*.9]],cc,'corr').face([[x0,3.72,d*.9],[x1,3.72,d*.9],[x1,3.45,d],[x0,3.45,d]],cc,'corr');}
     const np=Math.round(L/3.9);for(let i=0;i<=np;i++){const x=Math.min(L-.12,Math.max(.12,i*L/np));if(e&&Math.abs(x-e)<3)continue;w.cyl(x,0,d-.15,.13,1,GN,.1,8).cyl(x,1,d-.15,.075,2.05,GN,.065,8).cyl(x,2.45,d-.15,.13,.12,GN,.13,8);for(const s of[-1,1])w.ext([[x,2.55],[x,3.02],[x+s*.75,3.02],[x+s*.3,2.88]],d-.18,.05,'#c98f6e');}
     const seg=e?[[0,e-3.3],[e+3.3,L]]:[[0,L]];for(const[a,z]of seg){if(z-a<1)continue;w.bx(a,z,3.02,3.12,d-.2,d-.05,GN).bx(a,z,3.38,3.48,d-.2,d-.02,GN).bx(a,z,3.12,3.38,d-.16,d-.1,C);const m=Math.round((z-a)/1.3);for(let i=0;i<=m;i++)w.bx(a+i*(z-a)/m-.04,a+i*(z-a)/m+.04,3.05,3.45,d-.18,d-.06,GN);}
     for(let x=3;x<L;x+=7.8)light(w,x,3,d*.5,4.5);};
   const wS=W(b,P[0],P[1],c0),wC=W(b,P[1],P[2],c0),wH=W(b,P[2],P[3],c0);
   // South Terrace front runs from the Scots Church end (P0) to the corner (P1)
   const rev=Math.hypot(at(wS,0,0,0).x-9,at(wS,0,0,0).z-1138)>5,uS=u=>rev?wS.L-u:u;gable(wS,uS(7.5),'MARKETS',{});front(wS,{});{const x=uS(30),q=wS.sub(x,0,0);q.bx(-2.2,2.2,5.1,6.6,-.4,.3,C).ext([[-2.4,6.6],[2.4,6.6],[0,7.8]],-.4,.6,BR,'brick').beam([-2.5,6.6,0],[0,7.95,0],.7,C,.16).beam([2.5,6.6,0],[0,7.95,0],.7,C,.16);text(q,'FREMANTLE',0,5.95,.32,3.6,.75,'#7c2e26');}
   {const q=wC.sub(wC.L/2,0,0);gable(q.sub(0,0,.1),0,'MARKETS',{corner:1});q.bx(-2.45,2.45,0,4.6,.2,.36,'#ddd0ae').open(0,.05,1.5,2.3,'goth',{s:C,sw:.4,sd:.3,z:.36,g:'#33201b',sill:0});front(wC,{arch:wC.L/2});}
   const rh=Math.hypot(at(wH,0,0,0).x-7,at(wH,0,0,0).z-1083)>5,uH=u=>rh?wH.L-u:u;gable(wH,uH(19),'FREMANTLE',{arch:1,top:1});front(wH,{arch:uH(19),gap:uH(19)});
   // brick returns on the sides that are not on the street
   for(const[p,q]of[[P[0],P[14]],[P[4],P[5]],[P[6],P[7]]]){const w=W(b,p,q,[60,1118]);for(let x=2.5;x<w.L-1;x+=5)w.bx(x-.3,x+.3,0,H,0,.16,C).open(x+2.4,1.6,1.4,1.9,'seg',{s:C,sw:.15,bars:[1,2],f:'#d9d2bd'});}
   // market halls: pale iron roofs with glazed clerestory lanterns
   {const r=root(56.5,1118.6,-.087);r.s=b.s;r.hip(-46.5,44,-13,11.5,H,4.6,'#d7dddd',{ov:-.2,k:.8});r.bx(-32,30,H+3.6,H+5.6,-4.2,2.7,'#39434a','glass').gable(-32,30,-4.2,2.7,H+5.6,1.5,'#e2e7e7',{ov:.5,wall:'#cfd5d5'});for(let x=-32;x<=30;x+=2.6)for(const z of[-4.25,2.75])r.bx(x-.06,x+.06,H+3.6,H+5.6,z-.05,z+.05,'#e9ecec');for(const x of[-24,-6,14,26])r.cyl(x,H+6.9,-.75,.4,.9,'#c4cacc',.4,12).cyl(x,H+7.8,-.75,.65,.35,'#d5dadb',.15,12);
    const n=root(19.6,1094,-.098);n.s=b.s;n.hip(-12.5,12.5,-11,14,H,3.8,'#d7dddd',{ov:-.2,k:.8});}
   put(b,'Fremantle Markets');}

  /* ---------- Fremantle Prison, 1850s ---------- */
  {const L='#d8ccac',L2='#ece2c6',IR='#a7b0b2',IRD='#3b2621',b=root(0,0),Q0=[349,1387],Q1=[453,1285],cb=[415,1350],H=12.6;
   const w=W(b,Q0,Q1,cb),LL=w.L,D=16.6;
   // four tiers of cells, 145 m long
   w.bx(0,LL,0,H,-D,0,L,'lime').bx(-.12,LL+.12,0,.5,-D-.12,.12,L2).hip(0,LL,-D,0,H,4.3,IR,{ov:.45,fascia:IRD}).bx(6,LL-6,H+3.9,H+4.7,-D/2-1.6,-D/2+1.6,'#aeb6b8').gable(6,LL-6,-D/2-1.6,-D/2+1.6,H+4.7,.8,'#b9c0c2',{ov:.25,wall:'#aeb6b8'});
   const cx=LL/2;for(let r=0;r<4;r++)for(let i=0;i<40;i++){const x=2.2+i*(LL-4.4)/39,y=1.7+r*2.95;for(const[f,z]of[[1,0],[-1,-D]]){if(f>0&&Math.abs(x-cx)<7.6)continue;w.bx(x-.55,x+.55,y,y+.62,z-.04,z+.04*f+(f<0?-.0:0),'#2a2a2b').bx(x-.68,x+.68,y-.16,y,Math.min(z,z+.1*f),Math.max(z,z+.1*f),L2).bx(x-.65,x+.65,y+.62,y+.78,Math.min(z,z+.05*f),Math.max(z,z+.05*f),L2);if(f>0)for(const e of[-.28,0,.28])w.bx(x+e-.025,x+e+.025,y,y+.62,.03,.07,'#8b5b4a');}}
   for(let x=12;x<LL;x+=20)if(Math.abs(x-cx)>9)w.rod([x,0,.12],[x,H,.12],.08,'#5c3128',6);
   // the projecting chapel wing with its pediment
   {const c=w.sub(cx,0,0),h=7,P=16.8;c.bx(-h,h,0,H,0,P,L,'lime').bx(-h-.12,h+.12,0,.5,0,P+.12,L2).bx(-h-.1,h+.1,4.75,5,0,P+.1,L2).sub(0,0,P/2,Math.PI/2).gable(-P/2,P/2+7,-h,h,H,4.1,IR,{ov:.35,end:.35,fascia:IRD});
    c.ext([[-h,H],[h,H],[0,H+4.05]],P-.35,.4,L,'lime').beam([-h-.5,H,P+.1],[0,H+4.35,P+.1],.7,L2,.3).beam([h+.5,H,P+.1],[0,H+4.35,P+.1],.7,L2,.3).bx(-h-.5,h+.5,H-.25,H+.1,P-.2,P+.5,L2);
    const f=c.sub(0,0,P),gz={s:L2,sw:.18,f:'#4b3430',bars:[2,5]};for(const x of[-4.2,0,4.2])f.open(x,6.3,1.35,3.5,'round',gz);for(const x of[-4.2,4.2])f.open(x,1.5,1.35,2,'seg',{...gz,bars:[2,3]});f.open(0,.05,1.5,3.1,'seg',{s:L2,sw:.18,g:'#6a211c',sill:0});for(const s of[-1,1])for(let k=0;k<20;k++)f.bx(s*h-.45+(k%2?.12*s:0),s*h+.45+(k%2?.12*s:0),k*.63,k*.63+.6,-.3,.06,L2);
    for(const s of[-1,1]){const g=c.sub(s*h,0,s>0?P:0,s*Math.PI/2);for(let i=0;i<4;i++){const x=(s>0?0:0)+2.2+i*4.1;g.open(x,6.3,1.35,3.5,'round',gz).open(x,1.4,1.35,2,'seg',{...gz,bars:[2,3]});}for(const x of[4.2,12.6])g.rod([x,0,.14],[x,H,.14],.09,'#5c3128',6);}
    for(const z of[4.5,11.5])for(const s of[-1,1]){c.bx(s*3.4-.75,s*3.4+.75,H+1.4,H+2.7,z-.4,z+.4,L2);for(const e of[-.35,.35])c.cyl(s*3.4+e,H+2.7,z,.2,1.3,'#7b3f2c',.16,8);}c.bx(-1.1,1.1,H+3.6,H+5.4,-3,-.8,'#c9cfd0').sub(0,H+5.4,-1.9).pyr(0,0,0,3.2,1.1,IR,'corr');}
   // rear association wings
   const cells=(p,h,o={})=>{b.prism(p,0,h,o.c||L,o.m||'lime').prism(p,h-.3,h,L2,'plain',.12).prism(offset(p,-.4),h-.05,h+.02,'#a3a9a9');p.forEach((q,i)=>{const e=edge(b,p,i);if(e.L<5)return;for(let y=1.5;y<h-1.4;y+=2.9)for(let x=2;x<e.L-1.4;x+=o.g||3.4)e.bx(x-.5,x+.5,y,y+.75,-.03,.05,'#2a2a2b').bx(x-.62,x+.62,y-.15,y,0,.1,L2);});};
   const rect=(o,h,r,c)=>{const g=b.sub(o[0],0,o[1],-o[2]);g.hip(-o[3]/2,o[3]/2,-o[4]/2,o[4]/2,h,r,c||IR,{ov:.35,fascia:IRD});};
   const ang=-44.4*D2;
   cells([[453,1285],[455,1307],[478,1330],[488,1320]],7);rect([471.5,1311.5,45*D2,37,13.6],7,2.6);cells([[365,1404],[360,1408],[384,1433],[396,1422],[367,1393]],7);rect([378,1413,45*D2,34,15.5],7,2.6);
   // New Division, women's prison, workshops and hospital
   cells([[501,1257],[476,1283],[497,1304],[487,1314],[458,1284],[493,1249]],9.6);rect([478,1267,ang,46,12],9.6,2.6);rect([478.5,1299.5,45*D2,38,13],9.6,2.6);
   cells([[426,1247],[441,1231],[435,1225],[446,1212],[460,1226],[434.7,1253.2]],6.2,{g:3});rect([444,1232,ang,38,12.5],6.2,3);
   cells([[374,1272],[409,1237],[422,1249],[386,1284]],6.4,{c:'#a45a45',m:'brick'});rect([398,1260.5,ang,49,17],6.4,3,'#9aa4a7');cells([[432,1433],[420,1445],[424,1448],[371,1501],[356,1486],[389,1454],[394,1452],[422,1424]],5.4,{g:4});rect([394,1462.5,ang,84,13],5.4,2.6);
   cells([[552,1311],[543,1320],[539,1315],[526,1328],[530,1332],[521,1341],[503,1322],[513,1312],[518,1318],[529,1308],[524,1303],[534,1292]],7.6);rect([528,1317,ang,24,11],7.6,2.4);rect([537.5,1306.5,45*D2,26,12],7.6,2.6);rect([516.5,1326.5,45*D2,26,12.5],7.6,2.6);
   cells([[346,1276],[355,1267],[359,1271],[357,1273],[361,1277],[354,1283]],4.4);cells([[343,1289],[337,1283],[334,1283],[332,1285],[334,1289],[326,1297],[339,1309],[347,1300],[340,1293]],4.4);
   // gatehouse: twin limestone towers with the Dutch-gabled clock between them, over the entry
   {const u=[.7,.714],g=b.sub(345.6,0,1281.8,-Math.atan2(-.7,.714)),fr=g,Dg=6.4;for(const s of[-1,1]){fr.bx(s*5.6-3.1,s*5.6+3.1,0,8.6,-Dg/2,Dg/2,L,'lime').bx(s*5.6-3.2,s*5.6+3.2,4.6,4.85,-Dg/2-.1,Dg/2+.1,L2);fr.sub(s*5.6,8.6,0).pyr(0,0,0,6.5,1.7,IR,'corr');for(const x of[2.35,8.85])fr.bx(s*x-.18,s*x+.18,8.4,10.2,-Dg/2,Dg/2,L,'lime');fr.bx(s*8.6-.5,s*8.6+.5,8.6,11.6,-2.4,-1.4,'#a9694f','brick');for(const e of[-.3,.3])fr.cyl(s*8.6,11.6,-1.9+e,.18,1,'#5b4438',.15,8);
       for(const r of[0,Math.PI]){const q=fr.sub(0,0,0,r).sub(s*5.6,0,Dg/2);q.open(0,5.5,1.15,1.7,'rect',{s:L2,bars:[2,3],f:'#f1efe6'}).open(0,1.2,.8,1.4,'rect',{s:L2,bars:[2,1],f:'#444'});}}
     const G=new THREE.Shape();G.moveTo(-2.5,3.9);G.lineTo(2.5,3.9);G.lineTo(2.5,8.4);G.quadraticCurveTo(1.6,8.6,1.35,9.8);G.absarc(0,9.8,1.35,0,Math.PI,false);G.quadraticCurveTo(-1.6,8.6,-2.5,8.4);G.lineTo(-2.5,3.9);fr.ext(G,-1.6,3.2,'#e4dfd0');
     for(const r of[0,Math.PI]){const q=fr.sub(0,0,0,r).sub(0,0,1.6);q.put(new THREE.TorusGeometry(.92,.16,8,26).translate(0,9.7,0),L2).put(new THREE.CylinderGeometry(.85,.85,.08,26).rotateX(Math.PI/2).translate(0,9.7,.03),'#1f2427').put(new THREE.RingGeometry(.58,.78,26).translate(0,9.7,.09),'#e8e8e0').beam([0,9.7,.1],[-.1,10.3,.1],.06,'#f4f4ec').beam([0,9.7,.1],[-.4,9.6,.1],.07,'#f4f4ec').open(0,5.7,.95,1.2,'rect',{s:'#fff',sw:.1,bars:[1,2]});const A=new THREE.Shape();A.moveTo(-2.5,3.9);A.lineTo(-2.5,2.9);A.quadraticCurveTo(0,4.6,2.5,2.9);A.lineTo(2.5,3.9);q.ext(A,-.6,.6,'#a4553f','brick');for(let i=-6;i<=6;i++)q.bx(i*.38-.03,i*.38+.03,0,3.6-Math.abs(i)*.09,-.35,-.29,'#24272a');q.bx(-2.5,2.5,1.4,1.5,-.36,-.28,'#24272a');}
     light(fr,0,3,2.6,6);light(fr,0,9.7,2.2,4);}
   put(b,'Fremantle Prison');}

  /* ---------- St John the Evangelist, 1882: steep nave with a rose window over an arcade of lancets, gabled porch, transepts and a stone fleche; no tower ---------- */
  {const b=root(183.2,851.5,0),S='#d5c9ac',C='#eae0c6',RF='#6c7279',g=b.sub(0,0,0,8.5*D2);// local -z is the west front on the square
   const nave=(x0,x1,z0,z1,h,r)=>{g.bx(x0,x1,0,h,z0,z1,S,'lime').bx(x0-.1,x1+.1,0,.7,z0-.1,z1+.1,C);};
   const Z0=-17.6,h=5.4;nave(-h,h,Z0,16.5,7.2);g.sub(0,0,(Z0+16.5)/2,Math.PI/2).gable(-17,17,-h,h,7.2,7.6,RF,{mat:'slate',ov:.35,end:-.25,rc:'#565c63'});
   for(const z of[Z0,16.5])g.ext([[-h,7.2],[h,7.2],[0,14.9]],z===Z0?z:z-.6,.6,S,'lime').beam([-h-.3,7.2,z===Z0?z+.2:z-.2],[0,15.2,z===Z0?z+.2:z-.2],.7,C,.28).beam([h+.3,7.2,z===Z0?z+.2:z-.2],[0,15.2,z===Z0?z+.2:z-.2],.7,C,.28);
   const cross=(q,x,y,z,k=1)=>q.bx(x-.07*k,x+.07*k,y,y+1.2*k,z-.07*k,z+.07*k,C).bx(x-.35*k,x+.35*k,y+.65*k,y+.8*k,z-.07*k,z+.07*k,C);cross(g,0,15.2,Z0+.2,1.2);cross(g,0,15.2,16.3);
   {const f=g.sub(0,0,Z0,Math.PI);f.put(new THREE.TorusGeometry(1.45,.24,8,30).translate(0,9.6,.1),C).put(new THREE.CylinderGeometry(1.4,1.4,.06,30).rotateX(Math.PI/2).translate(0,9.6,.05),'#34424c','glass').put(new THREE.TorusGeometry(.42,.09,6,16).translate(0,9.6,.13),C);for(let i=0;i<6;i++){const a=i*TAU/6;f.put(new THREE.TorusGeometry(.4,.08,6,14).translate(Math.cos(a)*.9,9.6+Math.sin(a)*.9,.13),C);}for(const x of[-.3,0,.3])f.open(x,12,.18,.9-Math.abs(x),'goth',{sw:.06,s:C,sill:0});
     for(let i=0;i<7;i++)f.open(-3.6+i*1.2,5.1,.62,1.5,'goth',{s:C,sw:.2,sill:0});f.bx(-h,h,4.75,5,0,.18,C).bx(-h,h,7.6,7.75,0,.14,C);for(const s of[-1,1])f.bx(s*(h-.3)-.55,s*(h-.3)+.55,0,5.8,0,.7,S,'lime').face([[s*(h-.3)-.55,5.8,.7],[s*(h-.3)+.55,5.8,.7],[s*(h-.3)+.55,6.9,0],[s*(h-.3)-.55,6.9,0]],C);
     // gabled porch
     f.bx(-2.1,2.1,0,2.4,0,2,S,'lime').sub(0,0,1,Math.PI/2).gable(-1,1,-2.1,2.1,2.4,2.5,RF,{mat:'slate',ov:.25,end:.1});f.ext([[-2.1,2.4],[2.1,2.4],[0,4.9]],1.7,.32,S,'lime').beam([-2.3,2.3,2],[0,5,2],.4,C,.2).beam([2.3,2.3,2],[0,5,2],.4,C,.2);f.sub(0,0,2).open(0,.05,1.7,1.7,'goth',{s:C,sw:.32,sd:.2,g:'#7b3a20',sill:0});light(f,0,2.6,2.8,5);}
   for(const s of[-1,1]){const q=g.sub(s*h,0,0,s*Math.PI/2);for(const z of[-14.5,-11,-7.5,-4])q.open(s>0?-z:z,2.3,.95,2.7,'goth',{s:C,sw:.22,bars:[1,3],f:'#5b6166'});for(const z of[-16.4,-12.7,-9.2,-5.7])q.bx((s>0?-z:z)-.35,(s>0?-z:z)+.35,0,4.8,0,.6,S,'lime').face([[(s>0?-z:z)-.35,4.8,.6],[(s>0?-z:z)+.35,4.8,.6],[(s>0?-z:z)+.35,5.8,0],[(s>0?-z:z)-.35,5.8,0]],C);
     // transept with a triple lancet
     const T=s>0?12.2:9.8;g.bx(Math.min(s*h,s*T),Math.max(s*h,s*T),0,6.4,.2,9.2,S,'lime');g.sub(s*(h+T)/2-s*2.2,0,4.7).gable(-(T-h)/2-2.2,(T-h)/2+2.2,-4.5,4.5,6.4,6.3,RF,{mat:'slate',ov:.3,end:-.2});const e=g.sub(s*T,0,4.7,s*Math.PI/2);e.ext([[-4.5,6.4],[4.5,6.4],[0,12.8]],-.5,.5,S,'lime').beam([-4.8,6.4,-.1],[0,13,-.1],.6,C,.25).beam([4.8,6.4,-.1],[0,13,-.1],.6,C,.25);for(const[x,k]of[[-1.35,3.4],[0,4.4],[1.35,3.4]])e.open(x,3.2,.85,k,'goth',{s:C,sw:.18,bars:[0,4],f:'#5b6166'});cross(e,0,13,-.1);
     g.bx(Math.min(s*h,s*(T-1.5)),Math.max(s*h,s*(T-1.5)),0,3.2,9.2,15.8,S,'lime').face([[s*h,6.2,9.2],[s*h,6.2,15.8],[s*(T-1.2),3.1,15.8],[s*(T-1.2),3.1,9.2]],RF,'slate');}
   // fleche
   {const q=g.sub(0,13.4,0);q.bx(-1,1,0,2.4,-1,1,S,'lime').ngon(0,2.4,0,1.15,1.6,C,1.05,8);for(let i=0;i<8;i++)q.sub(0,0,0,i*Math.PI/4).bx(-.22,.22,2.6,3.8,.94,1.02,'#2c3034');q.ngon(0,4,0,1.3,.2,C).ngon(0,4.2,0,1.1,6,'#b8ad93',.06,8);cross(q,0,10.1,0,.7);}
   put(b,"St John's Church");}

  /* ---------- St Patrick's Basilica, 1900: long clerestoried nave, west front of twin octagonal turrets either side of one giant pointed arch ---------- */
  {const b=root(523.2,789.8,0),g=b.sub(0,0,0,10*D2),S='#d8c8a3',C='#e7d8b4',RF='#6d5a50',Z0=-21.6,Z1=19.5,h=5.6,A=10.4,E=13.6;
   g.bx(-h,h,0,E,Z0+1.2,Z1,S,'lime').sub(0,0,(Z0+Z1)/2,Math.PI/2).gable(-(Z1-Z0)/2,(Z1-Z0)/2,-h,h,E,7,RF,{mat:'tile',ov:.35,end:-.3});g.ext([[-h,E],[h,E],[0,E+7.1]],Z1-.6,.6,S,'lime').beam([-h-.3,E,Z1-.2],[0,E+7.3,Z1-.2],.7,C,.3).beam([h+.3,E,Z1-.2],[0,E+7.3,Z1-.2],.7,C,.3);
   for(const s of[-1,1]){g.bx(Math.min(s*h,s*A),Math.max(s*h,s*A),0,5.6,Z0+4.5,10.5,S,'lime').face([[s*h,8.6,Z0+4.5],[s*h,8.6,10.5],[s*(A+.35),5.45,10.5],[s*(A+.35),5.45,Z0+4.5]],RF,'tile').face([[s*h,5.6,Z0+4.5],[s*A,5.6,Z0+4.5],[s*h,8.6,Z0+4.5]],S,'lime').face([[s*h,5.6,10.5],[s*A,5.6,10.5],[s*h,8.6,10.5]],S,'lime');
     const q=g.sub(s*h,0,0,s*Math.PI/2),a=g.sub(s*A,0,0,s*Math.PI/2);for(let i=0;i<6;i++){const z=Z0+7+i*4.6,x=s>0?-z:z;for(const e of[-.95,0,.95])q.open(x+e,9.7,.62,1.5,'goth',{s:C,sw:.14,sill:0});q.bx(x-2.45,x-2.15,8.6,E,0,.2,C);a.open(x,1.7,1.5,1.7,'goth',{s:C,sw:.25,bars:[1,1],f:C});a.bx(x-2.7,x-1.95,0,4.1,0,.9,S,'lime').face([[x-2.7,4.1,.9],[x-1.95,4.1,.9],[x-1.95,5.3,0],[x-2.7,5.3,0]],C);}
     q.bx(-Z1,-Z0-1.2,E-.35,E,0,.2,C);
     // chancel buttress and the low sacristy
     g.bx(Math.min(s*h,s*(h+1.2)),Math.max(s*h,s*(h+1.2)),0,E-2,Z1-1.6,Z1-.2,S,'lime').bx(Math.min(s*h,s*(A-.6)),Math.max(s*h,s*(A-.6)),0,4.2,11,Z1-3,S,'lime').face([[s*h,6.4,11],[s*h,6.4,Z1-3],[s*(A-.3),4.1,Z1-3],[s*(A-.3),4.1,11]],RF,'tile');}
   {const e=g.sub(0,0,Z1);e.bx(-.35,.35,5,10,0,.06,'#4b463d').bx(-1.3,1.3,8.1,8.7,0,.06,'#4b463d');}
   // west front
   {const f=g.sub(0,0,Z0+1.2,Math.PI);f.ext([[-6.4,0],[6.4,0],[6.4,14.5],[0,22.2],[-6.4,14.5]],-1.2,2,S,'lime').beam([-6.6,14.4,0],[0,22.4,0],1.9,C,.35).beam([6.6,14.4,0],[0,22.4,0],1.9,C,.35).bx(-.1,.1,22.4,24.6,0,.2,C).bx(-.65,.65,23.5,23.75,0,.2,C);
     // the deep arch: three receding orders round the great traceried window
     for(const[w,z,c]of[[8.6,1.05,C],[7.8,.9,'#c2b088'],[7,.75,C]]){const q=shape(w,10.5,'goth'),i=shape(w-.7,10.5,'goth');q.holes.push(new THREE.Path(i.getPoints(12)));f.sub(0,0,0).ext(q,.6,z-.6+.35,c,'plain',12);}
     f.sub(0,7.2,.72).open(0,0,5.6,3.6,'goth',{sw:.2,s:C,sill:0,z:.05});for(let i=1;i<6;i++){const x=-2.8+i*5.6/6;f.bx(x-.07,x+.07,7.2,12.9-Math.abs(x)*.75,.8,.95,C);}for(const y of[9,10.8])f.bx(-2.8,2.8,y,y+.12,.8,.93,C);for(const x of[-1.5,0,1.5])f.put(new THREE.TorusGeometry(.62,.08,6,16).translate(x,x?12:13.7,.88),C);
     f.bx(-3.2,3.2,0,5.4,.6,1.3,C,'ash').ext([[-3.4,5.4],[3.4,5.4],[0,8.2]],.6,.75,C);f.sub(0,0,1.3).open(0,.1,4.2,2.3,'goth',{s:C,sw:.35,sd:.25,g:'#b89f73',sill:0});for(const x of[-1,1])f.bx(x-.85,x+.85,.1,2.7,1.36,1.44,'#5d2f1c');cross2(f,0,8.2,.95);
     for(const s of[-1,1]){// turret: battered base, octagonal shaft, open arcaded stage and crocketed spirelet
       const t=f.sub(s*7.7,0,-.1);t.ngon(0,0,0,2.3,7,S,2.1,8,'lime').ngon(0,7,0,2.25,.35,C).ngon(0,7.35,0,1.95,8.4,S,1.75,8,'lime').ngon(0,15.75,0,2,.4,C).ngon(0,16.1,0,1.55,3.6,C,1.5,8);for(let i=0;i<8;i++){const q=t.sub(0,0,0,i*Math.PI/4);q.bx(-.28,.28,16.4,19,1.38,1.46,'#4a4338').sub(0,0,0,Math.PI/8).bx(-.16,.16,7.4,15.7,1.7,1.95,C);q.ext([[-.6,19.6],[.6,19.6],[0,20.9]],1.35,.2,C);q.sub(0,0,0,Math.PI/8).ngon(0,16.1,1.72,.17,4.2,C,.1,4);q.sub(0,0,0,Math.PI/8).ngon(0,20.3,1.72,.2,1.2,C,.02,4);}
       t.ngon(0,19.7,0,1.5,7.2,C,.08,8);for(let i=0;i<5;i++)for(let k=0;k<4;k++){const a=k*Math.PI/2+Math.PI/8,r=1.25-i*.24;t.ball(Math.sin(a)*r,20.8+i*1.15,Math.cos(a)*r,.13,C,1,6);}t.bx(-.05,.05,26.9,27.9,-.05,.05,C).bx(-.3,.3,27.4,27.5,-.05,.05,C);
       // outer buttress pier and flying arch to the aisle
       f.ngon(s*10,0,-1.6,1,9,S,.8,8,'lime').ngon(s*10,9,-1.6,.95,.3,C).ngon(s*10,9.3,-1.6,.75,3.6,C,.05,8);f.beam([s*9.9,8.2,-1.4],[s*8.6,10.6,-.6],.5,C,.4);f.bx(s*8.9-.5,s*8.9+.5,0,5.6,-3.4,-1.2,S,'lime');}
     light(f,0,3.4,2.6,8);light(f,0,11,2.2,7);}
   put(b,"St Patrick's Basilica");}
  /* ---------- Scots Church, 1890: limestone with red brick dressings, tiled roof, banded corner tower and slate spire ---------- */
  {const b=root(17.4,1147.3,-.055),S='#d3c5a2',C='#ece3cb',R='#a3452f',T='#b5573a',Q={s:R,sw:.26,sm:'brick',sc:C};// +x runs back from the South Terrace front
   const f=b.sub(1.6,0,0,-Math.PI/2),h=5.3,Zc=-1.1,q0=(w,x,y,k,z=0,n=7)=>{for(let i=0;i<n;i++)w.bx(x-k,x+k,y+i*.55,y+i*.55+.55,z,z+.09,i%2?C:R,i%2?'plain':'brick');};
   const hs=6,N=b.sub(1.6,0,Zc);N.bx(0,20,0,hs,-h,h,S,'lime').bx(-.1,20.1,0,.6,-h-.1,h+.1,C).gable(.4,19.6,-h,h,hs,6.6,T,{mat:'tile',ov:.35,end:-.1,rc:'#9c4a33'});
   for(const x of[0,19.4]){N.sub(x,0,0,-Math.PI/2).ext([[-h,hs],[h,hs],[0,hs+6.9]],-.6,.6,S,'lime');for(const s of[-1,1])N.beam([x+.3,hs-.1,s*(h+.35)],[x+.3,hs+7.2,0],.8,C,.28);cross2(N,x+.3,hs+7.2,0,C);}
   {const w=N.sub(0,0,0,-Math.PI/2);for(const[x,k]of[[-1.6,2.9],[0,4.3],[1.6,2.9]])w.open(x,5.3,.95,k,'goth',{...Q,bars:[0,5],f:'#6c6f70'});w.bx(-h,h,4.6,4.85,0,.2,C);
    // narthex: tiled lean-to with paired lights and the gabled porch
    w.bx(-2,3.3,0,3,0,1.9,S,'lime').face([[-2,4.5,0],[3.3,4.5,0],[3.3,2.9,2.1],[-2,2.9,2.1]],T,'tile');for(const x of[.3,1.1,2.3])w.open(x,1.3,.5,.9,'goth',{...Q,sw:.16,z:1.9});
    w.bx(-5.1,-1.7,0,3.4,0,2,S,'lime').ext([[-5.1,3.4],[-1.7,3.4],[-3.4,6.5]],0,2,S,'lime').beam([-5.4,3.2,1],[-3.4,6.8,1],2.3,C,.22).beam([-1.4,3.2,1],[-3.4,6.8,1],2.3,C,.22);w.sub(-3.4,0,2).open(0,.05,1.7,2.3,'goth',{...Q,sw:.34,sd:.18,g:'#e6dec9',sill:0}).bx(-.03,.03,.05,3.6,.07,.1,'#8b8472');for(const s of[-1,1])q0(w,-3.4+s*1.5,0,.18,2,6);}
   for(const s of[-1,1]){const w=N.sub(10,0,s*h,s>0?0:Math.PI);for(let i=0;i<4;i++){const x=-6+i*3.6;if(s>0&&i===2){w.bx(x-1.5,x+1.5,0,3,0,1.6,S,'lime').ext([[x-1.5,3],[x+1.5,3],[x,5.2]],0,1.6,S,'lime').beam([x-1.7,2.9,.8],[x,5.4,.8],1.9,C,.18).beam([x+1.7,2.9,.8],[x,5.4,.8],1.9,C,.18).open(x,.05,1.1,2,'goth',{...Q,z:1.6,g:'#d9d3c2',sill:0});continue;}w.open(x-.45,1.5,.5,1.8,'goth',{...Q,sw:.17}).open(x+.45,1.5,.5,1.8,'goth',{...Q,sw:.17}).put(new THREE.TorusGeometry(.32,.12,6,14).translate(x,4.45,.06),R);w.bx(x-2.1,x-1.5,0,4.6,0,.45,S,'lime').bx(x-2.15,x-1.45,4.5,4.75,0,.5,C);}}
   // rear hall with an iron roof
   b.sub(21.6,0,-.6).bx(0,10.4,0,3.6,-4.6,4.6,'#d8ca9f','lime').gable(0,10.4,-4.6,4.6,3.6,3.4,'#8f999b',{ov:.3,end:.2,wall:'#d8ca9f',wm:'lime'});for(const z of[-1.9,1.9])b.sub(32,0,z-.6,Math.PI/2).open(0,1.2,.9,1.4,'rect',{...Q,sw:.18});for(const s of[-1,1])b.sub(27,0,-.6+s*4.6,s>0?0:Math.PI).open(-2,.05,1,1.9,'goth',{...Q,g:'#d9d3c2',sill:0});
   // corner tower
   {const t=b.sub(2.6,0,6.2),r=2.1;t.bx(-r,r,0,11,-r,r,S,'lime').bx(-r-.15,r+.15,0,.7,-r-.15,r+.15,C).bx(-r-.15,r+.15,10.7,11.05,-r-.15,r+.15,C);
    for(let i=0;i<4;i++){const w=t.sub(0,0,0,i*Math.PI/2).sub(0,0,r);if(i===0||i===3)w.open(0,.05,1.2,2.3,'goth',{...Q,g:i===3?'#e6dec9':undefined,sill:0});w.open(0,6.6,.95,1.9,'goth',Q);for(const s of[-1,1]){q0(w,s*1.6,.7,.3,.0,17);w.bx(s*1.6-.33,s*1.6+.33,0,4.4,0,.6,S,'lime');q0(w,s*1.6,.7,.34,.6,6);w.bx(s*1.6-.36,s*1.6+.36,4.3,4.6,0,.75,C).bx(s*1.6-.3,s*1.6+.3,4.6,8.4,0,.3,S,'lime').bx(s*1.6-.36,s*1.6+.36,8.4,8.7,0,.42,C);}
      // broached stage with a quatrefoil in a brick lozenge
      w.ext([[-2.1,11],[2.1,11],[1.05,13.4],[-1.05,13.4]],-1.1,.9,C).put(new THREE.TorusGeometry(.42,.13,6,14).translate(0,12.1,-.15),R).put(new THREE.CylinderGeometry(.36,.36,.05,14).rotateX(Math.PI/2).translate(0,12.1,-.12),'#2a2723');for(const k of[[-.9,11.3],[.9,11.3],[-.65,12.7],[.65,12.7]])w.bx(k[0]-.3,k[0]+.3,k[1],k[1]+.35,-.2,-.12,R,'brick');}
    const A=1.75/Math.cos(Math.PI/8);t.ngon(0,11,0,2.5,2.5,C,A,8).ngon(0,13.4,0,A+.12,.25,C).ngon(0,13.6,0,A,.6,R,A,8,'brick').ngon(0,14.2,0,A,2,C,A,8);for(let i=0;i<8;i++){const w=t.sub(0,0,0,i*Math.PI/4).sub(0,0,1.75);w.open(0,14.3,.55,.9,'goth',{s:R,sw:.18,sm:'brick',g:'#4a4038',bars:[0,3],f:'#7a6b57',sill:0});}
    t.ngon(0,16.1,0,A+.32,.28,C).ngon(0,16.35,0,A+.3,7.9,'#59524e',.05,8,'slate').rod([0,24.2,0],[0,25.3,0],.04,'#333');light(t,0,3,-2.6,4);}
   put(b,'Scots Church');}

  /* ---------- Wesley Church, 1889: dark limestone, iron roof, round clerestory lights and a transept ---------- */
  {const b=root(74.5,712.5,2.096+Math.PI),S='#b5a27c',C='#d6c8a4',IR='#b7bfc1',N=b.sub(0,0,0),Q={s:C,sw:.22};// +x runs back from the front
   const h=4.1,A=6.9,E=7.6,Le=18.5;N.bx(0,Le,0,E,-h,h,S,'lime').gable(.3,Le-.3,-h,h,E,5.4,IR,{ov:.3,end:-.1});N.bx(.3,13,0,3.5,-A,A,S,'lime').bx(-.05,Le+.05,0,.6,-h-.1,h+.1,C);
   for(const s of[-1,1])N.face([[.3,5.4,s*h],[13,5.4,s*h],[13,3.4,s*(A+.3)],[.3,3.4,s*(A+.3)]],IR,'corr');
   for(const x of[0,Le-.6]){N.sub(x,0,0,-Math.PI/2).ext([[-h,E],[h,E],[0,E+5.7]],-.6,.6,S,'lime');for(const s of[-1,1])N.beam([x+.3,E-.1,s*(h+.3)],[x+.3,E+5.95,0],.75,C,.26);cross2(N,x+.3,E+5.95,0,C);}
   {const w=N.sub(0,0,0,-Math.PI/2);w.open(0,5.2,2.3,2.9,'goth',{...Q,bars:[2,2],f:C}).open(0,.1,1.5,2,'goth',{...Q,sw:.4,sd:.25,g:'#9a6130',sill:0});for(const x of[-2.7,2.7])w.open(x,1.7,.6,1.1,'goth',Q);w.bx(-h,h,4.5,4.75,0,.2,C);w.open(0,11,.3,.9,'goth',{...Q,sw:.12});for(const x of[-A+.7,A-.7])w.sub(0,0,-.3).open(x*.86,1.6,.6,1.2,'goth',Q);for(const s of[-1,1])w.bx(s*h-.45,s*h+.45,0,6.4,-.1,.6,S,'lime').bx(s*h-.5,s*h+.5,6.4,6.65,-.1,.65,C);}
   for(const s of[-1,1]){const w=N.sub(6.5,0,s*h,s>0?0:Math.PI),a=N.sub(6.5,0,s*A,s>0?0:Math.PI);for(let i=0;i<4;i++){const x=-4.6+i*3.05;w.put(new THREE.TorusGeometry(.5,.16,6,20).translate(x,6.4,.05),C).put(new THREE.CylinderGeometry(.48,.48,.06,20).rotateX(Math.PI/2).translate(x,6.4,.02),'#33424d','glass');a.open(x,1.3,.75,1,'goth',Q).bx(x-1.75,x-1.25,0,2.8,0,.45,S,'lime').bx(x-1.8,x-1.2,2.8,3,0,.5,C);}
    // transept
    N.bx(13.2,18,0,E,Math.min(s*h,s*(A+.1)),Math.max(s*h,s*(A+.1)),S,'lime').sub(15.6,0,s*3.4,Math.PI/2).gable(-3.4,3.4,-2.45,2.45,E,3.9,IR,{ov:.25,end:-.15});const t=N.sub(15.6,0,s*(A+.1),s>0?0:Math.PI);t.ext([[-2.4,E],[2.4,E],[0,E+4]],-.5,.5,S,'lime').beam([-2.6,E,-.1],[0,E+4.25,-.1],.65,C,.24).beam([2.6,E,-.1],[0,E+4.25,-.1],.65,C,.24).open(0,4,1.5,2.4,'goth',{...Q,bars:[1,3],f:C}).open(0,.1,.9,1.7,'goth',{...Q,g:'#9a6130',sill:0});}
   put(b,'Wesley Church');}

  /* ---------- WA Shipwrecks Museum (Commissariat, 1852-98): twin limestone gables on the lawn, long windowed flank, lower wing ---------- */
  {const P=[[-458,668],[-425,686],[-447,721],[-470,708],[-465,700],[-465,681]],b=root(0,0),S='#d6c8a4',C='#e8ddc0',IR='#aab2b3',c0=[-448,694],H=8;
   const w=W(b,[-447,721],[-470,708],c0),L=w.L,h=L/2,D=39.5;w.bx(0,L,0,H,-D,0,S,'lime').bx(-.1,L+.1,0,.5,-D-.1,.1,C);
   for(let k=0;k<2;k++){const x=h*(k+.5),n=w.sub(x,0,0);n.sub(0,0,-D/2,Math.PI/2).gable(-D/2,D/2,-h/2,h/2,H,4.9,IR,{ov:.15,end:-.2});for(const z of[0,-D+.6])n.ext([[-h/2,H],[h/2,H],[0,H+5.1]],z-.6,.6,S,'lime').beam([-h/2-.1,H,z-.3],[0,H+5.3,z-.3],.75,C,.24).beam([h/2+.1,H,z-.3],[0,H+5.3,z-.3],.75,C,.24);
     n.put(new THREE.TorusGeometry(.55,.16,6,20).translate(0,H+2.6,.04),C).put(new THREE.CylinderGeometry(.52,.52,.05,20).rotateX(Math.PI/2).translate(0,H+2.6,.02),'#3a4248');for(const o of[-3.6,3.6])n.open(o,1.4,1,1.5,'rect',{s:C,bars:[1,2]}).open(o,5.1,1,1.5,'rect',{s:C,bars:[1,2]});n.open(0,.05,2.2,2.5,'seg',{s:C,g:k?'#7d6a45':'#8a4a2c',sill:0}).open(0,5,1.4,1.6,'seg',{s:C,g:'#c9b678'});}
   {const lx=at(w,h/2,0,0),front=Math.hypot(lx.x+463,lx.z-712)<9?h/2:h*1.5;text(w,'WA MUSEUM',front,H+.95,.08,7.4,.8,'#4c4d4b');text(w,'SHIPWRECK GALLERIES',front,H+.05,.08,6.6,.55,'#4c4d4b');}
   for(const s of[0,1]){const e=w.sub(s?L:0,0,s?0:-D,s?Math.PI/2:-Math.PI/2);for(let x=2.4;x<D-1.6;x+=3.7)e.open(x,1.3,1,1.6,'rect',{s:C,bars:[1,2]}).open(x,5,1,1.6,'rect',{s:C,bars:[1,2]});e.bx(0,D,4.1,4.3,0,.08,C);}
   // the north corner and the lower wing with red brick quoins
   const low=(p,y,rise,o)=>{b.prism(p,0,y,'#d8cba9','lime');const g=b.sub(o[0],0,o[1],-o[2]);g.hip(-o[3]/2,o[3]/2,-o[4]/2,o[4]/2,y,rise,'#6d7478',{ov:.35});p.forEach((q,i)=>{const e=edge(b,p,i);if(e.L<4)return;for(let x=2;x<e.L-1.2;x+=3.4)for(let r=1.3;r<y-1.6;r+=3.4)e.open(x,r,1,1.6,'rect',{s:'#9a4536',sm:'brick',sw:.24,bars:[1,2]});for(const x of[.3,e.L-.3])for(let k=0;k<y/.5-1;k++)e.bx(x-(k%2?.3:.42),x+(k%2?.3:.42),k*.5,k*.5+.5,-.05,.07,k%2?'#9a4536':'#a85544','brick');});};
   low([[-459,668.6],[-445,676.6],[-456,694],[-465,689],[-464.6,681]],7.2,2.2,[-455.6,681.5,2.1,21,13.5]);low([[-489.3,686],[-482.8,671.2],[-465.2,681.4],[-465.2,699.4]],4.4,2.4,[-475.5,684.5,.52,20.5,14]);
   put(b,'Shipwrecks Museum');}

  /* ---------- Customs House, 1908: long cream front curving round the corner, arched upper windows, pediment and balustraded parapet ---------- */
  {const P=[[-81,563],[-69,544.4],[-104,545.4],[-112,548.4],[-117,552],[-121,558],[-151,611],[-124,627],[-105,593],[-100,593],[-98,591]],b=root(0,0),S='#e6d8ae',C='#f3ead0',H=9.6,O={s:C,sw:.16};
   b.prism(P,0,H,S).prism(P,0,.9,'#cdbd92','plain',.12).prism(P,4.9,5.2,C,'plain',.3).prism(P,5.2,5.32,C,'plain',.42).prism(P,8.9,9.2,C,'plain',.25).prism(P,9.2,9.45,C,'plain',.55).prism(P,H,H+1.3,S,'plain',.02).prism(P,H+1.3,H+1.5,C,'plain',.15).prism(offset(P,-.5),H+1.3,H+1.52,'#9aa0a2');
   P.forEach((q,i)=>{const e=edge(b,P,i),L=e.L;if(L<5||i>6)return;const n=Math.max(1,Math.round(L/3.9)),w=L/n;for(let k=0;k<=n;k++){const x=Math.min(L-.3,Math.max(.3,k*w));e.bx(x-.3,x+.3,.9,8.9,0,.2,C).bx(x-.36,x+.36,H,H+1.75,0,.2,C);}
     for(let k=0;k<n;k++){const x=(k+.5)*w,st=i===1||i===5;if(st&&k===Math.floor(n/2)){e.open(x,.05,2.4,2.6,'round',{s:C,sw:.35,g:'#26483a',sill:0,key:1});e.ext([[x-w*.62,H+1.4],[x+w*.62,H+1.4],[x,H+3]],-.1,.45,C).bx(x-w*.6,x+w*.6,H,H+1.5,0,.3,S);if(i===5)text(e,'CUSTOMS HOUSE',x,H+.75,.33,3.6,.6,'#8b7c55');}
       else for(const o of[-.75,.75])e.open(x+o,1.2,.95,2.7,'rect',{...O,bars:[1,2],f:'#3d5a49'});e.open(x,5.95,1.25,1.55,'round',{...O,sw:.24,key:1,bars:[1,1],f:'#4f4a3c'});}});
   b.sub(-127,0,585,-Math.atan2(53,-30)).hip(-27,26,-10,10,H+1.3,2.2,'#a5563f',{mat:'tile',ov:-1});b.sub(-92,0,556).hip(-19,18,-8,8,H+1.3,2,'#a5563f',{mat:'tile',ov:-1});
   put(b,'Customs House');}

  /* ---------- Walyalup Civic Centre, 2021: wedge plan, glazed ground floor, pale perforated screens above and a grassed amphitheatre cut into the Kings Square side ---------- */
  {const u=[.917,.4],o=[139.4,874.6],pt=(s,d)=>[o[0]+u[0]*s-u[1]*d,o[1]+u[1]*s+u[0]*d],A=[pt(0,.6),pt(6,.6),pt(6,11),pt(29,11),pt(29,.6),pt(41,1.4),[207,916.5],[115,930.6],[110.6,902],[123.5,899.4]],F=[pt(0,.6),pt(41,1.4),[207,916.5],[115,930.6],[110.6,902],[123.5,899.4]],b=root(0,0),SC='#b5b2a4';
   b.prism(offset(A,-1),0,4.2,'#33434d','glass').prism(A,4.2,12.4,SC,'corr').prism(F,12.4,13.2,'#d3d1c7').prism(offset(F,-1.4),13.2,13.5,'#8e9493').bx(133,170,13.4,16.2,907,918,'#5b7482');b.prism(A,4.1,4.35,'#e5e2d6','plain',.1);
   A.forEach((q,i)=>{const e=edge(b,A,i),L=e.L;if(L<4)return;const n=Math.round(L/2.4);for(let k=0;k<=n;k++)e.bx(k*L/n-.05,k*L/n+.05,4.3,12.4,0,.22,'#8d8b80');for(const y of[7,9.7])e.bx(0,L,y,y+.12,0,.2,'#8d8b80');if(i!==2)for(let k=0;k<=Math.round(L/3);k++)e.bx(k*3-.08,k*3+.08,0,4.2,-1.05,-.85,'#d8d6cb');});
   {const g=[pt(6.4,1),pt(24,1),pt(24,11),pt(6.4,11)],y=[.05,.05,4.2,4.2];b.face(g.map((q,i)=>[q[0],y[i],q[1]]),'#6d9447');for(let k=0;k<9;k++){const c=pt(26.4,1.6+k*1.05);b.sub(c[0],0,c[1],-Math.atan2(u[1],u[0])).box(0,0,0,4.6,.45*(k+1),1.05,'#c9c5b8');}const m=pt(17.5,10.9);b.sub(m[0],0,m[1],-Math.atan2(u[1],u[0])).bx(-11.4,11.4,4.25,12.2,-.2,.05,'#27343c','glass');const c=pt(17.5,5.8);b.sub(c[0],11.9,c[1],-Math.atan2(u[1],u[0])).box(0,0,0,23,.5,10.4,'#6b4a34');}
   {const e=W(b,pt(29,.6),pt(41,1.4),[150,905]);text(e,'WALYALUP CIVIC CENTRE',e.L/2,5.1,.3,7,.6,'#33383a');}
   for(const[x,z]of[[125,905],[150,912],[185,911]])lamp(x,GY+4,z,8);put(b,'Walyalup Civic Centre');}

  /* ---------- C.Y. O'Connor statue, 1911: tall tapered granite pedestal with a bronze medallion and the engineer in frock coat, arms folded ---------- */
  {const b=root(-247.1,416.9,2.097+Math.PI),G='#cfcabb',Z='#4c6a5b';b.bx(-3.6,3.6,0,.12,-3.6,3.6,'#7d8f5a').bx(-2,2,.02,.35,-2,2,'#b9b2a0').bx(-1.5,1.5,.35,.75,-1.5,1.5,G).bx(-1.2,1.2,.75,1.5,-1.2,1.2,G,'conc');
   b.put(new THREE.CylinderGeometry(.72*1.414,.98*1.414,3.7,4,1).rotateY(Math.PI/4).translate(0,3.35,0),G,'conc').bx(-.95,.95,5.2,5.45,-.95,.95,G).bx(-.85,.85,5.45,5.65,-.85,.85,'#dcd7c9');
   for(let i=0;i<4;i++){const q=b.sub(0,0,0,i*Math.PI/2);q.put(new THREE.TorusGeometry(.42,.07,6,20).translate(0,3.1,.95),Z).put(new THREE.CylinderGeometry(.4,.4,.05,20).rotateX(Math.PI/2).translate(0,3.1,.92),'#6d8a7a').bx(-.6,.6,.85,1.4,1.2,1.25,Z);}
   const y=5.65;for(const s of[-1,1])b.rod([s*.16,y,0],[s*.15,y+1.05,0],.13,Z,8).bx(s*.17-.1,s*.17+.1,y,y+.1,-.12,.28,Z);b.lathe(0,y+.7,0,[[.36,0],[.34,.35],[.27,.75],[.33,1.15],[.3,1.35],[.1,1.45]],Z,12).ball(0,y+2.4,0,.2,Z,1.2,12).ball(0,y+2.24,.1,.13,Z,1,8);for(const s of[-1,1])b.rod([s*.33,y+1.95,0],[s*.38,y+1.5,.14],.1,Z,8).rod([s*.38,y+1.5,.14],[-s*.16,y+1.62,.33],.085,Z,8);
   for(let i=0;i<16;i++){const k=i%4,s=Math.floor(i/4),p=[-3.4+k*1.7,-3.4],r=s*Math.PI/2,x=p[0]*Math.cos(r)-p[1]*Math.sin(r),z=p[0]*Math.sin(r)+p[1]*Math.cos(r);b.cyl(x,.1,z,.12,.8,'#f2f2ec',.1,8).ball(x,.95,z,.14,'#f2f2ec',1,8);}
   for(const s of[-1,1])for(let i=0;i<3;i++)b.ball(s*2.8,.35,-2+i*2,.75,i%2?'#55733f':'#4a6838',.7,8);put(b,"C.Y. O'Connor statue");}

  /* ---------- WA Maritime Museum: seaward zinc wall with its barred oval opening, the concrete stair on the wharf side and the glazed band of the low hall ---------- */
  {const b=root(0,0),q=W(b,[-496,263],[-515,208],[-485,232]),L=q.L,rev=Math.hypot(at(q,0,0,0).x+496,at(q,0,0,0).z-263)>5,u=s=>rev?L*(1-s):L*s,w=new B(b.s,q.m.clone().multiply(new THREE.Matrix4().makeRotationX(-.155)));
   const sh=new THREE.Shape();sh.moveTo(u(1.05),9.6);sh.bezierCurveTo(u(.9),17.5,u(.74),26.5,u(.5),29.8);sh.bezierCurveTo(u(.34),31.4,u(.14),28,u(0),21.5);sh.lineTo(u(0),4.6);sh.lineTo(u(1.05),9.3);const ho=new THREE.Path();ho.absellipse(u(.79),14.4,3.1,4.6,0,TAU,true);sh.holes.push(ho);w.ext(sh,-.35,.4,'#8f999f','corr',28);
   for(let i=-1.5;i<=1.5;i++){const x=u(.79)+i*1.35,h=4.6*Math.sqrt(1-(i*1.35/3.1)**2);w.bx(x-.2,x+.2,14.4-h,14.4+h,-.3,.02,'#a4adb2');}{const h=new THREE.Shape();h.absellipse(u(.79),14.4,3.3,4.8,0,TAU,false);const i=new THREE.Path();i.absellipse(u(.79),14.4,3.02,4.5,0,TAU,true);h.holes.push(i);w.ext(h,-.3,.42,'#b9c1c5','plain',28);}
   for(let s=.12;s<1;s+=.125){const yT=Math.min(29.6,21.5+s*42,9.6+(1.05-s)*44);if(Math.abs(s-.79)>.07)w.bx(u(s)-.04,u(s)+.04,4.8+s*4.5,yT-1.4,.05,.12,'#77828a');}
   // steel hoops standing between the zinc wall and the white shell
   for(let s=.15;s<.95;s+=.1){const y=9.5+24.6*Math.sqrt(Math.max(0,1-Math.pow((s-.3)/.735,2)));w.rod([u(s),Math.min(29,y-5),0],[u(s),y+.2,-1.2],.13,'#8d8168',6);}
   const e=W(b,[-421,281],[-465,249],[-460,285]),r2=Math.hypot(at(e,0,0,0).x+421,at(e,0,0,0).z-281)>5,v=x=>r2?e.L-x:x,CN='#d6d2c6',tri=(p,z,d,c,m)=>e.ext(p.map(k=>[v(k[0]),k[1]]),z,d,c,m);
   tri([[25,0],[25,.9],[45.5,8.2],[50.5,8.9],[50.5,0],[48.9,0],[48.9,6],[45,6],[41.5,0]],3.6,.7,CN,'conc');for(let i=0;i<14;i++){const x=27+i*1.4;e.bx(Math.min(v(x),v(x+1.4)),Math.max(v(x),v(x+1.4)),Math.max(0,.3+i*.5-.35),.3+i*.5,1.2,3.6,'#bdb8ab');}
   for(let i=0;i<8;i++){const x=30+i*2.4,z=.6+1.4*Math.sin((i+.5)/8*Math.PI);e.bx(Math.min(v(x),v(x+2.45)),Math.max(v(x),v(x+2.45)),0,7.4,z-.35,z,i%2?CN:'#d2cec2','conc');}tri([[36,4.6],[36,6.9],[41.5,6.9],[43,4.6]],2.1,.12,'#3f7fae');
   e.bx(Math.min(v(3),v(27)),Math.max(v(3),v(27)),4.4,6.6,-.9,-.65,'#2f6f9c','glass');for(let x=3;x<=27;x+=2)e.bx(v(x)-.07,v(x)+.07,4.3,6.7,-.7,-.55,'#eef0ef');e.bx(Math.min(v(3),v(27)),Math.max(v(3),v(27)),3.9,4.4,-.9,-.5,'#eef0ef');
   put(b,'WA Maritime Museum details');}
  /* ---------- hotels and corner buildings: shared parts ---------- */
  /* round off corner i of a plan with n steps, r metres back along each side */
  const nip=(p,i,r,n=1)=>{const N=p.length,c=p[i],a=p[(i+N-1)%N],b=p[(i+1)%N],to=q=>{const l=Math.hypot(q[0]-c[0],q[1]-c[1]);return[c[0]+(q[0]-c[0])*r/l,c[1]+(q[1]-c[1])*r/l];},A=to(a),E=to(b),o=[];for(let k=0;k<=n;k++){const t=k/n;o.push([(1-t)*(1-t)*A[0]+2*t*(1-t)*c[0]+t*t*E[0],(1-t)*(1-t)*A[1]+2*t*(1-t)*c[1]+t*t*E[1]]);}return[...p.slice(0,i),...o,...p.slice(i+1)];};
  /* street verandah on a wall frame: posts, brackets, lace balustrade on the decks at the heights in lv, and an iron roof at the top height */
  const verandah=(w,x0,x1,lv,top,o)=>{const d=o.d||reach(w,o.max||3,.12),L=x1-x0;if(d<.75||L<2)return 0;const n=Math.max(1,Math.round(L/(o.bay||3.6))),bw=L/n,P=o.post,C=o.lace;for(let i=0;i<=n;i++){const x=x0+i*bw;w.cyl(x,0,d-.12,.11,.9,P,.09,7).cyl(x,.9,d-.12,.065,top-.9,P,.06,7);for(const y of[...lv,top])for(const s of[-1,1]){if((i===0&&s<0)||(i===n&&s>0))continue;w.ext([[x,y-.95],[x,y-.32],[x+s*.8,y-.32],[x+s*.28,y-.5]],d-.15,.05,C);}}
    for(const y of lv){w.bx(x0,x1,y-.18,y,.02,d,o.deck||'#8a8274').bx(x0,x1,y-.34,y+.02,d-.1,d,o.fascia||C).bx(x0,x1,y+.98,y+1.06,d-.16,d-.08,P).bx(x0,x1,y+.1,y+.16,d-.16,d-.08,P);const m=Math.round(L/(o.bs||(small?.5:.3)));for(let i=0;i<=m;i++)w.bx(x0+i*L/m-.03,x0+i*L/m+.03,y+.12,y+1,d-.14,d-.1,C);w.bx(x0,x1,y+.5,y+.6,d-.14,d-.1,C);}
    const k=o.rise||.7;w.face([[x0,top+k,.05],[x1,top+k,.05],[x1,top,d+.15],[x0,top,d+.15]],o.roof||'#9ba4a6','corr').bx(x0,x1,top-.3,top,d-.1,d,o.fascia||C);for(let x=x0+2;x<x1;x+=7)light(w,x,2.8,d*.5,4.5);return d;};
  /* balustraded parapet with piers and ball finials */
  const parapet=(w,x0,x1,y,c,o={})=>{const n=Math.max(1,Math.round((x1-x0)/(o.bay||4))),b=(x1-x0)/n,m=Math.round((x1-x0)/.42);w.bx(x0,x1,y,y+.22,-.45,.1,c).bx(x0,x1,y+1,y+1.18,-.45,.12,c);for(let i=0;i<m;i++)w.bx(x0+(i+.5)*(x1-x0)/m-.09,x0+(i+.5)*(x1-x0)/m+.09,y+.2,y+1,-.27,-.07,c);for(let i=0;i<=n;i++){const x=Math.min(x1-.25,Math.max(x0+.25,x0+i*b));w.bx(x-.25,x+.25,y,y+1.25,-.45,.14,c).ball(x,y+1.5,-.16,.24,c,1.1,8);}};
  const ped=(w,x,y,h,c,z=0,d=.4,f)=>w.ext([[x-h*1.9,y],[x+h*1.9,y],[x,y+h]],z,d,f||c).beam([x-h*2-.1,y,z+d/2],[x,y+h+.15,z+d/2],d+.2,c,.18).beam([x+h*2+.1,y,z+d/2],[x,y+h+.15,z+d/2],d+.2,c,.18).bx(x-h*2,x+h*2,y-.18,y,z,z+d+.12,c);
  const mansardless=(b,P,H,c)=>b.prism(offset(P,-.5),H-.02,H+.05,c||'#9aa3a5');
  const near2=(w,x,z)=>{const q=at(w,0,0,0);return Math.hypot(q.x-x,q.z-z)<3;};

  /* ---------- Sail and Anchor Hotel: weatherboard-pale two-storey corner pub, lace verandahs, balustraded parapet with a pedimented panel ---------- */
  {const P=nip([[-2,1047],[32,1041],[36,1063],[3,1069]],3,3,1),b=root(0,0),S='#d9d6c4',C='#8d959c',H=9.2;b.prism(P,0,H,S).prism(P,0,.9,'#3c4148','plain',.06).prism(P,H-.5,H,C,'plain',.35).prism(P,H-.15,H,C,'plain',.5);mansardless(b,P,H);
   P.forEach((q,i)=>{const e=edge(b,P,i),L=e.L;if(i===0||i===1){for(let x=2.5;x<L-1;x+=4)e.open(x,1.2,1.1,1.7,'rect',{s:C,bars:[0,1]}).open(x,5.3,1.1,1.7,'rect',{s:C,bars:[0,1]});return;}
     const n=Math.max(1,Math.round(L/3.7)),bw=L/n;for(let k=0;k<n;k++){const x=(k+.5)*bw;if(k%2===1||n===1)e.open(x,.05,1.5,2.4,'round',{s:'#c9c6b4',sw:.25,g:'#33404a',gm:'glass',sill:0,bars:[1,1],f:'#5d666e'});else e.open(x,.95,2.1,1.5,'round',{s:'#c9c6b4',sw:.22,bars:[2,1],f:'#5d666e'});e.open(x,5,1.1,2.2,'rect',{s:C,sw:.14,g:'#2f3a42',gm:'glass',sill:0,bars:[1,1],f:'#7d868d'});}
     verandah(e,0,L,[4.5],8,{post:'#6c757d',lace:'#9aa3aa',fascia:'#d9d6c4',deck:'#7d7a70',bay:3.7});parapet(e,0,L,H,C);if(L>15){const x=L/2;e.bx(x-1.5,x+1.5,H,H+2.4,-.4,.2,C).bx(x-1.1,x+1.1,H+.5,H+2,.2,.28,S);ped(e,x,H+2.4,.9,C,-.4,.6);e.ball(x,H+3.7,-.1,.24,C);}});
   flag(b,4.5,H,1066,6);put(b,'Sail and Anchor');}

  /* ---------- National Hotel: three brick storeys with cream bands, two tiers of verandah, arched dormers and the domed corner tower ---------- */
  {const P0=[[13.2,761.4],[3.6,777.8],[-14,767],[-5,751]],P=nip(P0,1,2.6,1),b=root(0,0),BR='#8e4334',C='#e8e0cc',GN='#57675f',H=11.8;b.prism(P,0,H,BR,'brick').prism(P,0,3.4,'#4b4540','ash',.05).prism(P,0,.5,'#35312e','plain',.12);for(const y of[3.9,5.6,7.7,9.6])b.prism(P,y,y+.32,C,'plain',.05);b.prism(P,H-.7,H-.3,C,'plain',.25).prism(P,H-.3,H,C,'plain',.5);mansardless(b,P,H,'#7a6f6a');
   P.forEach((q,i)=>{const e=edge(b,P,i),L=e.L;if(i===3||i===4){for(let x=2;x<L-1;x+=3.4)for(const y of[1.2,4.9,8.6])e.open(x,y,1,1.6,'seg',{s:C,bars:[0,1]});return;}const n=Math.max(1,Math.round(L/2.9)),bw=L/n;
     for(let k=0;k<n;k++){const x=(k+.5)*bw;e.open(x,k%2?.05:.9,1.35,k%2?2.3:1.5,'round',{s:'#6a625b',sw:.28,g:k%2?'#5a2a20':undefined,sill:k%2?0:1,bars:[1,0],f:'#8c7a66'}).open(x,4.6,1.05,1.9,'seg',{s:C,sw:.2,bars:[1,1],f:'#d8cfb8',sill:0}).open(x,8.4,1.05,1.75,'round',{s:C,sw:.28,key:1,bars:[1,1],f:'#d8cfb8',sill:0});
       // dormer with a round pediment on the parapet
       if(n>1){const g=new THREE.Shape();g.absarc(0,0,.75,0,Math.PI,false);e.bx(x-.75,x+.75,H,H+1.5,-1.2,.05,C).sub(x,H+1.5,-1.2).ext(g,0,1.28,C);e.bx(x-.35,x+.35,H+.4,H+1.4,.05,.1,'#3a4a55','glass');e.bx(x+bw/2-.18,x+bw/2+.18,H,H+1,-.4,.1,C).ball(x+bw/2,H+1.2,-.15,.2,C);}}
     if(n>1)e.face([[0,H,-.4],[L,H,-.4],[L-1.5,H+2.2,-2.6],[1.5,H+2.2,-2.6]],'#76665f','slate');verandah(e,0,L,[3.75,7.5],10.6,{post:GN,lace:C,fascia:C,roof:'#7b3f35',bay:2.9,deck:'#6f6a5e'});if(n===1||L<5)text(e,'NATIONAL HOTEL',L/2,4.35,e.dd||2.55,3,.5,'#7c2e26');});
   {const c=mid([P[1],P[2]]),e=edge(b,P,1),t=e.sub(e.L/2,H,-1.9),R=1.9;t.ngon(0,0,0,R+.3,.9,C).ngon(0,.9,0,R,3.2,'#aebcb4',R*.95).ngon(0,2.2,0,R+.12,.16,C).ngon(0,4.1,0,R+.35,.4,C,R+.2);for(let i=0;i<8;i++){const q=t.sub(0,0,0,i*Math.PI/4),z=R*Math.cos(Math.PI/8);if(i%2===0)q.put(new THREE.TorusGeometry(.48,.13,6,18).translate(0,2.9,z),C).put(new THREE.CylinderGeometry(.44,.44,.06,18).rotateX(Math.PI/2).translate(0,2.9,z),'#26343d','glass');q.sub(0,0,0,Math.PI/8).bx(-.13,.13,.9,4.1,R-.1,R+.1,C);}
    t.dome(0,4.5,0,1.75,1.5,'#7f5148',12,'slate').cyl(0,5.95,0,.3,.35,C,.2,8);flag(t,0,6.2,0,4);light(t,0,3,2.2,6);}
   put(b,'National Hotel');}

  /* ---------- Orient Hotel, 1903: cream three-storey corner with a rounded prow, pink quoins, a top-floor loggia and one deep lace verandah each side ---------- */
  {const P=nip([[-224,662],[-203,674],[-220,704],[-230,698],[-221,682],[-232,676]],1,3.2,4),b=root(0,0),S='#e6d3a6',Q='#d3a995',C='#efe3c4',H=12.4;b.prism(P,0,H,S).prism(P,0,.7,'#c7b78f','plain',.1).prism(P,4,4.3,C,'plain',.14).prism(P,7.9,8.2,Q,'plain',.16).prism(P,11.6,11.9,C,'plain',.2).prism(P,11.9,12.4,'#3c4a55','plain',.45);mansardless(b,P,H+.02);
   P.forEach((q,i)=>{const e=edge(b,P,i),L=e.L;if(L>20){const m=6.4;
      // solid end bays with paired windows and pediments, loggia and verandah between
      for(const x0 of[0,L-m]){e.bx(x0,x0+m,.7,11.6,0,.18,S);for(const s of[.35,m-.35])for(let k=0;k<18;k++)e.bx(x0+s-(k%2?.3:.42),x0+s+(k%2?.3:.42),.75+k*.6,1.3+k*.6,.1,.24,k>11?Q:S);for(const x of[x0+m*.33,x0+m*.67])e.open(x,1.2,.95,1.9,'rect',{z:.18,s:C,bars:[0,1]}).open(x,5,.95,1.9,'rect',{z:.18,s:C,bars:[0,1]}).open(x,8.8,.95,1.75,'rect',{z:.18,s:C,hood:1,bars:[0,1]});ped(e,x0+m/2,H+.2,1.3,C,-.3,.6,S);for(const s of[.6,m-.6])e.bx(x0+s-.4,x0+s+.4,H,H+1.9,-.6,.3,S).bx(x0+s-.5,x0+s+.5,H+1.9,H+2.1,-.7,.4,C);}
      const a=m,z=L-m,n=Math.round((z-a)/2.3),bw=(z-a)/n;for(let k=0;k<n;k++){const x=a+(k+.5)*bw;e.open(x,8.6,1.45,1.55,'round',{s:C,sw:.18,g:'#4a4236',sill:0}).open(x,.05,1.4,2.3,'round',{s:'#d5c193',sw:.3,g:k%2?'#4f3a2a':'#2f3a42',sill:0}).open(x,4.6,1.2,2.3,'rect',{s:C,bars:[1,1],sill:0});e.column(x-bw/2,8.3,.16,.17,2.9,C);}for(let x=a;x<z;x+=.35)e.bx(x,x+.1,8.3,9,.1,.2,C);
      verandah(e,a,z,[4.1],7.4,{post:'#33434d',lace:'#4d5f77',fascia:'#33434d',roof:'#59656c',bay:3.2});}
     else if(L<3){if(i===3)e.open(L/2,.05,1.1,2.6,'rect',{s:'#2b2f33',g:'#24282b',sill:0}).open(L/2,5,1,2,'rect',{s:C}).open(L/2,8.8,1,1.8,'rect',{s:C});}
     else for(let x=2;x<L-1;x+=3.4)for(const y of[1.3,5,8.8])e.open(x,y,.95,1.7,'rect',{s:C,bars:[0,1]});});
   put(b,'Orient Hotel');}

  /* ---------- Hotel Fremantle: cream stone, three storeys, rounded corner, first-floor loggia and an urned parapet; no verandah ---------- */
  {const P=nip([[-296,563],[-302,573],[-304,572],[-315,592],[-330.6,583],[-313.5,552.3]],4,3.4,5),b=root(0,0),S='#d8cdab',C='#e8dfc3',H=12;b.prism(P,0,H,S,'ash').prism(P,0,.8,'#8d8674','plain',.1).prism(P,4,4.35,C,'plain',.2).prism(P,7.9,8.15,C,'plain',.14).prism(P,11.2,11.5,C,'plain',.25).prism(P,11.5,11.75,C,'plain',.45).prism(P,H,H+1,S,'ash').prism(P,H+1,H+1.2,C,'plain',.12).prism(offset(P,-.5),H+1,H+1.22,'#9aa3a5');
   P.forEach((q,i)=>{const e=edge(b,P,i),L=e.L;if(i>9)return;if(L<2.4){if(L>.5&&i%2===0)e.open(L/2,5.1,.7,1.7,'seg',{s:C,sw:.12}).open(L/2,8.9,.7,1.4,'seg',{s:C,sw:.12});return;}if(i<2)return;const n=Math.max(1,Math.round(L/3.1)),bw=L/n,lo=L>26;for(let k=0;k<n;k++){const x=(k+.5)*bw,g=lo&&k>=3&&k<8;if(k===Math.floor(n/2))e.open(x,.05,1.3,2.6,'round',{s:C,sw:.3,g:'#214a3c',sill:0,hood:1});else e.open(x,1.1,1.1,2.1,'rect',{s:C,hood:1,bars:[0,1]});
       if(g){e.bx(x-bw/2,x+bw/2,4.4,7.7,.02,.06,'#3a3833').column(x-bw/2,4.4,.14,.19,3.3,C);for(let j=0;j<9;j++)e.bx(x-bw/2+j*bw/9,x-bw/2+j*bw/9+.06,4.4,5.3,.1,.16,'#3d4a44');}else e.open(x,5.1,1.1,1.8,'round',{s:C,bars:[0,1],key:1});e.open(x,8.9,1.05,1.5,'seg',{s:C,bars:[0,1]});e.lathe(x+bw/2-.2,H+1.2,-.15,[[.2,0],[.1,.15],[.24,.4],[.16,.62],[0,.75]],C,8);}if(L>14)ped(e,L/2,H+1.2,.9,C,-.4,.5);});
   put(b,'Hotel Fremantle');}

  /* ---------- Esplanade Hotel: long white hotel on the park, two tiers of verandah, set-back attic floor, porch gable, cupola, and the 1890s wing with its domed turret ---------- */
  {const P=[[-271,928],[-268,999],[-259,1009],[-179,1023],[-179,1021],[-122,1031],[-121,1022],[-123,1021],[-118,990],[-134,988],[-138,1011],[-177,1004],[-177,1007],[-182,1006],[-178,985],[-192,983],[-196,1005],[-222,999],[-218,974],[-232,971],[-230,958],[-207,961],[-203,935],[-250,926],[-256,927],[-256,924],[-267,925]],b=root(0,0),W1='#f1f0ea',G='#c9ccca',H=8.4;
   b.prism(P,0,H,W1).prism(P,0,.8,'#3d4247','plain',.05).prism(P,4,4.25,G,'plain',.1).prism(P,H,H+.25,G,'plain',.35).prism(offset(P,-2.4),H,H+3,W1).prism(offset(P,-1.9),H+3,H+3.2,'#d5d8d5');
   {const A=offset(P,-2),B2=offset(P,-6),n=P.length;for(let i=0;i<n;i++){const j=(i+1)%n;if(Math.hypot(P[i][0]-P[j][0],P[i][1]-P[j][1])<12)continue;b.face([[A[i][0],H+3.2,A[i][1]],[A[j][0],H+3.2,A[j][1]],[B2[j][0],H+5,B2[j][1]],[B2[i][0],H+5,B2[i][1]]],'#dfe2df','corr');}b.prism(B2,H+3.2,H+5,'#dfe2df','plain');}
   P.forEach((q,i)=>{const e=edge(b,P,i),L=e.L;if(L<6)return;const st=[0,1,2,4,22].includes(i),n=Math.max(1,Math.round(L/3.6)),bw=L/n;for(let k=0;k<n;k++){const x=(k+.5)*bw;e.open(x,st?.4:1.2,1.5,st?2:1.4,'round',{s:G,sw:.15,bars:[1,1],f:W1,sill:0}).open(x,4.7,1.1,2.2,'rect',{s:G,sw:.12,bars:[1,1],f:W1,sill:0});const u=e.sub(x,0,-2.4);u.open(0,H+.8,1.2,1.4,'rect',{s:G,sw:.1,bars:[1,0],f:W1});}
     if(st){verandah(e,.2,L-.2,[4.3],7.7,{post:'#eceee9',lace:'#f4f4ef',fascia:'#f4f4ef',roof:'#dfe2df',deck:'#b9b9b0',bay:3.6,max:2.8,bs:.6});const m=Math.round(L/.8);e.bx(0,L,H+1.1,H+1.2,-.5,-.38,W1);for(let j=0;j<=m;j++)e.bx(j*L/m-.05,j*L/m+.05,H+.25,H+1.1,-.48,-.4,W1);}});
   // cupola over the corner and gabled porch
   {const c=b.sub(-257,0,994,-.72);c.bx(-2.6,2.6,H+4,H+7,-2.6,2.6,W1).hip(-2.6,2.6,-2.6,2.6,H+7,1.6,'#dfe2df',{ov:.9});for(let i=0;i<4;i++)c.sub(0,0,0,i*Math.PI/2).bx(-1.9,1.9,H+5,H+6.4,2.6,2.68,'#5c6970','glass');}
   {const e=edge(b,P,1),d=Math.min(5,reach(e,5));if(d>2.4){const x=e.L/2;e.sub(x,0,d/2,Math.PI/2).gable(-d/2,d/2,-3.2,3.2,8,2.2,'#e3e6e3',{ov:.3,end:.3,wall:W1});for(const s of[-1,1])e.bx(x+s*3-.25,x+s*3+.25,0,8,d-.6,d-.1,W1);e.bx(x-3.2,x+3.2,4.1,4.4,0,d,W1);text(e,'ESPLANADE HOTEL',x,8.55,d+.36,3.6,.5,'#3c4650');}}
   // 1890s wing: balustraded parapet and drum with a grey dome
   {const e=edge(b,P,22),x=near2(e,-203,935)?e.L-24:0;parapet(e,x+2,x+22,H+.2,W1);text(e,'ESPLANADE HOTEL',x+12,H-.15,.4,8,.6,'#3c4650');const t=b.sub(-259.5,H,931.5);t.cyl(0,0,0,2.3,2.8,W1,2.3,20).cyl(0,2.8,0,2.6,.3,G,2.6,20).dome(0,3.1,0,2.2,1.9,'#8b979c',18,'metal').cyl(0,4.9,0,.35,.5,W1,.25,8);for(let i=0;i<8;i++){const a=t.sub(0,0,0,i*Math.PI/4);a.sub(0,0,2.27).open(0,.7,.55,1,'round',{s:G,sw:.1,sill:0});a.sub(0,0,0,Math.PI/8).cyl(0,0,2.36,.14,2.8,G,.12,8);}flag(t,0,5.3,0,3);}
   put(b,'Esplanade Hotel');}

  /* ---------- Fremantle Post Office, 1907: brick and cream stucco, arched corner porch, ornate shaped gable on Market Street and steep iron roofs ---------- */
  {const P=nip([[49,642],[53,635],[78.9,649],[72.4,660.1],[60,681],[32,665],[39,654],[27,648],[35,634]],2,2.2,1),b=root(0,0),BR='#9a4636',C='#e6dab4',S='#8d8468',H=9;b.prism(P,0,H,BR,'brick').prism(P,0,1.1,S,'ash',.1).prism(P,4.4,5.5,C,'plain',.1).prism(P,5.5,5.7,C,'plain',.25).prism(P,H-.4,H,C,'plain',.2);for(const y of[1.9,2.7,3.5,6.4,7.3,8.1])b.prism(P,y,y+.22,C,'plain',.03);mansardless(b,P,H);
   const fin=(w,x,y)=>w.bx(x-.32,x+.32,y,y+1.1,-.4,.2,C).lathe(x,y+1.1,-.1,[[.42,0],[.3,.12],[.34,.4],[.12,.75],[.14,.95],[0,1.2]],C,10);
   P.forEach((q,i)=>{const e=edge(b,P,i),L=e.L;if(i>4){for(let x=2;x<L-1;x+=3.6)for(const y of[1.4,6])e.open(x,y,1,1.6,'rect',{s:C,bars:[0,1]});return;}if(L<4){e.open(L/2,.05,1.9,2.3,'round',{s:C,sw:.45,sd:.3,g:'#2c3a35',sill:0});return;}
     const n=Math.max(1,Math.round(L/2.9)),bw=L/n;for(let k=0;k<n;k++){const x=(k+.5)*bw;e.open(x,1.4,1,2.1,'rect',{s:C,sw:.2,bars:[0,1]}).open(x,6.2,1,1.5,'round',{s:C,sw:.26,key:1,bars:[0,1]});}});
   // Market Street front: two edges in line, with the great gable near the far end; Short Street has two plainer gables
   {const w=W(b,[78.9,649],[60,681],[50,655]),L=w.L,u=near2(w,60,681)?x=>x:x=>L-x,x=u(11.5),h=5.2;text(w,'FREMANTLE POST OFFICE',u(22),5,.22,9,.6,'#5a4a34');w.bx(x-h,x+h,H,H+1.6,-.5,.25,BR,'brick').bx(x-h-.1,x+h+.1,H+1.6,H+1.85,-.6,.45,C).ext([[x-h+.6,H+1.85],[x+h-.6,H+1.85],[x+2.6,H+3.9],[x+1.4,H+4.1],[x,H+5.7],[x-1.4,H+4.1],[x-2.6,H+3.9]],-.45,.65,BR,'brick').bx(x-2.8,x+2.8,H+3.75,H+3.95,-.5,.4,C);for(const s of[-1,1])w.beam([x+s*(h-.4),H+1.8,-.1],[x+s*2.6,H+4,-.1],.8,C,.22).beam([x+s*1.6,H+4,-.1],[x,H+5.9,-.1],.8,C,.22);for(let k=-2;k<=2;k++)w.open(x+k*1.25,H+2.1,.6,.9-Math.abs(k)*.15,'round',{s:C,sw:.14,z:.2});for(const s of[-h+.2,-2.4,2.4,h-.2])fin(w,x+s,H+(Math.abs(s)>3?1.85:3.9));fin(w,x,H+5.7);for(const s of[-1,1])w.bx(x+s*(h-.3)-.4,x+s*(h-.3)+.4,5.7,H+1.6,0,.35,C);
    w.open(u(33),.05,2,2.3,'round',{s:C,sw:.45,sd:.3,g:'#2c3a35',sill:0});w.bx(Math.min(u(27),u(35)),Math.max(u(27),u(35)),H,H+1.6,-3,.1,C);for(let k=0;k<7;k++)w.bx(u(27.8+k)-.36,u(27.8+k)+.36,H+.35,H+1.35,.1,.15,'#4a5a64','glass');}
   {const w=W(b,[53,635],[78.9,649],[50,655]),L=w.L;for(const x of[L*.3,L*.78]){w.ext([[x-3.6,H],[x+3.6,H],[x,H+4.2]],-.4,.6,BR,'brick').beam([x-3.8,H,-.1],[x,H+4.4,-.1],.8,C,.22).beam([x+3.8,H,-.1],[x,H+4.4,-.1],.8,C,.22);fin(w,x,H+4.2);for(const k of[-1,0,1])w.open(x+k*1.1,H+.6,.5,1.1,'round',{s:C,sw:.12,z:.2});}}
   {const g=b.sub(54,0,658,-2.1);g.gable(-14,14,-7.5,7.5,H,4.6,'#7f97ab',{ov:0,end:-1});g.bx(-1,1,H+4.2,H+6,-1,1,C).dome(0,H+6,0,1.1,1.1,C,12);}
   put(b,'Fremantle Post Office');}

  /* ---------- Fremantle Arts Centre, 1861-1902: limestone ranges round a court, shaped gables with bell pinnacles, tiled roofs. Plan surveyed (OSM relation 721631) ---------- */
  {const b=root(1045.4,804.1,Math.atan2(.5223,.8528)),S='#d8c9a2',C='#e3d7b6',T='#a9684b',H=8;b.m=new THREE.Matrix4().makeBasis(new V3(.8528,0,.5223),new V3(0,1,0),new V3(-.5223,0,.8528)).setPosition(1045.4,GY,804.1);// local x runs back from Ord Street, z runs south-west along it
   const wing=(x0,x1,z0,z1,h,r,ax)=>{b.bx(x0,x1,0,h,z0,z1,S,'lime').bx(x0-.08,x1+.08,0,.6,z0-.08,z1+.08,C).bx(x0-.06,x1+.06,h*.5,h*.5+.2,z0-.06,z1+.06,C);const W2=ax?x1-x0:z1-z0,L=ax?z1-z0:x1-x0,g=b.sub((x0+x1)/2,0,(z0+z1)/2,ax?Math.PI/2:0);g.gable(-L/2,L/2,-W2/2,W2/2,h,r,T,{mat:'tile',ov:.25,end:-.3,wall:S,wm:'lime'});};
   const wins=(x0,z0,ry,L,h)=>{const w=b.sub(x0,0,z0,ry);for(let x=2;x<L-1.2;x+=3.1)w.open(x,1.2,.95,1.7,'rect',{s:C,bars:[1,2],f:'#efe9d8'}).open(x,h*.5+.9,.95,1.5,'rect',{s:C,bars:[1,2],f:'#efe9d8'});};
   // shaped gable: concave shoulders, attached bell pinnacle on top
   const shaped=(x,z,ry,w,h,r)=>{const f=b.sub(x,0,z,ry),q=w/2,g=new THREE.Shape();g.moveTo(-q,0);g.lineTo(q,0);g.lineTo(q,h+.5);g.quadraticCurveTo(q*.98,h+r*.45,q*.62,h+r*.55);g.lineTo(q*.55,h+r*.75);g.quadraticCurveTo(q*.4,h+r*1.1,q*.14,h+r*1.12);g.lineTo(-q*.14,h+r*1.12);g.quadraticCurveTo(-q*.4,h+r*1.1,-q*.55,h+r*.75);g.lineTo(-q*.62,h+r*.55);g.quadraticCurveTo(-q*.98,h+r*.45,-q,h+.5);g.lineTo(-q,0);f.ext(g,-.55,.6,S,'lime');
     f.bx(-.55,.55,h+r*1.1,h+r*1.1+2,-.6,.25,C).bx(-.25,.25,h+r*1.1+.5,h+r*1.1+1.5,-.62,.27,'#4b4336').sub(0,h+r*1.1+2,-.17).pyr(0,0,0,1.2,1,C,'plain');for(const y of[1.2,h*.5+.9])for(const x2 of w>7.5?[-2.4,0,2.4]:[-1.5,1.5])f.open(x2,y,.95,1.6,'rect',{s:C,bars:[1,2],f:'#efe9d8'});f.open(0,h+r*.35,.35,.9,'rect',{s:C,sw:.12});f.bx(-q,q,h*.5,h*.5+.2,0,.12,C);};
   wing(0,27.8,-.2,10,H+.6,4.8,0);wing(2.4,16.6,10,19.7,H-1,3.6,1);wing(0,26.1,19.7,32,H,4.4,0);wing(6,46,32,38.7,H-.8,3.6,0);wing(6.2,14.7,38.7,57,H-.8,3.4,1);wing(28.7,41.1,38.7,54.1,H-.8,4,1);wing(0,44.6,57,69.7,H+.8,5.2,0);wing(12,29.2,69.7,74.6,5,1.8,0);
   shaped(-.02,3.7,-Math.PI/2,7.9,H+.6,4.6);shaped(-.02,19.6+3.2,-Math.PI/2,7,H,4);shaped(-.3,35.5,-Math.PI/2,7,H-.4,3.8);shaped(-.02,63.6,-Math.PI/2,9,H+.8,5);shaped(27.85,4.9,Math.PI/2,9.6,H+.6,4.6);shaped(44.65,63.3,Math.PI/2,10,H+.8,5);shaped(26.15,25.8,Math.PI/2,10,H,4.2);
   b.bx(-.3,6,0,H-.4,32,39,S,'lime').sub(3,0,35.5).gable(-3.2,3.2,-3.5,3.5,H-.4,3.6,T,{mat:'tile',ov:.1,end:0});
   // arcaded verandah between the gables, tall paired chimneys
   for(const[z0,z1]of[[7.6,15.8],[23.5,32],[39,59.2]]){b.bx(.5,2.6,0,3.9,z0,z1,S,'lime').bx(.4,2.7,3.9,4.15,z0,z1,C);const f=b.sub(.5,0,z0,-Math.PI/2);for(let x=1.4;x<z1-z0-.6;x+=2.4)f.open(-(-x),.05,1.5,2,'round',{s:C,sw:.2,g:'#3d382f',sill:0});}
   for(const[x,z]of[[4,41],[4,45],[9,12],[20,26],[36,60],[34,42]])b.bx(x-.45,x+.45,H-2,H+5.4,z-.45,z+.45,S,'lime').bx(x-.6,x+.6,H+5.4,H+5.7,z-.6,z+.6,C).cyl(x,H+5.7,z,.25,.8,'#a4553f',.2,8);
   wins(2,-.2,Math.PI,2,H);wins(27.8,-.22,Math.PI,26,H+.6);wins(0,69.72,0,11.5,H+.8);wins(44.6,69.72-12.75,Math.PI,3,H);wins(41.12,54,Math.PI/2,15,H-.8);wins(30,69.72,0,14,H+.8);
   light(b,0,4,3.7,7);light(b,0,4,35,7);light(b,20,3,48,8);
   put(b,'Fremantle Arts Centre');}

  /* ---------- Little Creatures: glazed portal-framed boat sheds in pale steel, ridge vents, steel silos and the umbrella terrace ---------- */
  {const ST='#aeb7ba',WH='#d9dddc',GL='#1f2a31';
   const hall=(q,p,D,e,r,name)=>{const c=[(q[0]+p[0])/2-Math.sign(1)*0,(q[1]+p[1])/2],b=root(0,0),w=W(b,q,p,[-560,968]),L=w.L;w.bx(0,L,0,e,-D,-.4,ST,'corr').bx(.2,L-.2,0,e,-.4,-.25,GL,'glass').ext([[.2,e],[L-.2,e],[L/2,e+r-.1]],-.35,.1,GL,'glass').sub(L/2,0,-D/2,Math.PI/2).gable(-D/2,D/2,-L/2,L/2,e,r,name?'#b9c1c3':WH,{ov:.35,end:.9,wall:ST});
     // portal frame and braces in front of the glass
     const fr=(a,z)=>w.beam([a[0],a[1],0],[z[0],z[1],0],.22,WH,.25);fr([.1,0],[.1,e]);fr([L-.1,0],[L-.1,e]);fr([.1,e],[L/2,e+r]);fr([L-.1,e],[L/2,e+r]);fr([0,e],[L,e]);fr([0,3.4],[L,3.4]);for(let i=1;i<5;i++){const x=L*i/5;w.bx(x-.07,x+.07,0,e+r*(1-Math.abs(i/2.5-1))-.1,-.2,-.06,'#8d989c');}for(const s of[-1,1])w.beam([L/2+s*L*.3,e,-.1],[L/2,e+r-.3,-.1],.12,'#8d989c').beam([L/2+s*L*.3,e,-.1],[L/2+s*L*.1,3.4,-.1],.12,'#8d989c');
     for(let z=4;z<D-2;z+=6)w.cyl(L/2,e+r-.2,-z,.5,1,'#98a2a6',.5,10).cyl(L/2,e+r+.8,-z,.75,.4,'#aab3b6',.55,10);if(name)text(w,name,L*.4,e+.1,.2,6.2,1.1,'#b23a2e',{bg:'#ddd9cc'});light(w,L/2,4,1.5,9);b.L=w;put(b,'Little Creatures '+(name?'hall':'shed'));return w;};
   const a=[-500.9,979.4],z=[-514,949.6],m=[(a[0]+z[0])/2,(a[1]+z[1])/2],w1=hall(a,m,35,7.2,5.4,'LITTLE CREATURES');hall(m,z,26,7.2,5.4);const w3=hall([-537,948.9],[-541.7,967.4],27,8,6.4);
   {const b=root(0,0),S1=[-550.1,945.7],S2=[-546.8,931.9];for(let i=0;i<5;i++){const t=(i+.5)/5,x=S1[0]+(S2[0]-S1[0])*t-3.2,y=S1[1]+(S2[1]-S1[1])*t-.6;b.cyl(x,2,y,1.32,8.6,'#c3cacd',1.32,20,'metal').cyl(x,.8,y,.4,1.2,'#aeb6ba',1.3,16,'metal').cyl(x,10.6,y,1.32,.8,'#d3d9db',.3,20,'metal');for(const s of[-1,1])for(const u of[-1,1])b.bx(x+s*.9-.07,x+s*.9+.07,0,2.2,y+u*.9-.07,y+u*.9+.07,'#8d979b');for(const h of[4.5,7.5])b.cyl(x,h,y,1.35,.08,'#98a2a6',1.35,20);}
    b.beam([S1[0]-3.2,12,S1[1]-2],[S2[0]-3.2,12,S2[1]+.8],1.1,'#8d979b',.12);for(const o of[-.5,.5])b.beam([S1[0]-3.2+o,12.9,S1[1]-2],[S2[0]-3.2+o,12.9,S2[1]+.8],.06,'#b9c1c4');
    const t=W(b,a,z,[-540,970]),d=reach(t,8);if(d>3){t.bx(1,t.L-1,0,.12,.2,d,'#a88f6c','board').bx(1,t.L-1,0,.95,d-.35,d,'#d5c7a0','lime');for(let i=0;i<7;i++)for(const v of d>6?[2.4,d-2]:[d*.5]){const x=3+i*(t.L-6)/6;t.cyl(x,.1,v,.04,2.6,'#9c8a6c',.04,5).pyr(x,2.4,v,2.9,.7,'#f0eee4','plain').box(x,.75,v,1.5,.07,.9,'#9a7850');}}
    put(b,'Little Creatures silos and terrace');}}

  /* ---------- Cicerello's: navy weatherboard sheds with a row of white-trimmed gables and red lettering on the road, brown timber gables to the harbour ---------- */
  {const P=[[-500,981],[-488,1009],[-498,1013],[-494,1022],[-521,1034],[-523,1028],[-528,1031],[-536,1013],[-534,1012],[-538,1002],[-541,1003],[-542,1000]],b=root(0,0),N='#24427a',WH='#eceeea',BN='#5d4436',RF='#ccd2d1',c=[-516,1008],E=4.4;b.prism(P,0,E,N,'board').prism(P,0,.4,'#1b2f58','plain',.05).prism(offset(P,-.25),E-.02,E+.12,RF,'corr').prism(P,E-.25,E,WH,'plain',.08);
   const e=W(b,[-500,981],[-488,1009],c),L=e.L,D=36,n=3,g=L/n;for(let i=0;i<n;i++){const x=(i+.5)*g,d=i===2?9:D-3;e.sub(x,0,-d/2,Math.PI/2).gable(-d/2,d/2,-g/2,g/2,E,3.4,RF,{ov:.12,end:.35,fascia:WH});e.ext([[i*g,E],[i*g+g,E],[x,E+3.4]],-.1,.12,N,'board').beam([i*g,E,.15],[x,E+3.5,.15],.3,WH,.2).beam([i*g+g,E,.15],[x,E+3.5,.15],.3,WH,.2);e.bx(x-.45,x+.45,E+.9,E+1.8,.02,.08,'#e7ebe8');for(let k=-2;k<=2;k++)e.bx(x+k*1.3-.28,x+k*1.3+.28,1.9,2.5,.01,.07,'#cfd8dc','glass');flag(e,x,E+3.2,-.4,3.6);}
   text(e,"Cicerello's",L*.5,E+1.55,.45,8.6,1.9,'#c8262c');
   // corner sign tower with a pyramid cap
   {const t=e.sub(L-.2,0,-3);t.bx(-1.8,1.8,0,5.4,-1.8,1.8,'#3a3230','board').sub(0,5.4,0).pyr(0,0,0,4.8,2,RF,'corr');flag(t,0,7,0,3);for(const r of[0,Math.PI/2])text(t.sub(0,0,0,r),'FISH & CHIPS',0,3.8,1.84,2.9,.7,'#dfe6ea');}
   // two-storey harbour side
   {const w=W(b,[-528,1031],[-536,1013],c),w2=W(b,[-494,1022],[-521,1034],c);for(const q of[w,w2]){const M=q.L,k=Math.max(2,Math.round(M/8)),bw=M/k;q.bx(0,M,E,7,-7,0,BN,'board');for(let i=0;i<k;i++){const x=(i+.5)*bw;q.sub(x,0,-3.5,Math.PI/2).gable(-3.5,3.5,-bw/2,bw/2,7,3,'#7b7168',{ov:.15,end:.4,wall:BN,wm:'board',fascia:'#e4dfd2'});for(const o of[-bw*.24,bw*.24])q.open(x+o,4.8,bw*.34,1.4,'rect',{s:'#e4dfd2',sw:.12,bars:[2,0],f:'#e4dfd2',sill:0}).open(x+o,.3,bw*.36,2.3,'rect',{s:'#e4dfd2',sw:.1,bars:[2,1],f:'#e4dfd2',sill:0});}
      q.face([[0,3.9,.1],[M,3.9,.1],[M,3.1,2.4],[0,3.1,2.4]],'#eef0ec');const d=reach(q,9);if(d>4)for(let i=0;i<Math.floor(M/4.2);i++){const x=2.2+i*4.2;q.cyl(x,0,d-2,.04,2.5,'#9c8a6c',.04,5).pyr(x,2.3,d-2,2.9,.7,'#f3f1e8','plain').box(x,.7,d-2,1.7,.07,.9,'#a07c50');}for(let x=3;x<M;x+=8)light(q,x,3,2,6);}
    text(w2,"Cicerello's LANDING",w2.L/2,4.1,.5,7,.9,'#c8262c',{bg:'#d9e4ec'});}
   put(b,"Cicerello's");}

  /* ---------- A Shed (Gage Roads): twin-gabled timber wharf shed, orange-brown trims, the brewery sign in the valley, painted silo ---------- */
  {const b=root(0,0),w=W(b,[-291,302],[-299,322],[-344,292]),L=w.L,D=104,E=5,h=L/2,WB='#d5d9d4',BL='#8fa0a8',OR='#a9663c',WH='#eef0ec';w.bx(.3,L-.3,0,E,-D+4,0,WB,'board').bx(.2,L-.2,0,1.5,-D+3.9,.06,BL,'board');
   for(let k=0;k<2;k++){const x=h*(k+.5);w.sub(x,0,-D/2+2,Math.PI/2).gable(-D/2+2,D/2-2,-h/2,h/2,E,2.5,'#cdd2ce',{ov:.1,end:.7,wall:BL,wm:'board',fascia:WH});w.beam([h*k,E,.6],[x,E+2.6,.6],.3,WH,.12).beam([h*k+h,E,.6],[x,E+2.6,.6],.3,WH,.12);w.cyl(x,E+2.2,-1.2,.13,2.4,'#aab2b5',.13,8);for(let z=12;z<D-8;z+=16)w.cyl(x,E+2.3,-z,.35,.7,'#b9c0c1',.35,10).cyl(x,E+3,-z,.6,.3,'#c9cfcf',.2,10);}
   w.open(h*.5,.05,4.2,3.2,'rect',{s:'#5a4a40',sw:.2,bars:[3,1],f:'#33383b',sill:0}).open(h*1.42,.05,3,3.1,'rect',{s:OR,sw:.25,g:'#dcd8cb',sill:0}).open(h*1.8,2,1.5,1.2,'rect',{s:OR,sw:.2,bars:[2,2],f:OR});text(w,'GAGE ROADS',h,E+1.7,.75,6.6,1.25,'#27519a');text(w,'Brew Co',h,E+.75,.75,2.6,.65,'#27519a');text(w,'A',h*.18,4,.12,1.1,1.3,'#2a2f33');
   for(const s of[0,1]){const q=w.sub(s?L-.3:.3,0,s?0:-D+4,s?Math.PI/2:-Math.PI/2),n=17,bw=(D-4)/n;for(let i=0;i<n;i++){const x=(i+.5)*bw;q.bx(x-1.5,x+1.5,.1,3.2,.05,.12,i%4===1?'#b9c4c6':'#e6e4da','board');for(const e2 of[-1.6,1.6])q.bx(x+e2-.1,x+e2+.1,0,3.4,.05,.17,OR);q.bx(x-1.7,x+1.7,3.2,3.4,.05,.17,OR).bx(x-1.6,x+1.6,3.8,4.6,.04,.1,'#46545c','glass');for(let k=-2;k<=2;k++)q.bx(x+k*.64-.05,x+k*.64+.05,3.8,4.6,.08,.13,OR);}for(let x=6;x<D-6;x+=20)light(q,x,3.5,.8,5);}
   // courtyard tables and the painted silo beside the car park
   const d=reach(w,11);for(let i=0;i<4;i++)for(let j=0;j<2;j++){const x=3+i*4.6,z=3+j*4;if(z>d-1.4)continue;w.cyl(x,0,z,.05,2.6,'#dfe2e0',.05,5).pyr(x,2.4,z,3,.7,(i+j)%3?'#2f6fb5':'#e8c23c','plain').box(x,.75,z,1.8,.08,.8,'#a9783f').box(x,.45,z+.75,1.8,.06,.25,'#a9783f').box(x,.45,z-.75,1.8,.06,.25,'#a9783f');}
   {const t=b.sub(-312,0,324);t.cyl(0,2.4,0,1.9,1.6,'#e0b071',1.9,24).cyl(0,4,0,1.9,1.5,'#2f6fa8',1.9,24).cyl(0,5.5,0,1.9,.7,'#e9eef0',1.9,24).cyl(0,6.2,0,1.9,.9,'#2a5f94',1.9,24).cyl(0,7.1,0,1.9,.8,'#f2b23e',1.9,24).cyl(0,7.9,0,1.9,.9,'#e0703a',1.9,24).cyl(0,8.8,0,1.95,.8,'#c7cdcf',.5,24).cyl(0,1,0,.4,1.4,'#c3a06a',1.85,20);for(const s of[-1,1])for(const u of[-1,1])t.bx(s*1.4-.09,s*1.4+.09,0,2.6,u*1.4-.09,u*1.4+.09,'#a4adb1');for(let i=0;i<1;i++)t.cyl(-3.4,.8,0,1,5.2,'#c3cacd',1,18,'metal').cyl(-3.4,6,0,1,.5,'#d3d9db',.3,18,'metal');}
   put(b,'A Shed');}

  /* ---------- prison perimeter wall: surveyed line (OSM), broken where a road or a building already stands ---------- */
  {const b=root(0,0),run=(pts,h,t,c='#d5c8a6')=>{const S=[];for(let i=0;i<pts.length-1;i++){const[a,z]=[pts[i],pts[i+1]],l=Math.hypot(z[0]-a[0],z[1]-a[1]),n=Math.max(1,Math.round(l/1.5));let s=null;const ok=q=>!nearRoad(q[0],q[1],t/2+.45)&&!onWater(q[0],q[1]);for(let k=0;k<=n;k++){const at0=[a[0]+(z[0]-a[0])*k/n,a[1]+(z[1]-a[1])*k/n],g=ok(at0);if(g&&!s)s=at0;if(s&&(!g||k===n)){const e=g?at0:[a[0]+(z[0]-a[0])*(k-1)/n,a[1]+(z[1]-a[1])*(k-1)/n];if(Math.hypot(e[0]-s[0],e[1]-s[1])>1)S.push([s,e]);s=null;}}}
     for(const[p,q]of S){const w=b.wall(p,q);w.bx(-t/2,w.L+t/2,0,h,-t/2,t/2,c,'lime').bx(-t/2-.08,w.L+t/2+.08,h,h+.22,-t/2-.1,t/2+.1,'#e6dcc0');}};
   run([[321,1319],[253.1,1384.1],[252.3,1384.6],[264.4,1396.5],[282,1414.6],[299.2,1432],[338.9,1474.6],[343.9,1479.6],[368.8,1503.9],[561.8,1313],[493,1243.9],[443.2,1193.9],[427.8,1209.4],[414.8,1222.4],[407.2,1230.1],[382.5,1254.9]],4.8,.9);
   for(const p of[[[487.7,1320.1],[494,1328.2],[485.3,1336.5],[454.2,1366.5],[426.8,1392.8],[395.8,1422.1]],[[426.8,1392.8],[398.1,1363]],[[404.9,1413.8],[376,1384.6]],[[411.5,1407.4],[382.7,1378]],[[491.3,1242.2],[455.5,1278.3],[407.2,1230.1]],[[424.8,1336.8],[454.2,1366.5]],[[443.5,1318.5],[472.9,1348.4]],[[414.8,1222.4],[407.9,1215.6],[398.3,1225.8]]])run(p,4.2,.6);
   // guard towers at the two far corners
   for(const[x,z]of[[561.8,1313],[368.8,1503.9]])if(!nearRoad(x,z,2.6))b.bx(x-1.5,x+1.5,0,6.6,z-1.5,z+1.5,'#d5c8a6','lime').bx(x-1.7,x+1.7,6.6,8.8,z-1.7,z+1.7,'#e9ebe6').bx(x-1.72,x+1.72,7.4,8.5,z-1.72,z+1.72,'#3a4750','glass').sub(x,8.8,z).pyr(0,0,0,4.4,1.1,'#a7b0b2','corr');
   const o=[[1043.9,799.8],[982,903.1]];run(o,1.5,.5);run([[1043.9,799.8],[1105.7,836.2],[1130.5,850.8],[1152.3,863.7],[1185.9,883.5]],1.8,.5);
   put(b,'Prison and Arts Centre walls');}
makeStrip({small,THREE,K,GY,root,put,at,light,text,scene,verandah,parapet,ped});
makePortBeach({small,THREE,K,GY,root,put,at,light,text,flag,offset});
makeNorthMole({THREE,K,GY,scene,rocks,root,put,anim});
makeTruckStop({small,THREE,K,GY,root,put,at,light,text,scene});
}
