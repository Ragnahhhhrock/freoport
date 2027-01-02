/* The ground vehicles really cover near footpaths. A car or bus going round a bend cuts the corner, and its side or nose can pass over the kerb, so the edge of a road is not enough to keep people clear.
   SWEEP(x, y) says whether anybody standing at a spot could be touched by a car, van, truck, bus or bicycle on its way past. personal-space.js keeps people who step aside off that ground, and people.js keeps those walking by or waiting to cross off it.
   It drives every turn once (rtRoute) every bus route (BUS.path) and every cycling lane (CYC.R), the first time it is asked, and remembers where the vehicles stood. Nothing to edit here when roads or lanes move. */
const SWEEP=(function(){
  const C=8,AIR=.4,CAR=[5.95,2.15],TRUCK=[9,2.6],BUSB=[14,2.6],BIKE=[1.95,.7],key=(i,j)=>i*20000+j,G=new Map(),seen=new Map();let ready=false; // AIR: half a person's width and a little more
  // only where people walk
  function mark(){const at=(x,y)=>{const i=Math.floor(x/C),j=Math.floor(y/C);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const k=key(i+a,j+b);if(!G.has(k))G.set(k,[]);}};
    for(const w of PEOPLE.W)for(const q of w.p){at(q[0],q[1]);at(q[2],q[3]);}for(const l of PEOPLE.LK){const a=PEOPLE.mid(l.a,l.k),b=PEOPLE.mid(l.b,l.m),n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4);for(let i=0;i<=n;i++)at(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n);}}
  const near=(x,y)=>G.has(key(Math.floor(x/C),Math.floor(y/C)));
  // a body L by W stood here: file it in every square it reaches
  function put(x,y,c,s,B){const hl=B[0]/2+AIR,hw=B[1]/2+AIR,rx=Math.abs(c)*hl+Math.abs(s)*hw,ry=Math.abs(s)*hl+Math.abs(c)*hw,o=[x,y,c,s,hl,hw];for(let i=Math.floor((x-rx)/C);i<=Math.floor((x+rx)/C);i++)for(let j=Math.floor((y-ry)/C);j<=Math.floor((y+ry)/C);j++){const l=G.get(key(i,j));if(l)l.push(o);}}
  function drive(plan,ln){const e=plan[0],v={road:true,...rtPath(e),l0:ln,L:7.2,W:2.3,hv:0,spd:1,k:1,ln,X:[],Y:[],C:[],V:[],H:[],sg:[],es:[[0,e]],le:e,u:0,plan,pi:0};rtPut(v,...lanePt(e,0,ln),e.sp);rtRoute(v,1e6);
    const i=plan.p?1:0,a=v.es[i],b=v.es[i+1],s0=i?a[0]+a[1].len*.5:0,s1=b?b[0]+b[1].len*.5:v.end,B=e.cq?TRUCK:CAR;for(let s=s0;s<=s1;s+=.7){const o=LV.pose(v,s);if(near(o.x,o.y)&&!o.z)put(o.x,o.y,o.c,o.s,B);}}
  function build(){ready=true;mark();const on=n=>RT.adj[n].filter(e=>e.on),str=(L,e,q)=>L.filter(f=>q?f.a!==e.to:f.to!==e.a).sort((a,b)=>b.dx*e.dx+b.dy*e.dy-a.dx*e.dx-a.dy*e.dy)[0];
    for(const e of RT.E){const p=RT.nodes[e.a],q=RT.nodes[e.to];let any=false;for(let u=0;u<=e.len&&!any;u+=Math.min(C,Math.max(1,e.len/2)))any=near(p[0]+e.dx*u,p[1]+e.dy*u);if(!any&&!near(q[0],q[1]))continue;
      const b=str(RT.inn[e.a],e,true),F=on(e.to).filter(f=>f.to!==e.a);for(const f of F.length?F:[null]){const n=f&&str(on(f.to),f,false),plan=[b,e,f,n].filter(Boolean);plan.p=!!b;for(let ln=0;ln<Math.max(e.lanes.length,f?f.lanes.length:1);ln++)drive(plan,ln);}} // from the middle of one road, through the turn, to the middle of the next
    BUSDATA.paths.forEach((_,i)=>{const o=BUS.path(i);for(let s=7;s<o.L-7;s+=1){const f=BUS.at(o,s+3.6),r=BUS.at(o,s-3.6),x=(f[0]+r[0])/2,y=(f[1]+r[1])/2,l=Math.hypot(f[0]-r[0],f[1]-r[1]);if(l>1&&!inStn(x,y)&&(near(x,y)||near(f[0],f[1])||near(r[0],r[1])))put(x,y,(f[0]-r[0])/l,(f[1]-r[1])/l,BUSB);}});
    for(const o of[...CYC.R,...CYC.T])o.X.forEach((x,i)=>{const a=Math.max(0,i-1),b=Math.min(o.X.length-1,i+1),y=o.Y[i],dx=o.X[b]-o.X[a],dy=o.Y[b]-o.Y[a],l=Math.hypot(dx,dy);if(l&&near(x,y))put(x,y,dx/l,dy/l,BIKE);});}
  // to 12 cm, and remembered
  return(x,y)=>{if(!ready){if(typeof LV==='undefined'||typeof BUS==='undefined'||typeof CYC==='undefined')return false;build();}const i=Math.floor(x*8),j=Math.floor(y*8),k=(i+4e4)*131072+j+4e4;let v=seen.get(k);if(v!==undefined)return v;if(seen.size>5e5)seen.clear();
    x=(i+.5)/8;y=(j+.5)/8;const l=G.get(key(Math.floor(x/C),Math.floor(y/C)));v=false;if(l)for(const o of l){const dx=x-o[0],dy=y-o[1];if(Math.abs(dx*o[2]+dy*o[3])<o[4]&&Math.abs(-dx*o[3]+dy*o[2])<o[5]){v=true;break;}}seen.set(k,v);return v;};
})();
