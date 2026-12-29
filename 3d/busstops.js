/* Bus stops: a post with a flag and a timetable panel at every stop, a shelter with a bench where bus-stops.js has room for one. The doors of the buses themselves are in vessels.js and r3d.js.
   Plain designs in the colours of the buses, with no operator name or logo. */
import {lift} from './terrain.js?v=3';
export function makeBusStops({THREE,K,scene,GY}){
  const {Kit,inst,tex,vc,M}=K,Y=GY+.12,S=BUSPAX.S.filter(Boolean),GR='#17864b',GV='#8f979c',on=m=>{m.name='busstops';scene.add(m);return m;};
  const posts=S.map(s=>({x:s.x,y:Y,z:s.y,a:-s.a})),sh=S.filter(s=>s.shelter).map(s=>({x:s.shelter[0],y:Y,z:s.shelter[1],a:-s.shelter[2]}));
  // +x is the way the buses go, the road is on +z. The flag faces along the road, so drivers and people walking can read it.
  {const k=new Kit();k.cyl(0,0,0,.045,2.95,GV,.045,8).cyl(0,0,0,.1,.06,GV,.1,10).box(0,2.28,-.3,.035,.64,.5,GR).box(0,1.12,-.06,.05,.66,.42,'#eef1ef').box(.03,1.6,-.06,.012,.1,.38,GR).box(-.03,1.6,-.06,.012,.1,.38,GR);
   for(let i=0;i<5;i++)for(const s of[-1,1])k.box(s*.028,1.18+i*.075,-.06,.006,.025,.32,'#8b9499');on(inst(k.geo(),vc,posts));
   const face=M('#fff',{map:tex(128,164,(g,w,h)=>{g.fillStyle=GR;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.roundRect(28,24,72,84,10);g.fill();g.fillStyle=GR;g.fillRect(36,42,56,30);g.fillRect(44,30,40,6);g.beginPath();g.arc(42,92,6,0,7);g.arc(86,92,6,0,7);g.fill();g.fillStyle='#fff';g.fillRect(34,106,14,12);g.fillRect(80,106,14,12);g.font='700 24px Arial,Helvetica,sans-serif';g.textAlign='center';g.fillText('BUS',64,148);}),roughness:.6});
   for(const s of[-1,1])on(inst(new THREE.PlaneGeometry(.5,.64).rotateY(s*Math.PI/2).translate(s*.02,2.6,-.3),face,posts,false));}
  if(sh.length){const k=new Kit(),DK='#3a4247';for(const x of[-1.95,1.95]){k.cyl(x,0,-.66,.05,2.4,DK,.05,8);k.cyl(x,0,.5,.045,2.45,DK,.045,8);}
    k.add(new THREE.BoxGeometry(4.3,.08,1.55).rotateX(-.06).translate(0,2.46,0),'#dfe4e2');k.box(0,2.4,.76,4.3,.16,.05,GR);k.box(0,2.02,-.68,3.9,.07,.05,DK).box(0,.22,-.68,3.9,.06,.05,DK);
    k.box(0,.4,-.36,3.3,.06,.42,'#a9763f');for(const x of[-1.3,0,1.3])k.box(x,0,-.36,.07,.4,.32,DK);k.box(0,.78,-.6,3.3,.16,.04,'#a9763f');on(inst(k.geo(),vc,sh));
    const g=new Kit();g.box(0,.28,-.68,3.86,1.74,.025,'#ffffff').box(-1.95,.28,-.1,.025,1.74,1.05,'#ffffff');const gm=M('#a9c4cc',{transparent:true,opacity:.34,roughness:.1,metalness:.2,depthWrite:false});on(inst(g.geo(),gm,sh,false));}
  const night=S.filter(s=>s.shelter);
  return{
    lights(dyn){for(const s of night)if(Math.abs(s.x-cam.x)<700&&Math.abs(s.y-cam.y)<700)dyn(s.shelter[0],Y+2.3+lift(s.x,s.y),s.shelter[1],3.2,'white',.55);}};
}
