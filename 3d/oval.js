/* Fremantle Oval: the terraces and roofed stand, Victoria Pavilion (1897), the 1986 entrance gates, the timekeepers' tower, the South Fremantle Football Club, the former Dockers headquarters,
   the boundary fence, dugouts, sign racks, floodlights, the Fairbairn Street ramp, the bank behind the terraces and the police complex going up next door.
   Plans are the surveyed OSM footprints and lines measured off Google's aerial picture. Looks follow Google's 3D pictures, Street View (June and November 2024, May 2026) and photographs on Wikimedia Commons (tools/refs/SOURCES.md).
   Heights are estimates. Names are plain lettering, not logos, and the advertising boards are blank colours.
   Everything is fixed and stands on the oval's level plot, .3 m above GY; tx() and lt() take off the lift the terrain adds to signs and lamps.
   T pairs the front edge of the terraces with the back edge, from the car park end of the roofed stand round to the grass. OUT is the outline of the grass, where the fence stands.
   K.ovalSpots: places for spectators, [x, z, height, sitting, weight]. After any change run node tools/audit/oval.js for low, medium and high; "bad" must be empty. */
import {lift} from './terrain.js?v=5';
export const OVAL_REPLACED=[[105,1161],[60,1245],[75,1188],[146,1148],[212,1175],[76,1318],[112,1363]];
const T=[[[197.7,1172.9],[207,1161.6]],[[210.4,1181.7],[220,1170.2]],[[219.4,1192],[231,1182]],[[225,1203.4],[237.6,1196.8]],[[229.6,1217.5],[242,1212.5]],[[231,1236],[243.4,1235]],[[227.8,1254.8],[240.4,1257]],[[221.6,1275.9],[234,1279]],[[215,1291.5],[226.6,1298]],
  [[205.6,1307.3],[217.5,1316.5]],[[198.2,1314.9],[208.5,1328.5]],[[187.3,1325.9],[196.5,1340.5]],[[172.5,1337.8],[180.5,1352.6]],[[158.7,1346.2],[164.5,1358.6]],[[143.7,1349.2],[146.5,1360.6]],[[125.6,1347.4],[124,1357.8]]];
const BACK=[0,0,8,9,21,33,32,20.5,13.5,7.4,7,7,10.5,18,18,2]; // how far the bank behind each of those runs before it meets a wall, a road, a car park or the hill
const OUT=[[196,1175],[172,1170],[145,1177],[120,1195],[108,1209],[96,1228],[87,1248],[83,1269],[85,1305],[94,1324],[105,1335],[118,1344],[128,1346],[145,1347],[168,1340],[179,1333],[200,1312],[218,1284],[229,1248],[229,1217],[224,1204],[217,1191],[209,1183]];
const AD=['#d8dcdd','#b3392f','#e6e2d6','#2f5f8f','#e9e9e4','#3f7f86','#d9b23c','#e4e4de','#7c2f55','#dfe3e2','#2d3338','#4d8a5a'];
export function makeOval({small,low,THREE,K,GY,root,put,at,light,text,offset}){
  const G0=.3,WH='#f3f1ea',CR='#e4dcc4',RD='#a04a40',GN='#22443a',DK='#24282b',RF='#d9dddd',GL='#33434d',ST='#d3bf95',LC='#e1d2ad';
  let seed=1897;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  const R=()=>root(0,0,0,GY+G0);let b=R();const done=n=>{put(b,n).userData.fixed=true;b=R();};
  const tx=(f,s,x,y,z,w,q,c,o)=>{const p=at(f,x,y,z);text(f,s,x,y-lift(p.x,p.z),z,w,q,c,o);},lt=(f,x,y,z,r,t='warm',k=1)=>{const p=at(f,x,y,z);light(f,x,y-lift(p.x,p.z),z,r,t,k);};
  const mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  /* a smooth line through points, n steps in all; ring closes it */
  const cr=(a,b2,c,d,t)=>.5*(2*b2+(c-a)*t+(2*a-5*b2+4*c-d)*t*t+(3*b2-a-3*c+d)*t*t*t);
  const smooth=(P,n,ring)=>{const N=P.length,g=i=>ring?P[(i+N)%N]:P[Math.max(0,Math.min(N-1,i))],S=ring?N:N-1,o=[];for(let i=0;i<=n;i++){const u=i/n*S,k=Math.min(S-1,Math.floor(u)),t=u-k;o.push([0,1].map(c=>cr(g(k-1)[c],g(k)[c],g(k+1)[c],g(k+2)[c],t)));}return o;};
  const SPOTS=K.ovalSpots=[],free=(x,z)=>!nearRoad(x,z,.5)&&!(window.SWEEP&&SWEEP(x,z));
  const mid=[156,1259];

  /* ================= the terraces: eleven broad steps round the north, east and south ================= */
  const M=low?48:small?72:144,I=smooth(T.map(q=>q[0]),M),O=smooth(T.map(q=>q[1]),M),B=smooth(BACK.map(v=>[v,0]),M).map(v=>Math.max(0,v[0])),N=11,H=i=>.3+.3*i,TOP=H(N-1);
  const edge=(j,i)=>mix(I[j],O[j],i===0?.06:i===N?1:.06+.94*i/N),row=(i,y)=>I.map((_,j)=>{const p=edge(j,i);return[p[0],y,p[1]];}),nrm=I.map((p,j)=>{const a=O[Math.max(0,j-1)],c=O[Math.min(M,j+1)],l=dist(a,c);return[(c[1]-a[1])/l,-(c[0]-a[0])/l];});
  {const TR=['#cfc6b3','#c6bca7','#d4ccba'],RS='#8d8472';
   b.skin(I.map(p=>[p[0],.05,p[1]]),row(0,.05),'#b9b3a4','conc');
   for(let i=0;i<N;i++){b.skin(row(i,i?H(i-1):0),row(i,H(i)),RS,'conc').skin(row(i,H(i)),row(i+1,H(i)),TR[i%3],'conc');if(!small)b.skin(row(i,H(i)+.012),row(i,H(i)+.012).map((p,j)=>{const q=edge(j,i+1),l=dist([p[0],p[2]],q);return[p[0]+(q[0]-p[0])*.09/l,p[1],p[2]+(q[1]-p[2])*.09/l];}),'#e9e4d6');}
   // ends, back wall and the platform behind the top step
   for(const j of[0,M])b.face([[...I[j]].flatMap((v,k)=>k?[0,v]:[v]),...Array.from({length:N},(_,i)=>{const p=edge(j,i),q=edge(j,i+1);return[[p[0],H(i),p[1]],[q[0],H(i),q[1]]];}).flat(),[O[j][0],0,O[j][1]]],'#a69c88','conc');
   const back=(d,y)=>O.map((p,j)=>[p[0]+nrm[j][0]*Math.min(d,B[j]||d),y,p[1]+nrm[j][1]*Math.min(d,B[j]||d)]);
   b.skin(O.map(p=>[p[0],0,p[1]]),O.map(p=>[p[0],TOP+.42,p[1]]),'#b5aa94','conc');
   // steps up through the seating
   const L=[0];for(let j=1;j<=M;j++)L.push(L[j-1]+dist(I[j],I[j-1]));const along=s=>{let j=1;while(j<M&&L[j]<s)j++;const t=(s-L[j-1])/(L[j]-L[j-1]||1);return{i:mix(I[j-1],I[j],t),o:mix(O[j-1],O[j],t),j};};
   const AIS=[];for(let s=9;s<L[M]-3;s+=21.5)AIS.push(s);
   for(const s of AIS){const q=along(s),w=b.wall(q.i,q.o),l=w.L;for(let i=0;i<N;i++){const u=l*(.06+.94*i/N);w.bx(u-.42,u,0,H(i)-.15,-.75,.75,'#dcd6c8').bx(u-.42,u-.36,H(i)-.15,H(i)-.14,-.75,.75,'#f0c93a');}if(!small)for(const z of[-.8,.8])w.beam([l*.06,1.2,z],[l*.98,TOP+.95,z],.05,'#c7cbca');}
   // the bank: level with the top step, then down to whatever stands behind
   {const k=7,rows=[];const j0=Math.round(M*1.7/(T.length-1));for(let r=0;r<=k;r++)rows.push(O.slice(j0).map((p,n)=>{const j=n+j0,d=B[j]*(r/k),x=p[0]+nrm[j][0]*d,z=p[1]+nrm[j][1]*d,xe=p[0]+nrm[j][0]*B[j],ze=p[1]+nrm[j][1]*B[j],e=Math.min(TOP,lift(xe,ze)-G0+(B[j]<9.5&&j<M*.25?TOP:0)),t=Math.max(0,(d-1.6)/Math.max(.1,B[j]-1.6)),f=t*t*(3-2*t);return[x,Math.max(TOP+.02+(e-TOP-.02)*f,lift(x,z)-G0+(r===k?-.05:.06)),z];}));
    const cols=['#a39a78','#8f9067','#878b60','#8b8c62','#94906a','#9c9471','#9f9878'];for(let r=0;r<k;r++)b.skin(rows[r],rows[r+1],cols[r]);
    // seen by the walking-route builder, which looks at the ground from above, as ground nobody walks on
    b.skin(rows[0].map(p=>[p[0],1,p[2]]),rows[k].map(p=>[p[0],Math.min(1,p[1]-.02),p[2]]),'#8f9067');}
   // places to stand or sit
   for(let i=0;i<N-1;i++){const P=I.map((_,j)=>mix(edge(j,i),edge(j,i+1),.62));let acc=.4;for(let j=1;j<P.length;j++){const l=dist(P[j-1],P[j]);while(acc<l){const p=mix(P[j-1],P[j],acc/l),s=L[j-1]+(L[j]-L[j-1])*acc/l;if(AIS.every(a=>Math.abs(a-s)>1.35)&&s>1&&s<L[M]-1){const sit=rnd()<.6?1:0;SPOTS.push([p[0],p[1],G0+H(i)-(sit?.1:0),sit,1+1.5*Math.max(0,1-s/85)]);}acc+=.78+rnd()*.7;}acc-=l;}}
   // sign racks along the top: posts, a long board between each pair, a lower board, and a square one on top. Blank colours
   const S=[];for(let s=47;s<L[M]-4;s+=10.6)S.push(s);const post=S.map(s=>{const q=along(s),n=nrm[q.j];return[q.o[0]+n[0]*.75,q.o[1]+n[1]*.75];});
   post.forEach((p,i)=>{const q=post[i+1],f=q?b.wall(q,p):b.wall(p,[2*p[0]-post[i-1][0],2*p[1]-post[i-1][1]],0,true),l=q?f.L:0;b.bx(p[0]-.09,p[0]+.09,0,TOP+4,p[1]-.09,p[1]+.09,'#e8e8e2');const m=b.sub(p[0],TOP+3.7,p[1],-Math.atan2(mid[1]-p[1],mid[0]-p[0])+Math.PI/2);m.bx(-1.15,1.15,0,1.55,-.05,.05,'#eeeeea').bx(-1,1,.14,1.41,.05,.07,AD[(i*5+1)%12]);
     if(q){f.bx(.1,l-.1,TOP+2.35,TOP+3.05,-.05,.05,'#eceae2').bx(.3,l-.3,TOP+2.45,TOP+2.95,.05,.07,AD[(i*7+2)%12]).bx(.1,l-.1,TOP+2.2,TOP+2.28,-.04,.04,'#cfd2cf');if(i%3!==1)f.bx(1.6,l-1.6,TOP+.6,TOP+1.7,-.05,.05,AD[(i*5+3)%12]);}});}
  /* the roof over the north end: a bent sheet roof on slim posts, with the name along the front */
  {const f0=[[198.6,1172.1],[210.2,1180.2],[219.6,1190.7]],k0=[[206.2,1163.4],[217.8,1171.8],[229.2,1182.8]],yf=7.2,yb=6.3;
   for(let i=0;i<2;i++){const[a,c,d,e]=[f0[i],f0[i+1],k0[i+1],k0[i]];b.face([[a[0],yf,a[1]],[c[0],yf,c[1]],[d[0],yb,d[1]],[e[0],yb,e[1]]],'#eef0ee','corr').face([[a[0],yf-.12,a[1]],[c[0],yf-.12,c[1]],[d[0],yb-.12,d[1]],[e[0],yb-.12,e[1]]],'#8d9494');
     const f=b.wall(c,a,0,false),g=b.wall(a,c);const F=(g.m.elements[8]*(mid[0]-a[0])+g.m.elements[10]*(mid[1]-a[1]))>0?g:f;F.bx(0,F.L,yf-.95,yf+.06,-.06,.04,'#4b2a63').bx(0,F.L,yf+.06,yf+.14,-.1,.08,WH);tx(F,i?'BANK OVAL':'FREMANTLE COMMUNITY',F.L/2,yf-.44,.06,i?F.L*.5:F.L*.86,.62,WH);
     const w=b.wall(d,e);w.bx(0,w.L,0,yb-.1,-.12,.12,'#59615f','corr');
     for(let t=0;t<=1;t+=.5){const p=mix(mix(a,c,t),mix(e,d,t),.07),q=mix(mix(a,c,t),mix(e,d,t),.55);for(const[r,y]of[[p,yf-.15],[q,(yf+yb)/2-.2]])b.cyl(r[0],0,r[1],.09,y,'#d7dad7',.09,8);b.beam([p[0],yf-.25,p[1]],[mix(e,d,t)[0],yb-.25,mix(e,d,t)[1]],.14,'#c3c8c6',.24);}}
   for(const[a,e]of[[f0[0],k0[0]],[f0[2],k0[2]]])b.beam([a[0],yf-.05,a[1]],[e[0],yb-.05,e[1]],.12,WH,.3);
   for(const t of[.25,.75])for(let i=0;i<2;i++){const p=mix(mix(f0[i],f0[i+1],t),mix(k0[i],k0[i+1],t),.4);lt(b,p[0],6,p[1],8);}}
  done('Oval terraces');

  /* ================= Victoria Pavilion, 1897: seven gables between two towers on Parry Street, open seating to the oval ================= */
  {const o=[76.9,1166.6],d=[.9035,-.4286],n=[.4286,.9035],U=55,v0=.9,v1=12.9,P=(u,v)=>[o[0]+d[0]*u+n[0]*v,o[1]+d[1]*u+n[1]*v],F=(u0,v,u1,w)=>b.wall(P(u0,v),P(u1,w)),q=b.sub(o[0],0,o[1],Math.atan2(.4286,.9035));
   const FL=2.9,YV=7.7,YR=9.9,e0=3.2,W=(U-2*e0)/7,sl=(YR-YV)/(W/2),YE=YV-e0*sl,TW=4.5,IR='#d5dadb';
   // Parry Street wall: red render below, white boards in the gables above
   const f=F(U,v0,0,v0),X=u=>U-u;f.bx(TW-.1,U-TW+.1,0,5.5,-.35,0,RD);f.bx(TW-.1,U-TW+.1,5.5,YV,-.35,.02,WH,'board').bx(TW,U-TW,5.44,5.54,-.1,.07,'#8d392f').bx(TW,U-TW,0,.35,0,.07,'#8f3c32');
   for(let i=0;i<7;i++){const x0=X(e0+i*W),x1=x0-W,m=(x0+x1)/2,a=Math.min(x0,U-TW+.1),c=Math.max(x1,TW-.1),ya=YV+(x0-a)*sl,yc=YV+(c-x1)*sl;f.face([[c,YV,.02],[a,YV,.02],[a,ya,.02],[m,YR,.02],[c,yc,.02]],WH,'board').beam([x1,YV+.02,.12],[m,YR+.02,.12],.1,'#dfe3e3',.24).beam([m,YR+.02,.12],[x0,YV+.02,.12],.1,'#dfe3e3',.24);
     if(i&&i<7||i===0){const x=x0;if(x<U-TW-.2&&x>TW+.2){f.cyl(x,0,.16,.07,YV-1,RD,.07,7).bx(x-.16,x+.16,YV-1.25,YV-.05,.04,.34,GN);}}}
   for(const[u,w]of[[7.3,3.1],[12.1,2.7],[16.2,2.2]]){f.open(X(u),.15,w,1.75,'round',{s:'#ddd8cc',sw:.42,sd:.1,sill:0,bars:[1,0],f:DK});}
   for(const u of[19.6,21.9,27.4,29.7,35.8,38.4,44,46.2])f.open(X(u),1.15,.95,1.85,'rect',{s:'#c9b6a6',sw:.07,sd:.08,bars:[0,1],f:'#7a8486',sc:'#c9b6a6'});
   for(const u of[24.6,32.6,41.2,48.6])f.bx(X(u)-.55,X(u)+.55,0,2.9,0,.05,'#1f2f2b').bx(X(u)-.65,X(u)-.55,0,3,0,.1,'#c9b6a6').bx(X(u)+.55,X(u)+.65,0,3,0,.1,'#c9b6a6');
   lt(f,X(12),3.4,1.2,6);lt(f,X(33),3.4,1.2,6);
   // towers
   const tower=(u0)=>{const t=q.sub(u0+TW/2,0,v0-.35+TW/2),h=TW/2;t.bx(-h,h,0,8,-h,h,RD).bx(-h-.03,h+.03,0,.4,-h-.03,h+.03,'#cbb98f');
     for(const sx of[-1,1])for(const sz of[-1,1])for(let y=0,k=0;y<7.9;y+=.44,k++){const a=k%2?.62:.36,c=k%2?.36:.62;t.bx(Math.min(sx*(h+.05),sx*(h-a)),Math.max(sx*(h+.05),sx*(h-a)),y,y+.4,Math.min(sz*(h+.05),sz*(h-c)),Math.max(sz*(h+.05),sz*(h-c)),CR);if(small)y+=.44;}
     t.bx(-h-.06,h+.06,8,8.22,-h-.06,h+.06,CR).bx(-h,h,8.22,9.5,-h,h,CR).bx(-h-.1,h+.1,9.45,9.6,-h-.1,h+.1,CR).bx(-h-.42,h+.42,9.6,9.78,-h-.42,h+.42,CR).bx(-h-.5,h+.5,9.78,9.94,-h-.5,h+.5,GN);
     t.pyr(0,9.94,0,2*h+.9,1.05,'#aeb8bb','metal',3).bx(-1.5,1.5,10.9,11.5,-1.5,1.5,CR).bx(-1.85,1.85,11.5,11.62,-1.85,1.85,CR).bx(-1.92,1.92,11.62,11.76,-1.92,1.92,GN);
     t.put(new THREE.SphereGeometry(1.75,small?10:16,6,0,Math.PI*2,0,Math.PI/2).scale(1,.72,1).translate(0,11.74,0),'#b9c4c8','metal');if(!small)for(let i=0;i<8;i++){const a=i*Math.PI/4;for(let k=0;k<4;k++){const g=k/4*Math.PI/2,g2=(k+1)/4*Math.PI/2;t.beam([Math.cos(a)*1.77*Math.cos(g),11.76+1.27*Math.sin(g),Math.sin(a)*1.77*Math.cos(g)],[Math.cos(a)*1.77*Math.cos(g2),11.76+1.27*Math.sin(g2),Math.sin(a)*1.77*Math.cos(g2)],.07,'#e1e6e7');}}
     t.cyl(0,12.9,0,.16,.45,CR,.08,8).cyl(0,13.2,0,.06,4.6,'#eceae2',.035,7);
     for(let i=0;i<4;i++){const g=t.sub(0,0,0,i*Math.PI/2).sub(0,0,h);if(i===0)continue;g.open(0,4.7,1.05,1.5,'round',{s:CR,sw:.3,sd:.12,key:1,bars:[0,1],f:'#e9e4d2'});}return t;};
   const tS=tower(0),tN=tower(U-TW),h=TW/2;
   for(const[t,r]of[[tS,-Math.PI/2],[tN,Math.PI/2]]){const g=t.sub(0,0,0,r).sub(0,0,h);g.open(0,0,1.7,1.9,'round',{s:CR,sw:.34,sd:.14,sill:0,g:'#171b1d',bars:[small?4:8,1],f:'#4f5a57',bw:.05});}
   // ground floor under the seating: brick rooms behind the balcony posts
   q.bx(.3,U-.3,0,FL-.1,v0+.36,v1-2.1,'#9c4a3c','brick');{const g=F(0,v1-2.1,U,v1-2.1);for(let i=0;i<14;i++){const x=3+i*3.75;if(i%4===2)g.bx(x-.5,x+.5,0,2.2,0,.06,'#1f2c29');else g.open(x,1,1.1,1.1,'rect',{s:CR,sw:.08,bars:[1,0]});}}
   q.bx(0,U,FL-.22,FL,v0+.36,v1,'#6e6657').bx(0,U,FL-.3,FL+.02,v1-.1,v1+.04,CR);
   // raked timber benches
   const RW=8,yk=i=>FL+.05+.38*i,vk=i=>v1-1.7-i*1.02;for(let i=0;i<RW;i++){q.bx(.5,U-.5,FL,yk(i)+.02,vk(i)-1.02,vk(i),'#6b6255');for(const[a,e]of[[1.2,17.6],[19.2,35.8],[37.4,U-1.2]])q.bx(a,e,yk(i)+.36,yk(i)+.42,vk(i)-.75,vk(i)-.38,'#7f5b3e','board').bx(a,e,yk(i)+.62,yk(i)+.8,vk(i)-.8,vk(i)-.75,'#7f5b3e','board');
     for(const[a,e]of[[1.6,17.2],[19.6,35.4],[37.8,U-1.6]])for(let u=a;u<e;u+=.8+rnd()*.9){const p=P(u,vk(i)-.45);SPOTS.push([p[0],p[1],G0+yk(i)-.02,1,2]);}}
   {const g=F(U-.6,v0+.4,.6,v0+.4),y=F(.6,v0+.36,U-.6,v0+.36);y.bx(0,U-1.2,FL,YV,0,.05,'#d9cfb4','board');}
   for(const u of[.35,U-.35])q.bx(u-.08,u+.08,FL,YE+.1,v0+4,v1-4.6,'#d9cfb4','board');
   // balcony rail of turned timber
   const rail=(g,x0,x1)=>{g.bx(x0,x1,FL+.95,FL+1.04,-.05,.07,CR).bx(x0,x1,FL+.1,FL+.17,-.04,.05,CR);const s=small?.6:.24;for(let x=x0+.12;x<x1;x+=s)g.bx(x-.055,x+.055,FL+.17,FL+.95,-.02,.03,CR);};
   const g=F(0,v1,U,v1);for(const[a,e]of[[0,17.7],[19.1,35.9],[37.3,U]])rail(g,a,e);rail(F(0,v1-4.6,0,v1),0,4.6);rail(F(U,v1,U,v1-4.6),0,4.6);
   for(const x of[18.4,36.6]){for(let i=0;i<9;i++)g.bx(x-.7,x+.7,0,FL-.32*(i+1),.05+i*.26,.31+i*.26,'#a39b8b');for(const s of[-.75,.75])g.beam([x+s,FL+.95,.05],[x+s,1,2.4],.06,GN);}
   // roof: seven ridges running back to the street, the outer slopes carried down over the ends
   const zz=[[-.15,YE-.09],...Array.from({length:7},(_,i)=>[[e0+i*W,YV],[e0+(i+.5)*W,YR]]).flat(),[U-e0,YV],[U+.15,YE-.09]].filter((p,i)=>!(i===1||i===15)||1),vb=v0+.05,vf=v1+.55;
   for(let i=0;i<zz.length-1;i++){const[p,s]=[zz[i],zz[i+1]],back=(p[0]<TW&&s[0]<=TW+.1||p[0]>=U-TW-.1)?v0+TW-.4:vb;q.face([[p[0],p[1],back],[s[0],s[1],back],[s[0],s[1],vf],[p[0],p[1],vf]],IR,'corr').face([[p[0],p[1]-.1,back+.4],[s[0],s[1]-.1,back+.4],[s[0],s[1]-.1,vf-.05],[p[0],p[1]-.1,vf-.05]],'#6f6a5e').beam([p[0],p[1]-.1,vf],[s[0],s[1]-.1,vf],.06,'#eef0ee',.22);}
   // green posts, and cream fretwork in the gables
   const pv=[0.1,...Array.from({length:8},(_,i)=>e0+i*W),U-.1];for(const u of pv){const y=u<1||u>U-1?YE:YV;for(const v of[v1-.05,v1-5.2]){q.bx(u-.09,u+.09,v>v1-1?0:FL,y-.08,v-.09,v+.09,GN);}q.beam([u,y-.15,v0+4],[u,y-.15,v1+.4],.1,GN,.2);}
   const fr=(A,C,Q)=>{const G=g.sub(0,0,-.05);G.beam([...A,0],[...C,0],.07,GN).beam([...C,0],[...Q,0],.07,GN);const m=small?3:7;for(let i=1;i<=m;i++){const t=i/(m+1),a=mix(A,C,t),c=mix(A,Q,t),e=mix(C,Q,t),s=mix(C,A,t);G.beam([...a,0],[...c,0],.05,CR,.03).beam([...s,0],[...e,0],.05,CR,.03);if(!small)G.beam([...a,0],[...mix(C,Q,1-t),0],.045,CR,.03);}};
   for(let i=0;i<7;i++){const u=e0+i*W,m=u+W/2;fr([u+.15,YV-.35],[m-.08,YV-.05],[m-.08,YR-.3]);fr([u+W-.15,YV-.35],[m+.08,YV-.05],[m+.08,YR-.3]);g.beam([m,YV-.1,-.05],[m,YR-.15,-.05],.12,GN);}
   fr([.2,YE-.35],[e0-.1,YE-.05],[e0-.1,YV-.3]);fr([U-.2,YE-.35],[U-e0+.1,YE-.05],[U-e0+.1,YV-.3]);
   for(let u=6;u<U;u+=10.5){const p=P(u,v1-5);lt(b,p[0],6.6,p[1],8);}
   // the lean-to at the south end and the brick wall in front
   {const s=F(0,v0+TW,0,v1);s.face([[0,2.75,0],[s.L-.6,2.75,0],[s.L-.6,2.3,.9],[0,2.3,.9]],'#a7adac','corr');}
   done('Victoria Pavilion');}

  /* ================= entrance gates, 1986: white rendered walls with scrolled ends and an arch over the way in ================= */
  {const f=b.wall([154,1145],[136.6,1148.7]),L=f.L,z0=-4.2,BRN='#7d7460';
   const scroll=[[0,0],[4,0],[4,3.15],[3.1,3.3],[2.3,3.55],[1.7,3.95],[1.35,4.5],[1.25,5.05],[0,5.05]],wall=(pts,x,s,z,d)=>f.ext((s<0?pts.slice().reverse():pts).map(p=>[x+p[0]*s,p[1]]),z,d,WH);
   f.bx(.05,4,0,3,z0,-.75,WH).bx(L-3.7,L-.05,0,2.9,z0,-.75,WH);wall(scroll,0,1,-.75,.25);wall(scroll.map(p=>[p[0]*.92,p[1]*.86]),L,-1,-.75,.25);
   for(const[a,e]of[[0,4],[L-3.7,L]]){f.face([[a+.1,2.95,-.5],[e-.1,2.95,-.5],[e-.1,2.45,.15],[a+.1,2.45,.15]],BRN,'corr');for(const x of[a+1.35,a+2.65])f.bx(x-.45,x+.45,1.1,2.3,-.5,-.44,'#1e2427').bx(x-.03,x+.03,1.1,2.3,-.44,-.4,'#5b6467');f.face([[a,3.35,-2.4],[e,3.35,-2.4],[e,3,z0-.1],[a,3,z0-.1]],BRN,'corr').face([[a,3.35,-2.4],[e,3.35,-2.4],[e,3,-.8],[a,3,-.8]],BRN,'corr');}
   const m=8.7;for(const[a,e]of[[4,m-1.6],[m+1.6,L-3.7]]){f.face([[a,2.6,-.35],[e,2.6,-.35],[e,3.5,-2.3],[a,3.5,-2.3]],BRN,'corr').face([[a,2.6,z0],[e,2.6,z0],[e,3.5,-2.3],[a,3.5,-2.3]],BRN,'corr').bx(a,e,2.42,2.62,-.45,-.33,'#5d564a');
     const n=Math.max(1,Math.round((e-a)/2));for(let i=0;i<=n;i++){const x=a+(e-a)*i/n;f.bx(x-.22,x+.22,0,2.5,-.85,-.4,WH);if(i<n){const x1=x+(e-a)/n;for(let k=x+.3;k<x1-.25;k+=small?.3:.13)f.bx(k-.015,k+.015,.1,2.15,-.64,-.61,DK);f.bx(x+.25,x1-.25,.2,.26,-.65,-.6,DK).bx(x+.25,x1-.25,2,2.06,-.65,-.6,DK);}}}
   for(const x of[m-1.6,m+1.6])f.bx(x-.3,x+.3,0,2.9,-.95,-.3,WH);{const s=new THREE.Shape();s.moveTo(-1.9,2.35);s.lineTo(1.9,2.35);s.lineTo(1.9,3.05);s.quadraticCurveTo(1.7,4.15,.45,4.4);s.lineTo(.4,4.75);s.lineTo(-.4,4.75);s.lineTo(-.45,4.4);s.quadraticCurveTo(-1.7,4.15,-1.9,3.05);s.lineTo(-1.9,2.35);f.sub(m,0,0).ext(s,-.8,.4,WH);}
   tx(f,'FREMANTLE OVAL',m,3.62,-.36,2.5,.4,'#4a4f50');tx(f,'1986',m,3.12,-.36,.8,.3,'#4a4f50');lt(f,m,2.4,-1.6,7);f.cyl(2,1.3,-.52,.42,.04,'#8a2f2c',.42,16);
   // limestone wall from the gates round to the ramp, and the low one towards the pavilion
   const lime=(P,h2,t=.4)=>{for(let i=0;i<P.length-1;i++){const w=b.wall(P[i],P[i+1]);let s=null;const n=Math.ceil(w.L/1.2),ok=k=>{const p=mix(P[i],P[i+1],k/n);return!nearRoad(p[0],p[1],t/2+.4);};for(let k=0;k<=n;k++){if(ok(k)&&s===null)s=k;if(s!==null&&(!ok(k)||k===n)){const e=ok(k)?k:k-1;if(e>s)w.bx(w.L*s/n-(s?0:t/2),w.L*e/n+(e<n?0:t/2),0,h2,-t/2,t/2,ST,'lime').bx(w.L*s/n-.1,w.L*e/n+.1,h2,h2+.12,-t/2-.05,t/2+.05,LC);s=null;}}}};
   lime([[157.6,1145.4],[170,1144.6],[184,1147.4],[198,1152.6],[210.6,1159.4]],2.2);lime([[135.8,1149.4],[131.2,1151]],.9);
   // round planter for the big pine
   const c=[146.4,1141.6];if(!nearRoad(c[0],c[1],2.6))b.cyl(c[0],0,c[1],2.3,.5,ST,2.3,22,'lime').cyl(c[0],.45,c[1],1.95,.1,'#7a5138',1.95,20);
   done('Fremantle Oval gates');}

  /* ================= the ramp and steps from Parry Street up to Fairbairn Street, between limestone walls ================= */
  {const n0=[224.6,1160.2],n1=[293,1220.6],s0=[218.4,1165.6],s1=[283.6,1227.4],K2=12,yE=lift(289,1225)-G0,y=t=>1.5+(yE-1.5)*Math.max(0,(t-.04)/.96);
   const A=t=>mix(n0,n1,t),C=t=>mix(s0,s1,t),TT=Array.from({length:K2+1},(_,i)=>i/K2);
   b.skin(TT.map(t=>[A(t)[0],y(t),A(t)[1]]),TT.map(t=>[C(t)[0],y(t),C(t)[1]]),'#d3c7ae','conc');
   for(const E2 of[A,C])for(let i=0;i<K2;i++){const p=E2(i/K2),q=E2((i+1)/K2),ya=y(i/K2),yb=y((i+1)/K2),g0=lift(...p)-G0-.4,g1=lift(...q)-G0-.4,w=b.wall(p,q),l=w.L;for(const z of[-.2,.2])w.face([[0,g0,z],[l,g1,z],[l,yb+.3,z],[0,ya+.3,z]],ST,'lime');w.face([[0,ya+.3,-.24],[l,yb+.3,-.24],[l,yb+.3,.24],[0,ya+.3,.24]],LC);
     w.beam([0,ya+1.35,0],[l,yb+1.35,0],.05,'#8f979b').beam([0,ya+.42,0],[l,yb+.42,0],.04,'#8f979b');const m=Math.round(l/(small?.6:.2));for(let k=0;k<m;k++){const x=l*k/m;w.bx(x-.012,x+.012,ya+(yb-ya)*k/m+.42,ya+(yb-ya)*k/m+1.35,-.012,.012,'#8f979b');}}
   const w=b.wall(n0,s0);for(let i=0;i<5;i++)w.bx(.3,w.L-.3,0,1.5-.3*(i+1),i*.36,.36+i*.36,'#cfc4aa');w.bx(0,w.L,0,1.5,-.2,0,ST,'lime');
   done('Fairbairn Street ramp');}

  /* ================= timekeepers' tower by the car park: four floors with twin gables, and the screen on its street side ================= */
  {const p=[[72.6,1191.2],[78.2,1187.5]],f=b.wall(p[0],p[1]),L=f.L,D=4,E=10.2,C2='#e3ddca';for(let i=0;i<4;i++){const y=i*2.55;f.bx(0,L,y,y+1.05,-D,0,C2).bx(.12,L-.12,y+1.05,y+2.35,-D+.12,-.12,i?GL:'#8d8b80',i>1?'glass':'plain').bx(-.12,L+.12,y+2.35,y+2.55,-D-.12,.12,'#f0ece0');for(let x=0;x<=L+.01;x+=L/4)for(const z of[-.08,-D+.08])f.bx(x-.07+(x<.1?.07:x>L-.1?-.07:0),x+.07+(x<.1?.07:x>L-.1?-.07:0),y+1.05,y+2.35,z-.08,z+.08,C2);}
   for(let i=0;i<2;i++){const a=L/2*i,m=a+L/4,c=a+L/2;for(const z of[.02,-D-.02])f.face([[a,E,z],[c,E,z],[m,E+1.5,z]],C2,'board');f.face([[a-.15,E-.12,.35],[m,E+1.56,.35],[m,E+1.56,-D-.35],[a-.15,E-.12,-D-.35]],'#c9cfcd','corr').face([[m,E+1.56,.35],[c+.15,E-.12,.35],[c+.15,E-.12,-D-.35],[m,E+1.56,-D-.35]],'#c9cfcd','corr');}
   const s=b.wall(at2(f,0,-D),at2(f,0,0));s.bx(.1,3.9,3.7,8.8,.16,.42,'#171a1d').bx(.25,3.75,3.85,8.65,.42,.44,'#2743a8','glass').bx(.25,3.75,3.85,5,.44,.45,'#c9443a').bx(.25,3.75,7.2,8.65,.44,.45,'#5c83d6');
   done("Timekeepers' tower");}
  function at2(w,x,z){const p=at(w,x,0,z);return[p.x,p.z];}

  /* ================= South Fremantle Football Club: long flat roof over a covered stand, open seating in front ================= */
  {const f=b.wall([73.7,1263.3],[79.3,1229.3]),L=f.L,CL='#e6e4dc',RFc='#cbc4b8',Y=5;
   const body=[[52.4,1211.7],[65.4,1213.7],[65.4,1216.6],[77.4,1218.6],[75.6,1227.6],at2(f,L-3.6,-1.2),at2(f,L-3.6,-11.5),at2(f,0,-11.5),at2(f,0,-4.8),[67.5,1273.2],[61.7,1272.3],[60.6,1279.2],[35.8,1275.2],[36.7,1268.4],[34.7,1267.4],[39.5,1240.6],[42.5,1241.2],[47.5,1213.6],[50.9,1214.3]];
   b.prism(body,0,4.7,CL);b.prism(body,4.7,5.05,RFc,'conc',.12);
   const over=[at2(f,L-3.6,-11.6),at2(f,L-3.6,-4.7),at2(f,-.1,-4.7),at2(f,-.1,-11.6)];b.prism(over,Y+.02,Y+.4,RFc,'conc');
   f.bx(-.1,L-3.4,Y-.45,Y+.72,-4.9,-4.68,'#f4f2ec').bx(-.1,L-3.4,Y+.72,Y+.8,-4.95,-4.6,'#c9ccca');tx(f,'SOUTH FREMANTLE FOOTBALL CLUB',(L-3.5)/2,Y+.13,-4.65,(L-3.5)*.8,.8,'#b7232b');
   const gw=f.sub(0,0,-11.45);gw.bx(.2,L-3.8,2.9,4.6,0,.06,GL,'glass');for(let x=.2;x<=L-3.7;x+=2)gw.bx(x-.04,x+.04,2.9,4.6,.05,.12,WH);
   for(let x=.3;x<L-3.4;x+=6.05)f.cyl(x,0,-4.95,.1,Y-.4,'#dfe0dc',.1,8);
   // seven rows in the open, five under cover
   const RW=[];for(let i=0;i<6;i++)RW.push([-.35-i*.76,.35+i*.27,0]);for(let i=0;i<6;i++)RW.push([-5.1-i*.98,2+i*.2,1]);
   RW.forEach(([z,y,c],r)=>{const d=c?.98:.76;f.bx(.2,L-3.8,0,y,z-d,z,c?'#8a8880':'#d2d0c8','conc');const col=c?'#30363b':'#d9e6de';if(small){f.bx(.6,L-4.3,y+.36,y+.42,z-.62,z-.2,col).bx(.6,L-4.3,y+.42,y+.8,z-.66,z-.6,col);}else for(let x=.75;x<L-4.3;x+=.56){if(Math.abs(x-L*.3)<.75||Math.abs(x-L*.62)<.75)continue;f.bx(x-.22,x+.22,y+.36,y+.42,z-.6,z-.2,col).bx(x-.22,x+.22,y+.42,y+.78,z-.65,z-.59,col);}
     for(let x=.9;x<L-4.4;x+=.75+rnd()*.9){if(Math.abs(x-L*.3)<.85||Math.abs(x-L*.62)<.85)continue;const p=at2(f,x,z-.38);SPOTS.push([p[0],p[1],G0+y-.03,1,2.2]);}});
   f.bx(.1,L-3.7,0,1.05,-.16,0,'#f0efe9').bx(.1,L-3.7,1.05,1.1,-.2,.04,'#c9ccca');
   // red steps at the car park end, the white stair block behind them
   for(let i=0;i<8;i++)f.bx(L-3.5,L-.2,0,.28*(i+1),-.6-(i+1)*.42,-.6-i*.42,'#a24338','brick');f.bx(L-3.5,L-.1,0,2.24,-7,-3.95,'#a24338','brick');
   b.prism([[66,1217],[77.1,1219],[75.7,1227.2],[64.6,1225.3]],5.05,6.3,'#eeece6');b.prism([[66.3,1217.5],[76.6,1219.4],[75.3,1226.7],[65,1224.8]],6.3,6.36,'#d5d7d4');
   b.prism([[52.8,1212.6],[60,1213.7],[59,1219.6],[51.8,1218.4]],5.05,5.9,'#eeece6');
   {const c=b.wall([61.8,1272],[67.4,1273]);c.bx(.3,5.4,1,2.2,.01,.05,GL,'glass');const s=b.wall([35.9,1275.1],[60.4,1279.1]);for(let x=2;x<23;x+=3.4)s.open(x,1.4,1.4,1.2,'rect',{s:WH,sw:.08,bars:[1,0]});const n=b.wall([65.2,1213.6],[52.6,1211.6]);n.open(4,1.2,1.6,1.4,'rect',{s:WH,sw:.08,bars:[1,0]}).bx(8,10,0,2.4,.01,.06,'#5b6467');
    const e=b.wall([39.4,1241],[34.8,1267.2]);for(let x=2.5;x<25;x+=3.6)e.open(x,1.4,1.6,1.3,'rect',{s:WH,sw:.08,bars:[1,0]});}
   // solar panels and roof plant
   const sol=(x,z,w,d)=>{const s=f.sub(x,5.12,z);s.face([[0,.12,0],[w,.12,0],[w,.42,-d],[0,.42,-d]],'#22335a','metal').face([[0,.42,-d],[w,.42,-d],[w,0,-d],[0,0,-d]],'#8d9494');for(let k=1;k<w;k+=1.05)if(!small)s.face([[k,.125,0],[k+.04,.125,0],[k+.04,.43,-d],[k,.43,-d]],'#c3cad3');};
   for(let r=0;r<5;r++)sol(1.5,-13.4-r*2.35,14.5,1.7);for(let r=0;r<3;r++)sol(-9,-19-r*2.4,8,1.7);for(let r=0;r<4;r++)sol(19,-27-r*2.2,8,1.6);for(let r=0;r<3;r++)sol(4,-30-r*2.3,8.5,1.7);
   for(const[x,z]of[[17,-20],[22,-14],[8,-26.4],[28,-23],[-4,-29],[15,-34]])f.bx(x-.6,x+.6,5.05,5.9,z-.5,z+.5,'#d3d6d3');
   b.prism([[51.6,1272],[60.8,1273.6],[60,1278.7],[50.8,1277.2]],5.05,5.2,'#e9ebe8','corr');
   for(let x=3;x<L-4;x+=7)lt(f,x,4.3,-7.5,8);
   done('South Fremantle Football Club');}

  /* ================= the former Dockers headquarters: a zigzag roof bent round the end of the ground ================= */
  {const poly=[[46,1294],[65,1292],[66,1295],[69,1295],[69,1292],[76,1292],[77,1298],[78,1297],[82,1312],[86,1322],[95,1335],[104,1344],[95,1355],[92,1352],[89,1355],[68,1342],[64,1344],[60,1339],[54,1326],[48,1309]];
   const FR=smooth([[74.6,1293.6],[76.8,1301.4],[80.6,1312.8],[84.6,1322.9],[93.6,1335.8],[102,1344]],64),SL=[0];for(let i=1;i<FR.length;i++)SL.push(SL[i-1]+dist(FR[i],FR[i-1]));
   const pt=s=>{let i=1;while(i<FR.length-1&&SL[i]<s)i++;const t=(s-SL[i-1])/(SL[i]-SL[i-1]),p=mix(FR[i-1],FR[i],t),l=dist(FR[i-1],FR[i]),n=[-(FR[i][1]-FR[i-1][1])/l,(FR[i][0]-FR[i-1][0])/l];return{p,n};}; // n points into the building
   const G=9,LL=SL[FR.length-1],YV=6.7,YR=8.9,D=10.5,DG='#2c3a36',GR='#26332f',CRM='#e2dac3',inn=(s,d)=>{const q=pt(s);return[q.p[0]+q.n[0]*d,q.p[1]+q.n[1]*d];};
   // the body behind
   const back=[[46.6,1294.6],[64.6,1292.6],[65.6,1295.5],[69.5,1295.5],[69.6,1292.7],...Array.from({length:13},(_,i)=>inn(LL*i/12,3.2)),[94.8,1354],[92,1351.2],[88.8,1354],[68.1,1341.2],[64.2,1343.2],[60.5,1338.7],[54.6,1325.7],[48.6,1308.8]];
   b.prism(back,0,6.4,CRM);b.prism(back,6.4,6.75,'#eceeeb','conc',.08);b.prism([[47,1295],[64.2,1293],[65.4,1296],[69,1310],[52,1314.5],[49,1308.5]],6.75,8.4,'#efe9d8');b.prism([[47.3,1295.4],[63.9,1293.5],[65,1296.2],[68.6,1309.7],[52.2,1314],[49.4,1308.3]],8.4,8.5,'#e6e8e5');
   for(const[p,q,n]of[[[48.4,1308.6],[46.5,1294.8],4],[[54.4,1325.6],[48.7,1309.2],4],[[60.3,1338.6],[54.8,1326],3],[[88.6,1353.8],[68.4,1341.4],6],[[46.8,1294.5],[64.4,1292.5],5]]){const w=b.wall(q,p),w2=b.wall(p,q);const c=[72,1322],k=w.m.elements[8]*(c[0]-p[0])+w.m.elements[10]*(c[1]-p[1])<0?w:w2;for(let i=0;i<n;i++){const x=k.L*(i+.5)/n;for(const y of[1,4])k.open(x,y,1.7,1.3,'rect',{s:'#cbb98f',sw:.1,bars:[1,0]});}}
   // front: brick base, balcony, dark glass, green posts, and a gable to each bay
   const run=(d,y0,y1,c,m)=>{const P=Array.from({length:37},(_,i)=>inn(LL*i/36,d));b.skin(P.map(p=>[p[0],y0,p[1]]),P.map(p=>[p[0],y1,p[1]]),c,m);},flat=(d0,d1,y,c,m)=>b.skin(Array.from({length:37},(_,i)=>{const p=inn(LL*i/36,d0);return[p[0],y,p[1]];}),Array.from({length:37},(_,i)=>{const p=inn(LL*i/36,d1);return[p[0],y,p[1]];}),c,m);
   run(2.6,0,3.1,'#b99a78','brick');run(1.9,3.35,YV,GR,'glass');run(.55,3,3.4,'#dfe0dc');flat(.55,3.4,3.4,'#a9a79e','conc');flat(.55,3.4,3.02,'#c9c6ba');
   for(let i=0;i<G*(small?1:3);i++){const s=LL*(i+.5)/(G*(small?1:3)),w=(small?1.6:.9),a=pt(s),f=b.wall(inn(s+w,2.58),inn(s-w,2.58));const F=f.m.elements[8]*-a.n[0]+f.m.elements[10]*-a.n[1]>0?f:b.wall(inn(s-w,2.58),inn(s+w,2.58));F.bx(.15,F.L-.15,i%4===2?0:.95,2.35,0,.05,i%4===2?'#1d2526':GL,i%4===2?'plain':'glass').bx(.1,F.L-.1,.88,.95,0,.09,'#dcd6c4');}
   for(let i=0;i<36;i++){const p=inn(LL*i/36,.6),q=inn(LL*(i+1)/36,.6);for(const y of[4.4,...(small?[]:[3.7,3.95,4.18])])b.beam([p[0],y,p[1]],[q[0],y,q[1]],.045,'#cfd4d2');}
   for(let i=0;i<G*4;i++){const p=inn(LL*(i+.5)/(G*4),1.86);b.bx(p[0]-.05,p[0]+.05,3.4,YV+.4,p[1]-.05,p[1]+.05,'#4b5a55');}
   for(let i=0;i<=G;i++){const s=LL*i/G,p=inn(s,.35),q=inn(s,D);b.cyl(p[0],0,p[1],.12,YV-.05,GN,.12,8).beam([p[0],YV-.15,p[1]],[q[0],YV-.15,q[1]],.14,GN,.26);if(i<G){const c=LL*(i+.5)/G,e=LL*(i+1)/G,A=inn(s,-.35),R1=inn(c,-.35),C=inn(e,-.35),A2=inn(s,D),R2=inn(c,D),C2=inn(e,D),a=inn(s,1.9),r=inn(c,1.9),k=inn(e,1.9);
      b.face([[A[0],YV,A[1]],[R1[0],YR,R1[1]],[R2[0],YR,R2[1]],[A2[0],YV,A2[1]]],'#eceeed','corr').face([[R1[0],YR,R1[1]],[C[0],YV,C[1]],[C2[0],YV,C2[1]],[R2[0],YR,R2[1]]],'#e2e5e4','corr').face([[a[0],YV-.05,a[1]],[k[0],YV-.05,k[1]],[r[0],YR-.12,r[1]]],GR,'glass').face([[A2[0],YV,A2[1]],[C2[0],YV,C2[1]],[R2[0],YR,R2[1]]],'#dcd9cc').beam([A[0],YV-.08,A[1]],[R1[0],YR-.08,R1[1]],.07,GN,.22).beam([R1[0],YR-.08,R1[1]],[C[0],YV-.08,C[1]],.07,GN,.22);
      if(i>1){const m=(t,d,y)=>{const x=mix(inn(c,d),inn(e,d),t);return[x[0],YR+(YV-YR)*t+y,x[1]];};b.face([m(.14,2.2,.06),m(.86,2.2,.06),m(.86,8.6,.06),m(.14,8.6,.06)],'#22335a','metal');if(!small)for(const t of[.32,.5,.68])b.face([m(t,2.2,.075),m(t+.012,2.2,.075),m(t+.012,8.6,.075),m(t,8.6,.075)],'#c3cad3');}}}
   for(let i=0;i<G;i+=2){const p=inn(LL*(i+.5)/G,1.2);lt(b,p[0],5.6,p[1],7);}
   // brick apron and grass in front
   const ap=Array.from({length:25},(_,i)=>inn(LL*i/24,2.6)),ao=Array.from({length:25},(_,i)=>inn(LL*i/24,-.9));b.skin(ap.map(p=>[p[0],.06,p[1]]),ao.map(p=>[p[0],.06,p[1]]),'#a9604c','brick');
   {const P=smooth(OUT,240,1),near=p=>P.reduce((a,c)=>dist(c,p)<dist(a,p)?c:a),gr=ao.map(near).map((p,i)=>mix(p,ao[i],-.02));b.skin(ao.map(p=>[p[0],.05,p[1]]),gr.map(p=>[p[0],.05,p[1]]),'#76a23f');const pa=[4.6,5].map(k=>inn(k*LL/9,-.9)),pg=pa.map(near);b.face([[pa[0][0],.075,pa[0][1]],[pa[1][0],.075,pa[1][1]],[pg[1][0],.075,pg[1][1]],[pg[0][0],.075,pg[0][1]]],'#a9604c','brick');}
   done('Former Dockers headquarters');}

  /* ================= grass bank and shelter shed at the south end ================= */
  {const g=[[109.6,1341.4],[124.8,1347.6],[123,1357.4],[106.4,1350.6]],rows=[0,.25,.5,.75,1].map(t=>Array.from({length:7},(_,i)=>{const p=mix(mix(g[0],g[3],t),mix(g[1],g[2],t),i/6);return[p[0],.07+t*(.5+i/6*1.7),p[1]];}));b.mesh(rows,'#76a83f');b.face([...rows.map(r=>r[0]),[g[3][0],0,g[3][1]],[g[0][0],0,g[0][1]]],'#6f7f49');
   const bk=rows[4];b.skin(bk.map(p=>[p[0],0,p[2]]),bk,'#b5aa94','conc');for(let i=0;i<70;i++){const u=rnd(),t=.12+rnd()*.76,p=mix(mix(g[0],g[3],t),mix(g[1],g[2],t),.06+u*.88);if(SPOTS.every(s=>Math.hypot(s[0]-p[0],s[1]-p[1])>.8))SPOTS.push([p[0],p[1],G0+.07+t*(.5+(.06+u*.88)*1.7),0,1.4]);}
   const f=b.wall([106.9,1356.2],[120.2,1361.6]),F=f.m.elements[10]<0?f:b.wall([120.2,1361.6],[106.9,1356.2]),L=F.L,D=9,E=3;F.bx(0,L,0,E,-D,-D+.2,CR).bx(0,.2,0,E,-D,-.2,CR).bx(L-.2,L,0,E,-D,-.2,CR).bx(.2,L-.2,0,.12,-D,-.1,'#bdb7a8','conc').bx(.2,L-.2,0,E,-4.4,-4.2,'#cfc6ad');F.gable(-.3,L+.3,-D-.3,.3,E,1.1,'#b9d0bd',{ov:.2,wall:CR,fascia:'#8fa895'});
   for(let x=0;x<=L+.01;x+=L/4)F.bx(x-.07,x+.07,0,E,-.25,-.1,'#7d9484');for(let i=0;i<3;i++)F.bx(.6,L-.6,.4+i*.3,.46+i*.3,-1.4-i*.8,-1-i*.8,'#8a6a49','board');
   b.prism([[101.2,1346.4],[109.2,1341.2],[106,1350.6],[104.6,1354],[96.4,1354.6]],.02,.05,'#a9604c','brick');
   done('Oval shelter shed');}

  /* ================= fence, advertising boards, dugouts, net and floodlights ================= */
  {const NN=low?90:180,P=smooth(OUT,NN,1).slice(0,-1),n=P.length,ang=p=>Math.atan2(p[1]-mid[1],p[0]-mid[0]);
   // leave the fence open at the race in front of the club and at the path from the school
   const GAP=[[92,1236.4,1.6],[88.6,1314,1.4]],inG=p=>GAP.some(g=>Math.hypot(p[0]-g[0],p[1]-g[1])<g[2]);
   P.forEach((p,i)=>{const q=P[(i+1)%n],m=mix(p,q,.5);if(inG(m))return;const w=b.wall(p,q),l=w.L,terr=I.some((v,j)=>j%4===0&&Math.hypot(v[0]-p[0],v[1]-p[1])<8)&&p[1]<1346,south=p[1]>1296&&p[0]<152||p[0]<90&&p[1]>1262;const z=w.m.elements[8]*(mid[0]-p[0])+w.m.elements[10]*(mid[1]-p[1])>0?1:-1;
     w.cyl(0,0,0,.045,1.08,terr?'#8d9393':'#eef0ec',.045,6).beam([0,1.05,0],[l,1.05,0],.06,terr?'#a6abab':'#f4f5f1');
     if(terr)w.bx(0,l,.05,1,-.015,.015,'#4a4c46');else if(south){w.bx(.02,l-.02,.12,.92,z*.05-.02,z*.05+.02,'#f2f3f0');if(Math.floor(i/2)%3)w.bx(i%2?0:.25,i%2?l-.25:l,.24,.8,z*.07-.01,z*.07+.01,AD[Math.floor(i/2)*5%12]);}else w.beam([0,.55,0],[l,.55,0],.045,'#f4f5f1');});
   // team benches inside the fence
   for(const[x,z,l]of[[98.8,1225.8,6],[93.6,1235.2,3.4],[89.3,1250.4,5.6],[86.9,1259.6,5.6]]){const a=ang([x,z]),c=[156,1259],r=Math.atan2(c[1]-z,c[0]-x),f=b.sub(x+Math.cos(r)*1.3,0,z+Math.sin(r)*1.3,-r+Math.PI/2);f.bx(-l/2,l/2,0,1.9,-.55,-.48,'#c9d0d0').bx(-l/2,-l/2+.06,0,1.9,-.5,.45,'#c9d0d0').bx(l/2-.06,l/2,0,1.9,-.5,.45,'#c9d0d0').face([[-l/2-.1,1.86,-.65],[l/2+.1,1.86,-.65],[l/2+.1,2.1,.8],[-l/2-.1,2.1,.8]],'#dfe3e3','corr').bx(-l/2+.2,l/2-.2,.4,.47,-.35,.05,'#b3322c','board');}
   // the net behind the northern goal
   if(!small){const q=K.ovalNet||[[205.5,1187.4],[190.6,1177.6]],w=b.wall(q[1],q[0]);const hN=9;for(const x of[0,w.L/2,w.L])w.cyl(x,0,0,.09,hN,'#1f2324',.07,8);for(let y=2;y<=hN;y+=.7)w.beam([0,y,0],[w.L,y,0],.02,'#3c4244');for(let x=.7;x<w.L;x+=.7)w.beam([x,2,0],[x,hN,0],.02,'#3c4244');}
   // five floodlight towers: tapered steel poles, each with a frame of lamps turned to the middle of the ground
   for(const[x,z]of[[246.2,1208.4],[236.3,1286.2],[192.4,1345.6],[81.9,1222.2],[139.6,1158.2]]){const y0=Math.max(0,lift(x,z)-G0),a=Math.atan2(mid[0]-x,mid[1]-z),hT=31;b.cyl(x,-.5,z,.36,hT+.5,'#c3cacd',.17,12,'metal').cyl(x,0,z,.6,.35+y0,'#a8a59b',.6,12);const t=b.sub(x,hT,z,a);for(let r=0;r<4;r++){t.bx(-2.3,2.3,-.4+r*.85,-.32+r*.85,.1,.18,'#aab2b5');for(let k=0;k<5;k++)t.sub(-1.9+k*.95,-.05+r*.85,.3).put(new THREE.BoxGeometry(.62,.55,.22).rotateX(.42),'#8f989b').put(new THREE.BoxGeometry(.52,.45,.05).rotateX(.42).translate(0,-.06,.12),'#f2f5f3');}for(const s of[-1.4,1.4])t.bx(s-.05,s+.05,-.6,2.4,.02,.1,'#aab2b5');}
   done('Oval fence and floodlights');}

  /* ================= Fremantle District Police Complex, still being built (due mid-2027): four floors behind scaffolding ================= */
  {const S=[[16.4,1242],[29.6,1242],[35.6,1294],[33,1301.6],[-6,1301.6],[-7.2,1295],[-.4,1279]],ok=S.every(p=>!nearRoad(p[0],p[1],.4));if(ok){const N4=4,FH=4.1;for(let i=0;i<=N4;i++)b.prism(S,i*FH,i*FH+.35,i===N4?'#e9ecec':'#b9b8b1','conc');const inS=offset(S,-1.4);b.prism(inS,.35,N4*FH,'#8f9490','conc');for(let i=0;i<N4;i++)for(let e=0;e<S.length;e++){const p=S[e],q=S[(e+1)%S.length],l=dist(p,q);for(let d=0;d<l;d+=6.2){const c=mix(p,q,d/l),m=mix(c,[14,1275],.03);b.bx(m[0]-.25,m[0]+.25,i*FH+.35,(i+1)*FH,m[1]-.25,m[1]+.25,'#a5a49d');}}
     // scaffold with grey mesh
     const sc=offset(S,.9);for(let e=0;e<sc.length;e++){const p=sc[e],q=sc[(e+1)%sc.length],w=b.wall(p,q),l=w.L,m=Math.round(l/2.4);if([0,.25,.5,.75,1].some(t=>nearRoad(...mix(p,q,t),.2)))continue;for(let k=0;k<=m;k++)w.bx(l*k/m-.03,l*k/m+.03,0,N4*FH+1.6,-.03,.03,'#b9bfc0');for(let y=2;y<N4*FH+1.7;y+=2){w.beam([0,y,0],[l,y,0],.05,'#b9bfc0');w.bx(0,l,y-.06,y,-.8,-.05,'#9b8f78','board');}for(let k=0;k<m;k++)for(let y=0;y<8;y++)if((k*7+y*5+e*3)%4)w.bx(l*k/m+.05,l*(k+1)/m-.05,y*2+.1,y*2+1.85,.03,.045,(k+y)%5===2?'#3f6f9f':'#8b9395');}}
   done('Police complex under construction');}

  /* trees: big Moreton Bay figs behind the terraces, the two pines at the gates; nothing growing on the ground or the steps */
  const inP=(x,z,Q)=>{let c=false;for(let i=0,j=Q.length-1;i<Q.length;j=i++)if((Q[i][1]>z)!==(Q[j][1]>z)&&x<(Q[j][0]-Q[i][0])*(z-Q[i][1])/(Q[j][1]-Q[i][1])+Q[i][0])c=!c;return c;},ring=[...I,...O.slice().reverse()];
  const OFF=[[187.4,1172.6],[111.2,1145.5],[106.1,1149],[98.2,1152.7],[87.9,1157.8],[74.7,1164.9],[71.4,1183.4],[85.5,1303.7],[86.8,1308.6],[123,1342.9],[143.6,1141.1],[247.1,1203.8],[255.9,1220.6],[255.8,1237.8],[287.6,1218.3]],
    FIG=[[188.3,1156.4],[279.3,1203.3],[284,1209.6]],shapes=[ring,OUT,[[208,1161],[224,1159],[294,1220],[283,1229],[218,1167]],[[14,1238],[33,1238],[43,1305],[-11,1306],[-11,1294]],[[104,1353],[123,1361],[119,1374],[100,1367]]];
  (K.replant=K.replant||[]).push((k,x,z)=>OFF.some(q=>Math.hypot(q[0]-x,q[1]-z)<.6)||shapes.some(Q=>inP(x,z,Q))||O.some((o,j)=>j%2===0&&Math.hypot(o[0]-x,o[1]-z)<1.7)?null:FIG.some(q=>Math.hypot(q[0]-x,q[1]-z)<.6)?'streetfig':k);
  const gz=(x,z)=>GY+Math.max(0,G0+TOP-lift(x,z)-.15);for(const[x,z,r,h2]of[[251.5,1204.6,9.5,14.5],[256.6,1225.6,11.5,15.5],[266,1242,9,12]])K.plant('fig',x,z,r,h2,gz(x,z));
  K.plant('norfolk',146.4,1141.6,2.6,19,GY+.4);K.plant('norfolk',168.6,1138.8,2,12.5,GY);
  SPOTS.forEach(s=>s.push(rnd()*s[4]));SPOTS.sort((a,c)=>c[5]-a[5]);K.ovalSpots=SPOTS.filter(s=>free(s[0],s[1])||s[2]>.9);
}
