/* Checks that everything that drives keeps to the road and to its lane.
   node tools/audit/lanes.js [page=/map/] [simulated seconds=900] [hour=16.5] [places to list=12]
   off: part of a vehicle past the kerb line (the edge of the drawn road, 3d/data/harbour.json, or of a bridge deck). wrong: over the middle of a two-way road away from a junction.
   Both must be 0. rightTurns: right turns off a two-lane carriageway, and how many were made from the right-hand lane (these must match).
   changes: lane changes. rightLane: share of time that vehicles on two-lane carriageways spend in the right-hand lane. */
const open=require('../wildlife/open');
(async()=>{const o=await open(process.argv[2]||'/map/',undefined,true),p=o.p;await p.waitForTimeout(1500);
const r=await p.evaluate(async({S,h,N})=>{timeMode='manual';manualHour=h;simSpeed=1;const H=await(await fetch('/3d/data/harbour.json')).json(),C=10,G=new Map(),B=new Map(),key=(x,y)=>Math.floor(x/C)*20000+Math.floor(y/C);
 // the edges of the road, by square; then for each point, how far past the edge it is (0 on the road)
 const R=H.filter(q=>q.k==='road').map(q=>({r:q.r,b:[0,1].flatMap(i=>{const v=q.r[0].filter((_,j)=>j%2===i);return[Math.min(...v),Math.max(...v)];})}));
 R.forEach(q=>q.r.forEach(f=>{for(let i=0;i<f.length;i+=2){const j=(i+2)%f.length,e=[f[i],f[i+1],f[j],f[j+1]],n=Math.max(1,Math.ceil(Math.hypot(e[2]-e[0],e[3]-e[1])/4)),s=new Set();for(let k=0;k<=n;k++)s.add(key(e[0]+(e[2]-e[0])*k/n,e[1]+(e[3]-e[1])*k/n));s.forEach(k=>{let l=G.get(k);if(!l)G.set(k,l=[]);l.push(e);});}}));
 const inn=(x,y)=>{for(const q of R){if(x<q.b[0]||x>q.b[1]||y<q.b[2]||y>q.b[3])continue;let c=false;for(const f of q.r)for(let i=0,j=f.length-2;i<f.length;j=i,i+=2)if((f[i+1]>y)!==(f[j+1]>y)&&x<(f[j]-f[i])*(y-f[i+1])/(f[j+1]-f[i+1])+f[i])c=!c;if(c)return true;}return false;};
 const past=(x,y)=>{let d=9;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const e of G.get(key(x+a*C,y+b*C))||[]){const dx=e[2]-e[0],dy=e[3]-e[1],t=clamp(((x-e[0])*dx+(y-e[1])*dy)/(dx*dx+dy*dy||1),0,1);d=Math.min(d,Math.hypot(x-e[0]-dx*t,y-e[1]-dy*t));}const k=Math.floor(x)*20000+Math.floor(y);let c=d>1.5?B.get(k):undefined;if(c===undefined){c=inn(x,y);if(d>1.5)B.set(k,c);}return c?0:d;};
 const deck=(x,y)=>BRG.some(b=>{const dx=x-b.g.S[0],dy=y-b.g.S[1],u=dx*b.ex+dy*b.ey,s=-dx*b.ey+dy*b.ex;return u>b.u0-34&&u<b.u1+34&&Math.abs(s)<b.hw;});
 const r={off:0,wrong:0,worst:{},samples:0,changes:0,rightTurns:[0,0],lanes:[0,0],at:{off:{},wrong:{}}},cur=new Map();const dt=.05;let T=0,n=0;
 const mark=(k,v,x,y,d)=>{r[k]++;const q=r.at[k],i=v.t+'@'+Math.round(x/12)*12+','+Math.round(y/12)*12;const z=q[i]=q[i]||[0,0];z[0]++;z[1]=Math.max(z[1],+d.toFixed(2));};
 for(;T<S;T+=dt){update(dt);n++;if(n%5)continue;
  for(const v of[...RTV,...BUSV]){if(!v.bd||v.x===undefined||inStn(v.x,v.y)||Math.hypot(v.x-RT.CX,v.y-RT.CY)>RT.R)continue;r.samples++;let D=0,X=0,Y=0;
   const bd=v.ty==='art'?[[v.jx,v.jy,v.ang2,-8,-.4],[v.jx,v.jy,v.ang,-.2,11.8]].map(q=>{const c=Math.cos(q[2]),n=Math.sin(q[2]),m=(q[3]+q[4])/2;return{x:q[0]+c*m,y:q[1]+n*m,c,s:n,hl:(q[4]-q[3])/2,hw:1.45};}):v.bd,hw=v.t==='bus'?1.45:v.W/2;
   for(const b of bd)for(const u of[-1,-.5,0,.5,1])for(const s of[-1,1]){const x=b.x+b.c*b.hl*.97*u-b.s*hw*.97*s,y=b.y+b.s*b.hl*.97*u+b.c*hw*.97*s;if(x<-2590||x>3390||y<-1990||y>2285||deck(x,y)||inStn(x,y))continue;const d=past(x,y);if(d>D){D=d;X=x;Y=y;}}
   if(D>.12){mark('off',v,X,Y,D);if(D>(r.worst[v.t]||0))r.worst[v.t]=+D.toFixed(2);}
   
   // over the middle line: compare with the road the vehicle is on
   let e=null,near=3;const A=LV.at(v,v.s-12),B=LV.at(v,v.s+12),bend=((B[0]-v.x)*(v.x-A[0])+(B[1]-v.y)*(v.y-A[1]))/(Math.hypot(B[0]-v.x,B[1]-v.y)*Math.hypot(v.x-A[0],v.y-A[1])||1)<.97; // turning into a side street or a car park
   RT.laneAt(v.x,v.y,3,(q,d)=>{if(d<near&&q.e.dx*v.hx+q.e.dy*v.hy>.97){near=d;e=q;}});if(e&&e.e.lanes.length>1)r.lanes[e.li]++;if(e&&!bend&&!e.e.one&&!e.e.br&&e.u>9+v.L&&e.e.len-e.u>9+v.L){const a=RT.nodes[e.e.a],s=(v.x-a[0])*e.e.dy-(v.y-a[1])*e.e.dx;if(s-hw<-.15)mark('wrong',v,v.x,v.y,hw-s);}}}
 r.changes=RT.moved||0;r.rightTurns=RT.rights||[0,0];for(const k in r.at)r.at[k]=Object.entries(r.at[k]).sort((a,b)=>b[1][1]-a[1][1]).slice(0,N);const m=r.lanes;r.rightLane=+(m[1]/(m[0]+m[1]||1)).toFixed(3);delete r.lanes;
 return{...r,vehicles:RTV.length,buses:BUSV.length};},{S:+(process.argv[3]||900),h:+(process.argv[4]||16.5),N:+(process.argv[5]||12)});
console.log(JSON.stringify(r));await o.close();})();
