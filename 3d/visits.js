/* Visit counter block on the home page. The number comes from the shared counter in map/index.html (window.fpVisits and the 'fpvisits' event).
   Once the 3D port has loaded and is drawing smoothly, the panel slides in and each digit rolls up from zero to its place. The Visits button beside Wind and Swell / tide
   hides and shows it (fpUnit() in map/index.html keeps the choice); it rolls again each time it is shown. No panel and no button if the count can't be read. It never takes clicks. */
(function(){
  const css=`
#visits{position:fixed;right:12px;top:calc(62px + var(--dk,42px));z-index:2;box-sizing:border-box;min-width:264px;padding:12px 16px;background:var(--fp-panel,#121C25);border:1px solid var(--fp-line,#24323E);border-radius:var(--fp-radius,2px);box-shadow:var(--fp-shadow,0 2px 8px rgba(0,0,0,.45));color:var(--fp-ink,#D6E2EA);font:500 13px/1.3 var(--fp-mono,monospace);pointer-events:none;--h:68px}
#visits[hidden]{display:none}
#dockT:has([data-u=visits]){grid-template-columns:auto auto auto;gap:6px}#dockT:has([data-u=visits]) button{gap:6px;padding:0 4px}
#visits .n{display:flex;align-items:flex-end;gap:4px;margin-bottom:8px;color:var(--fp-phosphor,#5CF2B0);font-size:calc(var(--h)*.8);line-height:var(--h)}
#visits .d{width:.86em;height:var(--h);overflow:hidden;text-align:center;background:var(--fp-bg,#0B1218);border:1px solid var(--fp-line,#24323E);border-radius:var(--fp-radius,2px);box-sizing:content-box}
#visits .d span{display:block;will-change:transform}
#visits .d i{display:block;height:var(--h);font-style:normal}
#visits .c{width:.3em;height:var(--h);display:flex;justify-content:center}
@media (max-width:600px){#visits{left:calc(10px + env(safe-area-inset-left));right:auto;top:calc(126px + var(--dk,52px) + env(safe-area-inset-top));min-width:0;padding:8px 10px;font-size:12px;--h:44px}#visits .n{gap:3px;margin-bottom:6px}}
@media (min-width:601px) and (max-height:620px){#visits{min-width:0;left:266px;right:auto;top:54px;padding:8px 10px;font-size:11px;--h:40px}#visits .n{gap:3px;margin-bottom:4px}}
@media (min-width:601px) and (max-width:820px) and (max-height:620px){#visits{left:10px}}
/* tidy phone view: shown on load, then cleared so the port has the screen; Controls brings it back */
#visits{transition:opacity .5s,visibility .5s}
body.phone #visits{left:calc(10px + env(safe-area-inset-left));right:auto}
body.phone.tidy #visits{top:calc(64px + env(safe-area-inset-top))}
body.phone.tidy #visits.seen{opacity:0;visibility:hidden}
/* make room: the Latest update panel goes under the counter, or beside it on phones */
@media (min-width:601px) and (min-height:621px){body.visits #news{top:calc(70px + var(--dk,42px) + var(--vh))}}
@media (max-width:600px){body.visits #news{top:calc(126px + var(--dk,52px) + env(safe-area-inset-top));left:calc(18px + var(--vw) + env(safe-area-inset-left));right:calc(10px + env(safe-area-inset-right));width:auto;height:var(--vh);overflow:hidden}body.visits #news span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}}`;
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let btn;
  function button(){
    const st=document.createElement('style');st.textContent=css;document.head.append(st);
    btn=document.createElement('button');btn.type='button';btn.dataset.u='visits';btn.setAttribute('aria-controls','visits');btn.innerHTML='<i aria-hidden="true"></i>Visits';
    document.getElementById('dockT').append(btn);fpUnit(btn);
  }
  // the first seconds after loading can be jerky: start once six frames in a row are quick, or after 2.5 seconds
  function smooth(fn){let t0,last,n=0;requestAnimationFrame(function f(t){if(t0===undefined)t0=t;else n=t-last<50?n+1:0;last=t;if(n>=6||t-t0>2500)fn();else requestAnimationFrame(f);});}
  function show(v){
    if(document.getElementById('visits'))return;
    const text=v.toLocaleString('en-AU');
    const el=document.createElement('div');el.id='visits';el.setAttribute('role','img');el.setAttribute('aria-label',text+' visits since 5 December 2026');
    const row=document.createElement('div');row.className='n';const reels=[];
    for(const ch of text){
      const box=document.createElement('div');
      if(!/\d/.test(ch)){box.className='c';box.textContent=ch;row.append(box);continue;}
      // each reel holds only the digits it rolls past: one full turn, plus one more for every second place to the right
      const steps=still?0:10*(1+(reels.length>>1))+ +ch,strip=document.createElement('span');box.className='d';
      for(let i=still?+ch:0;i<=(still?+ch:steps);i++){const d=document.createElement('i');d.textContent=i%10;strip.append(d);}
      box.append(strip);row.append(box);reels.push([strip,steps]);
    }
    const lab=document.createElement('div');lab.textContent='visits since 5 Dec 2026';
    el.append(row,lab);
    let run=0;
    const roll=()=>{const me=++run;el.getAnimations({subtree:true}).forEach(a=>a.cancel());if(still)return;
      reels.forEach(([s])=>{s.style.transform='none';});
      el.animate([{opacity:0,transform:'translateY(-14px)'},{opacity:1,transform:'none'}],{duration:500,easing:'cubic-bezier(.16,.8,.24,1)',fill:'backwards'});
      smooth(()=>{if(me!==run)return;reels.forEach(([s,n],i)=>{const end=`translateY(calc(var(--h) * -${n}))`;s.style.transform=end;
        s.animate([{transform:'translateY(0)'},{transform:end}],{duration:1800+i*400,delay:300,easing:'cubic-bezier(.45,.05,.2,1)',fill:'backwards'});});});};
    const set=()=>{const on=btn.getAttribute('aria-pressed')==='true';el.hidden=!on;document.body.classList.toggle('visits',on);if(on)roll();else run++;};
    document.body.append(el);
    new ResizeObserver(()=>{if(!el.hidden)for(const[k,n]of[['--vw',el.offsetWidth],['--vh',el.offsetHeight]])document.body.style.setProperty(k,n+'px');}).observe(el);
    set();btn.addEventListener('click',set);
    setTimeout(()=>el.classList.add('seen'),8000);
  }
  // wait for the loading screen to go, so the roll is seen
  function ready(){if(typeof window.fpVisits!=='number')return;button();const l=document.getElementById('load3d');if(!l)return show(window.fpVisits);
    const o=new MutationObserver(()=>{if(!document.getElementById('load3d')){o.disconnect();show(window.fpVisits);}});o.observe(document.body,{childList:true});}
  if(typeof window.fpVisits==='number')ready();else addEventListener('fpvisits',ready,{once:true});
})();
