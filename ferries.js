/* Rottnest Island ferries: published timetables, a boat-by-boat plan for the day, berths, routes and positions. Shared by the 3D page and the map view.
   A boat's position depends only on the Perth time being shown, so the time slider, the live clock and every visitor's screen agree.

   Sources (read 29 Dec 2026)
   - Rottnest Express: bookings.rottnestexpress.com.au/BookingProduct/Timetable, read day by day.
   - SeaLink: sealink.com.au/rottnest-island/ferry-information/ferry-timetable (periods to 27 Apr 2027).
   Published: departure and arrival times and terminals. Rottnest Express lists arrivals; SeaLink says about 30 minutes from Fremantle and 90 from Perth.
   ASSUMED: which boat works which sailing, positioning runs between sailings, which berth is used, the track and speed in the harbour, and when Perth boats pass through.

   Each sailing is a list of calls: N Northport, B Victoria Quay (B Shed terminal / O'Connor Landing), R Rottnest, P Perth, with the 24 hour time. After midnight is 24:30 and so on. */
const FT_REX=(()=>{
  const out='N8:00 B8:30 R9:00|B7:30 R8:00|P8:45 R10:15|B9:30 R10:00|',aOut=out+'B10:30 R11:00|B11:30 R12:00|N11:30 R12:00|N14:00 R14:30|B14:30 R15:00|N15:45 B16:15 R16:45',
    aRet='R8:15 B8:45|R8:30 N9:00|R10:15 B10:45|R10:30 N11:00|R11:45 B12:15 N12:30|R14:30 B15:00 N15:15|R16:00 N16:30 B16:45|R17:00 P18:30|R17:30 B18:00 N18:15|R18:00 B18:30 N18:45|R18:30 B19:00 N19:15|',
    b430='R16:30 B17:00 N17:15|',e930='R21:30 B22:00 N22:15',e730='R19:30 B20:00 N20:15|',e830='R20:30 B21:00 N21:15|',n6='|N6:00 R6:30',
    cOut=out+'B8:00 R8:30|B10:00 R10:30|N10:15 B10:45 R11:15|B11:30 R12:00|N12:30 R13:00|N14:00 R14:30|N15:45 B16:15 R16:45',
    cRet='R8:15 N8:45 B9:00|R9:15 N9:45|R10:30 B11:00|R11:00 N11:30|R12:00 N12:30|R14:30 B15:00 N15:15|R16:30 B17:00 N17:15|R17:00 P18:30|R17:30 B18:00 N18:15|R18:30 B19:00 N19:15',
    peak=aOut+n6+'|'+aRet+b430+e730+e830+e930,jan=aOut+'|'+aRet+b430+e730+e930;
  const nye=aOut+n6+'|B17:15 R18:00|'+aRet+'R16:30 B17:00|R20:45 B21:15 N21:30|R21:15 B21:45 N22:00|R22:30 B23:00|R24:30 B25:00 N25:15'; // the 00:30 on 1 January belongs to New Year's Eve night
  return{peak,jan,nye,std:cOut+'|'+cRet,fri:cOut+'|N17:30 R18:00|'+cRet};})();
const FT_SL=(()=>{const o=l=>l.split(' ').map(t=>{const[h,m]=t.split(':');return'B'+t+' R'+(+h+(+m>=30?1:0))+':'+String((+m+30)%60).padStart(2,'0');}).join('|'),r=l=>o(l).replace(/B(\S+) R/g,'R$1 B'),pth='|P8:30 R10:00|R16:30 P18:00|',
    day='7:00 8:00 9:00 10:00 11:00 13:15 15:00 16:00 17:00',ret='8:00 9:00 10:00 10:30 12:00 14:30 16:00 17:00 18:00';
  return{short:o(day)+pth+r(ret),mid:o(day+' 18:00')+pth+r(ret+' 19:00'),full:o(day+' 18:00 19:00')+pth+r(ret+' 19:00 21:00'),
    xmas:o('7:00 9:00 11:00 13:15 15:00 15:30 17:00')+pth+r('8:00 10:00 10:30 12:00 14:30 16:00 18:00'),
    nye:o('7:00 8:00 9:00 10:00 11:00 13:30 14:30 15:30 16:15 17:00 19:00 23:45')+pth+r('8:00 9:00 10:00 10:30 12:00 14:30 15:30 16:00 17:00 18:00 21:00 23:00 24:45')};})();
/* timetable for a calendar date 'YYYY-MM-DD'; est = that date's own times are not loaded (Rottnest Express changes day by day from 1 Feb 2027; SeaLink runs to 27 Apr), so the nearest pattern is used */
function ferryTable(d){const dow=new Date(d+'T00:00:00Z').getUTCDay();let r,s,er=false,es=false;
  if(d==='2026-12-31')r='nye';else if(d>='2026-12-29'&&d<='2027-01-03')r=d==='2027-01-01'?'jan':'peak';else if(d>='2027-01-04'&&d<='2027-01-10')r='jan';else{r=dow===5&&d<='2027-01-31'?'fri':'std';er=d<'2026-12-29'||d>'2027-01-31';}
  if(d==='2026-12-25')s='xmas';else if(d==='2026-12-31')s='nye';else if(d<='2027-01-31'){s=dow>=1&&dow<=3?'mid':'full';es=d<'2026-12-18';}else{s=dow>=1&&dow<=4?'short':'full';es=d>'2027-04-27';}
  return{rex:FT_REX[r],sl:FT_SL[s],er,es};}

/* ---------- the boats. Length, beam and passengers from the operators; * = estimated from photos ---------- */
const REX='Rottnest Express',SLK='SeaLink Rottnest Island';
const FLEET=[
 {name:'STAR FLYTE EXPRESS',op:REX,kind:'ferry',cat:1,len:38.9,wid:11,pax:485,kn:26,type:'High-speed catamaran ferry',note:'Beam estimated from photos.'},
 {name:'EAGLE EXPRESS',op:REX,kind:'ferry',cat:0,len:34.8,wid:7,pax:319,kn:26,type:'High-speed monohull ferry',note:'Built 1999.'},
 {name:'SEA EAGLE',op:REX,kind:'ferry',cat:0,len:30,wid:7,pax:220,kn:30,type:'High-speed monohull ferry',imo:'9605932',perth:1,note:'Built 2011.'},
 {name:'VOYAGER',op:REX,kind:'ferry',cat:1,len:22.3,wid:7.4,pax:165,kn:29,type:'High-speed catamaran ferry',note:'Beam estimated from photos.'},
 {name:'QUOKKA 1',op:SLK,kind:'ferry',cat:1,len:35,wid:10.3,pax:400,kn:36,type:'High-speed catamaran ferry',note:'Formerly Capricornian Sunset.'},
 {name:'QUOKKA 3',op:SLK,kind:'ferry',cat:1,len:35,wid:10.3,pax:400,kn:36,type:'High-speed catamaran ferry',note:''},
 {name:'QUOKKA 2',op:SLK,kind:'ferry',cat:1,len:30,wid:8.2,pax:300,kn:32,type:'High-speed catamaran ferry',perth:1,note:''}
];
const TERM={B:'Victoria Quay',N:'Northport',R:'Rottnest Island',P:'Perth (Barrack St)'};

/* ---------- berths. Victoria Quay boats lie bow to sea on the wharf face; Northport boats lie bow in beside the jetty ---------- */
const WHARF=[[-168,328],[-44,345],[77,349],[140,350.2]];
function wharfAt(x){let i=0;while(i<WHARF.length-2&&x>WHARF[i+1][0])i++;const a=WHARF[i],b=WHARF[i+1],s=(b[1]-a[1])/(b[0]-a[0]);return{y:a[1]+(x-a[0])*s,b:Math.atan(s)};}
const NP={o:[-855,-544],e:[Math.cos(50*Math.PI/180),Math.sin(50*Math.PI/180)],n:[Math.sin(50*Math.PI/180),-Math.cos(50*Math.PI/180)]}; // foot of the Northport jetty; e = true east, n = true north
const npXY=(e,n)=>[NP.o[0]+NP.e[0]*e+NP.n[0]*n,NP.o[1]+NP.e[1]*e+NP.n[1]*n];
const FBERTH={
 L:{t:'B',n:"O'Connor Landing",x:-93},C1:{t:'B',n:'C Shed berth (west)',x:-17},C2:{t:'B',n:'C Shed berth (east)',x:29},C3:{t:'B',n:'C Shed berth (upriver end)',x:75},
 N1:{t:'N',n:'Northport jetty (west side)',side:-1},N2:{t:'N',n:'Northport jetty (east side)',side:1},N3:{t:'N',n:'Northport jetty (outside boat)',side:1,raft:1}};
function berthPose(id,v){const b=FBERTH[id];if(b.t==='B'){const w=wharfAt(b.x),o=v.wid/2+1.1;return{x:b.x+Math.sin(w.b)*o,y:w.y-Math.cos(w.b)*o,a:w.b-Math.PI};}
  const p=npXY(b.side*(2.75+1+v.wid/2+(b.raft?12:0)),v.len/2+9);return{x:p[0],y:p[1],a:Math.atan2(-NP.n[1],-NP.n[0])};}

/* the fenced B Shed works, where the wharf deck is stripped back: nothing may park or stand there */
function inWorks(x,y){const w=wharfAt(-113),dx=x+113,dy=y-w.y,u=dx*Math.cos(w.b)+dy*Math.sin(w.b),v=-dx*Math.sin(w.b)+dy*Math.cos(w.b);return u>-44&&u<43&&v>-2&&v<24;}
/* ---------- tracks and speeds: 9 knots inside the moles, slower near a berth, 24 knots outside ---------- */
const F_RIV=[[2900,250],[2700,400],[2500,500],[2350,565],[2200,620],[2087,641],[1900,600],[1800,530],[1722,492],[1664,453],[1630,422],[1600,402],[1566,381],[1515,300],[1440,205]];
/* Ferries keep out of the ship channel: Victoria Quay boats run along its south side, Northport boats along its north side. fLane gives points beside the channel line, o metres to the south (north if negative). */
const fLane=(xs,o)=>xs.map(x=>{const R=berths[3].route;let a=0,b=R.p.length-1;while(b-a>1){const m=(a+b)>>1;if(R.p[m][0]<=x)a=m;else b=m;}const q=routeAt(R,R.cum[a]);return[q.x-Math.sin(q.a)*o,q.y+Math.cos(q.a)*o];});
const FX=[-300,-420,-540,-660,-790,-900,-1000,-1100,-1300],FSX=[-1600,-1900,-2250];
const ROUS_O=[[-850,-640],[-930,-658],[-1000,-644],[-1040,-592]],ROUS_I=[[-1036,-592],[-1000,-630],[-930,-645]];
function ferryPath(kind,v,A,B){ // A = berth left, B = berth reached
  const p=[];let astern=0,lock=0;
  const pa=A&&berthPose(A,v),pb=B&&berthPose(B,v);
  if(pa){if(FBERTH[A].t==='B'){p.push([pa.x,pa.y],[pa.x-1,pa.y-12],[pa.x-8,pa.y-25],[pa.x-48,pa.y-46],[pa.x-95,pa.y-112]);if(pa.x>-60)p.push([-215,132]);}
    else{const f=k=>[pa.x+NP.n[0]*k,pa.y+NP.n[1]*k];p.push(f(0),f(30),f(58));astern=1;}}
  if(kind==='BR')p.push(...fLane(FX,42),...fLane(FSX,42),[-3800,-820]);
  else if(kind==='NR')p.push(...ROUS_O,[-1085,-520],[-1300,-490],...fLane(FSX,-48),[-3800,-920]);
  else if(kind==='RB')p.push([-3800,-740],...fLane(FSX.slice().reverse(),68),...fLane(FX.slice().reverse(),68));
  else if(kind==='RN')p.push([-3800,-980],...fLane(FSX.slice().reverse(),-78),[-1330,-520],[-1110,-548],...ROUS_I);
  else if(kind==='BN')p.push(...fLane(FX.slice(0,5),42),[-930,-275],[-1025,-400],[-1062,-470],[-1072,-530],...ROUS_I);
  else if(kind==='NB')p.push(...ROUS_O,[-1072,-515],[-1052,-425],[-945,-270],...fLane(FX.slice(0,5).reverse(),68));
  else if(kind==='PR')p.push(...F_RIV,[1300,112],[900,108],[300,108],[-60,130],...fLane(FX,42),...fLane(FSX,42),[-3800,-820]);
  else if(kind==='RP')p.push([-3800,-740],...fLane(FSX.slice().reverse(),68),...fLane(FX.slice().reverse(),68),[-60,168],[300,170],[900,170],[1300,168],...F_RIV.slice().reverse());
  if(pb){lock=1;if(FBERTH[B].t==='B')p.push([Math.min(-100,pb.x-60),168],[pb.x+36,pb.y-140],[pb.x+88,pb.y-98],[pb.x+70,pb.y-56],[pb.x+32,pb.y-38],[pb.x+4,pb.y-32],[pb.x,pb.y-20],[pb.x,pb.y]);
    else{const f=k=>[pb.x+NP.n[0]*k,pb.y+NP.n[1]*k];const q=f(46);p.push([q[0]-40,q[1]-46],[q[0]-14,q[1]-46],[q[0]+8,q[1]-39],[q[0]+19,q[1]-22],[q[0]+13,q[1]-9],q,f(24),f(0));}}
  const r=mkRoute(p,4),n=Math.ceil(r.len/4),T=[0];r.kind=kind;r.astern=astern;r.lock=lock;r.wharf=!!B&&FBERTH[B].t==='B';r.a0=pa?pa.a:0;r.a1=pb?pb.a:0;
  const sp=s=>{const q=routeXY(r,s);let u=q[0]>-1060?4.6:lerp(4.6,12.3,clamp((-1060-q[0])/450,0,1));if(q[0]<-780&&q[0]>-1060&&q[1]<-545)u=3.2;if(pa)u=Math.min(u,.6+.05*s);if(pb)u=Math.min(u,.55+(FBERTH[B].t==='N'?.026:.045)*(r.len-s));return u;};
  for(let i=1;i<=n;i++)T.push(T[i-1]+(r.len/n)/((sp((i-1)*r.len/n)+sp(i*r.len/n))/2));
  r.T=T;r.n=n;r.dur=T[n];
  // moment she passes the moles, used to time the Perth boats
  r.mole=0;for(let i=0;i<=n;i++){const x=routeXY(r,i*r.len/n)[0];if(kind==='PR'?x<-1060:x>-1060){r.mole=T[i];break;}}
  return r;}
function onPath(r,t){t=clamp(t,0,r.dur);let lo=0,hi=r.n;while(hi-lo>1){const m=(lo+hi)>>1;if(r.T[m]<=t)lo=m;else hi=m;}const f=(t-r.T[lo])/((r.T[hi]-r.T[lo])||1),s=(lo+f)*r.len/r.n,q=routeAt(r,s);let a=q.a;
  if(r.astern&&s<120)a=angLerp(r.a0,a,ease(clamp((s-34)/80,0,1)));           // back off the jetty, then swing the bow to the entrance
  else if(r.a0&&!r.astern&&s<66)a=angLerp(r.a0,a,ease(clamp((s-22)/44,0,1)));           // straight off the wharf, past the boats either side, then turn
  const sq=r.wharf?24:8;if(r.lock&&r.len-s<sq+47)a=angLerp(a,r.a1,ease(1-clamp((r.len-s-sq)/47,0,1)));   // square up and slide in sideways
  return{x:q.x,y:q.y,a,v:(r.len/r.n)/((r.T[hi]-r.T[lo])||1),s};}

/* ---------- the day plan. A service day runs 05:00 to 05:00, like the time slider ---------- */
const F_DAY=new Map(),MIN=6e4;
function ferryDay(key){ // key = service day number since 1970, Perth
  if(F_DAY.has(key))return F_DAY.get(key);
  const date=new Date(key*864e5).toISOString().slice(0,10),mid=key*864e5-8*36e5,day={date,start:mid+5*36e5,end:mid+29*36e5,boats:[],events:[],missed:[]},tb=ferryTable(date);day.est={[REX]:tb.er,[SLK]:tb.es};
  const parse=s=>s.split('|').filter(Boolean).map(l=>l.split(' ').map(c=>{const[h,m]=c.slice(1).split(':');return{l:c[0],t:mid+(+h*60+ +m)*MIN};})).sort((a,b)=>a[0].t-b[0].t);
  const TR={BN:11,NB:11,BR:30,RB:30,NR:30,RN:30};
  [[REX,tb.rex],[SLK,tb.sl]].forEach(([op,s])=>{
    const V=FLEET.filter(v=>v.op===op).map(v=>({v,loc:v.perth?'P':null,free:day.start,legs:[]}));
    parse(s).forEach(st=>{const X=st[0].l,t=st[0].t,last=st[st.length-1],ready=(b,extra)=>b.free+extra*MIN<=t,by=(a,b)=>a.free-b.free;let b;
      if(last.l==='P')b=V.find(b=>b.v.perth&&b.loc===X&&ready(b,5));
      b=b||V.filter(b=>b.loc===X&&ready(b,b.legs.length?5:0)).sort(by)[0];
      if(!b){b=V.find(b=>b.loc===null);if(b)b.loc=X;}
      if(!b&&X!=='P'){const c=V.filter(b=>b.loc!=='P'&&b.loc!==X&&TR[b.loc+X]&&ready(b,TR[b.loc+X]+10)).sort((p,q)=>TR[p.loc+X]-TR[q.loc+X]||p.free-q.free)[0];
        if(c){const d=TR[c.loc+X];c.legs.push({st:[{l:c.loc,t:t-(d+8)*MIN},{l:X,t:t-8*MIN}],pos:true});c.loc=X;b=c;}}
      if(!b){day.missed.push(op+' '+X+' '+new Date(t+8*36e5).toISOString().slice(11,16));return;}
      b.legs.push({st});b.loc=last.l;b.free=last.t;
      st.forEach((c,i)=>{if(c.l!=='B'&&c.l!=='N')return;const from=st[0].l,out=from!=='R';day.events.push({t:c.t,dep:out,l:c.l,op,v:b.v,to:out?'R':null,via:st.length>2});});});
    V.forEach(b=>{ // calls -> moves on a track and stays at a berth
      if(b.loc===null)b.loc=op===REX?'N':'B';
      const mv=[],first=b.legs.length?b.legs[0].st[0].l:b.loc;let at=first,since=day.start,stays=[];const stay=(l,a,z,nx)=>{if(l==='B'||l==='N'){const s={l,a,z,nx};stays.push(s);return s;}return null;};
      let prev=null;const open=(l,a)=>{prev=stay(l,a,day.end,null);};open(first,day.start);
      b.legs.forEach(g=>{for(let i=0;i<g.st.length-1;i++){const p=g.st[i],q=g.st[i+1],k=p.l+q.l,m={k,p,q,g,A:null,B:null};mv.push(m);
        // a boat bound for Rottnest leaves each terminal on its listed time; one coming home arrives on it
        const home=g.st[0].l==='R';m.fix=(q.l==='R'||(!home&&i<g.st.length-1))?'dep':'arr';if(k==='PR'||k==='RP')m.fix='mole';
        if(prev){m.A=prev;prev.nx=g;prev=null;}open(q.l,null);m.B=prev;}});
      day.boats.push({v:b.v,mv,stays});});});
  // berths: first free one in the operator's order of preference
  const durN=11*MIN,all=[];day.boats.forEach(b=>{b.mv.forEach(m=>{
      if(m.fix==='dep'){m.t0=m.p.t;m.t1=m.k[1]==='R'?m.q.t:m.p.t+durN;}else if(m.fix==='arr'){m.t1=m.q.t;m.t0=m.k[0]==='R'?m.p.t:m.q.t-durN;}else{m.t0=m.p.t;m.t1=m.q.t;}
      if(m.A)m.A.z=m.t0;if(m.B)m.B.a=m.t1;});b.stays.forEach(s=>{s.b=b;all.push(s);});});
  all.sort((p,q)=>p.a-q.a);const used={};
  all.forEach(s=>{const pref=s.l==='N'?['N1','N2','N3']:s.b.v.op===SLK?['L','C1','C2','C3']:['C1','C2','L','C3'],G=2.5*MIN;
    s.id=pref.find(id=>!(used[id]||[]).some(u=>u.a<s.z+G&&s.a<u.z+G))||null;if(!s.id){day.missed.push('no berth '+s.b.v.name+' '+s.l);s.id=pref[0];}(used[s.id]=used[s.id]||[]).push(s);});
  // tracks, now that the berths are known
  day.boats.forEach(b=>b.mv.forEach(m=>{m.r=ferryPath(m.k,b.v,m.A&&m.A.id,m.B&&m.B.id);const d=m.r.dur*1e3;
    if(m.fix==='mole'){const at=m.k==='PR'?m.q.t-24*MIN:m.p.t+24*MIN;m.s0=at-m.r.mole*1e3;}
    else if(m.fix==='dep')m.s0=m.p.t;else m.s0=m.q.t-d;
    m.s1=m.s0+d;if(m.fix!=='mole'){if(m.A)m.A.z=m.s0;if(m.B)m.B.a=m.s1;}}));
  day.events.sort((a,b)=>a.t-b.t);F_DAY.set(key,day);if(F_DAY.size>4)F_DAY.delete(F_DAY.keys().next().value);return day;}
const serviceDay=t=>Math.floor((t/36e5+3)/24);

/* ---------- the ferry clock: the time on the page, running on from wherever the slider was left ---------- */
let fKey='',fBase=0,fSim=0;
function ferryNow(){const k=timeMode==='live'?'live'+simSpeed:'set'+manualHour;if(k!==fKey){fKey=k;fBase=simDate().getTime();fSim=simT;}
  return k==='live1'?Date.now():fBase+(simT-fSim)*1e3;}
const ferries=FLEET.map(d=>({d,len:d.len,wid:d.wid,x:0,y:0,a:0,vis:false,state:'away',ferry:true}));
function ferryAt(b,t){ // -> pose, or null when she is at Rottnest, in Perth or beyond the map
  for(const m of b.mv)if(t>=m.s0&&t<m.s1){const q=onPath(m.r,(t-m.s0)/1e3);return{x:q.x,y:q.y,a:q.a,v:q.v,m};}
  for(const s of b.stays)if(t>=s.a&&t<=s.z){const p=berthPose(s.id,b.v);return{x:p.x,y:p.y,a:p.a,v:0,s};}
  return null;}
/* She keeps to the timetable. If a hull is in her way she waits, then makes up the time (f.lag, ms behind). */
function updateFerries(dt=0){const t=ferryNow(),day=ferryDay(serviceDay(t));ferries.forEach(f=>{const b=day.boats.find(b=>b.v===f.d);if(Math.abs(t-(f.t||0))>6e4)f.lag=0;f.t=t;f.lag=f.lag||0;
  let q=ferryAt(b,t-f.lag);if(q&&q.m&&dt){for(const u of[0,2e3,5e3]){const n=ferryAt(b,t-f.lag+u);if(n&&n.m&&(hullAt(f,{x:n.x,y:n.y,a:n.a,len:f.len,wid:f.wid},.3)||(u&&[ships,tugs,boats].some(L=>L.some(w=>hullsMeet({x:n.x,y:n.y,a:n.a,len:f.len,wid:f.wid},w,4)))))){f.lag+=dt*1e3;q=ferryAt(b,t-f.lag);break;}else if(u===5e3)f.lag=Math.max(0,f.lag-dt*400);}}
  f.b=b;f.vis=!!q;f.now=q;if(q){f.x=q.x;f.y=q.y;f.a=q.a;f.v=q.v;f.state=q.m?'under way':'berthed';}else f.state='away';});}
const fhm=t=>new Date(t+8*36e5).toISOString().slice(11,16);
function ferryStatus(f){const q=f.now,t=ferryNow();
  if(!q){const m=f.b.mv.find(m=>m.s0>t);if(!m)return'Away until tomorrow';return m.k[0]==='P'||(m.k==='RP')?(m.k[0]==='P'?'In Perth or on the Swan River':'At Rottnest Island'):'At Rottnest Island or on the crossing';}
  if(q.s){const n=q.s.nx;return'Alongside, '+FBERTH[q.s.id].n+(n?'. '+(n.pos?'Positioning run':'Departs')+' '+fhm(q.s.z):'. Finished for the day');}
  const m=q.m,pos=m.g.pos?' (positioning run, assumed)':'';if(m.k==='PR')return'Passing through from Perth, due at Rottnest '+fhm(m.q.t);if(m.k==='RP')return'Passing through to Perth, due '+fhm(m.q.t);
  return m.B?'Arriving at '+TERM[m.q.l]+(m.fix==='arr'?', due '+fhm(m.q.t):'')+pos:'To Rottnest Island, left '+TERM[m.p.l]+' '+fhm(m.p.t)+pos;}
/* published departures and arrivals at the two Fremantle terminals after time t */
function ferryBoard(t,n){const k=serviceDay(t),ev=ferryDay(k).events.concat(ferryDay(k+1).events).filter(e=>e.t>t-30e3);return{dep:ev.filter(e=>e.dep).slice(0,n),arr:ev.filter(e=>!e.dep).slice(0,n)};}
