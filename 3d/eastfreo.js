/* East Fremantle: the Left Bank (15 Riverside Road, built 1903 as a boatbuilder's house) and the Tradewinds Hotel (59 Canning Highway, the Plympton Hotel of 1897 with its 1980s wings).
   Plots are the surveyed OSM footprints, lined up over satellite pictures; fronts are modelled by eye from Street View (dates in tools/refs/SOURCES.md, "East Fremantle hotels"). Heights are estimates
   scaled off doors and people. Names are plain lettering, not logos.
   Each hotel has its own frame in metres. x runs left to right as seen from its main street (Riverside Road, Canning Highway), z comes out towards that street and the ground is y 0.
   The model's roads are wider than the real ones: the Tradewinds restaurant stands about 2 m back from its real line, and the Left Bank's fenced lawn narrows to the north.
   After any change run node tools/audit/eastfreo.js for low, medium and high; "bad" and "close" must be empty. */
export function makeEastFreo({small,THREE,K,root,put,at,light,text}){
  const D90=Math.PI/2,GL='#28323a';let seed=59;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  let b;
  /* ---------- lines of [x, z] points, left to right as seen from outside; d is metres out from the line ---------- */
  const nrm=(p,q)=>{const x=q[0]-p[0],z=q[1]-p[1],l=Math.hypot(x,z);return[-z/l,x/l];};
  const off=(P,d)=>P.map((p,i)=>{const m=i?nrm(P[i-1],p):nrm(p,P[1]),n=i<P.length-1?nrm(p,P[i+1]):m,k=1+m[0]*n[0]+m[1]*n[1];return[p[0]+(m[0]+n[0])*d/k,p[1]+(m[1]+n[1])*d/k];});
  const band=(A,ya,B,yb,c,m)=>{for(let i=0;i<A.length-1;i++)b.face([[A[i][0],ya,A[i][1]],[A[i+1][0],ya,A[i+1][1]],[B[i+1][0],yb,B[i+1][1]],[B[i][0],yb,B[i][1]]],c,m);};
  const each=(P,fn)=>{for(let i=0;i<P.length-1;i++)fn(b.wall(P[i],P[i+1]),i);};
  const steps=(P,s)=>{const o=[];for(let i=0;i<P.length-1;i++){const l=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]),n=Math.max(1,Math.round(l/s));for(let k=0;k<n;k++)o.push([P[i][0]+(P[i+1][0]-P[i][0])*k/n,P[i][1]+(P[i+1][1]-P[i][1])*k/n]);}o.push(P[P.length-1]);return o;};
  const plant=(k,x,z,r,h,y)=>{const p=at(b,x,y||0,z);K.plant(k,p.x,p.z,r,h,p.y);};
  /* ---------- furniture ---------- */
  const picnic=(x,z,c,ry=0,l=1.9)=>{const f=b.sub(x,0,z,ry);f.bx(-l/2,l/2,.7,.76,-.36,.36,c,'board');for(const s of[-.66,.66])f.bx(-l/2,l/2,.42,.47,s-.13,s+.13,c,'board');for(const s of[-l*.34,l*.34])f.beam([s,0,-.6],[s,.7,.1],.07,c).beam([s,0,.6],[s,.7,-.1],.07,c).bx(s-.03,s+.03,.36,.42,-.76,.76,c);};
  const brolly=(x,z,c,r=1.4,y=2.15,pole='#33383b')=>{b.cyl(x,y+.14,z,r,.5,c,.05,8).cyl(x,y,z,r*.985,.15,c,r,8).cyl(x,0,z,.028,y+.75,pole,.028,6);};
  const shut=(x,z,a,c,h=2.5)=>{for(let i=0;i<7;i++)b.cyl(x,.75+i*.24,z,.17-i*.018,.24,i%2?a:c,.155-i*.018,7);b.cyl(x,0,z,.03,h,'#555b5e',.03,6);};
  const door=(f,x,c,w=1,h=2.2,z=0)=>f.bx(x-w/2,x+w/2,0,h,z+.02,z+.1,c).bx(x-w/2+.12,x+w/2-.12,.45,h-.12,z+.1,z+.12,GL,'glass');

  /* ================= The Left Bank: two storeys, limestone below and red brick above, a green verandah on both floors round three sides, red iron roof ================= */
  b=root(2215,777,Math.atan2(.64,-.768));
  {const GN='#1f4a39',G2='#2c5f4a',BR='#97442f',CR='#d6c08a',LS='#d3bf91',RB='#c9b695',RF='#cc5a4c',BL='#3f56a6',TB='#6b3f2c',Y1=3.6,EV=6.45,H=7.2;
   /* -- walls -- */
   const X0=4.6,X1=16.8,Z0=-2.5;b.bx(X0,X1,0,Y1,-12.5,Z0,LS,'conc').bx(X0,X1,Y1,H,-12.5,Z0,BR,'brick');                               // front rooms
   b.bx(2,11,0,H,-12.6,-6.6,RB,'lime');                                                                                            // stone gabled wing at the north end
   b.bx(2,23.7,0,Y1,-19.8,-12.4,RB,'lime').bx(2,23.7,Y1,H,-19.8,-12.4,BR,'brick').bx(X1,23.7,0,Y1,-12.4,-10.6,LS,'conc').bx(X1,23.7,Y1,H,-12.4,-10.6,BR,'brick');
   /* quoins: blocks of alternate length up an edge at x */
   const quoin=(f,x,y0,y1,c,m,s=0,z=.05)=>{const n=Math.round((y1-y0)/.3),h=(y1-y0)/n;for(let i=0;i<n;i++){const w=i%2?.24:.38;f.bx(s>0?x:x-w,s<0?x:x+w,y0+i*h,y0+i*h+h-.015,-.02,z,c,m);}};
   const front=b.wall([X0,Z0],[X1,Z0]),north=b.wall([X0,-6.6],[X0,Z0]),south=b.wall([X1,Z0],[X1,-10.6]),rear=b.wall([X1,-10.6],[23.7,-10.6]),gab=b.wall([2,-12.6],[2,-6.6]);
   for(const f of[front,north,south,rear]){quoin(f,0,0,Y1,BR,'brick',1);quoin(f,f.L,0,Y1,BR,'brick',-1);quoin(f,0,Y1,H,CR,'conc',1);quoin(f,f.L,Y1,H,CR,'conc',-1);}
   /* pairs of blue french doors with a light over, in quoined surrounds */
   const pair=(f,x,y,s,m,w=1.25,h=2.15)=>{for(const k of[-1,1])quoin(f,x+k*w/2,y,y+h+.55,s,m,k);f.bx(x-w/2-.36,x+w/2+.36,y+h+.55,y+h+.8,0,.06,s,m).bx(x-w/2,x+w/2,y,y+h+.55,.01,.06,BL).bx(x-w/2+.1,x+w/2-.1,y+h+.08,y+h+.45,.06,.08,GL,'glass');for(const k of[-1,1])f.bx(x+k*w/4-w/4+.09,x+k*w/4+w/4-.09,y+.75,y+h-.1,.06,.08,GL,'glass').bx(x+k*w/4-w/4+.1,x+k*w/4+w/4-.1,y+.12,y+.6,.06,.085,'#4c64b6');};
   for(const x of[1.6,4.8,7.8,10.6])pair(front,x,Y1,CR,'conc');pair(front,1.3,.12,BR,'brick',1.1);pair(front,7.3,.12,BR,'brick',1.3);
   const bar=(x,s)=>{for(const k of[-1,1])quoin(front,x+k*.7,.9,2.95,BR,'brick',k);front.bx(x-1.05,x+1.05,2.95,3.2,0,.06,BR,'brick').bx(x-.7,x+.7,.95,2.95,.01,.06,BL).bx(x-.6,x+.6,1.05,2.85,.06,.08,GL,'glass').bx(x-.04,x+.04,.95,2.95,.07,.1,BL).bx(x-1,x+1,.78,.95,0,.2,CR);text(front,s,x,2.55,.12,1.1,.42,'#ff5a48',{lit:1.4});};bar(4.4,'CAFE');bar(10.3,'BAR');
   pair(north,2.05,Y1,CR,'conc');pair(south,2.6,Y1,CR,'conc');pair(south,2.6,.12,BR,'brick');pair(south,6,.12,BR,'brick');for(const y of[.9,Y1+.9])rear.open(3.6,y,1.2,1.6,'rect',{s:y<2?BR:CR,sw:.2,f:BL,bars:[1,1]});
   /* the gabled wing: brick dressings, two narrow sashes, a round vent, green bargeboards with a fretwork apron and a finial */
   quoin(gab,0,0,H,BR,'brick',1);quoin(gab,6,0,H,BR,'brick',-1);gab.bx(0,6,Y1-.15,Y1+.12,0,.05,BR,'brick').bx(1.5,4.5,Y1+.62,Y1+.82,0,.1,BR,'brick').bx(1.5,4.5,H-.55,H-.3,0,.06,BR,'brick');
   for(const x of[2.35,3.65]){for(const k of[-1,1])quoin(gab,x+k*.36,Y1+.82,H-.55,BR,'brick',k);gab.bx(x-.36,x+.36,Y1+.82,H-.55,.01,.05,'#e8e2d2').bx(x-.27,x+.27,Y1+.92,H-.65,.05,.07,'#2b3350','glass').bx(x-.3,x+.3,5.5,5.57,.06,.1,'#e8e2d2');}
   const vent=(f,x,y,s,m)=>{const q=f.sub(x,y,0);const r=new THREE.Shape();r.absarc(0,0,.62,0,Math.PI*2);const o=new THREE.Path();o.absarc(0,0,.36,0,Math.PI*2);r.holes.push(o);q.ext(r,0,.08,s,m,14);const g=new THREE.Shape();g.absarc(0,0,.38,0,Math.PI*2);q.ext(g,0,.03,'#23272b',undefined,14);for(let i=-2;i<3;i++)q.bx(-.33,.33,i*.13-.02,i*.13+.03,.03,.07,'#4a4f4f');};
   const barge=(f,x,w,y,rise,z)=>{const h=w/2+.35,k=rise/(w/2),y0=y-.35*k;for(const s of[-1,1])f.beam([x+s*h,y0,z],[x,y+rise+.02,z],.09,GN,.26);f.ext([[x-.95,y+rise-.95*k],[x+.95,y+rise-.95*k],[x,y+rise-.1]],z-.04,.05,BL);for(let i=-2;i<3;i++)f.bx(x+i*.3-.03,x+i*.3+.03,y+rise-.95*k,y+rise-.12-Math.abs(i)*.3*k,z,z+.04,'#dfe6ea');f.bx(x-1,x+1,y+rise-.95*k-.06,y+rise-.95*k+.04,z-.06,z+.06,GN).bx(x-.05,x+.05,y+rise-1.25*k,y+rise+.9,z-.05,z+.05,GN);};
   vent(gab,3,H+.75,BR,'brick');b.gable(2,11,-12.6,-6.6,H,3,RF,{wall:RB,wm:'lime',ov:.35,end:.3,fascia:GN});barge(gab,3,6,H,3,.34);
   {const x=10;front.ext([[x-2.25,H-.1],[x+2.25,H-.1],[x,H+2.15]],-.4,.42,BR,'brick');vent(front.sub(0,0,.02),x,H+.72,CR,'conc');b.sub(X0+x,0,0,D90).gable(2.5,9,-2.25,2.25,H,2.25,RF,{ov:.3,end:.3,fascia:GN});barge(front,x,4.5,H,2.25,.34);}
   /* -- roofs -- */
   b.hip(X0,X1,-13,Z0,H,3.05,RF,{ov:.3,fascia:GN}).hip(2,23.7,-19.8,-11.6,H,2.85,RF,{ov:.2,fascia:GN}).hip(17.2,23.7,-19.6,-10.6,H+.02,2.4,RF,{ov:.2,fascia:GN});
   {const c=b.sub(7,0,-6.8);c.bx(-.55,.55,H,11.2,-.4,.4,BR,'brick').bx(-.65,.65,10.4,10.55,-.5,.5,BR,'brick').bx(-.7,.7,11.05,11.35,-.55,.55,CR);for(const x of[-.35,.35])c.cyl(x,11.35,0,.16,.45,CR,.2,8);}
   b.bx(13.4,15.4,9.2,10.3,-16.4,-15,'#c3c9ca').bx(15.8,16.9,9,10,-16.8,-15.4,'#aeb5b7').cyl(11.6,9.2,-15.6,.3,1.2,'#b9bfc1',.3,10).cyl(18.8,9,-17.5,.25,.9,'#b9bfc1',.25,10);b.cyl(5.6,9.5,-10.4,.025,3.4,'#8b9192',.025,5);
   /* -- verandah, two storeys, bullnosed iron over the top one -- */
   const V=[[2.2,-6.5],[2.2,-.1],[19.2,-.1],[19.2,-10.4]],I=[[X0,-6.5],[X0,Z0],[X1,Z0],[X1,-10.4]],mix=t=>I.map((p,i)=>[p[0]+(V[i][0]-p[0])*t,p[1]+(V[i][1]-p[1])*t]);
   b.prism([...V,...I.slice().reverse()],Y1-.16,Y1,'#7a6a55','board');b.prism([...V,...I.slice().reverse()],0,.12,'#8d8272','conc');band(V,Y1-.42,V,Y1+.02,GN);
   {const pr=[[0,H+.1],[.35,H-.1],[.7,H-.34],[.9,H-.54],[1,EV]];for(let i=0;i<4;i++)band(mix(pr[i+1][0]),pr[i+1][1],mix(pr[i][0]),pr[i][1],RF,'corr');const e=off(V,.06);each(e,f=>f.bx(0,f.L,EV-.14,EV+.03,-.06,.05,GN));band(mix(1),EV,mix(0),EV+.25,'#5b6157');}
   for(const i of[0,3])b.face([[V[i][0],EV,V[i][1]],[V[i][0],EV-.6,V[i][1]],[I[i][0],EV-.6,I[i][1]],[I[i][0],H+.1,I[i][1]]],GN);
   const PS=steps(V,2.45);PS.forEach(([x,z])=>b.bx(x-.06,x+.06,0,Y1-.4,z-.06,z+.06,GN).bx(x-.055,x+.055,Y1,EV,z-.055,z+.055,GN));
   each(V,(f,s)=>{const L=f.L,n=Math.max(1,Math.round(L/2.45)),w=L/n;f.bx(0,L,Y1+.98,Y1+1.05,-.05,.05,GN).bx(0,L,Y1+.84,Y1+.87,-.02,.02,G2).bx(0,L,Y1+.1,Y1+.14,-.02,.02,G2);
     /* cast-iron panels: crossed scrolls close enough to read as lace */
     const g=small?.5:.26,N=Math.round(L/g);for(let i=0;i<N;i++){const x=i*L/N,e=(i+1)*L/N;f.beam([x,Y1+.14,0],[e,Y1+.84,0],.03,G2,.03).beam([e,Y1+.14,0],[x,Y1+.84,0],.03,G2,.03);if(!small)f.beam([x,Y1+.49,0],[(x+e)/2,Y1+.84,0],.025,G2,.02).beam([(x+e)/2,Y1+.14,0],[e,Y1+.49,0],.025,G2,.02);}
     for(let i=0;i<n;i++)for(const y of[Y1-.42,EV-.14])for(const[x,k]of[[i*w,1],[(i+1)*w,-1]])f.beam([x,y-.42,0],[x+k*.42,y,0],.05,GN);
     if(s<2)for(let x=.7;x<L-.4;x+=1.2){f.dome(x,Y1+.5,.17,.24,-.2,'#8a6238',8);for(let k=0;k<(small?3:6);k++)f.put(new THREE.IcosahedronGeometry(.075+rnd()*.05,0).translate(x-.2+k*(small?.2:.08),Y1+.58+rnd()*.1,.17+rnd()*.14-.05),['#c2356f','#d9548c','#efe6ea','#5d8a45','#7a4aa3'][Math.floor(rnd()*5)]);}
     // dark roll-down blinds round the north corner, clear ones at the south
     if(s===0)f.bx(.1,L-.1,Y1+1.1,EV-.15,-.05,-.03,'#24282a');if(s===1)f.bx(.1,w-.1,Y1+1.5,EV-.15,-.05,-.03,'#24282a');});
   for(let x=3.4;x<19;x+=3)light(b,x,3,-1.2,5);for(const x of[6,11,16])light(b,x,6,-1.2,5);light(b,1.6,3,-.2,4);
   /* -- paved terrace behind a rubble wall, running on under a green pergola to the car park -- */
   const wall=(p,q,h=.92)=>{const f=b.wall(p,q);f.bx(0,f.L,0,h,-.36,0,'#c2ab80','lime').bx(-.02,f.L+.02,h,h+.08,-.4,.04,'#cbb78f');};
   b.bx(3.4,30.4,0,.1,-.1,1.5,'#a49a88','conc').bx(19.2,30.4,0,.1,-9.4,-.1,'#a49a88','conc');wall([3.4,1.6],[11,1.6]);wall([12.7,1.6],[17.2,1.6]);wall([18.6,1.6],[30.4,1.6]);wall([30.4,1.6],[30.4,-9.4]);
   for(const x of[10.7,13,16.9])b.lathe(x,1,1.42,[[.12,0],[.14,.06],[.09,.12],[.26,.3],[.3,.42],[.26,.42]],'#b9a583',10).ball(x,1.5,1.42,.24,'#5d8a45',.8,8);
   for(const x of[20,23.4,26.8,30])for(const z of[1.2,-3.6,-8.8])b.bx(x-.07,x+.07,0,2.8,z-.07,z+.07,GN);for(const z of[1.2,-3.6,-8.8])b.bx(19.6,30.2,2.8,3,z-.06,z+.06,GN);for(let x=20;x<30.2;x+=small?1.7:.85)b.bx(x-.035,x+.035,3,3.12,-9,1.3,G2);
   for(const[x,z,r]of[[21,1,.5],[24.8,.9,.6],[28.6,.9,.55],[29.8,-4,.6],[29.7,-8,.6],[25,-8.7,.55]])for(let k=0;k<(small?2:5);k++)b.put(new THREE.IcosahedronGeometry(r*(.5+rnd()*.4),1).scale(1.5,.5,1).translate(x+(rnd()-.5)*1.4,3.15+rnd()*.15,z+(rnd()-.5)*.5),['#4f7340','#5f8449','#446638'][k%3]);
   b.bx(30.12,30.16,1,2.75,-9.2,1.1,'#b9c4c6');for(const x of[21.7,25.1,28.4])for(const z of[-.9,-2.4,-5.4,-7.4])if(!(x<23&&z<-3))picnic(x,z,TB);
   b.pyr(21.4,2.65,-5.6,3.6,1.5,'#3f6fb0','plain',.1).bx(19.6,23.2,2.45,2.68,-7.4,-3.8,'#eef0ee');for(const x of[19.7,23.1])for(const z of[-7.3,-3.9])b.cyl(x,0,z,.04,2.5,'#d7dada',.04,6);
   for(const x of[20.4,23.8,27.2,29.9]){b.cyl(x,3,1.2,.03,2.3,'#d3d8d9',.03,6).ball(x+.8,3.25,1.2,.2,'#f4f3ec',1,10);b.face([[x,5.2,1.2],[x+.7,4.95,1.3],[x+.62,3.6,1.28],[x,3.8,1.2]],'#e9edf0');for(let k=0;k<3;k++)b.face([[x,4.9-k*.4,1.215],[x+.66,4.68-k*.4,1.31],[x+.65,4.5-k*.4,1.31],[x,4.72-k*.4,1.215]],'#2f4f93');}
   b.bx(24.6,26.8,3.2,3.75,1.3,1.36,'#2f4f93');text(b,'THE LEFT BANK',25.7,3.48,1.38,2.05,.4,'#ffffff');for(const[x,z]of[[22,-1.6],[26,-1.6],[26,-6],[29,-6]])light(b,x,2.6,z,6);
   /* the raised garden behind, with its shade sails */
   b.prism([[24,-10.6],[31.4,-10.2],[31.6,-19.2],[24,-19.6]],0,1.1,'#bda780','lime');b.prism([[24.2,-10.8],[31.2,-10.4],[31.4,-19],[24.2,-19.4]],1.1,1.16,'#9c917e','conc');
   for(let i=0;i<6;i++)b.bx(29.4,31,0,1.1-i*.18,-10.2+i*.13-.05,-10.2+(i+1)*.13,'#b7a27c','lime');
   for(const[x,z,h]of[[24.3,-11,5.2],[31,-10.9,4],[30.9,-18.8,5],[24.4,-19,4.2],[27.8,-14.8,3.6]])b.cyl(x,1.1,z,.06,h-1,'#3d4547',.05,7);
   const sail=(P,c)=>{const n=6,[p,q,r,s]=P,R=[];for(let i=0;i<=n;i++){const u=i/n,w=[];for(let j=0;j<=n;j++){const v=j/n,e=1-.13*(Math.sin(u*Math.PI)*Math.pow(2*v-1,4)+Math.sin(v*Math.PI)*Math.pow(2*u-1,4)),B=k=>(p[k]*(1-u)+q[k]*u)*(1-v)+(s[k]*(1-u)+r[k]*u)*v,M=k=>(p[k]+q[k]+r[k]+s[k])/4;w.push([M(0)+(B(0)-M(0))*e,B(1)-.25*Math.sin(u*Math.PI)*Math.sin(v*Math.PI),M(2)+(B(2)-M(2))*e]);}R.push(w);}b.mesh(R,c);};
   sail([[24.3,5.1,-11],[31,4,-10.9],[27.8,3.6,-14.8],[24.4,4.2,-15.6]],'#3a68ad');sail([[27.6,3.7,-14.4],[31,4.2,-12.4],[30.9,4.9,-18.8],[24.4,4.1,-19]],'#eceae2');
   for(const[x,z]of[[26,-13],[28.8,-12.6],[26,-16.8],[29,-16.6]]){const k=b;b=b.sub(0,1.16,0);picnic(x,z,TB);b=k;}
   /* cold store and bins at the north end */
   b.bx(.5,1.9,0,2.35,-6.4,-1.9,'#23503d','corr').bx(.4,2,2.35,2.45,-6.5,-1.8,GN);for(const z of[-1.2,-.3])b.bx(.7,1.6,.12,1.1,z-.36,z+.36,'#2c4a3d').bx(.66,1.66,1.1,1.2,z-.4,z+.4,'#c4322c');
   /* -- the lawn on Riverside Road: green pickets, tall posts with a string of lights, picnic tables under cream umbrellas and three Norfolk Island pines -- */
   const ZF=x=>1.96+.241*x,F=[[4.2,ZF(4.2)],[30.4,ZF(30.4)]];{const f=b.wall(...F),L=f.L,n=Math.round(L/(small?.36:.16));f.bx(0,L,.86,.92,-.025,.025,G2).bx(0,L,.14,.2,-.025,.025,G2);for(let i=0;i<=n;i++)f.bx(i*L/n-.012,i*L/n+.012,.05,1.02,-.012,.012,G2);for(let i=0;i<=12;i++)f.bx(i*L/12-.05,i*L/12+.05,0,1.1,-.05,.05,GN);
    for(let i=0;i<=4;i++){const x=.1+i*(L-.2)/4;f.bx(x-.08,x+.08,0,3.3,-.08,.08,G2);if(i<4){const e=x+(L-.2)/4;for(let k=0;k<8;k++){const u=k/8,v=(k+1)/8,y=t=>3.2-1.8*t*(1-t);f.beam([x+(e-x)*u,y(u),0],[x+(e-x)*v,y(v),0],.015,'#2a2d2e');if(!small)f.ball(x+(e-x)*v,y(v)-.07,0,.045,'#fff2cf',1,5);}light(f,(x+e)/2,2.7,0,4,'warm',.6);}}}
   {const f=b.wall([30.4,ZF(30.4)],[30.4,2.2]),n=Math.round(f.L/.3);f.bx(0,f.L,.86,.92,-.02,.02,G2);for(let i=0;i<=n;i++)f.bx(i*f.L/n-.012,i*f.L/n+.012,.05,1.02,-.012,.012,G2);}
   b.prism([[3.6,1.62],[30.3,1.62],[30.3,ZF(30.3)-.05],[3.6,ZF(3.6)-.05]],0,.05,'#b8ac96','conc');
   for(const x of[10.2,12.8,17.9,20.8,23.2,28.6]){const z=(1.6+ZF(x))/2;picnic(x,z,TB,0,1.8);brolly(x,z,'#ece6d8',1.35);}for(const x of[23.2,28.4])picnic(x,ZF(x)-1.1,TB,0,1.8);
   for(const[x,z,r,h]of[[7.2,2.75,2.7,12],[15.3,4.6,3.7,15],[25.9,6.3,3.9,14]]){b.cyl(x,0,z,.44,6.6,'#7b6656',.33,9);plant('norfolk',x,z,r,h,5.6);} // bare below, as the real ones are
   plant('shrub',29.8,-9.9,.7,1.1);put(b,'The Left Bank');
   /* the big plane over the garden; the mapped trees along the road were guesses, and the pines stand there */
   const T=[[2192.3,789.2],[2188.8,790.4],[2201.6,783.9]];(K.replant=K.replant||[]).push((k,x,z)=>T.some(q=>Math.hypot(q[0]-x,q[1]-z)<1)?null:Math.hypot(x-2192.6,z-800.9)<1?'streetplane':k);}

  /* ================= Tradewinds Hotel ================= */
  b=root(1952,956,Math.atan2(-.757,-.654));
  {const W='#f4f4f0',W2='#e4e6e4',DG='#4b5359',RF='#e6e9e8',LS='#cdb992',PV='#bdb6a8',ST='#6f7b84',TB='#94785a',gl={g:GL,gm:'glass'};
   /* -- shared parts -- */
   const rail=(f,x0,x1,y,h=1)=>{f.bx(x0,x1,y+h-.05,y+h+.02,-.04,.04,W).bx(x0,x1,y+.1,y+.15,-.025,.025,W);const n=Math.max(1,Math.round((x1-x0)/(small?.6:.24)));for(let i=1;i<n;i++){const x=x0+(x1-x0)*i/n;f.bx(x-.018,x+.018,y+.15,y+h-.05,-.018,.018,W);}};
   /* flat sawn balusters with a waist, as on the old verandahs */
   const vase=(f,x0,x1,y)=>{f.bx(x0,x1,y+.93,y+1.02,-.07,.07,W).bx(x0,x1,y+.08,y+.16,-.05,.05,W);const n=Math.max(1,Math.round((x1-x0)/(small?.5:.27)));for(let i=0;i<n;i++){const x=x0+(x1-x0)*(i+.5)/n;if(small)f.bx(x-.09,x+.09,y+.16,y+.93,-.02,.02,W);else f.ext([[x-.05,y+.16],[x+.05,y+.16],[x+.1,y+.36],[x+.035,y+.6],[x+.08,y+.76],[x+.05,y+.93],[x-.05,y+.93],[x-.08,y+.76],[x-.035,y+.6],[x-.1,y+.36]],-.02,.04,W);}};
   /* pierced bracket at the head of a post, going s = -1 or 1 along the wall */
   const brk=(f,x,y,s)=>{const q=new THREE.Shape();q.moveTo(x+s*.05,y);q.lineTo(x+s*.72,y);q.lineTo(x+s*.72,y-.14);q.quadraticCurveTo(x+s*.3,y-.16,x+s*.22,y-.42);q.lineTo(x+s*.05,y-.62);q.lineTo(x+s*.05,y);const o=new THREE.Path();o.absarc(x+s*.27,y-.19,.085,0,Math.PI*2);q.holes.push(o);f.ext(q,-.035,.07,W,undefined,5);};
   const ped=(f,x,w,y,rise,z,d=.35)=>{f.ext([[x-w/2,y],[x+w/2,y],[x,y+rise]],z-d,d,W);for(const s of[-1,1])f.beam([x+s*(w/2+.12),y+.02,z],[x,y+rise+.08,z],.16,DG,.2);};
   const name=(f,x,y,z,w)=>{text(f,'Tradewinds',x,y,z,w,w*.2,'#2f363b',{font:'italic 700 '});text(f,'HOTEL',x+w*.34,y-w*.115,z,w*.3,w*.08,'#2f363b');};

   /* -- the hotel of 1897, on the Hubble Street corner -- */
   const OW=[[46.5,38.9],[72.9,38.9],[74.6,36.9],[74.6,16.7]],OV=off(OW,2.45),Y1=3.85,EV=6.8,HP=8.05,PT=8.8;
   {const plan=[...OW,[62.9,16.7],[62.9,28.8],[46.5,28.8]];b.prism(plan,0,HP,W).prism(plan,HP,HP+.03,'#d9dddd','corr',-.35);
    each([...plan,plan[0]],(f,i)=>{f.bx(0,f.L,HP,PT,-.32,0,W);if(i<3){f.bx(-.06,f.L+.06,7.5,7.62,0,.16,W).bx(-.1,f.L+.1,7.62,7.74,0,.26,W);}f.bx(-.05,f.L+.05,PT-.42,PT,-.36,.05,DG);});
    b.prism([...OV,...OW.slice().reverse()],0,.3,'#c9c5ba','conc').prism([...OV,...OW.slice().reverse()],Y1-.14,Y1,'#d3cfc4','board');band(OV,Y1-.4,OV,Y1+.02,DG);band(off(OV,.25),EV,OW,EV+.55,RF,'corr');band(off(OV,.25),EV-.16,off(OV,.25),EV+.02,DG);band(off(OV,.2),EV-.02,OW,EV+.45,W2);
    each(OV,(f,s)=>{const L=f.L,n=Math.max(1,Math.round(L/2.95)),w=L/n;for(let i=0;i<=n;i++){const x=i*w;f.bx(x-.075,x+.075,.3,Y1-.4,-.075,.075,W).bx(x-.07,x+.07,Y1,EV-.1,-.07,.07,W).bx(x-.12,x+.12,Y1-1.05,Y1-.97,-.12,.12,W).bx(x-.11,x+.11,EV-.76,EV-.69,-.11,.11,W);for(const k of[-1,1]){if(i===0&&k<0||i===n&&k>0)continue;brk(f,x,Y1-.4,k);brk(f,x,EV-.12,k);}if(i<n)vase(f,x+.08,x+w-.08,Y1);
       // the southern bays on Hubble Street are glazed in above a balustrade
       if(s===2&&i>=3&&i<n){vase(f,x+.08,x+w-.08,.3);f.bx(x+.08,x+w-.08,1.32,2.55,-.02,-.005,'#8fa3a8','glass');}}});
    {const f=b.wall(OV[3],OW[3]);vase(f,0,f.L,Y1);vase(f,0,f.L,.3);}
    const fr=b.wall(OW[0],OW[1]),cn=b.wall(OW[1],OW[2]),hb=b.wall(OW[2],OW[3]),bk=b.wall([74.6,16.7],[62.9,16.7]);
    const sash=(f,x,y,h=1.75)=>f.open(x,y,.95,h,'rect',{...gl,sw:.08,s:W2,sc:W,bars:[0,1],f:W}),fd=(f,x,y,w=1.1)=>{f.open(x,y,w,2.65,'rect',{...gl,sw:.09,s:W2,sill:0,bars:[1,0],f:W}).bx(x-w/2,x+w/2,y+2.08,y+2.17,.06,.12,W).bx(x-w/2+.06,x+w/2-.06,y+.02,y+.7,.07,.1,W);};
    for(let i=0;i<9;i++)(i%2?sash:fd)(fr,1.5+i*2.92,i%2?Y1+.65:Y1);for(const x of[1.6,4.4])sash(fr,x,1);fr.open(8.2,.3,2.5,2.35,'seg',{...gl,sw:.12,s:W2,sill:0,bars:[3,0],f:W});for(const x of[11.4,13.1])sash(fr,x,1);for(const x of[16.4,21.6])fr.open(x,1.05,3.2,1.75,'rect',{...gl,sw:.1,s:W2,sc:W,bars:[4,1],f:W});fd(fr,24.9,.3,1.3);
    fd(cn,cn.L/2,.3,1.5);fd(cn,cn.L/2,Y1);[1.7,4.3,6.9,9.5,12.1,14.7,17.3,19.3].forEach((x,i)=>{(i%3===1?fd:sash)(hb,x,i%3===1?Y1:Y1+.65);(i%4===1?fd:sash)(hb,x,i%4===1?.3:1);});bk.open(5,4.6,.8,1,'rect',{...gl,sw:.08,s:W2});
    ped(fr,3.4,4.4,PT-.42,1.3,.04);ped(fr,20.8,4.4,PT-.42,1.3,.04);fr.bx(6.6,17.6,HP-.1,PT+.55,-.3,.02,W).bx(6.5,17.7,PT+.55,PT+.68,-.34,.06,DG);name(fr,12.1,8.75,.05,8);
    /* the corner turret: eight sides, bracketed cornice, ribbed lead dome and a flagpole */
    {const t=b.sub(72.6,HP,36.1,.71);t.ngon(0,0,0,1.42,.35,W,1.42).ngon(0,.35,0,1.28,2.05,W,1.24).ngon(0,2.4,0,1.38,.14,W).ngon(0,2.54,0,1.45,.26,W,1.74).ngon(0,2.8,0,1.78,.12,W2);for(let i=0;i<8;i++){const q=t.sub(0,0,0,i*Math.PI/4);q.bx(-.28,.28,.75,1.95,1.12,1.2,W2).bx(-.2,.2,.83,1.87,1.18,1.215,'#d3d8d8');for(const x of[-.42,-.14,.14,.42])q.bx(x-.04,x+.04,2.52,2.76,1.3,1.5,W);}
     t.dome(0,2.92,0,1.36,1.12,'#656d70',16,'metal');for(let i=0;i<8;i++){const a=i*Math.PI/4+.39;for(let k=0;k<4;k++){const u=k/4*D90,v=(k+1)/4*D90;t.beam([Math.cos(u)*1.38*Math.cos(a),2.92+Math.sin(u)*1.14,Math.cos(u)*1.38*Math.sin(a)],[Math.cos(v)*1.38*Math.cos(a),2.92+Math.sin(v)*1.14,Math.cos(v)*1.38*Math.sin(a)],.05,'#8b9294');}}t.ball(0,4.1,0,.16,W,1,10).cyl(0,4.1,0,.05,3.1,W,.025,7);}
    for(const[x,z]of[[64,19],[48,33]])b.bx(x-.45,x+.45,HP,10,z-.32,z+.32,W).bx(x-.55,x+.55,9.7,9.85,z-.42,z+.42,W2).bx(x-.52,x+.52,10,10.12,z-.4,z+.4,DG).cyl(x,10.1,z,.15,.4,'#c9b9a4',.13,8);
    {const s=b.sub(66.4,0,15.4);for(let i=0;i<10;i++)s.bx(-3+i*.42,-3+(i+1)*.42,0,.35+i*.36,-1,.9,W2);s.bx(-3.1,1.3,0,.9,.9,1.05,W);}
    for(let x=48;x<73;x+=4){light(b,x,3.1,40.2,5);light(b,x,6.2,40.2,5);}for(let z=35;z>17;z-=4.4){light(b,75.9,3.1,z,5);light(b,75.9,6.2,z,5);}light(fr,12,9.4,1.6,8,'warm',.5);}

   /* -- the three-storey room wings: white balconies on slim posts under low iron roofs -- */
   /* balconies along the line p to q: floors at ys, dp deep; from is the first floor drawn */
   const balc=(p,q,ys,eave,dp=1.8,o={})=>{const f=b.wall(p,q),L=f.L,n=Math.max(1,Math.round(L/3.7)),w=L/n;ys.forEach((y,k)=>{if(k<(o.from||0))return;const top=ys[k+1]||eave;if(k)f.bx(0,L,y-.2,y,-dp,0,W).bx(-.02,L+.02,y-.24,y-.1,-.02,.05,DG);
       if(k||o.low)rail(f,0,L,y);for(let i=0;i<=n;i++){f.bx(Math.max(0,i*w-.055),Math.min(L,i*w+.055),y,top-.2,-.08,.03,W);if(i<n){f.open(i*w+w*.36,y+.03,1.9,2.15,'rect',{...gl,z:-dp,sw:.05,s:W2,sill:0,bars:[1,0],f:DG});f.bx(i*w+w*.76,i*w+w*.94,y,y+2.15,-dp,-dp+.05,k%2?W2:'#d4d8d8');if(i&&i%2===0)f.bx(i*w-.05,i*w+.05,y,top-.2,-dp,-.12,W);}}});
     f.bx(-.1,L+.1,eave-.2,eave+.02,-.05,.14,DG);for(let i=1;i<n;i+=3)light(f,i*w,ys[ys.length-1]+2,-.9,5,'warm',.5);return f;};
   const F3=[0,3.05,5.95],E3=8.75,F4=[0,3.45,6.4],E4=9.35,O={mat:'corr',fascia:DG,rc:'#cfd4d4'};
   // south wing, beside the car park
   b.bx(1.9,62.5,0,E3,2.1,13.9,W).bx(62.5,69.6,0,E3,2.1,11.6,W);balc([69.6,.3],[.2,.3],F3,E3);
   balc([24.8,15.7],[62.5,15.7],F3,E3);balc([71.4,11.5],[71.4,.4],F3,E3,1.8,{from:1});b.bx(69.6,71.4,0,2.85,.4,11.5,W);
   b.gable(.2,62.6,.15,15.8,E3,1.5,RF,{...O,ov:.05,end:0,wall:W}).gable(62.6,71.4,.15,11.6,E3,1.2,RF,{...O,ov:.05,end:0,wall:W});for(const[x0,x1]of[[6,26],[29,44],[47,61]])b.bx(x0,x1,E3+1.35,E3+1.72,7.6,8.4,W).bx(x0-.05,x1+.05,E3+1.72,E3+1.8,7.5,8.5,DG);for(const x of[10,18,33,40,52,57])b.bx(x-.4,x+.4,E3+1.2,E3+2,8.6,9.4,'#c5cbcc');
   // east wing, from the highway back to the south wing, with its blank white wall beside the bottle shop
   b.bx(10.95,21.4,0,E4,14,57.3,W).bx(1.6,11,0,E3,2,27.6,W).bx(1.6,11,0,E4,27.6,36,W);
   balc([23.2,59.3],[23.2,34],F4,E4,1.8,{from:1});balc([23.2,33.6],[23.2,17],F4,E4,1.8);
   balc([.1,2.2],[.1,27.5],F3,E3,1.5,{from:1});balc([-1.3,28],[-1.3,35.9],F4,E4,2.9,{from:1});b.bx(-1.3,1.6,E4-.2,E4,27.8,36,W);
   {const f=balc([11.3,59.3],[23.2,59.3],F4,E4,2,{from:1}),t=b.wall([10.6,36.1],[10.6,61.2]);b.bx(10.6,10.98,0,E4+.55,36.1,59.4,W).bx(10.6,10.98,0,4.3,59.4,61.2,W).bx(-3.5,11,0,E4+.5,35.9,36.2,W).bx(-3.5,-.9,0,3.2,31.6,36,W);
    ped(f,6,4.6,E4-.02,1.35,.12,1.8);name(t,19.6,8.4,.05,6);for(const x of[6,13])ped(t,x,2.6,E4+.5,.75,-.4,.3);for(let i=0;i<5;i++)for(const y of[5,7.6])t.bx(1.5+i*3,3.3+i*3,y,y+.05,0,.04,W2);t.bx(9,9.9,2.1,2.7,0,.4,'#c9cecf').bx(11,12,2.1,2.8,0,.45,'#c9cecf');
    b.sub(17,0,0,D90).gable(-59.3,-14.4,-6.2,6.2,E4,1.35,RF,{...O,ov:.05,end:0,wall:W});b.sub(5.6,0,0,D90).gable(-35.9,-27.6,-6.9,5.4,E4,1.05,RF,{...O,ov:.03,end:0,wall:W});b.sub(5.6,0,0,D90).gable(-27.6,-8,-5.5,5.4,E3,1,RF,{...O,ov:.03,end:0,wall:W});
    for(const z of[24,33,42,51])b.bx(16.6,17.4,E4+1,E4+1.9,z-.5,z+.5,'#c9cecf');
    // Sewell Street: open lobby porch, roller gate, drive, palm and a low white wall with the garden behind
    const s=b.wall([1.6,3],[1.6,35.9]);for(let x=2;x<24;x+=3.7)s.bx(x-1.3,x+1.3,.05,2.5,.01,.05,'#30383d');for(const x of[17,20.6])b.bx(-1.35,-.95,0,3.25,x+3-.2,x+3+.2,W);b.bx(-1.5,1.6,3.05,3.4,19.6,24.2,W);name(b.wall([-1.5,19.6],[-1.5,24.2]),2.3,3.24,.04,1.9);door(s,18.8,W,2.2,2.5);light(b,0,2.8,22,6);
    const g=b.wall([-3.5,31.6],[-3.5,35.9]);g.bx(.25,4,.05,2.5,.01,.08,W2,'corr').bx(2.1,2.16,.05,2.5,.08,.1,DG);b.prism([[-7.6,23.6],[-7.6,35.6],[-3.5,35.6],[-3.5,31.6],[-1.4,31.6],[-1.4,19.6],[-4,19.6]],0,.04,'#b9b5ab','conc');
    b.bx(-7.7,-7.45,0,1.5,4.6,19.2,W).bx(-7.75,-7.4,1.5,1.58,4.6,19.2,W2).bx(-7.7,-1.4,0,1.5,19.2,19.45,W);for(let z=6;z<18.5;z+=1.5)plant('shrub',-6.4,z,.9,2+(z%2)*.5);plant('palm',-5,29.6,3.2,8.5);for(const z of[25,26,27])plant('shrub',-2.4,z+1.8,.5,.9);}

   /* -- the restaurant: glass walls behind a white iron verandah, with the rooftop terrace over it -- */
   const RV=[[11.2,61.2],[20,60.9],[24.5,59.3],[43.2,55.6],[50,49.6],[50,41.7]],RW=off(RV,-2.3),TF=4.2;
   {const pod=[...RW,[47.7,33.4],[11.2,33.4]];b.prism(pod,0,TF,W);b.prism([...RV,...RW.slice().reverse()],0,.12,PV,'conc');band(off(RV,.2),2.95,RW,3.85,RF,'corr');band(off(RV,.2),2.8,off(RV,.2),2.98,W2);band(off(RV,.15),2.92,RW,3.7,W2);
    each(RW,(f,i)=>{const L=f.L,n=Math.max(1,Math.round(L/2.2));f.bx(0,L,TF-.3,TF+.12,-.2,.04,DG);f.bx(.05,L-.05,.12,2.85,.02,.05,GL,'glass').bx(0,L,2.85,3.05,0,.08,W);for(let k=0;k<=n;k++)f.bx(Math.max(0,k*L/n-.08),Math.min(L,k*L/n+.08),.12,2.9,.03,.12,k%2?DG:W);if(i>1)rail(f,.05,L-.05,TF+.05,1.05);for(let k=0;k<n;k+=2)light(f,(k+.5)*L/n,2.5,-.6,6);});
    steps(RV,2.25).forEach(([x,z])=>b.bx(x-.06,x+.06,.12,2.9,z-.06,z+.06,W));
    // diners' tables just behind the glass line, on the verandah
    if(!small)each(off(RV,-1.15).slice(2,5),f=>{for(let x=1.4;x<f.L-1;x+=2.3)f.cyl(x,.84,0,.38,.04,W,.38,12).cyl(x,.12,0,.035,.72,DG,.035,6).bx(x-.86,x-.5,.56,.6,-.18,.18,DG).bx(x+.5,x+.86,.56,.6,-.18,.18,DG);});
    // terrace: pavers, timber decks, planters, white umbrellas and loungers, and the lift pavilion with its curled gables
    const u=b;b=b.sub(0,TF,0);b.prism([[23.6,33.8],[23.6,56.7],[42.1,53],[47.4,48.3],[47.4,33.8]],0,.05,'#d3c9ba','conc').prism([[38.5,34.4],[38.5,46],[46.9,46],[46.9,34.4]],.05,.12,'#a98d6b','board').prism([[24,42],[24,54.5],[29,53.4],[31,46],[28,42]],.05,.12,'#8a7560','board');
     for(const[x,z]of[[33.5,51],[27,51.5],[36.5,41]])brolly(x,z,W,1.5,2.2,'#d9dcdc');for(const[x,z]of[[31.4,40],[33.4,38.6],[35.2,37.2]])b.bx(x-.35,x+.35,.2,.34,z-.95,z+.95,W).beam([x,.34,z-.9],[x,.75,z-1.3],.6,W,.06);
     for(const[x,z]of[[34,49],[30.5,51.5],[40,48.5],[43.5,44]])b.cyl(x,.72,z,.4,.04,TB,.4,12).cyl(x,.05,z,.04,.68,DG,.04,6);for(const x of[40.5,43.5,46])for(const z of[36,38.2])b.bx(x-.55,x+.55,.12,.5,z-.35,z+.35,W2);
     for(const[x0,x1,z0,z1]of[[36.6,37.6,44,48.6],[31.6,34.6,43,43.9],[24.1,24.9,43,46.6]]){b.bx(x0,x1,.05,.6,z0,z1,'#5c6366');for(let i=0,l=Math.max(x1-x0,z1-z0),n=Math.round(l/.8);i<n;i++){const t=(i+.5)/n,al=x1-x0>z1-z0;b.put(new THREE.IcosahedronGeometry(.42+rnd()*.14,1).scale(1,.85,1).translate(al?x0+(x1-x0)*t:(x0+x1)/2,.85,al?(z0+z1)/2:z0+(z1-z0)*t),['#5d7f49','#6f8f55','#4b6b3d'][i%3]);}}
     b.bx(26.6,30.8,0,2.7,34.2,38,W);for(const x of[26.6,30.8])for(const z of[34.2,38])b.bx(x-.12,x+.12,2.7,3.05,z-.12,z+.12,W);for(const z of[34.3,37.9])b.ext([[26.5,2.7],[30.9,2.7],[30.9,3],[29.8,3.12],[28.7,3.5],[27.6,3.12],[26.5,3]],z-.12,.24,W).beam([26.5,3.05,z],[28.7,3.55,z],.1,DG,.28).beam([28.7,3.55,z],[30.9,3.05,z],.1,DG,.28);b.bx(28,29.4,.05,2.1,38,38.05,DG);
     rail(b.wall([47.5,33.9],[24,33.9]),0,23.5,.05,1.05);for(const[x,z]of[[27,48],[35,46],[43,40],[42,49]])light(b,x,2.4,z,6);b=u;}
   /* -- pool court -- */
   b.bx(24.8,46.5,0,3.5,28.6,33.4,W).bx(24.7,46.6,3.5,3.62,28.4,33.4,RF,'corr').bx(46.5,52,0,3.5,24.4,28.8,W).bx(46.4,52.1,3.5,3.62,24.3,28.9,RF,'corr');{const f=b.wall([46.5,28.6],[24.8,28.6]);for(let i=0;i<7;i++)f.open(1.6+i*3.05,.05,2.4,2.3,'rect',{...gl,sw:.06,s:W2,sill:0,bars:[2,0],f:DG});}
   b.prism([[23.6,16.2],[62.5,16.2],[62.5,28.4],[23.6,28.4]],0,.05,'#c8bda9','conc');b.prism([[38.6,26.6],[29.6,26],[25,26.2],[25,21.2],[29.6,21.2],[30.2,22.9],[38.8,23.4]],.05,.16,'#e9e6de','conc').prism([[38.3,26.3],[29.6,25.7],[25.3,25.9],[25.3,21.5],[29.4,21.5],[30,23.2],[38.5,23.7]],.16,.18,'#35a4c6');
   b.bx(39.6,44,0,3.4,16.6,20.8,W).bx(39.5,44.1,3.4,3.55,16.5,20.9,DG);for(const[x,z]of[[34,19.2],[36,19.2],[31.8,19.2]])b.bx(x-.33,x+.33,.2,.33,z-.95,z+.95,W).beam([x,.33,z-.9],[x,.72,z-1.25],.58,W,.06);brolly(33,20.4,W,1.3,2.2,'#d9dcdc');plant('fig',56.5,23,3,6);for(const[x,z]of[[47.6,18],[50,17.5],[53,18],[46,22.6],[60.5,26]])plant('shrub',x,z,.8,1.4);for(const x of[30,38,50])light(b,x,2.2,21,6);

   /* -- the shaded courtyard bar in front of the old hotel -- */
   b.prism([[50.2,41.4],[50.2,49.6],[52,54.2],[74.6,49.4],[77.6,47],[77.6,38.6],[74.2,41.4]],0,.12,'#a89a85','board');
   {const n=16,R=[],zs=[41.9,44.6,47.4,50.1],ys=[3.35,3.72,4.12,4.5];zs.forEach((z,i)=>{const r=[];for(let k=0;k<=n;k++){const u=k/n,s=Math.abs(Math.sin(u*Math.PI*4));r.push([50.8+22.4*u,ys[i]-.22*s-(i===1||i===2?.08*s:0),z-(i===3?.35*s:0)]);}R.push(r);});b.mesh(R,'#d8c6a2');for(let k=0;k<=4;k++){const x=50.8+5.6*k;b.beam([x,3.2,41.9],[x,3.6,44.6],.09,ST,.14).beam([x,3.55,44.6],[x,3.95,47.4],.09,ST,.14).beam([x,3.95,47.4],[x,4.33,49.9],.09,ST,.14).cyl(x,.12,48.6,.09,4.15,ST,.08,8).cyl(x,.12,43,.08,3.35,ST,.07,8);}b.bx(50.8,73.2,4.1,4.2,48.55,48.68,ST).bx(50.8,73.2,3.34,3.43,42.95,43.05,ST);for(let k=0;k<4;k++)light(b,53.6+5.6*k,3.2,46,7);}
   for(const[x,z]of[[53,45.6],[56.4,45.6],[59.8,45.6],[66.6,45.6],[70,45.6]])picnic(x,z,TB,D90,2);if(!small)for(const[x,z]of[[54.6,48.2],[58,48.2],[68.4,48.2]])b.cyl(x,.12,z,.27,.9,'#8a6238',.27,10).cyl(x,1,z,.42,.05,TB,.42,12);for(const[x,z]of[[74.6,44.6],[76.4,42.4],[75.9,46.2]]){shut(x,z,'#27324f','#eef0f0');b.bx(x-.9,x+.9,.74,.8,z+.55,z+1.15,W);}
   /* limestone wall along both streets, with a glass screen on top, two gaps with steps, and planting behind */
   const Q=[[20,62.2],[26,61.2],[50,56],[74.6,50.6],[78.9,47.4],[78.9,32]];
   const lime=(p,q,gap)=>{const f=b.wall(p,q),L=f.L,S=gap?[[0,gap[0]],[gap[1],L]]:[[0,L]];for(const[a,e]of S){if(e-a<.3)continue;f.bx(a,e,-.3,.85,-.38,0,LS,'ash').bx(a-.02,e+.02,.85,.95,-.42,.03,'#d8c8a4');const n=Math.max(1,Math.round((e-a)/2));f.bx(a+.05,e-.05,1,1.85,-.2,-.18,'#a9bcc0','glass');for(let i=0;i<=n;i++)f.cyl(a+.06+(e-a-.12)*i/n,.95,-.19,.03,1,'#aab2b5',.03,6);for(let x=a+.6;x<e-.4;x+=small?2.6:1.15){const o=at(f,x,.5,-.85);K.plant('shrub',o.x,o.z,.42,.75,o.y);}}
     if(gap)for(let i=0;i<3;i++)f.bx(gap[0],gap[1],0,.12-i*.04,-.4-i*.3,-.1-i*.3,'#cfc6b2','conc');};
   lime(Q[0],Q[1]);lime(Q[1],Q[2],[9.4,12]);lime(Q[2],Q[3],[13.4,16]);lime(Q[3],Q[4]);lime(Q[4],Q[5]);
   for(const x of[63,66.1]){const z=56-(x-50)*.2195-.5;b.bx(x-.35,x+.35,0,2.15,z-.35,z+.35,LS,'ash').bx(x-.4,x+.4,2.15,2.25,z-.4,z+.4,'#d8c8a4');}
   {const f=b.wall(Q[2],Q[3]);f.bx(5.4,7,.98,1.8,-.16,-.12,W);text(f,'RESTAURANT & BAR',6.2,1.5,-.1,1.4,.26,'#4b5359');}
   for(const[x,z]of[[53.4,51.9],[57.8,51],[62,50.4]])plant('plane',x,z,1.7,5.4);
   put(b,'Tradewinds Hotel');}
}
