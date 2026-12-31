/* Riders look where they are going (look() in 3d/twowheel.js): right before and through a right turn, left for a left one, ahead on a straight.
   node tools/audit/heads.js [seconds] [hour]. `wrong` (looking away from the turn), and `stray` (turned well aside on a straight) must be empty; `late` (not looking by the time the turn has begun) no more than one or two, as riders swap sides in an S-bend. */
const open=require('../wildlife/open');
(async()=>{const o=await open('/?detail='+(process.argv[4]||'high')),p=o.p;while(!await p.evaluate(()=>!!window.R3D&&!document.getElementById('load3d')&&!!window.DIRECTOR))await p.waitForTimeout(1000);
const r=await p.evaluate(({S,h})=>{window.requestAnimationFrame=()=>0;DIRECTOR.stop(false);setTime(h);window.fly=null;for(let i=0;i<900;i++){updateEnv(.1);update(.1);}
 const R=R3D.renderer,draw=R.render;R.render=()=>{};let t=performance.now()/1000;const T=new Map(),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 for(let f=0;f<S*20;f++){t+=.05;update(.05);R3D.frame(t,.05);for(const v of[...CYC.V,...RTV.filter(v=>v.t==='moto')]){if(!v.lk)continue;let q=T.get(v);if(!q)T.set(v,q=[]);const l=q[q.length-1];if(!l||v.s-l[0]>.4)q.push([v.s,v.ang,v.lk.a,v.px,v.py]);}}
 R.render=draw;const out={riders:T.size,checked:0,right:0,left:0,most:0,wrong:[],late:[],stray:[]};
 T.forEach((q,v)=>{q=q.slice(8);const at=(i,d)=>{let j=i;while(j<q.length-1&&j>0&&(d>0?q[j][0]<q[i][0]+d:q[j][0]>q[i][0]+d))j+=Math.sign(d);return j;};
  for(let i=0;i<q.length;i++){const a=at(i,-1.5),b=at(i,4);if(q[b][0]-q[i][0]<3.5||q[i][0]-q[a][0]<1)continue;out.checked++;const L=q[i][2],w=wrap(q[b][1]-q[a][1]),e=[v.m,+(w*57.3).toFixed(),+(L*57.3).toFixed(),Math.round(q[i][3]),Math.round(q[i][4])];out.most=Math.max(out.most,Math.abs(L)*57.3);
   {let f=false;for(let k=at(i,-10);k<at(i,10);k++)if(Math.abs(wrap(q[k+1][1]-q[k][1]))>1||Math.abs(wrap(q[k][1]-q[i][1]))>2.2)f=true;if(f){out.folds=(out.folds||0)+1;continue;}} /* folds: the lane itself doubles back on a few very sharp corners (Ord Street into Hampton Road), so neither side is right */
   if(Math.abs(w)>.4){w>0?out.right++:out.left++;if(L*w<0&&Math.abs(L)>.1)out.wrong.push(e);else if(L*Math.sign(w)<.05)out.late.push(e);}
   else{const c=at(i,-3),d=at(i,24);if(q[d][0]-q[i][0]<23)continue;let m=0;for(let k=c;k<=d;k++)m=Math.max(m,Math.abs(wrap(q[k][1]-q[i][1])));if(m<.06&&Math.abs(L)>.2)out.stray.push(e);}}});
 for(const k of['wrong','late','stray'])out[k]={n:out[k].length,first:out[k].slice(0,8)};return out;},{S:+(process.argv[2]||180),h:+(process.argv[3]||16.5)});
console.log(JSON.stringify(r));await o.close();})();
