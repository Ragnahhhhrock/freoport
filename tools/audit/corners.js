/* Checks that no lane doubles back on itself at a corner, which would make vehicles jerk round.
   node tools/audit/corners.js [page=/map/] [v: list everything]
   Every turn that traffic takes is laid once (rtRoute) through the corner and the short pieces after it, for a car, a motorbike and a van, and the truck and bus routes too.
   fold: the path turns more than 100 degrees at a single point. tight: it turns more than 75 degrees within 2.2 m, a radius under 1.7 m. Both must be empty. zigzag is only for information: within 14 m the path swings more than 60 degrees further than the turn itself needs, as it does through a small roundabout. Each entry: what, where (x, y), degrees, angle of the turn, class of both roads. */
const open=require('../wildlife/open');
(async()=>{const o=await open(process.argv[2]||'/map/',undefined,true),p=o.p;await p.waitForTimeout(1500);
const r=await p.evaluate(all=>{const wr=a=>Math.atan2(Math.sin(a),Math.cos(a)),D=180/Math.PI,out={laid:0,fold:[],tight:[],zigzag:[],worst:0},seen=new Map();
 const used=(e,f)=>e.turn&&e.turn.some(t=>t&&(t.get(f.to)||0)>1e-6);
 const lay=(plan,ln,x)=>{const e=plan[0],v={road:true,X:[],Y:[],C:[],V:[],H:[],sg:[],es:[[0,e]],le:e,u:0,plan,pi:0,L:4.6,W:1.9,hv:0,spd:1,k:1,t:'car',s:0,...rtPath(e),...x};rtGate(v,v.q[0]);rtFill(v,1e6);v.l0=e.lanes.length>1?ln:0;rtPut(v,...lanePt(e,0,v.l0),e.sp);rtRoute(v,1e6);return v;};
 const look=(X,Y,tag,plan)=>{out.laid++;const P=[];for(let i=0;i<X.length;i++){const l=P[P.length-1];if(!l||Math.hypot(X[i]-l[0],Y[i]-l[1])>.05)P.push([X[i],Y[i]]);}
  const H=[],C=[0];for(let i=1;i<P.length;i++){H.push(Math.atan2(P[i][1]-P[i-1][1],P[i][0]-P[i-1][0]));C.push(C[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));}
  const add=(k,i,d)=>{const key=k+Math.round(P[i][0]/5)+','+Math.round(P[i][1]/5),q=seen.get(key);if(q){q.n++;q.by[tag]=1;if(d>q.deg){q.deg=Math.round(d);}return;}let e=null,f=null;if(plan){let b=1e9;for(let j=0;j<plan.length-1;j++){const n=RT.nodes[plan[j].to],d=Math.hypot(n[0]-P[i][0],n[1]-P[i][1]);if(d<b){b=d;e=plan[j];f=plan[j+1];}}}
   const r={at:P[i].map(Math.round),deg:Math.round(d),turn:e?Math.round(rtAng(e,f)*D):null,c:e?[e.c,f.c]:null,len:plan?plan.map(e=>+e.len.toFixed(1)):null,n:1,by:{[tag]:1}};if(all&&plan)r.path=P.slice(Math.max(0,i-7),i+8).map(q=>q.map(z=>+z.toFixed(1)).join(','));seen.set(key,r);out[k].push(r);};
  for(let i=1;i<H.length;i++){const d=Math.abs(wr(H[i]-H[i-1]))*D;out.worst=Math.max(out.worst,d);if(d>100)add('fold',i,d);}
  for(let i=1;i<H.length;i++){let s=0,j=i;for(;j<H.length&&C[j]-C[i]<=2.2;j++)s+=Math.abs(wr(H[j]-H[j-1]))*D;if(s>75){add('tight',i,s);i=j;}}
  for(let i=1;i<H.length;i++){let s=0,n=0,j=i,m=0;for(;j<H.length&&C[j]-C[i]<14;j++){const d=wr(H[j]-H[j-1]);s+=Math.abs(d);n+=d;m=Math.max(m,s-Math.abs(n));}if(m*D>60){add('zigzag',i,m*D);i=j;}}};
 const K=[['car',{}],['moto',{t:'moto',L:2.1,W:.8}],['van',{t:'van',L:5.9,W:2}]];
 const go=pl=>{const e=pl[pl.length-1],N=RT.adj[e.to].filter(f=>f.on&&f.to!==e.a&&used(e,f));if(pl.length>1&&(e.len>=16||pl.length>7||!N.length)){for(const ln of pl.some(e=>e.lanes.length>1)?[0,1]:[0])for(const[k,x]of K){let v;try{v=lay(pl,ln,x);}catch(q){continue;}look(v.X,v.Y,k,pl);}return;}if(pl.length<2||e.len<16)N.forEach(f=>go([...pl,f]));};
 RT.E.forEach(e=>{if(e.len>=16)go([e]);}); // from a road long enough to have room before the corner, as real trips do
 RT.CR.forEach(c=>[0,1].forEach(ln=>{const v=lay(c.p,ln,{L:25,W:2.6,A:{},t:'semi',hv:1});look(v.X,v.Y,'truck',c.p);}));
 if(RT.coast){try{const P=RT.coast.p||RT.coast;const v=lay(P,0,{t:'moto',L:2.1,W:.8});look(v.X,v.Y,'ricky',P);}catch(q){out.coast=String(q);}}
 [...new Set(BUSDATA.runs.map(r=>r[0]))].forEach(i=>{const q=BUS.path(i);if(q)look(q.X,q.Y,'bus');});
 for(const k of['fold','tight','zigzag'])out[k].sort((a,b)=>b.n-a.n);return out;},!!process.argv[3]);
console.log('laid',r.laid,'worst',Math.round(r.worst),r.coast||'','\nfold',r.fold.length);r.fold.forEach(q=>console.log(JSON.stringify(q)));console.log('tight',r.tight.length);r.tight.forEach(q=>console.log(JSON.stringify(q)));console.log('zigzag',r.zigzag.length);if(process.argv[3])r.zigzag.forEach(q=>console.log(JSON.stringify(q)));await o.close();})();
