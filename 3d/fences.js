/* The port's security fence and the fences beside the railway. Two kinds round the port, both shaped from photographs listed in tools/refs/SOURCES.md:
   0 = black chainmesh on pipe posts with strands of barbed wire above it, as beside Port Beach Road (terminals, container yards and North Quay berths);
   1 = black steel palisade with flat tops, as at the Fremantle Passenger Terminal (Victoria Quay).
   Lines come from tools/fences/build-fences.py, which keeps them clear of roads, rail, water, buildings, stacks and everything that moves. Heights are scaled off the photographs by eye.
   Beside the railway, shaped from Google Street View (2018 to 2026) and placed by tools/fences/build-rail-fences.py:
   0 = the same black chainmesh and barbed wire, along Peter Hughes Drive; 2 = galvanised wire with a looped top (coast, West End, Tydeman Road crossing);
   3 = galvanised chainmesh, along Beach Street; 4 = black chainmesh with a top rail, in North Fremantle; 5 = cream panel wall beside Phillimore Street. */
import {FENCES,GATES} from './fences-data.js?v=3';
import {RAILFENCES} from './railfence-data.js?v=1';
export function makeFences({THREE,K,scene,GY}){
  const {tex,M,Kit,inst,vc}=K,BK='#17191b',ZN='#a4abac',PX=512,Y0=GY+.1;
  // one 3 m bay of each kind, drawn as a picture so the wire fades to a fine grey with distance instead of flickering
  const mesh=(g,W,H,h,top,c)=>{const y=m=>H-m/h*H,x=m=>m/3*W;g.strokeStyle=c;g.lineWidth=1.3;g.save();g.rect(0,y(top),W,y(.04)-y(top));g.clip();g.beginPath();for(let m=-3;m<6;m+=.094){g.moveTo(x(m),y(0));g.lineTo(x(m+2.25),y(2.25));g.moveTo(x(m),y(0));g.lineTo(x(m-2.25),y(2.25));}g.stroke();g.restore();g.fillStyle=c;for(const m of[.08,top])g.fillRect(0,y(m)-4,W,8);};
  const T=[{h:2.95,post:3.05,r:.045,fn(g,W,H){const y=m=>H-m/2.95*H,x=m=>m/3*W;g.strokeStyle=BK;g.lineWidth=1.3;g.beginPath();const q=.0625; // 62 mm mesh, drawn on the diagonal
        g.save();g.rect(0,y(2.12),W,y(.04)-y(2.12));g.clip();g.beginPath();for(let m=-3;m<6;m+=q*1.5){g.moveTo(x(m),y(0));g.lineTo(x(m+2.25),y(2.25));g.moveTo(x(m),y(0));g.lineTo(x(m-2.25),y(2.25));}g.stroke();g.restore();
        g.fillStyle=BK;for(const m of[.1,1.86])g.fillRect(0,y(m)-4,W,8);
        g.strokeStyle='#3a3d40';g.lineWidth=2.4;for(const m of[2.3,2.5,2.7,2.88]){g.beginPath();g.moveTo(0,y(m));g.lineTo(W,y(m));for(let u=.07;u<3;u+=.15){g.moveTo(x(u)-4,y(m)-5);g.lineTo(x(u)+4,y(m)+5);g.moveTo(x(u)+4,y(m)-5);g.lineTo(x(u)-4,y(m)+5);}g.stroke();}}},
    {h:2.45,post:2.5,r:.06,fn(g,W,H){const y=m=>H-m/2.45*H;g.fillStyle=BK;for(let i=0;i<20;i++)g.fillRect((i+.27)*W/20,0,W/20*.46,y(.06));for(const m of[.3,2.12])g.fillRect(0,y(m)-7,W,14);}},
    {h:1.5,post:1.5,r:.035,c:ZN,fn(g,W,H){const y=m=>H-m/1.5*H,w=W/30;g.strokeStyle=ZN;g.lineWidth=5;g.beginPath();for(let i=0;i<30;i++){const a=i*w+w*.2,b=a+w*.6;g.moveTo(a,H);g.lineTo(a,y(1.42));g.arc((a+b)/2,y(1.42),w*.3,Math.PI,0);g.lineTo(b,y(1.2));}g.stroke();for(const m of[.1,.45,.8,1.2]){g.fillStyle=ZN;g.fillRect(0,y(m)-4,W,8);}}},
    {h:1.95,post:2,r:.035,c:ZN,fn(g,W,H){mesh(g,W,H,1.95,1.9,ZN);}},
    {h:1.85,post:1.9,r:.035,fn(g,W,H){mesh(g,W,H,1.85,1.8,BK);}}],ALL=[...FENCES,...RAILFENCES];
  T.forEach((t,kind)=>{const P=[],N=[],U=[],I=[],posts=[];
    const pane=(ax,az,bx,bz,u0,lift=0)=>{const l=Math.hypot(bx-ax,bz-az),nx=-(bz-az)/l,nz=(bx-ax)/l,k=P.length/3;P.push(ax,Y0+lift,az,bx,Y0+lift,bz,bx,Y0+lift+t.h,bz,ax,Y0+lift+t.h,az);for(let i=0;i<4;i++)N.push(nx,0,nz);U.push(u0/3,0,(u0+l)/3,0,(u0+l)/3,1,u0/3,1);I.push(k,k+1,k+2,k,k+2,k+3);return l;};
    for(const[k,p]of ALL)if(k===kind){for(let i=0;i<p.length-2;i+=2){const[ax,az,bx,bz]=p.slice(i,i+4),l=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(l/3)),a=-Math.atan2(bz-az,bx-ax);
        {const s=Math.max(1,Math.ceil(l/12)),q=t=>[ax+(bx-ax)*t/s,az+(bz-az)*t/s];for(let j=0,u=0;j<s;j++)u+=pane(...q(j),...q(j+1),u);}for(let j=i?1:0;j<=n;j++)posts.push({x:ax+(bx-ax)*j/n,y:Y0,z:az+(bz-az)*j/n,a});}}
    const g=new THREE.BufferGeometry();
    // sliding gates, standing open behind the fence: framed leaf on a bottom beam
    const gt=new Kit();let any=false;for(const[k,p]of GATES)if(k===kind){any=true;const[ax,az,bx,bz]=p;pane(ax,az,bx,bz,0,.12);gt.beam([ax,Y0+.16,az],[bx,Y0+.16,bz],.12,BK,.18);gt.beam([ax,Y0+2.12,az],[bx,Y0+2.12,bz],.07,BK);for(const[x,z]of[[ax,az],[bx,bz]])gt.box(x,Y0+.1,z,.08,2.1,.08,BK);
        gt.box(ax,Y0-.05,az,.16,3,.16,'#e0b21f');}
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
    const map=tex(PX,PX,t.c?(g,W,H)=>{g.fillStyle='rgba(172,179,180,.02)';g.fillRect(0,0,W,H);t.fn(g,W,H);}:t.fn);map.wrapT=THREE.ClampToEdgeWrapping;
    const m=new THREE.Mesh(g,M('#fff',{map,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:.6}));m.receiveShadow=true;m.renderOrder=2;scene.add(m);
    const pg=new Kit();if(kind===1)pg.box(0,0,0,t.r*2,t.post,t.r*2,BK);else pg.cyl(0,0,0,t.r,t.post,t.c||BK,t.r,6);
    scene.add(inst(pg.geo(),vc,posts));if(any)scene.add(gt.mesh());});
  // the cream wall: panels between posts, with a capping
  const w=new Kit();for(const[k,p]of RAILFENCES)if(k===5)for(let i=0;i<p.length-2;i+=2){const[ax,az,bx,bz]=p.slice(i,i+4),n=Math.max(1,Math.round(Math.hypot(bx-ax,bz-az)/2.4)),q=j=>[ax+(bx-ax)*j/n,az+(bz-az)*j/n];
    for(let j=0;j<n;j++){const a=q(j),b=q(j+1);w.beam([a[0],Y0+.92,a[1]],[b[0],Y0+.92,b[1]],.07,(i+j)%3?'#eadcb4':'#e3d5ac',1.85);w.beam([a[0],Y0+1.88,a[1]],[b[0],Y0+1.88,b[1]],.14,'#cdbb8c',.08);w.box(a[0],Y0-.05,a[1],.13,1.95,.13,'#cdbb8c');}const e=q(n);w.box(e[0],Y0-.05,e[1],.13,1.95,.13,'#cdbb8c');}
  scene.add(w.mesh());
}
