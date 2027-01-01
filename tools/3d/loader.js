/* Loading screen for the 3D home page: the detail slider, then the loading bar. tools/3d/build.js puts this inline, straight after #load3d, so it shows before anything else has arrived.
   Files count for the first 70%, by compressed size; 3d/r3d.js moves the rest as it builds the port. The bar never goes backwards. */
window.LOAD=(function(){
  if(location.hash==='#hunt'&&location.hostname==='freoport.com')location.replace('https://hunt.freoport.com/'); // old links to the game, before anything loads
  var HS=window.HUNTSITE,F=__FILES__,got={},sum=0,top=0,shown=0,dead=false,po,$=function(i){return document.getElementById(i)};
  for(var k in F)sum+=F[k][0];
  function to(p){if(dead||p<=top)return;top=Math.min(100,p);var n=Math.floor(top);$('ldFill').style.transform='scaleX('+top/100+')';if(n!==shown){shown=n;$('ldPc').textContent=n+'%';$('ldBar').setAttribute('aria-valuenow',n);}}
  function file(u,part){if(!F[u]||(got[u]||0)>=part)return;got[u]=part;var s=0;for(var k in got)s+=got[k]*F[k][0];to(s/sum*70);}
  function seen(l){l.forEach(function(e){try{var u=new URL(e.name);if(u.origin===location.origin&&u.pathname.slice(0,9)!=='/3d/data/')file(u.pathname,1);}catch(x){}});}
  try{po=new PerformanceObserver(function(l){seen(l.getEntries())});po.observe({type:'resource',buffered:true});}catch(e){}
  var note;function wait(){if(fell)return;note=setTimeout(function(){if(!dead)$('ldNote').textContent='Still going. The first visit takes longest, and slower connections and older phones need a little more time.';},6000);}
  /* ---------- level of detail ----------
     Asked for once, before the port is built. The choice is kept in this browser, and can be changed from the menu, which loads the page again. ?detail=low, medium or high in the address skips the question without saving anything (the tools use it). */
  var KEY='freoport.detail',L=['low','medium','high'],SAY=['Fastest to load. No trees or shadows, a still sea, and fewer people and parked cars.','Lighter to run than high, and a little quicker to load. Half of the wild trees and fewer people.','Everything: all the trees, full shadows and the moving sea. Takes the longest to load.'];
  var ONLY={low:['/3d/trees.js','/3d/trees-data.js','/3d/ocean.js']}; // files a level does without
  function saved(){try{var v=localStorage.getItem(KEY);return L.indexOf(v)<0?null:v}catch(e){return null}}
  function save(v){try{localStorage.setItem(KEY,v);return true}catch(e){return false}}
  function guess(){var c=navigator.connection||{};return c.saveData||/2g|3g/.test(c.effectiveType||'')||navigator.deviceMemory<=2?0:matchMedia('(pointer:coarse)').matches||navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4?1:2;}
  function slider(box,at,ch){var r=box.querySelector('input'),p=box.querySelector('p'),n=[].slice.call(box.querySelectorAll('.dtN span'));
    function show(){var i=+r.value,w=L[i];p.textContent=SAY[i];r.setAttribute('aria-valuetext',w.charAt(0).toUpperCase()+w.slice(1)+'. '+SAY[i]);n.forEach(function(e,j){e.classList.toggle('on',j===i)});if(ch)ch(w);}
    r.value=at;r.addEventListener('input',show);n.forEach(function(e,j){e.addEventListener('click',function(){r.value=j;show();r.focus()})});show();return function(){return L[+r.value]};}
  /* If the page was on show when it died, the browser closed it, nearly always for want of memory. The mark is only there while the page is on show, so leaving, reloading or switching apps does not count. Next time in the same tab it loads one level lower, and below low it opens the map view. */
  var MARK='freoport.open',fell=false;
  function mark(v){try{v?sessionStorage.setItem(MARK,v):sessionStorage.removeItem(MARK)}catch(e){}}
  function died(){try{return sessionStorage.getItem(MARK)}catch(e){return null}}
  function watch(v){function m(){mark(document.visibilityState==='visible'&&v)}m();document.addEventListener('visibilitychange',m);addEventListener('pagehide',function(){mark()});addEventListener('pageshow',m);}
  /* While it loads, a computer is offered the lighter levels (phones start light: body.phone hides this). A press is only heard between two stages of building, so the offer goes before the last one, when it would be quicker to wait. */
  function change(v){history.replaceState(null,'',location.pathname+(save(v)?'':'?detail='+v)+location.hash);location.reload();/* keeps the view in the address */}
  function less(v){var i=L.indexOf(v),d=$('ldLess');if(!i)return;d.hidden=false;[].forEach.call(d.querySelectorAll('button'),function(b){var w=b.value;b.hidden=L.indexOf(w)>=i;
    b.addEventListener('click',function(){if(dead||d.hidden)return;d.hidden=true;$('ldMsg').textContent='Switching to '+w+' detail';change(w);});});}
  var url=(/[?&]detail=(low|medium|high)\b/.exec(location.search)||[])[1],now=url||saved(),box=$('ldBox');
  var level=new Promise(function(go){
    function start(v){var was=url?null:died();
      if(was){mark();if(was==='low'&&!HS){location.replace('/map/');return;}v=L[Math.max(0,L.indexOf(was)-1)];save(v);fell=true;$('ldNote').textContent='Your browser closed the port last time, most likely because it ran out of memory. This time it is loading in '+v+' detail. You can change that '+(HS?'below, under Graphics.':'in the menu, under Detail.');}
      if(!url)watch(v);now=v;(ONLY[v]||[]).forEach(function(u){if(F[u]){sum-=F[u][0];delete F[u];delete got[u];}});box.classList.remove('ask');less(v);wait();go(v);}
    if(now||HS)return start(now||guess()); // the Freo Hunt site never asks: it picks a level and offers the others at the foot of its front page
    box.classList.add('ask');var f=$('ldAsk'),pick=slider(f,guess());f.addEventListener('submit',function(e){e.preventDefault();var v=pick();save(v);start(v);});
  });

  function stop(){dead=true;clearTimeout(note);if(po)po.disconnect();}
  return{level:level,change:change,
    // the same slider in the menu
    menu:function(d){d.parentNode.hidden=true;var b=d.querySelector('button'),pick=slider(d,L.indexOf(now||'high'),function(w){b.disabled=w===now;b.textContent=w===now?'Showing now':'Reload in '+w+' detail';});
      level.then(function(v){d.parentNode.hidden=false;d.querySelector('input').value=L.indexOf(v);d.querySelector('input').dispatchEvent(new Event('input'));});
      b.addEventListener('click',function(){change(pick());});},
    step:function(p,msg){to(p);if(p>=94)setTimeout(function(){$('ldLess').hidden=true},10);/* after any press still waiting to be heard */if(msg&&!dead)$('ldMsg').textContent=msg;},
    // reads a data file in pieces, so the bar moves while it arrives
    read:async function(url){var r=await fetch(url);if(!r.ok)throw new Error('The harbour data did not load');var u=new URL(url).pathname,f=F[u];
      if(!r.body||!r.body.getReader||!f){var b=await r.arrayBuffer();file(u,1);return b;}
      var rd=r.body.getReader(),a=[],n=0,q;while(!(q=await rd.read()).done){a.push(q.value);n+=q.value.length;file(u,Math.min(1,n/f[1]));}
      var o=new Uint8Array(n),i=0;a.forEach(function(c){o.set(c,i);i+=c.length});file(u,1);return o.buffer;},
    // if everything was ready before the name finished typing, let it finish (never more than 2.5 seconds)
    done:function(){to(100);stop();var l=$('load3d'),n=$('ldName'),a=n&&n.lastChild.getAnimations&&n.lastChild.getAnimations()[0],gone=false;
      function out(){if(gone||!l)return;gone=true;l.classList.add('done');setTimeout(function(){l.remove();dispatchEvent(new Event('portready'));},400);}
      if(a&&a.playState!=='finished'){a.finished.then(function(){setTimeout(out,450)},out);setTimeout(out,2500);}else out();},
    fail:function(){stop();var l=$('load3d');if(l)l.innerHTML='<span role="alert">'+(HS?'The game could not start in this browser. Try another browser, or update this one.':'The 3D view could not start in this browser. <a href="/map/">Open the map view</a> instead.')+'</span>';}
  };
})();
