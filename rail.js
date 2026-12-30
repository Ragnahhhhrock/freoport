/* North Quay Rail Terminal, box by box. Shared by the 3D page and the map view; needs freight.js (where the train is, and when) and port.js (the register and the yard).
   The train brings export boxes and takes import boxes away. Beside the track stand columns of boxes, two high at most: A columns for boxes just landed from the train, D columns for boxes waiting for the next one.
   Two reach stackers do all the lifting: train to A column, D column to train, and on and off the yard trucks that run between here and the stacks at the wharf.
   Every box keeps its number and has one place at a time, as in the rest of the port. The timetable is fixed, so a box that is not ready stays behind for the next train.
   Published: 240,000 TEU by rail in 2025-26, about five trains a day each way (freight.js). That is about 72 TEU a train, so 36 of the 50 wagons carry something. Which wagons, the columns, and the stackers' speeds are estimates. */
const RAIL=(function(){
  const F=FREIGHT,FIRST=13,NC=36,TY=-413.2,R0=6,LIFT=5.5,TIER=2.6,WAGON=1.32,BED0=1.43,R=Math.random; // TY: the truck lane. R0: boom drawn in. LIFT: carrying height, above two boxes
  const O={cols:[],cars:new Array(F.N).fill(null),TY,limit:6};
  for(let m=0;m<NC;m++){const i=FIRST+m,s=F.SL[i];O.cols.push({rail:true,i,g:m<NC/2?0:1,k:m%2?'D':'A',x:s.x,y:s.gy,wy:s.wy,sy:s.sy,st:[],in:0,out:0,own:null,bl:{n:'R'},r:m,b:0});}
  const A=O.cols.filter(q=>q.k==='A'),D=O.cols.filter(q=>q.k==='D'),grp=i=>i<FIRST+NC/2?0:1,wagons=g=>[...Array(NC/2).keys()].map(k=>FIRST+g*NC/2+k);
  const laneY=x=>{const a=F.SL[0],b=F.SL[F.N-1];return a.sy+(b.sy-a.sy)*(x-a.x)/(b.x-a.x);};
  /* the way for yard trucks, all of it forwards: off the truck lane up the port road, along beside the stackers, down through the east gate and back along the south side */
  const P=[[641,TL0(-3.5)],[638.5,-354],[628.5,-390],[628.5,TY],[1153.5,TY],[1153.5,-381],[1007,-347],[963,-343],[925,-342.5],[890,TL0(3.5)],[830,TL0(3.5)]];
  function TL0(d){return -332+d;}
  O.loop={rail:true,down:641,up:890,term:2,pts:P};
  const segD=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(a[0]+dx*t-x,a[1]+dy*t-y);};
  O.way=(x,y,m)=>{for(let i=0;i<P.length-1;i++)if(segD(x,y,P[i],P[i+1])<m)return true;return Math.hypot(x-1150,y+410)<5||Math.hypot(x-1150,y+383)<5||Math.hypot(x-631,y+410)<4;};
  /* ---------- the clock: which train was worked last, which comes next, and how far the yard should have got in between ---------- */
  const near=ms=>{const t=F.tod(ms),d=F.dayOf(ms),L=[];for(const k of[-1,0,1])for(const v of F.day(d+k))L.push({v,o:k*86400});const f=(q,n)=>q.v[n]+q.o;let prev=null,next=null;for(const q of L){if(f(q,'p1')<=t)prev=q;else if(!next)next=q;}return{t,prev,next,p:n=>f(prev,n),n:n=>f(next,n)};};
  // boxes that should still stand in the A columns, and those that should already stand in the D columns
  function target(c){const cl=v=>v<0?0:v>1?1:v,a=c.p('D')-300,b=a;
    return{a:c.t<a?NC:NC*(1-cl((c.t-a)/Math.min(5400,(c.n('p1')-a)*.85))),d:c.t<b?0:NC*cl((c.t-b)/Math.min(5400,(c.n('p1')-b)*.85))};}
  const fresh=(arr)=>{const b=PORT.box();b.a=0;if(R()<.3){b.b2=PORT.box();}b.at={w:'wagon'};b.arr=arr;return b;};
  const stand=(q,b)=>{b.a=0;b.arr=false;b.at={w:'rail',q,t:q.st.length};q.st.push(b);};
  /* the clock was set, or the page has just opened: put everything where it would be at this time */
  function seed(ms){const c=near(ms),v=F.visit(ms),t=c.t,T=target(c);O.cols.forEach(q=>{q.st=[];q.in=q.out=0;q.own=null;});O.cars.fill(null);
    let a=T.a,d=T.d;const cars=(g,k0,k1,arr)=>wagons(g).slice(k0,k1).forEach(i=>O.cars[i]=fresh(arr));
    if(v&&t<v.D||v&&t>=v.D){const H=NC/2,share=(p)=>Math.max(0,Math.min(H,Math.floor((t-p)/v.len*H)));
      if(t<v.p1){for(const g of[0,1])cars(g,0,H,true);a=0;d=NC;}
      else if(t<v.p1+v.len){const k=share(v.p1);for(const g of[0,1])cars(g,k,H,true);a=2*k;d=NC;}
      else if(t<v.p2){a=NC;d=NC;}
      else if(t<v.p2+v.len){const k=share(v.p2);for(const g of[0,1])cars(g,0,k,false);d=NC-2*k;}
      else{for(const g of[0,1])cars(g,0,H,false);d=t<v.D?0:d;}}
    for(const[L,n]of[[A,Math.round(a)],[D,Math.round(d)]]){const room=L.flatMap(q=>[q,q]);while(room.length>n)room.splice(Math.floor(R()*room.length),1);room.forEach(q=>stand(q,fresh(false)));}
    // jobs of trucks already on their way keep their places
    trucks.forEach(k=>{const j=k.job;if(!j)return;if(j.to.q&&j.to.q.rail&&(!k.loop.rail||k.loaded||!k.need||k.need==='TL')){const q=j.to.q;if(k.loop.rail&&!k.loaded){k.job=null;return;}if(q.st.length>1)q.st.pop();j.to.t=q.st.length;q.in=1;q.own=j;}
      if(j.from.q&&j.from.q.rail&&!k.loaded){const q=j.from.q;if(q.st.length>1)q.st.pop();stand(q,j.box);j.from.t=q.st.length-1;q.out=1;q.own=j;}k.serve=k.loop&&k.loop.rail?null:k.serve;k.under=null;});
    S.forEach(s=>{s.u=null;s.job=null;s.gen=null;s.busy=false;s.idle=0;s.x=s.tx=s.home;s.y=laneY(s.x);s.a=-Math.PI/2;s.reach=R0;s.h=LIFT;});}
  /* ---------- the reach stackers. Each looks after half the train ---------- */
  const N_=-Math.PI/2,S_=Math.PI/2,S=[0,1].map(n=>{const x=O.cols[n*NC/2+NC/4].x;return{n,home:x,x,tx:x,y:laneY(x),a:N_,reach:R0,h:LIFT,u:null,job:null,gen:null,busy:false,idle:0};});O.S=S;
  const wrap=d=>Math.atan2(Math.sin(d),Math.cos(d));
  function*turn(s,a){for(;;){const d=wrap(a-s.a);if(Math.abs(d)<.002){s.a=a;return;}const dt=yield;s.a+=Math.max(-.6*dt,Math.min(.6*dt,d));}}
  function*drive(s,x){if(Math.abs(x-s.x)<.1){s.x=x;return;}const o=S[1-s.n],hit=()=>Math.min(s.x,x)-13<Math.max(o.x,o.tx)+13&&Math.max(s.x,x)+13>Math.min(o.x,o.tx)-13;while(hit())yield;s.tx=x;yield*turn(s,x>s.x?0:Math.PI);let v=0;
    for(;;){const l=x-s.x;if(Math.abs(l)<.02){s.x=x;s.y=laneY(x);return;}const dt=yield;v=Math.min(v+1.2*dt,4,Math.sqrt(2*Math.abs(l))+.05);s.x+=Math.sign(l)*Math.min(Math.abs(l),v*dt);s.y=laneY(s.x);}}
  function*boom(s,r){while(Math.abs(r-s.reach)>.001){const dt=yield;s.reach+=Math.max(-1.1*dt,Math.min(1.1*dt,r-s.reach));}}
  function*hoist(s,h){while(Math.abs(h-s.h)>.001){const dt=yield;s.h+=Math.max(-dt,Math.min(dt,h-s.h));}}
  function*hold(t){while(t>0)t-=yield;}
  // go to a place, reach over it, lower the spreader, take hold or let go, and draw everything in again
  function*work(s,p,fn){yield*drive(s,p.x);yield*turn(s,p.a);yield*boom(s,Math.abs(p.y-s.y));yield*hoist(s,p.h);yield*hold(.7);fn();yield*hoist(s,LIFT);yield*boom(s,R0);}
  const onCol=(q,t)=>({x:q.x,y:q.y,a:N_,h:t*TIER}),onCar=i=>({x:F.SL[i].x,y:F.SL[i].wy,a:N_,h:WAGON}),onTruck=k=>{const b=bedOf(k);return{x:b.x,y:b.y,a:S_,h:BED0};};
  const grab=(s,b)=>{s.u=b;b.at={w:'stacker',s};},drop=(s,a)=>{const b=s.u;s.u=null;b.a=a;return b;};
  function*unload(s,i,j){yield*work(s,onCar(i),()=>{O.cars[i]=null;grab(s,j.box);});yield*work(s,onCol(j.to.q,j.to.t),()=>{const b=drop(s,0);b.arr=false;PORT.store(j);b.job=null;});}
  function*load(s,i,j){yield*work(s,onCol(j.from.q,j.from.t),()=>{PORT.lift(j,'stacker',{s});s.u=j.box;});yield*work(s,onCar(i),()=>{const b=drop(s,0);b.at={w:'wagon'};b.job=null;O.cars[i]=b;PORT.moved++;});}
  function*offTruck(s,k,j){k.under=s;yield*work(s,onTruck(k),()=>{grab(s,k.bx);k.bx=null;k.loaded=false;k.need=null;k.serve=null;});k.under=null;yield*work(s,onCol(j.to.q,j.to.t),()=>{drop(s,0);PORT.store(j);j.box.job=null;});}
  function*onToTruck(s,k,j){yield*work(s,onCol(j.from.q,j.from.t),()=>{PORT.lift(j,'stacker',{s});s.u=j.box;});k.under=s;yield*work(s,onTruck(k),()=>{const b=drop(s,0);b.at={w:'truck',t:k};k.bx=b;k.box=b.c;k.loaded=true;k.need=null;k.serve=null;});k.under=null;}
  const closest=(L,x,f)=>{let b=null,d=1e9;for(const q of L)if(f(q)&&Math.abs(q.x-x)<d){d=Math.abs(q.x-x);b=q;}return b;};
  const canIn=q=>!q.out&&!q.own&&q.st.length+q.in<2,canOut=q=>!q.in&&!q.own&&q.st.length-q.out>0;
  function next(s,v,t){
    const k=trucks.find(k=>k.loop&&k.loop.rail&&k.need&&!k.serve&&k.job&&(k.need==='TU'?k.job.to:k.job.from).q.g===s.n); // a waiting truck comes first: others are behind it
    if(k){k.serve=s;s.job=k.job;return k.need==='TU'?offTruck(s,k,k.job):onToTruck(s,k,k.job);}
    if(v&&t>=v.p1&&t<v.D-330){const W=wagons(s.n);let i=W.find(i=>O.cars[i]&&O.cars[i].arr);
      if(i!==undefined&&t<v.p2+v.len*.3){const q=closest(A.filter(q=>q.g===s.n),F.SL[i].x,canIn);if(q){const j={k:'R',box:O.cars[i],from:{w:i},to:PORT.bookIn(q,null)};j.box.job=j;s.job=j;return unload(s,i,j);}}
      i=W.find(i=>!O.cars[i]);if(i!==undefined){const q=closest(D.filter(q=>q.g===s.n),F.SL[i].x,canOut);if(q){const[box,from]=PORT.bookOut(q,null),j={k:'R',box,from,to:{w:i}};box.job=j;s.job=j;return load(s,i,j);}}}
    return null;}
  /* ---------- jobs for the yard trucks. Nothing is sent here while a train is being worked, or just before one ---------- */
  const open=()=>{const v=now.v;return now.c&&trucks.filter(k=>k.job&&(k.job.a===O.loop||k.job.b===O.loop)).length<O.limit&&!(v&&now.c.t>=v.p1-120&&now.c.t<v.D-300);};
  const count=(L,f)=>L.reduce((a,q)=>a+f(q),0);
  O.wants=()=>{if(!open())return{out:0,in:0};const T=target(now.c),v=now.v;return{out:(v&&now.c.t<v.p1?NC:v&&now.c.t<v.D?0:T.d)-count(D,q=>q.st.length+q.in),in:count(A,q=>q.st.length-q.out)-(v&&now.c.t<v.p1?0:T.a)};}; // how far each is behind: boxes to bring here, and boxes to fetch
  O.room=x=>closest(D,x===undefined?700+R()*380:x,canIn);O.ready=x=>closest(A,x===undefined?700+R()*380:x,canOut);
  /* ---------- every step ---------- */
  let last=null,was=null;const now={c:null,v:null},arr=b=>b.dr||(b.dr=b.b2?[[-3.07,6.06,b.c],[3.07,6.06,b.b2.c]]:[[0,12.19,b.c]]);
  O.step=function(dt){const ms=trMs,o=frNow,v=o.v,c=near(ms);now.c=c;now.v=v;
    if(last===null||Math.abs(ms-last-dt*1e3)>4e3){seed(ms);was=v&&v.id;}
    else if((v&&v.id)!==was){was=v&&v.id;O.cars.fill(null);if(v)for(const g of[0,1])wagons(g).forEach(i=>O.cars[i]=fresh(true));} // the last train has gone out of the model with its boxes, or the next one comes in with new ones
    last=ms;
    for(const s of S){if(!s.gen){s.gen=next(s,v,c.t);if(s.gen){s.busy=true;s.idle=0;s.gen.next();}else{s.job=null;s.idle+=dt;s.busy=false;if(s.idle>6&&Math.abs(s.x-s.home)>.2){s.gen=drive(s,s.home);s.gen.next();}}}
      if(s.gen){s.busy=true;if(s.gen.next(dt).done){s.gen=null;s.job=null;s.tx=s.x;}}}
    o.cars.forEach(w=>{if(w.k==='wagon'){const b=O.cars[w.i];w.box=b?arr(b):null;}});
    o.ground=O.cols.flatMap((q,n)=>q.st.map((b,t)=>({x:q.x,y:q.y,a:0,h:t*TIER,box:arr(b),slot:50+n*2+t})));
    o.stackers=S.map(s=>({x:s.x,y:s.y,a:s.a,reach:s.reach,h:s.h,box:s.u?arr(s.u):null,busy:s.busy}));};
  O.stats=()=>({landed:count(A,q=>q.st.length),ready:count(D,q=>q.st.length),aboard:O.cars.filter(Boolean).length});
  O.audit=function(add,bad){O.cols.forEach(q=>{q.st.forEach((b,t)=>{add(b,'rail');if(b.at.q!==q||b.at.t!==t)bad.push(b.id+' misplaced at the rail terminal');});if(q.st.length+q.in>2||q.in&&q.out||q.out>q.st.length)bad.push('rail column '+q.i);});O.cars.forEach(b=>add(b,'wagon'));S.forEach(s=>add(s.u,'stacker'));};
  return O;
})();
