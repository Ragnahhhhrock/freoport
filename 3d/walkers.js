/* People who stroll along a set path, stop, and stroll on. Used on ship decks (deckfolk.js) and on the mole rocks (molefolk.js).
   A path runs from a doorway or a road end, where people come into view, to the places they stop at. While someone is wanted they wander between those places;
   when they are no longer wanted they walk back to the start and are gone. */
export function makeWalkers(){
  const TAU=Math.PI*2,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),of=a=>a[Math.floor(Math.random()*a.length)];
  const SH=['#f2efe6','#ffffff','#2f6fa8','#c7483c','#3d4a57','#d9a43b','#5e8f6c','#b96f8d','#6fb0c9','#e9d9b8','#26364f','#e07a4a'],PT=['#2b3646','#3d4f66','#c9b48c','#8b7a5c','#e6e2d6','#6f7f8f'],SK=['#f0c9a8','#e6b58f','#d79f78','#c08457','#9a6440','#6f452c'],HR=['#2a1d14','#4a3322','#7a5636','#c9a86a','#e8e4d8','#2b3a4a'];
  const LOOK={guest:()=>({sh:of(SH),pt:of(PT),sk:of(SK),hr:of(HR),k:Math.random()<.13?.72:.93+Math.random()*.13}),
    deck:()=>({sh:'#e2651f',pt:'#e2651f',tr:'#e8ecc8',sk:of(SK),hr:of(['#f4f5f2','#f4f5f2','#f2c230']),k:.95+Math.random()*.1}),   // orange overalls and a hard hat
    port:()=>({sh:'#d7e23a',pt:'#26364f',tr:'#e9ecee',sk:of(SK),hr:'#f4f5f2',k:.95+Math.random()*.1}),   // hi-vis yellow
    bridge:()=>({sh:'#ffffff',pt:'#1f2a3a',sk:of(SK),hr:of(HR),k:.95+Math.random()*.1}),
    crew:()=>({sh:'#223a63',pt:'#1c2430',sk:of(SK),hr:of(HR),k:.93+Math.random()*.12})};
  // pts: [[x, height, z], ...]. o.lo: first point (index) they may stop at; o.stops: only stop at these points; o.face: angle, or a function, for the way they look when standing
  function walker(kind,pts,o={}){const s=[0];for(let i=1;i<pts.length;i++)s.push(s[i-1]+Math.max(.01,Math.hypot(pts[i][0]-pts[i-1][0],pts[i][2]-pts[i-1][2])));
    return{p:pts,s,len:s[s.length-1],lo:s[o.lo||0],stops:o.stops&&o.stops.map(i=>s[i]),face:o.face,rest:o.rest||[6,26],v:.95+Math.random()*.4,look:LOOK[kind](),when:o.when,rank:o.rank||0,arm:o.arm||0,sit:o.sit||0,d:0,goal:0,a:0,wait:0,on:false,mv:0};}
  const goal=w=>w.stops?of(w.stops):w.lo+Math.random()*(w.len-w.lo);
  // settle: put them straight in place, for a ship that has only just come into view
  function step(w,dt,want,settle){if(settle){w.on=want;w.d=w.goal=want?goal(w):0;w.wait=Math.random()*w.rest[1];w.mv=0;w.a=NaN;return;}
    if(want&&!w.on){w.on=true;w.d=0;w.goal=goal(w);w.a=NaN;}if(!w.on)return;
    if(!want)w.goal=0;else if(w.goal===0&&w.lo>0)w.goal=goal(w);
    if(w.q&&(!w.q.on||w.q.lag>.7)&&(w.held=(w.held||0)+dt)<10){w.mv=0;return;}if(w.q&&w.q.on&&w.q.lag<.3)w.held=0; // held up by somebody in the way (personal-space.js)
    const g=w.goal-w.d,m=Math.min(Math.abs(g),w.v*dt);w.mv=m>1e-4?Math.sign(g):0;w.d+=Math.sign(g)*m;
    if(Math.abs(w.goal-w.d)<1e-3){if(!want){w.on=false;return;}if(!w.mv&&(w.wait-=dt)<=0){w.goal=goal(w);w.wait=w.rest[0]+Math.random()*(w.rest[1]-w.rest[0]);}}
    let i=0;while(i<w.p.length-2&&w.d>w.s[i+1])i++;const p=w.p[i],q=w.p[i+1]||p;
    const to=w.mv?Math.atan2(q[2]-p[2],q[0]-p[0])+(w.mv<0?Math.PI:0):typeof w.face==='function'?w.face(w):w.face;if(to!==undefined)w.a=w.a!==w.a?to:w.a+wrap(to-w.a)*Math.min(1,dt*(w.mv?7:2.2));if(w.a!==w.a)w.a=Math.random()*TAU;}
  function at(w,o){let i=0;while(i<w.p.length-2&&w.d>w.s[i+1])i++;const p=w.p[i],q=w.p[i+1]||p,f=Math.min(1,(w.d-w.s[i])/((w.s[i+1]-w.s[i])||1));o[0]=p[0]+(q[0]-p[0])*f;o[1]=p[1]+(q[1]-p[1])*f;o[2]=p[2]+(q[2]-p[2])*f;return o;}
  const phase=w=>(w.d*4.1/w.look.k)%TAU;
  return{walker,step,at,phase,wrap,LOOK};
}
