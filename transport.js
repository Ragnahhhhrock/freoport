/* Public transport menu: every train and bus heading into or out of Fremantle, and the camera that follows the one you pick. Shared by the 3D page and the map view.
   Positions are the ones the model already works out from the published timetables (trains.js, buses.js); nothing here is live tracking.
   A service is known by its key: 'T|day|arr|dep|in' or 'B|day|trip|out'. Uses the page's own cam, fly, flyTo, BUSV and pTrains(), so it loads before the page script and is started by it. */
const PT=(function(){
  let dir='in',trk=null;const more={T:false,B:false},FEW=4,LOTS=14;
  const isStn=i=>BUS.B.stops[i][0].startsWith('Fremantle Stn'),stop=i=>BUS.B.stops[i][0],stand=i=>stop(i).replace('Fremantle Stn ','');
  const mins=s=>{const m=Math.ceil(s/60);return m<=0?'now':m<60?'in '+m+' min':'in '+Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'');};
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');

  /* ---------- the services: {k, t (label), s (seconds until it is due), go (on the move), ti, sub} ---------- */
  const trainOf=(d,m)=>pTrains().find(q=>q.d===d&&q.m.arr===m.arr&&q.m.dep===m.dep);
  const trainAt=q=>q.stop?'At Fremantle, platform 1':q.nf?'At North Fremantle':q.s>TRAINS.info.nfD?'North of North Fremantle':'Between North Fremantle and Fremantle';
  function trains(w){const r=[],d0=TRAINS.dayOf(trMs);
    for(const d of[d0-1,d0,d0+1]){const now=(trMs+TRAINS.PT-d*TRAINS.DAY)/1e3;for(const m of TRAINS.day(d)){
      const at=(w==='in'?m.arr:m.dep)*60,s=at-now;if(s<-900||s>3*36e2+(d>d0?9e4:0)&&r.length>LOTS)continue;const q=trainOf(d,m),k=['T',d,m.arr,m.dep,w].join('|'),t=TRAINS.hm(at/60);
      if(w==='in'){if(m.ein||q&&(q.stop||q.dir==='out')||s<-60)continue;r.push({k,t,s,go:!!q,ti:'From Perth',sub:q?trainAt(q):'Due '+mins(s)});}
      else{if(m.eout)continue;const go=!!q&&q.dir==='out'&&!q.stop;if(s<0&&!go)continue;r.push({k,t,s,go,ti:'To Perth',sub:go?trainAt(q):(q&&q.stop?'At platform 1, leaves ':'Leaves ')+mins(s)});}}}
    return r.sort((a,b)=>a.s-b.s);}
  const kind=t=>{const l=t.r[3];return isStn(l[l.length-1])?'in':'out';};           // ends at the station, or heads away from it
  const spot=(t,w)=>{const l=t.r[3];return w==='in'?l.length-1:Math.max(0,l.findIndex(isStn));}; // the stop whose time is shown
  function buses(w){const r=[],ms=busNow(),d0=Math.floor(ms/864e5)*864e5,sec=(ms-d0)/1e3,live=new Map(BUSV.map(v=>[v.key,v]));
    for(const b of[1,0,-1]){const D=d0-b*864e5,now=sec+b*86400;for(const t of BUS.day(D)){
      if(now>t.t1+1500||t.t0-now>43200||kind(t)!==w)continue;const i=spot(t,w),s=t.t0+t.r[2][i]-now,v=live.get(D+'|'+t.id);
      const go=!!v&&(w==='in'||v.nx>i),l=t.r[3];if(!v&&(w==='in'?now>t.t0+90:s<-20))continue;
      const nx=v&&l[v.nx]!==undefined?v.nx:-1,held=v&&v.v<.1&&v.hold>0,late=nx<0||!go?0:Math.round((now-t.t0-t.r[2][nx])/60);
      r.push({k:'B|'+D+'|'+t.id+'|'+w,t:busHM(t.t0+t.r[2][i]),s,go,rt:t.h[0],ti:w==='in'?'via '+stop(l[0]).split(/ (?:After|Before|At) /)[0]:'to '+t.h[1],
        sub:go?(nx<0?'Leaving the model':(held?'At ':'Next: ')+stop(l[nx])+(late>1?', '+late+' min late':'')):w==='in'?'Due '+mins(s):stand(l[i])+', leaves '+mins(s)});}}
    return r.sort((a,b)=>a.s-b.s);}

  /* ---------- the menu ---------- */
  const row=o=>'<button type="button" class="pt" data-k="'+o.k+'"><b></b><span><i></i><small></small></span></button>';
  // text is changed in place, so a row is never swapped out from under a finger or a screen reader
  function fill(id,L,none){const el=$(id),sig=L.map(o=>o.k).join()||none;if(el._s!==sig){const f=el.contains(document.activeElement)&&document.activeElement.dataset.k;el._s=sig;el.innerHTML=L.map(row).join('')||'<div class="src">'+none+'</div>';if(f){const b=[...el.children].find(e=>e.dataset.k===f);if(b)b.focus();}}
    L.forEach((o,i)=>{const e=el.children[i],on=!!trk&&trk.k===o.k,put=(n,s)=>{if(n.textContent!==s)n.textContent=s;};put(e.firstChild,o.t);put(e.querySelector('i'),(o.rt?o.rt+' ':'')+o.ti);put(e.querySelector('small'),(on?'Following. ':'')+o.sub);if(e.getAttribute('aria-pressed')!==String(on)){e.setAttribute('aria-pressed',on);}});}
  function render(){if(!$('ptMenu')||!trCache)return;
    for(const[c,all,word]of[['T',trains(dir),'trains'],['B',buses(dir),'buses']]){const go=all.filter(o=>o.go),nx=all.filter(o=>!o.go),n=more[c]?LOTS:FEW,way=dir==='in'?'into':'out of';
      $('pt'+c+'n').textContent=go.length+' on the move';fill('pt'+c+'go',go.slice(0,more[c]?99:6),'No '+word+' on the way '+way+' Fremantle right now.');fill('pt'+c+'nx',nx.slice(0,n),'None in the next few hours.');
      $('pt'+c+'h').textContent=dir==='in'?'Next to arrive':'Next to leave';const b=$('pt'+c+'more');b.hidden=!more[c]&&go.length<=6&&nx.length<=n;b.textContent=more[c]?'Show fewer':'Show more '+word;b.setAttribute('aria-expanded',more[c]);}
    $('ptDay').textContent=TRAINS.dayName(trMs)+' train timetable.';}

  /* ---------- following ---------- */
  function find(k){const p=k.split('|');if(p[0]==='T'){const d=+p[1],m=TRAINS.day(d).find(q=>q.arr===+p[2]&&q.dep===+p[3]);return m&&{d,m,w:p[4]};}
    const t=BUS.day(+p[1]).find(q=>q.id===+p[2]);return t&&{D:+p[1],trip:t,w:p[3]};}
  // where it is now, or null while it is outside the model
  function pos(){if(trk.m){const q=trainOf(trk.d,trk.m);if(!q)return null;const n=q.cars.length,c=q.cars[n>>1];let x=0,y=0;q.cars.forEach(v=>{x+=v.x/n;y+=v.y/n;});return{x,y,a:q.dir==='in'?c.a+Math.PI:c.a,h:c.h,q};}
    const v=BUSV.find(b=>b.key===trk.D+'|'+trk.trip.id);if(!v)return null;const dk=rtDeckAt(v.px,v.py);return{x:v.px,y:v.py,a:v.ang,h:dk?dk.z:window.LIFT?LIFT(v.px,v.py):0,v};}
  // where to wait for it
  function gate(){if(trk.m){if(trk.w==='out')return[262,516];const R=TRAINS.down;return TRAINS.at(R,R.len-60);}
    if(trk.w==='in'){const q=BUS.at(BUS.path(trk.trip.r[0]),20);return[q[0],q[1]];}const s=BUS.B.stops[trk.trip.r[3][spot(trk.trip,'out')]];return[s[1],s[2]];}
  const three=()=>window.R3D&&window.DIRECTOR,BASE=27*Math.PI/180,near=(a,b)=>b+Math.atan2(Math.sin(a-b),Math.cos(a-b));
  // a spring that settles without bouncing, and does not trail behind a target moving at a steady speed tv (as in 3d/director.js)
  const spring=(o,k,to,tv,w,dt)=>{const v=k+'v';o[v]=(o[v]+dt*(w*w*(to-o[k])+2*w*tv))/(1+2*w*dt+w*w*dt*dt);o[k]+=o[v]*dt;};
  function go(o){trk.on=true;trk.p=[o.x,o.y];trk.l=null;trk.top=null;const k=H>W?.62:1;
    if(three()){const z=(trk.m?6.5:11)*k,dist=H/(2*Math.tan(R3D.camera.fov*Math.PI/360)*VW.S*z),b=Math.atan2(-Math.cos(o.a),-Math.sin(o.a))-Math.PI/4;
      // over the shoulder, from whichever side has the clearest view
      const best=[.6,-.6,1.1,-1.1,.2,2.4,-2.4].map((w,i)=>[DIRECTOR.see({x:o.x,y:o.y,h:o.h+2},b+w,BASE,dist,14)+i*.02,b+w]).sort((a,c)=>a[0]-c[0])[0];
      trk.pt=Math.min(1,best[0]);flyTo(o.x,o.y,z,near(best[1],cam.yaw),trk.pt);trk.hand=false;}
    else flyTo(o.x,o.y,(trk.m?2.2:3)*k);trk.fly=fly;}
  function track(k){const f=find(k);if(!f)return;if(trk&&trk.k===k){drop();return;}
    trk=Object.assign({pt:0,isPT:true,k,on:false,gone:0},f);selectShip(trk);const o=pos();if(o)go(o);else{const g=gate();flyTo(g[0],g[1],three()?4*(H>W?.62:1):2.2);trk.fly=fly;}
    window.freoportCloseMenu&&freoportCloseMenu();showSel();render();}
  function drop(){if(!trk)return;const t=trk;trk=null;if(selected===t)selectShip(null);render();}
  // runs after everything has moved
  function step(dt){if(!trk)return;const D=window.DIRECTOR;
    if(D&&(D.on||D.held)||fly&&fly!==trk.fly){drop();return;}                          // another view was chosen
    const o=pos();if(!o){if(trk.on){trk.gone+=dt;if(trk.gone>9)drop();else if(trk.gone-dt<1&&trk.gone>=1)showSel();}else if(!waiting())drop();return;}
    trk.gone=0;if(!trk.on){go(o);showSel();return;}
    if(Math.hypot(o.x-trk.p[0],o.y-trk.p[1])>400){go(o);return;}                       // the clock was moved
    // the camera rides on a point sprung to the vehicle, so a hard stop or a kink in its lane does not shake the whole picture
    const l=trk.l,V=l&&dt>0?[clamp((o.x-l[0])/dt,-60,60),clamp((o.y-l[1])/dt,-60,60)]:[0,0],q={x:trk.p[0],y:trk.p[1],xv:trk.v?trk.v[0]:0,yv:trk.v?trk.v[1]:0};if(!l)trk.v=null;else if(!trk.v){q.x=o.x;q.y=o.y;q.xv=V[0];q.yv=V[1];}else{spring(q,'x',o.x,V[0],4,dt);spring(q,'y',o.y,V[1],4,dt);}
    if(l)trk.v=[q.xv,q.yv];trk.l=[o.x,o.y];const x=q.x,y=q.y;
    if(fly){fly.x1=x;fly.y1=y;}else{cam.x+=x-trk.p[0];cam.y+=y-trk.p[1];
      // in 3D the camera rises when a building or bridge gets in the way, until the visitor tilts it themselves
      if(three()&&!trk.hand){if(Math.abs(cam.pitch-trk.pt)>.012)trk.hand=true;else{const c=R3D.camera.position,d=Math.hypot(c.x-x,c.z-y)/Math.cos(cam.pitch),want=Math.min(1,D.see({x,y,h:o.h+2},cam.yaw,BASE,d,14));if(trk.top===null){trk.top=cam.pitch;trk.low=0;trk.pitch=cam.pitch;trk.pitchv=0;}if(want>=trk.top){trk.top=want;trk.low=0;}else if((trk.low+=dt)>1)trk.top+=(want-trk.top)*(1-Math.exp(-dt/1.2));spring(trk,'pitch',trk.top,0,3,dt);cam.pitch=trk.pt=trk.pitch;}}}
    trk.p=[x,y];}
  const secs=()=>trk.m?(trMs+TRAINS.PT-trk.d*TRAINS.DAY)/1e3:(busNow()-trk.D)/1e3;
  const due=()=>trk.m?(trk.w==='in'?trk.m.arr:trk.m.dep)*60:trk.trip.t0+trk.trip.r[2][spot(trk.trip,trk.w)];
  const waiting=()=>secs()<due()+60;
  function card(){const r=(a,b)=>'<div class="row"><span>'+a+'</span><b style="text-align:right">'+esc(b)+'</b></div>',o=pos(),t=trk,end=n=>'<div class="btns"><button type="button" data-stop>'+n+'</button></div>',s=due(),w=busHM(s);
    const name=t.m?(t.w==='in'?'Train from Perth':'Train to Perth'):'Route '+t.trip.h[0]+(t.w==='in'?' to Fremantle':' to '+esc(t.trip.h[1]));
    if(!o&&t.on)return'<h2>'+name+'</h2><div class="src">'+(t.w==='in'&&!t.m?'It has finished its trip at Fremantle Station.':'It has left the area this model covers.')+'</div>'+end('Close');
    if(!o)return'<h2>'+name+'</h2>'+r(t.w==='in'?'Due at Fremantle':'Leaves Fremantle',w+' ('+mins(s-secs())+')')+(t.m?r('From',t.w==='in'?'Perth':'Platform 1'):r(t.w==='in'?'First stop here':'From',t.w==='in'?stop(t.trip.r[3][0]):stand(t.trip.r[3][spot(t.trip,'out')])))+'<div class="src">Not in view yet. The camera will follow it when it appears.</div>'+end('Cancel');
    if(o.v)return busSel(o.v)+end('Stop following');
    const q=o.q,turned=t.w==='in'&&(q.stop||q.dir==='out');
    return'<h2>'+name+'</h2>'+(turned?r('Arrived',w)+(q.m.eout?'':r('Leaves for Perth',busHM(q.m.dep*60))):r(t.w==='in'?'Due at Fremantle':'Leaves Fremantle',w))+r('Where',trainAt(q))+r('Train',q.f[0]+'-series, '+q.f[1]+' cars (estimated)')+'<div class="src">Position is worked out from the timetable, not live tracking.</div>'+end('Stop following');}
  // only touch the panel when the words change, so its button can always be pressed
  function put(el,h){if(el._h===h&&el._f===el.firstChild)return;const f=el.contains(document.activeElement);el.innerHTML=h;el._h=h;el._f=el.firstChild;if(f){const b=el.querySelector('button');if(b)b.focus();}}
  function show(el,s){put(el,s.isPT?card():busSel(s)+'<div class="btns"><button type="button" data-k="B|'+s.key+'|'+kind(s.trip)+'">Follow this bus</button></div>');}

  function init(){
    $('ptDir').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;dir=b.dataset.d;$('ptDir').querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b);});render();});
    $('ptMenu').addEventListener('click',e=>{const b=e.target.closest('.pt');if(b)track(b.dataset.k);});
    for(const c of['T','B'])$('pt'+c+'more').onclick=()=>{more[c]=!more[c];render();};
    $('sel').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.k)track(b.dataset.k);else if(b.hasAttribute('data-stop'))drop();});}
  return{init,step,render,show,track,drop,trains,buses,get trk(){return trk;},get close(){return !!trk&&trk.on;},is:(t,x)=>!!trk&&(t==='B'?trk.trip&&x.key===trk.D+'|'+trk.trip.id:!!trk.m&&x.d===trk.d&&x.m.arr===trk.m.arr&&x.m.dep===trk.m.dep)};
})();
