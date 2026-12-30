/* Fremantle Prison, 1850s to 1991: the main cell block with the chapel wing, the gatehouse and its entry court, the houses of The Terrace, the Women's Prison, the West and East Workshops, New Division, the hospital, the exercise yards and
   the perimeter wall. Plans are the surveyed OSM footprints. Roofs, windows, chimneys and yards follow Google's aerial and 3D pictures (viewed 30 Dec 2026) and Street View of the gatehouse (June 2024).
   Published: the main block is about 145 m long and four storeys. Heights are estimates.
   Nearly everything stands on one 45 degree grid, so it is set out in one frame, r: a runs north-east along the main block, c runs south-east towards Hampton Road, both from (401, 1336). J() turns model x, z into a, c.
   The ground is a level plot (tools/terrain/build-terrain.py), so it is all built flat. PRISON_REPLACED lists the plain footprints these stand in for. The yard roads are OpenStreetMap service lanes: nothing here may touch them.
   After any change run node tools/audit/hospital-prison.js for low, medium and high; "bad" must be empty. */
export const PRISON_REPLACED=[[404,1356],[446,1237],[391,1234],[461,1259],[470,1283],[398,1260],[372,1290],[528,1317],[355,1274],[345,1278],[337,1292],[333,1319],[295,1333],[338,1412],[336,1423],[346,1440],[433,1265],[364,1264],[365,1282],[490,1288],[409,1380],[398,1386],[387,1403],[359,1290],[399,1455]];
export function makePrison({small,THREE,K,root,put,light,text}){
  const L='#ded3b6',L2='#e6dcc0',LD='#b9ab8a',WH='#eceae2',IR='#a9b6bf',IR2='#c9d0d3',RU='#a4532f',BR='#96483a',DK='#25272a',GL='#33424d',GN='#3f6b55',CR='#e4d6ac',FA='#5c4a3c',S=Math.SQRT1_2;
  const b=root(0,0),r=b.sub(401,0,1336,Math.PI/4),J=(x,z)=>[((x-401)-(z-1336))*S,((x-401)+(z-1336))*S];
  /* a rectangular building between a0..a1 and c0..c1. f(side) gives the frame of a wall seen from outside, left to right: n (towards The Terrace), s (towards Hampton Road), e (north-east end), w (south-west end) */
  const face=(a0,a1,c0,c1,s)=>{const q=s==='s'?r.sub(a0,0,c1):s==='n'?r.sub(a1,0,c0,Math.PI):s==='e'?r.sub(a1,0,c1,Math.PI/2):r.sub(a0,0,c0,-Math.PI/2);q.L=s==='s'||s==='n'?a1-a0:c1-c0;return q;};
  /* o: roof gable, hip, mono or flat; ax: the ridge runs along a or c; rise, colours, eaves */
  const block=(a0,a1,c0,c1,h,o={})=>{const w=o.w||L,m=o.m||'lime',rc=o.r||IR,rise=o.rise===undefined?2.4:o.rise,e={ov:o.ov===undefined?.35:o.ov,fascia:o.fa||FA,wall:w,wm:m,...o.e};r.bx(a0,a1,0,h,c0,c1,w,m);
    if(o.base!==0)r.bx(a0-.08,a1+.08,0,.4,c0-.08,c1+.08,o.base||LD);
    if(o.roof==='hip')r.hip(a0,a1,c0,c1,h,rise,rc,e);else if(o.roof==='flat')r.bx(a0-.1,a1+.1,h,h+.35,c0-.1,c1+.1,o.p||L2).bx(a0+.3,a1-.3,h+.3,h+.38,c0+.3,c1-.3,rc);
    else if(o.roof==='mono'){const v=o.ov===undefined?.3:o.ov,[ya,yb]=o.flip?[h+rise,h+.05]:[h+.05,h+rise];r.face([[a0-v,ya,c0-v],[a1+v,ya,c0-v],[a1+v,yb,c1+v],[a0-v,yb,c1+v]],rc,'corr').face([[a0,h,c0],[a0,ya,c0],[a0,yb,c1],[a0,h,c1]],w,m).face([[a1,h,c0],[a1,ya,c0],[a1,yb,c1],[a1,h,c1]],w,m);const c=o.flip?c0:c1;r.face([[a0,h,c],[a1,h,c],[a1,h+rise,c],[a0,h+rise,c]],w,m);}
    else if(o.ax==='c'){const g=r.sub((a0+a1)/2,0,(c0+c1)/2,Math.PI/2),l=(c1-c0)/2,d=(a1-a0)/2;g.gable(-l,l,-d,d,h,rise,rc,e);}else r.gable(a0,a1,c0,c1,h,rise,rc,e);return s=>face(a0,a1,c0,c1,s);};
  // cell window: a dark slot with a stone sill and iron bars
  const slot=(f,x,y,w=1.15,h=.62)=>{f.bx(x-w/2,x+w/2,y,y+h,-.02,.03,DK).bx(x-w/2-.12,x+w/2+.12,y-.15,y,0,.1,L2);if(!small){f.bx(x-w/2-.1,x+w/2+.1,y+h,y+h+.14,0,.05,L2);for(const e of[-.3,0,.3])f.bx(x+e-.022,x+e+.022,y,y+h,.03,.07,'#7d5546');}};
  const row=(f,y,n,o={})=>{const m=o.m||2,w=o.w||1.15,h=o.h||.62;for(let i=0;i<n;i++)slot(f,m+(f.L-2*m)*(n>1?i/(n-1):.5),y,w,h);};
  const win=(f,x,y,w=1,h=1.6,o={})=>f.open(x,y,w,h,'rect',{s:L2,sw:.14,sd:.08,f:WH,bars:[1,1],...o}),door=(f,x,w=1.1,h=2.2,c='#5a2b22')=>f.open(x,.05,w,h,'rect',{s:L2,sw:.14,g:c,sill:0});
  const chim=(q,x,y,z,h=1.4,c=L2)=>{q.bx(x-.45,x+.45,y,y+h,z-.3,z+.3,c).bx(x-.55,x+.55,y+h,y+h+.14,z-.4,z+.4,c);for(const e of[-.2,.2])q.cyl(x+e,y+h+.14,z,.11,.4,'#a5573c',.09,7);};
  const pipe=(f,x,h)=>f.rod([x,0,.12],[x,h,.12],.07,'#4b2f28',6);

  /* ================= the main cell block ================= */
  {const m=b.wall([451.9,1286.1],[349,1387]),W=m.L,cx=W/2,D=16.6,H=12.6,R=5,half=(k,s)=>cx+s*k; // m: the long front, seen from the parade ground, from the north-east end
   m.bx(0,W,0,H,-D,0,L,'lime').gable(0,W,-D,0,H,R,IR,{ov:.4,end:.25,fascia:FA,wall:L,wm:'lime',rc:IR2});
   m.bx(0,W,0,2.15,0,.05,WH).bx(0,W,2.15,2.22,0,.07,L2);
   // iron sheets of different ages show as lighter and darker bands
   for(let i=0;i<(small?10:18);i++){const x=4+i*W/(small?10:18),w=1.6+(i*37%5)*.5;if(Math.abs(x-cx)<10)continue;m.face([[x,H-.23+.02,.42],[x+w,H-.21,.42],[x+w,H+R+.02,-D/2],[x,H+R+.02,-D/2]],i%3?'#98a7b3':'#c1ccd2','corr');}
   const back=m.sub(W,0,-D,Math.PI);back.L=W;
   for(const s of[-1,1]){for(let i=0;i<19;i++){const k=9.4+i*3.12,x=half(k,s);for(const y of[2.55,5.6,8.95])if(!(i===9&&y<3))slot(m,x,y);}
     m.open(half(9.4+9*3.12,s),.05,1.5,2.6,'seg',{s:L2,sw:.2,g:'#3a2a24',sill:0});for(const k of[20.2,40.2,54.6,71])pipe(m,half(Math.min(k+7,W/2-.4),s),H);
     // skylights just under the ridge and a ventilator on it
     for(const k of[22.7,56.8]){const x=half(k,s);m.face([[x-1,H+R*.72+.12,-D/2+D*.14],[x+1,H+R*.72+.12,-D/2+D*.14],[x+1,H+R*.95+.12,-D/2+D*.025],[x-1,H+R*.95+.12,-D/2+D*.025]],'#4d5a64');}
     {const x=half(39.5,s);m.bx(x-.8,x+.8,H+R-.5,H+R+1.1,-D/2-.8,-D/2+.8,IR2).sub(x,H+R+1.1,-D/2).pyr(0,0,0,2.3,.8,IR,'corr');}}
   for(let i=0;i<40;i++){const x=2.4+i*(W-4.8)/39;if(x<14||x>W-14)continue;for(const y of[2.1,5.05,8,10.6])slot(back,x,y);}
   // both ends turn back towards Hampton Road, four storeys under their own gables
   for(const s of[0,1]){const x0=s?W-13.4:0,x1=x0+13.4,P=26,g=m.sub((x0+x1)/2,0,-P/2,Math.PI/2);m.bx(x0,x1,0,H,-P,-D+.2,L,'lime');g.gable(D/2-P/2,P/2,-6.7,6.7,H,R-.05,IR,{ov:.35,end:.3,fascia:FA,rc:IR2});m.face([[x0,H,-P],[x1,H,-P],[(x0+x1)/2,H+R-.05,-P]],L,'lime');
     const e=s?m.sub(W,0,0,Math.PI/2):m.sub(0,0,-P,-Math.PI/2);e.L=P;for(let i=0;i<7;i++)for(const y of[1.6,4.6,7.6,10.3])slot(e,2+i*3.65,y);
     const k=m.sub(x1,0,-P,Math.PI);k.L=13.4;k.bx(5.7,7.7,5.4,8.6,0,.06,GL,'glass').bx(5.55,7.85,5.2,5.4,0,.14,L2);for(const x of[2.4,11])for(const y of[2.1,8.9])slot(k,x,y);}
   // the chapel wing, with its pediment, arched windows and pairs of chimneys
   {const c=m.sub(cx,0,0),h=7,P=16.8,T=4.4;c.bx(-h,h,0,H,0,P,L,'lime').bx(-h-.1,h+.1,0,.5,0,P+.1,L2).bx(-h-.1,h+.1,4.6,4.9,0,P+.1,L2);c.sub(0,0,P/2,Math.PI/2).gable(-P/2,P/2+8,-h,h,H,T,'#dfe3e3',{ov:.4,end:.4,fascia:IR,rc:'#eef0ef'});
    c.ext([[-h,H],[h,H],[0,H+T-.1]],P-.35,.36,L,'lime').beam([-h-.5,H-.1,P+.12],[0,H+T+.1,P+.12],.55,L2,.3).beam([h+.5,H-.1,P+.12],[0,H+T+.1,P+.12],.55,L2,.3).bx(-h-.4,h+.4,H-.3,H,P-.2,P+.35,L2);
    const f=c.sub(0,0,P),gz={s:L2,sw:.2,f:'#4b3430',bars:[2,5]};for(const x of[-4.1,0,4.1])f.open(x,6.1,1.5,3.7,'round',gz);for(const x of[-4.1,4.1])f.open(x,1.6,1.5,1.7,'seg',{...gz,bars:[2,2]});f.open(0,.05,1.9,3.1,'rect',{s:L2,sw:.2,g:'#40221c',sill:0});for(let k=0;k<(small?0:20);k++)for(const s of[-1,1])f.bx(s*h-.45+(k%2?.12*s:0),s*h+.45+(k%2?.12*s:0),k*.63,k*.63+.6,-.3,.05,L2);
    for(const s of[-1,1]){const g=c.sub(s*h,0,s>0?P:0,s*Math.PI/2);for(let i=0;i<4;i++){const x=2.2+i*4.1;g.open(x,6.1,1.4,3.7,'round',gz).open(x,1.6,1.4,1.7,'seg',{...gz,bars:[2,2]});}pipe(g,4.2,H);pipe(g,12.6,H);
      for(const z of[3.6,12.2]){c.bx(s*(h-.75)-.7,s*(h-.75)+.7,H-.2,H+1.5,z-.35,z+.35,L2);for(const e of[-.45,0,.45])c.cyl(s*(h-.75)+e,H+1.5,z,.17,1.05,'#7b3f2c',.13,8);}}
    c.bx(-1,1,H+R-.6,H+R+1.6,-D/2-1,-D/2+1,IR2).sub(0,H+R+1.6,-D/2).pyr(0,0,0,2.9,1,IR,'corr');light(f,0,3.7,.6,6);}
   // lower rooms behind each end: the cookhouse side to the north-east, the bakehouse and wash house to the south-west with the rusty roof and the tall chimney
   block(60,72,24.4,47,4.6,{roof:'mono',rise:1.4,r:'#9fb1bc'});}
  {const w=block(-72.6,-62.6,26,59,4.2,{ax:'c',rise:2.6,r:'#dfe3e4'}),f=w('w');row(f,2,6,{m:3});door(f,20,2.2,2.6,DK);const e=block(-62.4,-53.5,30,50,3.4,{roof:'mono',flip:0,rise:.1,r:RU,ov:.15});door(e('e'),4);
   for(const[a,c]of[[-60,35],[-56,35],[-60,40],[-56,40],[-60,45],[-56,45]])r.bx(a-.7,a+.7,3.5,3.68,c-1,c+1,'#d8d2c4');r.cyl(-61.8,0,53,.75,12.5,'#8d4430',.5,10,'brick').cyl(-61.8,12.5,53,.62,.35,'#a45a40',.62,10);}
  // glass roofs over the narrow yards behind the chapel
  for(const[a0,a1]of[[-13.5,-2.6],[2.6,14]]){r.bx(a0,a1,3.5,3.62,17.4,27,'#3f4a52');if(!small)for(let a=a0;a<=a1;a+=1.35)r.bx(a-.05,a+.05,3.6,3.72,17.4,27,'#7d6a58');for(let c=17.6;c<27;c+=2.3)r.bx(a0,a1,3.6,3.72,c-.05,c+.05,'#7d6a58');for(const a of[a0+.2,a1-.2])for(const c of[21,26.8])r.bx(a-.08,a+.08,0,3.5,c-.08,c+.08,'#6b5a4c');}
  block(-2.4,2.4,17.6,28,3,{ax:'c',rise:1.5,r:'#b4c5ce'});

  /* ================= exercise yards: walls, open shelters, wash rooms ================= */
  {const shed=(P,h,o)=>{const Q=P.map(p=>J(...p)),a0=Math.min(...Q.map(q=>q[0])),a1=Math.max(...Q.map(q=>q[0])),c0=Math.min(...Q.map(q=>q[1])),c1=Math.max(...Q.map(q=>q[1])),e=.15;
      for(let i=0;i<=3;i++)for(const a of[a0+.1,a1-.1])r.bx(a-.08,a+.08,0,h,c0+(c1-c0)*i/3-.08,c0+(c1-c0)*i/3+.08,'#8d8576');if(o.hip)r.hip(a0,a1,c0,c1,h,1.3,o.r,{ov:.3});else if(o.flat)r.bx(a0-e,a1+e,h,h+.18,c0-e,c1+e,o.r,'corr');else r.sub((a0+a1)/2,0,(c0+c1)/2,Math.PI/2).gable(-(c1-c0)/2,(c1-c0)/2,-(a1-a0)/2,(a1-a0)/2,h,1.6,o.r,{ov:.3});if(o.back)r.bx(a0,a0+.2,0,h,c0,c1,WH);};
   shed([[405,1373],[418.5,1388],[414,1392],[401,1378]],3,{r:'#e2e6e6',back:1});shed([[404,1388],[402,1390],[397,1385],[399,1383]],2.7,{r:'#dcdedb',hip:1});shed([[440,1337],[445.6,1330.6],[459.6,1345],[453.7,1350]],3,{r:'#e4e8e9',back:1});shed([[451,1309],[454.5,1305.8],[464.8,1315],[460.5,1319]],2.7,{r:'#c9c7bd',flat:1});shed([[388.6,1395.6],[393,1391],[400.4,1397.2],[396,1402.2]],2.6,{r:'#8f7e66',flat:1});
   const w=block(-1,16.5,32,46,3.1,{roof:'flat',p:'#a99a80',r:'#93897a',w:'#c9a888',m:'conc'});row(w('n'),1.9,5);row(w('w'),1.9,4);r.sub(8,3.4,39).pyr(0,0,0,2.6,1.4,'#c3ccd1','corr');block(-5.4,-1.1,32,46,2.7,{roof:'mono',flip:1,rise:.5,r:'#b3c4cd',w:WH,m:'plain'});}

  /* ================= New Division, 1904 to 1907: two three-storey arms with a raised vent along each ridge ================= */
  {const arm=(p,q,D,H,R)=>{const f=b.wall(p,q),W=f.L;f.bx(0,W,0,H,-D,0,L,'lime').bx(-.08,W+.08,0,.5,-D-.08,.08,LD).gable(0,W,-D,0,H,R,IR,{ov:.4,end:.3,fascia:FA,wall:L,wm:'lime'}).bx(2,W-2,H+R-.55,H+R+.35,-D/2-1.2,-D/2+1.2,'#bcc6cc').gable(2,W-2,-D/2-1.2,-D/2+1.2,H+R+.35,.45,'#dfe3e2',{ov:.35,wall:'#bcc6cc'});if(!small)for(let x=5;x<W-3;x+=5)f.bx(x-.12,x+.12,H+R+.6,H+R+1.2,-D/2-1.6,-D/2-1.35,'#7f8a90');
      const g=f.sub(W,0,-D,Math.PI);g.L=W;for(const w of[f,g]){for(const y of[1.7,4.7,7.6])row(w,y,Math.round(W/3.3),{m:1.9});for(let x=8;x<W;x+=14)pipe(w,x,H);w.bx(0,W,3.55,3.7,0,.06,L2).bx(0,W,6.5,6.65,0,.06,L2);}
      for(const e of[f.sub(W,0,0,Math.PI/2),f.sub(0,0,-D,-Math.PI/2)]){e.L=D;row(e,4.7,3);row(e,7.6,3);door(e,D/2,1.4,2.5);}};
   arm([465.4,1292.2],[501,1257],10.8,9.8,3);arm([459,1285.8],[487,1314],13.8,9.8,3);
   {const[a0]=J(494,1286),q=J(497,1294);block(q[0]-8.5,q[0]+3.5,q[1]-3.6,q[1]+3.6,3,{rise:1.6,r:'#dfe4e5',w:'#d8d8d2',m:'plain'});}}

  /* ================= the Women's Prison and the West Workshops, inside their own wall ================= */
  {const q=(x,z)=>J(x,z);
   {const A=q(473,1243.5),B=q(450.5,1268);const f=block(B[0]+.5,A[0]-.5,A[1]-4,A[1]+4,3.6,{roof:'mono',flip:1,rise:1.5,r:'#e6e8e4',w:'#d8cdb2'});row(f('n'),1.5,9,{w:1.4,h:1});for(let i=0;i<(small?4:9);i++)r.cyl(B[0]+3+i*3.4,4.6,A[1]-1,.22,.55,'#8b9296',.22,7);}
   {const A=q(467,1233),B=q(443,1257.8),c=(A[1]+B[1])/2,a0=B[0]+.4,a1=A[0];const f=block(a0,a1,c-4.2,c+4.2,3.7,{rise:2.1,r:'#b9c4ca',w:BR,m:'brick',fa:'#6a7a82'});r.bx(a0+6,a1-5,5.2,6.6,c-1.5,c+1.5,'#cfd5d6').gable(a0+6,a1-5,c-1.5,c+1.5,6.6,.9,'#c3ccd1',{ov:.35,wall:BR,wm:'brick'});const w=f('w');w.open(w.L/2,.05,1.7,2.5,'rect',{s:'#d9cdb0',g:'#c9c6ba',bars:[1,0],f:'#8a8778',sill:0});row(f('n'),1.4,8,{w:1.1,h:1.2});row(f('s'),1.4,8,{w:1.1,h:1.2});}
   {const A=q(453,1219),B=q(430.3,1250),c=(A[1]+B[1])/2-1.6,a0=B[0]+1.4,a1=A[0]-.4;const f=block(a0,a1,c-5.4,c+5.4,4.2,{rise:3.6,r:'#aebbc4'});for(const s of['n','s']){const w=f(s);for(let i=0;i<8;i++)win(w,2.6+i*(w.L-5.2)/7,1.4,.9,1.7);}const w=f('w');win(w,w.L/2,5,1,1.4);r.bx(a0+14,a0+15.4,6.6,7,c-2.8,c-1.2,'#7d8a92');}
   {const A=q(433.5,1221);const f=block(A[0]-6.5,A[0]+6,A[1]-5,A[1]+5,3.8,{ax:'a',rise:3,r:'#bcc8ce',w:WH,m:'plain',base:LD});for(const s of['n','w','e']){const w=f(s);win(w,2.4,1.2);win(w,w.L-2.4,1.2);}chim(r,A[0]-3,5.5,A[1]-2.5);chim(r,A[0]+3,5.5,A[1]+2);}
   {const A=q(391,1234.5);const f=block(A[0]-9,A[0]+7.5,A[1]-6,A[1]+5.6,3.6,{roof:'hip',rise:2.4,r:'#b8ad99',w:'#d6c6a4'});for(const s of['n','s']){const w=f(s);for(let i=0;i<4;i++)win(w,2.5+i*3.8,1.2);}}
   {const A=q(433,1265.5);const f=block(A[0]-1.5,A[0]+1.5,A[1]-8.6,A[1]+7.4,3.3,{ax:'c',rise:1.1,r:'#a7b7c0',w:BR,m:'brick'});const w=f('w');for(let i=0;i<4;i++)win(w,3+i*4,1.1,1.3,1.2,{s:WH});}
   // eight bays with single slopes and a run of windows under each ridge, between long limestone walls
   {const A=q(398,1260.5),a0=A[0]-24.4,a1=A[0]+24.4,c0=A[1]-8.4,c1=A[1]+8.4,n=8,w=(a1-a0)/n,h=3.9;r.bx(a0,a1,0,h,c0+.5,c1-.5,L,'lime').bx(a0-.2,a1+.2,0,h+1.5,c1-.55,c1,L,'lime').bx(a0-.2,a1+.2,0,h+1.5,c0,c0+.55,L,'lime').bx(a0-.25,a1+.25,h+1.5,h+1.7,c1-.65,c1+.08,L2).bx(a0-.25,a1+.25,h+1.5,h+1.7,c0-.08,c0+.65,L2);
    for(let i=0;i<n;i++){const x=a0+i*w,c=i===5?'#c8c2b0':i%2?'#b5c3cb':'#a5b5bf',x1=x+w-1.1,y=h+1.7;r.face([[x1,y,c0+.6],[x1,y,c1-3.2],[x-.05+0,h+.05+.55,c1-3.2],[x-.05,h+.6,c0+.6]],c,'corr').bx(x+.0,x+.12,h,h+.62,c0+.6,c1-3.2,GN).bx(x1-.05,x1+.05,h,y,c0+.6,c1-3.2,'#dfe2dc').bx(x1+.03,x1+.09,h+.25,y-.2,c0+1,c1-3.6,GL,'glass');if(!small)for(let k=c0+1.9;k<c1-3.8;k+=.95)r.bx(x1+.08,x1+.13,h+.2,y-.15,k-.06,k+.06,'#e8ebe5');
      r.bx(x-.05,x1+1.1,h,h+.12,c1-3.2,c1-.5,'#8f9aa0').bx(x+.8,x+3.4,h,h+2.1,c1-3,c1-.5,L,'lime').bx(x+.95,x+3.25,h+2.1,h+2.2,c1-2.85,c1-.65,'#c6ccce');}
    const f=face(a0,a1,c0,c1,'s');for(let i=0;i<n;i++){const x=w/2+i*w;f.open(x,.05,2.1,1.9,'round',{s:L2,sw:.3,g:i%3?'#c9a24a':'#5c3a28',sill:0,bars:[1,0],f:'#5c3a28'});f.bx(x+w/2-.35,x+w/2+.35,0,h+1.5,0,.25,LD,'lime');}}
   {const A=q(371,1287),f=block(A[0]-7.5,A[0]+9,A[1]-4.2,A[1]+4,3.6,{rise:2.4,r:'#aab8c0'});row(f('s'),1.6,4);}}

  /* ================= the prison hospital, 1857 to 1859: a U of hipped roofs round a small garden ================= */
  {const H=5.4,[am,cm]=J(528,1317),A0=am-20.5,A1=am+20.5,C0=cm-13.6,C1=cm+12.4,o={roof:'hip',rise:2.9,r:'#a9bbc7',fa:WH};const f1=block(A0,A0+12.4,C0,C1,H,o),f2=block(A1-12.4,A1,C0,C1,H,o),f3=block(A0+12,A1-12,cm-6.4,cm+4.6,H,o);
   for(const f of[f1,f2])for(const s of['n','s','e','w']){const w=f(s),n=Math.round(w.L/4.2);for(let i=0;i<n;i++)for(const y of[.9,3.1])win(w,w.L*(i+.5)/n,y,1,1.35);}for(const s of['n','s']){const w=f3(s);for(let i=0;i<4;i++)for(const y of[.9,3.1])win(w,w.L*(i+.5)/4,y,1,1.35);}
   for(const[a,c]of[[A0+6,C0+7],[A1-6,C0+8],[am-4,cm+1],[A1-5,C1-8]])chim(r,a,H+1.7,c,1.9);r.bx(A0+12.4,A0+20,0,3,cm+4.6,cm+9.6,WH).bx(A0+12.3,A0+20.1,3,3.15,cm+4.5,cm+9.8,'#d9d7cd','corr').bx(A0+12.4,A1-12.4,.03,.1,cm+4.6,C1,'#b98f6a','brick');}

  /* ================= the East Workshops along the Hampton Road wall ================= */
  {const f=b.wall([422.6,1449.2],[371.8,1500.2]),W=f.L,g=b.wall([371.8,1500.2],[422.6,1449.2]);{const h=4.4;g.bx(0,W,0,h,-17.4,-1,L,'lime').gable(0,W,-11.4,-1,h,1.7,'#e6e9e9',{ov:.25,wall:L,wm:'lime'}).face([[0,h+.9,-17.6],[W,h+.9,-17.6],[W,h+.05,-12.1],[0,h+.05,-12.1]],'#d8dddf','corr').bx(0,W,h,h+.9,-17.4,-17.1,L,'lime').bx(-.1,W+.1,0,h+.95,-17.7,-17.35,L,'lime').bx(-.15,W+.15,h+.95,h+1.12,-17.8,-17.25,L2);
     for(let i=0;i<(small?6:13);i++){const x=4+i*(W-8)/(small?5:12);for(const[z,s]of[[-3.4,-1],[-9,1]]){const y=z=>h+1.7*(1-Math.abs(z+6.2)/5.2)+.06;g.face([[x-.5,y(z-1.1),z-1.1],[x+.5,y(z-1.1),z-1.1],[x+.5,y(z+1.1),z+1.1],[x-.5,y(z+1.1),z+1.1]],'#cbbfa6');}}
     const k=g.sub(W,0,-17.8,Math.PI);k.L=W;for(let i=0;i<9;i++){const x=4+i*(W-8)/8;i%3===1?k.open(x,.05,2.6,2.7,'round',{s:L2,sw:.28,g:'#4b3a30',sill:0,bars:[1,0],f:'#33261f'}):k.open(x,1.5,1.5,1.5,'seg',{s:L2,sw:.2,bars:[2,2],f:WH});}g.cyl(W*.55,h+1.5,-5,.55,1,'#b56a50',.55,10).cyl(W*.55+2.6,h+1.5,-5,.55,1,'#b56a50',.55,10);}}

  /* ================= the sheds of the works yard, south of the parade ground ================= */
  {const s=(P,h,o)=>{const Q=P.map(p=>J(...p)),X=Q.map(q=>q[0]),Z=Q.map(q=>q[1]);return block(Math.min(...X)+.2,Math.max(...X)-.2,Math.min(...Z)+.2,Math.max(...Z)-.2,h,o);};
   const f=s([[344.8,1412],[341,1420],[329,1408],[335,1403]],3.4,{ax:'c',rise:1.5,r:'#d9cfcb',w:'#8c3a30',m:'brick',base:0});for(let i=0;i<3;i++)win(f('w'),2.5+i*4.4,1.1,1.6,1.3,{s:WH});
   s([[342.5,1428.5],[338.5,1431.5],[322,1416],[327,1411.4]],3.8,{ax:'c',rise:1,r:'#eceeee',w:'#d9dcda',m:'corr',base:0});s([[353,1432.5],[349,1445],[340,1447],[348,1431.5]],3.8,{ax:'a',rise:1.4,r:'#a89a82',w:'#8f8676',m:'corr',base:0});}

  /* ================= the gatehouse, 1855: two towers with canted fronts, and the clock over the arch ================= */
  // g: x across the front (left to right as seen from The Terrace), z out towards the street; the arch wall is z = 0. The old drive runs through the arch in the map data, but it is closed: paved for people, with no traffic
  {const g=b.sub(340.9,0,1281.5,-Math.atan2(S,-S)),H=9.9,TW=5.7,oct=[[-3,1.1],[-1.45,2.6],[1.45,2.6],[3,1.1]];
   for(const s of[-1,1]){const t=g.sub(s*TW,0,0),P=[[-3,-9.2],...oct,[3,-9.2]];t.prism(P,0,H,L,'lime').prism(P,0,.45,LD,'plain',.1).prism(P,5.5,5.68,L2,'plain',.07).prism(P,H,H+.22,L2,'plain',.26).prism(P,H+.22,H+1.05,L,'lime').prism(P,H+1.05,H+1.2,L2,'plain',.08);
     t.sub(0,0,-3.6,Math.PI/2).hip(-4,5.4,-2.5,2.5,H+1.1,1.1,IR,{ov:0,fascia:IR});for(const[x,z]of[[-2.4,-5],[2.4,-7.8]]){t.bx(x-.35,x+.35,H+.6,H+2.1,z-.8,z+.8,L2);for(const e of[-.5,0,.5])t.cyl(x,H+2.1,z+e,.14,.45,'#8b5b48',.11,7);}
     // tall slits, two floors of them, on the canted sides and the front
     const slit=(f,x,y,h)=>{f.bx(x-.17,x+.17,y,y+h,0,.03,'#2a2c2e').bx(x-.3,x-.17,y-.02,y+h+.1,0,.06,L2).bx(x+.17,x+.3,y-.02,y+h+.1,0,.06,L2).bx(x-.42,x+.42,y-.26,y-.02,0,.16,L2);};
     for(let i=0;i<3;i++){const p=oct[i],q=oct[i+1],f=t.wall(p,q),n=i===1?[f.L/2-.72,f.L/2+.72]:[f.L/2];for(const x of n){slit(f,x,1.5,2.1);slit(f,x,6.7,2.1);}}
     for(const e of[-1,1]){const w=e>0?t.sub(3,0,1.1,Math.PI/2):t.sub(-3,0,-9.2,-Math.PI/2);w.L=10.3;for(const x of e*s>0?[2.4,5.4,8.2]:[4,7.4])win(w,x,6.6,.95,1.6);}const k=t.sub(3,0,-9.2,Math.PI);win(k,3,6.4);win(k,3,1.2);
     light(t,s*-2.2,.4,3.1,5,'warm',.8);}
   // the arch wall and its curved gable
   const w=2.72,A=new THREE.Shape();A.moveTo(-w,0);A.lineTo(-1.55,0);A.lineTo(-1.55,3.2);A.absarc(0,3.2,1.55,Math.PI,0,true);A.lineTo(1.55,0);A.lineTo(w,0);A.lineTo(w,8.75);A.lineTo(-w,8.75);A.lineTo(-w,0);g.ext(A,-.9,.9,L,'lime');
   for(let i=0;i<=(small?8:14);i++){const a=Math.PI*i/(small?8:14),c=Math.cos(a),s=Math.sin(a);g.beam([c*1.57,3.2+s*1.57,.02],[c*2.02,3.2+s*2.02,.02],small?.62:.37,i%2?L2:'#d9cda9',.08);}g.bx(-w,w,8.6,8.85,-.95,.16,L2);
   const G=new THREE.Shape();G.moveTo(-w,8.85);G.lineTo(w,8.85);G.lineTo(w,9.75);G.quadraticCurveTo(1.55,9.95,1.35,11.2);G.absarc(0,11.25,1.35,0,Math.PI,false);G.quadraticCurveTo(-1.55,9.95,-w,9.75);G.lineTo(-w,8.85);g.ext(G,-.75,.75,L,'lime');
   const rim=[[-w,9.75],[-2.1,9.95],[-1.6,10.45],[-1.35,11.25]];for(let i=1;i<=8;i++){const a=Math.PI-Math.PI*i/8;rim.push([Math.cos(a)*1.35,11.25+Math.sin(a)*1.35]);}rim.push([1.6,10.45],[2.1,9.95],[w,9.75]);for(let i=0;i<rim.length-1;i++)g.beam([...rim[i],-.38],[...rim[i+1],-.38],1,L2,.16);
   for(const e of[0,Math.PI]){const q=g.sub(0,0,-.375,e).sub(0,11.15,.375);q.put(new THREE.CylinderGeometry(.68,.68,.08,28).rotateX(Math.PI/2).translate(0,0,.03),'#15181b').put(new THREE.TorusGeometry(.7,.09,6,28).translate(0,0,.05),L2);for(let i=0;i<12;i++){const a=i*Math.PI/6;q.beam([Math.sin(a)*.46,Math.cos(a)*.46,.085],[Math.sin(a)*.61,Math.cos(a)*.61,.085],.05,'#ecebe2',.02);}q.beam([0,0,.1],[.18,.3,.1],.06,'#f4f4ec',.02).beam([0,0,.1],[-.42,.28,.1],.045,'#f4f4ec',.02);}
   light(g,0,11.15,1,4);
   // the passage behind: side walls, open timber gates folded back, and a second arch to the entry court
   g.bx(-w,w,5.3,5.5,-9,-.9,'#6d5a48').bx(-w,w,5.5,7.4,-9,-8.4,L,'lime').face([[-w,7.5,-9.1],[w,7.5,-9.1],[w,8.5,-.9],[-w,8.5,-.9]],'#c9b79c','corr');for(const s of[-1,1])g.bx(s*2.6-.06,s*2.6+.06,.1,4.4,-3.6,-1.2,'#3b2b24').bx(s*2.45-.25,s*2.45+.25,0,5.3,-9,-8.4,L,'lime');
   // low ranges either side with green verandahs
   for(const s of[-1,1]){const n=s<0?11.5:7.6,q=g.sub(s*8.8,0,0),x0=s<0?-n:0,x1=s<0?0:n;q.bx(x0,x1,0,3.3,-8,-1.2,CR).bx(x0,x1,3.3,3.9,-8,-1,L2);q.face([[x0,3.35,-1.15],[x1,3.35,-1.15],[x1,2.65,1.15],[x0,2.65,1.15]],'#5e6f7d','corr').bx(x0,x1,2.5,2.68,1.1,1.2,GN);for(let x=x0+.2;x<=x1;x+=2.4)q.bx(x-.06,x+.06,0,2.6,1.02,1.14,GN);q.L=n;for(let x=x0+1.6;x<x1-1;x+=2.8)win(q.sub(0,0,-1.2),x,1,.95,1.4,{s:CR,sw:.08});q.bx(x0,x1,.02,.1,-1.2,1.2,'#a99b86');
     q.sub((x0+x1)/2,0,-4.6).gable(-n/2+.3,n/2-.3,-3.2,3,3.85,1.4,s<0?'#c3bbaa':IR,{ov:.1,wall:L2});}
   // flagpole on the northern side
   g.cyl(-10.6,0,2.6,.05,8.6,'#e8e8e4',.03,6).face([[-10.55,8.5,2.6],[-9.2,8.3,2.6],[-9.2,7.5,2.6],[-10.55,7.7,2.6]],'#2c3f7a');}

  /* ================= the houses of The Terrace: two storeys, cream stone, green double verandahs, pairs of hipped roofs ================= */
  {const house=(a0,a1,c0,c1,o={})=>{const H=6.6,v=1.9,f=block(a0,a1,c0+v,c1,H,{roof:'flat',w:o.w||'#d9c79c',r:'#a9b9c4',p:o.w||'#d9c79c'}),m=(c0+v+c1)/2;for(const[x,y]of[[c0+v+.5,m-.2],[m+.2,c1-.5]])r.hip(a0+.6,a1-.6,x,y,H+.2,1.8,'#9fb2c0',{ov:0,fascia:IR});for(const[a,c]of[[a0+.6,m],[a1-.6,m],[a0+.6,c1-1.4]])chim(r,a,H,c,2.4,o.w||'#d9c79c');
      const w=f('n'),W=w.L;for(const y of[.9,4.1])for(let i=0;i<4;i++){if(y<1&&i===1){door(w,W*(i+.5)/4,1.1,2.4,'#6a2b22');continue;}win(w,W*(i+.5)/4,y,1,1.75,{s:'#6d3a30'});}for(const s of['e','w'])for(const y of[1.1,4.2])for(const x of[.3,.72])win(f(s),f(s).L*x,y,.95,1.6,{s:'#6d3a30'});
      for(const y of[3.15,6.15])w.bx(-.1,W+.1,y,y+.16,0,v,GN);w.face([[-.2,6.95,0],[W+.2,6.95,0],[W+.2,6.25,v+.15],[-.2,6.25,v+.15]],'#8fa3b1','corr').bx(-.1,W+.1,0,.14,0,v,'#a2937c');for(let i=0;i<=5;i++){const x=.1+(W-.2)*i/5;w.bx(x-.06,x+.06,.1,6.2,v-.14,v,GN);}w.bx(0,W,4.15,4.23,v-.1,v-.04,GN);for(let x=.3;x<W;x+=small?.7:.3)w.bx(x-.02,x+.02,3.3,4.15,v-.09,v-.05,GN);light(w,W/2,2.7,1,5);light(w,W/2,5.7,1,4);return f;};
   {const[a,c]=J(364.6,1264.4);house(a-6,a+6,c-7,c+5.6);}
   {const[a,c]=J(325.8,1307.6);house(a-6,a+5.2,c-6,c+7);}
   {const[a,c]=J(296.2,1331.8);house(a-6.6,a+6.6,c-6.6,c+5.4,{w:'#d3bf95'});block(a-15,a-6.8,c-3.6,c+4,5.4,{roof:'hip',rise:1.8,r:'#a4b5c1',w:'#d3bf95'});}
   // the entry court: the hall with the tall hipped roof, the lean-to, and three small gabled offices in front of the parade ground wall
   {const[a,c]=J(338,1322);const f=block(a-6.2,a+6,c-5.8,c+7,3.7,{roof:'hip',rise:3.7,r:'#c4bba8',e:{k:.98}});for(const s of['e','s'])win(f(s),3,1.2),win(f(s),9,1.2);block(a-6.2,a+6,c-9.2,c-6,3.5,{roof:'mono',rise:.6,r:'#b69a80',w:CR,m:'plain'});}
   for(const[x,z]of[[351.6,1315.2],[356.6,1310.2]]){const[a,c]=J(x,z);const f=block(a-2.8,a+2.8,c-3.4,c+3.2,3,{ax:'c',rise:2.1,r:'#b2c0c8',w:'#c9b591'}),w=f('n');door(w,1.6,.95,2.1,'#6b3a28');win(w,4,1.1,.9,1.3);}
   {const[a,c]=J(365.3,1282.3);const f=block(a-6.6,a+6.4,c-4,c+4,3.8,{roof:'flat',r:'#a9b9c4',w:BR,m:'brick',p:'#cfc7b4'});for(let i=0;i<3;i++)win(f('n'),2.4+i*4,1.1,1.1,1.5,{s:WH});r.bx(a-3,a+1,4.1,5,c-1,c+1,'#c9d0d3');}
   {const[a,c]=J(359.2,1290);block(a-2.6,a+2.6,c-2.2,c+2.2,3,{rise:1.2,r:'#b8c4ca'});}
   // garden wall with stone piers and iron railings along The Terrace, open at the gatehouse
   for(const[p,q]of[[[331.5,1277.2],[318.6,1290.2]],[[318.6,1290.2],[291.5,1317.6]],[[346,1262.6],[358.6,1249.4]]]){const w=b.wall(p,q),n=Math.max(1,Math.round(w.L/4));let ok=1;for(let i=0;i<=n*2;i++){const x=w.L*i/n/2,t=w.m.elements;if(nearRoad(t[0]*x+t[12],t[2]*x+t[14],.6))ok=0;}if(!ok)continue;w.bx(0,w.L,0,.75,-.22,.22,L,'lime').bx(0,w.L,.75,.85,-.27,.27,L2);for(let i=0;i<=n;i++){const x=w.L*i/n;w.bx(x-.32,x+.32,0,1.6,-.32,.32,L,'lime').pyr(x,1.6,0,.8,.3,L2,'plain');}if(!small)for(let x=.6;x<w.L-.4;x+=.28)w.bx(x-.015,x+.015,.85,1.45,-.015,.015,DK);w.bx(0,w.L,1.42,1.47,-.02,.02,DK);}}

  /* ================= walls: the perimeter with its buttresses and watch towers, and the lower walls inside. Surveyed lines, broken where a lane or a building already stands ================= */
  {const run=(pts,h,t,o={})=>{const Z=[];for(let i=0;i<pts.length-1;i++){const[a,z]=[pts[i],pts[i+1]],l=Math.hypot(z[0]-a[0],z[1]-a[1]),n=Math.max(1,Math.round(l/1.5));let s=null;const ok=q=>!nearRoad(q[0],q[1],t/2+(o.but?.95:.45))&&!onWater(q[0],q[1]);for(let k=0;k<=n;k++){const p=[a[0]+(z[0]-a[0])*k/n,a[1]+(z[1]-a[1])*k/n],g=ok(p);if(g&&!s)s=p;if(s&&(!g||k===n)){const e=g?p:[a[0]+(z[0]-a[0])*(k-1)/n,a[1]+(z[1]-a[1])*(k-1)/n];if(Math.hypot(e[0]-s[0],e[1]-s[1])>1)Z.push([s,e]);s=null;}}}
     for(const[p,q]of Z){const w=b.wall(p,q),c=o.c||L;w.bx(-t/2,w.L+t/2,-.6,h,-t/2,t/2,c,'lime').bx(-t/2-.08,w.L+t/2+.08,h,h+.2,-t/2-.1,t/2+.1,LD);if(o.but)for(let x=4;x<w.L-2;x+=8.6)w.bx(x-.45,x+.45,0,h-1.1,o.but*t/2-.05,o.but*(t/2+.5),c,'lime').face([[x-.45,h-1.1,o.but*(t/2+.5)],[x+.45,h-1.1,o.but*(t/2+.5)],[x+.45,h-.5,o.but*t/2],[x-.45,h-.5,o.but*t/2]],L2);}};
   run([[321,1319],[253.1,1384.1],[252.3,1384.6],[264.4,1396.5],[282,1414.6],[299.2,1432],[338.9,1474.6],[343.9,1479.6],[368.8,1503.9]],5.2,.9,{but:1,c:'#cfc09b'});run([[368.8,1503.9],[561.8,1313]],5.2,.9,{but:1,c:'#cdbd98'});run([[561.8,1313],[493,1243.9],[443.2,1193.9]],5.2,.9,{but:1,c:'#cfc09b'});run([[443.2,1193.9],[427.8,1209.4],[414.8,1222.4],[407.2,1230.1],[382.5,1254.9]],4.8,.9);
   for(const p of[[[487.7,1320.1],[494,1328.2],[485.3,1336.5],[454.2,1366.5],[426.8,1392.8],[395.8,1422.1]],[[426.8,1392.8],[398.1,1363]],[[404.9,1413.8],[376,1384.6]],[[411.5,1407.4],[382.7,1378]],[[491.3,1242.2],[455.5,1278.3],[424,1246.8]],[[424.8,1336.8],[454.2,1366.5]],[[443.5,1318.5],[472.9,1348.4]],[[414.8,1222.4],[407.9,1215.6],[398.3,1225.8]],[[372.6,1300.4],[344.8,1327.6]]])run(p,4.2,.6);
   // watch towers: a stone or steel stem and a glazed box, and the two small guard boxes on the slope behind the yards
   for(const[x,z,h]of[[560.6,1312.8,7],[368.8,1502.3,7],[425.4,1446.6,7.2],[443.4,1195.6,6.6]])if(!nearRoad(x,z,2.6)){const t=b.sub(x,0,z,Math.PI/4);t.bx(-1.2,1.2,0,h,-1.2,1.2,L,'lime').bx(-1.6,1.6,h,h+.2,-1.6,1.6,L2).bx(-1.4,1.4,h+.2,h+1.1,-1.4,1.4,WH).bx(-1.36,1.36,h+1.1,h+2.1,-1.36,1.36,GL,'glass').bx(-1.75,1.75,h+2.1,h+2.28,-1.75,1.75,'#c6ccce');for(const u of[-1,1])for(const v of[-1,1])t.bx(u*1.36-.06,u*1.36+.06,h+1.1,h+2.1,v*1.36-.06,v*1.36+.06,WH);light(t,0,h+2.6,0,8,'white',.7);}
   for(const[x,z]of[[441.2,1392.4],[425,1405.6]])if(!nearRoad(x,z,1.8)){const t=b.sub(x,0,z,Math.PI/4);t.bx(-.9,.9,0,1.1,-.9,.9,WH).bx(-.86,.86,1.1,2.1,-.86,.86,GL,'glass').pyr(0,2.1,0,2.4,.7,'#b9c4ca','corr');}
   // the roofed tanks of the reservoir, low on the slope behind the yards
   for(const[x,z,u,v]of[[490.6,1362.4,6.2,6.6],[504,1348.4,5.6,6.6]]){const[a,c]=J(x,z);if([[-u,-v],[u,-v],[u,v],[-u,v],[0,v],[0,-v]].some(([p,q])=>nearRoad(x+(p+q)*S,z+(q-p)*S,.6)))continue;r.bx(a-u,a+u,0,1.1,c-v,c+v,'#a3947b','lime').sub(a,0,c,Math.PI/2).gable(-v,v,-u,u,1.1,.35,'#94866f',{ov:.15,wall:'#94866f'});}}
  put(b,'Fremantle Prison');
}
