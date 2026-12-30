/* The port organiser. It keeps the register of every container in the terminals and plans every move before it is made. Shared by the 3D page and the map view.
   Register: each container has a number (made up for the model) and one place at a time: a slot on a ship, a crane's hook, the wharf, a straddle carrier, a yard truck, a yard position, or somewhere at the rail terminal (rail.js).
   Plan: when a ship berths, each of her cranes gets a list of boxes to land, in order, each with its own yard position, and a list of boxes to load, each with its own slot aboard. Yard trucks get one box at a time, with the place it comes from and the place it goes to.
   Nothing is lifted without a job, and a place that has been promised to one box is never given to another.
   Layout and numbers are choices for the model, not the real terminals' plans. The main script does the driving (updCrane, strThink, updTruck). */
const PORT=(function(){
  const ROWS=9,BAYS=2,TIERS=3,HIGH=2,PITCH=38/ROWS,TH=2.62,BH=2.59,SH=11.5; // a yard block: 9 rows side by side, 2 forty-foot bays long, up to 3 high. HIGH: a carrier with a box passes over two tiers, so no move ever makes a stack higher than that; SH: deck of a container ship above the water
  const O={rows:[],use:{E:'Export',I:'Import',S:'Storage'},moved:0,onYard:null},R=Math.random;let num=10000,B=[];
  const box=b=>{b=b||newBox();b.id='F'+(++num);return b;},two=n=>String(n).padStart(2,'0');
  const put=(b,w,o)=>{b.at={w,...o};return b;}; // the one place a box is in
  /* ---------- the yard ---------- */
  const term=b=>b.id==='CT1'||b.id==='CT2'?0:1;O.terms=['DP World','Patrick'];O.term=term;
  O.code=p=>p.w!==undefined?'wagon '+(p.w+1):p.q&&p.q.rail?'R-'+two(p.q.i+1)+'-'+(p.t+1):p.q?p.q.bl.n+'-'+two(p.q.r+1)+'-'+(p.q.b+1)+'-'+(p.t+1):two(p.c.no)+two(p.c.rn)+(82+2*p.t); // yard: block, row, bay, tier. Ship: bay, row, tier, as ships number them
  O.long=p=>p.q?'block '+p.q.bl.n+', row '+(p.q.r+1)+', bay '+(p.q.b+1)+', tier '+(p.t+1):'bay '+two(p.c.no)+', row '+two(p.c.rn)+', tier '+(82+2*p.t);
  O.rowX=(bl,r)=>bl.x+(r+.5)*PITCH;O.placeY=(bl,b)=>bl.y+bl.h*(b+.5)/BAYS;
  O.yard=function(list){B=list;for(const bl of B){bl.S=[];const k=bl.b.id.slice(2),t=term(bl.b);bl.n=k+'ABCDEF'[bl.c]+(bl.r+1);bl.term=t;
      // the row of blocks at the wharf holds boxes waiting for a ship, the next one boxes just landed, and the rest is storage
      bl.z=bl.r===3?'E':bl.r===2&&k!=='1'?'I':'S';bl.q=[];
      const N=bl.z==='E'?[.06,.3,.95]:bl.z==='I'?[.3,.75,.97]:[.12,.45,.86]; // shares with none, up to one, up to two
      for(let b=0;b<BAYS;b++)for(let r=0;r<ROWS;r++){const x=O.rowX(bl,r),q={bl,b,r,x,y:O.placeY(bl,b),st:[],in:0,out:0,own:null,tw:R()<(bl.z==='S'?.3:bl.z==='E'?.1:0)};
        q.ok=!segInBld(x,QN-46,x,q.y,3.2)&&!nearRoadLine(x,q.y,QN-46)&&!PORTLIGHTS.some(l=>Math.abs(l[0]-x)<4.4&&l[1]>q.y-13&&l[1]<QN-40);bl.q.push(q);
        (bl.S[r]=bl.S[r]||[])[b]={tw:q.tw,b:q.st};const u=R(),n=u<N[0]?0:u<N[1]?1:u<N[2]?2:3;for(let t=0;t<n;t++){const v=box();v.a=(R()<.5?1:-1)*Math.PI/2;if(q.tw)v.b2=box();put(v,'yard',{q,t});q.st.push(v);}}
      Object.defineProperty(bl,'tiers',{get(){return Math.max(1,...bl.q.map(q=>q.st.length));}});}
    O.cols=B.flatMap(b=>b.q);for(const q of O.cols)q.way=O.cols.filter(p=>p.x===q.x&&p.y>q.y);}; // way: the stacks a carrier passes over to get here
  // carriers do not cross a road to reach a stack, and keep clear of light masts between the blocks (port-lights.js)
  const nearRoadLine=(x,y0,y1)=>{for(let y=y0;y<=y1;y+=3)if(nearRoad(x,y,3))return true;return false;};
  const clear=q=>q.way.every(p=>p.st.length<=HIGH);
  const free=q=>HIGH-q.st.length-q.in,ready=q=>q.st.length-q.out;
  /* the best place to put a box, or to take one from: in the right part of the yard, near x, and not beside the last one, as two carriers cannot work side by side. o: whose plan it is */
  function pick(kind,x,o,t,zone,last,far=135){let best=null,m=1e9;
    for(const q of O.cols){if(q.bl.term!==t||q.tw||!q.ok||q.own&&q.own!==o||!clear(q))continue;if(kind==='put'?q.out||free(q)<1:q.in||ready(q)<1)continue;const d=Math.abs(q.x-x);if(d>far)continue;const z=zone[q.bl.z];if(z===undefined||kind==='take'&&o.cx!==undefined&&q.st[ready(q)-1].b2)continue; // pairs of 20 ft boxes travel by rail and truck, not by ship
     
      const c=d+z+(last&&Math.abs(q.x-last.x)<6.4?70:0)-(q.own===o?10:0)+(q.b?0:3)+(kind==='put'?-4*q.st.length:0)+R()*6;if(c<m){m=c;best=q;}}
    if(!best&&far<400)return pick(kind,x,o,t,{E:0,I:0,S:0,...zone},last,400);return best;}
  const bookIn=(q,o)=>{q.own=o;const p={q,t:q.st.length+q.in};q.in++;return p;},bookOut=(q,o)=>{q.own=o;q.out++;const t=q.st.length-q.out;return[q.st[t],{q,t}];};
  O.cancel=j=>{j.from.q.out--;j.to.q.in--;loose(j.from.q);loose(j.to.q);j.box.job=null;};
  const loose=q=>{if(!q.in&&!q.out)q.own=null;};
  O.store=function(j){const{q,t}=j.to,b=j.box;if(q.st.length!==t)O.bad('store',j);q.st.push(b);q.in--;loose(q);put(b,q.rail?'rail':'yard',{q,t});!q.rail&&O.onYard&&O.onYard(q,t,b);O.moved++;};
  O.lift=function(j,w,o){const{q,t}=j.from,b=q.st.pop();if(b!==j.box||q.st.length!==t)O.bad('lift',j);q.out--;loose(q);put(b,w,o);!q.rail&&O.onYard&&O.onYard(q,t,null);};
  O.faults=[];O.bad=(k,j)=>{O.faults.push(k+' '+j.box.id);console.error('Port organiser: '+k,j.box.id);};
  /* ---------- the stow of a container ship: bays from the stern forward, rows across, tiers up from the hatch covers ---------- */
  const beam=(s,u)=>{let w=1;if(u<.2){const q=1-u/.2;w=1-.12*q*q;}if(u>.74)w*=1-Math.pow((u-.74)/.26,3.2);return s.wid/2*Math.max(w,.004);}; // half width of the deck: the same curve as hull() in 3d/vessels.js
  O.stow=function(s){if(s.stow)return s.stow;const L=s.len,x0=39-L/2,n=Math.floor((L/2-26-x0)/14.4),rows=Math.floor((s.wid-.8)/2.52),S=s.stow={bays:[],on:null,H:SH,high:q=>SH+1.75+q*TH+BH/2};
    for(let i=0;i<n;i++){const x=x0+i*14.4+6.2,lim=beam(s,Math.min(1,(x+7+L/2)/L))-.4,v={i,x,lim,no:4*(n-1-i)+2,cols:[]};S.bays.push(v);
      for(let r=0;r<rows;r++){const z=(r-(rows-1)/2)*2.52;if(Math.abs(z)+1.25>lim)continue;const k=Math.abs(r-(rows-1)/2),c={s,i,no:v.no,rn:rows%2?(k?2*k-(z>0?1:0):0):2*Math.ceil(k)-(z>0?1:0),x,z,st:[]};v.cols.push(c);
        const h=Math.max(1,Math.min(6,Math.round(3.6+1.5*Math.sin(i*1.9+r*.3)+R()*1.3)));for(let q=0;q<h;q++)c.st.push(put(box(),'ship',{c,t:q}));}}
    return S;};
  O.slot=p=>({c:p.c,x:p.c.x,z:p.c.z,y:p.c.s.stow.high(p.t)}); // where a crane's spreader goes
  O.unship=function(j,k){const{c,t}=j.from,b=c.st.pop();if(b!==j.box||c.st.length!==t)O.bad('unship',j);put(b,'crane',{k});c.s.stow.on&&c.s.stow.on(c,t,null);return b;};
  O.ship=function(j){const{c,t}=j.to;if(c.st.length!==t)O.bad('ship',j);c.st.push(j.box);put(j.box,'ship',{c,t});c.s.stow.on&&c.s.stow.on(c,t,j.box);c.s.plan.on++;O.moved++;};
  /* ---------- the plan for a ship: made once, when her cranes are ready ---------- */
  O.plan=function(s,K){const C=O.stow(s),t=term(s.berth),near=c=>c.z*Math.cos(s.a||0),nd=Math.max(0,Math.round((s.load-.32)/(.014*PACE))),nl=Math.max(10,nd); // she takes away as many as she brings, so the yard neither fills up nor runs dry
    s.plan={nd:0,nl:0,off:0,on:0};K.forEach((k,ki)=>{k.dis=[];k.lod=[];k.di=k.li=0;const cols=C.bays[k.bi].cols,h=new Map(cols.map(c=>[c,c.st.length]));let last=null;const each=(n)=>Math.floor(n/K.length)+(ki<n%K.length?1:0);
      // landing: the top tier first, and across it from the wharf side out
      for(let n=Math.min(each(nd),cols.reduce((a,c)=>a+c.st.length,0)-cols.length);n>0;n--){const c=cols.slice().sort((p,q)=>h.get(q)-h.get(p)||near(p)-near(q))[0],u=h.get(c)-1,q=pick('put',k.bay,k,t,{I:0,S:55,E:90},last);if(u<0||!q)break;h.set(c,u);last=q;const j={k:'D',box:c.st[u],from:{c,t:u},to:bookIn(q,k),crane:k};j.box.job=j;k.dis.push(j);}
      // loading: the lowest tier first, and across it from the far side in, so no box is ever in the way of the next
      last=null;for(let n=Math.min(each(nl),cols.reduce((a,c)=>a+6-h.get(c),0));n>0;n--){const c=cols.slice().sort((p,q)=>h.get(p)-h.get(q)||near(q)-near(p))[0],u=h.get(c),q=pick('take',k.bay,k,t,{E:0,S:45},last);if(u>5||!q)break;h.set(c,u+1);last=q;const[b,from]=bookOut(q,k);const j={k:'L',box:b,from,to:{c,t:u},crane:k,n:k.lod.length};b.job=j;k.lod.push(j);}
      s.plan.nd+=k.dis.length;s.plan.nl+=k.lod.length;});};
  O.done=s=>!!s.plan&&s.plan.off===s.plan.nd&&s.plan.on===s.plan.nl;
  /* ---------- yard trucks to and from the rail terminal (rail.js): landed imports go to the next train, and what the train brought goes to the export stacks ---------- */
  function railHaul(k,loops,here){const W=RAIL.wants(),j={k:'T',truck:k},S=(l)=>loops.slice().sort((p,q)=>Math.abs(p.down-l)-Math.abs(q.down-l));
    const kinds=here?['in']:W.out>=W.in?['out','in']:['in','out'];
    for(const d of kinds){if(here?W.in<-3:W[d]<1)continue;const c=d==='out'?RAIL.room():RAIL.ready(here);if(!c)continue;
      const L=S(R()<.3?100+R()*1080:d==='out'?700+R()*480:390+R()*400);for(const l of L){if(trucks.some(v=>v!==k&&v.job&&(v.job.a===l&&!v.loaded||v.job.b===l))&&R()<.8)continue;
        if(d==='out'){const p=pick('take',l.down,j,l.term,{I:0,S:25},null,75);if(!p||p.bl.z==='E')continue;[j.box,j.from]=bookOut(p,j);j.to=bookIn(c,j);j.a=l;j.b=RAIL.loop;}
        else{const two=!!c.st[c.st.length-1].b2,q=pick('put',l.down,j,l.term,two?{S:0}:{E:0,S:30},null,75);if(!q||two&&q.bl.z!=='S'||q.bl.z==='I')continue;[j.box,j.from]=bookOut(c,j);j.to=bookIn(q,j);j.a=RAIL.loop;j.b=l;}
        j.box.job=j;return j;}}
    return null;}
  O.railHaul=railHaul;
  /* ---------- yard trucks: long moves inside one terminal. Boxes from the import stacks go to storage, and boxes from storage go to the export stacks, whichever is more urgent ---------- */
  const level=(t,z)=>{let n=0,c=0;for(const q of O.cols)if(q.bl.term===t&&q.bl.z===z&&q.ok&&!q.tw){n+=q.st.length+q.in-q.out;c+=HIGH;}return c?n/c:.5;};O.level=level;
  O.haul=function(k,loops){ // loops: the pairs of aisles a truck may use
    {const j=railHaul(k,loops);if(j)return j;}
    const opt=[];for(const t of[0,1]){opt.push([level(t,'I')-.42,t,'I','S'],[.74-level(t,'E'),t,'S','E']);}opt.forEach(o=>o[0]+=R()*.12);opt.sort((a,b)=>b[0]-a[0]);
    for(const[,t,za,zb]of opt){const A=loops.filter(a=>a.term===t);if(A.length<2)continue;const j={k:'T',truck:k};
      for(let n=0;n<20;n++){const a=A[Math.floor(R()*A.length)],b=A[Math.floor(R()*A.length)];if(a===b||n<12&&[a,b].some(l=>trucks.some(v=>v!==k&&v.job&&(v.job.a===l&&!v.loaded||v.job.b===l))))continue;
        const p=pick('take',a.down,j,t,{[za]:0},null,75),q=pick('put',b.down,j,t,{[zb]:0},null,75);if(!p||!q||Math.abs(p.x-q.x)<90||p.bl.z!==za||q.bl.z!==zb||zb==='E'&&p.st[ready(p)-1].b2)continue;[j.box,j.from]=bookOut(p,j);j.to=bookIn(q,j);j.a=a;j.b=b;j.box.job=j;return j;}}
    return null;};
  /* ---------- check: every box in one place, every place with the box it says ---------- */
  O.audit=function(){const seen=new Map(),bad=[],add=(b,w)=>{if(!b)return;if(seen.has(b))bad.push(b.id+' in '+seen.get(b)+' and '+w);seen.set(b,w);if(b.at.w!==w)bad.push(b.id+' says '+b.at.w+' but is in '+w);};
    for(const q of O.cols){q.st.forEach((b,t)=>{add(b,'yard');if(b.at.q!==q||b.at.t!==t)bad.push(b.id+' misplaced');});if(q.in&&q.out||q.st.length+q.in>TIERS||q.out>q.st.length)bad.push('column '+q.bl.n+q.r);}
    for(const s of ships)if(s.stow)for(const v of s.stow.bays)for(const c of v.cols){if(c.st.length>6)bad.push('ship stack');c.st.forEach((b,t)=>{add(b,'ship');if(b.at.c!==c||b.at.t!==t)bad.push(b.id+' misplaced aboard');});}
    for(const c of cranes){add(c.box,'crane');add(c.pad,'wharf');}for(const m of movers)add(m.box,'carrier');for(const t of trucks)add(t.bx,'truck');RAIL.audit(add,bad);
    return{boxes:seen.size,bad:bad.concat(O.faults)};};
  /* ---------- the board in the menu ---------- */
  const esc=t=>String(t).replace(/[<>&]/g,''),place=p=>p.w!==undefined?O.code(p):p.q?(p.q.rail?'rail ':'yard ')+O.code(p):'ship '+O.code(p);
  O.jobs=function(){const L=[];for(const c of cranes){if(c.box&&c.box.job)L.push([c.box.job,'crane '+c.n]);if(c.pad&&c.pad.job)L.push([c.pad.job,'on the wharf, crane '+c.n]);}
    for(const m of movers)if(m.job)L.push([m.job,(m.box?'':'to be fetched by ')+'carrier '+m.n]);for(const s of RAIL.S)if(s.job&&s.u)L.push([s.job,'reach stacker '+(s.n+1)]);for(const t of trucks)if(t.job&&t.bx)L.push([t.job,'yard truck '+t.n]);return L;};
  O.board=function(){const w=berths.filter(b=>!b.sched).map(b=>{const s=b.ship,p=s&&s.d.kind==='cont'&&s.plan;return'<div class="row"><span>'+esc(b.name.replace(/^North Quay, | berth$/g,'').replace('Victoria Quay, ',''))+'</span><b>'+(s?esc(s.d.name):'Free')+'</b></div>'+(s?'<div class="src">'+(p&&s.state==='work'?'Landed '+p.off+' of '+p.nd+', loaded '+p.on+' of '+p.nl:esc(shipStatus(s)))+'</div>':'');}).join('');
    const y=O.terms.map((n,t)=>'<div class="row"><span>'+n+' yard</span><b>'+O.cols.reduce((a,q)=>a+(q.bl.term===t?q.st.length*(q.tw?2:1):0),0).toLocaleString()+' boxes</b></div>').join('');
    const v=RAIL.stats(),at=frNow&&frNow.phase==='terminal';
    const m=O.jobs().slice(0,8).map(([j,who])=>'<div class="mv"><b>'+j.box.id+'</b> '+who+'<br><small>'+place(j.from)+' &rarr; '+place(j.to)+'</small></div>').join('');
    return w+y+'<div class="row"><span>Rail terminal</span><b>'+(at?v.aboard+' on the train':'No train in')+'</b></div><div class="src">Beside the track: '+v.landed+' off the train, '+v.ready+' ready for '+(at?'loading':'the next')+'</div><h3>Moving now</h3>'+(m||'<div class="src">Nothing on the move</div>');};
  return Object.assign(O,{bookIn,bookOut,ROWS,BAYS,TIERS,PITCH,TH,BH,pick,box});
})();
