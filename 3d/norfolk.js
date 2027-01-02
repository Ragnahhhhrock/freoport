/* The Parry Street and Norfolk Street corners of South Terrace: the Old Synagogue (1902) with the shops built in front of it (Beers Buildings, now Mr Chapple), and the Norfolk Hotel (1887, first the Oddfellows)
   with its limestone courtyards. Plots are the surveyed OSM footprints; everything else is by eye from Street View (April and November 2024) and Wikimedia Commons photos (2016 to 2023). Heights are estimates.
   Fronts are drawn as seen from the street: x runs left to right, z comes out towards the viewer. The model's South Terrace is wider than the real one, so the shops stand 1.3 m further back than their plot.
   The mural of Dame Dorothy Tangney on the hotel is a recent artwork and is not copied: only the bare brick and whitewash round it are drawn. After any change run node tools/audit/norfolk.js; bad must be empty. */
export const NORFOLK_REPLACED=[[-30,1186],[18,1193],[9,1186],[4,1201.5],[42,1196]];
export function makeNorfolk({small,THREE,K,root,put,at,light,text}){
  const D90=Math.PI/2,CR='#e9e0c6',CW='#eae3d0',BR='#8c3a30',MR='#6e1f2a',GL='#33424c',DK='#24282b',IR='#b9b6ab',LS='#cdb68c',LT='#ddcba4',TB='#9a6a42',GN='#54763f';
  let b=root(0,0);const F=(p,q)=>b.wall(p,q);
  let seed=1902;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;}; // its own dice, so nothing built later changes
  const shrub=(f,x,y,z,r)=>{const p=at(f,x,y,z);K.plant('shrub',p.x,p.z,r,r*1.6,p.y);};
  const tree=(k,x,z,r,h)=>K.plant(k,x,z,r,h);
  /* a row of clipped bushes */
  const hedge=(f,x0,x1,z,h,d=.9)=>{f.bx(x0,x1,.1,h,z-d/2,z+d/2,GN,'dark');const n=Math.round((x1-x0)/(small?1.4:.7));for(let i=0;i<=n;i++)f.put(new THREE.IcosahedronGeometry(.42,1).scale(1.1,.6,1.05*d).translate(x0+(x1-x0)*i/n,h-.05+rnd()*.1,z),['#5f8143','#4d6e39','#6c8c4a'][i%3]);};
  const pot=(f,x,z,k=1)=>{f.cyl(x,0,z,.24*k,.5*k,DK,.32*k,10);for(let i=0;i<(small?4:8);i++){const a=i*2.4,l=(1+rnd()*.8)*k;f.beam([x,.5*k,z],[x+Math.cos(a)*.35,.5*k+l,z+Math.sin(a)*.35],.05,'#6d8f3f').ball(x+Math.cos(a)*.38,.5*k+l,z+Math.sin(a)*.38,.2*k,'#56803c',1.4,6);}};
  const picnic=(f,x,z,l=1.7,c=TB)=>{f.bx(x-l/2,x+l/2,.7,.76,z-.36,z+.36,c,'board');for(const s of[-.62,.62])f.bx(x-l/2,x+l/2,.42,.47,z+s-.13,z+s+.13,c,'board');for(const s of[-l*.32,l*.32])f.bx(x+s-.04,x+s+.04,0,.7,z-.3,z+.3,DK).bx(x+s-.04,x+s+.04,.34,.42,z-.7,z+.7,DK);};
  const brolly=(f,x,y,z,r,c,h=2.4)=>{f.cyl(x,y,z,.035,h,'#4a4d50',.035,6).pyr(x,y+h-.45,z,r*2,.55,c,'plain').bx(x-r,x+r,y+h-.55,y+h-.43,z-r,z+r,c);};
  const rail=(f,x0,x1,y,h,z,c=DK,s=.16)=>{f.bx(x0,x1,y+h-.05,y+h,z-.03,z+.03,c).bx(x0,x1,y+.1,y+.14,z-.02,z+.02,c);const n=Math.round((x1-x0)/(small?s*2.4:s));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;f.bx(x-.014,x+.014,y,y+h,z-.014,z+.014,c);}};
  const quoin=(f,x,s,y0,y1,c=CW,z=.05,a=.34,e=.56,t=.34)=>{for(let y=y0,i=0;y<y1-.05;y+=t,i++){const w=i%2?a:e;f.bx(Math.min(x,x+s*w),Math.max(x,x+s*w),y,Math.min(y1,y+t),-.02,z,c);}};
  const festoon=(f,p,q)=>{const n=small?5:10;let o=p;for(let i=1;i<=n;i++){const t=i/n,r=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t-Math.sin(Math.PI*t)*.35,p[2]+(q[2]-p[2])*t];f.beam(o,r,.02,DK);if(i<n)f.ball(r[0],r[1]-.08,r[2],.055,'#fff1c9',1,5,'glass');o=r;}};

  /* ================= Old Synagogue, 92 South Terrace: tuck-pointed red brick with cream stucco, a gable between two turrets, and a limestone wall at the back ================= */
  {const E=6.6,R=3.9,D=17.2,f=F([11,1186],[9,1198]),n=F([28,1189],[11,1186]),s=F([9,1198],[26,1201]),r=F([26,1201],[28,1189]),L=f.L,m=L/2;
   b.prism([[11,1186],[28,1189],[26,1201],[9,1198]],0,E,BR,'brick',-.12);
   // front: brick gable with a stepped stucco edge, raking coping and the Star of David at the top
   f.ext([[.1,0],[L-.1,0],[L-.1,E],[m,E+R+.35],[.1,E]],-.45,.4,BR,'brick');
   for(const q of[-1,1]){f.beam([m+q*(m-.9),E+.75,-.2],[m,E+R+.5,-.2],.62,CR,.24);
     for(let i=0;i<7;i++){const t=(i+.5)/7.6,x=m+q*(m-1)*(1-t),y=E+.62+(R-.3)*t,w=(i%2?.42:.72);f.bx(Math.min(x,x-q*w)-.02,Math.max(x,x-q*w)+.02,y-.42,y+.14,-.1,.02,CR);}}
   f.bx(m-.34,m+.34,E+R+.3,E+R+.72,-.5,.12,CR).lathe(m,E+R+.72,-.2,[[.26,0],[.14,.12],[.11,.62],[.17,.7],[0,.74]],CR,8);
   for(const a of[0,Math.PI]){const z=E+R+1.78,k=.4,T=[0,1,2].map(i=>{const g=a+D90+i*2.0944;return[m+Math.cos(g)*k,z+Math.sin(g)*k];});f.ext(T,-.27+(a?.01:0),.14,CR);}
   const hood=(q,x,y,w,h,z=0,o={})=>{q.sub(0,0,z).open(x,y,w,h,'round',{s:CR,sw:.3,sd:.1,f:'#4c3f38',bars:[1,3],bw:.05,sill:o.sill,sc:CR});for(const e of[-1,1])q.bx(x+e*(w/2+.17)-.2,x+e*(w/2+.17)+.2,y+h-.16,y+h+.02,z,z+.17,CR);};
   hood(f,m-.72,5.5,.82,1.35,0,{sill:0});hood(f,m+.72,5.5,.82,1.35,0,{sill:0});f.bx(1.5,L-1.5,5.2,5.42,-.02,.12,CR);
   // turrets on the front corners
   for(const x of[.92,L-.92]){const t=f.sub(x,0,-.95),w=.86;t.bx(-w,w,0,7.35,-w,w,BR,'brick').bx(-w-.04,w+.04,0,2.6,-w-.04,w+.04,CR);
     for(let k=0;k<4;k++){const q=t.sub(0,0,0,k*D90).sub(0,0,w);quoin(q,-w,1,2.6,7.3,CR,.04,.26,.44);quoin(q,w,-1,2.6,7.3,CR,.04,.26,.44);
       q.bx(-w,w,7.3,7.5,-.1,.14,CR).bx(-w,w,7.5,8.62,-.12,.0,CR).bx(-w-.03,w+.03,8.5,8.7,-.1,.16,CR);
       for(const X of[-.46,0,.46])q.open(X,7.62,.34,.48,'round',{g:BR,gm:'brick',sw:.05,sd:.09,s:CR,sill:0});
       q.sub(0,0,-.12).bx(-w+.12,w-.12,8.7,10.35,-.1,0,CR);for(const X of[-.34,.34])q.sub(0,0,-.12).open(X,8.92,.44,.78,'round',{g:BR,gm:'brick',sw:.07,sd:.1,s:CR,sill:0});
       for(const X of[-.68,0,.68])q.sub(0,0,-.12).cyl(X,8.84,.09,.055,.86,CR,.055,8).bx(X-.09,X+.09,9.66,9.76,0,.18,CR);
       q.bx(-w-.02,w+.02,10.3,10.46,-.2,.04,CR).bx(-w-.18,w+.18,10.46,10.62,-.3,.2,CR);
       q.skin([[-w-.2,10.62,.22],[w+.2,10.62,.22]],[[-.42,11.05,-w+.42],[.42,11.05,-w+.42]],CR).skin([[-.42,11.05,-w+.42],[.42,11.05,-w+.42]],[[-.1,11.45,-w+.1],[.1,11.45,-w+.1]],CR);}
     t.bx(-w+.2,w-.2,7.5,10.5,-w+.2,w-.2,CR).lathe(0,11.4,0,[[.17,0],[.08,.12],[.07,.5],[.15,.58],[.1,.7],[.03,1.02],[0,1.04]],CR,8);}
   // iron roof, with a worked gutter board along each side
   f.sub(m,0,0,D90).gable(.42,D-.35,-m+.1,m-.1,E+.05,R,'#cfc7b2',{ov:.28,end:0,fascia:CR,rc:'#ddd6c4'});
   for(const q of[n,s])for(let x=.4;x<16;x+=small?1:.5)q.bx(x-.05,x+.05,E-.36,E-.08,-.12,.1,CR);
   // sides: arched windows between buttresses with little gabled caps, above a stucco dado
   for(const q of[n,s]){const X=v=>q===n?q.L-v:v;q.bx(.1,q.L-.1,0,2.55,-.14,.03,q===n?CR:'#d9cdb0').bx(.1,q.L-.1,2.55,2.72,-.14,.1,CR);
     hood(q,X(3),3.55,.62,1.05,-.12);for(const v of[5.7,9.4,13.1])hood(q,X(v),3.3,1,1.7,-.12);
     for(const v of[4.05,7.55,11.25,15]){const x=X(v);q.bx(x-.3,x+.3,0,5.15,-.12,.2,BR,'brick').bx(x-.34,x+.34,0,2.72,-.12,.26,CR).ext([[x-.4,5.12],[x+.4,5.12],[x+.4,5.3],[x,5.82],[x-.4,5.3]],-.12,.42,CR);}
     quoin(q,X(16.95),q===n?1:-1,2.7,E-.1,CR,-.07);}
   // the way in from Parry Street, under the windows: glazed doors and a black steel canopy
   for(const v of[9.4,13.1]){const x=n.L-v;n.bx(x-1.35,x+1.35,0,2.35,.02,.1,'#4a3328').bx(x-1.25,x+1.25,2.44,2.52,.02,1.7,DK);for(let i=0;i<4;i++)n.bx(x-1.22+i*.62,x-.66+i*.62,.2,2.2,.1,.12,GL,'glass');for(const e of[-1.2,1.2])n.bx(x+e-.04,x+e+.04,0,2.44,1.6,1.68,DK);light(n,x,2.2,1,5);}
   // back: rubble limestone gable, an arched door and two small lunettes
   {const l=r.L;r.ext([[.1,0],[l-.1,0],[l-.1,E],[l/2,E+R+.02],[.1,E]],-.35,.35,LS,'lime');r.open(l/2,0,1.2,2.9,'round',{s:BR,sm:'brick',sw:.22,sill:0,bars:[1,3],f:'#4c3f38'}).open(l-2.6,2.5,.9,1.5,'rect',{s:BR,sm:'brick',sw:.18,bars:[1,1]}).open(2.6,2.5,.9,1.5,'rect',{s:BR,sm:'brick',sw:.18,bars:[1,1]});
    for(const x of[-.75,.75])r.open(l/2+x,E+1.05,.85,.05,'round',{s:LT,sw:.14});quoin(r,.02,1,0,E-.1,LT,.04);quoin(r,l-.02,-1,0,E-.1,LT,.04);}
   light(f,m,5.2,1,8,'warm',.7);}

  /* ================= Beers Buildings, 1924, now Mr Chapple: cream shopfronts wrapped round the synagogue's front, maroon joinery, an iron awning and a roof terrace ================= */
  {const A=[7.82,1183.55],A0=[10.46,1181.64],A9=[13.4,1182.23],B=[5,1197.6],P=[A,A0,A9,[12.75,1185.95],[11.05,1185.8],[9.02,1197.75],[8.9,1198.1]],TF=4.25,CO=5.35;
   b.prism([A,A0,A9,[12.7,1186],[11,1185.9],[9,1197.9],B],0,TF,CW).prism([[8.1,1183.8],[10.55,1181.95],[13.1,1182.5],[12.5,1185.9],[10.9,1185.8],[8.9,1197.6],[5.35,1197.3]],TF,TF+.06,'#7d6a55','board');
   const f=F(A,B),L=f.L,c=F(A0,A),n=F(A9,A0),s=F(B,[9,1197.9]);
   /* parapet: panels under a line of soldier bricks, piers standing proud. xs are the piers */
   const para=(w,l,xs)=>{w.bx(0,l,TF-.6,CO,-.3,0,CW).bx(0,l,CO-.3,CO-.02,-.31,.03,'#97392f','brick').bx(-.03,l+.03,CO-.02,CO+.12,-.36,.1,CW).bx(0,l,TF-.62,TF-.5,0,.1,CW);
     for(const x of xs)w.bx(Math.max(0,x-.3),Math.min(l,x+.3),TF-.6,CO+.4,-.34,.1,CW).bx(Math.max(-.01,x-.31),Math.min(l+.01,x+.31),CO+.08,CO+.34,-.35,.11,'#97392f','brick').bx(Math.max(-.05,x-.37),Math.min(l+.05,x+.37),CO+.38,CO+.52,-.4,.17,CW);
     for(let i=0;i<xs.length-1;i++){const x0=xs[i]+.5,x1=xs[i+1]-.5;if(x1-x0<1)continue;for(const[a,e,y0,y1]of[[x0,x1,CO-.44,CO-.38],[x0,x1,TF-.4,TF-.34],[x0,x0+.06,TF-.4,CO-.38],[x1-.06,x1,TF-.4,CO-.38]])w.bx(a,e,y0,y1,0,.05,CW);}};
   const arch=(w,x,h)=>{w.bx(x-1.05,x+1.05,TF-.6,CO+.3,-.34,.12,CW).bx(x-1.1,x-.72,CO+.02,CO+.26,-.35,.14,'#97392f','brick').bx(x+.72,x+1.1,CO+.02,CO+.26,-.35,.14,'#97392f','brick');const q=new THREE.Shape();q.moveTo(x-.72,TF-.5);q.lineTo(x+.72,TF-.5);q.lineTo(x+.72,CO+.45);q.absarc(x,CO+.45,.72,0,Math.PI,false);q.lineTo(x-.72,TF-.5);w.ext(q,-.32,.5,CW);const g=new THREE.Shape();g.absarc(x,CO+.45,.78,0,Math.PI,false);const i=new THREE.Path();i.absarc(x,CO+.45,.62,0,Math.PI,false);g.holes.push(i);if(h)w.ext(g,-.34,.58,CR);
     // terracotta ornament in a square panel
     w.bx(x-.42,x+.42,TF-.22,TF+.5,.18,.2,'#ddd5c2');for(let k=0;k<(small?5:11);k++)w.ball(x+Math.cos(k*2.4)*.05*k**.75,TF+.14+Math.sin(k*2.4)*.05*k**.75,.21,.07,'#b9a184',1,6);};
   para(f,L,[.3,4.6,L-.3]);arch(f,9.3,1);para(n,n.L,[.3,n.L-.3]);para(s,s.L,[s.L-.3]);
   {const x=c.L/2;c.bx(0,c.L,TF-.6,CO+.55,-.3,.02,CW).bx(0,c.L,CO+.2,CO+.46,-.31,.05,'#97392f','brick').bx(-.04,c.L+.04,CO+.5,CO+.64,-.36,.12,CW);const q=new THREE.Shape();q.moveTo(x-1,TF-.5);q.lineTo(x+1,TF-.5);q.lineTo(x+1,CO+.75);q.absarc(x,CO+.75,1,0,Math.PI,false);q.lineTo(x-1,TF-.5);c.ext(q,-.32,.46,CW);
    text(c,'BEERS',x,CO+1.2,.17,1.25,.36,MR,{font:'900 '});text(c,'BUILDINGS',x,CO+.78,.17,1.72,.32,MR,{font:'900 '});text(c,'1924',x,CO+.38,.17,1,.34,MR,{font:'900 '});c.bx(x-.4,x+.4,TF-.4,TF+.32,.13,.16,'#ddd5c2');for(let k=0;k<(small?5:11);k++)c.ball(x+Math.cos(k*2.4)*.05*k**.75,TF-.04+Math.sin(k*2.4)*.05*k**.75,.17,.07,'#b9a184',1,6);}
   // shopfronts
   const win=(w,x0,x1,o={})=>{const k=o.n||2;w.bx(x0,x1,0,.5,.02,.08,'#8a3a30','brick').bx(x0,x1,.5,2.98,.02,.07,MR).bx(x0+.09,x1-.09,.6,2.88,.07,.09,GL,'glass');for(let i=0;i<=k;i++){const x=x0+(x1-x0)*i/k;w.bx(Math.max(x0,x-.045),Math.min(x1,x+.045),.5,2.98,.07,.13,MR);}for(const y of[.5,o.r||2.4,2.9])w.bx(x0,x1,y,y+.09,.07,.14,MR);};
   const door=(w,x,d=1)=>{w.bx(x-d/2-.1,x+d/2+.1,0,2.98,.02,.08,MR).bx(x-d/2,x+d/2,2.3,2.88,.08,.1,GL,'glass');const k=d>1.2?2:1;for(let i=0;i<k;i++){const a=x-d/2+i*d/k;w.bx(a+.03,a+d/k-.03,.06,2.2,.08,.13,MR).bx(a+.13,a+d/k-.13,1.05,2.08,.13,.14,GL,'glass').bx(a+.13,a+d/k-.13,.2,.92,.13,.14,GL,'glass');}w.bx(x+d/2-.16,x+d/2-.12,.9,1.3,.13,.19,'#d4c9a4');};
   win(f,.65,4.2,{n:6,r:1.45});win(f,5,8.1,{n:3});door(f,9.3,1.05);win(f,10.5,13.7,{n:6,r:2.86});door(c,c.L/2,1.45);win(n,.5,1.9);door(n,2.45,.8);
   for(const x of[.3,4.6,8.45,10.12,L-.3])f.bx(x-.28,x+.28,0,3.2,0,.1,CR);for(const[w,x]of[[f,4.6],[f,8.45],[f,10.12],[f,L-.3],[c,.35],[c,c.L-.35]])w.bx(x-.06,x+.06,2,2.32,.1,.24,'#5b1f27').ball(x,2.02,.17,.05,'#ffe7b0',1,6,'glass');
   text(f,'MR CHAPPLE',6.55,1.95,.1,1.9,.26,'#efe6cc');light(f,2.4,2.6,1.1,6);light(f,6.5,2.6,1.1,6);light(f,11.8,2.6,1.1,6);light(c,c.L/2,2.7,1.1,6);
   // awning on steel brackets, all in one round the corner; kept off the road
   {const d=1.55,iy=3.62,oy=3.3,Q=[A9,A0,A,B],off=Q.map((p,i)=>{const nr=(a,e)=>{const l=Math.hypot(e[0]-a[0],e[1]-a[1]);return[(e[1]-a[1])/l,-(e[0]-a[0])/l];},n1=i?nr(Q[i-1],p):nr(p,Q[1]),n2=i<3?nr(p,Q[i+1]):n1,k=1+n1[0]*n2[0]+n1[1]*n2[1];return[p[0]-(n1[0]+n2[0])*d/k,p[1]-(n1[1]+n2[1])*d/k];}),sg=Math.hypot(off[1][0]-11.5,off[1][1]-1189)>Math.hypot(A0[0]-11.5,A0[1]-1189)?1:-1,O=sg>0?off:off.map((p,i)=>[2*Q[i][0]-p[0],2*Q[i][1]-p[1]]);
    for(let i=0;i<3;i++){b.face([[Q[i][0],iy,Q[i][1]],[Q[i+1][0],iy,Q[i+1][1]],[O[i+1][0],oy,O[i+1][1]],[O[i][0],oy,O[i][1]]],'#8d9294','corr');b.beam([O[i][0],oy-.06,O[i][1]],[O[i+1][0],oy-.06,O[i+1][1]],.06,'#565c60',.14);}
    for(const[i,l]of[[0,[.1,.9]],[1,[0,1]],[2,[.17,.33,.6,.72,1]]])for(const t of l){const a=[Q[i][0]+(Q[i+1][0]-Q[i][0])*t,Q[i][1]+(Q[i+1][1]-Q[i][1])*t],e=[O[i][0]+(O[i+1][0]-O[i][0])*t,O[i][1]+(O[i+1][1]-O[i][1])*t],h=[(a[0]+e[0]*2)/3,(a[1]+e[1]*2)/3];b.beam([a[0],3.44,a[1]],[e[0],3.22,e[1]],.06,'#565c60',.09).beam([a[0],2.8,a[1]],[h[0],3.26,h[1]],.05,'#565c60').beam([a[0],2.75,a[1]],[a[0],3.5,a[1]],.07,'#565c60');}}
   {const q=f.sub(8.3,0,.75);for(const z of[-.2,.2])q.face([[-.3,0,z],[.3,0,z],[.3,.95,z*.15],[-.3,.95,z*.15]],DK);}
   // roof terrace: black umbrellas, tables and strings of lights
   for(const[x,z]of[[1.9,-1.9],[5.6,-1.75],[12,-1.75]]){brolly(f,x,TF,z,1.25,'#1f2225',2.35);f.cyl(x,TF+.7,z,.5,.05,TB,.5,12);for(const e of[-.8,.8])f.bx(x+e-.18,x+e+.18,TF+.4,TF+.46,z-.18,z+.18,DK).cyl(x+e,TF,z,.03,.4,DK,.12,5);}
   {const H=TF+3.1,p=[[.4,H,-.5],[4.8,H,-.5],[L-.5,H,-.5]],q=[[1.4,H,-3],[7.4,H,-3.2],[L-.5,H,-3.3]];for(const v of[...p,...q])f.cyl(v[0],TF,v[2],.04,3.1,DK,.04,6);for(let i=0;i<2;i++){festoon(f,p[i],p[i+1]);festoon(f,p[i],q[i+1]);festoon(f,q[i],q[i+1]);}light(f,3.6,TF+2.4,-1.8,6);light(f,10.5,TF+2.4,-1.8,6);}
   // stair from the garden up to the terrace, behind the Parry Street wall
   {const w=F([19.4,1184.9],[13.2,1183.8]);for(let k=0;k<14;k++)w.bx(k*w.L/14,(k+1)*w.L/14,0,(k+1)*TF/14,-1.3,0,'#cbbd9f','conc');w.beam([0,.95,.02],[w.L,TF+.95,.02],.05,DK);for(let k=0;k<9;k++){const t=k/8;w.bx(t*w.L-.015,t*w.L+.015,t*TF,t*TF+.95,0,.04,DK);}}
   put(b,'Beers Buildings');}
  // the garden on Parry Street: limestone wall and hedge, the gate, then a low white wall with railings, trees and umbrellas
  b=root(0,0);
  {const w=F([19.6,1183.3],[13.45,1182.1]),l=w.L;w.bx(0,l,0,1.55,-.45,0,LS,'lime').bx(-.05,.45,0,1.8,-.5,.05,LT,'lime').bx(0,l,1.55,1.63,-.48,.03,LT);hedge(w,.7,l-.2,-.95,2.3,.8);
   const g=F([21.2,1183.6],[19.6,1183.3]);g.bx(-.06,.02,0,2,-.1,0,DK).sub(1.55,0,0,1.2).bx(-1.3,0,.1,1.85,-.03,.03,DK);w.cyl(-.25,0,-.8,.04,2.3,DK,.04,6).bx(-.7,.25,1.5,2.25,-.83,-.77,'#2b5560');text(w,'TONIC +',-.22,2.03,-.75,.8,.2,'#f1efe6');text(w,'GINGER',-.22,1.76,-.75,.8,.2,'#f1efe6');
   const Q=[[34.6,1187],[33.6,1183.6],[30.5,1182.2],[25,1182.1],[21.6,1182.8],[21.2,1183.6]];for(let i=0;i<Q.length-1;i++){const f=F(Q[i],Q[i+1]),L=f.L;f.bx(0,L,0,.5,-.25,0,'#e9e8e2');for(let x=.1;x<L;x+=small?.6:.24)f.bx(x-.012,x+.012,0,.5,0,.012,'#b9b7ae');rail(f,0,L,.5,.75,-.12,DK,.14);if(L>1.5)hedge(f,.2,L-.2,-.75,1.45,.8);}
   b.prism([[21.4,1184.2],[25,1182.9],[30.4,1183],[33,1184.2],[33.8,1187.6],[35,1193.6],[28,1193.3],[28.5,1188.6],[20.6,1187.2]],.0,.05,'#a89b86','conc');
   const y=b.sub(0,0,0);for(const[x,z]of[[25.4,1185.4],[31.6,1186],[31.4,1191]]){brolly(y,x,0,z,1.5,'#f1f0ea',2.7);picnic(y,x,z+.05,1.8);}picnic(y,28.6,1185.6,1.7);tree('plane',23.4,1184.2,1.9,6);tree('plane',28.6,1184,2.1,6.4);light(y,25.4,2.3,1185.4,7);light(y,31.5,2.3,1188,7);
   // the bars behind the synagogue, opened 2019: white blockwork, a band of rusted steel and a black frame over the upper deck
   {const P=[[39,1187.2],[37,1196],[27.6,1194.4],[26.5,1201],[46,1204.8],[48.8,1189]];b.prism(P,0,2.9,'#e6e3da','conc').prism(P,2.9,4.1,'#8a4a2c','corr').prism(P,4.1,4.16,'#6d6153','board');
    const q=F([48.8,1189],[39,1187.2]);q.bx(1.2,6.4,.1,2.4,.01,.06,DK).bx(1.35,6.25,.2,2.3,.06,.08,GL,'glass');for(let i=1;i<5;i++)q.bx(1.35+i*.98-.03,1.35+i*.98+.03,.2,2.3,.07,.11,DK);light(q,3.8,2.5,1,6);
    for(const[w,x0,x1,z0,z1]of[[q,.4,9.4,-7.4,-.4],[F([26.9,1198.4],[46.2,1202.2]),1,18.6,-4.6,-.6]]){const n=Math.round((x1-x0)/3);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;for(const z of[z0,z1])w.bx(x-.05,x+.05,4.1,6.9,z-.05,z+.05,DK);w.bx(x-.05,x+.05,6.85,7,z0,z1,DK);}for(const z of[z0,z1])w.bx(x0,x1,6.85,7,z-.05,z+.05,DK);w.bx(x0+.1,x1-.1,7,7.04,z0+.1,(z0+z1)/2,'#c9cbc8','corr');rail(w,x0,x1,4.1,1.05,z1);for(let i=0;i<n;i++)picnic(w.sub(0,4.12,0),x0+(i+.5)*(x1-x0)/n,(z0+z1)/2,1.6);}
    text(q,"L'CHAIM",7.9,3.5,.1,2.2,.5,'#efe9da');}
   // the old barracks wall that carries on down South Terrace
   const o=F([4.75,1198.6],[1.7,1216.8]),k=o.L;o.bx(0,k,0,1.95,-.42,0,'#a8977a','lime').bx(0,k,1.95,2.05,-.46,.03,'#8f8068','lime');
   put(b,'Old Synagogue');}

  /* ================= Norfolk Hotel, 47 South Terrace ================= */
  b=root(0,0);
  {const N=F([-18,1182],[-52,1177]),S=F([-22,1211],[-18,1182]),OC='#dcc79a',O2='#d3bd8d',RB='#a34a34',SL='#8f989c',BN='#4a2f28',Z=-.4,H=8,X0=12,XM=24.4,X1=34.2,DP=13.5;
   const f=N.sub(0,0,Z),o={s:BN,sw:.07,sd:.08,f:BN,bars:[0,1],sc:'#b79d70'};
   f.bx(X0,XM,0,H,-DP+.4,0,OC,'conc').bx(XM,X1,0,6.7,-DP+.4,0,OC,'conc').bx(XM,X1,6.6,8.35,-.35,0,OC,'conc');for(const x of[XM+.01,X1])f.face([[x,6.6,0],[x,8.35,0],[x,8.35,-.35],[x,6.95,-DP+.4],[x,6.6,-DP+.4]],'#e3dcc8');
   // the older half: hipped iron roof with a dark gutter; the later half: a plain parapet with the roof falling away behind it
   f.hip(X0,XM+.6,-DP+.4,0,H,3.1,SL,{ov:.36,fascia:'#3b3733',rc:'#a5adb0'});f.bx(XM,X1,8.35,8.5,-.4,.1,O2).bx(XM,X1,8.12,8.22,0,.07,O2).face([[XM,8.05,-.3],[X1-.05,8.05,-.3],[X1-.05,6.72,-DP+.35],[XM,6.72,-DP+.35]],SL,'corr');
   f.bx(X0,X1,1.42,1.54,0,.07,'#5a4334').bx(XM-.1,XM,0,H,.0,.12,'#d8c79c').bx(X1-.12,X1,0,8,.0,.12,'#d8c79c');
   // Norfolk Street windows
   for(const[x,w,h]of[[X0+3.45,1.2,1.95],[X0+7.7,.86,1.7],[X0+10.65,1,1.75],[X0+13.95,.78,1.55],[X0+16.1,.74,1.5],[X0+18.75,.68,1.4]])f.open(x,7.35-h,w,h,'rect',o);f.open(X0+21.2,6.65,.55,.65,'rect',{...o,bars:[0,0]});
   for(const x of[X0+6.85,X0+10.65]){f.open(x,1.95,1.02,1.98,'rect',{...o,sill:0});for(const s of[-1,1])quoin(f,x+s*.58,s,1.8,4.05,RB,.07,.2,.42,.2);f.bx(x-.95,x+.95,4.02,4.26,0,.08,RB,'brick').bx(x-.85,x+.85,1.72,1.92,0,.14,RB,'brick');}
   for(const x of[X0+16.2,X0+18.9])f.open(x,1.95,.8,1.75,'rect',{...o,bars:[0,2]});
   {const x=X0+13.85;for(const s of[-1,1])quoin(f,x+s*.82,s,0,3.3,RB,.09,.26,.46,.22);f.ext([[x-1.28,3.12],[x+1.28,3.12],[x+1.28,3.45],[x+.6,3.62],[x-.6,3.62],[x-1.28,3.45]],0,.1,RB,'brick').bx(x-.82,x+.82,0,3.14,.0,.05,'#2a1d18').bx(x-.7,x+.7,2.35,3,.05,.07,GL,'glass');for(const s of[-1,1])f.bx(x+s*.37-.34,x+s*.37+.34,.08,2.26,.05,.11,BN).bx(x+s*.37-.2,x+s*.37+.2,1.05,2.08,.11,.13,GL,'glass').bx(x+s*1.45-.07,x+s*1.45+.07,2.5,2.85,.0,.14,DK);f.bx(x-.9,x+.9,0,.12,.05,.35,'#a89a80');light(f,x,2.8,.9,5);}
   // name board, the plain green ring of the hanging sign, basement grille
   f.bx(X0+1.1,X0+8.8,4.55,5.45,0,.1,'#c9ad78').bx(X0+1.2,X0+8.7,4.65,5.35,.1,.14,'#6a3423');text(f,'NORFOLK HOTEL',X0+4.95,5,.16,5.1,.54,'#efe2bd',{font:'700 '});for(const x of[X0+1.75,X0+8.15])for(const s of[-1,1])f.beam([x-.24,5-s*.2,.16],[x+.24,5+s*.2,.16],.06,'#dcc792',.03).ball(x+.24,5+s*.2,.16,.07,'#dcc792',1,6);for(const x of[X0+2.6,X0+5,X0+7.4])light(f,x,5.7,.8,3.5);
   f.rod([X0+.1,7.5,.0],[X0+.1,7.5,.85],.03,DK).put(new THREE.TorusGeometry(.32,.09,8,20).rotateY(D90).translate(X0+.1,7.05,.55),'#2f7a45').put(new THREE.CylinderGeometry(.2,.2,.1,16).rotateZ(D90).translate(X0+.1,7.05,.55),'#e8e4d6');
   f.bx(X0+5.8,X0+7.9,.05,.85,0,.07,RB,'brick').bx(X0+6.1,X0+7.6,.12,.66,.07,.09,'#1d1f20');for(let i=0;i<9;i++)f.bx(X0+6.15+i*.17,X0+6.18+i*.17,.12,.66,.09,.12,DK);
   // steps down to the basement bar, inside an iron railing
   {const a=X0-1.9,e=X0+4.6,z=1.25;f.bx(a,e,.0,.12,z-.2,z,RB,'brick').bx(a,a+.2,0,.12,.05,z,RB,'brick').bx(a+.2,e,.01,.03,.05,z-.2,'#1a1b1c','dark').bx(X0+1.8,X0+3,.03,1.95,0,.05,'#2b2320').bx(X0+1.95,X0+2.85,.4,1.85,.05,.07,GL,'glass');rail(f,a,e,.12,1.05,z-.1);const q=f.sub(a+.1,0,0,-D90);rail(q,.15,z-.1,.12,1.05,0);const v=f.sub(e-.05,0,0,-D90);rail(v,.15,z-.1,.12,1.05,0);for(let i=0;i<5;i++)f.bx(a+.4+i*.35,a+.75+i*.35,.03,.045+.0*i,.1,z-.25,i%2?'#4b4a46':'#66645e');f.bx(X0+.6,X0+1.4,3.02,3.1,.2,.6,'#a5663e').rod([X0+1,3.1,.4],[X0+1,3.4,.02],.025,DK);light(f,X0+1,2.7,.6,4);}
   // far end: bare brick and patches of old whitewash
   for(let i=0;i<(small?14:34);i++){const x=X0+16.4+rnd()*5.2,y=.5+rnd()*5.6,w=.25+rnd()*.7,h=.15+rnd()*.4,u=(x-X0-16)/6;if(rnd()>u+.25)continue;const c=['#c79f7e','#e6ddca','#d9c7ad','#c08f70'][i%4];if([X0+16.2,X0+18.9].some(q=>Math.abs(x-q)<.55+w&&y>1.3&&y<4.1)||x+w/2>X1-.2)continue;f.bx(x-w/2,x+w/2,y,y+h,0,.012+i*.0003,c,i%4===1||i%4===2?'plain':'brick');}
   {const w=f.wall([X1,0],[X1,-DP+.4]);for(const x of[4.2,9])w.open(x,x>7?4.6:5.2,x>7?1:1.5,1,'rect',{...o,bars:[1,0]});}
   // the end that faces the courtyard: chimney, cellar-hoist doors and pulley, medallion, coat of arms and date
   const e=f.wall([X0,-DP+.4],[X0,0]),EL=e.L;e.open(3.2,5.5,.95,1.75,'rect',o);
   {const x=5.9;e.bx(x-.55,x+.55,0,8.6,0,.62,O2,'ash').bx(x-.42,x+.42,8.6,11.4,.0,.6,O2,'ash').ext([[x-.55,8.6],[x+.55,8.6],[x+.42,9],[x-.42,9]],0,.62,O2);[[11.0,.5,.12],[11.4,.52,.14],[11.62,.6,.2],[11.84,.5,.12]].forEach(([y,w,d])=>e.bx(x-w,x+w,y,y+.2,-d,.6+d,O2));for(const s of[-.2,.2])e.cyl(x+s,12.04,.3,.13,.3,'#b0573a',.11,8);}
   e.bx(7.05,8.55,4.9,7.35,.0,.05,'#3f2a20').bx(7.12,7.77,4.95,7.3,.05,.1,'#7d4a30','board').bx(7.83,8.48,4.95,7.3,.05,.1,'#7d4a30','board');for(const y of[5.3,6.9])for(const s of[0,1])e.bx(s?7.95:7.12,s?8.48:7.65,y,y+.07,.1,.13,DK);e.beam([7.8,7.6,0],[7.8,7.6,.9],.12,BN).put(new THREE.TorusGeometry(.16,.04,6,16).rotateY(D90).translate(7.8,7.3,.75),DK);
   e.put(new THREE.CylinderGeometry(.34,.34,.08,20).rotateX(D90).translate(9.9,6.3,.05),'#b98a35').put(new THREE.TorusGeometry(.34,.05,8,20).translate(9.9,6.3,.08),'#6d5122').put(new THREE.CylinderGeometry(.14,.14,.05,14).rotateX(D90).translate(9.9,6.3,.11),'#6d5122');
   {const x=11.7,y=6.1,q=new THREE.Shape();q.moveTo(x-.42,y+.5);q.lineTo(x+.42,y+.5);q.lineTo(x+.42,y-.05);q.quadraticCurveTo(x+.36,y-.42,x,y-.6);q.quadraticCurveTo(x-.36,y-.42,x-.42,y-.05);e.ext(q,0,.1,'#bda78c').bx(x-.4,x+.4,y-.02,y+.04,.1,.13,'#a8917a').bx(x-.03,x+.03,y-.5,y+.48,.1,.13,'#a8917a');for(const[a,c]of[[-.2,.26],[.2,.26],[-.19,-.2],[.19,-.2]])e.ball(x+a,y+c,.1,.1,'#a8917a',1,7);e.bx(x-.3,x+.3,y-1,y-.75,0,.07,'#bda78c');text(e,'1887',x,y-.875,.08,.5,.2,'#6e5d4b');}
   // bar opening on to the courtyard under a lean-to of plain iron
   e.face([[6.2,3.7,.02],[EL-.1,3.7,.02],[EL-.1,3.05,2.3],[6.2,3.05,2.3]],SL,'corr').bx(6.2,EL-.1,2.95,3.05,2.22,2.3,BN);for(let x=6.6;x<EL;x+=2)e.bx(x-.06,x+.06,0,2.95,2.18,2.28,BN);for(let i=0;i<3;i++){const x=6.7+i*2.05;e.bx(x,x+1.85,0,2.6,.02,.08,BN).bx(x+.1,x+1.75,.95,2.5,.08,.1,GL,'glass').bx(x+.9,x+.96,.95,2.5,.1,.14,BN);}light(e,8,2.6,1.2,6);light(e,11.4,2.6,1.2,6);
   {const u=f.wall([XM+.4,-DP+.4],[X0,-DP+.4]);for(const x of[2,5.4,9.6])u.open(x,5.5,.9,1.7,'rect',o);}

   /* limestone: rubble walls with a worn timber rail along them and flat capstones on the piers */
   const wall=(w,x0,x1,h0,h1=h0,z=0,t=.45)=>w.ext([[x0,0],[x1,0],[x1,h1],[x0,h0]],z-t,t,LS,'lime').beam([x0,h0+.04,z-t/2],[x1,h1+.04,z-t/2],t+.08,LT,.09);
   const strip=(w,x0,x1,z=0)=>w.bx(x0,x1,.72,.84,z,z+.06,'#5d3a2c'),cap=(w,x,h)=>w.bx(x-.34,x+.34,0,h,-.55,.06,LS,'lime').bx(x-.45,x+.45,h,h+.14,-.66,.17,LT).cyl(x,h+.14,-.25,.4,.1,LT,.18,12);
   // Norfolk Street wall, dropping from the arch, then the sloping end of the old shed against the hotel
   wall(N,4,5.6,2.9,1.75);wall(N,5.6,9.4,1.75);strip(N,3.7,X0);cap(N,5.7,1.8);cap(N,8.9,1.8);N.bx(6.5,7.6,.95,1.6,0,.03,'#d8ccb0');wall(N,9.4,X0+.02,3.3,4.6);N.open(10.7,1.7,.75,.95,'rect',{s:BN,sw:.06,f:BN,bars:[1,1]});
   N.face([[9.4,3.35,-.4],[X0,4.65,-.4],[X0,4.65,-3],[9.4,3.35,-3]],SL,'corr').bx(9.4,9.75,0,3.3,-3,-.4,LS,'lime');
   // the corner arch, cut across the corner: piers, flat arch, NORFOLK in raised letters, a low pediment and steps
   {const a=F([-18.72,1186.35],[-21.75,1181.66]),L=a.L,m=L/2,q=a.sub(m,0,-.1);
    for(const s of[-1,1]){q.bx(s*1.75-.5,s*1.75+.5,0,3.75,-.75,.12,LT,'ash').bx(s*1.75-.6,s*1.75+.6,0,.45,-.85,.2,LS,'ash').bx(s*1.75-.62,s*1.75+.62,3.75,3.92,-.88,.26,LT).bx(s*1.75-.72,s*1.75+.72,3.92,4.04,-.96,.34,LT);q.bx(s*1.75-.12,s*1.75+.12,2.35,2.8,.12,.3,DK);}
    const h=[[-1.3,3.75],[-1.3,2.62]];for(let i=0;i<=10;i++){const t=i/10;h.push([-1.3+2.6*t,2.62+.34*Math.sin(Math.PI*t)]);}h.push([1.3,3.75]);q.ext(h,-.62,.68,LT,'ash').bx(-1.3,1.3,3.72,3.84,-.7,.16,LS).ext([[-1.35,3.84],[1.35,3.84],[1.35,3.98],[0,4.62],[-1.35,3.98]],-.6,.62,LT,'ash').beam([-1.4,4,-.28],[0,4.68,-.28],.8,LT,.1).beam([1.4,4,-.28],[0,4.68,-.28],.8,LT,.1).bx(-.16,.16,4.6,4.9,-.44,-.12,LT);
    text(q,'NORFOLK',0,3.38,.09,1.95,.34,'#4a4238',{font:'900 '});q.bx(-1.75,1.75,0,.17,.12,.95,'#c9b68f').bx(-1.4,1.4,.17,.34,-.7,.5,'#c9b68f');light(q,0,2.3,.8,5);}
   // South Terrace, from the corner back to the timber gates
   const L=S.L;wall(S,21,24.1,1.7);wall(S,23.9,25.1,1.7,2.9);cap(S,23.8,1.75);cap(S,21.2,1.75);strip(S,4.4,25);
   for(let i=0;i<9;i++)S.bx(21.6+i*.24,21.63+i*.24,1.7,2.7,-.25,-.22,DK);
   {const x0=14.4,x1=20.6,m=(x0+x1)/2;S.bx(x0,x1,0,2.75,-11.5,0,LS,'lime').ext([[x0,2.7],[x1,2.7],[m,4.7]],-11.5,11.5,LS,'lime');S.sub(m,0,0,D90).gable(.35,11.4,-3.1,3.1,2.8,2,SL,{ov:.25,end:0});for(const s of[-1,1])S.beam([m+s*3.2,2.75,-.2],[m,4.82,-.2],.5,LT,.14);S.bx(m-.3,m+.3,4.72,4.92,-.45,.05,LT);
    for(const x of[m-.95,m+.95]){S.open(x,1.35,.95,1.05,'rect',{g:'#1b1d1e',s:LT,sw:.12,sd:.06,f:DK});for(let k=-3;k<=3;k++)S.bx(x+k*.13-.015,x+k*.13+.015,1.35,2.4,.08,.11,DK);}}
   wall(S,5.3,14.4,1.7);wall(S,4.3,5.3,3,1.7);for(const x of[7.6,10.2,12.9])cap(S,x,1.78);S.bx(11,12.7,.95,1.5,0,.05,'#3d4143');text(S,'FRONT BAR',11.85,1.23,.06,1.4,.24,'#c9c2ac');
   {const x0=.25,x1=4.35,m=2.3;S.ext([[x0,0],[m-1.25,0],[m-1.25,2.1],[m-.85,2.5],[m,2.68],[m+.85,2.5],[m+1.25,2.1],[m+1.25,0],[x1,0],[x1,3],[m,4.5],[x0,3]],-.6,.55,LS,'lime');for(const s of[-1,1])S.beam([m+s*2.15,2.98,-.32],[m,4.58,-.32],.66,LT,.12);S.bx(x1-.35,x1+.25,0,3.05,-.62,.08,LT,'ash').bx(x1-.42,x1+.32,3.05,3.2,-.7,.15,LT);
    S.ext([[m-1.25,0],[m+1.25,0],[m+1.25,2.1],[m+.85,2.5],[m,2.68],[m-.85,2.5],[m-1.25,2.1]],-.42,.08,'#7c3f28');for(let i=0;i<=12;i++)S.bx(m-1.24+i*.206,m-1.215+i*.206,.02,2.1,-.34,-.32,'#4f2718');for(const y of[.45,1.75])S.bx(m-1.2,m+1.2,y,y+.1,-.34,-.3,'#5d2f1d');S.bx(m-.02,m+.02,0,2.65,-.34,-.3,'#33190f');}
   // south courtyard: white sail roof on steel posts, and the low kitchen behind
   {const x0=1.2,x1=13.9,z0=-10.8,z1=-1.1,m=(x0+x1)/2,y=2.95;S.hip(x0,x1,z0,z1,y,.95,'#f1efe8',{mat:'plain',ov:0,fascia:'#e5e3db',rc:'#e2e0d8'});for(const x of[x0+.3,m,x1-.3])for(const z of[z0+.3,z1-.3])S.cyl(x,0,z,.06,y,'#5a5f62',.06,8);S.bx(x0,x1,2.72,2.77,z1-.04,z1,DK);
    S.bx(.2,14.6,0,3.5,-14,-11.2,'#d6c49c','conc').bx(.1,14.7,3.5,3.62,-14.05,-11.1,'#a3abad','corr');S.bx(3,11.5,1,2.5,-11.2,-11.12,GL,'glass').bx(2.8,11.7,.88,1,-11.2,-10.8,TB,'board');for(let x=3;x<=11.6;x+=1.7)S.bx(x-.05,x+.05,1,2.5,-11.14,-11.06,BN);
    b.prism([[-21.9,1210.2],[-18.9,1187.4],[-22.2,1182.6],[-29.6,1181.5],[-31.2,1193.3],[-32.6,1194.6],[-34.8,1208.8]],0,.05,'#a78d6d','brick');
    for(const x of[3.2,6.2,9.2,12.2])for(const z of[-3,-5.6,-8.4])picnic(S,x,z,1.8);for(const x of[4,8,12])light(S,x,2.5,-4.5,7);for(const x of[1.6,5.2,13.6])pot(S,x,-1.4,.9);for(const x of[5.8,8.9,11.6])shrub(S,x,.9,-.95,.55);}
   // toilets beside the gates: rendered gable with a brick-ringed louvre
   {const x0=-4.9,x1=-.1,m=-2.5,zf=-7.3;S.bx(x0,x1,0,2.7,-14,zf,'#dcc695','conc').ext([[x0,2.65],[x1,2.65],[m,4.25]],-14,14+zf,'#dcc695','conc');S.sub(m,0,0,D90).gable(-zf+.2,14,-2.4,2.4,2.72,1.6,SL,{ov:.2,end:0});for(const s of[-1,1])S.beam([m+s*2.5,2.7,zf-.12],[m,4.36,zf-.12],.36,LT,.12);
    S.put(new THREE.TorusGeometry(.4,.1,8,22).translate(m,2.95,zf+.03),RB).put(new THREE.CylinderGeometry(.36,.36,.04,20).rotateX(D90).translate(m,2.95,zf+.02),'#e8e2d2');for(let i=-2;i<=2;i++)S.bx(m-.32,m+.32,2.95+i*.13-.02,2.95+i*.13+.02,zf+.04,zf+.07,'#8d8676');S.bx(-1.35,-.45,0,2.1,zf,zf+.06,BN);light(S,-.9,2.4,zf+.6,4);
    S.cyl(-1.6,0,-3.9,1.15,.75,LS,1.15,14,'lime').cyl(-1.6,.7,-3.9,1,.08,'#5b4733',1,14);const p=at(S,-1.6,0,-3.9);K.plant('palm',p.x,p.z,1.3,4.6,p.y+.6);for(let i=0;i<6;i++)shrub(S,-1.6+Math.cos(i*1.05)*.7,.75,-3.9+Math.sin(i*1.05)*.7,.34);}
   // north courtyard behind the arch: tan shade sails on curved steel, tables, bamboo in pots, and its trees
   {const x0=21.2,x1=27.2,z0=-9.4,z1=-3.2,m=(x0+x1)/2,n=8,rows=[];for(let i=0;i<=n;i++){const t=i/n;rows.push([[x0+(x1-x0)*t,2.75+1.05*Math.sin(Math.PI*t),z0],[x0+(x1-x0)*t,2.65+.95*Math.sin(Math.PI*t),(z0+z1)/2],[x0+(x1-x0)*t,2.75+1.05*Math.sin(Math.PI*t),z1]]);}S.mesh(rows,'#a2825a');for(const j of[0,2])for(let i=0;i<n;i++)S.beam(rows[i][j],rows[i+1][j],.07,DK);for(const x of[x0,x1])for(const z of[z0,z1])S.cyl(x,0,z,.06,2.75,DK,.06,8);
    for(const x of[22.4,25.6])for(const z of[-4.4,-7.4])picnic(S,x,z,1.8);light(S,24,2.5,-6,7);for(const[x,z]of[[21.4,-1],[22.6,-1.1],[25.4,-2.1],[27.5,-4.6],[27.6,-6.1]])pot(S,x,z,1.1);
    const c=at(S,24.2,0,-2.2);tree('plane',c.x,c.z,2.5,6.6);festoon(S,[21.2,3.3,-.6],[27.2,3.2,-3]);}
   put(b,'Norfolk Hotel');}
  // street trees seen in the photos: planes, not pines, outside the hotel and beside the shops; the footpath in front of the hotel doors is clear
  (K.replant=K.replant||[]).push((k,x,z)=>[[-23.5,1174.5],[-48.3,1173.5],[17,1185.5],[2.5,1199.7],[1,1218.6]].some(q=>Math.hypot(q[0]-x,q[1]-z)<.8)?null:k);
  tree('streetplane',-23.5,1174.5,3.6,11.1);tree('streetplane',2.3,1201.4,2.6,11.1);tree('streetplane',.6,1213,2.6,11.1);
}
