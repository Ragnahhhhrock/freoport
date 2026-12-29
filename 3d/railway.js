/* The Fremantle Line in 3D: Transperth A-series and B-series cars, station platforms, approach ramps to the river bridge, overhead wiring and the level crossing.
   Car sizes: A-series 24.21 m long over couplers, 2.89 m wide, 3.70 m high; B-series 24.21 m and 2.91 m (published). Colours and fittings follow 2023-2026 photos; small details are estimated.
   Paths, heights and timetable are in /trains.js. */
export function makeRailway({THREE,K,GY,scene,lampAt}){
  const {Kit,M,vc,sign,glass}=K,RY=GY+.3,TR=TRAINS;
  const wheel=(k,x,z)=>k.add(new THREE.CylinderGeometry(.42,.42,.14,14).rotateX(Math.PI/2).translate(x,.42,z),'#2a2624');
  /* ---------- cars: x is along the car with the cab at +x, y = 0 is the top of the rail ---------- */
  function car(o){
    const k=new Kit(),g=new Kit(),B=o.t==='B',W=B?1.455:1.445,x0=-11.85,x1=o.cab?10.35:11.85,steel='#c6cbcc',rib='#a7adaf',green=B?'#2f8f6c':'#1f7455',roof=B?'#4e5659':'#a9afb0';
    // body shell, sill to roof
    const pf=[[W-.09,.95],[W,1.2],[W,2.98],[W-.05,3.22],[W-.3,3.5],[W-.85,3.66],[0,3.7]],pc=['#7b8386',steel,green,green,roof,roof];
    for(const s of[-1,1])for(let i=0;i<pf.length-1;i++)k.skin([[x0,pf[i][1],s*pf[i][0]],[x1,pf[i][1],s*pf[i][0]]],[[x0,pf[i+1][1],s*pf[i+1][0]],[x1,pf[i+1][1],s*pf[i+1][0]]],pc[i]);
    const end=x=>k.face([...pf.map(p=>[x,p[1],p[0]]),...pf.slice(0,-1).reverse().map(p=>[x,p[1],-p[0]])],'#33393c');end(x0);if(!o.cab)end(x1);
    k.box((x0+x1)/2,.93,0,x1-x0,.06,2*W-.2,'#3a4043');
    // fluted stainless sides below the windows
    for(let y=1.27;y<1.9;y+=.13)for(const s of[-1,1])k.box((x0+x1)/2,y,s*W,x1-x0-.1,.035,.03,rib);
    // two double doors a side, and the window bands between them
    const D=[-5.9,5.9],hw=.78,win=[[x0+.55,D[0]-hw-.35],[D[0]+hw+.35,D[1]-hw-.35],[D[1]+hw+.35,o.cab?9.75:x1-.55]];
    for(const s of[-1,1]){const z=s*(W+.012);
      for(const[a,b]of win){g.box((a+b)/2,1.98,z,b-a,.86,.03,'#ffffff');k.box((a+b)/2,1.93,s*W,b-a+.1,.05,.05,'#2a3033').box((a+b)/2,2.84,s*W,b-a+.1,.05,.05,'#2a3033');for(let x=a+1.75;x<b-.6;x+=1.75)k.box(x,1.98,z,.09,.86,.05,'#2a3033');}
      for(const d of D){k.box(d,1.08,s*(W+.005),hw*2,1.95,.03,B?'#c3c8c9':'#cdd1d1');for(const q of[-.39,.39])g.box(d+q,1.75,s*(W+.022),.5,1.02,.02,'#ffffff');k.box(d,1.08,s*(W+.03),.035,1.95,.02,'#3a4043');
        for(const e of[-1,1])k.box(d+e*(hw+.03),1.08,s*(W+.02),.07,1.95,.05,B?'#d3a52c':'#5d6568');k.box(d,1,s*(W+.06),hw*2+.1,.07,.14,'#2e3335');}
      k.box(8.6,1.45,s*(W+.02),1.1,.09,.02,green);}                                                                // operator's name strip
    // underframe, bogies on 17 m centres with 2.5 m wheelbase
    for(const[x,l,c]of[[-3.6,3,'#4a4f52'],[0,3.2,'#3c4144'],[3.6,2.6,'#515658']])k.box(x,.38,0,l,.56,2.3,c);
    for(const b of[-8.5,8.5])k.steer(b,0,b>0?1:0,b>0?0:1,()=>{k.box(b,.42,0,3.2,.34,1.9,'#3a3532');for(const s of[-1,1]){k.box(b,.5,s*.98,3.4,.26,.16,'#4b433e').cyl(b,.6,s*.9,.26,.3,'#24282a');for(const e of[-1.25,1.25])wheel(k,b+e,s*.6);}});
    // roof: air conditioners, and the pantograph on motor cars that carry one
    for(const x of B?[-4.2,4.2]:[-6.4,5.4]){k.box(x,3.62,0,3.5,.3,1.7,B?'#6b7376':'#8f9698').box(x,3.92,0,2.6,.05,1.2,'#454c4f');}
    if(o.panto){const x=B?-9.2:-1.2;k.box(x,3.66,0,2.2,.12,1.5,'#5b6265');for(const s of[-1,1])for(const e of[-.8,.8])k.cyl(x+e,3.76,s*.6,.07,.24,'#7a4a34',.05,8);
      for(const s of[-1,1]){k.beam([x-.8,4,s*.45],[x+.75,4.75,s*.32],.06,'#c0463a').beam([x+.75,4.75,s*.32],[x-.1,5.62,s*.4],.05,'#c0463a');}k.beam([x-.1,5.66,-.85],[x-.1,5.66,.85],.09,'#2b2f31').beam([x+.12,5.64,-.75],[x+.12,5.64,.75],.05,'#2b2f31').box(x+1.7,3.7,.5,.9,.25,.5,'#8d3f33');}
    // gangway and coupler at the inner end
    k.box(x0-.13,1.05,0,.26,2.3,1.35,'#23282a').box(x0-.12,.62,0,.5,.3,.36,'#22262a');
    if(o.cab){const wh='#eef0ee',dk='#141b21';
      if(!B){// A-series: upright white fibreglass cab, wide windscreen, red band below it
        const n=[[10.35,.95,W-.05],[11.62,.95,1.2],[11.86,1.55,1.3],[11.8,1.95,1.3],[11.42,3.12,1.22],[11.2,3.5,1.02],[10.9,3.72,.6]],r=[[10.35,.95],[10.35,.95],[10.35,1.55],[10.35,1.95],[10.35,3.12],[10.35,3.5],[10.35,3.72]],rz=[W-.05,W-.05,W,W,W-.03,W-.3,W-.85];
        for(const s of[-1,1])k.skin(n.map(p=>[p[0],p[1],s*p[2]]),r.map((p,i)=>[p[0],p[1],s*rz[i]]),wh);
        for(let i=1;i<n.length-1;i++)k.face([[n[i][0],n[i][1],n[i][2]],[n[i][0],n[i][1],-n[i][2]],[n[i+1][0],n[i+1][1],-n[i+1][2]],[n[i+1][0],n[i+1][1],n[i+1][2]]],wh);
        k.skin([[10.35,3.7,-.6],[10.35,3.7,.6]],[[10.9,3.72,-.6],[10.9,3.72,.6]],wh);
        const f=(y,o2=.02)=>11.8-(y-1.95)*.325+o2,pane=(y0,y1,z0,z1,c,Q=k)=>Q.face([[f(y0),y0,z0],[f(y0),y0,z1],[f(y1),y1,z1],[f(y1),y1,z0]],c);
        pane(2.02,2.98,-1.16,1.16,dk);k.face([[f(3.02),3.02,-.72],[f(3.02),3.02,.72],[f(3.12),3.12,.72],[f(3.12),3.12,-.72]],dk);
        k.box(11.86,1.6,0,.06,.27,2.56,'#c5272d');for(const s of[-1,1]){k.beam([11.84,1.73,s*1.3],[10.4,1.73,s*(W+.01)],.27,'#c5272d',.04);k.box(11.76,1.18,s*.86,.12,.24,.46,'#1c2226').box(11.83,1.21,s*.96,.03,.17,.2,'#fff6d8').box(11.83,1.21,s*.72,.03,.17,.16,'#a3222a');g.face([[10.45,2.05,s*(W+.012)],[11.3,2.05,s*1.355],[11.12,2.82,s*1.335],[10.45,2.82,s*(W+.002)]],'#ffffff');}
        k.box(11.5,.45,0,.5,.5,2.3,'#3a4043').box(11.98,.62,0,.5,.3,.36,'#22262a').box(10.75,3.72,0,.7,.16,.9,'#6b7376');
      }else{// B-series: raked white mask round a black windscreen, green swoosh, orange valance
        const n=[[11.35,.62,1.2],[11.82,.95,1.22],[11.9,1.45,1.28],[11.78,1.95,1.3],[11.3,3.1,1.24],[11.02,3.62,1.05],[10.6,3.82,.75]],rz=[W-.09,W-.05,W,W,W-.03,W-.3,W-.85],ry=[.95,.95,1.45,1.95,3.1,3.5,3.7];
        for(const s of[-1,1])k.skin(n.map(p=>[p[0],p[1],s*p[2]]),ry.map((y,i)=>[10.35,y,s*rz[i]]),wh);
        for(let i=0;i<n.length-1;i++)k.face([[n[i][0],n[i][1],n[i][2]],[n[i][0],n[i][1],-n[i][2]],[n[i+1][0],n[i+1][1],-n[i+1][2]],[n[i+1][0],n[i+1][1],n[i+1][2]]],i>=3?dk:wh);
        k.skin([[10.35,3.7,-.7],[10.35,3.7,.7]],[[10.6,3.82,-.75],[10.6,3.82,.75]],dk);
        for(const s of[-1,1]){k.beam([11.86,1.92,s*1.2],[11.02,3.66,s*1],.13,wh);k.face([[11.85,1.2,s*1.3],[11.8,1.95,s*1.33],[10.9,1.72,s*(W+.02)],[10.45,1.3,s*(W+.02)],[10.9,1.02,s*(W)]],'#1f9a5a');k.face([[11.86,1.5,s*1.315],[11.78,2,s*1.335],[11.2,1.86,s*(W-.01)],[11.25,1.6,s*(W-.0)]],'#7fcf5a');
          k.box(11.86,1.36,s*.98,.07,.34,.3,'#20262a').box(11.9,1.42,s*.98,.03,.18,.18,'#e9eef0').cyl(11.12,3.36,s*.8,.12,.16,'#ffe9b0');g.face([[10.45,2.05,s*(W+.012)],[11.35,2.05,s*1.355],[11.1,2.82,s*1.335],[10.45,2.82,s*(W+.002)]],'#ffffff');}
        k.box(11.17,3.27,0,.09,.2,1.05,'#3a2a12').box(11.55,.3,0,.55,.24,2.35,'#d2512b').box(11.98,.7,0,.5,.36,.5,'#22262a').box(9.6,3.7,0,1.6,.3,1.5,'#3f4649');
      }}
    return{k:k.geo(),g:g.geo()};}
  const cars={Ap:car({t:'A',cab:1,panto:1}),A:car({t:'A',cab:1}),Bc:car({t:'B',cab:1,panto:1}),Bm:car({t:'B'})};
  // which car body goes where: 2-car A-series sets back to back, 3-car B-series with a cab at each end. Index 0 is the Perth end.
  const shape=(f,i,n)=>f==='B'?(i===1?['Bm',0]:['Bc',i===0?0:1]):[i%2?'A':'Ap',i%2];

  /* ---------- fixed railway ---------- */
  const k=new Kit(),P2=(p,y)=>[p[0],y,p[1]],lamps=[];
  // ramps between the ground and the river bridge: walled embankment, with girder spans where a road passes underneath
  // no railing where the passenger and freight tracks run into each other
  const FR=FREIGHT,off=(R,p)=>{const q=TR.at(R,TR.near(R,p[0],p[1]));return Math.hypot(q[0]-p[0],q[1]-p[1]);};
  [...TR.ramps(),...FR.ramps()].forEach(S=>{const lap=S[0].one,y=s=>RY+s.h-(lap?.16:.14),free=p=>lap?off(TR.up,p)>2.3&&off(TR.down,p)>2.3:FR.dist(p[0],p[1])>2.3;
    for(let i=0;i<S.length-1;i++){const a=S[i],b=S[i+1];if(a.h<.05&&b.h<.05)continue;const op=a.open&&b.open,bot=op?(s=>y(s)-1.15):(()=>GY-.3);
      k.skin([P2(a.L,y(a)),P2(b.L,y(b))],[P2(a.R,y(a)),P2(b.R,y(b))],'#8a7f70');
      for(const e of['L','R']){k.skin([P2(a[e],y(a)+.1),P2(b[e],y(b)+.1)],[P2(a[e],bot(a)),P2(b[e],bot(b))],op?'#3f6f93':(i>>1)%2?'#b8ad95':'#b2a78f');const fr=(op||a.h>2.2)&&free(a[e])&&free(b[e]);if(fr)k.beam(P2(a[e],y(a)+1.15),P2(b[e],y(b)+1.15),.07,'#a4acae');if(fr)k.beam(P2(a[e],y(a)),P2(a[e],y(a)+1.15),.06,'#a4acae');}
      if(op)k.skin([P2(a.L,bot(a)),P2(b.L,bot(b))],[P2(a.R,bot(a)),P2(b.R,bot(b))],'#33566f');
      if(!op&&(a.open!==b.open||(i&&S[i-1].open&&a.open)||(S[i+2]&&S[i+2].open&&b.open))){for(const c of[a,b])if(c.open)k.face([P2(c.L,GY-.3),P2(c.R,GY-.3),P2(c.R,y(c)),P2(c.L,y(c))],'#a39c8b');}
      for(const e of lap?['q']:['q','w']){const dx=b[e][0]-a[e][0],dz=b[e][1]-a[e][1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,o=(p,v,h)=>[p[0]+nx*v,h,p[1]+nz*v];
        k.skin([o(a[e],-1.3,y(a)+.03),o(b[e],-1.3,y(b)+.03)],[o(a[e],1.3,y(a)+.03),o(b[e],1.3,y(b)+.03)],'#6d6054');for(const v of[-.6,.6])k.beam(o(a[e],v,y(a)+.08),o(b[e],v,y(b)+.08),.11,'#b9b1a5');}}});
  // overhead wiring: masts about every 50 m on the outside of both tracks, with contact and catenary wires
  {const R=TR.up,D=TR.down,wire='#2d3134',mast='#8d9598';let prev=null;const u0=30,skip=u=>u>TR.uS-4&&u<TR.uN+4;
    for(let u=u0;u<R.len-4;u+=48){const q=TR.pose(R,u),nd=TR.near(D,q.x,q.y),w=TR.pose(D,nd),nx=-Math.sin(q.a),ny=Math.cos(q.a),v=(w.x-q.x)*nx+(w.y-q.y)*ny,one=v<1.5,hq=RY+q.h,put=(d,e)=>{const x=q.x+nx*d,z=q.y+ny*d;if(TR.roadGap(x,z)<1||inBld(x,z)||FR.dist(x,z)<2.4)return null;k.beam([x,q.h>.4&&!one?hq-.6:GY,z],[x,hq+7.4,z],.26,mast);return[x,z];};
      const inPlat=q.x<366;if(!skip(u)){const a=put(-2.75,1),b=one?null:put(v+2.75,1);
        const arm=(m,t)=>{if(m)k.beam([m[0],hq+6.3,m[1]],[t[0],hq+6.3,t[1]],.09,mast).beam([m[0],hq+7.2,m[1]],[t[0],hq+6.35,t[1]],.05,mast);};const tq=[q.x,q.y],tw=[w.x,w.y];arm(a||b,tq);if(!one)arm(b||a,tw);}
      const cur={u,tq:[q.x,hq+5.72,q.y],tw:[w.x,RY+w.h+5.72,w.y],one};
      if(prev){for(let j=0;j<4;j++){const t0=j/4,t1=(j+1)/4,sag=t=>1.25-.75*4*t*(1-t);const pt=(RR,ua,ub,t)=>{const c=TR.pose(RR,ua+(ub-ua)*t);return[c.x,RY+c.h+5.72,c.y];};
          const A=pt(R,prev.u,u,t0),B=pt(R,prev.u,u,t1);k.beam(A,B,.035,wire).beam([A[0],A[1]+sag(t0),A[2]],[B[0],B[1]+sag(t1),B[2]],.035,wire).beam(B,[B[0],B[1]+sag(t1),B[2]],.02,wire);
          if(!one){const E=pt(D,prev.nd,nd,t0),F=pt(D,prev.nd,nd,t1);k.beam(E,F,.035,wire).beam([E[0],E[1]+sag(t0),E[2]],[F[0],F[1]+sag(t1),F[2]],.035,wire);}}}
      cur.nd=nd;prev=cur;}}
  // platforms: red brick paving, cream tactile strip and a yellow line, 1.1 m above the rail
  const PY=RY+1.08,slab=(p,edge)=>{const g=new THREE.ExtrudeGeometry(K.shapeOf([p.flat()]),{depth:PY-GY+.2,bevelEnabled:false});g.rotateX(-Math.PI/2);g.translate(0,GY-.2,0);k.add(g,'#a5655a');edge.forEach(([a,b,s])=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l*s,nz=(b[0]-a[0])/l*s,o=(q,d)=>[q[0]+nx*d,PY+.02,q[1]+nz*d];k.skin([o(a,.05),o(b,.05)],[o(a,.35),o(b,.35)],'#d9d4c6');k.skin([o(a,.75),o(b,.75)],[o(a,.9),o(b,.9)],'#e3b423');k.skin([o(a,.9),o(b,.9)],[o(a,1.5),o(b,1.5)],'#ddd2b4');});};
  // the edge follows the track, which drifts 0.7 m towards the Perth end, so trains clear it by the same gap all the way
  const FE=[122,200,240,280,320,361].map(x=>[x,RIDERS.FY(x)+1.62]);slab([...FE,[361,519.3],[230.5,519.3],[230.5,517.2],[122,517.2]],FE.slice(1).map((q,i)=>[FE[i],q,1]));
  // doorways from the platform into the station building
  for(const[x,z]of[[194,525.66],[134.4,526.96]])k.box(x,PY,z,3.5,3,.06,'#d9c9a6').box(x,PY,z-.05,3,2.75,.06,'#1f1c19');
  const NP=(()=>{const a=[],b=[];for(let d=-50;d<=50;d+=10){const q=TR.pose(TR.up,TR.info.nfU+d),nx=-Math.sin(q.a),ny=Math.cos(q.a),w=TR.at(TR.down,TR.near(TR.down,q.x,q.y)),v=(w[0]-q.x)*nx+(w[1]-q.y)*ny;a.push([q.x+nx*1.62,q.y+ny*1.62]);b.push([q.x+nx*(v-1.62),q.y+ny*(v-1.62)]);}return{a,b};})();
  slab([...NP.a,...NP.b.slice().reverse()],[]);for(let i=0;i<10;i++){for(const[L,s]of[[NP.a,1],[NP.b,-1]]){const a=L[i],b=L[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l*s,nz=(b[0]-a[0])/l*s,o=(q,d)=>[q[0]+nx*d,PY+.02,q[1]+nz*d];k.skin([o(a,.05),o(b,.05)],[o(a,.35),o(b,.35)],'#d9d4c6');k.skin([o(a,.75),o(b,.75)],[o(a,.9),o(b,.9)],'#e3b423');k.skin([o(a,.9),o(b,.9)],[o(a,1.5),o(b,1.5)],'#ddd2b4');}}
  // North Fremantle: a ramp off the Fremantle end of the platform, then a pedestrian crossing over the track from Perth
  {const Rn=RIDERS,X=Rn.NX,c=(d,o)=>Rn.nf(d,Rn.wid(d)/2+o),g=GY+.17,at=(p,y)=>[p[0],y,p[1]],e=X.end+.1,w=X.w0,p=(d,v,y)=>at(Rn.nf(d,v),y);
    k.skin([at(c(e,-1.35),PY),at(c(X.foot,-1.35),g)],[at(c(e,1.35),PY),at(c(X.foot,1.35),g)],'#b5aa9a');
    for(const s of[-1.35,1.35]){k.skin([at(c(e,s),PY),at(c(X.foot,s),g)],[at(c(e,s),GY-.2),at(c(X.foot,s),GY-.2)],'#9c9284').beam(at(c(e,s),PY+1),at(c(X.foot,s),g+1),.06,'#a4acae');for(let i=0;i<=4;i++){const d=e+(X.foot-e)*i/4,y=PY+(g-PY)*i/4;k.beam(at(c(d,s),y),at(c(d,s),y+1),.06,'#a4acae');}}
    const h=1.35,path=(v0,v1,y,col,q=h)=>k.skin([p(X.d-q,v0,y),p(X.d-q,v1,y)],[p(X.d+q,v0,y),p(X.d+q,v1,y)],col),m=w/2;
    k.skin([p(X.foot+.1,m-1.35,g-.01),p(X.d-h,m-1.35,g-.01)],[p(X.foot+.1,m+1.35,g-.01),p(X.d-h,m+1.35,g-.01)],'#b5aa9a');path(m+1.3,w-1.7,g-.01,'#b5aa9a');path(w+1.7,w+8,g-.01,'#b5aa9a');
    {const b=new Kit();for(const[v0,v1]of[[w-1.75,w-.84],[w-.58,w+.58],[w+.84,w+1.75]])b.skin([p(X.d-h,v0,GY+.33),p(X.d-h,v1,GY+.33)],[p(X.d+h,v0,GY+.33),p(X.d+h,v1,GY+.33)],'#8d877c');const bm=b.mesh(M('#fff',{vertexColors:true,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-14,polygonOffsetUnits:-42}));bm.castShadow=false;bm.renderOrder=11;scene.add(bm);} // rubber panels between and beside the rails
    path(w-2.3,w-1.75,g+.02,'#e3b423');path(w+1.75,w+2.3,g+.02,'#e3b423');
    for(const v of[w-2.1,w+2.1])for(const s of[-1,1]){const q=Rn.nf(X.d+s*1.65,v);k.cyl(q[0],GY,q[1],.05,1.15,'#e3b423');}lamps.push([...at(Rn.nf(X.d-1.7,w+2.6),PY+3),6]);{const q=Rn.nf(X.d-1.7,w+2.6);k.beam([q[0],GY,q[1]],[q[0],PY+3.1,q[1]],.1,'#6b7478');}}
  const mid=i=>[(NP.a[i][0]+NP.b[i][0])/2,(NP.a[i][1]+NP.b[i][1])/2],ang=Math.atan2(mid(9)[1]-mid(1)[1],mid(9)[0]-mid(1)[0]);
  // shelter, seats, lights and name boards
  const shelter=(x,z,a,L,w)=>{const c=Math.cos(a),s=Math.sin(a),o=(u,v,y)=>[x+c*u-s*v,y,z+s*u+c*v];k.box(x,PY+3,z,L,.16,w,'#d6dadb',-a);for(let u=-L/2+1;u<=L/2-1+.01;u+=(L-2)/3)k.beam(o(u,0,PY),o(u,0,PY+3),.16,'#5f686c');k.box(x,PY+.1,z,L*.5,2,.06,'#a9b9bf',-a);for(const u of[-L/4,L/4]){const q=o(u,.7,0);k.box(q[0],PY+.42,q[2],2,.08,.45,'#2f7a58',-a);}lamps.push([...o(0,0,PY+2.8),8]);};
  shelter(...mid(5),ang,14,4.6);for(const i of[1,3,7,9]){const m=mid(i);k.beam([m[0],PY,m[1]],[m[0],PY+4.6,m[1]],.12,'#6b7478').box(m[0],PY+4.6,m[1],1.6,.1,.3,'#d9dddd',-ang);lamps.push([m[0],PY+4.5,m[1],7]);}
  for(let x=250;x<360;x+=26){k.beam([x,PY,517.6],[x,PY+4.6,517.6],.12,'#6b7478').box(x,PY+4.6,517.6,1.6,.1,.3,'#d9dddd');lamps.push([x,PY+4.5,517.6,7]);}
  // buffer stop at the end of the platform road
  k.box(117.6,RY,512,.5,1.1,2.4,'#c9ccc9').box(118,RY+.55,512,.25,.35,2.5,'#c5272d');
  const board=(txt,x,z,a,w)=>{for(const f of[0,Math.PI]){const m=sign(txt,w,.62,'#ffffff',{bg:'#0f6b43'});m.position.set(x,PY+2.1,z);m.rotation.y=-a+f;m.translateZ(.06);scene.add(m);}for(const e of[-1,1])k.beam([x+Math.cos(a)*e*w*.42,PY,z+Math.sin(a)*e*w*.42],[x+Math.cos(a)*e*w*.42,PY+2.4,z+Math.sin(a)*e*w*.42],.08,'#6b7478');};
  board('Fremantle',300,517.6,0,3.4);board('North Fremantle',...mid(2),ang,4.6);board('North Fremantle',...mid(8),ang,4.6);
  {const m=k.mesh(M('#fff',{vertexColors:true,roughness:.82,side:THREE.DoubleSide}));scene.add(m);}
  lamps.forEach(l=>lampAt(l[0],l[1],l[2],l[3],'white',.85));
  /* ---------- level crossings: Peter Hughes Drive, and every other road that meets the freight line. Flashing lights and half booms ---------- */
  const booms=[],RD=GEO.road.filter(r=>r[0]>=2);
  function gates(X,g){const w=g?Math.min(g.w,15):7;let best=[0,1],bd=1e9;RD.forEach(r=>{const f=r[1];for(let j=2;j<f.length;j+=2){const ax=f[j-2],ay=f[j-1],dx=f[j]-ax,dy=f[j+1]-ay,l=Math.hypot(dx,dy)||1,t=Math.max(0,Math.min(1,((X.x-ax)*dx+(X.y-ay)*dy)/(l*l))),d=Math.hypot(X.x-ax-dx*t,X.y-ay-dy*t)+(l<9?3:0);if(d<bd){bd=d;best=[dx/l,dy/l];}}});
    const[ex,ey]=best;for(const s of[-1,1]){const hx=ex*s,hy=ey*s;let D=0,V=0;
      // the post stands on the left of the approach, clear of every road, building and track
      for(const d of g?[8,10.5,6.5,13]:[10.5]){for(const v of g?[w/2+1,w/2+1.8,w/2+3]:[4.3]){const x=X.x-hx*d+hy*v,z=X.y-hy*d-hx*v;if(!g||TR.roadGap(x,z)>.35&&FR.dist(x,z)>3&&!inBld(x,z)&&off(TR.up,[x,z])>3){D=d;V=v;break;}}if(D)break;}
      if(!D)continue;const x=X.x-hx*D+hy*V,z=X.y-hy*D-hx*V,pk=new Kit();pk.box(0,0,0,.5,1.1,.5,'#d5d9da').cyl(0,0,0,.09,3.4,'#cfd4d5').box(0,2.35,0,.12,.42,1.1,'#15191b').box(0,3.1,0,.06,.24,1.3,'#f2f2ee');const G=new THREE.Group();G.add(pk.mesh());
      const n=Math.max(5,Math.round((V+(w>9?w*.3:-.3))/.72)),ak=new Kit();for(let i=0;i<n;i++)ak.box(0,-.07,.5+i*.72,.09,.14,.72,i%2?'#f4f4f0':'#cf2b2b');ak.box(0,-.2,-.6,.3,.4,.6,'#7a8286');const arm=new THREE.Group();arm.position.y=1.15;arm.add(ak.mesh());G.add(arm);
      G.position.set(x,GY+.15,z);G.rotation.y=Math.atan2(-hy,hx);                                               // +z of the post points across the approach lane
      const v=new THREE.Vector3(0,0,1).applyAxisAngle(new THREE.Vector3(0,1,0),G.rotation.y),toRoad=(X.x-hx*D-x)*v.x+(X.y-hy*D-z)*v.z;if(toRoad<0)arm.rotation.y=Math.PI;const red=new THREE.MeshBasicMaterial({color:'#ff2a1c'}),li=[-1,1].map(e=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8).scale(.5,1,1),red);m.position.set(0,2.56,e*.34);m.visible=false;G.add(m);return m;});scene.add(G);booms.push({g,arm,x,z,hx,hy,q:1,li});}}
  gates(TR.XC,null);FR.XG.forEach(g=>{if(!g.shared)gates(g,g);});
  function crossing(shut,dt,t,dyn){for(const b of booms){const closed=shut(b.g);if(b.g&&b.g.on)b.q=0;b.q+=Math.max(-dt/6,Math.min(dt/6,(closed?0:1)-b.q));b.arm.rotation.x=-b.q*1.42;b.arm.rotation.order='YXZ';b.li.forEach((m,i)=>m.visible=closed&&(t*1.6%1<.5)===!!i);if(closed)for(const s of[-1,1])if((t*1.6%1<.5)===(s>0))dyn(b.x-b.hx*.15+b.hy*s*.38,GY+2.72,b.z-b.hy*.15-b.hx*s*.38,3.4,'red',1);}}
  /* open doors on the platform side of a standing train: the lit inside of the car, and the two leaves slid back along the outside. x along the car, z out from its middle, y = 0 at the rail */
  const way=new Kit(),leaf=new Kit();way.box(0,1.08,1.5,1.5,1.93,.02,'#8f9a9a').box(0,1.08,1.512,1.5,.75,.01,'#4d5a5c').box(0,2,1.512,1.2,.62,.01,'#c9dde4').box(0,2.8,1.512,1.5,.14,.01,'#fff6dc').box(.12,1.08,1.52,.05,1.93,.01,'#e3b423');
  leaf.box(0,1.08,1.555,.75,1.95,.05,'#cdd1d1').box(0,1.75,1.585,.5,1.02,.02,'#26343d').box(0,1.08,1.585,.06,1.95,.01,'#5d6568');
  return{cars,shape,crossing,RY,glass,door:{way:way.geo(),leaf:leaf.geo()}};
}
