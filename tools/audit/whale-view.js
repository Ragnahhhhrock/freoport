/* Checks that whales and sharks have no view of their own: keeps one of each about while the auto camera runs, and lists any view that follows one, or any button for one.
   node tools/audit/whale-view.js   "bad" must come back empty. */
const open=require('../wildlife/open');
(async()=>{const{p,close}=await open('/',{width:900,height:600});await p.waitForFunction(()=>window.DIRECTOR&&DIRECTOR.top(640,-150)>0,null,{timeout:300000});
const r=await p.evaluate(()=>{window.requestAnimationFrame=()=>0;timeMode='manual';manualHour=11;const bad=[],log=[],q=s=>document.querySelector(s);
  const look=()=>{const n=q('#camCap').textContent;if(log[log.length-1]!==n)log.push(n);if(/whale|shark/i.test(n))bad.push('view: '+n);};
  const run=s=>{for(let i=0;i<s*10;i++){if(!WILD.whale)WILD.callWhale(0);if(!WILD.shark)WILD.callShark(0);updateEnv(.1);update(.1);DIRECTOR.tick(.1);look();}};
  DIRECTOR.start();run(400);for(let i=0;i<12;i++){q('#camPlay .nx').click();run(5);}for(let i=0;i<4;i++){q('#camPlay .pv').click();run(5);}
  for(let i=0;i<DIRECTOR.make.VEH.length;i++){const s=DIRECTOR.make.VEH[i]();if(s&&/whale|shark/i.test(s.name))bad.push('vehicle: '+s.name);}
  for(const b of document.querySelectorAll('button'))if(/whale|shark/i.test(b.textContent))bad.push('button: '+b.textContent);
  for(const b of document.querySelectorAll('#wildGo button')){b.click();run(3);log.push('menu '+b.textContent+': '+Math.round(cam.x)+','+Math.round(cam.y));}
  return{bad,log};});
console.log(JSON.stringify(r,null,1));await close();})();
