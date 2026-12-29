/* Runs the birds and marine life through a day in headless Chrome and lists anything in the wrong place: a bird inside something fixed or over a hull at mast height, two birds or a bird and an aircraft together, a swimmer on land, or one at the surface beside a hull.
   node tools/audit/wildlife.js [simulated seconds=1800] [hour=11]   "bad" must come back empty. */
const open=require('../wildlife/open');
(async()=>{const{p,close}=await open('/',{width:500,height:400});await p.waitForFunction(()=>window.DIRECTOR&&DIRECTOR.top(640,-150)>0,null,{timeout:300000});
const r=await p.evaluate(({secs,hour})=>{window.requestAnimationFrame=()=>0;timeMode='manual';manualHour=hour;const bad={},add=(k,v)=>{const b=bad[k]=bad[k]||{n:0,at:[]};b.n++;if(b.at.length<4)b.at.push(v);},seen={},rn=Math.round;let fly=0,tot=0,whales=0,sharks=0,W=null,S=null,surf=0;
  const all=()=>[...ships,...anchored,...tugs,...boats,...ferries.filter(f=>f.vis),...CRAFT.filter(c=>c.vis!==false)];
  for(let t=0;t<secs;t+=.1){updateEnv(.1);update(.1);const B=WILD.birds.filter(b=>!WILD.gone(b)),H=all();if(WILD.whale&&WILD.whale!==W){W=WILD.whale;whales++;}if(WILD.shark&&WILD.shark!==S){S=WILD.shark;sharks++;}
    B.forEach((b,i)=>{tot++;if(!isFinite(b.x+b.y+b.z+b.bank+b.pitch))add('nan',b.f.id);if(b.st==='sit')return;fly++;const d=Math.hypot(b.x-b.seat[0],b.y-b.seat[1]),h=DIRECTOR.top(b.x,b.y)-2.2;
      if(d>7&&b.z<h-.3&&b.z>-2.2)add('fixed '+b.f.id+' '+b.st,[rn(b.x),rn(b.y),+b.z.toFixed(1),h]);
      if(b.z<66)H.forEach(o=>{if(hullsMeet({x:b.x,y:b.y,a:0,len:2,wid:2},{x:o.x,y:o.y,a:o.a||0,len:o.len,wid:o.wid||5},2)&&b.z<(o.len>100?66:o.len>45?45:o.len<5?4:16))add('hull '+b.f.id,[rn(b.x),rn(b.y),rn(b.z),o.len]);});
      AIR.forEach(a=>{if(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<14)add('aircraft '+b.f.id,[rn(b.x),rn(b.y),rn(b.z)]);});
      for(let j=0;j<i;j++){const c=B[j];if(c.f===b.f&&c.st==='fly'&&b.st==='fly'&&b.t<999&&Math.abs(b.z-b.lvl)<.8&&Math.abs(c.z-c.lvl)<.8&&Math.hypot(b.x-c.x,b.y-c.y,b.z-c.z)<.5)add('birds '+b.f.id,[rn(b.x),rn(b.y)]);}});
    WILD.animals.forEach(a=>{if(a.land)return;const m=a.k==='whale'?9*a.sc:2;for(const[u,v]of[[0,0],[m,0],[-m,0],[0,m],[0,-m]])if(!onWater(a.x+u,a.y+v)){add('land '+a.k,[rn(a.x),rn(a.y)]);break;}const up=a.k==='whale'?a.z>-2*a.sc:a.k==='ray'?false:a.z>-1.2;if(up){surf++;H.forEach(o=>{if(hullsMeet({x:a.x,y:a.y,a:a.a,len:a.k==='whale'?17*a.sc:4,wid:3},{x:o.x,y:o.y,a:o.a||0,len:o.len,wid:o.wid||5},1))add('hull '+a.k,[rn(a.x),rn(a.y),o.len]);});}});}
  return{bad,flyingShare:+(fly/tot).toFixed(2),birds:WILD.birds.length,whales,sharks,surf};},{secs:+(process.argv[2]||1800),hour:+(process.argv[3]||11)});
console.log(JSON.stringify(r,null,1).replace(/\[\s+([^\[\]]*?)\s+\]/g,(m,a)=>'['+a.replace(/\s+/g,' ')+']'));await close();})();
