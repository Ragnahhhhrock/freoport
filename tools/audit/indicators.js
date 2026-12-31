/* Checks that every road vehicle signals before it turns or changes lane. Bicycles are left out on purpose.
   node tools/audit/indicators.js [page=/map/] [simulated seconds=900] [hour=16.5]
   Turns are found from the ground the vehicle really covered, not from the code that switches the signal on: its heading changes by more than 40 degrees within 22 m at a junction.
   noSignal: turned without signalling that way, or with the other side on (must be 0). late: the signal came on less than 1.5 seconds and 12 m before the turn (close to 0). quick: two opposite turns straight after each other, where there is no room for an earlier signal. Roundabouts have a check of their own. lane: changed lane without a signal, laneLate: with less than a second of it.
   noExit: came off a roundabout without a left signal (must be 0). needless: a signal that ended with neither a turn, a lane change, a roundabout nor a bus stop (close to 0). bikes: bicycles signalling (must be 0). */
const open=require('../wildlife/open');
(async()=>{const o=await open(process.argv[2]||'/map/',undefined,true),p=o.p;await p.waitForTimeout(1500);
const r=await p.evaluate(({S,h})=>{timeMode='manual';manualHour=h;simSpeed=1;const r={turns:0,noSignal:0,late:0,quick:0,lanes:0,lane:0,laneLate:0,exits:0,noExit:0,signals:0,needless:0,bikes:0,by:{},at:{}},M=new Map(),dt=.1,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const note=(k,v,q,x=[])=>{r[k]++;(r.at[k]=r.at[k]||[]).length<10&&r.at[k].push([v.t||'yard',Math.round(q.x),Math.round(q.y),...x]);},fork=q=>{let b=-1,bd=12;RT.nodes.forEach((n,i)=>{const d=Math.hypot(n[0]-q.x,n[1]-q.y);if(d<bd){bd=d;b=i;}});return b>=0&&RT.fork[b];};
 const ringAt=(x,y,a)=>{let b=null,bd=4;RT.laneAt(x,y,4,(w,d)=>{if(d<bd&&w.e.dx*Math.cos(a)+w.e.dy*Math.sin(a)>.7){bd=d;b=w.e;}});return!!(b&&b.wr);};
 for(let T=0;T<S;T+=dt){update(dt);if(CYC.V.some(v=>v.ind))r.bikes++;
  for(const v of[...RTV,...BUSV,...trucks,...cars]){if(v.dead)continue;let m=M.get(v);const s0=v.s;if(!m||s0<m.s-1){M.set(v,m={s:s0,D:0,H:[],on:0,t:0,skip:-1,seen:new Set(),born:T});}m.D+=Math.max(0,s0-m.s);m.s=s0;m.a=m.a===undefined?v.a??v.ang:m.a+wrap((v.a??v.ang)-m.a);
   const g=v.ind||0;if(g!==m.on){if(m.on){r.signals++;const a=m.H.find(q=>q.D>=m.d0)||m.H[0],turned=a?Math.abs((m.a-a.a)):1;if(turned<.15&&!m.why){note('needless',v,v,[m.on,+(m.D-m.d0).toFixed(),v.v.toFixed(1)]);}}m.on=g;m.t=T;m.d0=m.D;m.why=0;}
   if(v.ls&&v.ls.some(z=>!z.step&&z.c1>v.s-1&&z.c0<v.s+50)||v.bus&&(v.hold>0||v.off&&v.s<v.off+14)||v.li&&v.li.t>simT)m.why=1;
   const rb=v.road&&ringAt(v.x,v.y,v.a??v.ang);if(rb)m.why=1;if(v.sn&&v.sn.length){let i=v.sn.length-1;while(i>0&&v.sn[i].c>v.s)i--;const e=v.sn[i].q.e;if(m.wr&&!e.wr&&T-m.born>8){r.exits++;if(!m.H.some(q=>q.D>m.D-22&&q.g===-1))note('noExit',v,v,[g]);}m.wr=e.wr;const nx=v.q[v.q.indexOf(v.sn[i].q)+1];m.nw=!!(nx&&nx.e.wr);}m.rb=rb;
   if(!m.H.length||m.D-m.H[m.H.length-1].D>.7)m.H.push({D:m.D,T,a:m.a,x:v.x,y:v.y,g,t:m.t,d0:m.d0,rb,wr:m.wr});while(m.H.length&&m.H[0].D<m.D-60)m.H.shift();
   for(const z of v.ls||[])if(!z.step&&z.a!==z.b&&!m.seen.has(z)&&z.c0<=v.s+v.L/2){m.seen.add(z);if(T-m.born<3)continue;r.lanes++;if(g!==Math.sign(z.b-z.a))note('lane',v,v,[g,z.why]);else if(T-m.t<1)note('laneLate',v,v,[+(T-m.t).toFixed(1),z.why]);}
   if(m.D<m.skip||m.H.length<6)continue;const A=m.H.filter(q=>q.D>m.D-22),a=A[0],c=(m.a-a.a);if(Math.abs(c)<.7||A.some(q=>q.rb||q.wr)||rb||m.wr||m.nw)continue;
   const sg=Math.sign(c),k0=A.reduce((k,q,i)=>q.a*sg<=A[k].a*sg+.02?i:k,0),b=A[k0],mid=A.slice(k0).find(q=>(q.a-b.a)*sg>(m.a-b.a)*sg*.4)||b; // b: where this turn begins, after any bend the other way
   if(v.road&&!fork(mid)&&!(v.bus&&inStn(mid.x,mid.y)))continue;m.skip=m.D+18;m.why=1;if(T-m.born<8)continue;
   r.turns++;r.by[v.t||'yard']=(r.by[v.t||'yard']||0)+1;const d=Math.sign(c);const quick=m.H.some(q=>q.D<b.D&&q.D>b.D-34&&(b.a-q.a)*d<-.4)&&mid.g===d;if(quick&&(b.g!==d||b.T-b.t<1.5))r.quick++;else if(b.g!==d||mid.g!==d)note('noSignal',v,mid,[+c.toFixed(2),b.g,mid.g]);else if(b.T-b.t<1.5&&b.D-b.d0<12)note('late',v,mid,[+(b.T-b.t).toFixed(1),+(b.D-b.d0).toFixed(1)]);}
  if(T%60<dt)for(const v of M.keys())if(v.dead)M.delete(v);}
 return{...r,vehicles:RTV.length,want:rtWant(),missedTurn:RT.missed||0,removed:LV.gaveUp};},{S:+(process.argv[3]||900),h:+(process.argv[4]||16.5)});
console.log(JSON.stringify(r));await o.close();})();
