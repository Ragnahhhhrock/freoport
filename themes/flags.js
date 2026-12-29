/* Code Flags theme: builds the flag hoist, flag menu, lists and ship strip on top of the model's own state. Loaded only with ?theme=flags. */
(function(){
const B='#0B3F9E',R='#D8232A',Y='#FFC81F',K='#0A0A0A',W='#fff',r=(c,x,y,w,h)=>`<path fill="${c}" d="M${x} ${y}h${w}v${h}h-${w}z"/>`,bg=c=>r(c,0,0,60,60);
// International Code of Signals
const F={F:bg(W)+`<path fill="${R}" d="M30 0l30 30-30 30L0 30z"/>`,R:bg(R)+r(Y,24,0,12,60)+r(Y,0,24,60,12),E:r(B,0,0,60,30)+r(R,0,30,60,30),O:bg(Y)+`<path fill="${R}" d="M0 0h60v60z"/>`,P:bg(B)+r(W,18,18,24,24),T:r(R,0,0,20,60)+r(W,20,0,20,60)+r(B,40,0,20,60),
 G:bg(Y)+r(B,10,0,10,60)+r(B,30,0,10,60)+r(B,50,0,10,60),H:r(W,0,0,30,60)+r(R,30,0,30,60),L:bg(Y)+r(K,30,0,30,30)+r(K,0,30,30,30),K:r(Y,0,0,30,60)+r(B,30,0,30,60),C:bg(W)+r(B,0,0,60,12)+r(B,0,48,60,12)+r(R,0,24,60,12),
 V:bg(W)+`<path stroke="${R}" stroke-width="13" d="M0 0l60 60M60 0L0 60"/>`,N:bg(W)+[...Array(16)].map((_,i)=>(i+(i>>2))%2?'':r(B,i%4*15,(i>>2)*15,15,15)).join('')};
const fl=(k,s)=>`<svg class="fl" width="${s}" height="${s}" viewBox="0 0 60 60" aria-hidden="true">${F[k]}<path d="M.5.5h59v59H.5z" fill="none" stroke="#8a93a3" stroke-opacity=".45"/></svg>`;
const root=document.documentElement,$=i=>document.getElementById(i),box=document.createElement('div');box.id='fx';
const nav=[['H','Ships in port','Ships','ships'],['G','Arriving','Arriving','arr'],['P','Departing','Departing','dep'],['V','Menu and help','Menu','menu'],['L','Stop the clock','Stop','stop']];
box.innerHTML='<h1 id="fxW" aria-label="Freoport">'+[...'FREOPORT'].map(c=>'<span>'+fl(c,44)+c+'</span>').join('')+'</h1>'+
 '<nav id="fxN" aria-label="Port">'+nav.map(n=>`<button type="button" data-k="${n[3]}" ${n[3]==='stop'?'aria-pressed="false"':'aria-expanded="false"'}>${fl(n[0],40)}<span class="lg">${n[1]}</span><span class="sh">${n[2]}</span></button>`).join('')+`<a class="nb" href="/blog/">${fl('K',40)}<span>Blog</span></a></nav>`+
 '<section id="fxL" aria-live="off" hidden></section><div id="fxA"><span>Wind</span><b></b></div><div id="fxP" hidden><i></i><b></b></div>'+
 `<section id="fxS" aria-label="Selected vessel" hidden><div class="hd"><h2></h2><div class="go"><button type="button" class="f" aria-pressed="false">${fl('C',52)}<span>Follow</span></button><button type="button" class="n">${fl('N',52)}<span>Close</span></button></div></div><dl></dl><p></p></section>`;
document.body.appendChild(box);
const main=$('main'),L=$('fxL'),S=$('fxS'),P3=$('fxP'),btn=k=>box.querySelector('[data-k='+k+']');
main.querySelector('h1').textContent='Freoport';{const p=document.createElement('p');p.innerHTML='<a href="/about.html" style="color:inherit;font-weight:700">About Fremantle Port</a> &middot; <a href="/blog/" style="color:inherit;font-weight:700">Blog</a>';main.querySelector('h1').after(p);}
/* ---- menu: the model's own panel, closed to start with, without changing the visitor's saved choice for the usual design ---- */
const keep=f=>{let v=null;try{v=localStorage.getItem('freoportMenu');}catch(e){}f();try{v===null?localStorage.removeItem('freoportMenu'):localStorage.setItem('freoportMenu',v);}catch(e){}};
const menuOpen=()=>!main.classList.contains('hide'),menu=o=>{if(menuOpen()!==o)keep(()=>$('menuBtn').click());};
menu(false);new MutationObserver(()=>btn('menu').setAttribute('aria-expanded',menuOpen())).observe(main,{attributes:true,attributeFilter:['class']});
/* ---- lists ---- */
let open=null,html='';
const flagOf=s=>s.state==='arrive'?'G':s.state==='depart'||s.call?'P':'H',esc=t=>String(t).replace(/[<&]/g,c=>c==='<'?'&lt;':'&amp;');
const shipRow=s=>`<button type="button" class="it" data-s="${esc(s.d.name)}">${fl(flagOf(s),36)}<span><b>${esc(nice(s.d.name))}</b>${esc(shipStatus(s))}</span></button>`;
const nice=n=>n.replace(/\b(?!(?:II|III|IV|AAL|SE|STS|HMAS)\b)([A-Z])([A-Z']+)/g,(m,a,b)=>a+b.toLowerCase());
function ferriesFor(i){const h=[...$('fBoard').querySelectorAll('.fh')][i],o=[];for(let e=h&&h.nextElementSibling;e&&!e.classList.contains('fh');e=e.nextElementSibling)if(e.classList.contains('fr')){const sm=e.querySelector('small');o.push([e.querySelector('b').textContent,(sm&&sm.previousSibling?sm.previousSibling.textContent:e.lastElementChild.textContent).trim(),sm?sm.textContent:'']);}return o;}
function list(){const f=(t,l)=>l.length?`<h3>${t}</h3>`+l.map(q=>`<div class="it"><time>${esc(q[0])}</time><span><b>${esc(q[1])}</b>${esc(q[2])}${q[0]<nowT?', tomorrow':''}</span></div>`).join(''):'',nowT=hhmm(simDate());let h;
 if(open==='ships'){const a=ships.filter(s=>s.state==='work');h='<h2>Ships in port</h2>'+(a.map(shipRow).join('')||'<p>No ships alongside right now.</p>');}
 else if(open==='arr'){const a=ships.filter(s=>s.state==='arrive');h='<h2>Arriving</h2>'+(a.map(shipRow).join('')||'<p>No ships inbound right now.</p>')+f('Ferries from Rottnest',ferriesFor(1));}
 else{const a=ships.filter(s=>s.state==='depart'||s.call);h='<h2>Departing</h2>'+(a.map(shipRow).join('')||'<p>No ships leaving right now.</p>')+f('Ferries to Rottnest',ferriesFor(0));}
 h+='<p>Ships are simulated, not live. Ferry times are from the published timetables.</p>';if(h!==html){html=h;const y=L.scrollTop;L.innerHTML=h;L.scrollTop=y;}}
function show(k){open=open===k?null:k;html='';document.body.classList.toggle('list',!!open);L.hidden=!open;['ships','arr','dep'].forEach(q=>btn(q).setAttribute('aria-expanded',q===open));if(open){menu(false);list();L.scrollTop=0;}}
const zoomTo=s=>flyTo(s.x!==undefined?s.x:s.px,s.y!==undefined?s.y:s.py,(s.len||12)>100?2.6:s.len>40?4:7,cam.yaw,Math.min(cam.pitch,20*rad));
L.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;const s=ships.find(q=>q.d.name===b.dataset.s||esc(q.d.name)===b.dataset.s);if(!s)return;if(innerWidth<=600)show(open);selectShip(s);zoomTo(s);});
/* ---- stop the clock: freezes the ships and traffic and the time they are read from ---- */
let held=null;{const u=update,d=simDate;update=dt=>{if(!held)u(dt);};simDate=()=>held?new Date(held):d();}
function stop(){held=held?null:simDate().getTime();const b=btn('stop');b.setAttribute('aria-pressed',!!held);b.querySelector('.lg').textContent=held?'Start the clock':'Stop the clock';b.querySelector('.sh').textContent=held?'Start':'Stop';}
$('fxN').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;if(k==='stop')stop();else if(k==='menu'){if(open)show(open);menu(!menuOpen());}else show(k);});
['todSlider','tSlider','todNow','tLive','tDawn','tNoon','tDusk','tNight'].forEach(i=>$(i)&&$(i).addEventListener(/Slider/.test(i)?'input':'click',()=>{if(held)stop();},true));
/* ---- ship strip: reads the model's own card, so ferries and buses work too ---- */
let follow=null,was='';
function strip(){const on=$('sel').style.display==='block'&&selected;S.hidden=!on;document.body.classList.toggle('strip',!!on);if(!on){follow=null;return;}
 const c=$('sel'),h=c.querySelector('h2,b'),rows=[...c.querySelectorAll('.row')].map(q=>[q.children[0].textContent,q.children[1]?q.children[1].textContent:'']).filter(q=>q[0]!=='IMO'),nm=selected.d?nice(selected.d.name):h?h.textContent:'';
 if(selected.d&&selected.d.len&&!rows.some(q=>/Length/.test(q[0])))rows.splice(3,0,['Length',selected.d.len+' m']);
 const t=c.lastElementChild,note=t&&!t.classList.contains('row')&&t.tagName!=='H2'?t.textContent:'',k=JSON.stringify([nm,rows,note]);if(k!==was){was=k;S.querySelector('h2').textContent=nm;S.querySelector('dl').innerHTML=rows.map(q=>`<div><dt>${esc(q[0])}</dt><dd>${esc(q[1])}</dd></div>`).join('');S.querySelector('p').textContent=note;P3.querySelector('b').innerHTML=fl(selected.berth?flagOf(selected):'P',36)+esc(nm);}
 root.style.setProperty('--strip',S.offsetHeight+'px');const f=S.querySelector('.f');f.setAttribute('aria-pressed',follow===selected);f.lastElementChild.textContent=follow===selected?'Following':'Follow';}
new MutationObserver(strip).observe($('sel'),{childList:true,attributes:true,attributeFilter:['style']});addEventListener('resize',strip);
S.querySelector('.n').onclick=()=>selectShip(null);S.querySelector('.f').onclick=()=>{follow=follow===selected?null:selected;if(follow)zoomTo(follow);strip();};
$('c').addEventListener('pointerdown',()=>{if(follow){follow=null;strip();}});
/* ---- every frame: follow, the flag over the ship, time-of-day colours ---- */
{const l=labelShip;labelShip=s=>{if(s!==selected)l(s);};} // the chosen ship has her flag instead of a label
let tick=0;(function run(){requestAnimationFrame(run);const s=selected;if(follow&&$('camPlay').classList.contains('on')){follow=null;strip();}
 if(follow&&!fly){cam.x=follow.x!==undefined?follow.x:follow.px;cam.y=follow.y!==undefined?follow.y:follow.py;}
 const x=s&&(s.x!==undefined?s.x:s.px),p=s&&x!==undefined&&window.R3D?P(x,s.y!==undefined?s.y:s.py,s.berth?38:s.ferry?12:5):null;P3.hidden=!p||p[0]<0||p[0]>innerWidth||p[1]<0||p[1]>innerHeight;if(!P3.hidden)P3.style.transform=`translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px)`;
 if(tick++%20)return;const el=env.sunEl,h=perthHour(simDate().getTime());root.dataset.tod=el<-5?'night':el<9?(h<12?'dawn':'dusk'):'noon';
 $('fxA').querySelector('span').textContent='Wind '+compass(env.windDir);$('fxA').querySelector('b').textContent=Math.round(env.wind)+' km/h';if(open)list();})();
})();
