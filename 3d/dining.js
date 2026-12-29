/* Eating out: the café tables on the Cappuccino Strip, Cicerello's on the harbour, and the Little Creatures complex.
   On the Cappuccino Strip this covers the tables towards the Markets; Market Street to Essex Street, venue by venue, is in /cafes.js and strip.js.
   Draws the furniture, the people at it, those walking to and from it, and the floor staff.
   Everyone is worked out from the clock: each table has a run of visits, and hashes decide who comes, from where, and how long they stay. The same moment always shows the same people.
   Walking routes are generated into dining-data.js by tools/people/dining-ways.js. Run that after moving any table, door or building here.
   Venue facts are in the project's landmark notes. Table counts, layouts and how busy it is are estimates. Coordinates are model metres. */
import WAYS from './dining-data.js?v=1';
const U=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[(q[0]-p[0])/l,(q[1]-p[1])/l];};
// a frame on the ground: origin, direction of s; o is measured to the right of it in plan
const frame=(p,d)=>(s,o)=>[p[0]+d[0]*s-d[1]*o,p[1]+d[1]*s+d[0]*o];
const DK=[.968,.25],deck=frame([-567,962.3],DK);                                 // The Deck: o runs from the brewhouse wall towards the water-side hall
const FT=U([-514,949.6],[-500.9,979.4]),front=frame([-514,949.6],FT);            // front terrace, on Mews Road; o is negative towards the road
const LD=[.4157,.9095],land=frame([-557,1006],LD);                               // Cicerello's Landing: s along the quay; o is negative away from the water
const SD=U([-521,1034],[-494,1022]),side=frame([-521,1034],SD);                  // Cicerello's south side
/* tables with benches: [venue, x, z, direction, umbrella colour] */
export const TABLES=[];
{const put=(v,f,d,s,o,c)=>{const[x,z]=f(s,o);TABLES.push({v,x,z,a:Math.atan2(d[1],d[0]),c});};
 for(let i=0;i<7;i++)for(let j=0;j<3;j++)put('deck',deck,DK,2.4+i*3.9,2.2+j*3.6,(i+j)%2?null:(i*2+j)%3?'#f0eee4':'#a8402f');
 for(const s of[4.75,8.65,12.55,16.45,20.35,29.7])put('front',front,FT,s,-2.05,'#f0eee4');
 for(let i=0;i<7;i++)for(let j=0;j<3;j++)put('land',land,LD,1.8+i*3.7,-(4.3+j*3.6),(i+j)%2?null:'#f6f4ec');
 for(const s of[2.2,6.4,10.6,17,21.2,25.4])put('side',side,SD,s,5.9,'#f3f1e8');}
/* doors [x, z, outward direction] and the places people come from on foot */
const out=(f,s,o,n)=>[...f(s,o),...n];
export const DOORS={hall:out(front,24.45,0,[FT[1],-FT[0]]),rear:[-534.55,967.5,-.915,.403],cherub:[-558.6,980.33,.267,-.964],cherub2:[-551,991.5,.973,.229],
  cicF:[-494,995,.919,-.394],cicW:out(land,18.4,-16.2,[-LD[1],LD[0]]),cicS:out(side,13.8,0,[-SD[1],SD[0]])};
export const GATES={N:[-507.5,901],P:[-496.2,955.5],S:[-485,1011],W:[-540.3,1037.6]};
/* who walks where: the share of a table's guests by origin, and the door staff use */
export const VEN={
  deck:{from:{rear:.48,cherub:.22,W:.16,cherub2:.14},staff:['rear','cherub'],n:5,stay:52,on:'lc'},
  front:{from:{N:.3,P:.2,S:.25,hall:.25},staff:['hall'],n:2,stay:44,on:'lc'},
  land:{from:{cicW:.55,W:.3,S:.15},staff:['cicW'],n:4,stay:38,on:'cic'},
  side:{from:{cicS:.5,S:.3,W:.2},staff:['cicS'],n:2,stay:38,on:'cic'},
  strip:{stay:34,on:'strip'}};
/* people going in and out, groups an hour each way when full: from, door, rate, venue */
export const FLOW=[['N','hall',150,'lc'],['P','hall',90,'lc'],['S','hall',110,'lc'],['W','cherub2',90,'lc'],['cherub','rear',80,'lc'],['W','cherub',40,'lc'],['N','cicF',80,'cic'],['S','cicF',130,'cic'],['W','cicW',110,'cic'],['W','cicS',45,'cic'],['S','cicS',70,'cic']];
/* how full, by hour of the day (after midnight counts on from 24). Estimates, inside published opening hours */
const BUSY={lc:[[11,0],[11.4,.4],[12.2,.94],[13.6,.97],[15,.75],[16.5,.72],[18,.93],[20,.95],[21.5,.7],[22.4,.35],[23,0]],
  cic:[[9.6,0],[10.5,.25],[11.9,.94],[13.6,.97],[15,.6],[16.5,.55],[18,.92],[19.3,.85],[20.1,.3],[20.6,0]],
  strip:[[6,0],[7,.3],[8.5,.72],[10,.8],[12.3,.95],[14,.88],[15.5,.68],[17.5,.72],[19,.93],[21,.7],[22.5,.35],[24,0]]};

export function makeDining({THREE,K,GY,scene,small,crowd,lampAt}){
  const V=PEOPLE,Y=GY+.17,{inst,vc,M}=K,h=(...a)=>{let s=2166136261;for(const v of a){s=Math.imul(s^(v|0),16777619);s^=s>>>13;}s=Math.imul(s^s>>>15,2246822519);s^=s>>>13;return(s>>>0)/4294967296;};
  /* ---------- furniture ---------- */
  const strip=WALKS.t.map((t,i)=>({v:'strip',x:t[0],z:t[1],a:t[2],k:t[3],i})).filter(t=>t.k===0),T=[...TABLES,...strip];T.forEach((t,i)=>{t.id=i;t.cs=Math.cos(t.a);t.sn=Math.sin(t.a);});
  const at=(t,u,v)=>[t.x+t.cs*u-t.sn*v,t.z+t.sn*u+t.cs*v];
  // seats: [along the table, across it, way they face from the table's own direction]
  const LONG=[[-.27,.64],[-.27,-.64],[.27,.64],[.27,-.64],[.81,.64],[.81,-.64],[-.81,.64],[-.81,-.64]].map(([u,v])=>[u,v,v>0?-Math.PI/2:Math.PI/2]),CAFE=[[-.72,0,0],[.72,0,Math.PI],[0,-.6,Math.PI/2]];
  strip.forEach(t=>{t.n=h(t.i,3)<.45?3:2;});
  const add=(...o)=>o.forEach(m=>scene.add(m));
  {const L=TABLES.map(t=>({x:t.x,y:Y,z:t.z,a:-t.a,c:t.v==='land'||t.v==='side'?'#b98f5e':'#94704c'})),k=new K.Kit();
   k.box(0,.7,0,2.3,.06,.78,'#ffffff');for(const s of[-1,1]){k.box(0,.42,s*.64,2.3,.05,.27,'#f0f0f0');for(const e of[-.8,.8])k.beam([e,0,s*.62],[e,.7,s*.2],.07,'#c8c8c8');}for(const e of[-.8,.8])k.box(e,.36,0,.07,.06,1.3,'#c8c8c8');add(inst(k.geo(),vc,L));
   const u=new K.Kit();u.add(new THREE.CylinderGeometry(.08,2.05,.62,4,1).rotateY(Math.PI/4).translate(0,2.75,0),'#ffffff').cyl(0,0,0,.03,3.1,'#b7a788',.03,6);const UL=TABLES.filter(t=>t.c).map(t=>({x:t.x,y:Y,z:t.z,a:-t.a,c:t.c}));add(inst(u.geo(),vc,UL));}
  {const tb=[],ch=[],um=[];strip.forEach(t=>{const i=t.i;tb.push({x:t.x,y:Y,z:t.z,c:['#5b4636','#d9d4c8','#33383c'][i%3]});CAFE.slice(0,t.n).forEach(([u,v,f])=>{const q=at(t,u,v);ch.push({x:q[0],y:Y,z:q[1],a:-(t.a+f),c:i%2?'#2f3336':'#a8683c'});});if(h(i,90)<.24)um.push({x:t.x,y:Y,z:t.z,a:-t.a,c:['#f3efe4','#f3efe4','#8d2f2b','#2f5b49','#e8dcc0'][Math.floor(h(i,40)*5)]});});
   const k=new K.Kit();k.cyl(0,.7,0,.36,.04,'#ffffff',.36,12).cyl(0,0,0,.03,.7,'#8a8f92',.03,5).cyl(0,0,0,.2,.03,'#8a8f92',.2,8);add(inst(k.geo(),vc,tb));
   const q=new K.Kit();q.box(0,.42,0,.4,.04,.4,'#ffffff').box(-.19,.42,0,.03,.42,.38,'#ffffff');for(const x of[-.17,.17])for(const z of[-.17,.17])q.box(x,0,z,.03,.42,.03,'#9aa0a3');add(inst(q.geo(),vc,ch));
   const u=new K.Kit();u.add(new THREE.CylinderGeometry(.06,1.2,.42,8,1).translate(0,2.5,0),'#ffffff').cyl(0,0,0,.025,2.6,'#c9ccc8',.025,5);if(um.length)add(inst(u.geo(),vc,um));}
  /* The Deck: boards, posts and strings of lights, a big screen on the brewhouse wall; doors and signs */
  {const k=new K.Kit(),g=new K.Kit(),P=(s,o,y)=>{const q=deck(s,o);return[q[0],y,q[1]];},ry=-Math.atan2(DK[1],DK[0]);
   for(let o=-.4;o<11.3;o+=.62){const q=deck(13.6,o+.29);k.box(q[0],GY,q[1],26.8,.15,.57,Math.round(o/.62)%2?'#9c7c58':'#a78661',ry);}
   for(const o of[-.2,11.3])for(let i=0;i<4;i++){const s=.6+i*8.65,a=P(s,o,GY);k.beam(a,[a[0],GY+3.9,a[2]],.12,'#4b4f50');if(i<3){let p=null;for(let j=0;j<=8;j++){const q=P(s+8.65*j/8,o,GY+3.8-Math.sin(Math.PI*j/8)*.5);if(p)k.beam(p,q,.03,'#2c2f31');p=q;if(j%2)lampAt(q[0],q[1]-.1,q[2],1.7,'warm',.8);}}}
   for(let i=0;i<4;i++){const s=.6+i*8.65;let p=null;for(let j=0;j<=8;j++){const q=P(s,-.2+11.5*j/8,GY+3.8-Math.sin(Math.PI*j/8)*.6);if(p)k.beam(p,q,.03,'#2c2f31');p=q;if(j&&j<8)lampAt(q[0],q[1]-.1,q[2],1.7,'warm',.8);}}
   {const q=deck(13.6,-1.02);k.box(q[0],GY+2.5,q[1],4.5,2.6,.16,'#1b1e20',ry);const w=deck(13.6,-.92),tv=new K.Kit();tv.box(w[0],GY+2.62,w[1],4.26,2.36,.06,'#4d86a8',ry);const m=tv.mesh(M('#fff',{vertexColors:true,roughness:.4,emissive:'#5aa7d8',emissiveIntensity:0}));K.glow.push([m.material,.7]);add(m);}
   for(const n in DOORS){const e0=n.startsWith('cherub')?.3:0,[x,z,nx,nz]=DOORS[n].map((v,i)=>i<2?v+DOORS[n][i+2]*e0:v),a=Math.atan2(nx,nz),c=Math.cos(a),s=Math.sin(a),o=(u,w)=>[x+c*u+s*w,z-s*u+c*w],W=n==='hall'?3:2.4,fc=n[0]==='c'&&n[1]==='i'?'#eceeea':'#3b4144';let q=o(0,.1);g.box(q[0],GY+.02,q[1],W,2.55,.1,'#3a3f42',a);q=o(0,.14);k.box(q[0],GY+2.55,q[1],W+.4,.22,.26,fc,a);for(const e of[-1,1]){q=o(e*(W/2+.1),.14);k.box(q[0],GY,q[1],.2,2.6,.26,fc,a);q=o(e*(W/2+.12),.6);k.box(q[0],GY+.06,q[1],.07,2.35,.86,'#6e8088',a);}q=o(0,.9);lampAt(q[0],GY+2.9,q[1],5,'warm',1);}
   add(k.mesh());const gm=g.mesh(M('#fff',{vertexColors:true,roughness:.4,emissive:'#ffc98a',emissiveIntensity:0}));K.glow.push([gm.material,.75]);add(gm);
   const say=(s,x,y,z,nx,nz,w,hh,c,o)=>{const m=K.sign(s,w,hh,c,o);m.rotation.y=Math.atan2(nx,nz);m.position.set(x+nx*.3,GY+y,z+nz*.3);m.castShadow=false;add(m);};
   say('LITTLE CREATURES',-558.6,3.75,980.33,.267,-.964,7.4,1,'#b23a2e',{bg:'#ddd9cc'});say('LITTLE CREATURES',-551,3.75,991.5,.973,.229,6.6,.95,'#b23a2e',{bg:'#ddd9cc'});}

  /* ---------- how full ---------- */
  const line=(p,x)=>{if(x<=p[0][0]||x>=p[p.length-1][0])return 0;for(let i=1;i<p.length;i++)if(x<=p[i][0]){const a=p[i-1],b=p[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);}return 0;};
  let wet=0;const DF={week:.8,fri:.9,sat:1,sun:1},hols=ms=>{const d=new Date(ms),m=d.getUTCMonth();return m===0||m===11&&d.getUTCDate()>17;},full=(on,sec)=>line(BUSY[on],V.hourOf(sec*1e3))*Math.max(DF[V.dayKind(sec*1e3)],hols(sec*1e3)?1:0)*(1-.75*wet)*(small?.6:1);

  /* ---------- people, made once from a number ---------- */
  const who=new Map();function person(id,staff,kid){let p=who.get(id);if(p)return p;if(who.size>2500)who.clear();let s=Math.floor(h(id,77)*2147483645)+1;const R=Math.random;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647;};
    try{p=V.look(false);}finally{Math.random=R;}if(staff){p.sh=p.tr='#23272b';p.pt=staff==='cic'?'#24427a':'#1d2024';}if(kid)p.k=.66+h(id,5)*.14;p.r=h(id,9);who.set(id,p);return p;}

  /* ---------- routes ---------- */
  const dm=a=>{const p=[];for(let i=0;i<a.length;i+=2)p.push([a[i]/10,a[i+1]/10]);return p;};
  const track=p=>{const c=[0];for(let i=1;i<p.length;i++)c.push(c[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return{p,c,L:c[c.length-1]};};
  const pt=(t,d)=>{d=Math.max(0,Math.min(t.L,d));let i=1;while(i<t.c.length-1&&t.c[i]<d)i++;const a=t.p[i-1],b=t.p[i],f=(d-t.c[i-1])/(t.c[i]-t.c[i-1]||1);return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];};
  const DR=n=>DOORS[n]?[[DOORS[n][0]+DOORS[n][2]*.15,DOORS[n][1]+DOORS[n][3]*.15]]:[];
  const cache=new Map(),way=(key,f)=>{let t=cache.get(key);if(!t)cache.set(key,t=f());return t;};
  // to a table's seat: the generated route to one side of the table, along behind the bench, then in
  const LS=WAYS.long||[],SS=WAYS.strip||{};
  const toSeat=(t,from,s)=>way([t.id,from,s].join(),()=>{if(t.v==='strip'){const w=(SS[t.x+','+t.z]||[])[from],q=CAFE[s];return w?track([...dm(w),at(t,q[0],q[1])]):null;}
    const q=LONG[s],sd=q[1]>0?1:-1,w=(LS[t.id]||{})[from];if(!w)return null;return track([...DR(from),...dm(w[sd>0?0:1]),at(t,q[0],sd*1.2),at(t,q[0],q[1])]);});
  const FL=FLOW.map((f,i)=>{const w=(WAYS.flow||[])[i];if(!w)return null;const p=[...DR(f[0]),...dm(w),...DR(f[1])];return{f,i,go:track(p),back:track([...p].reverse()),dt:3600/f[2]};}).filter(Boolean);

  /* ---------- drawing ---------- */
  const CAP=small?320:760,C=crowd(CAP),on=[],B={};let n=0,ch=false;
  const kit=(k,cap)=>{const m=new THREE.InstancedMesh(k.geo(),vc,cap);m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;m.count=0;scene.add(m);return{m,n:0};};
  {let k=new K.Kit();k.cyl(0,0,0,.17,.02,'#b98a55',.17,12).cyl(0,.02,0,.15,.02,'#e0a94e',.15,12);for(const[x,z]of[[.05,.04],[-.07,.02],[.01,-.08]])k.cyl(x,.03,z,.03,.02,'#b5392a',.03,6);k.cyl(.05,0,.2,.035,.13,'#e0a63a',.042,8).cyl(.05,.13,.2,.042,.03,'#fbf6e6',.042,8);B.lc=kit(k,CAP);
   k=new K.Kit();k.box(0,0,0,.24,.05,.32,'#f4f1e8').box(0,.05,.04,.19,.05,.2,'#e6b34a').box(0,.06,-.09,.15,.05,.09,'#c98a3c').cyl(.03,0,.24,.032,.14,'#d8463a',.036,8);B.cic=kit(k,CAP);
   k=new K.Kit();k.cyl(0,0,0,.1,.015,'#f5f3ee',.1,12).cyl(0,.015,0,.04,.065,'#ffffff',.05,8).cyl(0,.076,0,.042,.006,'#7a4a2a',.042,8).cyl(-.02,0,.19,.09,.015,'#f5f3ee',.09,10).box(-.02,.015,.19,.09,.05,.07,'#a8683c');B.strip=kit(k,CAP);}
  const O=new THREE.Object3D(),serve=(b,x,z,a)=>{if(b.n>=CAP)return;O.position.set(x,Y+.745,z);O.rotation.set(0,-a,0);O.updateMatrix();b.m.setMatrixAt(b.n++,O.matrix);};
  const show=(p,x,z,a,k,ph,sw,sit)=>{if(n>=CAP)return;if(on[n]!==p){on[n]=p;C.look(n,p);ch=true;}C.pose(n++,x,Y,z,a,p.k*k,ph,sw,sit);};
  const ease=v=>{v=Math.max(0,Math.min(1,v));return v*(2-v);};
  // someone on a route, d metres along it; lane keeps them to the left, so people coming and going pass each other
  const walk=(p,t,d,v,lane=0,ends=3)=>{const q=pt(t,d),a=pt(t,d-.45),b=pt(t,d+.45),r=Math.atan2(b[1]-a[1],b[0]-a[0]),e=Math.min(ends&1?ease(d/.8):1,ends&2?ease((t.L-d)/.8):1),o=lane*Math.min(1,d/2,(t.L-d)/2);if(e<=0)return;show(p,(a[0]+b[0]+q[0]*2)/4+Math.sin(r)*o,(a[1]+b[1]+q[1]*2)/4-Math.cos(r)*o,r,e,(d*4.1/p.k)%6.28318+p.r*6,Math.min(.85,v*.36),0);};
  const SIZE=[2,2,3,4,4,5,6,7,8],pickFrom=(m,r)=>{let l=null;for(const k in m){l=k;if((r-=m[k])<0)return k;}return l;};
  const visits=new Map();
  function visit(t,k,P,t0){const key=t.id*1e7+k%1e7;let v=visits.get(key);if(v)return v;if(visits.size>1500)visits.clear();const E=VEN[t.v],hh=i=>h(t.id+1,k%1e7,i),cafe=t.v==='strip';v={want:hh(1),seed:t.id*7919+(k%1e6)*31,m:[]};
    const N=cafe?(hh(2)<.16?1:hh(2)<.75?2:t.n):SIZE[Math.floor(hh(2)*9)],from=cafe?+(hh(3)<.5):pickFrom(E.from,hh(3)),to=cafe?+(hh(4)<.5):pickFrom(E.from,hh(4)),eve=V.hourOf(t0*1e3)>20,sp=1.12+hh(5)*.22,flip=hh(8)<.5;let L=0,Q=0;
    for(let j=0;j<N;j++){const s=cafe?j:flip?j^1:j,a=toSeat(t,from,s),b=toSeat(t,to,s);if(!a||!b)break;v.m.push({p:person(v.seed+j*101,null,!cafe&&N>3&&!eve&&j>1&&hh(20+j)<.5),a,b,s,j});L=Math.max(L,a.L);Q=Math.max(Q,b.L);}
    v.sp=sp;v.a0=hh(6)*40;v.l0=P-Q/sp-N-6-hh(7)*50;visits.set(key,v);return v;}
  let near=true,seated=0,walking=0;
  function draw(ms,cam){const vis=[[-530,975],[-24,985]].some(q=>Math.hypot(cam.position.x-q[0],cam.position.y,cam.position.z-q[1])<900);if(vis!==near){near=vis;C.m.visible=vis;for(const k in B)B[k].m.visible=vis;}if(!vis)return;
    const sec=ms/1e3;wet=typeof env==='undefined'?0:Math.min(1,env.rain);n=0;ch=false;seated=walking=0;for(const k in B)B[k].n=0;
    for(const t of T){const E=VEN[t.v],P=E.stay*60,S=sec/P+h(t.id,31),k=Math.floor(S),f=(S-k)*P,v=visit(t,k,P,sec-f);if(v.want>=full(E.on,sec-f))continue;const cafe=t.v==='strip';
      for(const m of v.m){const i=f-v.a0-m.j*.8,o=f-v.l0-m.j*.8,d=i*v.sp;if(i<=0)continue;
        if(o>0){const e=m.b.L-o*v.sp;if(e<=0)continue;walking++;const r=m.r||(m.r=track([...m.b.p].reverse()));walk(m.p,r,o*v.sp,v.sp,m.j%2*.4,2);continue;}
        if(d<m.a.L){walking++;walk(m.p,m.a,d,v.sp,m.j%2*.4,1);continue;}
        const q=(cafe?CAFE:LONG)[m.s],c=at(t,q[0],q[1]),a=t.a+q[2],y=7+m.p.r*8,x=((sec+m.p.r*97)%y)/y,up=x<.22?Math.sin(x/.22*Math.PI):0;seated++; // now and then a glass or a chip goes up
        show(m.p,c[0],c[1],a+Math.sin(sec*.35+m.p.r*40)*.13,1,0,up*1.3,1);const g=at(t,q[0]*(cafe?.3:1),q[1]*(cafe?.3:.4));serve(B[E.on],g[0],g[1],a);}}
    for(const w of FL)for(const dir of[0,1]){const t=dir?w.back:w.go,j1=Math.floor(sec/w.dt);for(let j=j1;j>=j1-Math.ceil((t.L/1.1+8)/w.dt)-1;j--){const id=j%1e7*2+dir,H=i=>h(w.i+500,id,i),s0=(j+H(1)*.9)*w.dt,e=sec-s0;if(e<0||H(2)>=full(w.f[3],s0))continue;const N=[1,2,2,2,3,4][Math.floor(H(3)*6)],v=1.12+H(4)*.25;
        for(let m=0;m<N;m++){const d=(e-Math.floor(m/2)*.85)*v;if(d<=0||d>=t.L)continue;walking++;walk(person(9e7+w.i*4e6+(id%3e5)*8+m,null,N>2&&m>1&&H(9)<.6),t,d,v,m%2*.52-.16);}}}
    for(const vn in VEN){const E=VEN[vn];if(!E.n||!LS.length)continue;const list=TABLES.filter(t=>t.v===vn),lv=full(E.on,sec);for(let j=0;j<E.n;j++){if(lv<.12||(j+.5)/E.n>lv+.25)continue;const Cy=96,S=sec/Cy+j/E.n+.13,k=Math.floor(S),f=(S-k)*Cy;let r=null;for(let q=0;q<5&&!r;q++){const t=list[Math.floor(h(k,j,q,E.stay)*list.length)],dn=E.staff[(j+q)%E.staff.length],w=(LS[t.id]||{})[dn];if(!w)continue;const sd=h(k,j,q+9)<.5?0:1,z=way(['s',t.id,dn,sd].join(),()=>track([...DR(dn),...dm(w[sd])]));if(z.L/1.35*2+7<Cy)r=[z,t];}
        if(!r)continue;const[z,t]=r,W=z.L/1.35,p=person(8e7+vn.length*1000+j,E.on);if(f<W)walk(p,z,f*1.35,1.35,.1,1);else if(f<W+6){const q=pt(z,z.L);show(p,q[0],q[1],Math.atan2(t.z-q[1],t.x-q[0]),1,0,.05,0);}else if(f<2*W+6){const y=z.r||(z.r=track([...z.p].reverse()));walk(p,y,(f-W-6)*1.35,1.35,.1,2);}else continue;walking++;}}
    C.m.count=n;C.dirty(ch);for(const k in B){B[k].m.count=B[k].n;B[k].m.instanceMatrix.needsUpdate=true;}}
  const api={draw,meshes:[C.m,...Object.values(B).map(b=>b.m)],tables:T,strip,TABLES,DOORS,GATES,VEN,FLOW,at,ways:cache,get n(){return{drawn:n,seated,walking,cap:CAP};}};window.R3D_DINING=api;return api;
}
