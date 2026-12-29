/* Traffic lights and road signs. Positions and light timing come from SIG and DIRS in the page (signs.js); this file only draws them.
   Shapes and colours follow photographs of the signs on Canning Highway and at Rous Head: yellow signal and sign poles, black target boards with a white edge, green direction signs with blue route shields. */
import {lift} from './terrain.js?v=4';
export function makeRoadSigns({THREE,K,scene,GY}){
  const TAU=Math.PI*2,{tex,Kit,inst,M,vc}=K,YL='#e0a21a',GV='#9aa2a7',BK='#14171a',WH='#f4f5f3',S=1.15,D=new THREE.Object3D(),col=new THREE.Color();
  const by=t=>SIG.posts.filter(p=>p.t===t),yaw=p=>Math.atan2(p.dy,p.dx); // heading of the traffic; a sign faces back along it
  const place=(geo,mat,L,y=0)=>{if(!L.length)return null;const m=inst(geo,mat,L.map(p=>({x:p.x,y:GY+.1+y,z:p.y,a:-yaw(p)})));scene.add(m);return m;};

  /* ---------- traffic lights ---------- */
  const sig=by('sig');
  {const k=new Kit();k.cyl(0,0,0,.075,4.9*S,YL,.075,8).cyl(0,0,0,.13,.25,YL,.13,8).ball(0,4.9*S,0,.09,YL);
    k.box(-.16,3.05*S,0,.05,1.5*S,.66*S,WH).box(-.19,3.09*S,0,.05,1.42*S,.58*S,BK).box(-.02,3.2*S,0,.24,1.2*S,.36*S,'#1f2326');
    for(let i=0;i<3;i++){const y=(3.42+i*.38)*S;k.box(-.36,y+.13*S,0,.3,.025,.34*S,BK);for(const s of[-1,1])k.box(-.33,y-.06*S,s*.165*S,.24,.2*S,.02,BK);}
    k.box(-.1,1.05,0,.1,.2,.14,'#d9d9d2');place(k.geo(),vc,sig);}
  const lens=new THREE.InstancedMesh(new THREE.CircleGeometry(.165*S,16).rotateY(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#fff'}),Math.max(1,sig.length*3));lens.frustumCulled=false;
  const LY=i=>(4.18-i*.38)*S;sig.forEach((p,n)=>{const c=p.dx,s=p.dy;for(let i=0;i<3;i++){D.position.set(p.x-c*.222,GY+.1+LY(i),p.y-s*.222);D.rotation.set(0,-yaw(p),0);D.updateMatrix();lens.setMatrixAt(n*3+i,D.matrix);lens.setColorAt(n*3+i,col.set('#222'));}p.st=-1;});scene.add(lens);
  const ON=['#ff2d1f','#ffae1a','#2cf07a'],OFF=['#3a100d','#38270a','#0b3018'];

  /* ---------- stop lines ---------- */
  if(SIG.lines.length){const m=inst(new THREE.PlaneGeometry(.45,1).rotateX(-Math.PI/2),M('#e9e9e2',{roughness:.7,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-36}),SIG.lines.map(l=>({x:l.x,y:GY+.235,z:l.y,a:-Math.atan2(l.dy,l.dx),sz:l.w})),false);m.renderOrder=9;scene.add(m);}

  /* ---------- pedestrian crossings ---------- */
  {const L=SIG.zebs.flatMap(z=>z.bars.map(b=>({x:b[0],y:GY+.236,z:b[1],a:-Math.atan2(z.dy,z.dx)})));if(L.length){const m=inst(new THREE.PlaneGeometry(3.6,.6).rotateX(-Math.PI/2),M('#f0f0ea',{roughness:.7,polygonOffset:true,polygonOffsetFactor:-9,polygonOffsetUnits:-36}),L,false);m.renderOrder=9;scene.add(m);}}

  /* ---------- standard signs: one texture per kind ---------- */
  const face=(w,h,fn,px=256)=>new THREE.MeshStandardMaterial({map:tex(px,Math.round(px*h/w),fn),roughness:.55,alphaTest:.5});
  const F='"Arial Narrow",Arial,Helvetica,sans-serif';
  const write=(g,t,x,y,size,mx,c,al='center',w=700,f=F)=>{g.fillStyle=c;g.textAlign=al;g.textBaseline='middle';g.font=w+' '+size+'px '+f;const q=g.measureText(t).width;if(q>mx)g.font=w+' '+Math.floor(size*mx/q)+'px '+f;g.fillText(t,x,y);};
  const std=(L,w,h,y,fn,back='#8f979c')=>{if(!L.length)return;const pl=new THREE.PlaneGeometry(w,h).rotateY(-Math.PI/2);place(pl.clone().translate(-.1,y,0),face(w,h,fn),L);
    const m=face(w,h,(g,W,H)=>{fn(g,W,H);g.globalCompositeOperation='source-in';g.fillStyle=back;g.fillRect(0,0,W,H);});place(pl.rotateY(Math.PI).translate(-.08,y,0),m,L);
    const k=new Kit();k.cyl(0,0,0,.055,y+h*.4,YL,.055,8);place(k.geo(),vc,L);};
  const oct=(g,W,r,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;g.lineTo(W/2+Math.cos(a)*r,W/2+Math.sin(a)*r);}g.closePath();g.fill();};
  std(by('stop'),.95,.95,2.55,(g,W)=>{oct(g,W,W*.54,'#fff');oct(g,W,W*.5,'#c4161c');write(g,'STOP',W/2,W*.52,W*.36,W*.8,'#fff');});
  const tri=(g,W,H)=>{const T=(m,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(m*1.6,m);g.lineTo(W-m*1.6,m);g.lineTo(W/2,H-m*1.7);g.closePath();g.fill();};T(2,'#c4161c');T(W*.075,'#fff');};
  std(by('give'),1.05,.92,2.5,(g,W,H)=>{tri(g,W,H);write(g,'GIVE',W/2,H*.27,W*.17,W*.5,'#15181a');write(g,'WAY',W/2,H*.45,W*.15,W*.32,'#15181a');});
  std(by('rbt'),1.05,.92,2.5,(g,W,H)=>{tri(g,W,H);const x=W/2,y=H*.33,r=W*.115;g.strokeStyle='#15181a';g.lineWidth=W*.035;for(let i=0;i<3;i++){const a=i*TAU/3-1.2;g.beginPath();g.arc(x,y,r,a,a+1.45);g.stroke();const e=a+1.45,ex=x+Math.cos(e)*r,ey=y+Math.sin(e)*r,tx=-Math.sin(e),ty=Math.cos(e);g.fillStyle='#15181a';g.beginPath();g.moveTo(ex+tx*W*.06,ey+ty*W*.06);g.lineTo(ex+Math.cos(e)*W*.045,ey+Math.sin(e)*W*.045);g.lineTo(ex-Math.cos(e)*W*.045,ey-Math.sin(e)*W*.045);g.fill();}});
  const sp=by('speed');for(const v of new Set(sp.map(p=>p.v)))std(sp.filter(p=>p.v===v),.75,.95,2.45,(g,W,H)=>{g.fillStyle='#fff';g.beginPath();g.roundRect(0,0,W,H,W*.08);g.fill();g.strokeStyle='#15181a';g.lineWidth=3;g.stroke();g.strokeStyle='#c4161c';g.lineWidth=W*.1;g.beginPath();g.arc(W/2,H/2,W*.38,0,TAU);g.stroke();write(g,String(v),W/2,H*.52,W*.42,W*.55,'#15181a');});

  /* ---------- direction signs ---------- */
  const arrow=(g,d,x,y,s)=>{g.save();g.translate(x,y);g.rotate({u:0,r:Math.PI/2,l:-Math.PI/2}[d]);g.fillStyle='#fff';g.beginPath();[[0,-s],[s*.62,-s*.28],[s*.34,-s*.28],[s*.17,-s*.42],[s*.17,s],[-s*.17,s],[-s*.17,-s*.42],[-s*.34,-s*.28],[-s*.62,-s*.28]].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill();g.restore();};
  const shield=(g,n,x,y,s)=>{if(typeof n==='string'){g.fillStyle='#6b3f1d';g.strokeStyle='#fff';g.lineWidth=s*.09;g.beginPath();g.moveTo(x-s*.75,y-s*.75);g.lineTo(x+s*.75,y-s*.75);g.lineTo(x+s*.75,y+s*.3);g.lineTo(x,y+s*.95);g.lineTo(x-s*.75,y+s*.3);g.closePath();g.fill();g.stroke();write(g,n.slice(1),x,y-s*.12,s*.85,s*1.25,'#fff');return;}
    g.fillStyle='#1f5fbf';g.strokeStyle='#fff';g.lineWidth=s*.1;g.beginPath();g.moveTo(x-s*.8,y-s*.85);g.quadraticCurveTo(x,y-s*1.02,x+s*.8,y-s*.85);g.quadraticCurveTo(x+s*.95,y+s*.35,x,y+s*.98);g.quadraticCurveTo(x-s*.95,y+s*.35,x-s*.8,y-s*.85);g.closePath();g.fill();g.stroke();write(g,String(n),x,y-s*.05,s*1.1,s,'#fff');};
  const plate=(g,t,x,y,h,mx)=>{g.font='600 '+h*.72+'px '+F;const w=Math.min(mx,g.measureText(t).width+h*.6);g.fillStyle='#fff';g.fillRect(x,y-h/2,w,h);write(g,t,x+w/2,y+h*.04,h*.72,w-h*.4,'#15181a','center',600);};
  const board=(g,W,H,c,r=16)=>{g.fillStyle='#fff';g.beginPath();g.roundRect(0,0,W,H,r);g.fill();g.fillStyle=c;g.beginPath();g.roundRect(6,6,W-12,H-12,r-5);g.fill();};
  const GR='#0c7a43',BL='#1d5fc4',made=[];
  DIRS.forEach(d=>{if(d.x===undefined)return;const w=d.w,W=640;let H,draw;
    if(d.finger){H=230;draw=g=>{plate(g,d.rows[0][2],150,44,78,430);g.fillStyle='#fff';g.beginPath();g.moveTo(0,155);g.lineTo(60,92);g.lineTo(W,92);g.lineTo(W,218);g.lineTo(60,218);g.closePath();g.fill();g.fillStyle=BL;g.beginPath();g.moveTo(10,155);g.lineTo(64,99);g.lineTo(W-7,99);g.lineTo(W-7,211);g.lineTo(64,211);g.closePath();g.fill();g.strokeStyle='#fff';g.lineWidth=16;g.beginPath();g.moveTo(88,120);g.lineTo(52,155);g.lineTo(88,190);g.stroke();write(g,d.rows[0][1],360,157,74,430,'#fff');};}
    else if(d.ring){H=600;const r=d.rows;draw=g=>{g.save();board(g,W,400,BL);g.restore();write(g,'BERTHS 1 & 2',W/2,62,46,420,'#fff');write(g,'RAIL TERMINAL',W/2,116,46,420,'#fff');g.strokeStyle='#fff';g.lineWidth=17;g.beginPath();g.arc(W/2,262,40,0,TAU);g.stroke();for(const[x,y]of[[0,-1],[-1,0],[1,0],[0,1]]){g.beginPath();g.moveTo(W/2+x*48,262+y*48);g.lineTo(W/2+x*92,262+y*(y>0?112:92));g.stroke();}plate(g,r[1][2],28,262,56,196);write(g,'TRUCK',530,238,42,190,'#fff');write(g,'FACILITY',530,286,42,190,'#fff');
        for(const[i,y]of[[3,408],[4,506]]){g.save();g.translate(0,y);board(g,W,90,BL);write(g,r[i][1],260,47,44,440,'#fff');arrow(g,r[i][0],570,45,28);g.restore();}};}
    else if(d.truck){H=400;draw=g=>{board(g,W,H,GR);write(g,'TRUCKS',W/2,72,72,560,'#fff');write(g,'NORTH QUAY',W/2,152,72,560,'#fff');g.fillStyle='#fff';g.fillRect(6,206,W-12,6);write(g,'USE LEACH HWY',245,302,64,430,'#fff');shield(g,7,550,300,56);};}
    else{const c=d.blue?BL:GR,hs=d.rows.map(r=>r[1]&&r[2]?178:112);H=hs.reduce((a,b)=>a+b,0)+16;draw=g=>{board(g,W,H,c);let y=8;d.rows.forEach((r,i)=>{const h=hs[i],m=y+h/2,left=r[0]==='l',tx=left?118:36,mx=(r[3]?(left?380:372):(left?480:470));if(i){g.fillStyle='#fff';g.fillRect(6,y-3,W-12,6);}
        if(r[2])plate(g,r[2],tx,r[1]?y+48:m,62,mx);if(r[1])write(g,r[1],tx,r[2]?y+126:m,68,mx,'#fff','left');if(r[3])shield(g,r[3],left?560:478,m,46);arrow(g,r[0],left?62:576,m,42);y+=h;});};}
    const h=w*H/W,y0=d.finger?2.1:2.3,m=new THREE.Mesh(new THREE.PlaneGeometry(w,h).rotateY(-Math.PI/2),face(w,h,draw,W)),g=new THREE.Group();m.position.set(-.09,y0+h/2,0);m.castShadow=true;
    const b=new THREE.Mesh(m.geometry.clone().rotateY(Math.PI),face(w,h,(q,A,B)=>{draw(q);q.globalCompositeOperation='source-in';q.fillStyle='#8f979c';q.fillRect(0,0,A,B);},128));b.material.map.repeat.set(1,1);b.position.set(-.06,y0+h/2,0);
    const k=new Kit();for(const s of[-1,1])k.cyl(0,0,s*w*.3,.08,y0+h*(d.finger&&s?.9:.94),GV,.08,8);g.add(m,b,k.mesh());g.position.set(d.x,GY+.1,d.y);g.rotation.y=-Math.atan2(d.dy,d.dx);scene.add(g);made.push(g);});

  return{made,update(night,dyn){let ch=false;sig.forEach((p,n)=>{const s=SIG.state(p.S,p.g);if(s!==p.st){p.st=s;for(let i=0;i<3;i++)lens.setColorAt(n*3+i,col.set(i===2-0&&s===2||i===1&&s===1||i===0&&s===0?ON[i]:OFF[i]));ch=true;}
      if(night&&Math.abs(p.x-cam.x)<700&&Math.abs(p.y-cam.y)<700)dyn(p.x-p.dx*.4,GY+.1+LY(s)+lift(p.x,p.y),p.y-p.dy*.4,3.2,s===2?'green':s===1?'amber':'red',1);});if(ch)lens.instanceColor.needsUpdate=true;}};
}
