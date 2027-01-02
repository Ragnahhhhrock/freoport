/* Pictures and film of the street map (/streets/) for its share image and blog post: NODE_PATH=$(npm root -g) CHROME=/usr/bin/google-chrome node tools/streets/film.js
   Writes streets/og.png and blog/img/street-map/. The map is moved frame by frame, so the film is smooth on any computer. Needs Playwright and ffmpeg. */
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process'),root=path.join(__dirname,'../..'),out=root+'/blog/img/street-map';
(async()=>{const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css'}[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f));}).listen(0);
fs.mkdirSync(out,{recursive:true});const tmp='/tmp/film/streets';fs.rmSync(tmp,{recursive:true,force:true});fs.mkdirSync(tmp,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--no-sandbox']});
const open=async(w,h,k=1)=>{const p=await(await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:k,ignoreHTTPSErrors:true})).newPage();await p.route(/googletagmanager|marcusholmes/,r=>r.abort());await p.goto('http://localhost:'+srv.address().port+'/streets/');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);return p;};
const view=(p,x,y,s)=>p.evaluate(([x,y,s])=>new Promise(r=>{Object.assign(STREETS.view,{x,y,s});STREETS.redraw();requestAnimationFrame(()=>requestAnimationFrame(r));}),[x,y,s]);
let p=await open(1200,630);await p.addStyleTag({content:'.bar,.pad{display:none!important}'});await view(p,300,330,.72);await p.screenshot({path:root+'/streets/og.png'});
p=await open(1280,720);await view(p,360,520,1.6);await p.screenshot({path:out+'/west-end-street-names.jpg',type:'jpeg',quality:88});
// whole harbour, down to the West End, along to South Terrace, then South Terrace picked out
const K=[[0,500,-100,.36],[.12,500,-100,.36],[.5,300,500,1.7],[.72,620,700,1.7],[.82,620,700,1.7],[1,560,1000,.75]],N=300;let on=false;
for(let i=0;i<N;i++){const t=i/(N-1);let j=1;while(K[j][0]<t)j++;const a=K[j-1],c=K[j],u=(t-a[0])/(c[0]-a[0]),e=u*u*(3-2*u),s=a[3]*(c[3]/a[3])**e,m=a[3]===c[3]?e:(1/a[3]-1/s)/(1/a[3]-1/c[3]);
  if(t>.76&&!on){on=true;await p.evaluate(()=>STREETS.select(STREETS.streets.find(r=>r.slug==='south-terrace')));}
  await view(p,a[1]+(c[1]-a[1])*m,a[2]+(c[2]-a[2])*m,s);await p.screenshot({path:tmp+'/'+String(i).padStart(4,'0')+'.jpg',type:'jpeg',quality:95});}
execFileSync('ffmpeg',['-v','error','-y','-framerate','30','-i',tmp+'/%04d.jpg','-c:v','libx264','-preset','slow','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart','-an',out+'/zooming-into-the-street-map.mp4']);
fs.copyFileSync(tmp+'/0165.jpg',out+'/zooming-into-the-street-map.jpg');
execFileSync('python3',['-c',"import sys,glob;from PIL import Image\nF=sorted(glob.glob(sys.argv[1]+'/*.jpg'))[::55][:6];S=Image.new('RGB',(1920,720))\nfor i,f in enumerate(F):S.paste(Image.open(f).resize((640,360)),(i%3*640,i//3*360))\nS.save(sys.argv[1]+'.jpg')",tmp]);
await b.close();srv.close();console.log(fs.statSync(out+'/zooming-into-the-street-map.mp4').size/1e6+' MB; contact sheet '+tmp+'.jpg');})();
