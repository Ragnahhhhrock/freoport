/* Sedans, hatchbacks, wagons, four-wheel drives and utes, shaped from photographs of cars taken in Fremantle (tools/refs/SOURCES.md) and their published sizes. No badges, names or number plates are drawn.
   +x is forward, y is up, metres at true size; every body is then drawn 12% over, like the buses. White parts (#ffffff) take the colour given to each vehicle.
   A body is lofted through cross-sections along the car: sill, waist crease, shoulder, deck edge, middle. Lamps, grilles and lines are pressed on to that surface, so they follow it round the corners. */
export const CAR_SCALE=1.12;
/* Sizes in metres. wb: wheelbase. How often each type and paint colour turns up is set by carType() and carPaint() in map/index.html. */
export const CARS={sedan:{L:4.88,W:1.84,wb:2.82},sedanB:{L:4.95,W:1.9,wb:2.91},hatch:{L:4.37,W:1.79,wb:2.64},suv:{L:4.6,W:1.85,wb:2.66},estate:{L:4.82,W:1.84,wb:2.74},
  cruiser:{L:4.99,W:1.98,wb:2.85},prado:{L:4.93,W:1.89,wb:2.79},uteR:{L:5.33,W:1.86,wb:3.08},uteF:{L:5.36,W:1.86,wb:3.22},uteH:{L:5.08,W:1.9,wb:3},uteT:{L:5.3,W:1.86,wb:3.08}};
// size at which a car of this type is drawn when parked in a real marked bay: true to life, and never longer than fits
export const bayScale=k=>Math.min(.9,5.15/((CARS[k]||{L:5.24}).L*CAR_SCALE));

export function makeCars({THREE,Kit,lite=false}){
  const W='#ffffff',GL='#1c262e',BK='#14171a',PL='#24282b',CH='#d3d8db',SV='#a9afb4',LT='#f3f2e6',RD='#a81a17',DK='#1d2124',LN='#3c4247',V={},lamps={};
  const lerp=(a,b,t)=>a+(b-a)*t,at=(T,x)=>{if(x<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(x<=T[i][0]){const[a,p]=T[i-1],[b,q]=T[i];return b===a?q:lerp(p,q,(x-a)/(b-a));}return T[T.length-1][1];};
  /* a smooth band between two rows of points, facing away from the middle of the car */
  const band=(k,A,B,c,out=null)=>{const p=[];A.forEach((q,i)=>p.push(...q,...B[i]));const ix=[];for(let i=0;i<A.length-1;i++){const a=i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3);}
    let s=0;for(let i=0;i<ix.length;i+=3){const[a,b,d]=[0,1,2].map(j=>p.slice(ix[i+j]*3,ix[i+j]*3+3)),u=b.map((v,j)=>v-a[j]),w=d.map((v,j)=>v-a[j]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],m=a.map((v,j)=>(v+b[j]+d[j])/3),o=out||[m[0]-Math.max(-1.4,Math.min(1.4,m[0])),m[1]-.75,m[2]];s+=n[0]*o[0]+n[1]*o[1]+n[2]*o[2];}
    if(s<0)for(let i=0;i<ix.length;i+=3){const t=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=t;}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();k.add(g,c);};
  // flat outline facing the way out points
  const flat=(k,P,c,out)=>{for(let i=1;i<P.length-1;i++)band(k,[P[0],P[i]],[P[0],P[i+1]],c,out);};
  const cyl=(k,x,y,z,r,w,c,n)=>k.add(new THREE.CylinderGeometry(r,r,w,n).rotateX(Math.PI/2).translate(x,y,z),c);
  /* tyre, dark wheel, rim and five double spokes (steel: a plain steel wheel) */
  const wheel=(k,x,z,r,o)=>{const s=Math.sign(z),n=lite?9:14,w=o.tw||.22,rr=r*(o.rim||.68),out=[0,0,s];
    const go=()=>{k.add(new THREE.CylinderGeometry(r,r,w,n,1,true).rotateX(Math.PI/2).translate(x,r,z),BK);
      const arc=a=>Array.from({length:n+1},(_,i)=>{const t=i/n*6.28319;return[Math.cos(t)*a,Math.sin(t)*a];}),ring=(a,b,c,d)=>{const f=q=>arc(q).map(p=>[x+p[0],r+p[1],z+s*(w/2+d)]);band(k,f(a),f(b),c,out);},disc=(a,c,d,m=n)=>k.add((g=>s<0?g.rotateY(Math.PI):g)(new THREE.CircleGeometry(a,m)).translate(x,r,z+s*(w/2+d)),c);
      ring(rr*.96,r,BK,0);if(lite)return disc(rr,o.steel?'#4a4f54':SV,.002);disc(rr,o.steel?'#3a3f44':'#2b2f33',.002);ring(rr*.9,rr,o.steel?'#565c61':SV,.006);
      if(o.steel)return disc(rr*.34,'#6b7176',.009,8);for(let i=0;i<5;i++){const t=i/5*6.28319+.3,c=Math.cos(t),q=Math.sin(t),P=(u,v)=>[x+c*u-q*v,r+q*u+c*v,z+s*(w/2+.01)];band(k,[P(rr*.08,-rr*.2),P(rr*.94,-rr*.17)],[P(rr*.08,-rr*.03),P(rr*.94,-rr*.04)],o.spoke||SV,out);band(k,[P(rr*.08,rr*.03),P(rr*.94,rr*.04)],[P(rr*.08,rr*.2),P(rr*.94,rr*.17)],o.spoke||SV,out);}disc(rr*.2,o.spoke||SV,.013,7);};
    if(x>0)k.steer(x,z,1,0,go);else go();};

  function build(o){
    const k=new Kit(),H=o.W/2,X0=o.x0===undefined?-o.L/2:o.x0,X1=o.L/2,r=o.r,ar=r+(o.gap||.055),wx=o.wx;
    /* ---------- lower body ---------- */
    const xs=new Set([X0,X1]);o.top.forEach(q=>q[0]>=X0&&xs.add(q[0]));o.bot.forEach(q=>q[0]>=X0&&xs.add(q[0]));
    const S=lite?6:10;for(const c of wx)if(c-ar>X0-.3)for(let i=0;i<=S;i++){const x=c-Math.cos(i/S*Math.PI)*ar;if(x>X0&&x<X1)xs.add(+x.toFixed(3));}
    for(const c of wx)for(const e of[-ar-.016,ar+.016])if(c-ar>X0-.3&&c+e>X0&&c+e<X1)xs.add(+(c+e).toFixed(3));
    for(const e of[.5,.3,.16,.06]){if(o.x0===undefined)xs.add(X0+e);xs.add(X1-e);}
    const X=[...xs].sort((a,b)=>a-b).filter((x,i,a)=>!i||x-a[i-1]>.012||x===X1);
    const plan=x=>{const d=x>0?X1-x:o.x0===undefined?x-X0:9,n=o.nose||.62,q=Math.max(0,1-d/n);return H*(1-(x>0?o.kf||.15:o.kr||.11)*Math.pow(q,2.4));};
    const arch=x=>{let y=0;for(const c of wx){const d=Math.abs(x-c);if(d<ar&&c-ar>X0-.3)y=Math.max(y,r+Math.sqrt(ar*ar-d*d));}return y;};
    // cross-section at x: [y, half width], from the sill up to the middle of the deck
    const sect=x=>{const w=plan(x),t=at(o.top,x),b=Math.max(at(o.bot,x),arch(x)),sh=Math.max(b+.03,t-(o.sh||.07)),c=Math.max(b+.015,Math.min(sh-.012,at(o.crease,x))),dk=o.deck||.8;return[[b,w*(b>o.sill+.1?1:.965)],[c,w],[sh,w*(o.tuck||.965)],[t,w*dk],[t+(o.crown||.025),0]];};
    const R=X.map(sect),N=R[0].length;
    for(const s of[-1,1])for(let j=0;j<N-1;j++)band(k,X.map((x,i)=>[x,R[i][j][0],s*R[i][j][1]]),X.map((x,i)=>[x,R[i][j+1][0],s*R[i][j+1][1]]),W);
    for(const[i,d]of[[0,-1],[X.length-1,1]])flat(k,[...R[i].map(q=>[X[i],q[0],q[1]]),...R[i].slice(0,-1).reverse().map(q=>[X[i],q[0],-q[1]])],W,[d,0,0]);
    const ring=x=>{let i=1;while(i<X.length-1&&X[i]<x)i++;const t=Math.max(0,Math.min(1,(x-X[i-1])/(X[i]-X[i-1])));return R[i-1].map((q,j)=>[lerp(q[0],R[i][j][0],t),lerp(q[1],R[i][j][1],t)]);};
    const Z=(x,y)=>{const q=ring(x);if(y<=q[0][0])return q[0][1];for(let j=1;j<N;j++)if(y<=q[j][0])return lerp(q[j-1][1],q[j][1],(y-q[j-1][0])/((q[j][0]-q[j-1][0])||1));return -1;};
    /* press a point on to the body, coming from the front (e=1) or back (-1), turned by t towards the side it is on */
    const press=(e,z,y,t,lift=.012)=>{const l=Math.hypot(1,t),dx=e/l,dz=Math.sign(z)*t/l,x0=e>0?X1:X0;for(let d=.5;d>-1.6;d-=.008){const x=x0+dx*d,q=z+dz*d;if(x<=X1&&x>=X0&&Math.abs(q)<=Z(x,y))return[x+dx*lift,y,q+dz*lift];}return[x0+dx*lift,y,z];};
    // patch between a lower and an upper edge, each [[z,y],[z,y]]; both sides of the car if m
    const patch=(e,lo,up,c,{t=0,m=true,n=1,lift=.016}={})=>{n=lite?Math.min(n,2):n;for(const s of m?[-1,1]:[1]){const v=Math.max(1,Math.min(lite?2:4,Math.round((up[0][1]+up[1][1]-lo[0][1]-lo[1][1])/2/.045))),f=j=>Array.from({length:n+1},(_,i)=>{const u=i/n,h=j/v;return press(e,s*lerp(lerp(lo[0][0],lo[1][0],u),lerp(up[0][0],up[1][0],u),h),lerp(lerp(lo[0][1],lo[1][1],u),lerp(up[0][1],up[1][1],u),h),t,lift);});let a=f(0);for(let j=1;j<=v;j++){const b=f(j);band(k,a,b,c,[e,.3,s*t]);a=b;}}};
    const line=(P,w,c=LN,lift=.006)=>{if(lite&&c===LN)return;for(const s of[-1,1]){const A=[],B=[];P.forEach(([x,y],i)=>{const p=P[Math.max(0,i-1)],q=P[Math.min(P.length-1,i+1)],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nx=-(q[1]-p[1])/l*w/2,ny=(q[0]-p[0])/l*w/2;for(const[T,g]of[[A,1],[B,-1]])T.push([x+nx*g,y+ny*g,s*(Z(x+nx*g,y+ny*g)+lift)]);});band(k,A,B,c,[0,0,s]);}};
    // floor (it also closes the body, so that it throws a shadow) and wheel wells
    {const F=[X0,X0+.3,wx[1]-ar,wx[1]+ar,wx[0]-ar,wx[0]+ar,X1-.3,X1].filter((x,i,a)=>x>=X0&&(!i||x>a[i-1])),f=s=>F.map(x=>[x,Math.max(o.sill,at(o.bot,x))+.03,s*plan(x)*.93]);band(k,f(-1),f(1),DK,[0,-1,0]);}
    k.box((X0+X1)/2,o.sill+.05,0,X1-X0-.28,.12,o.W*.7,DK);
    for(const c of wx)if(c-ar>X0-.3)for(const s of[-1,1]){k.box(c,r,s*H*.55,ar*1.9,ar*.86,H*.5,BK);
      // lip round the arch: painted, or black plastic
      const a=lite?6:10,A=[],B=[],ww=o.lip||.035;for(let i=0;i<=a;i++){const t=i/a*Math.PI,q=(d,l)=>{const x=c-Math.cos(t)*d,y=r+Math.sin(t)*d*(d>ar?1:1);return[x,Math.max(y,o.sill+.02),s*(plan(Math.max(X0,Math.min(X1,x)))+l)];};A.push(q(ar-.004,.012));B.push(q(ar+ww,.008));}band(k,A,B,o.clad?PL:W,[0,0,s]);}
    for(const c of wx)for(const s of[-1,1])wheel(k,c,s*(H-(o.tw||.22)/2-.015),r,o);
    /* ---------- cabin ---------- */
    const C=o.cab,yb=o.belt,yt=Math.max(...C.map(q=>q[1])),hb=H*(o.wb||.9),ht=H*(o.wt||.71),cz=y=>lerp(hb,ht,Math.max(0,(y-yb)/(yt-yb)));
    for(const s of[-1,1]){band(k,C.map(q=>[q[0],q[1],s*cz(q[1])]),C.map(q=>[q[0],yb-.1,s*(hb+.012)]),W,[0,.2,s]);}
    for(const s of[-1,1])band(k,C.map(q=>[q[0],q[1],s*cz(q[1])]),C.map((q,i)=>[q[0],q[1]+(i&&i<C.length-1?.03:0),0]),W,[0,1,0]);
    // windscreen (last segments) and back window (first segments), set just proud of the shell and inside the pillars
    const pane=(a,b,u,v,c,g=.075)=>{const n=lite?1:2,f=(q,w,e)=>Array.from({length:n*2+1},(_,i)=>{const t=i/n-1;return[q[0]+e[0]*.02,q[1]+e[1]*.02+(1-Math.abs(t))*w,t*(cz(q[1])-g)];}),dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nn=dx*dy<0||dx===0?[Math.abs(dy)/l,Math.abs(dx)/l]:[-Math.abs(dy)/l,Math.abs(dx)/l];const p=[lerp(a[0],b[0],u),lerp(a[1],b[1],u)],q=[lerp(a[0],b[0],v),lerp(a[1],b[1],v)];const m=C.indexOf(a),h=i=>i&&i<C.length-1?.03:0,bow=t=>lerp(h(m),h(m+1),t)+.006;band(k,f(p,bow(u),nn),f(q,bow(v),nn),c,[nn[0],nn[1],0]);};
    pane(C[C.length-2],C[C.length-1],.06,.97,GL);if(o.back)pane(C[o.back[0]],C[o.back[0]+1],o.back[1],o.back[2],GL,o.back[3]||.09);
    // side windows: one black surround, panes inside it
    for(const s of[-1,1]){const P=(q,l)=>[q[0],q[1],s*(cz(q[1])+.012*(1-Math.max(0,(q[1]-yb)/(yt-yb)))+l)];flat(k,o.dlo.map(q=>P(q,.006)),BK,[0,.1,s]);for(const w of o.panes)flat(k,w.map(q=>P(q,.012)),GL,[0,.1,s]);
      if(o.trim&&!lite)band(k,[P([o.dlo[0][0],o.dlo[0][1]+.012],.014),P([o.dlo[1][0],o.dlo[1][1]+.012],.014)],[P([o.dlo[0][0],o.dlo[0][1]-.016],.014),P([o.dlo[1][0],o.dlo[1][1]-.016],.014)],CH,[0,0,s]);
      // mirrors
      const mx=o.mir[0],my=o.mir[1];k.box(mx,my,s*(cz(my)+.17),.15,.14,.2,o.mc||W).box(mx-.02,my+.01,s*(cz(my)+.05),.08,.05,.14,BK);if(!lite)k.box(mx-.078,my+.02,s*(cz(my)+.17),.01,.1,.16,'#6f7c86');}
    /* ---------- lines: doors, handles, sill, waist ---------- */
    for(const d of o.doors){const x=d[0],y0=Math.max(at(o.bot,x)+.03,arch(x)+.01);const e=d[1]||0,q=ring(x+e*.5),L=[y0,q[1][0],q[2][0],yb-.03].filter((y,i)=>!i||y>y0+.03).sort((a,b)=>a-b);line(L.map(y=>[x+e*(y-y0)/(yb-y0),y]),.018,LN,.008);}
    if(!lite){for(const x of o.handles)for(const s of[-1,1])k.box(x,yb-(o.hy||.14),s*(Z(x,yb-(o.hy||.14))+.012),.19,.03,.03,o.hc||W);
      line([[wx[1]+ar+.06,o.sill+.075],[(wx[0]+wx[1])/2,o.sill+.07],[wx[0]-ar-.06,o.sill+.075]],o.clad?.12:.02,o.clad?PL:LN);}
    /* lamps, grille, bumpers */
    const L=o.lamp;patch(1,L.lo,L.up,L.bk||'#3b444b',{t:L.t||.55,n:5,lift:.02});if(L.in)patch(1,L.in[0],L.in[1],LT,{t:L.t||.55,n:3,lift:.032});
    for(const g of o.front)patch(1,g[0],g[1],g[2],{t:g[3]||0,m:g[4]!==0,n:g[5]||(g[3]?4:2),lift:(g[3]?.026:.016)+(g[6]||0)*1.5});
    const T=o.tail;patch(-1,T.lo,T.up,RD,{t:T.t||.5,n:6,lift:.026});if(T.in&&!lite)patch(-1,T.in[0],T.in[1],T.ic||'#e9e2dc',{t:T.t||.5,n:2,lift:.036});
    for(const g of o.rear||[])patch(-1,g[0],g[1],g[2],{t:g[3]||0,m:g[4]!==0,n:g[5]||(g[3]?4:2),lift:(g[3]?.026:.016)+(g[6]||0)*1.5});
    // blank plates
    const pf=press(1,0,o.py[0],0),pr=press(-1,0,o.py[1],0);k.box(pf[0]+.012,o.py[0]-.05,0,.02,.11,.37,'#dfe6ee');if(!o.noRearPlate)k.box(pr[0]-.012,o.py[1]-.05,0,.02,.11,.37,'#dfe6ee');
    if(o.x)o.x({k,Z,cz,press,patch,line,band,flat,plan});
    // where the lamps shine: read by vehiclelights.js
    const mid=(e,q)=>{const z=(q.lo[0][0]+q.lo[1][0]+q.up[0][0]+q.up[1][0])/4,y=(q.lo[0][1]+q.lo[1][1]+q.up[0][1]+q.up[1][1])/4,p=press(e,z,y,0),h=(q.up[0][1]+q.up[1][1]-q.lo[0][1]-q.lo[1][1])/2;return[p[0]+e*.01,y-h/2,Math.abs(p[2]),h,Math.min(.4,Math.abs(q.lo[1][0]-q.lo[0][0]))];};
    lamps[o.id]={s:CAR_SCALE,f:mid(1,L),r:o.tl||mid(-1,T),b:o.stop};
    V[o.id]=k.geo(CAR_SCALE);
  }

  /* ---------- Mid-size sedan, after the Toyota Camry and Aurion: long roof, high boot, wide lower grille ---------- */
  build({id:'sedan',...CARS.sedan,r:.335,wx:[1.47,-1.35],sill:.2,sh:.075,deck:.8,nose:.75,kf:.2,kr:.14,
    top:[[-2.44,.74],[-2.41,.95],[-2.33,1.035],[-1.75,1.05],[-1.2,1],[.95,.985],[1.35,.95],[1.9,.88],[2.24,.78],[2.38,.69],[2.44,.52]],bot:[[-2.44,.27],[-2.3,.22],[-1.9,.2],[1.95,.2],[2.36,.22],[2.44,.28]],crease:[[-2.44,.72],[-1.35,.78],[1.4,.7],[2.44,.45]],
    belt:.98,cab:[[-1.98,1.02],[-1.25,1.32],[-.75,1.415],[-.1,1.435],[.42,1.38],[1.32,.96]],back:[0,.12,1],wb:.89,wt:.64,
    dlo:[[-1.55,1.05],[.95,1.0],[.42,1.31],[-.05,1.375],[-.7,1.355],[-1.15,1.24]],panes:[[[-.28,1.055],[.86,1.03],[.4,1.29],[-.05,1.35],[-.3,1.345]],[[-1.1,1.075],[-.36,1.06],[-.37,1.345],[-.7,1.335],[-1.06,1.24]],[[-1.46,1.07],[-1.16,1.075],[-1.12,1.21]]],trim:1,
    mir:[.72,1.02],doors:[[-.32,0],[.86,.1],[-1.08,-.12]],handles:[-.18,-1.02],
    lamp:{lo:[[.5,.63],[.86,.66]],up:[[.48,.7],[.84,.8]],in:[[[.55,.655],[.84,.69]],[[.55,.69],[.84,.765]]],t:.6},
    front:[[[[0,.3],[.52,.3]],[[0,.52],[.62,.5]],BK],[[[0,.57],[.46,.61]],[[0,.61],[.47,.65]],BK],[[[.66,.3],[.82,.36]],[[.68,.42],[.82,.52]],BK,.5]],
    tail:{lo:[[.42,.76],[.84,.76]],up:[[.44,.86],[.84,.92]],in:[[[.46,.785],[.62,.785]],[[.46,.82],[.62,.83]]],t:.45},rear:[[[[0,.29],[.66,.29]],[[0,.4],[.68,.4]],PL],[[[0,.88],[.42,.86]],[[0,.9],[.42,.88]],CH,0,1,1]],py:[.42,.68],stop:[-1.86,1.07,.4]});

  /* ---------- Big Australian sedan, after the Holden Commodore and Ford Falcon: flared guards, short boot with a lip spoiler ---------- */
  const BIG={r:.35,sill:.19,sh:.085,deck:.8,nose:.7,kf:.19,kr:.12,lip:.05,mc:W,spoke:'#8f969b'};
  const bigFront=[[[[0,.62],[.3,.62]],[[0,.78],[.4,.78]],BK],[[[0,.28],[.46,.28]],[[0,.5],[.52,.48]],BK],[[[.64,.3],[.84,.32]],[[.66,.44],[.84,.44]],BK,.5]],bigLamp={lo:[[.5,.62],[.88,.7]],up:[[.48,.76],[.86,.85]],in:[[[.56,.665],[.84,.72]],[[.56,.735],[.84,.8]]],t:.65};
  build({id:'sedanB',...CARS.sedanB,...BIG,wx:[1.53,-1.38],
    top:[[-2.47,.8],[-2.44,1.02],[-2.36,1.075],[-1.8,1.065],[-1.2,1.02],[1,1],[1.4,.98],[1.95,.93],[2.28,.85],[2.42,.73],[2.47,.52]],bot:[[-2.47,.27],[-2.32,.22],[-1.9,.19],[1.98,.19],[2.38,.2],[2.47,.27]],crease:[[-2.47,.78],[-1.4,.84],[1.5,.78],[2.47,.46]],
    belt:1,cab:[[-1.95,1.04],[-1.2,1.36],[-.7,1.45],[-.05,1.465],[.4,1.41],[1.25,.98]],back:[0,.12,1],wb:.875,wt:.63,
    dlo:[[-1.48,1.07],[.9,1.02],[.4,1.34],[-.05,1.4],[-.68,1.385],[-1.12,1.27]],panes:[[[-.28,1.075],[.8,1.05],[.38,1.315],[-.05,1.375],[-.3,1.37]],[[-1.14,1.095],[-.36,1.08],[-.37,1.37],[-.68,1.36],[-1.1,1.255]]],
    mir:[.68,1.04],doors:[[-.32,0],[.84,.1],[-1.08,-.12]],handles:[-.18,-1.02],hc:W,lamp:bigLamp,front:bigFront,
    tail:{lo:[[.46,.8],[.86,.78]],up:[[.48,.95],[.86,.98]],in:[[[.5,.83],[.64,.825]],[[.5,.88],[.64,.88]]],t:.5},rear:[[[[0,.29],[.66,.29]],[[0,.4],[.68,.4]],PL]],py:[.4,.8],stop:[-1.84,1.09,.4],
    x:({k})=>{k.box(-2.3,1.105,0,.17,.03,1.34,W);for(const s of[-1,1]){k.box(-2.28,1.06,s*.6,.1,.06,.04,W);if(!lite)k.box(1.06,.62,s*.958,.045,.24,.015,BK);k.box(-2.47,.3,s*.52,.06,.06,.12,CH);}}});

  /* ---------- Car-based ute, after the Holden Ute: the same nose, two doors, long flat tray cover ---------- */
  build({id:'uteH',...CARS.uteH,...BIG,wx:[1.6,-1.4],
    top:[[-2.54,.8],[-2.52,1.07],[-2.46,1.1],[-.9,1.08],[-.7,1.03],[1.05,1.01],[1.46,.98],[2,.93],[2.35,.85],[2.49,.73],[2.54,.52]],bot:[[-2.54,.27],[-2.38,.22],[-1.95,.19],[2.05,.19],[2.45,.2],[2.54,.27]],crease:[[-2.54,.8],[-1.4,.84],[1.56,.78],[2.54,.46]],
    belt:1.01,cab:[[-.98,1.06],[-.55,1.4],[-.3,1.46],[.05,1.47],[.45,1.41],[1.3,.98]],back:[0,.15,.96],wb:.875,wt:.63,
    dlo:[[-.72,1.08],[.95,1.03],[.45,1.34],[.05,1.4],[-.32,1.38]],panes:[[[-.36,1.09],[.85,1.06],[.43,1.315],[.05,1.375],[-.26,1.365]],[[-.64,1.1],[-.42,1.095],[-.36,1.32]]],
    mir:[.73,1.05],doors:[[-.42,.02],[.89,.1]],handles:[-.24],lamp:bigLamp,front:bigFront,tail:{lo:[[.7,.74],[.88,.74]],up:[[.7,1],[.88,1]],in:[[[.72,.8],[.86,.8]],[[.72,.86],[.86,.86]]],t:.5},rear:[[[[0,.29],[.66,.29]],[[0,.4],[.68,.4]],PL],[[[0,.55],[.68,.55]],[[0,.565],[.68,.565]],LN]],py:[.4,.78],stop:[-.62,1.41,.4],
    x:({k})=>{k.box(-1.78,1.115,0,1.44,.025,1.56,DK);if(!lite)for(const s of[-1,1])k.box(1.12,.62,s*.958,.045,.24,.015,BK);for(const s of[-1,1])k.box(-2.54,.3,s*.52,.06,.06,.12,CH);}});

  /* ---------- Small hatch, after the Toyota Corolla and Mazda3 ---------- */
  build({id:'hatch',...CARS.hatch,r:.32,wx:[1.32,-1.32],sill:.2,sh:.08,deck:.82,nose:.7,kf:.21,kr:.15,
    top:[[-2.185,.72],[-2.16,.9],[-2.08,1.02],[-1.4,1.02],[-.9,.99],[.95,.96],[1.3,.93],[1.72,.86],[2,.77],[2.13,.67],[2.185,.5]],bot:[[-2.185,.28],[-2.05,.23],[-1.7,.2],[1.75,.2],[2.12,.21],[2.185,.27]],crease:[[-2.185,.74],[-1.3,.78],[1.3,.7],[2.185,.44]],
    belt:.97,cab:[[-2.03,.99],[-1.72,1.3],[-1.6,1.385],[-.7,1.44],[-.05,1.445],[.42,1.38],[1.3,.94]],back:[0,.2,1],wb:.89,wt:.65,
    dlo:[[-1.5,1.06],[.92,.99],[.42,1.31],[-.05,1.375],[-.7,1.365],[-1.28,1.27]],panes:[[[-.28,1.045],[.82,1.02],[.4,1.29],[-.05,1.35],[-.3,1.35]],[[-1.02,1.065],[-.36,1.05],[-.37,1.35],[-.7,1.34],[-1.02,1.29]],[[-1.4,1.075],[-1.09,1.07],[-1.09,1.27],[-1.25,1.24]]],
    mir:[.72,1.01],doors:[[-.32,0],[.84,.1],[-.98,-.14]],handles:[-.18,-.94],
    lamp:{lo:[[.42,.61],[.84,.69]],up:[[.42,.675],[.82,.8]],in:[[[.52,.64],[.82,.715]],[[.52,.675],[.81,.765]]],t:.65},
    front:[[[[0,.27],[.6,.27]],[[0,.5],[.5,.5]],BK],[[[0,.57],[.42,.6]],[[0,.62],[.42,.665]],BK],[[[.68,.3],[.82,.32]],[[.68,.42],[.82,.44]],BK,.5]],
    tail:{lo:[[.44,.79],[.84,.8]],up:[[.44,.88],[.8,.97]],in:[[[.46,.81],[.6,.815]],[[.46,.85],[.6,.86]]],t:.55},rear:[[[[0,.3],[.68,.3]],[[0,.43],[.62,.43]],PL]],py:[.4,.7],stop:[-1.74,1.36,.4],
    x:({k})=>k.box(-1.62,1.37,0,.24,.035,1.14,W)});

  /* ---------- Medium SUV, after the Toyota RAV4 and Mazda CX-5: black plastic round the wheels and sills ---------- */
  build({id:'suv',...CARS.suv,r:.365,wx:[1.36,-1.3],sill:.27,sh:.09,deck:.82,nose:.7,kf:.18,kr:.12,clad:1,lip:.07,
    top:[[-2.3,.84],[-2.28,1.05],[-2.2,1.16],[-1.4,1.15],[-.9,1.12],[1,1.08],[1.35,1.06],[1.85,1.01],[2.12,.94],[2.25,.83],[2.3,.6]],bot:[[-2.3,.34],[-2.15,.29],[-1.8,.27],[1.8,.27],[2.2,.27],[2.3,.34]],crease:[[-2.3,.86],[-1.3,.92],[1.3,.84],[2.3,.54]],
    belt:1.1,cab:[[-2.18,1.12],[-1.95,1.42],[-1.8,1.56],[-.9,1.65],[-.1,1.655],[.4,1.58],[1.3,1.07]],back:[0,.15,1],wb:.89,wt:.68,
    dlo:[[-1.75,1.22],[.92,1.12],[.4,1.5],[-.1,1.58],[-.9,1.565],[-1.5,1.45]],panes:[[[-.3,1.19],[.82,1.155],[.38,1.475],[-.1,1.555],[-.32,1.55]],[[-1.12,1.215],[-.38,1.195],[-.39,1.55],[-.9,1.54],[-1.12,1.5]],[[-1.64,1.235],[-1.19,1.225],[-1.19,1.48],[-1.46,1.425]]],trim:1,
    mir:[.74,1.15],doors:[[-.35,0],[.84,.1],[-1.04,-.14]],handles:[-.2,-1.02],
    lamp:{lo:[[.42,.76],[.86,.82]],up:[[.42,.83],[.84,.93]],in:[[[.5,.785],[.82,.84]],[[.5,.82],[.82,.895]]],t:.6},
    front:[[[[0,.3],[.7,.3]],[[0,.44],[.74,.44]],PL],[[[0,.48],[.5,.48]],[[0,.62],[.58,.6]],BK],[[[0,.72],[.42,.75]],[[0,.79],[.42,.82]],BK],[[[0,.8],[.42,.83]],[[0,.815],[.42,.845]],CH,0,1,2,.004]],
    tail:{lo:[[.42,.92],[.88,.92]],up:[[.44,1.02],[.86,1.07]],in:[[[.46,.94],[.62,.94]],[[.46,.98],[.62,.985]]],t:.5},rear:[[[[0,.36],[.76,.36]],[[0,.55],[.78,.55]],PL],[[[0,.92],[.42,.92]],[[0,.945],[.42,.945]],CH,0,1,1]],py:[.52,.8],stop:[-1.99,1.545,.4],
    x:({k})=>{k.box(-1.83,1.55,0,.26,.035,1.22,W);if(!lite)for(const s of[-1,1])k.beam([-1.6,1.66,s*.6],[.1,1.69,s*.6],.035,SV);}});

  /* ---------- Raised station wagon, after the Subaru Outback: long low roof with heavy rails ---------- */
  build({id:'estate',...CARS.estate,r:.35,wx:[1.42,-1.32],sill:.27,sh:.085,deck:.82,nose:.7,kf:.18,kr:.13,clad:1,lip:.05,
    top:[[-2.41,.82],[-2.39,1.02],[-2.3,1.1],[-1.4,1.1],[-.9,1.07],[1,1.03],[1.4,1.01],[1.95,.96],[2.23,.89],[2.36,.79],[2.41,.58]],bot:[[-2.41,.34],[-2.25,.29],[-1.85,.27],[1.88,.27],[2.32,.27],[2.41,.34]],crease:[[-2.41,.82],[-1.3,.88],[1.4,.8],[2.41,.52]],
    belt:1.05,cab:[[-2.26,1.07],[-1.95,1.4],[-1.82,1.5],[-.9,1.575],[-.1,1.585],[.42,1.52],[1.34,1.02]],back:[0,.15,1],wb:.89,wt:.67,
    dlo:[[-1.86,1.14],[.96,1.07],[.42,1.44],[-.1,1.51],[-.9,1.5],[-1.68,1.4]],panes:[[[-.3,1.13],[.86,1.1],[.4,1.415],[-.1,1.485],[-.32,1.48]],[[-1.12,1.145],[-.38,1.135],[-.39,1.48],[-.9,1.47],[-1.12,1.45]],[[-1.76,1.16],[-1.19,1.15],[-1.19,1.435],[-1.62,1.375]]],trim:1,
    mir:[.76,1.1],doors:[[-.35,0],[.88,.1],[-1.04,-.14]],handles:[-.2,-1.02],
    lamp:{lo:[[.48,.72],[.87,.76]],up:[[.46,.82],[.85,.9]],in:[[[.55,.75],[.84,.785]],[[.55,.8],[.84,.86]]],t:.6},
    front:[[[[0,.3],[.5,.3]],[[0,.46],[.56,.46]],BK],[[[0,.6],[.36,.62]],[[0,.8],[.4,.79]],BK],[[[0,.69],[.4,.69]],[[0,.71],[.4,.71]],CH,0,1,2,.005],[[[.62,.32],[.84,.34]],[[.62,.52],[.84,.54]],PL,.5],[[[.68,.39],[.78,.39]],[[.68,.46],[.78,.46]],LT,.5,1,1,.024]],
    tail:{lo:[[.44,.88],[.87,.87]],up:[[.46,1],[.85,1.02]],in:[[[.48,.9],[.64,.9]],[[.48,.95],[.64,.95]]],t:.5},rear:[[[[0,.36],[.76,.36]],[[0,.54],[.78,.54]],PL]],py:[.52,.88],stop:[-1.99,1.485,.4],
    x:({k})=>{k.box(-1.84,1.49,0,.24,.035,1.18,W);for(const s of[-1,1]){k.beam([-1.5,1.62,s*.58],[.05,1.65,s*.58],.05,PL);if(!lite)for(const x of[-1.5,.05])k.box(x,1.55,s*.58,.22,.08,.05,PL);}}});

  /* ---------- Full-size four-wheel drive, after the Toyota LandCruiser 200: tall, square-shouldered, five windows a side, snorkel ---------- */
  const barsH=(y,z,n,h,c=CH)=>Array.from({length:n},(_,i)=>[[[0,y+i*h],[z,y+i*h]],[[0,y+i*h+.022],[z,y+i*h+.022]],c,0,1,2,.006]);
  build({id:'cruiser',...CARS.cruiser,r:.4,tw:.28,rim:.6,wx:[1.52,-1.33],sill:.4,sh:.09,deck:.84,tuck:.97,nose:.6,kf:.13,kr:.07,lip:.05,gap:.07,
    top:[[-2.49,1.1],[-2.48,1.22],[-2.42,1.28],[-1,1.27],[1.05,1.23],[1.4,1.22],[2.05,1.2],[2.35,1.16],[2.46,1.09],[2.49,.8]],bot:[[-2.49,.55],[-2.3,.48],[-1.95,.4],[2.05,.4],[2.4,.46],[2.49,.54]],crease:[[-2.49,.98],[-1.3,1.03],[1.5,1],[2.49,.68]],
    belt:1.24,cab:[[-2.42,1.27],[-2.24,1.72],[-2.1,1.83],[-1,1.875],[.1,1.87],[.48,1.79],[1.22,1.22]],back:[0,.08,.96],wb:.9,wt:.72,
    dlo:[[-2.12,1.32],[1,1.27],[.5,1.7],[.1,1.785],[-1,1.79],[-1.92,1.735]],panes:[[[-.18,1.33],[.9,1.305],[.47,1.675],[.1,1.76],[-.2,1.762]],[[-1,1.34],[-.26,1.335],[-.28,1.762],[-1,1.765]],[[-2.02,1.35],[-1.08,1.342],[-1.08,1.762],[-1.86,1.715]]],trim:1,
    mir:[.82,1.32],mc:W,doors:[[-.22,0],[.92,.08],[-.98,-.06]],handles:[-.08,-.86],hy:.15,
    lamp:{lo:[[.52,.92],[.94,.94]],up:[[.52,1.08],[.92,1.08]],in:[[[.56,.95],[.86,.96]],[[.56,1.05],[.86,1.05]]],t:.45},
    front:[[[[0,.86],[.48,.86]],[[0,1.09],[.5,1.09]],PL],...barsH(.89,.47,4,.05),[[[0,.62],[.62,.62]],[[0,.7],[.66,.7]],BK],[[[.7,.6],[.88,.62]],[[.7,.7],[.88,.72]],BK,.45]],
    tail:{lo:[[.52,1],[.95,1]],up:[[.54,1.18],[.94,1.18]],in:[[[.58,1.06],[.7,1.06]],[[.58,1.11],[.7,1.11]]],t:.45},rear:[[[[0,1.02],[.52,1.02]],[[0,1.05],[.52,1.05]],CH,0,1,1],[[[0,.62],[.84,.62]],[[0,.635],[.84,.635]],LN]],py:[.74,.92],stop:[-2.28,1.815,.4],
    x:({k})=>{k.box(-2.13,1.82,0,.22,.035,1.36,W);for(const s of[-1,1]){k.beam([-1.9,1.93,s*.62],[.15,1.93,s*.62],.045,PL);k.box(.08,.38,s*.93,1.9,.05,.16,PL);if(!lite)for(const x of[-1.9,.15])k.box(x,1.85,s*.62,.12,.08,.05,PL);}
      k.beam([1.28,1.2,.9],[.98,1.34,.88],.09,BK).beam([.98,1.34,.88],[.5,1.8,.76],.08,BK).box(.5,1.8,.76,.16,.2,.12,BK).box(-2.5,.5,0,.12,.08,.1,DK);}});

  /* ---------- Four-wheel drive with a spare wheel on the back door, after the Toyota LandCruiser Prado ---------- */
  build({id:'prado',...CARS.prado,L:4.78,r:.39,tw:.26,rim:.62,wx:[1.46,-1.33],sill:.38,sh:.09,deck:.83,tuck:.97,nose:.6,kf:.15,kr:.08,lip:.05,gap:.065,
    top:[[-2.39,1.1],[-2.38,1.19],[-2.32,1.24],[-1,1.22],[1,1.17],[1.35,1.16],[1.95,1.14],[2.24,1.09],[2.36,1.02],[2.39,.76]],bot:[[-2.39,.5],[-2.2,.44],[-1.9,.38],[1.95,.38],[2.3,.44],[2.39,.52]],crease:[[-2.39,.95],[-1.3,1],[1.46,.95],[2.39,.64]],
    belt:1.19,cab:[[-2.32,1.22],[-2.1,1.66],[-1.95,1.76],[-.95,1.82],[.02,1.815],[.42,1.735],[1.22,1.16]],back:[0,.1,.96],wb:.9,wt:.7,
    dlo:[[-1.78,1.27],[.94,1.21],[.44,1.65],[.02,1.735],[-.95,1.735],[-1.98,1.62]],panes:[[[-.24,1.275],[.84,1.25],[.41,1.625],[.02,1.71],[-.26,1.712]],[[-1.02,1.285],[-.32,1.277],[-.34,1.712],[-1.02,1.708]],[[-1.72,1.3],[-1.1,1.288],[-1.1,1.7],[-1.88,1.6]]],trim:1,
    mir:[.76,1.27],doors:[[-.28,0],[.86,.08],[-1,-.06]],handles:[-.14,-.9],hy:.15,
    lamp:{lo:[[.5,.88],[.9,.93]],up:[[.46,1.01],[.88,1.05]],in:[[[.58,.92],[.86,.955]],[[.56,.97],[.84,1.01]]],t:.55},
    front:[[[[0,.76],[.42,.76]],[[0,1.03],[.48,1.02]],BK],...Array.from({length:lite?0:5},(_,i)=>[[[.035+i*.09,.78],[.065+i*.09,.78]],[[.035+i*.09,1],[.065+i*.09,1]],CH,0,1,1,.006]),[[[0,.56],[.6,.56]],[[0,.63],[.72,.65]],BK]],
    tail:{lo:[[.72,.92],[.92,.92]],up:[[.7,1.22],[.86,1.2]],in:[[[.74,1.02],[.86,1.02]],[[.74,1.07],[.86,1.07]]],t:.4},rear:[[[[0,.6],[.8,.6]],[[0,.615],[.8,.615]],LN]],py:[.7,.8],noRearPlate:1,stop:[-2.14,1.75,.4],
    x:({k})=>{k.box(-1.98,1.75,0,.22,.035,1.28,W);k.add(new THREE.CylinderGeometry(.37,.38,.22,lite?12:20).rotateZ(Math.PI/2).translate(-2.5,1.1,-.12),W);if(!lite)k.add(new THREE.CylinderGeometry(.2,.21,.03,16).rotateZ(Math.PI/2).translate(-2.62,1.1,-.12),'#e4e7e8');k.box(-2.41,.72,.56,.02,.11,.34,'#dfe6ee');
      for(const s of[-1,1]){k.beam([-1.8,1.87,s*.6],[.05,1.87,s*.6],.045,PL);k.box(.06,.36,s*.88,1.85,.05,.16,PL);if(!lite)for(const x of[-1.8,.05])k.box(x,1.79,s*.6,.12,.08,.05,PL);}}});

  /* ---------- Dual-cab utes ---------- */
  const CAB={sill:.44,sh:.09,deck:.82,nose:.62,kf:.17,kr:.05,lip:.055,gap:.075,tw:.26,rim:.62,wb:.89,wt:.69,belt:1.19,
    crease:[[-2.68,.9],[-1.4,.98],[1.6,.92],[2.68,.62]],doors:[[-.2,0],[.98,.08],[-.98,-.02]],handles:[-.06,-.84],hy:.15,mir:[.86,1.26],
    cab:[[-1.06,1.2],[-.94,1.66],[-.8,1.74],[-.35,1.775],[.15,1.77],[.55,1.69],[1.34,1.16]],back:[0,.08,.95],
    dlo:[[-.9,1.27],[1.08,1.21],[.57,1.61],[.15,1.695],[-.35,1.7],[-.8,1.665]],panes:[[[-.16,1.275],[.98,1.25],[.54,1.585],[.15,1.67],[-.18,1.672]],[[-.84,1.285],[-.24,1.278],[-.26,1.673],[-.74,1.64]]]};
  const tub=k=>{k.box(-1.86,1.225,0,1.5,.03,1.58,DK);k.box(-1.09,.72,0,.03,.5,1.8,BK);},bumper=(k,x,c)=>{k.box(x,.5,0,.16,.15,1.62,c).box(x+.02,.44,0,.12,.07,1.1,DK);if(!lite)k.box(x-.08,.46,0,.14,.07,.08,DK);};
  /* after the Toyota HiLux: deep upswept lamps joined to a slim barred grille */
  const luxFront=[[[[0,.82],[.5,.83]],[[0,.98],[.5,.97]],'#33393e'],...barsH(.84,.5,lite?1:3,.045),[[[0,.54],[.56,.54]],[[0,.7],[.64,.68]],BK],[[[.7,.52],[.86,.55]],[[.7,.66],[.86,.7]],BK,.5]],luxLamp={lo:[[.48,.84],[.9,.95]],up:[[.48,.98],[.88,1.07]],in:[[[.54,.87],[.86,.965]],[[.54,.95],[.86,1.03]]],t:.6};
  const luxTop=[[1.05,1.16],[1.5,1.15],[2.12,1.11],[2.44,1.05],[2.61,.95],[2.665,.7]];
  build({id:'uteR',...CARS.uteR,...CAB,r:.385,wx:[1.64,-1.44],
    top:[[-2.665,1.14],[-2.65,1.2],[-2.6,1.215],[-1.12,1.215],[-1.08,1.19],...luxTop],bot:[[-2.665,.62],[-2.45,.56],[-2,.44],[2.12,.44],[2.55,.42],[2.665,.5]],lamp:luxLamp,front:luxFront,
    tail:{lo:[[.74,.78],[.93,.78]],up:[[.74,1.1],[.93,1.1]],in:[[[.77,.86],[.9,.86]],[[.77,.93],[.9,.93]]],t:.4},rear:[[[[0,1.04],[.13,1.04]],[[0,1.09],[.13,1.09]],BK,0,1,1]],py:[.5,.5],noRearPlate:1,stop:[-.98,1.7,.4],spoke:'#8f969b',
    x:({k})=>{tub(k);bumper(k,-2.7,'#30363a');k.box(-2.79,.53,0,.02,.1,.36,'#dfe6ee');for(const s of[-1,1]){k.box(.1,.42,s*.88,2,.05,.18,PL);k.beam([-1.2,1.25,s*.72],[-1.24,1.68,s*.6],.055,CH).beam([-1.24,1.66,s*.6],[-1.85,1.26,s*.72],.055,CH);}k.beam([-1.24,1.68,-.6],[-1.24,1.68,.6],.055,CH);}});
  /* after the Ford Ranger: flat upright nose, square lamps, chrome grille and a broad sports bar */
  build({id:'uteF',...CARS.uteF,...CAB,r:.395,wx:[1.72,-1.5],kf:.13,
    top:[[-2.68,1.16],[-2.665,1.23],[-2.62,1.245],[-1.12,1.245],[-1.08,1.19],[1.05,1.17],[1.5,1.17],[2.2,1.15],[2.53,1.11],[2.65,1.04],[2.68,.76]],bot:[[-2.68,.62],[-2.45,.56],[-2,.44],[2.2,.44],[2.58,.44],[2.68,.52]],
    lamp:{lo:[[.5,.88],[.92,.9]],up:[[.5,1.03],[.9,1.05]],in:[[[.55,.905],[.86,.92]],[[.55,1],[.86,1.015]]],t:.5},front:[[[[0,.8],[.44,.82]],[[0,1.04],[.5,1.02]],CH],[[[0,.83],[.4,.85]],[[0,.905],[.44,.91]],BK,0,1,2,.008],[[[0,.94],[.45,.94]],[[0,1.01],[.46,.995]],BK,0,1,2,.008],[[[0,.56],[.5,.56]],[[0,.7],[.56,.7]],BK],[[[.68,.58],[.84,.6]],[[.68,.7],[.84,.72]],BK,.45]],
    tail:{lo:[[.74,.8],[.93,.8]],up:[[.74,1.14],[.93,1.14]],in:[[[.77,.9],[.9,.9]],[[.77,.96],[.9,.96]]],t:.4},rear:[[[[0,1.06],[.13,1.06]],[[0,1.11],[.13,1.11]],BK,0,1,1]],py:[.6,.5],noRearPlate:1,stop:[-.98,1.7,.4],
    x:({k})=>{tub(k);k.box(-1.86,1.25,0,1.5,.03,1.58,DK);bumper(k,-2.72,CH);k.box(-2.81,.53,0,.02,.1,.36,'#dfe6ee');for(const s of[-1,1]){k.box(.12,.42,s*.88,2.05,.05,.18,SV);if(!lite)k.box(1.2,1.02,s*.925,.2,.1,.02,BK);k.beam([-1.14,1.28,s*.74],[-1.2,1.72,s*.62],.075,CH).beam([-1.2,1.7,s*.62],[-1.75,1.6,s*.65],.075,CH).beam([-1.75,1.6,s*.65],[-2.05,1.28,s*.74],.075,CH);}k.beam([-1.2,1.72,-.62],[-1.2,1.72,.62],.06,CH);}});
  /* the tradie's: the same cab on steel wheels with an alloy tray, ladder rack and tool boxes */
  const trade={id:'uteT',...CARS.uteT,...CAB,L:5.33,x0:-1.08,r:.385,wx:[1.64,-1.44],steel:1,mc:BK,hc:BK,top:[[-1.08,1.19],...luxTop],bot:[[-1.08,.44],[2.12,.44],[2.55,.42],[2.665,.5]],lamp:luxLamp,front:luxFront.filter(g=>g[2]!==CH),
    tail:{lo:[[.6,.62],[.9,.62]],up:[[.6,.74],[.9,.74]],t:0},tl:[-2.68,.64,.75,.13,.3],py:[.5,.6],noRearPlate:1,stop:[-1.08,1.7,.4],
    x:({k})=>{const A='#b6bdc1',B='#cdd3d6';k.box(-1.85,.62,0,1.6,.14,.8,DK).box(-1.9,.87,0,1.58,.07,1.88,A).box(-2.68,.94,0,.04,.27,1.86,B).box(-1.14,.94,0,.05,.8,1.78,'#8f979d');
      for(const s of[-1,1]){k.box(-1.9,.94,s*.925,1.56,.27,.035,B);if(!lite)for(const y of[1.02,1.12])k.box(-1.9,y,s*.945,1.54,.012,.01,'#8f979d');k.box(-1.44,.81,s*.8,.9,.03,.26,BK).box(-2.67,.6,s*.75,.06,.17,.36,DK).box(-2.7,.62,s*.75,.03,.13,.3,RD).box(-1.45,.97,s*.6,.55,.42,.5,'#a4abb0').box(-1.45,1.39,s*.6,.57,.03,.52,'#80888e');
        k.beam([-2.6,.95,s*.84],[-2.6,1.86,s*.78],.045,'#9aa2a7').beam([-2.62,1.86,s*.78],[.5,1.9,s*.7],.045,'#9aa2a7').beam([-1.15,1.7,s*.78],[-1.15,1.88,s*.78],.045,'#9aa2a7');}
      k.beam([-2.6,1.86,-.78],[-2.6,1.86,.78],.045,'#9aa2a7').beam([-1.15,1.87,-.78],[-1.15,1.87,.78],.045,'#9aa2a7').box(-2.69,.76,0,.02,.1,.36,'#dfe6ee');}};
  build(trade);
  // the terminal's own: with an amber beacon
  build({...trade,id:'ute',x:q=>{trade.x(q);q.k.box(.05,1.79,0,.18,.1,1.05,'#ff9d1e');}});
  return{V,lamps};
}
