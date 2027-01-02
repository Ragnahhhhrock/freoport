/* People in Fremantle: how many are out, where they walk, who is sitting outside, and match days at Fremantle Oval. Shared by the 3D page and the map view.
   Needs people-data.js (where people can walk) and, once running, the page's own LV (road space), busNow (clock), TRAINS (public holidays) and env (weather).
   Numbers and busy times are estimates: weekends peak around lunch and early afternoon, and the bars fill on Friday and Saturday nights. Nothing here is counted or live.
   Fixtures: WA Football, read 29 Dec 2026. League https://wafootball.com.au/news/grand-final-re-match-and-historic-double-headers-in-2027/
   WAFLW https://wafootball.com.au/news/2027-atco-waflw-fixtures-revealed/ (its list gives round 1 as Saturday 26 March; its text and the club site say 27 March, which is the Saturday).
   Scores are never shown, because the play is made up. To add a season, add lines to FIX. */
const PEOPLE=(function(){
  const FIX=[ // date, first bounce (Perth), competition, visitors. South Fremantle are at home in all of them.
    ['2027-03-27','12:10','WAFLW','East Fremantle'],['2027-04-04','12:10','WAFLW','Subiaco'],['2027-04-10','13:00','WAFL','West Coast'],['2027-04-17','13:20','WAFL','East Fremantle'],
    ['2027-04-18','12:10','WAFLW','Perth'],['2027-05-08','14:10','WAFL','Perth'],['2027-05-22','14:10','WAFL','East Perth'],['2027-05-29','12:10','WAFLW','Swan Districts'],
    ['2027-06-12','12:10','WAFLW','West Perth'],['2027-06-13','14:10','WAFL','West Perth'],['2027-06-27','12:10','WAFLW','East Perth'],['2027-07-10','13:10','WAFL','Claremont'],
    ['2027-07-10','16:00','WAFLW','Claremont'],['2027-07-17','13:10','WAFL','Peel Thunder'],['2027-07-17','16:00','WAFLW','Peel Thunder'],['2027-07-31','14:10','WAFL','Swan Districts'],['2027-08-14','14:10','WAFL','Subiaco']
  ].map(f=>({d:f[0],hm:f[1],comp:f[2],away:f[3],t:Date.parse(f[0]+'T'+f[1]+':00Z')})); // t: Perth wall clock, as if it were UTC, like busNow
  const KIT={'South Fremantle':['#d6202a','#ffffff','#ffffff'],'East Fremantle':['#1f56a8','#ffffff','#1f56a8'],Subiaco:['#7a1f2e','#f0b323','#7a1f2e'],'West Coast':['#1b3f94','#f2b81c','#1b3f94'],Perth:['#c8202c','#16181b','#16181b'],
    'East Perth':['#1f4fb0','#16181b','#16181b'],'Swan Districts':['#17191c','#ffffff','#17191c'],'West Perth':['#1d2f63','#c8202c','#1d2f63'],Claremont:['#1b2a55','#e9b52b','#1b2a55'],'Peel Thunder':['#16355f','#1fa3a0','#16355f']}; // guernsey, its stripe, shorts: simplified
  /* minutes from the first bounce: [end, what is happening]. Breaks are standard; quarter lengths include typical time on. */
  const PH={WAFL:[[31,1],[37,'Quarter time'],[68,2],[88,'Half time'],[119,3],[125,'Three-quarter time'],[156,4]],WAFLW:[[21,1],[27,'Quarter time'],[48,2],[63,'Half time'],[84,3],[90,'Three-quarter time'],[111,4]]};
  const HM=h=>{const m=Math.round(h*60);return((m/60|0)%12||12)+':'+String(m%60).padStart(2,'0')+(m/60%24<12?' am':' pm');};
  const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const when=f=>{const d=new Date(f.t);return DN[d.getUTCDay()]+' '+d.getUTCDate()+' '+MN[d.getUTCMonth()]+(d.getUTCFullYear()===new Date(now()).getUTCFullYear()?'':' '+d.getUTCFullYear())+', '+HM(d.getUTCHours()+d.getUTCMinutes()/60);};

  /* ---------- clock: the page's own, or the same time of day on a match date while a match is being previewed ---------- */
  let preview=null;const DAY=864e5,base=()=>typeof busNow==='function'?busNow():Date.now()+288e5;
  const now=()=>{const t=base();return preview?Date.parse(preview.d+'T00:00:00Z')+((t%DAY)+DAY)%DAY:t;};
  /* kind of day: week, fri, sat, sun (public holidays count as sun). The day runs to 5 am, so Friday night belongs to Friday. */
  const dayKind=ms=>TRAINS.kind(Math.floor((ms-18e6)/DAY)),hourOf=ms=>{const h=((ms%DAY)+DAY)%DAY/36e5;return h<5?h+24:h;};
  const curve=(p,h)=>{for(let i=1;i<p.length;i++)if(h<=p[i][0]){const a=p[i-1],b=p[i];return a[1]+(b[1]-a[1])*Math.max(0,(h-a[0])/(b[0]-a[0]));}return p[p.length-1][1];};
  // people on foot across the centre: out by day (shops, cafés, sights), then out for the evening
  const WE=[[5,8],[7,90],[9,300],[11,640],[12.25,880],[14,900],[15,760],[16.5,520],[18,290],[20,110],[22,40],[24,10],[29,3]];
  const DAYC={week:[[5,8],[7,90],[8.5,190],[10,260],[12.5,430],[14,330],[16,300],[17.5,260],[19,120],[21,40],[23,10],[29,3]],fri:[[5,8],[7,90],[8.5,200],[10,300],[12.5,500],[14,400],[16,380],[17.5,320],[19,170],[21,60],[23,15],[29,3]],sat:WE,sun:WE};
  const NIGHTC={week:[[5,0],[16,20],[18,110],[19.5,170],[21,120],[22.5,60],[24,20],[26,3],[29,0]],fri:[[5,0],[15.5,30],[18,230],[20,390],[22,430],[24,340],[25,220],[26.5,90],[28,20],[29,4]],
    sat:[[5,0],[15,60],[18,260],[20,420],[22,470],[24,380],[25,250],[26.5,100],[28,20],[29,4]],sun:[[5,0],[14,60],[17,260],[19,240],[21,130],[23,40],[25,8],[29,0]]};
  const MKT={fri:[8,20],sat:[8,18],sun:[8,18]}; // Fremantle Markets opening hours, Friday to Sunday; public holidays too

  /* ---------- where people can walk ---------- */
  const W=WALKS.w.map(a=>{const p=[];for(let i=0;i<a.length;i+=4)p.push([a[i]/10,a[i+1]/10,a[i+2]/10,a[i+3]/10]);const q=p[1],r=p[0],mx=(q[0]+q[2]-r[0]-r[2])/2,my=(q[1]+q[3]-r[1]-r[3])/2;return{p,n:p.length,left:(r[2]-r[0])*my-(r[3]-r[1])*mx>0?1:0,at:new Map()};}); // left: the second edge is on the left going forwards
  const cum=[[],[],[],[]],ref=[];WALKS.d.forEach((a,i)=>{let k=0;for(let j=0;j<a.length;j+=5)for(let c=0;c<a[j];c++){for(let q=0;q<4;q++)cum[q].push((cum[q].length?cum[q][cum[q].length-1]:0)+a[j+1+q]);ref.push(i,k++);}});
  const LK=WALKS.l.map(l=>({a:l[0],k:l[1],b:l[2],m:l[3],road:l[4]?{x:l[4][0],y:l[4][1],h:l[4][2]}:null,n:0,q:0,cool:0,held:null,open:0,want:-9}));
  LK.forEach(l=>{for(const[w,k]of[[l.a,l.k],[l.b,l.m]]){const M=W[w].at;if(!M.has(k))M.set(k,[]);M.get(k).push(l);}});
  const edge=(w,s)=>{const P=W[w].p,k=Math.max(0,Math.min(W[w].n-2,Math.floor(s))),f=Math.max(0,Math.min(1,s-k)),a=P[k],b=P[k+1];return[0,1,2,3].map(i=>a[i]+(b[i]-a[i])*f);};
  const mid=(w,k)=>{const q=W[w].p[k];return[(q[0]+q[2])/2,(q[1]+q[3])/2];};
  const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];

  /* ---------- the freight line: a few footpaths and road crossings go over the track where a street crosses it on the level. Nobody steps on to it once the crossing has shut (about 40 seconds before a train), and anybody still on it walks straight off. ---------- */
  const TRK=4,XR=[]; // metres each side of the centre line that must be clear; the level crossings, each with the track through it
  const gateAt=(x,y)=>{for(const r of XR)if(Math.abs(x-r.g.x)<r.r&&Math.abs(y-r.g.y)<r.r){let d=1e9;for(const p of r.p)d=Math.min(d,Math.hypot(p[0]-x,p[1]-y));if(d<TRK)return r.g;}return null;};
  function tracks(){if(typeof FREIGHT==='undefined')return;for(const g of FREIGHT.XG){const p=[],m=g.w/2+14;for(let u=-m-4;u<=m+4;u+=.5){const q=FREIGHT.pose(g.s+u);p.push([q.x,q.y]);}XR.push({g,p,r:m});}
    W.forEach((w,i)=>{for(let k=0;k<w.n&&!w.rail;k++)for(const f of[0,.5]){const e=edge(i,k+f);if([0,.5,1].some(u=>gateAt(e[0]+(e[2]-e[0])*u,e[1]+(e[3]-e[1])*u)))w.rail=true;}});
    // a join over the track is watched like the footpaths if it is at a level crossing, and taken out if it is anywhere else
    const line=[];for(let u=0;u<FREIGHT.len;u+=1){const q=FREIGHT.pose(u);line.push([q.x,q.y]);}
    for(const l of LK){const a=mid(l.a,l.k),b=mid(l.b,l.m),n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2)||1;let over=false;for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,y=a[1]+(b[1]-a[1])*i/n;l.gate=l.gate||gateAt(x,y);if(!over&&x<200&&line.some(p=>Math.abs(p[0]-x)<.8&&Math.abs(p[1]-y)<.8))over=true;}
      if(over&&!l.gate)for(const w of[l.a,l.b])for(const[k,M]of W[w].at)W[w].at.set(k,M.filter(o=>o!==l));}}
  const spot=(g,s)=>{const e=edge(g.w,s);return[e[0]+(e[2]-e[0])*g.o,e[1]+(e[3]-e[1])*g.o];};
  // what the line asks of a group on a footpath: 'wait' at the edge, 'off' if they are on it, or nothing
  function railRule(g){const here=gateAt(g.x,g.y);if(here){if(!here.shut)return'on';if(!g.L){const n=W[g.w].n-1;for(let k=.25;k<=n;k+=.25)for(const d of[g.dir,-g.dir]){const s=g.s+d*k;if(s<0||s>n)continue;if(!gateAt(...spot(g,s))){g.dir=d;return'off';}}}return'off';}
    if(g.L)return'';for(const d of[.4,.9,1.4]){const s=g.s+g.dir*d/3;if(s<0||s>W[g.w].n-1)break;const q=gateAt(...spot(g,s));if(q)return q.shut?'wait':'';}return'';}

  /* ---------- crossing a road: people wait for a gap, then book the crossing in the same way vehicles book road space, so traffic gives way until they are over ---------- */
  const held=[];let T=0;
  const ped={v:0,s:0,wait:0,cl:[],zn:[],C:[0],L:3,W:3,boom:true,ped:true};
  /* At a painted crossing (l.zeb) drivers stop for anyone waiting, so the wait is only as long as it takes them. At traffic lights (l.sig) people wait until the traffic is held. */
  function ask(l){if(l.gate&&l.gate.shut)return false;if(l.held)return T-l.open<5;if(l.sig&&l.sig.some(q=>!SIG.walk(q[0],q[1],Math.min(8,l.road.h*1.3+1))))return false;if(l.zeb)l.want=T;if(!l.zeb&&T<l.cool||T<l.next)return false;l.next=T+(l.zeb?.15:.4+Math.random()*.3);
    for(const o of held)if(Math.hypot(o.x-l.road.x,o.y-l.road.y)<(l.zeb?6:16))return false;
    if(typeof LV==='undefined')return false;const a=mid(l.a,l.k),b=mid(l.b,l.m),L=Math.hypot(b[0]-a[0],b[1]-a[1]),o={v:ped,k:0,t:0,x:l.road.x,y:l.road.y,z:0,c:(b[0]-a[0])/L,s:(b[1]-a[1])/L,hl:reach(l),hw:2.1};
    if(LV.taken(o,ped))return false;LV.hold(o);l.held=o;l.open=T;held.push(o);return true;}
  // is anybody really still on the road here? Somebody held up by other people can be a few steps behind the rest
  const stillOn=o=>SPACE.list.some(q=>{if(!q.on||q.l)return false;const x=q.x-o.x,y=q.y-o.y;return Math.abs(x*o.c+y*o.s)<o.hl+.2&&Math.abs(-x*o.s+y*o.c)<o.hw+.6;});
  function release(l){LV.drop(l.held);held.splice(held.indexOf(l.held),1);l.held=null;l.cool=T+rnd(14,26);}

  /* ---------- people on foot. Each entry leads a group of one to four, who walk beside the leader. ---------- */
  const SH=['#f2efe6','#f2efe6','#ffffff','#1f2937','#2f3b52','#7a8794','#3a6ea5','#8fb7d1','#b9423a','#d98a3d','#e3c14f','#5c8a63','#c98aa0','#6d4c7d','#d8c3a5','#23272b'],PT=['#2b3646','#3d4f66','#5a6b7c','#c9b48c','#8b7a5c','#1d2024','#e6e2d6','#6f7f8f'],SK=['#f0c9a8','#e6b58f','#d79f78','#c08457','#9a6440','#6f452c'],HR=['#2a1d14','#4a3322','#7a5636','#b98d56','#1a1a1c','#9c9a96','#e4dccb'];
  const NIGHTSH=['#1b1f26','#2a2f3a','#f2efe6','#7a2434','#26364f','#0f1114','#b9423a','#c9cdd2'];
  const look=(night,fan)=>({sh:fan&&Math.random()<.4?pick(['#d6202a','#ffffff','#d6202a',fan]):pick(night?NIGHTSH:SH),pt:pick(PT),sk:pick(SK),hr:pick(HR),k:rnd(.93,1.07)});
  const L=[],cnt=[0,0,0,0];let heads=0;
  const width=(w,s)=>{const e=edge(w,s);return Math.hypot(e[2]-e[0],e[3]-e[1]);};
  const lane=(g)=>{const lf=(W[g.w].left?1:0)===(g.dir>0?1:0);return lf?rnd(.56,.9):rnd(.1,.44);}; // keep left
  // nobody appears or vanishes where they could be seen (inSight() in map/index.html): people set out, and go home, out of view
  const shown=(x,y)=>typeof inSight!=='undefined'&&!rtJump()&&inSight(x,y,1.7);
  function spawn(ch,fan,all){const c=cum[ch],r=Math.random()*c[c.length-1];let lo=0,hi=c.length-1;while(lo<hi){const m=(lo+hi)>>1;if(c[m]<r)lo=m+1;else hi=m;}
    const q=Math.random(),size=q<.42?1:q<.82?2:q<.93?3:4,g={ch,w:ref[lo*2],s:ref[lo*2+1]+Math.random()*.9,dir:Math.random()<.5?1:-1,o:.5,to:0,v:rnd(1,1.5)*(size>1?.9:1),life:rnd(50,210),age:0,g:0,mem:[],x:0,y:0,a:0,mv:1,stop:0,L:null,seen:-1};
    g.s=Math.min(g.s,W[g.w].n-1);g.o=g.to=lane(g);if(W[g.w].rail&&gateAt(...spot(g,g.s)))return spawn(ch,fan,all);if(!all&&shown(...spot(g,g.s)))return null;g.g=1;const kids=size>2&&ch===0&&Math.random()<.6;for(let i=0;i<size;i++){const p=look(ch===1,ch===3?fan:null);if(kids&&i>1)p.k=rnd(.6,.78);p.ph=Math.random()*6;p.slot=-1;g.mem.push(p);}
    cnt[ch]+=size;heads+=size;L.push(g);place(g,0);return g;}
  function place(g,dt){let x,y,tx,ty;
    if(g.L){const l=g.L,p=l.p[l.i],q=l.p[l.i+1],d=Math.hypot(q[0]-p[0],q[1]-p[1])||.01;tx=(q[0]-p[0])/d;ty=(q[1]-p[1])/d;x=p[0]+tx*l.u;y=p[1]+ty*l.u;}
    else{const e=edge(g.w,g.s),f=edge(g.w,Math.min(W[g.w].n-1,g.s+.5)),h=edge(g.w,Math.max(0,g.s-.5));x=e[0]+(e[2]-e[0])*g.o;y=e[1]+(e[3]-e[1])*g.o;tx=(f[0]+f[2]-h[0]-h[2])*g.dir;ty=(f[1]+f[3]-h[1]-h[3])*g.dir;}
    g.x=x;g.y=y;const a=Math.atan2(ty,tx);if(!dt)g.a=a;else{let d=a-g.a;d=Math.atan2(Math.sin(d),Math.cos(d));g.a+=d*Math.min(1,dt*5);}}
  // where each member of the group would like to stand (where they are is in p.q, from personal-space.js): side by side where there is room, else in file
  function member(g,i){const n=g.mem.length;if(n===1)return[g.x,g.y,g.a];
    if(g.L){const c=Math.cos(g.a),s=Math.sin(g.a),k=g.L.l.road?g.L.file:0,o=(i-(n-1)/2)*.66*(1-k),b=i*.62*k;return[g.x-s*o-c*b,g.y+c*o-s*b,g.a];} // one behind the other at the kerb, side by side once the road is theirs
    const w=Math.max(.3,width(g.w,g.s)),side=w>1.7?2:1,row=Math.floor(i/side),col=side===1?0:(i%2?1:-1)*.34/w,s=Math.max(0,Math.min(W[g.w].n-1,g.s-g.dir*row*.32)),e=edge(g.w,s),o=Math.max(.04,Math.min(.96,g.o+(n%2&&row===((n-1)>>1)?0:col)));return[e[0]+(e[2]-e[0])*o,e[1]+(e[3]-e[1])*o,g.a];}
  const passing=(x,y)=>typeof SWEEP!=='undefined'&&SWEEP(x,y); // could a passing vehicle touch somebody here? (sweep.js)
  /* Where each of a group would like to be. Whoever is not on the stretch of road booked for them keeps off the ground vehicles cover: a place there is swapped for the nearest clear one on the footpath, with room to stand beside the others. */
  function places(g){const P=g.mem.map((_,i)=>member(g,i));const o=g.L&&g.L.on&&g.L.l.held,far=o&&g.L.u>Math.hypot(g.L.p[2][0]-g.L.p[1][0],g.L.p[2][1]-g.L.p[1][1])/2,w=far?g.L.w:g.w,s0=far?g.L.s:g.s;
    const bad=P.map(p=>passing(p[0],p[1])&&!(o&&Math.abs((p[0]-o.x)*o.c+(p[1]-o.y)*o.s)<o.hl&&Math.abs(-(p[0]-o.x)*o.s+(p[1]-o.y)*o.c)<o.hw));if(!bad.includes(true))return P;const got=P.filter((_,i)=>!bad[i]);
    return P.map((p,i)=>{if(!bad[i])return p;let b=null,bd=1e9;const see=(x,y)=>{const d=Math.hypot(x-p[0],y-p[1])+(got.some(q=>Math.hypot(q[0]-x,q[1]-y)<.62)?20:0);if(d<bd&&!passing(x,y)){bd=d;b=[x,y,p[2]];}};
      for(const s of[0,-.2,.2,-.4,.4,-.6,.6]){const e=edge(w,Math.max(0,Math.min(W[w].n-1,s0+s)));for(let f=0;f<=1;f+=.125)see(e[0]+(e[2]-e[0])*f,e[1]+(e[3]-e[1])*f);}
      if(!b||Math.hypot(b[0]-p[0],b[1]-p[1])>2.5)return p;got.push(b);return b;});}
  // half the length of road to book for a crossing: from kerb to kerb, and as far as any vehicle reaches over the kerb on that line
  const reach=l=>{if(l.R)return l.R;const a=mid(l.a,l.k),b=mid(l.b,l.m),r=l.road;l.R=r.h;for(const q of[a,b]){const d=Math.hypot(q[0]-r.x,q[1]-r.y);for(let s=r.h;s<d;s+=.2)if(passing(r.x+(q[0]-r.x)*s/d,r.y+(q[1]-r.y)*s/d))l.R=Math.max(l.R,s+.3);}return l.R;};
  // is there a cycling lane within r metres of here? Looks in a grid of 2 m cells, made the first time it is asked
  let grid=null;const byLane=(x,y,r)=>{const K=(i,j)=>i*20000+j;if(!grid){grid=new Map();for(const o of CYC.R)o.X.forEach((X,j)=>{const k=K(Math.floor(X/2),Math.floor(o.Y[j]/2));let l=grid.get(k);if(!l)grid.set(k,l=[]);l.push(X,o.Y[j]);});}
    const i=Math.floor(x/2),j=Math.floor(y/2);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=grid.get(K(i+a,j+b));if(l)for(let q=0;q<l.length;q+=2)if(Math.hypot(l[q]-x,l[q+1]-y)<r)return true;}return false;};
  /* How far to either side of a crossing people may wait: up to 1.25 m, less where that would leave someone standing in a cycling lane. Worked out once for each end of each crossing. */
  const spread=(l,here,A,ux,uy)=>{const k=here?'ra':'rb';if(l[k])return l[k];const clear=o=>[0,1,2,3].every(i=>{const x=A[0]-uy*o-ux*i*.62,y=A[1]+ux*o-uy*i*.62;return!byLane(x,y,.8)&&!passing(x,y);});
    return l[k]=[-1,1].map(s=>{let o=0;while(o<1.25&&clear(s*(o+.05)))o+=.05;return s*o;});};
  function take(g,l){const here=l.a===g.w&&Math.abs(l.k-g.s)<1.2,A=here?mid(l.a,l.k):mid(l.b,l.m),B=here?mid(l.b,l.m):mid(l.a,l.k),d=Math.hypot(B[0]-A[0],B[1]-A[1]),px=-(B[1]-A[1])/d,py=(B[0]-A[0])/d,r=l.road?Math.max(0,1.25-(g.mem.length-1)*.31):0,S=l.road?spread(l,here,A,(B[0]-A[0])/d,(B[1]-A[1])/d):[0,0],o=rnd(Math.max(-r,S[0]),Math.min(r,S[1])),bk=l.road?rnd(0,Math.min(.9,width(g.w,here?l.k:l.m)*.4)):0,cx=(B[0]-A[0])/d,cy=(B[1]-A[1])/d;if(l.road)l.q+=g.mem.length;
    const a=[A[0]+px*o-cx*bk,A[1]+py*o-cy*bk],b=[B[0]+px*o,B[1]+py*o];g.L={l,p:[[g.x,g.y],a,b],i:0,u:0,w:here?l.b:l.a,s:here?l.m:l.k,wait:0,on:false,file:0};}
  function drop(i){const g=L[i];if(g.L){if(g.L.on)g.L.l.n--;else if(g.L.l.road)g.L.l.q-=g.mem.length;}cnt[g.ch]-=g.mem.length;heads-=g.mem.length;g.mem.forEach(p=>{if(p.slot>=0&&free)free(p);});L[i]=L[L.length-1];L.pop();}
  let free=null;
  /* ---------- to and from parked cars (parking.js) ---------- */
  // people who have just walked over from their car carry on along footpath w from s
  function join(mem,w,s){const g={ch:0,w,s,dir:s<1?1:s>W[w].n-2?-1:Math.random()<.5?1:-1,o:.5,to:0,v:rnd(1.05,1.4),life:rnd(120,240),age:3,g:1,mem,x:0,y:0,a:0,mv:0,stop:0,L:null,seen:Math.round(s)};g.to=lane(g);const e=edge(w,s),q=mem[0].q,dx=e[2]-e[0],dy=e[3]-e[1];if(q)g.o=Math.max(.1,Math.min(.9,((q.x-e[0])*dx+(q.y-e[1])*dy)/(dx*dx+dy*dy||1)));cnt[0]+=mem.length;heads+=mem.length;L.push(g);place(g,0);for(const p of mem)if(p.q)p.q.no=null;}
  // the nearest group already walking this footpath turns back for its car; after a while with nobody about (fresh), somebody new sets out from further along
  function call(s,fresh){const n=PARKING.seats(s);let b=null,bd=15;for(const g of L){if(g.w!==s.w||g.L||g.park||g.g<1||g.mem.length>n||g.ch>1)continue;const d=Math.abs(g.s-s.s);if(d<bd){bd=d;b=g;}}
    if(!b&&fresh){const w=W[s.w],far=[s.s-rnd(7,16),s.s+rnd(7,16)].filter(k=>k>=0&&k<=w.n-1),k=far.length?pick(far):s.s>w.n/2?0:w.n-1;for(let i=0;i<30&&!b;i++){const g=spawn(0,null,true);if(shown(...mid(s.w,Math.round(k)))){drop(L.indexOf(g));break;}if(g.mem.length<=n){g.w=s.w;g.s=k;g.o=.5;g.dir=Math.sign(s.s-k)||1;g.to=lane(g);place(g,0);b=g;}else drop(L.indexOf(g));}}
    if(b){b.park=s;b.life=1e9;b.stop=0;}return b;}
  /* ---------- to and from bus stops (bus-people.js) ---------- */
  const open_=(x,y,X,Y)=>{const n=Math.ceil(Math.hypot(X-x,Y-y)/.4);for(let i=0;i<=n;i++)if(SPACE.under(x+(X-x)*i/(n||1),y+(Y-y)*i/(n||1))&23)return false;return true;};
  // somebody already walking within 6 m of one of these points, who leaves their group to wait for a bus: [the person, which point], or null
  function lend(P){let b=null,bd=6;for(const g of L){if(g.L||g.park||g.ch>1||g.age<1)continue;const p=g.mem[g.mem.length-1],q=p.q;if(!q||!q.on||q.lag>1)continue;for(let i=0;i<P.length;i++){const d=Math.hypot(P[i][0]-q.x,P[i][1]-q.y);if(d<bd&&open_(q.x,q.y,P[i][0],P[i][1])){bd=d;b=[g,p,i];}}}
    if(!b)return null;const[g,p,i]=b;g.mem.pop();cnt[g.ch]--;heads--;if(!g.mem.length){L.splice(L.indexOf(g),1);}return[p,i];}
  // somebody who has walked away from a stop carries on along the nearest footpath, if there is one beside them
  let near=null;function adopt(p){if(!p.q||!p.q.on)return false;if(!near){near=new Map();W.forEach((w,i)=>{for(let k=0;k<w.n;k++){const m=mid(i,k),c=Math.floor(m[0]/6)*65536+Math.floor(m[1]/6),l=near.get(c);l?l.push([i,k,m]):near.set(c,[[i,k,m]]);}});}
    const x=p.q.x,y=p.q.y;let b=null,bd=5;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const o of near.get((Math.floor(x/6)+i)*65536+Math.floor(y/6)+j)||[]){const d=Math.hypot(o[2][0]-x,o[2][1]-y);if(d<bd&&!W[o[0]].rail&&open_(x,y,...o[2])){bd=d;b=o;}}
    if(!b)return false;join([p],b[0],b[1]);return true;}
  const cells=new Map(),key=(x,y)=>Math.floor(x/2)*4096+Math.floor(y/2);
  // is it shoulder to shoulder a few steps ahead?
  function packed(g,d){const e=edge(g.w,g.s+d*1.1),x=(e[0]+e[2])/2,y=(e[1]+e[3])/2;let n=0;for(const i of[-2,0,2])for(const j of[-2,0,2]){const c=cells.get(key(x+i,y+j));if(c)for(const o of c)if(o!==g&&Math.hypot(o.x-x,o.y-y)<2)n+=o.mem.length;}return n>=8;}
  function walk(g,dt){
    g.age+=dt;if(g.age>g.life&&!g.L&&!g.park&&!g.mem.some(p=>p.q&&p.q.on&&shown(p.q.x,p.q.y))&&!shown(g.x,g.y))return true;
    let v=g.v,line=W[g.w].rail||g.L&&g.L.l.gate?railRule(g):'';
    if(line==='off'){const q=gateAt(g.x,g.y);if(q.on)return true;g.stop=0;v=1.55;if(g.L&&!g.L.on){if(g.L.l.road)g.L.l.q-=g.mem.length;g.L=null;g.s=Math.max(0,Math.min(W[g.w].n-1,g.s));line=railRule(g);}} // q.on: the clock was moved and the train is suddenly here
    g.clear=line==='off';const d0=g.dir;if(line==='wait'||!g.clear&&PARKING.stop(g)){g.mv=0;if(g.dir!==d0){if(g.L){if(g.L.on)g.L.l.n--;else if(g.L.l.road)g.L.l.q-=g.mem.length;g.L=null;g.s=Math.max(0,Math.min(W[g.w].n-1,g.s));g.o=.5;}g.to=lane(g);place(g,0);}return false;} // a train, or a car turning into a car park
    if(g.park)g.stop=0;if(line&&g.stop>0)g.stop=0;
    // somebody in the group has been held up by other people: the rest wait, and if it goes on they turn back or give up on crossing
    let lag=0;for(const p of g.mem)if(p.q)lag=Math.max(lag,p.q.on?p.q.lag:g.age<2?2:0);if(lag>.9&&!g.clear){g.jam=(g.jam||0)+dt;if(g.jam>5&&!(g.L&&g.L.on)){g.jam=0;if(g.L){if(g.L.l.road)g.L.l.q-=g.mem.length;g.L=null;g.s=Math.max(0,Math.min(W[g.w].n-1,g.s));g.o=.5;}g.dir=-g.dir;g.to=lane(g);place(g,0);}if(g.jam<(g.L&&g.L.on?22:9)||!g.L){g.mv=0;return false;}}else{g.jam=0;if(lag>.4&&!g.clear)v*=.6;}
    // somebody who has stepped aside carries on from there, and drifts back to the left later, rather than pushing back into the people coming the other way
    const q0=g.mem[0].q;if(!g.L&&q0&&q0.on&&q0.lag>.12){const e=edge(g.w,g.s),ex=e[2]-e[0],ey=e[3]-e[1],l2=ex*ex+ey*ey,off=((q0.x-q0.tx)*ex+(q0.y-q0.ty)*ey)/(l2||1);g.o=Math.max(.05,Math.min(.95,g.o+off*Math.min(1,dt*2.5)));}
    if(g.stop>0){g.stop-=dt;g.mv=0;return false;}
    // slow down behind someone going the same way
    const c=cells.get(key(g.x+Math.cos(g.a),g.y+Math.sin(g.a)));if(c&&!g.clear)for(const o of c)if(o!==g){const dx=o.x-g.x,dy=o.y-g.y,f=dx*Math.cos(g.a)+dy*Math.sin(g.a);if(f>.15&&f<1.5&&Math.abs(-dx*Math.sin(g.a)+dy*Math.cos(g.a))<.5&&Math.cos(o.a-g.a)>.5&&o.mv<=v)v=Math.max(.35,o.mv*.96);}
    if(g.L){const l=g.L,p=l.p[l.i],q=l.p[l.i+1],d=Math.hypot(q[0]-p[0],q[1]-p[1]);l.file=Math.max(0,Math.min(1,l.file+(l.on?-1:1)*dt/.5));
      if(l.i===1&&!l.on){if(l.l.road&&!ask(l.l)){l.wait+=dt;g.mv=0;if(l.wait>(l.l.sig?95:28)){l.l.q-=g.mem.length;g.L=null;g.s=Math.max(0,Math.min(W[g.w].n-1,g.s));g.dir=-g.dir;g.o=.5;g.to=lane(g);place(g,0);}return false;}l.on=true;l.l.n++;if(l.l.road)l.l.q-=g.mem.length;}
      if(l.l.road&&l.i===1)v=1.55;l.u+=v*dt;g.mv=v;
      if(l.u>=d&&l.i===1&&lag>.3&&(l.late=(l.late||0)+dt)<15){l.u=d;g.mv=0;place(g,dt);return false;} // the traffic waits until everyone is over
      if(l.u>=d){if(l.i===0){l.i=1;l.u=0;}else{l.l.n--;g.L=null;g.w=l.w;g.s=l.s;g.dir=g.s<1?1:g.s>W[g.w].n-2?-1:Math.random()<.5?1:-1;g.o=.5;g.to=lane(g);g.seen=l.s;}}
      place(g,dt);return false;}
    const w=W[g.w],k0=Math.round(g.s);
    if(g.park){const p=g.park,d=p.s-g.s;if(Math.abs(d)<=v*dt/3+.02){g.s=p.s;g.mv=0;place(g,dt);if(!PARKING.here(g))return false;g.gone=true;return true;}g.dir=Math.sign(d);} // on the way back to the car (parking.js)
    g.s+=g.dir*v*dt/3;g.mv=v;g.o+=(g.to-g.o)*Math.min(1,dt*.5);const k=Math.round(g.s);
    if(g.park);else if(g.s<=0||g.s>=w.n-1){g.s=Math.max(0,Math.min(w.n-1,g.s));const e=g.s<1?0:w.n-1,o=(w.at.get(e)||[]).filter(l=>l.q<4);if(o.length&&line!=='off'&&Math.random()<.85){g.s=e;place(g,dt);take(g,pick(o));}else{g.dir=-g.dir;g.to=lane(g);}}
    else if(!line&&k!==k0&&k!==g.seen&&packed(g,(g.dir>0?1:-1))){g.seen=k;g.dir=-g.dir;g.to=lane(g);} // too many people ahead: turn back rather than push in
    else if(!line&&k!==k0&&k!==g.seen){g.seen=k;const o=(w.at.get(k)||[]).filter(l=>l.q<4);if(o.length&&Math.random()<.13){place(g,dt);take(g,pick(o));}else if(Math.random()<.006)g.stop=rnd(3,14);}
    place(g,dt);return false;}

  /* ---------- the match ---------- */
  const O=WALKS.o,OC=Math.cos(O.a),OS=Math.sin(O.a),field=(u,v)=>[O.x+u*OC-v*OS,O.y+u*OS+v*OC];
  function matchAt(ms){let live=null,next=null;for(const f of FIX){const u=(ms-f.t)/6e4,P=PH[f.comp],end=P[P.length-1][0];if(u>=-75&&u<end+35){if(!live||u>=-10)live={f,u,end,ph:u<0?'Gates open':u>=end?'Full time':P.find(p=>u<p[0])[1]};}else if(u<-75&&!next)next=f;}return{live,next};}
  // made-up play, the same for everyone watching: a list of legs [start, end, from, to, height] for one quarter, in seconds
  const plays=new Map();
  function play(f,q,len){const id=f.d+f.comp+q;if(plays.has(id))return plays.get(id);let s=(q*7919+f.t/6e4)|0;const R=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
    const A=[];let t=0,x=0,y=0,dir=1;const leg=(d,X,Y,h,k)=>{A.push([t,t+d,x,y,X,Y,h,k]);t+=d;x=X;y=Y;};leg(4,0,0,0,'c');leg(1.6,0,0,7,'b');
    while(t<len){if(R()<.3)dir=-dir;const G=O.L-1;
      if(G-dir*x<46&&R()<.62){const g=R();if(g<.52){leg(2.6,dir*(G+3),(R()-.5)*5,9,'k');leg(8,x,y,0,'g');A.push([t,t+22,0,0,0,0,0,'c']);t+=22;x=y=0;leg(1.6,0,0,7,'b');}else{leg(2.6,dir*(G+2),(R()<.5?-1:1)*rng(R,4.5,8.5),8,'k');leg(5,x,y,0,'g');A.push([t,t+5,dir*(G-6),0,dir*(G-6),0,0,'c']);t+=5;x=dir*(G-6);y=0;dir=-dir;leg(2.8,x+dir*48,(R()-.5)*70,12,'k');}continue;}
      if(R()<.35){leg(.7,x+(R()-.5)*8,y+(R()-.5)*8,1.6,'h');leg(1+R()*2,x+dir*R()*14,y+(R()-.5)*9,0,'r');continue;}
      let d=18+R()*34,X=x+dir*d*(.5+R()*.5),Y=y+(R()-.5)*d*1.3;const e=Math.hypot(X/(O.L-3),Y/(O.W-3));if(e>1){X/=e;Y/=e;leg(d/17,X,Y,8,'k');leg(9,X,Y,0,'t');leg(1.2,X*.86,Y*.8,8,'b');}else leg(d/17,X,Y,5+d*.12,'k');leg(1.5+R()*3.5,x,y,0,'c');}
    if(plays.size>4)plays.clear();plays.set(id,A);return A;}
  const rng=(R,a,b)=>a+R()*(b-a);
  const ANCH=[[-.86,0],[-.8,.32],[-.8,-.32],[-.5,0],[-.48,.5],[-.48,-.5],[0,.08],[-.02,.6],[-.02,-.6],[.5,0],[.48,.5],[.48,-.5],[.85,0],[.8,.32],[.8,-.32],[.04,-.12],[-.07,.15],[.09,.02]];
  const M={key:'',pl:[],ball:null,on:false,crowd:0};
  function setup(f){M.pl.forEach(p=>free&&p.slot>=0&&free(p));M.pl=[];M.key=f?f.d+f.comp:'';if(!f)return;const N=f.comp==='WAFLW'?16:18;
    ['South Fremantle',f.away].forEach((n,t)=>{const k=KIT[n];for(let i=0;i<N;i++){const p=look(false);Object.assign(p,{sh:k[0],tr:k[1],pt:k[2],t,i,k:rnd(1,1.1),x:0,y:0,vx:0,vy:0,a:0,ph:Math.random()*6,slot:-1,role:'p',j:[rnd(-6,6),rnd(-6,6)]});M.pl.push(p);}});
    for(let i=0;i<9;i++){const p=look(false);Object.assign(p,{sh:i<7?'#c9e34a':'#f4f4ef',tr:i<7?'#c9e34a':'#f4f4ef',pt:'#1d2024',t:2,i,x:0,y:0,vx:0,vy:0,a:0,ph:0,slot:-1,role:i<3?'u':i<7?'b':'g',j:[0,0]});M.pl.push(p);}}
  const ROOM=[-18,O.W+O.f-1]; // the race on the club side, where the teams run out
  function matchStep(dt,ms,jump){const m=matchAt(ms).live;M.on=!!m;if(!m){if(M.key)setup(null);M.ball=null;return;}if(M.key!==m.f.d+m.f.comp){setup(m.f);jump=true;}
    const P=PH[m.f.comp],u=m.u,q=typeof m.ph==='number'?m.ph:0,i0=q?P.findIndex(p=>p[1]===q):-1,qs=q?(i0?P[i0-1][0]:0):0;let bx=0,by=0,bz=0,carry=false,kind='';M.ball=null;
    if(q){const t=(u-qs)*60,A=play(m.f,q,(P[i0][0]-qs)*60);let lo=0,hi=A.length-1;while(lo<hi){const c=(lo+hi+1)>>1;if(A[c][0]<=t)lo=c;else hi=c-1;}const e=A[lo],f=Math.max(0,Math.min(1,(t-e[0])/(e[1]-e[0])));bx=e[2]+(e[4]-e[2])*f;by=e[3]+(e[5]-e[3])*f;bz=e[6]?1+4*e[6]*f*(1-f):1.1;kind=e[7];carry=!e[6];M.ball=[...field(bx,by),bz];M.land=[e[4],e[5]];}
    const swap=q===2||q===4?-1:1,L_=M.land||[0,0],off=u<-34||(u<-10&&u>-14)||m.ph==='Half time'&&u<P[3][0]-4||u>=m.end+4;
    if(q){for(const t of[0,1]){const T_=M.pl.filter(p=>p.t===t).sort((a,b)=>Math.hypot(a.u-L_[0],a.w-L_[1])-Math.hypot(b.u-L_[0],b.w-L_[1]));T_.forEach((p,i)=>p.r=i);}}
    for(const p of M.pl){let X,Y,sp=6.2;
      if(p.role==='g'){X=(p.i===7?-1:1)*(O.L+1.2);Y=1.5;sp=3;if(off){X=ROOM[0];Y=ROOM[1];}}
      else if(off){[X,Y]=ROOM;sp=3.2;X+=p.t*8;}
      else if(p.role==='b'){const sx=p.i%2?1:-1,sy=p.i<5?1:-1;X=q?Math.max(-O.L*.92,Math.min(O.L*.92,bx*.7+sx*22)):sx*25;Y=sy*O.W*Math.sqrt(Math.max(.03,1-(X/O.L)**2));sp=5.5;}
      else if(p.role==='u'){const a=p.i*2.1+u*.3;X=q?bx*[.95,.4,.4][p.i]+Math.cos(a)*9+[0,45,-45][p.i]:p.i*2-2;Y=q?by*.8+Math.sin(a)*9:3;sp=5.5;}
      else if(!q&&u>=0&&u<m.end||u>=m.end){const h=u>=m.end&&!(u>m.end+2),a=p.i*2.399,r=1+Math.sqrt(p.i)*.75;X=h?p.j[0]*5+(p.t*2-1)*8:(p.t?1:-1)*30+Math.cos(a)*r;Y=h?p.j[1]*5:14+Math.sin(a)*r;sp=3.4;}
      else if(u<-3){const a=p.i*.35+u*(p.t?13:-13),s=p.t?1:-1;X=s*(38+14*Math.cos(a));Y=16*Math.sin(a);sp=4;}
      else{const s=(p.t?-1:1)*swap,an=ANCH[p.i];let ax=an[0]*O.L*s,ay=an[1]*O.W*s+(p.t?1.6:-1.6);const pull=q?(p.r<2?1:p.r<5?.72:.3):0,o=p.r<2?.6:p.r<5?5:1;
        if(q&&kind==='c'&&Math.hypot(bx,by)<1){ax=an[0]*O.L*s;const c=p.i===6||p.i>14;X=c?p.j[0]*.6:ax;Y=c?p.j[1]*.6:ay;}
        else{X=ax+(L_[0]-ax)*pull+p.j[0]*.3*o*(p.r<2?.5:1);Y=ay+(L_[1]-ay)*pull+p.j[1]*.3*o*(p.r<2?.5:1);}
        if(q&&p.r>1){X+=Math.sin(u*31+p.i*2+p.t)*2.6;Y+=Math.cos(u*23+p.i*3)*2.6;}sp=p.r<3?7.6:5.6;const e=Math.hypot(X/(O.L-1),Y/(O.W-1));if(e>1){X/=e;Y/=e;}}
      p.u=p.u===undefined||jump?X:p.u;p.w=p.w===undefined||jump?Y:p.w;if(jump)p.vx=p.vy=0;
      let dx=X-p.u,dy=Y-p.w;const d=Math.hypot(dx,dy),want=Math.min(sp,d*1.1),k=Math.min(1,dt*2.2);p.vx+=((d>.05?dx/d*want:0)-p.vx)*k;p.vy+=((d>.05?dy/d*want:0)-p.vy)*k;
      p.off=off&&d<2.5;}
    // nobody runs through anybody else
    if(dt>0)for(let i=0;i<M.pl.length;i++)for(let j=i+1;j<M.pl.length;j++){const a=M.pl[i],b=M.pl[j];if(a.off||b.off)continue;const dx=b.u-a.u,dy=b.w-a.w,d=dx*dx+dy*dy;if(d<1.1&&d>1e-6){const r=Math.sqrt(d),f=(1.05-r)*.5/r;a.u-=dx*f;a.w-=dy*f;b.u+=dx*f;b.w+=dy*f;}}
    for(const p of M.pl){if(p.q&&p.q.on&&!p.off&&!jump){const x=p.q.x-O.x,y=p.q.y-O.y;p.u=x*OC+y*OS;p.w=-x*OS+y*OC;}p.u+=p.vx*dt;p.w+=p.vy*dt;const c=field(p.u,p.w);p.x=c[0];p.y=c[1];p.mv=Math.hypot(p.vx,p.vy);if(p.mv>.4){const a=Math.atan2(p.vy,p.vx)+O.a;let d=a-p.a;p.a+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*6+(jump?1:0));}else if(M.ball){const a=Math.atan2(M.ball[1]-p.y,M.ball[0]-p.x);let d=a-p.a;p.a+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*3);}}
    if(M.ball&&carry&&kind!=='g'&&kind!=='t'){let b=null,bd=5;for(const p of M.pl)if(p.role==='p'){const d=Math.hypot(p.x-M.ball[0],p.y-M.ball[1]);if(d<bd){bd=d;b=p;}}if(b)M.ball=[b.x+Math.cos(b.a)*.32,b.y+Math.sin(b.a)*.32,1.05];}}

  /* ---------- how many of everyone ---------- */
  const S={day:0,night:0,market:0,match:0,seat:0,stand:0,crowd:0,open:false,total:0};let lastMs=0,scan=0,cap=1;
  function plan(ms){const k=dayKind(ms),h=hourOf(ms),wet=typeof env==='undefined'?0:Math.min(1,env.rain),dry=1-.62*wet,D=curve(DAYC[k],h),N=curve(NIGHTC[k],h),mk=MKT[k],m=matchAt(ms).live;
    S.open=!!mk&&h>=mk[0]&&h<mk[1];S.day=D*dry;S.night=N*dry;S.market=S.open?(k==='fri'?90:200)*Math.min(1,D/600)*dry:0;
    const big=m&&m.f.comp==='WAFL';S.match=0;S.crowd=0;if(m){const u=m.u,e=m.end,F=big?1:.45;S.match=F*dry*(u<0?curve([[-75,20],[-25,290],[-5,240],[0,150]],u):u<e?curve([[0,150],[12,25],[e-4,25],[e,90]],u):curve([[e,320],[e+18,220],[e+35,10]],u));S.crowd=F*(1-.35*wet)*(u<0?curve([[-75,20],[-30,380],[-5,1080],[0,1200]],u):u<e?curve([[0,1200],[12,1320],[e,1320]],u):curve([[e,1300],[e+6,700],[e+20,90],[e+35,0]],u));}
    S.seat=Math.min(.94,(D/900*.95+N/470*.7)*(1-.75*wet));S.stand=Math.min(1,N/430)*(1-.5*wet);}
  // a few footpath edges were traced right beside a cycling lane, or on a bend where cars and buses cut the corner: bring those in, so nobody walking there is brushed by a rider. Done once, when the lanes are known
  // the same goes for footpaths that spread to within 5 m of the freight line: that is where its fence stands (3d/railfence-data.js)
  let trimmed=false;function trim(){trimmed=true;tracks();const line=[];if(typeof FREIGHT!=='undefined')for(let u=0;u<FREIGHT.len;u+=1.5){const q=FREIGHT.pose(u);if(q.x>200)break;line.push(q);}
    const byLine=(x,y)=>line.some(q=>Math.abs(q.x-x)<5&&Math.abs(q.y-y)<5&&Math.hypot(q.x-x,q.y-y)<5)&&!FREIGHT.nearXing(x,y,9),over=w=>w.p.some(e=>line.some(q=>Math.abs(q.x-(e[0]+e[2])/2)<1.6&&Math.abs(q.y-(e[1]+e[3])/2)<1.6));
    for(const w of W){const x=over(w),by=(a,b)=>byLane(a,b,.85)||passing(a,b)||!x&&byLine(a,b);for(const q of w.p)for(const[i,k]of[[0,2],[2,0]]){const x=q[i],y=q[i+1],dx=q[k]-x,dy=q[k+1]-y;let f=0;while(f<.7&&by(x+dx*f,y+dy*f))f+=.05;if(f){q[i]=x+dx*f;q[i+1]=y+dy*f;}}}}
  function update(dt){if(!trimmed)trim();const ms=now();T+=dt;const jump=Math.abs(ms-lastMs)>4e5;lastMs=ms;scan-=dt;if(scan<=0||jump){scan=.5;plan(ms);}
    const want=[S.day,S.night,S.market,S.match].map(v=>v*cap),fan=matchAt(ms).live,col=fan?KIT[fan.f.away][0]:null;
    if(jump)for(let i=L.length-1;i>=0;i--)if(!L[i].L||!L[i].L.on)drop(i);
    for(let c=0;c<4;c++){let n=jump?3000:Math.max(1,Math.ceil(want[c]*dt/6));while(cnt[c]<want[c]&&n-->0){const g=spawn(c,col,jump);if(jump){g.g=1;g.age=rnd(0,g.life*.8);}}if(cnt[c]>want[c]*1.05+4){let n=Math.ceil(cnt[c]*dt/8);for(const g of L)if(g.ch===c&&g.age<g.life&&!g.L&&!g.park){g.life=g.age;if(--n<=0)break;}}}
    cells.clear();for(const g of L){const k=key(g.x,g.y);const c=cells.get(k);c?c.push(g):cells.set(k,[g]);}
    const n=Math.max(1,Math.ceil(dt/.2)),h=dt/n;for(let i=L.length-1;i>=0;i--){let end=false;for(let k=0;k<n&&!end;k++)end=walk(L[i],h);if(end){if(L[i].gone){const g=L[i];cnt[g.ch]-=g.mem.length;heads-=g.mem.length;L[i]=L[L.length-1];L.pop();}else drop(i);}}
    for(const l of LK)if(l.held&&!l.n&&T-l.open>.5&&(T-l.open>60||!stillOn(l.held)))release(l);
    matchStep(dt,ms,jump);S.total=heads;
    for(const g of L){const Q=places(g);for(let i=0;i<g.mem.length;i++){const p=g.mem[i],q=Q[i];p.q=SPACE.want(p,q[0],q[1],q[2],p.k,0,g.clear?4:g.L&&g.L.l.road?.5:1.5);}}
    for(const p of M.pl)p.q=p.off?null:SPACE.want(p,p.x,p.y,p.a,p.k,0,99,null,9);}
  return{W,join,call,lend,adopt,shown,byLane,gateAt,railRule,FIX,KIT,PH,S,L,M,LK,mid,get T(){return T;},O,field,member,look,update,matchAt,when,now,dayKind,hourOf,held,get heads(){return heads;},set free(f){free=f;},get free(){return free;},get cap(){return cap;},set cap(v){cap=v;},get preview(){return preview;},set preview(f){preview=f;scan=0;},rgb:c=>c,pick,rnd};
})();
if(typeof module!=='undefined')module.exports=PEOPLE;
