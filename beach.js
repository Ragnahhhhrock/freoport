/* People at Port Beach and Bathers Beach: sunbaking, sitting on the sand, wading and swimming. Shared by the 3D page and the map view.
   Needs, once running, the page's own LAYERS, onWater, inBld and nearRoad (where the sand and water are), env (weather, sun) and PEOPLE (clock and kind of day).
   How many are there is an estimate: busiest on summer weekends in the early afternoon, quiet in winter, in the rain and after sunset. Nothing here is counted or live. */
const BEACH=(function(){
  // the edge of the sand, from the land outline in geo.js, drawn so that the water is always on the same side
  const SHORE={port:{p:[[1171,-580],[1444,-673],[1508,-691],[1623,-734],[1716,-774],[1867,-859],[2039,-917],[2170,-949],[2356,-967],[2617,-1011]]},
    bathers:{p:[[-664.6,771],[-641,749],[-592,687],[-569,648],[-561,624],[-540,587],[-533,545],[-532,512]]}};
  for(const k in SHORE){const S=SHORE[k],p=S.p,c=S.c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));S.len=c[c.length-1];
    const seg=s=>{let i=1;while(i<p.length-1&&s>c[i])i++;return i;},clip=s=>Math.max(0,Math.min(S.len,s));
    S.on=s=>{s=clip(s);const i=seg(s),f=(s-c[i-1])/(c[i]-c[i-1]);return[p[i-1][0]+(p[i][0]-p[i-1][0])*f,p[i-1][1]+(p[i][1]-p[i-1][1])*f];};
    S.out=s=>{let u=0,v=0;for(let j=-30;j<=30;j+=3){const i=seg(clip(s+j)),l=c[i]-c[i-1];u+=(p[i][0]-p[i-1][0])/l;v+=(p[i][1]-p[i-1][1])/l;}const l=Math.hypot(u,v);return[v/l,-u/l];}; // straight out to sea, eased round the corners
    S.at=(s,d)=>{const a=S.on(s),n=S.out(s);return[a[0]+n[0]*d,a[1]+n[1]*d];};}
  /* the beach slope: height above the water, d metres out from the edge of the sand (which stands 2.2 m up). It meets the water about 7 m out. */
  const FALL=[[0,2.27],[1.5,2.02],[3.5,1.2],[5.5,.45],[7,.02],[9,-.28],[13,-.72],[18,-1.25],[24,-1.9]];
  const slope=d=>{for(let i=1;i<FALL.length;i++)if(d<=FALL[i][0]){const a=FALL[i-1],b=FALL[i];return a[1]+(b[1]-a[1])*Math.max(0,(d-a[0])/(b[0]-a[0]));}return FALL[FALL.length-1][1];};
  // dune line at Port Beach (as in 3d/portbeach.js): scrub and rocks sit behind it
  const DUNE=[[1420,-636],[1480,-654],[1540,-674],[1600,-694],[1660,-716],[1720,-742],[1780,-776],[1840,-810]],dune=x=>{for(let i=1;i<DUNE.length;i++)if(x<=DUNE[i][0]){const a=DUNE[i-1],b=DUNE[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);}return-810;};
  // where people go: stretch of shore, how deep the sand is, groups on the sand, people wading and treading water, swimming lanes [metres out, from, to]
  const AREA={port:{s:[292,665],back:27,groups:78,wade:20,tread:22,flags:[388,424],lanes:[[33,300,385],[33,395,470],[33,482,560],[37,330,430],[37,445,540],[37,555,650],[41,310,420],[41,435,560],[45,360,520]]},
    bathers:{s:[16,262],back:24,groups:36,wade:11,tread:12,lanes:[[31,30,95],[31,108,180],[34,50,150],[34,165,240],[37,40,130]]}};

  let sd=1829;const R=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;},rn=(a,b)=>a+R()*(b-a),pick=a=>a[Math.floor(R()*a.length)];
  const SK=['#f0c9a8','#e6b58f','#e6b58f','#d79f78','#c08457','#9a6440','#6f452c'],HR=['#2a1d14','#4a3322','#7a5636','#b98d56','#1a1a1c','#9c9a96','#d9c48f'],HAT=['#f3efe4','#2b3a4a','#c9b27a','#d0483b'],
    SW=['#1f3350','#c8362f','#1d8a8a','#e8a52c','#23262b','#3f7fc1','#e2632f','#6d4c7d','#2f7a55','#e87f9a','#f1efe8'],TW=['#f3f1ea','#5aa0c0','#d98a6a','#e3c65a','#c8453a','#2f6f8f','#7fb59a','#e6b7a2','#34506e'],UM=['#d0483b','#2f7fb5','#f1c63a','#f3f1ea','#e2632f','#3f9a8a'];
  const look=hat=>{const sk=pick(SK),sw=pick(SW),u=R();return{sk,sw,top:u<.46?sk:u<.88?sw:pick(SW),hr:hat&&R()<.4?pick(HAT):pick(HR),k:rn(.94,1.06),ph:rn(0,6.28)};};

  /* ---------- places, set out once. kind: back, prone, sit, hug, stand (on the sand, towels at x,y), wade, tread, swim ---------- */
  let L=null,W=[],G=[];
  function build(){L=[];sd=1829;const inS=(x,y)=>LAYERS.sand.some(o=>x>=o.x0&&x<=o.x1&&y>=o.y0&&y<=o.y1&&inPoly(x,y,o.f)),O=[[0,0],[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]];
    const dry=(x,y)=>O.every(o=>{const X=x+o[0],Y=y+o[1];return inS(X,Y)&&!onWater(X,Y)&&!inBld(X,Y)&&!nearRoad(X,Y,1);});
    for(const b in AREA){const A=AREA[b],S=SHORE[b],port=b==='port',far=(l,x,y,m)=>l.every(q=>Math.hypot(q[0]-x,q[1]-y)>m);
      // the patrol tent, its rescue boards and the flags already stand at Port Beach
      const keep=port?[[1552,dune(1552)-12,5],[1556.5,dune(1552)-12,3.4],[1534,dune(1534)-16,2],[1570,dune(1570)-16,2]]:[[-584,707,8.5]]; // Bathers Beach House's sun lounges
const gulls=typeof WILD==='undefined'?[]:WILD.SEATS[port?'port':'bathers']||[];keep.push(...gulls.map(q=>[q[0],q[1],4]));const spots=[]; // room for the gulls that rest on the sand
      for(let i=0,n=0;i<6000&&n<A.groups;i++){const s=port&&R()<.4?rn(355,500):rn(...A.s),d=-rn(2.4,A.back),size=1+Math.floor(R()*R()*4.4),out=S.out(s),turn=rn(-.45,.45),a=Math.atan2(out[1],out[0])+turn,c=Math.cos(a),q=Math.sin(a),[x,y]=S.at(s,d),half=(size-1)*.6;
        const at=u=>[x-q*u,y+c*u],P=Array.from({length:size},(_,j)=>at((j-(size-1)/2)*1.2));
        if(!P.every(p=>dry(...p)&&(!port||p[1]<dune(p[0])-4.6)&&keep.every(k=>Math.hypot(k[0]-p[0],k[1]-p[1])>k[2]))||spots.some(o=>Math.hypot(o[0]-x,o[1]-y)<o[2]+half+2.5))continue;
        spots.push([x,y,half]);n++;const g={b,x:x-c*1.15,y:y-q*1.15,r:R(),um:R()<.38?pick(UM):null,tilt:a,uy:0};G.push(g);
        for(const p of P){const u=R(),kind=u<.3?'back':u<.52?'prone':u<.75?'sit':u<.95||g.um?'hug':'stand',away=size>1&&R()<.16;L.push({b,kind,x:p[0],y:p[1],a:a+rn(-.06,.06),r:g.r,z:0,towel:pick(TW),away,...look(kind==='sit'||kind==='hug'||kind==='stand')});}}
      // surf lifesavers in red and yellow by the patrol tent
      if(port)for(const[u,v]of[[-2.6,-3.4],[-1.2,-3.9]])L.push({b,kind:'stand',x:1552+u,y:dune(1552)-12+v,a:-1.9+u*.1,r:.12,z:0,towel:null,away:false,...look(),sw:'#c8302a',top:'#f2c62a',hr:'#c8302a'});
      const wet=[],water=(kind,n,d0,d1,gap)=>{for(let i=0,m=0;i<4000&&m<n;i++){const s=A.flags&&R()<.5?rn(A.flags[0]+2,A.flags[1]-2):rn(A.s[0]+6,A.s[1]-6),d=rn(d0,d1),[x,y]=S.at(s,d);
        if(!far(wet,x,y,gap)||![0,1,2,3].every(k=>onWater(x+[3,-3,0,0][k],y+[0,0,3,-3][k])))continue;wet.push([x,y]);m++;const o=S.out(s);L.push({b,kind,x,y,x0:x,y0:y,z:kind==='wade'?slope(d):-1.36,a:Math.atan2(o[1],o[0])+rn(-1.6,1.6),out:o,r:R(),...look()});W.push(L[L.length-1]);}};
      water('wade',A.wade,9.5,17,2.6);water('tread',A.tread,18.5,29,2.8);
      for(const[d,s0,s1]of A.lanes){const o={b,kind:'swim',d,s0,s1,s:rn(s0,s1),dir:R()<.5?1:-1,v:rn(.75,1.15),x:0,y:0,z:0,a:0,r:R(),...look()};L.push(o);W.push(o);swim(o,0);}
    }}
  function swim(o,dt){const S=SHORE[o.b];o.s+=o.dir*o.v*dt;if(o.s>o.s1){o.s=o.s1;o.dir=-1;}else if(o.s<o.s0){o.s=o.s0;o.dir=1;}const p=S.at(o.s,o.d),n=S.out(o.s),a=Math.atan2(n[0]*o.dir,-n[1]*o.dir);o.x=p[0];o.y=p[1];o.out=n;
    if(!dt)o.a=a;else{const e=Math.atan2(Math.sin(a-o.a),Math.cos(a-o.a));o.a+=e*Math.min(1,dt*1.6);}}

  /* ---------- how busy ---------- */
  const HR_=[[5,.02],[6,.12],[7,.2],[8.5,.3],[10,.6],[11.5,.88],[13,1],[15,.96],[16.5,.72],[18,.42],[19.2,.2],[20.2,.03],[21,0],[29,0]],MONTH=[1,1,.85,.5,.25,.1,.08,.1,.22,.45,.75,.95];
  const S={level:0,port:0,bathers:0,key:''};let T=0,scan=0,last=0;
  function plan(){const ms=PEOPLE.now(),h=PEOPLE.hourOf(ms),k=PEOPLE.dayKind(ms);let v=0;for(let i=1;i<HR_.length;i++)if(h<=HR_[i][0]){const a=HR_[i-1],b=HR_[i];v=a[1]+(b[1]-a[1])*Math.max(0,(h-a[0])/(b[0]-a[0]));break;}
    const D=new Date(ms),mo=D.getUTCMonth(),hols=mo===0||mo===11&&D.getUTCDate()>18; // weekdays are busier in the summer school holidays
    const light=Math.max(0,Math.min(1,(env.sunEl+4)/8)),wet=Math.min(1,env.rain),W=typeof pickTarget==='function'?pickTarget():env,hot=Math.max(0,Math.min(1,((W.max==null?W.temp:Math.max(W.max,W.temp))-17)/14)),heat=.25+.75*hot*hot*(3-2*hot); // by the day's forecast top, like the car park (3d/beachcars.js)
    S.level=heat*v*light*MONTH[mo]*(k==='sat'||k==='sun'?1:hols?.85:.62)*(1-.92*wet)*(env.thunder?.1:1);
    S.port=S.bathers=0;for(const o of L)if(on(o))S[o.b]++;S.key=Math.round(S.level*100)+'';}
  const on=(o,f=1)=>!o.away&&o.r<S.level*f;
  function update(dt){if(!L)build();T+=dt;scan-=dt;const ms=PEOPLE.now(),jump=Math.abs(ms-last)>4e5;last=ms;if(scan<=0||jump){scan=.5;plan();}
    for(const o of W){if(o.kind==='swim')swim(o,Math.min(dt,.5));else{const t=T*.21+o.ph;o.x=o.x0+Math.sin(t)*.35;o.y=o.y0+Math.cos(t*.8)*.35;}}}
  return{SHORE,AREA,S,slope,on,update,plan,get L(){return L||[];},get groups(){return G;},get t(){return T;}};
})();
