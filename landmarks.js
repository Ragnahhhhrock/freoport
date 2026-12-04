/* Freoport landmark models: Fremantle town. Hand-built 3D models that replace the plain OSM extrusions
   for named landmarks. Loaded after the main script; uses its drawing primitives (box, cyl, polyP, wall,
   windows, line3, lamp, withFrame, faces, shade, kN, wallK, drawRoof) and BLD / LAYERS / lay / inV / depth.
   Dimensions are estimates from public descriptions and photos. */
const LMK3D=(function(){
const PI=Math.PI,hyp=Math.hypot;
const L3=[];            /* static landmarks (drawn inside the cached city layers) */
const labels=[];        /* [text,x,y,z] */
const jumps=[];         /* [menu name,x,y,zoom] */

/* ---------- footprint -> oriented rectangle ---------- */
function orient(b){
  let best=0,ang=0;const p=b.p,n=p.length;
  for(let i=0;i<n;i++){const q=p[(i+1)%n],d=hyp(q[0]-p[i][0],q[1]-p[i][1]);if(d>best){best=d;ang=Math.atan2(q[1]-p[i][1],q[0]-p[i][0]);}}
  for(let pass=0;pass<2;pass++){
    const c=Math.cos(ang),s=Math.sin(ang);let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;
    p.forEach(q=>{const dx=q[0]-b.cx,dy=q[1]-b.cy,lx=dx*c+dy*s,ly=-dx*s+dy*c;a0=Math.min(a0,lx);a1=Math.max(a1,lx);b0=Math.min(b0,ly);b1=Math.max(b1,ly);});
    const w=a1-a0,h=b1-b0;
    if(w<h&&pass===0){ang+=PI/2;continue;}
    const mx=(a0+a1)/2,my=(b0+b1)/2;
    return{ox:b.cx+mx*c-my*s,oy:b.cy+mx*s+my*c,a:ang,w,h};
  }
}
const fsign=(o,tx,ty)=>((tx-o.ox)*Math.cos(o.a)+(ty-o.oy)*Math.sin(o.a))>=0?1:-1;
/* ---------- keep every hand-built model inside its own boundary ----------
   Landmark models are drawn as an oriented rectangle. OSM footprints are not rectangles, so the bounding rectangle of an L-shaped or
   angled footprint used to spill over roads, the rail line and the water. fitRect() shrinks the rectangle until it sits wholly inside the
   (already road/rail/water-clipped) footprint, and clearOver() trims verandahs, awnings and decks so they stop at the kerb or the quay edge. */
let VO=2.6; /* verandah overhang for the model being drawn */
const onGround=(x,y)=>{
  if(LAYERS.mole.some(m=>m.closed&&inPoly(x,y,m.f))||LAYERS.pier.some(m=>m.closed&&inPoly(x,y,m.f)))return true;
  return inPoly(x,y,LAND.f)&&!LAYERS.water.some(w=>inPoly(x,y,w.f));};
const clearAt=(x,y)=>onGround(x,y)&&!nearRoad(x,y,.9);
function fitRect(b,o){
  const c=Math.cos(o.a),s=Math.sin(o.a),W=(lx,ly)=>[o.ox+lx*c-ly*s,o.oy+lx*s+ly*c];
  const inside=(R,e)=>{const x0=R.x0+e,x1=R.x1-e,y0=R.y0+e,y1=R.y1-e;
    const nx=Math.max(2,Math.ceil((x1-x0)/1.5)),ny=Math.max(2,Math.ceil((y1-y0)/1.5));
    for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){if(i>0&&i<nx&&j>0&&j<ny&&(i%2||j%2))continue;
      const q=W(x0+(x1-x0)*i/nx,y0+(y1-y0)*j/ny);if(!inPoly(q[0],q[1],b.f))return false;}return true;};
  let R={x0:-o.w/2,x1:o.w/2,y0:-o.h/2,y1:o.h/2};
  if(!inside(R,.1)){
    /* largest axis-aligned (in the model frame) rectangle wholly inside the footprint: occupancy grid + maximal-rectangle histogram scan */
    const st=.5,nx=Math.ceil(o.w/st),ny=Math.ceil(o.h/st),hgt=new Array(nx).fill(0);let best={a:0};
    for(let j=0;j<ny;j++){
      for(let i=0;i<nx;i++){let ok=true;
        for(const d of[[.12,.12],[.5,.5],[.88,.12],[.12,.88],[.88,.88]]){const q=W(R.x0+(i+d[0])*st,R.y0+(j+d[1])*st);if(!inPoly(q[0],q[1],b.f)){ok=false;break;}}
        hgt[i]=ok?hgt[i]+1:0;}
      const stack=[];
      for(let i=0;i<=nx;i++){const h=i<nx?hgt[i]:0;let start=i;
        while(stack.length&&stack[stack.length-1][1]>=h){const [si,sh]=stack.pop();const ar=(i-si)*sh;if(ar>best.a)best={a:ar,i0:si,i1:i,j0:j-sh+1,j1:j+1};start=si;}
        stack.push([start,h]);}
    }
    if(best.a>0){const Q={x0:R.x0+best.i0*st,x1:R.x0+best.i1*st,y0:R.y0+best.j0*st,y1:R.y0+best.j1*st};
      for(let pass=0;pass<5;pass++)['x0','x1','y0','y1'].forEach(k=>{const T=Object.assign({},Q);T[k]+=(k[1]==='0'?-.1:.1);if(inside(T,.1))Object.assign(Q,T);});
      R=Q;}
  }
  const mx=(R.x0+R.x1)/2,my=(R.y0+R.y1)/2,p=W(mx,my);
  o.ox=p[0];o.oy=p[1];o.w=Math.max(3,R.x1-R.x0);o.h=Math.max(3,R.y1-R.y0);return o;
}
function clearOver(o,max){ /* largest overhang <= max that stays on the ground and off the roads on all four sides */
  const c=Math.cos(o.a),s=Math.sin(o.a),W=(lx,ly)=>[o.ox+lx*c-ly*s,o.oy+lx*s+ly*c];
  for(let d=max;d>0;d-=.3){const x0=-o.w/2-d,x1=o.w/2+d,y0=-o.h/2-d,y1=o.h/2+d;let ok=true;
    const nx=Math.max(2,Math.ceil((x1-x0)/2)),ny=Math.max(2,Math.ceil((y1-y0)/2));
    for(let i=0;i<=nx&&ok;i++)for(const ly of[y0,y1]){const q=W(x0+(x1-x0)*i/nx,ly);if(!clearAt(q[0],q[1])){ok=false;break;}}
    for(let j=1;j<ny&&ok;j++)for(const lx of[x0,x1]){const q=W(lx,y0+(y1-y0)*j/ny);if(!clearAt(q[0],q[1])){ok=false;break;}}
    if(ok)return d;}
  return 0;
}
function clearReach(o,sg,max){ /* how far a deck can run out of the +x (sg>0) or -x wall before the quay edge or a road */
  const c=Math.cos(o.a),s=Math.sin(o.a),W=(lx,ly)=>[o.ox+lx*c-ly*s,o.oy+lx*s+ly*c];
  for(let d=max;d>0;d-=.5){let ok=true;for(let ly=-o.h/2+2;ly<=o.h/2-2+.01&&ok;ly+=2){const q=W(sg>0?o.w/2+d:-o.w/2-d,ly);if(!clearAt(q[0],q[1]))ok=false;}if(ok)return d;}
  return 0;
}
const rgbOf=c=>c;
const fnd=n=>BLD.filter(b=>b.n===n);

/* ---------- roof + spire helpers (local frame) ---------- */
function hip(x,y,w,h,z,rh,col){
  const v=faces(),mx=x+w/2,my=y+h/2,al=w>=h,i=Math.min(w,h)/2;
  const R1=al?[x+i,my,z+rh]:[mx,y+i,z+rh],R2=al?[x+w-i,my,z+rh]:[mx,y+h-i,z+rh];
  const S=[[x,y+h,z],[x+w,y+h,z],R2,R1],N=[[x,y,z],[x+w,y,z],R2,R1],E=[[x+w,y,z],[x+w,y+h,z],R2],Wf=[[x,y,z],[x,y+h,z],R1];
  const al2=al?[S,N,E,Wf]:[[[x,y+h,z],[x+w,y+h,z],R2],[[x,y,z],[x+w,y,z],R1],[[x+w,y,z],[x+w,y+h,z],R2,R1],[[x,y,z],[x,y+h,z],R2,R1]];
  const f=al?al2:al2;
  const ks=[kN(0,.8,.6),kN(0,-.8,.6),kN(.8,0,.6),kN(-.8,0,.6)];
  const pick=[v.S?0:1,v.E?2:3];
  pick.forEach(k=>polyP(f[k],shade(col,ks[k])));
}
function spire(cx,cy,r,z,hgt,col){
  const v=faces(),A=[cx,cy,z+hgt];
  const S=[[cx-r,cy+r,z],[cx+r,cy+r,z],A],N=[[cx-r,cy-r,z],[cx+r,cy-r,z],A],E=[[cx+r,cy-r,z],[cx+r,cy+r,z],A],Wf=[[cx-r,cy-r,z],[cx-r,cy+r,z],A];
  polyP(v.S?S:N,shade(col,v.S?kN(0,.8,.6):kN(0,-.8,.6)));polyP(v.E?E:Wf,shade(col,v.E?kN(.8,0,.6):kN(-.8,0,.6)));
  line3(cx,cy,z+hgt,cx,cy,z+hgt+hgt*.18,.7,'#c9a227');
}
function band(x,y,w,h,z0,z1,col){visWalls().forEach(f=>polyP(wall(f,x,y,w,h,0,(f==='S'||f==='N')?w:h,z0,z1),shade(col,wallK(f))));}
function slab(x,y,w,h,z0,z1,top,side){box(x,y,w,h,z1,top,side,false,z0);}
function posts(x,y,w,h,z,step,col){ /* verandah posts on the two visible walls */
  if(VO<.3)return;
  visWalls().forEach(f=>{const horiz=f==='S'||f==='N',n=Math.max(2,Math.round((horiz?w:h)/step));
    for(let i=0;i<=n;i++){const u=(horiz?w:h)*i/n;const px=horiz?x+u:(f==='E'?x+w+VO*.92:x-VO*.92),py=horiz?(f==='S'?y+h+VO*.92:y-VO*.92):y+u;line3(px,py,0,px,py,z,.8,col);}});
}
function verandah(x,y,w,h,z,col){
  if(VO<.3)return;
  visWalls().forEach(f=>{
    const q={S:[[x,y+h,z],[x+w,y+h,z],[x+w,y+h+VO,z-.7],[x,y+h+VO,z-.7]],N:[[x,y,z],[x+w,y,z],[x+w,y-VO,z-.7],[x,y-VO,z-.7]],
      E:[[x+w,y,z],[x+w,y+h,z],[x+w+VO,y+h,z-.7],[x+w+VO,y,z-.7]],W:[[x,y,z],[x,y+h,z],[x-VO,y+h,z-.7],[x-VO,y,z-.7]]}[f];
    polyP(q,shade(col,kN(NORM[f][0]*.4,NORM[f][1]*.4,.9)));});
}
function arches(x,y,w,h,z0,z1,n,col){
  visWalls().forEach(f=>{const span=(f==='S'||f==='N')?w:h,cw=span/n;for(let i=0;i<n;i++)polyP(wall(f,x,y,w,h,i*cw+cw*.25,i*cw+cw*.7,z0,z1),(env.lights>.35)?'#ffdc94':shade(col,wallK(f)+.05));});
}
const FINE=()=>cam.z>.45;

/* ---------- model drawers: fn(x,y,w,h,o,spec) in local coords ---------- */
const M={};
M.townhall=(x,y,w,h,o,s)=>{
  const sg=fsign(o,115+60,885),H=12,tw=8;
  box(x,y,w,h,H,'#8b6f5a','#e6d9b4');band(x,y,w,h,H-1.2,H,'#cdbb8c');
  hip(x+1.5,y+1.5,w-3,h-3,H,4.5,'#7b6552');
  if(FINE())windows(x,y,w,h,2.5,H-1.5,Math.max(4,Math.round(Math.max(w,h)/6)),2,7);
  const tx=sg>0?x+w-tw*.75:x-tw*.25,ty=y+h/2-tw/2;
  box(tx,ty,tw,tw,26,'#8b6f5a','#e8dcb8');band(tx,ty,tw,tw,25,26,'#cdbb8c');
  box(tx+1,ty+1,tw-2,tw-2,32,'#7b6552','#e2d4ac');
  const cx=tx+tw/2,cy=ty+tw/2;
  visWalls().forEach(f=>{const q=wall(f,tx+1,ty+1,tw-2,tw-2,1,tw-3,26.5,31.5);polyP(q,shade('#f4f1e6',wallK(f)+.15));});
  box(tx+1.6,ty+1.6,tw-3.2,tw-3.2,36,'#7b6552','#d9c99d',false,32);
  spire(cx,cy,tw/2-1.4,36,13,'#5b6b73');
  [[tx,ty],[tx+tw,ty],[tx,ty+tw],[tx+tw,ty+tw]].forEach(c=>line3(c[0],c[1],26,c[0],c[1],29,.8,'#d5c79b'));
  lamp(cx,cy,30,60,'warm',.5);
};
M.markets=(x,y,w,h,o,s)=>{
  const H=7.5;
  box(x,y,w,h,H,'#9b9fa2','#b8654a');band(x,y,w,h,H-1,H,'#e3d6b4');
  if(FINE())arches(x,y,w,h,1.5,5.8,Math.max(6,Math.round(Math.max(w,h)/5)),'#4b3a34');
  hip(x+1,y+1,w-2,h-2,H,3.4,'#7f8d86');
  const al=w>=h;
  if(al)box(x+w*.12,y+h/2-3,w*.76,6,H+5.2,'#8f9d96','#a5a9ab',false,H+2.4);else box(x+w/2-3,y+h*.12,6,h*.76,H+5.2,'#8f9d96','#a5a9ab',false,H+2.4);
  /* gabled end parapets */
  [0,1].forEach(k=>{const gx=al?(k?x+w-.8:x):x+w/2-5,gy=al?y+h/2-5:(k?y+h-.8:y);polyP(al?[[gx,gy,H],[gx,gy+10,H],[gx,gy+5,H+3.4]]:[[gx,gy,H],[gx+10,gy,H],[gx+5,gy,H+3.4]],shade('#e3d6b4',kN(al?(k?1:-1):0,al?0:(k?1:-1),.2)));});
  lamp(x+w/2,y+h/2,H+6,70,'warm',.4);
};
M.civic=(x,y,w,h,o,s)=>{
  const H=9;
  box(x,y,w,h,H,'#a2b394','#cdb894');
  if(FINE())windows(x,y,w,h,1.5,H-1,Math.max(6,Math.round(w/4)),2,3);
  const ux=x+w*.18,uw=w*.5,uy=y+h*.18,uh=h*.64;
  box(ux,uy,uw,uh,H+7,'#aab3ac','#d8c7a2',true,H);
  if(FINE()){windows(ux,uy,uw,uh,H+1,H+6,Math.max(5,Math.round(uw/4)),1,5);
    visWalls().forEach(f=>{const span=(f==='S'||f==='N')?uw:uh;for(let i=1;i<span;i+=3)polyP(wall(f,ux,uy,uw,uh,i,i+.5,H,H+7),shade('#a5906a',wallK(f)));});}
  box(x+w*.74,y+h*.2,w*.2,h*.6,H+3.5,'#a9b6a0','#c9b38c',false,H);
  lamp(x+w/2,y+h/2,H+8,80,'warm',.5);
};
M.fomo=(x,y,w,h,o,s)=>{
  const cols=['#e0674f','#f2b53a','#2f9d9a','#8a63b5','#e6e0d2'],n=s.n||3,al=w>=h,tot=al?w:h;
  for(let i=0;i<n;i++){const a=tot*i/n,b=tot/n,H=s.H*(1-.14*((i*2)%3));
    const bx=al?x+a:x,by=al?y:y+a,bw=al?b+.2:w,bh=al?h:b+.2;
    box(bx,by,bw,bh,H,'#d8dcdd',cols[(i+(s.c||0))%cols.length]);
    if(FINE())windows(bx,by,bw,bh,2,H-1,Math.max(2,Math.round(Math.max(bw,bh)/5)),Math.max(1,Math.floor(H/5)),i*3);
    box(bx+1.5,by+1.5,Math.min(5,bw-3),Math.min(4,bh-3),H+2,'#9aa2a7','#8d959a',false,H);}
  lamp(x+w/2,y+h/2,s.H+3,70,'warm',.55);
};
M.pub=(x,y,w,h,o,s)=>{
  const H=s.H||8.5;
  box(x,y,w,h,H,'#8f4f3f','#e6d6b2');band(x,y,w,h,H-.9,H,'#c6b58a');
  hip(x+.4,y+.4,w-.8,h-.8,H,3.2,s.roof||'#a8483a');
  if(FINE())windows(x,y,w,h,5,H-1,Math.max(2,Math.round(Math.max(w,h)/5)),1,s.seed||1);
  verandah(x,y,w,h,3.9,s.vcol||'#5f6b70');if(FINE())posts(x,y,w,h,3.9,4.5,'#f0ece0');
  lamp(x+w/2,y+h/2,H,40,'warm',.35);
};
M.church=(x,y,w,h,o,s)=>{
  const ts=s.ts||fsign(o,o.ox+100,o.oy)||1,tw=Math.min(h*.62,9),nh=s.nh||10,wc=s.wall||'#dccfa6',rc=s.roof||'#6f6a63';
  const nx=ts>0?x:x+tw,nl=w-tw,ny=y+h*.2,nw=h*.6;
  box(x,y,w,h,4.2,'#8a8277',wc);
  box(nx,ny,nl,nw,nh,'#8a8277',wc);
  drawRoof({x:nx,y:ny,w:nl,h:nw,wall:wc},nh,nw*.55,rc);
  if(FINE())windows(nx,ny,nl,nw,3,nh-1.5,Math.max(3,Math.round(nl/5)),1,2);
  const tx=ts>0?x+w-tw:x,ty=y+h/2-tw/2,cx=tx+tw/2,cy=ty+tw/2;
  box(tx,ty,tw,tw,s.th,'#7d766b',wc);band(tx,ty,tw,tw,s.th-1.2,s.th,'#bdb08a');
  if(FINE())windows(tx,ty,tw,tw,s.th*.55,s.th*.8,1,1,4);
  spire(cx,cy,tw/2,s.th,s.sh,s.spire||'#6b6a66');
  [[tx,ty],[tx+tw,ty],[tx,ty+tw],[tx+tw,ty+tw]].forEach(c=>line3(c[0],c[1],s.th,c[0],c[1],s.th+3,.9,wc));
  lamp(cx,cy,s.th*.7,50,'warm',.3);
};
M.cicerellos=(x,y,w,h,o,s)=>{
  const sg=fsign(o,-900,990),H=6.5;
  box(x,y,w,h,H,'#1f4e79','#f3f1ea');band(x,y,w,h,H-1.4,H,'#1d5f9a');
  if(FINE())windows(x,y,w,h,1.4,H-2,Math.max(3,Math.round(w/6)),1,9);
  /* sweeping blue awning and timber deck on the harbour side */
  const ext=o.ext===undefined?10:o.ext,dx=sg>0?x+w:x-ext;
  if(ext>.5)box(dx,y+2,ext,h-4,.7,'#a7835a','#8b6b46',false);
  const aw=Math.min(6,ext),ax=sg>0?[[x+w,y,H-1],[x+w,y+h,H-1],[x+w+aw,y+h,H-2.6],[x+w+aw,y,H-2.6]]:[[x,y,H-1],[x,y+h,H-1],[x-aw,y+h,H-2.6],[x-aw,y,H-2.6]];
  if(aw>.5)polyP(ax,shade('#1d5f9a',kN(sg*.4,0,.9)));
  for(let k=0;k<6;k++){const ux=dx+2+(k%2)*4.5,uy=y+4+Math.floor(k/2)*Math.max(4,(h-8)/2);cyl(ux,uy,1.7,2.6,['#e8503e','#f2b53a','#1d5f9a'][k%3],'#e9e6dc');}
  lamp(x+w/2,y+h/2,H,50,'warm',.5);
};
M.creatures=(x,y,w,h,o,s)=>{
  const sg=fsign(o,-900,960),H=9.5;
  box(x,y,w,h,H,'#dfe2e2','#e9e4d6');
  drawRoof({x,y,w,h,wall:'#e9e4d6'},H,3.2,'#cfd5d6');
  band(x,y,w,h,0,2.4,'#a65a45');
  if(FINE())windows(x,y,w,h,3,H-1.8,Math.max(3,Math.round(w/7)),1,5);
  const tx=sg>0?x+w+3:x-9;
  for(let k=0;k<5;k++){const ty=y+h*.14+k*(h*.72/4);cyl(tx+1,ty,2.7,11.5,'#e8eef0','#c4ccd0');line3(tx+1,ty,11.5,tx+1,ty,13.6,.8,'#aab3b8');}
  box(sg>0?x+w:x-14,y+4,11,h-8,.7,'#9b7a53','#80623f',false);
  for(let k=0;k<5;k++){const ux=(sg>0?x+w:x-14)+2.5+(k%2)*5.5,uy=y+8+Math.floor(k/2)*Math.max(5,(h-14)/2);cyl(ux,uy,1.6,2.5,'#2a7f62','#e9e6dc');}
  lamp(x+w/2,y+h/2,H,60,'warm',.5);
};
M.mojos=(x,y,w,h,o,s)=>{
  const H=6;
  box(x,y,w,h,H,'#3a3f44','#2f3438');band(x,y,w,h,H-2,H-1.2,'#d9534f');band(x,y,w,h,1.2,1.9,'#2f9d9a');
  drawRoof({x,y,w,h,wall:'#2f3438'},H,2.2,'#41484e');
  if(FINE())windows(x,y,w,h,1.8,H-1.8,Math.max(2,Math.round(w/6)),1,6);
  verandah(x,y,w,h,3.2,'#4b5258');
  lamp(x+w/2,y+h/2,H,40,'warm',.6);
};

/* Rainbow ("Containbow", Marcus Canning, 2016): nine painted sea containers joined into an arch on Beach Reserve beside Canning Highway.
   Published size 19 m long, 9 m high, 66 t. Colour order and the way the boxes meet are estimated. Local frame: x along the arch, y across, z up. */
const RB={A:8.2,B:7.7,T:1.3,Wd:1.22,cols:['#d92e2e','#ee7a1f','#f4c81c','#98c52f','#2d9d4a','#22a8a3','#2c6fd1','#4a3fa8','#8d44ad']};
M.rainbow=(x,y,w,h,o,s)=>{
  const cx=x+w/2,cy=y+h/2,c=Math.cos(o.a),sn=Math.sin(o.a),N=RB.cols.length;
  const rim=th=>{const tx=-RB.A*Math.sin(th),tz=RB.B*Math.cos(th),m=hyp(tx,tz),nx=tz/m,nz=-tx/m,px=cx+RB.A*Math.cos(th),pz=RB.B*Math.sin(th);
    return{O:[px+nx*RB.T,pz+nz*RB.T],I:[px-nx*RB.T,pz-nz*RB.T]};};
  /* concrete footings */
  [-1,1].forEach(sg=>box(cx+sg*RB.A-2.6,cy-2.2,5.2,4.4,.35,'#a3a199','#85837c',false));
  const segs=[];
  for(let k=0;k<N;k++){const a=rim(PI*(1-k/N)),b=rim(PI*(1-(k+1)/N));segs.push({k,a,b});}
  const v=(p,sy)=>[p[0],cy+sy*RB.Wd,p[1]];
  const ctr=[cx,cy,RB.B*.5+RB.T];
  const camVis=(n)=>{const wx=n[0]*c-n[1]*sn,wy=n[0]*sn+n[1]*c;return(wx*VW.s+wy*VW.c)*VW.zf+n[2]*VW.S*VW.sp>0;};
  /* far segments first: order by distance along the view direction */
  const key=g=>{const m=[(g.a.O[0]+g.b.O[0])/2-cx,0];return(m[0]*c)*VW.s+(m[0]*sn)*VW.c;};
  segs.sort((p,q)=>key(p)-key(q));
  segs.forEach(g=>{
    const col=RB.cols[g.k],wk=(n)=>{const wx=n[0]*c-n[1]*sn,wy=n[0]*sn+n[1]*c;return kN(wx,wy,n[2]);};
    const {a,b}=g,mid=[(a.O[0]+b.O[0]+a.I[0]+b.I[0])/4,(a.O[1]+b.O[1]+a.I[1]+b.I[1])/4];
    const dO=[b.O[0]-a.O[0],b.O[1]-a.O[1]],dm=hyp(dO[0],dO[1]),nO=[dO[1]/dm,-dO[0]/dm];   /* outward in x,z (arch runs left to right) */
    const F=[
      {n:[nO[0],0,nO[1]],q:[v(a.O,-1),v(b.O,-1),v(b.O,1),v(a.O,1)]},           /* outer skin */
      {n:[-nO[0],0,-nO[1]],q:[v(a.I,-1),v(b.I,-1),v(b.I,1),v(a.I,1)]},         /* soffit */
      {n:[0,1,0],q:[v(a.O,1),v(b.O,1),v(b.I,1),v(a.I,1)]},                      /* side +y */
      {n:[0,-1,0],q:[v(a.O,-1),v(b.O,-1),v(b.I,-1),v(a.I,-1)]},                 /* side -y */
      {n:[(b.O[0]-a.O[0]),0,(b.O[1]-a.O[1])],q:[v(b.O,-1),v(b.O,1),v(b.I,1),v(b.I,-1)]},
      {n:[-(b.O[0]-a.O[0]),0,-(b.O[1]-a.O[1])],q:[v(a.O,-1),v(a.O,1),v(a.I,1),v(a.I,-1)]}
    ];
    F.slice(0,4).forEach((f,i)=>{if(!camVis(f.n))return;
      const m=hyp(f.n[0],f.n[1],f.n[2])||1,nn=[f.n[0]/m,f.n[1]/m,f.n[2]/m];
      polyP(f.q,shade(col,wk(nn)));
      if(cam.z>.5&&i<4){ctx.save();ctx.lineJoin='round';ctx.strokeStyle='rgba(20,20,24,.3)';ctx.lineWidth=Math.max(.4,.4*cam.z);ctx.stroke();ctx.restore();}
      /* corrugation on the long side walls when zoomed in */
      if((i===2||i===3)&&cam.z>1.3){const sy=i===2?1:-1,R=6;
        for(let r=1;r<R;r++){const u=r/R,p=[a.O[0]+(b.O[0]-a.O[0])*u,a.O[1]+(b.O[1]-a.O[1])*u],q=[a.I[0]+(b.I[0]-a.I[0])*u,a.I[1]+(b.I[1]-a.I[1])*u];
          line3(p[0],cy+sy*RB.Wd,p[1],q[0],cy+sy*RB.Wd,q[1],.4,shade(col,wk(nn)*.82));}}
    });
  });
  lamp(cx-RB.A,cy+3,.6,45,'warm',.35);lamp(cx+RB.A,cy+3,.6,45,'warm',.35);
};

/* ---------- registry ---------- */
function reg(b,type,spec,lbl,jump){
  if(!b)return null;b.skip=true;
  const o=orient(b);fitRect(b,o);o.ov=(type==='pub'||type==='creatures')?clearOver(o,2.6):0;if(type==='cicerellos'){o.ext=clearReach(o,fsign(o,-900,990),10);}const L={b,o,type,spec:spec||{},r:hyp(o.w,o.h)/2+30};
  L3.push(L);
  if(lbl)labels.push([lbl,o.ox,o.oy,spec&&spec.lz||(spec&&spec.th)||20]);
  if(jump)jumps.push([jump,o.ox,o.oy,2]);
  return L;
}
const nearestUnnamed=(x,y,minA)=>{let best=null,bd=1e9;BLD.forEach(b=>{if(b.n||b.area<minA)return;const d=hyp(b.cx-x,b.cy-y);if(d<bd){bd=d;best=b;}});return best;};
const biggestAt=(x,y,r)=>{let best=null;BLD.forEach(b=>{if(hyp(b.cx-x,b.cy-y)<r&&(!best||b.area>best.area))best=b;});return best;};

/* Rainbow containers: placed from the Wikidata position (32.0423 S, 115.7569 E) fitted to this map; Beach Reserve, between Beach Street and Canning Highway */
(function(){const RBX=1703,RBY=669,RBA=.55;
  L3.push({b:null,o:{ox:RBX,oy:RBY,a:RBA,w:19,h:2.6},type:'rainbow',spec:{H:9},r:32});
  labels.push(['RAINBOW (CONTAINBOW)',RBX,RBY,14]);jumps.push(['Rainbow containers, Beach Reserve',RBX,RBY,3.2]);})();

/* named OSM buildings */
reg(fnd('Fremantle Town Hall')[0],'townhall',{lz:42},'TOWN HALL (1887)','Fremantle Town Hall (clock tower)');
const mk0=fnd('Fremantle Markets').sort((a,b)=>b.area-a.area);reg(mk0[0],'markets',{lz:16});mk0.slice(1).forEach(b=>{b.skip=false;});
reg(fnd('Walyalup Civic Centre').sort((a,b)=>b.area-a.area)[0],'civic',{lz:24},'CIVIC CENTRE + LIBRARY','City of Fremantle Civic Centre + Library');
fnd('Fomo Freo').forEach((b,i)=>reg(b,'fomo',{H:b.h>=20?22:17,n:3,c:i*2},i?'':'FOMO',i?null:'FOMO complex, Kings Square'));
[['Norfolk Hotel',9,'NORFOLK HOTEL','Norfolk Hotel'],['The Sail and Anchor',9,'SAIL & ANCHOR','Sail and Anchor pub'],['National Hotel',9],['Orient Hotel',11],['Federal Hotel',9],['Terminus Hotel',8],
 ['Hougoumont Hotel',7],['Australia Hotel',9],['Left Bank Hotel',7],['Railway Hotel',9],['Swan Hotel',7],["Clancy's Fish Pub",8],['Hotel Fremantle',8],['Royal George Hotel',8],['Bannister 22 Hotel',7],['Tradewinds Hotel',9]].forEach((p,i)=>{
  fnd(p[0]).forEach(b=>reg(b,'pub',{H:p[1],seed:i,roof:['#a8483a','#6f7f6a','#8c4a3a'][i%3]},p[2],p[3]));});
reg(fnd('Saint John’s Anglican Church')[0]||fnd("Saint John's Anglican Church")[0],'church',{nh:11,th:25,sh:14,wall:'#e1d3ac',ts:1},"ST JOHN'S",'St John’s Anglican Church');
reg(fnd("St Patrick's Basilica")[0],'church',{nh:14,th:30,sh:18,wall:'#e5d9b8',roof:'#6a6e72',spire:'#5c6870'},"ST PATRICK'S BASILICA","St Patrick's Basilica");
reg(fnd('Fremantle Wesley Uniting Church')[0],'church',{nh:9,th:17,sh:9,wall:'#dccfa6'},'WESLEY CHURCH','Wesley Uniting Church');
reg(fnd('Scots Presbyterian Church')[0],'church',{nh:9,th:16,sh:9,wall:'#d6c89c'},'SCOTS CHURCH',null);
reg(fnd("St Teresa's Library")[0],'pub',{H:10,roof:'#7a6a5c',vcol:'#7a6a5c'});
/* unnamed OSM footprints at the known sites (best-fit from the geometry) */
const cicBld=biggestAt(-518,1012,30),lcBld=biggestAt(-538,962,40),mojBld=nearestUnnamed(1862,42,260);
reg(cicBld,'cicerellos',{lz:12},"CICERELLO'S","Cicerello's, Fishing Boat Harbour");
if(lcBld&&lcBld!==cicBld)reg(lcBld,'creatures',{lz:16},'LITTLE CREATURES','Little Creatures Brewery');
reg(mojBld,'mojos',{lz:10},'MOJOS (APPROX.)','Mojos Bar, North Fremantle (approx.)');

/* ---------- parks: Norfolk Island pines and trees ---------- */
const TREES=[];
function pine(t){
  const b=P(t.x,t.y,0),h=t.h*cam.z*VW.zf,r=t.r*cam.z*VW.S;
  line3(t.x,t.y,0,t.x,t.y,t.h*.5,1.2,shade('#5a4630',env.kS));
  for(let k=0;k<4;k++){const z0=t.h*(.28+.17*k),q=P(t.x,t.y,z0),rr=r*(1.1-.2*k),hh=h*.3;
    ctx.fillStyle=shade(k%2?'#2c5a2f':'#244f2a',env.kS*.9);ctx.beginPath();ctx.moveTo(q[0]-rr,q[1]);ctx.lineTo(q[0],q[1]-hh);ctx.lineTo(q[0]+rr,q[1]);ctx.closePath();ctx.fill();
    ctx.fillStyle=shade('#3b7a3e',env.kT*.8);ctx.beginPath();ctx.moveTo(q[0]-rr*.2,q[1]-hh*.3);ctx.lineTo(q[0],q[1]-hh);ctx.lineTo(q[0]+rr*.5,q[1]);ctx.lineTo(q[0],q[1]-hh*.1);ctx.closePath();ctx.fill();}
}
function plaza(P0){
  ctx.fillStyle=shade('#cfc7b4',env.kG);ctx.beginPath();P0.forEach((q,i)=>{const s=P(q[0],q[1],0);i?ctx.lineTo(s[0],s[1]):ctx.moveTo(s[0],s[1]);});ctx.closePath();ctx.fill();
}
(function(){
  const ES=LAYERS.park.find(o=>inPoly(-320,925,o.f));
  if(ES){let sx=0,sy=0;const n=ES.f.length/2;for(let i=0;i<ES.f.length;i+=2){sx+=ES.f[i];sy+=ES.f[i+1];}sx/=n;sy/=n;
    for(let i=0;i<ES.f.length;i+=2){const j=(i+2)%ES.f.length,ax=ES.f[i],ay=ES.f[i+1],bx=ES.f[j],by=ES.f[j+1],d=hyp(bx-ax,by-ay),k=Math.max(1,Math.floor(d/24));
      for(let m=0;m<k;m++){const u=m/k,x=ax+(bx-ax)*u,y=ay+(by-ay)*u,dx=sx-x,dy=sy-y,dd=hyp(dx,dy)||1;TREES.push({x:x+dx/dd*7,y:y+dy/dd*7,h:20+((i*7+m*13)%7),r:5.2});}}
    [[0,0],[28,18],[-30,12],[10,-34],[-20,-30],[32,-14]].forEach((p,i)=>TREES.push({x:sx+p[0],y:sy+p[1],h:21+i%3*2,r:5.4}));
    labels.push(['ESPLANADE RESERVE',sx,sy,22]);jumps.push(['Esplanade Reserve, Norfolk pines',sx,sy,1.8]);}
  let ks=null,bd=1e9;LAYERS.park.forEach(o=>{const cx=(o.x0+o.x1)/2,cy=(o.y0+o.y1)/2,d=hyp(cx-150,cy-905);if(d<bd&&d<160){bd=d;ks=o;}});
  if(ks){const cx=(ks.x0+ks.x1)/2,cy=(ks.y0+ks.y1)/2;labels.push(['KINGS SQUARE',cx,cy,10]);[[-6,-4],[7,3],[0,9],[-9,8]].forEach((p,i)=>TREES.push({x:cx+p[0],y:cy+p[1],h:12,r:4.2,leaf:1}));}
})();
const drawLeaf=t=>drawTree({x:t.x,y:t.y,r:t.r,h:t.h});

/* ---------- Ferris wheel on the Esplanade Reserve (animated) ---------- */
const WH={x:-318,y:842,R:15,zc:18.5,a:.42};
function drawWheel(t){
  const u=[Math.cos(WH.a),Math.sin(WH.a)],pr=[-u[1],u[0]],N=44,spin=t*.05;
  const pt=(th,R,off)=>{const c=Math.cos(th)*R;return[WH.x+u[0]*c+pr[0]*(off||0),WH.y+u[1]*c+pr[1]*(off||0),WH.zc+Math.sin(th)*R];};
  const ln=(a,b,w,c)=>line3(a[0],a[1],a[2],b[0],b[1],b[2],w,c);
  const col=shade('#e8ecef',env.kS+.1),dk=shade('#5d6970',env.kS);
  /* A-frame legs */
  [-2.4,2.4].forEach(o=>{[-7.5,7.5].forEach(s=>{const hub=pt(0,0,o),foot=[WH.x+u[0]*s+pr[0]*o*1.9,WH.y+u[1]*s+pr[1]*o*1.9,0];ln(foot,hub,1.5,dk);});});
  /* far rim + spokes, cabins, near rim */
  for(let side=0;side<2;side++){
    const off=side?2.4:-2.4;
    ctx.strokeStyle=col;ctx.lineWidth=Math.max(.8,1.1*cam.z);ctx.beginPath();
    for(let i=0;i<=N;i++){const p=pt(i/N*PI*2,WH.R,off),q=P(p[0],p[1],p[2]);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]);}ctx.stroke();
    for(let i=0;i<16;i++){const th=spin+i/16*PI*2;ln(pt(0,0,off),pt(th,WH.R,off),.45,col);}
    if(!side){
      const cabs=[];for(let i=0;i<16;i++){const th=spin+i/16*PI*2,p=pt(th,WH.R,0);cabs.push([p,i]);}
      cabs.sort((A,B)=>depth(A[0][0],A[0][1])-depth(B[0][0],B[0][1])).forEach(([p,i])=>{
        const cs=['#e8503e','#f2b53a','#2f9d9a','#8a63b5'][i%4];
        ln([p[0],p[1],p[2]],[p[0],p[1],p[2]-1.2],.5,dk);
        box(p[0]-1.3,p[1]-1.3,2.6,2.6,p[2]-1.2,cs,cs,false,p[2]-3.6);
        lamp(p[0],p[1],p[2]-2,9,'warm',.35);});
    }
  }
  const h=pt(0,0,0);cyl(h[0],h[1],1.3,0.01,'#aab',dk);
  lamp(h[0],h[1],h[2],50,'white',.4);
}

/* ---------- hooks ---------- */
function draw(L){
  const o=L.o,fn=M[L.type];
  if(cam.z<.16){box(o.ox-o.w/2,o.oy-o.h/2,o.w,o.h,L.spec.H||12,'#ccc','#ddd');return;}
  VO=o.ov===undefined?2.6:o.ov;withFrame(o.ox,o.oy,o.a,()=>fn(o.ox-o.w/2,o.oy-o.h/2,o.w,o.h,o,L.spec));
}
function items(layer,it,vis){
  L3.forEach(L=>{const o=L.o;if(lay(o.ox,o.oy)!==layer)return;
    if(o.ox+L.r<vis[0]||o.ox-L.r>vis[2]||o.oy+L.r<vis[1]||o.oy-L.r>vis[3])return;
    it.push([depth(o.ox,o.oy),()=>draw(L)]);});
  if(cam.z>.2)TREES.forEach(t=>{if(lay(t.x,t.y)!==layer||t.x<vis[0]||t.x>vis[2]||t.y<vis[1]||t.y>vis[3])return;it.push([depth(t.x,t.y),()=>t.leaf?drawLeaf(t):pine(t)]);});
}
function dyn(add,t){
  if(inV({x0:WH.x-30,x1:WH.x+30,y0:WH.y-30,y1:WH.y+30},VIS))add(lay(WH.x,WH.y),depth(WH.x,WH.y),()=>drawWheel(t));
}
labels.push(['FERRIS WHEEL',WH.x,WH.y,38]);jumps.push(['Ferris wheel, Esplanade',WH.x,WH.y,2.6]);

/* menu entries (inserted before the "Whole port" item) */
setTimeout(()=>{try{const list=$('lmlist'),last=list.lastChild;jumps.forEach(l=>{const d=document.createElement('div');d.className='mv';d.innerHTML='<b>'+l[0]+'</b>';d.onclick=()=>flyTo(l[1],l[2],l[3]);list.insertBefore(d,last);});}catch(e){}},0);
try{STATIC_CACHE.key=null;}catch(e){}
return{items,dyn,labels,L3};
})();
