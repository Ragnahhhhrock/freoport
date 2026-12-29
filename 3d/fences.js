/* The port's security fence. Two kinds, both shaped from photographs listed in tools/refs/SOURCES.md:
   0 = black chainmesh on pipe posts with strands of barbed wire above it, as beside Port Beach Road (terminals, container yards and North Quay berths);
   1 = black steel palisade with flat tops, as at the Fremantle Passenger Terminal (Victoria Quay).
   Lines come from tools/fences/build-fences.py, which keeps them clear of roads, rail, water, buildings, stacks and everything that moves. Heights are scaled off the photographs by eye. */
import {FENCES,GATES} from './fences-data.js?v=1';
export function makeFences({THREE,K,scene,GY}){
  const {tex,M,Kit,inst,vc}=K,BK='#17191b',PX=512,Y0=GY+.1;
  // one 3 m bay of each kind, drawn as a picture so the wire fades to a fine grey with distance instead of flickering
  const T=[{h:2.95,post:3.05,r:.045,fn(g,W,H){const y=m=>H-m/2.95*H,x=m=>m/3*W;g.strokeStyle=BK;g.lineWidth=1.3;g.beginPath();const q=.0625; // 62 mm mesh, drawn on the diagonal
        g.save();g.rect(0,y(2.12),W,y(.04)-y(2.12));g.clip();g.beginPath();for(let m=-3;m<6;m+=q*1.5){g.moveTo(x(m),y(0));g.lineTo(x(m+2.25),y(2.25));g.moveTo(x(m),y(0));g.lineTo(x(m-2.25),y(2.25));}g.stroke();g.restore();
        g.fillStyle=BK;for(const m of[.1,1.86])g.fillRect(0,y(m)-4,W,8);
        g.strokeStyle='#3a3d40';g.lineWidth=2.4;for(const m of[2.3,2.5,2.7,2.88]){g.beginPath();g.moveTo(0,y(m));g.lineTo(W,y(m));for(let u=.07;u<3;u+=.15){g.moveTo(x(u)-4,y(m)-5);g.lineTo(x(u)+4,y(m)+5);g.moveTo(x(u)+4,y(m)-5);g.lineTo(x(u)-4,y(m)+5);}g.stroke();}}},
    {h:2.45,post:2.5,r:.06,fn(g,W,H){const y=m=>H-m/2.45*H;g.fillStyle=BK;for(let i=0;i<20;i++)g.fillRect((i+.27)*W/20,0,W/20*.46,y(.06));for(const m of[.3,2.12])g.fillRect(0,y(m)-7,W,14);}}];
  T.forEach((t,kind)=>{const P=[],N=[],U=[],I=[],posts=[];
    const pane=(ax,az,bx,bz,u0,lift=0)=>{const l=Math.hypot(bx-ax,bz-az),nx=-(bz-az)/l,nz=(bx-ax)/l,k=P.length/3;P.push(ax,Y0+lift,az,bx,Y0+lift,bz,bx,Y0+lift+t.h,bz,ax,Y0+lift+t.h,az);for(let i=0;i<4;i++)N.push(nx,0,nz);U.push(u0/3,0,(u0+l)/3,0,(u0+l)/3,1,u0/3,1);I.push(k,k+1,k+2,k,k+2,k+3);return l;};
    for(const[k,p]of FENCES)if(k===kind){for(let i=0;i<p.length-2;i+=2){const[ax,az,bx,bz]=p.slice(i,i+4),l=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(l/3)),a=-Math.atan2(bz-az,bx-ax);
        pane(ax,az,bx,bz,0);for(let j=i?1:0;j<=n;j++)posts.push({x:ax+(bx-ax)*j/n,y:Y0,z:az+(bz-az)*j/n,a});}}
    const g=new THREE.BufferGeometry();
    // sliding gates, standing open behind the fence: framed leaf on a bottom beam
    const gt=new Kit();let any=false;for(const[k,p]of GATES)if(k===kind){any=true;const[ax,az,bx,bz]=p;pane(ax,az,bx,bz,0,.12);gt.beam([ax,Y0+.16,az],[bx,Y0+.16,bz],.12,BK,.18);gt.beam([ax,Y0+2.12,az],[bx,Y0+2.12,bz],.07,BK);for(const[x,z]of[[ax,az],[bx,bz]])gt.box(x,Y0+.1,z,.08,2.1,.08,BK);
        gt.box(ax,Y0-.05,az,.16,3,.16,'#e0b21f');}
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);
    const map=tex(PX,PX,t.fn);map.wrapT=THREE.ClampToEdgeWrapping;
    const m=new THREE.Mesh(g,M('#fff',{map,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:.6}));m.receiveShadow=true;m.renderOrder=2;scene.add(m);
    const pg=new Kit();if(kind)pg.box(0,0,0,t.r*2,t.post,t.r*2,BK);else pg.cyl(0,0,0,t.r,t.post,BK,t.r,6);
    scene.add(inst(pg.geo(),vc,posts));if(any)scene.add(gt.mesh());});
}
