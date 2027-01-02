/* Personal space: nobody walks through anybody else. Shared by the 3D page and the map view.
   Each part of the model that has people in it (people.js, bus-people.js, riders.js, and in 3d/ the diners, ferry passengers, crew and so on) still works out where each person would like to be.
   It hands that place to want(), and draws them where want() says they are. Once a tick step() moves everyone towards their place, looking ahead a couple of seconds and stepping aside, slowing down or waiting for others.
   The rule is kept by the last check: a move is only made if it leaves the walker clear of every other body, so two people can never overlap. Somebody with no room to appear waits out of sight until there is.
   Check after changing anything to do with people: node tools/audit/people.js */
const SPACE=(function(){
  const R=.285,GAPX=.015,CELL=2,HOR=1.7,TAU=Math.PI*2;          // body radius for someone of average height (half the width across the arms), a sliver of air, seconds looked ahead
  const TURN=[0,-.35,.35,-.7,.7,-1.1,1.1,-1.57,1.57,-2.2,2.2];   // ways round someone, from straight on; left (negative) comes first, as people here keep left
  const A=new Map(),layers=new WeakMap(),fixed=new Map(),still=new Map();let F=1,cells=new Map(),nl=0,lost=0,list=[];
  const layerOf=o=>{if(!o)return 0;let n=layers.get(o);if(!n)layers.set(o,n=++nl);return n;};
  const key=(l,i,j)=>(Math.imul(l,73856093)^Math.imul(i,19349663)^Math.imul(j,83492791))&0x3fffffff,ix=v=>Math.floor(v/CELL);
  const wrap=a=>a-TAU*Math.round(a/TAU);
  const file=(M,o)=>{const k=key(o.l,ix(o.x),ix(o.y)),c=M.get(k);o.c=k;c?c.push(o):M.set(k,[o]);};

  /* ---------- what is underfoot: 1 building, 2 water, 4 road, 32 ground a vehicle covers on its way past (sweep.js), 8 a café table, tree or shrub, 16 a wall runs through this quarter of a metre. Nobody steps aside onto anything their own path does not cross ---------- */
  const ground=new Map(),rough=new Map(),blocks=new Map();let tables=false,ways=null;
  // small things to keep off: café tables, and tree trunks and shrubs from 3d/trees.js. [x, y, radius to stay clear by], filed by 3 m square
  const things=new Map(),posts=P=>{for(const t of P)for(let i=Math.floor((t[0]-t[2])/3);i<=Math.floor((t[0]+t[2])/3);i++)for(let j=Math.floor((t[1]-t[2])/3);j<=Math.floor((t[1]+t[2])/3);j++){const k=i*65536+j,c=things.get(k);c?c.push(t):things.set(k,[t]);}ground.clear();};
  // buildings, filed by 20 m square so that a wall can be looked up in no time
  function wall(x,y){const k=Math.floor(x/20)*65536+Math.floor(y/20);let L=blocks.get(k);if(!L){const a=Math.floor(x/20)*20,b=Math.floor(y/20)*20;blocks.set(k,L=typeof BLD==='undefined'?[]:BLD.filter(o=>o.x1>=a&&o.x0<=a+20&&o.y1>=b&&o.y0<=b+20));}
    for(const b of L){if(x<b.x0||x>b.x1||y<b.y0||y>b.y1)continue;const p=b.p;let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;if(c)return true;}return false;}
  const bikes=(x,y,r)=>typeof PEOPLE!=='undefined'&&PEOPLE.byLane(x,y,r); // cycling lanes count as road
  function under(x,y){const k=Math.floor(x*4+2e4)*65536+Math.floor(y*4+2e4);let b=ground.get(k);if(b!==undefined)return b;
    const r=Math.floor(x*2+1e4)*65536+Math.floor(y*2+1e4);b=rough.get(r);if(b===undefined){b=0;if(typeof onWater!=='undefined'&&onWater(x,y))b|=2;if(typeof nearRoad!=='undefined'&&(nearRoad(x,y,.75)||bikes(x,y,1.3)))b|=4;rough.set(r,b);}
    const X=Math.floor(x*4)/4,Y=Math.floor(y*4)/4,w=wall(X,Y)+wall(X+.25,Y)+wall(X,Y+.25)+wall(X+.25,Y+.25);if(w>2)b|=1;else if(w)b|=16;
    if(!tables){tables=true;posts((typeof WALKS==='undefined'?[]:WALKS.t).map(t=>[t[0],t[1],.62]));}const T=things.get(Math.floor(x/3)*65536+Math.floor(y/3));if(T&&T.some(t=>Math.hypot(t[0]-x,t[1]-y)<t[2]))b|=8;
    if(ground.size>4e5){ground.clear();rough.clear();}ground.set(k,b);return b;}
  const kerbs=new Map(),kerb=(x,y)=>{const i=Math.floor(x*8),j=Math.floor(y*8),k=(i+4e4)*131072+j+4e4;let v=kerbs.get(k);if(v===undefined){if(kerbs.size>4e5)kerbs.clear();kerbs.set(k,v=nearRoad((i+.5)/8,(j+.5)/8,.38)||bikes((i+.5)/8,(j+.5)/8,.9));}return v;}; // to 12 cm: looking it up afresh is slow
  // the same for one exact point: walls, kerbs and the edges of the decks round Fishing Boat Harbour (3d/dining.js), do not follow quarter-metre squares
  const exact=(x,y)=>{const b=under(x,y);let e=b&10|(b&4&&kerb(x,y)?4:0)|(typeof SWEEP!=='undefined'&&SWEEP(x,y)?32:0)|(b&17&&wall(x,y)?1:0);if(ways&&ways.near(x,y)){e=e&~2|(onWater(x,y)&&!ways.deck(x,y)?2:0);if(ways.wall(x,y))e|=1;}return e;},may=(x,y,own,q)=>!(exact(x,y)&~own)&&!(q.no&&q.no(x,y)&&!(q.on&&q.no(q.x,q.y)&&Math.hypot(q.hx-x,q.hy-y)<Math.hypot(q.hx-q.x,q.hy-q.y)));

  /* ---------- asking for a place ----------
     who: the same key every tick for the same person. x, y, a: where they would like to be, and facing. k: their height scale. z: height, so that decks one above another do not mix.
     off: how far they may step to the side of their path. on: the ship they are on, whose own frame x and y are in. top: top speed, for footballers.
     Returns {x, y, a, mv (speed), ph (stride), s (0 to 1, growing as they appear), on (in view), lag (metres behind the place asked for)} */
  function want(who,x,y,a,k=1,z=0,off=.9,on=null,top=0){let q=A.get(who);
    if(!q)A.set(who,q={x,y,a,mv:0,ph:Math.random()*TAU,s:0,on:false,lag:9,vx:0,vy:0,px:x,py:y,tx:x,ty:y,hx:x,hy:y,C:[],sp:0,stuck:0,hold:0,out:false,seen:0,l:0,c:0,r:R,z:0,off,top,k,wa:a});
    q.tx=x;q.ty=y;q.wa=a===a?a:q.wa;q.z=z;q.k=k;q.r=R*k;q.off=off;q.top=top;q.l=layerOf(on);q.seen=F;return q;}
     // q.no, if set: a function that says whether a point is off limits, for something that moves, such as a bus at a stop. Somebody already inside may still move towards their place, such as the door
     // q.car, if set (parking.js): a function that says whether a vehicle in a car park stands on a point. Nobody takes a step into one
     // q.sk, if set: a skateboarder (3d/skaters.js), who looks ahead for others and brakes in good time, so holds a line that only just clears them
  const N=[];
  function around(q,x,y,m){N.length=0;const i0=ix(x-m),i1=ix(x+m),j0=ix(y-m),j1=ix(y+m);for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=key(q.l,i,j);for(const M of[cells,still]){const c=M.get(k);if(c)for(const o of c)if(o!==q&&o.l===q.l&&Math.abs(o.z-q.z)<1.7&&Math.abs(o.x-x)<m+.6&&Math.abs(o.y-y)<m+.6)N.push(o);}}return N;}
  const clear=(q,x,y)=>{for(const o of N){const dx=o.x-x,dy=o.y-y,r=q.r+o.r+GAPX;if(dx*dx+dy*dy<r*r)return false;}return true;};
  // seconds until they would touch someone, if both carry on as they are
  function meet(q,vx,vy){let m=HOR;for(const o of N){const dx=o.x-q.x,dy=o.y-q.y,wx=vx-o.vx,wy=vy-o.vy,b=dx*wx+dy*wy;if(b<=0)continue;const r=q.r+o.r+.07,w=wx*wx+wy*wy,c=dx*dx+dy*dy-r*r;if(c<=0){m=Math.min(m,.02);continue;}const e=b*b-w*c;if(e<=0)continue;const t=(b-Math.sqrt(e))/w;if(t<m)m=t;}return m;}

  function appear(q){const free=(x,y)=>clear(q,x,y)&&(q.l||q.off>9||may(x,y,exact(q.hx,q.hy),q));around(q,q.hx,q.hy,1.8);let x=q.hx,y=q.hy,ok=free(x,y);
    for(const d of[.4,.8,1.1])for(let i=0;i<8&&!ok&&d<=q.off+.2;i++){x=q.hx+Math.cos(i*.785)*d;y=q.hy+Math.sin(i*.785)*d;ok=free(x,y);}
    q.lag=9;q.mv=0;if(!ok)return;q.x=x;q.y=y;q.a=q.wa;q.on=true;q.s=q.stuck=0;q.out=false;q.C.length=0;q.px=q.hx;q.py=q.hy;q.vx=q.vy=0;q.lag=Math.hypot(x-q.hx,y-q.hy);file(cells,q);}
  function move(q,h){
    if(!q.on)return appear(q);
    q.s=q.out?q.s-h/.4:Math.min(1,q.s+h/.4);if(q.out&&q.s<=0){q.on=false;q.s=0;q.lag=9;const c=cells.get(q.c);c.splice(c.indexOf(q),1);return;}
    // they follow the path their place took, not a straight line to it, so a wait at a corner does not take them through the wall
    const C=q.C;let e=C.length?C[C.length-1]:[q.px,q.py];if(Math.hypot(q.hx-e[0],q.hy-e[1])>.4)C.push([q.hx,q.hy]);
    while(C.length){const n=C[1]||[q.hx,q.hy],d=Math.hypot(C[0][0]-q.x,C[0][1]-q.y);if(d<.3||Math.hypot(n[0]-q.x,n[1]-q.y)<=d){q.px=C[0][0];q.py=C[0][1];C.shift();}else break;}
    const g=C.length?C[0]:[q.hx,q.hy];let gx=g[0]-q.x,gy=g[1]-q.y;const d=Math.hypot(gx,gy),lag=Math.hypot(q.hx-q.x,q.hy-q.y),D=d+(C.length?Math.hypot(q.hx-g[0],q.hy-g[1]):0);let vx=0,vy=0;
    if(D>1e-4){const cap=q.top||Math.max(q.sp,.9)+Math.min(.9,Math.max(0,lag-.12)),v=Math.min(cap,(C.length?D:d)/h);gx/=d||1;gy/=d||1;const wx=gx*v,wy=gy*v;
      around(q,q.x,q.y,2.7);const ok=(a,b)=>!(q.car&&q.car(q.x+a*h,q.y+b*h)&&!q.car(q.x,q.y))&&(lag<.12||q.l||q.off>9||may(q.x+a*h,q.y+b*h,exact(q.hx,q.hy)|exact(q.x,q.y),q));
      q.hold-=h;if(q.hold>0&&D>.3&&clear(q,q.x+q.vx*h,q.y+q.vy*h)&&ok(q.vx,q.vy)){vx=q.vx;vy=q.vy;} // keep to the last decision for a moment
      else if(!N.length||((q.sk||meet(q,wx,wy)>=HOR*.8)&&clear(q,q.x+wx*h,q.y+wy*h)&&ok(wx,wy))){vx=wx;vy=wy;}
      else{const u=Math.min(cap,Math.max(q.sp,D/.4)),sx=q.hx-q.px,sy=q.hy-q.py,ux=C.length?g[0]-q.px:sx,uy=C.length?g[1]-q.py:sy,ul=Math.hypot(ux,uy),nx=ul>.05?-uy/ul:-gy,ny=ul>.05?ux/ul:gx,here=(q.x-q.px)*nx+(q.y-q.py)*ny,own=q.l||q.off>9?0:exact(q.hx,q.hy)|exact(q.x,q.y);
        let best=v/cap*1.25+Math.min(2,q.stuck*.5);
        for(const f of[1,.6,.3])for(let i=0;i<TURN.length;i++){const a=TURN[i],c=Math.cos(a),s=Math.sin(a),px=(gx*c-gy*s)*u*f,py=(gx*s+gy*c)*u*f,X=q.x+px*h,Y=q.y+py*h;
          const cost0=Math.hypot(px-gx*u,py-gy*u)/cap+(a>0?.05:0)+.16*Math.hypot(px-q.vx,py-q.vy)/cap;if(cost0>=best||!clear(q,X,Y))continue;
          const o=(X-q.px)*nx+(Y-q.py)*ny;if(Math.abs(o)>q.off&&Math.abs(o)>Math.abs(here))continue;
          const m=meet(q,px,py),cost=cost0+(m<HOR?1.3*(1-m/HOR)**2:0);if(cost<best&&!(q.car&&q.car(X,Y)&&!q.car(q.x,q.y))&&(q.l||q.off>9||may(X,Y,own,q))){best=cost;vx=px;vy=py;}}
        if(lag<.5&&q.sp<.05&&(vx*gx+vy*gy)<.2)vx=vy=0;else if(vx||vy)q.hold=.12;}} // close enough to a place somebody else is standing in
    const dist=Math.hypot(vx,vy)*h;if(dist>0){q.x+=vx*h;q.y+=vy*h;const k=key(q.l,ix(q.x),ix(q.y));if(k!==q.c){const c=cells.get(q.c);c.splice(c.indexOf(q),1);file(cells,q);}}
    q.vx=vx;q.vy=vy;q.lag=Math.hypot(q.hx-q.x,q.hy-q.y);const sp=dist/h;q.mv+=(sp-q.mv)*Math.min(1,h*10);if(q.mv<.02)q.mv=0;q.ph=(q.ph+dist*4.1/q.k)%TAU;
    const to=q.lag>.06&&sp>.3?Math.atan2(vy,vx):q.wa;q.a+=wrap(to-q.a)*Math.min(1,h*(q.lag>.06?7:14));
    // boxed in for a long time: once nobody can see them, taken away, to come back where they should be as soon as there is room
    if(q.lag>1&&sp<.25)q.stuck+=h;else q.stuck=Math.max(0,q.stuck-h*(q.lag>1?.5:3));if((q.stuck>12||q.lag>7)&&!q.out&&!(!q.l&&typeof inSight!=='undefined'&&!rtJump()&&inSight(q.x,q.y,1.7))){q.out=true;lost++;}}

  function step(dt){list=[];cells=new Map();const jump=Math.max(3,12*dt);
    for(const[k,q]of A){if(q.seen!==F){A.delete(k);continue;}const d=Math.hypot(q.tx-q.ox,q.ty-q.oy);q.d=d;const far=d>jump;if(far&&q.on&&!q.l&&d<40&&q.l===q.ol&&typeof inSight!=='undefined'&&!rtJump()&&inSight(q.x,q.y,1.7)){q.ox=q.tx;q.oy=q.ty;q.d=0;q.C.length=0;q.px=q.x;q.py=q.y;}/* in view they walk over to their new place */else if(q.on&&(far||q.l!==q.ol))q.on=false;if(!q.on||q.ox===undefined){q.ox=q.tx;q.oy=q.ty;q.d=0;q.on=false;q.s=0;}q.ol=q.l;if(q.on)file(cells,q);list.push(q);}
    F++;if(!(dt>0))return;
    const n=Math.min(12,Math.max(1,Math.ceil(dt/.1))),h=dt/n;for(const q of list)q.sp+=(q.d/dt-q.sp)*Math.min(1,dt*6);
    for(let i=1;i<=n;i++)for(const q of list){q.hx=q.ox+(q.tx-q.ox)*i/n;q.hy=q.oy+(q.ty-q.oy)*i/n;move(q,h);}
    for(const q of list){q.ox=q.tx;q.oy=q.ty;}}

  /* ---------- people who stay put (in a café chair, along the fence at the oval). P: [[x, y, height scale], ...]. Returns, for each, whether there is room: anyone too close to somebody else is left out ---------- */
  function fix(name,P){for(const o of fixed.get(name)||[]){const c=still.get(o.c);if(c)c.splice(c.indexOf(o),1);}const L=[];fixed.set(name,L);let wait=false;
    const ok=P.map(([x,y,k])=>{const o={x,y,z:0,l:0,r:R*k,vx:0,vy:0};around(o,x,y,1.4);if(!clear(o,x,y)){if(N.some(n=>n.C&&Math.hypot(n.x-x,n.y-y)<n.r+o.r+GAPX))wait=true;return false;}L.push(o);file(still,o);return true;});
    ok.wait=wait;return ok;} // wait: somebody walking past is in the way, so try again soon
  return{want,step,clear(){A.clear();list=[];cells=new Map();}, // forget everyone: they come back wherever they are next asked for
    fix,posts,R,set ways(f){ways=f;},get list(){return list;},get fixed(){return[...fixed.values()].flat();},get lost(){return lost;},under:exact};
})();
