/* Cars in the Port Beach car parks. How many depends on the day: they fill on hot summer days and are nearly empty when it is cool, wet or late.
   Uses the forecast top temperature for the day, the weather now, the clock on the time slider, the season, weekends, public holidays and the summer school holidays.
   Bays are set out on the surveyed car park areas in geo.js. The occupancy curve is an estimate, not a count. Coordinates are model metres.
   Uses its own random numbers so nothing else in the port changes when this file does. */
const ss=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
/* share of the day's peak by hour: early swimmers, a late-morning to mid-afternoon peak, then sunset and dinner at Coast */
const HOURS=[[0,.01],[5,.03],[6,.18],[7,.3],[9,.55],[10.5,.9],[11.5,1],[14.5,1],[16,.85],[18,.65],[19.5,.5],[21,.25],[22.5,.06],[24,.01]];
const byHour=h=>{for(let i=1;i<HOURS.length;i++)if(h<=HOURS[i][0]){const[a,p]=HOURS[i-1],[b,q]=HOURS[i];return p+(q-p)*(h-a)/(b-a);}return .01;};
/* w: {max, cloud, rain, fog, wind}, date: a Date. Returns the share of bays taken, 0 to .98 */
export function beachDemand(w,date){
  const p=new Date(date.getTime()+288e5),mo=p.getUTCMonth(),d=p.getUTCDate(),h=p.getUTCHours()+p.getUTCMinutes()/60,k=TRAINS.kind(TRAINS.dayOf(date.getTime()));
  const heat=.1+1.2*ss(20,37,w.max),season=mo>=10||mo<=2?1:mo===3||mo===9?.8:.55,hols=(mo===11&&d>=18)||mo===0,day=k==='sat'||k==='sun'?1:hols?.88:.68;
  const sky=(1-.85*Math.min(1,w.rain*1.6))*(1-.25*w.cloud)*(1-.5*w.fog)*(1-.35*ss(30,55,w.wind));
  return Math.min(.98,heat*season*day*sky*byHour(h));
}
// rows of bays: ends of the row's centre line, and 2 where cars park nose to nose either side of it
const ROWS=[[[1403,-587.5],[1396.4,-608.4],2],[[1420.8,-593],[1413.9,-614.2],2],[[1438.7,-598],[1431.9,-620],2],[[1455.8,-603.5],[1448.8,-625.4],2],[[1473.3,-609],[1466,-631],2],[[1490.8,-614.6],[1483.4,-636.7],2],[[1507.2,-620],[1499.8,-642],2],
  [[1720.6,-688.7],[1710.8,-718.6],2],[[1734.7,-690.5],[1726.4,-723.2]],[[1699.6,-682.8],[1690.6,-712.6]],[[1706.8,-685.6],[1695.6,-711.9]],[[1686,-678.2],[1678.3,-705.7]],[[1675.6,-675.7],[1667.1,-705.7]],
  [[1589.7,-651],[1581.9,-670.3]],[[1546.4,-635.4],[1588.9,-654.8]],[[1519.9,-625.3],[1511.7,-650]],[[1535.6,-631.8],[1530.2,-646.5]],[[1386.8,-582.4],[1382.5,-610.7]],[[1384.8,-615.3],[1517.4,-652.7]]];
const VAN={x:1512.5,y:-650.5,a:.3,len:4.4,wid:4}; // the coffee van in portbeach.js, with room at its counter
export const inBeachLots=(x,z)=>x>1375&&x<1745&&z>-735&&z<-570;
export function makeBeachCars({THREE,K,GY,scene,vehicles,small}){
  let sd=4042;const R=()=>{sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const lots=LAYERS.lot.filter(L=>L.x0>1370&&L.x1<1750&&L.y1<-560),W=2.6,bays=[],
    signs=[...DIRS.filter(d=>d.x!==undefined).map(d=>({x:d.x,y:d.y,a:Math.atan2(d.dx,-d.dy),len:d.w,wid:.4})),...SIG.posts.map(p=>({x:p.x,y:p.y,a:0,len:.4,wid:.4}))];
  const fits=(x,z,a)=>{const c=Math.cos(a),s=Math.sin(a);for(const u of[-2.55,0,2.55])for(const v of[-1.1,1.1]){const X=x+c*u-s*v,Z=z+s*u+c*v;if(!lots.some(L=>inPoly(X,Z,L.f))||nearRoad(X,Z,.1)||onWater(X,Z)||[[0,0],[1,0],[-1,0],[0,1],[0,-1]].some(o=>inBld(X+o[0],Z+o[1])))return false;}
    const H={x,y:z,a,len:5.2,wid:2.3};return!hullsMeet(H,VAN,.3)&&!signs.some(o=>hullsMeet(H,o,.2))&&!bays.some(b=>hullsMeet(H,b,.1));};
  for(const[p,q,n]of ROWS){const L=Math.hypot(q[0]-p[0],q[1]-p[1]),ux=(q[0]-p[0])/L,uz=(q[1]-p[1])/L,a=Math.atan2(ux,-uz);
    for(let s=n?1.4:0;s<=L+.1-(n?1:0);s+=W)for(const o of n?[-2.72,2.72]:[0]){const x=p[0]+ux*s+uz*o,z=p[1]+uz*s-ux*o;if(fits(x,z,a))bays.push({x,y:z,a,len:5.2,wid:2.3});}}
  // the bays closest to Coast and to the patrolled beach go first, with some chance in it
  bays.forEach(b=>b.r=Math.min(Math.hypot(b.x-1634,b.y+678),Math.hypot(b.x-1552,b.y+660))/170+R()*.9);bays.sort((a,b)=>a.r-b.r);
  const PAINT=['#e9ebea','#e9ebea','#f3f4f2','#c9cdcf','#8f979b','#3a4046','#23282c','#8c2f2b','#2d5379','#6d7f86','#b9a98a'],KIND=[['suv',.38],['hatch',.62],['sedan',.8],['uteR',.88],['uteT',.95],['van',1]];
  const O=new THREE.Object3D(),col=new THREE.Color(),N=bays.length;
  bays.forEach(b=>{const u=R();b.k=KIND.find(k=>u<k[1])[0];b.c=PAINT[Math.floor(R()*PAINT.length)];b.h=-b.a+(R()<.5?Math.PI:0)+(R()-.5)*.05;b.o=(R()-.5)*.2;});
  // painted lines between bays
  {const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(4.8,.12).rotateX(-Math.PI/2),K.M('#e3e3dd',{roughness:.9,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-20}),N*2);m.renderOrder=6;m.receiveShadow=true;m.frustumCulled=false;let i=0;
   for(const b of bays)for(const s of[-W/2,W/2]){O.position.set(b.x-Math.sin(b.a)*s,GY+.2,b.y+Math.cos(b.a)*s);O.rotation.set(0,-b.a,0);O.scale.setScalar(1);O.updateMatrix();m.setMatrixAt(i++,O.matrix);}m.name='Port Beach bays';scene.add(m);}
  // one mesh for each body type; bays are in filling order, so showing the first n of each is enough
  const M=KIND.map(([k])=>{const L=bays.map((b,i)=>[b,i]).filter(q=>q[0].k===k),m=new THREE.InstancedMesh(vehicles[k],K.paint,Math.max(1,L.length));L.forEach(([b],i)=>{O.position.set(b.x+Math.cos(b.a)*b.o,GY+.12,b.y+Math.sin(b.a)*b.o);O.rotation.set(0,b.h,0);O.scale.setScalar(.9);O.updateMatrix();m.setMatrixAt(i,O.matrix);m.setColorAt(i,col.set(b.c));});
    m.count=0;m.castShadow=!small;m.receiveShadow=true;m.name='Port Beach '+k;m.frustumCulled=false;scene.add(m);return{m,at:L.map(q=>q[1])};});
  let n=-1,was=-1;
  const api={bays,meshes:M.map(q=>q.m),get n(){return n;},
    // true when the number of cars has changed
    update(now){if(Math.abs(now-was)<.25)return false;was=now;const T=pickTarget(),v=Math.round(N*beachDemand({max:T.max==null?T.temp:Math.max(T.max,T.temp),cloud:T.cloud,rain:T.rain,fog:T.fog,wind:T.wind},simDate()));if(v===n)return false;n=v;for(const q of M){let c=0;while(c<q.at.length&&q.at[c]<n)c++;q.m.count=c;}return true;}};
  window.R3D_BEACH=api;return api;
}
