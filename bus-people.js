/* People at the bus stops: they walk up, wait, get on their own bus and get off at the other end. Shared by the 3D page and the map view.
   Stops and where to stand come from bus-stops.js, buses and times from buses.js. How many people use each stop is an estimate from the time of day and how central the stop is; nothing here is counted.
   Everyone waiting is waiting for one timetabled bus. The bus holds until they are on and everyone getting off is on the footpath. */
const BUSPAX=(function(){
  const DOOR={b8:[5.66,.39],b7:[5.66,.39],gas:[5.82,.5],art:[8.6,3.5]}; // front and middle door, metres ahead of the middle of the bus
  const SIDE=1.68,IN=1.35,GAP=1.2; // where someone stands beside the bus; how far in from there they walk, which is out of sight behind the wall inside the doorway; how far short of the post the front door stops
  const L=[],calls=new Map(),AHEAD=480;let T=0,scan=0,hour=12,rush=1;
  const S=BUSSTOPS.map((s,i)=>{if(!s)return null;const w=[],q=[];for(let k=0;k<s.w.length;k+=2)w.push([s.w[k],s.w[k+1]]);for(let k=0;k<s.q.length;k+=3)q.push({x:s.q[k],y:s.q[k+1],sit:s.q[k+2],p:null});
    const c=[];if(s.c)for(let k=0;k<s.c.length;k+=2)c.push([s.c[k],s.c[k+1]]);return{i,x:s.p[0],y:s.p[1],a:s.a,w,at:s.i,q,c,shelter:s.s||null,name:BUSDATA.stops[i][0],n:0,bus:null};});
  // stops that are not in the model are not calls either
  BUSDATA.runs.forEach(r=>{const k=r[3].map((s,i)=>S[s]?i:-1).filter(i=>i>=0);if(k.length<r[3].length)for(const j of[1,2,3])r[j]=k.map(i=>r[j][i]);});
  const hash=(a,b)=>{let t=Math.imul(a^b*7919,0x9E3779B1);t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};
  const HR=[[5,.2],[6.5,.7],[7.5,1.1],[9,.85],[10.5,.65],[12.5,.85],[14.5,1],[15.5,1.2],[17.5,1.15],[19,.6],[21,.4],[24,.3],[26,.15],[29,.1]];
  const busy_=h=>{for(let i=1;i<HR.length;i++)if(h<=HR[i][0]){const a=HR[i-1],b=HR[i];return a[1]+(b[1]-a[1])*Math.max(0,(h-a[0])/(b[0]-a[0]));}return .1;};
  const rate=s=>(inStn(s.x,s.y)?5.5:Math.hypot(s.x-100,s.y-900)<420?1.9:1)*rush;

  /* ---------- one person ---------- */
  function add(s,st,x,y,a){const p=PEOPLE.look(hour>19||hour<5);Object.assign(p,{s,st,x,y,a,g:0,mv:0,sit:0,path:null,k0:0,u:0,v:1.15+Math.random()*.35,ph:Math.random()*6,slot:-1,spot:null,c:null,bus:null});L.push(p);return p;}
  function send(p,pts,st){const P=[[p.x,p.y]];for(const q of pts){const e=P[P.length-1];if(Math.hypot(q[0]-e[0],q[1]-e[1])>.05)P.push(q);}p.path=P;p.k0=0;p.u=0;p.st=st;p.sit=0;}
  const leave=p=>{if(p.spot){p.spot.p=null;p.spot=null;}},near=(w,x,y)=>{let b=0,bd=1e9;w.forEach((q,i)=>{const d=Math.hypot(q[0]-x,q[1]-y);if(d<bd){bd=d;b=i;}});return b;};
  const drop=i=>{const p=L[i];leave(p);if(p.slot>=0&&PEOPLE.free)PEOPLE.free(p);L[i]=L[L.length-1];L.pop();};
  // the waiting place nearest the front that is free; a seat now and then
  function take(p){const s=p.s,sit=Math.random()<.55;const q=s.q.find(q=>!q.p&&(!q.sit||sit))||s.q.find(q=>!q.p);if(!q)return false;q.p=p;p.spot=q;return true;}
  // returns false if nobody can come just now. In view nobody appears: whoever joins the queue was already walking past
  function enter(c,here){const s=c.s,far=!here&&s.w.length>=8,j0=far?(s.at>=8?0:s.w.length-1):0,watched=PEOPLE.shown(...(far?s.w[j0]:[s.x,s.y]));
    if(watched){if(!s.q.some(q=>!q.p))return true;const b=PEOPLE.lend(s.w);if(!b)return false;const p=b[0];Object.assign(p,{s,st:'in',x:p.q.x,y:p.q.y,a:p.q.a,g:1,mv:0,sit:0,path:null,k0:0,u:0,v:1.15+Math.random()*.35,spot:null,c,bus:null,after:null,up:0,jam:0});L.push(p);take(p);c.list.push(p);
      const q=p.spot,j=near(s.w,q.x,q.y),i=b[1];send(p,[...(i<=j?s.w.slice(i,j+1):s.w.slice(j,i+1).reverse()),[q.x,q.y]],'in');return true;}
    const p=add(s,'in',s.x,s.y,s.a);if(!take(p)){L.pop();return true;}p.c=c;c.list.push(p);const q=p.spot;p.g=1;
    if(here||s.w.length<8){p.x=q.x;p.y=q.y;stand(p);p.a=s.a+Math.PI;return true;}
    const j=near(s.w,q.x,q.y),back=s.at>=8,W=back?s.w.slice(0,j+1):s.w.slice(j).reverse(),o=(Math.random()-.5)*.3;p.x=W[0][0]+o;p.y=W[0][1]+o;p.a=Math.atan2(W[Math.min(2,W.length-1)][1]-p.y,W[Math.min(2,W.length-1)][0]-p.x);send(p,[...W.slice(1),[q.x,q.y]],'in');return true;}
  // at the end of the way out: on along the footpath with everybody else, or, where the model has none there, home once nobody is looking; until then they stroll up and down
  function leaveStop(p,i){if(p.q&&p.q.on&&PEOPLE.shown(p.q.x,p.q.y)){if(PEOPLE.adopt(p)){leave(p);L[i]=L[L.length-1];L.pop();return;}const s=p.s,j=near(s.w,p.x,p.y),W=j>s.w.length/2?s.w.slice(0,j).reverse():s.w.slice(j+1);if(W.length){p.v=.8;send(p,W,'away');if(p.path.length>1)return;}p.path=[[p.x,p.y],[p.x+.05,p.y]];p.k0=0;p.u=0;return;}drop(i);}
  function stand(p){p.st='wait';p.mv=0;p.path=null;p.sit=p.spot&&p.spot.sit?1:0;p.turn=(Math.random()-.5)*1.1;}
  function away(p){leave(p);const s=p.s,j=near(s.w,p.x,p.y),b=j,f=s.w.length-1-j,W=(b>=8||b>f)?s.w.slice(0,j+1).reverse():s.w.slice(j);p.c=p.bus=null;send(p,W,'away');}

  /* ---------- a bus at a stop ---------- */
  const doorAt=(v,k,SD=SIDE)=>{const c=Math.cos(v.ang),n=Math.sin(v.ang),d=DOOR[v.ty][k];if(v.ty==='art'){const u=d+2.1;return[v.jx+c*u+n*SD,v.jy+n*u-c*SD];}return[v.px+c*d+n*SD,v.py+n*d-c*SD];};
  const id=v=>v.key+'|'+v.nx,callOf=v=>calls.get(id(v)),stopOf=v=>S[v.trip.r[3][v.nx]];
  // where the middle of the bus should be when it stops, for the post at distance d along its route
  const target=(v,i)=>{const h=v.L/2+.5;return Math.max(h,Math.min(v.path.L-h,BUS.posts(v.trip.r)[i]-GAP-DOOR[v.ty][0]));};
  function load(v){if(v.load===undefined)v.load=v.trip.stn&&v.nx===0?0:Math.round((3+hash(v.trip.id,3)*(v.ty==='art'?34:22))*Math.min(1,rush));
    if(v.offAt!==v.nx){v.offAt=v.nx;const r=v.trip.r,i=v.nx,h=hash(v.trip.id,i+11);v.off=i===0&&v.trip.stn?0:last(v)?Math.min(22,v.load):Math.min(v.load,Math.floor(v.load*(inStn(stopOf(v).x,stopOf(v).y)?.6:.16)*h*1.4+.45*hash(v.trip.id,i+31)));}return v.load;}
  const last=v=>{const r=v.trip.r;return v.nx===r[1].length-1&&r[4]<=r[2][v.nx]+1;};
  // nobody waiting and nobody getting off: drive on, unless the bus is running early
  function pass(v,u){if(v.nx===0||last(v)||u<v.trip.r[2][v.nx]-30)return false;load(v);const c=callOf(v);return!v.off&&!(c&&(c.list.length||c.due.length));}
  /* Where a cycling lane runs between the kerb and the bus, people cross it to reach the doors. The strip beside the doors is booked like any other ground (LV in map/index.html):
     nobody steps out while a rider is in it, and riders wait behind it until everyone is across. */
  const walkers={ped:true,boom:true,v:0,s:0,L:3,W:3,wait:0,cl:[],zn:[],C:[0]},Z=[];
  const lane=s=>s.lane===undefined?(s.lane=CYC.R.some(o=>o.X.some((x,i)=>Math.hypot(x-s.x,o.Y[i]-s.y)<4.5))):s.lane;
  const inside=(z,p)=>{if(p.q&&p.q.on)p=p.q;const dx=p.x-z.x,dy=p.y-z.y;return Math.abs(dx*z.c+dy*z.s)<z.hl&&Math.abs(-dx*z.s+dy*z.c)<z.hw+.3;};
  function clearWay(v,s){if(!lane(s))return true;if(v.zone&&Z.includes(v.zone)){v.zone.seen=T;return true;}
    const a=doorAt(v,0),b=doorAt(v,1),c=Math.cos(v.ang),n=Math.sin(v.ang),o={v:walkers,x:(a[0]+b[0])/2+n*.62,y:(a[1]+b[1])/2-c*.62,c,s:n,z:0,k:0,t:0,hl:Math.hypot(a[0]-b[0],a[1]-b[1])/2+1.3,hw:.85,bus:v,seen:T};
    if(LV.taken(o,v))return false; // the bus's own booking does not count
    LV.hold(o);Z.push(o);v.zone=o;return true;}
  const open_=all=>{for(let i=Z.length-1;i>=0;i--){const z=Z[i];if(!all&&(T-z.seen<.3||L.some(p=>p.bus===z.bus&&(p.st==='on'||p.st==='off'||p.st==='step')||inside(z,p)&&p.st!=='wait')))continue;LV.drop(z);Z.splice(i,1);if(z.bus.zone===z)z.bus.zone=null;}};
  function serve(v,dt){ // called while the bus stands at a stop; true while people are still using the doors. Nobody steps on or off until they are fully open (v.dr = 1)
    load(v);const s=stopOf(v),c=callOf(v);s.bus=v;v.open=true;v.tick=(v.tick||0)-dt;let use=false;const cross=v.off>0||c&&c.list.length||v.zone&&L.some(p=>p.bus===v),way=!cross||clearWay(v,s);
    if(v.off>0){use=true;if(v.tick<=0&&v.dr>=1&&way){v.tick=.95+Math.random()*.35;v.off--;v.load--;const d=doorAt(v,1),o=doorAt(v,1,SIDE-IN),p=add(s,'off',o[0],o[1],v.ang-Math.PI/2);p.bus=v;p.g=p.up=1;const j=near(s.w,d[0],d[1]);
        const K=s.c.length&&Math.hypot(s.c[0][0]-d[0],s.c[0][1]-d[1])<6?[s.c[0]]:[s.w[j]];p.after=K[0]===s.c[0]?[...s.c.slice(1),...s.w.slice(0,near(s.w,...s.c[s.c.length-1])+1).reverse()]:null;send(p,[d,...K],'off');}}
    for(const p of L)if(p.bus===v&&(p.st==='off'||p.st==='on'||p.st==='step'))use=true;
    if(c){const w=c.list.filter(p=>p.st==='wait');if(c.list.some(p=>p.st==='in')&&v.hold<30)use=true;
      if(w.length){use=true;if(!v.off&&v.tick<=0&&v.dr>=1&&way){v.tick=1.15+Math.random()*.5;const d=doorAt(v,0),e=q=>Math.hypot(q.x-d[0],q.y-d[1]),p=w.sort((a,b)=>e(a)-e(b))[0],j=near(s.w,d[0],d[1]);leave(p);p.bus=v;c.list.splice(c.list.indexOf(p),1);send(p,[s.w[j],d],'on');}}}
    return use&&v.hold<(v.nx===0&&v.trip.stn?1e9:75);}
  const done=new Map();
  // the bus has gone, or is not coming: wait for the next one from this stop, if there is one soon
  function shut(k,c){calls.delete(k);done.set(k,T);let n=null;for(const q of calls.values())if(q.s===c.s&&q.t>c.t&&(!n||q.t<n.t))n=q;for(const p of c.list)if(n){p.c=n;n.list.push(p);}else away(p);}
  function go(v){v.open=false;const c=callOf(v);if(c)shut(id(v),c);}

  /* ---------- who turns up, and when ---------- */
  function plan(ms){const d0=Math.floor(ms/864e5)*864e5;hour=PEOPLE.hourOf(ms);rush=busy_(hour)*(/sat|sun/.test(PEOPLE.dayKind(ms))?.75:1)*PEOPLE.cap;S.forEach(s=>{if(s)s.bus=null;});
    for(const b of[0,1]){const D=d0-b*864e5,q=(ms-D)/1e3;for(const t of BUS.day(D)){if(t.t0>q+AHEAD||t.t1<q-60)continue;const r=t.r,n=r[1].length;
      for(let i=0;i<n;i++){const w=t.t0+r[2][i]-q;if(w<-20||w>AHEAD||(i===n-1&&r[4]<=r[2][i]+1))continue;const k=D+'|'+t.id+'|'+i;if(calls.has(k)||done.has(k))continue;
        const s=S[r[3][i]],m=rate(s),h=hash(t.id,i+101),N=Math.floor(m*(.35+1.3*h)+hash(t.id,i+211)),c={s,t:D+(t.t0+r[2][i])*1e3,key:D+'|'+t.id,i,list:[],due:[]};
        for(let j=0;j<N;j++)c.due.push(c.t-(28+410*Math.pow(hash(t.id*31+j,i+307),1.4))*1e3);c.due.sort((a,b)=>b-a);calls.set(k,c);}}}
    for(const[k,t]of done)if(T-t>900)done.delete(k);
    for(const[k,c]of calls){const v=BUSV.find(v=>v.key===c.key);
      if(v&&v.nx===c.i){const e=target(v,c.i)-v.s;if(e<90)c.s.bus=v;}
      if((v&&v.nx>c.i)||(!v&&ms>c.t+9e4)||ms>c.t+15e5||c.t>ms+2*AHEAD*1e3)shut(k,c);}
    S.forEach(s=>{if(s)s.n=0;});L.forEach(p=>{if(p.st==='wait')p.s.n++;});}
  const turn=(p,a,k)=>{const d=a-p.a;p.a+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,k);};
  function update(dt,ms){T+=dt;scan-=dt;if(scan<=0){scan=.5;plan(ms);}
    for(const c of calls.values())while(c.due.length&&c.due[c.due.length-1]<=ms){const t=c.due.pop();if(!enter(c,ms-t>2e4)&&ms<c.t){c.due.push(ms+4e3);c.due.sort((a,b)=>b-a);break;}}
    open_();
    for(let i=L.length-1;i>=0;i--){const p=L[i];
      if(p.st==='step'){if(p.q&&p.q.on&&p.q.lag>.35&&(p.jam=(p.jam||0)+dt)<8)continue;p.in+=dt;p.mv=IN;p.up=Math.min(1,p.in/.4);p.x+=p.ix*dt;p.y+=p.iy*dt;if(p.in>=1)drop(i);continue;} // through the door
      const lag=!p.q?0:p.q.on?p.q.lag:9;p.g=Math.min(1,p.g+dt/.6);
      if(p.st==='wait'){const s=p.s,v=s.bus;turn(p,p.sit?s.a+Math.PI/2:v?Math.atan2(v.py-p.y,v.px-p.x):s.a+Math.PI-.45+p.turn,dt*2.2);continue;}
      const a=p.path[p.k0],b=p.path[p.k0+1];if(!b){end(p,i);continue;}
      // held up by somebody else: wait for them, and do not step up to the door until they are really there
      if((lag>.6||lag>.2&&p.st==='on'&&p.k0===p.path.length-2&&p.u>.9*Math.hypot(b[0]-a[0],b[1]-a[1]))&&(p.jam=(p.jam||0)+dt)<14){p.mv=0;continue;}if(lag<.2)p.jam=0;
      const d=Math.hypot(b[0]-a[0],b[1]-a[1]);p.u+=p.v*dt;p.mv=p.v;const f=Math.min(1,p.u/d);p.up=p.st==='off'&&!p.k0?Math.min(1,(1-f)/.35):0;p.x=a[0]+(b[0]-a[0])*f;p.y=a[1]+(b[1]-a[1])*f;turn(p,Math.atan2(b[1]-a[1],b[0]-a[0]),dt*7);
      if(p.u>=d){p.u-=d;p.k0++;if(p.k0>=p.path.length-1)end(p,i);}}
    for(const p of L){p.q=SPACE.want(p,p.x,p.y,p.a,p.k,0,p.st==='step'?.2:.6);const v=p.bus||p.s.bus;p.q.no=v&&p.st!=='step'?beside(v):null;}}
  // nobody steps aside into the side of the bus
  const beside=v=>v.body||(v.body=(x,y)=>{const c=Math.cos(v.ang),n=Math.sin(v.ang),art=v.ty==='art',dx=x-(art?v.jx+c*5.8:v.px),dy=y-(art?v.jy+n*5.8:v.py);return Math.abs(dx*c+dy*n)<7.4&&Math.abs(-dx*n+dy*c)<1.62;});
  function end(p,i){if(p.st==='in')stand(p);else if(p.st==='on'){p.st='step';p.in=0;const o=doorAt(p.bus,0),q=doorAt(p.bus,0,SIDE-IN);p.ix=q[0]-o[0];p.iy=q[1]-o[1];p.a=Math.atan2(p.iy,p.ix);p.bus.load=(p.bus.load||0)+1;}else if(p.st==='off'){p.bus=null;if(p.after&&p.after.length)send(p,p.after,'away');else away(p);if(p.path.length<2)leaveStop(p,i);}else leaveStop(p,i);}
  function gone(v){for(const p of L)if(p.bus===v){if(p.st==='step')continue;away(p);if(p.path.length<2)p.path.push([p.x+.1,p.y]);}}
  function clear(){for(let i=L.length-1;i>=0;i--)drop(i);open_(true);calls.clear();done.clear();scan=0;}
  return{L,S,Z,DOOR,calls,target,pass,serve,go,gone,clear,update,get waiting(){let n=0;for(const p of L)if(p.st==='wait'||p.st==='in')n++;return n;}};
})();
