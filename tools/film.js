/* Films the 3D model for blog posts: steps a clock of its own, so every frame is drawn in full however slow the computer is, then joins the frames into a silent MP4 and saves a still beside it.
   node tools/film.js <scene> [--test]     scenes are listed in tools/film-scenes.js; --test saves a few frames as a contact sheet in /tmp/film instead of the film
   A scene with ui:true films the whole page, controls included, at 1280 x 720. page: films another page than the home page (the Freo Hunt site).
   Needs Playwright (NODE_PATH=$(npm root -g)) and ffmpeg. Set CHROME to use an installed Chrome. */
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const root=path.join(__dirname,'..'),SCENES=require('./film-scenes'),test=process.argv.includes('--test'),FPS=30; // at 24 the page takes itself for slow and lowers its resolution part way through
(async()=>{const name=process.argv[2],S=SCENES[name];if(!S){console.error('Scenes: '+Object.keys(SCENES).join(', '));process.exit(1);}
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';let f=path.join(root,u);if(S.page&&u==='/api/scores')return r.writeHead(200,{'content-type':'application/json'}),r.end(JSON.stringify({scores:S.scores||[]}));if(S.page&&!fs.existsSync(f))f=path.join(root,path.dirname(S.page),'static',u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(0);
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:S.view||(S.ui?{width:1280,height:720}:{width:960,height:540}),deviceScaleFactor:S.scale||1});p.on('pageerror',e=>console.log('PAGEERR',e.message));await p.route(u=>!u.href.startsWith('http://localhost')&&!(S.ui&&/^https:\/\/fonts\.g/.test(u.href)),r=>r.abort());
await p.addInitScript(({seed,day})=>{ // the page's clock: real until FILM.take(), then moved on by FILM.step()
  const raf=window.requestAnimationFrame.bind(window),pn=performance.now.bind(performance),RD=Date,off=(day?RD.parse(day):RD.now())-RD.now();let Q=[],v=null,d0=0,v0=0,id=0;
  const now=()=>v===null?pn():v,wall=()=>v===null?RD.now()+off:d0+v-v0;performance.now=now;
  window.Date=class extends RD{constructor(...a){a.length?super(...a):super(wall());}static now(){return wall();}};
  const run=()=>{const q=Q;Q=[];for(const f of q)f(now());};window.requestAnimationFrame=f=>{Q.push(f);if(v===null)raf(()=>{if(v===null)run();});return++id;};
  let s=seed;const rnd=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};Math.random=rnd;
  window.FILM={take(){d0=wall();v0=v=pn();},step(dt){v+=dt*1e3;run();},skip(secs){for(let t=0;t<secs;t+=.1){v+=100;updateEnv(.1);update(.1);}}};
},{seed:S.seed||7,day:S.day});
await p.goto('http://localhost:'+srv.address().port+(S.page||'/')+'?detail='+(S.detail||'high'),{timeout:180000});while(!await p.evaluate(()=>!!window.R3D&&!document.getElementById('load3d')&&!!window.DIRECTOR&&DIRECTOR.top(640,-150)>0))await new Promise(r=>setTimeout(r,1000));
const T=()=>((Date.now()-t1)/1e3).toFixed(0)+' s',t1=Date.now();console.log(name,await p.evaluate(({hour,wx,pre,setup,settle})=>{FILM.take();const R=R3D.renderer,draw=R.render;R.render=function(...a){if(!FILM.blind)draw.apply(this,a);};FILM.blind=true;DIRECTOR.stop(false);wxMode=wx;if(hour!==null)setTime(hour);window.fly=null;FILM.skip(pre);
  // follow: a camera held on a moving thing. at() gives {x,y,h,a}; size is the metres that fill the picture; yaw and pitch in degrees, from and to
  window.follow=(at,size,yaw,pitch,secs,skip=0,behind=false)=>{const D=Math.PI/180;return{name:'',note:'',opening:true,at:()=>at(),size,skip,fixed:!behind,follow:behind,p0:pitch[0]*D,p1:pitch[1]*D,k0:1,k1:1,o0:yaw[0]*D,o1:(yaw[0]+(yaw[1]-yaw[0])*15/secs)*D};};
  window.show=s=>DIRECTOR.pose(s,0);window.until=(f,max=7200)=>{for(let t=0;t<max;t+=.5){const r=f();if(r)return r;FILM.skip(.5);}throw new Error('nothing to film turned up');};const r=(0,eval)('('+setup+')')();for(let i=0;i<settle;i++)FILM.step(1/30);return r===undefined?'':JSON.stringify(r);},{hour:S.hour===undefined?null:S.hour,wx:S.wx||'clear',pre:S.pre||0,setup:S.setup.toString(),settle:S.settle||30}));
const dir='/tmp/film/'+name;fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
console.log('ready',T());const N=Math.round(S.secs*FPS),every=test?Math.ceil(N/6):1;let k=0;const t0=Date.now();
for(let i=0;i<N;i++){const grab=i%every===0;
  const d=await p.evaluate(({i,grab,each,N,ui})=>{if(each)(0,eval)('('+each+')')(i/N,i);FILM.blind=!grab;FILM.step(1/30);return grab&&!ui?R3D.renderer.domElement.toDataURL('image/jpeg',.95):null;},{i,grab,N,ui:!!S.ui,each:S.each&&S.each.toString()});
  if(grab&&S.ui)await p.screenshot({path:dir+'/'+String(k++).padStart(4,'0')+'.jpg',type:'jpeg',quality:95});
  if(d)fs.writeFileSync(dir+'/'+String(k++).padStart(4,'0')+'.jpg',Buffer.from(d.split(',')[1],'base64'));}
console.log(name,'frames',k,((Date.now()-t0)/N).toFixed(0)+' ms each');await b.close();srv.close();
if(test){execFileSync('python3',['-c',"import sys,glob;from PIL import Image\nF=sorted(glob.glob(sys.argv[1]+'/*.jpg'))[:6];S=Image.new('RGB',(1920,720))\nfor i,f in enumerate(F):S.paste(Image.open(f).resize((640,360)),(i%3*640,i//3*360))\nS.save(sys.argv[1]+'.jpg')",dir]);return;}
const out=path.join(root,'blog/img',S.slug,(S.file||'in-motion'));fs.mkdirSync(path.dirname(out),{recursive:true});
execFileSync('ffmpeg',['-v','error','-y','-framerate',''+FPS,'-i',dir+'/%04d.jpg','-c:v','libx264','-preset','slow','-crf',''+(S.crf||23),'-pix_fmt','yuv420p','-movflags','+faststart','-an',out+'.mp4']);
fs.copyFileSync(dir+'/'+String(Math.floor(N*(S.still||.5))).padStart(4,'0')+'.jpg',out+'.jpg');console.log(out+'.mp4',(fs.statSync(out+'.mp4').size/1e6).toFixed(1)+' MB');
})();
