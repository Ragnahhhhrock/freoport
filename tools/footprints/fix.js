const L=require('./lib');const {C,S}=L;const fs=require('fs');
const {GEO,src}=L.loadGEO();
const margin=+process.env.MARGIN||0.4;
const O=L.buildObstacles(GEO,margin);
const report=[];const out=[];
const bG=new L.Grid(60);GEO.bld.forEach((b,i)=>{const bb=L.bbox(b[2]);bG.add({i,bb,P:L.toPath(b[2])},bb);});
function nudge(i,f,A){const P0=L.toPath(f);let best=null;
  for(let r=1;r<=40;r++){for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
    const d=Math.hypot(dx,dy);if(best&&d>=best.d)continue;
    const P=[P0.map(q=>({X:q.X+dx*S,Y:q.Y+dy*S}))];const bb=L.bbox(f).map((v,k)=>v+(k%2?dy:dx));
    if(L.areaAbs(L.diff(P,O.ground))>.02)continue;
    const obs=[].concat(...L.near(O.roadG,bb).map(o=>o.paths),...L.near(O.railG,bb).map(o=>o.paths));
    if(obs.length&&L.areaAbs(L.inter(P,L.union(obs)))>.02)continue;
    let ov=0;L.near(bG,bb).forEach(o=>{if(o.i===i)return;ov+=L.areaAbs(L.inter(P,[o.P]));});if(ov>.04*A)continue;
    best={d,dx,dy};}
    if(best&&r>best.d+1)break;}
  return best;}
const rnd=v=>Math.round(v*10)/10;
const toFlat=p=>{const f=[];p.forEach(q=>f.push(rnd(q.X/S),rnd(q.Y/S)));return f;};
function opening(paths,d){ // remove slivers thinner than 2d, keep corners sharp
  const co=new C.ClipperOffset(3,0.25*S);co.AddPaths(paths,C.JoinType.jtMiter,C.EndType.etClosedPolygon);const a=new C.Paths();co.Execute(a,-d*S);
  if(!a.length)return[];const co2=new C.ClipperOffset(3,0.25*S);co2.AddPaths(a,C.JoinType.jtMiter,C.EndType.etClosedPolygon);const b=new C.Paths();co2.Execute(b,d*S);return b;}
GEO.bld.forEach((b,i)=>{const f=b[2];const P=[L.toPath(f)];const A=Math.abs(L.pathArea(P[0]));
  const bb=L.bbox(f);
  const rp=[].concat(...L.near(O.roadG,bb).map(o=>o.paths)),lp=[].concat(...L.near(O.railG,bb).map(o=>o.paths));
  const obs=rp.concat(lp);
  const offGround=A>=1?L.areaAbs(L.diff(P,O.ground)):0;
  const hit=obs.length?L.areaAbs(L.inter(P,L.union(obs))):0;
  if(A<1||(hit<.02&&offGround<.02)){out.push(b);return;}
  let R=L.inter(P,O.ground);if(obs.length)R=L.diff(R,L.union(obs));
  R=opening(R,.6);
  let pieces=R.filter(p=>C.Clipper.Orientation(p)).map(p=>{const q=C.Clipper.CleanPolygon(p,0.03*S);return q;}).filter(p=>p&&p.length>=3&&Math.abs(L.pathArea(p))>=8);
  pieces.sort((a,b)=>Math.abs(L.pathArea(b))-Math.abs(L.pathArea(a)));
  const kept=pieces.reduce((s,p)=>s+Math.abs(L.pathArea(p)),0);
  report.push({i,name:b[0],h:b[1],A:Math.round(A),hitRoadRail:Math.round(hit),off:Math.round(offGround),kept:Math.round(kept),pieces:pieces.length,cx:Math.round((bb[0]+bb[2])/2),cy:Math.round((bb[1]+bb[3])/2)});
  if(A>=40&&kept<.6*A){const n=nudge(i,f,A);if(n){report[report.length-1].nudged=[n.dx,n.dy];out.push([b[0],b[1],f.map((v,k)=>rnd(v+(k%2?n.dy:n.dx)))]);return;}
    if(kept<.5*A&&!b[0]){report[report.length-1].dropped=true;return;}}
  pieces.forEach((p,k)=>out.push([k===0?b[0]:'',b[1],toFlat(p)]));
});
fs.writeFileSync('fix-report.json',JSON.stringify(report,null,1));
const dropped=report.filter(r=>r.pieces===0||r.dropped),split=report.filter(r=>r.pieces>1);
console.log('changed',report.length,'dropped entirely',dropped.length,'split',split.length,'in',GEO.bld.length,'out',out.length);
console.log('nudged:',JSON.stringify(report.filter(r=>r.nudged)));console.log('dropped:',JSON.stringify(dropped.map(r=>[r.i,r.name,r.A,r.cx,r.cy])));
console.log('big losses (>40%, A>=60):');report.filter(r=>r.A>=60&&r.kept<.6*r.A).forEach(r=>console.log(' ',r.i,JSON.stringify(r.name),'A',r.A,'kept',r.kept,'at',r.cx,r.cy));
fs.writeFileSync('bld-new.json',JSON.stringify(out));
