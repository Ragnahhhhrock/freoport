/* Option 1 preview: replacement ship + crane art for the existing 2D engine. Loaded after index.html's own script. */
(function(){
const wd=(x,y)=>{if(XF){const dx=x-XF.ox,dy=y-XF.oy;x=XF.ox+dx*XF.c-dy*XF.s;y=XF.oy+dx*XF.s+dy*XF.c;}return depth(x,y);};
const sgnOut=(nx,ny)=>{if(XF){const a=nx*XF.c-ny*XF.s,b=nx*XF.s+ny*XF.c;nx=a;ny=b;}return nx*VW.s+ny*VW.c>0;};
// hull lines: half breadth at station s (0 stern..1 bow) and height t (0 waterline..1 deck)
function hb(s,t){let w=1;if(s<.2){const q=1-s/.2;w=1-(.42-.3*t)*q*q;}if(s>.74){const q=(s-.74)/.26;w*=1-Math.pow(q,1.55+1.5*t);}return Math.max(w,0);}
const ST=[0,.03,.07,.12,.2,.35,.55,.74,.8,.85,.89,.925,.95,.97,.985,1];
function ring(s,t,D){const L=s.len,W2=s.wid/2,sheer=u=>u>.8?1.9*Math.pow((u-.8)/.2,2)*t:0,bow=L/2-(1-t)*9;
  const a=[];ST.forEach(u=>a.push([s.x-L/2+u*(bow+L/2),s.y+W2*hb(u,t),D*t+sheer(u)]));for(let i=ST.length-1;i>=0;i--){const u=ST[i];a.push([s.x-L/2+u*(bow+L/2),s.y-W2*hb(u,t),D*t+sheer(u)]);}return a;}
function hull(s,D,col){
  const lv=[0,.16,.45,.75,1],R=lv.map(t=>ring(s,t,D)),n=R[0].length;
  if(env.shA>.02)poly(hull2(R[4].map(p=>[p[0],p[1]]).concat(R[4].map(p=>[p[0]+env.shV[0]*15,p[1]+env.shV[1]*15]))),0,'rgba(0,0,0,'+(env.shA*.8).toFixed(2)+')');
  for(let k=0;k<4;k++)for(let i=0;i<n;i++){const j=(i+1)%n,a=R[k][i],b=R[k][j],c=R[k+1][j],d=R[k+1][i];let nx=-(R[4][j][1]-R[4][i][1]),ny=R[4][j][0]-R[4][i][0];const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;
    if(!sgnOut(nx,ny))continue;const w=XF?[nx*XF.c-ny*XF.s,nx*XF.s+ny*XF.c]:[nx,ny];
    // kN takes local normals inside withFrame
    const f=shade(k?col:'#8a2f27',kN(nx,ny,0)*(k?.86+.07*k:.9));polyP([a,b,c,d],f);ctx.strokeStyle=f;ctx.lineWidth=.7;ctx.stroke();}
  // bulwark: far side first, then deck, then draught line
  polyP(R[4],shade('#6d3b34',env.kT*.92));
  const dk=ring(Object.assign({},s,{len:s.len-3,wid:s.wid-2.4}),1,D);polyP(dk,shade('#8c4a40',env.kT*.95));
  ctx.beginPath();R[4].forEach((p,i)=>{const q=P(...p);i?ctx.lineTo(...q):ctx.moveTo(...q);});ctx.closePath();ctx.strokeStyle=shade('#f3f5f6',env.kS);ctx.lineWidth=Math.max(.6,.5*cam.z);ctx.stroke();
  return D;
}
const ln=(a,b,w,c)=>line3(a[0],a[1],a[2],b[0],b[1],b[2],w,c);
function rail(x0,y0,x1,y1,z){const c=shade('#eef1f2',env.kS),n=Math.max(1,Math.round(Math.hypot(x1-x0,y1-y0)/3));ln([x0,y0,z+1.1],[x1,y1,z+1.1],.18,c);if(cam.z>1.6){ln([x0,y0,z+.55],[x1,y1,z+.55],.1,c);for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),y=lerp(y0,y1,i/n);ln([x,y,z],[x,y,z+1.1],.12,c);}}}
function cbox(x,y,w,h,z0,z1,c,liv){ // container with corrugation, corner posts and door bars
  box(x,y,w,h,z1,mixHex(c,'#d9d6cf',.16),c,false,z0);if(cam.z<1.1)return;
  visWalls().forEach(f=>{const long=f==='S'||f==='N',sp=long?w:h,k=wallK(f),n=long?Math.round(sp/1.1):2;
    for(let i=1;i<n;i++){const q=wall(f,x,y,w,h,i*sp/n-.16,i*sp/n+.16,z0+.3,z1-.3);polyP(q,shade(c,k*.84));}
    const e=wall(f,x,y,w,h,0,sp,z0,z1);ctx.strokeStyle='rgba(12,16,20,.45)';ctx.lineWidth=.6;ctx.beginPath();e.forEach((p,i)=>{const q=P(...p);i?ctx.lineTo(...q):ctx.moveTo(...q);});ctx.closePath();ctx.stroke();});
}
function glazing(x,y,w,h,z0,z1){visWalls().forEach(f=>{const sp=(f==='S'||f==='N')?w:h;polyP(wall(f,x,y,w,h,.4,sp-.4,z0,z1),glassCol(f));if(cam.z>1){const n=Math.round(sp/2);for(let i=1;i<n;i++)polyP(wall(f,x,y,w,h,i*sp/n-.12,i*sp/n+.12,z0,z1),shade('#eef1f3',wallK(f)));}});}
function ports(x,y,w,h,z){visWalls().forEach(f=>{const sp=(f==='S'||f==='N')?w:h,n=Math.max(2,Math.floor(sp/2.4));for(let i=0;i<n;i++){const u=(i+.5)*sp/n;polyP(wall(f,x,y,w,h,u-.42,u+.42,z+1.1,z+2),glassCol(f));}});}
const oldShip=drawShip;
window.drawShip=drawShip=function(s){
  const kind=s.kind||s.d.kind;if(kind!=='cont')return oldShip(s);
  const L=s.len,W=s.wid,D=11;
  if(s.moving){ctx.globalAlpha=.2;poly([[s.x-L/2,s.y-W*.3],[s.x-L/2-70,s.y-W*.9],[s.x-L/2-70,s.y+W*.9],[s.x-L/2,s.y+W*.3]],0,'#ffffff');ctx.globalAlpha=1;}
  hull(s,D,mixHex(s.hull,'#ffffff',.06));
  const parts=[],add=(x,y,f)=>parts.push([wd(x,y),f]);
  const X=v=>s.x+v;
  // cargo: bays of 40 ft boxes, 11 across, lashing bridges between
  const bay=13.4,rows=11,bw=(W-2)/rows,x0=-L/2+44,n=Math.floor((L/2-24-x0)/bay);
  for(let i=0;i<n;i++){const bx=X(x0+i*bay),u=(x0+i*bay+L/2+bay)/L,lim=(W/2-1)*hb(Math.min(1,u),1);
    parts.push([wd(bx+6,s.y)-1e6,()=>box(bx,s.y-lim,12.2,lim*2,D+1.7,'#7e4a42','#6d3f38',false,D)]);
    for(let r=0;r<rows;r++){const y=s.y-W/2+1+r*bw;if(Math.abs(y+bw/2-s.y)+bw/2>lim+.4)continue;
      const cg=s.cargo[(i*4+Math.floor(r/3))%s.cargo.length],ti=Math.round((cg.t+1.4+((i*7+r*3)%3)*.5)*s.load*1.05);
      if(ti<=0)continue;add(bx+6,y+bw/2,()=>{for(let k=0;k<ti;k++){const c=s.cargo[(i*5+r*7+k*11)%s.cargo.length].cl[(r+k)%4];cbox(bx,y+.08,12.2,bw-.16,D+1.7+k*2.7,D+1.7+(k+1)*2.7-.06,c);}});}
    const lx=bx+12.75;for(const sd of[-1,1])add(lx,s.y+sd*(lim-1),()=>box(lx-.4,s.y+sd*(lim-1)-.6,.8,1.2,D+9,'#c8cdd0','#aeb5b9',false,D));}
  // accommodation block
  const ax=X(-L/2+21),aw=12,ay=s.y-W/2+4,ah=W-8;
  add(ax+aw/2,s.y,()=>{
    for(let k=0;k<7;k++){const z=D+k*3;box(ax,ay,aw,ah,z+3,'#eef1f2','#f6f7f8',false,z);ports(ax,ay,aw,ah,z);if(cam.z>1)visWalls().forEach(f=>polyP(wall(f,ax,ay,aw,ah,0,(f==='S'||f==='N')?aw:ah,z+2.78,z+3),shade('#b9c1c6',wallK(f))));}
    const z=D+21;box(ax-1,s.y-W/2,aw+1,W,z+.7,'#e4e8ea','#cfd5d9',false,z);
    box(ax+3,s.y-W/2+7,aw-3,W-14,z+4,'#f7f8f9','#f6f7f8',false,z+.7);glazing(ax+3,s.y-W/2+7,aw-3,W-14,z+1.8,z+3.3);
    [[ax-1,s.y-W/2,ax-1,s.y+W/2],[ax+aw,s.y+W/2,ax-1,s.y+W/2],[ax+aw,s.y-W/2,ax-1,s.y-W/2]].forEach(r=>rail(r[0],r[1],r[2],r[3],z+.7));
    const m=[ax+7,s.y,z+4];ln(m,[m[0],m[1],m[2]+11],.6,shade('#f0f2f3',env.kS));ln([m[0],m[1]-3.5,m[2]+7],[m[0],m[1]+3.5,m[2]+7],.4,shade('#f0f2f3',env.kS));box(m[0]-.3,m[1]-2.4,.6,4.8,m[2]+9.6,'#fff','#dfe4e7',false,m[2]+9);
    cylZ(ax+6,s.y-6,1.2,m[2],m[2]+2,'#ffffff','#e8ecee');cylZ(ax+6,s.y+6,1.2,m[2],m[2]+2,'#ffffff','#e8ecee');
    lamp(ax+aw,s.y,z,30,'warm',.8);lamp(m[0],m[1],m[2]+11,10,'red',1);});
  // lifeboats
  for(const sd of[-1,1])add(ax+5,s.y+sd*(W/2-1.5),()=>{box(ax+1,s.y+sd*(W/2-2)-1.4,8.4,2.8,D+9,'#f0742a','#e2621b',false,D+6.6);ln([ax+2,s.y+sd*(W/2-3.5),D+11],[ax+2,s.y+sd*(W/2-1),D+9],.35,shade('#eef1f2',env.kS));ln([ax+8.5,s.y+sd*(W/2-3.5),D+11],[ax+8.5,s.y+sd*(W/2-1),D+9],.35,shade('#eef1f2',env.kS));});
  // funnel casing
  const fx=X(-L/2+11);add(fx,s.y,()=>{box(fx-4.5,s.y-7,10,14,D+9,'#e9edef','#f1f3f4',false,D);box(fx-3.5,s.y-4,7,8,D+22,'#2a2f33',s.fun,false,D+9);visWalls().forEach(f=>{const sp=(f==='S'||f==='N')?7:8;polyP(wall(f,fx-3.5,s.y-4,7,8,0,sp,D+20,D+22),shade('#23282c',wallK(f)));polyP(wall(f,fx-3.5,s.y-4,7,8,0,sp,D+14.5,D+16.5),shade('#f4f6f7',wallK(f)));});cylZ(fx-1,s.y-1.4,.7,D+22,D+24.5,'#1d2124','#3a4147');cylZ(fx+1.2,s.y+1.4,.6,D+22,D+24,'#1d2124','#3a4147');});
  // foredeck: breakwater, windlasses, foremast
  const px=X(L/2-20);add(px,s.y,()=>{box(px-3,s.y-7.5,.8,15,D+4.5,'#d8dde0','#e6eaec',false,D+.6);[-3.4,3.4].forEach(o=>{box(px+2,s.y+o-1.3,3,2.6,D+3,'#5f7d6b','#4d6a59',false,D+1);});ln([px+7,s.y,D+1],[px+7,s.y,D+13],.7,shade('#f0f2f3',env.kS));ln([px+7,s.y-1.6,D+11],[px+7,s.y+1.6,D+11],.4,shade('#f0f2f3',env.kS));lamp(px+7,s.y,D+13,14,'white',.6);});
  const sx=X(-L/2+3);add(sx,s.y,()=>{[-7,0,7].forEach(o=>box(sx,s.y+o-1.2,2.4,2.4,D+2,'#5f7d6b','#4d6a59',false,D));});
  parts.sort((a,b)=>a[0]-b[0]).forEach(p=>p[1]());
  for(let i=0;i<6;i++)lamp(X(-L/2+60+i*(L-90)/5),s.y+W/2-1,D,12,'white',.4);
  lamp(X(L/2-10),s.y+W*.2,D,10,'green',1);lamp(X(L/2-10),s.y-W*.2,D,10,'red',1);
};
/* cranes: beams get a lit and a shaded face so they read as steel box sections */
function beam(a,b,w,c){const p=P(...a),q=P(...b),z=cam.z*1.05,dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1;let nx=-dy/l,ny=dx/l;if(nx>0||(nx===0&&ny>0)){nx=-nx;ny=-ny;}
  const W=Math.max(1,w*z),st=(o,ww,col)=>{ctx.strokeStyle=col;ctx.lineWidth=ww;ctx.beginPath();ctx.moveTo(p[0]+nx*o,p[1]+ny*o);ctx.lineTo(q[0]+nx*o,q[1]+ny*o);ctx.stroke();};
  ctx.lineCap='butt';const k=env.kS;st(0,W,shade(c,k*.62));st(W*.2,W*.6,shade(c,Math.max(k,.5)*1.02));if(W>4)st(W*.42,W*.12,shade(c,env.kT*1.1));}
window.drawCrane=drawCrane=function(c){
  const x=c.cx,q=QN,wht=c.liv==='wht',C=wht?'#dfe4e7':'#d9481f',C2=wht?'#aeb6bb':'#b73a16',S='#e6eaec',G='#767e84';
  const HB=46,AP=78,y0=q-3,y1=q-29,B=(a,b,w,k)=>beam(a,b,w,k||C);
  if(env.shA>.02)[[x-10.5,y1-1,3,28],[x+7.5,y1-1,3,28]].forEach(r=>shadowRect(...r,18));
  // far leg pair first
  const legs=[[x-9,y1],[x-9,y0],[x+9,y1],[x+9,y0]].sort((a,b)=>depth(...a)-depth(...b));
  const bogie=(lx,ly)=>{for(let i=-1;i<=1;i+=2){box(lx+i*2.6-1.9,ly-1,3.8,2,2.3,'#4a5157','#3a4046',false,.9);for(let k=-1;k<=1;k+=2)box(lx+i*2.6+k*1-.6,ly-.6,1.2,1.2,1.1,'#1b1f22','#14171a',false,0);}box(lx-3.2,ly-1.1,6.4,2.2,4,C,C2,false,2.4);};
  legs.forEach(l=>{bogie(...l);});
  const side=sx=>{B([sx,y1,16],[sx,y0,16],2);B([sx,y1,HB-2],[sx,y0,HB-2],2.2);B([sx,y1,17],[sx,y0,HB-4],1.1,C2);B([sx,y0,4],[sx,y0,HB],2.5);B([sx,y1,4],[sx,y1,HB],2.5);};
  const ss=depth(x-9,q)<depth(x+9,q)?[-9,9]:[9,-9],yy=depth(x,y1)<depth(x,y0)?[y1,y0]:[y0,y1];
  side(x+ss[0]);
  B([x-9,yy[0],4.6],[x+9,yy[0],4.6],1.8,C2);B([x-9,yy[0],HB-2],[x+9,yy[0],HB-2],2.4);
  // stair tower on the landside leg
  if(cam.z>1){const sx=x-11.2,K=shade('#c9d0d4',env.kS);for(let i=0;i<9;i++){const z=4+i*4.6,f=i%2;ln([sx,y1+(f?4:-1),z],[sx,y1+(f?-1:4),z+4.6],.4,K);ln([sx,y1-1,z+4.6],[sx,y1+4,z+4.6],.3,K);}}
  B([x-9,yy[1],4.6],[x+9,yy[1],4.6],1.8,C2);B([x-9,yy[1],HB-2],[x+9,yy[1],HB-2],2.4);
  side(x+ss[1]);
  // twin girder with trussed walkway
  const gird=(ya,za,yb,zb,n)=>{ss.map(o=>o/9*3).forEach(o=>{B([x+o,ya,za],[x+o,yb,zb],1.7,S);const K=shade('#b4bcc1',env.kS);if(cam.z>.8){ln([x+o,ya,za+3],[x+o,yb,zb+3],.35,K);for(let i=0;i<n;i++){const a=i/n,b=(i+.5)/n,e=(i+1)/n,Y=t=>lerp(ya,yb,t),Z=t=>lerp(za,zb,t);ln([x+o,Y(a),Z(a)+.8],[x+o,Y(b),Z(b)+3],.25,K);ln([x+o,Y(b),Z(b)+3],[x+o,Y(e),Z(e)+.8],.25,K);}}});for(let i=0;i<=n;i+=2){const t=i/n,Y=lerp(ya,yb,t),Z=lerp(za,zb,t);B([x-3,Y,Z],[x+3,Y,Z],.8,S);}};
  gird(q-52,HB,q-1,HB,10);
  box(x-5,q-47,10,15,HB+8,wht?'#e6eaec':'#e4572d',C,false,HB+1.4);glazing(x-5,q-47,10,15,HB+4.4,HB+5.8);box(x-3,q-51.5,6,4,HB+3,'#6b7379','#5b6369',false,HB-1);
  // apex frame
  [-6,6].forEach(o=>{B([x+o,y0-2,HB],[x+o*.35,q-5,AP],1.3);B([x+o,y1,HB],[x+o*.35,q-6,AP],.8,C2);});B([x-2.6,q-5,AP],[x+2.6,q-5,AP],1.2);
  const a=c.raise*1.25,R=62,tip=r=>[q-1+Math.cos(a)*r,HB+Math.sin(a)*r];const t1=tip(R),tm=tip(R*.5);
  gird(q-1,HB,t1[0],t1[1],12);
  const K=shade('#cdd4d8',env.kS);[-2.2,2.2].forEach(o=>{ln([x+o,q-5,AP],[x+o*1.3,t1[0]-3*Math.cos(a),t1[1]-3*Math.sin(a)+3],.55,K);ln([x+o,q-5,AP],[x+o*1.3,tm[0],tm[1]+3],.55,K);ln([x+o,q-5,AP],[x+o*1.3,q-44,HB+3],.55,K);});
  const ty=c.raise<.15?q+c.tr:q-6;
  box(x-3.6,ty-3,7.2,6,HB+.3,'#4a5157','#383f45',false,HB-2);box(x+3.8,ty-1.6,2.8,3.4,HB-2.2,'#f1f3f4','#e3e8ea',false,HB-5.2);glazing(x+3.8,ty-1.6,2.8,3.4,HB-4.6,HB-2.9);
  if(c.raise<.15){const h=c.h*.74;[[-3,-1.4],[3,-1.4],[-3,1.4],[3,1.4]].forEach(o=>ln([x+o[0],ty+o[1],h+4],[x+o[0]*.8,ty+o[1],HB-2],.18,'#1d2226'));
    if(c.hang&&c.col)cbox(x-6.1,ty-1.3,12.2,2.6,h+.5,h+3.2,c.col);box(x-6.1,ty-1.2,12.2,2.4,h+4.1,'#f2b632','#d99a1c',false,h+3.3);box(x-2,ty-1,4,2,h+5.2,'#3a4147','#2e353a',false,h+4.1);}
  lamp(x,q-5,AP,12,'red',1);lamp(x,t1[0],t1[1],12,'red',1);lamp(x+9,q-3,HB-4,24,'white',.5);lamp(x,q+20,HB-1,20,'white',.35);
};
})();
