/* South Metropolitan TAFE, Fremantle campus, 1 Fleet Street: Blocks A to G between Slip Street and Fleet Street.
   Plans are OSM footprints, checked against aerial imagery. Fronts, colours, windows and doors follow Google Street View (April and November 2024) and the
   Architecture Australia article on the Challenger TAFE Maritime Centre (2006). Heights are scaled off those pictures. Sides that no picture shows are plain.
   Every block has its own frame: x runs along Slip Street towards the town, z towards Fleet Street, from the corner nearest Slip Street and the sea.
   TAFE_REPLACED lists the plain footprints these stand in for. Check: node tools/audit/tafe.js */
export const TAFE_REPLACED=[[-546,395],[-505,374],[-477,407],[-465,390],[-420,400],[-360,415],[-575,369],[-589,366],[-541,362],[-601,363]];
const D=Math.PI/180;
export function makeTafe({small,THREE,K,GY,root,put,light,text}){
  const WH='#eef0ee',ZINC='#a9afb1',ZROOF='#8f9a9f',ZL='#bfc2bd',STEEL='#4b5256',BEIGE='#aaa491',GL='#2b3d49',AQ='#5fa3b8',BRICK='#bb5b41',BRD='#a14b36',GREEN='#8fc25a',IRON='#e9ebe8',BLUE='#2a5c98',DARK='#22282c';
  /* wall frames, z outwards. front: towards Fleet Street, x as in the block. back: Slip Street side, x from the block's far end. west: x is distance from Slip Street. east: x from the Fleet Street end */
  const front=(b,z)=>b.sub(0,0,z),back=(b,z,L)=>b.sub(L,0,z,Math.PI),west=(b,x)=>b.sub(x,0,0,-Math.PI/2),east=(b,x,L)=>b.sub(x,0,L,Math.PI/2);
  /* one long bay with a lopsided roof: x0 to x1, ridge at xr. Eave heights a and c, ridge height r */
  const bay=(b,x0,x1,xr,z0,z1,a,r,c,wall,roof,o={})=>{const P=[[x0,0],[x1,0],[x1,c],[xr,r],[x0,a]],e=.14,t=.07;b.ext(P,z0,z1-z0,wall,o.wm||'corr');
    b.face([[x0,a+t,z0-e],[xr,r+t,z0-e],[xr,r+t,z1+e],[x0,a+t,z1+e]],o.steep||roof,'corr').face([[xr,r+t,z0-e],[x1,c+t,z0-e],[x1,c+t,z1+e],[xr,r+t,z1+e]],roof,'corr');
    for(const z of[z0-e,z1+e])b.beam([x0,a+.02,z],[xr,r+.02,z],.1,o.trim||roof,.2).beam([xr,r+.02,z],[x1,c+.02,z],.1,o.trim||roof,.2);return b;};
  /* a window of n by m panes on a wall frame */
  const win=(f,x,y,w,h,n,m,c,o={})=>{const s=o.s===undefined?.1:o.s;f.bx(x-s,x+w+s,y-s,y+h+s,0,.07,c).bx(x,x+w,y,y+h,.07,.09,o.g||GL,'glass');if(small)return f;const t=o.t||.035;for(let i=1;i<n;i++)f.bx(x+w*i/n-t,x+w*i/n+t,y,y+h,.08,.12,c);for(let i=1;i<m;i++)f.bx(x,x+w,y+h*i/m-t,y+h*i/m+t,.08,.12,c);return f;};
  const pave=(b,pts,c,y,k,rough=1)=>{const v=new THREE.Vector3();K.flat([{r:[pts.flatMap(([x,z])=>{v.set(x,0,z).applyMatrix4(b.m);return[v.x,v.z];})]}],GY+y,K.M(c,{roughness:rough}),k);};
  const clear=(b,x,z,m=.4)=>{const v=new THREE.Vector3(x,0,z).applyMatrix4(b.m);return!nearRoad(v.x,v.z,m)&&!onWater(v.x,v.z);};

  /* ---------- the Maritime Centre, 2005: three sawtooth sheds side by side ---------- */
  const S=root(-545,371,16.9*D),L=48,W=7.05;
  {const b=S,ER=6.4,RR=8.75;
   for(let i=0;i<3;i++){const x=i*W,z0=[0,.3,6][i];bay(b,x,x+W,x+W*.22,z0,L,ER,RR,ER,ZINC,ZROOF,{trim:'#c9cdcc'});}
   // the front skins are paler, and the third shed's sheeting runs sideways
   for(let i=0;i<3;i++){const x=i*W;b.ext([[x+.06,0],[x+W-.06,0],[x+W-.06,ER],[x+W*.22,RR-.06],[x+.06,ER]],L,.05,ZL,i===2?'board':'corr');}
   for(let i=1;i<3;i++)b.bx(i*W-.2,i*W+.2,0,ER+.1,L-.05,L+.4,STEEL).bx(i*W-.3,i*W+.3,ER-.1,ER+.5,L-.05,L+.5,'#6d7578');
   const stack=(f,x,w,sl)=>{f.bx(x-.06,x+w+.06,0,5.98,0,.05,WH);
     for(const[y0,y1,yt]of[[4.2,5.92,5.2],[.6,2.4,1.55]]){f.bx(x,x+w,y0,yt-.03,.05,.09,GL,'glass').bx(x,x+w,yt+.03,y1,.05,.09,AQ,'glass').bx(x,x+w,yt-.03,yt+.03,.05,.12,'#dfe5e6');f.bx(x+w*.68-.03,x+w*.68+.03,y0,yt,.05,.11,'#1b2429');}
     f.bx(x,x+w,3.28,3.32,.05,.07,'#c6ccce').bx(sl,sl+.34,.6,5.92,.05,.1,WH);for(const[y0,y1]of[[4.2,5.92],[.6,2.4]])f.bx(sl+.03,sl+.31,y0,y1,.1,.12,GL,'glass');};
   const f=front(b,L+.05);stack(f,2.4,3.5,1.04);stack(f,2*W+2.45,3.4,2*W+1.2);
   // the entry: a steel portal, a glass-fronted balcony across the middle shed, doors above and below
   {const x=W,a=x+2.15,c=x+4.5;f.bx(a,c,0,6.2,0,.04,DARK).bx(a+.4,c-.1,.05,2.55,.04,.1,'#3a5a68','glass').bx(a+.3,c,2.6,2.98,.04,.12,'#8a8f8c','board').bx(a+.4,c-.1,3.1,5.7,.04,.1,'#4a6a78','glass');
     for(const y of[.05,3.1])for(const u of[.4,1.32,2.2])f.bx(a+u-.05,a+u+.05,y,y+2.5,.1,.15,'#d5dbdc');for(const y of[2.1,5.1])f.bx(a+.4,c-.1,y-.04,y+.04,.1,.14,'#d5dbdc');
     for(const u of[a,c]){f.bx(u-.12,u+.12,0,6.3,0,.24,STEEL).bx(u-.12,u+.12,0,6.3,1.75,1.99,STEEL).bx(u-.1,u+.1,6.1,6.36,0,2,STEEL);}f.bx(a-.12,c+.12,6.1,6.36,1.75,2,STEEL);for(let z=.2;z<1.7;z+=.25)f.bx(a,c,6.14,6.26,z,z+.09,STEEL);
     f.bx(x+.25,x+W-.25,2.92,3.08,.05,1.9,'#8d9496').bx(x+.25,x+W-.25,3.1,4.35,1.82,1.86,'#a8c8c6').bx(x+.2,x+W-.2,4.35,4.41,1.79,1.89,'#c9cfd0');for(let u=.25;u<=W-.2;u+=1.31)f.bx(x+u-.025,x+u+.025,3.08,4.38,1.86,1.9,'#c9cfd0');
     f.bx(x+W-1.55,x+W-1.21,3.2,5.9,0,.06,GL,'glass').bx(c+.45,c+.95,1.5,2,.02,.05,'#c23b32').bx(a+.2,c+1,0,.1,0,2.4,'#b9b7ae');light(f,(a+c)/2,2.7,1.2,6,'cool');}
   // the long side facing the car park. x is metres from Slip Street
   {const g=west(b,0),shade=(x0,x1,fins)=>{g.bx(x0,x1,5.35,5.47,0,.85,BEIGE);for(const x of fins)g.bx(x-.17,x+.17,3.95,5.4,0,.85,BEIGE);for(let i=0;i<fins.length-1;i++){const p=fins[i]+.3,q=fins[i+1]-.3,m=p+(q-p)*(i%2?.62:.42);g.bx(p,q,4.1,5.1,0,.05,'#dfe4e4').bx(i%2?p:m,i%2?m:q,4.14,5.06,.05,.08,GL,'glass');}};
    shade(1.3,25.6,[1.5,7.4,13.3,19.2,25.4]);shade(31.8,46.9,[32,37.9,42.4,46.7]);
    for(const[x,w]of[[1.9,5.2],[13.4,5.2],[33.6,4.8]]){g.bx(x-.06,x+w+.06,.44,3.36,0,.05,WH).bx(x,x+w,.5,1.45,.05,.08,'#3d6f86','glass').bx(x,x+w,1.5,3.3,.05,.08,'#a9c3cc','glass').bx(x,x+w,2.36,2.4,.08,.1,WH);for(const k of[.33,.66])g.bx(x+w*k-.03,x+w*k+.03,.5,3.3,.08,.11,WH);}
    for(const x of[9.5,10.9,21.4,22.8,40,41.4,44.2,45.2,46.2])g.bx(x-.2,x+.2,.45,3.4,0,.05,WH).bx(x-.13,x+.13,.5,3.35,.05,.08,'#7fa3b1','glass');
    // side entry: a concrete fin and a tall steel screen
    g.bx(30.2,31.3,0,5.5,0,1.1,'#b7b4aa','conc').bx(26.6,30.2,0,2.7,0,.05,DARK).bx(27,29.8,.05,2.5,.05,.09,'#4a6a78','glass').bx(26.4,30.4,2.75,2.9,0,1.4,STEEL);
    for(let x=26.5;x<=30.1;x+=.9)g.bx(x-.05,x+.05,2.9,7,.9,1.02,'#6f6a5d');for(let y=3.2;y<7;y+=(small?1:.42))g.bx(26.4,30.2,y,y+.07,1.02,1.08,'#857f6f');light(g,28.4,2.6,.8,5,'cool');
    const k=2.35/(W*.22);b.ext([[.45,ER+.45*k],[1.45,ER+1.45*k],[1.3,RR+.1],[.35,RR-.55]],28.2,1.9,'#77705f','board');}
   // the Slip Street end: the same stacked window in the first shed, then the low flat roof with its railed deck of aerials
   {const g=back(b,0,W);stack(g,.5,3,4.3);g.bx(3.55,3.95,0,6,0,.7,BEIGE);const h=back(b,.3,2*W);h.bx(1.4,4.4,3.9,5.5,0,.06,GL,'glass').bx(1.3,4.5,3.8,3.9,0,.2,WH);
    b.bx(2*W,3*W-.4,0,5.9,2.4,6,ZINC,'corr').bx(2*W-.1,3*W-.3,5.9,6.1,2.3,6,'#c9cdcc');const r=(p,q)=>b.rod(p,q,.03,'#9aa2a5',5),x0=2*W+.3,x1=3*W-.8,y=7.2;b.bx(x0,x1,y-.1,y,2.6,9.2,'#6f777a');for(const x of[x0+.2,x1-.2])for(const z of[2.8,9])b.bx(x-.06,x+.06,5.9,y,z-.06,z+.06,STEEL);
    for(const h of[.5,1])for(const[p,q]of[[[x0,2.6],[x1,2.6]],[[x1,2.6],[x1,9.2]],[[x1,9.2],[x0,9.2]],[[x0,9.2],[x0,2.6]]])r([p[0],y+h,p[1]],[q[0],y+h,q[1]]);for(let z=2.6;z<9.3;z+=1.65)for(const x of[x0,x1])r([x,y,z],[x,y+1,z]);
    for(const[x,z,h]of[[x0,3.2,3.6],[x0+1.8,2.6,4],[x1,4.4,2.6],[x1-1,9.2,2.2]])b.rod([x,y,z],[x,y+h,z],.025,'#d9dcdc',4);b.cyl(x0+2.4,y,6,.12,1,'#8b9396',.12,8).bx(x0+1.4,x0+3.4,y+1,y+1.16,5.92,6.08,WH);}
   // plant on the third roof, a dish by the car park
   {const x0=2*W+3.1,x1=3*W-.3;b.bx(x0,x1,7.15,7.3,28,41,'#767e81');for(const z of[28.3,34.5,40.7])b.bx(x1-.2,x1,6.4,7.2,z-.1,z+.1,STEEL);for(let i=0;i<5;i++)b.bx(x0+.3,x1-.5,7.3,8.35,28.5+i*2.5,30.2+i*2.5,'#d8dbd8').cyl((x0+x1)/2,8.35,29.35+i*2.5,.55,.08,DARK,.55,12);}
   b.rod([2.6,8.4,9],[2.6,9.3,9],.05,'#b9bdbb').put(new THREE.SphereGeometry(.55,12,6,0,Math.PI*2,0,1).rotateX(1).translate(2.6,9.1,9.2),'#dfe2de');
   // dark glass link to Block A
   b.bx(3*W,3*W+4.6,0,5.6,21,33,'#39444a').bx(3*W-.2,3*W+4.7,5.6,5.85,20.8,33.2,'#c9cdcc').bx(3*W+.3,3*W+4.3,.3,5.2,33,33.06,'#35525f','glass').bx(3*W+.3,3*W+4.3,2.7,2.86,33.06,33.12,'#c9cfd0');
   put(b,'TAFE Maritime Centre');}

  /* ---------- brick halls with an arched iron roof. The arch rises over the way across, from eave a to crown a+r ---------- */
  const arc=(w,a,r,n=14)=>{const R=(w*w/4+r*r)/(2*r),q=[];for(let i=0;i<=n;i++){const x=-w/2+w*i/n;q.push([x+w/2,a+r-R+Math.sqrt(R*R-x*x)]);}return q;};
  const vault=(b,along,w,l,a,r,c,o=.55)=>{const q=arc(w+2*o,a-.12,r+.16),p=(s,t)=>along==='z'?[s[0]-o,s[1]+t[1],t[0]]:[t[0],s[1]+t[1],s[0]-o];b.skin(q.map(s=>p(s,[-o,.1])),q.map(s=>p(s,[l+o,.1])),c,'corr').skin(q.map(s=>p(s,[-o,-.12])),q.map(s=>p(s,[l+o,-.12])),'#8c5a48');
    for(const t of[-o,l+o])b.skin(q.map(s=>p(s,[t,.12])),q.map(s=>p(s,[t,-.24])),'#cdd9c8');for(const s of[q[0],q[q.length-1]]){const A=p(s,[-o,0]),B=p(s,[l+o,0]);b.beam(A,B,.2,'#d3dccd',.24);}};
  const endWall=(b,w,l,a,r,c)=>{const q=arc(w,a,r),sh=[[0,0],[w,0],...q.slice().reverse()];return sh;};

  /* ---------- Block A ---------- */
  const A=root(-524,392,20.4*D);
  {const b=A,U=37.2,V=29.2,E=6.1,R=2.8,n=6,P=U/n,sh=endWall(b,V,U,E,R);
   b.bx(0,U,0,E,.02,V,BRICK,'brick');for(const x of[0,U-.35])b.sub(x,0,V,Math.PI/2).ext(sh,0,.35,BRICK,'brick');vault(b,'x',V,U,E,R,'#e3e7e7');
   // translucent sheets and vents
   if(!small){const q=arc(V+1.1,E-.12,R+.16);for(const[x,i,j]of[[9,2,5],[9,8,11],[21.5,2,5],[21.5,8,11],[31,5,8]])b.skin(q.slice(i,j).map(s=>[x,s[1]+.15,s[0]-.55]),q.slice(i,j).map(s=>[x+1,s[1]+.15,s[0]-.55]),'#f6f8f6');for(const[x,z]of[[5,9],[14,13],[25,11],[30,19],[17,20]])b.cyl(x,E+R-.7,z,.22,1.1,'#cfd3d1',.22,8).cyl(x,E+R+.4,z,.36,.12,'#cfd3d1',.1,8);}
   const long=f=>{for(let i=0;i<=n;i++){const x=Math.min(U-.35,Math.max(.35,i*P));f.bx(x-.35,x+.35,0,E-.1,0,.28,BRICK,'brick').cyl(x+(i<n?.5:-.5),0,.2,.06,E-.1,WH,.06,6);}
     f.bx(0,U,0,.7,0,.12,BRD,'brick').bx(0,U,5.72,E-.05,0,.2,BRD,'brick');for(let i=0;i<n;i++){const x=i*P+.95,w=P-1.9;f.bx(x-.1,x+w+.1,4.95,5.45,0,.1,WH);win(f,x,3.95,w,.98,4,1,WH,{s:.08});f.bx(x-.15,x+w+.15,3.72,3.86,0,.2,BRD);if(i%2)f.bx(x+w/2-.12,x+w/2+.12,1,3,.01,.05,'#5b2a1e');}};
   long(front(b,V));long(back(b,.02,U));
   const end=f=>{const m=6,p=V/m,q=arc(V,E,R);for(let i=0;i<=m;i++){const x=Math.min(V-.35,Math.max(.35,i*p)),y=q[Math.round(x/V*14)][1]-.35;f.bx(x-.35,x+.35,0,y,0,.28,BRICK,'brick');}f.bx(0,V,5.72,6,0,.2,BRD,'brick');
     for(let i=0;i<m;i++)win(f,i*p+1.1,3.95,p-2.2,.98,3,1,WH,{s:.08});f.bx(2*p+.9,3*p-.9,6.7,7.6,.01,.08,'#dcdcd4').bx(3*p+.9,4*p-.9,6.7,7.6,.01,.08,'#dcdcd4');};
   end(west(b,0));end(east(b,U,V));
   {const f=east(b,U,V);f.bx(13.4,16,0,2.5,0,.1,WH).bx(13.55,15.85,.05,2.35,.1,.13,'#3b4c55','glass').bx(12.6,16.8,2.6,2.75,0,1.5,WH);light(f,14.7,2.5,.7,5);}
   // the low brick wing towards Fleet Street
   {const x0=13.3,x1=25.8,z0=V,z1=V+8.9;b.bx(x0,x1,0,2.95,z0,z1,BRICK,'brick').gable(x0,x1,z0,z1,2.95,1.75,'#e6eae9',{ov:.35,end:.3,fascia:WH,wall:BRICK,wm:'brick'});
    const f=front(b,z1),g=west(b,x0);for(const x of[2.6,5.2,7.8,10.3])win(f,x0+x,1.65,1.35,.75,2,1,WH);f.bx(x0+.7,x0+1.6,0,2.15,0,.08,WH);for(const x of[.15,1.9,6.6,12.1])f.cyl(x0+x,0,.42,.06,2.75,WH,.06,6);
    for(const z of[z0+2,z0+6.4])g.bx(z-.22,z+.22,2.1,3.3,0,.05,WH).bx(z-.14,z+.14,2.18,3.22,.05,.07,GL,'glass');light(f,x0+1.15,2.4,.4,4);}
   // forecourt wall, posts and the tall white mast
   b.bx(1.5,12.6,0,1.15,V+6,V+6.2,'#b5b2a8','conc').bx(1.5,1.7,0,1.15,V+3.6,V+6.2,'#b5b2a8','conc');for(let x=2;x<13;x+=2.2)if(clear(b,x,V+8.1))b.cyl(x,0,V+8.1,.11,.85,'#7a4a33',.11,8);
   {const x=9.8,z=V+2.2,h=11.5;b.cyl(x,0,z,.17,h,WH,.1,10);for(const[p,q]of[[x-3.2,z],[x+2.6,z+1.5]])b.rod([x,8.6,z],[p,.2,q],.012,'#aeb4b4',4);b.rod([x-1.5,8,z],[x+1.5,8,z],.05,WH,6);}
   // signal mast by the Fleet Street entry
   {const x=U+6,z=5.5;if(clear(b,x,z)){b.cyl(x,0,z,.08,8,WH,.05,8).rod([x,5.4,z],[x+1.9,7,z+.6],.04,WH,6).rod([x,7.8,z],[x+1.9,7,z+.6],.012,'#aeb4b4',4);}}
   put(b,'TAFE Block A');}

  /* ---------- Block E: the hall with the fish mural on Slip Street ---------- */
  {const b=root(-474,372,15.3*D),U=22.8,V=25.2,E=6.3,R=2.9,sh=endWall(b,U,V,E,R),n=5,P=U/n;
   b.bx(0,U,0,E,.02,V-.02,BRICK,'brick').ext(sh,0,.35,BRICK,'brick').ext(sh,V-.35,.35,BRICK,'brick');vault(b,'z',U,V,E,R,'#e3e7e7');
   if(!small)for(const[x,z]of[[7,6],[15,6],[7,17],[15,17],[11,11]])b.cyl(x,E+R-.7,z,.2,1,'#8b9294',.2,8);
   const q=arc(U,E,R),end=(f,fish)=>{for(let i=0;i<=n;i++){const x=Math.min(U-.4,Math.max(.4,i*P)),y=q[Math.round(x/U*14)][1]-.3;f.bx(x-.4,x+.4,0,y,0,.32,BRICK,'brick');}f.bx(0,U,0,.85,0,.2,BRD,'brick').bx(0,U,6.05,6.35,0,.22,BRD,'brick');
     for(let i=0;i<n;i++){const x=i*P+.85,w=P-1.7;f.bx(x-.15,x+w+.15,5.72,5.86,0,.16,BRD);win(f,x,4.75,w,.9,3,1,'#d9d8d0',{g:'#5d6b70',s:.07});f.bx(x-.1,x+w+.1,4.52,4.64,0,.16,BRD);
       if(fish){const h=2.7,y=1.75;f.bx(x-.2,x+w+.2,y,y+h,0,.05,'#1f86dc').bx(x-.2,x+w+.2,y,y+.55,.05,.055,'#1668b8');
         // a shoal, all heading the same way
         const N=small?14:40;for(let k=0;k<N;k++){const s=(k*.7549+i*.37)%1,t=(k*.5698+i*.21)%1,cx=x+.2+s*(w-.45),cy=y+.55+t*(h-.75),l=.34+((k*7)%5)*.045,c=['#9fc9c4','#6fb3bd','#d8d6bd','#3f93b8','#bcd9d0'][k%5];f.sub(cx,cy,.06+(k%4)*.006).face([[-l,0,0],[-l*.3,-l*.24,0],[l*.55,-l*.05,0],[l*.55,l*.06,0],[-l*.3,l*.26,0]],c).face([[l*.5,0,0],[l*.85,-l*.2,0],[l*.85,l*.24,0]],c);}}}
     f.bx(2*P+.95,3*P-.95,7.15,8.1,0,.06,'#d9d9d1');};
   end(back(b,0,U),true);end(front(b,V),false);
   for(const f of[west(b,0),east(b,U,V)]){const m=6,p=V/m;for(let i=0;i<=m;i++){const x=Math.min(V-.35,Math.max(.35,i*p));f.bx(x-.35,x+.35,0,E-.15,0,.25,BRICK,'brick');}f.bx(0,V,5.75,6,0,.18,BRD,'brick');for(let i=0;i<m;i++)win(f,i*p+1,4.4,p-2,.95,3,1,'#d9d8d0',{g:'#5d6b70',s:.07});}
   {const f=back(b,0,U);if(clear(b,1.5,-1))f.bx(U-3.2,U-1.2,0,1.5,.34,.95,'#b52a26');light(f,U/2,4.6,1,8,'cool');}
   // the turquoise store beside it
   const T=[[23.1,7.6],[27.5,7.2],[28.6,26.9],[19.6,32.2],[15.2,25.9],[23.1,25.9]];b.prism(T,0,3.3,'#1d9bb8').prism(T,3.3,3.45,'#c4cac9',undefined,.06);
   {const f=b.wall([19.6,32.2],[28.6,26.9]);f.bx(1.2,2.2,0,2.15,0,.05,'#e4e8e6').bx(4.2,6.6,0,2.4,0,.05,'#157f98').bx(4.4,5.3,0,2.1,.05,.08,'#dfe5e4');text(f,'E',8,2.6,.08,.7,.7,WH);light(f,5,2.6,.5,4);}
   put(b,'TAFE Block E');}

  /* ---------- Block B: a two-storey weatherboard house ---------- */
  {const b=root(-481.6,400.7,14*D),U=11.6,V=13.2,WB='#9ba1a1';b.bx(0,U,0,5.3,0,V,WB,'board');b.sub(U/2,0,V/2,Math.PI/2).gable(-V/2,V/2,-U/2,U/2,5.3,2.3,'#e6eae9',{ov:.35,end:.35,fascia:WH,wall:WB,wm:'board'});
   for(const x of[0,U])for(const z of[0,V])b.bx(x-.08,x+.08,0,5.3,z-.08,z+.08,WH);
   const f=front(b,V),sash=(g,x,y,w=.95,h=1.45)=>win(g,x,y,w,h,2,2,WH);for(const x of[1.6,5.3,9])sash(f,x,3.5);sash(f,U/2-.35,5.75,.7,.9);sash(f,1.3,.9);sash(f,9,.9);
   f.bx(4.7,6.5,0,2.25,0,.08,WH).bx(4.85,6.35,.05,2.1,.08,.11,'#4a5a62','glass');{const q=[];for(let i=0;i<=6;i++){const a=i/6*Math.PI/2;q.push([Math.cos(a)*1.35,2.3+Math.sin(a)*.95]);}f.skin(q.map(p=>[4.3,p[1],p[0]]),q.map(p=>[6.9,p[1],p[0]]),'#6d7377','corr').face([[4.3,2.3,0],...q.map(p=>[4.3,p[1],p[0]])],'#6d7377').face([[6.9,2.3,0],...q.map(p=>[6.9,p[1],p[0]])],'#6d7377');}
   for(const g of[east(b,U,V),west(b,0)])for(const x of[1.6,5.9,10.4]){sash(g,x,3.5);sash(g,x,.9);}const g=back(b,0,U);for(const x of[2,8.4])sash(g,x,3.5);light(f,5.6,2.2,.6,4);put(b,'TAFE Block B');}

  /* ---------- Block C: the long iron sheds on Slip Street, and the grey boat shed at their end ---------- */
  {const b=root(-534,360,12.9*D),CR='#dcddd6',RF='#e3e6e4';
   const shed=(x0,x1,z0,z1,e,r)=>{b.bx(x0,x1,0,e,z0,z1,CR,'corr').gable(x0,x1,z0,z1,e,r,RF,{ov:.3,end:.25,fascia:BLUE,wall:CR,wm:'corr'});};
   shed(0,28,0,8.2,3.7,1.9);shed(32.5,59,-.9,8,3.2,1.75);b.bx(28,32.5,0,2.9,.8,8,CR,'conc').gable(28,32.5,.8,8,2.9,1.45,RF,{ov:.3,end:0,fascia:BLUE,ridge:0});
   // the little cross roof where the two sheds meet
   b.sub(32.8,0,4.6,Math.PI/2).gable(-3.6,3.6,-1.9,1.9,4.15,1.25,RF,{ov:.2,end:.2,fascia:BLUE,wall:CR,wm:'corr'});
   // lean-to along the courtyard
   b.bx(2.5,53.9,0,2.5,8.2,10.7,CR,'corr').face([[2.3,3.15,8.1],[54.1,3.15,8.1],[54.1,2.52,11],[2.3,2.52,11]],RF,'corr').bx(2.3,54.1,2.36,2.52,10.95,11.05,BLUE);
   const f=b.sub(59,0,0,Math.PI),X=x=>59-x,w=(x,z,ww=1.35,h=1.35)=>win(f.sub(X(x)-ww/2,0,-z),0,1.15,ww,h,2,2,BLUE,{g:'#39434a',s:.09,t:.025});
   for(const x of[3,7.3,12.2,17.6,23.4])w(x,0);for(const x of[36,38.6,41.2,44,47])w(x,-.9,1.15,1.3);f.bx(X(31.6),X(29),1,2.35,-.78,-.7,'#cfd4d2').bx(X(31.5),X(29.1),1.07,2.28,-.7,-.68,'#5d6a70','glass');
   for(const x of[9.8,20.6,49])f.cyl(X(x),0,x>30?1:.1,.055,3.2,CR,.055,6);
   // caged gas bottles, flues, the low rail and yellow bollards
   {const g=f.sub(X(54.4),0,.9);for(let i=0;i<4;i++)g.cyl(-.9+i*.6,.05,.3,.24,1.15,'#9aa3a6',.24,10);for(const y of[.05,.75,1.4])g.bx(-1.3,1.3,y,y+.04,.62,.65,'#7d7468');for(let x=-1.3;x<=1.31;x+=.26)g.bx(x-.012,x+.012,.05,1.42,.62,.65,'#7d7468');}
   b.bx(50.6,51.4,4,6.1,2.4,3.2,'#7f97a4').cyl(51,6.1,2.8,.5,.75,'#a8a08c',.5,12).cyl(51,6.85,2.8,.62,.2,'#8c8370',.1,12).cyl(53.4,4.2,2.6,.2,1.9,WH,.2,10);
   for(const[x0,x1,z]of[[1,27,-.6],[33.4,49.6,-1.5]]){let a=null;for(let x=x0;x<=x1+.01;x+=2){const ok=clear(b,x,z,.25);if(ok){b.bx(x-.05,x+.05,0,.5,z-.05,z+.05,WH);if(a!==null)b.bx(a,x,.42,.52,z-.05,z+.05,WH);}a=ok?x:null;}}
   for(const[x,z]of[[52.6,-1.7],[56.4,-1.7],[-.6,-.6],[45,-1.5]])if(clear(b,x,z,.25))b.cyl(x,0,z,.09,1.15,'#e8bd2c',.09,8);
   for(let x=5;x<53;x+=6.4){const g=front(b,10.7);if((x|0)%3)win(g,x,1,1.6,1.1,3,1,BLUE,{s:.07});else g.bx(x,x+.95,0,2.05,0,.06,BLUE);}
   light(f,X(15),3.3,.6,6);light(f,X(42),2.9,1.5,6);light(front(b,10.7),20,2.3,.5,5);light(front(b,10.7),42,2.3,.5,5);
   put(b,'TAFE Block C');
   const c=root(-543.6,356.6,14*D);bay(c,0,6.6,1.5,0,10.6,3.6,5.9,3.8,'#8f9799','#9aa2a5',{trim:'#7d8588'});const g=west(c,0);g.bx(.4,7,.05,3.2,0,.08,'#858d90','corr').bx(7,10.2,.05,3.2,0,.05,'#8b9396','corr').bx(6.97,7.05,.05,3.2,.05,.1,'#5f676a').bx(.3,10.4,3.2,3.42,0,.16,'#c6c4b4');back(c,0,6.6).bx(1.8,2,1.3,1.75,0,.05,'#dfe2e0');
   for(const x of[-.5])if(clear(c,x,-.4,.25))c.cyl(x,0,-.4,.1,1.2,'#eaa52a',.1,8);put(c,'TAFE boat shed');}

  /* ---------- Block F: nine lopsided iron bays ---------- */
  {const b=root(-451,378,13.6*D),x0=5.4,P=(63.7-x0)/9,V=30.4,E=4.7,R=7.4;
   for(let i=0;i<9;i++){const x=x0+i*P,z0=i?0:7.2;bay(b,x,x+P,x+P*.17,z0,V,E,R,E,IRON,i<4?'#eceff0':'#b7ab9b',{steep:'#8fa6b8',trim:WH,wm:i%3===1?'corr':'board'});}
   b.bx(0,x0+P,0,4.6,0,6.1,IRON,'board').bx(-.08,x0+P+.02,4.6,4.8,-.08,6.18,'#b7ab9b').bx(.2,x0,0,3.6,7.4,29.5,IRON,'corr').bx(.1,x0,3.6,3.72,7.3,29.6,'#d5dfd8');
   const door=(f,x,w,h=3.6)=>{f.bx(x-.16,x+w+.16,0,h+.16,0,.1,GREEN).bx(x,x+w,.05,h-.95,.1,.14,'#f0f2f0','corr');for(let k=0;k<2;k++)win(f.sub(0,0,.06),x+.08+k*w/2,h-.85,w/2-.16,.75,3,2,GREEN,{s:.05,t:.025});f.bx(x+w/2-.05,x+w/2+.05,.05,h,.14,.2,GREEN);},
     leaf=(f,x)=>f.bx(x-.08,x+1,0,2.2,0,.06,GREEN).bx(x,x+.92,.05,2.1,.06,.1,'#9ccc66','corr'),w=(f,x,y,ww,h,n,m)=>win(f,x,y,ww,h,n,m,GREEN,{s:.12,t:.025});
   const s=front(b,V),n=back(b,0,63.7),dn=(i,g)=>g(63.7-(x0+(i+1)*P)); // on Slip Street the bays run the other way
   const seat=(f,i,o)=>[()=>{door(f,o+1.6,2.9);},()=>{w(f,o+2,4.1,1.5,1.2,4,3);},()=>{w(f,o+2,4.1,1.7,1.2,4,3);leaf(f,o+4.4);},()=>{door(f,o+1.5,2.8);leaf(f,o+4.7);},()=>{w(f,o+2,3.9,1.2,1.4,3,4);},()=>{w(f,o+2.2,3.9,1.2,1.5,3,4);w(f,o+1.8,1,.9,1.3,2,3);w(f,o+3.4,1.7,.6,.8,2,2);w(f,o+4.4,1.7,.6,.8,2,2);},()=>{leaf(f,o+.7);door(f,o+2.2,3.6);}][i]();
   [0,2,1,3,1,4,3,5,6].forEach((k,i)=>seat(s,k,x0+i*P));
   [2,4,0,1,3,4,3,0].forEach((k,i)=>dn(i+1,o=>{seat(n,k,o);if(k!==0&&k!==3){w(n,o+.7,1,1.2,1.35,2,2);leaf(n,o+2.6);}}));w(n,63.7-9,1.5,1.7,1.1,3,2);n.bx(63.7-4.6,63.7-2.4,0,2.3,0,.06,'#dfe5da').bx(63.7-3.54,63.7-3.46,0,2.3,.06,.09,GREEN);
   for(let i=1;i<9;i++)for(const[f,x]of[[s,x0+i*P],[n,63.7-x0-i*P]])f.bx(x-.22,x+.22,E-.25,E+.15,0,.4,WH).cyl(x,0,.14,.055,E-.2,WH,.055,6);
   // the awning over the middle doors on Slip Street
   for(let i=0;i<9;i+=2)light(s,x0+(i+.5)*P,3.9,.7,6);for(const x of[10,30,50])light(n,x,3.9,.7,6);
   if(!small)for(let i=0;i<9;i++)for(const z of[9,21])b.cyl(x0+(i+.72)*P,5.2,z,.13,.95,'#8b7f70',.13,7);
   s.bx(x0+2*P+4.3,x0+2*P+6.1,2.7,3.7,0,.05,'#2a94c8');text(s,'G Block classrooms',x0+2*P+5.2,3.35,.07,1.6,.3,WH);s.bx(x0+2*P+4.7,x0+2*P+5.5,2.93,3.03,.05,.07,WH);
   put(b,'TAFE Block F');}

  /* ---------- Block G: four wide iron gables ---------- */
  {const b=root(-387.7,392.3,13.8*D),P=15.6,V=30.6,E=5.2,R=9.1;
   for(let i=0;i<4;i++){const x=i*P;bay(b,x,x+P,x+P/2,0,V,E,R,E,IRON,'#e3e7e8',{steep:'#a5b7c4',trim:WH});}
   const face=(f,open)=>{for(let i=0;i<4;i++){const x=i*P,m=x+P/2,o=open===i;f.bx(m-3.1,m+3.1,0,4.4,0,.06,GREEN).bx(m-2.95,m+2.95,.05,4.25,.06,.12,o?DARK:'#eceeea',o?'dark':'corr');if(!o)f.bx(m-.04,m+.04,.05,4.25,.12,.16,'#b9beba');else f.bx(m+1.2,m+2.95,.05,4.25,.12,.18,'#eceeea','corr');
       for(let k=0;k<4;k++)win(f,m-2.9+k*1.47,4.75,1.36,1.7,3,4,GREEN,{s:.07,t:.02,g:'#4d5d66'});f.bx(x+P-3.6,x+P-2.5,0,2.3,0,.06,WH).bx(x+P-3.5,x+P-2.6,.05,2.15,.06,.1,'#9ccc66','corr');light(f,m,4.6,.8,7);
       if(i)f.bx(x-.35,x+.35,E-.35,E+.15,0,.5,WH).cyl(x,0,.16,.08,E-.3,WH,.08,7);}};
   const s=front(b,V),n=back(b,0,4*P);face(s);face(n,1);for(const x of[2*P+1.4])s.bx(x-.4,x+.4,3.5,4.4,0,.05,'#8fc3dc');text(s,'G',2*P+1.4,3.95,.08,.7,.8,WH);
   const g=east(b,4*P,V);for(const z of[3,9,15,21,26])win(g,z,1.3,1.6,1.5,3,3,GREEN);b.cyl(3*P+3.4,7.2,3,.35,1.5,'#8a3d33',.35,10).cyl(3*P+3.4,8.7,3,.6,.55,'#b9b9ae',.6,12);
   b.bx(3*P+4,3*P+7,7.6,9.3,9,18,'#c9cecd');put(b,'TAFE Block G');}

  /* ---------- Block D: the cream huts in the car park ---------- */
  {const b=root(-581,363,13*D),CR='#e2cfa8';b.bx(0,15.6,0,2.9,.2,8.6,CR,'board').gable(0,15.6,.2,8.6,2.9,1,'#d8c6a2',{ov:.3,fascia:WH,wall:CR,wm:'board'});const f=front(b,8.6);for(const x of[1.6,5,11.4])win(f,x,1.2,1.6,1,2,1,WH);f.bx(8.4,9.4,0,2.1,0,.06,WH);
   const g=back(b,.2,15.6);for(const x of[2,7,12])win(g,x,1.2,1.6,1,2,1,WH);light(f,8.9,2.4,.4,4);const c=root(-594.6,361.4,8*D);c.bx(0,4.6,0,2.7,0,8.6,'#eceeec','corr').bx(5,10.6,0,2.7,.6,8.2,'#dfe3e2','corr').bx(1,1.9,0,2.1,8.6,8.65,'#7f8b90').bx(6.4,8,1.1,1.9,8.2,8.25,GL,'glass').sub(-8.6,0,-.6,-.12).bx(0,6,0,2.7,0,5.8,'#e6e9e8','corr').bx(2.2,3.2,0,2.1,5.8,5.85,'#7f8b90');put(b,'TAFE Block D');put(c,'TAFE Block D stores');}

  /* ---------- the brick courtyard between Blocks A and C ---------- */
  {const b=root(-524,392,20.4*D),RB='#a4553f';
   pave(S,[[21.6,7],[27,5.5],[27,19],[22,20.6]],'#a7a297',.1,4);
   pave(b,[[-7,-11],[-6.4,-17.2],[43,-23.2],[42,-1],[.2,-.4]],'#aaa59a',.1,4); // pale concrete round the edge
   pave(b,[[-4.5,-14.6],[37.5,-20.4],[36.8,-1.2],[.6,-1.2],[-.6,-6]],RB,.12,5);
   for(let x=3;x<36;x+=5.4)pave(b,[[x-.17,-14.6-x*.13],[x+.17,-14.6-x*.13],[x+.17,-1.2],[x-.17,-1.2]],'#d6cfbd',.14,6);
   for(let k=0;k<(small?14:30);k++){const x=3.5+(k*7.3)%21,z=-10.8-(k*3.7)%4;pave(b,[[x,z],[x+1.5,z],[x+1.5,z+.5],[x,z+.5]],'#d9cfb6',.14,6);}
   const uv=(X,Z)=>{const dx=X+524,dz=Z-392,c=Math.cos(20.4*D),s=Math.sin(20.4*D);return[dx*c+dz*s,-dx*s+dz*c];}; // from the plan to this frame
   const walls=[[[-490.3,392.9],[-491.2,396.5],[-489.3,399.4]],[[-488.5,390.5],[-489.1,393.5],[-488.1,397.4]],[[-495.9,388.4],[-497.6,392.3],[-496.5,395.6]],[[-503,385.8],[-503.6,388.8],[-502.2,391.1]],[[-508.5,384.5],[-509.9,387.3],[-508.4,390.6]],[[-514.7,384.6],[-516.1,387.4],[-514.3,391]]];
   for(const w of walls){const[p,q,r]=w.map(v=>uv(...v)),c=new THREE.QuadraticBezierCurve(new THREE.Vector2(...p),new THREE.Vector2(2*q[0]-(p[0]+r[0])/2,2*q[1]-(p[1]+r[1])/2),new THREE.Vector2(...r)).getPoints(6);for(let i=0;i<6;i++)b.beam([c[i].x,.23,c[i].y],[c[i+1].x,.23,c[i+1].y],.42,'#d9d2bf',.46);}
   for(const[X,Z]of[[-488.9,387.8],[-493.7,386],[-514.7,380.1],[-517.4,384]]){const[x,z]=uv(X,Z),q=b.sub(x,0,z,.35);q.cyl(0,0,0,.07,3,WH,.07,8).pyr(0,2.35,0,4.3,1.25,'#f6f5ef','plain').cyl(0,.68,0,.75,.06,'#8d8f8c',.75,14);for(let k=0;k<4;k++){const a=k*Math.PI/2+.4;q.bx(Math.cos(a)*1.25-.2,Math.cos(a)*1.25+.2,0,.44,Math.sin(a)*1.25-.2,Math.sin(a)*1.25+.2,'#7d6048');}}
   [[-488.8,391.4,1.5],[-495.3,391,2.1],[-502.2,386.9,1.7],[-507.5,387.4,2],[-513.4,387.6,2.2]].forEach(([x,z,r])=>K.plant('peppermint',x,z,r,r*2));
   for(const[X,Z]of[[-506.7,396.4],[-493.4,401.3]]){const[x,z]=uv(X,Z);b.bx(x-1.2,x+1.2,0,1.7,-1.6,-.4,'#c9cdca').bx(x-1.1,x+1.1,1.7,1.78,-1.5,-.5,DARK);}
   for(const[x,z]of[[6,-8],[17,-9],[28,-10]])light(b,x,2.6,z,6);put(b,'TAFE courtyard');}

  /* ---------- asphalt, the sign on Fleet Street and the staff car park ---------- */
  {const b=root(-545,371,16.9*D),AS='#77787a',plan=root(0,0);
   pave(plan,[[-551,356],[-534,359.2],[-456,377.8],[-453,383],[-452,408],[-464,421],[-486,430],[-506,438],[-521,441],[-523,444],[-541,436],[-538,424],[-534,421]],'#9a978f',.05,2);
   const lot=(w,x,z)=>{const v=new THREE.Vector3(x,0,z).applyMatrix4(w.m);return b.m.elements[12]&&(LOTS.some(f=>inPoly(v.x,v.z,f))||near(v))&&!SOLID.some(f=>inPoly(v.x,v.z,f));},LOTS=GEO.park_lot.map(o=>Array.isArray(o[0])?o[0]:o),SOLID=GEO.bld.filter(o=>Math.hypot(o[2][0]+560,o[2][1]-400)<90).map(o=>o[2]),near=v=>{const q=v.clone().applyMatrix4(b.m.clone().invert());return q.x>-7&&q.x<0&&q.z>0&&q.z<49;};
   const bays=(p,q,side,name)=>{const w=b.wall(p,q),n=Math.floor(w.L/2.6);for(let i=0;i<n;i++){const x=(i+.5)*2.6;let ok=true;for(const[u,v]of[[-1.2,.2],[1.2,.2],[-1.2,5],[1.2,5]])ok=ok&&clear(w,x+u,v*side,.5)&&lot(w,x+u,v*side);if(!ok)continue;pave(w,[[x-1.36,0],[x-1.24,0],[x-1.24,5*side],[x-1.36,5*side]],'#e9e8e2',.13,6);const k=(i*37+name*11)%100;if(k<82)car(w,x,2.5*side,k%2?0:Math.PI,k);}};
   const car=(w,x,z,a,k)=>{const q=w.sub(x,0,z,a),c=['#e9ebea','#c3c7c9','#26292c','#8d1f24','#2b4a7d','#f2f3f1','#6b7074','#3b4146'][k%8],l=k%5===0?2.35:2.15,h=k%3===0?.78:.62;q.bx(-.86,.86,.3,.86,-l,l,c).bx(-.76,.76,.86,.86+h,-l*.72,l*.42,'#20282d').bx(-.72,.72,.84+h,.92+h,-l*.64,l*.3,c);for(const s of[-.8,.8])for(const t of[-1.32,1.32])q.put(new THREE.CylinderGeometry(.33,.33,.2,10).rotateZ(Math.PI/2).translate(s,.33,t),'#17191a');};
   pave(b,[[-6.5,-1],[-.1,-1],[-.1,48.2],[21.3,48.2],[21.3,55],[-6.5,55]],AS,.08,3);
   bays([-1.4,2],[-1.4,26],1,1);bays([-1.4,33],[-1.4,47],1,2);
   if(!small)for(let k=0;k<7;k++)for(const s of[1,-1])bays([-20-k*10.6,-24],[-20-k*10.6,52],s,k*2+(s>0?3:4));bays([13,58],[34,52],1,20);
   put(b,'TAFE car park');
   const t=[[-518,440.5],[-515,439.5],[-511,439.5],[-528,441]].map(([x,z])=>root(x,z,16*D)).find(t=>clear(t,0,0,.6)&&clear(t,1.7,0,.6));if(t){t.bx(0,1.7,0,4.3,-.14,.14,'#e8ebea').bx(0,1.7,0,1,-.15,.15,'#a7abab').bx(.02,1.68,3.25,3.27,-.16,.16,'#9aa0a0').bx(.02,1.68,2.35,2.37,-.16,.16,'#9aa0a0');for(const s of[1,-1]){const f=s>0?t:t.sub(1.7,0,0,Math.PI);text(f,'SOUTH METROPOLITAN',.85,3.85,.16,1.5,.22,'#3a3f63');text(f,'TAFE',.85,3.55,.16,.8,.3,'#3a3f63');text(f,'JOBS & SKILLS CENTRE',.85,2.8,.16,1.5,.24,'#b03a30');text(f,'1 FLEET STREET',.85,1.95,.16,1.3,.2,'#3a3f63');}light(t,.85,3,.8,4,'cool');put(t,'TAFE sign');}}
}
