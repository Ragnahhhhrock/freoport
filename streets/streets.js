/* The flat street map at /streets/. Draws streets/data.js (built from OpenStreetMap by tools/streets/build-streets.py) on a canvas, north up, with names along the streets.
   World units are metres east (x) and south (y) of 32.05 S, 115.74 E. view.s is pixels per metre. */
(()=>{
const $=i=>document.getElementById(i),cv=$('map'),ctx=cv.getContext('2d'),[X0,Y0,X1,Y1]=MAP.box,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const COL={sea:'#15303F',land:'#121C25',green:'#183629',sand:'#4B4838',bld:'#1F2E3A',pier:'#2C3F4D',rail:'#7D6F92',on:'#5CF2B0',way:'#2F8F70',ink:'#F2F7FA',halo:'#0B1218'};
// by class, 5 (highway) to -1 (named path): metres wide, least pixels wide, colour, zoom from which it is drawn, zoom from which it is named, size of its name
const ROAD={5:[18,3.6,'#8499A8',0,0,13],4:[14,3,'#6F8595',0,0,13],3:[11,2.2,'#587080',0,.28,12.5],2:[8.5,1.2,'#435868',0,.5,12],1:[5,.8,'#374A58',.35,.9,11],0:[5,1,'#4A4F66',.35,.9,11],'-1':[1.6,1,'#4A4F66',1.2,2,11]};
const FONT="'Space Grotesk',system-ui,sans-serif",MAXS=8;
const pts=(a,i=0)=>{const o=[];let x=0,y=0;for(;i<a.length;i+=2){x+=a[i];y+=a[i+1];o.push(x/2,y/2);}return o;};
const trace=(p,q,close)=>{p.moveTo(q[0],q[1]);for(let i=2;i<q.length;i+=2)p.lineTo(q[i],q[i+1]);if(close)p.closePath();};
const area=l=>{const p=new Path2D();for(const g of l)for(const r of g)trace(p,pts(r),true);return p;};
const land=area(MAP.land),green=area(MAP.green),sand=area(MAP.sand),pier=area(MAP.pier),rail=new Path2D();for(const r of MAP.rail)trace(rail,pts(r));
// buildings by 400 m square, so that only those in the picture are drawn
const SQ=400,blocks=new Map();for(const g of MAP.bld){const q=pts(g[0]),k=Math.floor(q[0]/SQ)+','+Math.floor(q[1]/SQ);let b=blocks.get(k);if(!b)blocks.set(k,b={p:new Path2D(),x:Math.floor(q[0]/SQ)*SQ,y:Math.floor(q[1]/SQ)*SQ});trace(b.p,q,true);for(const r of g.slice(1))trace(b.p,pts(r),true);}
const lay={},streets=MAP.names.map(n=>({n,c:-1,len:0,l:[],p:new Path2D()}));
for(const r of MAP.roads){const[c,n]=r,q=pts(r,2);trace(lay[c]||(lay[c]=new Path2D()),q);if(!n)continue;
  const d=[0];for(let i=2;i<q.length;i+=2)d.push(d[d.length-1]+Math.hypot(q[i]-q[i-2],q[i+1]-q[i-1]));
  const s=streets[n-1];s.c=Math.max(s.c,c);s.len+=d[d.length-1];s.l.push({q,d,c,len:d[d.length-1]});trace(s.p,q);}
for(const s of streets){s.l.sort((a,b)=>b.len-a.len);s.slug=slug(s.n);}
const order=[...streets].sort((a,b)=>b.c-a.c||b.len-a.len);
function slug(n){return n.toLowerCase().replace(/['’.]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');}
const SHORT={Street:'St',Road:'Rd',Avenue:'Ave',Terrace:'Tce',Highway:'Hwy',Drive:'Dr',Lane:'Ln',Parade:'Pde',Place:'Pl',Court:'Ct',Crescent:'Cres',Close:'Cl',Boulevard:'Blvd'};
const brief=n=>n.replace(/ (\w+)$/,(a,w)=>SHORT[w]?' '+SHORT[w]:a);

let W=0,H=0,D=1,queued=false,on=null;const view={x:330,y:330,s:.5};
function least(){return Math.max(W/(X1-X0),H/(Y1-Y0));}
function hold(){view.s=clamp(view.s,least(),MAXS);const w=W/2/view.s,h=H/2/view.s;view.x=clamp(view.x,X0+w,X1-w);view.y=clamp(view.y,Y0+h,Y1-h);}
function redraw(){hold();if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;draw();});}}

// ---- names ----
let CW=8,gw=0,gh=0,taken=new Uint8Array(0);const M=160; // squares already written on, over the screen and a margin, so that names do not come and go at the edges
function free(x,y,w,h,mark){const a=Math.floor((x-w/2+M)/CW),b=Math.floor((x+w/2+M)/CW),c=Math.floor((y-h/2+M)/CW),d=Math.floor((y+h/2+M)/CW);
  for(let j=Math.max(0,c);j<=Math.min(gh-1,d);j++)for(let i=Math.max(0,a);i<=Math.min(gw-1,b);i++){if(mark)taken[j*gw+i]=1;else if(taken[j*gw+i])return false;}return true;}
const widths=new Map();function wide(f,t){const k=f+t;let w=widths.get(k);if(w===undefined){ctx.font=f;widths.set(k,w=ctx.measureText(t).width);}return w;}
function along(l,d){const a=l.d;let i=1,j=a.length-1;while(i<j){const m=i+j>>1;if(a[m]<d)i=m+1;else j=m;}const k=clamp((d-a[i-1])/(a[i]-a[i-1]||1),0,1),q=l.q,u=i*2;return[q[u-2]+(q[u]-q[u-2])*k,q[u-1]+(q[u+1]-q[u-1])*k];}
// the letters of a name along a street, centred d metres from its start: [letter, x, y, angle] on the screen, or null if the street bends too much there
function letters(l,d,t,f,tw,sx,sy){const s=view.s,half=tw/2/s;if(d-half<0||d+half>l.len)return null;let a=along(l,d-half),b=along(l,d+half);const back=b[0]<a[0]-.01*half||(Math.abs(b[0]-a[0])<=.01*half&&b[1]>a[1]),o=[];let w=0,last=null,first=null;
  const at=v=>{const r=along(l,back?d+half-v/s:d-half+v/s);return[sx(r[0]),sy(r[1])];};
  const chord=Math.hypot(b[0]-a[0],b[1]-a[1])*s;if(chord<tw*.86)return null;
  let off=0;const A=at(0),B=at(tw),nx=-(B[1]-A[1])/chord,ny=(B[0]-A[0])/chord;for(let k=1;k<8;k++){const p=at(tw*k/8);off=Math.max(off,Math.abs((p[0]-A[0])*nx+(p[1]-A[1])*ny));}
  if(off<2.5){const g=Math.atan2(B[1]-A[1],B[0]-A[0]);return{one:[t,(A[0]+B[0])/2,(A[1]+B[1])/2,g],a:A,b:B};}
  for(let i=0;i<t.length;i++){const cw=wide(f,t.slice(0,i+1))-w,p=at(w+cw/2),e0=at(Math.max(0,w-4)),e1=at(Math.min(tw,w+cw+4)),g=Math.atan2(e1[1]-e0[1],e1[0]-e0[0]);
    if(last!==null&&Math.abs(Math.atan2(Math.sin(g-last),Math.cos(g-last)))>.4)return null;if(first===null)first=g;last=g;o.push([t[i],p[0],p[1],g]);w+=cw;}
  return{o};}
function names(sx,sy){const s=view.s,out=[];gw=Math.ceil((W+2*M)/CW);gh=Math.ceil((H+2*M)/CW);if(taken.length!==gw*gh)taken=new Uint8Array(gw*gh);else taken.fill(0);
  const near=(x,y,m=M)=>x>-m&&y>-m&&x<W+m&&y<H+m;
  const spot=(kind,n,x,y,size)=>{const X=sx(x),Y=sy(y);if(!near(X,Y))return;let f,c,t=n,lh=15;
    if(kind==='suburb'){if(s>1.3)return;f='700 '+(s<.35?13:16)+'px '+FONT;c='#B9C8D3';t=n.toUpperCase();lh=19;}
    else if(kind==='station'){if(s<.3)return;f='500 12px '+FONT;c='#D9C8F5';}
    else{const big=size*s;if(big<(kind==='water'?70:85))return;f='italic 400 '+(big>260?15:12.5)+'px '+FONT;c=kind==='water'?'#8FD3EE':kind==='park'?'#8FCBA6':'#DDD3A8';}
    const L=[];let r='';for(const w of t.split(' ')){const u=r?r+' '+w:w;if(r&&wide(f,u)>(kind==='suburb'?170:110)){L.push(r);r=w;}else r=u;}L.push(r);
    const w=Math.max(...L.map(v=>wide(f,v))),h=L.length*lh,dy=kind==='station'?-(h/2+9):0;if(!free(X,Y+dy,w+10,h+4)||kind==='station'&&!free(X,Y,12,12))return;free(X,Y+dy,w+10,h+4,true);
    if(kind==='station'){free(X,Y,12,12,true);out.push({dot:1,x:X,y:Y});}
    L.forEach((v,i)=>out.push({f,c,one:[v,X,Y+dy+(i-(L.length-1)/2)*lh,0]}));};
  const put=k=>{for(const p of MAP.places)if(p[0]===k)spot(...p);};
  if(on)street(on,true);put('suburb');put('station');put('water');put('beach');for(const r of order)if(r!==on)street(r);put('park');
  function street(r,sel){const[,,,,from,px]=ROAD[r.c];if(s<from&&!sel)return;const f='500 '+px+'px '+FONT,full=wide(f,r.n),b=brief(r.n),cut=b===r.n?full:wide(f,b),step=70/2**Math.floor(Math.log2(s)),done=[];
    for(const l of r.l){if(l.len*s<cut+4)continue;const mid=l.len/2;for(let k=0;k*step<=mid;k++)for(const d of k?[mid-k*step,mid+k*step]:[mid]){
      const c=along(l,d),x=sx(c[0]),y=sy(c[1]);if(done.some(p=>Math.hypot(p[0]-x,p[1]-y)<380))continue;
      if(!near(x,y)){done.push([x,y]);continue;} // counted, so the ones on screen stay put as the map moves
      for(const[t,tw]of b===r.n?[[r.n,full]]:[[r.n,full],[b,cut]]){const g=letters(l,d,t,f,tw,sx,sy);if(!g)continue;
        const S=g.o?g.o.map(v=>[v[1],v[2]]):Array.from({length:Math.ceil(tw/8)+1},(_,i,n=Math.ceil(tw/8))=>[g.a[0]+(g.b[0]-g.a[0])*i/n,g.a[1]+(g.b[1]-g.a[1])*i/n]);
        if(!S.every(p=>free(p[0],p[1],px+2,px+2)))continue;S.forEach(p=>free(p[0],p[1],px+2,px+2,true));done.push([x,y]);out.push({f,c:COL.ink,...g});break;}}}}
  return out;}

function draw(){const s=view.s,ox=W/2-view.x*s,oy=H/2-view.y*s,sx=x=>x*s+ox,sy=y=>y*s+oy;
  ctx.setTransform(D,0,0,D,0,0);ctx.fillStyle=COL.sea;ctx.fillRect(0,0,W,H);ctx.setTransform(D*s,0,0,D*s,D*ox,D*oy);ctx.lineJoin='round';ctx.lineCap='round';
  for(const[p,c]of[[land,COL.land],[sand,COL.sand],[green,COL.green],[pier,COL.pier]]){ctx.fillStyle=c;ctx.fill(p,'evenodd');}
  if(s>.6){ctx.fillStyle=COL.bld;ctx.globalAlpha=clamp((s-.6)*3,0,1);for(const b of blocks.values())if(sx(b.x)<W+80*s&&sy(b.y)<H+80*s&&sx(b.x+SQ)>-200*s&&sy(b.y+SQ)>-200*s)ctx.fill(b.p,'evenodd');ctx.globalAlpha=1;}
  const width=c=>Math.max(ROAD[c][0],ROAD[c][1]/s);
  for(const c of[-1,0,1,2])if(lay[c]&&s>=ROAD[c][3]){ctx.strokeStyle=ROAD[c][2];ctx.lineWidth=width(c);ctx.stroke(lay[c]);}
  ctx.strokeStyle=COL.rail;ctx.lineWidth=Math.max(1.6,1.3/s);ctx.stroke(rail);
  for(const c of[3,4,5]){ctx.strokeStyle=ROAD[c][2];ctx.lineWidth=width(c);ctx.stroke(lay[c]);}
  if(on){ctx.strokeStyle=COL.way;ctx.lineWidth=Math.max(width(on.c),5/s);ctx.stroke(on.p);}
  ctx.setTransform(D,0,0,D,0,0);ctx.textAlign='center';ctx.textBaseline='middle';const N=names(sx,sy);
  for(const pass of[0,1])for(const n of N){if(n.dot){if(pass){ctx.fillStyle=COL.halo;ctx.strokeStyle='#D9C8F5';ctx.lineWidth=2;ctx.beginPath();ctx.arc(n.x,n.y,4.5,0,7);ctx.fill();ctx.stroke();}continue;}
    ctx.font=n.f;if(pass)ctx.fillStyle=n.c;else{ctx.strokeStyle=COL.halo;ctx.lineWidth=3.5;}
    for(const[t,x,y,a]of n.o||[n.one]){const c=Math.cos(a)*D,i=Math.sin(a)*D;ctx.setTransform(c,i,-i,c,x*D,y*D);if(pass)ctx.fillText(t,0,1);else ctx.strokeText(t,0,1);}ctx.setTransform(D,0,0,D,0,0);}
  window.STREETS={view,names:N,on,redraw,select,streets};}

// ---- moving about ----
let fly=0;const still=matchMedia('(prefers-reduced-motion:reduce)');
function go(x,y,s){cancelAnimationFrame(fly);s=clamp(s,least(),MAXS);if(still.matches){Object.assign(view,{x,y,s});return redraw();}
  const a={...view},t0=performance.now(),f=t=>{const k=clamp((t-t0)/600,0,1),e=k*k*(3-2*k);view.s=a.s*(s/a.s)**e;const m=s===a.s?e:(1/a.s-1/view.s)/(1/a.s-1/s);view.x=a.x+(x-a.x)*m;view.y=a.y+(y-a.y)*m;redraw();if(k<1)fly=requestAnimationFrame(f);};fly=requestAnimationFrame(f);}
function zoom(k,x=W/2,y=H/2){cancelAnimationFrame(fly);const s=clamp(view.s*k,least(),MAXS),wx=view.x+(x-W/2)/view.s,wy=view.y+(y-H/2)/view.s;view.s=s;view.x=wx-(x-W/2)/s;view.y=wy-(y-H/2)/s;redraw();}
const step=k=>{const s=clamp(view.s*k,least(),MAXS);go(view.x,view.y,s);};
const P=new Map();let moved=0,tap=null,lastTap=0;
cv.addEventListener('pointerdown',e=>{cancelAnimationFrame(fly);try{cv.setPointerCapture(e.pointerId);}catch(_){}if(!P.size){moved=0;tap=[e.clientX,e.clientY];}else moved=99;P.set(e.pointerId,[e.clientX,e.clientY]);if(document.activeElement===$('q'))$('q').blur();});
cv.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const c=()=>{const v=[...P.values()].slice(0,2);return v.length<2?[v[0][0],v[0][1],0]:[(v[0][0]+v[1][0])/2,(v[0][1]+v[1][1])/2,Math.hypot(v[0][0]-v[1][0],v[0][1]-v[1][1])];};
  const a=c();moved+=Math.hypot(e.clientX-p[0],e.clientY-p[1]);p[0]=e.clientX;p[1]=e.clientY;if(moved<5)return;const b=c();view.x-=(b[0]-a[0])/view.s;view.y-=(b[1]-a[1])/view.s;if(a[2]&&b[2])zoom(b[2]/a[2],b[0],b[1]);else redraw();});
const up=e=>{if(!P.delete(e.pointerId)||P.size||e.type!=='pointerup'||moved>=5)return;const t=performance.now();if(t-lastTap<320){lastTap=0;const x=view.x+(tap[0]-W/2)/view.s/2,y=view.y+(tap[1]-H/2)/view.s/2;return go(x,y,view.s*2);}lastTap=t;pickAt(tap[0],tap[1]);};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?30:1),-240,240)*(e.ctrlKey?.01:.0022)),e.clientX,e.clientY);},{passive:false});
cv.addEventListener('keydown',e=>{const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(e.ctrlKey||e.metaKey||e.altKey)return;if(d){e.preventDefault();view.x+=d[0]*90/view.s;view.y+=d[1]*90/view.s;redraw();}else if(e.key==='+'||e.key==='=')step(1.6);else if(e.key==='-')step(1/1.6);else if(e.key==='Escape')select(null);});
$('in').onclick=()=>step(1.8);$('out').onclick=()=>step(1/1.8);

// ---- choosing a street ----
const nearOn=(r,x,y)=>{let best=[1e9,0,0];for(const{q}of r.l)for(let i=2;i<q.length;i+=2){const ax=q[i-2],ay=q[i-1],dx=q[i]-ax,dy=q[i+1]-ay,k=clamp(((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1),0,1),d=Math.hypot(ax+dx*k-x,ay+dy*k-y);if(d<best[0])best=[d,ax+dx*k,ay+dy*k];}return best;};
function pickAt(px,py){const x=view.x+(px-W/2)/view.s,y=view.y+(py-H/2)/view.s;let b=null,bd=14/view.s;for(const r of streets){if(view.s<ROAD[r.c][3])continue;const n=nearOn(r,x,y),d=Math.max(0,n[0]-ROAD[r.c][0]/2);if(d<bd){bd=d;b=[r,n];}}select(b&&b[0],b&&[b[1][1],b[1][2]]);}
// the spot in the 3D port, whose frame is turned 50 degrees: null where its ground stops. A turn of -95 puts north at the top there too
const C=Math.cos(50*Math.PI/180),S=Math.sin(50*Math.PI/180);
function in3D(x,y){const u=x*C-y*S,v=x*S+y*C;return u>-1400&&u<3300&&v>-1900&&v<2150?'/#at='+[u.toFixed(1),v.toFixed(1),240,-95,45]:null;}
function select(r,at,move){on=r||null;const k=$('pick');if(!r){k.hidden=true;if(location.hash)history.replaceState(null,'',location.pathname);return redraw();}
  if(!at){let b=1e9;for(const l of r.l)for(const k of[.5,.3,.7,.1,.9]){const p=along(l,l.len*k),d=Math.hypot(p[0]-450,p[1]-430)+(in3D(...p)?0:1e5)+(l===r.l[0]&&k===.5&&in3D(...p)?-1e5:0);if(d<b){b=d;at=p;}}} // the middle of its longest part, or the part nearest the centre of town if the 3D port does not reach that far
  k.firstElementChild.textContent=r.n;const h=in3D(at[0],at[1]),a=k.querySelector('a');a.hidden=!h;if(h)a.href=h;k.hidden=false;history.replaceState(null,'','#'+r.slug);
  if(move){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(const{q}of r.l)for(let i=0;i<q.length;i+=2){x0=Math.min(x0,q[i]);x1=Math.max(x1,q[i]);y0=Math.min(y0,q[i+1]);y1=Math.max(y1,q[i+1]);}
    go((x0+x1)/2,(y0+y1)/2,Math.min((W-60)/(x1-x0+1),(H-220)/(y1-y0+1),2.6));}else redraw();}
$('pick').querySelector('button').onclick=()=>select(null);
$('sts').append(...[...streets].map(r=>{const o=document.createElement('option');o.value=r.n;return o;}));
const q=$('q'),norm=t=>slug(t).replace(/-/g,' ').replace(/\b(st|rd|ave|tce|hwy|dr|ln|pde|pl|ct|cres|cl)$/,w=>({st:'street',rd:'road',ave:'avenue',tce:'terrace',hwy:'highway',dr:'drive',ln:'lane',pde:'parade',pl:'place',ct:'court',cres:'crescent',cl:'close'})[w]);
function look(any){const t=norm(q.value);if(!t)return;const all=order.map(r=>[r,norm(r.n)]),f=all.find(a=>a[1]===t)||any&&(all.find(a=>a[1].startsWith(t))||all.find(a=>a[1].includes(t)));
  if(f){if(any||f[0]!==on){select(f[0],null,true);if(any){q.value=f[0].n;q.blur();}}}else if(any){on=null;const k=$('pick');k.firstElementChild.textContent='No street called “'+q.value.trim()+'” on this map';k.querySelector('a').hidden=true;k.hidden=false;redraw();}}
q.addEventListener('input',e=>{if(!e.inputType||e.inputType==='insertReplacementText')look(false);});$('find').addEventListener('submit',e=>{e.preventDefault();look(true);});
const fromHash=()=>{const r=streets.find(r=>r.slug===location.hash.slice(1).toLowerCase());if(r)select(r,null,true);return r;};addEventListener('hashchange',fromHash);

function size(){W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2.5);cv.width=Math.round(W*D);cv.height=Math.round(H*D);redraw();}
addEventListener('resize',size);size();view.s=clamp(Math.min(W,H*1.5)/1500,.45,.95);if(W<700)Object.assign(view,{x:640,y:330});else Object.assign(view,{x:600,y:150});redraw();fromHash();
if(document.fonts)Promise.all(['500 12px ','700 16px '].map(f=>document.fonts.load(f+"'Space Grotesk'"))).then(()=>{widths.clear();redraw();}).catch(()=>{});
})();
