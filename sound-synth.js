/* Freoport sound synthesis: builds every sound as raw samples. Runs in a worker for sound.js, so making a sound never holds up the picture. */
'use strict';
const SR=24000,TAU=Math.PI*2,R=Math.random;
/* ---------- making the sounds ---------- */
// a filter run round the loop twice, so the end joins the start without a click
function filt(x,type,f,q,ring=true){const w=TAU*f/SR,c=Math.cos(w),a=Math.sin(w)/(2*q),a0=1+a,b=type==='lp'?[(1-c)/2,1-c,(1-c)/2]:type==='hp'?[(1+c)/2,-1-c,(1+c)/2]:[a,0,-a],n=x.length,y=new Float32Array(n);let x1=0,x2=0,y1=0,y2=0;
  for(let p=ring?0:1;p<2;p++)for(let i=0;i<n;i++){const v=(b[0]*x[i]+b[1]*x1+b[2]*x2+2*c*y1-(1-a)*y2)/a0;x2=x1;x1=x[i];y2=y1;y1=v;y[i]=v;}return y;}
const noise=n=>{const x=new Float32Array(n);for(let i=0;i<n;i++)x[i]=R()*2-1;return x;};
// add a ringing knock (modes: [Hz, seconds to die away, level]) at sample i; wraps round when ring is on
function knock(x,i,modes,amp,ring){const n=x.length;for(const[f,d,a]of modes){const len=Math.min(n,Math.floor(d*5*SR)),k=Math.exp(-1/(d*SR)),w=TAU*f/SR;let e=amp*a;for(let j=0;j<len;j++){let q=i+j;if(q>=n){if(!ring)break;q%=n;}x[q]+=e*Math.sin(w*j);e*=k;}}return x;}
const mixIn=(x,y,g)=>{for(let i=0;i<x.length;i++)x[i]+=y[i]*g;return x;};
const level=(x,rms,peak=.95)=>{let s=0,m=0,o=0;for(const v of x)o+=v;o/=x.length;for(let i=0;i<x.length;i++){x[i]-=o;s+=x[i]*x[i];m=Math.max(m,Math.abs(x[i]));}const g=Math.min(rms/Math.sqrt(s/x.length||1),peak/(m||1));for(let i=0;i<x.length;i++)x[i]*=g;return x;};
// piston engine: f firings a second over cyl cylinders that each sound a little different
function engine(sec,f,cyl,modes,uneven,hiss,hissHz){const n=Math.floor(sec*SR),x=new Float32Array(n),N=Math.max(1,Math.round(sec*f/cyl))*cyl,amp=[],off=[];for(let c=0;c<cyl;c++){amp.push(1+(R()*2-1)*uneven);off.push((R()*2-1)*uneven*.12);}
  for(let k=0;k<N;k++)knock(x,Math.floor(((k+off[k%cyl]+1)%N)*n/N),modes,amp[k%cyl]*(1+(R()-.5)*.12),true);level(x,.2,9);if(hiss)mixIn(x,level(filt(noise(n),'bp',hissHz,.6),.2,9),hiss);return x;}
const tone=(n,parts)=>{const x=new Float32Array(n);for(const[f,a]of parts){const w=TAU*Math.round(f*n/SR)/n;for(let i=0;i<n;i++)x[i]+=a*Math.sin(w*i);}return x;};
const LOOP={
  // ship alongside: generator sets and engine-room fans
  shipIdle(){const x=engine(6,37.5,6,[[75,.03,1],[151,.022,.8],[238,.014,.5],[410,.008,.22]],.35,.35,420);return mixIn(x,tone(x.length,[[100,1],[200,.45],[297,.25]]),.035);},
  // ship under way: the slow thud of a two-stroke main engine, with propeller wash
  shipRun(){const x=engine(6,10.5,7,[[52,.06,1],[96,.05,.9],[172,.03,.6],[320,.012,.3]],.3,0),n=x.length,w=level(filt(filt(noise(n),'lp',900,.7),'hp',90,.7),.2,9);for(let i=0;i<n;i++)w[i]*=.75+.25*Math.sin(TAU*38*i/n);return mixIn(x,w,.75);},
  tug(){return engine(5,58,8,[[88,.02,1],[176,.014,.9],[340,.008,.55],[700,.004,.3]],.3,.4,600);},
  ferry(){const x=engine(4,92,12,[[140,.012,1],[280,.008,.7],[560,.005,.4]],.18,.95,1300);return mixIn(x,tone(x.length,[[184,1],[368,.4]]),.05);},
  launch(){return engine(4,46,6,[[120,.014,1],[260,.01,.8],[620,.005,.45]],.3,.5,900);},
  // heavy diesel: low throb and injector rattle
  diesel(){return engine(4,32.5,6,[[66,.022,1],[131,.018,.95],[262,.01,.6],[890,.0045,.42],[1750,.0025,.3]],.38,.22,1400);},
  // city bus: a rear-mounted diesel, smoother and boxier than a truck, with fan and gearbox whine
  bus(){const x=engine(4,35,6,[[70,.026,1],[140,.022,1],[215,.014,.7],[640,.005,.28]],.2,.4,800);return mixIn(x,tone(x.length,[[412,1],[824,.35]]),.014);},
  straddle(){const x=engine(4,45,6,[[90,.02,1],[182,.014,.8],[950,.004,.4]],.3,.3,1500);return mixIn(x,tone(x.length,[[610,1],[1220,.4],[915,.3]]),.03);},
  petrol(){return engine(3,44,4,[[92,.014,1],[186,.01,.6],[420,.005,.25]],.15,.35,700);},
  tyre(){const n=4*SR;return mixIn(level(filt(filt(noise(n),'bp',820,.7),'lp',2600,.7),.2,9),level(filt(noise(n),'lp',160,.8),.2,9),.5);},
  loco(){const x=engine(5,80,16,[[80,.02,1],[162,.016,.9],[330,.009,.6],[760,.004,.25]],.4,.35,500);return mixIn(x,tone(x.length,[[54,1],[108,.6]]),.05);},
  // electric train: motor and inverter whine over wheel roar
  emu(){const n=4*SR,x=level(filt(noise(n),'bp',380,.6),.2,9);return mixIn(x,tone(n,[[330,1],[660,.6],[995,.4],[1490,.22]]),.06);},
  // wheels over rail joints: each bogie knocks twice, two bogies a car, with the roar of steel on steel between
  wheels(){const n=3*SR,x=new Float32Array(n),M=[[118,.03,1],[290,.02,.8],[760,.012,.6],[1900,.007,.4],[3150,.005,.22]];for(let c=0;c<3;c++)for(const[o,a]of[[0,1],[.115,.85],[.42,.95],[.535,.8]])knock(x,Math.floor((c+o)*SR+R()*90),M,a*(.85+R()*.3),true);level(x,.2,2.2);return mixIn(x,level(filt(noise(n),'bp',520,.5),.2,9),.32);},
  // light aircraft: a flat four and a two-blade propeller, both at about 80 beats a second
  prop(){const x=engine(5,80,4,[[82,.012,1],[165,.01,1],[331,.007,.75],[660,.004,.45],[1240,.002,.25]],.16,.3,900),n=x.length;for(let i=0;i<n;i++)x[i]*=.88+.12*Math.sin(TAU*3*i/n);return x;},
  // helicopter: blade slap over turbine whine
  heli(){const n=4*SR,x=new Float32Array(n),N=4*20;for(let k=0;k<N;k++)knock(x,Math.floor(k*n/N),[[46,.02,1],[92,.018,1],[185,.013,.75],[390,.007,.45]],k%4?.92:1.06,true);level(x,.2,9);const h=level(filt(noise(n),'bp',700,.5),.2,9);for(let i=0;i<n;i++)h[i]*=.4+.6*Math.pow(.5+.5*Math.sin(TAU*N*i/n),2);mixIn(x,h,.45);return mixIn(x,tone(n,[[1460,1],[2190,.5],[2920,.3]]),.018);},
  // quadcopter: four two-blade propellers, each at its own speed, so they beat against each other
  drone(){const n=5*SR,x=new Float32Array(n);for(const[f,w]of[[176,2],[181.4,3],[187,1],[191.6,2]]){let p=R()*TAU;for(let i=0;i<n;i++){p+=TAU*Math.round(f*5)/5/SR;const q=p+.5*Math.sin(TAU*w*i/n);x[i]+=.5*Math.sin(q)+.55*Math.sin(2*q)+.4*Math.sin(3*q)+.3*Math.sin(4*q)+.18*Math.sin(6*q)+.1*Math.sin(9*q);}}level(x,.2,9);return mixIn(x,level(filt(noise(n),'bp',2400,.6),.2,9),.35);},
  crane(){const n=3*SR,x=tone(n,[[98,1],[196,.7],[392,.45],[588,.3],[1180,.12]]);level(x,.2);return mixIn(x,level(filt(noise(n),'bp',1100,.8),.2,9),.35);},
  // the whole terminal heard from a distance: dozens of engines, fans and generators, with steel ringing somewhere in it
  yard(){const n=9*SR,x=level(filt(noise(n),'lp',210,.7),.2,9);mixIn(x,level(filt(noise(n),'bp',560,.5),.2,9),.5);
    for(const[f,a]of[[33.5,.5],[41,.4],[47.6,.35]]){const e=new Float32Array(n),N=Math.round(9*f);for(let k=0;k<N;k++)knock(e,Math.floor(k*n/N),[[f*2,.02,1],[f*4.1,.013,.8],[f*8,.007,.4]],.8+R()*.4,true);level(e,.2,9);const p=R()*TAU,c=1+Math.floor(R()*3);for(let i=0;i<n;i++)x[i]+=e[i]*a*(.6+.4*Math.sin(TAU*c*i/n+p));}
    for(let k=0;k<11;k++){const s=.8+R()*.9;knock(x,Math.floor(R()*n),[[190*s,.12,.5],[430*s,.09,.6],[905*s,.06,.4],[1530*s,.03,.2]],.1+R()*.3,true);}return x;},
  // moving-crane warning: a two-tone electronic sounder
  siren(){const n=Math.floor(1.2*SR),x=new Float32Array(n);let p=0;for(let i=0;i<n;i++){const u=i/n;p+=TAU*(u<.5?960:760)/SR;const e=Math.min(1,i/200,(n-i)/200,Math.abs(i-n/2)/200);x[i]=e*(Math.sin(p)+.3*Math.sin(3*p)+.12*Math.sin(5*p));}return x;},
  beep(){const n=SR,x=new Float32Array(n);for(let i=0;i<n/2;i++){const e=Math.min(1,i/120,(n/2-i)/120);x[i]=e*(Math.sin(TAU*1250*i/SR)+.3*Math.sin(TAU*2500*i/SR));}return x;},
  bell(){const n=Math.floor(1.25*SR),x=new Float32Array(n);for(let k=0;k<4;k++)knock(x,Math.floor(k*n/4),[[1046,.16,1],[1568,.1,.55],[2490,.07,.5],[3700,.03,.3]],k%2?.88:1,true);return x;}
};
// a container is a hollow steel box: low panel modes, then the corners settling one after another
function clunk(){const n=Math.floor(2.2*SR),x=new Float32Array(n),s=.92+R()*.18,M=[[58,.2,1],[93,.17,.9],[141,.14,.8],[214,.1,.6],[327,.075,.5],[486,.05,.38],[740,.035,.3],[1160,.022,.22],[2050,.012,.14]].map(m=>[m[0]*s,m[1],m[2]]);
  let t=.01;for(const a of[1,.55,.34,.16]){knock(x,Math.floor(t*SR),M,a);const b=noise(Math.floor(.05*SR));for(let i=0;i<b.length;i++)x[Math.floor(t*SR)+i]+=b[i]*a*.9*Math.exp(-i/(.007*SR));t+=.05+R()*.09;}return level(x,.16);}
// twistlocks snapping home on the spreader
function clank(){const n=Math.floor(.9*SR),x=new Float32Array(n),s=.9+R()*.25;for(const[t,a]of[[.005,1],[.06+R()*.03,.7],[.13+R()*.05,.35]])knock(x,Math.floor(t*SR),[[310,.05,.6],[684,.06,.8],[1290,.05,1],[2140,.035,.7],[3370,.02,.4]].map(m=>[m[0]*s,m[1],m[2]]),a);return level(x,.12);}
// a hatch cover or a box dropped hard: deeper, longer and rougher than an ordinary landing
function bang(){const n=Math.floor(3.4*SR),x=new Float32Array(n),s=.8+R()*.25,M=[[41,.34,1],[67,.3,1],[104,.26,.9],[163,.2,.8],[251,.15,.65],[389,.11,.5],[602,.08,.4],[933,.05,.32],[1490,.03,.22],[2600,.015,.14]].map(m=>[m[0]*s,m[1],m[2]]);
  let t=.01;for(const a of[1,.7,.4]){const i0=Math.floor(t*SR),b=noise(Math.floor(.12*SR));knock(x,i0,M,a);for(let i=0;i<b.length;i++)x[i0+i]+=b[i]*a*Math.exp(-i/(.016*SR));t+=.09+R()*.12;}const d=x.slice();for(const[e,g]of[[.27,.3],[.55,.2],[.94,.12]]){const o=Math.floor(e*SR);for(let i=o;i<n;i++)x[i]+=d[i-o]*g;}return level(x,.17);}
// lashing rods and turnbuckles thrown down on a steel deck
function rods(){const n=Math.floor(1.9*SR),x=new Float32Array(n);let t=.005,a=1;for(let k=0;k<9;k++){const s=.75+R()*.7;knock(x,Math.floor(t*SR),[[820*s,.07,.7],[1730*s,.08,1],[2950*s,.05,.8],[4600*s,.03,.4]],a);t+=.04+R()*.13;a*=.78;}return level(x,.1);}
// silver gull: a few harsh falling cries
function gull(){const n=Math.floor(2.4*SR),x=new Float32Array(n),N=2+Math.floor(R()*4);let t=.02;for(let k=0;k<N;k++){const d=.16+R()*.2,f=1250+R()*350,o=Math.floor(t*SR),m=Math.floor(d*SR);let p=0;for(let i=0;i<m&&o+i<n;i++){const u=i/m,hz=f*(1+.35*Math.sin(Math.PI*Math.min(1,u*1.5))-.25*u);p+=TAU*hz/SR;const e=Math.sin(Math.PI*u)**.6*(.75+.25*Math.sin(TAU*62*i/SR));x[o+i]+=e*(Math.sin(p)+.6*Math.sin(2*p)+.45*Math.sin(3*p)+.2*(R()*2-1));}t+=d+.05+R()*.14;}return level(x,.13);}
// air horn: notes sounding together, then the harbour's echo
function horn(notes,sec,bright){const n=Math.floor((sec+2.2)*SR),d=new Float32Array(n),on=sec*SR;
  for(const f0 of notes)for(const det of[1,1.0045])for(let k=1;k*f0<Math.min(5200,f0*24);k++){const f=f0*det*k,a=Math.pow(k,-.75)*Math.exp(-k*f0/bright),w=TAU*f/SR,ph=R()*TAU;for(let i=0;i<n;i++){const at=Math.min(1,i/(.16*SR)),e=at*at*(i<on?1:Math.exp(-(i-on)/(.09*SR)));if(e<1e-4&&i>on)break;d[i]+=a*e*Math.sin(w*i+ph);}}
  const x=d.slice();for(const[t,g]of[[.31,.22],[.62,.15],[1.05,.09],[1.6,.05]]){const o=Math.floor(t*SR);for(let i=o;i<n;i++)x[i]+=d[i-o]*g;}return level(x,.2);}
// black powder gun with a blank charge: a sharp crack, a deep thump, a long rumble, and the echo off the town and the harbour
function cannon(){const n=Math.floor(4.6*SR),x=new Float32Array(n),i0=Math.floor(.004*SR),b=noise(n),lo=filt(b,'lp',150,.8,false),mid=filt(b,'lp',620,.6,false),e=(i,t)=>Math.exp(-i/(t*SR));
  for(let i=i0;i<n;i++){const j=i-i0;x[i]=b[i]*1.1*e(j,.007)+mid[i]*3.2*e(j,.075)+lo[i]*5.5*e(j,.5)+1.7*Math.sin(TAU*(44*j/SR+1.9*(1-e(j,.05))))*e(j,.17);x[i]=Math.tanh(x[i]*1.3);}
  const d=filt(x,'lp',900,.7,false);for(const[t,g]of[[.34,.3],[.61,.2],[1.05,.15],[1.7,.08]]){const o=Math.floor(t*SR);for(let i=o;i<n;i++)x[i]+=d[i-o]*g;}for(let i=0;i<SR*.4;i++)x[n-1-i]*=i/(SR*.4);return level(x,.2);}
// a car door shutting: a dull thud and the catch
function door(){const n=Math.floor(.4*SR),b=noise(n),lo=filt(b,'lp',170,.9,false),x=new Float32Array(n),c=Math.floor(.012*SR);for(let i=0;i<n;i++)x[i]=lo[i]*5*Math.exp(-i/(.05*SR))+.8*Math.sin(TAU*82*i/SR)*Math.exp(-i/(.045*SR))+(i>c?b[i]*.25*Math.exp(-(i-c)/(.006*SR)):0);return level(x,.14);}
// an engine starting: the starter motor turns over, then it catches and settles
function start(){const n=Math.floor(1.7*SR),b=noise(n),lo=filt(b,'lp',420,.8,false),x=new Float32Array(n),k=.62*SR;let p=0;for(let i=0;i<n;i++){const t=i/SR;if(i<k)x[i]=(Math.sin(TAU*230*t)*.35+Math.sin(TAU*462*t)*.2+lo[i]*1.2)*(.45+.55*Math.max(0,Math.sin(TAU*9.5*t)))*Math.min(1,i/(.03*SR));else{const u=(i-k)/SR,hz=24+52*Math.exp(-u*3.4);p+=TAU*hz/SR;x[i]=(Math.sin(p)+.6*Math.sin(2*p)+.35*Math.sin(3*p)+lo[i]*.9)*Math.min(1,u/.05)*Math.exp(-u*1.7);}}for(let i=0;i<SR*.25;i++)x[n-1-i]*=i/(SR*.25);return level(x,.15);}
const SHOT={door,start,cannon,clunk,clank,bang,rods,gull,
  // a short toot from a straddle carrier or truck
  toot:()=>horn([392,494],.28,1900),
  // the bigger the ship, the deeper the whistle
  hornBig:()=>horn([82,123],4.6,900),hornMid:()=>horn([139,175],4,1100),hornFerry:()=>horn([294,349],1.7,1500),
  // electric train: two notes, high then low. Freight engine: a chord, long long short long
  hornTrain(){const a=horn([370,466],.55,1700),b=horn([311,392],.8,1700),x=new Float32Array(b.length+Math.floor(.62*SR));x.set(a.subarray(0,x.length));const o=Math.floor(.62*SR);for(let i=0;i<b.length;i++)x[i+o]+=b[i];return level(x,.2);},
  hornFreight(){const C=[311,370,415,494,622],q=[[0,1.5],[2,1.5],[4,.45],[4.95,2.1]],x=new Float32Array(Math.floor(9.3*SR));for(const[t,s]of q){const h=horn(C,s,1700),o=Math.floor(t*SR);for(let i=0;i<h.length&&i+o<x.length;i++)x[i+o]+=h[i];}return level(x,.2);}};

if(typeof module!=='undefined')module.exports={LOOP,SHOT,level,SR};
else onmessage=e=>{const[k,n]=e.data,x=LOOP[k]?level(LOOP[k](),.2):SHOT[k]();postMessage([k,x],[x.buffer]);};
