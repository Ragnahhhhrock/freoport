/* Freo.Social (the 1895 Artillery Drill Hall, Parry Street) and the Old Courthouse (1899, Henderson Street).
   Plans are fitted inside the surveyed OSM footprints, lined up over satellite pictures. Fronts are modelled by eye from Street View (Freo.Social June and November 2024, the Old Courthouse May 2026).
   Published figures: the hall is about 18.3 m across with walls 3.5 m high under a curved roof (inHerit place 3486). Other heights are estimates. Names are plain lettering, not logos, and the mural is our own pattern.
   Freo.Social is set out in its own frame: u runs along the hall towards Richard Lane, v from the office on Richard Lane towards Parry Street. The model's Parry Street is wider than the real one, so the beer garden
   is shallower than life. After any change run node tools/audit/freovenues.js; "bad" must be empty. */
export const VENUES_REPLACED=[[275,1130],[195,1062]];
export function makeFreoVenues({small,THREE,K,root,put,at,light,text}){
  const GL='#34434d',WH='#f4f3ee',DK='#24282b',BR='#8a4636';
  let seed=1896;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
  const pane=(f,x,y,w,h,o={})=>f.open(x,y,w,h,'rect',{sw:.09,sd:.09,s:WH,f:WH,bars:[1,1],...o});

  /* ================= Freo.Social ================= */
  {const b=root(0,0),O=[260.3,1116.2],P=(u,v)=>[O[0]+u*.9891+v*.1466,O[1]-u*.1466+v*.9891],F=(u0,v0,u1,v1,y=0)=>b.wall(P(u0,v0),P(u1,v1),y); // left end first, as seen from outside
   const Q=(u0,u1,v0,v1)=>[P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1)],q=b.sub(O[0],0,O[1],Math.atan2(.1466,.9891)); // q: x is u, z is v
   const CG='#b9bfbb',GN='#6d8166',RF='#dfe2e1',RED='#ec3a2b',TB='#9a5f3a',H=3.5,V0=6.3,V1=25,VF=28.2,U1=24.5,U2=27.1,TOP=9;
   // the hall: a barrel roof on 3.5 m walls, with curved iron ends and two long ridge vents
   const R=((V1-V0)**2/4+(TOP-H)**2)/(2*(TOP-H)),vm=(V0+V1)/2,a1=Math.asin((V1-V0)/2/R),n=small?10:20,arc=(r=R)=>Array.from({length:n+1},(_,i)=>{const a=-a1+2*a1*i/n;return[vm+r*Math.sin(a),TOP-R+r*Math.cos(a)];});
   q.bx(0,U1,0,H,V0,V1,CG,'corr');{const A=arc(R+.08);for(let i=0;i<n;i++){const[p,s]=[A[i],A[i+1]];q.face([[-.35,p[1],p[0]],[U1+.35,p[1],p[0]],[U1+.35,s[1],s[0]],[-.35,s[1],s[0]]],RF,'corr');for(const x of[-.35,U1+.35])q.face([[x,p[1]-.28,p[0]],[x,p[1]+.02,p[0]],[x,s[1]+.02,s[0]],[x,s[1]-.28,s[0]]],WH);}
    for(const x of[0,U1])q.face(arc().map(([v,y])=>[x,y,v]),CG,'corr');}
   for(const f of[F(0,V0,0,V1),F(U1,V1,U1,V0)]){const m=(V1-V0)/2;for(let i=-3;i<4;i++){f.bx(m+i*1.7-.75,m+i*1.7+.75,4.3,5.9,0,.05,'#8f9794');if(!small)for(let y=4.4;y<5.85;y+=.2)f.bx(m+i*1.7-.72,m+i*1.7+.72,y,y+.07,.05,.12,WH);}f.bx(m-6.2,m+6.2,5.95,6.05,0,.1,WH);}
   for(const[a,e]of[[1.4,11],[13,22.8]])q.bx(a,e,TOP-.1,TOP+.55,vm-.75,vm+.75,'#aebcc4').bx(a-.15,e+.15,TOP+.55,TOP+.65,vm-1.05,vm+1.05,RF,'corr');
   // the row of front rooms under a lean-to roof, on the garden side
   q.bx(0,U2,0,2.95,V1,VF,CG,'corr').face([[-.3,3.95,V1-.05],[U1,3.95,V1-.05],[U2+.3,2.95,VF+.4],[-.3,2.95,VF+.4]],RF,'corr').face([[-.3,2.8,VF+.4],[U2+.3,2.8,VF+.4],[U2+.3,2.97,VF+.4],[-.3,2.97,VF+.4]],WH);
   {const f=F(0,VF,U2,VF);f.bx(.02,U2,0,.95,0,.07,BR,'brick');
    f.bx(1.6,4.9,.0,2.75,0,.12,RED).bx(1.9,4.6,1.05,2.2,.12,.16,'#22282b').bx(1.7,4.8,.95,1.05,.05,.5,TB,'board').bx(1.5,5,2.35,2.42,0,.8,RED);text(f,'BURGERS',3.25,.55,.14,2.2,.42,WH);
    for(const x of[6.3,8.2,14.6,16,17.4])pane(f,x,1.1,.95,1.25,{sill:0});f.bx(10.2,12.6,0,2.35,0,.09,GN).bx(10.35,12.45,.05,2.25,.09,.13,GL,'glass').bx(11.36,11.44,0,2.3,.1,.17,WH);
    // raised louvre box on the lean-to
    q.bx(8.5,16.5,H-.3,H+1.05,V1-.3,V1+.9,CG,'corr').bx(8.3,16.7,H+1.05,H+1.15,V1-.5,V1+.95,RF);}
   // rooms along Richard Lane, with tilted white shutters over the windows
   q.bx(U1,U2,0,2.95,V0,V1,CG,'corr').face([[U1,3.95,V0],[U2+.3,2.95,V0-.05],[U2+.3,2.95,VF+.4],[U1,3.95,V1-.05]],RF,'corr').face([[U2+.3,2.8,V0-.05],[U2+.3,2.8,VF+.4],[U2+.3,2.97,VF+.4],[U2+.3,2.97,V0-.05]],WH);
   {const f=F(U2,VF,U2,V0),L=f.L;for(let i=0;i<7;i++){const x=1.6+i*3.1;if(x>L-1)break;f.bx(x-.5,x+.5,.95,2.3,.01,.06,GL,'glass').face([[x-.6,2.45,.06],[x+.6,2.45,.06],[x+.6,1.75,.75],[x-.6,1.75,.75]],WH,'board');for(const s of[-.6,.6])f.beam([x+s,1.5,.05],[x+s,1.78,.72],.04,WH);}for(let x=0;x<=L;x+=3.1)f.bx(Math.max(0,x-.05),Math.min(L,x+.05),0,2.95,0,.06,WH);}
   // the 1940 office on Richard Lane: two storeys of brown brick, sash windows, a cream concrete porch and a tiled roof
   {const E=6.1,f=F(U2,0,0,0),L=f.L,m=L/2;q.bx(0,U2,0,E,0,V0,BR,'brick').hip(0,U2,0,V0,E,2.1,'#c25a3f',{ov:.55,mat:'tile',fascia:'#e9ddbb',rc:'#a94a34'}).bx(5.4,6.3,E+.6,E+2.3,3.6,4.4,BR,'brick');
    const w=(g,x,y,h)=>pane(g,x,y,1,h,{s:'#e9ddbb',f:WH,sw:.06,bars:[0,3],bw:.045,sc:'#7a3c2f'});for(let i=-3;i<4;i++){const x=m+i*(i?3.55:1);w(f,x,3.85,1.45);if(i)w(f,x,.9,1.5);}
    for(const x of[m-1.75,m+1.75])f.bx(x-.12,x+.12,0,E,0,.12,'#7c3d2f','brick');f.bx(0,L,3.3,3.42,0,.04,'#7a3c2f').bx(0,L,0,.4,0,.05,'#6d362b','brick');
    f.bx(m-1.25,m-.85,0,2.6,0,.75,'#e6d7ae').bx(m+.85,m+1.25,0,2.6,0,.75,'#e6d7ae').bx(m-1.3,m+1.3,2.6,2.95,0,.85,'#e6d7ae').bx(m-.85,m+.85,0,2.6,.01,.06,'#1f2a28').bx(m-.45,m+.45,0,2.15,.06,.12,'#2c4038');text(f,'FREO.SOCIAL',m,3.13,.8,2.5,.34,'#20272a');light(f,m,2.4,1.1,6);
    for(const g of[F(U2,V0,U2,0),F(0,0,0,V0)])for(const y of[.9,3.85])w(g,g.L/2,y,1.45);for(const x of[1.2,L-1.2])f.bx(x-.06,x+.06,0,E,0,.12,'#7c3d2f');}
   // the green entrance wing: gable end with a mural to the south, windows, and the brick and iron porch
   {const u0=-13,u1=-.05,v0=15.9,v1=26.2,E=2.95,G=2.4;q.bx(u0,u1,0,E,v0,v1,GN).gable(u0,u1,v0,v1,E,G,RF,{ov:.45,end:.25,wall:GN,fascia:WH});q.bx(u0,u1,1.45,1.5,v1,v1+.03,'#5f7259');
    const f=F(u0,v1,u1,v1);for(const x of[2.3,5.6]){pane(f,x,1,1.85,1.45,{sw:.13,sd:.12,bars:[1,2],bw:.1});}for(let x=.1;x<8;x+=2.2)f.bx(x-.02,x+.02,0,E,0,.03,'#617559');
    // porch
    const x0=8.3,x1=f.L-.1,d=1.9;for(const x of[x0,x1-.75])f.bx(x,x+.75,0,2.4,d-.65,d,'#5a3b33','brick').bx(x,x+.3,0,2.4,0,d-.65,GN);f.bx(x0-.05,x1+.05,2.35,3.4,d-.12,d+.06,'#969a92','corr').bx(x0,x1,2.35,2.45,0,d,'#c7cac5').face([[x0-.05,3.4,d],[x1+.05,3.4,d],[x1+.05,3.75,-.6],[x0-.05,3.75,-.6]],RF,'corr').bx(x0,x1,0,.14,0,d,'#9b4f3b','brick');
    f.bx(x0+.9,x1-.9,.14,2.35,.01,.07,DK).bx(x0+1,x0+2.1,.14,2.25,.07,.13,'#b9bcb6','board').bx(x0+2.2,x1-1,.2,2.25,.07,.11,GL,'glass');for(const[z,c]of[[.08,'#7d211b'],[.13,RED]])text(f,'FREO.SOCIAL',(x0+x1)/2+(.13-z)*.6,2.93-(.13-z)*.5,d+z,3.5,.72,c,{lit:1});f.bx((x0+x1)/2-1.55,(x0+x1)/2+1.55,2.56,2.61,d+.06,d+.1,RED);light(f,(x0+x1)/2,2.2,d-.6,6,'red',.6);
    for(let i=0;i<3;i++)f.put(new THREE.IcosahedronGeometry(.34,1).translate(7.2+i*.4,.3,.45),'#5f8549');
    // mural on the gable end, and the red letters climbing down the roof edge above it
    const g=F(u0,v0,u0,v1),L=g.L,C=['#2f6f86','#e0a33a','#c94f3c','#25405a','#7fae9b','#e9dcc0','#8c5a86'];const topAt=x=>E+G*(1-Math.abs(x-L/2)/(L/2))-.15,N=small?9:15;for(let i=0;i<N;i++)for(let j=0;j<5;j++){const x=(i+.5)*L/N,w=L/N*.46,y=.1+j*1.05,h=Math.min(1.05,topAt(x+(x>L/2?w:-w))-y);if(h<.2)continue;const c=C[Math.floor(rnd()*7)];if(rnd()<.45)g.face([[x-w,y,.03],[x+w,y,.03],[x+w,y+h,.03]],c).face([[x-w,y,.03],[x+w,y+h,.03],[x-w,y+h,.03]],C[Math.floor(rnd()*7)]);else g.bx(x-w,x+w,y,y+h,0,.03,c);}
    const s=Math.atan2(G,L/2),X=L*.77,Y=E+G*(1-(X-L/2)/(L/2))+.75;for(const[z,c]of[[.24,'#8f2620'],[.3,'#b52e25'],[.36,RED]])text(g,'FREO.SOCIAL',X+(.36-z)*.5,Y-(.36-z)*.3,z,5.2,1.1,c,{rz:-s,lit:1});g.beam([X-2.35,Y+Math.tan(s)*2.35-.52,.26],[X+2.35,Y-Math.tan(s)*2.35-.52,.26],.06,'#8f2620').beam([X-2.35,Y+Math.tan(s)*2.35+.1,.24],[X+2.35,Y-Math.tan(s)*2.35+.1,.24],.05,'#5d6163');light(g,X,4.4,.8,6,'red',.7);}
   /* timber pergola with a clear roof and vines; b0, b1: beams along u */
   const perg=(u0,u1,vb,vf,y0,y1,k)=>{const m=Math.max(1,Math.round((u1-u0)/4.2));for(let i=0;i<=m;i++){const u=u0+(u1-u0)*i/m,f1=vf(u);for(const[v,y]of[[f1,y1],[vb,y0]])q.bx(u-.09,u+.09,0,y,v-.09,v+.09,TB);q.beam([u,y0,vb],[u,y1,f1],.12,TB,.24);if(i<m){const w=u0+(u1-u0)*(i+1)/m,f2=vf(w);q.beam([u,y1,f1],[w,y1,f2],.12,TB,.26).beam([u,y0,vb],[w,y0,vb],.12,TB,.26).beam([u,(y0+y1)/2,(vb+f1)/2],[w,(y0+y1)/2,(vb+f2)/2],.1,TB,.18);
       q.face([[u,y0+.2,vb],[w,y0+.2,vb],[w,y1+.2,f2+.25],[u,y1+.2,f1+.25]],'#8d999d','corr').beam([u,y1+.16,f1+.27],[w,y1+.16,f2+.27],.07,DK,.16);
       if(k)for(let j=0;j<(small?4:9);j++){const t=(j+rnd())/9*(small?2.25:1),uu=u+(w-u)*t,vv=f1+(f2-f1)*t;q.put(new THREE.IcosahedronGeometry(.16+rnd()*.17,small?0:1).scale(1.25,.8,.8).translate(uu,y1-.1-rnd()*.5,vv+.05),['#5f8549','#76934f','#4d7440'][j%3]);}light(q,(u+w)/2,y0-.4,(vb+f1)/2,6);}}};
   const line=[[.15,31.2],[6,33.9],[17,37.1],[26.4,37.5]],fv=u=>{for(let i=0;i<3;i++)if(u<=line[i+1][0]){const[a,c]=[line[i],line[i+1]];return a[1]+(c[1]-a[1])*Math.max(0,(u-a[0])/(c[0]-a[0]));}return line[3][1];};
   perg(.7,20.6,VF+.9,u=>fv(u)-1.1,3.05,2.95,1);
   b.prism([P(0,VF),P(26.4,VF),...line.slice().reverse().map(p=>P(...p))],.0,.06,'#a5654a','brick');
   // picket fence on a dark sill, then tall boards round the corner into Richard Lane
   const fence=(p,s,h,o={})=>{const f=F(...p,...s),L=f.L;f.bx(0,L,0,.28,-.12,.06,'#5b6164');const w=o.w||.13,g=o.g||.18,m=Math.round(L/(small?g*2:g));for(let i=0;i<m;i++){const x=(i+.5)*L/m;f.bx(x-w/2*(small?1.8:1),x+w/2*(small?1.8:1),.28,h,-.01,.02,WH);}for(const y of[.5,h-.22])f.bx(0,L,y,y+.09,-.06,-.01,'#e4e4df');for(let x=0;x<=L+.01;x+=L/Math.max(1,Math.round(L/2.4)))f.bx(Math.max(0,x-.04),Math.min(L,x+.04),0,h+.03,-.1,-.02,'#9da3a4');};
   fence([.15,VF+.1],line[0],1.35);fence(line[0],line[1],1.35);fence(line[1],line[2],1.35);fence(line[2],[21.6,fv(21.6)],1.35);fence([21.6,fv(21.6)],line[3],1.95,{w:.17,g:.175});fence(line[3],[26.4,33.4],1.95,{w:.17,g:.175});
   // brick wash house under white hipped roofs, at the lane end of the garden
   q.bx(21.4,26.2,0,2.6,VF,33.2,'#9a4b38','brick').hip(21.4,26.2,VF+.2,33.2,2.6,1.5,RF,{ov:.35});q.bx(18.3,21.4,0,2.4,VF,30.8,'#9a4b38','brick').hip(18.3,21.6,VF+.2,30.8,2.4,1,RF,{ov:.3});{const f=F(21.4,33.2,26.2,33.2);for(const x of[1.2,3.6])f.bx(x-.6,x+.6,1.5,2.1,.01,.05,'#4d2a22');}
   // long tables and benches in the garden
   for(const[u,v]of[[3.4,31],[7.6,31.4],[11.8,31.6],[16,33],[11.8,34],[7.6,33],[19.6,34.3],[23.8,35.3]]){q.bx(u-.95,u+.95,.7,.76,v-.36,v+.36,'#b98249','board');for(const s of[-.62,.62])q.bx(u-.95,u+.95,.42,.47,v+s-.13,v+s+.13,'#b98249','board');for(const s of[-.7,.7])q.bx(u+s-.04,u+s+.04,0,.7,v-.6,v+.6,'#6d4c30');}
   // smaller garden on the far side of the wing
   perg(-19.6,-13.8,17.2,()=>21.4,3,2.7,0);b.prism([P(-20,16.6),P(-13.1,16.6),P(-13.1,25.2),P(-20,22.4)],0,.06,'#a5654a','brick');fence([-20,22.4],[-13.1,25.2],1.75,{w:.17,g:.21});fence([-20,16.6],[-20,22.4],1.75,{w:.17,g:.21});
   for(const[u,v]of[[-18,19],[-15.4,19]]){q.bx(u-.9,u+.9,.7,.76,v-.36,v+.36,'#b98249','board');for(const s of[-.62,.62])q.bx(u-.9,u+.9,.42,.47,v+s-.13,v+s+.13,'#b98249','board');for(const s of[-.65,.65])q.bx(u+s-.04,u+s+.04,0,.7,v-.6,v+.6,'#6d4c30');}
   // black poster tower on the corner
   {const t=q.sub(27.6,0,36.7,.12);t.bx(-.55,.55,0,2.9,-.55,.55,'#1d2022').bx(-.6,.6,2.9,3.25,-.6,.6,'#26292b');for(let i=0;i<4;i++){const f=t.sub(0,0,0,i*Math.PI/2);f.bx(-.42,.42,.35,1.45,.55,.58,['#b9c4bd','#c9803a','#3f6f8e','#d6cdb6'][i]).bx(-.42,.42,1.6,2.75,.55,.58,['#a63a33','#d9c38a','#c2544a','#557a68'][i]);text(f,'FREO.SOCIAL',0,3.08,.62,1.05,.2,'#d9dcda');}}
   put(b,'Freo.Social');
   // the row of pines on the Parry Street footpath, in place of the garden trees the canopy map suggests inside the fence
   (K.replant=K.replant||[]).push((k,x,z)=>{const u=(x-O[0])*.9891-(z-O[1])*.1466,v=(x-O[0])*.1466+(z-O[1])*.9891;return u>-21&&u<41&&v>-.5&&v<42&&!(u>29&&v<30)?null:k;});
   for(const[u,v,h,r]of PINES)K.plant('norfolk',...P(u,v),r,h);}

  /* ================= the Old Courthouse, 45 Henderson Street ================= */
  {const b=root(0,0),f=b.wall([212.9,1050.2],[172.3,1057.45]),L=f.L,ST='#dcc298',LM='#e3d9bf',TR='#f6f4ee',RF='#dde3e5',S4=(x0,x1,y0,y1,z0,z1)=>f.bx(x0,x1,y0,y1,z0,z1,ST,'lime');
   // white frieze, cornice and blocking course over a length of wall
   const top=(x0,x1,z,o={})=>{const y=o.y||4.2;f.bx(x0,x1,y,y+.16,z-.3,z+.1,TR).bx(x0,x1,y+.16,y+.8,z-.3,z+.03,TR).bx(x0-.1,x1+.1,y+.8,y+.94,z-.4,z+.24,TR).bx(x0-.18,x1+.18,y+.94,y+1.08,z-.4,z+.36,TR);};
   const chim=(x,z,y0,y1,w=.75)=>{f.bx(x-w,x+w,y0,y1,z-.35,z+.35,TR).bx(x-w-.1,x+w+.1,y1,y1+.16,z-.45,z+.45,TR);for(let i=-1;i<2;i++)f.cyl(x+i*w*.6,y1+.16,z,.14,.35,'#d8d4c8',.12,8);};
   /* a pavilion: rock-faced base, white sill band, openings between stone piers [x, width] and a low hipped roof */
   const pav=(x0,x1,z,zb,ops,hip)=>{S4(x0,x1,0,1.55,zb,z+.07);f.bx(x0-.02,x1+.02,1.55,1.8,z-.4,z+.13,TR);let a=x0;for(const[x,w]of[...ops,[x1,0]]){const e=w?x-w/2:x1;if(e>a)S4(a,e,1.8,4.2,z-.55,z);a=x+w/2;}S4(x0,x1,1.8,4.2,zb,z-.55);
     for(const[x,w]of ops){f.bx(x-w/2,x+w/2,1.8,4.2,z-.5,z-.38,GL,'glass').bx(x-w/2,x+w/2,3.25,3.37,z-.4,z-.3,TR).bx(x-w/2,x+w/2,1.8,1.92,z-.4,z-.28,TR).bx(x-w/2,x+w/2,4.08,4.2,z-.4,z-.3,TR);for(const s of[-1,1])f.bx(x+s*w/2-.05,x+s*w/2+.05,1.8,4.2,z-.42,z-.28,TR);if(w>1)f.bx(x-.05,x+.05,1.8,3.3,z-.4,z-.3,TR);}
     top(x0,x1,z);if(hip){f.hip(x0,x1,zb,z,5.3,1.35,RF,{ov:.4,fascia:TR,rc:'#c5ccce'});}else f.bx(x0,x1,5.28,5.75,z-.35,z+.03,TR).bx(x0,x1,5.75,5.87,z-.4,z+.1,TR).bx(x0,x1,5.2,5.3,zb,z-.3,RF);};
   pav(12.3,14.9,-.3,-7.2,[[13.6,1.25]],0);pav(14.9,21.2,0,-7.2,[[16.55,.62],[18.1,1.25],[19.65,.62]],1);pav(30.7,37.1,0,-7.2,[[32.3,.62],[33.9,1.25],[35.5,.62]],1);pav(37.1,L-.05,-.3,-7.2,[[39,1.15]],0);
   for(const s of[13.6,39])f.bx(s-.7,s+.7,4.2,4.28,-.4,-.1,TR);
   // the colonnade between them: stone back wall, paired columns, banded piers on grey plinths, and an entablature that steps forward in the middle
   {const x0=21.2,x1=30.7,W=x1-x0,zb=-2.9,X=t=>x0+W*t;S4(x0,x1,0,4.4,-7.2,zb);f.bx(x0,x1,0,.32,zb,-.1,'#9a9b98').bx(x0,x1,4.2,4.3,zb,0,TR);
    pane(f.sub(0,0,zb),X(.17),1.35,.95,1.95,{sw:.12,bars:[0,1],sc:TR});pane(f.sub(0,0,zb),X(.83),1.35,.95,1.95,{sw:.12,bars:[0,1],sc:TR});f.bx(X(.5)-.85,X(.5)+.85,.32,3.6,zb,zb+.12,TR).bx(X(.5)-.65,X(.5)+.65,.32,2.6,zb+.12,zb+.18,'#33485e').bx(X(.5)-.65,X(.5)+.65,2.72,3.45,zb+.12,zb+.16,GL,'glass').bx(X(.5)-.02,X(.5)+.02,.32,2.6,zb+.18,zb+.21,'#1f2f40');
    for(const[a,e]of[[.0,.105],[.25,.435],[.565,.75],[.895,1]])f.bx(X(a),X(e),0,.78,-.85,0,'#a9aaa6').bx(X(a)-.0,X(e)+.0,.78,.86,-.87,.02,'#b9bab5');
    const col=t=>{const x=X(t);f.bx(x-.23,x+.23,.86,.96,-.66,-.2,TR).cyl(x,.96,-.43,.215,.1,TR,.2,14).cyl(x,1.06,-.43,.19,2.78,TR,.155,small?9:14).cyl(x,3.84,-.43,.16,.14,TR,.225,14).bx(x-.23,x+.23,3.98,4.08,-.66,-.2,TR);};
    for(const t of[.024,.08,.276,.409,.591,.724,.92,.976])col(t);for(const t of[.3425,.6575]){const x=X(t);f.bx(x-.36,x+.36,.86,4.08,-.75,-.1,TR);for(let y=1.2;y<4;y+=.36)f.bx(x-.365,x+.365,y,y+.035,-.76,-.095,'#cfccc2');}
    f.bx(x0,x1,4.08,4.62,-.75,-.12,TR).bx(x0,x1,4.62,4.74,-.8,.06,TR).bx(x0,x1,4.74,5.15,-.75,-.12,TR).bx(X(.25),X(.75),4.08,4.6,-.75,0,TR).bx(X(.25)-.1,X(.75)+.1,4.62,4.78,-.8,.22,TR).bx(X(.25),X(.75),4.78,5.3,-.75,0,TR).bx(X(.25)-.05,X(.75)+.05,5.3,5.4,-.8,.07,TR).bx(x0,x1,5.15,5.24,-.8,-.05,TR);f.face([[x0,5.1,-.75],[x1,5.1,-.75],[x1,5.55,-7.2],[x0,5.55,-7.2]],RF,'corr');
    for(const t of[.17,.83]){f.bx(X(t)-.75,X(t)+.75,.7,.77,zb+.15,zb+.55,'#8c3328','board');for(const s of[-.65,.65])f.bx(X(t)+s-.04,X(t)+s+.04,.32,.7,zb+.18,zb+.5,'#8c3328');f.bx(X(t)-.6,X(t)+.6,.0,.5,-.62,-.12,'#6e777a').bx(X(t)-.52,X(t)+.52,.5,.56,-.55,-.2,'#6b4a35');}
    f.cyl(X(.62),.32,zb+.75,.28,.75,'#e9e7df',.34,12).put(new THREE.IcosahedronGeometry(.42,1).translate(X(.62),1.45,zb+.75),'#5a7f45');for(const t of[.17,.5,.83])light(f,X(t),3.6,-1.5,5);}
   // the courtroom and rooms behind, under two bigger hipped roofs
   S4(8,23,0,6,-16,-7.2);f.hip(8,23,-16,-7.2,6,2.7,RF,{ov:.35,fascia:TR,rc:'#c5ccce'});S4(25,39.8,0,5.7,-17.8,-7.2);f.hip(25,39.8,-17.8,-7.2,5.7,2.7,RF,{ov:.35,fascia:TR,rc:'#c5ccce'});f.bx(23,25,0,5.2,-15.5,-7.2,LM).bx(23,25,5.2,5.3,-15.5,-7.2,RF);
   {const s=b.wall(at2(f,8,-16),at2(f,8,-7.2));for(const x of[2,4.4,6.8])pane(s,x,2.2,1.1,2.4,{s:TR,sw:.14,bars:[1,2],sc:TR});const r=b.wall(at2(f,39.8,-7.2),at2(f,39.8,-17.8));for(const x of[2,5.2,8.4])pane(r,x,1.7,1,2,{s:TR,sw:.14,bars:[0,1],sc:TR});const k=b.wall(at2(f,39.8,-17.8),at2(f,25,-17.8));for(const x of[2.5,5.8,9.1,12.3])pane(k,x,1.7,1,2,{s:TR,sw:.14,bars:[0,1],sc:TR});}
   chim(20.6,-9.2,6.4,8.3,.4);chim(29,-9.5,6,8.6,.5);chim(35.2,-8.4,5.8,8.4,.85);chim(14,-14,7,8.9,.45);
   // the 2021 bar beside it: ribbed grey iron, a deep band with the name, slot windows, and the glazed way in between old and new
   {const Z=-1.7,GR='#8f9698',x1=8.6;f.bx(.15,x1,0,3,-7.6,Z,GR);for(let y=.12;y<3;y+=small?.36:.18)f.bx(.15,x1,y,y+.07,Z,Z+.035,'#a9b0b1');f.bx(.02,x1+.1,3,4.05,-7.7,Z+.35,'#a4abac');for(let y=3.08;y<4;y+=small?.36:.18)f.bx(.02,x1+.1,y,y+.06,Z+.35,Z+.385,'#b9bfbf');f.bx(-.02,x1+.14,4.05,4.13,-7.74,Z+.4,'#c6cbcb');
    f.bx(1.1,4,2.3,2.85,Z+.02,Z+.07,GL,'glass').bx(4.9,7.6,2.3,2.85,Z+.02,Z+.07,GL,'glass');text(f,'OLD COURTHOUSE',4.35,3.53,Z+.45,5.4,.66,'#4c5355');for(const s of[[.45,1.35],[7.35,8.25]])f.bx(s[0],s[1],3.5,3.58,Z+.38,Z+.43,'#4c5355');f.box(3.4,4.13,-5.2,1.5,.8,1,'#c9cecf');
    const c=b.wall(at2(f,.15,-7.6),at2(f,.15,Z));c.bx(1,4.8,1,2.8,0,.05,GL,'glass').bx(2.85,2.95,1,2.8,.05,.1,GR);
    S4(8,x1,0,4.6,-7.6,-7.2);f.bx(x1,12.3,0,.45,-7.2,-2.6,'#c9c6bc');for(let i=0;i<3;i++)f.bx(x1+.15,12.15,0,.45-(i+1)*.15+.0,-2.6+i*.34,-2.26+i*.34,'#d3d0c6');f.bx(x1,12.3,3,3.15,-7.2,-2.4,'#7f898c').bx(x1+.1,12.2,.45,3,-4.3,-4.2,GL,'glass');for(const x of[x1+.12,x1+1.2,10.45,11.3,12.12])f.bx(x-.05,x+.05,.45,3,-4.25,-4.1,TR);for(const x of[x1+1.2,11.3])f.sub(x,0,-4.1,x>10?.9:-.9).bx(-.4,.4,.5,2.6,0,.05,TR).bx(-.3,.3,.8,2.45,.05,.07,GL,'glass');light(f,10.45,2.7,-3,6);light(f,4.3,2.6,-.6,6);
    // low limestone wall and steel railing on the street line
    f.bx(.05,5,0,1.05,-.45,-.05,LM,'lime').bx(.05,5,1.05,1.15,-.5,0,'#d8ccae').bx(5,5.5,0,1.3,-.5,0,'#cbb68b','ash');for(let x=5.6;x<x1+.2;x+=small?.3:.15)f.bx(x,x+.03,.1,1.35,-.25,-.22,'#8b9194');f.bx(5.5,x1+.2,1.3,1.35,-.26,-.21,'#8b9194').bx(5.5,x1+.2,.15,.2,-.26,-.21,'#8b9194');for(let i=0;i<9;i++)f.put(new THREE.IcosahedronGeometry(.3+rnd()*.2,1).translate(.7+i*.95,.35,-1.05+rnd()*.2),['#5f8549','#76934f','#4d7440'][i%3]);
    // hanging sign on the corner of the old building
    {const s=b.wall(at2(f,12.3,-.3),at2(f,12.3,.55)).sub(0,0,0);s.bx(-.02,.85,3.0,4.05,-.06,.06,WH).bx(-.05,.88,2.95,3,-.09,.09,'#2d5fa8').bx(-.05,.88,4.05,4.1,-.09,.09,'#2d5fa8');for(const[t,y]of[['OLD',3.82],['COURT',3.53],['HOUSE',3.24]]){text(s,t,.42,y,.07,.74,.24,'#25405a');text(s,t,.42,y,-.07,.74,.24,'#25405a',{ry:Math.PI});}}}
   (K.replant=K.replant||[]).push((k,x,z)=>Math.hypot(x-214.4,z-1048.8)<1||Math.hypot(x-217.6,z-1054.1)<1?null:k); // two trees that would stand in front of the bar's name
   put(b,'The Old Courthouse');
   function at2(w,x,z){const p=at(w,x,0,z);return[p.x,p.z];}}
}
/* pines on the Parry Street footpath: u, v, height, crown radius (narrow, so no branch hangs in the traffic lane) */
const PINES=[[2.6,33.9,11,1.35],[9.6,36.6,12.5,1.35],[17.4,38.9,10,1.4],[24,39.4,13,1.9],[32,40.4,12,1.9]];
