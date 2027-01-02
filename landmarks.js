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
const W3=(o,lx,ly)=>{const c=Math.cos(o.a),sn=Math.sin(o.a);return[o.ox+lx*c-ly*sn,o.oy+lx*sn+ly*c];};
const wetAt=(o,lx,ly)=>{const q=W3(o,lx,ly);return !onGround(q[0],q[1]);};
const roadAt=(o,lx,ly,m)=>{const q=W3(o,lx,ly);return nearRoad(q[0],q[1],m);};
function regRect(b,type,spec,ox,oy,w,h,a){const o={ox,oy,a:a||0,w,h,ov:0},L={b,o,type,spec,r:Math.hypot(w,h)/2+30};L3.push(L);return L;}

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
/* Fremantle Markets (1897): red brick with cream bands, a stepped corner gable with striped turrets and the MARKETS board, a second gable over the
   arched main entry, a cast-iron street verandah with a pink-and-cream striped awning, and white corrugated roofs over the hall behind. */
M.markets=(x,y,w,h,o,s)=>{
  const fs=s.fs>0?1:-1,gs=s.gs>0?1:-1,F=fs>0?'S':'N',vw=visWalls(),fine=cam.z>.5,frontVis=vw.includes(F);
  const VD=Math.min(3.4,h*.14),H=8.4,RH=3.2,brick='#9d4b39',cream='#e6d9b8';
  const vy=fs>0?y+h-VD:y,by=fs>0?y:y+VD,bh=h-VD,yb=fs>0?by+bh:by,yo=fs>0?y+h-.4:y+.4;
  const body=()=>{
    box(x,by,w,bh,H,'#e8ebec',brick);
    vw.forEach(f=>{const long=f==='S'||f==='N',span=long?w:bh,k=wallK(f);
      polyP(wall(f,x,by,w,bh,0,span,H-1.2,H-.7),shade(cream,k+.04));polyP(wall(f,x,by,w,bh,0,span,H-.7,H),shade('#efe5c8',k+.06));
      if(fine){for(const z of[1.7,3.9,6.1])polyP(wall(f,x,by,w,bh,0,span,z,z+.4),shade(cream,k));}
      if(!long&&fine)for(let u=2;u<span-2;u+=4.5)polyP(wall(f,x,by,w,bh,u,u+1.8,2.2,5.4),env.lights>.35?'#ffdc94':shade('#33383d',k+.1));
    });
    if(frontVis){const k=wallK(F),n=Math.max(8,Math.round(w/4.6)),bw=w/n;
      for(let i=0;i<n;i++){const u=i*bw;
        polyP(wall(F,x,by,w,bh,u+.5,u+bw-.5,.9,5.0),env.lights>.35&&i%4!==3?'#ffdc94':shade('#2b2f33',k+.1));
        polyP(wall(F,x,by,w,bh,u-.3,u+.3,0,H-1.2),shade(cream,k));
        if(fine&&i%2===0)polyP(wall(F,x,by,w,bh,u+bw*.3,u+bw*.7,6.4,7.6),shade('#b8b098',k));}}
    drawRoof({x,y:by,w,h:bh,wall:brick},H,RH,'#e9ecec');
    /* raised ridge over the hall, silver vent balls */
    box(x+w*.12,by+bh/2-3.6,w*.76,7.2,H+RH+2.2,'#e9ecec','#cdd3d5',false,H+RH-.6);
    vw.filter(f=>f==='S'||f==='N').forEach(f=>polyP(wall(f,x+w*.12,by+bh/2-3.6,w*.76,7.2,1,w*.76-1,H+RH+.2,H+RH+1.6),shade('#3e4a52',wallK(f))));
    [.3,.6,.84].forEach(u=>domeAt(x+w*u,by+bh/2,.9,H+RH+2.2,1.1,'#cfd3d6'));
  };
  /* a stepped brick gable block on the street front (corner "MARKETS" gable and the "FREMANTLE" entry gable) */
  const gable=(u0,GW,EH,AP,txt,arch)=>{
    const gx=x+u0,GD=Math.min(2.6,bh),gy=fs>0?by+bh-GD:by;
    box(gx,gy,GW,GD,EH,'#e9ecec',brick);
    vw.forEach(f=>{const long=f==='S'||f==='N',span=long?GW:GD,k=wallK(f);
      polyP(wall(f,gx,gy,GW,GD,0,span,EH-1.1,EH-.6),shade(cream,k+.04));polyP(wall(f,gx,gy,GW,GD,0,span,EH-.6,EH),shade('#efe5c8',k+.06));
      if(fine)for(const z of[2.2,4.4,6.6])polyP(wall(f,gx,gy,GW,GD,0,span,z,z+.4),shade(cream,k));});
    if(frontVis){const k=wallK(F),m=GW/2;
      polyP([wpt(F,gx,gy,GW,GD,.6,EH),wpt(F,gx,gy,GW,GD,GW-.6,EH),wpt(F,gx,gy,GW,GD,m,AP+.7)],shade(cream,k+.05));
      polyP([wpt(F,gx,gy,GW,GD,1.4,EH),wpt(F,gx,gy,GW,GD,GW-1.4,EH),wpt(F,gx,gy,GW,GD,m,AP)],shade(brick,k));
      if(fine)for(let i=0;i<3;i++)polyP(wall(F,gx,gy,GW,GD,m-2.2+i*1.6,m-1.2+i*1.6,EH-2.5,EH-1.4),shade('#c9bf9c',k));
      polyP(wall(F,gx,gy,GW,GD,1.8,GW-1.8,EH-4.3,EH-2.9),shade('#f2ead4',k+.08));
      boxMark(wall(F,gx,gy,GW,GD,1.8,GW-1.8,EH-4.3,EH-2.9),{n:txt,t:'#8f3b2c'},k+.08);
      if(arch){archOnWall(F,gx,gy,GW,GD,m,3.4,2.9,shade(cream,k+.05));archOnWall(F,gx,gy,GW,GD,m,3.4,2.2,env.lights>.35?'#ffcf86':shade('#262a2e',k+.1));
        polyP(wall(F,gx,gy,GW,GD,m-2.2,m+2.2,0,3.4),env.lights>.35?'#ffcf86':shade('#262a2e',k+.1));}
      else polyP(wall(F,gx,gy,GW,GD,m-1.4,m+1.4,0,4.4),env.lights>.35?'#ffcf86':shade('#262a2e',k+.1));}
    /* striped turrets either side of the gable */
    [.9,GW-.9].forEach(u=>{const tx=gx+u-1.1,ty=fs>0?gy+GD-2.2:gy;
      box(tx,ty,2.2,2.2,AP-1.4,cream,brick,false,EH-.4);box(tx-.15,ty-.15,2.5,2.5,AP-.8,'#efe5c8',cream,false,AP-1.4);
      box(tx+.2,ty+.2,1.8,1.8,AP+.6,'#efe5c8',brick,false,AP-.8);});
    lamp(gx+GW/2,gy+(fs>0?GD:0),EH,30,'warm',.55);
  };
  const verandah=()=>{
    box(x,vy,w,VD,.25,'#a99f90','#8f877a',false);
    const n=Math.max(6,Math.round(w/4.4)),bw=w/n,sw=1.1,ns=Math.ceil(w/sw);
    for(let i=0;i<ns;i++){const a=i*sw,b=Math.min(w,a+sw);
      polyP([[x+a,yb,5.5],[x+b,yb,5.5],[x+b,yo,4.5],[x+a,yo,4.5]],shade(i%2?'#f1e5d8':'#d98f8b',kN(0,fs*.45,.9)));}
    if(frontVis){const k=wallK(F);
      polyP(wall(F,x,vy,w,VD,0,w,4.3,4.55),shade('#2f5d44',k));
      for(let i=0;i<n;i++)polyP(wall(F,x,vy,w,VD,i*bw+.35,(i+1)*bw-.35,3.4,4.2),shade('#f0e6c8',k+.05));}
    for(let i=0;i<=n;i++){const px=x+bw*i;line3(px,yo,0,px,yo,4.4,1.0,'#2f5d44');if(fine)line3(px,yo,3.6,px+bw*.18,yo,4.3,.5,'#2f5d44');}
    for(let i=0;i<n;i+=2)lamp(x+bw*(i+.5),vy+VD*.5,3.8,20,'warm',.35);
  };
  const gap=.04*w;
  if(frontVis){body();gable(gs>0?w-14-gap:gap,14,11.6,15.4,'MARKETS',false);gable(w*.46,12,10.4,13.4,'FREMANTLE',true);verandah();}
  else{verandah();body();gable(gs>0?w-14-gap:gap,14,11.6,15.4,'MARKETS',false);gable(w*.46,12,10.4,13.4,'FREMANTLE',true);}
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

/* ---------- Victoria Quay landmarks, modelled from reference photos (Dec 2026) ----------
   Fremantle Ports building (1964), the C.Y. O'Connor statue, A Shed / Gage Roads Brew Co, the WA Maritime Museum and Fremantle Railway Station.
   Each is fitted inside its OSM footprint by reg(), so nothing spills over a road, the rail line or the water. */
function dloc(lx,ly){const dx=lx-XF.ox,dy=ly-XF.oy,wx=XF.ox+dx*XF.c-dy*XF.s,wy=XF.oy+dx*XF.s+dy*XF.c;return wx*VW.s+wy*VW.c;}
function cylZ(x,y,r,z0,z1,topC,sideC){ /* cylinder between two heights (cyl() always starts at the ground) */
  const b=P(x,y,z0),t=P(x,y,z1),rx=r*VW.S*cam.z,ry=r*VW.S*VW.sp*cam.z;
  ctx.fillStyle=shade(sideC,env.kS);ctx.beginPath();ctx.ellipse(b[0],b[1],rx,ry,0,0,7);ctx.fill();
  ctx.fillRect(t[0]-rx,t[1],2*rx,b[1]-t[1]);
  ctx.fillStyle=shade(topC,env.kT);ctx.beginPath();ctx.ellipse(t[0],t[1],rx,ry,0,0,7);ctx.fill();
}
function domeAt(x,y,r,z0,hh,col){
  const b=P(x,y,z0),rx=r*VW.S*cam.z,ry=r*VW.S*VW.sp*cam.z,hz=hh*VW.zf*cam.z;
  ctx.fillStyle=shade(col,env.kS);ctx.beginPath();ctx.ellipse(b[0],b[1],rx,ry,0,0,Math.PI);ctx.ellipse(b[0],b[1],rx,hz,0,Math.PI,2*Math.PI);ctx.fill();
  ctx.fillStyle=shade(col,env.kT);ctx.beginPath();ctx.ellipse(b[0]-rx*.22,b[1]-hz*.35,rx*.42,hz*.42,0,0,7);ctx.fill();
}
const wpt=(f,x,y,w,h,u,z)=>wall(f,x,y,w,h,u,u,z,z)[0];
function discOnWall(f,x,y,w,h,uc,zc,r,col,n){const pts=[];for(let t=0;t<(n||10);t++){const a=t/(n||10)*PI*2;pts.push(wpt(f,x,y,w,h,uc+Math.cos(a)*r,zc+Math.sin(a)*r));}polyP(pts,col);}
function archOnWall(f,x,y,w,h,uc,zs,r,col){const pts=[];for(let t=0;t<=14;t++){const a=PI*t/14;pts.push(wpt(f,x,y,w,h,uc+Math.cos(a)*r,zs+Math.sin(a)*r));}polyP(pts,col);}

/* Fremantle Ports administration building: 14-storey slab, blue-and-cream window grid, blank end walls with a slit-window stack,
   lettered parapet, a round signal station and mast on the roof, and a low glazed podium with a folded-plate canopy. */
M.portauth=(x,y,w,h,o,s)=>{
  const fs=s.fs>0?1:-1,F=fs>0?'S':'N',vw=visWalls(),frontVis=vw.includes(F);
  const PD=Math.min(10,h*.32),Hp=7,TZ=51,fine=cam.z>.4,bays=Math.max(10,Math.round(w/2.7)),cream='#e9e5d6';
  const ty=fs>0?y:y+PD,th=h-PD,py=fs>0?y+th:y,yF=fs>0?py+PD:py;
  const tower=()=>{
    box(x,ty,w,th,TZ,'#d9d5c6',cream);
    vw.forEach(f=>{
      const long=f==='S'||f==='N',k=wallK(f);
      if(long){
        const rows=13,fh=(TZ-Hp-3.6)/rows,bw=w/bays;
        for(let j=0;j<rows;j++){const zb=Hp+1+fh*j;
          if(!fine){polyP(wall(f,x,ty,w,th,0,w,zb+.3,zb+fh*.5),shade('#2f4658',k+.1));polyP(wall(f,x,ty,w,th,0,w,zb+fh*.5,zb+fh*.95),shade('#4a86c9',k+.14));continue;}
          for(let i=0;i<bays;i++){const u0=i*bw+bw*.13,u1=i*bw+bw*.87,lit=env.lights>.35&&((i*5+j*3+(s.seed||0))%4!==0);
            polyP(wall(f,x,ty,w,th,u0,u1,zb+.35,zb+fh*.52),lit?'#ffdc94':shade('#2c4254',k+.1));
            polyP(wall(f,x,ty,w,th,u0,u1,zb+fh*.52,zb+fh*.93),shade('#4a86c9',k+.14));}
          polyP(wall(f,x,ty,w,th,0,w,zb,zb+.3),shade('#f1eee2',k+.05));}
        polyP(wall(f,x,ty,w,th,0,w,TZ-3.2,TZ),shade('#f3f0e4',k+.06));
        boxMark(wall(f,x,ty,w,th,w*.2,w*.82,TZ-2.9,TZ-.5),{n:'FREMANTLE PORTS',t:'#2c5ca3'},k+.1);
      }else{
        const rows=13,fh=(TZ-Hp-3.6)/rows,u0=fs>0?1.3:th-2.5,u1=u0+1.2;
        polyP(wall(f,x,ty,w,th,0,th,TZ-3.2,TZ),shade('#f3f0e4',k+.06));
        if(fine)for(let j=0;j<rows;j++){const zb=Hp+1+fh*j,lit=env.lights>.35&&j%3!==1;polyP(wall(f,x,ty,w,th,u0,u1,zb+.9,zb+2.1),lit?'#ffdc94':shade('#33485a',k+.1));}
        if(cam.z>.9)boxMark(wall(f,x,ty,w,th,th*.12,th*.9,Hp+9,Hp+12),{n:'FREMANTLE PORT AUTHORITY',t:'#3d3d3a'},k);
      }
    });
    /* roof plant and the round signal station with its mast */
    box(x+w*.5,ty+th*.28,w*.3,th*.44,TZ+3.6,'#cbc7b9','#d8d4c4',false,TZ);
    box(x+w*.85,ty+th*.36,5,th*.28,TZ+2.4,'#c4c0b2','#d0ccbe',false,TZ);
    const cx=x+w*.24,cy=ty+th/2;
    cylZ(cx,cy,5.6,TZ,TZ+8.6,'#eeebdf','#e4e0d0');
    cylZ(cx,cy,5.66,TZ+3,TZ+6,'#3b5566','#2f4757');
    cylZ(cx,cy,6.7,TZ+8.6,TZ+9.5,'#e9e5d7','#d6d1c0');
    cylZ(cx,cy,4.5,TZ+9.5,TZ+13.6,'#e6e4da','#35566b');
    cylZ(cx,cy,5,TZ+13.6,TZ+14.4,'#ecebe5','#d4d3cc');
    line3(cx,cy,TZ+14.4,cx,cy,TZ+30,.9,'#d4d7d9');line3(cx-3.6,cy,TZ+23,cx+3.6,cy,TZ+23,.7,'#d4d7d9');line3(cx-2.4,cy,TZ+27.5,cx+2.4,cy,TZ+27.5,.6,'#d4d7d9');
    if(fine)box(cx+3.2,cy-1.1,2.2,2.2,TZ+17.6,'#e4e6e8','#c9cdd0',false,TZ+15.4);
    lamp(cx,cy,TZ+11.5,36,'warm',.8);lamp(cx,cy,TZ+30.4,10,'red',1);
  };
  const podium=()=>{
    box(x,py,w,PD,Hp,'#d3cfc0',cream);
    if(vw.includes(F)){
      const k=wallK(F),cols=Math.max(6,Math.round(w/3.6)),cw=w/cols;
      polyP(wall(F,x,py,w,PD,0,w,.4,Hp-1.9),shade('#2d4151',k+.08));
      if(fine&&env.lights>.35)for(let i=0;i<cols;i++)if(i%3!==2)polyP(wall(F,x,py,w,PD,i*cw+.5,i*cw+cw-.5,.6,Hp-2.1),'#ffdc94');
      for(let i=0;i<=cols;i++)polyP(wall(F,x,py,w,PD,Math.max(0,i*cw-.3),Math.min(w,i*cw+.3),0,Hp-1.9),shade('#efece0',k+.05));
      polyP(wall(F,x,py,w,PD,0,w,Hp-1.9,Hp),shade('#f1eee2',k+.05));
      /* folded-plate canopy: a row of concrete teeth along the front edge */
      const n=Math.max(8,Math.round(w/2.4)),tw=w/n;
      for(let i=0;i<n;i++)polyP([wpt(F,x,py,w,PD,i*tw,Hp),wpt(F,x,py,w,PD,(i+1)*tw,Hp),wpt(F,x,py,w,PD,i*tw+tw*.3,Hp+2.3)],shade('#e6e2d1',k+.1));
    }
    vw.filter(f=>f==='E'||f==='W').forEach(f=>{polyP(wall(f,x,py,w,PD,1,PD-1,.6,Hp-1.9),shade('#2d4151',wallK(f)+.05));});
    lamp(x+w*.3,yF-(fs>0?3:-3),Hp,34,'warm',.5);lamp(x+w*.7,yF-(fs>0?3:-3),Hp,34,'warm',.5);
  };
  if(frontVis){tower();podium();}else{podium();tower();}
};

/* C.Y. O'Connor statue (bronze on a stone plinth) in its chained garden, in front of the Fremantle Ports building. */
M.statue=(x,y,w,h,o,s)=>{
  const cx=x+w/2,cy=y+h/2,vw=visWalls();
  rectG(x,y,w,h,'#cdbf9f');rectG(x+.7,y+.7,w-1.4,h-1.4,'#6b9358');
  [[x+.9,y+.9,1.5,w-1.8],[x+w-2.4,y+.9,1.5,w-1.8]].forEach(q=>box(q[0],q[1],q[2],q[3],1.3,'#3f7d3a','#2f6a30',false));
  box(cx-1.3,cy-1.3,2.6,2.6,.6,'#b9b4a3','#a7a291',false);
  box(cx-1.05,cy-1.05,2.1,2.1,1.6,'#c0bbab','#aaa593',false,.6);
  box(cx-.8,cy-.8,1.6,1.6,5.4,'#c4bfaf','#adaa97',false,1.6);
  box(cx-1,cy-1,2,2,5.9,'#cbc6b5','#b4af9e',false,5.4);
  vw.forEach(f=>{const k=wallK(f);discOnWall(f,cx-.8,cy-.8,1.6,1.6,.8,3.7,.4,shade('#8a9a86',k),10);discOnWall(f,cx-.8,cy-.8,1.6,1.6,.8,3.7,.28,shade('#c9c3a6',k),10);
    polyP(wall(f,cx-.8,cy-.8,1.6,1.6,.3,1.3,2.0,2.8),shade('#4a4437',k));});
  /* the figure in a long coat, one hand raised to the chin */
  box(cx-.38,cy-.27,.76,.54,6.9,'#5a7766','#4a6656',false,5.9);
  box(cx-.31,cy-.23,.62,.46,8.1,'#5f7f6d','#4f6e5c',false,6.9);
  cylZ(cx,cy,.22,8.1,8.55,'#668473','#53705f');
  line3(cx+.25,cy,7.5,cx+.12,cy,8.15,.55,'#4a6656');
  /* white bollards joined by chain */
  const R=w/2-.7,pts=[];for(let i=0;i<4;i++){const a=[[-R,-R],[R,-R],[R,R],[-R,R]][i],b=[[-R,-R],[R,-R],[R,R],[-R,R]][(i+1)%4];for(let k=0;k<4;k++)pts.push([cx+a[0]+(b[0]-a[0])*k/4,cy+a[1]+(b[1]-a[1])*k/4]);}
  pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];line3(p[0],p[1],.72,q[0],q[1],.72,.3,'#6c6c6c');});
  pts.forEach(p=>cylZ(p[0],p[1],.17,0,.95,'#ffffff','#e8e8e2'));
  lamp(cx,cy,8.4,16,'warm',.3);
};

/* A Shed, Gage Roads Brew Co: timber-framed quay shed, pale corrugated gable roof with the brewery name across it, white weatherboard walls with
   rust-orange trim, a gabled landward front with the big blue sign, and an open timber verandah and beer garden on the harbour side. */
M.gage=(x,y,w,h,o,s)=>{
  const ws=s.ws>0?1:-1,WF=ws>0?'S':'N',vw=visWalls(),fine=cam.z>.45;
  const VD=Math.min(6.5,h*.33),BD=h-VD,EZ=5.2,RH=3.0,rust='#c8643f';
  const by=ws>0?y:y+VD,vy=ws>0?y+BD:y,yb=ws>0?y+BD:y+VD,yo=ws>0?y+h-.7:y+.7;
  const body=()=>{
    box(x,by,w,BD,EZ,'#d9dedf','#f0ede3');
    vw.forEach(f=>{
      const long=f==='S'||f==='N',span=long?w:BD,k=wallK(f);
      polyP(wall(f,x,by,w,BD,0,span,0,1.2),shade('#8fa6b4',k));
      if(long&&fine){
        const n=Math.max(8,Math.floor(w/3.2)),pw=w/n;
        for(let i=0;i<n;i++){const u=i*pw+.3;
          polyP(wall(f,x,by,w,BD,u+.35,u+pw-.65,1.3,3.5),shade(rust,k));polyP(wall(f,x,by,w,BD,u+.5,u+pw-.8,1.45,3.4),shade('#f2efe6',k+.05));
          polyP(wall(f,x,by,w,BD,u,u+pw-.3,3.7,5.0),shade('#d9a85f',k));polyP(wall(f,x,by,w,BD,u+.25,u+pw-.55,3.85,4.85),env.lights>.35?'#ffdc94':shade('#3d5160',k+.1));}
      }
    });
    /* landward gable front (-x end) with its big opening and the blue sign */
    if(vw.includes('W')){
      const k=wallK('W');
      polyP(wall('W',x,by,w,BD,BD*.25,BD*.75,0,3.7),shade(rust,k));polyP(wall('W',x,by,w,BD,BD*.29,BD*.71,0,3.5),env.lights>.35?'#ffcf86':'#3b3a38');
      [[.05,.23],[.77,.95]].forEach(q=>{polyP(wall('W',x,by,w,BD,BD*q[0],BD*q[1],1.9,3.5),shade('#d9a85f',k));polyP(wall('W',x,by,w,BD,BD*q[0]+.3,BD*q[1]-.3,2.05,3.35),env.lights>.35?'#ffdc94':shade('#3d5160',k+.1));
        polyP(wall('W',x,by,w,BD,BD*q[0],BD*q[1],.6,1.7),shade('#f2efe6',k));});
      polyP(wall('W',x,by,w,BD,BD*.2,BD*.8,3.8,5.15),shade('#f4f4f0',k+.1));
      boxMark(wall('W',x,by,w,BD,BD*.2,BD*.8,3.8,5.15),{n:'GAGE ROADS',t:'#2a6fd6'},k+.1);
    }
    drawRoof({x,y:by,w,h:BD,wall:'#a7b4ba'},EZ,RH,'#d3d9db');
    /* the brewery name across the harbour-side roof slope */
    if(vw.includes(WF)){const yy=ws>0?by+BD:by,my=by+BD/2,L=(a,b,t)=>a+(b-a)*t;
      boxMark([[x+w*.14,L(yy,my,.12),EZ+RH*.12],[x+w*.8,L(yy,my,.12),EZ+RH*.12],[x+w*.8,L(yy,my,.88),EZ+RH*.88],[x+w*.14,L(yy,my,.88),EZ+RH*.88]],{n:'GAGE ROADS BREW CO',t:'#233f86'},kN(0,ws*.8,.6)+.15);}
    for(let i=0;i<5;i++)cylZ(x+w*(.18+.15*i),by+BD/2,.55,EZ+RH-.2,EZ+RH+.9,'#c9cfd2','#aab2b6');
    cylZ(x+w*.1,by+BD*.5,.45,EZ+RH-.2,EZ+RH+5.6,'#b0b6ba','#8c9498');
  };
  const verandah=()=>{
    box(x,vy,w,VD,.35,'#a39580','#8d7f6b',false);
    const n=Math.max(6,Math.round(w/4.2));
    polyP([[x,yb,4.6],[x+w,yb,4.6],[x+w,yo,3.7],[x,yo,3.7]],shade('#f4f5f2',kN(0,ws*.3,.95)));
    for(let i=0;i<=n;i++){const px=x+w*i/n;line3(px,yo,0,px,yo,3.7,.9,'#b58c5a');if(i%2===0&&fine)line3(px,yb,4.6,px,yo,3.7,.5,'#b58c5a');}
    line3(x,yo,3.7,x+w,yo,3.7,.8,'#b58c5a');
    if(fine){const nt=Math.max(3,Math.floor(w/9));
      for(let i=0;i<nt;i++){const tx=x+4+i*(w-8)/Math.max(1,nt-1),ty=vy+VD*.52;
        box(tx-1.2,ty-.45,2.4,.9,.75,'#b47a3e','#9a6a35',false,.7);box(tx-1.2,ty-1.5,2.4,.4,.45,'#a8733a','#8f622f',false);box(tx-1.2,ty+1.1,2.4,.4,.45,'#a8733a','#8f622f',false);
        if(i%2===0){line3(tx,ty,.7,tx,ty,2.5,.5,'#999');cylZ(tx,ty,1.9,2.3,2.5,i%4===0?'#f3f3ef':'#3a87a0',i%4===0?'#dcdcd6':'#2d6f86');}}}
    for(let i=0;i<n;i+=2)lamp(x+w*(i+.5)/n,vy+VD*.5,3.4,24,'warm',.4);
  };
  if(vw.includes(WF)){body();verandah();}else{verandah();body();}
  lamp(x+3,by+BD/2,4,40,'warm',.5);
};

/* WA Maritime Museum (Cox Architects, 2002): a glazed pavilion under a swept white shell that climbs from a low eave to a tall, leaning prow
   standing over the water on raked concrete piers. The shell is a height-field mesh drawn back to front. */
M.museum=(x,y,w,h,o,s)=>{
  const al=w>=h,sg=s.ps>0?1:-1,vw=visWalls(),fine=cam.z>.35;
  const XY=(U,V)=>{const u=sg>0?U:1-U;return al?[x+u*w,y+V*h]:[x+V*w,y+u*h];};
  const wU=e=>e>0?(al?(sg>0?'E':'W'):(sg>0?'S':'N')):(al?(sg>0?'W':'E'):(sg>0?'N':'S')),wV=v=>al?(v?'S':'N'):(v?'E':'W');
  const ss=(a,b,t)=>{t=Math.min(1,Math.max(0,(t-a)/(b-a)));return t*t*(3-2*t);};
  const edge=U=>8.4+2.4*ss(.2,1,U);
  const crest=U=>{const c=U=>edge(U)+2.2+8*ss(.44,.6,U)+13*Math.pow(ss(.55,.97,U),1.3);return U<=.97?c(U):c(.97)*(1-.7*(U-.97)/.03);};
  const ex=U=>1-.55*ss(.45,.8,U);
  const zAt=(U,V)=>{const c=1-Math.pow(2*V-1,2),e=edge(U);return e+(crest(U)-e)*Math.pow(Math.max(0,c),ex(U));};
  /* glazed base */
  box(x,y,w,h,8.2,'#eceeee','#6f9fbe');
  vw.forEach(f=>{const k=wallK(f),span=(f==='S'||f==='N')?w:h;
    if(fine)for(let i=1;i<10;i++)polyP(wall(f,x,y,w,h,span*i/10-.12,span*i/10+.12,.3,7.8),shade('#e9eeee',k+.05));
    if(env.lights>.35)polyP(wall(f,x,y,w,h,.8,span-.8,1,6.5),'rgba(255,220,148,.45)');});
  /* skirts between the glazed base and the roof edge */
  const US=[0,.1,.2,.3,.4,.5,.58,.66,.74,.82,.89,.94,.97,1],NV=8;
  [0,1].forEach(v=>{if(!vw.includes(wV(v)))return;const k=wallK(wV(v));
    for(let i=0;i<US.length-1;i++){const a=XY(US[i],v),b=XY(US[i+1],v);polyP([[a[0],a[1],8.2],[b[0],b[1],8.2],[b[0],b[1],edge(US[i+1])],[a[0],a[1],edge(US[i])]],shade('#f3f4f2',k));}});
  if(vw.includes(wU(-1))){const k=wallK(wU(-1));for(let j=0;j<NV;j++){const a=XY(0,j/NV),b=XY(0,(j+1)/NV);polyP([[a[0],a[1],8.2],[b[0],b[1],8.2],[b[0],b[1],edge(0)],[a[0],a[1],edge(0)]],shade('#f3f4f2',k));}}
  /* raked piers at the prow */
  if(vw.includes(wU(1)))for(let i=0;i<=6;i++){const a=XY(.99,i/6),b=XY(.925,i/6);line3(a[0],a[1],0,b[0],b[1],10,1.5,'#ece9df');}
  /* the shell */
  const G=[];for(let i=0;i<US.length;i++){G.push([]);for(let j=0;j<=NV;j++){const p=XY(US[i],j/NV);G[i].push([p[0],p[1],zAt(US[i],j/NV)]);}}
  const cells=[];
  for(let i=0;i<US.length-1;i++)for(let j=0;j<NV;j++){const a=G[i][j],b=G[i+1][j],c=G[i+1][j+1],d=G[i][j+1];
    cells.push({q:[a,b,c,d],d:dloc((a[0]+c[0])/2,(a[1]+c[1])/2),i});}
  cells.sort((p,q)=>p.d-q.d);
  cells.forEach(c=>{const [a,b,cc,d]=c.q,ux=cc[0]-a[0],uy=cc[1]-a[1],uz=cc[2]-a[2],vx=d[0]-b[0],vy=d[1]-b[1],vz=d[2]-b[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(nz<0){nx=-nx;ny=-ny;nz=-nz;}const m=Math.hypot(nx,ny,nz)||1;
    const end=c.i>=US.length-2,col=end?'#86afca':(c.i%2?'#eff2f3':'#f7f9f9');
    polyP(c.q,shade(col,kN(nx/m,ny/m,nz/m)+.06));});
  lamp(...XY(.8,.5),9,50,'white',.5);
};

/* Fremantle Railway Station (1907): honey sandstone Federation Free Classical, a central pedimented entry with a fanlight clock and flagpole finial,
   swans on the shoulders, domed corner pavilions, red-brick banding on the wings, and a canopy over the platforms behind. */
M.station=(x,y,w,h,o,s)=>{
  const fs=s.fs>0?1:-1,F=fs>0?'S':'N',vw=visWalls(),fine=cam.z>.4,H=s.H||7.4,stone=s.brick?'#b4654a':'#dcc796',cream='#e6d8b0';
  const RC=s.nocanopy?0:Math.min(5,h*.3),by=fs>0?y+RC:y,bh=h-RC,cy=fs>0?y:y+bh,yF=fs>0?by+bh:by;
  const canopy=()=>{if(RC<=0)return;
    box(x,cy,w,RC,5.0,'#7a8884','#5f6b68',false,4.6);
    const n=Math.max(2,Math.round(w/6));for(let i=0;i<=n;i++){const px=x+w*i/n;line3(px,cy+(fs>0?.6:RC-.6),0,px,cy+(fs>0?.6:RC-.6),4.7,.8,'#e7e4da');}};
  const main=()=>{
    box(x,by,w,bh,H,'#8b8f86',stone);
    vw.forEach(f=>{const long=f==='S'||f==='N',span=long?w:bh,k=wallK(f);
      if(fine){for(let z=1.4;z<5.6;z+=1.4)polyP(wall(f,x,by,w,bh,0,span,z,z+.07),shade('#a89868',k));}
      polyP(wall(f,x,by,w,bh,0,span,H-1.9,H-.9),shade(s.brick?'#e0d3ac':'#a85d41',k));polyP(wall(f,x,by,w,bh,0,span,H-.9,H),shade(cream,k+.06));
      polyP(wall(f,x,by,w,bh,0,span,0,.7),shade('#a89868',k));
      if(long&&fine){const n=Math.max(3,Math.round(w/6.5)),bw=w/n;
        for(let i=0;i<n;i++){const u=i*bw+bw*.28;
          if(s.ent!==undefined&&Math.abs((u+bw*.22)/w-s.ent)<.13)continue;
          polyP(wall(f,x,by,w,bh,u-.25,u+bw*.44+.25,1.9,6.1),shade(cream,k+.05));
          polyP(wall(f,x,by,w,bh,u,u+bw*.44,2.2,5.8),env.lights>.35&&i%3!==1?'#ffdc94':shade('#33485a',k+.1));
          polyP(wall(f,x,by,w,bh,u+bw*.22-.1,u+bw*.22+.1,2.2,5.8),shade(cream,k));}}
    });
    if(!s.low)drawRoof({x:x+1,y:by+1,w:w-2,h:bh-2,wall:stone},H,2.4,'#7c8a86');
    (s.domes||[]).forEach(u=>{const px=x+Math.min(w-2,Math.max(2,u*w)),py=fs>0?by+bh-1.9:by+1.9;
      box(px-2,py-2,4,4,H+1.8,cream,stone,false,H);domeAt(px,py,1.9,H+1.8,2.4,'#e1d4ad');line3(px,py,H+4.2,px,py,H+5.6,.5,'#d8c88e');});
    if(s.ent!==undefined){
      const EW=14,ex=x+Math.min(w-EW,Math.max(0,s.ent*w-EW/2)),ph=H+3.2,k=wallK(F),vis=vw.includes(F),ED=Math.min(6,bh),ey=fs>0?by+bh-ED:by;
      box(ex,ey,EW,ED,ph,cream,stone,true,0);
      if(vis){const m=EW/2,r=5.6;
        archOnWall(F,ex,ey,EW,ED,m,5.0,r,shade('#e9dbb3',k+.05));archOnWall(F,ex,ey,EW,ED,m,5.0,4.3,shade('#d5c58e',k));archOnWall(F,ex,ey,EW,ED,m,5.0,3.9,shade('#26384a',k+.1));
        if(fine){for(let i=-3;i<=3;i++)polyP([wpt(F,ex,ey,EW,ED,m,5.0),wpt(F,ex,ey,EW,ED,m+i*1.1-.07,5.0+3.7),wpt(F,ex,ey,EW,ED,m+i*1.1+.07,5.0+3.7)],shade('#46586a',k));
          discOnWall(F,ex,ey,EW,ED,m,5.9,.9,shade('#f1f1ea',k+.1),12);}
        polyP(wall(F,ex,ey,EW,ED,m-3,m+3,0,4.9),env.lights>.35?'#ffcf86':shade('#2b2622',k));
        [-3.5,3.5].forEach(d=>polyP(wall(F,ex,ey,EW,ED,m+d-.4,m+d+.4,0,5.2),shade('#efe5c4',k+.08)));
        polyP(wall(F,ex,ey,EW,ED,m-3.2,m+3.2,5.0,5.5),shade('#e6d49c',k));
        [2.2,EW-2.2].forEach(u=>discOnWall(F,ex,ey,EW,ED,u,3.3,.75,shade('#cdbb86',k),8));
        boxMark(wall(F,ex,ey,EW,ED,m-4,m+4,10.5,11.4),{n:'FREMANTLE RAILWAY STATION',t:'#b79a42'},k);}
      const sx=ex+EW/2,sy=ey+ED/2;line3(sx,sy,ph,sx,sy,ph+7,.5,'#ece8dc');cylZ(sx,sy,.5,ph,ph+.9,cream,cream);
      [[1.6],[EW-1.6]].forEach(q=>box(ex+q[0]-.8,ey+ED/2-.5,1.6,1,ph+.9,'#f4f4f0','#ecece6',false,ph));
      lamp(ex+EW/2,yF,5,22,'warm',.6);
    }
  };
  if(vw.includes(F)){canopy();main();}else{main();canopy();}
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

/* Rainbow containers: placed beside Canning Highway from aerial views (Jan 2027; the published position, fitted to this map, came out too far from the road); Beach Reserve, between Beach Street and Canning Highway */
(function(){const RBX=1691.7,RBY=676.9,RBA=-.30; // bearing read from aerial views, Jan 2027: the red end is nearest Canning Highway, the violet end towards the river and East Street
 
  L3.push({b:null,o:{ox:RBX,oy:RBY,a:RBA,w:19,h:2.6},type:'rainbow',spec:{H:9},r:32});
  labels.push(['RAINBOW (CONTAINBOW)',RBX,RBY,14]);jumps.push(['Rainbow containers, Beach Reserve',RBX,RBY,3.2]);})();

/* named OSM buildings */
reg(fnd('Fremantle Town Hall')[0],'townhall',{lz:42},'TOWN HALL (1887)','Fremantle Town Hall (clock tower)');
const mk0=fnd('Fremantle Markets').sort((a,b)=>b.area-a.area);const mkL=reg(mk0[0],'markets',{lz:16,fs:1,gs:1});mk0.slice(1).forEach(b=>{b.skip=false;});
/* the street verandah faces the nearer road; the MARKETS corner gable is at the end away from the Scots Church */
(function(){if(!mkL)return;const o=mkL.o,rd=sg=>{for(let d=2;d<=16;d+=1.5)if(roadAt(o,0,sg*(o.h/2+d),1))return d;return 99;};
  mkL.spec.fs=rd(-1)<rd(1)?-1:1;const ch=fnd('Scots Presbyterian Church')[0];
  if(ch){const c=Math.cos(o.a),sn=Math.sin(o.a),lx=(ch.cx-o.ox)*c+(ch.cy-o.oy)*sn;mkL.spec.gs=lx>0?-1:1;}})();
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
const cicBld=biggestAt(-538,827,30),lcBld=biggestAt(-538,962,40),mojBld=nearestUnnamed(1862,42,260);
reg(cicBld,'cicerellos',{lz:12},"CICERELLO'S","Cicerello's, Fishing Boat Harbour");
if(lcBld&&lcBld!==cicBld)reg(lcBld,'creatures',{lz:16},'LITTLE CREATURES','Little Creatures Brewery');
reg(mojBld,'mojos',{lz:10},'MOJOS (APPROX.)','Mojos Bar, North Fremantle (approx.)');

/* ---------- Victoria Quay landmarks ---------- */
/* Fremantle Ports building and the O'Connor statue: the statue stands in the clear forecourt on whichever side of the building has room */
(function(){
  const pb=fnd('Fremantle Port Authority Building')[0];if(!pb)return;
  const L=reg(pb,'portauth',{seed:3,fs:1});if(!L)return;
  const o=L.o,spotFor=fs=>{
    for(let d=3;d<=26;d+=1.5)for(const f of[.2,.05,.34,-.1,-.25,.45]){
      const lx=f*o.w,ly=fs*(o.h/2+d+4);let ok=true;
      for(let i=-1;i<=1&&ok;i++)for(let j=-1;j<=1;j++){const q=W3(o,lx+i*3.9,ly+j*3.9);if(!onGround(q[0],q[1])||nearRoad(q[0],q[1],2.6)||inBld(q[0],q[1])){ok=false;break;}}
      if(ok)return{d,lx,ly};}
    return null;};
  const pa=spotFor(1),pm=spotFor(-1);
  let pick=pa&&(!pm||pa.d<=pm.d)?{fs:1,s:pa}:pm?{fs:-1,s:pm}:null;
  if(pick){L.spec.fs=pick.fs;const q=W3(o,pick.s.lx,pick.s.ly);
    L3.push({b:null,o:{ox:q[0],oy:q[1],a:o.a,w:7.6,h:7.6,ov:0},type:'statue',spec:{},r:24});
    labels.push(["C.Y. O'CONNOR STATUE",q[0],q[1],12]);jumps.push(["C.Y. O'Connor statue",q[0],q[1],4]);}
})();
/* A Shed / Gage Roads Brew Co: verandah and beer garden face the water */
(function(){
  const L=reg(fnd('Gage Roads Brew Co')[0],'gage',{ws:1});if(!L)return;const o=L.o,p=wetAt(o,0,o.h/2+4),m=wetAt(o,0,-o.h/2-4);
  L.spec.ws=(m&&!p)?-1:1;
})();
/* WA Maritime Museum: the prow points the way the water runs out furthest along its long axis */
(function(){
  const L=reg(fnd('Western Australian Maritime Museum')[0],'museum',{ps:1});if(!L)return;const o=L.o,al=o.w>=o.h,len=al?o.w:o.h;let best=-1;
  [1,-1].forEach(sg=>{let n=0;for(let d=5;d<=80;d+=5){const lx=al?sg*(len/2+d):0,ly=al?0:sg*(len/2+d);if(wetAt(o,lx,ly))n++;}if(n>best){best=n;L.spec.ps=sg;}});
})();
/* Fremantle Railway Station: footprint is an L, so the main block, a low link and the east wing are separate rectangles inside it */
(function(){
  const sb=fnd('Fremantle Train Station')[0];if(!sb)return;
  const L=reg(sb,'station',{H:7.4,domes:[.07,.52],fs:-1,ent:.8});if(!L)return;const o=L.o,x0=o.ox-o.w/2;
  const fs=1;
  L.spec.fs=fs;L.spec.ent=Math.min(.9,Math.max(.1,(176-x0)/o.w));
  regRect(sb,'station',{H:5.8,fs,low:true,nocanopy:true,domes:[.5]},194,521.5,14,9);
  regRect(sb,'station',{H:7.4,fs,brick:true,domes:[.12]},216,528,30,22);
  jumps.push(['Fremantle Railway Station',o.ox,o.oy,2.6]);
})();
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
// beside the railway on the west edge of the reserve, facing east and west: placed from satellite imagery lined up with this map (29 Dec 2026)
const WH={x:-430.4,y:935.3,R:15,zc:18.5,a:2.339};
/* keep trees clear of the wheel: a pine beside it moves back, small trees in its way go */
(function(){const c=Math.cos(WH.a),s=Math.sin(WH.a),off=t=>[(t.x-WH.x)*c+(t.y-WH.y)*s,(t.y-WH.y)*c-(t.x-WH.x)*s],near=t=>{const o=off(t);return Math.abs(o[0])<18&&Math.abs(o[1])<12;};
  TREES.forEach(t=>{if(!near(t))return;const o=off(t),k=(o[1]<0?-13:13)-o[1];t.x-=s*k;t.y+=c*k;});
  for(let i=trees.length-1;i>=0;i--)if(near(trees[i]))trees.splice(i,1);})();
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
