/* What parking.js needs drawn: the cars standing in their bays, and their doors. The people are drawn with everybody else in 3d/people.js, which asks inCar() where somebody getting in or out is.
   A door is a copy of the car's own side (doors in cars.js, vanDoor() here), hung on its front edge, over a dark patch the same shape for the way in. Doors are only made for a type of car the first time one opens. */
export const SEATIN={car:[.34,0],van:[.42,.24],truck:[.5,1.05]}; // metres from the middle line to somebody's seat, and how high the floor is
// flat-sided vehicles: outline of the panel, the window in it, how far out the side is, the hinge
const FLAT={van:{p:[[1.02,.44],[1.27,.44],[1.4,.8],[1.98,.82],[2.02,1.16],[1.6,1.92],[1.02,1.92]],w:[[1.08,1.18],[1.95,1.18],[1.56,1.86],[1.08,1.86]],z:.952,top:.91,h:1.98},truck:{p:[[2.44,.96],[3.62,.96],[3.62,1.62],[3.5,2.42],[2.44,2.42]],w:[[2.6,1.6],[3.52,1.6],[3.42,2.28],[2.6,2.28]],z:1.085,top:1.05,h:3.6}};
export function makeParking({THREE,K,scene,doors,small}){
  const pools=new Map(),M=new THREE.Matrix4(),O=new THREE.Object3D(),col=new THREE.Color(),ease=q=>q*q*(3-2*q);
  function flat(f,s){const y0=f.p[0][1],y1=Math.max(...f.p.map(q=>q[1])),z=(y,l)=>s*(f.z+(f.top-f.z)*Math.max(0,(y-1.1)/(y1-1.1))+l),leaf=new K.Kit(),hole=new K.Kit(),P=(L,l,dx=0)=>L.map(q=>[q[0]-dx,q[1],z(q[1],l)-(dx?s*f.z:0)]);
    leaf.face(P(f.p,.012,f.h),'#ffffff').face(P(f.w,.02,f.h),'#1c262e').face(P(f.p,-.05,f.h),'#3b4045').face(P(f.w,-.058,f.h),'#26313a');hole.face(P(f.p,.014),'#0d1012');return{leaf:leaf.geo(1.12),hole:hole.geo(1.12),x:f.h*1.12,z:s*f.z*1.12};}
  const get=(k,type,j)=>{let q=pools.get(k+j);if(q)return q;const s=j%2?-1:1,g=type==='car'?doors[k]&&doors[k](j>1?1:0,s):j<2?flat(FLAT[type],s):null;if(!g){pools.set(k+j,q={none:true});return q;}
    const mk=(geo,n)=>{const m=new THREE.InstancedMesh(geo,K.paint,n);m.frustumCulled=false;m.castShadow=!small;m.receiveShadow=true;m.count=0;for(let i=0;i<n;i++)m.setColorAt(i,col.set('#fff'));m.name='Car doors';scene.add(m);return m;};
    q={x:g.x,z:g.z,s,a:mk(g.leaf,8),b:mk(g.hole,8),n:0};pools.set(k+j,q);return q;};
  return{begin(){for(const q of pools.values())q.n=0;},
    // W: where the car stands (its instance matrix); dr: how far open each door is, 0 to 1
    doors(v,W,dr){for(let j=0;j<4;j++){if(dr[j]<=.001)continue;const type=v.t==='truck'||v.t==='van'?v.t:'car',q=get(type==='car'?v.m:type,type,j);if(q.none||q.n>=8)continue;
        q.b.setMatrixAt(q.n,W);O.position.set(q.x,0,q.z);O.rotation.set(0,q.s*ease(dr[j])*(j>1?1.02:1.1),0);O.updateMatrix();q.a.setMatrixAt(q.n,M.multiplyMatrices(W,O.matrix));q.a.setColorAt(q.n,col.set(v.t==='truck'?'#f3f5f5':v.col));q.n++;}},
    end(){for(const q of pools.values())if(!q.none){if(q.a.count||q.n){q.a.count=q.b.count=q.n;q.a.instanceMatrix.needsUpdate=q.b.instanceMatrix.needsUpdate=q.a.instanceColor.needsUpdate=true;}q.a.visible=q.b.visible=q.n>0;}}};
}
/* Somebody getting in or out: where to draw them, between the place beside the door (q) and the seat. Returns [x, y, height above the ground, heading, how far they have sat down] */
export function inCar(s,p){const t=s.v?(s.v.t==='truck'||s.v.t==='van'?s.v.t:'car'):'car',e=PARKING.side(s,p),[v0,h]=SEATIN[t],io=p.io,m=io*io*(3-2*io),c=Math.cos(s.a),n=Math.sin(s.a),u=PARKING.door(s,p.seat),f=t==='truck'?.6:0,sx=u[0]+c*f-(-n*e)*(u[2]-v0),sy=u[1]+n*f-(c*e)*(u[2]-v0),q=p.q,x0=q&&q.on?q.x:u[0],y0=q&&q.on?q.y:u[1];
  let d=s.a-(s.a-e*Math.PI/2);const turn=Math.max(0,Math.min(1,(io-.25)/.6)),out=s.st==='out'||s.st==='walk',a0=out?s.a+e*Math.PI/2:s.a-e*Math.PI/2; // out: facing away from the car once standing
  d=Math.atan2(Math.sin(s.a-a0),Math.cos(s.a-a0));return[x0+(sx-x0)*m,y0+(sy-y0)*m,h*m,a0+d*turn,Math.min(1,io*1.5)*.5];}
