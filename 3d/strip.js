/* The Cappuccino Strip: South Terrace from Market Street to Essex Street, shop by shop. Plots are the surveyed OSM footprints; fronts are modelled by eye from Street View (March 2025) and updated to
   the tenants OpenStreetMap listed on 29 Dec 2026. Shop names are plain lettering, not logos. Heights are estimates. Tables, chairs, umbrellas and food come from /cafes.js.
   Fronts are drawn as seen from the street: x runs left to right, z comes out over the footpath. Nothing reaches a road: awnings and verandahs stop at the footpath. */
export const STRIP_PLOTS=[[0,873],[-10,889],[-8,906],[-10,920],[10,930],[5,948],[-3,1000],[20,1027],[-47,915],[-48,935],[-45,969],[-44,979],[-44,989],[-42,1010],[-35,1038]];
export function makeStrip({small,THREE,K,GY,root,put,at,light,text,scene,verandah,parapet,ped}){
  const DK='#2a2f33',GL='#34434d',CR='#ece2c6',WH='#f3f0e6',MR='#8c3d3c',TB='#b8895c';
  const P={flight:[[23,878],[20,863],[-25.7,867.7],[-27,872],[-27,879.8],[-26,886]],e4:[[-26,886],[-24,899],[-2,896],[-2,893],[0,893],[1,896],[5,895],[3,881]],e8:[[-24,899],[-21,917],[13,911],[11,901],[-1,902],[-2,896]],
    e14:[[1,913],[-21,917],[-20,928],[3,925]],hugo:[[-19,931],[-17,942],[32,935],[28,909],[1,913],[3,925],[4,925],[5,928]],tz:[[32,954],[35,951],[32,935],[-17,942],[-14,962]],
    pz:[[-6,1019],[45,1011],[39,1005],[37,1005],[32,1001],[30,998],[26,998],[26,996],[15,998],[4,991],[3,987],[10,978],[9,973],[10,971],[10,969],[13,964],[13,961],[-2,964],[-4,967],[-13,968]],metro:[[52.5,1011.4],[50.7,1009.2],[-6,1019],[-2,1043],[50,1034],[49,1032],[56,1031]],
    gino:[[-45,899],[-48,898],[-65,930],[-41,927]],evan:[[-57,931],[-56,937],[-59,937],[-57,944],[-53,944],[-53,948],[-39,950],[-37,949],[-41,927],[-65,930],[-66,932]],
    grill:[[-35,964],[-58.7,961.4],[-56.2,977.6],[-34,974]],mk:[[-32,984],[-34,974],[-56.2,977.6],[-54.6,987.5]],cap:[[-31,992],[-32,984],[-54.6,987.5],[-53.4,995.6]],sfo:[[-36,1002],[-38,993],[-53.4,995.6],[-47.7,1032.7],[-36,1031],[-37,1026],[-34,1026],[-35,1020],[-35.2,1018]],b37:[[-22,1047],[-24.3,1030],[-47.7,1032.8],[-46.2,1042.5],[-45,1042],[-43,1046],[-24,1049]]};
  const b=root(0,0),F=(p,q,y=0)=>b.wall(p,q,y); // p: left end as seen from the street
  const body=(k,H,c,mat,roof='#a9b0b2')=>b.prism(P[k],0,H,c,mat).prism(P[k],H-.04,H+.04,roof,'plain',-.3);
  const sgn=(f,s,x,y,z,w,h,c,bg,o={})=>{if(bg)f.bx(x-w/2-.06,x+w/2+.06,y-h/2-.06,y+h/2+.06,z-.07,z-.01,bg);text(f,s,x,y,z+.01,w*.96,h*.82,c,o);};
  /* glazed shopfront: stall riser, big panes with slim bars, a highlight strip and a recessed door at d (metres from the left) */
  const shop=(f,x0,x1,o={})=>{const c=o.c||DK,r=o.r===undefined?.5:o.r,H=o.h||2.7,n=Math.max(1,Math.round((x1-x0)/(o.bay||1.25)));f.bx(x0,x1,0,H+.12,-.02,.05,c).bx(x0+.08,x1-.08,r,H,.05,.08,o.g||GL,'glass').bx(x0,x1,H-.45,H-.38,.05,.13,c).bx(x0,x1,0,r,.05,.12,o.rc||c).bx(x0,x1,H,H+.12,.05,.14,c);
    for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;f.bx(Math.max(x0,x-.05),Math.min(x1,x+.05),0,H,.05,.14,c);}if(o.d!==undefined)f.bx(x0+o.d-.55,x0+o.d+.55,0,2.2,.07,.16,o.dc||'#1b1f22').bx(x0+o.d-.42,x0+o.d+.42,.25,2.05,.16,.18,GL,'glass').bx(x0+o.d+.3,x0+o.d+.35,.9,1.3,.18,.24,'#c9b27a');};
  /* canvas awning falling from the wall to its front edge, striped when c2 is given, with a hanging valance */
  const awn=(f,x0,x1,y,d,c,o={})=>{const dr=o.drop||.75,v=o.v||.45,n=o.c2?Math.max(2,Math.round((x1-x0)/(o.s||.45))):1;for(let i=0;i<n;i++){const a=x0+(x1-x0)*i/n,e=x0+(x1-x0)*(i+1)/n,k=i%2?o.c2:c;f.face([[a,y,.06],[e,y,.06],[e,y-dr,d],[a,y-dr,d]],k).face([[a,y-dr,d],[e,y-dr,d],[e,y-dr-v,d],[a,y-dr-v,d]],o.vc||k);}
    for(const x of[x0,x1])f.face([[x,y,.06],[x,y-dr,d],[x,y-dr-v,d],[x,y-dr-v,.06]],o.vc||c);for(const x of[x0+.1,x1-.1])f.beam([x,y-dr-v,.1],[x,y-dr,d-.05],.05,'#8d9496');};
  /* plain iron verandah over the footpath on turned posts; stripe: second roof colour */
  const ver=(f,x0,x1,o={})=>{const d=o.d||2.72,y=o.y||3.15,k=o.rise||.6,n=Math.max(1,Math.round((x1-x0)/(o.bay||3.8))),p=o.post||MR,m=o.c2?Math.round((x1-x0)/1.1):1;for(let i=0;i<m;i++){const a=x0+(x1-x0)*i/m,e=x0+(x1-x0)*(i+1)/m;f.face([[a,y+k,.05],[e,y+k,.05],[e,y,d+.1],[a,y,d+.1]],i%2?o.c2:o.c||'#aab2b4','corr');}
    f.bx(x0,x1,y-.28,y,d-.06,d+.06,o.fascia||p);for(let i=0;i<=n;i++){const x=Math.max(x0+.12,Math.min(x1-.12,x0+(x1-x0)*i/n));f.box(x,0,d-.05,.2,.9,.2,p).cyl(x,.9,d-.05,.065,y-1.15,p,.055,7).beam([x,y-.75,d-.05],[x-.45,y-.28,d-.05],.05,p).beam([x,y-.75,d-.05],[x+.45,y-.28,d-.05],.05,p);}
    for(let x=x0+1.8;x<x1;x+=4.5)light(f,x,2.7,d*.55,5);};
  /* low masonry parapet with raised arches or posts */
  const par=(f,x0,x1,y,h,c,o={})=>{f.bx(x0,x1,y,y+h,-.35,.05,c).bx(x0,x1,y+h,y+h+.14,-.4,.14,o.cap||c).bx(x0,x1,y-.12,y+.06,-.02,.14,o.cap||c);const n=Math.round((x1-x0)/(o.bay||4.2));for(let i=0;i<=n;i++){const x=Math.max(x0+.22,Math.min(x1-.22,x0+(x1-x0)*i/n));f.bx(x-.22,x+.22,y,y+h+.4,-.42,.16,o.cap||c);}if(o.arch)for(let x=x0+.7;x<x1-.4;x+=.62)f.ext([[x-.19,y+.25],[x+.19,y+.25],[x+.19,y+h*.6],[x,y+h*.82],[x-.19,y+h*.6]],.05,.035,o.arch);};
  const up=(f,xs,y,w,h,k,o={})=>xs.forEach(x=>f.open(x,y,w,h,k,{s:o.s||CR,sw:.16,sd:.12,g:GL,gm:'glass',bars:[0,1],f:o.f||WH,...o}));
  const seq=(n,L,m=0)=>Array.from({length:n},(_,i)=>m+(L-2*m)*(i+.5)/n);
  const potted=(f,x,z,y=0,c='#c9bfa8',s=1)=>f.cyl(x,y,z,.26*s,.55*s,c,.36*s,10).put(new THREE.IcosahedronGeometry(.5*s,1).scale(1,1.1,1).translate(x,y+1.05*s,z),'#4f7440').put(new THREE.IcosahedronGeometry(.34*s,1).translate(x+.2*s,y+1.4*s,z-.05),'#5f8549');

  /* ================= east side, north to south ================= */
  // Flight Club: two-storey brick corner hotel, white iron-lace verandah above, arched doors, planter boxes and umbrellas
  {const H=8.4,f=F([-27,872],[-26.35,882.3]),g=F([-25.7,867.7],[-27,872]),n=F([20,863],[-25.7,867.7]),BR='#a2503a',S='#d7d6d0';body('flight',4.5,'#c9c6bd');b.prism([[-25.7,867.7],[-27,872],[-27,879.8],[-26.6,882.3],[-6,879.4],[-8,865.9]],0,H,BR,'brick').prism([[-25.7,867.7],[-27,872],[-27,879.8],[-26.6,882.3],[-6,879.4],[-8,865.9]],0,3.7,S,'plain',.05).prism([[-25.7,867.7],[-27,872],[-27,879.8],[-26.6,882.3],[-6,879.4],[-8,865.9]],H-.3,H,S,'plain',.3);
   for(const x of seq(4,f.L))f.open(x,.05,1.3,2.2,'round',{s:'#8d9396',sw:.12,g:GL,gm:'glass',sill:0,bars:[1,1],f:WH});up(f,seq(5,f.L),4.9,1,2,'rect',{s:S});up(g,[1.4,3.2],4.9,1,2,'rect',{s:S});g.open(2.3,.05,1.4,2.3,'round',{s:'#8d9396',sw:.12,sill:0,bars:[1,1]});
   const nl=17;for(let i=0;i<5;i++){n.open(n.L-2.2-i*3.3,.05,1.3,2.2,'round',{s:'#8d9396',sw:.12,sill:0,bars:[1,1]});n.open(n.L-2.2-i*3.3,4.9,1,2,'rect',{s:S,sw:.16,bars:[0,1]});}
   for(const w of[f,g])verandah(w,0,w.L,[4.05],7.4,{post:'#e8eaea',lace:'#dfe3e4',fascia:'#cfd4d6',deck:'#8a8274',bay:3.4,max:2.6,roof:'#b9c0c3'});parapet(f,0,f.L,H,S);{const x=f.L/2;f.bx(x-1.6,x+1.6,H,H+1.6,-.4,.18,S).ext([[x-1.6,H+1.6],[x+1.6,H+1.6],[x+.7,H+2.2],[x,H+2.7],[x-.7,H+2.2]],-.35,.45,S);}
   sgn(f,'FLIGHT CLUB',f.L/2,3.72,2.7,4.6,.36,'#8c3a2c','#e9e6dc');for(let x=.9;x<f.L-1;x+=2.45)f.box(x+.9,0,2.62,2.1,.62,.42,'#7b4a35','board').box(x+.9,.62,2.62,1.9,.22,.34,'#4d7a42');
   const l=F([-26.55,882.4],[-26,886]);l.bx(0,l.L,0,5,-.1,.03,'#c3c4c4').open(l.L/2,.05,1.7,2.3,'round',{s:'#d9d9d6',sill:0,bars:[2,1]});par(l,0,l.L,4.6,.5,'#cfd0cf');}
  // 4 to 12 South Terrace: one long single-storey row behind an arcaded parapet and a red-posted verandah
  {body('e4',4.5,'#d5d1c4');body('e8',4.5,'#d5d1c4');const f=F([-26,886],[-24,899]),g=F([-24,899],[-21,917]);
   for(const w of[f,g]){par(w,0,w.L,4.5,1.15,'#dcd9cc',{arch:'#c4c1b4',cap:'#e4e1d6',bay:4.4});ver(w,0,w.L,{post:'#8f3b33',c:'#b6bcbd',fascia:'#d9d4c6'});}
   shop(f,.3,3.9,{c:'#dedcd3',d:3});sgn(f,'ZAMBRERO',2.1,3,2.94,2.6,.3,'#f4f1e8','#b32d2a');shop(f,4.3,12.7,{c:'#23463a',rc:'#1b352c',d:4.2,dc:'#7b2620'});
   sgn(f,"MONS O'SHEA",8.5,3,2.94,3.6,.26,'#e8c66a','#173428');
   shop(g,.3,8.3,{c:'#5d2d28',r:.35,d:4});sgn(g,"ELIZABETH'S BOOKSHOP",4.3,3,2.94,4.6,.3,'#f3ead2','#5d2320');for(const x of[1.4,2.7,5.6,6.9]){g.box(x,0,.55,1,.75,.55,'#7a5334','board');for(let i=0;i<8;i++)g.box(x-.42+i*.12,.75,.55,.09,.2+.05*(i%3),.3,['#a33','#e0c36a','#2f5d7d','#efe8d4','#3f6b4a'][i%5]);}
   shop(g,8.7,17.9,{c:'#26201e',r:.3,h:2.75,d:4.6});sgn(g,"BENNY'S",13.3,3,2.94,2.4,.26,'#ffffff','#20201f');for(const x of[9,17.6])potted(g,x,.5);}
  // 14 South Terrace: two-storey rendered shop with a maroon timber balcony over the footpath, dark green fascias
  {const f=F([-21,917],[-20,928]),H=8.3;body('e14',H,'#d8c596','ash');f.bx(0,f.L,H-.4,H,-.05,.22,'#e6d9b4').bx(0,f.L,H,H+.7,-.35,.05,'#dccb9e').ext([[f.L/2-2.2,H+.7],[f.L/2+2.2,H+.7],[f.L/2+1.1,H+1.4],[f.L/2,H+1.8],[f.L/2-1.1,H+1.4]],-.3,.35,'#e6d9b4');
   up(f,seq(6,f.L),4.75,.95,1.6,'round',{s:'#e9dcb6',sill:0});verandah(f,0,f.L,[4.25],7.5,{post:MR,lace:'#4c4b52',fascia:MR,deck:'#7d6a5a',bay:3.7,max:2.75,roof:'#a8aeb0',bs:.22});
   shop(f,.3,f.L-.3,{c:'#1f4a3a',rc:'#1f4a3a',r:.7,d:5.2});for(const[x,s]of[[1.9,'PIZZA - PASTA'],[f.L/2,'PIZZA BELLA ROMA'],[f.L-1.9,'SEAFOOD - SALAD']])sgn(f,s,x,3.72,2.82,3.3,.5,'#f2ead2','#1f4a3a');
   // laneway beside it: an iron arch with a red canvas hood, closed by a gate where the buildings behind meet
   const l=F([-19.6,928.3],[-19.1,930.8]);l.bx(.05,.2,0,3.1,-.1,.05,MR).bx(l.L-.2,l.L-.05,0,3.1,-.1,.05,MR);awn(l,.05,l.L-.05,3.5,.9,'#a3262b',{drop:.5,v:.3});for(let x=.3;x<l.L-.2;x+=.18)l.bx(x,x+.04,0,2.4,-.6,-.56,'#2b2d30');}
  // Hugo's: small single-storey front with a red and cream stepped gable
  {const f=F([-19,931],[-17,942]),R='#bf5148';body('hugo',4.5,'#d2bfa0');par(f,0,f.L,4.5,.8,R,{cap:CR,bay:3.7});f.ext([[2.6,5.3],[f.L-2.6,5.3],[f.L-2.6,6.1],[f.L-4.2,6.9],[4.2,6.9],[2.6,6.1]],-.3,.36,R).beam([2.5,6.15,.1],[4.2,7,.1],.35,CR,.16).beam([f.L-2.5,6.15,.1],[f.L-4.2,7,.1],.35,CR,.16).bx(4.1,f.L-4.1,6.88,7.06,-.35,.25,CR);for(let x=3.4;x<f.L-3;x+=.8)f.bx(x,x+.35,5.5,6.1,.06,.09,CR);
   ver(f,0,f.L,{post:'#a39a86',c:'#c9cdcc',c2:'#b1524a',fascia:'#d9d0ba',bay:3.7});f.bx(.2,f.L-.2,0,1,.02,.1,'#c08d5c','ash');shop(f,.5,3.8,{c:'#efe6cd',r:1});shop(f,4.2,6.6,{c:'#3b2a28',r:.1,d:1.2});shop(f,7,10.6,{c:'#efe6cd',r:1});sgn(f,"HUGO'S",f.L/2,3,2.94,2.2,.3,'#f4e6c0','#2c2126');}
  // Timezone: long low front, striped verandah on green posts, arched name board, orange zig-zag door surround
  {const f=F([-17,942],[-14,962]),m=f.L/2;body('tz',4.7,'#c6c7c3');par(f,0,f.L,4.7,.55,'#d4d4cf',{bay:5});const s=new THREE.Shape();s.moveTo(m-3.1,5.2);s.lineTo(m+3.1,5.2);s.lineTo(m+3.1,5.6);s.quadraticCurveTo(m,7.7,m-3.1,5.6);f.ext(s,-.2,.3,'#d9d9d4');text(f,'TIMEZONE',m,5.85,.13,4.3,.72,'#e8932b');
   ver(f,0,f.L,{post:'#7d8f78',c:'#e6e6e0',c2:'#7d8780',fascia:'#d9dcd2',bay:4});shop(f,.4,6.2,{c:'#4f5a52'});shop(f,7,13.2,{c:'#2b2430',r:.1,h:2.9,bay:1.5});shop(f,14,20,{c:'#4f5a52'});for(const e of[-1,1])for(let i=0;i<3;i++)f.ext([[m+e*3.1,i*1],[m+e*3.7,i*1+.5],[m+e*3.1,i*1+1],[m+e*2.6,i*1+.5]],.15,.06,i%2?'#f0b63a':'#d8532f');light(f,m,2,1,7,'red',.6);
   // the way into the Piazza: a gabled canopy, seen end on, with the yellow sign
   const l=F([-13.8,962.6],[-13.15,967.4]);for(const x of[.15,l.L-.15])for(const z of[.1,2.6])l.bx(x-.07,x+.07,0,2.9,z-.07,z+.07,'#7d8f78');l.face([[0,2.9,0],[0,2.9,2.8],[l.L/2,4.3,2.8],[l.L/2,4.3,0]],'#cdd1cc','corr').face([[l.L,2.9,0],[l.L,2.9,2.8],[l.L/2,4.3,2.8],[l.L/2,4.3,0]],'#cdd1cc','corr').ext([[.1,2.9],[l.L-.1,2.9],[l.L/2,4.2]],2.6,.12,'#aeb5ae');sgn(l,'THE PIAZZA',l.L/2,3.75,2.86,1.9,.95,'#3a3a2c','#d9c94a');}
  // the Piazza terrace: 51 m of lilac-grey upper storey between cream piers, five shops under one striped verandah
  {const f=F([-13,968],[-6,1019]),H=8.1,L=f.L,W='#a9a6b4',C2='#dcd6a4';body('pz',H,W);f.bx(0,L,3.95,4.35,-.02,.2,'#5d5660').bx(0,L,H-.5,H-.25,-.02,.22,C2).bx(0,L,H,H+.9,-.35,.05,W).bx(0,L,H+.9,H+1.06,-.4,.14,C2);const n=11,w=L/n;for(let i=0;i<=n;i++){const x=Math.max(.3,Math.min(L-.3,i*w));f.bx(x-.3,x+.3,4.35,H+1.35,-.42,.18,W).bx(x-.12,x+.12,4.6,H-.6,.18,.23,C2);}for(let i=0;i<n;i++)up(f,[i*w+w*.33,i*w+w*.67],4.95,.8,1.65,'seg',{s:C2,f:'#e9e9ec'});
   {const x=L*.55;f.bx(x-2.3,x+2.3,H+1.06,H+1.9,-.35,.1,W).ext([[x-2.3,H+1.9],[x+2.3,H+1.9],[x+1.2,H+2.6],[x-1.2,H+2.6]],-.3,.4,C2);}
   ver(f,0,L,{post:'#57605a',c:'#e4e4de',c2:'#6c6f72',fascia:'#c9ccc4',bay:4.25,y:3.2});
   const S=[[.4,12,"VIN'S TAPAS",'#f2efe4','#8c2c34','#e9e4d4'],[12.4,23,'YEAH VINTAGE','#23272b','#e7b949','#efeadc'],[23.4,33.2,'SPECTATOR','#f4f4f0','#23272b','#30353a'],[33.6,40.4,'ALI BABA KEBABS','#ffffff','#b3392d','#e9dfc4'],[40.8,50.8,'YO-CHI','#ffffff','#e68aa0','#f6f4ee']];
   for(const[a,e,s,c,bg,fr]of S){shop(f,a,e,{c:fr,rc:fr,r:.45,d:(e-a)*.5});sgn(f,s,(a+e)/2+(s[0]==='A'?.9:0),3.04,2.94,Math.min(4.4,(e-a)*.5),.36,c,bg);}
   sgn(f.sub(23.2,0,2.87),'THE PIAZZA',0,3.72,0,1.7,.85,'#3a3a2c','#d9c94a');
   // Yo-Chi's white picket fence round its tables
   for(const z of[2.05]){for(let x=41;x<50.2;x+=.16)f.bx(x,x+.09,.08,.86,z,z+.03,'#fbfaf6');f.bx(41,50.2,.24,.3,z-.03,z,'#f1efe8').bx(41,50.2,.66,.72,z-.03,z,'#f1efe8');}for(let x=41;x<42.4;x+=.16)f.bx(41,41.03,.08,.86,(x-41)*1.4+.15,(x-41)*1.4+.24,'#fbfaf6');}
  // Metropolis, the old King's Theatre: white stucco front behind a heavy balustraded balcony on dark iron columns
  {const f=F([-6,1019],[-2,1043]),L=f.L,H=9,PK='#d9b9a6',D='#4a3b3c';body('metro',H,'#e9e6db');f.bx(0,L,H-.5,H-.2,-.02,.3,WH);parapet(f,0,L,H,WH,{bay:6});{const x=L/2;f.bx(x-3,x+3,H,H+1.6,-.4,.2,WH).ext([[x-3,H+1.6],[x+3,H+1.6],[x+1.9,H+2.3],[x,H+2.8],[x-1.9,H+2.3]],-.35,.5,WH);}
   up(f,seq(7,L),5.05,1.1,2,'round',{s:WH,sill:0});for(let i=0;i<=7;i++)f.bx(Math.max(0,i*L/7-.2),Math.min(L,i*L/7+.2),4.6,H-.5,0,.14,WH);
   const d=2.95;f.bx(0,L,3.75,4.3,.02,d,PK).bx(0,L,3.6,3.78,d-.3,d+.06,'#c9a693').bx(0,L,5.12,5.28,d-.26,d+.02,PK);for(let x=.25;x<L;x+=.34)f.bx(x-.08,x+.08,4.3,5.12,d-.2,d-.04,PK);for(let i=0;i<=6;i++){const x=Math.max(.25,Math.min(L-.25,i*L/6));f.bx(x-.25,x+.25,4.3,5.35,d-.32,d+.05,PK).cyl(x,0,d-.25,.17,.7,D,.13,9).cyl(x,.7,d-.25,.09,2.6,D,.08,8).cyl(x,3.2,d-.25,.1,.45,D,.32,8);light(f,x,3,d-.6,5);}
   f.face([[.6,7.6,.1],[L-.6,7.6,.1],[L-.6,6.9,d-.2],[.6,6.9,d-.2]],'#7fae9b','corr');for(const x of[.7,L*.25,L/2,L*.75,L-.7])f.cyl(x,4.3,d-.3,.04,2.65,'#8fa79c',.04,6);
   text(f,'METROPOLIS',L*.62,4.02,d+.08,6.2,.42,'#3c3f44');const S=[[.4,6,'AUSSIN','#f5c84a','#24506e'],[6.6,12.2,'MEZO MART','#ffffff','#3d7a4a'],[12.8,17.6,null],[18.2,23.9,'BLADE & FADE','#f0e6cf','#2a2426']];
   for(const[a,e,s,c,bg]of S){shop(f,a,e,{c:s?'#e7e3d6':'#2c2a2e',r:s?.5:.08,h:2.6,d:(e-a)/2});if(s)sgn(f,s,(a+e)/2,3.12,.12,3.6,.42,c,bg);}}

  /* ================= west side ================= */
  // Gino's and the bookshop: one low cream front under a balustrade with urns and two little pediments
  {const f=F([-41,927],[-45,899]),L=f.L,H=4.7;body('gino',H,'#efe3c0');parapet(f,0,L,H,'#f2e8cc',{bay:4.7});f.bx(0,L,H-.6,H-.35,-.02,.16,'#f2e8cc').bx(0,L,H-.15,H,-.02,.28,'#f2e8cc');for(const x of[L*.27,L*.68]){f.bx(x-1.2,x+1.2,H,H+1.3,-.4,.16,'#efe3c0');ped(f,x,H+1.3,.65,'#f2e8cc',-.36,.5);}text(f,"Gino's",L*.68,H+.72,.18,1.8,.7,'#a63a3f',{font:'italic 700 '});
   const n=F([-45,899],[-48,898]),w=F([-48,898],[-65,930]);for(const q of[n,w]){q.bx(0,q.L,H,H+1.1,-.3,.03,'#efe3c0').bx(0,q.L,H+1.1,H+1.25,-.35,.12,'#f2e8cc');}for(let x=2.4;x<w.L-1;x+=4)shop(w,x-1.3,x+1.3,{c:'#2c4a3a',r:.6});shop(n,.4,2.8,{c:'#2c4a3a',r:.6});
   shop(f,.4,8.6,{c:'#2d2c2c',r:.7,d:4});sgn(f,'MARITIME & TRAVEL BOOKSHOP',4.6,3.2,.12,6.4,.4,'#f3ead2','#23405a');awn(f,.2,8.9,3.95,1.5,'#c95a50',{c2:'#f0e7d6',s:.55,drop:.45,v:.4,vc:'#b9483f'});
   shop(f,9.2,L-.4,{c:'#2c4a3a',rc:'#a63a3f',r:.6,bay:1.5,d:9,g:'#3c4a4a'});awn(f,9,L,3.95,1.5,'#cf6b5e',{c2:'#f3ebdc',s:.55,drop:.45,v:.5,vc:'#f8f4e8'});for(const x of[13,18.5,24])text(f,"Gino's",x,3.25,1.53,1.5,.4,'#a63a3f',{font:'italic 700 '});for(let x=10;x<L;x+=4)light(f,x,2.8,1.4,5);}
  // Gino's pavilion on the corner: canvas hipped roof and iron frieze on flared green posts with lanterns
  {const V=CAFES.PAV,p=root(V.o[0],V.o[1],V.a),X=V.w/2,Z=V.d/2,G='#2f5f4a';p.bx(-X,X,.0,.05,-Z,Z,'#a86a50','brick').hip(-X,X,-Z,Z,3.15,1.15,'#e6d7bb',{ov:.15,mat:'plain',fascia:G,k:.9});
   for(const x of[-X,-X/3,X/3,X])for(const z of[-Z,Z]){const c=small?0:1;p.cyl(x,0,z,.24,.5,G,.12,8).cyl(x,.5,z,.085,2.6,G,.07,8).cyl(x,3.3,z,.05,.5,G,.05,6).cyl(x,3.75,z,.12,.5,'#d8dcda',.3,4);light(p,x,3.9,z,5,'white',.7);}for(const z of[-Z,Z])for(let x=-X+.2;x<X;x+=.4)p.beam([x,2.75,z],[x+.2,3.05,z],.035,G).beam([x+.2,3.05,z],[x+.4,2.75,z],.035,G);for(const z of[-Z,Z])p.bx(-X,X,2.7,2.76,z-.03,z+.03,G);put(p,"Gino's pavilion");}
  // Evan Davies Building, 1899: ornate two-storey library, now Ben & Jerry's, the Beerpourium upstairs and San Churro; deep double verandah
  {const f=F([-37,949],[-41,927]),s=F([-53,948],[-39,950]),L=f.L,H=9.2,ST='#dcc48c',C2='#ecdcb0';body('evan',H,ST,'ash');b.prism(P.evan,0,.8,'#2c4a3a','plain',.04);
   for(const w of[f,s]){const l=w.L;w.bx(0,l,H-.5,H,-.05,.35,C2).bx(0,l,4.05,4.35,0,.18,C2);parapet(w,0,l,H,C2,{bay:4.4});}{const x=L/2;f.bx(x-1.9,x+1.9,H,H+1.7,-.4,.2,C2);ped(f,x,H+1.7,1,C2,-.36,.6);}up(f,seq(8,L),5.1,1,2,'round',{s:C2,sill:0});up(s,seq(5,s.L),5.1,1,2,'round',{s:C2,sill:0});
   for(const w of[f,s])verandah(w,0,w.L,[4.45],8.3,{post:MR,lace:'#efe6d2',fascia:MR,deck:'#7d6a5a',bay:3.7,max:2.75,roof:'#a8b0a4',bs:.2});
   shop(f,.5,5.2,{c:'#3a2a24',r:.75});shop(f,5.8,11.2,{c:'#3a2a24',r:.75,d:2.7});f.bx(11.7,13.4,0,2.6,.05,.12,'#33302e');shop(f,14.6,21.8,{c:'#22262a',r:.2,d:3.6});for(const x of[.25,5.5,11.5,14,22.1])if(x<L)f.bx(x-.24,x+.24,0,3.9,.02,.2,C2);
   for(let i=0;i<4;i++)f.sub(1.95+i*3.7,0,2.6).bx(-1.7,1.7,2.95,3.75,0,.05,'#c97560');text(f,'SAN CHURRO',5.65,3.35,2.67,2.9,.42,'#5b2f26');text(f,'SAN CHURRO',12.9,3.35,2.67,2.6,.4,'#5b2f26');for(const x of[16.4,20.2])f.sub(x,0,2.6).bx(-1.75,1.75,2.95,3.75,0,.05,'#17191b');for(const x of[16.4,20.2])text(f,"BEN & JERRY'S",x,3.35,2.67,3.2,.46,'#ffffff');
   sgn(f,'BEERPOURIUM',14.6,4.95,2.84,3.2,.5,'#35508f','#f4f1e6');shop(s,1.2,5.6,{c:'#3a2a24',r:.75});shop(s,7,12.5,{c:'#3a2a24',r:.75});}
  // 17 to 23 South Terrace: three matching stucco shops, paired arched windows between sandstone piers. Grill'd, Mexican Kitchen, Capri, Utopia
  {const H=8.2,SS='#b98f64',C2='#f1ebda';for(const k of['grill','mk','cap'])body(k,H,C2);const G=F([-34,974],[-35,964]),M=F([-32,984],[-34,974]),C=F([-31,992],[-32,984]);
   for(const[w,pd]of[[G,1],[M,0],[C,1]]){const L=w.L;w.bx(0,L,H-.95,H-.6,-.02,.14,SS).bx(0,L,H-.2,H,-.05,.35,SS).bx(0,L,3.95,4.2,-.02,.22,SS);parapet(w,0,L,H,C2,{bay:L/2});for(const x of[.3,L/2,L-.3])if(!pd||x!==L/2)w.bx(x-.28,x+.28,4.2,H-.2,0,.2,SS);if(pd)ped(w,L/2,H+1.15,.85,SS,-.3,.5);up(w,[L*.2,L*.36,L*.64,L*.8],4.9,.85,1.75,'seg',{s:'#d9c39b',f:C2});}
   shop(G,.3,G.L-.3,{c:'#25282a',r:.25,h:2.8,d:G.L/2-.3});awn(G,.05,G.L-.05,3.85,1.6,'#5a5f63',{drop:.55,v:.5,vc:'#4a4f52'});text(G,'HEALTHY BURGERS',3.2,3.06,1.63,3.6,.36,'#f1f1ec');text(G,"GRILL'D",G.L/2,4.62,.3,3.7,.85,'#c3202b');
   shop(M,3,M.L-.3,{c:'#c9362f',rc:'#3b4f9c',r:.7,d:1.1,dc:'#8c2320'});sgn(M,'MEXICAN KITCHEN',6.5,3.6,.14,5.6,.6,'#b5262a','#f0b53a');awn(M,2.9,M.L-.15,3.2,1.2,'#e98a5e',{drop:.35,v:.25,c2:'#f2d3b5',s:.4});
   // Capri: closed since 13 December 2026, so curtains drawn and no tables
   shop(M,.15,2.7,{c:'#2f5c46',r:.6,g:'#d9d6cc'});shop(C,3.9,C.L-.1,{c:'#2f5c46',r:.6,g:'#d9d6cc',d:1.2});awn(M,.0,2.8,3.85,1.4,'#f6f5ef',{drop:.6,v:.4});awn(C,3.7,C.L,3.85,1.4,'#f6f5ef',{drop:.6,v:.4});text(C,'CAPRI',5.8,3.05,1.43,1.7,.34,'#9a7a4a');
   shop(C,.3,3.5,{c:'#d9572f',r:.3,d:2});sgn(C,'UTOPIA',1.9,4,.24,2.6,.46,'#e8602c','#fdf6ea');awn(C,.1,3.6,3.7,1.4,'#ee6a35',{c2:'#fff6ea',s:.35,drop:.55,v:.4});}
  // 33 South Terrace, Sailing for Oranges: white gabled hall set back behind a raised timber terrace under a slatted roof
  {const H=5.6,f=F([-36,1031],[-38,993]);body('sfo',H,'#f1f0ea');const e=F([-34.2,1025.8],[-34.95,1020.2]),g=F([-36.2,1001.6],[-38,993]);for(const w of[e,g])w.bx(0,w.L,H,H+.5,-.3,.03,'#f6f5f0');e.ext([[-.2,H],[e.L+.2,H],[e.L+.2,H+1],[e.L/2,H+2.9],[-.2,H+1]],-.6,.6,'#f6f5f0').put(new THREE.CylinderGeometry(.42,.42,.08,18).rotateX(Math.PI/2).translate(e.L/2,H+1.35,.03),'#33434d','glass').bx(e.L/2-.9,e.L/2+.9,.9,3.1,.02,.08,'#6d5a48','board');
   shop(g,.6,g.L-.6,{c:'#b9a07c',r:.7,h:3});sgn(e,'SAILING FOR ORANGES',e.L/2,H-.5,.06,4.6,.44,'#33434d');
   // terrace: deck, timber skirt with the name, posts, slatted roof and side blinds, all inside the plot
   const T=F([-30.02,1019.9],[-33,1001.1]),L=T.L,z0=-4.4;T.bx(0,L,0,.8,z0,-.02,TB,'board').bx(0,L,0,.72,-.02,.04,'#a8794e','board');sgn(T,'SAILING for ORANGES',5,.42,.05,4.2,.4,'#2b2622');for(let i=0;i<=5;i++){const x=.12+(L-.24)*i/5;for(const z of[-.12,z0+.2])T.bx(x-.07,x+.07,.8,3.9,z-.07,z+.07,'#6d6357');}T.bx(0,L,3.75,4,-.2,-.04,'#c9793f').bx(0,L,3.75,4,z0+.1,z0+.26,'#6d6357');for(let x=.2;x<L;x+=.55)T.bx(x,x+.1,4,4.12,z0,0,'#e9e2d2');T.bx(.2,L-.2,3.2,3.75,-.16,-.12,'#f2efe6');
   for(let x=.1;x<L;x+=.2)T.bx(x,x+.03,.8,1.75,-.08,-.05,'#2f3437');T.bx(0,L,1.75,1.82,-.12,-.02,'#7a5a3c');for(let x=1.5;x<L;x+=3)light(T,x,3.6,-1.6,5);
   // steps and white planter walls in front of the hall
   for(let i=0;i<4;i++)e.bx(1.2,e.L-1.2,0,.8-i*.2,.1+i*.38,.48+i*.38,'#cfcabd');for(const x of[.1,e.L-1])e.bx(x,x+.95,0,.95,.1,1.7,'#f4f3ee').box(x+.47,.95,.9,.8,.4,1.3,'#5d7a48');}
  // 37 South Terrace, corner of Essex Street: salmon brick with a stepped parapet and a bullnosed verandah. No tenant was found, so it carries no name
  {const f=F([-22,1047],[-24.3,1030]),s=F([-43,1046],[-24,1049]),H=4.8,BR='#c98a72',C2='#8f8468';body('b37',H,BR,'brick');for(const w of[f,s]){w.bx(0,w.L,H,H+1,-.35,.02,BR,'brick').bx(0,w.L,H+1,H+1.16,-.4,.1,C2);for(const x of[.25,w.L-.25])w.bx(x-.25,x+.25,H-.3,H+1.7,-.42,.12,C2);}{const x=f.L/2;f.ext([[x-2.4,H+1],[x+2.4,H+1],[x+2.4,H+1.5],[x,H+2.5],[x-2.4,H+1.5]],-.33,.38,BR,'brick').beam([x-2.5,H+1.55,.02],[x,H+2.6,.02],.2,C2,.16).beam([x+2.5,H+1.55,.02],[x,H+2.6,.02],.2,C2,.16);}
   ver(f,0,f.L,{post:'#48584f',c:'#9fb09c',fascia:'#6f8272',bay:4.2,d:2.6});ver(s,4,s.L-2.4,{post:'#48584f',c:'#9fb09c',fascia:'#6f8272',bay:4.4,d:2.4});shop(f,.6,6,{c:'#33413a',r:.6});shop(f,6.8,10.4,{c:'#1f2624',r:.1,d:1.8});shop(f,11.2,16.4,{c:'#33413a',r:.6});for(const x of[6.4,10.8])potted(f,x,.6,0,'#d9c9a4',1.3);for(let x=2;x<s.L-2;x+=4.2)shop(s,x,x+2.8,{c:'#33413a',r:.7});}
  put(b,'Cappuccino Strip');

  /* ================= tables, chairs, umbrellas ================= */
  const {inst,vc}=K,T=CAFES.T,S=CAFES.S,Y=y=>GY+.17+y,kit=()=>new K.Kit(),add=(k,l,sh)=>{if(l.length)scene.add(inst(k.geo(),vc,l,sh));};
  // K.paint-style tinting is not needed here: white parts take the instance colour, metal stays grey enough under any tint
  add(kit().box(0,.7,0,.78,.04,.74,'#ffffff').box(0,.05,0,.06,.65,.06,'#9b9fa1').box(0,0,0,.52,.05,.08,'#85898b').box(0,0,0,.08,.05,.52,'#85898b'),T.filter(t=>!t.picnic).map(t=>({x:t.x,y:Y(t.h),z:t.y,a:-t.a,c:t.top})));
  {const q=kit();q.box(0,.44,0,.42,.05,.42,'#ffffff');q.box(-.2,.62,0,.04,.26,.4,'#ffffff');for(const x of[-.18,.18])for(const z of[-.18,.18])q.box(x,0,z,.03,x<0?.88:.44,.03,'#d5d5d2');for(const z of[-.21,.21])q.box(-.02,.66,z,.34,.03,.03,'#f0f0ee');add(q,S.filter(s=>s.chair).map(s=>({x:s.x,y:Y(s.h),z:s.y,a:-s.a,c:s.chair})));}
  {const q=kit(),w='#d9a566',d='#b98249';for(let i=0;i<5;i++)q.box(-.3+i*.15,.7,0,.14,.05,1.9,i%2?w:'#cf9a5b');for(const s of[-1,1]){for(const o of[0,.15])q.box(s*(.66+o),.42,0,.14,.05,1.9,w);for(const z of[-.6,.6])q.beam([s*.68,0,z],[s*.2,.7,z],.08,d);}for(const z of[-.6,.6])q.box(0,.36,z,1.5,.07,.05,d);add(q,T.filter(t=>t.picnic).map(t=>({x:t.x,y:Y(t.h),z:t.y,a:-t.a,c:'#ffffff'})));}
  {const q=kit();q.add(new THREE.CylinderGeometry(.05,1.62,.5,8,1).rotateY(Math.PI/8).translate(0,2.68,0),'#ffffff').add(new THREE.CylinderGeometry(1.62,1.6,.16,8,1,true).rotateY(Math.PI/8).translate(0,2.36,0),'#ececec').cyl(0,0,0,.028,2.95,'#b9a27c',.028,6);add(q,T.filter(t=>t.um).map(t=>({x:t.x,y:Y(t.h),z:t.y,a:-t.a,sx:t.ums,sz:t.ums,c:t.um})));}

  /* ================= what is on the tables: only where somebody is sitting ================= */
  const O=new THREE.Object3D(),PL='#f7f6f1',D={};
  const dish={
    pizza(k){k.cyl(0,0,0,.17,.012,PL,.18,16).cyl(0,.012,0,.15,.018,'#d9a058',.155,16).cyl(0,.03,0,.132,.006,'#d8582f',.132,16).cyl(0,.034,0,.12,.004,'#f0c667',.11,9);for(let i=0;i<6;i++)k.cyl(Math.cos(i*1.05)*.075,.036,Math.sin(i*1.05)*.075,.022,.006,i%3?'#b5301f':'#4f7f3a',.022,7);},
    pasta(k){k.cyl(0,0,0,.08,.05,PL,.145,14).cyl(0,.045,0,.12,.012,'#f0ede4',.13,14).ball(0,.05,0,.095,'#ecc766',.5,9).ball(0,.082,0,.055,'#b8341f',.5,8).ball(.015,.105,.01,.018,'#4f8a3c',.6,6);},
    plate(k){k.cyl(0,0,0,.1,.018,PL,.15,14).ball(-.04,.02,.02,.05,'#a8683a',.6,8).ball(.05,.02,-.03,.045,'#6f9a48',.6,7).ball(.04,.02,.05,.035,'#e3a93d',.6,7);},
    burger(k){k.cyl(0,0,0,.12,.012,'#c7a06a',.13,12).cyl(-.02,.012,0,.06,.025,'#c98a45',.062,10).cyl(-.02,.037,0,.066,.018,'#5a3220',.066,10).cyl(-.02,.055,0,.07,.008,'#79a848',.07,8).ball(-.02,.06,0,.062,'#d39a50',.7,10);for(let i=0;i<7;i++)k.box(.07+(i%3)*.013,.012+(i>>1)*.012,-.05+i*.015,.05,.012,.012,'#f0c95a',i);},
    churros(k){k.box(0,0,0,.2,.012,.14,'#6d4a30');for(let i=0;i<4;i++)k.box(-.01,.012+(i%2)*.018,-.045+i*.028,.15,.02,.02,'#c98b46',i*.12);k.cyl(.08,.012,.03,.028,.035,PL,.03,9).cyl(.08,.045,.03,.025,.004,'#3a2015',.025,9);},
    icecream(k){k.cyl(0,0,0,.035,.07,'#6aa9d8',.05,10).ball(-.015,.085,0,.04,'#f4e6c4',1,8).ball(.022,.088,.01,.038,'#e79ab0',1,8);},
    yoghurt(k){k.cyl(0,0,0,.04,.06,'#f4a9bb',.055,10).ball(0,.065,0,.046,'#fdfbf5',.9,8).ball(0,.11,0,.022,'#fdfbf5',1,7).ball(.025,.09,.02,.013,'#c02f3f',1,6).ball(-.025,.09,.01,.012,'#3f4f9c',1,6);},
    cake(k){k.cyl(0,0,0,.08,.012,PL,.09,12).box(0,.012,0,.08,.055,.05,'#6b3f28').box(0,.067,0,.08,.012,.05,'#f3e7d0');}};
  // meal in front of each seat, and what each person lifts: 1 cup, 2 glass, 3 fork, 4 food held in the hand
  const HOLD={coffee:[1,'#fbfaf6','cake'],tea:[2,'#d9a873',null],beer:[2,'#e2a02e',null],wine:[2,'#8e2038',null],pizza:[4,'#e3a24a','pizza'],pasta:[3,'#c9ced2','pasta'],plate:[3,'#c9ced2','plate'],burger:[4,'#c98a45','burger'],churros:[4,'#c98b46','churros'],icecream:[3,'#e9b7c4','icecream'],yoghurt:[3,'#f4a9bb','yoghurt']};
  for(const k in dish){const q=kit();dish[k](q);const L=S.map((s,i)=>({s,i})).filter(({s,i})=>HOLD[s.item][2]===k&&(k!=='cake'||i%2));if(L.length)D[k]={L,m:inst(q.geo(),vc,L.map(({s})=>({x:s.dish[0],y:Y(s.h)+.745,z:s.dish[1]})),false)};}
  // cups on saucers and glasses waiting on the table beside whoever is eating
  const side=(q,f,tint)=>{const L=S.map((s,i)=>({s,i})).filter(({s,i})=>f(s,i)),r=.13;return{L,m:inst(q.geo(),vc,L.map(({s})=>({x:s.dish[0]-Math.sin(s.a)*r*1.5,y:Y(s.h)+.745,z:s.dish[1]+Math.cos(s.a)*r*1.5,c:tint?s.sd:'#ffffff'})),false)};};
  S.forEach((s,i)=>s.sd=['#e2a02e','#8e2038','#f0dc9a','#d6e6ea'][i%4]);const eat=s=>HOLD[s.item][0]>2&&!['icecream','yoghurt'].includes(s.item);
  D.glass=side(kit().cyl(0,0,0,.028,.11,'#ffffff',.034,9).cyl(0,.11,0,.034,.012,'#fdfdf8',.034,9),(s,i)=>eat(s)&&i%5>1,true);D.cup=side(kit().cyl(0,0,0,.05,.008,PL,.065,12).cyl(0,.008,0,.026,.05,PL,.038,10).cyl(0,.055,0,.033,.004,'#c69a6a',.033,10).box(.045,.02,0,.02,.025,.008,PL),(s,i)=>eat(s)&&i%5<=1);
  D.saucer=side(kit().cyl(0,0,0,.05,.01,PL,.068,12),s=>s.item==='coffee');for(const k in D){D[k].m.frustumCulled=true;scene.add(D[k].m);}
  const tmp=new THREE.Matrix4(),Z=new THREE.Matrix4().makeScale(0,0,0);for(const k in D){D[k].home=D[k].L.map((_,j)=>{D[k].m.getMatrixAt(j,tmp);return tmp.clone();});}
  /* K.cafe is read by people.js: serve() lays the places of the people who are there */
  K.cafe={hold:S.map(s=>HOLD[s.item]),serve(here){for(const k in D){const d=D[k];d.L.forEach(({i},j)=>d.m.setMatrixAt(j,here[i]?d.home[j]:Z));d.m.instanceMatrix.needsUpdate=true;}}};
}
