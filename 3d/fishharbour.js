/* Fishing Boat Harbour and Bathers Beach: Kailis', Char Char, Cicerello's and its Landing, Little Creatures (brewery halls, Cherub Hall, The Loft), the closed Joe's Fish Shack,
   Bathers Beach House with Ostro and Twin Fin, Kidogo Arthouse, the boardwalk, its lamps and statues, and the trawlers at the wharf.
   Plans are surveyed OSM footprints checked against Esri aerial imagery; looks come from photographs (tools/refs/SOURCES.md). Heights are estimates. Coordinates are model metres. */
export const HARBOUR_REPLACED=[[-615,798],[-520,909],[-545,826],[-545,740],[-543,666],[-564,988],[-533,1029],[-553,653]];
/* the outer lines of the decks people can walk on, and the solid parts of the Little Creatures plot. The diners' route finder and its audit read these too */
export const WALK=[[-557.4,1005.2],[-559.7,1000.1],[-580.7,995.4],[-565.4,926.5],[-562.3,927.2],[-549.3,930.1],[-542.9,931.5],[-529.6,871.5],[-530.8,867.1],[-574.9,808.1],[-577.9,810.5],[-559.4,835.9],[-549.3,849.4],[-536.2,866.9],[-536.7,868.2],[-537,869.7],[-536.9,871.3],[-536.1,873.6],[-535.2,874.9],[-534.3,876],[-546,928],[-568.4,922.9],[-585.4,998.7]],
  KDECK=[[-574.9,808.1],[-580.6,799.9],[-583.5,802.1],[-587.6,796.2],[-591,797.6],[-627,815.1],[-631.4,817.2],[-630.3,819.5],[-632.1,820.7],[-629.8,824.8],[-600,810.2],[-592.1,820.9],[-577.9,810.5]],
  LAND=[[-559.4,835.9],[-568.2,842.6],[-558,856],[-549.3,849.4]],JET=[[-535.1,881.6],[-535.9,884.9],[-552.7,880.8],[-551.6,876],[-548.5,876.7],[-548.9,878.3]],DECKS=[WALK,KDECK,LAND,JET];
export const SOLID=[[[-501.2,978.6],[-506.9,965.6],[-546.8,983],[-541.1,996.1]],[[-535.7,966.4],[-533.6,958.6],[-527,955.8],[-520.2,958.7],[-517,966],[-511.9,964],[-508,967.6],[-546.8,984],[-550.4,979.6],[-548,960.6],[-540,958.6],[-537.7,966.2]],
  [[-570.2,952.4],[-574.2,969.4],[-549,975.4],[-545,958.3]],[[-569,971.2],[-570,975.1],[-551,979.5],[-549.8,972]],[[-561.7,928.3],[-565.1,943.2],[-550.5,946.6],[-547.1,931.6]],[[-572.7,980.2],[-576,994.8],[-561.4,998.1],[-558.1,983.5]],[[-563.3,943.8],[-565.1,952.4],[-555.8,954.5],[-554,945.8]],
  [[-550.5,946.6],[-538.1,949.5],[-540,957.2],[-552.4,954.3]],[[-550.8,981.2],[-547.8,979.9],[-546.5,982.9],[-549.5,984.2]]];
export function makeFishHarbour({small,THREE,GY,root,put,at,light,text,flag,offset,W,anim}){
  const V3=THREE.Vector3,WH='#f2f1ec',DK='#3a3e42',GL='#22323c',DECK='#8d6a55';
  let sd=4242;const R=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},pick=a=>a[Math.floor(R()*a.length)];
  const loc=(w,p)=>{const v=new V3(p[0],GY,p[1]).applyMatrix4(w.m.clone().invert());return[v.x,v.z];};
  const inP=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c;};
  /* d is depth behind the wall. blk: box, rd: gable roof with its ridge running back from the wall */
  const blk=(w,x0,x1,y0,y1,d0,d1,c,m)=>w.bx(x0,x1,y0,y1,-d1,-d0,c,m);
  const rd=(w,x0,x1,d0,d1,y,r,c,o)=>w.sub((x0+x1)/2,0,-(d0+d1)/2,Math.PI/2).gable(-(d1-d0)/2,(d1-d0)/2,-(x1-x0)/2,(x1-x0)/2,y,r,c,o);
  const glaze=(w,x0,x1,y0,y1,z,n,f=WH,ny=0,fw=.1)=>{w.bx(x0,x1,y0,y1,z,z+.05,GL,'glass');for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;w.bx(x-fw/2,x+fw/2,y0,y1,z+.03,z+.13,f);}for(let i=0;i<=ny+1;i++){const y=y0+(y1-y0)*i/(ny+1);w.bx(x0,x1,y-fw/2,y+fw/2,z+.03,z+.12,f);}return w;};
  const rail=(b,p,q,y=0,c='#c9ced0',n=2)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),k=Math.max(1,Math.round(L/1.8));for(let i=0;i<=k;i++){const x=p[0]+(q[0]-p[0])*i/k,z=p[1]+(q[1]-p[1])*i/k;b.bx(x-.035,x+.035,y,y+1.05,z-.035,z+.035,c);}for(let i=1;i<=n;i++)b.beam([p[0],y+1.05*i/n,p[1]],[q[0],y+1.05*i/n,q[1]],.05,c);};
  const brolly=(b,x,z,c='#f4f3ee',r=1.55,y=0,h=2.35)=>b.cyl(x,y,z,.04,h+.4,'#dcdcd6',.04,5).put(new THREE.CylinderGeometry(.06,r*1.18,.55,small?4:8,1).rotateY(Math.PI/4).translate(x,y+h+.2,z),c);
  const table=(b,x,z,a=0,c='#8a5236',y=0)=>{const t=b.sub(x,y,z,a);t.box(0,.72,0,1.7,.07,.8,c);for(const s of[-.72,.72])t.box(0,.42,s,1.7,.06,.28,c);if(!small)t.box(0,0,0,.12,.72,1.4,'#7b8184');};
  /* set a grid of tables and umbrellas inside a plan polygon, lined up with direction a */
  const terrace=(b,P,a,gx,gz,o={})=>{const c=Math.cos(a),s=Math.sin(a),m=[P.reduce((q,p)=>q+p[0],0)/P.length,P.reduce((q,p)=>q+p[1],0)/P.length],mg=o.m===undefined?1.3:o.m;let n=0;for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){const x=m[0]+(i+(o.ox||0))*gx*c-(j+(o.oz||0))*gz*s,z=m[1]+(i+(o.ox||0))*gx*s+(j+(o.oz||0))*gz*c;if(![[0,0],[mg,0],[-mg,0],[0,mg],[0,-mg]].every(q=>inP(x+q[0],z+q[1],P)))continue;
    if(o.skip&&o.skip(x,z))continue;table(b,x,z,-a,o.t,o.y||0);if(!o.half||(i+j)%2===0)brolly(b,x,z,Array.isArray(o.c)?o.c[n%o.c.length]:o.c,o.r,o.y||0);n++;}};
  /* the harbour's pale blue lamp posts with a pair of curled arms */
  const post=(b,x,z,a=0,y=0)=>{const t=b.sub(x,y,z,a),c='#a9cbd6';t.cyl(0,0,0,.14,.9,c,.11,8).cyl(0,.9,0,.075,4.1,c,.06,8).ball(0,5.05,0,.12,c,1,6);for(const s of[-1,1]){let p=[0,4.4,0];for(let i=1;i<=(small?3:6);i++){const u=i/(small?3:6)*Math.PI,q=[s*(.62-.62*Math.cos(u)),4.4+Math.sin(u)*.85,0];t.beam(p,q,.07,c);p=q;}t.cyl(s*1.24,4.1,0,.34,.24,'#e9f0f1',.1,10);}light(t,0,4.1,0,8);};
  const F={font:'italic 900 ',lit:1.3},LIT={lit:1.2};

  /* ---------- decks: the boardwalk round the harbour, Kailis' terrace and Cicerello's Landing (surveyed outlines), on timber piles ---------- */
  {const b=root(0,0);for(const P of[WALK,KDECK,LAND,JET])b.prism(P,-.62,.16,DECK,'board');
   const piles=(p,q,st)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(L/st)),m=L/n;for(let i=0;i<=n;i++){const x=p[0]+(q[0]-p[0])*i/n,z=p[1]+(q[1]-p[1])*i/n;b.cyl(x,-4,z,.17,4.75,'#5b4a3c',.15,7);}return m;};
   for(const[p,q]of[[[-568.4,922.9],[-585.4,998.7]],[[-568.4,922.9],[-546,928]],[[-585.4,998.7],[-557.4,1005.2]],[[-546,928],[-534.3,876]],[[-577.9,810.5],[-559.4,835.9]],[[-549.3,849.4],[-536.2,866.9]],[[-629.8,824.8],[-600,810.2]],[[-600,810.2],[-592.1,820.9]],[[-592.1,820.9],[-577.9,810.5]],[[-559.4,835.9],[-568.2,842.6]],[[-568.2,842.6],[-558,856]],[[-558,856],[-549.3,849.4]]])piles(p,q,small?7:3.6);
   // lamps along the seaward side of the walk
   for(const[x,z,a]of[[-570,820.4,-.93],[-545.5,853.2,-.93],[-537.6,889.5,1.35],[-542.7,912,1.35],[-566.9,934,1.35],[-571,953,1.35],[-576,975,1.35],[-581,994,1.35],[-566,924.8,-.2],[-604,810.8,.45],[-620,818.6,.45],[-586,814.8,.6]])post(b,x,z,a,.2);
   put(b,'Harbour boardwalk');}

  /* ---------- Kailis', 46 Mews Road: arcaded limestone ground floor, six gabled bays of dark blue glass over the harbour, sandy brick to the road, pennants and a blue neon sign ---------- */
  {const b=root(0,0),c=[-614,798],S='#e4dac0',T='#c8b488',N='#27344f',RF='#e8dec6',w=W(b,[-591,797.6],[-632.7,817.8],c),A=loc(w,[-636,795.8]),B=loc(w,[-599.5,778.8]),x0=Math.min(A[0],B[0])+.1,x1=Math.max(A[0],B[0])-.1,D=-Math.max(A[1],B[1])-.1,n=6,g=(x1-x0)/n,E=6.7,r=2.7;
   blk(w,x0,x1,0,3.7,0,D,S,'lime');blk(w,x0,x1,3.7,E,.25,D,T,'brick');
   for(let i=0;i<n;i++){const a=x0+i*g,x=a+g/2;rd(w,a,a+g,.1,D-.05,E,r,RF,{ov:.02,end:.25,wall:T,wm:'brick',fascia:'#d9cdb0',rc:'#d6ccb4'});
     // glass wall of the upper floor, gable frame and wagon-wheel truss
     glaze(w,a+.12,a+g-.12,3.95,E-.05,-.22,4,N,0,.14);w.ext([[a+.1,E],[a+g-.1,E],[x,E+r-.1]],-.12,.08,'#31435f','glass');for(const s of[a+.05,a+g-.05])w.beam([s,E,.06],[x,E+r,.06],.28,N,.16);w.bx(a,a+g,E-.12,E+.1,-.1,.1,N).bx(x-.07,x+.07,E,E+r,-.02,.08,N);
     for(const s of[-1,1])w.beam([x+s*g*.25,E+.05,.05],[x,E+r*.62,.05],.1,N);const q=new THREE.Shape(),h=new THREE.Path();q.absarc(0,0,.72,0,Math.PI*2);h.absarc(0,0,.6,0,Math.PI*2);q.holes.push(h);w.sub(x,E+1.05,0).ext(q,.02,.08,N);
     // pennant
     w.cyl(x,E+r,-.3,.05,2.7,'#e8e8e4',.03,5).face([[x+.04,E+r+2.65,-.3],[x+1.35,E+r+2.4,-.3],[x+.04,E+r+2.05,-.3]],'#f1f1ec');
     // arcade below, two doors to a bay
     for(const s of[-.25,.25])w.open(x+s*g,.05,1.75,1.95,'seg',{s:'#f1ead6',sw:.24,bars:[3,1],f:'#3b3f42',sill:0,key:1});}
   w.bx(x0-.1,x1+.1,3.45,3.95,-.1,.55,'#23272c').bx(x0,x1,3.6,3.68,.55,.6,'#3f7dff','glass').face([[x0,3.45,.5],[x1,3.45,.5],[x1,2.95,2.7],[x0,2.95,2.7]],'#2b3036','corr');for(let i=0;i<=n;i++)w.bx(x0+i*g-.06,x0+i*g+.06,.1,2.98,2.55,2.67,'#e9e6dc');
   text(w,"Kailis'",x0+2.5*g,E+1.25,.3,4.6,2,'#66b4ff',{...F,bg:'#1b2742'});for(const k of[.8,5.2])text(w,"Kailis'",x0+k*g,3.7,.62,1.7,.42,'#6fb8ff',F);
   // road side: brick gables with awninged windows
   {const q=w.sub(x1,0,-D,Math.PI),L=x1-x0;for(let i=0;i<n;i++){const x=(i+.5)*g;q.open(x,4.3,3,1.7,'rect',{s:'#e9e0c8',sw:.12,bars:[3,0],f:'#e9e0c8'}).face([[x-1.8,6.3,.05],[x+1.8,6.3,.05],[x+1.8,5.7,.9],[x-1.8,5.7,.9]],'#4a5a6c').open(x,.9,2.4,1.5,'rect',{s:'#efe7d2',sw:.12,bars:[2,0],f:'#efe7d2'}).open(x,E+.7,.7,.9,'round',{s:'#e9e0c8',sw:.1});}q.bx(0,L,3.6,3.85,0,.12,'#efe7d2');text(q,"KAILIS' FISH MARKET CAFE",L/2,3.15,.1,10,.7,'#25344f');}
   // side walls, low stores at each end
   for(const s of[0,1]){const q=w.sub(s?x1:x0,0,s?0:-D,s?Math.PI/2:-Math.PI/2);for(let i=0;i<4;i++)q.open(D*(i+.5)/4,4.5,2.2,1.5,'rect',{s:'#e9e0c8',sw:.1,bars:[1,0],f:N});}
   b.prism([[-598.9,779.2],[-597.8,782.3],[-594.2,780.4],[-589.4,790.5],[-593.3,792.5],[-591.4,797.2],[-593,798]],0,3.4,T,'brick');b.prism([[-632.4,805.4],[-639.2,808.5],[-636,815.2],[-634.3,814.4],[-632.9,817.4],[-628.5,815.2]],0,3.4,T,'brick');
   for(let i=0;i<9;i++){const x=x0+2.6+i*4.6;table(w,x,4.2,0,'#7b4530',.2);brolly(w,x,4.2,i%2?'#cfd2d2':'#f3f2ee',1.6,.2);}
   terrace(b,[[-580.9,801.2],[-583.7,803.2],[-587.6,797.6],[-590.6,799],[-597.6,802.6],[-600.4,808.7],[-592.4,819.6],[-578.8,809.8]],-.45,3.3,3.1,{y:.16,c:['#f3f2ee','#c9cdce','#f3f2ee'],t:'#7b4530',m:1});
   rail(b,[-591.6,820.1],[-578.7,810.7],.16,'#d5d9da');rail(b,[-599.4,810.2],[-592.4,819.9],.16,'#d5d9da');
   for(let i=0;i<5;i++)light(w,x0+(i+.5)*(x1-x0)/5,2.8,2,8);light(w,x0+2.5*g,E+1.3,1.4,6,'cool');
   // the date palm by the walkway
   {const x=-595.4,z=776.2;if(!nearRoad(x,z,1)){b.cyl(x,0,z,.42,8.6,'#7a6248',.34,8).ball(x,8.7,z,.75,'#6d5a3c',.9,7);for(let i=0;i<(small?14:26);i++){const a=i*2.4,u=.35+.65*((i*7)%10)/10;let p=[x,9,z];for(let k=1;k<=4;k++){const t=k/4,l=3.6*t,q=[x+Math.cos(a)*l,9+u*2.6*t-(1.1+u*1.6)*t*t*1.6,z+Math.sin(a)*l];b.beam(p,q,.5*(1.15-t),i%3?'#4b6a35':'#5d7a40',.05);p=q;}}}}
   put(b,"Kailis'");}

  /* ---------- Char Char, 44b Mews Road: white-roofed glass box with a dark fascia that sweeps up towards the water, small white gables behind, curved canopy to the road ---------- */
  {const b=root(0,0),P=[[-578.5,802.6],[-557,786.5],[-544.6,803.2],[-549.8,809.3],[-562.4,823.7]],c=[-560,805],BK='#2b2f33',w=W(b,P[0],[-562.6,823.9],c),L=w.L,H=3.4,q=W(b,P[0],P[1],c),M=q.L;
   b.prism(offset(P,-.3),0,H,'#4a4f53','board').prism(P,H-.1,H+.1,WH);b.prism(offset(P,-.9),H,H+.22,'#eef0ee','plain');
   // harbour side: glazing to the deck, white panel band under the raised roof
   const hw=L-.4;glaze(w,.2,hw,.25,H-.1,-.05,11,WH,0,.12);w.bx(0,L,0,.28,-.2,.12,'#7a4a34','board');const ry=x=>1;
   for(let i=0;i<14;i++){const x=.3+i*(hw-.4)/14;w.bx(x,x+(hw-.4)/14-.12,H+.15,6,-.3,-.18,i%3===1?'#8b949a':'#f3f4f1',i%3===1?'glass':'plain');}w.bx(0,L-.2,H,H+.16,-.25,.12,'#ffd9a0','glass').bx(0,L-.2,5.95,6.2,-.4,.2,WH);
   w.face([[0,6.2,.3],[L-.2,6.2,.3],[L-5.5,H+.3,-9.5],[0,H+.3,-9.5]],'#f4f5f3','corr').face([[L-.2,6.2,.3],[L-.2,H,.0],[L-5.5,H,-9.5]],WH);
   // town side: windows, dark board dado and the rising fascia with the sign at the water's edge. sx turns metres from the water into the wall's own x
   {const wx=loc(q,P[0])[0]>M/2,X=u=>wx?M-u:u,B2=(u0,u1,y0,y1,z0,z1,k,m)=>q.bx(Math.min(X(u0),X(u1)),Math.max(X(u0),X(u1)),y0,y1,z0,z1,k,m);
    const g2=(u0,u1,y0,n)=>glaze(q,Math.min(X(u0),X(u1)),Math.max(X(u0),X(u1)),y0,H-.4,-.02,n,WH);g2(.3,8.2,.1,5);g2(8.4,20,1.4,5);B2(8.3,20,0,1.4,-.1,.08,BK,'board');
    q.ext([[X(20.4),H-.45],[X(20.4),H+.35],[X(9),H+.35],[X(-.1),6.35],[X(-.1),H-.45]].sort(()=>0),.02,.16,BK,'board');q.beam([X(9),H+.38,.12],[X(-.1),6.4,.12],.3,WH,.12);q.beam([X(20.4),H+.38,.12],[X(9),H+.38,.12],.3,WH,.12);
    text(q,'CHAR',X(2.3),5,.22,2.9,.85,'#f4f4f0',LIT);text(q,'CHAR',X(2.3),4.15,.22,2.9,.85,'#f5a04a',LIT);
    for(let i=0;i<4;i++){const u=11.5+i*4;rd(q,X(u)-1.75,X(u)+1.75,1.2,11,H+.2,1.75,'#eef0ee',{ov:.05,end:.15,wall:'#e3e6e4',wm:'board',fascia:WH});}
    // timber benches and round planters on the forecourt
    for(const[u,z]of[[6,3.2],[10,5]]){const p=at(q,X(u),0,z);if(!nearRoad(p.x,p.z,1.6)&&!onWater(p.x,p.z))q.bx(X(u)-1.7,X(u)+1.7,.06,.5,z-.35,z+.35,'#6d3b27','board').bx(X(u)-1.6,X(u)+1.6,.02,.07,z-.4,z+.4,'#ffd08a','glass');}
    for(let u=2;u<20;u+=5)light(q,X(u),2.4,1,6);}
   // road side: roof sign, black posts, curved canopy with bulbs
   {const e=W(b,P[1],P[2],c),K=e.L;glaze(e,1,K-3,.9,H-.5,-.02,8,BK);e.bx(.6,K-2.6,0,.9,.02,.5,'#2f3438').face([[1,H+.3,-.3],[K-4,H+.3,-.3],[K-6,H+2.6,-3.4],[1,H+2.6,-3.4]],'#7d8488','corr');for(let i=0;i<9;i++)e.ball(1.6+i*1.9,.98,.26,.34,pick(['#5e7a4a','#7f9a62','#8d9a7a']),.8,6);
    text(e,'CHAR',5.5,H+1.35,-.6,4,1.35,'#f6f6f2',LIT);text(e,'CHAR',9.8,H+1.35,-.6,4,1.35,'#f0a045',LIT);
    let d=2.6;for(;d>.7;d-=.2){let ok=true;for(let i=0;i<=8;i++){const p=at(e,K*i/8,0,d);if(nearRoad(p.x,p.z,.5))ok=false;}if(ok)break;}
    if(d>.8){const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(K-1.2,0);s.absarc(K-1.2,d/2,d/2,-Math.PI/2,Math.PI/2,false);s.lineTo(0,d);s.lineTo(0,0);e.put(new THREE.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false,curveSegments:10}).rotateX(Math.PI/2).translate(0,H,0),BK);for(let i=0;i<5;i++)e.bx(.4+i*(K-1.6)/4-.05,.4+i*(K-1.6)/4+.05,0,H-.2,d-.3,d-.2,BK);for(let i=0;i<4;i++)light(e,2+i*5,2.6,d*.6,6);}}
   b.prism([[-546.6,804.8],[-552.2,811.2],[-556.4,808],[-550.8,801.8]],H,H+1.1,'#9aa2a5','corr');for(const[x,z]of[[-556,801],[-553,804.5]])b.bx(x-.8,x+.8,H+.2,H+1.5,z-.7,z+.7,'#d3d8d8');
   put(b,'Char Char');}

  /* ---------- Cicerello's, 44 Mews Road: maroon timber two-storey front with a pair of gables and a long roof over the harbour, navy gabled sheds and the neon corner tower to the road ---------- */
  {const b=root(0,0),w=W(b,[-561,822.7],[-542.1,847.8],[-538,824]),L=w.L,MR='#74312c',NV='#26365a',RF='#8d918d',WT='#ebe6da',E=5.5;
   const back={ov:.05,end:.3,wall:NV,wm:'board',fascia:'#dfe5ea',rc:'#a7aba7'};
   // harbour range
   blk(w,.1,13,0,E,.1,12,MR,'board');blk(w,13,L-.3,0,E,.1,7.6,MR,'board');
   for(const i of[0,1]){const a=.1+i*6.45;rd(w,a,a+6.45,.1,32.4,E,3.5,RF,{...back,wall:undefined});for(const s of[a,a+6.45])w.beam([s,E,.32],[a+3.225,E+3.55,.32],.26,WT,.18);w.ext([[a,E],[a+6.45,E],[a+3.225,E+3.45]],-.05,.12,MR,'board');w.bx(a+2.4,a+4.05,E+.7,E+1.6,.08,.14,GL,'glass');flag(w,a+3.225,E+3.4,-.3,3);}
   w.gable(13,L-.2,-7.7,.05,E,2.9,RF,{ov:.45,end:.3,wall:MR,wm:'board',fascia:WT,rc:'#a7aba7'});
   glaze(w,.4,L-.7,3.55,4.95,.12,small?10:20,WT,0,.14);w.bx(0,L-.2,3.1,3.45,0,.25,WT).bx(0,L-.2,E-.3,E,0,.2,WT);glaze(w,.5,L-.8,.1,2.7,.02,small?8:15,'#5a2a26',0,.14);
   w.face([[0,3.2,.2],[L-.3,3.2,.2],[L-.3,2.75,1.7],[0,2.75,1.7]],'#8a3b33','board');
   // sheds behind: grey shed at the north, three navy gables to Mews Road, lower valley roofs to the south
   blk(w,-5.5,.1,0,4.6,14.5,32.5,NV,'board');rd(w,-5.5,.1,14.5,32.5,4.6,3,RF,back);blk(w,.1,13,0,E,12,32.5,NV,'board');blk(w,13,18.9,0,4.6,7.6,32.5,NV,'board');rd(w,13,18.9,16,32.5,4.6,3.1,RF,back);
   for(const a of[.1,6.55])w.ext([[a,E],[a+6.45,E],[a+3.225,E+3.45]],-32.6,.1,NV,'board');
   blk(w,18.9,28.9,0,3.9,7.6,28.6,NV,'board');for(const[d,h]of[[7.7,7],[14.8,6.8],[21.7,6.8]])w.gable(13.2+(d>15?5.8:0),28.8,-d-h,-d,3.95,1.7,d<9?'#9ea29e':'#b0aca6',{ov:.02,end:.15,wall:NV,wm:'board',rc:'#8d918d'});
   {const q=w.sub(18.9,0,-32.5,Math.PI);// Mews Road front; local x runs north from the south end
    for(let i=0;i<4;i++){const x=i===0?2.95:i===3?21.7:5.9+3.225+(i-1)*6.45,e=i===0||i===3?4.6:E,r=i===0||i===3?3:3.45,h=i===0?2.95:i===3?2.8:3.225;for(const s of[-1,1])q.beam([x+s*h,e,.25],[x,e+r+.1,.25],.28,'#9fc0ff',.12);for(let k=-2;k<=2;k++)q.bx(x+k*.95-.3,x+k*.95+.3,2.2,2.8,.02,.08,'#dfe9ee','glass');flag(q,x,e+r-.1,-.2,2.6);}
    text(q,"Cicerello's",12.35,E+1.55,.36,8.4,2,'#ff3a2c',F);for(let x=3;x<24;x+=6)light(q,x,3.4,1.2,5);}
   text(w.sub(18.95,0,-24,Math.PI/2),"Cicerello's",0,6,.2,7.4,1.6,'#ff3a2c',F);
   // corner tower with stacked neon, open grill pavilion at the south end
   {const t=w.sub(28.6,0,-26.4);t.bx(-1.9,1.9,0,5.6,-1.9,1.9,'#33283a','board').bx(-2.05,2.05,2.5,2.8,-2.05,2.05,'#c8262c').pyr(0,5.6,0,5.2,2.6,RF,'corr');flag(t,0,8.1,0,2.6);for(const r of[Math.PI/2,Math.PI]){const f=t.sub(0,0,0,r);text(f,"Cicerello's",0,4.95,1.96,3.3,.85,'#ff4030',F);text(f,"FISH 'N' CHIPS",0,3.75,1.96,3.2,.75,'#bfe0ff',LIT);f.bx(-.8,.8,.05,2.2,1.9,1.96,GL,'glass');light(f,0,3.6,2.4,6);}}
   {const x=L-.4,X1=34.3;for(const d of[10.3,17,23.6])for(const u of[x+.5,X1-.2])w.bx(u-.12,u+.12,0,3,-d-.12,-d+.12,'#5a3a2c');rd(w,x-1.6,X1,10,24,3,2.1,RF,{ov:.1,end:.3,fascia:WT});blk(w,L-1.8,L,0,2.9,10,23.8,NV,'board');w.bx(L+.2,L+.6,1.1,2.3,-20,-13,'#ffe0a0','glass');text(w.sub(L,0,-16.6,Math.PI/2),"Cicerello's Grill",0,2.65,.12,5,.55,'#ff4030',F);for(const d of[12.5,16.5,20.5])table(w,L+1.9,-d,Math.PI/2);light(w,L+1.4,2.4,-17,7);}
   for(let i=0;i<6;i++)light(w,2.5+i*5.4,2.6,1.4,7);
   put(b,"Cicerello's");}
  {const b=root(0,0),w=W(b,LAND[1],LAND[2],[-552,842]);// tables, umbrellas and people here, in front of the building and on Little Creatures' decks are in dining.js. The Landing: a floating-looking square deck of white umbrellas under its own sign
   for(const[p,q]of[[1,2],[0,1],[2,3]])rail(b,LAND[p],LAND[q],.16,'#c9b9a8',3);
   const s=w.sub(w.L/2,0,-7.3);for(const x of[-3.6,3.6])s.bx(x-.11,x+.11,.1,4.9,-.11,.11,'#3f7fae');s.bx(-4.3,4.3,3.6,4.95,-.12,.12,'#a9d3de').bx(-4.4,4.4,4.95,5.05,-.16,.16,'#2f6d9b').bx(-4.4,4.4,3.5,3.6,-.16,.16,'#2f6d9b');for(const r of[0,Math.PI]){const f=s.sub(0,0,0,r);text(f,"Cicerello's",-1.2,4.28,.15,5.6,1.15,'#d2242a',F);text(f,'LANDING',2.95,4.12,.15,2.3,.5,'#2f6d9b');}light(s,0,3.2,1,8);light(s,0,2.5,-3,7);put(b,"Cicerello's Landing");}

  /* ---------- Little Creatures, 40-42 Mews Road. Brewery halls: glazed portal frames under grey iron with rows of ridge vents, the silos, octagonal tower and black service blocks.
     New venue (opened March 2026): Cherub Hall under a hipped roof on the boardwalk, saw-tooth canopy, umbrella deck, black entry portal, and The Loft upstairs ---------- */
  const IR='#a9b1b4',IR2='#c3c9ca',ST='#6f777b',RED='#d9382c';
  {const b=root(0,0),TL='#24504f';
   const logo=(w,x,y,z,k)=>w.put(new THREE.CylinderGeometry(k,k,.08,20).rotateX(Math.PI/2).translate(x,y,z),'#efece4').put(new THREE.CylinderGeometry(k*.86,k*.86,.09,20).rotateX(Math.PI/2).translate(x,y,z+.02),'#b3352c').ball(x,y+k*.28,z+.08,k*.24,'#f1ddc2',1,8).ball(x,y-k*.18,z+.06,k*.34,'#f1ddc2',1.2,8).face([[x-k*.2,y,z+.12],[x-k*.8,y+k*.42,z+.12],[x-k*.62,y-.05*k,z+.12]],'#fff').face([[x+k*.2,y,z+.12],[x+k*.8,y+k*.42,z+.12],[x+k*.62,y-.05*k,z+.12]],'#fff');
   const hall=(p,q,D,e,r,o={})=>{const w=W(b,p,q,o.c||[-530,985]),L=w.L;blk(w,0,L,0,e,.35,D,o.w||ST,'corr');rd(w,0,L,0,D,e,r,o.rf||IR,{ov:.3,end:.8,wall:o.w||ST,wm:'corr',fascia:'#d7dbdb',rc:'#bcc3c5'});
     for(const f of[0,1]){if(f&&!o.both)continue;const v=f?w.sub(L,0,-D,Math.PI):w,zz=.33;v.bx(.25,L-.25,0,e,zz-.3,zz-.15,TL,'glass').ext([[.25,e],[L-.25,e],[L/2,e+r-.12]],zz-.3,.15,TL,'glass');const fr=(a,z,k=.24)=>v.beam([a[0],a[1],zz],[z[0],z[1],zz],k,'#c9cfd0',.24);fr([.12,0],[.12,e]);fr([L-.12,0],[L-.12,e]);fr([.12,e],[L/2,e+r]);fr([L-.12,e],[L/2,e+r]);for(let i=1;i<6;i++){const x=L*i/6;v.bx(x-.06,x+.06,0,e+r*(1-Math.abs(i/3-1))-.1,zz-.16,zz-.02,'#aab3b5');}for(let y=1.9;y<e+r-1;y+=1.9){const k=y<e?0:(y-e)/r*L/2;v.bx(k+.2,L-k-.2,y-.05,y+.05,zz-.16,zz-.02,'#aab3b5');}for(const s of[-1,1])v.beam([L/2+s*L*.46,0,zz-.05],[L/2+s*L*.17,3.7,zz-.05],.16,'#8f999c');if(o.logo)logo(v,L/2,e+r*.32,zz+.05,1.15);light(v,L/2,3.5,1.5,10);}
     if(o.vents)for(let z=5;z<D-3;z+=4.6)w.cyl(L/2,e+r-.15,-z,.42,.8,'#8f999d',.42,9).cyl(L/2,e+r+.65,-z,.7,.35,'#aab3b6',.45,9);return w;};
   hall([-501.2,978.6],[-506.9,965.6],43.5,6.4,5.4,{vents:1,both:1,logo:1});
   const B1=hall([-495.6,992],[-500.2,981.4],39.5,6.2,4.6,{c:[-520,1005],logo:1,both:1,w:'#7b6a5c'});B1.sub(0,0,0);
   hall([-488.5,1008.5],[-495.4,992.4],20,6,4.4,{c:[-515,1005],logo:1});
   // brewhouse boxes on the south side, with their balcony over the boat ramp
   b.prism([[-513.6,1003.6],[-507.6,1017],[-498,1013.4],[-494.2,1022.2],[-520.4,1033.4],[-522.7,1028.1],[-528.2,1030.4],[-535.8,1012.8],[-533.6,1012]],0,7,'#8c9498','corr').prism([[-513.6,1003.6],[-507.6,1017],[-498,1013.4],[-494.2,1022.2],[-520.4,1033.4],[-522.7,1028.1],[-528.2,1030.4],[-535.8,1012.8],[-533.6,1012]],7,7.25,'#b9c0c2','corr',.3).prism([[-528.6,1030.6],[-537.8,1034.5],[-539.2,1031.2],[-539.1,1028.7],[-532.1,1025.6]],0,4.6,'#9b9384','board');
   {const w=W(b,[-533.5,1011.9],[-528.5,1030],[-515,1015]);glaze(w,.6,w.L-.6,4,6.4,.05,9,'#d7dbdb');glaze(w,.6,w.L-.6,.2,3,.05,9,'#d7dbdb');}
   for(const[x,z]of[[-538.4,1005.3],[-536.9,1009.6],[-537.4,1014.4],[-535.6,1019.6]])if(!onWater(x,z))b.cyl(x,0,z,.07,3.1,'#cfd3d3',.05,6).pyr(x,2.5,z,4,1.1,'#efe6d2','plain');
   // black service blocks behind the halls and roof plant
   b.prism([[-535.7,966.4],[-533.6,958.6],[-527,955.8],[-520.2,958.7],[-517,966],[-511.9,964],[-508,967.6],[-546.8,984],[-550.4,979.6],[-548,960.6],[-540,958.6],[-537.7,966.2]],0,5.3,DK,'conc');for(const[x,z,s]of[[-541.5,963.5,1.5],[-543.5,969.5,1.8],[-538,974,1.4],[-533,973,1.1],[-545.5,975,1.2]])b.bx(x-s,x+s,5.3,6.9,z-s*.7,z+s*.7,pick(['#c9cfd0','#aeb6b8','#d9dcda']));
   // octagonal tower with its lantern roof
   {const t=b.sub(-528.4,0,964.6,.2);t.ngon(0,0,0,7.2,6.4,DK,7.2,8,'conc').ngon(0,6.4,0,7.5,1.5,IR2,4.2,8,'corr').ngon(0,7.8,0,3.7,1.3,'#dfe2e1',3.7,8).ngon(0,9,0,4.5,3.4,IR2,.1,8,'corr');}
   // grain and beer silos: two rows on a steel frame with a gantry along the top
   {const p=[-515,950.6],q=[-510.6,960.8];for(let r=0;r<2;r++)for(let i=0;i<4;i++){const t=i/3,x=p[0]+(q[0]-p[0])*t-r*2.95,z=p[1]+(q[1]-p[1])*t+r*1.27;if(r&&i>2)continue;b.cyl(x,2,z,1.42,8.8,'#b9c2c5',1.42,small?12:20,'metal').cyl(x,.8,z,.4,1.2,'#9ea7ab',1.4,14,'metal').cyl(x,10.8,z,1.42,.8,'#cbd1d3',.3,small?12:20,'metal');for(const[s,u]of[[-1,-1],[-1,1],[1,-1],[1,1]])b.bx(x+s*.95-.07,x+s*.95+.07,0,2.2,z+u*.95-.07,z+u*.95+.07,'#858f93');for(const h of[3.6,5.8,8])b.cyl(x,h,z,1.45,.07,'#98a2a6',1.45,small?12:20);}
    const g=[p[0]-1.4,p[1]+.6],k=[q[0]-1.4,q[1]+.6];b.beam([g[0],12,g[1]-1],[k[0],12,k[1]+1],1.3,'#7d878b',.12);for(const o of[-.6,.6])for(const h of[12.6,13.1])b.beam([g[0]+o,h,g[1]-1],[k[0]+o,h,k[1]+1],.06,'#aab3b6');}
   put(b,'Little Creatures Brewhouse');}
  {const b=root(0,0),TW='#3f3a38';
   // hipped pavilion on the boardwalk: wide iron roof on timber posts, green-tinted glass, skirt of boards
   const pav=(p,q,D,c,ez)=>{const w=W(b,p,q,c),L=w.L;w.bx(.8,L-.8,0,.95,-D+.8,-.8,'#3e7d85','board').bx(.9,L-.9,.95,3.1,-D+.9,-.9,'#2f5a5c','glass').hip(0,L,-D,0,3.3,5.1,IR,{ov:1,fascia:'#d3d8d8',rc:'#bcc3c5',k:.98});w.cyl(L/2,8.2,-D/2,.3,.6,'#d3d8d8',.25,8);
     for(let i=0;i<=4;i++)for(const z of[-.8,-D+.8])w.bx(.8+(L-1.6)*i/4-.1,.8+(L-1.6)*i/4+.1,0,3.3,z-.1,z+.1,TW);for(let i=1;i<4;i++)for(const x of[.8,L-.8])w.bx(x-.1,x+.1,0,3.3,-.8-(D-1.6)*i/4-.1,-.8-(D-1.6)*i/4+.1,TW);for(const x of[3,L-3])light(w,x,2.6,-3,8);light(w,L/2,2.6,.6,7);return w;};
   pav([-561.7,928.3],[-565.1,943.2],15,[-553,938]);pav([-572.7,980.2],[-576,994.8],15,[-562,990]);
   // link roof between Cherub Hall and The Loft
   {const w=W(b,[-563.3,943.8],[-565.1,952.4],[-555,948]);w.bx(.2,w.L,0,3.1,-9.5,-.3,'#2f5a5c','glass').gable(0,w.L-.1,-9.6,0,3.2,2.6,IR,{ov:.4,end:.1,wall:TW,rc:'#bcc3c5'});}
   // saw-tooth canopy with a red cherub on every tooth
   {const w=W(b,[-550.2,945.4],[-537.8,948.3],[-545,955]),L=w.L,n=7,g=L/n;w.bx(0,L,0,3.1,-9.3,-9,TW,'board').bx(0,.25,0,3.1,-9.2,0,TW,'board').bx(L-.25,L,0,3.1,-9.2,0,TW,'board').bx(0,L,2.8,3.4,-.2,.05,DK);glaze(w,.4,L-.4,.1,2.8,-1.2,7,'#8f999c');for(let i=0;i<n;i++){rd(w,i*g,i*g+g,0,9.2,3.4,1.15,'#e9edec',{ov:.01,end:.2,wall:DK,fascia:'#f2f4f3',t:.08});w.ball(i*g+g/2,3.85,.12,.2,RED,1.4,6);}for(let i=0;i<3;i++)light(w,2+i*4.4,2.5,.6,7);}
   // deck, umbrellas, planters and the entry portal
   {const P=[[-546.6,932.4],[-536.4,934.7],[-539,946.6],[-549.4,944.2]];b.prism(P,0,.16,'#6e3f2f','board');const w=W(b,P[0],P[1],[-543,940]),e=W(b,P[1],P[2],[-543,940]);
    
    for(const[q,k]of[[w,[0,1,3]],[e,[0,2,3]]])for(const i of k){const x=(i+.5)*q.L/4;q.bx(x-1.1,x+1.1,.16,.62,-.55,-.1,'#25282b');for(let j=-2;j<=2;j++)q.ball(x+j*.45,.72,-.33,.24,pick(['#5f8a45','#4f7a3c','#6f964f']),1.1,6);}
    const t=e.sub(e.L-.4,0,1.2);t.bx(-2.6,-1.6,0,3.3,-.6,.6,DK,'conc').bx(1,2,0,3.3,-.6,.6,DK,'conc').bx(-2.6,2,3.1,4.6,-.6,.6,DK,'conc');text(t,'LITTLE   CREATURES',-.3,3.85,.7,4.5,.95,'#ff4634',LIT);t.ball(-.3,4.5,.7,.22,'#f3dfc6',1.1,8).ball(-.3,4.05,.7,.27,'#f3dfc6',1.2,8);light(t,-.3,2.8,1.4,7);}
   // second deck, south pavilion
   {const P=[[-557,983.4],[-549.6,983.4],[-553,999.6],[-560.4,997.9]];b.prism(P,0,.16,'#7a4a38','board');rail(b,P[2],P[3],.16,'#b9c1c3');}
   // The Loft: boarded two-storey block, balcony round the water side, raking glass and a broad low gable
   {const w=W(b,[-570.2,952.4],[-574.2,969.4],[-555,962]),L=w.L,D=26;blk(w,.8,L-.6,0,3.3,1.8,D,TW,'board');glaze(w,1,L-.8,.6,3,-1.75,9,'#8f999c');blk(w,0,L,3.3,3.6,0,D,'#5a5552');blk(w,.1,L-.1,3.6,4.7,.1,D,TW,'board');blk(w,.35,L-.35,4.7,6.6,.35,D-.2,'#33555a','glass');
    for(let i=0;i<=9;i++)w.beam([.2+(L-.4)*i/9,4.7,-.05],[.2+(L-.4)*i/9,6.65,.35],.16,'#e6e9e8');for(let i=0;i<=8;i++)for(const x of[.12,L-.12])w.bx(x-.06,x+.06,4.7,6.6,-.3-(D-.6)*i/8-.05,-.3-(D-.6)*i/8+.05,'#e6e9e8');
    rd(w,0,L,.2,D,6.65,3.5,IR,{ov:1.1,end:1.4,wall:'#33555a',wm:'glass',fascia:'#e9ecec',rc:'#bcc3c5',t:.22});for(let i=1;i<6;i++){const x=L*i/6;w.bx(x-.06,x+.06,6.65,6.65+3.5*(1-Math.abs(i/3-1)),-.2,-.05,'#e6e9e8');}
    for(let i=0;i<=6;i++)w.bx(.3+(L-.6)*i/6-.07,.3+(L-.6)*i/6+.07,0,3.3,-.25,-.11,'#cfd4d4');rail(w,[.3,-.15],[L-.3,-.15],0,'#b9c1c3',3);for(let i=0;i<4;i++)light(w,2.5+i*4.2,5.6,1,8);
    // outside stair and its sign, on the Cherub Hall side
    const s=w.sub(0,0,0,-Math.PI/2);text(s,'THE LOFT',3.4,5.35,.35,3.4,.8,'#c9a45c',{bg:'#f0eee6'});text(w,'THE LOFT',3.2,4.15,.12,3,.62,'#c9a45c',{bg:'#f0eee6'});}
   // lower south wing with its own balcony, and the little steeple between the roofs
   b.prism([[-569,971.2],[-570,975.1],[-551,979.5],[-549.8,972]],0,3.5,TW,'board').prism([[-569,971.2],[-570,975.1],[-551,979.5],[-549.8,972]],3.5,3.75,'#e6e9e8','plain',.4);{const w=W(b,[-563,976.6],[-551,979.4],[-556,972]);w.bx(0,w.L,3.75,6.2,-5.5,-3,'#33555a','glass').face([[0,6.9,-6],[w.L,6.9,-6],[w.L,6.3,.3],[0,6.3,.3]],'#eef0ef','corr');rail(w,[0,-.2],[w.L,-.2],3.75,'#4a4f52',3);for(let i=0;i<4;i++)w.bx(i*(w.L-.2)/3,i*(w.L-.2)/3+.12,3.75,6.4,-.25,-.13,'#cfd4d4');light(w,w.L/2,5.4,0,7);}
   b.sub(-548.6,0,982,.42).bx(-1.6,1.6,0,8.4,-1.6,1.6,DK,'board').pyr(0,8.4,0,3.4,3.1,IR2,'corr');
   put(b,'Little Creatures, Cherub Hall and The Loft');}

  /* ---------- the former Joe's Fish Shack: cream weatherboards, long low roofs, shingled porch, black hoarding. Closed since 2022 ---------- */
  {const b=root(0,0),CR='#e3dbc4',P=[[-535.9,931.2],[-522.3,934.3],[-520.2,925.3],[-514.5,926.7],[-512.3,917.6],[-510.7,917.9],[-509.6,912.9],[-511.2,912.7],[-509.1,904],[-510.3,903.8],[-509.8,901.2],[-515.8,887.4],[-518.4,885.2],[-523,887.3],[-525.8,880.8],[-531.4,883.2],[-533,889.2],[-532.8,893.4],[-539.5,921],[-533.6,922.3]];
   b.prism(P,0,3.3,CR,'board').prism(P,0,.5,'#8b7a62','plain',.04).prism(P,3.2,3.4,'#cfc6ae','corr',.25);const w=W(b,[-532.8,893.4],[-539.5,921],[-522,908]),L=w.L;
   w.gable(.3,L-.2,-6.4,-.1,3.4,1.9,'#aeb4b4',{ov:.3,end:.2,wall:CR,wm:'board'});w.gable(-4.5,L+7.6,-19,-6.5,3.4,2.7,'#c4b9a2',{ov:.1,end:.2,wall:CR,wm:'board',rc:'#d6cdb8'});w.face([[2.8,3.5,-24],[18.4,3.5,-24.8],[18.4,4.4,-19],[2.8,4.4,-19]],'#b9bfbf','corr');
   glaze(w,1,L-1,1,2.6,.03,12,WH);for(const x of[4,9,14,20])w.bx(x-.7,x+.7,5,6,-13.4,-12.2,'#b3babb');
   // porch gable of split shingles on the road side, painted signs
   {const e=W(b,[-509.8,901.2],[-515.8,887.4],[-524,905]),x=e.L*.62;e.bx(x-2.5,x+2.5,0,3.3,-1,.3,'#b9a88a','board');e.sub(x,0,-1.7,Math.PI/2).gable(-2,2,-2.9,2.9,3.3,2,'#8f7f66',{ov:.2,end:.3,wall:'#b9a88a',wm:'tile',mat:'tile'});text(e,"JOE'S",x,4.1,.62,2.6,.85,'#4a4034');e.bx(x-.95,x+.95,.05,2.3,.3,.38,'#9a4f28').bx(x-.7,x-.12,.9,2,.36,.42,GL,'glass').bx(x+.12,x+.7,.9,2,.36,.42,GL,'glass');}
   {const e=W(b,[-509.1,904],[-512.3,917.6],[-524,905]);e.bx(2,e.L-1,3.3,4.7,1.62,1.72,CR,'board');text(e,'FISH SHACK',e.L*.52,4,1.78,8,1.05,'#8f8064');}
   {const e=W(b,[-535.9,931.2],[-522.3,934.3],[-524,905]);text(e,"EAT AT JOE'S",e.L*.6,2.3,.12,6.4,1.1,'#c0392b',{bg:'#f1ead8'});}
   // black hoarding round the road side
   {const Q=[[-519.5,937.2],[-512.4,934.6],[-506.8,921],[-505.6,902],[-512.4,883.8],[-523.5,878.4]];for(let i=0;i<Q.length-1;i++){const n=Math.ceil(Math.hypot(Q[i+1][0]-Q[i][0],Q[i+1][1]-Q[i][1])/2.4);for(let k=0;k<n;k++){const f=u=>[Q[i][0]+(Q[i+1][0]-Q[i][0])*u/n,Q[i][1]+(Q[i+1][1]-Q[i][1])*u/n],p=f(k),q=f(k+1);if(nearRoad(p[0],p[1],.5)||nearRoad(q[0],q[1],.5))continue;const h=b.wall(p,q);h.bx(0,h.L,0,2.1,-.04,.04,'#1f2224');}}}
   put(b,"Former Joe's Fish Shack");}

  /* ---------- Bathers Beach House, Ostro and Twin Fin, 47 Mews Road: white streamlined two-storey front on the beach, sweeping balcony, wide thin eaves and an oval canopy ---------- */
  {const b=root(0,0),P=[[-578.6,745.3],[-581.2,737.5],[-568,714.3],[-562.5,717.2],[-561.5,715.5],[-518.5,739.3],[-517.7,741.2],[-531.2,767.2],[-560.9,750.6],[-565.1,747.2]],c=[-548,741],H=3.7;
   b.prism(offset(P,-.5),0,H,'#e9e7e0').prism(P,0,.7,'#dcd8cc').prism(P,H-.45,H+.75,WH,'plain',0);
   // upper floor over the beach end
   const U=[[-576.6,742.4],[-578.8,736.8],[-567,716.4],[-551.5,725.2],[-561.6,744.6],[-565.5,744.6]];b.prism(offset(U,-.6),H,7.1,'#efede6').prism(offset(U,-.55),4.75,6.6,GL,'glass').prism(U,7.1,7.3,WH,'plain',1.5).prism(U,7.3,7.5,'#b9bfc1','corr',.7);
   b.prism([[-566,727],[-562.5,721.4],[-553.6,726.4],[-557,732]],7.4,8.8,WH);
   {const s=new THREE.Shape();s.absellipse(0,0,5.4,3.6,0,Math.PI*2);const o=b.sub(-566.4,7.32,717.6,.5);o.put(new THREE.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false,curveSegments:14}).rotateX(-Math.PI/2),WH);for(let i=-3;i<=3;i++)o.bx(i*1.35-.08,i*1.35+.08,.16,.3,-3*Math.sqrt(1-(i/4.2)**2),3*Math.sqrt(1-(i/4.2)**2),'#dfe2e0');b.cyl(-567.9,3.7,717.2,.14,3.6,WH,.14,8);}
   const col=(w,n,z=-.25)=>{for(let i=0;i<=n;i++)w.cyl(.3+(w.L-.6)*i/n,0,z,.24,H-.4,WH,.24,10);};
   // window mullions upstairs and glazed shopfronts below
   for(const[p,q]of[[U[1],U[2]],[U[2],U[3]],[U[0],U[1]]]){const w=W(b,p,q,[-566,732]),n=Math.round(w.L/1.5);for(let i=0;i<=n;i++)w.bx(w.L*i/n-.06,w.L*i/n+.06,4.7,6.65,-.62,-.46,WH);rail(w,[.2,.35],[w.L-.2,.35],H+.75-.55,'#e9ecec',3);}
   {const w=W(b,P[1],P[2],c);glaze(w,1,w.L-1,.35,3,-.45,14,WH);col(w,6);for(let i=0;i<4;i++)light(w,3+i*6.5,2.6,.8,8);w.bx(0,w.L,H-.55,H-.4,0,1.5,'#dfe2e0');}
   {const w=W(b,P[4],P[5],c),L=w.L;glaze(w,1,L-1,.5,2.95,-.45,24,WH);col(w,11);for(let i=0;i<8;i++)light(w,3+i*6,2.6,.8,7);text(w,'BATHERS BEACH HOUSE',L-9,3.85,.08,9,.72,'#2d6f86');text(w,'OSTRO',L*.42,3.85,.08,3.4,.72,'#2f3b40');
    for(let i=0;i<13;i++){const x=2.5+i*3.55,yel=i>6,p=at(w,x,0,3);if(nearRoad(p.x,p.z,2))continue;table(w,x,2.7,0,'#cdbf9d');brolly(w,x,2.7,yel?(i%2?'#f0d774':'#f6f3e6'):i%3?'#e9e6dc':'#d9574a',1.55);}}
   // main roof: big white box with parapet, plant and skylights
   b.prism([[-557.4,729.6],[-546.4,728.7],[-521.8,742.3],[-533.6,763.6],[-560,749]],H,5.9,WH).prism(offset([[-557.4,729.6],[-546.4,728.7],[-521.8,742.3],[-533.6,763.6],[-560,749]],-.4),5.9,5.95,'#f8f8f5');{const f=[[-557.4,729.6],[-546.4,728.7],[-521.8,742.3],[-533.6,763.6],[-560,749]];f.forEach((p,i)=>{const q=f[(i+1)%5];b.beam([p[0],6.05,p[1]],[q[0],6.05,q[1]],.3,WH,.4);});}
   for(const[x,z]of[[-548,745],[-545.5,746.4],[-543,747.8],[-537,742],[-534.6,743.4],[-539,751],[-552,738]])b.bx(x-.8,x+.8,5.9,6.8,z-.6,z+.6,'#c9cfd0');
   // Twin Fin at the railway end: blue sign tower, blue fascia, open servery, picnic tables
   {const w=W(b,[-517.7,741.2],[-531.2,767.2],c),L=w.L;w.bx(1,8,H,7.6,-1.6,-.6,WH).bx(1.4,7.2,H+.9,7.5,-.62,-.5,'#1f2f8f');text(w,'TWIN',4.3,6.55,-.44,4.4,1.35,'#f3f3f0');text(w,'FIN',4,5.25,-.44,3.2,1.3,'#f3f3f0');w.ball(6.2,5.3,-.44,.5,'#e8707a',.8,8);w.bx(1,8.6,2.5,3.3,.02,.1,'#1f86cf');text(w,'FISH · CHIPS',4.8,2.9,.13,6.4,.6,'#f6f6f2');w.bx(3.2,5.4,.05,2.4,-.5,-.4,'#4a2f28');glaze(w,9.5,14.5,.9,2.7,-.42,3,'#8f9fa8');glaze(w,16,L-2,.9,2.7,-.42,5,'#8f9fa8');col(w,5);
    for(let i=0;i<5;i++){const x=9.5+i*4,p=at(w,x,0,3);if(nearRoad(p.x,p.z,2.2)||p.x>-512)continue;table(w,x,2.6,Math.PI/2,'#6b747a');brolly(w,x,2.6,['#2f9bd8','#f3f1ea','#2f9bd8','#d9574a','#f3f1ea'][i],1.4);}for(const x of[4.5,12,20])light(w,x,2.6,1,7);}
   {const w=W(b,P[7],P[8],c);for(let x=3;x<w.L-2;x+=6)w.open(x,1.3,2.4,1.2,'rect',{s:WH,bars:[2,0]});w.bx(0,w.L,H-.45,H+.75,-.02,.05,WH);}
   // cream planting beds against the dunes, the red harbour light on its old jetty pile
   b.cyl(-571.8,0,708.6,.5,4,'#4a3b30',.42,8).cyl(-571.8,4,708.6,.09,1.3,'#d9dcdc',.09,6).cyl(-571.8,5.1,708.6,.5,.95,'#d8302a',.5,12).cyl(-571.8,6.05,708.6,.06,.5,'#444',.06,5);light(b,-571.8,5.6,708.6,5);
   // sun lounges and umbrellas roped off on the sand
   for(let r=0;r<3;r++)for(let i=0;i<4;i++)for(const s of[-.55,.55]){const a=1.05,g=b.sub(-587.6+r*3.6+i*1.75,.1,711-i*3.05+r*1.9,a),l=g.sub(s,0,0);l.box(0,.28,.3,.62,.06,1.35,'#d8d2c2').beam([0,.3,-.35],[0,.85,-.95],.62,'#d8d2c2',.06).box(0,0,.3,.5,.28,.08,'#b9b19e');if(s<0)brolly(g,.55,-.5,(r+i)%2?'#f2d25c':'#f7f5ec',1.35,0,2);}
   put(b,'Bathers Beach House');}

  /* ---------- Kidogo Arthouse, the Kerosene Store of 1884: limestone with brick quoins under a steep hipped iron roof, and the park shelter beside it ---------- */
  {const b=root(0,0),K=[[-531.3,660.6],[-543.4,653.3],[-553.6,670.3],[-541.5,677.6]],c=[-542.4,665.5],S='#cdbb92',BR='#a4694c',w=W(b,K[1],K[2],c),L=w.L,D=14.1;blk(w,0,L,0,3.9,0,D,S,'lime');w.hip(0,L,-D,0,3.9,4.3,'#a3a8a4',{ov:.45,fascia:'#ded6c0',rc:'#c3c7c3'});
   for(let i=0;i<4;i++){const[p,q]=[K[i],K[(i+1)%4]],e=W(b,p,q,c),l=e.L,n=l>16?5:3;for(const x of[0,l])for(let y=0;y<3.8;y+=.62)e.bx(x?l-.55-((y/.62|0)%2)*.25:0,x?l+.03:.55+((y/.62|0)%2)*.25,y,y+.3,-.02,.05,BR);for(let k=0;k<n;k++){const x=l*(k+.5)/n,door=k===(n-1)/2;e.open(x,door?.05:1.1,door?1.9:1.05,door?2.1:1.45,'seg',{s:BR,sw:.24,g:door?'#4c5e50':undefined,bars:door?[1,0]:[1,2],f:door?'#3a4a3f':'#efe9d8',sill:door?0:undefined});}light(e,l/2,2.8,.8,6);}
   text(w,'KIDOGO ARTHOUSE',L/2,3.42,.09,6,.55,'#3c3428',{bg:'#e6dcc0'});
   {const s=W(b,[-548.8,652.8],[-551.2,656.7],[-552.8,653]),l=s.L;for(const x of[.2,l-.2])for(const z of[-.2,-3.2,-6.3])s.cyl(x,0,z,.11,2.7,'#7c6a55',.11,7);s.hip(0,l,-6.5,0,2.7,1.5,'#9aa39f',{ov:.4});table(s,l/2,-2,0,'#9a7850');table(s,l/2,-4.6,0,'#9a7850');}
   put(b,'Kidogo Arthouse');}

  /* ---------- Mews Park: round timber stage, bronze Bon Scott on his amplifier, and the fishermen on The Jetty ---------- */
  {const b=root(0,0),BZ='#6a5136';b.cyl(-525.3,0,850.8,7,.42,'#c29a62',7,32,'board').cyl(-525.3,.42,850.8,7.05,.05,'#a87c4a',7.05,32);
   const man=(x,y,z,a,o={})=>{const m=b.sub(x,y,z,a);for(const s of[-1,1])m.beam([s*.17,0,s*.08],[s*.1,.88,0],.17,BZ);m.beam([0,.85,0],[0,1.45,0],.36,BZ,.22).ball(0,1.68,0,.15,BZ,1.15,8);if(o.mic)m.beam([.17,1.4,0],[.42,1.2,.2],.1,BZ).beam([.42,1.2,.2],[.12,1.5,.24],.1,BZ).beam([-.17,1.4,0],[-.45,1.05,.05],.1,BZ);else m.beam([.17,1.4,0],[.36,1.05,.38],.1,BZ).beam([-.17,1.4,0],[-.36,1.05,.38],.1,BZ);return m;};
   b.sub(-520.4,0,863.5,.6).bx(-.6,.6,0,.55,-.4,.4,'#2a2b2d').bx(-.54,.54,.06,.5,.4,.43,'#6a6d70');man(-520.4,.55,863.5,.6,{mic:1});
   for(const[x,z,a]of[[-550.2,878,-1.4],[-551.2,879.7,-1.9]]){const m=man(x,.2,z,a);m.box(0,.95,.45,.6,.35,.4,'#7d6243');}
   put(b,'Mews Park and its bronzes');}

  /* ---------- blue steel trawlers rafted at the wharf, rocking gently ---------- */
  {const boat=(x,z,a,L,c,k)=>{const h=[[.5,0],[.38,.36],[.1,.5],[-.5,.44],[-.5,-.44],[.1,-.5],[.38,-.36]],bm=L*.3,cs=Math.cos(a),sn=Math.sin(a);if(!h.every(q=>onWater(x+q[0]*L*cs-q[1]*bm*sn,z+q[0]*L*sn+q[1]*bm*cs)))return;
     const b=root(0,0,0,0),n=9,sec=u=>{const s=Math.max(0,(u-.55)/.45),y1=2+1.7*Math.pow(Math.max(0,u-.3)/.7,1.7);return{x:(u-.5)*L,y1,w1:bm/2*(1-Math.pow(s,2.2)*.96)*(u<.1?.93:1),w0:bm/2*.78*(1-Math.pow(s,1.3))};};
     for(const s of[-1,1]){const A=[],B=[],C=[],D=[];for(let i=0;i<=n;i++){const q=sec(i/n),rk=i===n?.5:0;A.push([q.x-.9*(i/n)**6,-.7,s*q.w0]);B.push([q.x+rk,q.y1*.92,s*q.w1]);C.push([q.x+rk,q.y1,s*(q.w1+.04)]);D.push([q.x-.45*(i/n)**6,.12,s*(q.w0+(q.w1-q.w0)*.35)]);}b.skin(A,D,'#8c3a2e').skin(D,B,c).skin(B,C,'#f2f3f1');}
     {const q=sec(0);b.face([[q.x,-.7,-q.w0],[q.x,-.7,q.w0],[q.x,q.y1,q.w1],[q.x,q.y1,-q.w1]],c);const p=[],r=[];for(let i=0;i<=n;i++){const e=sec(i/n);p.push([e.x,e.y1-.55,-e.w1]);r.push([e.x,e.y1-.55,e.w1]);}b.skin(p,r,'#9b8f7c');}
     // wheelhouse well forward, mast, trawl booms, winch and gantry aft
     const f=L*.12,y=sec(.62).y1-.55;b.bx(f-L*.13,f+L*.1,y,y+2.3,-bm*.33,bm*.33,'#f4f5f3').bx(f-L*.03,f+L*.105,y+2.3,y+4.1,-bm*.27,bm*.27,'#f4f5f3').bx(f+L*.03,f+L*.112,y+2.9,y+3.7,-bm*.28,bm*.28,'#26333c').bx(f-L*.05,f+L*.13,y+4.1,y+4.25,-bm*.31,bm*.31,'#e2e6e5').bx(f-L*.1,f+L*.06,y+.9,y+1.6,-bm*.335,bm*.335,'#26333c');
     const m=f-L*.1;b.cyl(m,1.4,0,.13,9.4,'#e8e4d6',.07,7).beam([m-1.1,8.4,0],[m+1.1,8.4,0],.08,'#d8d5c8').ball(m,10.9,0,.14,'#d8302a',1,6);for(const s of[-1,1]){const e=[m-L*.05,9.6+k,s*(bm*.55)];b.rod([m-.2,2,s*bm*.38],e,.09,'#d9b23a',6).rod(e,[m,10.4,0],.025,'#8f979a',4).rod(e,[-L*.47,2.4,s*bm*.38],.025,'#8f979a',4);}
     b.bx(-L*.485,-L*.47,1.6,5.2,-bm*.36,-bm*.36+.18,'#e8e4d6').bx(-L*.485,-L*.47,1.6,5.2,bm*.36-.18,bm*.36,'#e8e4d6').bx(-L*.49,-L*.465,5.1,5.35,-bm*.38,bm*.38,'#e8e4d6').rod([m,10.2,0],[-L*.48,5.3,0],.025,'#8f979a',4);b.cyl(-L*.17,1.5,0,.5,1.1,'#5b6468',.5,9);
     for(let i=0;i<4;i++)b.bx(-L*.42+i*1.1,-L*.42+i*1.1+.9,1.45,2,-bm*.25,bm*.1,pick(['#d9772e','#4d7fa8','#c9c4b4']));for(const s of[-1,1])for(let i=0;i<4;i++)b.put(new THREE.TorusGeometry(.34,.13,6,10).translate(-L*.32+i*L*.17,1.2,s*(bm/2+.02)),'#222629');
     for(const s of[-1,1]){let p=null;for(let i=5;i<=n;i++){const e=sec(i/n),q=[e.x,e.y1+.85,s*e.w1*.97];b.beam([q[0],e.y1,q[2]],q,.05,'#eef0ee');if(p)b.beam(p,q,.05,'#eef0ee');p=q;}}
     const o=b.build();o.name='Trawler';o.position.set(x,.1,z);o.rotation.y=-a;const ph=R()*6;anim.push(t=>{o.rotation.z=Math.sin(t*.7+ph)*.008;o.rotation.x=Math.sin(t*.55+ph*2)*.014;o.position.y=.1+Math.sin(t*.6+ph)*.05;});return o;};
   const out=[[-631,834.6,-.86,19,'#2b8ba6',0],[-623.8,840.4,-.86,21.5,'#2787a8',.4],[-616.6,846.2,-.86,20.5,'#2f93b4',.1],[-609.6,852.2,-.86,20,'#1f7fa6',.6],[-602.4,872.6,.71,20,'#e9ecea',.2],[-626.8,884.4,.71,19,'#2a4f9a',.3]].map(q=>boat(...q)).filter(Boolean);
   const s=put(root(0,0),'Trawlers');out.forEach(o=>s.add(o));}
}
