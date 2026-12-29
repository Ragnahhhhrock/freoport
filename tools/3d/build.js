/* Generates the home page (/index.html, the 3D version) from the map view (/map/index.html). The simulation, panel, weather and time slider are shared; only the drawing is replaced.
   Run after changing map/index.html: node tools/3d/build.js */
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'../..');let t=fs.readFileSync(root+'/map/index.html','utf8');
const sub=(a,b,n=1)=>{const c=t.split(a).length-1;if(c!==n)throw new Error('Expected '+n+' of: '+a+' (found '+c+')');t=t.split(a).join(b);};
sub('<title>Freoport map view — Fremantle Port, Visualised</title>','<title>Freoport — Fremantle Port in 3D</title>');
sub('<link rel="canonical" href="https://freoport.com/map/">','<link rel="canonical" href="https://freoport.com/">');
sub('<meta property="og:url" content="https://freoport.com/map/">','<meta property="og:url" content="https://freoport.com/">');
sub('<meta property="og:title" content="Freoport map view — Fremantle Port, Visualised">','<meta property="og:title" content="Freoport — Fremantle Port in 3D">');
sub('<meta name="twitter:title" content="Freoport map view — Fremantle Port, Visualised">','<meta name="twitter:title" content="Freoport — Fremantle Port in 3D">');
sub('</style>\n<link rel="apple-touch-icon"','#ov{position:fixed;inset:0;pointer-events:none}\nbody.menu-open #p30,body.menu-open #coffeeBtn{z-index:3}\n#load3d{position:fixed;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;background:#0B1218;color:#D6E2EA;font:500 15px "Space Grotesk",system-ui,sans-serif;padding:24px;text-align:center}\n#load3d a{color:#5CF2B0}\n</style>\n<script type="importmap">{"imports":{"three":"/3d/vendor/three.module.min.js"}}</script>\n<link rel="apple-touch-icon"');
sub('<canvas id="c"></canvas>','<canvas id="c"></canvas><canvas id="ov" aria-hidden="true"></canvas><div id="load3d" role="status"><span>Loading the 3D port</span></div>');
sub("const cv=document.getElementById('c');let ctx=cv.getContext('2d');","const cv=document.getElementById('c'),ov=document.getElementById('ov');let ctx=ov.getContext('2d');");
sub("cv.width=W*DPR;cv.height=H*DPR;cv.style.width=W+'px';cv.style.height=H+'px';}","ov.width=W*DPR;ov.height=H*DPR;for(const e of[cv,ov]){e.style.width=W+'px';e.style.height=H+'px';}if(window.R3D)R3D.size();}");
sub('<script src="/geo.js"></script>','<script src="/geo.js"></script>');sub('<script src="/observed.js"></script>','<script src="/3d/observed.js"></script>');sub('<script src="/landmarks.js"></script>','<script>const LMK3D={labels:[]};</script>\n<script type="module" src="/3d/r3d.js?v=5"></script>');
sub('updateEnv(dt);update(dt);draw(now/1000);','updateEnv(dt);update(dt);if(window.R3D)R3D.frame(now/1000,dt);');
// crane positions and colours follow the Victoria Quay harbourcam (29 Dec 2026): white at the seaward terminal, one with a striped boom, red and yellow upriver
sub("[-60,0,60].forEach(o=>cranes.push({b,cx:b.x+o,liv:(b.id==='CT3'||b.id==='CT4')?'wht':'org'","({CT1:[-30],CT2:[-66,0,58],CT3:[-80,64],CT4:[-66,0,62]})[b.id].forEach(o=>cranes.push({b,cx:b.x+o,liv:b.id==='CT1'||b.id==='CT2'?'wht':b.id==='CT3'&&o<0?'str':'org'");
// tugs wait two abreast on the free stretch of Victoria Quay west of the Passenger Terminal, clear of every ship berth
sub("const hx=b.x-175+r*26,hy=b.side==='N'?QN+10:QS-10;","const ti=tugs.length,hx=262+(ti%5)*38,hy=QS-9-Math.floor(ti/5)*13;");
// one large ship manoeuvres at a time: arrivals wait for the channel and departures wait alongside, so hulls never cross
sub("if(b.timer<=0&&!spawnShip(b,false))b.timer=6;","if(b.timer<=0&&(chanBusy()||!spawnShip(b,false)))b.timer=chanBusy()?1:6;");
sub("if(s.mode==='load'&&s.load>=.9){","if(s.mode==='load'&&s.load>=.9&&!chanBusy()){");
sub("function update(dt){","const chanBusy=()=>ships.some(s=>s.state==='arrive'||s.state==='depart');\nfunction update(dt){");
sub("hw=s.wid/2+5,","hw=s.wid/2+16,");sub("[s.x+ca*(hl+22),s.y+sa*(hl+22)]:[s.x-ca*(hl+22),s.y-sa*(hl+22)]","[s.x+ca*(hl+34),s.y+sa*(hl+34)]:[s.x-ca*(hl+34),s.y-sa*(hl+34)]");
sub("oy=(far?0:oT[1])-t.off[1]","oy=(far?38:oT[1])-t.off[1]");
sub('cam.z=clamp(cam.z*f,.08,4)','cam.z=clamp(cam.z*f,.14,26)');sub('clamp(cam.pitch+d,18*rad,82*rad)','clamp(cam.pitch+d,2.5*rad,88*rad)');
sub('function flyTo(x,y,z){fly={x0:cam.x,y0:cam.y,z0:cam.z,x1:x,y1:y,z1:z,t:0};}','function flyTo(x,y,z,yaw,pitch){fly={x0:cam.x,y0:cam.y,z0:cam.z,x1:x,y1:y,z1:yaw===undefined?z*1.9:z,w0:cam.yaw,w1:yaw===undefined?cam.yaw:yaw,p0:cam.pitch,p1:pitch===undefined?Math.min(cam.pitch,26*rad):pitch,t:0};}');
sub('cam.z=lerp(fly.z0,fly.z1,e);','cam.z=fly.z0*Math.pow(fly.z1/fly.z0,e);cam.yaw=lerp(fly.w0,fly.w1,e);cam.pitch=lerp(fly.p0,fly.p1,e);');
sub("cam.x=160;cam.y=0;cam.yaw=0;cam.pitch=PITCH0;cam.z=clamp(H>W*1.3?W/2700:Math.min(W/3700,H/1750),.1,1.4);","cam.x=430;cam.y=120;cam.yaw=-.22;cam.pitch=27*rad;cam.z=clamp(H>W*1.3?W/1350:Math.min(W/1900,H/900),.2,2);");
sub('Ships follow sample Voyager movements; cranes, stacks and trucks are simulated. Rottnest ferries keep to their published timetable. Starting berth occupancy and truck volume are set from the Fremantle Ports harbourcams (8 Dec 2026, 09:45 AWST). Road traffic is typical, not live: daily volumes and truck shares are based on Main Roads WA counts, and the hour-by-hour pattern is an estimate. This is the original map view; the <a href="/" style="color:inherit">3D version</a> is on the home page.','Ships follow sample Voyager movements; cranes, stacks and trucks are simulated. Rottnest ferries keep to their published timetable. Starting berths and crane positions are set from the Fremantle Ports harbourcam (29 Dec 2026, 07:10 AWST). Road traffic is typical, not live: daily volumes and truck shares are based on Main Roads WA counts, and the hour-by-hour pattern is an estimate. The <a href="/map/" style="color:inherit">original map view</a> is still available.');
sub('<details open><summary>Landmarks (tap to fly)</summary>','<details open><summary>Camera views</summary><div class="btns" id="viewBtns"></div></details>\n  <details open><summary>Landmarks (tap to fly)</summary>');
sub('updateWxSrc();fetchWeather();fetchSea();',`const VIEWS3D=[['Whole port',430,120,0,-.22,27],['North Quay',640,-60,3.6,.35,12],['Rottnest ferries',-62,328,6.2,2.75,14],['Northport',-845,-575,7,2.1,16],['On the wharf',470,-86,11,.95,5],['Crane height',560,-40,5.2,-.75,20],['From the water',620,40,3.6,-.15,4],['Victoria Quay',-120,330,2.6,2.75,13],['Harbour mouth',-700,0,1.7,-1.75,12],['Bridges',1660,430,2.6,.75,13],['Bus station',180,566,6.5,.12,15],['Fremantle town',90,860,2.6,.25,28]];
VIEWS3D.forEach(v=>{const b=document.createElement('button');b.textContent=v[0];b.onclick=()=>{window.freoportCloseMenu&&freoportCloseMenu();if(!v[3]){const c={...cam};fit();const z=cam.z;Object.assign(cam,c);flyTo(v[1],v[2],z,v[4],v[5]*rad);}else flyTo(v[1],v[2],v[3]*(H>W?.7:1),v[4],v[5]*rad);};$('viewBtns').appendChild(b);});
updateWxSrc();fetchWeather();fetchSea();`);
// labels: reuse the live model's own label code on the overlay canvas
{const a=t.indexOf('  ships.forEach(s=>labelShip(s));'),b=t.indexOf('  // rain ripples on water');if(a<0||b<a)throw new Error('label block');const code=t.slice(a,b);sub('let fly=null;\n','window.R3D_LABELS=function(){\n'+code+'};\nlet fly=null;\n');}
t=t.replace('<!DOCTYPE html>','<!DOCTYPE html>\n<!-- Generated by tools/3d/build.js from /map/index.html. Edit that file or 3d/*.js, not this one. -->');
fs.writeFileSync(root+'/index.html',t);console.log('index.html',t.length);
