/* Runs the beach drone through many flights in headless Chrome and lists anything it should not do: closer than 30 m to a beachgoer or small craft, over 120 m, near something fixed, a bird or an aircraft, off its stretch of beach, or a pilot not on dry sand.
   node tools/audit/drone.js [simulated seconds=7200] [hour=11]   "bad" must come back empty. */
const open=require('../wildlife/open');
(async()=>{const{p,close}=await open('/',{width:500,height:400});await p.waitForFunction(()=>window.DIRECTOR&&DIRECTOR.top(640,-150)>0,null,{timeout:300000});
const r=await p.evaluate(({secs,hour})=>{window.requestAnimationFrame=()=>0;timeMode='manual';manualHour=hour;const bad={},o=DRONE.o,add=(k,...v)=>{const b=bad[k]=bad[k]||{n:0,at:[]};b.n++;if(b.at.length<4)b.at.push(v.map(q=>typeof q==='number'?+q.toFixed(1):q));};
  const min={person:1e9,craft:1e9,bird:1e9,aircraft:1e9},st={},spots=new Set();let flights=0,was='',top=0,vmax=0,air=0,far=0,jump=0,X=null,recalls=0;
  for(let t=0;t<secs;t+=.1){updateEnv(.1);update(.1);if(!o.here){X=null;continue;}st[o.st]=(st[o.st]||0)+.1;if(o.st!==was){if(o.st==='spin')flights++;if(o.st==='home'&&o.i<o.WP.length)recalls++;was=o.st;}
    if(!isFinite(o.x+o.y+o.z+o.a+o.tilt+o.roll+o.pilot.a+o.pilot.up))add('nan',o.st);const q=o.pilot;spots.add(Math.round(q.s));if(onWater(q.x,q.y)||onWater(o.mat.x,o.mat.y)||inBld(q.x,q.y)||nearRoad(q.x,q.y,2))add('pilot not on sand',q.x,q.y);
    if(X&&o.z>0)jump=Math.max(jump,Math.hypot(o.x-X[0],o.y-X[1],o.z-X[2])/.1);X=[o.x,o.y,o.z];
    if(o.z<=.5){if(onWater(o.x,o.y))add('down on water',o.x,o.y);}else{air+=.1;top=Math.max(top,o.z);vmax=Math.max(vmax,o.v);far=Math.max(far,Math.hypot(o.x-q.x,o.y-q.y));if(o.z>120)add('too high',o.z);const h=DIRECTOR.top(o.x,o.y)-2.2;if(o.z<h&&o.z>1)add('fixed',o.x,o.y,o.z,h);
      const near=(k,x,y,z,m,n)=>{const d=Math.hypot(o.x-x,o.y-y,o.z-z);min[k]=Math.min(min[k],d);if(d<m)add(k,n,o.x,o.y,o.z,d);};
      BEACH.L.forEach(b=>{if(BEACH.on(b))near('person',b.x+(b.out?b.out[0]*22:0),b.y+(b.out?b.out[1]*22:0),0,30,b.kind);});CRAFT.forEach(c=>{if(!(c.delay>0))near('craft',c.x,c.y,0,30,c.kind);});
      WILD.birds.forEach(b=>{if(!WILD.gone(b))near('bird',b.x,b.y,b.z,4,b.f.id);});AIR.forEach(a=>{if(a.state!=='pad')near('aircraft',a.x,a.y,a.z,40,a.id);});}}
  return{bad,flights,recalls,airShare:+(air/secs).toFixed(2),top,vmax,jump,far,min,spots:[...spots]};},{secs:+(process.argv[2]||7200),hour:+(process.argv[3]||11)});
console.log(JSON.stringify(r,null,1));await close();})();
