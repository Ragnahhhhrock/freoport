/* Crew on the ships and tugs, and passengers on the Rottnest ferries and cruise ships.
   Everyone walks in the ship's own frame (bow +x, starboard +z, heights above the water), so they turn, travel and heave with her. Paths follow the decks drawn in vessels.js: if a deck, hatch or deckhouse there moves, move its path here.
   Ferries fill and empty with the boarding in ferryfolk.js. A cruise ship's passengers walk out of the Passenger Terminal and along its gangway; she does not sail until the gangway is clear (s.folk, read in map/index.html).
   Numbers of crew and passengers, and what they do, are estimates. */
import {makeWalkers} from './walkers.js?v=1';
import {stations,TUGLINE,pilotAt} from './linework.js?v=1';
export const GANG={x:676,up:6,shed:360.6,edge:351.6}; // cruise gangway: model x, height above the wharf, and the fixed part from the terminal to just short of the wharf edge
export function makeDeckFolk({THREE,K,GY,scene,small,crowd,hb,folk}){
  const {walker,step,at,phase}=makeWalkers(),CAP=small?260:760,C=crowd(CAP),was=new Array(CAP).fill(null),P=new THREE.Vector3(),PI=Math.PI,q=[0,0,0],R=Math.random,share=small?.5:1;
  let n=0,dirty=false;
  const wharf=s=>{const b=s.berth;return b?Math.sign((b.side==='N'?-1:1)*Math.cos(b.a||0))||1:1;}; // +1: the wharf is to starboard when she is alongside
  const moor=s=>!!(s.near||s.call),work=s=>s.state==='work'&&!s.call,busy=s=>s.state==='arrive'||s.state==='depart'||!!s.call;

  const hands=s=>s.state==='arrive'||s.call||s.state==='depart'&&s.x>-1300||s.state==='work'&&s.moor<1;
  // is the line at this lead moving through their hands?
  function hauling(s,id){const L=s.tugs||[],g=s.berth.side==='N'?1:-1;if((id==='moor'||id===(g>0?'fwd1':'fwd-1'))&&s.state==='work'&&s.moor>0&&s.moor<1)return true;return L.some(t=>t.lk&&t.lk.p<1&&(!t.lk.up||t.lk.p>.22)&&(t.role==='stern'?id==='aft':id===(t.lk.v>0?'fwd1':'fwd-1')));}
  /* ---------- crew: [doorway, then the places they go] for each type of ship ---------- */
  function shipCrew(s){const kind=s.kind||s.d.kind,L=s.len,W=s.wid,L0=-L/2,A=[],w=wharf(s),mine=!s.d||!s.berth,add=(k,p,o)=>A.push(walker(k,p,o));
    const F=kind==='gen'||kind==='bulk'||kind==='veh'?.8:.74,H={cont:11.5,veh:13.5,cruise:10.5,bulk:9}[kind]||9.5,sh={cont:2.8,veh:2.4,cruise:3.2}[kind]||2.2;
    const u=x=>(x-L0)/L,y=x=>H-.1+(u(x)>.78?sh*((u(x)-.78)/.22)**2:0),e=x=>W/2*hb(u(x),1,F)-1.05,p=(x,z)=>[x,y(x),z];
    // the length of one side deck, following the hull
    const run=(x0,x1,g)=>{const o=[];for(let x=x0;x<x1;x+=6)o.push(p(x,g*e(x)));o.push(p(x1,g*e(x1)));return o;};
    // bow and stern teams stand by their lines while she is berthing or casting off
    const team=(door,L2,rest)=>kind!=='veh'?0:L2.forEach((z,i)=>add('deck',[door,...z],{lo:z.length-1,face:w*PI/2,when:moor,rest:rest||[5,16]}));
    // line handlers: four in a row at each lead, passing the towline messenger and the mooring lines from hand to hand (stations() in linework.js)
    if(!mine)for(const id of['fwd1','fwd-1','aft','moor']){const t=stations(s,id);if(t)t.men.forEach(([a,b,c,f],i)=>{const v=walker('deck',[t.door,[a,b,c]],{lo:1,face:f,when:hands,rest:[60,90]});v.haul=()=>hauling(s,id);v.nth=i;A.push(v);});}
    if(kind==='sail'){const HL=44,X=u=>L0+u,D=x=>{const v=(x-L0)/HL;return 3+(v>.78?1.3*((v-.78)/.22)**2:0);},r=(a)=>a.map(([a,z])=>[X(a),D(X(a)),z]);
      const loop=g=>r([[12.6,g*.6],[12.8,g*2.5],[24,g*2.5],[33.5,g*2.4],[33.8,0],[33.5,-g*2.4],[24,-g*2.5]]);
      for(let i=0;i<8;i++)add(i%3?'guest':'crew',loop(i%2?1:-1),{lo:1,rest:[8,30]});add('crew',r([[4,1.2],[1.7,1.2]]),{lo:1,face:0,rest:[60,90]});add('crew',r([[12.6,0],[12.6,2.4],[5.2,2.6],[1.8,2.4]]),{lo:1,rest:[10,40]});return A;}
    if(kind==='cont'){const hx=L0+27,hz=(W-7)/2+.1;
      for(const g of[-1,1])for(let i=0;i<2;i++)add('deck',[p(hx,g*hz),p(hx,g*e(hx)),p(L0+20,g*e(L0+20)),p(L0+7.4,g*e(L0+7.4)),p(L0+7.4,g*9.6),p(L0+7.4,g*2)],{lo:1});
      for(const g of[-1,1])add('deck',[p(L/2-20.2,g*3),p(L/2-18.8,g*5.4),p(L/2-13.4,g*(e(L/2-13.4)-.3)),p(L/2-8.5,g*(e(L/2-8.5)-.4))],{lo:1,when:s=>!moor(s)});
      team(p(L/2-20.2,0),[[p(L/2-19.3,w*4),p(L/2-18.8,w*e(L/2-18.8))],[p(L/2-19,w*5.4),p(L/2-13,w*e(L/2-13))],[p(L/2-13.4,0),p(L/2-9,w*2.2)]]);
      team(p(L0+9.4,w*1),[[p(L0+7,w*3),p(L0+6.8,w*e(L0+6.8))],[p(L0+6.9,w*4),p(L0+1.6,w*4)],[p(L0+7.6,w*6),p(L0+8.6,w*e(L0+8.6))]]);
      // lashers up on the walkways between the stacks while cargo is worked
      const x0=L0+39,nb=Math.floor((L/2-26-x0)/14.4);for(let i=1;i<nb;i+=2){const x=x0+i*14.4+13.4,z=W/2*hb(Math.min(1,(x-.6-L0)/L),1,F)-1.1;for(const g of[-1,1])add('port',[[x,H+8.8,g*z],[x,H+8.8,g*1]],{when:work,rest:[8,22]});}
      for(const g of[-1,1])add('bridge',[[hx-2,H+17.1,g*(W/2-5)],[hx-2,H+17.1,g*(W/2-.8)]],{lo:1,face:g*PI/2,when:s=>busy(s)&&(g===w||!moor(s))});}
    else if(kind==='veh'){const t=H+15.25,z=W/2-3.75,a=L0+6.6,b=L/2-46;
      for(let i=0;i<4;i++){const g=i%2?1:-1;add('deck',[[L0+28.6,t,-W*.1],[L0+30,t,g*z],[b,t,g*z]],{lo:1});}for(const g of[-1,1])add('deck',[[L0+15.4,t,-W*.1],[a,t,0],[a,t,g*z],[L0+34,t,g*z]],{lo:1});
      team(p(L/2-9,0),[[p(L/2-8.6,w*3),p(L/2-8.6,w*Math.min(6,e(L/2-8.6)))],[p(L/2-8.6,w*1),p(L/2-4.2,w*1.2)]]);}
    else if(kind==='cruise')return cruise(s,A,{H,L0,L,W,p,e,w,team});
    else{const hx=L0+17,hz=(W-6)/2+.1,heavy=s.d&&s.d.heavy,x1=L0+L*.79;
      for(let i=0;i<4;i++){const g=heavy?1:i%2?1:-1;add('deck',[p(hx,g*hz),p(hx,g*e(hx)),...run(L0+24,x1,g)],{lo:1});}
      for(const g of[-1,1])add('deck',[p(hx,g*hz),p(hx,g*e(hx)),p(L0+2.4,g*(e(L0+2.4)-.2)),p(L0+2.4,0)],{lo:1});
      team(p(L/2-15.5,0),[[p(L/2-15.4,w*3),p(L/2-14.4,w*e(L/2-14.4))],[p(L/2-15,w*5),p(L/2-10,w*(e(L/2-10)-.2))]]);
      team(p(L0+3.4,0),[[p(L0+2.6,w*3),p(L0+2.6,w*e(L0+2.6))],[p(L0+2.6,w*2),p(L0+1.6,w*5)]]);
      for(const g of[-1,1])add('bridge',[[hx-2,H+14.3,g*(W/2-4.4)],[hx-2,H+14.3,g*(W/2-.8)]],{lo:1,face:g*PI/2,when:s=>busy(s)&&(g===w||!moor(s))});}
    return mine?A.filter(v=>!v.when):A;}

  /* ---------- cruise ship: balconies, the open top deck, the pool deck and its loungers ---------- */
  function cruise(s,A,{H,L0,L,W,p,e,w,team}){const T=H+9*2.85,add=(k,o,v)=>A.push(walker(k,o,v)),pick=[],m=small?1:2;
    for(let i=2;i<9;i++){const a=L0+9+i*1.5,b=L/2-33-i*i*.42-i*.8,z=(W-1.6-(i>6?2.4:0)-1.2)/2;for(let x=a+3;x<b-2;x+=3)for(const g of[-1,1])pick.push([x,H+i*2.85+.02,g,z]);}
    pick.sort(()=>R()-.5).slice(0,small?40:130).forEach(([x,y,g,z],i)=>add('guest',[[x,y,g*(z-1)],[x+(R()-.5)*1.4,y,g*(z-.42)]],{lo:1,face:g*PI/2+(R()-.5)*.7,rank:i/130*(small?3.2:1)}));
    const ex=W/2-3.5,x0=L0+23,x1=L/2-88,ring=(a,b,z,y)=>[[a,y,-z],[b,y,-z],[b,y,z],[a,y,z],[a,y,-z]];
    // a stroll round the outside of the top deck, and people at the rail when she comes and goes
    for(let i=0;i<14*m;i++){const g=i%2?1:-1,x=x0+R()*(x1-x0);add('guest',[[L0+39,T+.02,g*4.2],[L0+39,T+.02,g*ex],[x0,T+.02,g*ex],[x1,T+.02,g*ex]],{lo:1,rank:i/14/m});
      add('guest',[[L0+57,T+.02,w*4.2],[L0+58,T+.02,w*(ex-.4)],[x,T+.02,w*(ex-.4)],[x,T+.02,w*(ex+.45)]],{lo:3,face:w*PI/2,when:busy,rank:i/14/m,arm:R()<.4?-2:0,rest:[60,120]});}
    for(let i=0;i<11*m;i++)add('guest',[[-32.6,T+1.02,0],...ring(-32.6,14,6.2+R()*1.6,T+1.02).slice(0,4)],{lo:1,rank:i/11/m});
    for(let i=0;i<14;i++)for(const g of[-1,1])if(R()<.62){const x=-34+i*4;add('guest',[[x,T+1.02,g*8.2],[x,T+1.12,g*9.15]],{lo:1,sit:1,face:-g*PI/2,rest:[200,500],rank:R()});}
    team(p(L/2-20,0),[[p(L/2-19.6,w*4),p(L/2-18,w*e(L/2-18))],[p(L/2-17,w*2),p(L/2-10.5,w*(e(L/2-10.5)-.2))]]);
    team(p(L0+7.6,0),[[p(L0+5,w*3),p(L0+5,w*e(L0+5))],[p(L0+4,w*2),p(L0+2,w*7)]]);return A;}
  const full=(s,w)=>w.rank<(s.state==='work'?Math.max(.22,Math.min(1,(s.load-.2)/.6)):1); // she empties and fills as passengers go ashore and come aboard

  /* ---------- Rottnest ferries: the open upper deck aft and the foredeck, plus two deckhands by the lines ---------- */
  function ferryPeople(f){const {len:L,wid:W,cat}=f.d,H=cat?(L>30?2.5:2.1):2.2,T=H+(cat?2.35:2.25)+.1,A=[];
    // every passenger has two places of their own, so nobody stands inside anybody else
    const zone=(x0,x1,z,y,door,dx=.86)=>{const S=[],nx=Math.max(1,Math.floor((x1-x0)/dx)),nz=Math.floor(2*z/.84);for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++)S.push([x0+(x1-x0)*i/nx+(R()-.5)*.16,y,-z+2*z*j/nz+(R()-.5)*.16]);
      S.sort((a,b)=>Math.abs(b[2])-Math.abs(a[2])+(R()-.5)*z*1.6);const N=Math.floor(Math.min(S.length/2,S.length*.42)*(small?.6:1));
      for(let i=0;i<N;i++){const a=S[i],b=S[N+i],rail=v=>Math.abs(v[2])>z*.72?Math.sign(v[2])*PI/2+(R()-.5)*.6:(R()-.5)*5,fa=rail(a),fb=rail(b);A.push(walker('guest',[door,a,b],{lo:1,stops:[1,2],rest:[25,120],face:w=>Math.abs(w.d-w.s[1])<.1?fa:fb}));}};
    if(cat){zone(-.362*L,-.272*L,W/2-.85,T,[-.248*L,T,0]);zone(.35*L,.42*L,W*.29,H+.13,[.327*L,H+.13,0]);}
    else{zone(-.375*L,-.005*L,W/2-.75,T,[.022*L,T,0]);}
    A.sort(()=>R()-.5).forEach((w,i)=>w.rank=i/A.length);
    const x=(cat?-.398:-.413)*L,y=cat?H:H-.1,z=W/2-1;for(const g of[-1,1])A.push(walker('crew',[[x,y,g*.5],[x,y,g*z]],{lo:0,face:g*PI/2,when:1,rest:[8,30]}));
    return A;}

  /* ---------- tugs and the pilot boat ---------- */
  function tugCrew(){const y=x=>3.48+((x+14.5)/29>.78?1.8*(((x+14.5)/29-.78)/.22)**2:0),r=a=>a.map(([x,z])=>[x,y(x),z]);
    return[walker('port',r([[-6.8,.4],[-7.9,.8],[-7.9,4.25],[7,4.3],[7.7,1.5]]),{lo:1}),walker('port',r([[-6.8,-.4],[-7.9,-.8],[-7.9,-4.25],[7,-4.3],[7.7,-1.5]]),{lo:1}),
      ...TUGLINE.men.map(([x,,z],i)=>{const w=walker('port',r([[-6.8,.4],[-7.9,.8],[-7.9,4.25],[6.6,4.25],...(i?[]:[[9.6,3.5]]),[x,z]]),{lo:i?4:5,face:-PI/2,rest:[60,90],when:t=>!(t.ph==='home'||t.ph==='back'||t.ph==='push'||t.fast&&t.ph==='tow'||t.ph==='escort'&&t.x>-700)});w.haul=t=>t.lk&&t.lk.p<1&&(!t.lk.up||t.lk.p>.22);w.nth=i;return w;})];}
  const pilotCrew=()=>[walker('port',[[-7.15,1.6,.6],[-7.9,1.6,.6],[-7.9,1.6,-1.5]],{lo:1,rest:[10,40]})];

  /* ---------- the cruise gangway: a fixed bridge off the terminal's promenade, and a part that slides out to the ship ---------- */
  const Yg=GY+GANG.up,slide=new THREE.Group(),door=new THREE.Group();let out=0;
  {const k=new K.Kit(),part=(k,z0,z1,w,c,y=Yg)=>{const l=z0-z1,m=(z0+z1)/2;k.box(0,y-.3,m,w,.28,l,c);for(const e of[-1,1]){for(let z=z1+.1;z<=z0;z+=(l-.2)/Math.round(l/1.3))k.box(e*(w/2-.05),y,z,.06,1.1,.06,'#eef1f2');for(const h of[.55,1.08])k.box(e*(w/2-.05),y+h,m,.06,.06,l,'#eef1f2');}};
    part(k,GANG.shed+.2,GANG.edge,3,'#2f74a8');for(const z of[GANG.edge+.9,GANG.edge+1.5])for(const e of[-1.2,1.2])k.box(e,GY,z,.22,Yg-GY-.3,.22,'#8b9498');k.box(0,GY+2.6,GANG.edge+1.2,2.6,.2,.9,'#8b9498').box(0,GY,GANG.edge+1.2,3.4,.3,1.5,'#5b656b');
    const m=k.mesh();m.position.x=GANG.x;scene.add(m);const t=new K.Kit();part(t,GANG.edge+4.2,GANG.edge+.15,2.3,'#e3b92c',Yg+.02);slide.add(t.mesh());slide.position.x=GANG.x;scene.add(slide);
    const d=new K.Kit();d.box(0,0,0,2.1,2.05,.08,'#141b21');door.add(d.mesh());door.visible=false;scene.add(door);}
  const X=GANG.x,path=[[-23,364],[-19.5,362.4],[-1.5,362.1],[-.2,360.2],[0,352],[0,347.2]],path2=[[13.6,364],[11,362.4],[1.5,362.1],[.2,360.2],[0,352],[0,347.2]];let flow=[],gate=0;
  function gangway(dt){const b=berths.find(b=>b.id==='E'),s=b&&b.ship&&b.ship.d.kind==='cruise'?b.ship:null,side=s?s.y+s.wid/2:348.4,want=s&&s.state==='work'&&(!s.call||flow.length)?1:0;
    out+=Math.max(-dt/5,Math.min(dt/5,want-out));if(!s&&flow.length)flow=[];
    slide.position.z=-out*(GANG.edge+.15-side-.05);door.visible=!!s&&s.state==='work';if(s){door.position.set(X,Yg+.02,side+.03);}
    if(s&&out>=1&&!s.call){const off=s.mode==='unload',go=off?s.load>.36:s.load<.74;if(go&&(gate-=dt)<=0){gate=small?1.7:.85;const e=flow.length%2,l=(R()-.5)*1.1,P2=(R()<.62?path:path2).map(([x,z],i)=>[X+x+(i>2?l:0),Yg+(i>4?.04:0),z+(i<3?l*.8:0)]);if(off)P2.reverse();const w=walker('guest',P2);w.on=true;w.v=1.15+R()*.25;w.goal=w.len;w.a=NaN;flow.push(w);}}
    for(const w of flow){step(w,dt,true);w.goal=w.len;}flow=flow.filter(w=>w.d<w.len-.02);if(s)s.folk=flow.length;} // she waits for them: see updateShips()

  /* ---------- the marine pilot: on the foredeck of the boat on the way out and home, and up or down the ladder ---------- */
  const pm=walker('crew',[[0,0,0],[1,0,0]]);pm.look.sh='#f2542d';pm.look.tr='#eef0ea';pm.look.hr='#f4f5f2';
  function pilotMan(V,c){const[b,root]=V.pilot,s=b.s,inb=s&&s.state==='arrive',on=b.ph==='board';if(!s||n>=CAP||!root.visible||Math.hypot(root.position.x-c.x,c.y,root.position.z-c.z)>380)return;if(!on&&!(inb?b.ph==='out'||b.ph==='round':b.ph==='clear'||b.ph==='hold'||b.ph==='back'&&s.off))return;
    let m=root,a=b.a,q=[2.6,1.62,.9];if(on&&s.ladder){const r=V.ships.find(e=>e[0]===s);if(!r)return;m=r[1];q=pilotAt(s,b.climb);a=(s.a||0)+(b.climb>.12?-s.ladder.side*PI/2:0);}m.updateMatrix();P.set(q[0],q[1],q[2]).applyMatrix4(m.matrix);if(was[n]!==pm){was[n]=pm;C.look(n,pm.look);dirty=true;}
    const mv=on&&b.climb>0&&b.climb<1;C.pose(n++,P.x,P.y,P.z,a,1,mv?b.climb*60%6.283:0,mv?.6:.04,mv?-.15:0);}

  /* ---------- drawing ---------- */
  function put(w,m,a){if(n>=CAP||w.a!==w.a)return;at(w,q);P.set(q[0],q[1],q[2]);if(m)P.applyMatrix4(m);if(was[n]!==w){was[n]=w;C.look(n,w.look);dirty=true;}
    const arm=!w.mv&&w.arm<0,pull=!w.mv&&w.haul&&w.haul(owner),sit=w.sit&&!w.mv;C.pose(n++,P.x,P.y-(sit?.04:0),P.z,a+w.a,w.look.k,arm?(simT*7+w.v*9)%6.283:pull?(simT*4.6+w.nth*1.6)%6.283:phase(w),w.mv?.47:.04,sit?1:arm?w.arm:pull?-.15:0);}
  let owner=null;
  const crew=new WeakMap();
  // everyone is settled in place at once on a ship that has just come into view, or after the time was changed
  function group(o,make,root,a,dt,cam,reach,wanted){let g=crew.get(o);const near=root.visible&&Math.hypot(root.position.x-cam.x,cam.y,root.position.z-cam.z)<reach;if(!near){if(g)g.t=-1;return;}
    if(!g)crew.set(o,g={A:make(o),t:-1});const fresh=g.t<0;g.t=0;owner=o;root.updateMatrix();for(const w of g.A){step(w,dt,wanted(w),fresh);if(fresh)step(w,0,w.on);if(w.on)put(w,root.matrix,a);}}
  return{mesh:C.m,GANG,flow:()=>flow,count:()=>n,
    draw(dt,cam,V){dt=Math.min(2,dt*simSpeed);n=0;dirty=false;const c=cam.position;gangway(dt);
      const seenG=Math.hypot(c.x-X,c.y,c.z-356)<900;if(seenG)for(const w of flow)put(w,null,0);
      V.ships.forEach(([s,root])=>group(s,shipCrew,root,s.a||0,dt,c,s.len+(s.d&&s.d.kind==='cruise'?900:650),w=>(!w.when||w.when(s))&&(!(s.d&&s.d.kind==='cruise')||w.when===moor||full(s,w))));
      V.ferries.forEach(([f,root])=>{if(!root.visible)return;const k=folk.share(f);group(f,ferryPeople,root,f.a,dt,c,620,w=>w.when?f.state==='berthed'?k>0:f.v<4.7:w.rank<k);});
      V.tugs.forEach(([t,root])=>group(t,tugCrew,root,t.a,dt,c,420,w=>w.when?w.when(t):t.ph!=='home'));group(V.pilot[0],pilotCrew,V.pilot[1],V.pilot[0].a,dt,c,380,()=>true);pilotMan(V,c);
      for(let i=n;i<CAP&&was[i];i++)was[i]=null;C.m.count=n;C.dirty(dirty);}};
}
