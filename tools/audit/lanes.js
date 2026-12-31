/* Checks that road vehicles keep to their lanes.
   node tools/audit/lanes.js [page=/map/] [simulated seconds=600] [hour=16.5]
   Away from junctions every vehicle must be in the middle of a lane, unless it is changing lane. off: more than 1 m from the middle of any lane going its way (must be 0). wrongSide: nearer to a lane going the other way than to its own (must be 0).
   loiter: in the right-hand lane for over 25 seconds while moving, with no right turn coming, nothing beside or just ahead in the left lane, and no lane change under way (must be 0).
   turns: right turns made from two-lane roads, and how many of them from the left lane (rightFromLeft), or left turns from the right lane (leftFromRight). Both must be 0. The lane is read where the turn begins: at the change into the next road's lane if the turn makes one (own), else at the end of the bend. */
const open=require('../wildlife/open');
(async()=>{const o=await open(process.argv[2]||'/map/',undefined,true),p=o.p;await p.waitForTimeout(1500);
const r=await p.evaluate(({S,h})=>{timeMode='manual';manualHour=h;simSpeed=1;const r={samples:0,off:0,wrongSide:0,loiter:0,right:0,rightFromLeft:0,left:0,leftFromRight:0,changes:{},at:{},by:{}},was=new WeakMap(),seen=new WeakSet(),dt=.05;
 const note=(k,v,x=[])=>{r[k]++;const c=k+' '+v.t;r.by[c]=(r.by[c]||0)+1;(r.at[k]=r.at[k]||[]).length<8&&!was.get(v)?.[k]&&r.at[k].push([v.t,Math.round(v.x),Math.round(v.y),...x]);const w=was.get(v)||{};w[k]=1;was.set(v,w);};
 const two=e=>e.lanes.length>1,edge=v=>{let i=v.sn.length-1;while(i>0&&v.sn[i].c>v.s)i--;return v.sn[i].q;};let rt=0,lt=0,share=0,nT=0;
 for(let n=0,T=0;T<S;T+=dt,n++){update(dt);if(n%10)continue;for(const v of[...RTV,...BUSV]){if(v.x===undefined||v.dead)continue;const w=was.get(v)||{};was.set(v,w);
  const hot=v.H.some(z=>z[0]-9<v.s+v.L/2&&z[1]+9>v.s-v.L/2),ch=v.ls&&v.ls.some(z=>!z.step&&z.c0<v.s+v.L/2&&z.c1>v.s-v.L/2);
  if(v.ls)for(const z of v.ls)if(!z.step&&!seen.has(z)&&z.c0<v.s){seen.add(z);r.changes[z.why]=(r.changes[z.why]||0)+1;}
  if(!hot&&!ch&&!PARKING.off(v)&&!(v.bus&&inStn(v.px,v.py))){let a=99,b=99,E=null;const m=LV.at(v,v.s),m2=LV.at(v,v.s+.6),ml=Math.hypot(m2[0]-m[0],m2[1]-m[1])||1;RT.laneAt(m[0],m[1],7,(q,d)=>{const k=(q.e.dx*(m2[0]-m[0])+q.e.dy*(m2[1]-m[1]))/ml,l=Math.abs((q.x-m[0])*q.e.dy-(q.y-m[1])*q.e.dx);if(k>.85){if(l<a&&d<l+1.6){a=l;E=q.e;}}else if(k<-.85&&d<l+1.6)b=Math.min(b,l);});
   if(E&&!v.rl){r.samples++;if(a>1&&!(v.bus&&v.path.shift?.some(z=>z[0]<v.s+8&&z[1]>v.s-8)))note('off',v,[+a.toFixed(1),E.c]);if(b<a)note('wrongSide',v,[+a.toFixed(1),+b.toFixed(1)]);}}
  if(v.sn){const q=edge(v),l=two(q.e)?rtLn(v,v.s):0;if(two(q.e)){nT++;if(l>.5)share++;}
   if(w.q&&w.q!==q){const i=v.q.indexOf(w.q),c=v.sn.find(z=>z.q===q).c-28;let b=null;for(const z of v.es)if(z[0]<=c)b=z[1]; // the lane it was in 28 m before the turn
    if(i>=0&&v.q[i+1]===q&&b&&two(b)&&two(w.q.e)){const t=rtSide(v,i),own=v.ls.find(z=>z.step&&z.c0>c-14&&z.c0<c+28&&v.es.reduce((r,x)=>x[0]<=z.c0?x[1]:r,null)===w.q.e),l=rtLn(v,own?own.c0-.1:c+27);if(t>0){r.right++;if(l<.5)note('rightFromLeft',v,[v.plan?'truck':'',v.ls.map(z=>[z.c0-c|0,z.b,z.why||'step'].join(' ')).join('/')]);}if(t<0){r.left++;if(l>.5)note('leftFromRight',v,[v.plan?'truck':'',v.ls.map(z=>[z.c0-c|0,z.b,z.why||'step'].join(' ')).join('/')]);}}}w.q=q;
   if(l>.9&&v.v>5&&!rtTurning(v)){const n=rtNext(v,v.q.indexOf(q)),near=rtNear(v).some(([o,a,s])=>Math.abs(s+3.8)<1.9&&a>-25&&a<45);w.t=n.t==='R'&&n.d<420||near||q.e.rb/* nobody changes lane on a roundabout */?0:(w.t||0)+.5;if(w.t===25)note('loiter',v);}else w.t=0;}}}
 return{...r,rightLaneShare:+(share/nT).toFixed(2),missedTurn:RT.missed||0,vehicles:RTV.length,want:rtWant(),waiting:RTV.filter(v=>v.wait>5).length,removed:LV.gaveUp};},{S:+(process.argv[3]||600),h:+(process.argv[4]||16.5)});
console.log(JSON.stringify(r));await o.close();})();
