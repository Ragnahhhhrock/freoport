/* Parking: cars and trucks pull off the road into painted bays, people get out and walk away, and later somebody comes back, gets in, starts up and drives off. Shared by the 3D page and the map view.
   Where they park, and the ways in and out, come from parking-data.js (tools/parking/build-parking.js). How long anybody stays is an estimate, and much shorter than in real life, so that there is something to see.
   Nobody appears from nowhere: whoever parks was already driving past, and whoever gets out joins the people on the footpath (people.js). Whoever comes back is somebody who was already walking near by.
   A bay goes: empty > coming (on the road) > out (getting out) > walk (to the footpath) > parked > call (somebody turns back for the car) > back (walking to it) > in (getting in) > start > rev (backing out) > go (to the street) > empty.
   Only one of any two bays whose ways cross is in use at a time (busy()), so nobody in a car park ever has to back up for anybody else. On the footpath the car gives way: it books no ground a person is on (folk()), and people walk on to no ground it has booked (stop()).
   Check after any change: node tools/audit/parking.js */
const PARKING=(function(){
  const D=typeof PARKDATA==='undefined'?{spots:[],trucks:[]}:PARKDATA,S=[],rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
  const pairs=f=>{const o=[];for(let i=0;i<f.length;i+=2)o.push([f[i],f[i+1]]);return o;},len=P=>P.reduce((s,p,i)=>i?s+Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]):0,0);
  const SIDE={car:1.28,truck:2.1};           // metres from the middle line of the vehicle to somebody standing at its door
  const SEATS=[[.2,1],[.2,-1],[-.72,1],[-.72,-1]]; // driver (on the right), front passenger, and the two behind: metres ahead of the middle of the car, and which side
  const OPEN=.75,MOVE=1.5,SHUT=.65,GAP=1;   // seconds: a door opening, somebody getting in or out, a door closing, and between one person and the next
  const BACK=3.3;                           // how far behind the middle of the car people turn into the aisle
  let ready=false,T=0,scan=0;const near=(x,y)=>D.spots.some(s=>Math.hypot(s[0][0]-x,s[0][1]-y)<2.95);

  /* ---------- once the roads and footpaths are known ---------- */
  // the road a way in leaves, or a way out joins, and how far along it
  function join(p,q,wide){let b=null,bd=.35;for(const e of RT.E){if(e.dx*q[0]+e.dy*q[1]<(wide?.3:.6))continue;const a=RT.nodes[e.a],u=(p[0]-a[0])*e.dx+(p[1]-a[1])*e.dy;if(u<0||u>e.len)continue;const l=lanePt(e,u,0),d=Math.hypot(l[0]-p[0],l[1]-p[1]);if(d<bd){bd=d;b={e,u};}}return b;}
  const unit=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l];};
  function init(){ready=true;const big=LAYERS.road.filter(o=>o.c>1),onBig=(x,y)=>big.some(o=>{const w=(o.nw||RWID[o.c])/2;if(x<o.x0-w||x>o.x1+w||y<o.y0-w||y>o.y1+w)return false;const f=o.f;for(let k=0;k<f.length-2;k+=2){const dx=f[k+2]-f[k],dy=f[k+3]-f[k+1],t=clamp(((x-f[k])*dx+(y-f[k+1])*dy)/(dx*dx+dy*dy||1),0,1);if(Math.hypot(x-f[k]-dx*t,y-f[k+1]-dy*t)<w)return true;}return false;});
    // where along a path the vehicle's nose first reaches the street (out), or its tail is clear of it (in)
    const edge=(P,L,out)=>{const v={L:6,C:[],X:[],Y:[]};P.forEach((p,i)=>{v.X.push(p[0]);v.Y.push(p[1]);v.C.push(i?v.C[i-1]+Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]):0);});const n=v.C[v.C.length-1];
      if(out){for(let s=0;s<=n;s+=.25){const q=LV.at(v,s+L/2+.5);if(onBig(q[0],q[1]))return s;}return n-8;}for(let s=n;s>0;s-=.25){const q=LV.at(v,s-L/2);if(onBig(q[0],q[1]))return s;}return 0;};
    const W=[];PEOPLE.W.forEach((w,i)=>{if(!w.rail)for(let k=0;k<w.n;k++)W.push([...PEOPLE.mid(i,k),i,k]);});
    D.spots.forEach((d,i)=>{const I=pairs(d[1]),R=pairs(d[2]),O=pairs(d[3]),V=pairs(d[4]),a=join(I[0],unit(I[0],I[1])),b=join(O[O.length-1],unit(O[O.length-2],O[O.length-1])),e=V[V.length-1];if(!a||!b||b.e.cul!==undefined)return;let w=null,wd=2.5;for(const q of W){const l=Math.hypot(q[0]-e[0],q[1]-e[1]);if(l<wd){wd=l;w=q;}}if(!w)return;
      S.push({i,kind:'car',x:d[0][0],y:d[0][1],a:d[0][2],left:d[5],I,R,O,V,eI:a,eO:b,w:w[2],s:w[3],stop:edge(O,6.4,true),clear:edge(I,6.4,false)});});
    // trucks: one more road is needed at each end, as the way to the marshalling yard is not one of the container routes
    const at=(x,y)=>{let b=0,bd=1e9;RT.nodes.forEach((n,i)=>{const l=Math.hypot(n[0]-x,n[1]-y);if(l<bd){bd=l;b=i;}});return b;},north=RT.CR.find(r=>r.gen&&/North Quay/.test(r.name)&&r.p[r.p.length-1].to===at(474,-498)),south=RT.CR.find(r=>r.gen&&/High/.test(r.name)&&r.p[0].a===at(476,-889));
    D.trucks.forEach((d,i)=>{const I=pairs(d[1]),O=pairs(d[2]),V=pairs(d[3]),a=join(I[0],unit(I[0],I[1]),true),b=join(O[O.length-1],unit(O[O.length-2],O[O.length-1]));if(!a||!b||!north||!south)return;
      const k=north.p.findIndex(e=>e.to===at(473,-656)),p=north.p.slice(0,k+1);while(p.length<k+12&&p[p.length-1]!==a.e){const l=p[p.length-1],o=RT.adj[l.to].find(e=>e.on&&e.rb);if(!o)return;p.push(o);}if(k<0||p[p.length-1]!==a.e)return;
      S.push({i,kind:'truck',x:d[0][0],y:d[0][1],a:d[0][2],I,R:null,O,V,eI:a,eO:b,plan:p,go:south,stop:edge(O,11,true),clear:edge(I,11,false)});});
    // the streets that lead to each way in, and the next one to take from each, up to 1.2 km back
    for(const s of S){if(s.kind!=='car')continue;const e=s.eI.e,D_=new Map([[e,0]]),Q=[[0,e]];s.via=new Map([[e,null]]);while(Q.length){Q.sort((a,b)=>b[0]-a[0]);const[d,x]=Q.pop();if(d>D_.get(x)||d>1200)continue;for(const o of RT.inn[x.a]){if(!o.on||o.a===x.to)continue;if(x===e){const h=Math.abs(rtAng(o,e)),tf=h<.2?3:Math.min(e.len*.45,o.lane+e.lane+7);if(s.eI.u<Math.min(tf,e.len*.45)+.8)continue;}/* no room to turn in straight after the corner */const n=d+o.len;if(n<(D_.get(o)??1e9)){D_.set(o,n);s.via.set(o,x);Q.push([n,o]);}}}s.dist=D_;}
    // bays whose ways in, out or on foot come close to each other
    const pts=(P,st)=>{const o=[];for(let i=1;i<P.length;i++){const l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]),n=Math.max(1,Math.ceil(l/st));for(let k=0;k<n;k++)o.push([P[i-1][0]+(P[i][0]-P[i-1][0])*k/n,P[i-1][1]+(P[i][1]-P[i-1][1])*k/n]);}return o;};
    for(const s of S){s.car=s.kind==='car'?[...pts(s.I,2),...pts(s.R,2),...pts(s.O,2)]:[...pts(s.I,3),...pts(s.O,3)];s.foot=s.kind==='car'?pts(s.V,2):[];const A=[...s.car,...s.foot];s.box=[Math.min(...A.map(p=>p[0])),Math.min(...A.map(p=>p[1])),Math.max(...A.map(p=>p[0])),Math.max(...A.map(p=>p[1]))];}
    const meet=(A,B,r)=>A.some(p=>B.some(q=>(p[0]-q[0])**2+(p[1]-q[1])**2<r*r));
    for(const s of S)s.with=S.filter(o=>o!==s&&s.box[0]<o.box[2]+5&&o.box[0]<s.box[2]+5&&s.box[1]<o.box[3]+5&&o.box[1]<s.box[3]+5&&(meet(s.car,o.car,4.2)||meet(s.car,o.foot,3.4)||meet(s.foot,o.car,3.4)));
    for(const s of S){s.dr=[0,0,0,0];s.grp=[];s.v=null;s.st='empty';s.t=rnd(0,40);delete s.car;delete s.foot;}
    // some are already parked when the page opens
    const h=((simDate().getTime()/36e5)+8)%24,full=h>7&&h<21?.72:h>=21||h<1?.4:.15;for(const s of S)if(Math.random()<(s.kind==='truck'?.67:full)){s.v=parked(s,make(s));s.st='parked';s.t=rnd(0,1)**1.3*(s.kind==='truck'?260:700);}}

  /* ---------- vehicles ---------- */
  function make(s){if(s.kind==='truck'){let t;do t=rtOther();while(t.t!=='truck');return t;}let t;do t=rtPick();while(t.t==='moto'||!fits(s,t));return t;}
  const fits=(s,v)=>s.kind==='truck'?v.t==='truck':v.t==='car'||v.t==='van';
  const parked=(s,ty)=>Object.assign({road:true,k:1,v:0,z:0,seed:Math.random(),cl:[],zn:[],H:[],sg:[]},ty,{x:s.x,y:s.y,px:s.x,py:s.y,ang:s.a,a:s.a,hx:Math.cos(s.a),hy:Math.sin(s.a),on:false,brake:false,lot:0,pk:null,at:s});
  const busy=s=>s.with.some(o=>o.st!=='empty'&&o.st!=='parked'&&(o.st!=='call'||o.by));
  // how fast to drive each stretch: walking pace into the bay, slower the tighter the bend
  const pace=(P,top,ends)=>{const n=P.length,C=[0];for(let i=1;i<n;i++)C.push(C[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],u=unit(a,p),v=unit(p,b),t=i&&i<n-1?Math.acos(clamp(u[0]*v[0]+u[1]*v[1],-1,1)):0,r=t>.02?Math.max(3,Math.hypot(b[0]-a[0],b[1]-a[1])/2/t):99;return Math.max(1.6,Math.min(top,Math.sqrt(1.9*r),ends?1.6+Math.sqrt(Math.max(0,C[n-1]-C[i]-1.5)*1.6):99));});};
  const hold=(v,s)=>{v.limAt=q=>{LV.at(v,q);return Math.max(v.V[v.ai],0)*(v.free?Math.min(1,v.spd*v.k):1);};};
  /* indicators: v.pw lists the bends of the way in or out, [from, to, side]. On the street the signal starts as early as for any other turn, in the car park a car's length or two before */
  function bends(v,from,to){const L=[],hd=s=>{const a=LV.at(v,s-.6),b=LV.at(v,s+.6);return Math.atan2(b[1]-a[1],b[0]-a[0]);},wr=a=>Math.atan2(Math.sin(a),Math.cos(a));let z=null;for(let s=from;s<=to;s+=1){const t=wr(hd(s+4)-hd(s-4)),k=Math.abs(t)>.55?Math.sign(t):0;if(z&&z[2]===k&&k)z[1]=s+2;else if(k)L.push(z=[s-1,s+2,k]);else z=null;}return L;}
  function wink(v){if(!v.pw)return rtWink(v);if(v.pw.end<v.s){v.pw=null;return rtWink(v);}const f=v.s+v.L/2,z=v.pw.find(z=>v.s<z[1]);if(v.pk&&v.pk.out===undefined&&v.s<v.pk.s0-14){const o=rtWink(v);if(o)return o;}/* another turn comes first */
    return z&&z[0]-f<(z===v.pw[0]&&v.pk&&v.pk.out===undefined?winkLead(v.pk.s.eI.e.sp):18)?z[2]:0;}
  /* A driver on the road decides to turn in: the road ahead ends at the way into the bay. rtRoute() in map/index.html calls lay() when it gets there. */
  function lay(v){const s=v.pk.s,P=s.I,L=pace(P,s.kind==='truck'?6:4.6,true),e=s.eI.e,c0=v.C[v.C.length-1];
    const d=unit(P[0],P[1]),q=P[Math.min(P.length-1,14)],right=e.dx*(q[1]-P[0][1])-e.dy*(q[0]-P[0][0])>1&&!e.one;
    P.forEach((p,i)=>rtPut(v,p[0],p[1],L[i]));v.pk.s0=c0;v.pk.in=c0+s.clear;v.done=true;v.end=v.C[v.C.length-1];v.pw=bends(v,c0-2,v.end-1);v.pw.end=1e9;
    if(right){v.sg.push([c0+1.4,'stop','give']);v.H.push([c0+2,c0+s.clear]);}} // across the traffic coming the other way
  function turnIn(s){ // somebody already on the road near by, whose way is not laid as far as the turn yet: they change their mind and head for this bay
    let best=null,bd=1500;for(const v of RTV){if(v.pk||v.plan||v.lot||v.dead||v.done||v.ricky||!fits(s,v)||v.L>7.3)continue;for(let i=v.qi+1;i<v.q.length;i++){const q=v.q[i],k=s.dist.get(q.e);if(k===undefined)continue;const d=q.d-v.q[0].d+k;if(d<bd){bd=d;best=[v,i];}break;}}
    if(!best)return false;const[v,i]=best;v.q.length=i+1;for(let k=i;k>=0&&v.q[k].d>v.q[i].d-30;k--)delete v.q[k].t;for(let e=s.via.get(v.q[i].e);e;e=s.via.get(e)){const l=v.q[v.q.length-1];v.q.push({e,d:l.d+l.e.len});rtGate(v,v.q[v.q.length-1]);}v.qx=true;v.pk={s,q:v.q[v.q.length-1]};s.v=v;s.t=0;return true;}
  function sendTruck(s){const p=s.plan,e=p[0],v=Object.assign({road:true,ln:0,k:rnd(.92,1.05),wait:0,z:0,dead:false,hid:false,seed:Math.random(),X:[],Y:[],C:[],V:[],H:[],sg:[],es:[[0,e]],le:e,u:0,acc:5,B:11,plan:p,pi:0,cr:{name:'to the truck marshalling area',gen:1},spd:.88,hv:1,...rtPath(e)},make(s));
    v.free=true;hold(v);v.pk={s,q:null,e:s.eI.e};rtSetOff(v,v.L/2);v.v=3;if(!LV.start(v,v.L/2))return false;LV.go(v,0,0);rtPlace(v);RTV.push(v);s.v=v;return true;}
  const due=v=>v.pk&&v.q[v.qi]&&(v.pk.q?v.q[v.qi]===v.pk.q:v.q[v.qi].e===v.pk.e&&v.qi===v.q.length-1&&v.pi>=v.plan.length-1);
  function cancel(v){const s=v.pk.s;v.pk=null;v.qx=false;if(s.v===v){s.v=null;s.st='empty';s.t=rnd(3,12);}}
  // the vehicle has stopped in its bay (called by the traffic loop as it takes it off the road)
  function arrive(v){const s=v.pk.s;s.v=Object.assign(v,{dead:false,lot:0,at:s,v:0,brake:false,slow:null,ls:[],q:[],pw:null,ind:0,wks:0,tk:null,li:null});v.pk=null;LV.free(v);s.st='out';s.t=0;s.dr=[0,0,0,0];
    const n=s.kind==='truck'?1:Math.random()<.46?1:Math.random()<.68||/^ute[HT]/.test(v.m)||v.t==='van'?2:Math.random()<.6?3:4,seats=n===1?[0]:n===2?[0,1]:n===3?[0,1,s.left?3:2]:[0,1,2,3];s.on=1.4;
    const h=PEOPLE.hourOf(PEOPLE.now()),late=h>19||h<5;s.grp=seats.filter(k=>s.left||SEATS[k][1]>0||s.kind==='truck').map((k,i)=>{const p=PEOPLE.look(late);if(k>1&&Math.random()<.5)p.k=rnd(.62,.8);if(s.kind==='truck'){p.sh='#d7e23a';p.tr='#e9ecee';p.pt='#26364f';}Object.assign(p,{slot:-1,ph:Math.random()*6,seat:k,t0:1.5+i*GAP,io:1,d:0,q:null});p.path=way(s,k);return p;});}
  // from a door to the footpath
  function door(s,k){const[u0,e]=s.kind==='truck'?[2.6,1]/* behind the door, clear of its swing */:SEATS[k],u=s.v&&s.v.t==='van'?1.3:u0,c=Math.cos(s.a),n=Math.sin(s.a),v=e*SIDE[s.kind];return[s.x+c*u-n*v,s.y+n*u+c*v,SIDE[s.kind]];}
  function way(s,k){if(s.kind==='truck')return line([door(s,0).slice(0,2),...s.V.slice(1)]);const c=Math.cos(s.a),n=Math.sin(s.a),v=SEATS[k][1]*SIDE.car;return line([door(s,k).slice(0,2),[s.x-c*BACK-n*v,s.y-n*BACK+c*v],...(v>0?s.V.slice(1):s.V)]);}
  const line=P=>{const C=[0];for(let i=1;i<P.length;i++)C.push(C[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return{P,C,L:C[C.length-1]};};
  const along=(w,d)=>{const{P,C}=w;let i=1;while(i<P.length-1&&d>C[i])i++;const f=clamp((d-C[i-1])/((C[i]-C[i-1])||1),0,1),a=P[i-1],b=P[i];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0])];};

  /* ---------- driving off ---------- */
  function backOut(s){const v=s.v,P=s.R;Object.assign(v,{X:P.map(p=>p[0]),Y:P.map(p=>p[1]),C:[0],V:pace(P,1.8,false),H:[],sg:[],es:[],rev:true,done:true,free:false,wait:0,v:0,acc:1.6,B:6,spd:1,k:1,retry:0,by:null,gv:null,sn:[],q:[],ls:[]});for(let i=1;i<P.length;i++)v.C.push(v.C[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));v.end=v.C[P.length-1];v.rl=0;hold(v);v.pk={s,s0:-9,in:-9};if(!LV.start(v,0)){LV.free(v);v.pk=null;return false;}return true;}
  function driveOff(s){const v=s.v,P=s.O,e=s.eO.e,u=s.eO.u,tr=s.kind==='truck',L=pace(P,tr?6:4.8,false),C=[0];for(let i=1;i<P.length;i++)C.push(C[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const n=C[C.length-1],rl=v.rl||0,was={...v},old=v.cl;v.cl=[];LV.free(v);v.cl=[];
    Object.assign(v,{rev:false,ln:0,wait:0,z:0,dead:false,hid:false,X:P.map(p=>p[0]),Y:P.map(p=>p[1]),C,V:L,H:[],sg:[],es:[[n,e]],le:e,u,acc:tr?2.6:3.4,B:11,...rtPath(e),v:0,hv:tr?1:0,k:rnd(.88,1),spd:tr?.88:1,done:false,retry:0,by:null,gv:null,okS:undefined,rk:1e9,slow:null,lot:n,rl,end:1e9,trimAt:0,free:true,still:0,lq:.4,qL:null,plan:undefined,pi:undefined});
    if(tr){v.plan=s.go.p;v.pi=0;v.cr=s.go;}rtGate(v,v.q[0]);v.sg.push([s.stop,'stop']);v.H.push([s.stop+.6,n+6]);hold(v);v.pk={s,s0:-9,out:n};rtRoute(v,n+160);v.pw=bends(v,1,n+4);v.pw.end=n+6;v.ind=0;v.tk=null;v.li=null;v.wks=0;v.rbs=0;if(!LV.start(v,0)){for(const k in v)if(!(k in was))delete v[k];Object.assign(v,was);return false;}old.forEach(LV.drop);LV.go(v,0,0);rtPlace(v);RTV.push(v);return true;}

  /* ---------- the car and people on foot ---------- */
  const inLot=v=>v.s<v.lot||!!v.pk&&v.pk.s0!==undefined&&v.s>v.pk.s0-1;
  // somebody on foot on the ground o? Only asked off the street: there people crossing are handled by the traffic itself
  function folk(v,o,m=.42){const p=v.pk;if(!p||p.s0===undefined)return false;if(o.k!==undefined&&(p.out!==undefined?o.k*2>p.out-2:o.k*2<p.s0-2))return false;if(o.k===undefined&&!inLot(v))return false;
    for(const q of SPACE.list){if(!q.on||q.l)continue;const x=q.x-o.x,y=q.y-o.y;if(x*x+y*y>144)continue;if(Math.abs(x*o.c+y*o.s)<o.hl+m&&Math.abs(-x*o.s+y*o.c)<o.hw+m)return true;}return false;}
  /* nobody ever walks into a vehicle that is parked, parking or leaving: personal-space.js asks this of every step. Half the length and width, with room for half a person */
  const B=[];function bodies(){B.length=0;for(const s of S){const v=s.v;if(!v||v.px===undefined||s.st==='coming'&&!(v.pk&&v.pk.s0!==undefined&&v.s>v.pk.s0-6))continue;const k=(.9+.1*size(v))/.9,t=v.t==='truck',u=v.m.startsWith('ute');B.push([v.px,v.py,Math.cos(v.ang),Math.sin(v.ang),t?4.75:(u?2.8:v.t==='van'?2.65:2.52)*k+.25,t?1.6:1*k+.24]);}}
  const body=(x,y)=>{for(const b of B){const X=x-b[0],Y=y-b[1];if(X>6||X<-6||Y>6||Y<-6)continue;if(Math.abs(X*b[2]+Y*b[3])<b[4]&&Math.abs(-X*b[3]+Y*b[2])<b[5])return true;}return false;};
  const act=[],ahead={},nose=(v,b)=>{ahead.x=b.x+b.c*.8;ahead.y=b.y+b.s*.8;ahead.c=b.c;ahead.s=b.s;ahead.hl=b.hl+.8;ahead.hw=b.hw;return folk(v,ahead,.34);}; // somebody touching the vehicle, or close in front of it
  // should this group on the footpath wait? True if the ground a step ahead is booked by a car on its way in or out, and they are not on it already
  function stop(g){if(!act.length)return false;for(const v of act){if(Math.abs(v.x-g.x)>14||Math.abs(v.y-g.y)>14)continue;const let_=v.v<.05&&v.why==='P'&&v.wait>1,on=(x,y,m)=>{for(const L of let_?[v.bd]:[v.cl,v.zn])for(const o of L){const a=x-o.x,b=y-o.y;if(Math.abs(a*o.c+b*o.s)<o.hl+m&&Math.abs(-a*o.s+b*o.c)<o.hw+m)return true;}return false;};
      const c=Math.cos(g.a),n=Math.sin(g.a),r=.3+.33*(g.L?g.mem.length-1:g.mem.length>1);if((on(g.x+c*.9,g.y+n*.9,r)||on(g.x+c*1.5,g.y+n*1.5,r))&&!on(g.x,g.y,.15)){
        if(let_){if(!(T-g.seenCar<1))g.metCar=T;g.seenCar=T;if(T-g.metCar>3&&!(g.L&&g.L.on&&g.L.l.road)){g.metCar=T;g.dir=-g.dir;if(g.park){g.park=null;g.life=g.age+90;}}} // it has stopped to let them by, but stands right in their way: they turn back
        return true;}}return false;}

  /* ---------- once a tick: vehicles and timers ---------- */
  const leave=(s,p)=>{if(p.slot>=0&&PEOPLE.free)PEOPLE.free(p);p.q=null;};
  function step(dt){if(!RT.spawn.length||typeof PEOPLE==='undefined')return;if(!ready)init();T+=dt;scan-=dt;const look=scan<=0;if(look)scan=.5;act.length=0;if(star&&T>star.t)star=null;if(star&&(star.s.st==='parked'||star.s.st==='empty'))star.s.t=Math.min(star.s.t,3);
    for(const s of S){const v=s.v;s.t+=s.st==='empty'||s.st==='parked'?-dt:dt;if(v&&s.on>0&&s.st!=='start'&&s.st!=='rev'&&s.st!=='go'&&s.st!=='coming')s.on-=dt;if(v&&s.st!=='coming'&&s.st!=='go')v.on=s.on>0;
      switch(s.st){
      case'empty':if(look&&s.t<=0&&!aside(s)&&!busy(s)&&!s.with.some(o=>o.st==='call'&&o.t>50)&&(s.kind==='truck'?sendTruck(s):turnIn(s))){s.st='coming';s.t=0;}break;
      case'coming':if(v.pk&&v.pk.q&&!v.q.includes(v.pk.q))cancel(v);else if(v.dead&&!v.home||!RTV.includes(v)){s.v=null;s.st='empty';s.t=rnd(3,12);}else if(v.pk&&v.pk.s0!==undefined&&v.s>v.pk.s0-12)act.push(v);break;
      case'parked':if(s.t<=0){s.st='call';s.t=0;}break;
      case'call':if(aside(s)&&!s.by)break;if(s.kind==='truck'){if(!busy(s))back(s,[driver()]);break;}if(s.by&&(!PEOPLE.L.includes(s.by)||s.by.park!==s))s.by=null;if(!s.by&&look&&!busy(s))s.by=PEOPLE.call(s,s.t>(seen(s)?2:25));if(s.t>400&&s.by){s.by.park=null;s.by=null;s.t=0;}break;
      case'start':if(s.t>2.4&&(s.t*4|0)!==((s.t-dt)*4|0)&&!SPACE.list.some(q=>q.on&&!q.l&&Math.hypot(q.x-v.x,q.y-v.y)<4)){if(s.R){if(backOut(s)){s.st='rev';s.t=0;}}else if(driveOff(s)){s.st='go';s.t=0;}}if(v)v.brake=s.t>.9;break;
      case'rev':act.push(v);if(s.gap===undefined){if(LV.go(v,dt,1.8)){s.gap=.9;v.rl=v.end;}v.px=v.x;v.py=v.y;v.ang=v.a;}else if((s.gap-=dt)<=0){if(driveOff(s)){s.gap=undefined;s.st='go';s.t=0;}else s.gap=.5;}break;
      case'go':if(v.s<v.lot-1&&!v.dead)act.push(v);else{v.pk=null;v.lot=0;v.at=null;v.rl=undefined;v.szd=v.s;s.v=null;s.st='empty';s.t=rnd(8,s.kind==='truck'?40:90);s.dr=[0,0,0,0];}break;}}}
  /* the bay a camera is watching (parkView() in 3d/director.js, every picture): there things happen sooner, and nobody else in that car park gets in the way */
  let star=null;const watch=s=>{star={s,t:T+1.5};},seen=s=>star&&star.s===s,aside=s=>star&&star.s!==s&&star.s.with.includes(s);
  const worth=()=>{const C=S.filter(s=>s.kind==='car'),N=C.filter(s=>len(s.V)<32),L=N.length>4?N:C,k={back:0,in:0,out:0,walk:3,start:1};return L.map(s=>[k[s.st]!==undefined?k[s.st]+Math.random():(s.st==='parked'&&!busy(s)?5:s.st==='call'&&!busy(s)?4:9)+Math.random(),s]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])[0];};
  const driver=()=>{const p=PEOPLE.look(false);Object.assign(p,{sh:'#d7e23a',tr:'#e9ecee',pt:'#26364f',slot:-1,ph:0,fresh:true});return p;};
  /* the group has reached the way to its car (called from PEOPLE.walk). They wait there while another car is moving in the car park */
  function here(g){const s=g.park;if(busy(s))return false;back(s,g.mem);return true;}
  function back(s,mem){s.by=null;s.st='back';s.t=0;s.grp=mem.map((p,i)=>{const k=s.kind==='truck'?0:mem.length===3&&i===2?(s.left?3:2):i;p.seat=k;p.path=way(s,k);p.d=p.path.L+i*.75;p.at=p.q&&p.q.on?[p.q.x,p.q.y,p.q.a]:null;p.io=0;p.t0=-1;p.held=0;return p;});}
  const seats=s=>!s.left?1:s.v&&(/^ute[HT]/.test(s.v.m)||s.v.t==='van')?2:4; // how many can get in

  /* ---------- once a tick: people getting out, walking and getting in ---------- */
  // people stepping aside in a car park keep off the cars standing there
  const cars=(x,y)=>S.some(s=>{if(!s.v||s.st==='coming'||s.st==='go'||s.st==='rev')return false;const X=x-s.x,Y=y-s.y;if(X*X+Y*Y>36)return false;const c=Math.cos(s.a),n=Math.sin(s.a),k=s.kind==='truck';return Math.abs(X*c+Y*n)<(k?4.8:2.85)&&Math.abs(-X*n+Y*c)<(k?1.6:1.2);});
  function crowd(dt){if(!ready)return;bodies();for(const q of SPACE.list)if(!q.l&&!q.car)q.car=body;for(const s of S){if(!s.grp.length)continue;const c=Math.cos(s.a),n=Math.sin(s.a),out=s.st==='out'||s.st==='walk';let all=true;const DR=[0,0,0,0],n_=s.grp.length;
      s.grp.forEach((p,i)=>{const w=p.path,tr=s.kind==='truck',after=tr?.15:.95,late=tr?.75:0,e=tr?1:SEATS[p.seat][1],in_=s.a-e*Math.PI/2;let x,y,a; // in_: facing the car
        if(out){const t=s.t-p.t0;if(t>0)DR[p.seat]=Math.max(DR[p.seat],t<OPEN+MOVE+after?Math.min(1,t/OPEN):Math.max(0,1-(t-OPEN-MOVE-after)/SHUT));p.io=clamp(1-(t-OPEN*.8)/MOVE,0,1);
          if(t<OPEN*.4){all=false;return;}const to=w.L-i*.75,st=p.io>0||tr&&t<OPEN+MOVE+after+SHUT/* a truck driver walks round the front, so shuts the door first */||(p.q&&p.q.lag>.7&&(p.held=(p.held||0)+dt)<12);if(!st){p.held=0;p.d=Math.min(to,p.d+(1.18+.08*(p.seat%2))*dt*(p.k<.85?.96:1));}if(p.d<to-.02)all=false;[x,y,a]=along(w,p.d);if(p.d<.01)a=in_+Math.PI;}
        else{const t=p.t0<0?-1:s.t-p.t0;if(p.t0<0){const lag=p.at?p.d<=w.L:p.q?p.q.lag>.7&&(p.held+=dt)<12:false;if(!lag){p.held=0;p.d-=1.22*dt;}if(p.d<=.01){p.d=0;p.t0=s.t;}all=false;}else{p.io=clamp((t-.35-late)/MOVE,0,1);if(t<.35+late+MOVE+SHUT+.1)all=false;}
          if(p.t0>=0)DR[p.seat]=Math.max(DR[p.seat],t<.35+late+MOVE*.86?Math.min(1,tr?t/OPEN:1):Math.max(0,1-(t-.35-late-MOVE*.86)/SHUT));else if(!tr&&p.d<1.5)DR[p.seat]=Math.max(DR[p.seat],clamp((1.5-p.d)/1.1,0,1));
          [x,y,a]=along(w,Math.min(w.L,p.d));a+=Math.PI;if(p.at){const l=Math.hypot(x-p.at[0],y-p.at[1]),k=Math.min(1,1.3*dt/(l||1));p.at=l<.05?null:[p.at[0]+(x-p.at[0])*k,p.at[1]+(y-p.at[1])*k];if(p.at)[x,y]=p.at;}/* from where they were on the footpath */if(p.d<.35)a=in_;if(p.io>.75){p.q=null;p.gone=true;return;}}
        p.gone=false;p.q=SPACE.want(p,x,y,a,p.k,0,.7);p.q.no=cars;});
      for(let k=0;k<4;k++)s.dr[k]=DR[k];
      if(s.st==='out'&&s.grp.every(p=>p.d>1.5))s.st='walk';
      if(all&&(s.st==='walk'||s.st==='out')){const g=s.grp;s.grp=[];s.st='parked';if(s.kind==='truck'){g.forEach(p=>leave(s,p));s.t=rnd(120,360);}else{PEOPLE.join(g,s.w,s.s);s.t=rnd(180,800);}s.dr=[0,0,0,0];}
      else if(s.st==='back'){if(s.grp.some(p=>p.d<9)&&!s.lit){s.lit=true;s.on=1.3;s.blip=T;}if(s.grp.some(p=>p.t0>=0))s.st='in';}
      if(s.st==='in'&&all){s.grp.forEach(p=>leave(s,p));s.grp=[];s.st='start';s.t=0;s.on=1;s.lit=false;s.dr=[0,0,0,0];s.v.on=true;}}}
  return{S,wink,off:v=>inLot(v)||!!v.pk&&v.pk.s0!==undefined&&v.s>v.pk.s0-v.L||v.s<v.szd+v.L,/* turning in or out, for the audits */watch,worth,door,side:(s,p)=>s.kind==='truck'?1:SEATS[p.seat][1],keep:near,nose,step,crowd,lay,due,cancel,arrive,inLot,folk,stop,here,seats,near,get T(){return T;},
    truckBay:(x,y)=>D.trucks.some(t=>{for(let i=0;i<t[4].length;i+=2)if(Math.hypot(t[4][i]-x,t[4][i+1]-y)<1)return true;return false;}),
    // every parked, arriving or departing vehicle that the traffic list does not hold
    get still(){return S.filter(s=>s.v&&s.st!=='coming'&&s.st!=='go').map(s=>s.v);},
    // 1 on the road, 0 in the bay: cars in bays are drawn true to size, those on the road a little larger
    size};
  function size(v){if(v.at&&v.at.v===v&&v.at.st!=='go'&&v.at.st!=='coming')return v.at.st==='rev'?Math.min(1,(v.s||0)/24):0;if(v.pk&&v.pk.s0!==undefined&&v.pk.out===undefined)return clamp((v.end-v.s)/24,0,1);if(v.rl!==undefined)return clamp((v.rl+v.s)/24,0,1);return 1;}
})();
