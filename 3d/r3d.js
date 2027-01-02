/* Freoport 3D renderer. Draws the live model's own simulation (ships, cranes, yard, traffic, weather, clock) with three.js.
   The simulation, panel and controls come from the main page script; this file only replaces how the port is drawn.
   Units are metres. Model x = three x (upriver +), model y = three z (south +), height = three y. Ground is GY above the water. */
import * as THREE from 'three';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';
import {makeTerrain,lift} from './terrain.js?v=5';
import {makeKit} from './kit.js?v=13';
import {makeSlim} from './slim.js?v=1';
import {makeStructures,setLandmarks} from './structures.js?v=68';
import {portLightMap,LIGHTBOX} from './yards.js?v=1';
import {makeMarkings} from './markings.js?v=1';
import {makeRailway} from './railway.js?v=11';
import {makeVessels,trolleyZ} from './vessels.js?v=29';
import {makeHarbourRail} from './harbourrail.js?v=3';
import {makeAircraft} from './aircraft.js?v=1';
import {makeWatercraft} from './watercraft.js?v=1';
import {makePleasure} from './pleasure.js?v=1';
import {makeRoadSigns} from './roadsigns.js?v=6';
import {makeTwoWheel} from './twowheel.js?v=10';
import {CARS,CAR_SCALE,bayScale} from './cars.js?v=4';
import {makeRoadMarksMesh} from './roadmarks.js?v=2';
import {makeVehicleLights} from './vehiclelights.js?v=4';
import {makeDirector} from './director.js?v=87';
import {makeBusStops} from './busstops.js?v=9';
import {makeWildlife} from './wildlife.js?v=4';
import {makePeople} from './people.js?v=20';
import {makeDining} from './dining.js?v=12';
import {makeFerryFolk} from './ferryfolk.js?v=3';
import {makeDeckFolk} from './deckfolk.js?v=4';
import {makeTowlines} from './towlines.js?v=4';
import {makeLinework} from './linework.js?v=2';
import {makeMoleFolk} from './molefolk.js?v=2';
import {makeTunnelFolk} from './whalers.js?v=1';
import {makeSkaters} from './skaters.js?v=1';
import {makeBeachCars,inBeachLots} from './beachcars.js?v=5';
import {makeTruckPark,inTruckArea} from './truckstop.js?v=6';
import {makeFences} from './fences.js?v=4';
import {makeBeach} from './beach.js?v=1';
import {makeDrone} from './drone.js?v=1';
import {makeCannon} from './cannon.js?v=3';
import {makeParking} from './parking.js?v=1';
import {makeHunt} from './hunt.js?v=10';

const V3=THREE.Vector3,GY=2.2,FOV=32,TAN=Math.tan(FOV/2*Math.PI/180),HB=GY+38; // HB: crane boom height above the water
const say=(p,t)=>{LOAD.step(p,t);return new Promise(r=>setTimeout(r,20));}; // moves the loading bar (tools/3d/loader.js) and lets the browser paint it

// browsers without WebGL 2 get the original map view instead
const has3D=()=>{try{return!!document.createElement('canvas').getContext('webgl2');}catch(e){return false;}};
async function boot(){
  if(!has3D()){if(window.HUNTSITE)LOAD.fail();else location.replace('/map/');return new Promise(()=>{});}
  /* level of detail, picked on the loading screen (tools/3d/loader.js). high: everything. medium: the lighter counts phones get, and half the wild trees. low: no trees, shadows or moving sea, and a third of the parked cars.
     Files only some levels need are imported here, so the others never download them. */
  const lod=await LOAD.level,low=lod==='low',extra=low?[]:[import('./trees.js?v=11'),import('./ocean.js?v=4')];
  const [jb,bin,stb]=await Promise.all(['data/harbour.json?v=34','data/landmarks.bin?v=11','data/statues.bin?v=1'].map(u=>LOAD.read(new URL(u,import.meta.url).href)));
  const rec=JSON.parse(new TextDecoder().decode(jb)),of=k=>rec.filter(r=>r.k===k),one=k=>rec.find(r=>r.k===k);
  const [{makeTrees}={},{makeOcean}={}]=await Promise.all(extra);
  await say(70,'Building the port');

  /* ---------- renderer ---------- */
  const small=lod!=='high'||Math.min(innerWidth,innerHeight)<600||matchMedia('(pointer:coarse)').matches;
  const R=new THREE.WebGLRenderer({canvas:cv,antialias:!low,powerPreference:'high-performance'});
  let ratio=Math.min(devicePixelRatio||1,low?1:small?1.5:2);
  R.shadowMap.enabled=!low;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=THREE.CustomToneMapping;
  // neutral highlight roll-off without the dark-end shift, so hulls and night scenes keep their real colour
  THREE.ShaderChunk.tonemapping_pars_fragment=THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }','vec3 CustomToneMapping( vec3 color ) { color*=toneMappingExposure; float p=max(color.r,max(color.g,color.b)); if(p<.76) return color; float d=.24; float n=1.-d*d/(p+d-.76); color*=n/p; float g=1.-1./(.15*(p-n)+1.); return mix(color,vec3(n),g); }');
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(FOV,1,1,12000);
  const sun=new THREE.DirectionalLight('#fff',3);sun.castShadow=!low;sun.shadow.mapSize.setScalar(small?2048:4096);sun.shadow.bias=-.0003;
  const hemi=new THREE.HemisphereLight('#fff','#777',1);scene.add(sun,sun.target,hemi);scene.fog=new THREE.Fog('#bcd',2500,9000);

  const K=makeKit(THREE,mergeGeometries,GY,scene,small),{M,tex,Kit,inst,flat,glow,vc,rnd,pick}=K;
  K.portU.map.value=portLightMap(THREE);K.portU.box.value.set(...LIGHTBOX);
  const slim=makeSlim({THREE,K,R,keep:!small||/[?&]detail=/.test(location.search)}); // phones and lower detail only; the tools need every shape
  const terrain=makeTerrain({THREE,GY}),ctxS={small,low,THREE,K,GY,HB,rec,of,one,scene,V3,terrain};

  /* ---------- sky ---------- */
  const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},gnd:{value:new THREE.Color()},sd:{value:new V3(0,1,0)},sc:{value:new THREE.Color()},cl:{value:0},cc:{value:new THREE.Color()},night:{value:0}};
  const skyM=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:skyU,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;uniform vec3 top,hor,gnd,sd,sc,cc;uniform float cl,night;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
    void main(){vec3 v=normalize(d);float y=v.y;vec3 c=y>0.?mix(hor,top,pow(clamp(y,0.,1.),.52)):mix(hor,gnd,smoothstep(0.,-.12,y));
      float g=max(dot(v,sd),0.);c+=sc*(pow(g,900.)*6.+pow(g,60.)*.28+pow(g,6.)*.12);
      if(y>.015){vec2 p=v.xz/(y+.12)*1.5;float f=fb(p),t=mix(.72,.28,cl);float a=smoothstep(t,t+.28,f)*smoothstep(.015,.16,y)*(.25+.75*cl+.25*step(.06,cl));c=mix(c,cc*(.78+.4*f)+sc*.12*pow(g,4.),clamp(a,0.,.96));
        if(night>.02){vec2 q=floor(v.xz/(y+.25)*190.);c+=vec3(step(.9965,h(q)))*night*(1.-cl)*.55*smoothstep(.05,.3,y);}}
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});
  const sky=new THREE.Mesh(new THREE.SphereGeometry(1,40,24),skyM);sky.frustumCulled=false;sky.renderOrder=-10;sky.onBeforeRender=()=>{};scene.add(sky);
  const skyScene=new THREE.Scene();{const m=skyM.clone();m.uniforms=skyU;m.toneMapped=false;skyScene.add(new THREE.Mesh(new THREE.SphereGeometry(50,32,20),m));}
  const pm=new THREE.PMREMGenerator(R);let envRT=null,envKey='';

  /* ---------- fixed world ---------- */
  setLandmarks(bin,stb);const S=makeStructures(ctxS);
  const veg=low?null:makeTrees({...ctxS,gy:S.gy,thin:lod==='medium'});
  slim.textures();await say(82,'Launching the ships');
  const ves=makeVessels(ctxS),rly=makeRailway({THREE,K,GY,scene,lampAt:(...l)=>S.lamps.push(l)}),ppl=makePeople(ctxS),dining=makeDining({...ctxS,crowd:ppl.crowd,lampAt:(...l)=>S.lamps.push(l)}),folk=makeFerryFolk({...ctxS,crowd:ppl.crowd}),hrl=makeHarbourRail({...ctxS,crowd:ppl.crowd,lampAt:(x,y,z,r)=>S.lamps.push([x,y,z,r,'white',.85])}),bch=makeBeach(ctxS),gun=makeCannon({...ctxS,crowd:ppl.crowd,blTop:Math.max(0,...of('bluff').map(b=>b.z))}),dkf=makeDeckFolk({...ctxS,crowd:ppl.crowd,hb:ves.hb,folk}),mof=makeMoleFolk({...ctxS,crowd:ppl.crowd,rocks:one('rocks').v,land:of('land')}),tnf=makeTunnelFolk({...ctxS,crowd:ppl.crowd}),skt=makeSkaters({...ctxS,low});

  /* ---------- container yard: every box in the simulated stacks, straddle-carrier style (up to three high, with room between the rows for a carrier's legs) ---------- */
  // the moving sea follows the live swell and wind (or the chosen weather preset); if it cannot start, the sea stays one flat colour
  let ocean=null;if(!low)try{ocean=makeOcean({THREE,scene,seaMat:S.seaMat,of,small});}catch(e){console.error(e);}
  const seaT0=performance.now(),seaNow=()=>{if(wxMode==='live'&&!liveSea&&performance.now()-seaT0<8500)return null; // give the live feed a moment before using the sample reading
    const s=pickSea(),wH=Math.max(s.wwH,Math.min(.35,env.wind*.006));return{H:s.swH,T:s.swT,dir:s.swDir,H2:s.sw2H||0,T2:s.sw2T||12,dir2:s.sw2Dir||s.swDir,wH,wT:s.wwT||Math.min(8,Math.max(1.6,3.9*Math.sqrt(wH))),wDir:s.wwDir,wind:env.wind};};
  const afloat=(o,x,y,a,len,wid,k)=>{if(!ocean||!ocean.on){o.position.y=seaHeave(x,y,drawT,k,true);o.rotation.x=o.rotation.z=0;return;}const q=ocean.ride(x,y,a,len,wid);o.rotation.order='YZX';o.position.y=q.y;o.rotation.z=q.p;o.rotation.x=q.r;};let drawT=0;const atAnchor=[];
  slim.textures();await say(87,'Stacking the containers');
  const seaMat=S.seaMat,O=new THREE.Object3D(),Z0=new THREE.Matrix4().makeScale(0,0,0),col=new THREE.Color();
  /* The port organiser (port.js) says which box is in which position; this draws it there. Boxes stand end-on to the wharf. A position holds one 40 ft box, or two 20 ft ones. */
  const NP=PORT.cols.length*PORT.TIERS,yard=K.boxes(Math.max(1,NP*2)),yid=new Map(PORT.cols.map((q,i)=>[q,i*PORT.TIERS]));let shadowDirty=true;
  const show=(q,t,b)=>{const i=(yid.get(q)+t)*2;for(const e of[0,1]){if(!b||e&&!b.b2){yard.setMatrixAt(i+e,Z0);continue;}const L=b.b2?6.06:12.19,g=e?b.b2:b;O.position.set(q.x,GY+.12+t*PORT.TH+1.3,q.y+(b.b2?(e?3.07:-3.07):0));O.rotation.set(0,-(b.a===undefined?Math.PI/2:b.a),0);O.scale.set(L,2.59,2.44);O.updateMatrix();yard.setMatrixAt(i+e,O.matrix);K.boxStyle(yard,i+e,g.L,g.c,g.w);}};
  PORT.cols.forEach(q=>{for(let t=0;t<PORT.TIERS;t++)show(q,t,q.st[t]);});
  PORT.onYard=(q,t,b)=>{show(q,t,b);yard.instanceMatrix.needsUpdate=true;yard.instanceColor.needsUpdate=true;yard.geometry.attributes.aRow.needsUpdate=true;shadowDirty=true;};
  scene.add(yard);

  /* ---------- moving things: pooled instances ---------- */
  const pool=(geo,mat,n)=>{let st=null;if(geo.attributes.piv){geo=geo.clone();geo.setAttribute('aSteer',st=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4));st.setUsage(THREE.DynamicDrawUsage);}const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.count=0;for(let i=0;i<n;i++){m.setColorAt(i,col.set('#fff'));m.setMatrixAt(i,Z0);}scene.add(m); // empty slots have no size, so a vehicle can never show at the map origin
    return{m,n:0,begin(){this.n=0;},put(x,y,z,a,c,sx=1,sy=1,sz=1,rz=0,s0=0,s1=0,rl=null,rx=0){if(this.n>=n)return;O.position.set(x,y,z);O.rotation.set(rx,-a,rz,'YZX');O.scale.set(sx,sy,sz);O.updateMatrix();m.setMatrixAt(this.n,O.matrix);if(c)m.setColorAt(this.n,col.set(c));if(st)st.setXYZW(this.n,s0,s1,rl?rl.d/sx:0,rl?rl.v/sx:0);this.n++;},mat(M,c){if(this.n<n){if(c)m.setColorAt(this.n,col.set(c));m.setMatrixAt(this.n++,M);}},end(){m.count=this.n;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;if(st)st.needsUpdate=true;}};};
  /* ---------- steering: the front wheels point along the curve the vehicle is really driving ----------
     Angle = atan(wheelbase x change of heading per metre). It is signed by the way the vehicle moves, so it is right in reverse too, and it holds while the vehicle stands still. */
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),turn=new WeakMap();
  const steerOf=(o,x,y,a,wb,max=.62)=>{let q=turn.get(o);if(!q){turn.set(o,q={x,y,a,s:0});return 0;}const d=(x-q.x)*Math.cos(a)+(y-q.y)*Math.sin(a),n=Math.abs(d);
    if(Math.hypot(x-q.x,y-q.y)>25){q.s=0;q.x=x;q.y=y;q.a=a;}else if(n>.2){const w=Math.max(-max,Math.min(max,Math.atan(wb*wrap(a-q.a)/d)));q.s+=(w-q.s)*Math.min(1,n/1.4);q.x=x;q.y=y;q.a=a;}return q.s;};
  /* ---------- rolling: how far each vehicle has gone, signed by the way it faces, so its wheels turn with the ground and stop when it stops. `k` tells the parts of one vehicle apart (a tractor and its trailers) ---------- */
  const gone=new WeakMap(),rollOf=(o,x,y,a,k=0,sc=1)=>{let m=gone.get(o);if(!m)gone.set(o,m={});const q=m[k];if(!q)return m[k]={x,y,d:0,v:0};const dx=x-q.x,dy=y-q.y;q.x=x;q.y=y;if(dx*dx+dy*dy>625)return q; // moved by the clock, not driven
    const s=(dx*Math.cos(a)+dy*Math.sin(a))/sc;/* sc: a size that changes on the way, as cyclists fade in and out */q.d+=s;q.v+=(s-q.v)*.35;if(Math.abs(q.d)>2e4)q.d-=Math.sign(q.d)*2e4;return q;};
  // the same for trains, from their place on the track (s, metres along R); e = -1 for a car drawn facing the other way
  const rollRail=(o,k,s,R,e=1)=>{let m=gone.get(o);if(!m)gone.set(o,m={});const q=m[k];if(!q)return m[k]={s,R,d:0,v:0};const g=q.R===R&&Math.abs(s-q.s)<25?(s-q.s)*e:0;q.s=s;q.R=R;q.d+=g;q.v+=(g-q.v)*.35;if(Math.abs(q.d)>2e4)q.d-=Math.sign(q.d)*2e4;return q;},frK={};
  // bogies follow the rails: heading of the track under a bogie, less the heading of the car
  const bogie=(at,s,a)=>{const p=at(s-2.5),q=at(s+2.5);return Math.hypot(q[0]-p[0],q[1]-p[1])<4?0:Math.max(-.12,Math.min(.12,wrap(Math.atan2(q[1]-p[1],q[0]-p[0])-a)));}; // 0 past the end of the track; limited where the drawn track has a kink
  const WB={...Object.fromEntries(Object.entries(CARS).map(([k,c])=>[k,c.wb*CAR_SCALE])),van:3.66,rCurtain:5.7,rTipper:5.85,rBin:5.85,rCrane:5.85,euro:3.95,euroBar:3.95,cabover:4.05,bonnet:5.2};
  const G=ves.vehicles,railM=K.steerable(M('#fff',{vertexColors:true,roughness:.5,metalness:.15,side:THREE.DoubleSide})),railG=K.glass;
  const TK={};for(const[k,n]of Object.entries({euro:70,euroBar:60,cabover:30,bonnet:50,skel:90,flat:40,side:40,sideUp:20,dog:40,curtain:40,tipSemi:30,rCurtain:60,rTipper:50,rBin:30,rCrane:30,suv:280,hatch:260,sedan:220,sedanB:150,estate:160,cruiser:160,prado:170,uteR:200,uteF:140,uteT:110,uteH:90,uteS:90,evY:110,ev3:100,evSL:80,evAt:80,evSe:60,evDo:60,van:120}))TK[k]=pool(G[k],K.paint,n);for(const k in TK)TK[k].m.name=k;const tk=Object.values(TK),tkFar={};if(G.carsFar)for(const k in CARS)tkFar[k]=pool(G.carsFar[k],K.paint,Math.round(TK[k].m.instanceMatrix.count*.9));for(const k in tkFar)tkFar[k].m.name=k+' far';tk.push(...Object.values(tkFar)); // tkFar: the simpler bodies phones and lower detail always have, for traffic far from the camera
  // new cars on the wharf (NEWCAR in map/index.html) keep one colour name as they are driven and parked, so that name also decides the type and paint
  const wharf=c=>NEWCAR[Math.max(0,PAL.indexOf(c))];
  const pSign=pool(new THREE.PlaneGeometry(1.5,.3).rotateY(Math.PI/2),new THREE.MeshStandardMaterial({roughness:.6,map:tex(320,64,g=>{g.fillStyle='#f6c21c';g.fillRect(0,0,320,64);g.strokeStyle=g.fillStyle='#17191b';g.lineWidth=5;g.strokeRect(4,4,312,56);g.font='700 44px Arial,Helvetica,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('ROAD TRAIN',160,35,290);})}),80);
  const two=makeTwoWheel({THREE,K,scene,GY,pool,rollOf,steerOf});
  const pB1=pool(G.busOpt,K.vcS,70),pB2=pool(G.busGas,K.vcS,30),pBF=pool(G.busArtF,K.vcS,40),pBR=pool(G.busArtR,K.vcS,40),pBD=pool(G.busLeaf,vc,640),pIn=pool(new THREE.BoxGeometry(1,1,.02),K.lampMat('#ffe9c4',.75),160),pStr=pool(G.straddle,K.vcS,30),pSsp=pool(G.strSpread,vc,30),pRop=pool(G.strRope,vc,120),pUte=pool(G.ute,K.paint,6),pLoc=pool(G.loco,K.vcS,1),pWag=pool(G.wagon,K.vcS,50),pStk=pool(G.stacker,K.vcS,2),pBom=pool(G.boom,vc,4),pSpr=pool(G.spread,vc,2);pB1.kind='busOpt';pB2.kind='busGas';pBF.kind='busArtF';pBR.kind='busArtR';
  for(const[k,p]of Object.entries({bus:pB1,'gas bus':pB2,'bendy bus front':pBF,'bendy bus rear':pBR,'straddle carrier':pStr,'yard ute':pUte,'reach stacker':pStk,'freight locomotive':pLoc,'container wagon':pWag,...two.rolling}))p.m.name=k;const pRail={};for(const c in rly.cars){pRail[c]=[pool(rly.cars[c].k,railM,10),pool(rly.cars[c].g,railG,10)];pRail[c][0].m.name='passenger car '+c;}const pWay=pool(rly.door.way,railM,60),pLeaf=pool(rly.door.leaf,railM,120),rails=[...Object.values(pRail).flat(),pWay,pLeaf];
  const parkedCars=[];
  // everything parked for good: new cars in the wharf compounds, the general car parks, and those other files asked for with K.park()
  {const IMP=['suv','evY','hatch','cruiser','uteR','uteS','evSL','uteF','prado','ev3','evAt','sedan'],IC=['#f1f3f3','#f1f3f3','#b9bfc3','#6a7177','#17191c','#b3161c','#1f5fae','#e9e8e1'];let sd=77;const R=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
   const NC=one('newcars').v.filter(([x,z])=>!inWorks(x,z)).map(([x,z])=>{rnd();rnd();return{x,y:GY+.12,z,a:Math.PI/2,k:IMP[Math.floor((R()*.35+Math.abs(Math.sin(Math.round(z)))*.65)*IMP.length)],c:IC[Math.floor(R()*8)]};}),L=NC
     .concat(xSlots.filter(s=>(s.car||s.own)&&!inBeachLots(s.x+4,s.y+2)).map(s=>{rnd();const k=carType(R());return{x:s.x+4,z:s.y+2,a:-s.a,y:GY+.17,k,c:carPaint(k,R()),own:s.own};}).filter(s=>!s.own&&!inTruckArea(s.x,s.z)&&!NC.some(n=>Math.abs(n.x-s.x)<4.4&&Math.abs(n.z-s.z)<4.4))); // not on top of the new cars
   // in patches of 160 m: the full cars when the camera is near, a plain shape of the same size and colour further off
   const far=new Kit().box(0,.32,0,4.9,.56,1.86,'#ffffff').box(-.25,.88,0,2.7,.4,1.6,'#27313a').box(-.3,1.28,0,1.9,.1,1.5,'#ffffff').box(0,.02,0,3.9,.34,1.7,'#1b1d20').geo();
   // paving and paint are drawn with a depth offset that grows with distance and would cover a car from far away, so the plain ones have a little more
   const farM=K.portLit(M('#ffffff',{vertexColors:true,roughness:.5,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-28})),by=new Map();
   (low?L.filter((c,i)=>i%3===0):L).concat(K.parked.map(c=>({y:GY+.12,...c}))).forEach(c=>{const k=Math.floor(c.x/160)+','+Math.floor(c.z/160)+(c.fix?'f':'');by.has(k)?by.get(k).push(c):by.set(k,[c]);});
   by.forEach(q=>{const kinds={};q.forEach(c=>{const s=bayScale(c.k);(kinds[c.k]=kinds[c.k]||[]).push({...c,sx:s,sy:s,sz:s});});const full=Object.keys(kinds).map(k=>inst(G[k],K.paint,kinds[k])),plain=inst(far,farM,q);full.forEach(m=>m.visible=false);if(q[0].fix)for(const m of[...full,plain])m.userData.fixed=true; /* on a roof: already at its true height */scene.add(...full,plain);parkedCars.push({full,plain,x:q.reduce((a,c)=>a+c.x,0)/q.length,z:q.reduce((a,c)=>a+c.z,0)/q.length});});}
  const loose=K.boxes(420);loose.castShadow=true;for(let i=0;i<420;i++)loose.setMatrixAt(i,Z0);scene.add(loose);let ln=0;
  const putUnit=(x,y,z,a,b)=>{if(b.b2)for(const e of[-3.07,3.07])putBox(x+Math.cos(a)*e,y,z+Math.sin(a)*e,a,e<0?b:b.b2,6.06);else putBox(x,y,z,a,b);}; // one 40 ft box, or two 20 ft ones side by side on the spreader
  const putBox=(x,y,z,a,c,L=12.19,rz=0)=>{if(ln>=420)return;O.position.set(x,y,z);O.rotation.set(0,-a,rz,'YZX');O.scale.set(L,2.59,2.44);O.updateMatrix();loose.setMatrixAt(ln,O.matrix);if(c&&c.c)K.boxStyle(loose,ln,c.L,c.c,c.w);else K.boxStyle(loose,ln,null,c||'#9a4a32');ln++;};
  const beach=makeBeachCars({THREE,K,GY,scene,vehicles:G,small}),tma=makeTruckPark({THREE,K,GY,scene,vehicles:G,small});
  makeFences({THREE,K,scene,GY});makeMarkings({THREE,K,GY,scene,low});
  /* ---------- the container train and the reach stackers at North Quay Rail Terminal (freight.js). Every box keeps its own place in the pool, so its weathering never changes ---------- */
  const FB=250,fbox=K.boxes(FB);for(let i=0;i<FB;i++)fbox.setMatrixAt(i,Z0);scene.add(fbox);
  const stA=[0,0],stW=[0,0],stK=[{},{}];function drawFreight(dt){const o=frNow;if(!o)return;const bog=(c,b)=>o.moving?[bogie(FREIGHT.at,c.s+b,c.a),bogie(FREIGHT.at,c.s-b,c.a)]:[0,0];const y0=rly.RY;for(let i=0;i<FB;i++)fbox.setMatrixAt(i,Z0);let sty=false;
    const box=(slot,x,y,z,a,rz,L,j,side)=>{const q=slot*2+j,u=L[j];O.position.set(x+Math.cos(a)*u[0],y+1.3+Math.tan(rz)*u[0],z+Math.sin(a)*u[0]);O.rotation.set(0,-a,rz,'YZX');O.scale.set(u[1],2.59,2.44);O.updateMatrix();fbox.setMatrixAt(q,O.matrix);if(fst[q]!==u[2]){fst[q]=u[2];K.boxStyle(fbox,q,null,u[2]);sty=true;}};
    for(const c of o.cars){const y=y0+c.h,cs=Math.cos(c.a),sn=Math.sin(c.a);if(c.k==='loco'){pLoc.put(c.x,y,c.y,c.a,null,1,1,1,c.p,...bog(c,6.15),rollRail(frK,'loco',c.s,0));
        const lead=o.dir||0;if(lead)for(const s of[-1,1]){dyn(c.x+cs*9.6*lead-sn*s*.95,y+1.75,c.y+sn*9.6*lead+cs*s*.95,4,'white',.95);}if(lead)dyn(c.x+cs*8.7*lead,y+3.85,c.y+sn*8.7*lead,7,'warm',1);}
      else{pWag.put(c.x,y,c.y,c.a,null,1,1,1,c.p,...bog(c,4.55),rollRail(frK,c.i,c.s,0));if(c.box)c.box.forEach((_,j)=>box(c.i,c.x,y+1.02,c.y,c.a,c.p,c.box,j));if(o.moving&&c.i===(o.dir>0?FREIGHT.N-1:0))dyn(c.x-cs*6.3*o.dir,y+1.3,c.y-sn*6.3*o.dir,2,'red',.8);}}
    o.ground.forEach(g=>g.box.forEach((_,j)=>box(g.slot,g.x,GY+.12+g.h,g.y,g.a,0,g.box,j)));
    o.stackers.forEach((s,n)=>{const c=Math.cos(s.a),q=Math.sin(s.a),yb=GY+.12;{const d=wrap(s.a-stA[n]);stA[n]=s.a;stW[n]+=((Math.abs(d)>1e-4?-Math.sign(d)*.7:0)-stW[n])*Math.min(1,(dt||.02)*4);}pStk.put(s.x,yb,s.y,s.a,null,1,1,1,0,0,stW[n],rollOf(stK[n],s.x,s.y,s.a));const px=-3,ph=3.7,dx=s.reach-px,dh=s.h+2.59+.95-ph,L=Math.hypot(dx,dh),e=Math.atan2(dh,dx),X=s.x+c*px,Z=s.y+q*px;
      pBom.put(X,yb+ph,Z,s.a,null,Math.min(6.4,L),.85,.8,e);pBom.put(X,yb+ph,Z,s.a,null,L,.6,.56,e);pSpr.put(s.x+c*s.reach,yb+s.h+2.62,s.y+q*s.reach,s.a);
      if(s.box)s.box.forEach((_,j)=>box(122+n,s.x+c*s.reach,yb+s.h,s.y+q*s.reach,s.a+Math.PI/2,0,s.box,j));if(s.busy)dyn(s.x-c*3,yb+4.3,s.y-q*3,3.4,'amber',(Math.sin(performance.now()/110+n)>0?1:.25));});
    fbox.instanceMatrix.needsUpdate=true;if(sty){fbox.instanceColor.needsUpdate=true;fbox.geometry.attributes.aRow.needsUpdate=true;}}
  const fst=[];
  makeRoadMarksMesh({THREE,K,GY,scene});const signage=makeRoadSigns({THREE,K,scene,GY}),halts=makeBusStops({THREE,K,scene,GY});
  const live=new Map(),tugM=tugs.map((t,i)=>{const g=ves.tug(i);scene.add(g);return g;}),pilotM=ves.pilot();scene.add(pilotM);
  const tow=makeTowlines({THREE,K,scene,small,crowd:ppl.crowd,hb:ves.hb,tugM});
  const ropes=makeLinework({THREE,K,GY,scene,small});
  const air=makeAircraft(ctxS),wcr=makeWatercraft(ctxS),pls=makePleasure(ctxS),drn=makeDrone(ctxS),wild=makeWildlife({...ctxS,lift:ocean?(x,y)=>ocean.on?ocean.at(x,y):0:null});
  slim.textures();await say(90,'Raising the cranes');
  const craneM=cranes.map(c=>{const g=ves.crane(c);scene.add(g.root);return g;});
  const ferM=ferries.map(f=>{const g=ves.ferry(f);g.root.visible=false;scene.add(g.root);return g;});
  anchored.forEach((s,i)=>{const g=ves.ship(s);g.root.position.set(s.x,0,s.y);g.root.rotation.y=-s.a;scene.add(g.root);atAnchor.push([g.root,s]);});
  /* ---------- glows (lamps after dark) and rain ---------- */
  const GC={warm:'#ffc27a',white:'#eaf2ff',red:'#ff3a26',green:'#35ff8a',amber:'#ffab2e'},dynMax=4200,stat=[...S.lamps];
  const gp=new Float32Array((stat.length+dynMax)*3),gc=new Float32Array((stat.length+dynMax)*3),gs=new Float32Array(stat.length+dynMax);
  const setG=(i,x,y,z,r,t,a)=>{gp[i*3]=x;gp[i*3+1]=y;gp[i*3+2]=z;col.set(GC[t]||GC.warm);gc[i*3]=col.r*a;gc[i*3+1]=col.g*a;gc[i*3+2]=col.b*a;gs[i]=r;};
  stat.forEach((l,i)=>setG(i,l[0],l[1]+(rtDeckAt(l[0],l[2])?0:lift(l[0],l[2])),l[2],l[3],l[4],l[5]));
  const gg=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(gp,3)).setAttribute('gcol',new THREE.BufferAttribute(gc,3)).setAttribute('sz',new THREE.BufferAttribute(gs,1));
  const gm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{k:{value:0},h:{value:800}},vertexShader:'attribute vec3 gcol;attribute float sz;varying vec3 c;uniform float h;void main(){c=gcol;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=clamp(sz*h/-p.z,1.6,90.);}',
    fragmentShader:'varying vec3 c;uniform float k;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-r),2.6)+smoothstep(.22,.0,r)*.9;gl_FragColor=vec4(c*a*k,a);}'});
  const glows=new THREE.Points(gg,gm);glows.frustumCulled=false;glows.renderOrder=5;scene.add(glows);let gn=0;
  const dyn=(x,y,z,r,t,a=1)=>{if(gn<dynMax)setG(stat.length+gn++,x,y,z,r,t,a);};
  const pkg=makeParking({THREE,K,scene,doors:G.carDoors,small});
  const VL=makeVehicleLights({THREE,K,scene,small,dyn,cars:G.carLamps,gm});
  const RN=1500,rp=new Float32Array(RN*6),rs=[];for(let i=0;i<RN;i++)rs.push([Math.random()-.5,Math.random(),Math.random()-.5,.8+Math.random()*.5]);
  const rainM=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(rp,3)),new THREE.LineBasicMaterial({color:'#cfdce8',transparent:true,opacity:.35,depthWrite:false}));rainM.frustumCulled=false;scene.add(rainM);

  /* ---------- camera: driven by the page's own cam {x,y,z,yaw,pitch} ---------- */
  const tgt=new V3(),ray=new THREE.Ray(),tmp=new V3(),plane=new THREE.Plane(new V3(0,1,0),0);let dist=1000;
  window.updView=()=>{const f=Math.PI/4+cam.yaw;VW.c=Math.cos(f);VW.s=Math.sin(f);VW.sp=Math.sin(cam.pitch);VW.zf=1.16*Math.cos(cam.pitch);
    dist=H/(2*TAN*VW.S*cam.z);const cp=Math.cos(cam.pitch),auto=GY+lift(cam.x,cam.y)+Math.min(16,dist*.09)*(1-VW.sp),ly=cam.hk?auto+(cam.h-auto)*cam.hk:auto;tgt.set(cam.x,ly,cam.y);
    const px=cam.x+VW.s*cp*dist,pz=cam.y+VW.c*cp*dist;camera.position.set(px,Math.max(3.2+lift(px,pz),ly+VW.sp*dist),pz);camera.near=Math.max(.6,dist*.035);camera.far=Math.max(12000,dist*5);camera.aspect=W/H;camera.fov=cam.fov||FOV;camera.lookAt(tgt);camera.updateProjectionMatrix();camera.updateMatrixWorld();};
  window.PXM=(x,y)=>H/2/Math.tan(camera.fov*Math.PI/360)/Math.max(1,tmp.set(x,GY+lift(x,y),y).distanceTo(camera.position)); // pixels to a metre there
  let labelMax=0; // while labels are drawn: hide places far beyond the view when looking along the ground
  window.P=(x,y,z=0)=>{tmp.set(x,z+GY+(rtDeckAt(x,y)?0:lift(x,y)),y);if(labelMax&&tmp.distanceTo(camera.position)>labelMax)return[-9999,-9999];tmp.project(camera);return tmp.z>1?[-9999,-9999]:[(tmp.x+1)/2*W,(1-tmp.y)/2*H];};
  window.unP=(X,Y,z=0)=>{ray.origin.copy(camera.position);ray.direction.set(X/W*2-1,1-Y/H*2,.5).unproject(camera).sub(camera.position).normalize();
    z+=lift(cam.x,cam.y);const lim=Math.max(600,dist*3),d=ray.direction;let t=d.y<-1e-4?(GY+z-ray.origin.y)/d.y:lim;t=Math.min(t,lim);return[ray.origin.x+d.x*t,ray.origin.z+d.z*t];};
  const size=()=>{R.setPixelRatio(ratio);R.setSize(W,H,false);gm.uniforms.h.value=H*ratio/(2*TAN);updView();};
  size();

  /* ---------- light and weather from env ---------- */
  const A=new THREE.Color(),B=new THREE.Color(),dir=new V3();
  const SK={dayT:'#3f7fc0',dayH:'#b9d6ea',duskT:'#3f5088',duskH:'#f0a574',nT:'#070d1d',nH:'#1a2944',grey:'#8d989f',greyH:'#aab3b7'};
  function light(dt){
    const e=env,el=e.sunEl*Math.PI/180,day=e.day,cl=e.cloud,wet=Math.max(e.rain,0),up=e.sunEl>-1.5;
    const L=A.set(SK.nT).lerp(B.set(SK.dayT),day).lerp(B.set(SK.duskT),e.dusk*.7).lerp(B.set(SK.grey),cl*.8*day);skyU.top.value.copy(L);
    A.set(SK.nH).lerp(B.set(SK.dayH),day).lerp(B.set(SK.duskH),e.dusk*.85*(1-cl*.6)).lerp(B.set(SK.greyH),cl*.75*day).lerp(B.set('#6f7a82'),wet*.5*day);skyU.hor.value.copy(A);scene.fog.color.copy(A);
    skyU.gnd.value.copy(A).multiplyScalar(.55);skyU.cc.value.set('#26303f').lerp(B.set('#ffffff'),day).lerp(B.set('#e9a98a'),e.dusk*.55).lerp(B.set('#8b959c'),wet*.7*day);
    dir.set(e.sv[0],e.sv[2],e.sv[1]).normalize();skyU.sd.value.copy(dir);skyU.sc.value.set('#fff1d8').lerp(B.set('#ff9b55'),e.dusk).multiplyScalar(up?(1-cl*.85)*(.35+.65*day):0);skyU.cl.value=cl;skyU.night.value=1-day;
    const s=e.dirS;if(up&&e.sunEl>.5){dir.y=Math.max(dir.y,.1);dir.normalize();sun.color.set('#fff2dc').lerp(B.set('#ff9d57'),e.dusk*.9);sun.intensity=.25+2.7*s;}
    else{dir.set(-.45,.75,.48).normalize();sun.color.set('#9db7e6');sun.intensity=.75*(1-cl*.6);}
    hemi.color.copy(skyU.hor.value).lerp(B.set('#ffffff'),.35*day);hemi.groundColor.set('#1b2028').lerp(B.set('#8d8877'),day);hemi.intensity=(1.25-.15*day+.5*cl*day)+e.flash*3;
    if(e.sunEl<0)hemi.color.lerp(B.set('#5b77ad'),.5*(1-day));
    R.toneMappingExposure=.8+.42*(1-day);scene.environmentIntensity=.42+.22*(1-day);
    const f=e.fog,vis=Math.max(260,(5200*(1-.72*wet))*(1-f)+320*f);scene.fog.near=vis*.25*(1-f)+20;scene.fog.far=Math.max(vis*1.9,dist*(1.5+1.2*(1-f)));if(f<.15&&wet<.15)scene.fog.near=Math.max(scene.fog.near,dist*1.05);
    scene.fog.far=Math.min(scene.fog.far,camera.far*.86);
    seaMat.color.set('#12293a').lerp(B.set('#28667a'),day).lerp(B.set('#41607e'),e.dusk*.5).lerp(B.set('#48656e'),cl*.6*day);
    const lt=e.lights;glow.forEach(([m,i])=>m.emissiveIntensity=i*lt);S.pool.opacity=.42*lt;K.portU.k.value=1.45*lt;gm.uniforms.k.value=Math.min(1,lt*1.15);S.wetMats.forEach(([m,r])=>m.roughness=r-(r-.38)*wet);
    const key=[Math.round(e.sunEl),Math.round(cl*8),Math.round(wet*5),Math.round(e.dusk*6)].join();if(key!==envKey){envKey=key;const o=envRT;envRT=pm.fromScene(skyScene,0,1,100);scene.environment=envRT.texture;o&&o.dispose();shadowDirty=true;}
    // rain falls in a box around the camera
    rainM.visible=wet>.04;if(rainM.visible){const n=Math.floor(RN*Math.min(1,wet)),w=e.wind*.012,bx=Math.min(90,dist*.5),q=camera.position,fw=camera.getWorldDirection(tmp).multiplyScalar(bx*.55);
      for(let i=0;i<n;i++){const r=rs[i];r[1]-=dt*r[3]*1.5;if(r[1]<0)r[1]+=1;const x=q.x+fw.x+r[0]*bx,z=q.z+fw.z+r[2]*bx,y=q.y+fw.y+(r[1]-.5)*bx*.9,l=bx*.03;rp.set([x,y,z,x+w*l,y+l,z],i*6);}
      rainM.geometry.setDrawRange(0,n*2);rainM.geometry.attributes.position.needsUpdate=true;}
  }

  /* ---------- where a road vehicle really stands: on a bridge deck only if it is driving along that bridge, never on the water ---------- */
  function roadPos(v){let x=v.px,y=v.py;for(const b of BRG){const dx=x-b.g.S[0],dy=y-b.g.S[1],u=dx*b.ex+dy*b.ey;let s=-dx*b.ey+dy*b.ex;const al=Math.abs(Math.cos(v.ang)*b.ex+Math.sin(v.ang)*b.ey)>.75;
      if(u<b.u0||u>b.u1||!al||Math.abs(s)>b.hw+11)continue;const m=b.hw-(b.g===WALY?6.6:2.6);if(Math.abs(s)>b.hw){if(!onWater(x,y))continue;const k=Math.sign(s)*m;x+=-b.ey*(k-s);y+=b.ex*(k-s);}return{x,y,z:Math.max(0,b.top(u,b.L)-(b.g===WALY?.25:.3))}/* callers add .24, the height of a road on the ground; take off what the deck does not need, so tyres touch it */;}
    return onWater(x,y)?null:{x,y,z:lift(x,y)};}
  window.R3D_ROADPOS=roadPos;
  /* ---------- timetabled buses: body, lit destination signs, and pitch on the bridge ramps ---------- */
  const signM=new Map(),signs=[],LED='#e3ee5a';
  const signMat=(r,d)=>{const key=r+'|'+(d||'');let m=signM.get(key);if(!m){const w=d?512:192;m=new THREE.MeshBasicMaterial({map:tex(w,96,g=>{g.fillStyle='#0d1114';g.fillRect(0,0,w,96);g.fillStyle=LED;g.textBaseline='middle';const f=(t,x,s,mx,al,y=50)=>{g.font='700 '+s+'px "Arial Narrow",Arial,sans-serif';const q=g.measureText(t).width;if(q>mx)g.font='700 '+Math.floor(s*mx/q)+'px "Arial Narrow",Arial,sans-serif';g.textAlign=al;g.fillText(t,x,y);};
      if(d){f(r,498,84,150,'right');const p=d.split(' ');if(d.length>13&&p.length>1){const h=Math.ceil(p.length/2);f(p.slice(0,h).join(' '),165,44,310,'center',27);f(p.slice(h).join(' '),165,44,310,'center',72);}else f(d,165,58,310,'center');}else f(r,96,80,180,'center');}),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});signM.set(key,m);}return m;};
  const sF=new THREE.PlaneGeometry(2.05*1.12,.38*1.12).rotateY(Math.PI/2),sR=new THREE.PlaneGeometry(.75*1.12,.38*1.12).rotateY(-Math.PI/2),sS=new THREE.PlaneGeometry(.85*1.12,.3*1.12).rotateY(Math.PI);let sn=0;
  const putSign=(geo,mat,ox,oy,oz,tilt=0)=>{let m=signs[sn];if(!m){m=new THREE.Mesh(geo,mat);m.frustumCulled=false;m.matrixAutoUpdate=false;scene.add(m);signs.push(m);}sn++;m.visible=true;m.geometry=geo;m.material=mat;Q.position.set(ox*1.12,oy*1.12,oz*1.12);Q.rotation.set(0,0,tilt);Q.updateMatrix();m.matrix.multiplyMatrices(O.matrix,Q.matrix);m.matrixWorldNeedsUpdate=true;};
  const Q=new THREE.Object3D(),bt={px:0,py:0,ang:0},hAt=(x,y,a)=>{bt.px=x;bt.py=y;bt.ang=a;const r=roadPos(bt);return r?r.z:0;};
  /* doors: q runs steadily from 0 (shut) to 1 (open) while they move; ease() makes them start and stop gently */
  const ease=q=>q*q*q*(q*(q*6-15)+10),DM=new THREE.Matrix4(),DQ=new THREE.Object3D();
  // two leaves in each doorway of the body just drawn, folding inwards about their outer edges; glow from inside after dark
  const busDoors=(D,q,lit)=>{const f=ease(q)*1.5;for(const[d,w]of D){for(const s of[-1,1]){DQ.position.set((d+s*w/2)*1.12,0,G.busDoorZ*1.12);DQ.rotation.y=s<0?-f:Math.PI+f;DQ.scale.x=w/2;DQ.updateMatrix();pBD.mat(DM.multiplyMatrices(O.matrix,DQ.matrix));}
      if(lit&&q>0)inner(d*1.12,2.2,(G.busDoorZ+.7)*1.12,w*1.12-.1,1.2);}};
  // the inside of the bus or train behind an open door, lit after dark
  const inner=(x,y,z,w,h)=>{DQ.position.set(x,y,z);DQ.rotation.y=0;DQ.scale.set(w,h,1);DQ.updateMatrix();DQ.scale.set(1,1,1);pIn.mat(DM.multiplyMatrices(O.matrix,DQ.matrix));};
  function drawBuses(night,far){sn=0;
    for(const v of BUSV){const r=v.trip.h[0],near=Math.hypot(v.px-camera.position.x,v.py-camera.position.z,camera.position.y)<420;let hz;
      const unit=(p,x,y,a,f,b,st=0)=>{const rl=rollOf(v,x,y,a,p===pBR?1:0);const ca=Math.cos(a),sa=Math.sin(a),zf=hAt(x+ca*f,y+sa*f,a),zb=hAt(x+ca*b,y+sa*b,a),pt=Math.atan2(zf-zb,f-b),z=GY+.22+zb-b*(zf-zb)/(f-b);p.put(x,z,y,a,null,1,1,1,pt,st,0,rl);VL.put(p.kind,O.matrix,v.brake,pt,VL.blink(v));return z;};
      if(v.ty==='art'){let z=unit(pBR,v.jx,v.jy,v.ang2,-.4,-4.5);busDoors(G.busDoors.artR,v.dr,night);if(near){putSign(sR,signMat(r),-7.2,2.55,0);}z=unit(pBF,v.jx,v.jy,v.ang,8.9,2.4,steerOf(v,v.jx,v.jy,v.ang,6.4));busDoors(G.busDoors.artF,v.dr,night);if(near){putSign(sF,signMat(r,v.trip.h[1]),10.62,2.6,0,.19);putSign(sS,signMat(r),8.3,2.4,-1.29);}hz=z;}
      else{const g=v.ty==='gas',z=unit(g?pB2:pB1,v.px,v.py,v.ang,3.8,-3.1,steerOf(v,v.px,v.py,v.ang,g?6.8:7.1));busDoors(g?G.busDoors.gas:G.busDoors.opt,v.dr,night);if(near){putSign(sF,signMat(r,v.trip.h[1]),g?6.14:6.12,2.6,0,g?.06:.19);putSign(sR,signMat(r),g?-6.3:-6.35,2.55,0);putSign(sS,signMat(r),3.9,2.4,-1.29);}hz=z;}
      if(night&&Math.abs(v.px-cam.x)<far&&Math.abs(v.py-cam.y)<far)dyn(v.px,hz+2.4,v.py,5,'warm',.35);}
    for(let i=sn;i<signs.length;i++)signs[i].visible=false;}
  /* ---------- tractor and trailers, each at its own angle and pitch, with their containers ---------- */
  // the dog trailer's front axles sit on a turntable, and its drawbar points at the coupling on the trailer ahead
  const dolly=(v,x,y,a)=>{const t=v.pc.find(p=>p[0]==='trl');return Math.max(-.7,Math.min(.7,wrap(Math.atan2(t[2]-Math.sin(t[3])*11.4-y-Math.sin(a)*1.88,t[1]-Math.cos(t[3])*11.4-x-Math.cos(a)*1.88)-a)));};
  function drawSemi(v){let y0=GY+.1;(v.pc||[]).forEach(([k,x,y,a])=>{const c=Math.cos(a),n=Math.sin(a);let h=0,pt=0;
      if(v.road){const f=k==='cab'?4:k==='dog'?2:0,b=k==='cab'?0:k==='dog'?-2:-9,zf=hAt(x+c*f,y+n*f,a),zb=hAt(x+c*b,y+n*b,a);pt=Math.atan2(zf-zb,f-b);h=zb-b*(zf-zb)/(f-b);y0=GY+.24;}
      const Y=y0+h,cp=Math.cos(pt),sp=Math.sin(pt),at=(u,w)=>[x+c*(u*cp-w*sp),Y+u*sp+w*cp,y+n*(u*cp-w*sp)],full=v.loaded||v.load.length;
      if(k==='cab'){TK[v.m].put(x,Y,y,a,v.cab,1,1,1,pt,steerOf(v,x,y,a,WB[v.m]),0,rollOf(v,x,y,a,k));VL.put(v.m,O.matrix,v.brake,pt,VL.blink(v));if(v.dog){const p=at(v.A.f-(v.m==='euro'?-.03:v.m==='bonnet'?.0:-.06),v.m==='euro'?.72:.78);pSign.put(p[0],p[1],p[2],a,null,1,1,1,pt);}}
      else{const cur=v.trl==='curtain'||v.trl==='tipSemi';TK[k==='dog'?'dog':v.trl==='side'&&!full?'sideUp':v.trl].put(x,Y,y,a,k==='dog'?v.fr2:cur?v.col:v.fr,1,1,1,pt,k==='dog'?dolly(v,x,y,a):0,0,rollOf(v,x,y,a,k));if(k==='dog'||!v.dog)VL.put(k==='dog'?'dog':v.trl,O.matrix,v.brake,pt,VL.blink(v));
        (v.loaded?v.bx&&v.bx.b2?[['trl',-2.08,6.06,v.bx.b2],['trl',-8.22,6.06,v.bx]]:[['trl',-5.15,12.19,v.bx||v.box]]:v.load).forEach(l=>{if(l[0]===k){const p=at(l[1],2.74);putBox(p[0],p[1],p[2],a,l[3],l[2],pt);}});
        if(k==='dog'){const p=at(-3.76,.45);pSign.put(p[0],p[1],p[2],a+Math.PI,null,1,1,1,-pt);}}});}
  /* ---------- copy the simulation into the scene ---------- */
  const near=(a,b,k)=>1-Math.min(1,Math.abs(a-b)/k);

  const PP=[];
  function sync(t,dt){
    drawT=t;if(ocean){ocean.set(seaNow());ocean.frame(Math.min(dt,.1),camera,env,dir,seaMat.color);atAnchor.forEach(([o,s])=>afloat(o,s.x,s.y,s.a,s.len,s.wid,0));}
    carDetail(t);VL.begin(env.lights,camera,t);ln=0;gn=0;[...tk,...two.pools,pSign,pB1,pB2,pBF,pBR,pBD,pIn,pStr,pSsp,pRop,pUte,pLoc,pWag,pStk,pBom,pSpr,...rails].forEach(p=>p.begin());
    const heave=(x,y,k)=>seaHeave(x,y,t,k,true);
    ships.forEach(s=>{let g=live.get(s);if(!g){g=ves.ship(s);live.set(s,g);scene.add(g.root);}
      const z=s.y;const a=s.a||0;g.root.position.set(s.x,s.hv=heave(s.x,s.y,.8),z);g.root.rotation.y=-a;if(ocean){afloat(g.root,s.x,s.y,a,s.len,s.wid,.8);s.hv=g.root.position.y;}g.update(s,t);
      if(env.lights>.04){const c=Math.cos(a),n=Math.sin(a);g.lamps.forEach(l=>dyn(s.x+l[0]*c-l[2]*n,l[1],z+l[0]*n+l[2]*c,l[3],l[4],l[5]));}});
    live.forEach((g,s)=>{if(!ships.includes(s)){scene.remove(g.root);g.free();live.delete(s);}});
    ferries.forEach((f,i)=>{const g=ferM[i];g.root.visible=f.vis;if(!f.vis)return;g.root.position.set(f.x,f.state==='berthed'?0:heave(f.x,f.y,.5),f.y);g.root.rotation.y=-f.a;if(ocean&&f.state!=='berthed')afloat(g.root,f.x,f.y,f.a,f.len,f.wid,.5);
      if(env.lights>.04){const c=Math.cos(f.a),n=Math.sin(f.a);g.lamps.forEach(l=>dyn(f.x+l[0]*c-l[2]*n,l[1],f.y+l[0]*n+l[2]*c,l[3],l[4],l[5]));}});
    tugs.forEach((k,i)=>{const g=tugM[i];g.position.set(k.x,k.hv=heave(k.x,k.y,1.1),k.y);g.rotation.y=-k.a;if(ocean){afloat(g,k.x,k.y,k.a,29,11.4,1.1);k.hv=g.position.y;}
      if(director.aboard!==k)dyn(k.x,13,k.y,5,'white',.8);});
    tow.draw(dt,camera,live,ocean&&ocean.on?ocean.at:null);cranes.forEach((c,i)=>craneM[i].update(c,putBox));
    trucks.forEach(drawSemi);
    movers.forEach(m=>{const a=m.a;pStr.put(m.x,GY+.1,m.y,a,null,1,1,1,0,steerOf(m,m.x,m.y,a,3.6),0,rollOf(m,m.x,m.y,a));{const y=GY+m.h+2.6;pSsp.put(m.x,y,m.y,a);for(const u of[-2.6,2.6])for(const w of[-.8,.8])pRop.put(m.x+Math.cos(a)*u-Math.sin(a)*w,y+.4,m.y+Math.sin(a)*u+Math.cos(a)*w,a,null,1,GY+11.6-y-.4,1);}if(m.box)putUnit(m.x,GY+m.h+1.3,m.y,a+(m.ba||0),m.box);dyn(m.x,GY+13,m.y,4,'amber',.9);});
    utes.forEach(u=>{pUte.put(u.x,GY+.1,u.y,u.a,'#f2c230',.88,.88,.88,0,steerOf(u,u.x,u.y,u.a,3.04),0,rollOf(u,u.x,u.y,u.a));dyn(u.x,GY+2.3,u.y,3.4,'amber',(Math.sin(t*9)>0?1:.25));});
    cars.forEach(c=>{const[k,p]=wharf(c.col),z=bayScale(k);TK[k].put(c.x,GY+.12,c.y,c.a,p,z,z,z,0,steerOf(c,c.x,c.y,c.a,WB[k]*z),0,rollOf(c,c.x,c.y,c.a));VL.put(k,O.matrix,c.brake,0,VL.blink(c));});lotSlots.forEach(s=>{if(s.car){const[k,p]=wharf(s.car),z=bayScale(k);TK[k].put(s.x+4,GY+.12,s.y+2,Math.PI,p,z,z,z);}});
    const night=env.lights>.12,far=Math.max(900,dist*1.8);
    RTV.forEach(q=>{if(q.px===undefined)return;if(q.t==='semi')return drawSemi(q);const v=roadPos(q);if(!v)return;const f=q.pk||q.rl!==undefined||q.at?PARKING.size(q):q.s<q.yl?Math.max(0,1-(q.yl-q.s)/24):1,sc=q.t==='truck'?1:f<1?bayScale(q.m)*(1-f)+f:1; /* f: a new car leaving the compound goes from the size and height of a parked car to those of traffic on the way to the gate */const y=GY+v.z+.12+.12*f+(q.pk||q.rl!==undefined?.05*(1-f):0),a=q.ang,c=Math.cos(a),n=Math.sin(a);
      if(q.t==='moto')two.moto(q,v,y,a,q.ricky?Math.atan((hAt(v.x+c*.8,v.y+n*.8,a)-hAt(v.x-c*.8,v.y-n*.8,a))/1.6):0);else{let rl=rollOf(q,q.px,q.py,a,0,sc);if(sc!==1)rl={d:rl.d*sc,v:rl.v*sc};(tkFar[q.m]&&farOff(v.x,v.y)?tkFar:TK)[q.m].put(v.x,y,v.y,a,q.col,sc,sc,sc,Math.atan((hAt(v.x+c*1.5,v.y+n*1.5,a)-hAt(v.x-c*1.5,v.y-n*1.5,a))/3),steerOf(q,q.px,q.py,a,WB[q.m]||3),0,rl);}
      const wk=VL.blink(q);if(night||q.brake||wk){let dr=0;if(night&&v.z>.02){const h=hAt(v.x+Math.cos(a)*18,v.y+Math.sin(a)*18,a);dr=h?Math.atan2(h-v.z,18):0;}VL.put(q.m,O.matrix,q.brake,Math.abs(dr)<.12?dr:0,wk);}});
    /* cars and trucks in the bays parking.js looks after: lights only while the engine runs, and doors that open */
    pkg.begin();for(const s of PARKING.S){const q=s.v;if(!q||s.st==='coming'||s.st==='go')continue;const v=roadPos(q);if(!v)continue;const tr=q.t==='truck',f=PARKING.size(q),sc=tr?1:bayScale(q.m)*(1-f)+f,a=q.ang,c=Math.cos(a),n=Math.sin(a);let rl=rollOf(q,q.px,q.py,a,0,sc);if(sc!==1)rl={d:rl.d*sc,v:rl.v*sc};
      (tkFar[q.m]&&farOff(v.x,v.y)?tkFar:TK)[q.m].put(v.x,GY+v.z+(tr?.24:.17+.07*f),v.y,a,q.col,sc,sc,sc,Math.atan((hAt(v.x+c*1.5,v.y+n*1.5,a)-hAt(v.x-c*1.5,v.y-n*1.5,a))/3),steerOf(q,q.px,q.py,a,WB[q.m]||3),0,rl);
      const wk=q.on?VL.blink(q):0;if(q.on&&(night||q.brake||wk))VL.put(q.m,O.matrix,q.brake,0,wk);if(s.dr.some(d=>d>.001))pkg.doors(q,O.matrix,s.dr);if(s.st==='rev'&&night)for(const e of[-.6,.6])dyn(v.x-c*2.45*sc-n*e,GY+v.z+.95,v.y-n*2.45*sc+c*e,1.6,'white',.7);}
    pkg.end();
    two.cyclists(night,dyn,far);drawBuses(night,far);signage.update(night,dyn);if(night)halts.lights(dyn);
    drawFreight(dt);
    pTrains().forEach(q=>{const n=q.cars.length;q.cars.forEach(c=>{const[b,flip]=rly.shape(q.f[0],c.i,c.n),a=flip?c.a+Math.PI:c.a,y=rly.RY+c.h,tr=u=>TRAINS.at(q.R,u),bf=bogie(tr,c.s+8.5,c.a),br=bogie(tr,c.s-8.5,c.a),rl=rollRail(q.m,c.i,c.s,q.R,flip?-1:1);for(const p of pRail[b])p.put(c.x,y,c.y,a,null,1,1,1,flip?-c.p:c.p,flip?br:bf,flip?bf:br,rl);
      const lead=q.dir==='out'?0:c.n-1,tail=q.dir==='out'?c.n-1:0,ex=c.i===0?1:-1;if(c.i===lead||c.i===tail){const h=c.i===lead,A=c.a+(ex<0?Math.PI:0),cs=Math.cos(A),sn=Math.sin(A);for(const s of[-1,1])dyn(c.x+cs*12.05-sn*s*.95,y+1.35,c.y+sn*12.05+cs*s*.95,h?3.4:1.8,h?'white':'red',h?.9:.7);}});});
    RIDERS.doors(trMs).forEach(d=>{const a=d.s>0?d.a:d.a+Math.PI,c=Math.cos(a),n=Math.sin(a),y=rly.RY;const out=.977+.023*ease(Math.min(1,d.q/.25)),sl=ease(Math.max(0,(d.q-.15)/.85));pWay.put(d.x,y,d.y,a,null,1,1,out);if(night)inner(0,2.31,1.516,1.2,.62);for(const e of[-1,1]){const u=e*(.375+.765*sl);pLeaf.put(d.x+c*u,y,d.y+n*u,a,null,1,1,out);} // the leaves come out from the side of the car, then slide
      });ppl.riders(trMs,camera);
    rly.crossing(g=>g?g.shut:TRAINS.crossing(trMs)||FREIGHT.XG.some(q=>q.shared&&q.shut),dt,t,dyn);air.sync(t,dt,dyn);drn.sync(t,dt,camera);wild.sync(t,camera,gm.uniforms.h.value);wcr.sync(t,dyn,ocean&&ocean.on?ocean:null);pls.sync(t,dyn,ocean&&ocean.on?ocean:null);
    gun.draw(dt,camera,director.shot,gm.uniforms.h.value);folk.draw(camera);ppl.draw(dt,camera,Math.min(Math.hypot(camera.position.x+20,camera.position.y,camera.position.z-960),600+Math.hypot(camera.position.x-600,camera.position.y,camera.position.z+770)))/* the town, or the truck drivers at Rous Head */;dining.draw(PEOPLE.now(),camera);bch.draw(camera,ocean&&ocean.on?ocean.at:null);
    PP.length=0;live.forEach((g,s)=>PP.push([s,g.root]));atAnchor.forEach(([o,s])=>PP.push([s,o]));
    boats.forEach(b=>{const a=b.a,q=ocean&&ocean.on?ocean.ride(b.x,b.y,a,b.len,b.len*.32):null,hv=b.hv=q?q.y:heave(b.x,b.y,1);if(b.pilot){pilotM.position.set(b.x,hv,b.y);pilotM.rotation.y=-a;if(ocean)afloat(pilotM,b.x,b.y,a,b.len,b.len*.32,1);if(director.aboard!==b)dyn(b.x-3.7*Math.cos(a),8.2,b.y-3.7*Math.sin(a),4,'white',.7);}});
    dkf.draw(dt,camera,{ships:PP,ferries:ferries.map((f,i)=>[f,ferM[i].root]),tugs:tugs.map((k,i)=>[k,tugM[i]]),pilot:[boats.find(b=>b.pilot),pilotM]});mof.draw(dt,camera);tnf.draw(dt,camera);skt.draw(dt,camera);ropes.draw(camera,PP);
    {const L=[];for(const p of[pLoc,pWag]){const a=p.m.instanceMatrix.array;for(let i=0;i<p.n;i++)if(a[i*16+12]<-250)L.push([a[i*16+12],a[i*16+14]]);}hrl.people(dt,camera,L);} // the container train, where it runs past Fishing Boat Harbour
    [...tk,...two.pools,pSign,pB1,pB2,pBF,pBR,pBD,pIn,pStr,pSsp,pRop,pUte,pLoc,pWag,pStk,pBom,pSpr,...rails].forEach(p=>p.end());
    VL.end();loose.count=ln;loose.instanceMatrix.needsUpdate=true;loose.instanceColor.needsUpdate=true;loose.geometry.attributes.aRow.needsUpdate=true;
    if(env.lights>.04)gg.attributes.position.needsUpdate=gg.attributes.gcol.needsUpdate=gg.attributes.sz.needsUpdate=true;gg.setDrawRange(0,stat.length+gn);
    S.update(t,env);if(veg&&veg.update(t,env.windE||env.wind||0,camera.position))shadowDirty=true;if(beach.update(t))shadowDirty=true;if(tma.update(t))shadowDirty=true;
  }
  /* ---------- shadows follow the view ---------- */
  let sunY=9,sunPx=0;
  function shadows(){if(low)return;const c=sun.shadow.camera,e=Math.max(70,Math.min(1500,dist*.8)),st=2*e/sun.shadow.mapSize.x;if(Math.abs(c.right-e)>e*.08||Math.abs(dir.y-sunY)>.02||sunPx!==sun.shadow.mapSize.x){sunY=dir.y;sunPx=sun.shadow.mapSize.x;c.left=c.bottom=-e;c.right=c.top=e;
      /* The bias is a share of the depth covered. Covering 5 km with a fixed bias moved every shadow 1.5 m away from what cast it, so that things seemed to float. Cover only what the light crosses, and set the bias in metres: one to three shadow pixels, more when the sun is low. Less than this speckles flat ground such as the bridge decks. */
      const up=Math.max(.12,dir.y/Math.sqrt(1.0001-dir.y*dir.y)),g=Math.min(2200,e*1.2/up);c.near=2600-Math.min(2500,g+190);c.far=2600+g+50;c.updateProjectionMatrix(); /* towards the sun it also takes in cranes and pylons */
      sun.shadow.bias=-Math.max(4.5e-4,Math.max(.05,st*(1.6+1.7/Math.max(.15,up)))/(c.far-c.near)); /* 4.5e-4: rounding, whatever the depth */ sun.shadow.normalBias=Math.max(.08,st*2.6);shadowDirty=true;}
    const g=Math.max(2,e/24),k=e*.25*(1-VW.sp);const x=Math.round((cam.x-VW.s*k)/g)*g,z=Math.round((cam.y-VW.c*k)/g)*g;const y=lift(cam.x,cam.y);sun.target.position.set(x,y,z);sun.position.set(x,y,z).addScaledVector(dir,2600);sun.target.updateMatrixWorld();
    // following a vehicle the shadows are redrawn more often, or they would hop along behind it
    const every=director.close||window.PT&&PT.close?(small?2:1):small?4:2;if(shadowDirty||frameNo%every===0){R.shadowMap.needsUpdate=true;shadowDirty=false;}}
  /* ---------- labels on the 2D overlay: a label is skipped where it would cover one already drawn ---------- */
  const placed=[],fT=ctx.fillText.bind(ctx),sT=ctx.strokeText.bind(ctx),room=(s,x,y)=>{if(x<-200||x>W+200||y<0||y>H)return false;const w=ctx.measureText(s).width/2+4;for(const p of placed)if(p.s===s&&Math.abs(p.x-x)<2)return true;for(const p of placed)if(Math.abs(p.x-x)<p.w+w&&Math.abs(p.y-y)<13)return false;placed.push({s,x,y,w});return true;};
  ctx.fillText=(s,x,y)=>{if(room(s,x,y))fT(s,x,y);};ctx.strokeText=(s,x,y)=>{if(room(s,x,y))sT(s,x,y);};
  function overlay(t){ctx.setTransform(DPR,0,0,DPR,0,0);ctx.clearRect(0,0,W,H);placed.length=0;labelMax=cam.pitch<.2?Math.max(420,dist*2.6):Math.max(2500,dist*3);if(window.R3D_LABELS&&!hunt.on&&!window.HUNTSITE)window.R3D_LABELS();labelMax=0;if(env.flash>.01){ctx.fillStyle='rgba(235,240,255,'+(env.flash*.4).toFixed(3)+')';ctx.fillRect(0,0,W,H);}
    if(director.fade>.01){ctx.fillStyle='rgba(11,18,24,'+Math.min(1,director.fade).toFixed(3)+')';ctx.fillRect(0,0,W,H);}}

  /* ---------- auto camera ---------- */
  // everything that moves, and the sea and sky
  // far from the camera, cars and utes use the simpler bodies: moving ones one by one, parked ones a group at a time
  const FAR=260,lots=[];let lotsAt=-1;const farOff=(x,z)=>Math.hypot(x-camera.position.x,z-camera.position.z)>FAR||camera.position.y>FAR+GY;
  if(G.carsFar){const kind=new Map(Object.keys(CARS).map(k=>[G[k],G.carsFar[k]])),m4=new THREE.Matrix4();scene.traverse(o=>{if(!o.isInstancedMesh||!kind.has(o.geometry))return;const at=[];for(let i=0;i<o.instanceMatrix.count;i++){o.getMatrixAt(i,m4);at.push([m4.elements[12],m4.elements[14]]);}lots.push({o,at,near:o.geometry,far:kind.get(o.geometry)});});}
  const carDetail=t=>{if(Math.abs(t-lotsAt)<.2)return;lotsAt=t;for(const l of lots)l.o.geometry=l.at.every(p=>farOff(p[0],p[1]))?l.far:l.near;};
  const moving=()=>[fbox,...(ocean?[ocean.mesh]:[]),...ppl.meshes,...VL.meshes,...dining.meshes,...folk.meshes,dkf.mesh,mof.mesh,...skt.meshes,...hrl.meshes,...beach.meshes,...tma.meshes,...bch.meshes,...gun.meshes,air.root,wcr.root,pls.root,drn.root,wild.root,sky,glows,rainM,...tow.meshes,ropes.mesh,loose,...[...tk,...two.pools,pSign,pB1,pB2,pBF,pBR,pBD,pIn,pStr,pSsp,pRop,pUte,pLoc,pWag,pStk,pBom,pSpr,...rails].map(p=>p.m),...signs,...tugM,pilotM,...ferM.map(g=>g.root),...[...live.values()].map(g=>g.root)];
  terrain.settle(scene,[...moving(),...craneM.map(c=>c.root),...atAnchor.map(q=>q[0]),yard]); // the port is built flat; this lays the town over its hills
  slim.textures();slim.pack(scene,[...moving(),...atAnchor.map(q=>q[0])]);slim.ready();
  // height of everything fixed, on a 4 m grid, read back from one drawing of the port seen from straight above (in half metres)
  function heights(){const x0=-1900,y0=-1500,c=4,nx=1200,ny=820,rt=new THREE.WebGLRenderTarget(nx,ny),o=new THREE.OrthographicCamera(-nx*c/2,nx*c/2,ny*c/2,-ny*c/2,1,900),px=new Uint8Array(nx*ny*4),h=new Float32Array(nx*ny);
    o.position.set(x0+nx*c/2,500,y0+ny*c/2);o.up.set(0,0,-1);o.lookAt(o.position.x,0,o.position.z);o.updateMatrixWorld();
    const hide=moving().map(m=>[m,m.visible]);hide.forEach(q=>q[0].visible=false);
    const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'varying float h;void main(){vec4 p=vec4(position,1.);\n#ifdef USE_INSTANCING\np=instanceMatrix*p;\n#endif\np=modelMatrix*p;h=p.y;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(clamp(h/127.5,0.,1.),0.,0.,1.);}'});
    const f=scene.fog,cc=R.getClearColor(new THREE.Color()),ca=R.getClearAlpha();scene.overrideMaterial=m;scene.fog=null;R.setClearColor(0,1);R.setRenderTarget(rt);R.clear();R.render(scene,o);R.readRenderTargetPixels(rt,0,0,nx,ny,px);
    R.setRenderTarget(null);R.setClearColor(cc,ca);scene.overrideMaterial=null;scene.fog=f;
    // one reading every 4 m misses masts and spires, so note the highest corner of every tall model in each square as well. Only flights use this: a thin mast does not block a view
    const peak=new Float32Array(nx*ny),v=new THREE.Vector3(),M=new THREE.Matrix4(),bb=new THREE.Box3();scene.updateMatrixWorld();
    scene.traverseVisible(o=>{if(!o.isMesh||!o.geometry.attributes.position)return;const g=o.geometry,P=g.attributes.position;if(!g.boundingBox)g.computeBoundingBox();
      for(let k=0,n=o.isInstancedMesh?o.count:1;k<n;k++){if(o.isInstancedMesh){o.getMatrixAt(k,M);M.premultiply(o.matrixWorld);}else M.copy(o.matrixWorld);if(!(bb.copy(g.boundingBox).applyMatrix4(M).max.y>16))continue;
        for(let q=0;q<P.count;q++){v.fromBufferAttribute(P,q).applyMatrix4(M);if(v.y<16)continue;const i=Math.floor((v.x-x0)/c),j=Math.floor((v.z-y0)/c);if(i>=0&&j>=0&&i<nx&&j<ny&&v.y>peak[j*nx+i])peak[j*nx+i]=v.y;}}});
    hide.forEach(q=>q[0].visible=q[1]);rt.dispose();m.dispose();shadowDirty=true;
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)h[j*nx+i]=px[((ny-1-j)*nx+i)*4]/2;return{x0,y0,c,nx,ny,h,peak};}
  const director=window.DIRECTOR=makeDirector({TAN,GY,HB,heights,roadPos,trolleyZ,folk,trees:veg?veg.list:[]});
  const hunt=makeHunt({THREE,K,GY,scene,camera,director,TAN}); // the game: no labels while it is on, as they would give the answers away

  let frameNo=0,slow=0,tacc=0;
  window.R3D={detail:lod,shopPosts:K.shopPosts,ovalSpots:K.ovalSpots,trees:veg,hr:hrl,size,steer:o=>(turn.get(o)||{s:0}).s,roll:(o,k=0)=>(gone.get(o)||{})[k],rollPools:()=>[...tk,...Object.values(two.rolling),pB1,pB2,pBF,pBR,pStr,pUte,pStk,pLoc,pWag,...Object.values(pRail).map(p=>p[0])],ocean,camera,scene,renderer:R,folk,tow,deck:dkf,mole:mof,tunnel:tnf,
    frame(t,dt){frameNo++;if(K.drawn.length)slim.textures();if(frameNo===5)slim.release(); /* after heights() has read the shapes */director.tick(dt);updView();for(const q of parkedCars){const n=Math.hypot(camera.position.x-q.x,camera.position.y-GY,camera.position.z-q.z)<(small?230:380);q.full.forEach(m=>m.visible=n);q.plain.visible=!n;}sky.position.copy(camera.position);sky.scale.setScalar(camera.far*.9);light(dt);sync(t,dt);hunt.tick(t,dt);shadows();
      R.info.render.frame++; // three.js uploads instance positions once per frame number, and a shadow pass uses up the next one: without this, people and vehicles are drawn one step behind after every shadow update
      R.render(scene,camera);overlay(t);
      // keep it smooth on slower devices: drop resolution (a resize wipes the canvas, so draw again), then shadow detail
      if(frameNo>40&&!document.hidden){tacc+=dt;slow+=dt>.036?1:-.5;slow=Math.max(0,slow);if(slow>70){slow=0;if(ratio>.8){ratio=Math.max(.75,ratio*.8);size();R.render(scene,camera);}else if(!low&&sun.shadow.mapSize.x>1024){sun.shadow.mapSize.setScalar(sun.shadow.mapSize.x/2);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null;}}}}};
  // landmark labels and menu entries
  one('labels').v.push(['OLD SYNAGOGUE',17,1193,15],['J SHED STUDIOS',-466,471,9],['SOUTH METROPOLITAN TAFE',-520,408,14],['SWAN HOTEL',1864,142,16],['RAILWAY HOTEL',1782,-104,12],['MOJOS',2042,-82,11],['THE LEFT BANK',2208,789,14],['RIVERSHORES PLACE',1792,345,23],['BELGRAVIA TERRACES',1942,440,17],['JETTY BAR',1760,598,8],['DÔME',2374,680,11],['TRADEWINDS HOTEL',1938,888,16],['OLD COURTHOUSE',194,1062,12],['FREO.SOCIAL',272,1133,13],['METROPOLIS',0,1031,14],['NORTH FREMANTLE TOWN HALL',2106,-97,15],['ELDERS WOOL STORES',470,612,22],['HEIRLOOM (DALGETY WOOL STORES)',862,592,26],['THE MANTLE',962,540,13],['FREMANTLE HOSPITAL',-20,1420,42],['HOSPITAL CAR PARK',307,1500,14],['FOMO CAR PARK',190,1021,22],['COLLIE STREET CAR PARK',-155,962,19],['WOOLSTORES SHOPPING CENTRE',240,658,21],['FREMANTLE MALLS',80,978,11],['HIGH STREET ARCADE',316,930,10]);
  LMK3D.labels.push(...one('labels').v);{const list=document.getElementById('lmlist'),last=list&&list.lastChild;if(last)one('labels').v.forEach(l=>{const d=document.createElement('div');d.className='mv';const b=document.createElement('b');b.textContent=l[0].toLowerCase().replace(/(^|[\s(+&-])([a-z])/g,(m,a,c)=>a+c.toUpperCase()).replace(' Tafe',' TAFE');d.appendChild(b);d.onclick=()=>{window.freoportCloseMenu&&freoportCloseMenu();flyTo(l[1],l[2],2.6);};list.insertBefore(d,last);});}
  updView();
  await say(94,'Opening the harbour');if(!frameNo)R3D.frame(performance.now()/1000,0);LOAD.done(); // the bar stays up until the first picture is drawn
}
boot().catch(e=>{console.error(e);LOAD.fail();});
