/* Freo Hunt: a timed game of finding landmarks and famous Fremantle citizens in the 3D port.
   TARGETS holds everything to find. To add a landmark, add a line there. To add a citizen, add a line and a make() of the same id in figures().
   Each target: id, kind ('place' or 'person'), name, seconds allowed (touch screens get a fifth more), x, y, top (height of its highest point, m), r (how far round the middle a tap counts, m), three clues from vague to exact, and a fact shown afterwards.
   Citizens are drawn only while a hunt is on. Their places are made up, stand clear of roads, rail, buildings and every walking route, and were checked with tools/audit/hunt.js, which also plays every target. Never give a real home or workplace in a clue. */
import {lift} from './terrain.js?v=5';
export const TARGETS=[
  {id:'wheel',kind:'place',name:'The Ferris wheel',t:50,x:-430.4,y:935.3,top:36,r:15,clues:['It stands above the trees and goes round and round.','Look in the big green park between the town and Fishing Boat Harbour.','It is at the railway edge of Esplanade Reserve.'],fact:'The wheel turns beside the Norfolk pines on Esplanade Reserve.'},
  {id:'roundhouse',kind:'place',name:'The Round House',t:45,x:-443,y:528,top:10,r:16,clues:['An old gaol with twelve sides.','Look at the sea end of High Street.','It sits on the rocky point above Bathers Beach.'],fact:'It opened in 1831 and is the oldest public building still standing in Western Australia.'},
  {id:'southmole',kind:'place',name:'South Mole Lighthouse',t:45,x:-972,y:-145,top:18,r:6,clues:['A green tower that shows ships the way in.','Look at the harbour mouth, where two long rock walls reach out to sea.','It is at the tip of the wall on the town side. The red one opposite is its twin.'],fact:'The green light on the South Mole dates from 1903.'},
  {id:'ovens',kind:'place',name:'HMAS Ovens',t:50,x:-530,y:252.5,top:11,r:6,len:56,a:Math.PI/2,clues:['A submarine, high and dry.','Look at the sea end of Victoria Quay, on the town side of the harbour.','She sits on the slipway beside the WA Maritime Museum.'],fact:'HMAS Ovens is an Oberon class submarine. She left the navy in 1995.'},
  {id:'rainbow',kind:'place',name:'The rainbow of sea containers',t:50,x:1691.7,y:676.9,top:9,r:12,clues:['Nine shipping containers that never leave port.','Go upriver, past the end of the wharves, to the bridges.','It curves over the grass on the town side, near the traffic bridge.'],fact:'Marcus Canning made it in 2016. Its name is Rainbow, but many locals say Containbow.'},
  {id:'townhall',kind:'place',name:'Fremantle Town Hall',t:50,x:113.9,y:878.5,from:-2.33,top:36,r:17,clues:['Its clock has kept time for the town since 1887.','Look in the middle of town, at the end of High Street Mall.','Find the tall clock tower on the sharp corner of the square.'],fact:'The Town Hall opened in 1887, the year of Queen Victoria’s Golden Jubilee.'},
  {id:'gatehouse',kind:'place',name:'The Fremantle Prison gatehouse',t:55,x:0,y:0,top:12,r:9,clues:['Two stone towers with a clock between them.','Look behind the town, past Fremantle Oval.','It is the front entrance to the prison, on the side facing the oval.'],fact:'Convicts built the prison in the 1850s. It closed in 1991 and is now on the World Heritage List.'},
  {id:'sauna',kind:'place',name:'The beach sauna',t:55,x:1598,y:-666,top:3.4,r:7,clues:['A black shipping container that is very hot inside.','Go north of the port to Port Beach.','It is beside Coast, the long white restaurant on the beachfront.'],fact:'The sauna sits at the south end of Coast, steps from the water.'},
  {id:'orangebox',kind:'place',name:'The Orange Box',t:60,x:2343,y:-842,top:4,r:6,clues:['A small kiosk that matches its name.','Go up the coast, past Port Beach, to Leighton Beach.','It is beside the small round oval, near the surf club.'],fact:'The Orange Box is the bright little kiosk at Leighton Beach.'},
  {id:'giraffes',kind:'place',name:'The giraffes in a crate',t:65,x:0,y:0,top:5,r:3.2,clues:['Two long necks are looking out of a wooden crate.','Look by the artists’ studios near Bathers Beach.','They are on the lawn beside J Shed, the long shed with coloured doors.'],fact:'J Shed was built on Victoria Quay in 1912, moved here in the 1960s and became art studios in 1992.'},
  {id:'oconnor',kind:'place',name:'The C.Y. O’Connor statue',t:60,x:-243.3,y:409.6,top:8.9,r:4,clues:['The engineer who designed this harbour, standing on tall stone.','Look on the town side of the harbour, near the wharf.','He stands in front of the tall Fremantle Ports building.'],fact:'Pietro Porcelli’s statue was unveiled in 1911. O’Connor’s Inner Harbour is still the one you see here.'},
  {id:'bonscott',kind:'place',name:'The Bon Scott statue',t:65,x:-520.4,y:863.5,from:-2.7,top:2.5,r:2.2,clues:['A bronze rock singer with a microphone.','Look at Fishing Boat Harbour, near the fish and chips.','He stands on an amplifier beside the round timber stage.'],fact:'Greg James made this bronze of the AC/DC singer, unveiled in 2008. Bon Scott moved to Fremantle with his family in 1956.'},
  {id:'fishermen',kind:'place',name:'The bronze fishermen',t:65,x:-550.7,y:878.8,top:2.2,r:2.8,clues:['Two bronze men bringing in their catch.','Look at Fishing Boat Harbour, close to the water.','They are by the jetty, near the blue trawlers.'],fact:'The memorial honours the fishermen who worked from this harbour, many from Italian and Portuguese families.'},
  {id:'kerr',kind:'person',name:'Sam Kerr',t:55,x:150,y:1262,top:1.7,r:2.2,clues:['A striker in gold and green, doing a backflip.','Look behind the town for a big sports ground.','She is in the middle of Fremantle Oval.'],fact:'Born in East Fremantle, she became captain of the Matildas and Australia’s leading goalscorer.'},
  {id:'longley',kind:'person',name:'Luc Longley',t:70,x:850,y:930,top:2.2,r:3,clues:['He is in red, shooting hoops, and hard to miss at 218 cm.','Look behind the town, towards the Arts Centre.','He is out on the open grass in Fremantle Park.'],fact:'He grew up in Fremantle and was the first Australian to play in the NBA. He won three titles with Chicago.'},
  {id:'winton',kind:'person',name:'Tim Winton',t:75,x:2134,y:-932,top:1.8,r:2.2,clues:['A novelist with a notebook and a surfboard, facing the sea.','Go up the coast, past Port Beach.','He is on the empty sand just before the umbrellas at Leighton Beach.'],fact:'He has won the Miles Franklin Award four times. One of those books, Cloudstreet, is set in Perth.'},
  {id:'curtin',kind:'person',name:'John Curtin',t:60,x:185,y:874,top:1.8,r:2.2,clues:['A prime minister in a dark suit and hat, with a speech in his hand.','Look in the middle of town, near the Town Hall.','He is on the open square beside St John’s Church.'],fact:'He was prime minister from 1941 to 1945 and the member for Fremantle. His real statue is in this square too.'},
  {id:'lee',kind:'person',name:'Minjee Lee',t:65,x:-375,y:987,top:1.7,r:2.2,clues:['A golfer working on her swing.','Look in the big green park near Fishing Boat Harbour.','She is on the grass among the trees, a short walk from the Ferris wheel.'],fact:'A Royal Fremantle Golf Club member, she has won three major championships.'},
  {id:'parker',kind:'person',name:'Kevin Parker',t:65,x:-499,y:503,top:1.8,r:2.4,clues:['Long hair, an electric guitar and a very colourful rug.','Look near Bathers Beach, below the Round House.','He is on the open ground at the beach end of J Shed.'],fact:'He writes, plays and records the music of Tame Impala.'},
  {id:'butler',kind:'person',name:'John Butler',t:65,x:33,y:1186,top:1.6,r:2.2,clues:['A hat, a stool and an acoustic guitar.','Look at the far end of the Cappuccino Strip.','He is near Scots Church, across from Fremantle Markets.'],fact:'He led the John Butler Trio and once surprised shoppers with a set outside Fremantle Markets.'},
  {id:'elton',kind:'person',name:'Ben Elton',t:65,x:82,y:620,top:2,r:2.4,clues:['A comedian in glasses and a shiny suit, microphone in hand.','Look at the harbour end of town, near the railway station.','He is on a little stage in Pioneer Park, the park with the trees across the road from the station.'],fact:'He co-wrote The Young Ones and Blackadder, and wrote his first novel, Stark, in Fremantle.'},
  {id:'joe',kind:'person',name:'Moondyne Joe',t:65,x:281,y:1327,top:1.7,r:2.4,clues:['A bearded bushranger with a pickaxe and a heap of rock.','Look near the old prison, behind the town.','He is just outside the prison’s front wall, on the oval side.'],fact:'In 1867 he broke rocks beside the prison wall until the heap hid him, made a hole and walked out.'}];

export const ROUND=5,MISS=3,HINT=5,CLUES=[0,.3,.6],ARROW=.7; // finds in a round; seconds lost for a wrong tap and for asking for a clue early; when each clue appears and when the guide arrows do (the clock turns amber with them), as shares of the time

/* ---------- the citizens: small cartoon figures facing +x, about real size, each doing something ---------- */
function figures({THREE,K,GY,scene}){
  const{Kit,M}=K,V3=THREE.Vector3,all={};
  const limb=(k,a,b,r,c)=>{const A=new V3(...a),B=new V3(...b),d=B.clone().sub(A),g=new THREE.CapsuleGeometry(r,d.length(),3,8);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize()));A.add(B).multiplyScalar(.5);k.add(g.translate(A.x,A.y,A.z),c);return k;};
  const part=(to,x,y,z,fn)=>{const g=new THREE.Group(),k=new Kit();fn(k);if(!k.empty)g.add(k.mesh());g.position.set(x,y,z);to.add(g);return g;};
  /* o: top, sleeve (colour, or skin for bare arms), legs, shin, shoe, skin, hair, h (metres) */
  function man(o){const g=new THREE.Group(),S=o.skin,b={g};g.scale.setScalar((o.h||1.75)/1.75);
    b.hip=part(g,0,.88,0,k=>{k.add(new THREE.CylinderGeometry(.2,.155,.52,12).scale(.64,1,1).translate(0,.28,0),o.top).ball(0,.5,0,.185,o.top,.42,12).cyl(0,-.07,0,.155,.13,o.legs,.15,12).cyl(.005,.54,0,.052,.12,S,.05,10);});
    b.head=part(b.hip,.01,.65,0,k=>{k.ball(.01,.1,0,.112,S,1.16,14).ball(.12,.085,0,.018,S,1,8);for(const s of[-1,1])k.ball(.108,.115,s*.042,.013,'#20262b',1,6);if(o.head)o.head(k);});
    for(const[n,s]of[['L',-1],['R',1]]){
      b['leg'+n]=part(g,0,.88,s*.09,k=>limb(k,[0,-.02,0],[0,-.38,s*.012],.08,o.legs));b['knee'+n]=part(b['leg'+n],0,-.42,s*.012,k=>{limb(k,[0,0,0],[0,-.36,0],.052,o.shin||o.legs);k.add(new THREE.CapsuleGeometry(.045,.14,3,8).rotateZ(Math.PI/2).scale(1,.8,1).translate(.045,-.42,0),o.shoe||'#2b2f33');});
      b['arm'+n]=part(b.hip,0,.47,s*.2,k=>limb(k,[0,0,0],[0,-.22,s*.02],.053,o.sleeve||o.top));b['fore'+n]=part(b['arm'+n],0,-.27,s*.02,k=>{limb(k,[0,0,0],[0,-.2,0],.038,o.cuff||S);k.ball(0,-.27,0,.045,S,1,8);});}
    return b;}
  const pose=(b,a)=>{for(const k in a)b[k].rotation.set(...a[k]);};
  const guitar=(c,edge,w)=>{const k=new Kit();for(const[x,r]of[[0,.2*w],[.24*w,.155*w]])k.add(new THREE.CylinderGeometry(r,r,.07,20).rotateX(Math.PI/2).translate(x,0,0),edge).add(new THREE.CylinderGeometry(r*.93,r*.93,.075,20).rotateX(Math.PI/2).translate(x,0,.002),c);
    k.box(.2*w,-.09*w,0,.2*w,.18*w,.072,c).add(new THREE.CylinderGeometry(.052,.052,.08,14).rotateX(Math.PI/2).translate(.13*w,0,.002),'#1d1a18').box(.66,-.025,.03,.7,.05,.03,'#5a3a24').box(1.05,-.045,.03,.14,.09,.03,'#2c211a').box(-.06,-.05,.045,.03,.1,.01,'#2c211a');return k.mesh();};
  const make=(id,ang,fn)=>{const t=TARGETS.find(v=>v.id===id),g=new THREE.Group();g.position.set(t.x,GY+.1+lift(t.x,t.y),t.y);g.rotation.y=-ang;g.name=t.name;const tick=fn(g);
    const sh=new THREE.Mesh(new THREE.CircleGeometry(.42,20).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#1c2414',transparent:true,opacity:.25,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-8,polygonOffsetUnits:-24}));sh.position.y=.015;g.add(sh);
    g.visible=false;scene.add(g);all[id]={t,g,tick};};
  const lerp=(a,b,u)=>a+(b-a)*u,ease=u=>u*u*(3-2*u);

  make('longley',-.4,g=>{const RED='#c3202c',b=man({h:2.18,top:RED,sleeve:'#d9a680',legs:RED,shin:'#d9a680',shoe:'#f2f2ee',skin:'#d9a680',head:k=>k.ball(-.02,.135,0,.115,'#5b4330',1,14)});g.add(b.g);
    for(const s of[-1,1]){const n=K.sign('13',.24,.2,'#ffffff');n.position.set(s*.135,.3,0);n.rotation.y=s*Math.PI/2;b.hip.add(n);}
    const k=new Kit();k.cyl(2.75,0,0,.05,3.2,'#6d767c',.05,8).box(2.6,2.95,0,.05,.95,1.5,'#f4f5f2').box(2.57,3.15,0,.02,.4,.5,'#d2622a').box(2.55,3.2,0,.03,.3,.4,'#f4f5f2').add(new THREE.TorusGeometry(.23,.02,6,20).rotateX(Math.PI/2).translate(2.32,3.05,0),'#e0601f');
    for(let i=0;i<10;i++){const a=i*.628;k.beam([2.32+Math.cos(a)*.22,3.04,Math.sin(a)*.22],[2.32+Math.cos(a+.3)*.13,2.65,Math.sin(a+.3)*.13],.012,'#ffffff');}g.add(k.mesh());
    const ball=new Kit().ball(0,0,0,.125,'#d9702c',1,16).add(new THREE.TorusGeometry(.125,.005,4,24),'#33211a').add(new THREE.TorusGeometry(.125,.005,4,24).rotateX(Math.PI/2),'#33211a').mesh();g.add(ball);
    return t=>{const u=t%5;let a=.6,x=.5,y=.13,z=.28,lift=0; // three bounces, a shot, and the ball drops back
      if(u<2.4){const q=u%.8/.8,h=Math.abs(Math.cos(q*Math.PI));y=.13+h*.95;a=.75+h*.45;}
      else if(u<3){const q=ease((u-2.4)/.6);a=lerp(1.2,2.7,q);x=lerp(.5,.35,q);y=lerp(1.08,2.6,q);z=lerp(.28,.12,q);lift=q*.12;}
      else if(u<3.9){const q=(u-3)/.9;a=2.7-q*1.2;x=lerp(.35,2.32,q);y=lerp(2.6,3.1,q)+Math.sin(q*Math.PI)*.9;z=lerp(.12,0,q);}
      else if(u<4.35){const q=(u-3.9)/.45;x=2.32;y=lerp(3.1,.13,q*q);z=0;a=1.1;}
      else{const q=(u-4.35)/.65;x=lerp(2.32,.5,q);y=lerp(.13,1.08,q)+Math.sin(q*Math.PI)*.3;z=lerp(0,.28,q);a=1.1;}
      ball.position.set(x,y,z);ball.rotation.z=-t*5;b.g.position.y=lift;pose(b,{armR:[0,0,a],foreR:[0,0,.25],armL:[0,0,u>2.4&&u<3.6?a*.95:.35],foreL:[0,0,.6],legL:[0,0,.12],legR:[0,0,-.1]});};});

  make('kerr',0,g=>{const b=man({h:1.68,top:'#f5c51f',sleeve:'#f5c51f',cuff:'#d6a07a',legs:'#14693f',shin:'#f3f3ee',shoe:'#e8543f',skin:'#d6a07a',head:k=>limb(k.ball(-.018,.125,0,.117,'#2c2019',1.05,14),[-.12,.16,0],[-.21,-.02,0],.035,'#2c2019')}),flip=new THREE.Group();flip.position.y=.9;b.g.position.y=-.9;flip.add(b.g);g.add(flip);
    const n=K.sign('20',.24,.2,'#14693f');n.position.set(-.135,.3,0);n.rotation.y=-Math.PI/2;b.hip.add(n);
    const k=new Kit();k.ball(.85,.11,.35,.11,'#f4f4f0',1,14);for(let i=0;i<6;i++){const a=i*1.05;k.ball(.85+Math.cos(a)*.085,.11+(i%2?.05:-.02),.35+Math.sin(a)*.085,.032,'#22282c',1,6);}g.add(k.mesh());
    return t=>{const u=t%3.2,q=u<.5?0:u<1.5?ease(u-.5):1,air=u>.5&&u<1.5?Math.sin((u-.5)*Math.PI):0,dip=u<.5?Math.sin(u*2*Math.PI)*.12:0,tuck=air*1.5;flip.rotation.z=q*Math.PI*2;flip.position.y=.9+air*1.05-Math.max(0,dip);
      const c=u>1.7?2.6:.3+air*2.2;pose(b,{armL:[u>1.7?-.45:0,0,c],armR:[u>1.7?.45:0,0,c],foreL:[0,0,.2],foreR:[0,0,.2],legL:[0,0,tuck+Math.max(0,dip)*3],legR:[0,0,tuck+Math.max(0,dip)*3],kneeL:[0,0,-tuck*1.2-Math.max(0,dip)*5],kneeR:[0,0,-tuck*1.2-Math.max(0,dip)*5]});};});

  make('parker',2.4,g=>{const HR='#5a3d28',b=man({h:1.8,top:'#e9dfc8',sleeve:'#e9dfc8',cuff:'#e9dfc8',legs:'#3b5876',shoe:'#8d5a38',skin:'#dcac8a',head:k=>{k.ball(-.025,.125,0,.122,HR,1.08,14);for(const s of[-1,1])limb(k,[-.01,.12,s*.105],[-.02,-.1,s*.125],.042,HR);limb(k,[-.09,.1,0],[-.1,-.12,0],.085,HR);k.ball(.045,.03,0,.078,HR,.62,10);}});g.add(b.g);
    const sc=new Kit().add(new THREE.TorusGeometry(.085,.04,8,16).rotateX(Math.PI/2).translate(.01,.56,0),'#b4472f');limb(sc,[.1,.52,.05],[.14,.24,.08],.03,'#b4472f');b.hip.add(sc.mesh());
    const gt=guitar('#d9552f','#f3e7cf',.82);gt.position.set(.21,.17,.16);gt.rotation.set(0,Math.PI/2,0);gt.rotation.order='YXZ';gt.rotation.z=.28;b.hip.add(gt);
    // a rug of drifting colour rings, drawn for this figure
    const cv2=document.createElement('canvas');cv2.width=cv2.height=256;const c=cv2.getContext('2d'),C=['#ff6b3d','#ffc43d','#3dd6b0','#4d7dff','#b45cff','#ff5ca8'];for(let r=0;r<22;r++){c.fillStyle=C[r%6];c.beginPath();for(let i=0;i<=90;i++){const a=i/90*Math.PI*2,q=(128-r*6)*(1-.07*Math.sin(a*6+r*.55));c.lineTo(128+Math.cos(a)*q,128+Math.sin(a)*q);}c.fill();}
    const tx=new THREE.CanvasTexture(cv2);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;const rug=new THREE.Mesh(new THREE.CircleGeometry(1.5,40).rotateX(-Math.PI/2),M('#fff',{map:tx,transparent:true,alphaTest:.5,roughness:.95,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-18}));rug.position.y=.02;rug.receiveShadow=true;g.add(rug);
    g.add(new Kit().box(-.9,.02,.75,.35,.6,.62,'#20262b').box(-.715,.07,.75,.02,.42,.54,'#6b6256').box(-.715,.52,.75,.02,.07,.54,'#c9b88e').mesh());
    return t=>{rug.rotation.y=t*.35;b.hip.rotation.x=Math.sin(t*1.6)*.05;b.head.rotation.z=-.12+Math.sin(t*3.2)*.09;pose(b,{armR:[-.12,0,.45],foreR:[.75+Math.sin(t*9)*.16,0,.85],armL:[.2,0,.75],foreL:[.1,0,.95+Math.sin(t*1.1)*.12],legL:[-.06,0,.05],legR:[.06,0,-.08]});};});

  make('butler',Math.PI/2,g=>{const b=man({h:1.78,top:'#4a6a58',sleeve:'#4a6a58',cuff:'#d8a37d',legs:'#6b5844',shoe:'#3a2c22',skin:'#d8a37d',head:k=>k.ball(-.02,.115,0,.118,'#7a5234',1,14).ball(.05,.02,0,.082,'#7a5234',.85,10).cyl(0,.175,0,.2,.018,'#a98a5d',.2,18).cyl(0,.19,0,.122,.12,'#a98a5d',.1,16).cyl(0,.19,0,.125,.03,'#4b3a2a',.124,16)});b.g.position.y=-.36;g.add(b.g);
    g.add(new Kit().cyl(-.03,.47,0,.19,.05,'#8a5f3c',.19,16).cyl(-.03,0,0,.03,.47,'#5a4330',.03,8).cyl(-.03,0,0,.2,.03,'#5a4330',.18,14).box(.62,0,-.75,.5,.12,1.05,'#6d3a2a').box(.62,.12,-.75,.44,.01,.98,'#b23a48').mesh());
    const gt=guitar('#c98435','#4a2a18',1);gt.position.set(.25,.2,.12);gt.rotation.order='YXZ';gt.rotation.set(0,Math.PI/2,.22);b.hip.add(gt);
    return t=>{const s=Math.sin(t*2.6*Math.PI);b.head.rotation.z=-.15+s*.05;pose(b,{legL:[-.12,0,1.45],legR:[.12,0,1.45],kneeL:[0,0,-1.4-Math.max(0,s)*.12],kneeR:[0,0,-1.45],armR:[-.15,0,.5],foreR:[.7+Math.sin(t*13)*.2,0,.9],armL:[.2,0,.8],foreL:[.1,0,.95+Math.sin(t*1.7)*.14]});};});

  make('winton',-1.35,g=>{const HR='#8b7258',b=man({h:1.78,top:'#7f9bb0',sleeve:'#7f9bb0',cuff:'#cf9a74',legs:'#3f5b52',shin:'#cf9a74',shoe:'#cf9a74',skin:'#cf9a74',head:k=>limb(k.ball(-.02,.125,0,.117,HR,1.03,14),[-.12,.08,0],[-.15,-.16,0],.034,HR)});g.add(b.g);
    const s=new THREE.Shape();s.moveTo(0,0);s.bezierCurveTo(.22,.12,.33,.7,.27,1.25);s.bezierCurveTo(.22,1.7,.1,1.95,0,2.1);s.bezierCurveTo(-.1,1.95,-.22,1.7,-.27,1.25);s.bezierCurveTo(-.33,.7,-.22,.12,0,0);
    const bd=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:2}),M('#f4efdf',{roughness:.35})),st=new Kit().box(0,.15,.075,.03,1.75,.008,'#2f8f8a').box(.1,.35,.075,.05,1.2,.008,'#e0703a').mesh(),up=new THREE.Group();bd.castShadow=true;up.add(bd,st);up.position.set(-.35,-.12,.85);up.rotation.set(0,Math.PI/2,.06);g.add(up);
    const nb=new Kit().box(.02,-.32,-.05,.2,.02,.28,'#f7f4e8').box(.02,-.335,-.05,.22,.014,.3,'#6b3b2a').mesh();nb.rotation.z=-.35;b.foreL.add(nb);
    return t=>{const w=t%7<4.6;b.head.rotation.z=lerp(b.head.rotation.z,w?-.42:.08,.08);pose(b,{armL:[-.05,0,.5],foreL:[-.45,0,1.15],armR:[.15,0,.55],foreR:[.6+(w?Math.sin(t*8)*.07:0),0,1.1],legL:[-.06,0,.04],legR:[.08,0,-.05]});};});

  make('lee',.9,g=>{const b=man({h:1.67,top:'#f4f5f2',sleeve:'#f4f5f2',cuff:'#e2b38f',legs:'#25405e',shin:'#e2b38f',shoe:'#f4f5f2',skin:'#e2b38f',head:k=>limb(k.ball(-.018,.12,0,.117,'#1d1917',1.03,14),[-.12,.1,0],[-.19,-.1,0],.036,'#1d1917').cyl(0,.15,0,.121,.05,'#ffffff',.118,16).box(.14,.155,0,.12,.014,.17,'#ffffff')});g.add(b.g);
    const pv=new THREE.Group(),cl=new Kit();cl.beam([0,0,0],[.28,-1.02,0],.018,'#c9ced1').beam([0,.04,0],[.06,-.2,0],.03,'#23282c').box(.31,-1.06,.03,.05,.06,.12,'#8f989d');const cm=cl.mesh();cm.position.set(.25,-.46,0);pv.add(cm);pv.position.set(0,.48,0);b.hip.add(pv); // the club swings from the shoulders with the arms
    g.add(new Kit().cyl(.2,.0,3.1,.012,1.9,'#f4f5f2',.012,6).cyl(.2,.005,3.1,.07,.01,'#15191c',.07,14).face([[.2,1.88,3.1],[.2,1.52,3.1],[.75,1.7,3.1]],'#ffb547').mesh());const ball=new Kit().ball(0,0,0,.032,'#ffffff',1,10).mesh();g.add(ball);
    return t=>{const u=t%4.4;let a=0;if(u<1.2)a=-ease(u/1.2)*2.2;else if(u<1.5)a=lerp(-2.2,1.9,(u-1.2)/.3);else if(u<3)a=1.9;else a=1.9*(1-ease(Math.min(1,(u-3)/.8)));
      const h=(u-1.36)/1.2;ball.position.set(h>0&&h<1?lerp(.56,.2,h):h>=1&&u<3.6?.2:.56,h>0&&h<1?.04+Math.sin(h*Math.PI)*1.3:.04,h>0&&h<1?h*3.05:h>=1&&u<3.6?3.05:0);
      b.hip.rotation.set(0,-a*.35,-.28);pv.rotation.x=-a*.8;cm.rotation.x=-a*.3;pose(b,{armL:[-.36-a*.8,0,.42],armR:[.36-a*.8,0,.42],foreL:[-.1,0,.1],foreR:[.1,0,.1],legL:[-.12,0,.06],legR:[.12,0,.06]});b.head.rotation.set(0,a>1?-a*.4:0,a>1?0:-.35);};});

  make('curtin',2.2,g=>{const SU='#2d3338',b=man({h:1.8,top:SU,sleeve:SU,cuff:SU,legs:SU,shoe:'#17191b',skin:'#d9b095',head:k=>{k.ball(-.02,.115,0,.116,'#8a8580',1,14).cyl(0,.17,0,.185,.016,'#4a4640',.185,18).cyl(0,.185,0,.12,.115,'#4a4640',.1,16).cyl(0,.185,0,.123,.032,'#1f1d1b',.122,16);for(const s of[-1,1])k.add(new THREE.TorusGeometry(.03,.005,5,14).rotateY(Math.PI/2).translate(.118,.115,s*.042),'#2a2622');}});g.add(b.g);
    b.hip.add(new Kit().box(.12,.2,0,.02,.28,.1,'#f4f4f0').box(.132,.18,0,.014,.28,.032,'#7a2430').mesh());b.foreL.add(new Kit().box(.03,-.33,0,.2,.012,.28,'#f7f5ea').mesh());
    return t=>{const s=Math.sin(t*1.7),q=Math.max(0,s);b.head.rotation.y=Math.sin(t*.6)*.35;pose(b,{armL:[.1,0,.55],foreL:[.2,0,1.05],armR:[-.1,0,.5+q*1.1],foreR:[0,0,.9-q*.3+Math.sin(t*5)*.08*q],legL:[0,0,.05],legR:[0,0,-.05]});};});

  make('elton',.8,g=>{const SU='#7d8fb3',HR='#5d5550',b=man({h:1.75,top:SU,sleeve:SU,cuff:SU,legs:SU,shoe:'#1d2023',skin:'#dcae90',head:k=>{k.ball(-.022,.13,0,.118,HR,1.02,14);for(const s of[-1,1])k.add(new THREE.TorusGeometry(.034,.0065,6,16).rotateY(Math.PI/2).translate(.122,.115,s*.044),'#1b1d20').beam([.118,.12,s*.078],[.01,.125,s*.116],.008,'#1b1d20');k.beam([.126,.118,-.012],[.126,.118,.012],.008,'#1b1d20');}});b.g.position.y=.22;g.add(b.g);
    b.hip.add(new Kit().box(.118,.16,0,.02,.32,.11,'#f4f4f0').box(.131,.17,0,.014,.29,.03,'#c0392f').mesh()); // shirt and tie
    b.foreR.add(new Kit().beam([0,-.22,0],[0,-.4,0],.026,'#1d2023').ball(0,-.43,0,.036,'#8b9399',1,10).mesh()); // the microphone
    g.add(new Kit().cyl(0,0,0,1.05,.2,'#4a3628',1.05,28).cyl(0,.2,0,1.05,.02,'#a8794c',1.05,28).cyl(-.3,.22,-.68,.02,.62,'#3a3f44',.02,8).cyl(-.3,.22,-.68,.15,.02,'#3a3f44',.14,14).cyl(-.3,.84,-.68,.16,.04,'#8a5f3c',.16,16).cyl(-.3,.88,-.68,.032,.11,'#cfe3ea',.036,10) // stage, stool and a glass of water
      .cyl(-.25,.22,.72,.13,.02,'#1d2023',.12,14).cyl(-.25,.22,.72,.012,1.25,'#8b9399',.012,6).mesh());
    return t=>{const u=t%6,big=u>3.6&&u<4.8?Math.sin((u-3.6)/1.2*Math.PI):0,w=Math.sin(t*1.05),s=Math.sin(t*6.5);b.g.position.z=w*.22;b.g.rotation.y=-w*.28; // walks the stage as he talks, with one big gesture every few seconds
      b.hip.rotation.z=-.05-big*.1;b.head.rotation.set(0,Math.sin(t*.8)*.35,-.04+s*.035);pose(b,{armR:[0,0,.9],foreR:[0,.7,1.85],armL:[-.15-big*.7,0,.55+s*.14+big*1.3],foreL:[-.1,0,1.05+Math.sin(t*4.1)*.3-big*.8],legL:[-.06,0,Math.cos(t*1.05)*.12],legR:[.06,0,-Math.cos(t*1.05)*.12]});};});

  make('joe',.85,g=>{const J='#cdb98c',BR='#6f4d31',b=man({h:1.76,top:J,sleeve:J,cuff:'#cf9d78',legs:'#a8946a',shoe:'#33281f',skin:'#cf9d78',head:k=>k.ball(-.02,.13,0,.119,BR,1.05,14).ball(.055,.005,0,.09,BR,1.25,12)});g.add(b.g);
    for(const[y,z]of[[.38,.06],[.24,-.06],[.12,.05]])b.hip.add(new Kit().beam([.135,y,z],[.13,y-.1,z],.012,'#2b2a28').beam([.137,y,z],[.133,y-.05,z-.03],.012,'#2b2a28').beam([.137,y,z],[.133,y-.05,z+.03],.012,'#2b2a28').mesh());
    const pk=new Kit();pk.beam([0,.12,0],[0,-.62,0],.032,'#8d6a45');for(const s of[-1,1])pk.beam([0,-.62,0],[s*.24,-.56,0],.038,'#565d62').beam([s*.24,-.56,0],[s*.36,-.48,0],.024,'#565d62');const pm=pk.mesh();pm.position.set(.02,-.26,.12);pm.rotation.z=1.25;b.foreL.add(pm);
    const r=new Kit(),D=[[.95,0,0,.2],[1.2,0,.22,.24],[1.15,0,-.26,.2],[1.42,0,-.05,.22],[1.1,.2,.02,.17],[1.3,.2,.08,.18],[1.5,0,.3,.15],[.86,0,.32,.11],[1.55,0,-.32,.14],[1.22,.36,0,.12]];D.forEach(([x,y,z,q],i)=>r.add(new THREE.DodecahedronGeometry(q,0).rotateX(i).rotateY(i*2).translate(x,y+q*.7,z),i%3?'#d8cba6':'#c4b48b'));g.add(r.mesh());
    return t=>{const u=t%1.7,a=u<1?lerp(.7,2.55,ease(u)):u<1.2?lerp(2.55,.7,(u-1)/.2):.7;b.hip.rotation.z=-.12-(2.55-a)*.12;pose(b,{armL:[-.22,0,a],armR:[.3,0,a],foreL:[0,0,.35],foreR:[0,0,.35],legL:[-.12,0,.2],legR:[.12,0,-.2]});b.head.rotation.y=u>1.25?Math.sin((u-1.25)*14)*.5:0;};});

  // larger than life from further off, like the beach drone, or nobody could find them
  const size=(o,cam)=>Math.max(1.15,Math.min(3,cam.position.distanceTo(o.g.position)/60));
  return{all,size,show(v){for(const k in all)all[k].g.visible=v;},sync(t,cam){for(const k in all){const o=all[k];if(!o.g.visible)continue;o.g.scale.setScalar(size(o,cam));o.tick(t);}}};
}

const CSS=`
#huntBtn{position:fixed;left:10px;top:54px;z-index:3;box-sizing:border-box;width:264px;overflow:hidden;background:var(--fp-panel,#121C25);border:1px solid var(--fp-phosphor,#5CF2B0);border-radius:var(--fp-radius,2px);box-shadow:var(--fp-shadow,0 2px 8px rgba(0,0,0,.45));color:var(--fp-ink,#D6E2EA);font:400 14px/1.45 var(--fp-font,system-ui,sans-serif);text-decoration:none}
#huntBtn img{display:block;width:100%;height:auto;background:var(--fp-panel-hi,#1B2A36)}#huntBtn span{display:block;padding:12px}#huntBtn small{display:block;color:var(--fp-phosphor,#5CF2B0);font:500 12px var(--fp-mono,monospace)}#huntBtn b{display:block;margin:2px 0 4px;color:var(--fp-ink-strong,#fff);font-size:22px;line-height:1.2}#huntBtn em{display:block;font-style:normal}
#huntBtn i{display:block;margin-top:12px;padding:10px;background:var(--fp-phosphor,#5CF2B0);border-radius:var(--fp-radius,2px);color:var(--fp-bg,#0B1218);font-style:normal;font-weight:700;text-align:center}#huntBtn:hover{background:var(--fp-panel-hi,#1B2A36)}#huntBtn:hover i{background:#8af7c8}
body.menu-open #huntBtn{visibility:hidden} /* the menu opens over it */
/* where there is no room for the card: one filled button beside the coffee button */
@media (max-width:900px),(max-height:700px){#huntBtn{left:auto;top:auto;right:calc(50% + 112px);bottom:calc(34px + env(safe-area-inset-bottom));width:auto;height:36px;background:var(--fp-phosphor,#5CF2B0)}#huntBtn :is(img,small,em,i){display:none}#huntBtn span{padding:0 14px}#huntBtn b{margin:0;color:var(--fp-bg,#0B1218);font-size:14px;line-height:34px;white-space:nowrap}#huntBtn:hover{background:#8af7c8}body.menu-open #huntBtn{visibility:visible}}
.hBtn{box-sizing:border-box;background:var(--fp-panel,#121C25);color:var(--fp-phosphor,#5CF2B0);border:1px solid var(--fp-phosphor,#5CF2B0);border-radius:var(--fp-radius,2px);font:600 14px var(--fp-font,system-ui,sans-serif);cursor:pointer;touch-action:manipulation;white-space:nowrap}
.hBtn:hover{background:var(--fp-panel-hi,#1B2A36);color:var(--fp-ink-strong,#fff)}
.hBtn.go{background:var(--fp-phosphor,#5CF2B0);color:var(--fp-bg,#0B1218);font-weight:700}
.hBtn.go:hover{background:#8af7c8;color:var(--fp-bg,#0B1218)}
#hunt :is(button,input,h2):focus-visible,#huntBtn:focus-visible{outline:2px solid var(--fp-phosphor,#5CF2B0);outline-offset:2px}#hunt h2:focus{outline:none}
body.phone #huntBtn{display:none} /* on phones it is at the top of the menu (#menuHunt) and on the loading screen */
@media (min-width:601px) and (max-width:900px){body.menu-open:not(.phone) #huntBtn{right:auto;left:calc(50% + 112px)}body.menu-open:not(.phone) #hint{display:none}} /* clear of the open menu */
body.hunting :is(#dock,#menuBtn,#main,#scrim,#tod,#topnav,#radio,#blogBtn,#aboutBtn,#dock,#news,#visits,#camBar,#coffeeBtn,#p30,#tidyBtn,#hint,#sel,#huntBtn){display:none!important}
#hunt{position:fixed;inset:0;z-index:60;pointer-events:none;color:var(--fp-ink,#D6E2EA);font:400 15px/1.45 var(--fp-font,system-ui,sans-serif)}
#hunt [hidden]{display:none!important}
#hunt .hCard{box-sizing:border-box;pointer-events:auto;background:var(--fp-panel,#121C25);border:1px solid var(--fp-line,#24323E);border-radius:var(--fp-radius,2px);box-shadow:var(--fp-shadow,0 2px 8px rgba(0,0,0,.45))}
#hunt h2{margin:0;color:var(--fp-ink-strong,#fff);font:700 24px/1.2 var(--fp-font,system-ui,sans-serif)}
#hunt p{margin:8px 0 0}
#hWrap{position:absolute;inset:0;display:flex;padding:16px;overflow:auto;background:rgba(11,18,24,.55);pointer-events:auto}
#hDlg{position:relative;width:min(480px,100%);margin:auto;padding:24px}
#hDlg .x{position:absolute;top:8px;right:8px;width:44px;height:44px;border:0;background:transparent;color:var(--fp-muted,#9DB0BF);font-size:20px;cursor:pointer}#hDlg .x:hover{color:var(--fp-ink-strong,#fff)}
#hDlg video{display:block;width:100%;aspect-ratio:16/9;margin:16px 0 0;background:var(--fp-bg,#0B1218);border-radius:var(--fp-radius,2px)}
#hDlg .how{list-style:decimal;padding-left:22px}#hDlg .how li{display:list-item;padding:2px 0;border:0}
#hDlg form{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}#hDlg form label{flex:1 0 100%}#hDlg input{box-sizing:border-box;flex:1 1 140px;min-width:0;height:44px;padding:0 12px;border:1px solid var(--fp-muted,#9DB0BF);border-radius:var(--fp-radius,2px);background:var(--fp-bg,#0B1218);color:var(--fp-ink-strong,#fff);font:500 16px var(--fp-font,system-ui,sans-serif)}#hDlg form .hBtn{height:44px;padding:0 18px}
#hDlg table{width:100%;margin-top:12px;border-collapse:collapse}#hDlg .only caption{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}#hDlg caption{padding-bottom:4px;text-align:left;color:var(--fp-muted,#9DB0BF);font-size:14px}#hDlg td{padding:5px 0;border-top:1px solid var(--fp-line,#24323E)}#hDlg td:first-child{width:36px;color:var(--fp-muted,#9DB0BF)}#hDlg td:last-child{text-align:right}#hDlg td:not(:nth-child(2)){font-family:var(--fp-mono,monospace)}#hDlg .you td{color:var(--fp-phosphor,#5CF2B0);font-weight:700}
#hDlg .act{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}#hDlg .act .hBtn{height:44px;padding:0 18px}#hDlg .act .go{flex:1}
#hunt .sm{color:var(--fp-muted,#9DB0BF);font-size:13px}
#hDlg ol{list-style:none;margin:16px 0 0;padding:0}#hDlg li{display:flex;justify-content:space-between;gap:16px;padding:8px 0;border-top:1px solid var(--fp-line,#24323E)}#hDlg li b,#hTot{font-family:var(--fp-mono,monospace);font-weight:500;white-space:nowrap}#hDlg li b.ok{color:var(--fp-phosphor,#5CF2B0)}#hDlg li b.no{color:var(--fp-muted,#9DB0BF)}#hTot{color:var(--fp-phosphor,#5CF2B0);font-size:40px;line-height:1.2}
#hHud{position:absolute;top:calc(10px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:min(520px,calc(100% - 20px));padding:12px 16px}
#hTop{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}#hTop h2{font-size:20px}#hNo{color:var(--fp-muted,#9DB0BF);font:500 12px var(--fp-mono,monospace)}
#hSec{color:var(--fp-ink-strong,#fff);font:500 28px/1.1 var(--fp-mono,monospace)}#hHud.low #hSec{color:var(--fp-amber,#FFB547)}
#hBar{height:6px;margin:8px 0;background:var(--fp-bg,#0B1218);overflow:hidden}#hBar i{display:block;height:100%;background:var(--fp-phosphor,#5CF2B0);transform-origin:0 50%}#hHud.low #hBar i{background:var(--fp-amber,#FFB547)}
#hClues{margin:0;padding:0;list-style:none}#hClues li{color:var(--fp-muted,#9DB0BF);font-size:14px}#hClues li:last-child{color:var(--fp-ink-strong,#fff);font-size:15px}
#hAct{display:flex;gap:8px;margin-top:10px}#hAct .hBtn{height:40px;padding:0 11px;font-size:13.5px}#hAct #hEnd{margin-left:auto;border-color:var(--fp-line,#24323E);color:var(--fp-ink,#D6E2EA)}
#hMsg{position:absolute;left:50%;transform:translateX(-50%);padding:8px 14px;max-width:calc(100% - 40px);width:max-content;font-weight:500;text-align:center}
#hArrow{position:absolute;left:50%;top:50%;width:0;height:0}#hArrow svg{position:absolute;left:-26px;top:0;width:52px;height:84px;filter:drop-shadow(0 1px 3px rgba(0,0,0,.7))}
#hAim{position:absolute;left:50%;top:50%;width:36px;height:36px;margin:-18px;border:2px solid var(--fp-phosphor,#5CF2B0);border-radius:50%;box-sizing:border-box;box-shadow:0 0 0 1px rgba(0,0,0,.5)}
@media (max-width:360px){#hAct .hBtn{padding:0 8px;font-size:13px}#hAct{gap:6px}#hDlg .act .hBtn{padding:0 14px}}@media (max-width:600px){#hAct .hBtn{height:44px}#hDlg{padding:18px}}
@media (max-height:480px){#hHud{left:calc(10px + env(safe-area-inset-left));transform:none;width:min(310px,45%);padding:8px 12px}#hAct .hBtn{padding:0 9px;font-size:13px}#hClues li:not(:last-child){display:none}#hMsg{left:70%}#hDlg{padding:16px}#hDlg:has(video){width:min(720px,100%)}#hDlg video{float:left;width:48%;margin:8px 16px 0 0}#hDlg .how{overflow:hidden;margin-top:8px}#hDlg:has(video) .act{margin-top:10px}#hTop h2{font-size:17px}}`;

export function makeHunt({THREE,K,GY,scene,camera,director,TAN}){
  const F=figures({THREE,K,GY,scene}),by=id=>TARGETS.find(t=>t.id===id),D=Math.PI/180,calm=matchMedia('(prefers-reduced-motion: reduce)').matches,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  // two places are read off the models themselves, so they follow if those move
  Object.assign(by('giraffes'),{x:-493.5,y:471.5});Object.assign(by('gatehouse'),{x:341,y:1281.5});
  document.head.appendChild(Object.assign(document.createElement('style'),{textContent:CSS}));
  // the game has its own site, hunt.freoport.com (front page: tools/freohunt-scores). In the port this is the card that leads there; the game itself still runs here for the tools
  const SITE=window.HUNTSITE,HOME='https://hunt.freoport.com/',btn=Object.assign(document.createElement('a'),{id:'huntBtn',href:HOME,innerHTML:SITE?'':'<img src="/blog/img/freo-hunt/card.jpg" alt="" width="528" height="264"><span><small>Hidden object game</small><b>Freo Hunt</b><em>Find five landmarks and locals before the clock runs out.</em><i>Play now</i></span>'});
  const ui=document.createElement('div');ui.id='hunt';
  ui.innerHTML='<div id="hWrap" hidden><div id="hDlg" class="hCard" role="dialog" aria-modal="true" aria-labelledby="hTitle"></div></div>'+
    '<div id="hHud" class="hCard" role="group" aria-label="Freo Hunt" hidden><div id="hTop"><div><div id="hNo"></div><h2 id="hName" tabindex="-1"></h2></div><div id="hSec" role="timer" aria-live="off"></div></div><div id="hBar" aria-hidden="true"><i></i></div><ul id="hClues" aria-live="polite"></ul><div id="hAct"><button id="hHint" type="button" class="hBtn"></button><button id="hNext" type="button" class="hBtn go"></button><button id="hSkip" type="button" class="hBtn">Skip</button><button id="hEnd" type="button" class="hBtn">End hunt</button></div></div>'+
    '<div id="hMsg" class="hCard" role="status" hidden></div><div id="hArrow" aria-hidden="true" hidden><svg viewBox="0 0 52 84" fill="#5CF2B0" stroke="#0B1218" stroke-width="2.5" stroke-linejoin="round"><path d="M26 2 50 28V42L26 18 2 42V28z"/><path d="M26 23 50 49V63L26 39 2 63V49z"/><path d="M26 44 50 70V84L26 60 2 84V70z"/></svg></div><div id="hAim" aria-hidden="true" hidden></div>';
  document.body.append(ui);if(!SITE)document.body.append(btn);const $=id=>document.getElementById(id),wrapEl=$('hWrap'),dlg=$('hDlg'),hud=$('hHud');
  const store={get(){try{return JSON.parse(localStorage.getItem('freoHunt'))||{};}catch(e){return{};}},set(v){try{localStorage.setItem('freoHunt',JSON.stringify({...store.get(),...v}));}catch(e){}}};

  let on=false,phase='',list=[],i=0,cur=null,left=0,limit=1,shown=0,results=[],was=null,msgT=0,ready=0,told=false,arT=0,hidT=0,hid=false;
  const say=(m,ms=2600)=>{const e=$('hMsg');e.textContent=m;e.hidden=!m;msgT=m?ms/1000:0;const r=hud.getBoundingClientRect();e.style.top=(innerHeight<=480?r.top:r.bottom+8)+'px';};

  /* ---------- dialogs ---------- */
  let back=null;const open=html=>{dlg.innerHTML=html;wrapEl.hidden=false;const f=dlg.querySelector('h2');f.tabIndex=-1;f.focus({preventScroll:true});},shut=()=>{wrapEl.hidden=true;};
  const X='<button type="button" class="x" data-do="close" aria-label="Close">&#10005;</button>',esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
  function intro(){if(on)return;window.freoportCloseMenu&&freoportCloseMenu();back=document.activeElement;
    open('<h2 id="hTitle">Freo Hunt</h2>'+X+'<video src="/blog/img/freo-hunt/how-to-play.mp4" poster="/blog/img/freo-hunt/how-to-play.jpg" muted loop playsinline '+(calm?'controls':'autoplay')+' aria-label="A hunt being played: drag to search, zoom in, then tap Sam Kerr on Fremantle Oval"></video>'+
      '<ol class="how"><li>Read the clue and drag to search the port.</li><li>Zoom in for a closer look.</li><li>Tap what you find before the clock runs out.</li></ol><p class="sm">There are '+ROUND+' things to find. Faster finds score more, and a wrong tap costs '+MISS+' seconds.</p>'+
      '<div class="act"><button type="button" class="hBtn go" data-do="start">Start game</button><button type="button" class="hBtn" data-do="scores">High scores</button></div>');const v=dlg.querySelector('video');v.muted=true;if(!calm)v.play().catch(()=>{v.controls=true;});} // where a phone will not start it by itself, show the play button
  dlg.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(!b)return;const k=b.dataset.do;if(k==='close')leave();else if(k==='start'){shut();begin();}else if(k==='back')intro();else if(k==='scores')board();});

  /* ---------- high scores, kept by the Worker in tools/freohunt-scores. The game plays on without them if it cannot be reached ---------- */
  const API=location.hostname==='localhost'&&new URLSearchParams(location.search).get('scores')||(SITE?'/api':'https://freohunt-scores.malgordonperth.workers.dev/api');let token=null;
  const ask=async(path,body)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),8000);try{const r=await fetch(API+path,body===undefined?{signal:c.signal}:{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:c.signal}),j=await r.json();if(!r.ok)throw Object.assign(new Error(j.error),{told:true});return j;}finally{clearTimeout(t);}};
  const why=e=>e.told?e.message:'High scores can’t be reached just now.';
  const table=L=>L.length?'<table><caption>High scores</caption><tbody>'+L.map((s,k)=>'<tr'+(s.you?' class="you"':'')+'><td>'+(k+1)+'</td><td>'+esc(s.name)+'</td><td>'+s.score+'</td></tr>').join('')+'</tbody></table>':'<p>No scores yet. Yours could be the first.</p>';
  const fill=async()=>{const e=$('hBoard');try{const j=await ask('/scores');if(e.isConnected&&!e.dataset.mine)e.innerHTML=table(j.scores);}catch(x){if(e.isConnected&&!e.dataset.mine)e.textContent=why(x);}};
  function board(){open('<h2 id="hTitle">High scores</h2>'+X+'<div id="hBoard" class="only" aria-live="polite">Loading…</div><div class="act"><button type="button" class="hBtn go" data-do="start">Start game</button><button type="button" class="hBtn" data-do="back">How to play</button></div>');fill();}
  dlg.addEventListener('submit',async e=>{e.preventDefault();const f=e.target,b=f.querySelector('button'),n=f.elements.name.value.trim(),msg=$('hSay');if(!n){msg.textContent='Type a name first.';f.elements.name.focus();return;}
    b.disabled=true;msg.textContent='Saving…';try{const j=await ask('/scores',{token,name:n,score:total(),found:results.filter(r=>r.pts).length});store.set({name:n});token=null;if(!f.isConnected)return;const o=$('hBoard');o.dataset.mine=1;o.innerHTML=table(j.scores);f.remove();msg.textContent='Saved. You are number '+j.rank+'.';dlg.querySelector('[data-do=start]').focus({preventScroll:true});}
    catch(x){if(f.isConnected){b.disabled=false;msg.textContent=why(x);}}});
  // keep the keyboard inside an open dialog; Escape closes it
  addEventListener('keydown',e=>{if(wrapEl.hidden)return;e.stopImmediatePropagation();if(e.key==='Escape'){leave();return;}if(e.key!=='Tab')return;const f=[...dlg.querySelectorAll('button,input')].filter(x=>!x.disabled),a=document.activeElement;if(e.shiftKey?a===f[0]||!f.includes(a):a===f[f.length-1]){e.preventDefault();f[e.shiftKey?f.length-1:0].focus();}},true);
  dlg.addEventListener('click',e=>{if(e.target.closest('[data-do=share]'))FRONT.share(total(),m=>{$('hSay').textContent=m;});});

  /* ---------- a round ---------- */
  const shuffle=a=>{for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[j],a[k]]=[a[k],a[j]];}return a;};
  function choose(){const old=store.get().last||[],match=PEOPLE.matchAt(PEOPLE.now()).live,ok=k=>{const L=shuffle(TARGETS.filter(t=>t.kind===k&&!(t.id==='kerr'&&match)));return[...L.filter(t=>!old.includes(t.id)),...L.filter(t=>old.includes(t.id))];}; // things not in the last round come first
    const n=[3,2],L=[...ok('place').slice(0,n[0]),...ok('person').slice(0,n[1])].sort((a,b)=>a.t-b.t);store.set({last:L.map(t=>t.id)});return L;}
  function begin(ids){token=null;if(!ids)ask('/start',{}).then(j=>{token=j.token;},()=>{});if(!was){was={auto:director.on,time:timeMode,hour:manualHour,wx:wxMode};
      if(env.day<.75||env.dusk>.5)setTime(14);if(env.fog>.15||env.rain>.2)weather('clear');} // no one can search in the dark or in fog
    director.stop(false);selectShip(null);on=true;document.body.classList.add('hunting');list=ids?ids.map(by):choose();results=[];i=0;F.show(true);if(match())F.all.kerr.g.visible=false;hud.hidden=false;next();}
  const match=()=>PEOPLE.matchAt(PEOPLE.now()).live,weather=w=>{const b=document.querySelector('#wxBtns [data-w="'+w+'"]');if(b)b.click();};
  function next(){cur=list[i];limit=Math.round(cur.t*(ptrCoarse?1.2:1));left=limit;shown=0;phase='ready';ready=0;told=false;arT=hidT=0;$('hNo').textContent='Find '+(i+1)+' of '+list.length;$('hName').textContent=cur.name;$('hClues').innerHTML='';hud.classList.remove('low');$('hNext').hidden=true;$('hSkip').hidden=$('hHint').hidden=false;$('hArrow').hidden=$('hAim').hidden=true;say('');clock();wide();$('hName').focus({preventScroll:true});clue();}
  function clue(){const li=document.createElement('li');li.textContent=cur.clues[shown++];$('hClues').appendChild(li);$('hHint').disabled=false;$('hHint').hidden=shown>=cur.clues.length;$('hHint').textContent='Clue now (−'+HINT+' s)';}
  const clock=()=>{const s=Math.max(0,Math.ceil(left));if($('hSec').textContent!==s+'s')$('hSec').textContent=s+'s';$('hBar').firstChild.style.transform='scaleX('+Math.max(0,left/limit).toFixed(4)+')';hud.classList.toggle('low',1-left/limit>=ARROW&&phase==='play');};

  /* ---------- camera ---------- */
  const go=(x,y,z,yaw,p)=>{yaw=cam.yaw+wrap(yaw-cam.yaw);if(calm){director.stop(false);Object.assign(cam,{x,y,z,yaw,pitch:p});}else flyTo(x,y,z,yaw,p);};
  function wide(){const c={...cam};window.fit();const w={...cam};Object.assign(cam,c);go(w.x,w.y,w.z,w.yaw,w.pitch);} // every search starts from the whole port
  function closeUp(t){ // from: the side to look from (radians, x towards y), where the clearest side is not the best one
    const o=F.all[t.id],big=o?3.4:Math.max(t.top*1.25,t.r*2.2,t.len||0),r=hud.getBoundingClientRect(),cover=hud.hidden||r.width<W*.5&&r.left<20?0:Math.min(.6,r.bottom/H),d=big/2/TAN/Math.min(1-cover,W/H)*1.4,h=o?1:t.top*.5,p0=(o?14:16)*D;let b=null;
    for(let k=0;k<24;k++){const a=k*15*D,p=director.see({x:t.x,y:t.y,h:h+lift(t.x,t.y)},a,p0,d,o?5:Math.max(5,t.r*1.2)),f=Math.PI/4+a,face=Math.atan2(Math.cos(f),Math.sin(f)),front=o?Math.cos(-o.g.rotation.y+.65-face):t.from===undefined?0:3*Math.cos(t.from-face),s=(p-p0)*2-front*.6;if(!b||s<b[0])b=[s,a,p];}
    const f=Math.PI/4+b[1],past=d*Math.max(.04,Math.min(.6,(cover*TAN-(t.top*.5/d-.065)*.9)/Math.sin(b[2])));const side=!hud.hidden&&!cover?d*TAN*Math.min(1.2,r.right/H):0;go(t.x-Math.sin(f)*past-Math.cos(f)*side,t.y-Math.cos(f)*past+Math.sin(f)*side,H/(2*TAN*1.2247*(d+past*Math.cos(b[2]))),b[1],b[2]);} // looking past it puts it lower in the picture, or to one side where the panel is at the side, clear of the panel

  /* ---------- a tap: is it the target, can it be seen, and is the view close enough to tell? ---------- */
  const tall=t=>F.all[t.id]?t.top*F.size(F.all[t.id],camera):t.top,wideOf=t=>F.all[t.id]?t.r*Math.max(1,F.size(F.all[t.id],camera)*.6):t.r;
  const px=(t,h=0)=>{const d=Math.hypot(camera.position.x-t.x,camera.position.y-GY-lift(t.x,t.y)-h,camera.position.z-t.y);return H/(2*TAN*d);}; // screen pixels to a metre
  function off(t,X,Y){let m=1e9;const n=t.len?5:1;for(let k=0;k<n;k++){let x=t.x,y=t.y;if(t.len){const u=(k/(n-1)-.5)*(t.len-t.r),a=t.a||0;x+=Math.cos(a)*u;y+=Math.sin(a)*u;}
      const a=P(x,y,0),b=P(x,y,tall(t));if(a[0]<-9000||b[0]<-9000)continue;const dx=b[0]-a[0],dy=b[1]-a[1],q=Math.max(0,Math.min(1,((X-a[0])*dx+(Y-a[1])*dy)/(dx*dx+dy*dy||1)));m=Math.min(m,Math.hypot(a[0]+dx*q-X,a[1]+dy*q-Y));}return m;}
  const hit=(t,X,Y)=>{const o=F.all[t.id];if(o&&!o.g.visible)return false;return off(t,X,Y)<=Math.max(ptrCoarse?30:22,wideOf(t)*px(t));},ptrCoarse=matchMedia('(pointer:coarse)').matches;
  const near=t=>Math.max(tall(t),t.len||wideOf(t)*2)*px(t)>=(F.all[t.id]?15:18);
  function hidden(t){const h=tall(t)*.85,c=camera.position,dx=c.x-t.x,dy=c.z-t.y,g=GY+lift(t.x,t.y),dh=c.y-g-h,L=Math.hypot(dx,dy);let n=0;for(let s=Math.max(6,t.r*1.3);s<Math.min(L,400);s+=3)if(director.top(t.x+dx*s/L,t.y+dy*s/L)>g+h+dh*s/L+.5&&++n>1)return true;return false;}
  function tap(X,Y){if(phase!=='play'){return;}const t=cur;
    if(hit(t,X,Y)&&near(t)){if(hidden(t))say('Something is in the way. Turn the view and try again.');else found();return;}
    const w=unP(X,Y),d=Math.hypot(w[0]-t.x,w[1]-t.y),ppm=H/(2*TAN*Math.hypot(camera.position.x-w[0],camera.position.y,camera.position.z-w[1]));
    if(Math.max(t.top*(F.all[t.id]?3:1),t.len||t.r*2)*ppm<16){say('Too far out to tell. Zoom in, then tap.');return;} // no clue given and no time lost
    const o=TARGETS.find(q=>q!==t&&hit(q,X,Y)&&near(q)&&off(q,X,Y)<18);left-=MISS;
    say((o?'That is '+o.name.replace(/^The /,'the ')+'. ':'Not here. ')+(d<70?'You are very close':d<200?'You are close':d<500?'Getting warmer':'You are a long way off')+'. −'+MISS+' s');}
  function found(){phase='show';const pts=100+Math.round(100*Math.max(0,left)/limit);results.push({t:cur,pts,sec:limit-left});const n=Math.max(1,Math.round(limit-left));reveal('Found in '+n+(n===1?' second':' seconds'),pts);}
  function lost(why){phase='show';results.push({t:cur,pts:0});reveal(why,0);}
  function reveal(head,pts){say('');$('hArrow').hidden=$('hAim').hidden=true;hud.classList.remove('low');$('hNo').textContent=head+(pts?', '+pts+' points':'');$('hClues').innerHTML='';const li=document.createElement('li');li.textContent=(pts?'':'Here '+(['kerr','lee'].includes(cur.id)?'she is':cur.kind==='person'?'he is':['giraffes','fishermen'].includes(cur.id)?'they are':'it is')+'. ')+cur.fact;$('hClues').appendChild(li);
    $('hHint').hidden=$('hSkip').hidden=true;$('hNext').hidden=false;$('hNext').textContent=i+1<list.length?'Next':'See your score';closeUp(cur);$('hNext').focus({preventScroll:true});}
  const total=()=>results.reduce((a,r)=>a+r.pts,0);
  function finish(){phase='end';hud.hidden=true;say('');$('hArrow').hidden=$('hAim').hidden=true;const n=results.filter(r=>r.pts).length,sum=total();wide();
    open('<h2 id="hTitle">'+(n===list.length?'You found them all':n?'You found '+n+' of '+list.length:'They got away this time')+'</h2>'+X+'<div id="hTot">'+sum+' points</div>'+
      (sum&&token?'<form><label for="hWho">Your name for the high scores</label><input id="hWho" name="name" maxlength="12" autocomplete="nickname" value="'+esc(store.get().name||'')+'"><button class="hBtn">Save score</button></form>':'')+'<p id="hSay" class="sm" role="status"></p><div id="hBoard">Loading high scores…</div>'+
      '<div class="act"><button type="button" class="hBtn go" data-do="start">Play again</button>'+(SITE&&sum?'<button type="button" class="hBtn" data-do="share">Challenge a friend</button>':'')+'</div><p class="sm">The citizens are cartoon tributes in made-up spots. None of them is connected with this site.</p>');fill();}
  function leave(){shut();hud.hidden=true;say('');$('hArrow').hidden=$('hAim').hidden=true;F.show(false);const w=was;was=null;on=false;phase='';cur=null;document.body.classList.remove('hunting');
    if(w){if(w.wx!==wxMode)weather(w.wx);if(w.time!==timeMode||w.hour!==manualHour){if(w.time==='live')goLive();else setTime(w.hour);}if(w.auto)director.start();}if(SITE){FRONT.show();return;}(back&&back.isConnected&&back.offsetParent?back:btn).focus({preventScroll:true});}
  $('hNext').onclick=()=>{if(phase!=='show')return;i++;if(i<list.length)next();else finish();};
  $('hSkip').onclick=()=>{if(phase==='play'||phase==='ready')lost('Skipped');};
  $('hHint').onclick=()=>{if((phase==='play'||phase==='ready')&&shown<cur.clues.length){left-=HINT;clue();}};
  $('hEnd').onclick=()=>leave();
  // keyboard: the arrow keys move the view as usual, and Enter taps the ring in the middle
  addEventListener('keydown',e=>{if(!on||!wrapEl.hidden||phase!=='play')return;if(/^(Arrow|Page|[+=-]$)/.test(e.key))$('hAim').hidden=false;if(e.key==='Enter'&&!(e.target.closest&&e.target.closest('button'))){e.preventDefault();$('hAim').hidden=false;tap(W/2,H/2);}});
  cv.addEventListener('pointerdown',()=>{$('hAim').hidden=true;});

  /* ---------- guide arrows, once the clock runs low ----------
     Off screen: they circle the clear part of the picture and point the way to go. On screen but small or hidden: they stand over it and point at it. Large enough to spot: gone, and the last look is the player's own */
  const chev=[...$('hArrow').querySelectorAll('path')];
  const plain=t=>Math.max(tall(t),t.len||wideOf(t)*2)*px(t)>=56; // big enough in the picture to spot without help
  function guide(u,dt){const ar=$('hArrow');if(u<ARROW){ar.hidden=true;return;}
    if(!told&&shown>=cur.clues.length){told=true;say('Time is running out. Follow the arrows.',3200);}
    if((hidT-=dt)<=0){hidT=.25;hid=hidden(cur);}
    const r=hud.getBoundingClientRect(),side=r.width<W*.5&&r.left<20,a=P(cur.x,cur.y,0),b=P(cur.x,cur.y,tall(cur)),under=(x,y)=>y<r.bottom+14&&x>r.left-34&&x<r.right+34;
    const seen=a[0]>-9000&&b[0]>-9000&&a[0]>40&&a[0]<W-40&&a[1]<H-20&&b[1]>10&&!under(a[0],a[1]);
    ar.hidden=seen&&plain(cur)&&!hid;if(ar.hidden)return;let x,y,A;
    if(seen){const up=b[1]-104<10||under(b[0],b[1]-104);x=up?a[0]:b[0];y=up?Math.min(a[1]+12,H-90):b[1]-12;A=up?0:Math.PI;} // from above, or from below where the panel is in the way
    else{const f=Math.PI/4+cam.yaw,dx=cur.x-cam.x,dy=cur.y-cam.y,x0=side?r.right:0,y0=side?0:r.bottom,w=W-x0,h=H-y0,R=Math.max(44,Math.min(w,h)/2-24);A=Math.atan2(dx*Math.cos(f)-dy*Math.sin(f),-(dx*Math.sin(f)+dy*Math.cos(f)));x=x0+w/2+Math.sin(A)*R;y=y0+h/2-Math.cos(A)*R;}
    ar.style.transform='translate('+(x-W/2).toFixed(1)+'px,'+(y-H/2).toFixed(1)+'px) rotate('+A.toFixed(3)+'rad)';
    arT+=dt;chev.forEach((c,k)=>{c.style.opacity=calm?1:(.45+.55*Math.max(0,Math.cos((arT*1.4+k/3)*2*Math.PI))).toFixed(2);});} // the light runs from the tail to the tip

  /* ---------- each frame ---------- */
  function tick(t,dt){if(!on)return;F.sync(t,camera);if(msgT>0&&(msgT-=dt)<=0)$('hMsg').hidden=true;
    if(phase==='ready'){if(!fly&&(ready+=dt)>.25)phase='play';return;} // the clock waits for the camera to settle
    if(phase!=='play')return;left-=dt;clock();if(left<=0){left=0;lost('Out of time');return;}
    const u=1-left/limit;if(shown<cur.clues.length&&u>=CLUES[shown])clue();guide(u,dt);}
  if(location.hash==='#hunt'&&!SITE){if(location.hostname==='freoport.com')location.replace(HOME);else setTimeout(intro,900);} // old links to the game go to its own site
  // state, and the hooks used by tools/audit/hunt.js
  return window.HUNT={get on(){return on;},get phase(){return phase;},get target(){return cur;},get left(){return left;},set left(v){left=v;},get limit(){return limit;},plain,get results(){return results;},tap,tick,open:intro,begin,leave,closeUp,hidden,figures:F,TARGETS,meshes:Object.values(F.all).map(o=>o.g)};}
