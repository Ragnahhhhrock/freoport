/* Takes the small pictures in the picture strips (Town of Fremantle and Memorials, 3d/director.js) from the 3D model itself, each from its own view.
   node tools/thumbs.js            every view in a strip
   node tools/thumbs.js mall oval  only these
   Saves 3d/thumbs/<id>.jpg and a contact sheet, /tmp/thumbs.jpg. Then run node tools/3d/build.js, which gives each changed picture a new address.
   Needs Playwright (NODE_PATH=$(npm root -g)) and Python with Pillow. Set CHROME to use an installed Chrome. */
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const root=path.join(__dirname,'..'),out=path.join(root,'3d/thumbs'),raw='/tmp/thumbs',HOUR=10.5;
// views that need something of their own. hour; run: seconds into the view; crop: share of the picture kept (laps round a landmark are cropped to CROP, because it is small in them);
// at: a camera of its own, where the view's opening moment hides the place: [x, y, height looked at, metres to fill the picture, yaw, pitch]
const CROP=.64,FULL=['tunnel','gatehouse','metropolis','bellaroma','grilld','courthouse','freosocial','highstreet','unionstores','chambers','pearses','highams','woolies','fomopark','colliepark','fishing','oval','hospital','mall','queenstreet','westgate','fremantlemalls','arcade'];
const OWN={fomopark:{at:[146,1042,9,32,-75,14]},colliepark:{hour:15.5,at:[-188,940,6,24,128,10]},townhall:{at:[114,878,13,42,208,24]},station:{at:[212,496,5,62,260,20]},strip:{at:[-26,945,3,46,156,30]},stjohns:{at:[187,860,8,36,208,24]},wrecks:{at:[-452,697,6,56,312,22]}};
(async()=>{const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}
  r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(0);
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:960,height:600}});p.on('pageerror',e=>console.log('PAGEERR',e.message));await p.route(u=>!u.href.startsWith('http://localhost'),r=>r.abort()); // under 600 high the page uses its lighter phone models
await p.addInitScript(()=>{ // the page's clock: real until SNAP.take(), then moved on by SNAP.step(), as in tools/film.js. The same day and the same dice every time, so pictures change only when the model does
  const raf=requestAnimationFrame.bind(window),pn=performance.now.bind(performance),RD=Date,off=RD.parse('2026-12-30T10:30:00+08:00')-RD.now();let Q=[],v=null,d0=0,v0=0,id=0,s=7;
  const wall=()=>v===null?RD.now()+off:d0+v-v0;performance.now=()=>v===null?pn():v;window.Date=class extends RD{constructor(...a){a.length?super(...a):super(wall());}static now(){return wall();}};
  const run=()=>{const q=Q;Q=[];for(const f of q)f(performance.now());};window.requestAnimationFrame=f=>{Q.push(f);if(v===null)raf(()=>{if(v===null)run();});return++id;};
  Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  window.SNAP={take(){d0=wall();v0=v=pn();},step(){v+=1000/30;run();}};});
await p.goto('http://localhost:'+srv.address().port+'/?detail=high',{timeout:300000,waitUntil:'commit'});
while(!await p.evaluate(()=>!!window.R3D&&!document.getElementById('load3d')&&!!window.DIRECTOR&&DIRECTOR.top(640,-150)>0))await new Promise(r=>setTimeout(r,1000));
const strips=await p.evaluate(()=>{SNAP.take();const R=R3D.renderer,draw=R.render;R.render=function(...a){if(!SNAP.blind)draw.apply(this,a);};SNAP.blind=true;wxMode='clear';return DIRECTOR.strips;}),all=strips.flat();
const ask=process.argv.slice(2),ids=ask.length?ask:all;for(const id of ids)if(!all.includes(id))throw new Error('Not in a strip: '+id);
fs.mkdirSync(out,{recursive:true});fs.rmSync(raw,{recursive:true,force:true});fs.mkdirSync(raw);
for(const id of ids){const o={hour:HOUR,run:1,...OWN[id]};const d=await p.evaluate(({id,o})=>{setTime(o.hour);if(o.at){const[x,y,h,size,yaw,pitch]=o.at,D=Math.PI/180;DIRECTOR.pose({name:'',note:'',opening:true,fixed:true,at:()=>({x,y,h}),size,skip:0,p0:pitch*D,p1:pitch*D,k0:1,k1:1,o0:yaw*D,o1:yaw*D},0);}else DIRECTOR.hold(id);let n=0;while((DIRECTOR.flight||n<30)&&n++<400)SNAP.step();for(let i=0;i<o.run*30;i++)SNAP.step();SNAP.blind=false;SNAP.step();SNAP.step();SNAP.blind=true;return R3D.renderer.domElement.toDataURL('image/jpeg',.95);},{id,o});
  fs.writeFileSync(raw+'/'+id+'.jpg',Buffer.from(d.split(',')[1],'base64'));console.log(id);}
await b.close();srv.close();
execFileSync('python3',['-c',`import sys,os
from PIL import Image,ImageDraw,ImageFilter
raw,out,crops,ids=sys.argv[1],sys.argv[2],[float(v) for v in sys.argv[3].split(',')],sys.argv[4:]
W=7;S=Image.new('RGB',(W*264,(len(ids)+W-1)//W*180))
for i,k in enumerate(ids):
    im=Image.open(f'{raw}/{k}.jpg').convert('RGB');w,h=im.size;c=min(w/8,h/5)*crops[i];im=im.crop((int(w/2-c*4),int(h/2-c*2.5),int(w/2+c*4),int(h/2+c*2.5))).resize((264,165),Image.LANCZOS).filter(ImageFilter.UnsharpMask(.6,60,2))
    im.save(f'{out}/{k}.jpg',quality=78,optimize=True,progressive=True)
    S.paste(im,(i%W*264,i//W*180));ImageDraw.Draw(S).text((i%W*264+3,i//W*180+166),k,fill='white')
S.save('/tmp/thumbs.jpg',quality=88)`,raw,out,ids.map(id=>(OWN[id]||{}).crop||((OWN[id]||{}).at||FULL.includes(id)||!strips[0].includes(id)?1:CROP)).join(),...ids]);
})().catch(e=>{console.error(e);process.exit(1);});
