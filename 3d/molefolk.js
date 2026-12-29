/* People on the rocks round the North and South Mole lighthouses. Some just sit and look at the sea. Others turn up when a ship is coming in or going out, watch her past, wave or take a photo, and wander off again.
   Everyone walks out from the end of the road and round the lighthouse to a rock of their own. How many there are is an estimate: fewer in rain or wind, a few at dusk, none at night.
   If the rocks, the lighthouses, the road ends or the buildings on the South Mole move, check SPOT. */
import {makeWalkers} from './walkers.js?v=2';
// lighthouse, end of the road, buildings to walk round (x0, y0, x1, y1), extra corners to walk by, and where ships pass
const SPOT=[{x:-1280,y:-845,road:[-1251,-831],box:null,via:[],ship:[-1330,-435]},{x:-972,y:-145,road:[-936,-116],box:[-966.5,-136.5,-940.6,-120.6],via:[[-938.5,-139.5],[-953,-117.5],[-969.5,-119]],ship:[-1010,-350]}];
export function makeMoleFolk({THREE,K,GY,scene,small,crowd,rocks,land}){
  const {walker,step,at,phase,wrap}=makeWalkers(),CAP=small?36:90,C=crowd(CAP),was=new Array(CAP).fill(null),q=[0,0,0],R=Math.random,all=[],blocks=[],bags=[];
  let sd=77;const S=()=>{sd=(sd*16807)%2147483647;return sd/2147483647;},top=r=>r[2]+r[3]*.72;
  const G=land.map(o=>o.r[0]).filter(f=>{for(let i=0;i<f.length;i+=2)if(SPOT.some(s=>Math.hypot(f[i]-s.x,f[i+1]-s.y)<60))return true;}),wet=(x,y)=>!G.some(f=>inPoly(x,y,f)); // the ground as drawn: the moles reach past the outline in geo.js
  const sea=(x,z)=>{let u=0,v=0;for(let i=0;i<24;i++){const a=i/24*6.283,c=Math.cos(a),s=Math.sin(a);for(const r of[9,14])if(wet(x+c*r,z+s*r)){u+=c;v+=s;}}const l=Math.hypot(u,v);return l>3?[u/l,v/l]:null;};
  for(const o of SPOT){
    const free=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/.7);for(let i=1;i<n;i++){const x=a[0]+(b[0]-a[0])*i/n,y=a[1]+(b[1]-a[1])*i/n;if(Math.hypot(x-o.x,y-o.y)<6.3||wet(x,y)||(o.box&&x>o.box[0]&&x<o.box[2]&&y>o.box[1]&&y<o.box[3]))return false;}return true;};
    const N=[o.road,...o.via,...Array.from({length:12},(_,i)=>[o.x+Math.cos(i/12*6.283)*8.6,o.y+Math.sin(i/12*6.283)*8.6])].filter(p=>!wet(...p)&&!(o.box&&p[0]>o.box[0]&&p[0]<o.box[2]&&p[1]>o.box[1]&&p[1]<o.box[3]));
    // shortest way from the road end to every corner, then on to the rock
    const D=N.map((_,i)=>i?1e9:0),from=N.map(()=>-1),done=N.map(()=>false);for(;;){let k=-1;D.forEach((d,i)=>{if(!done[i]&&d<1e9&&(k<0||d<D[k]))k=i;});if(k<0)break;done[k]=true;N.forEach((p,i)=>{const d=D[k]+Math.hypot(p[0]-N[k][0],p[1]-N[k][1]);if(!done[i]&&d<D[i]&&free(N[k],p)){D[i]=d;from[i]=k;}});}
    const way=p=>{let b=-1,l=1e9;N.forEach((c,i)=>{const d=D[i]+Math.hypot(p[0]-c[0],p[1]-c[1]);if(d<l&&free(c,p)){l=d;b=i;}});if(b<0)return null;const r=[];for(let i=b;i>=0;i=from[i])r.unshift(N[i]);return r;};
    const fish=((window.R3D_MOLE||{}).folk||[]),mine=[];
    // odd entries only: phones draw every second rock. Rocks that look towards the passing ships are taken first
    const L=rocks.filter((r,i)=>i%2&&Math.hypot(r[0]-o.x,r[1]-o.y)<44&&top(r)>2.15&&top(r)<3.7).map(r=>{const d=sea(r[0],r[1]);if(!d)return null;const a=[o.ship[0]-r[0],o.ship[1]-r[1]],l=Math.hypot(...a);return{r,d,k:(d[0]*a[0]+d[1]*a[1])/l+S()*.9};}).filter(Boolean).sort((a,b)=>b.k-a.k);
    for(const{r,d}of L){if(mine.length>=(small?10:19))break;const[x,z]=r,inl=[x-d[0]*5.5,z-d[1]*5.5];if(wet(...inl)||fish.some(f=>Math.hypot(f.x-x,f.z-z)<3.4)||mine.some(m=>Math.hypot(m.x-x,m.z-z)<2.7))continue;const w=way(inl);if(!w)continue;
      const y=Math.max(top(r)+.15,GY+.35);mine.push({x,z,y,d});blocks.push({x,y:y-.5,z,a:S()*6,c:['#b3ab98','#a39b88','#bfb7a3'][Math.floor(S()*3)]});
      const pair=S()<.42,kind=S(),watch=kind<.62,stand=S()<(watch?.42:.1);
      for(const g of pair?[-1,1]:[0]){const base=Math.atan2(d[1],d[0]),sx=x-d[1]*g*.36,sz=z+d[0]*g*.36,p=walker('guest',[...w.map(([a,b])=>[a+g*.4,GY+.1,b+g*.4]),[inl[0]-d[1]*g*.4,GY+.1,inl[1]+d[0]*g*.4],[sx,y,sz]],{lo:w.length+1,stops:[w.length+1],sit:stand?0:1,rest:[500,900]});
        p.o=o;p.base=base;p.watch=watch;p.rank=S();p.turn=0;p.act=S();p.sx=sx;p.sz=sz;
        // sitters keep to the sea side of the rock; everyone turns to follow a ship if there is one to see
        p.face=()=>{const s=o.see;let a=base+(p.act-.5)*.5;if(s){const t=wrap(Math.atan2(s.y-sz,s.x-sx)-base),m=stand?2.4:1.25;a=base+Math.max(-m,Math.min(m,t));}return a;};all.push(p);}
      if(S()<.4)bags.push({x:x-d[0]*.55-d[1]*.55,y:y,z:z-d[1]*.55+d[0]*.55,a:S()*3,c:['#c23a2c','#2f6fb0','#3b4d63','#d8a02a'][Math.floor(S()*4)]});}
  }
  const g=new THREE.Group();g.name='Mole rock seats';if(blocks.length)g.add(K.inst(new THREE.CylinderGeometry(.86,1.15,1,7),K.M('#fff',{roughness:1,flatShading:true}),blocks));if(bags.length)g.add(K.inst(new THREE.BoxGeometry(.38,.3,.26).translate(0,.15,0),K.M('#fff'),bags));scene.add(g);
  let first=true,shown=true;
  // the ship they are watching: the nearest one under way, or a ferry close by
  function look(o){let b=null,m=1500;for(const s of ships)if((s.state==='arrive'||s.state==='depart')&&s.v>1){const d=Math.hypot(s.x-o.x,s.y-o.y);if(d<m){m=d;b=s;}}if(!b){m=330;for(const f of ferries)if(f.vis&&f.state!=='berthed'){const d=Math.hypot(f.x-o.x,f.y-o.y);if(d<m){m=d;b=f;}}}return b;}
  return{mesh:C.m,all,
    draw(dt,cam){dt=Math.min(2,dt*simSpeed);const c=cam.position,vis=SPOT.some(o=>Math.hypot(c.x-o.x,c.y,c.z-o.y)<750);if(vis!==shown)C.m.visible=shown=vis;if(!vis){first=true;return;}
      const light=Math.max(0,Math.min(1,(env.sunEl+5)/8)),fine=light*(1-Math.min(1,env.rain*2.5))*(env.wind>45?.35:1),due=ships.some(s=>s.state==='arrive'||s.state==='depart'||s.call);
      for(const o of SPOT)o.see=look(o);let n=0,dirty=false;
      for(const w of all){step(w,dt,w.watch?due&&w.rank<fine:w.rank<fine*.85,first);if(first)step(w,0,w.on);if(!w.on||n>=CAP||w.a!==w.a)continue;at(w,q);const up=!w.mv,sit=up&&w.sit,s=w.o.see,big=s&&!s.ferry&&Math.hypot(s.x-w.sx,s.y-w.sz)<520;
        // waving, or holding up a phone, as she goes by
        const arm=up&&!w.sit&&big?w.act<.4?-2:w.act<.75?-.3:0:0,x=q[0]+(sit?Math.cos(w.a)*.6:0),z=q[2]+(sit?Math.sin(w.a)*.6:0);
        const p=w.q=SPACE.want(w,x,z,w.a,w.look.k,q[1],.6);if(!p.on)continue;const down=sit&&p.lag<.15,go=p.mv>.1;
        if(was[n]!==w){was[n]=w;C.look(n,w.look);dirty=true;}C.pose(n++,p.x,q[1]-(down?.385*w.look.k:0),p.y,p.a,w.look.k*p.s,arm<-1&&!go?(simT*7+w.act*9)%6.283:p.ph,go?Math.min(.85,p.mv*.36):.03,down?1:go?0:arm);}
      for(let i=n;i<CAP&&was[i];i++)was[i]=null;first=false;C.m.count=n;C.dirty(dirty);}};
}
