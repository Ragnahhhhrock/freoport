/* Bikes lean into bends (lean() in 3d/twowheel.js): right in a right turn, left in a left one, upright on a straight and when standing.
   node tools/audit/lean.js [seconds] [hour]. `wrong` (leaning out of a bend), `straight` (tipped over on a straight) and `still` (tipped while stopped) must be empty; `upright` (no lean in a real bend at speed) at most one or two. `rocks` (over, up and over again in one bend, by kind) should be rare. `brushed` is anyone on foot within reach of a leaning rider's head and shoulders, and must be empty. */
const open=require('../wildlife/open');
(async()=>{const o=await open('/?detail='+(process.argv[4]||'high')),p=o.p;while(!await p.evaluate(()=>!!window.R3D&&!document.getElementById('load3d')&&!!window.DIRECTOR))await p.waitForTimeout(1000);
const r=await p.evaluate(({S,h})=>{window.requestAnimationFrame=()=>0;DIRECTOR.stop(false);setTime(h);window.fly=null;for(let i=0;i<900;i++){updateEnv(.1);update(.1);}
 const R=R3D.renderer,draw=R.render;R.render=()=>{};let t=performance.now()/1000;const T=new Map(),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),brushed=[],seen=new Set();
 for(let f=0;f<S*20;f++){t+=.05;update(.05);R3D.frame(t,.05);for(const v of[...CYC.V,...RTV.filter(v=>v.t==='moto')]){if(!v.tip)continue;let q=T.get(v);if(!q)T.set(v,q=[]);const l=q[q.length-1];if(!l||v.s-l[0]>.4||v.v<.1&&l[3]>=.1)q.push([v.s,v.ang,v.tip.a,v.v,v.px,v.py]);
   if(Math.abs(v.tip.a)>.1){const d=Math.sin(v.tip.a)*1.75;const x=v.px-Math.sin(v.ang)*d,y=v.py+Math.cos(v.ang)*d;for(const w of SPACE.list){if(w.l||w.z>2||Math.hypot(w.x-x,w.y-y)>.5)continue;const k=v.m+Math.round(x/4)+Math.round(y/4);if(!seen.has(k)){seen.add(k);brushed.push([v.m,+(v.tip.a*57.3).toFixed(),Math.round(x),Math.round(y)]);}}}}}
 R.render=draw;const K={},out={riders:T.size,right:0,left:0,wrong:[],straight:[],still:[],upright:[],brushed};
 T.forEach((q,v)=>{const k=v.ricky?'ricky':v.cyclist?'cyclist':'moto',z=K[k]||(K[k]={most:0,over10:0,over20:0,n:0});q=q.slice(8);const at=(i,d)=>{let j=i;while(j<q.length-1&&j>0&&(d>0?q[j][0]<q[i][0]+d:q[j][0]>q[i][0]+d))j+=Math.sign(d);return j;};
  const G=q.map((_,i)=>{const a=at(i,-3),b=at(i,3),L=q[b][0]-q[a][0];return L<5?null:Math.atan(q[i][3]**2*wrap(q[b][1]-q[a][1])/L/9.8)*57.3;}); // the lean that speed and curve call for
  {let hi=null,lo=null;for(const c of q){const d=c[2]*57.3;if(hi&&d*hi[1]<0)hi=lo=null;if(hi&&Math.abs(d)<Math.abs(hi[1])*.5&&(!lo||Math.abs(d)<Math.abs(lo[1])))lo=[c[0],d];if(Math.abs(d)>8){if(lo&&Math.abs(d)>Math.abs(lo[1])*2&&c[0]-hi[0]<c[3]*2){z.rocks=(z.rocks||0)+1;lo=null;hi=[c[0],d];}else if(!lo)hi=[c[0],d];}}} // rocks: over, half upright and over again to the same side inside two seconds
  for(let i=0;i<q.length;i++){const D=q[i][2]*57.3,g=G[i],e=[v.m,+(q[i][3]).toFixed(1),+D.toFixed(),Math.round(q[i][4]),Math.round(q[i][5]),g&&+g.toFixed()];z.n++;z.most=Math.max(z.most,Math.abs(D));if(Math.abs(D)>10)z.over10++;if(Math.abs(D)>20)z.over20++;
   if(q[i][3]<.1&&Math.abs(D)>6)out.still.push(e);if(g===null)continue;
   let fold=false;for(let k=at(i,-10);k<at(i,10);k++)if(Math.abs(wrap(q[k+1][1]-q[k][1]))>1)fold=true;if(fold)continue;
   const r=3.3+q[i][3]*.6+q[i][3]**2*.045,N=G.slice(at(i,-r),at(i,r)+1).filter(x=>x!==null); // a bike needs about half a second to swap sides in an S-bend, so it is held to the bend only when the whole of that stretch agrees
   if(Math.abs(g)>6){g>0?out.right++:out.left++;if(N.every(x=>x*g>0&&Math.abs(x)>3)){if(D*g<0&&Math.abs(D)>1)out.wrong.push(e);else if(Math.abs(D)<1.5)out.upright.push(e);}}
   else if(N.every(x=>Math.abs(x)<1)&&Math.abs(D)>4)out.straight.push(e);}});
 for(const k of['wrong','straight','still','upright','brushed'])out[k]={n:out[k].length,first:out[k].slice(0,8)};return{...out,K};},{S:+(process.argv[2]||180),h:+(process.argv[3]||16.5)});
console.log(JSON.stringify(r));await o.close();})();
