/* The Whalers Tunnel through Arthur Head, 1837-38: the High Street entrance, the bore, the steel canopy at Bathers Beach, the cliffs round it, and people walking through.
   Line and length: OpenStreetMap way 50063847 (46.5 m; the City of Fremantle gives 46 m today). The first tunnel was 3.62 m wide and 4.27 m high (Chauncey's survey, 1844).
   Looks follow photographs of the tunnel from March 2022 (Fremantle Shipping News) and older ones on freotopia.org; the list is in tools/refs/SOURCES.md. Heights and widths today, colours and small fittings are judged from them by eye.
   The cutwork in the canopy is our own pattern of waves and stars, not the artist's, and the painted poles beside the path are left out, as they are somebody's artwork.
   The cliff line, sand and paths are the bluff, apron and fpath records made by tools/3d/arthur-head.py. Check after changes: node tools/audit/tunnel.js */
import {makeWalkers} from './walkers.js?v=2';
const D2=Math.PI/180,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot;
export const PORTAL={x:-416.5,z:543.3,a:30*D2-Math.PI/2};               // middle of the High Street wall; its own x runs along the wall, z out towards the town
const pl=(x,z)=>[PORTAL.x+x*Math.cos(PORTAL.a)-z*Math.sin(PORTAL.a),PORTAL.z+x*Math.sin(PORTAL.a)+z*Math.cos(PORTAL.a)];
export const inPortal=(X,Z)=>{const c=Math.cos(PORTAL.a),s=Math.sin(PORTAL.a),u=X-PORTAL.x,v=Z-PORTAL.z;return[u*c+v*s,-u*s+v*c];};
/* the middle of the way through, s metres from the face of the High Street wall. Negative: out on the forecourt. LEN: mouth of the canopy */
const WAY=[pl(0,2.4),pl(0,1),pl(0,-2.2),[-461.1,529.3],[-473.2,528.4],[-479.7,527.4],[-486,525.3],[-505,527.3]];
const PT=(()=>{const L=[];for(let i=1;i<WAY.length;i++){const a=WAY[i-1],b=WAY[i],n=Math.max(1,Math.round(hyp(b[0]-a[0],b[1]-a[1])/.25));for(let k=0;k<n;k++)L.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}L.push(WAY[WAY.length-1]);
  // corners eased over a metre and a half either side
  const S=L.map((p,i)=>{const w=Math.min(6,i,L.length-1-i);let x=0,y=0;for(let k=-w;k<=w;k++){x+=L[i+k][0];y+=L[i+k][1];}return[x/(2*w+1),y/(2*w+1)];});let d=-1.4;S.forEach((p,i)=>{if(i)d+=hyp(p[0]-S[i-1][0],p[1]-S[i-1][1]);p.push(d);});return S;})();
export const S0=PT[0][2],S1=PT[PT.length-1][2];
const find=s=>{let a=0,b=PT.length-1;while(b-a>1){const m=a+b>>1;PT[m][2]<=s?a=m:b=m;}return a;};
export const along=s=>{const i=find(cl(s,S0,S1)),p=PT[i],q=PT[i+1],f=cl((s-p[2])/(q[2]-p[2]),0,1),h=k=>{const a=PT[Math.max(0,k-5)],b=PT[Math.min(PT.length-1,k+6)];return[b[0]-a[0],b[1]-a[1]];},u=h(i),v=h(i+1);return{x:p[0]+(q[0]-p[0])*f,y:p[1]+(q[1]-p[1])*f,a:Math.atan2(u[1]*(1-f)+v[1]*f,u[0]*(1-f)+v[0]*f)};};
export const ROCK=(()=>{let b=0,d=9;for(const p of PT){const e=hyp(p[0]+461.1,p[1]-529.3);if(e<d){d=e;b=p[2];}}return b;})(),LEN=ROCK+6.8; // where the rock ends, and the canopy
// the canopy's length is measured off a photograph: about 1.8 times its width. The outline on the map, 11.3 m, is too long
const VEST=3.3,MID=ROCK-21;                                            // end of the wide brick entrance; where the plaster gives way to rougher rock under a steel mesh
const LAMPS=[];for(let s=VEST+3;s<ROCK-1;s+=6.2)LAMPS.push(s);
/* how much daylight and lamplight reaches s: 1 outside */
const day=s=>s<0||s>LEN?1:s>ROCK?.6+.4*(s-ROCK)/(LEN-ROCK):Math.min(1,.3+.75*Math.exp(-s/8)+.5*Math.exp(-(ROCK-s)/8)),glo=s=>s<1||s>ROCK+1?0:LAMPS.reduce((m,l)=>Math.max(m,Math.exp(-(((s-l)/2.3)**2))),0);
const lit=s=>Math.min(1,day(s)+.26*glo(s));
export const floorOf=GY=>GY+.14;

/* everything that stays still, called from landmarks.js with its own building tools */
export function makeWhalers({THREE,K,GY,root,put,light,blTop,small,of}){
  const V3=THREE.Vector3,col=new THREE.Color(),base=root(0,0,0,0),F=GY+.14;
  const h2=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v);},vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return(h2(i,j)*(1-u)+h2(i+1,j)*u)*(1-v)+(h2(i,j+1)*(1-u)+h2(i+1,j+1)*u)*v;},fb=(x,y)=>vn(x,y)*.55+vn(x*2.1+7,y*2.1+3)*.3+vn(x*4.3+1,y*4.3+9)*.15;
  const mixc=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),cl(t,0,1)),dk=(c,s)=>'#'+new THREE.Color(c).multiplyScalar(lit(s)).getHexString();
  /* a surface over a grid of points, each {p:[x,y,z], c:Color, g:lamplight}. Lamplight shows after dark */
  const skinM=(rough,flat)=>{const m=K.M('#fff',{vertexColors:true,side:THREE.DoubleSide,roughness:rough,flatShading:flat,emissive:'#ffc58a',emissiveIntensity:0});K.glow.push([m,.62]);
    m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aGlo;varying float vGlo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvGlo=aGlo;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vGlo;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance=(totalEmissiveRadiance*1.25+vec3(.2,.13,.06))*vGlo*vColor.rgb;');};return m;};
  const plaster=skinM(.95,false),rock=skinM(1,true),steel=skinM(.7,false);
  const sheet=(rows,mat,name,cast=false,skip)=>{const P=[],C=[],G=[],I=[],w=rows[0].length;rows.forEach(r=>r.forEach(v=>{P.push(...v.p);C.push(v.c.r,v.c.g,v.c.b);G.push(v.g||0);}));for(let i=0;i<rows.length-1;i++)for(let j=0;j<w-1;j++){if(skip&&skip(rows[i][j],rows[i+1][j+1]))continue;const k=i*w+j;I.push(k,k+w,k+1,k+1,k+w,k+w+1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)).setAttribute('color',new THREE.Float32BufferAttribute(C,3)).setAttribute('aGlo',new THREE.Float32BufferAttribute(G,1));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.name=name;m.castShadow=cast;m.receiveShadow=true;put({build:()=>m},name);return m;};
  // half an outline: straight sides up to sp, then half an ellipse up to top. Points run from one foot over to the other: [across, height]
  const arch=(w,sp,top,n=18,foot=0)=>{const L=[];for(let i=0;i<5;i++)L.push([-w,foot+(sp-foot)*i/5]);for(let i=0;i<=n;i++){const a=Math.PI*(1-i/n);L.push([Math.cos(a)*w,sp+Math.sin(a)*(top-sp)]);}for(let i=4;i>=0;i--)L.push([w,foot+(sp-foot)*i/5]);return L;};
  const spot=(s,u,h)=>{const q=along(s);return[q.x-Math.sin(q.a)*u,F+h,q.y+Math.cos(q.a)*u];};
  const tube=(s0,s1,ds,sh,rough,paint,mat,name,cast)=>{const n=Math.max(1,Math.round((s1-s0)/ds)),rows=[];for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n,A=typeof sh==='function'?sh(s):sh;rows.push(A.map(([u,h],j)=>{const r=rough?fb(s*1.1+3,j*.55+(u>0?40:0))*rough:0,l=hyp(u,Math.max(0,h-1.6))||1;return{p:spot(s,u*(1+r/l),h+(h>1.6?(h-1.6)*r/l:0)),c:paint(s,u,h,j).multiplyScalar(lit(s)),g:glo(s)*(.35+.65*cl(h/3.4,0,1))};}));}return sheet(rows,mat,name,cast);};
  const annulus=(s,A,B,c,name)=>sheet([A,B].map(o=>o.map(([u,h])=>({p:spot(s,u,h),c:new THREE.Color(c).multiplyScalar(lit(s)),g:glo(s)}))),plaster,name);

  /* ---------- inside ---------- */
  const aV=arch(2.5,1.75,3.95),aB=arch(1.82,1.75,3.5),aR=arch(2.25,2.1,4),BR=['#8f7f68','#a08e74','#7c6e5b'];
  tube(-.05,VEST,small?.4:.22,aV,.1,(s,u,h,j)=>h>1.7?mixc(BR[(Math.round(s/.22)+j)%3],'#5f564a',fb(s*2,j)*.5):mixc('#93866f','#5e564b',fb(s*1.5,h*2+u)),rock,'Whalers Tunnel entrance'); // rubble below, brick arch over
  annulus(VEST,aB,arch(2.95,1.75,4.3),'#8a7c66','Whalers Tunnel step');
  tube(VEST,MID,small?.9:.5,aB,.09,(s,u,h)=>{const t=fb(s*.45+(u>0?9:0),h*.8),d=cl((1.1-h)/1.4,0,1);return mixc(mixc('#fbeab8','#ead69d',fb(s*1.3,h*2+u)),'#7a7060',cl((t-.52)*2.6,0,.8)+d*.3);},plaster,'Whalers Tunnel plaster'); // sprayed lining: pale ochre, stained where water has come through
  annulus(MID,aB,arch(2.75,2.1,4.4),'#7b6c55','Whalers Tunnel step');
  tube(MID,ROCK+.3,small?.8:.42,aR,.3,(s,u,h)=>mixc(mixc('#c4ab84','#a08f76',fb(s*.8,h*1.4+(u>0?5:0))),'#6b6053',cl((fb(s*1.7+4,h*2.2)-.45)*2,0,.75)),rock,'Whalers Tunnel rock');
  annulus(ROCK+.38,arch(1.84,1.8,3.62),arch(2.75,2.1,4.4),'#3a2a20','Whalers Tunnel step');
  // curved steel mesh under the roof at the beach end, on ribs, with the lamp cable along its crown
  const mesh=arch(2.02,2.2,3.62,14).slice(5,20),M0=MID+.5,M1=ROCK-1.2;tube(M0,M1,1.5,mesh,0,()=>new THREE.Color('#77726a'),steel,'Tunnel roof mesh');
  // the floor, dusty concrete, from the forecourt out to the beach path
  {const rows=[];for(let s=S0-.2;s<=ROCK+13;s+=.6){const w=s<VEST?2.62:s<MID?1.95:s<ROCK+.4?2.6:s<LEN?1.86:1.75;rows.push([-1,-.5,0,.5,1].map(u=>({p:spot(s,u*w,s<0?-.02:0),c:mixc('#cfc5b2','#b0a590',fb(s*.9,u*2+5)).multiplyScalar(lit(s)),g:glo(s)*.55})));}sheet(rows,plaster,'Whalers Tunnel floor');}

  const at=(s,u=0,h=0)=>{const q=along(s),p=spot(s,u,h);return base.sub(p[0],p[1],p[2],-q.a);}; // frame: x onwards to the beach, z to the right of the way through
  for(let s=M0;s<=M1+.01;s+=1.5){const L=mesh.map(([u,h])=>[0,h-.03,u]),f=at(s);for(let i=1;i<L.length;i++)f.beam(L[i-1],L[i],.05,dk('#8d8a84',s),.05);}
  for(const u of[-2.02,2.02])for(let s=M0;s<M1;s+=2){const a=spot(s,u,2.2),b=spot(Math.min(M1,s+2),u,2.2);base.beam(a,b,.09,dk('#6d685f',s),.09);}
  // lamps on a cable along the crown
  {const bulb=new K.Kit();for(const s of LAMPS){const h=s<MID?3.38:3.5,p=spot(s,0,h-.12);bulb.box(p[0],p[1]-.05,p[2],.16,.1,.16,'#fff');}for(let s=VEST;s<ROCK-2;s+=1.5){const h=s<MID?3.4:3.54;base.beam(spot(s,.02,h),spot(s+1.5,.02,s+1.5<MID?3.4:3.54),.035,dk('#26241f',s),.05);}const bm=new THREE.MeshStandardMaterial({color:'#fff6e4',emissive:'#fff0d2',emissiveIntensity:1.1});const m=bulb.mesh(bm);m.castShadow=false;put({build:()=>m},'Tunnel lamps');}
  // barred recesses in the rough walls, dark behind
  for(const[s,u]of[[MID+4,-1],[MID+7.5,1],[MID+11.5,-1],[MID+13,1],[MID+16.5,1]]){const w=at(s,u*2.27),Z=u*.02,I=dk('#4b4a47',s);w.bx(-.62,.62,.55,2.35,Math.min(0,u*.12),Math.max(0,u*.12),'#0c0b0a');for(let i=-4;i<=4;i++)w.bx(i*.14-.015,i*.14+.015,.5,2.4,-u*.07-.015,-u*.07+.015,I);for(const y of[.62,1.45,2.25])w.bx(-.66,.66,y,y+.05,-u*.09-.02,-u*.09+.02,I);}
  // split posts and rope that keep people off the walls
  for(const u of[-1.72,1.72]){let last=null;for(let s=MID+1.6;s<ROCK-1.6;s+=2.6){const b=at(s,u);b.bx(-.08,.08,0,.92,-.07,.07,dk('#a39c8f',s)).pyr(0,.92,0,.16,.06,dk('#a39c8f',s),'plain');const p=spot(s,u,.8);if(last){const m=last.map((v,i)=>(v+p[i])/2);m[1]-=.13;const c=dk('#4a443b',s);base.rod(last,m,.016,c,4).rod(m,p,.016,c,4);}last=p;}}
  // the sign on a slanting stand just inside
  at(VEST+.7,-1.55).bx(-.05,.05,0,1,-.05,.05,dk('#8d9396',VEST),'metal').ext([[-.3,.95],[.3,1.2],[.3,1.25],[-.3,1]],-.28,.56,dk('#aab0b3',VEST),'metal');
  /* gates, 1938: straight and wavy bars by turns, with a band of rings; the head is fixed, both leaves stand open against the walls */
  const gate=(s,w,sp,top,dir)=>{const I=dk('#2b3038',Math.min(s,4)),f=at(s),y0=2.42,arcY=z=>sp+Math.sqrt(Math.max(0,1-(z/w)**2))*(top-sp),r=.135;
    f.bx(-.03,.03,y0-.04,y0,-w,w,I).bx(-.03,.03,y0+2*r,y0+2*r+.04,-w*.98,w*.98,I).bx(-.04,.04,y0-.05,top-.04,-.035,.035,I);
    const ring=(g,x,y,z,q)=>g.put(new THREE.TorusGeometry(r-.012,.014,4,12).rotateY(q).translate(x,y,z),I);
    const wave=(g,a,b,step=.12)=>{let p=a;const n=Math.max(2,Math.round((b[1]-a[1])/step));for(let i=1;i<=n;i++){const t=i/n,o=Math.sin(i*1.2)*.035,q=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];q[g.along]+=i<n?o:0;g.f.beam(p,q,.022,I);p=q;}};
    for(let i=-Math.floor((w-.1)/(2*r));i<=(w-.1)/(2*r);i++){const z=i*2*r;ring(f,0,y0+r,z,Math.PI/2);const t=arcY(z)-.03;if(t>y0+.35)(i%2)?wave({f,along:2},[0,y0+2*r,z],[0,t,z]):f.bx(-.012,.012,y0+2*r,t,z-.012,z+.012,I);}
    let p=null;for(let i=0;i<=20;i++){const a=Math.PI*i/20,q=[0,sp+Math.sin(a)*(top-sp)-.03,Math.cos(a)*(w-.03)];if(q[1]>y0){if(p)f.beam(p,q,.05,I);p=q;}}
    for(const u of[-1,1]){const g=base.sub(...spot(s+dir*.05,u*(w-.1),0),-along(s).a-u*dir*.09),X=q=>q*dir,W=1.6;g.bx(Math.min(0,X(W)),Math.max(0,X(W)),.1,.15,-.025,.025,I).bx(Math.min(0,X(W)),Math.max(0,X(W)),2,2.04,-.025,.025,I).bx(Math.min(0,X(W)),Math.max(0,X(W)),2.3,2.34,-.025,.025,I);
      for(const e of[0,W])g.bx(X(e)-.03,X(e)+.03,.05,2.36,-.03,.03,I);for(let i=1;i<11;i++){const x=X(W*i/11);i%2?g.bx(x-.012,x+.012,.12,2.02,-.012,.012,I):wave({f:g,along:0},[x,.12,0],[x,2.02,0],.16);}for(let i=0;i<5;i++)ring(g,X(.16+i*.32),2.17,0,0);}};
  gate(1.15,2.46,1.75,3.92,1);gate(ROCK-.9,2.2,2.1,3.9,-1);

  /* ---------- the High Street front: rendered limestone, one stair up behind the right-hand parapet. The other flight went in the 1960s for the railway ---------- */
  const p=root(PORTAL.x,PORTAL.z,PORTAL.a),L='#cfbb92',Lt='#e9ddbd',Ld='#b7a37c';
  {const o=new THREE.Shape();[[-9.6,0],[-9.6,4.75],[-5.1,5.15],[-1.7,6.75],[1.7,6.75],[5,5.2],[5.7,5.1],[9.9,1.15],[9.9,0]].forEach((q,i)=>i?o.lineTo(q[0],q[1]):o.moveTo(q[0],q[1]));const h=new THREE.Path();h.moveTo(-2.5,.02);h.lineTo(-2.5,1.89);h.absellipse(0,1.89,2.5,2.2,Math.PI,0,true);h.lineTo(2.5,.02);h.lineTo(-2.5,.02);o.holes.push(h);
   p.ext(o,-.5,1.5,L,'conc',24);
   // pale ring round the arch, coping, sunk panel, buttress lines, plaque, and stains down the render
   for(let i=0;i<24;i++){const a=Math.PI*i/24,b=Math.PI*(i+1)/24,q=t=>[Math.cos(t)*2.62,1.89+Math.sin(t)*2.32,1.02];p.beam(q(a),q(b),.06,'#e0cd9c',.26);}
   for(const[a,b]of[[[-9.75,4.8],[-5.1,5.2]],[[-5.1,5.2],[-1.7,6.8]],[[-1.7,6.8],[1.7,6.8]],[[1.7,6.8],[5,5.25]],[[5,5.25],[5.7,5.15]],[[5.7,5.15],[10,1.15]]])p.beam([a[0],a[1]+.05,.27],[b[0],b[1]+.05,.27],1.72,Lt,.16);
   for(const x of[-4.8,4.6])p.bx(x-.12,x+.12,0,5,1,1.08,Ld,'conc');p.beam([-9.2,4.2,1.02],[-5.2,4.2,1.02],.05,Ld).beam([-9.2,.5,1.02],[-9.2,4.2,1.02],.05,Ld).beam([-5.2,.5,1.02],[-5.2,4.2,1.02],.05,Ld).bx(3.2,3.75,2.6,3,1,1.05,'#3a3a36');
   // weathered render: cream patches, grey runs from the coping and damp at the foot, as in the photographs
   {const g=new THREE.ShapeGeometry(o,24),n=new THREE.Mesh(g,K.M('#fff',{roughness:.95,map:K.tex(1024,512,(c,w,H)=>{const k=w/20,q=i=>h2(i,5);c.fillStyle='#d3bf95';c.fillRect(0,0,w,H);
     const blot=(x,y,r,a,s,e=1)=>{c.save();c.translate(x,y);c.scale(1,e);const d=c.createRadialGradient(0,0,0,0,0,r);d.addColorStop(0,a);d.addColorStop(1,a.replace(/[\d.]+\)$/,'0)'));c.fillStyle=d;c.fillRect(-r,-r,2*r,2*r);c.restore();};
     for(let i=0;i<150;i++)blot(q(i)*w,q(i+300)*H,(.4+q(i+600)*1.7)*k,['rgba(236,222,184,.5)','rgba(176,144,88,.38)','rgba(140,128,108,.3)','rgba(244,234,206,.4)'][i%4],1,.5+q(i+900)*.9);
     for(let i=0;i<46;i++){const x=q(i+50)*w,m=Math.abs((x/w*20)%20-10),top=(m<1.7?6.75:m<5?6.75-(m-1.7)*.48:5.1)*H/10,L=(.5+q(i+80)*2.2)*k;const d=c.createLinearGradient(0,H-top,0,H-top+L);d.addColorStop(0,'rgba(92,84,70,.3)');d.addColorStop(1,'rgba(92,84,70,0)');c.fillStyle=d;c.fillRect(x,H-top,(.08+q(i+90)*.35)*k,L);}
     const d=c.createLinearGradient(0,H,0,H-1.1*H/10);d.addColorStop(0,'rgba(110,100,84,.55)');d.addColorStop(1,'rgba(110,100,84,0)');c.fillStyle=d;c.fillRect(0,0,w,H);
     c.strokeStyle='rgba(80,70,55,.35)';c.lineWidth=1.2;for(let i=0;i<9;i++){let x=q(i+20)*w,y=q(i+30)*H;c.beginPath();c.moveTo(x,y);for(let s=0;s<9;s++)c.lineTo(x+=(h2(i,s)-.5)*26,y+=8+h2(s,i)*14);c.stroke();}},1/20,1/10)}));n.receiveShadow=true;n.applyMatrix4(p.m.clone().multiply(new THREE.Matrix4().makeTranslation(0,0,1.012)));put({build:()=>n},'Whalers Tunnel render');}
   // the stair, solid to the ground beyond the arch
   const st=[[1.6,4.35],[3.6,4.35],[3.6,0],[9.6,0]],n=30,run=(9.6-2)/n,rise=blTop/n;for(let i=0;i<n;i++)st.push([9.6-i*run,rise*(i+1)],[9.6-(i+1)*run,rise*(i+1)]);st.push([1.6,blTop]);p.ext(st,-2.75,2.27,'#b9ad93','conc');
   p.beam([9.5,1.1,-2.72],[2,7.5,-2.72],.05,'#7d8488').bx(9.45,9.55,0,1.1,-2.77,-2.67,'#7d8488').bx(1.95,2.05,blTop,7.5,-2.77,-2.67,'#7d8488');
   light(p,0,3,1.4,6);
   // low limestone wall and steel rails that keep people back from the railway
   p.bx(-9.4,9.4,0,.42,2.95,3.25,L,'lime').bx(-9.44,9.44,.42,.5,2.9,3.3,Lt);for(const y of[.8,1.1])p.rod([-9.4,y,3.1],[9.4,y,3.1],.028,'#9aa1a4',6);for(let x=-9.4;x<=9.41;x+=2.35)p.rod([x,.45,3.1],[x,1.1,3.1],.03,'#9aa1a4',6);
   // the landing over the arch, and the paved way up to the Round House between low walls
   const d=base.sub(0,GY-F+blTop-GY,0);const U=[pl(0,-.2),pl(.3,-3.4),[-425.5,537.4],[-432.6,533.9]];for(let i=1;i<U.length;i++){const a=U[i-1],b=U[i];base.beam([a[0],GY+blTop+.02,a[1]],[b[0],GY+blTop+.02,b[1]],2.6,'#cfc3a8',.1,'conc');}
   for(const s of[-1,1]){const w=pl(s*1.85,-3.2);for(let i=2;i<U.length-0;i++){const a=i===2?w:null,A=U[i-1],B=U[i],l=hyp(B[0]-A[0],B[1]-A[1]),nx=-(B[1]-A[1])/l*1.55*-s,nz=(B[0]-A[0])/l*1.55*-s,g=[A[0]+nx,A[1]+nz],e=[B[0]+nx,B[1]+nz];if(i===3&&l>4)continue;const q=base.wall(g,e,GY+blTop);q.bx(0,q.L,0,.85,-.18,.18,L,'lime').bx(-.05,q.L+.05,.85,.98,-.24,.24,Lt);}}}
  put(p,'Whalers Tunnel');

  /* ---------- the canopy at Bathers Beach, 2022: rusted steel plates on dark ribs, against falling rock ---------- */
  {const N=4,st=i=>ROCK+.4+(LEN-ROCK-.4)*i/N,sz=s=>{const t=(s-ROCK)/(LEN-ROCK);return[1.84+.06*t,1.8,3.62+.16*t];},R=['#b4622c','#c4702f','#a8552a','#bf6a35','#9d4f29'];
   const plates=(k,name)=>{for(let i=0;i<N;i++){const g=q=>q===2?.012:q===1||q===3?.07:0,a=st(i)+g(i),b=st(i+1)-g(i+1);tube(a,b,(b-a)/2,s=>{const[w,sp,t]=sz(s);return arch(w+k,sp,t+k,18,k>.05?.5:0);},0,(s,u,h,j)=>k>.05?mixc(R[(i*2+(h>1.85?h>3.3?2:1:0)+(u>0?1:0))%5],'#7c3f22',fb(s*2.2,h*2+u)*.55):mixc(h<.6?'#4a2a1c':'#6b3a22','#2e1d15',fb(s*2,h*2+u)*.7),steel,name,k>.05);}};
   plates(.13,'Tunnel canopy');plates(.02,'Tunnel canopy lining');
   for(let i=0;i<=N;i++){const s=st(i),front=i===N,[w,sp,t]=sz(s),A=arch(w+(front?.09:.03),sp,t+(front?.09:.03),18),f=at(s),c=front?'#6b7177':dk('#24262a',s);for(let j=1;j<A.length;j++)f.beam([0,A[j-1][1],A[j-1][0]],[0,A[j][1],A[j][0]],front?.34:.16,c,front?.3:.15);if(front)f.box(.22,t-.2,0,1,.46,.4,'#555b61');}
   // light battens between the ribs, inside
   for(let i=0;i<N;i++)for(let k=1;k<8;k++){const a=Math.PI*k/8,q=s=>{const[w,sp,t]=sz(s);return spot(s,Math.cos(a)*(w-.1),sp+Math.sin(a)*(t-sp-.1));};base.beam(q(st(i)+.5),q(st(i+1)-.5),.12,dk('#a9a294',st(i+1)),.07);}
   // cut through the lower plates: waves and stars
   const star=(r,k=5)=>{const L=[];for(let i=0;i<k*2;i++){const a=i*Math.PI/k+Math.PI/2,q=i%2?r*.34:r;L.push([Math.cos(a)*q,Math.sin(a)*q]);}return L;},wave=(w,A,h)=>{const T=[],Bt=[];for(let i=0;i<=14;i++){const x=(i/14-.5)*w,y=Math.sin(i/14*Math.PI*2)*A,t=h*Math.sin(Math.PI*cl(i/14*.96+.02,0,1));T.push([x,y+t/2]);Bt.unshift([x,y-t/2]);}return[...T,...Bt];};
   for(let i=0;i<N;i++)for(const u of[-1,1]){const s=(st(i)+st(i+1))/2,[w]=sz(s),g=at(s,u*(w+.135)),e=(y,x,sh)=>g.sub(x,y,0).ext(sh,-.012,.024,'#20130d');e(1.05,0,wave(1.3,.1,.1));e(.78,.15,wave(1,-.08,.07));for(let k=0;k<5;k++)e(1.3+h2(i*7+k,u)*.35,-.62+k*.31,star(.07+h2(k,i+u)*.06));}
   light(at(LEN-1,0),0,2.6,0,5);
   // pale sprayed concrete where the canopy meets the cliff
   const c=new THREE.Shape();[[-4.25,0],[-4.4,2.6],[-4.35,4.9],[-3.8,5.5],[.4,5.8],[3.8,5.5],[4.4,4.9],[4.2,0]].forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));const h=new THREE.Path();h.moveTo(-2.3,.02);h.lineTo(-2.3,2);h.absellipse(0,2,2.3,1.95,Math.PI,0,true);h.lineTo(2.3,.02);h.lineTo(-2.3,.02);c.holes.push(h);const q=along(ROCK);base.sub(...spot(ROCK-.15,0,0),-q.a+Math.PI/2).ext(c,-1.7,1.6,'#c8b78f','conc');
   // timber posts and rails beside the path
   for(const[u,a,b]of[[2.75,LEN-.6,LEN+6.2],[-2.75,LEN-.6,LEN+3.4]]){let l=null;for(let s=a;s<=b;s+=2.2){const e=at(s,u,-.1);e.bx(-.07,.07,0,1.1,-.07,.07,'#b08a56').pyr(0,1.1,0,.16,.1,'#a47e4c','plain');const v=[.45,.86].map(y=>spot(s,u,y));if(l)v.forEach((w,i)=>base.beam(l[i],w,.05,'#b8925d',.13));l=v;}}}
  put(base,'Whalers Tunnel fittings');

  /* ---------- the cliffs: rough limestone face round the surveyed edge, and the level top ---------- */
  {const f=of('bluff').find(b=>b.z===0).r[0],q=[];for(let i=0;i<f.length;i+=2)q.push([f[i],f[i+1]]);let A=0;q.forEach((a,i)=>{const b=q[(i+1)%q.length];A+=a[0]*b[1]-b[0]*a[1];});if(A<0)q.reverse(); // so that the inside is on the right-hand normal below
   const E=[],stp=small?1.5:.75;q.forEach((a,i)=>{const b=q[(i+1)%q.length],l=hyp(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/stp));for(let k=0;k<n;k++)E.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);});
   const m=E.length,nv=E.map((_,i)=>{const a=E[(i-3+m)%m],b=E[(i+3)%m],l=hyp(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l];}),Ht=blTop,H=small?8:14,mouth=along(ROCK),rows=[];
   const inside=(x,z)=>{let c=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i][1]>z)!==(q[j][1]>z)&&x<(q[j][0]-q[i][0])*(z-q[i][1])/(q[j][1]-q[i][1])+q[i][0])c=!c;return c;};
   for(let r=0;r<=H;r++){const h=Ht*r/H,row=[];for(let i=0;i<=m;i++){const k=i%m,[x,z]=E[k],pf=inPortal(x,z),hid=Math.abs(pf[0])<10&&pf[1]>-1.6;let d=hid?.95:cl(.05+fb(k*stp*.32,h*.45+3)*.75*Math.min(1,.35+h/3)+(vn(k*stp*.12,h*1.5+20)-.5)*.2+h*.03,0,1);if(!r&&!hid)d*=.4;
      let X=x+nv[k][0]*d,Z=z+nv[k][1]*d;for(let e=d;e>.1&&!inside(X,Z);e/=2){X=x+nv[k][0]*e;Z=z+nv[k][1]*e;}
      const t=fb(k*stp*.22+5,h*.9),s=vn(h*2.6+vn(k*.1,2)*2,k*stp*.05),c=mixc(mixc('#ecca8e','#d6c29a',t*1.3),'#a89d8b',cl((s-.5)*1.7+(h<1?.2:0),0,.75)).multiplyScalar(.86+.24*h2(k,r));row.push({p:[X,GY-.05+(h+(r===H||!r?0:(h2(k,r+9)-.5)*.22)),Z],c});}rows.push(row);}
   const hole=(a,b)=>{const x=(a.p[0]+b.p[0])/2,z=(a.p[2]+b.p[2])/2,h=(a.p[1]+b.p[1])/2-GY,e=inPortal(x,z),dx=x-mouth.x,dz=z-mouth.y,u=-dx*Math.sin(mouth.a)+dz*Math.cos(mouth.a),v=dx*Math.cos(mouth.a)+dz*Math.sin(mouth.a);return(Math.abs(e[0])<3.4&&e[1]>-4.6&&h<4.75)||(Math.abs(u)<3.5&&Math.abs(v)<3.6&&h<4.9);};
   sheet(rows,rock,'Arthur Head cliffs',true,hole);
   const sh=new THREE.Shape();rows[H].slice(0,m).forEach((o,i)=>i?sh.lineTo(o.p[0],-o.p[2]):sh.moveTo(o.p[0],-o.p[2]));const g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);g.translate(0,GY+Ht-.05,0);
   const top=new THREE.Mesh(g,K.M('#fff',{roughness:1,side:THREE.DoubleSide,map:K.tex(512,512,(c,w)=>{c.fillStyle='#9a9869';c.fillRect(0,0,w,w);for(let i=0;i<7000;i++){c.fillStyle=['#77804e','#b9aa7d','#8c8a5c'][i%3];c.globalAlpha=h2(i,1)*.3;const s=1+h2(i,2)*7;c.fillRect(h2(i,3)*w,h2(i,4)*w,s,s);}},1/26,1/26)}));top.castShadow=top.receiveShadow=true;put({build:()=>top},'Arthur Head');
   // scrub along the rim, and fallen stone at the foot of the seaward side
   const R=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(1837),stones=[];rows[H].slice(0,m).forEach((o,i)=>{const e=inPortal(o.p[0],o.p[2]),x=o.p[0]+nv[i][0]*1.5,z=o.p[2]+nv[i][1]*1.5;if(!(Math.abs(e[0])<11&&e[1]>-9)&&inside(x,z)&&R()<(small?.5:.3)){const r=.7+R()*.8;K.plant('shrub',x,z,r,r*1.1,GY+Ht-.1);}
     const[bx,bz]=E[i];if(bx<-455&&bz<575&&hyp(bx-mouth.x,bz-mouth.y)>4.2&&R()<.4)for(let k=0;k<2;k++){const s=.12+R()*.32,u=.1+R()*.7;stones.push({x:bx-nv[i][0]*u,y:GY+.1+s*.2,z:bz-nv[i][1]*u,sx:s,sy:s*.7,sz:s*.9,a:R()*6,c:['#cbb48a','#b9ab8d','#d6c6a0'][k]});}});
   if(stones.length){const s=K.inst(new THREE.DodecahedronGeometry(1,0),K.M('#fff',{roughness:1,flatShading:true}),stones);put({build:()=>s},'Fallen limestone');}}
  // sand and concrete paths below the cliff
  K.flat(of('apron'),GY+.075,K.M('#dccb9f',{roughness:1}),2);K.flat(of('fpath'),GY+.12,K.M('#c9c3b4',{roughness:1}),5);
}

/* ---------- people who walk through, between the beach and High Street. They keep left, stop to look at the sea or the street, and turn back. How many there are is an estimate ---------- */
export function makeTunnelFolk({THREE,GY,small,crowd}){
  const {walker,step,wrap}=makeWalkers(),CAP=small?8:16,C=crowd(CAP),was=new Array(CAP).fill(''),all=[],Y=GY+.14,R=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(46);
  // where each one stops at the two ends: metres along the way, and across it
  for(let i=0;i<CAP;i++){const near=-1.1+(i%4)*.2,out=LEN+4+(i*5%CAP)*1.1,w=walker('guest',[[S0,0,0],[S1,0,0]],{rest:[8,40],rank:R()});w.p=[[S1,0,0],[S0,0,0]];w.a0=S1-out;w.b0=S1-near;w.stops=[w.a0+R()*3,w.b0];if(i%5===0)w.stops.push(S1-(MID+4+R()*12));w.lo=0;w.lane=.58+R()*.3;w.e=(i%2?1:-1)*(1.35+(i>>1)%4*.62);w.u=0;w.face=()=>w.fa;all.push(w);}
  let first=true,shown=true;const col=new THREE.Color(),dim=(p,k)=>{const o={};for(const n of['sh','pt','sk','hr','tr'])if(p[n])o[n]='#'+col.set(p[n]).multiplyScalar(k).getHexString();return o;};
  return{mesh:C.m,all,
    draw(dt,cam){dt=Math.min(1,dt*simSpeed);const c=cam.position,vis=hyp(c.x+445,c.y,c.z-535)<520;if(vis!==shown)C.m.visible=shown=vis;if(!vis){first=true;return;}
      const want=cl((env.sunEl+4)/8,0,1)*(1-Math.min(.6,env.rain));let n=0,dirty=false;
      for(const w of all){step(w,dt,w.rank<.15+.85*want&&env.sunEl>-8,first);if(first)step(w,0,w.on);if(!w.on)continue;
        const s=S1-w.d,q=along(s),dir=w.mv?-w.mv:0; // d counts from the beach; dir 1 is towards the sea
        const end=s<.2?w.e:0,go=dir?-dir*w.lane:s<.2?w.e:w.u;w.u+=cl(go-w.u,-dt*.7,dt*.7);const m=s<0?2.2:s<VEST?1.6:s<MID?1.3:s<LEN?1.2:1.25,u=cl(w.u,-m,m),x=q.x-Math.sin(q.a)*u,y=q.y+Math.cos(q.a)*u;
        const to=dir?q.a+(dir<0?Math.PI:0):s<1?Math.PI/6+w.e*.2:s>LEN?q.a+w.e*.15:q.a+(w.u>0?1:-1)*Math.PI/2;w.f=w.f===undefined?to:w.f+wrap(to-w.f)*Math.min(1,dt*4);
        const p=w.q=SPACE.want(w,x,y,w.f,w.look.k,Y,.5);if(!p.on)continue;
        const k=Math.round(cl(lit(s)*1.05,.16,1)*8)/8,id=w.rank+'|'+k;if(was[n]!==id){was[n]=id;C.look(n,dim(w.look,k));dirty=true;}
        C.pose(n++,p.x,Y,p.y,p.a,w.look.k*p.s,p.ph,p.mv>.1?Math.min(.85,p.mv*.36):.03,0);}
      for(let i=n;i<CAP&&was[i];i++)was[i]='';first=false;C.m.count=n;C.dirty(dirty);}};
}

/* ---------- a stroll through for the camera (3d/director.js): from the forecourt to the beach path, a look round, and back. The people make room for it. window.STROLL speeds it up for tools/film.js ---------- */
export function stroll(calm){let s=calm?6:S0+.2,dir=1,wait=1.5,turn=0;const me={},from=S0+.2,to=LEN+5;
  return(dt=0)=>{if(dt&&!calm){dt=Math.min(.1,dt);if(wait>0)wait-=dt;else if(turn>0){turn=Math.max(0,turn-dt/3.2);if(!turn){dir=-dir;wait=.8;}}else{const l=dir>0?to-s:s-from,v=1.35*cl(l/1.2,.12,1);s+=dir*Math.min(l,v*dt*(window.STROLL||1));if(l<.02){turn=1;wait=4;}}}
    const q=along(s),e=turn*turn*(3-2*turn);if(dt)SPACE.want(me,q.x,q.y,q.a,1,4,.4);
    return{x:q.x,y:q.y,h:1.8,s,head:q.a+(dir>0?0:Math.PI)+(turn?(1-e)*Math.PI:0),a:0,e:.02,outside:s>LEN/2?along(LEN+6):{x:pl(0,7)[0],y:pl(0,7)[1]}};};}
