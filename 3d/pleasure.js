/* Bodies for the private boats passing through the harbour; pleasure.js moves them. Bow along +x, starboard +z, water at y=0, drawn at true size.
   Shaped by eye from photographs taken at Fremantle and Perth (tools/refs/SOURCES.md): the flybridge cruiser from the one beside the container ship Phoebe, the motor yacht from Beluga. The sports cruiser, trailer boats and yachts are typical of their kind, not particular boats.
   No names, club marks or makers' badges. */
export function makePleasure({THREE,K,scene}){
  const {Kit,glass}=K,V3=THREE.Vector3,root=new THREE.Group();scene.add(root);
  const DK='#1c2329',SS='#cfd6d8',WH='#f5f7f7',TEAK='#b48a58',up=new V3(0,1,0);
  const rod=(k,a,b,r,c,n=6)=>{const A=new V3(...a),B=new V3(...b),d=B.clone().sub(A),g=new THREE.CylinderGeometry(r,r,d.length(),n);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,d.normalize()));A.add(B).multiplyScalar(.5);k.add(g.translate(A.x,A.y,A.z),c);};
  const limb=(k,a,b,r,c)=>{const A=new V3(...a),B=new V3(...b),d=B.clone().sub(A),g=new THREE.CapsuleGeometry(r,d.length(),3,7);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up,d.normalize()));A.add(B).multiplyScalar(.5);k.add(g.translate(A.x,A.y,A.z),c);};
  /* planing or displacement hull. o: L, W, h0 freeboard aft, h1 at the bow, rake of the stem, aft width at the transom, mid where the beam starts to narrow, col, boot, stripe, deck */
  function hull(k,o){const N=18,R=[],{L,W}=o;for(let i=0;i<=N;i++){const t=1-Math.pow(1-i/N,1.25),f=t<o.mid?o.aft+(1-o.aft)*Math.sin(t/o.mid*Math.PI/2):Math.pow(Math.max(0,1-Math.pow((t-o.mid)/(1-o.mid),o.full||2.1)),.8),g=W/2*Math.max(f,.012),y=o.h0+(o.h1-o.h0)*Math.pow(t,1.9),q=Math.pow(t,3.2),x=-L/2+t*L,back=u=>x-(o.rake||.8)*q*u,cy=.1+.5*o.h1*Math.pow(t,3.5),c=g*(o.round?.78:.9)*(1-.35*q);
      R.push({t,x,y,g,p:[[back(1),-.5+(cy+.32)*q,0],[back(.72),cy-.06,c],[back(.62),cy,c*1.015],[back(.3),(cy+y)/2,(c*.42+g*.62)*(1-.06*q)],[back(.1),y-.16,g*.995],[x,y,g]]});}
    const cols=[o.boot,o.boot,o.col,o.col,o.stripe||o.col];for(let i=0;i<cols.length;i++)for(const e of[-1,1])k.skin(R.map(r=>[r.p[i][0],r.p[i][1],e*r.p[i][2]]),R.map(r=>[r.p[i+1][0],r.p[i+1][1],e*r.p[i+1][2]]),cols[i]);
    const T=R[0].p;k.face([...T.map(q=>[q[0],q[1],q[2]]),...T.slice(1).reverse().map(q=>[q[0],q[1],-q[2]])],o.col);
    k.skin(R.map(r=>[r.x,r.y-.03,r.g]),R.map(r=>[r.x,r.y-.03,-r.g]),o.deck||'#e6e9e8');
    for(const e of[-1,1])for(let i=0;i<N;i++)k.beam([R[i].x,R[i].y,e*R[i].g],[R[i+1].x,R[i+1].y,e*R[i+1].g],.07,o.rub||SS);
    const at=x=>{const u=Math.max(0,Math.min(1,(x+L/2)/L));let i=0;while(i<N-1&&R[i+1].t<u)i++;const a=R[i],b=R[i+1],s=(u-a.t)/(b.t-a.t);return{y:a.y+(b.y-a.y)*s,g:a.g+(b.g-a.g)*s};};return at;}
  // a cabin: side outline [[x, y], ...] going round, with half width w(x, y). Glass panels use the same widths, a touch further out
  // both are cut into upright strips, so glass and cabin side follow the same curve
  const strips=(P,w,d,e)=>{const x0=Math.min(...P.map(p=>p[0])),x1=Math.max(...P.map(p=>p[0])),X=[...new Set([...P.map(p=>p[0]),...Array.from({length:9},(_,i)=>x0+(x1-x0)*i/8)])].sort((p,q)=>p-q),lo=[],hi=[];
    for(const x of X){const Y=[];P.forEach(([ax,ay],i)=>{const[bx,by]=P[(i+1)%P.length];if(ax===bx){if(Math.abs(ax-x)<1e-6)Y.push(ay,by);}else if(x>=Math.min(ax,bx)-1e-6&&x<=Math.max(ax,bx)+1e-6)Y.push(ay+(by-ay)*(x-ax)/(bx-ax));});const a=Math.min(...Y),b=Math.max(...Y);lo.push([x,a,e*(w(x,a)+d)]);hi.push([x,b,e*(w(x,b)+d)]);}return[lo,hi];};
  function cab(k,P,w,col,top=col){const a=strips(P,w,0,-1),b=strips(P,w,0,1);k.skin(...a,col).skin(...b,col).skin(a[1],b[1],top);const n=a[0].length-1;for(const i of[0,n])if(a[1][i][1]-a[0][i][1]>.02)k.face([a[0][i],a[1][i],b[1][i],b[0][i]],col);}
  const pane=(k,P,w,d=.025)=>{for(const e of[-1,1])k.skin(...strips(P,w,d,e),'#ffffff');};
  const front=(k,a,b,w,d=.03)=>k.face([[a[0]+d,a[1]+d*.4,-w(...a)*.93],[a[0]+d,a[1]+d*.4,w(...a)*.93],[b[0]+d,b[1]+d*.4,w(...b)*.93],[b[0]+d,b[1]+d*.4,-w(...b)*.93]],'#ffffff');
  const bowRail=(k,at,x0,x1,h,n=6)=>{for(const e of[-1,1]){let p=null;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,q=at(x),r=[x,q.y+h*(.75+.25*i/n),e*Math.max(.05,q.g-.12)];rod(k,[x,q.y,r[2]],r,.018,SS,5);if(p)rod(k,p,r,.022,SS,5);p=r;}}};
  const SKIN=['#e0ac86','#c98f68','#8d5a3b','#f0c6a4'];
  // somebody aboard: hips at (x, y, z), facing a (0 = forward), sitting or standing
  function man(k,x,y,z,shirt,i=0,sit=true,a=0,hat){const c=Math.cos(a),s=Math.sin(a),at=(u,h,v)=>[x+u*c-v*s,y+h,z+u*s+v*c],sk=SKIN[i%4];limb(k,at(0,.1,0),at(.04,.46,0),.155,shirt);const h=at(.05,.8,0);k.ball(...h,.115,sk,1.15,9);k.ball(h[0]-.02*c,h[1]+.05,h[2]-.02*s,.122,hat||['#33251b','#6b4a2a','#1d1712','#b98f55'][i%4],.8,9);
    for(const e of[-1,1]){limb(k,at(.02,.5,e*.2),at(.12,.26,e*.27),.05,shirt);limb(k,at(.12,.26,e*.27),at(.38,.3,e*.18),.042,sk);if(sit){limb(k,at(0,.03,e*.1),at(.4,.02,e*.13),.075,'#34424d');limb(k,at(.4,.02,e*.13),at(.42,-.36,e*.13),.055,sk);}else limb(k,at(0,.02,e*.1),at(0,-.78,e*.11),.075,'#34424d');}}
  const outboard=(k,x,y,z,s=1)=>{k.box(x,y+.28*s,z,.5*s,.52*s,.38*s,'#23292d').box(x,y+.8*s,z,.44*s,.07*s,.33*s,'#dfe3e4').box(x+.03,y-.75*s,z,.2*s,1.05*s,.13*s,'#2f373b').box(x+.28*s,y+.02,z,.2*s,.36*s,.3*s,'#59636a');};

  /* flybridge cruiser, 12.6 m */
  function fly(v){const k=new Kit(),g=new Kit(),L=12.6,W=4.4,at=hull(k,{L,W,h0:1.0,h1:1.95,rake:1.7,aft:.9,mid:.42,col:WH,boot:['#20456b','#1c2226','#7a2a24'][v],stripe:['#24507c',WH,WH][v]});
    const w=(x,y)=>1.62*(x>1.2?1-.5*((x-1.2)/3.4)**1.5:1)*(1-.075*(y-1.2));
    k.box(-4.1,.42,0,3.7,.12,3.5,TEAK);for(const e of[-1,1])k.box(-4.15,.5,e*1.86,3.9,.62,.2,WH);k.box(-6.12,.5,0,.2,.6,3.7,WH).box(-6.75,.2,0,1,.1,3.5,TEAK);                                  // cockpit and swim platform
    cab(k,[[-2.3,.95],[-2.3,3.02],[1.0,3.02],[2.5,2.18],[4.5,1.78],[4.55,1.6]],w,WH);pane(g,[[-1.95,1.95],[-1.95,2.8],[.95,2.8],[2.3,2.02],[2.1,1.86]],w);front(g,[1.12,2.93],[2.42,2.2],w);
    k.box(-2.33,.55,.55,.06,2.0,.8,'#2a343b');
    // flybridge: coaming, console, seats, brow over the cockpit
    k.box(-1.35,3.02,0,5.3,.13,3.35,WH);cab(k,[[-1.6,3.12],[-1.6,3.72],[.95,3.9],[1.55,3.12]],(x,y)=>1.5-.12*(y-3.1),WH);k.box(-.25,3.5,0,2.3,.3,2.5,'#39444b').box(.72,3.72,0,.35,.42,1.5,'#e3e7e7').box(-.55,3.6,0,.5,.62,1.7,'#eef1f0').box(-1.3,3.55,0,.45,.5,2.3,'#eef1f0');
    front(g,[1.28,3.86],[.95,4.42],()=>1.36,0);for(const e of[-1,1]){g.face([[1.28,3.86,e*1.36],[.95,4.42,e*1.36],[-.6,4.36,e*1.4],[-.6,3.78,e*1.42]],'#fff');for(const x of[-1.75,.62])rod(k,[x,3.6,e*1.42],[x-.12,5.12,e*1.3],.035,SS);rod(k,[-3.9,3.12,e*1.55],[-3.9,3.85,e*1.55],.02,SS);rod(k,[-3.9,3.85,e*1.55],[-1.7,3.85,e*1.5],.022,SS);}rod(k,[-3.9,3.85,-1.55],[-3.9,3.85,1.55],.022,SS);
    k.box(-.62,5.1,0,2.9,.1,2.85,WH).cyl(-.9,5.2,0,.3,.24,WH,.27,14);for(const e of[-1,1]){rod(k,[-1.8,5.15,e*1.25],[-2.5,8.1,e*1.4],.015,'#f2f4f4',4);rod(k,[-3.2,3.1,e*1.62],[-4.9,7.4,e*2.5],.022,'#dfe4e4',5);} // aerials and game-fishing outriggers
    bowRail(k,at,1.6,6.05,.72);k.box(5.0,at(5).y-.02,0,.5,.18,.5,'#aeb8bb');man(k,-.5,4.24,-.42,'#2f6da3',v);man(k,-.5,4.24,.45,'#e8e2d2',v+1);man(k,-4.4,1.28,.7,'#d2573f',v+2,false,2.6);return[k,g];}
  /* open sports cruiser with a hardtop, 10.2 m */
  function sport(v){const k=new Kit(),g=new Kit(),L=10.2,W=3.4,at=hull(k,{L,W,h0:.95,h1:1.5,rake:2.1,aft:.9,mid:.4,col:[WH,'#1d3352','#3a4348'][v],boot:'#1b2126',stripe:['#c9d0d2','#e9ecec','#e9ecec'][v],deck:'#eef0ef'});const w=(x,y)=>1.32*(x>0?1-.62*(x/3.9)**1.6:1)*(1-.1*(y-1));
    k.box(-3.1,.5,0,3,.1,2.7,TEAK).box(-5.45,.22,0,.8,.09,2.8,TEAK);for(const e of[-1,1])k.box(-2.7,.55,e*1.42,4.2,.62,.2,WH);k.box(-4.3,.6,0,.55,.55,2.4,'#eceae2').box(-2.4,.6,-.85,1.4,.5,.6,'#eceae2');
    cab(k,[[-.9,.95],[-.9,1.6],[.6,1.72],[2.6,1.52],[3.7,1.36],[3.7,1.27]],w,WH);pane(g,[[.6,1.3],[.6,1.5],[2.7,1.42],[2.9,1.28]],w);
    front(g,[1.35,1.66],[-.05,2.5],(x,y)=>1.22,0);for(const e of[-1,1]){g.face([[1.35,1.64,e*1.2],[-.05,2.5,e*1.13],[-1.7,2.52,e*1.13],[-1.3,1.64,e*1.24]],'#fff');k.beam([-2.6,1.1,e*1.4],[-1.75,2.52,e*1.15],.2,WH,.12);}
    k.box(-1.05,2.5,0,2.3,.1,2.4,WH).cyl(-1.5,2.6,0,.24,.18,WH,.22,12);rod(k,[-1.9,2.55,.9],[-2.5,4.6,1],.014,'#f2f4f4',4);k.box(.1,1.4,.5,.4,.42,.8,'#2b343a').box(-.75,.95,.5,.5,.5,.7,'#eceae2');
    bowRail(k,at,1.5,4.85,.5,5);man(k,-.7,1.46,.5,'#f0efe9',v+1);man(k,-2.4,1.14,-.85,'#e0a43c',v+3,true,1.2);return[k,g];}
  /* motor yacht with an enclosed bridge, 18.6 m */
  function motor(v){const k=new Kit(),g=new Kit(),L=18.6,W=5.2,at=hull(k,{L,W,h0:1.55,h1:2.7,rake:1.9,aft:.93,mid:.45,col:v?'#22364f':WH,boot:'#23282c',stripe:v?'#dfe4e5':WH});const w=(x,y)=>1.98*(x>2.5?1-.5*((x-2.5)/4)**1.5:1)*(1-.05*(y-1.6)),w2=(x,y)=>1.72*(x>1?1-.2*((x-1)/2)**1.5:1)*(1-.06*(y-4));
    for(const e of[-1,1]){for(const x of[-5,-3.6,.4,1.8,3.3]){const q=at(x);g.box(x,1.0+.05*(x+5)*.35,e*(q.g*.955),.62,.24,.1,'#fff');}}
    k.box(-9.7,.35,0,1.2,.12,4.3,TEAK).box(-7,1.5,0,3.2,.1,4,TEAK);
    cab(k,[[-5.6,1.5],[-5.6,4.0],[2.4,4.0],[4.6,2.95],[6.6,2.55],[6.7,2.4]],w,WH);pane(g,[[-4.9,2.45],[-4.9,3.6],[2.2,3.6],[3.9,2.85],[3.6,2.62]],w);front(g,[2.62,3.88],[4.5,3.0],w);k.box(-5.63,1.6,0,.08,2,1.6,'#2a343b');
    k.box(-2.9,4.0,0,10.6,.16,4.05,WH);for(const e of[-1,1]){k.beam([-8.6,1.6,e*2.2],[-7.2,4.0,e*1.95],.45,WH,.16);rod(k,[-7.9,4.95,e*1.95],[-3.6,4.95,e*1.95],.025,SS);for(let x=-7.9;x<-3.4;x+=1.05)rod(k,[x,4.15,e*1.95],[x,4.95,e*1.95],.018,SS);}rod(k,[-7.9,4.95,-1.95],[-7.9,4.95,1.95],.025,SS);
    cab(k,[[-3.5,4.12],[-3.5,6.1],[.6,6.1],[2.0,4.95],[2.7,4.12]],w2,WH);pane(g,[[-3.1,4.95],[-3.1,5.8],[.5,5.8],[1.55,4.95]],w2);front(g,[.72,6.0],[1.95,5.0],w2);k.box(-1.5,6.1,0,5,.14,3.6,WH);
    for(const e of[-1,1])k.ball(-2.4,6.72,e*.95,.42,WH,1.1,12);k.beam([-1.5,6.2,0],[-1.8,7.35,0],.16,WH).box(-1.75,7.1,0,.18,.12,1.5,WH);for(const e of[-1,1])rod(k,[-3.2,6.2,e*1.4],[-3.5,8.7,e*1.5],.016,'#f2f4f4',4);
    // tender under its crane on the boat deck
    k.add(new THREE.CapsuleGeometry(.34,2,4,10).rotateZ(Math.PI/2).translate(-5.9,4.5,-.5),'#a9b1b4').add(new THREE.CapsuleGeometry(.34,2,4,10).rotateZ(Math.PI/2).translate(-5.9,4.5,.5),'#a9b1b4').box(-5.9,4.4,0,2.4,.2,.9,'#dfe3e3');
    bowRail(k,at,3.4,9.0,.85,8);man(k,-7.2,2.4,-.8,'#eef0ee',v,false,2.8);man(k,-7.6,2.4,.6,'#3d6f8f',v+1,false,-2.6);return[k,g];}
  /* half-cabin fishing boat on an outboard, 6.6 m */
  function cuddy(v){const k=new Kit(),g=new Kit(),L=6.6,W=2.45,at=hull(k,{L,W,h0:.78,h1:1.22,rake:1,aft:.92,mid:.45,col:['#eef1f1','#2f5f8a','#b9c1c4'][v],boot:'#c3cacc',stripe:['#2b6ca5','#eef1f1','#cf4634'][v],deck:'#d3d9da'});const w=(x,y)=>.98*(x>.6?1-.5*((x-.6)/2)**1.6:1)*(1-.1*(y-.9));
    cab(k,[[.2,.85],[.2,1.45],[.9,1.45],[2.35,1.2],[2.4,1.05]],w,'#eef1f1');front(g,[1.1,1.42],[.45,2.05],()=>.92,0);for(const e of[-1,1]){g.face([[1.1,1.42,e*.92],[.45,2.05,e*.86],[-.35,2.0,e*.88],[-.2,1.3,e*1.02]],'#fff');rod(k,[-.45,.9,e*1.02],[-.5,2.3,e*.92],.025,SS);rod(k,[.5,2.05,e*.86],[.45,2.3,e*.86],.025,SS);rod(k,[-1.75,.85,e*1.05],[-1.7,2.28,e*.92],.025,SS);}
    k.box(-.65,2.28,0,2.5,.06,2.0,['#2b4d74','#f0f1ee','#7f2b26'][v]);for(let i=-2;i<=2;i++)rod(k,[-1.75,2.3,i*.38],[-2.5,3.7+Math.abs(i)*.1,i*.42],.012,'#20272b',4); // canopy, with rods in the rocket launcher
    k.box(-1.5,.42,0,2.9,.06,1.9,'#8b969b').box(-3.05,.5,0,.35,.42,2.0,'#dfe4e4');outboard(k,-3.65,.78,0);bowRail(k,at,1.3,3.1,.38,4);man(k,-.35,1.0,.45,'#e8b13a',v);man(k,-.35,1.0,-.45,'#4c7d9c',v+2,true,0,'#e6e2d4');if(v===1)man(k,-2.2,1.3,.2,'#d25b45',v+1,false,3);return[k,g];}
  /* centre console fishing boat with a T-top, 5.9 m */
  function open(v){const k=new Kit(),g=new Kit(),L=5.9,W=2.3,at=hull(k,{L,W,h0:.72,h1:1.08,rake:.9,aft:.92,mid:.45,col:['#aeb8bc','#f0f2f2','#2f7f86'][v],boot:'#9ba6aa',stripe:['#1f5f93','#1c2a38','#f0f2f2'][v],deck:'#aab4b8'});
    k.box(-.2,.5,0,4.1,.26,1.6,'#c9d0d2').box(.05,.72,0,.75,.72,.8,'#f2f4f4').box(-.95,.72,0,.5,.6,.9,'#f2f4f4').box(1.55,.76,0,.8,.22,.95,'#dfe4e4');g.face([[.4,1.44,-.4],[.4,1.44,.4],[.16,1.92,.36],[.16,1.92,-.36]],'#fff');for(const e of[-1,1]){rod(k,[.35,.75,e*.45],[.3,2.5,e*.5],.026,SS);rod(k,[-.9,.75,e*.5],[-.85,2.5,e*.55],.026,SS);}
    k.box(-.3,2.5,0,1.9,.06,1.5,['#23384e','#f2f4f3','#23384e'][v]);for(let i=-1;i<=1;i++)rod(k,[-1.1,2.5,i*.45],[-1.7,3.8,i*.5],.012,'#20272b',4);outboard(k,-3.28,.72,0,.92);bowRail(k,at,1,2.75,.3,3);man(k,-.45,1.4,.02,'#3f8f7a',v+1,false,0,'#eceade');man(k,1.45,1.02,.05,'#e07a45',v,true,.3);return[k,g];}
  const lamps={fly:[3.2,5.4],sport:[2.4,2.9],motor:[4.6,7.5],cuddy:[1.2,2.5],open:[1.1,2.7]};

  /* sailing yachts. The hull is one mesh; mast, boom and sails are a group that turns about the mast step, so the mast can lie back over the stern for the bridges */
  function yacht(L,W,v){const k=new Kit(),g=new Kit(),s=L/9.6,h0=.92*s,at=hull(k,{L,W,h0,h1:1.18*s,rake:1.0*s,aft:.66,mid:.46,full:1.9,round:1,col:[WH,'#1f3657','#efe9da'][v],boot:['#1f3f66','#a33a2e','#28563f'][v],stripe:['#2a5d92','#e9ecec','#28563f'][v],deck:'#e9e6da',rub:v===2?'#a9793f':SS});
    const X=u=>u*s,w=(x,y)=>(x>0?.98*s*(1-.45*(x/X(3.1))**1.5):.98*s)*(1-.16*(y-h0));
    cab(k,[[X(-1.2),h0],[X(-1.2),h0+.5*s],[X(.9),h0+.44*s],[X(2.7),h0+.2*s],[X(2.9),h0+.12*s]],w,WH,'#eceade');pane(g,[[X(-.95),h0+.18*s],[X(-.95),h0+.38*s],[X(.9),h0+.34*s],[X(1.7),h0+.22*s]],w);
    k.box(X(-2.75),h0-.34*s,0,X(3),.1,1.0*s,TEAK);for(const e of[-1,1]){k.box(X(-2.75),h0-.02,e*.72*s,X(3.1),.2*s,.42*s,WH);k.cyl(X(-2.1),h0+.18*s,e*.78*s,.085*s,.17,'#c4ccce',.07*s,10);}
    const hd=new Kit();hd.face([[X(-.65),h0+.5*s,-.85*s],[X(-.65),h0+.5*s,.85*s],[X(-1.05),h0+1.12*s,.72*s],[X(-1.05),h0+1.12*s,-.72*s]],['#2a5d92','#1f3657','#28563f'][v]).face([[X(-1.05),h0+1.12*s,-.72*s],[X(-1.05),h0+1.12*s,.72*s],[X(-1.75),h0+1.12*s,.74*s],[X(-1.75),h0+1.12*s,-.74*s]],['#2a5d92','#1f3657','#28563f'][v]); // spray hood, folded away while the mast is down
    k.add(new THREE.TorusGeometry(.42*s,.025,6,20).rotateY(Math.PI/2).translate(X(-3.45),h0+.48*s,0),SS).box(X(-3.4),h0-.3*s,0,.16,.7*s,.2,WH);
    // pulpit, pushpit and lifelines
    for(const e of[-1,1]){let p=null;for(const u of[-4.55,-3.3,-1.7,0,1.7,3.2,4.35]){const x=X(u),q=at(x),z=e*Math.max(.12,q.g-.08),t=[x,q.y+.6*s,z];rod(k,[x,q.y,z],t,.016,SS,5);if(p)rod(k,p,t,Math.abs(u)>3.2?.02:.008,SS,4);p=t;}}rod(k,[X(-4.55),at(X(-4.55)).y+.6*s,-at(X(-4.55)).g+.08],[X(-4.55),at(X(-4.55)).y+.6*s,at(X(-4.55)).g-.08],.02,SS);
    // crutch at the stern, which carries the mast when it is down
    for(const e of[-1,1])rod(k,[X(-4.6),h0,e*.35*s],[X(-4.6),h0+1.19*s,e*.06],.03,'#9aa4a8');
    man(k,X(-3.8),h0+.2*s,.5*s,'#e4e0d4',v,true,0,'#2f3d49');man(k,X(-2.6),h0+.24*s,-.72*s,['#d2573f','#3f7fa6','#e0a43c'][v],v+1,true,.9);
    const rig=new Kit(),H=10.3*s,foot=[X(.55),h0+.48*s],bh=.95*s,bl=3.7*s;rig.add(new THREE.CylinderGeometry(.045*s,.075*s,H,10).translate(0,H/2,0),'#c6cdd0');for(const e of[-1,1]){rod(rig,[0,H*.52,0],[-.1,H*.53,e*.72*s],.022,'#c6cdd0');rod(rig,[0,H*.95,0],[-.1,H*.53,e*.72*s],.008,'#5c6569',3);}rig.box(0,H,0,.04,.35,.04,'#33393d').box(-.18,H+.28,0,.5,.03,.03,'#33393d');
    // rigging that is only tight when the mast is up
    const st=new Kit();for(const e of[-1,1])rod(st,[-.1,H*.53,e*.72*s],[-.15*s,-.45*s,e*W*.45],.008,'#5c6569',3);rod(st,[0,H*.95,0],[X(4.7)-foot[0],at(X(4.6)).y-foot[1],0],.009,'#5c6569',3);rod(st,[0,H,0],[X(-4.7)-foot[0],h0-foot[1],0],.008,'#5c6569',3);
    const bm=new Kit();rod(bm,[0,bh,0],[-bl,bh+.06,0],.055*s,'#c6cdd0',8);const fur=new Kit();fur.add(new THREE.CapsuleGeometry(.13*s,bl*.86,4,8).rotateZ(Math.PI/2).translate(-bl*.5,bh+.17*s,0),['#2a5d92','#1f3657','#28563f'][v]);
    return{k,g,hd,rig,st,bm,fur,H,foot,bh,bl,s,fore:X(4.7)-foot[0],tack:at(X(4.6)).y-foot[1]};}
  const cloth=new THREE.MeshStandardMaterial({color:'#f7f6f0',roughness:.9,side:THREE.DoubleSide});cloth.shadowSide=THREE.DoubleSide;
  // a sail between three corners, with belly to one side: head, tack (front foot), clew (back foot). Points are worked out again as the sheet is let out
  const SN=9;function sail(){const g=new THREE.BufferGeometry(),n=(SN+1)*(SN+1),ix=[];for(let i=0;i<SN;i++)for(let j=0;j<SN;j++){const a=i*(SN+1)+j;ix.push(a,a+1,a+SN+1,a+1,a+SN+2,a+SN+1);}g.setIndex(ix);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));const m=new THREE.Mesh(g,cloth);m.castShadow=true;m.frustumCulled=false;return m;}
  function setSail(m,head,tack,clew,belly,roach){const p=m.geometry.attributes.position;for(let i=0;i<=SN;i++){const u=i/SN;for(let j=0;j<=SN;j++){const t=j/SN,q=(1-u)*(1+roach*Math.sin(Math.PI*u)),b=[0,1,2].map(c=>tack[c]+(head[c]-tack[c])*u+(clew[c]-tack[c])*t*q),d=Math.sin(Math.PI*Math.pow(t,.75))*(1-u*.75)*belly*Math.sin(Math.PI*Math.min(1,.25+u*.8));p.setXYZ(i*(SN+1)+j,b[0],b[1],b[2]+d);}}p.needsUpdate=true;m.geometry.computeVertexNormals();}

  const lib=new Map(),MK={fly,sport,motor,cuddy,open},M=new Map();
  const mesh=(k,mat)=>{const m=k.mesh(mat);return m;};
  function body(b){const id=b.kind+b.col;let l=lib.get(id);
    if(!l){if(b.sail){const y=yacht(b.len,b.wid,b.col);l={...y,hull:mesh(y.k),win:mesh(y.g,glass),hd:mesh(y.hd),rig:mesh(y.rig),st:mesh(y.st),bm:mesh(y.bm),fur:mesh(y.fur)};}else{const[k,g]=MK[b.kind](b.col);l={hull:mesh(k),win:mesh(g,glass)};}lib.set(id,l);}
    const r=new THREE.Group();r.rotation.order='YZX';r.add(l.hull.clone(),l.win.clone());const o={r,l};
    if(b.sail){o.mast=new THREE.Group();o.mast.position.set(l.foot[0],l.foot[1],0);o.hd=l.hd.clone();r.add(o.hd);o.st=l.st.clone();o.boom=new THREE.Group();o.boom.add(l.bm.clone());o.fur=l.fur.clone();o.boom.add(o.fur);o.main=sail();o.jib=sail();o.mast.add(l.rig.clone(),o.st,o.boom);r.add(o.mast,o.main,o.jib);o.key='';}
    root.add(r);return o;}
  function sync(t,dyn,ocean){PLEASURE.L.forEach(b=>{let o=M.get(b);if(!o)M.set(b,o=body(b));const q=ocean?ocean.ride(b.x,b.y,b.a,b.len,b.wid):null,y=b.hv=q?q.y:.05*seaHeave(b.x,b.y,t,1,true),pl=b.sail?0:Math.max(0,Math.min(1,(b.v-4.3)/5));
      o.r.position.set(b.x,y+pl*.18,b.y);o.r.rotation.set((q?q.r:0)+b.heel,-b.a,(q?q.p:0)+pl*.055);
      if(b.sail){const l=o.l,down=1-b.mast;o.mast.rotation.z=down*1.42;o.hd.visible=down<.35;o.st.visible=down<.01;o.boom.rotation.y=b.boom;o.boom.visible=down<.35;o.fur.visible=b.set<.5; // mast lowered aft
        const on=b.set>.03;o.main.visible=o.jib.visible=on;if(on){const key=b.set.toFixed(2)+b.boom.toFixed(2);if(key!==o.key){o.key=key;const c=Math.cos(b.boom),n=Math.sin(b.boom),X0=l.foot[0],Y0=l.foot[1],lee=Math.sign(b.boom)||1,h=l.bh+(l.H-l.bh)*.97*b.set;
          setSail(o.main,[X0-.08,Y0+h,0],[X0-.08,Y0+l.bh+.1,0],[X0-l.bl*.96*c,Y0+l.bh+.16,l.bl*.96*n],.42*l.s*lee*b.set,.16);
          const jx=l.fore,k=b.set,hd=.93*k,jb=Math.min(1.1,Math.abs(b.boom)*.8+.12);setSail(o.jib,[X0+jx*(1-hd),Y0+l.tack+(l.H*.95-l.tack)*hd,0],[X0+jx*.97,Y0+l.tack+.35,0],[X0+jx*.97-Math.cos(jb)*l.fore*1.12*k,Y0+l.tack+.75*l.s,Math.sin(jb)*l.fore*1.12*lee*k],.4*l.s*lee*k,0);}}}
      if(env.lights>.04){const c=Math.cos(b.a),n=Math.sin(b.a),h=b.sail?(b.mast>.9?o.l.H*.6:1.9):lamps[b.kind][1],w=b.wid*.42,f=b.len*.3;dyn(b.x,y+h,b.y,2.6,'white',.75);dyn(b.x+c*f-n*w,y+1.5,b.y+n*f+c*w,1.8,'green',.7);dyn(b.x+c*f+n*w,y+1.5,b.y+n*f-c*w,1.8,'red',.7);}});
    M.forEach((o,b)=>{if(!PLEASURE.L.includes(b)){root.remove(o.r);if(o.main){o.main.geometry.dispose();o.jib.geometry.dispose();}M.delete(b);}});}
  return{root,sync};
}
