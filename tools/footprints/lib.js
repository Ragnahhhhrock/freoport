const fs=require('fs');const C=require('clipper-lib');
const REPO=require('path').resolve(__dirname,'../..'),S=100; // clipper integer scale (0.01 m)
function loadGEO(){const src=fs.readFileSync(REPO+'/geo.js','utf8');return {src,GEO:new Function(src+';return GEO;')()};}
const RW=[0,5,7,11,15,18];
const toPath=f=>{const p=[];for(let i=0;i<f.length;i+=2)p.push({X:Math.round(f[i]*S),Y:Math.round(f[i+1]*S)});return p;};
const bbox=f=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<f.length;i+=2){x0=Math.min(x0,f[i]);x1=Math.max(x1,f[i]);y0=Math.min(y0,f[i+1]);y1=Math.max(y1,f[i+1]);}return[x0,y0,x1,y1];};
const pathArea=p=>C.Clipper.Area(p)/(S*S);
function offsetOpen(f,hw){ // butt-capped, round-joined stroke of polyline
  const co=new C.ClipperOffset(2,0.25*S);co.AddPath(toPath(f),C.JoinType.jtRound,C.EndType.etOpenButt);
  const out=new C.Paths();co.Execute(out,hw*S);return out;}
function union(paths){const c=new C.Clipper();c.AddPaths(paths,C.PolyType.ptSubject,true);const out=new C.Paths();c.Execute(C.ClipType.ctUnion,out,C.PolyFillType.pftNonZero,C.PolyFillType.pftNonZero);return out;}
function op(type,subj,clip,fill=C.PolyFillType.pftNonZero){const c=new C.Clipper();c.AddPaths(subj,C.PolyType.ptSubject,true);c.AddPaths(clip,C.PolyType.ptClip,true);const out=new C.Paths();c.Execute(type,out,fill,fill);return out;}
const diff=(a,b)=>op(C.ClipType.ctDifference,a,b),inter=(a,b)=>op(C.ClipType.ctIntersection,a,b);
const areaPaths=ps=>ps.reduce((a,p)=>a+pathArea(p),0); // outer +, holes - (after execute orientation)
const areaAbs=ps=>{let a=0;ps.forEach(p=>{a+=Math.abs(pathArea(p))*(C.Clipper.Orientation(p)?1:-1);});return a;};
class Grid{constructor(c=100){this.c=c;this.m=new Map();}
  add(item,bb){const c=this.c;for(let i=Math.floor(bb[0]/c);i<=Math.floor(bb[2]/c);i++)for(let j=Math.floor(bb[1]/c);j<=Math.floor(bb[3]/c);j++){const k=i+','+j;(this.m.get(k)||this.m.set(k,[]).get(k)).push(item);}}
  query(bb){const c=this.c,s=new Set();for(let i=Math.floor(bb[0]/c);i<=Math.floor(bb[2]/c);i++)for(let j=Math.floor(bb[1]/c);j<=Math.floor(bb[3]/c);j++){const l=this.m.get(i+','+j);if(l)l.forEach(x=>s.add(x));}return [...s];}}
function buildObstacles(GEO,margin){
  const roadG=new Grid(100),railG=new Grid(100);
  const addRoad=(c,f)=>{const hw=RW[c]/2+.9+margin;const bb=bbox(f);roadG.add({paths:offsetOpen(f,hw),bb:[bb[0]-hw,bb[1]-hw,bb[2]+hw,bb[3]+hw]},[bb[0]-hw,bb[1]-hw,bb[2]+hw,bb[3]+hw]);};
  GEO.road.forEach(r=>addRoad(r[0],r[1]));
  addRoad(4,[1715.9,328.4,1799,248]);addRoad(4,[1539.5,520.7,1520,564]);addRoad(3,[1539.5,520.7,1527,534,1508,545,1478,550]); // Walyalup approaches (added at runtime)
  GEO.rail.forEach(r=>{const hw=8.4/2+margin,f=r[1],bb=bbox(f);const B=[bb[0]-hw,bb[1]-hw,bb[2]+hw,bb[3]+hw];railG.add({paths:offsetOpen(f,hw),bb:B},B);});
  const land=[toPath(GEO.land)],water=GEO.water.map(w=>toPath(w[1]));
  const extra=[];GEO.mole.forEach(m=>{const f=m[2];if(f.length>8&&f[0]===f[f.length-2]&&f[1]===f[f.length-1])extra.push(toPath(f));});
  GEO.pier.forEach(p=>{if(p[2])extra.push(toPath(p[1]));});
  let g=op(C.ClipType.ctDifference,land,water,C.PolyFillType.pftNonZero);
  g=union(g.concat(extra));
  return {roadG,railG,ground:g};
}
const near=(g,bb)=>g.query(bb).filter(o=>!(o.bb[2]<bb[0]||o.bb[0]>bb[2]||o.bb[3]<bb[1]||o.bb[1]>bb[3]));
module.exports={loadGEO,RW,toPath,bbox,pathArea,offsetOpen,union,diff,inter,areaAbs,Grid,buildObstacles,near,C,S,REPO,op};
