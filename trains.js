/* Transperth Fremantle Line: timetable, track paths and train positions. Shared by the 3D page and the map view; needs geo.js.
   Times: Transperth "Fremantle Line" timetable, effective 1 November 2026 (read 29 Dec 2026).
   In the timetable every train to Fremantle leaves North Fremantle 5 min before it arrives, and every train to Perth leaves North Fremantle 4 min after it departs.
   Not published, so estimated: train lengths and types on each trip, gradients, and the empty trains that start and end the day. */
const TRAINS=(function(){
  /* ---------- timetable, minutes after midnight; services after midnight belong to the evening before ---------- */
  const T=(a,b,step)=>{const m=t=>{const[h,q]=t.split(':');return h*60+ +q;},r=[];for(let t=m(a);t<=m(b);t+=step)r.push(t);return r;};
  const TT={
    week:{arr:[...T('5:49','9:49',12),...T('10:02','14:47',15),...T('15:01','18:49',12),...T('19:02','21:47',15),...T('22:17','24:47',30)],
          dep:[...T('5:22','9:10',12),...T('9:24','14:09',15),...T('14:22','18:10',12),...T('18:24','21:09',15),...T('21:38','24:08',30)]},
    sat:{arr:[...T('5:47','6:47',30),...T('7:02','20:47',15),...T('21:17','24:47',30),25*60+45,26*60+45],
         dep:[...T('5:54','6:54',30),...T('7:09','20:09',15),...T('20:38','24:38',30),25*60+8,25*60+50,26*60+50]},
    sun:{arr:[...T('7:17','20:47',15),...T('21:17','24:47',30)],dep:[...T('7:24','20:09',15),...T('20:38','24:08',30)]}};
  TT.fri={arr:[...TT.week.arr,25*60+45,26*60+45],dep:[...TT.week.dep,24*60+38,25*60+8,25*60+50,26*60+50]};
  // WA public holidays run to the Sunday timetable (wa.gov.au). Christmas Day can differ from it.
  const HOL=new Set(['2026-12-25','2026-12-26','2026-12-28','2027-01-01','2027-01-26','2027-03-01','2027-03-26','2027-03-28','2027-03-29','2027-04-25','2027-04-26','2027-06-07','2027-09-27','2027-12-25','2027-12-26','2027-12-27','2027-12-28']);
  const DAY=864e5,PT=8*36e5,dayOf=ms=>Math.floor((ms+PT)/DAY);           // Perth calendar day number
  const kind=d=>{const t=new Date(d*DAY),w=t.getUTCDay();return HOL.has(t.toISOString().slice(0,10))||w===0?'sun':w===6?'sat':w===5?'fri':'week';};

  /* ---------- track ---------- */
  const join=ids=>{let p=[];ids.forEach(id=>{const f=GEO.rail[Math.abs(id)][1],q=[];for(let i=0;i<f.length;i+=2)q.push([f[i],f[i+1]]);if(id<0)q.reverse();if(p.length){const e=p[p.length-1];if(Math.hypot(e[0]-q[0][0],e[1]-q[0][1])>3)throw new Error('track gap at '+id);q.shift();}p=p.concat(q);});return p;};
  const XE=3262,cut=p=>{const r=[];for(let i=0;i<p.length;i++){if(p[i][0]>XE){const a=p[i-1],b=p[i],t=(XE-a[0])/(b[0]-a[0]);r.push([XE,a[1]+(b[1]-a[1])*t]);break;}r.push(p[i]);}return r;};
  // on the river bridge both tracks follow the bridge's own rails, 2.4 m either side of its centre line
  const BS=[1494.1,429.7],BN=[1657,319.3],BL=Math.hypot(BN[0]-BS[0],BN[1]-BS[1]),bx=(BN[0]-BS[0])/BL,by=(BN[1]-BS[1])/BL;
  const onBridge=(p,v)=>{const u=q=>(q[0]-BS[0])*bx+(q[1]-BS[1])*by,at=s=>[BS[0]+bx*s-by*v,BS[1]+by*s+bx*v];const i=p.findIndex((q,k)=>k>3&&q[0]>1400&&u(q)>-25),j=p.findIndex((q,k)=>k>i-1&&q[0]>1400&&u(q)>BL+2);return[...p.slice(0,i),at(-8),at(0),at(BL/2),at(BL),at(BL+4),...p.slice(j)];};
  const smooth=(p,n=2)=>{for(let k=0;k<n;k++){const r=[p[0]];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];r.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75]);}r.push(p[p.length-1]);p=r;}return p;};
  const STEP=2,path=p=>{const r=[];let c=0,n=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);while(n<=c+L){const t=(n-c)/(L||1);r.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);n+=STEP;}c+=L;}return{p:r,len:(r.length-1)*STEP};};
  const at=(R,s)=>{const k=Math.max(0,Math.min(R.p.length-1.001,s/STEP)),i=Math.floor(k),t=k-i,a=R.p[i],b=R.p[i+1];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];};
  const near=(R,x,y)=>{let bi=0,bd=1e18;for(let i=0;i<R.p.length;i++){const d=(R.p[i][0]-x)**2+(R.p[i][1]-y)**2;if(d<bd){bd=d;bi=i;}}return bi*STEP;};
  const plat=[42,19,10,14,11,13];
  const down=path(smooth(onBridge(cut(join([...plat,-12,-38,-39,-37,-36,-35,-34,-40,-33])),2.4)));   // southern track, trains to Fremantle (drive on the left)
  const up=path(smooth(onBridge(cut(join([...plat,17,16,26,25,24,27,28,29,31,30,32])),-2.4)));       // platform 1, over the crossover, then the northern track to Perth
  /* ---------- height of the rails above the ground track: up to the river bridge, over Peter Hughes Drive and Tydeman Road, down before North Fremantle ---------- */
  const DECK=10.17,uS=near(up,...BS),uN=near(up,...BN),uX=near(up,1122,478),uT=near(up,1826,-40),NF=[2459,-605.5],uNF=near(up,...NF);
  const KP=[[uX+45,0],[uS-30,DECK],[uN+30,DECK],[uT+45,7.1],[uNF-190,0]];
  const lin=u=>{if(u<=KP[0][0]||u>=KP[4][0])return 0;for(let i=0;i<4;i++)if(u<=KP[i+1][0])return KP[i][1]+(KP[i+1][1]-KP[i][1])*(u-KP[i][0])/(KP[i+1][0]-KP[i][0]);};
  const hU=u=>{let s=0;for(let k=-7;k<=7;k++)s+=lin(u+k*4);return s/15;};
  up.h=up.p.map((q,i)=>hU(i*STEP));down.h=down.p.map(q=>q[0]<1100||q[0]>2700?0:hU(near(up,q[0],q[1])));
  for(let k=0;k<3;k++)down.h=down.h.map((h,i,a)=>i&&i<a.length-1?(a[i-1]+h*2+a[i+1])/4:h);
  const pose=(R,s)=>{const q=at(R,s),a=at(R,s-8.5),b=at(R,s+8.5),H=u=>{const k=Math.max(0,Math.min(R.h.length-1.001,u/STEP)),i=Math.floor(k);return R.h[i]+(R.h[i+1]-R.h[i])*(k-i);},ha=H(s-8),hb=H(s+8);return{x:q[0],y:q[1],a:Math.atan2(b[1]-a[1],b[0]-a[0]),h:H(s),p:Math.atan2(hb-ha,16)};};
  // approach embankments and the openings where a road passes underneath
  const RW=[0,5,7,11,15,18],roads=GEO.road.filter(r=>{const f=r[1];for(let i=0;i<f.length;i+=2)if(f[i]>1050&&f[i]<2700)return true;return false;});
  const roadGap=(x,y)=>{let m=1e9;for(const r of roads){const f=r[1];for(let j=2;j<f.length;j+=2){const ax=f[j-2],ay=f[j-1],dx=f[j]-ax,dy=f[j+1]-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x-ax-dx*t,y-ay-dy*t)-RW[r[0]]/2;if(d<m)m=d;}}return m;};
  let _r=null;const ramps=()=>{if(_r)return _r;_r=[];for(const[a,b]of[[KP[0][0]-28,uS],[uN,KP[4][0]+28]]){const S=[];for(let u=a;;u=Math.min(b,u+4)){const q=at(up,u),n0=at(up,u-4),n1=at(up,u+4),l=Math.hypot(n1[0]-n0[0],n1[1]-n0[1])||1,nx=-(n1[1]-n0[1])/l,ny=(n1[0]-n0[0])/l;
      let w=at(down,near(down,q[0],q[1]));const v=(w[0]-q[0])*nx+(w[1]-q[1])*ny;const L=[q[0]-nx*2.9,q[1]-ny*2.9],Rr=[q[0]+nx*(v+2.9),q[1]+ny*(v+2.9)],h=up.h[Math.round(u/STEP)]||0;
      const g=Math.min(roadGap(...L),roadGap(...Rr),roadGap(q[0]+nx*v/2,q[1]+ny*v/2));S.push({u,q,w:[q[0]+nx*v,q[1]+ny*v],L,R:Rr,h,open:(u>uS-31)&&u<=uS||u>uT-18&&u<uT+18,gap:g});if(u>=b)break;}_r.push(S);}return _r;};

  /* ---------- movements: arrivals are paired with the next departure; trains keep to platform 1, as the timetable shows ---------- */
  const LEN={A:24.21,B:24.21},PX=338;                      // the platform stop: the Perth end of a four-car train stands here
  const sP={in:near(down,PX,512),out:near(up,PX,512)},nfD=near(down,...NF),nfU=near(up,...NF);
  const form=(k,t,i)=>{const pk=(k==='week'||k==='fri')&&((t>=390&&t<=550)||(t>=930&&t<=1120));if(pk&&i%4===1)return'B3';return t>=1200?'A2':'A4';};
  const cache=new Map();
  function day(d){let R=cache.get(d);if(R)return R;const k=kind(d),A=TT[k].arr,D=TT[k].dep;R=[];let i=0,j=0;
    while(i<A.length||j<D.length){const a=i<A.length?A[i]:1e9,p=j<D.length?D[j]:1e9;
      if(p<=a){R.push({arr:p-6,dep:p,ein:true,eout:false,f:form(k,p,j)});j++;}                                // no train waiting: one comes in empty
      else{const nx=i+1<A.length?A[i+1]:1e9;if(p<nx){R.push({arr:a,dep:p,ein:false,eout:false,f:form(k,a,i)});j++;}else R.push({arr:a,dep:Math.min(a+6,nx-6),ein:false,eout:true,f:form(k,a,i)});i++;}}
    // a train due within a minute of the last one leaving runs 45 s behind it, so the platform road is clear
    for(let q=1;q<R.length;q++)if(R[q].arr-R[q-1].dep<2)R[q].late=45;
    if(cache.size>6)cache.clear();cache.set(d,R);return R;}
  // stop-to-stop run: speed up, hold, slow down, arriving exactly on time
  const ACC=.75,run=(D,T,t)=>{if(t<=0)return 0;if(t>=T)return D;const q=ACC*ACC*T*T-4*ACC*D,v=q>0?(ACC*T-Math.sqrt(q))/2:ACC*T/2,k=q>0?1:D/(ACC*T*T/4),ta=v/ACC;return k*(t<ta?ACC*t*t/2:t>T-ta?(v*T-v*ta)-ACC*(T-t)**2/2:v*t-v*ta/2);};
  const VL=18,DW=30,away=t=>{const ta=VL/ACC;return t<=0?0:t<ta?ACC*t*t/2:VL*(t-ta/2);};               // running on towards Victoria Street, 65 km/h
  /* train m of a day at time t (seconds): distance from the platform stop towards Perth */
  function place(m,t){const lt=m.late||0,a=m.arr*60+lt,d=m.dep*60;const DI=nfD-sP.in,DO=nfU-sP.out;
    if(t<a){if(m.ein){const T=DI/11;return t>a-T?{dir:'in',s:sP.in+DI-run(DI,T,t-a+T)*1}:null;}
      const n=m.arr*60-300;return t>=n?{dir:'in',s:nfD-run(DI,300+lt,t-n)}:t>=n-DW?{dir:'in',s:nfD,nf:true}:{dir:'in',s:nfD+away(n-DW-t)};}
    if(t<d)return{dir:t<(a+d)/2?'in':'out',s:t<(a+d)/2?sP.in:sP.out,stop:true};
    if(m.eout)return{dir:'out',s:sP.out+away(t-d)*.8};
    const n=d+240;return t<n-DW?{dir:'out',s:sP.out+run(DO,240-DW,t-d)}:t<n?{dir:'out',s:nfU,nf:true}:{dir:'out',s:nfU+away(t-n)};}
  /* every train in the model: s is the Perth end of the train at Fremantle, the middle at North Fremantle */
  function trains(ms){const r=[],d0=dayOf(ms);for(const d of[d0-1,d0]){const t=(ms+PT-d*DAY)/1000;for(const m of day(d)){if(t<(m.arr-12)*60||t>(m.dep+12)*60)continue;const q=place(m,t);if(!q)continue;
      const R=q.dir==='in'?down:up,n=+m.f[1],L=n*LEN[m.f[0]],s0=q.dir==='in'?sP.in:sP.out,sn=q.dir==='in'?nfD:nfU;
      const k=Math.max(0,Math.min(1,(q.s-s0)/(sn-s0))),pe=q.s+L/2*k;                                          // Perth end; eases from end-aligned to centred on the island platform
      if(pe-L>R.len)continue;const cars=[];for(let i=0;i<n;i++){const s=pe-(i+.5)*LEN[m.f[0]];if(s>R.len-1||s<1)continue;const c=pose(R,s);c.i=i;c.n=n;c.s=s;cars.push(c);}
      if(cars.length)r.push({f:m.f,m,d,dir:q.dir,s:q.s,stop:!!q.stop,nf:!!q.nf,out:q.dir==='in'?m.ein:m.eout,cars,R});}}return r;}
  // level crossing at Peter Hughes Drive, Victoria Quay: closed from about 25 s before a train until it has cleared
  const XC={x:1121.5,y:483};let xm=-1,xv=false;
  const crossing=ms=>{const q=Math.floor(ms/250);if(q===xm)return xv;xm=q;xv=false;for(const t of trains(ms)){if(t.stop)continue;const g=t.cars.map(c=>c.x),a=Math.min(...g)-13,b=Math.max(...g)+13;if(b>XC.x-(t.dir==='out'?330:6)&&a<XC.x+(t.dir==='in'?330:6)){xv=true;break;}}return xv;};
  const hm=t=>String(Math.floor(t/60)%24).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
  function next(ms,n=3){const o={arr:[],dep:[]},d0=dayOf(ms);for(const d of[d0-1,d0,d0+1]){const t=(ms+PT-d*DAY)/6e4,k=TT[kind(d)];for(const w of['arr','dep'])for(const m of k[w])if(m>=t&&o[w].length<n)o[w].push({t:hm(m),in:Math.ceil(m-t)});}return o;}
  const label={week:'Monday to Friday',fri:'Friday',sat:'Saturday',sun:'Sunday and public holiday'};
  return{TT,day,kind,place,trains,next,crossing,ramps,down,up,at,near,pose,roadGap,hm,XC,NF,uNF,uS,uN,uX,uT,dayName:ms=>label[kind(dayOf(ms))],dayOf,PT,DAY,info:{sP,nfD,nfU,KP}};
})();
if(typeof module!=='undefined')module.exports=TRAINS;
