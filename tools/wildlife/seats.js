/* Works out where the birds and sea lions may rest and writes the list into wildlife.js. Heights are read off the finished 3D scene, so nothing floats or sinks.
   Run after moving a beach, mole, shed or terminal: node tools/wildlife/seats.js   (needs playwright, see tools/audit/collisions.js) */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'../..'),open=require('./open');
(async()=>{const{p,close}=await open('/',{width:500,height:400});await p.waitForFunction(()=>window.DIRECTOR&&DIRECTOR.top(640,-150)>0,null,{timeout:300000});
const S=await p.evaluate(async()=>{const T=await import('/3d/vendor/three.module.js').catch(()=>import('three')),GY=2.2,rc=new T.Raycaster(),wild=R3D.scene.getObjectByName('wildlife');if(wild)wild.visible=false;
  const top=(x,y)=>{rc.set(new T.Vector3(x,150,y),new T.Vector3(0,-1,0));const r=rc.intersectObjects(R3D.scene.children.filter(o=>o.visible&&o!==wild),true).filter(q=>!q.object.isPoints&&!q.object.isLine&&q.object.frustumCulled!==false)[0];return r?r.point.y:0;};
  let sd=77;const R=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const out={},far=(L,x,y,d)=>L.every(q=>Math.hypot(q[0]-x,q[1]-y)>d),rn=v=>Math.round(v*100)/100,folk=R3D_MOLE.folk;
  const area=(id,n,x0,y0,x1,y1,ok,gap,w)=>{const L=out[id]=out[id]||[];for(let i=0;i<4000&&L.length<n;i++){const x=x0+R()*(x1-x0),y=y0+R()*(y1-y0);if(!far(L,x,y,gap)||!ok(x,y))continue;const h=w?0:top(x,y);if(!w&&[[.5,0],[-.5,0],[0,.5],[0,-.5]].some(d=>Math.abs(top(x+d[0],y+d[1])-h)>.12))continue;if(!w&&h<GY-.05)continue;L.push([rn(x),rn(y),rn(h-GY),w?1:0]);}};
  const sand=(x,y)=>LAYERS.sand.some(s=>inPoly(x,y,s.f))&&!onWater(x,y)&&!nearRoad(x,y,5)&&!inBld(x,y)&&top(x,y)<GY+.3;
  const calm=(x,y)=>[[0,0],[5,0],[-5,0],[0,5],[0,-5]].every(d=>onWater(x+d[0],y+d[1]))&&fishBoats.every(b=>Math.hypot(b.x-x,b.y-y)>13)&&!inBld(x,y)&&top(x,y)<.6&&!hullAt(null,{x,y,a:0,len:4,wid:4},30);
  // rocks that phones draw too (odd entries)
  const rk=(await(await fetch('/3d/data/harbour.json')).json()).find(r=>r.k==='rocks').v,rocks=(id,n,x0,y0,x1,y1,gap)=>{const L=out[id]=out[id]||[],C=rk.filter((q,i)=>i%2&&q[0]>x0&&q[0]<x1&&q[1]>y0&&q[1]<y1&&q[2]>1.5&&folk.every(f=>Math.hypot(f.x-q[0],f.z-q[1])>2.5)).map(q=>[q,R()]).sort((a,b)=>a[1]-b[1]);for(const[q]of C){if(L.length>=n)break;if(!far(L,q[0],q[1],gap))continue;L.push([q[0],q[1],rn(top(q[0],q[1])-GY),0]);}};
  rocks('mole',14,-1215,-835,-1090,-650,5);area('port',20,1440,-775,1560,-690,sand,3);area('leighton',9,2200,-930,2290,-840,sand,3);area('bathers',9,-672,560,-545,779,sand,3);
  area('fishing',16,-690,1080,-540,1290,calm,5,true);
  const roof=(x,y)=>top(x,y)>GY+5;area('sheds',10,-20,360,60,388,roof,2);area('terminal',10,615,360,725,395,(x,y)=>top(x,y)>GY+14,3);
  rocks('smole',7,-960,-85,-870,20,6);area('diveN',8,900,-800,1420,-540,sand,3);rocks('diveS',6,-870,-10,-790,60,5);
  area('fairy',12,-285,-705,-235,-640,(x,y)=>!onWater(x,y)&&!nearRoad(x,y,6)&&!inBld(x,y)&&top(x,y)<GY+.4,2);
  area('river',5,1880,675,2000,725,calm,8,true);rocks('sealion',2,-1000,-130,-985,-100,5);
  if(wild)wild.visible=true;return out;});
const f=root+'/wildlife.js',t=fs.readFileSync(f,'utf8'),n=t.replace(/\/\*SEATS\*\/[\s\S]*?\/\*END\*\//,()=>'/*SEATS*/'+JSON.stringify(S)+'/*END*/');fs.writeFileSync(f,n);console.log(Object.entries(S).map(([k,v])=>k+' '+v.length+' h '+v.slice(0,4).map(q=>q[2])).join('\n'));await close();})();
