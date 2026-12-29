/* Loading bar for the 3D home page. tools/3d/build.js puts this inline, straight after #load3d, so it shows before anything else has arrived.
   Files count for the first 70%, by compressed size; 3d/r3d.js moves the rest as it builds the port. The bar never goes backwards. */
window.LOAD=(function(){
  var F=__FILES__,got={},sum=0,top=0,shown=0,dead=false,po,$=function(i){return document.getElementById(i)};
  for(var k in F)sum+=F[k][0];
  function to(p){if(dead||p<=top)return;top=Math.min(100,p);var n=Math.floor(top);$('ldFill').style.transform='scaleX('+top/100+')';if(n!==shown){shown=n;$('ldPc').textContent=n+'%';$('ldBar').setAttribute('aria-valuenow',n);}}
  function file(u,part){if(!F[u]||(got[u]||0)>=part)return;got[u]=part;var s=0;for(var k in got)s+=got[k]*F[k][0];to(s/sum*70);}
  function seen(l){l.forEach(function(e){try{var u=new URL(e.name);if(u.origin===location.origin&&u.pathname.slice(0,9)!=='/3d/data/')file(u.pathname,1);}catch(x){}});}
  try{po=new PerformanceObserver(function(l){seen(l.getEntries())});po.observe({type:'resource',buffered:true});}catch(e){}
  var note=setTimeout(function(){if(!dead)$('ldNote').textContent='Still going. The first visit takes longest, and slower connections and older phones need a little more time.';},6000);
  function stop(){dead=true;clearTimeout(note);if(po)po.disconnect();}
  return{
    step:function(p,msg){to(p);if(msg&&!dead)$('ldMsg').textContent=msg;},
    // reads a data file in pieces, so the bar moves while it arrives
    read:async function(url){var r=await fetch(url);if(!r.ok)throw new Error('The harbour data did not load');var u=new URL(url).pathname,f=F[u];
      if(!r.body||!r.body.getReader||!f){var b=await r.arrayBuffer();file(u,1);return b;}
      var rd=r.body.getReader(),a=[],n=0,q;while(!(q=await rd.read()).done){a.push(q.value);n+=q.value.length;file(u,Math.min(1,n/f[1]));}
      var o=new Uint8Array(n),i=0;a.forEach(function(c){o.set(c,i);i+=c.length});file(u,1);return o.buffer;},
    // if everything was ready before the name finished typing, let it finish (never more than 2.5 seconds)
    done:function(){to(100);stop();var l=$('load3d'),n=$('ldName'),a=n&&n.lastChild.getAnimations&&n.lastChild.getAnimations()[0],gone=false;
      function out(){if(gone||!l)return;gone=true;l.classList.add('done');setTimeout(function(){l.remove()},400);}
      if(a&&a.playState!=='finished'){a.finished.then(function(){setTimeout(out,450)},out);setTimeout(out,2500);}else out();},
    fail:function(){stop();var l=$('load3d');if(l)l.innerHTML='<span role="alert">The 3D view could not start in this browser. <a href="/map/">Open the map view</a> instead.</span>';}
  };
})();
