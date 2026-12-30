/* Lane markings on every road wide enough to have them, and on both road bridges. Shared by both views: 3d/roadmarks.js and drawRoadMarks() in map/index.html paint what makeRoadMarks() returns.
   Lines are worked out from the lanes the traffic drives in (lanePt in map/index.html), so they always run beside the vehicles and never under their wheels. Nothing here is drawn by hand: move a road or a lane and its paint follows.
   Pattern, from Main Roads WA standard drawings: broken lines are 3 m of paint and 9 m of gap, and roads sealed less than 5.5 m wide have none (class 1: driveways and service lanes, 5 m).
   - two-way road: a broken centre line, unbroken for the last 30 m before a stop line, give way line or pedestrian crossing. Main roads (class 4 and up) also have edge lines.
   - divided or one-way road: broken lane lines between lanes going the same way, unbroken before a stop line, and edge lines.
   - bridges: an unbroken pair of lines between the two directions, lane lines and edge lines.
   Left clear: junctions, roundabouts, level crossings, pedestrian crossings, and anywhere another lane runs along the line. Cycling lanes have their own line (cyclists.js).
   Where a line is unbroken, and where the edge lines stand, is an estimate from the usual practice, not a survey of each street. */
const ROADMARK={ON:3,OFF:9,SOLID:30,LANE:1.95}; // metres. LANE: middle of a lane to the line beside it
function makeRoadMarks(){
  const N=RT.nodes,{ON,OFF,SOLID,LANE}=ROADMARK,STEP=1.5,road=e=>e.w!==undefined&&LAYERS.road[e.w]||null,hw=e=>(road(e)&&road(e).nw||RWID[e.c])/2;
  const lanesOf=e=>e.lanes||[road(e)&&road(e).nw?0:clamp(RWID[e.c]*.25,1.6,4.2)].flatMap(l=>e.one&&e.c>=4?[l+.4,l-3.4]:[l]);
  const at=(e,u,li)=>{if(e.lanes)return lanePt(e,u,li);const p=N[e.a],o=lanesOf(e)[li];return[p[0]+e.dx*u+e.dy*o,p[1]+e.dy*u-e.dx*o];};
  // part of a roundabout: following the one-way traffic leads back here within 160 m
  const loop=e=>{if(RT.ring.has(e.a)&&RT.ring.has(e.to))return true;const Q=[[e,e.len]],was=new Set();while(Q.length){const[f,l]=Q.pop();for(const g of RT.adj[f.to]){if(g===e)return true;if(g.no||!g.rev||!g.rev.no||was.has(g)||l+g.len>160)continue;was.add(g);Q.push([g,l+g.len]);}}return false;};
  /* ---------- every stretch of road once, with the way (or both ways) traffic uses it ---------- */
  const S=[],seen=new Set();RT.adj.forEach(A=>A.forEach(e=>{const r=e.rev;if(seen.has(e)||e.c<2||e.len<.5)return;seen.add(e);if(r)seen.add(r);let a=e.no?null:e,b=!r||r.no?null:r;if(!a){a=b;b=null;}if(!a)return;if(b&&!a.fw&&b.fw)[a,b]=[b,a];
    const o={a,b,c:a.c,w:hw(a),nw:!!(road(a)&&road(a).nw),n:lanesOf(a).length,ring:!b&&loop(a)};o.k=[o.c,b?2:1,o.nw,o.n,!!a.br].join();S.push(o);}));
  const C=20,G=new Map();S.forEach(o=>{const p=N[o.a.a],in_=new Set();for(let u=0;u<=o.a.len+C/2;u+=C/2){const v=Math.min(u,o.a.len),i=Math.floor((p[0]+o.a.dx*v)/C),j=Math.floor((p[1]+o.a.dy*v)/C);for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)in_.add((i+x)*20000+j+y);}in_.forEach(k=>{let l=G.get(k);if(!l)G.set(k,l=[]);l.push(o);});});
  const near=(x,y)=>G.get(Math.floor(x/C)*20000+Math.floor(y/C))||[];
  /* ---------- join them end to end, so the pattern runs on from one stretch to the next ---------- */
  const out=N.map(()=>[]),into=N.map(()=>[]);S.forEach(o=>{out[o.a.a].push([o,o.a,o.b]);into[o.a.to].push([o,o.a,o.b]);if(o.b){out[o.b.a].push([o,o.b,o.a]);into[o.b.to].push([o,o.b,o.a]);}});
  const used=new Set(),chains=[],follow=(L,n,e,k,list,s)=>{for(;;){const q=list[n].filter(t=>!used.has(t[0])&&t[0].k===k).map(t=>[t,t[1].dx*e.dx+t[1].dy*e.dy]).filter(t=>t[1]>(out[n].length+into[n].length<6?.3:.85)).sort((a,b)=>b[1]-a[1])[0];if(!q)return;const t=q[0];used.add(t[0]);s?L.push(t):L.unshift(t);e=t[1];n=s?e.to:e.a;}};
  S.forEach(o=>{if(used.has(o)||o.ring)return;used.add(o);const L=[[o,o.a,o.b]];follow(L,o.a.to,o.a,o.k,out,true);follow(L,o.a.a,o.a,o.k,into,false);chains.push(L);});
  /* ---------- where paint may go ---------- */
  const lights=SIG.sites.filter(k=>k.two),rail=(x,y)=>LAYERS.rail.some(o=>{if(x<o.x0-5||x>o.x1+5||y<o.y0-5||y>o.y1+5)return false;const f=o.f;for(let k=0;k<f.length-2;k+=2){const dx=f[k+2]-f[k],dy=f[k+3]-f[k+1],t=clamp(((x-f[k])*dx+(y-f[k+1])*dy)/(dx*dx+dy*dy||1),0,1);if(Math.hypot(x-f[k]-t*dx,y-f[k+1]-t*dy)<3.4)return true;}return false;});
  // is there asphalt here, with this much to spare beside it? The same as nearRoad(), but quick enough to ask of every metre of paint
  const A=new Map();LAYERS.road.forEach(o=>{const f=o.f,w=(o.nw||RWID[o.c])/2;for(let k=0;k<f.length-2;k+=2){const s=[f[k],f[k+1],f[k+2]-f[k],f[k+3]-f[k+1],w];for(let i=Math.floor((Math.min(f[k],f[k+2])-w)/C);i<=Math.floor((Math.max(f[k],f[k+2])+w)/C);i++)for(let j=Math.floor((Math.min(f[k+1],f[k+3])-w)/C);j<=Math.floor((Math.max(f[k+1],f[k+3])+w)/C);j++){const q=i*20000+j;let l=A.get(q);if(!l)A.set(q,l=[]);l.push(s);}}});
  const asphalt=(x,y,m)=>(A.get(Math.floor(x/C)*20000+Math.floor(y/C))||[]).some(([a,b,dx,dy,w])=>{const t=clamp(((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(x-a-t*dx,y-b-t*dy)<w-m;});
  const deckOf=(x,y,dx,dy)=>{const d=rtDeckAt(x,y);return d&&Math.abs(dx*d.b.ex+dy*d.b.ey)>.75?d:null;};
  function clear(x,y,dx,dy,o,edge){ // may a line run through here, heading this way?
    if(!deckOf(x,y,dx,dy)){if(onWater(x,y)||rail(x,y)||Math.hypot(x+58,y-395)<3)return false; // the last: a tight corner of the detour past B Shed, where the 3D asphalt is narrower than the road data
      const lit=lights.some(k=>Math.hypot(k.x-x,k.y-y)<k.r+8);
      for(const q of near(x,y)){const e=q.a,p=N[e.a],rx=x-p[0],ry=y-p[1],u=clamp(rx*e.dx+ry*e.dy,0,e.len),d=Math.hypot(rx-u*e.dx,ry-u*e.dy);if(q===o||d>q.w-.2)continue;if(!q.ring&&Math.abs(e.dx*dx+e.dy*dy)>.8){if(q.c>o.c)return false;continue;} // a smaller road that has run into a bigger one paints nothing on it
       if(edge||lit||q.ring||q.c>=o.c)return false;} // a side street breaks the edge line but not the centre line
      if(!o.nw&&!asphalt(x,y,edge?.3:.9))return false;
      for(const z of SIG.zebs)if(Math.abs((x-z.x)*z.dx+(y-z.y)*z.dy)<2.7&&Math.abs((x-z.x)*z.c+(y-z.y)*z.s)<z.h+2)return false;}
    let ok=true;RT.laneAt(x,y,1.25,q=>{if(Math.abs(q.e.dx*dx+q.e.dy*dy)>.8)ok=false;});return ok;}
  const solid=[],broken=[];
  /* ---------- paint one line along a chain. Q: points [x, y, stretch, distance along]; full(d): unbroken there? ---------- */
  function paint(Q,full,edge,shift=0){
    const m=Q.length,R=[];if(m<3)return;for(let i=0;i<m;i++){const r=Math.min(2,i,m-1-i);let x=0,y=0;for(let j=i-r;j<=i+r;j++){x+=Q[j][0];y+=Q[j][1];}R.push([x/(2*r+1),y/(2*r+1)]);}
    const PER=ON+OFF,J=[];let run=null;const end=()=>{if(run&&run.length>2)solid.push(run.length>4?run.filter((_,i)=>i%2===0||i===run.length-1):run);run=null;};
    for(let i=0;i<m;i++){J.push(null);const a=R[Math.max(0,i-1)],b=R[Math.min(m-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),d=Q[i][3],un=full(d);if(l<.4||!un&&d%PER>ON+STEP*1.2&&d%PER<PER-STEP*1.2){end();continue;}
      const dx=(b[0]-a[0])/l,dy=(b[1]-a[1])/l,o=Q[i][2],x=R[i][0]+dy*shift,y=R[i][1]-dx*shift;if((dx*o.a.dx+dy*o.a.dy)*Q[i][4]<.2||Q[i][5]||!clear(x,y,dx,dy,o,edge)){end();continue;}
      const D=deckOf(x,y,dx,dy),p=D?[x,y,D.z-.1]:[x,y];if(!un){end();J[i]=p;continue;}if(run&&run[0].length!==p.length)end();(run=run||[]).push(p);}
    end();
    // broken lines: each stripe is painted whole or not at all
    let i=0;const spot=d=>{while(i<m-2&&Q[i+1][3]<=d)i++;const p=J[i],q=J[i+1],k=clamp((d-Q[i][3])/(Q[i+1][3]-Q[i][3]||1),0,1);return p&&q&&p.length===q.length?p.map((v,n)=>v+(q[n]-v)*k):null;};
    for(let d=0;d+ON<=Q[m-1][3];d+=PER){const P=[spot(d),spot(d+ON/2),spot(d+ON)];if(P.every(p=>p&&p.length===P[0].length))broken.push(P);}}
  chains.forEach(L=>{
    /* along the chain: how far, and where vehicles going each way have to stop */
    let T=0;const F=[],B=[],gap=[],Z=[];L.forEach(([o,e,r])=>{for(const g of e.gate||[]){F.push(T+g[0]);if(g[1].two)gap.push([T+g[0]+.3,1]);}for(const g of r&&r.gate||[]){B.push(T+e.len-g[0]);if(g[1].two)gap.push([T+e.len-g[0]-.3,-1]);}for(const z of e.zeb||[])Z.push(T+z[0]);T+=e.len;});
    if(T<8)return;const two=!!L[0][2],o0=L[0][0],n=o0.n,twin=L.some(t=>t[1].twin),deck=!!L[0][1].br,wide=o0.c>=4;
    const full=d=>F.some(g=>d<=g&&d>g-SOLID)||two&&B.some(g=>d>=g&&d<g+SOLID)||Z.some(z=>Math.abs(z-d)<SOLID*.6),always=()=>true;
    // a line along the chain. pos(e, r, u): where it runs beside this stretch
    const line=(pos,fl,edge,off,skip)=>{const Q=[];let D=0;L.forEach(([o,e,r],i)=>{const m=Math.max(1,Math.round(e.len/STEP)),s=e===o.a?1:-1;for(let k=i?1:0;k<=m;k++){const u=e.len*k/m,p=pos(e,r,u);Q.push([p[0],p[1],o,D+u,s,skip&&skip(e,r)]);}D+=e.len;});
      // through a junction with lights: nothing between the stop line and the first clear road on the far side
      for(const[g,s]of gap){let i=Q.findIndex(q=>q[3]>=g);if(i<0)continue;if(s<0)i--;const from=i;let hit=-1;for(let j=i;j>=0&&j<Q.length&&Math.abs(Q[j][3]-g)<22;j+=s){const q=Q[j],w=Q[Math.min(Q.length-1,j+1)],v=Q[Math.max(0,j-1)],l=Math.hypot(w[0]-v[0],w[1]-v[1])||1;if(!clear(q[0],q[1],(w[0]-v[0])/l,(w[1]-v[1])/l,q[2],true)){hit=j;break;}}if(hit>=0)for(let j=from;j!==hit;j+=s)Q[j][5]=true;}
      paint(Q,fl,edge,off);};
    const mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],side=(e,u,li,k)=>{const p=at(e,u,li);let x=p[0]+e.dy*k,y=p[1]-e.dx*k;const D=deckOf(x,y,e.dx,e.dy);if(D){const b=D.b,s=-(x-b.g.S[0])*b.ey+(y-b.g.S[1])*b.ex,m=b.hw-(b.g===WALY?5.5:.75),t=clamp(s,-m,m)-s;x-=b.ey*t;y+=b.ex*t;}return[x,y];}; // k metres to the left of a lane, and on a bridge no further out than the edge of the asphalt
    if(o0.nw){ // two narrow one-way lanes side by side (Market Street, South Terrace): one centre line, halfway between them. The other lane's turn, and a lane with nothing beside it, give the middle of the lane, where clear() lets nothing be painted
      line((e,r,u)=>{const p=at(e,u,0);let b=null,bd=11;RT.laneAt(p[0],p[1],11,(q,d)=>{const s=(q.x-p[0])*-e.dy+(q.y-p[1])*e.dx;if(q.e.dx*e.dx+q.e.dy*e.dy<-.9&&s>2.5&&d<bd){bd=d;b=[s/2,q.e.n];}});return b&&e.n<b[1]?[p[0]-e.dy*b[0],p[1]+e.dx*b[0]]:p;},full,false);return;}
    if(two){const c=(e,r,u)=>mid(at(e,u,n-1),at(r,r.len-u,n-1));if(deck){line(c,always,false,.16);line(c,always,false,-.16);}else line(c,full,false);
      if(n>1){line((e,r,u)=>mid(at(e,u,0),at(e,u,1)),d=>F.some(g=>d<=g&&d>g-SOLID),false);line((e,r,u)=>mid(at(r,r.len-u,0),at(r,r.len-u,1)),d=>B.some(g=>d>=g&&d<g+SOLID),false);}
      if(wide){line((e,r,u)=>side(e,u,0,LANE),always,true,0,e=>e.cyc);line((e,r,u)=>side(r,r.len-u,0,LANE),always,true,0,(e,r)=>r.cyc);}}
    else{if(n>1)line((e,r,u)=>mid(at(e,u,0),at(e,u,1)),full,false);
      if(n>1||twin||T<90){line((e,r,u)=>side(e,u,0,Math.min(LANE,hw(e)-lanesOf(e)[0]-.3)),always,true,0,e=>e.cyc);line((e,r,u)=>side(e,u,n-1,-LANE),always,true);}
      else line((e,r,u)=>side(e,u,0,-LANE),full,false);} // a wide one-way street: traffic keeps left of a lane line
  });
  return{solid,broken,chains:chains.length};
}
