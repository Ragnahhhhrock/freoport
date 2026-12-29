/* Passengers at Fremantle and North Fremantle stations: who gets off each train, who waits, and who gets on. Shared by the 3D page and the map view; needs geo.js, trains.js and people.js.
   Everyone is worked out from the timetable and the clock, so the same train always has the same people and the time slider can jump anywhere.
   How many: Fremantle had 1,481,023 passengers and North Fremantle 168,147 in 2013-14 (Wikipedia, read 29 Dec 2026), about 4,060 and 460 a day. The spread over the day and between trains is an estimate.
   Getting in and out: Fremantle through the station building; North Fremantle over a pedestrian crossing (Transperth station page). Which end of the platform the crossing is at is an estimate. */
const RIDERS=(function(){
  const TR=TRAINS,V=1.35,GAP=.75,TOP=1.38,DOORS=[-5.9,5.9];            // walking speed, space between people in a lane, platform height above the ground, doors along a car
  const curve=(p,h)=>{for(let i=1;i<p.length;i++)if(h<=p[i][0]){const a=p[i-1],b=p[i];return a[1]+(b[1]-a[1])*Math.max(0,(h-a[0])/(b[0]-a[0]));}return p[p.length-1][1];};
  // people per train at Fremantle by hour: on = towards Perth, off = from Perth
  const WE={on:[[6,12],[9,32],[12,52],[15,78],[18,68],[21,48],[24,46],[27,30]],off:[[6,8],[9,52],[11,80],[14,72],[17,52],[20,40],[23,16],[27,6]]};
  const N={week:{on:[[5,18],[7,58],[8.5,62],[10,42],[14,44],[16,62],[18,50],[20,26],[24,14]],off:[[5,10],[7,40],[8.5,56],[10,44],[14,42],[16,56],[17.5,68],[19,42],[21,20],[24,10]]},sat:WE,sun:{on:WE.on.map(p=>[p[0],p[1]*.85]),off:WE.off.map(p=>[p[0],p[1]*.85])}};
  N.fri={on:[...N.week.on.slice(0,7),[20,34],[24,46],[27,34]],off:[...N.week.off.slice(0,7),[19,52],[21,34],[24,12],[27,6]]};
  const NFK=.052;                                                       // North Fremantle, as a share of the same train at Fremantle, each way

  /* ---------- places ---------- */
  const FY=x=>TR.at(TR.down,TR.near(TR.down,x,512))[1];                 // track at Fremantle
  const EX=[[194,526.05,.62],[134.4,527.6,.38]];                         // ways out: the opening beside the main block, and the main hall; share of people using each
  const nf=(d,v)=>{const q=TR.pose(TR.up,TR.info.nfU+d);return[q.x-Math.sin(q.a)*v,q.y+Math.cos(q.a)*v];};
  const wid=d=>{const q=TR.pose(TR.up,TR.info.nfU+d),w=TR.at(TR.down,TR.near(TR.down,q.x,q.y));return(w[0]-q.x)*-Math.sin(q.a)+(w[1]-q.y)*Math.cos(q.a);}; // between the two tracks
  const NX={end:-50,foot:-62,d:-65,w0:wid(-65),wm:wid(0)};               // platform end, foot of the ramp, and the crossing over the track from Perth
  const PT=TR.PT,DAY=TR.DAY;
  // middle of each car while the train stands at a station; same rule as trains.js
  const cars=(f,at,dir)=>{const n=+f[1],R=dir==='in'?TR.down:TR.up,L=24.21,pe=at==='F'?TR.info.sP[dir]:(dir==='in'?TR.info.nfD:TR.info.nfU)+n*L/2;return Array.from({length:n},(_,i)=>TR.pose(R,pe-(i+.5)*L));};
  const doorsOf=(f,at,dir)=>cars(f,at,dir).flatMap(c=>DOORS.map(u=>({x:c.x+Math.cos(c.a)*u,y:c.y+Math.sin(c.a)*u,a:c.a,s:at==='F'||dir==='out'?1:-1}))); // s: which side the platform is on

  /* ---------- the crossing at North Fremantle is shut while a train from Perth is on it or about to be ---------- */
  const shutC=new Map();
  function shut(d){let R=shutC.get(d);if(R)return R;R=[];const X=TR.info.nfD+NX.d;for(const m of TR.day(d)){const a=m.arr*60+(m.late||0),n=m.ein?null:m.arr*60-300,L=+m.f[1]*24.21;let t0=n&&n-7,t1=n;
      for(let t=n||a-420;t<a;t++){const q=TR.place(m,t);if(!q||q.dir!=='in')continue;const c=q.s-X;if(c>L/2+45)continue;if(c<-L/2-4)break;t0=t0||t;t1=t;}if(t0)R.push([t0-3,t1+2]);} // from a few seconds before the front reaches it until the back is clear
    R.sort((a,b)=>a[0]-b[0]);if(shutC.size>6)shutC.clear();shutC.set(d,R);return R;}
  const free=(d,t,need)=>{for(const[a,b]of shut(d))if(t+need>a&&t<b)t=b;return t;};

  /* ---------- one person: a list of [time, x, y, height] with walks in between ---------- */
  const line=(t,x,y,z)=>({k:[[t,x,y,z]],to(x,y,z,v=V){const e=this.k[this.k.length-1];this.k.push([e[0]+Math.hypot(x-e[1],y-e[2])/v,x,y,z===undefined?e[3]:z]);return this;},till(t){const e=this.k[this.k.length-1];if(t>e[0])this.k.push([t,e[1],e[2],e[3]]);return this;},get t(){return this.k[this.k.length-1][0];}});
  const shift=(k,s)=>k.forEach(e=>e[0]+=s);
  const rngOf=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const slots=()=>{const L=[];return{ok:p=>L.every(q=>Math.abs(q-p)*V>=GAP),add:p=>L.push(p)};};
  const count=(R,v)=>Math.floor(v)+(R()<v%1?1:0);

  /* everyone who uses one train at one station. a, b: when it stops and when it leaves, in seconds of day d */
  function build(d,m,at,dir,a,b,prev){
    const F=at==='F',R=rngOf((d*7919+m.arr*131+m.dep*17+(F?0:dir==='in'?1:2)*977)|0),P=[],D=doorsOf(m.f,at,dir),kd=N[TR.kind(d)],h=a/3600,vary=(.75+R()*.5)*1.25;
    const size=+m.f[1]===2?.6:1,on=(F&&m.eout)?0:curve(kd.on,b/3600)*vary*size,off=(F&&m.ein)?0:curve(kd.off,h)*vary*size;
    // out trains at North Fremantle: people going to Perth get on, a few from Fremantle get off; in trains the other way round
    const nOn=count(R,F?on:dir==='out'?on*NFK*1.5:off*NFK*.5),nOff=count(R,F?off:dir==='in'?off*NFK*1.5:on*NFK*.5);
    const open=a+2.5,close=b-5,last=D.map(()=>open-.2),mk=(l,inA,inB,face)=>{const p=look(R);p.kk=p.k;p.k=l.k;p.inA=inA;p.inB=inB;p.face=face;p.d=[0];for(let i=1;i<l.k.length;i++)p.d.push(p.d[i-1]+Math.hypot(l.k[i][1]-l.k[i-1][1],l.k[i][2]-l.k[i-1][2]));p.fade=!F;p.id=[d,m.arr,m.dep,at,dir,P.length].join();P.push(p);};
    const inside=(q,v)=>[q.x-Math.sin(q.a)*q.s*v,q.y+Math.cos(q.a)*q.s*v];   // v metres from the middle of the track towards the platform
    const away=[];                                                       // [door x or d, time they pass it] for people getting off
    if(F){
      const L=[515.5,516.12,516.74].map(y=>({y,s:slots()})),B=[517.7,518.34].map(y=>({y,s:slots()}));
      for(let i=0;i<nOff;i++){const j=Math.floor(R()*D.length),q=D[j],e=EX[R()<EX[0][2]?0:1],l0=Math.floor(R()*3);let t=last[j]+.95+R()*.5,ln=null,p;
        for(let g=0;g<400&&!ln;g++){for(let c=0;c<3&&!ln;c++){const l=L[(l0+c)%3],tl=t+(l.y-inside(q,.9)[1])/V;p=tl+q.x/V;if(l.s.ok(p))ln=l;}if(!ln)t+=.25;}
        if(!ln||t>close-1)continue;ln.s.add(p);last[j]=t;const o=-.3-.62*L.indexOf(ln);const s=inside(q,.9),l=line(t,...s,TOP).to(q.x,ln.y).to(e[0]+o,ln.y).to(e[0]+o,e[1]);away.push([q.x,p]);mk(l,0,l.k[0][0]+.75,0);}
      const start=D.map((q,j)=>Math.min(Math.max(last[j]+1.5,...away.filter(w=>w[0]>=q.x-.5).map(w=>w[1]-q.x/V+1)),Math.max(last[j]+1.5,close-24)));
      const wait=D.map(()=>[]),used=D.map(()=>new Set()),door=D.map(()=>slots()),e0=Math.max(a-330,prev===null?-1e9:prev+25),e1=close-6;
      const want=Array.from({length:nOn},()=>{const u=R();return e0+(e1-e0)*(u<.75?u:.4+R()*.6);}).sort((x,y)=>x-y);
      for(let g of want){const j=Math.floor(R()*D.length),q=D[j],e=EX[R()<EX[0][2]?0:1],kb=R()<.5?0:1,o=.35+kb*.64,ln=B[kb],Yc=ln.y,run=(e[1]-Yc)/V+(q.x-e[0]-o)/V;
        const ph=()=>g+(e[1]-Yc)/V-(e[0]+o)/V;let c=0;while(!ln.s.ok(ph())&&c++<200)g+=.25;
        const l=line(g,e[0]+o,e[1],TOP).to(e[0]+o,Yc);let arrive=g+run;const s=inside(q,.9);
        if(arrive<start[j]){// waits behind the line, then goes to the door
          let k=-1;for(let c=0;c<20&&k<0;c++){const r=Math.floor(R()*15);if(!used[j].has(r))k=r;}if(k<0)continue;used[j].add(k);const sx=q.x-5.25+k*.75;ln.s.add(ph());l.to(sx,Yc).to(sx,518.98);wait[j].push({l,q,s,sx,o:Math.abs(sx-q.x)});}
        else{let c=0,td=arrive+(Yc-515)/V;while((!door[j].ok(td)||!ln.s.ok(ph()))&&c++<200){g+=.25;td+=.25;arrive+=.25;}if(td>close-2.5)continue;door[j].add(td);ln.s.add(ph());shift(l.k,g-l.k[0][0]);l.to(q.x,Yc).to(...s);mk(l,l.t-.75,1e9,0);}}
      wait.forEach((w,j)=>{w.sort((x,y)=>x.o-y.o);let t=start[j];for(const v of w){const mid=v.q.x+(v.sx-v.q.x)*.2,go=Math.hypot(v.sx-mid,1.98)/V+Math.hypot(mid-v.q.x,2)/V;let td=Math.max(v.l.t+2,t)+go,c=0;while(!door[j].ok(td)&&c++<400)td+=.2;if(td>close-1.5)continue;door[j].add(td);v.l.till(td-go).to(mid,517).to(v.q.x,515).to(...v.s);mk(v.l,v.l.t-.75,1e9,-Math.PI/2);}});
    }else{
      const sd=dir==='out'?-1:1,I=TR.info[dir==='in'?'nfD':'nfU'],n=+m.f[1],dn=D.map((q,j)=>n*24.21/2-(Math.floor(j/2)+.5)*24.21+DOORS[j%2]),put=(d,o)=>nf(d,wid(d)/2+sd*o),w=NX.w0; // doors as metres along the platform from its middle
      const Lo=slots(),Lb=slots();
      for(let i=0;i<nOff;i++){const j=Math.floor(R()*D.length),q=D[j],o=1.95+R()*.35;let t=last[j]+1+R()*.6,g=0;while(!Lo.ok(t+dn[j]/V)&&g++<99)t+=.25;if(t>close-1)continue;Lo.add(t+dn[j]/V);last[j]=t;
        const l=line(t,...inside(q,.9),TOP).to(...put(dn[j],o)),side=.35+R()*.45;for(let u=Math.floor((dn[j]-1)/20)*20;u>-44;u-=20)if(u<dn[j]-2)l.to(...put(u,o));
        l.to(...nf(NX.end+2,wid(NX.end+2)/2+side)).to(...nf(NX.foot,wid(NX.foot)/2+side),.17);const ac=NX.d-.95+(P.length%3)*.55,bk=2.6+Math.floor(P.length/3)*.75;l.to(...nf(ac,w-bk),.17);const c=free(d,l.t,5+bk/V);l.till(c).to(...nf(ac,w-1.5),.33).to(...nf(ac,w+1.5),.33).to(...nf(ac,w+7.5),.17);mk(l,0,l.k[0][0]+.75,0);}
      const e1=a-8,e0=Math.max(a-400,-1e9),st=D.map((q,j)=>last[j]+1.6);
      const door=D.map(()=>slots()),used=new Set();
      for(let i=0;i<nOn;i++){const j=Math.floor(R()*D.length),q=D[j],side=-.35-R()*.45,o=1.25;let k=0;while(used.has(j*9+k)&&k<8)k++;used.add(j*9+k);const ds=dn[j]+(k%2?-1:1)*(.5+k*.45);
        const go=g=>{const l=line(g,...nf(NX.d+.55-side,w+7.5),.17).to(...nf(NX.d+.55-side,w+2.6),.17);const c=free(d,l.t,5);l.till(c).to(...nf(NX.d+.55-side,w+1.5),.33).to(...nf(NX.d+.55-side,w-1.5),.33).to(...nf(NX.foot,wid(NX.foot)/2+side),.17).to(...nf(NX.end+2,wid(NX.end+2)/2+side),TOP);
          for(let u=-40;u<ds-2;u+=20)l.to(...put(u,o+.45));return l.to(...put(ds,o));};
        const len=go(0).t-0;let g=e0+R()*Math.max(1,e1-e0-120),l=null;for(let c=0;c<99;c++){l=go(g);if(Lb.ok(l.t-ds/V)||c>90)break;g-=.3;}if(l.t>close-6)continue;Lb.add(l.t-ds/V);
        const wk=Math.hypot(...put(ds,o).map((v,z)=>v-inside(q,.9)[z]))/V;let td=Math.max(st[j],l.t+1)+wk,c=0;while(!door[j].ok(td)&&c++<99)td+=.2;if(td>close-1)continue;door[j].add(td);l.till(td-wk).to(...inside(q,.9));mk(l,l.t-.75,1e9,D[j].a-sd*-Math.PI/2);}
    }
    return P;}
  const look=R=>{const r=Math.random;Math.random=R;try{return PEOPLE.look(false);}finally{Math.random=r;}};

  /* ---------- everyone on the platforms at one moment ---------- */
  const cache=new Map();
  function visits(ms){const r=[],d0=TR.dayOf(ms);for(const d of[d0-1,d0]){const t=(ms+PT-d*DAY)/1000,Q=TR.day(d);for(let i=0;i<Q.length;i++){const m=Q[i];if(t<m.arr*60-1100||t>m.dep*60+800)continue;const lt=m.late||0;
      const add=(at,dir,a,b,prev)=>{if(t>a-620&&t<b+260)r.push({d,t,m,at,dir,a,b,prev});};
      add('F','in',m.arr*60+lt,m.dep*60,i?Q[i-1].dep*60:null);if(!m.ein)add('NF','in',m.arr*60-330,m.arr*60-300);if(!m.eout)add('NF','out',m.dep*60+210,m.dep*60+240);}}return r;}
  let lm=NaN,lr=[];
  function at(ms){if(ms===lm)return lr;lm=ms;const o=[];for(const v of visits(ms)){const key=v.d+v.at+v.dir+v.m.arr+'-'+v.m.dep;let P=cache.get(key);if(!P){if(cache.size>40)cache.clear();P=build(v.d,v.m,v.at,v.dir,v.a,v.b,v.prev);cache.set(key,P);}
      for(const p of P){const K=p.k,n=K.length-1,t=v.t;if(t<K[0][0]||t>=K[n][0])continue;let i=0;while(t>=K[i+1][0])i++;const a=K[i],b=K[i+1],T=b[0]-a[0]||1e-6,f=(t-a[0])/T,dx=b[1]-a[1],dy=b[2]-a[2],D=Math.hypot(dx,dy),mv=D/T;
        let g=p.face;if(mv>.05){g=Math.atan2(dy,dx);const c=i&&Math.min(1,(t-a[0])/.35);if(i&&c<1){let j=i-1;const q=K[j],e=K[i],pd=Math.hypot(e[1]-q[1],e[2]-q[2]),pa=pd>.05?Math.atan2(e[2]-q[2],e[1]-q[1]):p.face;const w=g-pa;g=pa+Math.atan2(Math.sin(w),Math.cos(w))*c;}}
        const s=p.fade?Math.min(1,p.inB<1e8?(K[n][0]-t)/.7:(t-K[0][0])/.7):1;
        o.push({p,x:a[1]+dx*f,y:a[2]+dy*f,z:a[3]+(b[3]-a[3])*f,a:g,s,mv,ph:(p.d[i]+D*f)*4.1/p.kk%6.28318,in:t<p.inB&&p.inA===0||p.inA>0&&t>p.inA,wait:mv<.05,at:v.at});}}
    return lr=o;}
  // give everyone their place for this tick (personal-space.js); o.q is where they really are
  function crowd(ms){for(const o of at(ms))o.q=SPACE.want(o.p.id,o.x,o.y,o.a,o.p.kk,o.z,.5);}
  /* open doors on the platform side: q is how far through opening, 0 to 1, at a steady rate; the drawing eases it. Opening ends before the first person steps off, and closing starts after the last one is in */
  function doors(ms){const o=[];for(const v of visits(ms)){const t=v.t,q=Math.max(0,Math.min(1,(t-v.a-.6)/2.1,(v.b-1.2-t)/2.1));if(q<=0)continue;for(const e of doorsOf(v.m.f,v.at,v.dir))o.push({...e,q});}return o;}
  return{at,crowd,doors,visits,build,shut,nf,wid,NX,EX,FY,TOP,V,N};
})();
if(typeof module!=='undefined')module.exports=RIDERS;
