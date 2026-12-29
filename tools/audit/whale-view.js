/* Checks that a visitor can leave the whale view: starts the auto camera, calls a whale, then uses Next, Previous, a tap, a drag and a menu, and lists what the camera shows after each.
   node tools/audit/whale-view.js   "bad" must come back empty. */
const open=require('../wildlife/open');
(async()=>{const{p,close}=await open('/',{width:900,height:600});await p.waitForFunction(()=>window.DIRECTOR&&DIRECTOR.top(640,-150)>0,null,{timeout:300000});
const r=await p.evaluate(()=>{window.requestAnimationFrame=()=>0;timeMode='manual';manualHour=11;const bad=[],log=[],q=s=>document.querySelector(s);
  const run=s=>{for(let i=0;i<s*10;i++){updateEnv(.1);update(.1);DIRECTOR.tick(.1);}},on=()=>!!(DIRECTOR.shot&&DIRECTOR.shot.animal);
  const cv=[...document.querySelectorAll('canvas')].sort((a,b)=>b.clientWidth*b.clientHeight-a.clientWidth*a.clientHeight)[0];
  const ev=(t,x,y,b)=>cv.dispatchEvent(new PointerEvent(t,{clientX:x,clientY:y,button:t==='pointermove'?-1:0,buttons:b,pointerId:1,isPrimary:true,bubbles:true}));
  const fresh=()=>{DIRECTOR.stop(false);run(.3);DIRECTOR.start();run(17);WILD.callWhale(0,1);run(3);if(!on())bad.push('auto camera did not go to the whale');run(6);};
  const see=(name,want)=>{const v=on();log.push(name+': '+q('#camCap').textContent);if(v!==want)bad.push(name);};
  const next=()=>q('#camPlay .nx').click(),prev=()=>q('#camPlay .pv').click();
  fresh();next();run(8);see('next',false);run(16);see('next, one view later',false);next();run(8);see('next again',false);
  if(q('#camRow .sea').hidden)bad.push('no button back to the whale');q('#camRow .sea').click();run(8);see('watch button',true);next();run(8);see('next from the watch button',false);
  fresh();prev();run(8);see('previous',false);run(16);see('previous, one view later',false);
  fresh();ev('pointerdown',300,250,1);ev('pointerup',300,250,0);run(8);see('tap',false);
  fresh();run(5.8);next();run(8);see('next just before a cut',false);
  fresh();ev('pointerdown',300,250,1);ev('pointermove',340,250,1);ev('pointerup',340,250,0);run(8);see('drag',false);
  fresh();[...document.querySelectorAll('.camList button')][0].click();run(8);see('menu',false);
  fresh();next();run(5);WILD.callWhale(1,-1);run(8);see('a new animal is still followed',true);
  return{bad,log};});
console.log(JSON.stringify(r,null,1));await close();})();
