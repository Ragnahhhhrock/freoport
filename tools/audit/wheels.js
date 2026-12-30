/* Checks that the wheels of everything on the road and the railway roll with the ground.
   node tools/audit/wheels.js [seconds=40] [hour=15.5] [detail=high]
   Steps the drawn model at 60 frames a second and compares, for every wheel drawn, how far the vehicle moved over the ground with how far its tread turned.
   slip: a wheel more than 2 cm out in one frame (sliding, or turning the wrong way). still: turning while the vehicle stands. noWheels: a type on the road with no wheel that rolls. All must be empty.
   types: how many frames each type was measured moving. */
const open=require('../wildlife/open');
(async()=>{const o=await open('/?detail='+(process.argv[4]||'high')),p=o.p;while(!await p.evaluate(()=>!!window.R3D&&!document.getElementById('load3d')&&!!window.DIRECTOR))await p.waitForTimeout(1000);
const r=await p.evaluate(({S,h})=>{window.requestAnimationFrame=()=>0;DIRECTOR.stop(false);setTime(h);window.fly=null;for(let i=0;i<900;i++){updateEnv(.1);update(.1);}
 const R=R3D.renderer,draw=R.render;R.render=()=>{};const slip={},still={},types={},noWheels=[]; let t=performance.now()/1000,checked=0;
 const pools=R3D.rollPools(),label=pools.map((q,i)=>q.m.name||'pool '+i),info=pools.map(q=>{const a=q.m.geometry.attributes.axl;if(!a)return null;const s=new Set();let detail=0;for(let i=0;i<a.count;i++)if(a.getY(i)>0){s.add(a.getX(i)+','+a.getY(i));if(a.getW(i))detail++;}return{ax:[...s].map(v=>v.split(',').map(n=>n/1000)),detail};});
 pools.forEach((q,i)=>{if(!info[i]||!info[i].ax.length)noWheels.push(label[i]);});
 const was=pools.map(()=>[]);
 for(let f=0;f<S*60;f++){t+=1/60;update(1/60);R3D.frame(t,1/60);
  pools.forEach((q,i)=>{if(!info[i]||!q.m.geometry.attributes.aSteer)return;const M=q.m.instanceMatrix.array,A=q.m.geometry.attributes.aSteer.array,now=[];
   for(let j=0;j<q.n;j++){const x=M[j*16+12],z=M[j*16+14],sx=Math.hypot(M[j*16],M[j*16+1],M[j*16+2]),c=M[j*16]/sx,n=M[j*16+2]/sx;now.push([x,z,c,n,A[j*4+2]]);
    // the same vehicle in the frame before: the nearest one, facing the same way
    let b=null,bd=1;for(const w of was[i]){const d=Math.hypot(w[0]-x,w[1]-z);if(d<bd&&w[2]*c+w[3]*n>.99){bd=d;b=w;}}
    if(!b)continue;const go=(x-b[0])*c+(z-b[1])*n,turn=(now[j][4]-b[4])*sx;if(Math.abs(turn)>1e4)continue;checked++;const l=label[i];
    if(Math.abs(go)>.002)types[l]=(types[l]||0)+1;if(Math.abs(go-turn)>.02){(slip[l]=slip[l]||[]).push([+go.toFixed(3),+turn.toFixed(3),Math.round(x),Math.round(z)]);}else if(Math.abs(go)<1e-4&&Math.abs(turn)>.004)still[l]=(still[l]||0)+1;}
   was[i]=now;});}
 R.render=draw;for(const k in slip)slip[k]={n:slip[k].length,first:slip[k].slice(0,3)};
 return{checked,slip,still,noWheels,types,radii:Object.fromEntries(label.map((l,i)=>[l,info[i]&&[info[i].ax.length,...new Set(info[i].ax.map(a=>a[1]))]])),plain:label.filter((l,i)=>info[i]&&info[i].ax.length&&!info[i].detail)};},{S:+(process.argv[2]||40),h:+(process.argv[3]||15.5)});
console.log(JSON.stringify(r));await o.close();})();
