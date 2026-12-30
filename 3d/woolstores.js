/* The wool stores of the east end: Elders Wool Stores (38 Cantonment Street), the Dalgety Wool Stores, now Heirloom by Match (36 Queen Victoria Street), Somersault next door (57 Beach Street, behind the front of Dalgety's
   single-storey store) and the Sunshine Harvester Building, once The Mantle (1 James Street), with the apartments behind it.
   Plots are the surveyed OSM footprints. Fronts, colours and lettering follow Google Street View (April to November 2024), roofs follow aerial imagery, and the Elders bays follow the State heritage assessment (place 852). Heights are estimates.
   F(left, right) is a wall frame as seen from the street: x runs left to right, y up, z out over the footpath. Walls stand inside the plots, so piers and cornices stay within them.
   The ground is nearly level under the wool stores but climbs behind The Mantle, so everything here is fixed: walls start at quay level and the hill meets them.
   WOOL_REPLACED lists the plain footprints these stand in for. Check: node tools/audit/woolstores.js */
import {makeLedge,BREAKS} from './skaters.js?v=1';
export const WOOL_REPLACED=[[470,615],[860,590],[915,550],[964,540],[965,570]];
export function makeWoolStores({small,THREE,root,put,light,text,offset}){
  const BR='#c4705a',BR2='#b5644f',WH='#ebe8df',CREAM='#d8cfb8',MAR='#5f2a2b',GL='#33434e',DK='#23272a',IRON='#4b4648';
  let b=root(0,0);const F=(p,q)=>b.wall(p,q),done=n=>{put(b,n).userData.fixed=true;b=root(0,0);},rnd=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s);};
  /* ---------- a saw-tooth roof over any plot. The teeth climb along v (a unit vector in plan) and drop at a glazed face, s metres apart from o; lo is the valley, hi the ridge. side: colour of the wall that fills the teeth at the edge of the plot */
  const clip=(P,v,k,s)=>{const o=[],f=p=>(p[0]*v[0]+p[1]*v[1]-k)*s;P.forEach((p,i)=>{const q=P[(i+1)%P.length],a=f(p),c=f(q);if(a<=0)o.push(p);if(a<0&&c>0||a>0&&c<0){const t=a/(a-c);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}});return o.filter((p,i)=>{const q=o[(i+1)%o.length];return Math.hypot(p[0]-q[0],p[1]-q[1])>.02;});};
  const saw=(P,lo,hi,s,v,o,{roof,side,sm='brick',glass='#46545c',gm='glass',trim='#cfd3d2',tint=0,rake=0})=>{const V=P.map(p=>p[0]*v[0]+p[1]*v[1]),a0=o+Math.floor((Math.min(...V)-o)/s)*s,a1=Math.max(...V);
    for(let a=a0,n=0;a<a1;a+=s,n++){const Q=clip(clip(P,v,a+s,1),v,a,-1);if(Q.length<3)continue;const y=p=>lo+(hi-lo)*Math.min(1,Math.max(0,(p[0]*v[0]+p[1]*v[1]-a)/s)),c=new THREE.Color(roof).offsetHSL(0,0,(rnd(n+3)-.5)*tint).getStyle();
      for(const t of THREE.ShapeUtils.triangulateShape(Q.map(p=>new THREE.Vector2(...p)),[]))b.face(t.map(i=>[Q[i][0],y(Q[i]),Q[i][1]]),c,'corr');
      // the glazed drop, wherever its line crosses the plot
      const X=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length],d=p[0]*v[0]+p[1]*v[1]-a-s,e=q[0]*v[0]+q[1]*v[1]-a-s;if(d<0!==e<0){const t=d/(d-e);X.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}});X.sort((p,q)=>(p[1]-q[1])*v[0]-(p[0]-q[0])*v[1]);
      for(let i=0;i+1<X.length;i+=2){const w=F(X[i],X[i+1]);if(w.L<.3)continue;w.bx(0,w.L,lo,hi,-.05,.02,glass,gm==='glass'&&rnd(n*7+i+900)<.6?'plain':gm).bx(0,w.L,hi-.3,hi+.06,-.12,.1,trim).bx(0,w.L,lo,lo+.5,-.1,.08,trim);if(!small)for(let x=2.4;x<w.L-.5;x+=2.4)w.bx(x-.04,x+.04,lo,hi,-.08,.06,trim);}
      if(side)P.forEach((p,i)=>{const e=clip2(p,P[(i+1)%P.length],v,a,a+s);if(!e)return;const[q,r]=e;b.face([[q[0],lo,q[1]],[r[0],lo,r[1]],[r[0],y(r),r[1]],[q[0],y(q),q[1]]],side,sm);if(rake)b.beam([q[0],y(q)+.05,q[1]],[r[0],y(r)+.05,r[1]],.34,'#dcdcd6',.24);});}};
  const clip2=(p,q,v,a,c)=>{const d=p[0]*v[0]+p[1]*v[1],e=q[0]*v[0]+q[1]*v[1],at=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];if(Math.abs(e-d)<1e-6)return d>=a&&d<c?[p,q]:null;let t0=(a-d)/(e-d),t1=(c-d)/(e-d);if(t0>t1)[t0,t1]=[t1,t0];t0=Math.max(0,t0);t1=Math.min(1,t1);return t1-t0>1e-3?[at(t0),at(t1)]:null;};
  /* ---------- parts ---------- */
  let nw=0;const win=(f,x,y,w,h,n=3,m=2,c=MAR,z=0,g=GL,gm=rnd(600+nw++)<.45?'glass':'plain')=>{f.bx(x-w/2,x+w/2,y,y+h,z,z+.05,g,gm);const t=.05;for(const u of[-w/2,w/2-.08])f.bx(x+u,x+u+.08,y,y+h,z,z+.12,c);for(const u of[y,y+h-.08])f.bx(x-w/2,x+w/2,u,u+.08,z,z+.12,c);
    for(let i=1;i<n;i++)f.bx(x-w/2+w*i/n-t/2,x-w/2+w*i/n+t/2,y,y+h,z+.05,z+.1,c);if(!small)for(let i=1;i<m;i++)f.bx(x-w/2,x+w/2,y+h*i/m-t/2,y+h*i/m+t/2,z+.05,z+.1,c);};
  // about half of the windows are lit after dark; the empty wool store and The Mantle, which has closed, stay dark
  // a sill that slopes forward, and a flat lintel
  const sill=(f,x,y,w,c=WH,d=.3)=>f.ext([[x-w/2,y-.3],[x+w/2,y-.3],[x+w/2,y],[x-w/2,y]],0,d,c),lint=(f,x,y,w,c=WH,h=.36,d=.14)=>f.bx(x-w/2,x+w/2,y,y+h,0,d,c);
  const pipe=(f,x,y,c=MAR,z=.55)=>{f.cyl(x,.1,z,.08,y,c,.08,6);f.bx(x-.24,x+.24,y,y+.4,z-.2,z+.2,c);};
  // the sheeted-over windows: corrugated iron, some cut corner to corner in two greys
  const PALE='#c9cbc8',DARK='#3d3c45';let nb=0;const board=(f,x,y,w,h,c=CREAM)=>{const k=nb++,r=rnd(k),X0=x-w/2,X1=x+w/2;f.bx(X0-.14,X1+.14,y-.14,y+h+.14,0,.08,c);if(r<.3){f.bx(X0,X1,y,y+h,.08,.1,PALE,'corr');return;}
    const[p,q]=rnd(k+99)<.5?[PALE,DARK]:[DARK,PALE];if(rnd(k+50)<.5)f.face([[X0,y,.1],[X1,y,.1],[X1,y+h,.1]],p,'corr').face([[X0,y,.1],[X1,y+h,.1],[X0,y+h,.1]],q,'corr');else f.face([[X0,y,.1],[X1,y,.1],[X0,y+h,.1]],p,'corr').face([[X1,y,.1],[X1,y+h,.1],[X0,y+h,.1]],q,'corr');};
  // bill posters and tags along the foot of an empty wall: plain blocks of colour, nobody's artwork
  const INK=['#2f6fb4','#e3c53a','#d8dbd6','#c4473a','#5b4a86','#e07a35','#3f8f86','#1f2326','#cfe04a'];let np=0;
  const bills=(f,x0,x1,y0,z=.03)=>{for(let x=x0+.3;x<x1-1.4;){const k=np++,w=.75+rnd(k)*.25;if(rnd(k+7)<.62){for(let j=0;j<2;j++){const c=INK[Math.floor(rnd(k*2+j+31)*9)],y=y0+.25+j*1.2;f.bx(x,x+w,y,y+1.12,z,z+.02,c);if(!small)f.bx(x+.12,x+w-.12,y+.7,y+.92,z+.02,z+.03,INK[Math.floor(rnd(k+j+77)*9)]).bx(x+.12,x+w-.3,y+.2,y+.32,z+.02,z+.03,'#20242a');}x+=w+.04;}else{const e=2+rnd(k+3)*1.5,h=1+rnd(k+4)*.8,c=new THREE.Color(INK[Math.floor(rnd(k+5)*9)]).lerp(new THREE.Color('#8d857c'),.45).getStyle();if(x+e<x1&&!small){f.bx(x,x+e,y0+.4,y0+.4+h,z,z+.012,c);for(let i=0;i<5;i++){const u=x+.15+i*(e-.5)/5,t=(rnd(k*5+i)-.5)*.3;f.beam([u,y0+.55,z+.02],[u+.25+t,y0+.2+h,z+.02],.02,i%2?'#d9dbd8':'#33343c',.13+rnd(k+i)*.14);}}x+=e+.2;}}};
  const N=(a,c)=>Array.from({length:a},(_,i)=>c(i));

  /* ================= Elders Wool Stores: Goldsbrough Mort's store of 1927 on the Goldsbrough Street corner, and the plain 1950s addition beside it ================= */
  {const W=[[407.1,579.9],[446.1,573.1],[511.6,580.9],[514.3,591.6],[509.4,592.6],[514.4,625.4],[520.3,633.3],[522.2,640.5],[420.5,658.3]],T=16.8,LO=13.6,HI=16.2;
   b.prism(W,0,LO,BR,'brick');for(let i=0;i<W.length;i++){const f=F(W[(i+1)%W.length],W[i]);f.bx(0,f.L,LO,T,-.4,0,i>1&&i<7?IRON:BR,i>1&&i<7?'corr':'brick').bx(-.05,f.L+.05,T,T+.2,-.5,.08,'#a29d92');if(i>1&&i<7)f.bx(0,f.L,3.2,LO,0,.06,IRON,'corr');}
   saw(offset(W,-.4),LO,HI,8.6,[-.766,.643],0,{roof:'#8d7b72',tint:.07,glass:'#3a4448',gm:'plain',trim:'#8e8b86'});
   // the eight bays between piers, under a deep entablature. up: floors above the ground floor
   const old=(f,x0,n,w,rows,name)=>{const x1=x0+n*w;for(let i=0;i<=n;i++){const x=Math.min(x1-.55,Math.max(x0+.55,x0+i*w));f.bx(x-.55,x+.55,0,11.9,0,.26,BR,'brick');}
     f.bx(x0,x1+.1,11.8,14.1,0,.28,name?BR2:CREAM,name?'brick':'plain').bx(x0,x1+.1,11.7,11.9,0,.34,CREAM).bx(x0-.1,x1+.25,13.95,14.35,0,.5,CREAM).bx(x0-.1,x1+.3,14.35,14.6,0,.62,'#bdb49e');for(let x=x0+w;x<x1-.5;x+=w)f.bx(x-.3,x+.3,13.65,13.95,.2,.5,CREAM);
     for(let i=0;i<n;i++){const x=x0+(i+.5)*w;rows.forEach(([y,h,tall])=>{board(f,x,y,2.2,h,BR);lint(f,x,y+h+.08,2.9,CREAM,.34,.2);sill(f,x,y,2.8,CREAM,.2);if(tall){f.bx(x-1.1,x+1.1,y+h+.55,y+h+.98,0,.06,DARK,'corr');lint(f,x,y+h+1.04,2.9,CREAM,.28,.2);f.bx(x-1.1,x+1.1,y-1.05,y-.42,0,.06,i%3?PALE:DARK,'corr');sill(f,x,y-1.1,2.8,CREAM,.16);}});if(i%2)pipe(f,x0+(i+1)*w-.2,11.2,'#6d2f28',.42);}};
   // Elder Place: loading platform, then the sheeted windows of the addition with the big lettering
   {const f=F([446.1,573.1],[407.1,579.9]),w=f.L/8;old(f,0,8,w,[[5.6,2.3],[9,1.5,1]],1);text(f,'GOLDSBROUGH MORT AND COMPANY LIMITED',f.L/2,13,.32,f.L*.94,1.05,'#d3bfa8',{font:'900 '});
    f.bx(0,f.L,0,1,0,2.05,'#8f5542','brick').bx(-.02,f.L+.02,1,1.14,0,2.12,'#8b867c','board');for(let i=0;i<8;i++){const x=(i+.5)*w;if(i%3===1){f.bx(x-1.2,x+1.2,1.14,4.2,0,.08,'#54606a','corr');lint(f,x,4.2,3,CREAM);}else{win(f,x,2.6,1.9,1.6,4,3,'#cfd0c8',0,'#2a3136','plain');lint(f,x,4.25,2.6,CREAM);}}bills(f,.8,f.L-.8,1.05,.27);
    // a tag on the parapet
    f.bx(1,f.L-1,14.75,16.5,0,.03,'#a9afba');if(!small)for(let i=0;i<9;i++){const u=1.6+i*(f.L-4.5)/9,e=2+rnd(i+400)*1.6;f.bx(u,u+e,14.85+rnd(i+410)*.3,16.1+rnd(i+420)*.35,.03,.04,i%3?'#c9ced6':'#7f889b').bx(u+e*.3,u+e*.5,15.2,15.75,.04,.05,'#59606f');}
    const g=F([511.6,580.9],[446.1,573.1]),L=g.L,n=11,v=L/n;for(let i=0;i<n;i++)for(const s of[-1,1]){const x=(i+.5)*v+s*v*.23;board(g,x,6,1.9,1.7);board(g,x,9,1.9,1.7);if(rnd(i*2+s)<.8)board(g,x,2.4,1.9,1.9);}
    for(let i=1;i<n;i+=2){pipe(g,i*v,11.2,'#6d2f28',.12);}g.bx(0,L,0,1,0,1.9,'#8f5542','brick').bx(0,L,1,1.14,0,1.98,'#8b867c').bx(3,L*.72,1.14,3.1,1.7,1.76,'#26292c','corr');g.bx(0,L,5.05,5.17,1.75,1.85,'#4a2b26');for(let i=0;i<=n;i++)g.rod([Math.min(L-.1,i*v+.1),7.2,.05],[Math.min(L-.1,i*v+.1),5.1,1.8],.045,'#4a2b26',5);bills(g,L*.75,L-1,1.05,.12);
    text(g,'WOOL STORE',L*.42,13.1,.1,12.5,1.35,'#22314a',{font:'900 '});light(f,f.L/2,4.8,1.6,7);light(g,L/2,4.8,1.6,7);}
   // Goldsbrough Street: five bays, narrow windows, and the tall opening where a covered bridge crossed to the south store
   {const f=F([407.1,579.9],[420.5,658.3]),w=f.L/5;for(let i=0;i<=5;i++){const x=Math.min(f.L-.6,Math.max(.6,i*w));f.bx(x-.6,x+.6,0,15.6,0,.48,BR,'brick');}
    for(let i=0;i<5;i++){const c=(i+.5)*w;f.bx(i*w+.6,(i+1)*w-.6,8.35,8.65,0,.1,CREAM);for(let k=0;k<3;k++){const x=c+(k-1)*w*.29;if(i===2&&k===1)continue;board(f,x,5.9,1.45,2.1,BR);sill(f,x,5.85,1.7,CREAM,.12);board(f,x,10,1.45,1.9,BR);lint(f,x,12,1.8,CREAM,.26,.12);sill(f,x,9.9,1.8,CREAM,.12);f.bx(x-.72,x+.72,9,9.5,0,.06,k?DARK:PALE,'corr');
       if(k===1&&i!==0&&i!==4){f.bx(x-1.3,x+1.3,0,3.9,0,.08,'#7d8488','corr').bx(x-1.7,x+1.7,3.9,4.3,0,.2,CREAM).bx(x-.04,x+.04,0,3.9,.08,.1,DK);}else{win(f,x,2.2,1.4,1.7,3,3,'#cfd0c8',0,'#2a3136','plain');lint(f,x,3.95,1.9,CREAM,.3,.14);}}bills(f,i*w+.7,(i+1)*w-.7,0,.02);}
    const c=f.L/2;f.bx(c-2.2,c+2.2,5.1,14.4,0,.22,'#b9b3a4').bx(c-1.7,c+1.7,5.5,14,.22,.26,'#a7aba6','corr');for(const y of[7.4,9.1,10.9,12.4])f.bx(c-1.7,c+1.7,y,y+.16,.26,.36,DK);}
   // Cantonment Street: tall ground floor under a rusty canopy
   {const f=F([420.5,658.3],[522.2,640.5]),L=f.L,w=5.95,x1=8*w;old(f,0,8,w,[[7.7,2.5,1]]);
    const n=9,v=(L-x1)/n;for(let i=0;i<n;i++)for(const s of[-1,1]){const x=x1+(i+.5)*v+s*v*.23;board(f,x,6.9,2,1.7);f.bx(x-1.15,x+1.15,3.7,4.7,0,.08,DARK,'corr');}for(let i=1;i<n;i+=1){let x=x1+i*v;for(const[p,q]of BREAKS)if(x>p-.3&&x<q+.3)x=x-p<q-x?p-.4:q+.4;pipe(f,x,10,'#4e4a44',.12);} // clear of the doorways
    for(let i=0;i<8;i++){const x=(i+.5)*w;f.bx(x-1.2,x+1.2,3.7,4.7,0,.08,DARK,'corr');if(i===1||i===4)f.bx(x-1.7,x+1.7,0,4.9,0,.12,'#31353a').bx(x-1.5,x+1.5,.1,4.7,.12,.15,'#5c5f62','corr');}
    for(let i=0;i<8;i++)if(i!==1&&i!==4&&i!==6)bills(f,i*w+.7,(i+1)*w-.7,.9,.02);bills(f,x1+.5,L-.6,.9,.02);makeLedge(f,small); // the ledge the skateboarders fought for (skaters.js)
    // the old entrance, with its curved pediment
    {const x=6.5*w,k=['#26304a','#3b4760'];f.bx(x-1.75,x+1.75,.49,3.1,.02,.12,'#191c22').bx(x-1.95,x+1.95,3.1,3.42,0,.3,CREAM);f.ext(Array.from({length:13},(_,i)=>{const a=Math.PI*(1-i/12);return[x+Math.cos(a)*1.25,3.42+Math.sin(a)*.5];}),0,.22,CREAM);for(const[a,c]of[[-1.55,-.95],[-.8,.45],[.6,1.5]])f.bx(x+a,x+c,.95,2.85,.12,.16,k[0]).bx(x+a+.1,x+c-.1,1.4,2.75,.16,.18,'#3c4247');}
    let d=2.6;for(;d>.7;d-=.2){let ok=true;for(let i=0;i<=40&&ok;i++){const p=new THREE.Vector3(L*i/40,0,d+.1).applyMatrix4(f.m);ok=!nearRoad(p.x,p.z,.3);}if(ok)break;}
    if(d>.7){f.bx(-.1,L-1.5,5.2,5.32,0,d,'#8e7f76','corr').bx(-.15,L-1.4,5.05,5.45,d,d+.09,'#c3b9a8');for(let x=1;x<L-1.5;x+=w)f.beam([x,4.2,.1],[x,5.15,d-.2],.09,'#7a3f2c',.14);}
    for(const x of[12,36,60,84])light(f,x,4.7,1.2,7);}
   done('Elders Wool Stores');}

  /* ================= Heirloom by Match, the Dalgety Wool Stores of 1922 ================= */
  {const P=[[895,540],[903,598],[905,610],[907,609],[910,630],[820,647],[813,609],[825,607],[815,554]],W=offset(P,-.78),T=16.4,HI=18.8;b.prism(W,0,T,BR,'brick');const S=[-.766,.643],QA=W[4],QB=W[5],vq=p=>p[0]*S[0]+p[1]*S[1],s=(vq(QB)-vq(QA))/11;
   saw(W,T,HI,s,S,vq(QA),{roof:'#b4c3cc',side:BR,tint:.04,rake:1});
   // two lines of light wells cut through the roof, open to the sky under beams
   {const f=F([894.3,541.2],[815.8,554.5]),U=(x,z)=>{const v=new THREE.Vector3(x,0,z).applyMatrix4(f.m);return[v.x,v.z];};for(const d of[-29,-61])for(let k=0;k<10;k++){const u=4+k*8.1,a=[U(u,d+2.4),U(u+5.2,d+2.4),U(u+5.2,d-2.4),U(u,d-2.4)];if(!a.every(p=>inPoly(p[0],p[1],W.flat())))continue;b.prism(a,T+.4,HI+.12,'#2b3034','dark');const q=f.sub(u,0,d);for(let i=0;i<(small?3:7);i++)q.bx(0,5.2,HI+.14,HI+.24,-2.3+i*(small?2:.75),-2.18+i*(small?2:.75),'#c9cfd2');for(const x of[0,5.05])q.bx(x,x+.15,HI,HI+.3,-2.4,2.4,'#c9cfd2');}}
   // plant on the roof
   if(!small)for(let i=0;i<34;i++){const x=822+rnd(i+200)*78,z=556+rnd(i+300)*74;if(inPoly(x,z,offset(P,-4).flat()))b.sub(x,HI-.9,z,.17).bx(-1.1,1.1,0,1.2,-.35,.35,'#c4cdd2');}
   // straight parapets on every side but Queen Victoria Street
   W.forEach((p,i)=>{if(i===4)return;const f=F(W[(i+1)%W.length],p),t=i===8?20.4:i<4?19.6:19;f.bx(0,f.L,T-.2,t,-.38,0,BR,'brick').bx(-.04,f.L+.04,t,t+.18,-.46,.08,WH);});
   /* Beach Street: twenty bays between tall piers. Four of them rise as pavilions through a white frieze that says WOOL STORE */
   {const f=F(W[0],W[8]),L=f.L,n=20,w=L/n,pav=[4,9,14,19],box=[0,2,6,8,10,12,16,18],door=[3,4,8,9,12,13,16,18,19],mid=i=>(i+.5)*w;
    for(let i=0;i<=n;i++){const x=Math.min(L-.6,Math.max(.6,i*w));if(i===7){f.bx(x-.68,x+.68,5.7,15.9,0,.42,BR,'brick').bx(x-.42,x+.42,5.7,15.9,.42,.54,BR,'brick');continue;}f.bx(x-.68,x+.68,0,15.9,0,.42,BR,'brick').bx(x-.42,x+.42,2,15.9,.42,.54,BR,'brick').bx(x-.78,x+.78,0,1.3,.4,.5,BR2,'brick');}
    for(let i=0;i<n;i++){const x=mid(i),g=i===6||i===7;
      win(f,x,11.4,2.2,2.3);lint(f,x,13.75,2.6);sill(f,x,11.38,2.6);f.bx(x-1.3,x+1.3,10.32,10.95,0,.1,MAR);win(f,x,7.5,2.2,2.35);lint(f,x,9.92,2.6);sill(f,x,7.48,2.6);
      if(g){}else if(door.includes(i)){f.bx(x-1.28,x+1.28,0,3.1,0,.1,'#7f868a').bx(x-1,x+1,.05,2.3,.1,.14,DK);if(!small)for(let k=-4;k<=4;k++)f.bx(x+k*.22-.03,x+k*.22+.03,.1,2.25,.14,.17,'#454b50');win(f,x,3.5,2.2,1.9,3,1);lint(f,x,3.12,2.7,WH,.32,.3);lint(f,x,5.45,2.6);}
      else{win(f,x,2.6,2.2,2.8,3,2);lint(f,x,5.45,2.6);sill(f,x,2.58,2.6);sill(f,x,1.6,2.9,WH,.42);}
      if(box.includes(i)){f.bx(x-1.35,x+1.35,14.45,17.35,0,.95,MAR);win(f,x,14.75,2.2,2.3,3,2,'#7a3033',.95);}
      else{f.open(x,14.4,2,.95,'round',{s:BR2,sm:'brick',sw:.34,sd:.12,bars:[2,0],f:MAR,sill:0});lint(f,x,14.18,2.5,WH,.22,.2);const y=pav.includes(i)?17.6:16.35;f.ext([[x-.2,y-.95],[x+.2,y-.95],[x+.34,y+.05],[x-.34,y+.05]],.1,.42,WH);f.bx(x-1.75,x+1.75,y,y+.24,0,.66,WH).bx(x-1.95,x+1.95,y+.24,y+.52,0,.86,WH);}
      if(i%2)pipe(f,(i+1)*w-.45>L-.5?L-.9:(i+1)*w-.45,14.2,MAR,.6);}
    for(const i of pav){const x=mid(i),x0=x-w/2-.35,x1=Math.min(L,x+w/2+.35);f.bx(x0,x1,16,20.9,0,.36,BR,'brick').bx(x-1.5,Math.min(L+.02,x+1.5),20.2,20.5,.3,.62,WH).bx(x-1.75,Math.min(L+.05,x+1.75),20.5,20.8,.3,.8,WH);f.bx(x0,x1,15.75,16.05,0,.58,WH);}
    // the frieze, broken by the pavilions
    [[0,4],[5,9],[10,14],[15,19]].forEach(([p,q],k)=>{const x0=p*w+(p?.35:.05),x1=q*w-.35;f.bx(x0,x1,16.6,19.1,0,.2,WH).bx(x0,x1,19.1,19.25,0,.3,WH);if(k&1)for(const[z,c]of[[.22,'#b9b7ae'],[.25,'#fbfaf5']])text(f,k===1?'WOOL':'STORE',(x0+x1)/2+(z<.23?.07:0),18.28-(z<.23?.07:0),z,k===1?9.6:11.9,2.1,c,{font:'900 '});});
    // the way in: a white hood across two bays, a glass balcony, and the ramp down to the parking
    {const x0=6*w+.7,x1=8*w-.7;f.bx(x0,x1,.02,5.6,0,.03,'#15181a','dark').bx(x0,x1,4.3,5.7,.03,.12,'#efeee9').bx(x0+.2,x1-.2,2.7,3.9,.03,.08,'#9db6bb','glass').bx(x0,x1,2.35,2.7,.03,.12,'#e6e5df').bx(x0,x0+1.9,0,2.35,.03,.08,'#d9d8d2').bx(x0+2.1,x1-.4,2.1,2.2,.03,.08,'#e9b45a','glass');text(f,'HEIRLOOM',(x0+x1)/2-.7,5.15,.14,4.2,.62,'#3a3c3e');text(f,'BY MATCH',(x0+x1)/2-.7,4.62,.14,2.2,.3,'#3a3c3e');light(f,(x0+x1)/2,2.2,.8,8);light(f,(x0+x1)/2,5.2,1.6,7);}
    for(const i of[1,4,10,13,17])light(f,mid(i),2.8,1,6);
    f.bx(0,L,20.35,20.6,-.4,.14,'#cfc7b8');}
   /* Queen Victoria Street: two bays to each tooth of the roof. The top floor, in paler brick, stands back behind the piers */
   {const f=F(W[5],W[4]),L=f.L,n=22,w=L/n,PB='#c98a75';f.bx(0,L,11.5,T,0,.05,PB,'brick');for(let i=0;i<=n;i++){const x=Math.min(L-.62,Math.max(.62,i*w));f.bx(x-.62,x+.62,0,11.3,0,.44,BR,'brick').bx(x-.7,x+.7,11.3,11.55,0,.52,WH).bx(x-.72,x+.72,0,2.1,.4,.5,BR2,'brick');if(i%2===0&&i)pipe(f,Math.min(L-.3,x),15.7,MAR,.58);}
    for(let i=0;i<n;i++){const x=(i+.5)*w,dock=i%7===4;f.bx(x-1.35,x+1.35,11.05,11.32,0,.4,WH);win(f,x,8,2.3,2.5);sill(f,x,7.98,2.7);f.bx(x-1.3,x+1.3,6.95,7.62,0,.1,MAR);lint(f,x,6.6,2.7);
      if(dock){f.bx(x-1.5,x+1.5,.3,3.1,0,.2,'#6f7678').bx(x-1.55,x+1.55,.12,.32,0,.5,WH);win(f,x,3.5,2.3,1,3,1);lint(f,x,4.6,2.9,WH,.36,.42);win(f,x,5.1,2.3,1.4,3,1);}else{win(f,x,3.6,2.3,2.95);sill(f,x,3.58,2.8,WH,.4);sill(f,x,2.5,3,WH,.44);f.bx(x-1.25,x+1.25,.35,.85,0,.12,'#5b6062','board');sill(f,x,1.2,2.9,WH,.4);}
      if(i%2)win(f,x,13,2.1,2.3,3,2,MAR,.05);else{f.bx(x-1.15,x+1.15,13,15.3,.05,.08,'#1d2225','dark');f.bx(x-1.15,x+1.15,13.95,14.02,.08,.14,MAR);}sill(f,x,12.95,2.6,WH,.3);f.bx(x-1.2,x+1.2,11.9,12.5,.05,.1,MAR);}
    for(let i=1;i<n;i+=3)light(f,(i+.5)*w,3,1,6);}
   // the side towards James Street: white panels over brick, white boards along the foot. The south side the same
   for(const[p,q,g]of[[1,0,0],[4,3,1],[2,1,1]]){const f=F(W[p],W[q]),L=f.L;f.bx(1.3,L-.6,17,19.3,0,.08,WH);f.bx(0,L,11.3,11.6,0,.12,WH);if(g)f.bx(0,L,.0,4.2,0,.1,'#eceae4','corr');for(let x=.5;x<L;x+=7.2)f.bx(x-.4,x+.4,g?4.2:0,17,0,.16,BR,'brick');}
   {const f=F(W[8],W[7]);f.bx(.4,f.L-.4,16.7,18.7,0,.08,WH);for(let x=.6;x<f.L;x+=7.4)f.bx(x-.45,x+.45,0,16.7,0,.2,BR,'brick');for(let x=4;x<f.L-2;x+=7.4)win(f,x,12.4,1.6,1.8,3,2);const g=F(W[6],W[5]);g.bx(.4,g.L-.4,16.7,18.7,0,.08,WH);for(let x=.6;x<g.L;x+=7.4)g.bx(x-.45,x+.45,0,16.7,0,.2,BR,'brick');}
   done('Heirloom, Dalgety Wool Stores');}

  /* ================= Somersault, 57 Beach Street: the brick front of Dalgety's single-storey store, with apartments set back above it ================= */
  {const W=offset([[926,528],[931,559],[935,580],[903.2,586.6],[895.2,538.3],[910.2,533.6]],-.6),G='#d9dcda',E=6.6;b.prism(W,0,E-.4,BR,'brick');W.forEach((p,i)=>{const f=F(W[(i+1)%6],p);f.bx(0,f.L,E-.4,E+.2,-.35,0,BR,'brick').bx(0,f.L,E+.2,E+.32,-.4,.05,'#8f4a37');});
   const U=[[924,536],[929.4,560],[932.8,578.6],[905,584],[898,543.6]];b.prism(U,E-.4,12.4,G);b.prism(U,12.4,12.7,'#c6c3bd','plain',.5);
   const fronts=[[W[0],W[5],3],[W[5],W[4],4]];for(const[p,q,n]of fronts){const f=F(p,q),w=f.L/n;for(let i=0;i<=n;i++){const x=Math.min(f.L-.55,Math.max(.55,i*w));f.bx(x-.62,x+.62,0,E-.3,0,.42,BR,'brick').bx(x-.4,x+.4,.9,E-.8,.42,.54,BR,'brick');}
     for(let i=0;i<n;i++){const x=(i+.5)*w,way=n===3?i===1:i===0;lint(f,x,5.35,2.9);if(way){win(f,x,3.7,2.5,1.6,4,1);lint(f,x,3.3,3,WH,.4,.3);f.bx(x-1.35,x+1.35,0,3.3,0,.08,'#171a1c','dark');for(let k=-6;k<=6;k++)f.bx(x+k*.2-.025,x+k*.2+.025,.1,2.1,.1,.14,'#5c2a2a');f.bx(x-1.3,x+1.3,2.05,2.15,.1,.16,'#8a3a35');light(f,x,3,1,6);}else{win(f,x,2.4,2.5,2.9,4,2);sill(f,x,2.38,3);sill(f,x,1.5,3,WH,.36);}}
     if(n===3){f.bx(f.L-1.15,f.L-.05,2.3,3.2,.55,.6,'#dcdcd8');text(f,'57',f.L-.6,2.95,.62,.5,.32,'#4a4c4e');}}
   const f=F(U[0],U[4]),L=f.L;for(const y of[E-.1,9.3]){f.bx(.3,L-.3,y,y+.22,0,2.2,'#e9ebe9').bx(.3,L-.3,y+.3,y+1.25,2.14,2.18,'#a9c4c8','glass').bx(.3,L-.3,y+1.25,y+1.31,2.12,2.2,'#c5cacb');for(let x=1.5;x<L-2.5;x+=4.4)f.bx(x,x+2.8,y+.25,y+2.5,.02,.08,'#4d6471','glass');}f.bx(0,L,12.3,12.6,0,2.5,'#eef0ee');
   ['#a89a5e','#4b5a72','#7d2f33','#2f6f66','#a89a5e'].forEach((c,i)=>{const x=2.2+i*(L-5)/4,y=i%2?E+.1:9.4;for(let k=0;k<(small?4:9);k++){const u=x+k*(small?.5:.22);f.bx(u-.04,u+.04,y,y+2.8,2.2,2.32,c);}});
   done('Somersault');}

  /* ================= The Mantle: H.V. McKay's Sunshine Harvester warehouse of 1923, and the apartments behind it ================= */
  {const PW='#eceae6',GY2='#c4c4bd',RF='#bccdb6',W=offset([[989.9,528],[993,549],[931,559],[926,528],[955,524]],-.5),E=5;b.prism(W,0,E,GY2);
   saw(offset(W,-.4),E-.3,E+1.5,8.2,[-.987,.16],-937.4,{roof:RF,side:'#d5dbd0',sm:'corr',tint:.02,trim:'#dfe6da',glass:'#3f4c50',gm:'plain'});
   W.forEach((p,i)=>{const f=F(W[(i+1)%5],p);f.bx(0,f.L,E,E+.5,-.3,0,i>1?PW:GY2).bx(-.05,f.L+.05,E+.5,E+.62,-.36,.08,i>1?'#d8d6d0':'#aebba6');});
   const pier=(f,x,h)=>f.bx(x-.5,x+.5,0,h,0,.34,PW).bx(x-.6,x+.6,h,h+.16,-.1,.44,'#d8d6d0'),lamp=(f,x)=>{f.bx(x-.04,x+.04,2.9,3.2,.02,.36,DK).cyl(x,3.1,.36,.1,.42,'#f3ecd8',.17,8,'glass').cyl(x,3.52,.36,.19,.2,DK,.03,8);light(f,x,3.2,.6,5);};
   const flower=(f,x,y,r)=>{for(let i=0;i<(small?8:14);i++){const a=i/(small?8:14)*Math.PI*2;f.beam([x+Math.cos(a)*r*.4,y+Math.sin(a)*r*.4,.03],[x+Math.cos(a)*r,y+Math.sin(a)*r,.03],.02,i%2?'#e2b32c':'#cf9a22',r*.26);}f.put(new THREE.CylinderGeometry(r*.5,r*.5,.04,14).rotateX(Math.PI/2).translate(x,y,.05),'#4a3423');};
   const raised=(f,a,c,col)=>{const w=c-a;f.ext([[a+.4,E-.1],[c-.4,E-.1],[c-.4,E+1.75],[c-1.2,E+1.75],[c-1.2,E+2.05],[c-1.9,E+2.05],[c-1.9,E+2.3],[a+1.9,E+2.3],[a+1.9,E+2.05],[a+1.2,E+2.05],[a+1.2,E+1.75],[a+.4,E+1.75]],-.12,.3,col);f.bx(a+1.9,c-1.9,E+2.3,E+2.4,-.16,.24,'#d8d6d0').bx(a+.5,c-.5,E-.2,E-.08,0,.24,'#dddbd5');for(const u of[.28,.5,.72])f.rod([a+w*u,E+2.35,.1],[a+w*u,E+2.45,.75],.025,DK,5).cyl(a+w*u,E+2.3,.75,.14,.16,DK,.06,8);};
   const tall=(f,x,w=1.7)=>{f.bx(x-w/2,x+w/2,.9,4,.05,.09,GL).bx(x-w/2,x+w/2,2.9,3,.09,.12,DK).bx(x-.03,x+.03,.9,4,.09,.12,DK).bx(x-w/2-.06,x+w/2+.06,.8,.92,0,.16,PW);},roller=(f,x,w,c)=>f.bx(x-w/2-.15,x+w/2+.15,0,4.15,0,.08,'#d6d4ce').bx(x-w/2,x+w/2,0,4,.08,.12,c,'board');
   {const f=F(W[0],W[4]),n=5,w=f.L/n,X=i=>(i+.5)*w;f.bx(0,f.L,0,E,0,.02,PW);for(let i=0;i<=n;i++)pier(f,Math.min(f.L-.5,Math.max(.5,i*w)),i===1||i===2||i>=4?6.75:5.75);
    tall(f,X(0));raised(f,w,2*w,PW);f.bx(X(1)-.9,X(1)+.9,0,3.4,0,.05,DK).bx(X(1)-.75,X(1)+.75,.05,3.3,.05,.08,GL);for(let k=-3;k<=3;k++)f.bx(X(1)+k*.24-.02,X(1)+k*.24+.02,.05,3.3,.08,.12,'#15181a');lamp(f,X(1)-1.7);lamp(f,X(1)+1.7);
    roller(f,X(2),4.2,'#6e2226');tall(f,X(3)+.6);flower(f,X(3)-1.3,1.3,.6);flower(f,X(3)+2.2,1.1,.62);
    raised(f,4*w,5*w,'#d5b93c');text(f,'THE',X(4)-.9,E+1.85,.21,1.1,.5,'#33312c',{font:'italic 700 '});text(f,'SUNSHINE',X(4),E+1.15,.21,3.6,.95,'#33312c',{font:'900 '});text(f,'HARVESTER WORKS',X(4),E+.4,.21,3.2,.34,'#33312c');for(const s of[-1,1])for(const k of[-1,0,1])f.beam([X(4)+s*2.05,E+1.15+k*.16,.2],[X(4)+s*2.55,E+1.15+k*.36,.2],.02,'#33312c',.05);
    {const x=X(4);f.bx(x-2,x+2,0,3.7,0,.04,'#20262a').bx(x-1.85,x+1.85,.1,3.55,.04,.07,GL).bx(x-.95,x+.35,.1,2.35,.07,.12,'#dfbd35').bx(x-.32,x-.28,.1,2.35,.12,.14,'#3a3626').bx(x-1.85,x+1.85,2.4,2.5,.07,.12,DK);for(const u of[-.95,.35])f.bx(x+u-.03,x+u+.03,.1,3.55,.07,.12,DK);lamp(f,x-2.5);lamp(f,x+2.5);flower(f,x+2.45,1.2,.55);}
    for(let i=0;i<n;i++)f.cyl(Math.min(f.L-1.2,i*w+.72),0,.14,.07,4.7,PW,.07,6);}
   {const f=F(W[4],W[3]),n=4,w=f.L/n,X=i=>(i+.5)*w;f.bx(0,f.L,0,E,0,.02,PW);for(let i=1;i<=n;i++)pier(f,Math.min(f.L-.5,i*w),i===2||i===3?6.75:5.75);
    tall(f,X(0)+.7);flower(f,X(0)-1.5,1.8,.6);flower(f,.9,.95,.5);roller(f,X(1),4.4,'#8d9698');raised(f,2*w,3*w,PW);f.bx(X(2)-.5,X(2)+.5,0,3.5,0,.05,DK).bx(X(2)-.4,X(2)+.4,.05,3.4,.05,.08,GL);f.bx(X(2)-2.2,X(2)-1.4,1.3,2.5,0,.04,'#caa23a');lamp(f,X(2)-1.2);lamp(f,X(2)+1.2);tall(f,X(3)-1.3,1.2);tall(f,X(3)+1.3,1.2);}
   {const f=F(W[1],W[0]),L=f.L,n=5,w=L/n;for(let i=0;i<=n;i++){const x=Math.min(L-.4,Math.max(.4,i*w));f.bx(x-.35,x+.35,0,5.7,0,.26,'#b7b8b1');}for(let i=0;i<n;i++)if(i!==1)f.bx((i+.5)*w-1.05,(i+.5)*w+1.05,1.5,3.6,.02,.08,'#262c30','glass').bx((i+.5)*w-.03,(i+.5)*w+.03,1.5,3.6,.08,.11,DK);}
   done('The Mantle');
   // the apartments: two storeys on James Street, a green saw-tooth roof behind
   const V=offset([[995.3,560.5],[997.5,574.1],[947,582.1],[936,584],[931,559],[993,549]],-.5),H=8.4;b.prism(V,0,H,GY2);V.forEach((p,i)=>{const f=F(V[(i+1)%6],p);f.bx(0,f.L,H,H+.5,-.3,0,GY2).bx(-.05,f.L+.05,H+.5,H+.62,-.36,.08,'#aebba6');});
   const m=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],A=m(V[4],V[3],.46),B=m(V[0],V[1],.12);saw([V[5],V[0],B,A,V[4]],H-.2,H+1.7,4.4,[-.987,.16],0,{roof:RF,side:'#d5dbd0',sm:'corr',trim:'#dfe6da',glass:'#3f4c50',gm:'plain'});
   {const f=F(m(A,V[3],.02),m(B,V[1],.02)),L=f.L,d=12.2;f.sub(0,0,0).gable(.2,L-.4,.2,d-.2,H+.1,2.2,RF,{ov:0,wall:'#e9ebe4',wm:'board',fascia:'#aebba6'});}
   {const f=F(V[1],V[5]);const L=f.L,n=3,w=L/n;f.bx(0,L,0,H,-.3,.02,GY2);for(let i=0;i<=n;i++){const x=Math.min(L-.5,Math.max(.5,i*w));f.bx(x-.45,x+.45,0,H+.6,0,.32,GY2).bx(x-.55,x+.55,H+.6,H+.74,-.1,.4,'#aebba6');}for(let i=0;i<n;i++)for(const s of[-1,1]){const x=(i+.5)*w+s*w*.23;win(f,x,5.3,2,1.7,4,2,'#f4f4f0',.03,'#5a6870');f.bx(x-1.15,x+1.15,5.1,5.26,0,.2,'#b7b8b1');}f.bx(2.2*w,2.9*w,0,3.7,.02,.05,'#1c2022','dark').bx(2.35*w,2.9*w,.1,3.4,.05,.08,'#7b8183','board');light(f,2.55*w,3.4,.9,6);}
   {const f=F(V[3],V[1]);for(let x=3;x<f.L-2;x+=5.2)win(f,x,5.4,1.8,1.6,3,2,'#f4f4f0',0,'#5a6870');}
   done('The Mantle apartments');}
}
