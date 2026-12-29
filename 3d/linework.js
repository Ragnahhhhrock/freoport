/* Ropes and ladders: towlines between ships and tugs, the heaving line and messenger that bring them aboard, mooring lines to the wharf, and the pilot ladder.
   The simulation (fairlead(), t.lk, s.moor, s.ladder, pilotCraft in map/index.html) says how far along each one is; this file draws it. stations() gives the places where the line handlers stand and the way the rope runs through their hands; deckfolk.js puts people there, so the two always agree.
   How a line is passed follows general seamanship guidance (heaving line, messenger, towline, eye on the bitts). Crew numbers and positions are estimates. */
export const REACH=.5,HAND=1.2;
const bitts={cont:1,gen:1,cruise:1,bulk:1};
/* s: ship. id: 'fwd1' / 'fwd-1' (shoulder, starboard or port), 'aft' (centre lead, crew on the harbour side), 'moor' (stern, wharf side). In the ship's frame: rope through the hands from the fairlead inboard, men [x, y, z, facing], door they come from */
export function stations(s,id){const k=s.d&&s.d.kind;if(!bitts[k]||!s.berth)return null;const L=s.len,h=s.berth.side==='N'?-1:1;let x,z,dx,dz,y,f,F,door;
  if(id==='aft'){f=fairlead(s,0);y=f.h-.35;[x,z,dx,dz]=[f.u+1.15,h*.8,.72,h*1.05];F=[f.u,f.h,0];door=[f.u+3.3,y,h*5.2];}
  else if(id==='moor'){f=fairlead(s,0);y=f.h-.35;const w=-h,e=s.wid/2*.92;[x,z,dx,dz]=[f.u+1.4,w*(e-1),.3,-w*1.25];F=[f.u+1.2,f.h,w*(e+.1)];door=[f.u+3.1,y,w*4.7];}
  else{const g=id==='fwd1'?1:-1;f=fairlead(s,g);y=f.h-.35;F=[f.u,f.h,f.v];if(k==='gen'){[x,z,dx,dz]=[f.u-1,f.v-g*.85,-1.35,-g*.04];door=[f.u-13,y,f.v-g*1.2];}else{[x,z,dx,dz]=[f.u-.2,f.v-g*1.1,-.2,-g*1.28];door=[f.u-1.1,y,0];}}
  const m=Math.hypot(dx,dz),nx=-dz/m,nz=dx/m,q=id==='aft'?h:id==='moor'?h:(id==='fwd1'?-1:1)*(k==='gen'?-1:1),rope=[F],men=[];// q: which side of the rope they stand
  const sx=nx*q,sz=nz*q;for(let i=0;i<4;i++){const X=x+dx*i,Z=z+dz*i;rope.push([X,y+HAND,Z]);men.push([X-sx*REACH,y,Z-sz*REACH,Math.atan2(sz,sx)]);}
  const E=[x+dx*3.7,y,z+dz*3.7];return{F,rope,men,door,E,y};}
// on the tug, in her own frame: rope from the stem, past the two deckhands, to the winch
export const TUGLINE={stem:[13.5,6.1,0],rope:[[12,5.95,1.5],[9.6,5.35,1.95]],men:[[12,4.75,2.0],[9.6,4.15,2.45]],winch:[10,6,0]};
export function makeLinework({THREE,K,GY,scene,small}){
  const CAP=small?700:1500,mesh=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,1,6,1),K.M('#ffffff',{roughness:.8}),CAP),V=THREE.Vector3,O=new THREE.Object3D(),up=new V(0,1,0),d=new V(),c=new THREE.Color(),cam=new V();let n=0;
  mesh.frustumCulled=false;mesh.castShadow=!small;for(let i=0;i<CAP;i++)mesh.setColorAt(i,c.set('#fff'));mesh.count=0;scene.add(mesh);
  const TOW='#e6a52a',MSG='#eef0ea',HEAVE='#ffffff',MOOR='#3a78b5',v3=(a,m)=>{const q=new V(a[0],a[1],a[2]);return m?q.applyMatrix4(m):q;};
  function seg(a,b,r,col){if(n>=CAP)return;d.subVectors(b,a);const l=d.length();if(l<1e-3)return;O.position.addVectors(a,b).multiplyScalar(.5);r=Math.max(r,O.position.distanceTo(cam)*.00042);O.quaternion.setFromUnitVectors(up,d.multiplyScalar(1/l));O.scale.set(r,l,r);O.updateMatrix();mesh.setMatrixAt(n,O.matrix);mesh.setColorAt(n++,c.set(col));}
  function rope(P,r,col){for(let i=1;i<P.length;i++)seg(P[i-1],P[i],r,col);}
  function hang(a,b,sag,r,col,k=10){let p=a;for(let i=1;i<=k;i++){const u=i/k,q=new V().lerpVectors(a,b,u);q.y-=4*sag*u*(1-u);seg(p,q,r,col);p=q;}}
  const knot=(p,col,r=.075)=>seg(new V(p.x,p.y-.07,p.z),new V(p.x,p.y+.07,p.z),r,col);
  // red markers that travel along the rope, so it can be seen going from hand to hand
  function pass(P,dir,t){const S=[0];for(let i=1;i<P.length;i++)S.push(S[i-1]+P[i].distanceTo(P[i-1]));const L=S[S.length-1];for(let j=0;j<3;j++){let u=((t*1.1*dir+j*L/3)%L+L)%L,i=0;while(i<P.length-2&&u>S[i+1])i++;knot(new V().lerpVectors(P[i],P[i+1],(u-S[i])/((S[i+1]-S[i])||1)),'#d0402c',.06);}}
  function coil(p,m,k){for(let r=0;r<k;r++){let a=null;for(let i=0;i<=8;i++){const q=v3([p[0]+Math.cos(i*Math.PI/4)*(.5-r*.08),p[1]+.07+r*.07,p[2]+Math.sin(i*Math.PI/4)*(.5-r*.08)],m);if(a)seg(a,q,.035,MSG);a=q;}}}
  const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  function towline(k,T,M,s){const l=k.lk,p=l.p,st=stations(s,l.v===0||k.role==='stern'?'aft':l.v>0?'fwd1':'fwd-1'),F=v3([l.u,l.h,l.v],M),stem=v3(TUGLINE.stem,T),W=v3(TUGLINE.winch,T),H=st?st.rope.slice(1).map(a=>v3(a,M)):[],B=st?v3([st.E[0],st.E[1]+.55,st.E[2]],M):v3([l.u+(k.role==='stern'?1.5:0),l.h,l.v*.9],M),TR=TUGLINE.rope.map(a=>v3(a,T)),h0=H[0]||F,up=l.up;
    if(p>=1){const tight=k.ph==='swing'||k.ph==='draw',D=stem.distanceTo(F);rope([W,stem],.06,TOW);hang(stem,F,tight?.12:Math.min(3,D*.07),.06,TOW,14);rope([F,B],.06,TOW);return;}
    if(up&&p<.25){const q=p/.25,tip=new V().lerpVectors(h0,TR[0],q);tip.y+=Math.sin(q*Math.PI)*5.5+0;hang(h0,tip,.6*q,.022,HEAVE,12);knot(tip,'#e2632a',.13);if(st)coil(st.E,M,2);return;} // the heaving line in the air
    if(p<.4){if(up){hang(F,TR[0],1.2,.028,MSG,12);rope([F,...H],.028,MSG);rope([...TR,W],.03,MSG);if(st){coil(st.E,M,2);pass([F,...H],1,simT);}pass([...TR,W],-1,simT);}return;} // messenger made up to the towline
    const q=cl((p-.4)/.5),E=new V().lerpVectors(stem,F,q);E.y-=Math.sin(q*Math.PI)*1.6;rope([W,stem],.06,TOW);hang(stem,E,Math.min(1.5,q*1.6),.06,TOW,12);
    const over=cl((p-.9)/.1);if(over>0){const X=new V().lerpVectors(F,B,over);rope([F,X],.06,TOW);knot(X,'#b5382a',.14);}else{hang(E,F,.35*(1-q),.028,MSG,8);knot(E,'#b5382a',.14);}
    if(H.length){rope([F,...H],.028,MSG);coil(st.E,M,up?2+Math.round(q*3):4);pass([F,...H],up?1:-1,simT);}}
  // head, stern and spring lines, one after another
  function mooring(s,M){const m=s.moor===undefined?1:s.moor;if(s.d.kind==='sail'||s.state!=='work'||m<=0)return;const w=s.berth.side==='N'?1:-1,L=s.len,veh=s.d.kind==='veh',f=fairlead(s,w),a=fairlead(s,0),hb=u=>s.wid/2*u,out=w*(s.wid/2+2.9),
      bow=[veh?L/2-14:f.u,veh?9:f.h,veh?w*(s.wid/2-1.2):f.v],st=[-L/2+1.3,a.h,w*hb(.92)],A=[[bow,L/2+20],[st,-L/2-20],[bow,L/2-52],[st,-L/2+44],[bow,L/2+14],[st,-L/2-14]];
    A.forEach(([p,u],i)=>{const q=cl(m*3.6-i*.5);if(q<=0)return;const X=v3(p,M),Q=v3([u,0,out],M);Q.y=GY+.55;const e=new V().lerpVectors(X,Q,q);hang(X,e,q<1?1:.7,.055,MOOR,8);if(q<1)knot(e,'#e2632a',.12);});
    if(m<1){const go=s.call?1:-1;for(const id of[w>0?'fwd1':'fwd-1','moor']){const t=stations(s,id);if(!t)continue;const P=t.rope.map(p=>v3(p,M));rope(P,.05,MOOR);pass(P,go,simT);coil(t.E,M,s.call?2+Math.round((1-m)*3):5-Math.round(m*3));}}}
  // pilot ladder: two ropes and wooden steps from 2 m above the water, and above 9 m of side an accommodation ladder from the platform to the deck
  function ladder(s,M){const l=s.ladder,z=l.side*(s.wid/2+.12),D=deckH(s),top=D>9.2?7:D,P=(x,y,o=0)=>v3([l.u+x,y,z+l.side*o],M);for(const e of[-.24,.24])seg(P(e,2),P(e,top),.025,'#d9cfa6');for(let y=2.1;y<top;y+=.34)seg(P(-.27,y),P(.27,y),.035,'#c98d4a');
    for(const y of[3.7,5.3])seg(P(-.85,y),P(.85,y),.04,'#c98d4a');
    if(top<D){const x=-(D-top)*1.35;seg(P(-.5,top,.5),P(.6,top,.5),.09,'#c9d0d3');seg(P(-.5,top,.1),P(.6,top,.1),.09,'#c9d0d3');for(const o of[.1,.75]){seg(P(-.4,top,o),P(x,D,o),.05,'#c9d0d3');}for(const h of[.55,1.05])seg(P(-.4,top+h,.75),P(x,D+h,.75),.03,'#eef0f0');for(let i=0;i<=8;i++){const u=i/8,X=-.4+(x+.4)*u,Y=top+(D-top)*u;seg(P(X,Y,.1),P(X,Y,.75),.045,'#aab3b7');if(i%2===0)seg(P(X,Y,.75),P(X,Y+1.05,.75),.03,'#eef0f0');}}}
  return{mesh,draw(camera,ships,tugM){n=0;cam.copy(camera.position);const near=(o,r)=>Math.hypot(o.position.x-cam.x,o.position.y-cam.y,o.position.z-cam.z)<r,R=new Map(ships);
      ships.forEach(([s,g])=>{if(!s.berth||!near(g,2600))return;g.updateMatrix();mooring(s,g.matrix);if(s.ladder)ladder(s,g.matrix);});
      tugM.forEach(([k,g])=>{const r=k.lk&&k.s&&R.get(k.s);if(!r)return;g.updateMatrix();r.updateMatrix();towline(k,g.matrix,r.matrix,k.s);});
      mesh.count=n;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;}};
}
export const deckH=s=>({cont:11.4,veh:13.4,cruise:10.4})[s.d.kind]||9.4;
// where the pilot is on the way up, k from 0 (on the boat) to 1 (on deck): [x, y, z] in the ship's frame
export function pilotAt(s,k){const l=s.ladder,W=s.wid/2,D=deckH(s),top=D>9.2?7:D,z=o=>l.side*(W+o);if(k<.12){const q=k/.12;return[l.u,1.75+q*.5,z(1.1-q*.72)];}const e=top<D?.62:1;if(k<e)return[l.u,2.25+(top-2.25)*(k-.12)/(e-.12),z(.38)];const q=(k-e)/(1-e);return[l.u-.4+(-(D-top)*1.35+.4)*q,top+(D-top)*q,z(.42)];}
