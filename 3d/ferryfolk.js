/* Ferry passengers: they queue before a sailing, walk down the gangways and in through the side doors; people off the boats from Rottnest walk ashore the other way.
   Where everyone is depends only on the ferry clock (ferries.js), so the time slider, the live clock and every visitor's screen agree.
   Boats and times come from the timetable plan. How many people are drawn, how long boarding takes and where they queue are estimates. */
export function makeFerryFolk({THREE,K,GY,scene,small,crowd}){
  const MAX=small?20:44,CAP=small?160:420,WALK=1.3,GAP=.72,MN=6e4,C=crowd(CAP),X0=-152;
  const h=(a,b)=>{let t=Math.imul(a^b*7919,0x6D2B79F5);t=Math.imul(t^t>>>15,1|t);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296;};
  const SH=['#f2efe6','#ffffff','#2f6fa8','#c7483c','#3d4a57','#d9a43b','#5e8f6c','#b96f8d','#6fb0c9','#e9d9b8','#26364f'],PT=['#2b3646','#3d4f66','#c9b48c','#8b7a5c','#e6e2d6','#6f7f8f'],SK=['#f0c9a8','#e6b58f','#d79f78','#c08457','#9a6440','#6f452c'],HR=['#2a1d14','#4a3322','#7a5636','#c9a86a','#e8e4d8','#2b3a4a'],of=(a,q)=>a[Math.floor(q*a.length)];
  const look=(s,i)=>({sh:of(SH,h(s,i)),pt:of(PT,h(s,i+100)),sk:of(SK,h(s,i+200)),hr:of(HR,h(s,i+300)),k:h(s,i+400)<.12?.72:.93+h(s,i+500)*.13});

  /* ---------- places. at(): u along the wharf from the landing, v inland, as in ferryport.js. on(): the same from a point x on the wharf face ---------- */
  const A=wharfAt(X0),B0=wharfAt(-93.5).b,ca=Math.cos(B0),sa=Math.sin(B0),LEN=77/ca,P0=LEN+1.6,L0=39.5,RX=LEN-1.6;
  const at=(u,v,y=.13)=>[X0+u*ca-v*sa,A.y+u*sa+v*ca,y],on=(x,v,y=.13)=>{const w=wharfAt(x);return[x-v*Math.sin(w.b),w.y+v*Math.cos(w.b),y];},np=(e,z,y=.12)=>[...npXY(e,-z),y];
  const LANE=k=>9.05+(k%5)*1.7;
  // where the queue stands: front, direction back along it, sideways
  function queue(l,id,k){if(l==='N')return{f:np(.4,8),d:[-NP.e[0],-NP.e[1]],n:NP.n};const v=LANE(k),w=id==='L';return{f:at(w?P0+3.6:P0+18.6,v),d:w?[ca,sa]:[-ca,-sa],n:[-sa,ca]};}
  // from the queue to the boat. g: which gangway. The last point is inside the cabin, behind the door
  function aboard(l,id,k,g){const v=LANE(k),y=-.93;
    if(l==='N'){const e=FBERTH[id].side;return[np(1.7,7.2),np(1.2,5.4),np(-1.25,1.2),np(-1.25,-20.6),np(e*1.3,-22.5,.14),np(e*3.85,-22.5,.42),np(e*4.8,-22.5,.42)];}
    if(id==='L'){const u=L0+[15,22][g];return[at(P0+2.3,v),at(P0+2.3,6.2),at(P0,5.4),at(RX,4.9,.1),at(RX-17,4.9,y+.16),at(u+1,4.5,y),at(u,3.2,y),at(u,2.3,y+.17),at(u,-1.1,.22),at(u,-2.1,.22)];}
    const c=wharfAt(FBERTH[id].x),x=FBERTH[id].x+[-3,7][g]*Math.cos(c.b),q=(vv,yy)=>{const X=x-vv*Math.sin(c.b),Y=c.y+(x-FBERTH[id].x)*Math.tan(c.b)+vv*Math.cos(c.b);return[X,Y,yy];};
    return[at(P0+20.1,v),at(P0+20.1,7.1),on(-43,6.9),q(6.9,.13),q(3.2,.19),q(-1.1,.55),q(-2.1,.55)];}
  // from the boat to town (Victoria Quay: past the end of C Shed to the footpath) or into the terminal (Northport)
  function ashore(l,id,g){const a=aboard(l,id,0,g).reverse();
    if(l==='N')return[a[0],a[1],a[2],np(-.3,-20.8),np(-.3,.5),np(2.2,4.6),np(2.2,9.6),np(1.1,12.6),np(-1.2,17)];
    const out=[at(108.3,9),at(110.1,19),at(114.9,43)];
    return id==='L'?[...a.slice(0,6),at(RX-17,4.4,-.77),at(RX,4.6,.1),at(P0,4.6),at(P0+4,4.2),at(P0+21,7.6),...out]:[...a.slice(0,3),a[3].map((c,i)=>i<2?c+(on(FBERTH[id].x,1)[i]-on(FBERTH[id].x,0)[i])*1.1:c),on(-41,8),...out];}
  // from the footpath or the terminal doors to the back of the queue
  function join(l,id,k){if(l==='N')return[np(-19,17),np(-19,12),np(-18.6,8)];const v=LANE(k),i=[at(115.6,43),at(110.9,19),at(107.6,17.1)];
    return id==='L'?[...i,at(P0+20.3,17),at(P0+20.3,v)]:[...i,at(P0+1.9,17),at(P0+1.9,v)];}
  const track=p=>{const s=[0];for(let i=1;i<p.length;i++)s.push(s[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{p,s,len:s[s.length-1]};};
  const spot=(r,d)=>{d=Math.max(0,Math.min(r.len,d));let i=0;while(i<r.p.length-2&&d>r.s[i+1])i++;const f=(d-r.s[i])/((r.s[i+1]-r.s[i])||1),a=r.p[i],b=r.p[i+1];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f];};

  /* ---------- the day's plan: one entry for each time a boat stands at a berth ---------- */
  let day=null,plan=[];
  function make(d){plan=[];let nq=0;const stays=d.boats.flatMap(b=>b.stays.map(s=>({s,b,m:b.mv.find(m=>m.B===s)}))).sort((p,q)=>p.s.z-q.s.z);
    stays.forEach(({s,b,m},n)=>{const id=s.id;if(FBERTH[id].raft)return; // the outside boat at Northport is reached across another deck: not drawn
      const seed=Math.round(d.start/36e5)*97+n,hr=t=>((t/36e5+8)%24+24)%24,cap=Math.min(MAX,Math.round(b.v.pax/485*MAX*1.25)),e={s,id,seed,v:b.v,l:s.l,off:null,on:null},dwell=(s.z-s.a)/1e3;
      if(m&&!m.g.pos&&m.g.st[0].l==='R'){const w=Math.min(200,dwell-45),N=Math.min(Math.round(cap*(hr(s.a)<12?.4:1)),Math.floor(w/2.6));if(N>0){const dt=Math.min(4,w/N);e.off={N,dt,t0:s.a+2e4,r:[0,1].map(g=>track(ashore(s.l,id,s.l==='N'?0:g)))};e.off.end=e.off.t0+N*dt*1e3+Math.max(...e.off.r.map(r=>r.len))/WALK*1e3;}}
      if(s.nx&&!s.nx.pos&&s.nx.st[0].l!=='R'){const k=nq++,q=queue(s.l,id,k),t1=s.z-4e4,go=[0,1].map(i=>{const sd=i?-.33:.33,f=[q.f[0]+q.n[0]*sd,q.f[1]+q.n[1]*sd,q.f[2]];return{f,r:track([f,...aboard(s.l,id,k,s.l==='N'?0:i)])};}),walk=Math.max(go[0].r.len,go[1].r.len)/WALK*1e3;
        const ready=e.off?e.off.t0+e.off.N*e.off.dt*1e3+15e3:s.a+15e3,e0=ready-walk*.6,N=Math.min(Math.round(cap*(hr(s.z)<12.5?1:.45)),Math.floor((t1-walk-e0)/2600)),t0=Math.max(e0,t1-walk-N*4500),w=(t1-walk-t0)/1e3;
        if(N>0){const dt=w/N;e.on={N,dt,t0,q,go,j:join(s.l,id,k),end:t1,k};}}
      if(e.off||e.on)plan.push(e);});}

  /* ---------- drawing ---------- */
  const door=new K.Kit();door.box(0,0,0,1.5,2.12,.2,'#dfe5e7').box(0,.04,0,1.2,1.98,.26,'#1a2228');const doors=new THREE.InstancedMesh(door.geo(),K.vc,16);doors.frustumCulled=false;doors.count=0;scene.add(doors);
  const O=new THREE.Object3D(),was=new Array(CAP).fill('');let n=0,nd=0,dirty=false;
  function man(e,i,p,a,d,sw){if(n>=CAP)return;const id=e.seed+(i<0?'a'+~i:'b'+i),q=look(e.seed+(i<0?5e4:0),i<0?~i:i);if(was[n]!==id){was[n]=id;C.look(n,q);dirty=true;}const s=SPACE.want(id,p[0],p[1],a,q.k,p[2],.4);C.pose(n++,s.x,GY+p[2],s.y,s.a,s.on?q.k*s.s:0,s.ph,Math.max(.03,Math.min(.85,s.mv*.36)));}
  function along(e,i,r,d){const p=spot(r,d),a=spot(r,d-.35),b=spot(r,d+.35);man(e,i,p,Math.atan2(b[1]-a[1],b[0]-a[0]),d,.47);}
  const rate=[];
  function draw(){const cp=O.position,now=ferryNow(),d=ferryDay(serviceDay(now));if(d!==day){day=d;make(d);was.fill('');}
    n=nd=0;dirty=false;rate.length=0;
    for(const e of plan){const s=e.s;if(now<s.a-1e3&&!(e.on&&now>e.on.t0-24*MN))continue;if(now>s.z&&!(e.off&&now<e.off.end))continue;
      const open=now>s.a+8e3&&now<s.z-15e3&&((e.off&&now<e.off.t0+e.off.N*e.off.dt*1e3+8e3)||(e.on&&now>e.on.t0));
      if(open){const t=[e.off?e.off.r[0]:e.on.go[0].r,e.off?e.off.r[1]:e.on.go[1].r],H=e.v.cat?(e.v.len>30?2.5:2.1):2.2;
        for(const g of s.l==='N'?[0]:[0,1]){const r=t[g],p=r.p,a=e.off?p[0]:p[p.length-1],b=e.off?p[1]:p[p.length-2],l=Math.hypot(a[0]-b[0],a[1]-b[1]),ux=(a[0]-b[0])/l,uz=(a[1]-b[1])/l,o=(s.l==='N'?-.05:.1);
          cp.set(b[0]+ux*o,H-.03,b[1]+uz*o);O.rotation.set(0,Math.atan2(ux,uz),0);O.updateMatrix();if(nd<16)doors.setMatrixAt(nd++,O.matrix);}}
      if(e.off){const f=e.off;let live=0;for(let i=0;i<f.N;i++){const u=(now-f.t0)/1e3-i*f.dt,r=f.r[i&1];if(u<0||u*WALK>r.len)continue;live++;along(e,~i,r,u*WALK);}if(live>3)rate.push({e,k:'leaving'});}
      if(e.on){const f=e.on,x=(now-f.t0)/1e3/f.dt; // x: how many have left the queue
        if(x>1&&now<f.end-1e4)rate.push({e,k:'boarding'});
        for(let i=0;i<f.N;i++){const g=f.go[i&1],u=(x-i)*f.dt;if(u>=0){if(u*WALK<g.r.len)along(e,i,g.r,u*WALK);continue;}
          // the pair at the front goes, and everyone behind takes a step up
          const pr=Math.max(0,x-1)/2,wh=Math.floor(pr),st=x>1?wh+Math.min(1,(pr-wh)*2*f.dt/1.1)-0:0,rank=Math.max(0,(i>>1)-Math.min(i>>1,st)),moving=x>1&&(pr-wh)*2*f.dt<1.1&&(i>>1)>wh;
          const sl=[g.f[0]+f.q.d[0]*rank*GAP,g.f[1]+f.q.d[1]*rank*GAP,g.f[2]],arr=f.t0-MN*(1+20*(1-(i+h(e.seed,i+900)*.8)/f.N)),fc=Math.atan2(-f.q.d[1],-f.q.d[0]);
          if(now<arr){if(now<arr-6e4)continue;const r=(f.jr=f.jr||[])[i]=(f.jr&&f.jr[i])||track([...f.j,sl]),dd=r.len-(arr-now)/1e3*WALK;if(dd>0)along(e,i,r,dd);continue;}
          man(e,i,sl,fc+(h(e.seed,i+600)-.5)*.7,rank*GAP+i,moving?.3:.03);}}}
    C.m.count=n;doors.count=nd;doors.instanceMatrix.needsUpdate=true;C.dirty(dirty);}
  // share of her passengers on board a ferry (0 to 1), for the people drawn on her decks (deckfolk.js)
  function share(f){const q=f.now,now=ferryNow();if(!q)return 0;const d=ferryDay(serviceDay(now));if(d!==day){day=d;make(d);was.fill('');}
    const hr=t=>((t/36e5+8)%24+24)%24,cl=v=>Math.max(0,Math.min(1,v)),home=t=>hr(t)<12?.45:1,away=t=>hr(t)<12.5?1:.45;
    if(q.m){const g=q.m.g;return g.pos?0:g.st[0].l==='R'?home(g.st[g.st.length-1].t):away(g.st[0].t);}
    const s=q.s,e=plan.find(e=>e.s===s);let k=0;if(e&&e.off)k=home(s.a)*cl(1-(now-e.off.t0)/(e.off.N*e.off.dt*1e3));
    if(e&&e.on)k=Math.max(k,away(s.z)*cl((now-e.on.t0-e.on.go[0].r.len/WALK*1e3)/(e.on.N*e.on.dt*1e3)));else if(s.nx&&!s.nx.pos&&s.nx.st[0].l!=='R')k=Math.max(k,away(s.z)*cl(1-(s.z-6e4-now)/18e4));return k;}
  let shown=true;
  return{meshes:[C.m,doors],plan:()=>plan,share,
    draw(cam){const p=cam.position,vis=Math.min(Math.hypot(p.x+40,p.y,p.z-345),Math.hypot(p.x+870,p.y,p.z+560))<900;if(vis!==shown){shown=vis;C.m.visible=doors.visible=vis;}if(vis)draw();},
    // for the auto camera: the boats people are walking on or off right now
    busy(){draw();return rate.map(({e,k})=>{const v=berthPose(e.id,e.v),m=e.l==='N'?np(FBERTH[e.id].side*2,-20):on(FBERTH[e.id].x+2,3);return{k,l:e.l,name:e.v.name,x:(v.x+m[0]*2)/3,y:(v.y+m[1]*2)/3};});}};
}
